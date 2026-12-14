---
title: Scripts
description: Built-in .vrun exec scripts, short-name resolution, and default runtimes for 35 file suffixes.
---

Write portable multi-step workflows in a `.vrun` file and invoke the file directly with `vrun`:

```sh
# ./scripts/build.vrun
cd ./app
dotnet build && dotnet test
```

```sh
vrun ./scripts/build.vrun
```

## A `.vrun` file is not a shell

`vrun` strips a leading `#!` line if present and passes the remaining source directly to `neotales-exec-script` (`0.1.2`). Because `vrun` executes the script in-process rather than spawning the `#!` interpreter, `#!/usr/bin/env vrun` works on Unix without infinite recursion.

## Go templates removed

Go templates (`gotmpl`) and Sprig functions were removed in `neotales-exec-script 0.1.0`. A separate template pass is no longer needed: `.vrun` has native loops, conditionals, `switch`, `try` / `catch`, checked arithmetic, parameter defaults (`${V:-fallback}`, `${V:=fallback}`, `${V:?msg}`), and `$VAEL_*` runtime facts (below). `{{ }}` is ordinary literal text in a `.vrun` script.

## Runtime facts (`$VAEL_*`)

`neotales-exec-script 0.1.2` provides five immutable, script-only runtime facts directly:

| Builtin            | Value                                                                |
|--------------------|----------------------------------------------------------------------|
| `$VAEL_OS`         | Target OS: `linux`, `macos`, `windows`, etc. (`macos`, not `darwin`) |
| `$VAEL_ARCH`       | Target architecture: `x86_64`, `aarch64`, etc.                       |
| `$VAEL_OS_FAMILY`  | `unix` or `windows`                                                  |
| `$VAEL_EXE_SUFFIX` | `.exe` on Windows, empty on Unix                                     |
| `$VAEL_PATH_SEP`   | `\` on Windows, `/` on Unix                                          |

- They are read-only and script-only.
- They cannot be assigned, exported, unset, or loaded via `dotenv`.
- They cannot be assigned via `:=`, or used as a `for` loop variable.
- They are not copied to child process environments.

```sh
# ./scripts/os.vrun
if "$VAEL_OS" == "windows" {
    echo "windows$VAEL_EXE_SUFFIX"
} else if "$VAEL_OS" == "macos" {
    echo macos
} else {
    echo "$VAEL_OS"
}
```

> **NOTE:** Migration: `vrun` no longer injects `VAELRUN_OS` or `VAELRUN_ARCH` (or synthesizes `OS` / `ARCH`) into `.vrun` scripts, because `$VAEL_OS`, `$VAEL_ARCH`, and `$VAEL_OS_FAMILY` are built in. Replace `$VAELRUN_OS` with `$VAEL_OS` (note `macos`, not `darwin`) and `$VAELRUN_ARCH` with `$VAEL_ARCH`.

## What the runner supports

- Pipelines (`|`) and short-circuit `&&` / `||`, with leading `!` pipeline negation
- Parenthesized groups (`( ... )`)
- `if`, `elseif` (`elif`, `else if`), and `else` blocks using `{ }`
- Conditions: `true`, `false`, `-e`, `-f`, `-d`, `-s`, `-L`, `-x`, `-z`, `-n`, string and numeric comparisons, `!`, `&&`, and `||`
- `switch` / `case` blocks, `try` / `catch` blocks
- `for` and `while` loops with `break` and `continue`
- Command substitution (`$( ... )`) and checked arithmetic (`$(( ... ))`)
- Parameter expansion: `${V:-fallback}`, `${V:=fallback}`, `${V:?msg}`, and `$$` for a literal `$`
- Redirections: `>`, `>>`, `2>`, `2>>`, `<`, `2>&1`, `1>&2`, `&>`, `&>>`, `<<< WORD`, `<<EOF` / `<<'EOF'`, `< ( SCRIPT )`, and portable `/dev/null`
- Positional arguments: `"$@"`, `$#`, `$1` .. `$N`, and `shift [N]`
- `set -e` / `set +e` fail-fast control
- Builtins that always run inside the script, even if a program of the same name is on `PATH`: `export`, `unset`, `dotenv`, `cd`, `pwd`, `cwd`, `pushd`, `popd`, `exit`, `true`, and `false`, `shift`, and `set`
- Fallbacks for `echo`, `print`, `printf`, `cat`, `which`, `mkdir`, `sleep`, `rm`, `cp`, `mv`, and `touch` when those names are absent from the script `PATH`
- Concurrent streaming pipelines: every stage of a multi-stage pipeline runs in an isolated scope

With fail-fast on, execution stops after the first top-level statement that returns a non-zero exit code, while `&&` and `||` continue to short-circuit within a single statement. Use `set +e` to disable fail-fast for the rest of the script, and `set -e` to re-enable it.

Semicolons end statements, just like newlines. `echo a; echo b` runs both commands.
`&&` and `||` are unchanged. `#` starts a comment. `//` is not a comment.

### Switch and case

```sh
switch ($KIND) {
case "build":
    echo build
    break
case "test", "check":
    echo test
    fallthrough
default:
    echo other
}
```

- `switch` expands the parenthesized value once.
- It compares the value to each case as text.
- It does not use glob matching.
- `case "a", "b":` matches either value.
- A case does not fall through.
- The next `case` or `default` ends the case.
- `fallthrough` continues into the next body.
- `fallthrough` must be the last statement in its case.
- `break` leaves the switch.
- The script continues after `break`.
- `return` leaves the script, like `exit` with no status.
- `return 2` leaves the script with status `2`.
- `return` does not merely leave the switch.
- `default` is optional.
- `default` must be last.
- No match and no `default` does nothing and exits `0`.

### Loops

```sh
for NAME in WORDS... {
    echo "$NAME"
}

for ARG in "$@" {
    echo "$ARG"
}

for N in 1..4 {
    echo "$N"
}

for N in 1..=3 {
    echo "$N"
}
```

- `for NAME in WORDS... { ... }` iterates expanded words.
- `for NAME in "$@" { ... }` iterates the positional arguments (see below).
- Integer ranges: `START..END` is exclusive of `END`; `START..=END` is inclusive of `END`. A whole unquoted range is a `for` source only when it is the entire source.
- `break` exits the innermost loop (or `switch`); `continue` continues the innermost loop. `break` and `continue` are rejected where no matching loop or `switch` is lexically active.
- The loop variable's previous binding, including absence, is restored on exit.

```sh
for LINE in lines $(cat ./names.txt) {
    echo "$LINE"
}

for LINE in lines < ./names.txt {
    echo "$LINE"
}
```

- `lines` splits on LF, strips a CR at end of line, and preserves interior empty lines without adding a blank after a final LF.
- If a `lines $(...)` producer returns a non-zero status, its captured stdout is discarded, no loop body runs, and the `for` statement returns that status.

```sh
for FILE in glob "*.txt" {
    echo "$FILE"
}
```

- `glob "PATTERN"` is relative to the script working directory.
- `*` matches zero or more characters and `?` matches one character, within each path component.
- Results are relative paths with UTF-8 names, sorted by bytes.
- Dotfiles and dot directories do not match.
- `**`, absolute patterns, and `..` are rejected.
- Subdirectory matching does not follow directory symlinks.

```sh
while -n "$TODO" {
    echo "$TODO"
    TODO=$(next-item)
}
```

- `while CONDITION { ... }` reevaluates its condition for each iteration.
- Resource limits: by default, a script gets 100,000 loop-body entries (including nested loops and `continue`) and a 5-minute (300-second) timeout. Exceeding a budget is a runtime error, never a catchable status.

### Positional arguments

The runner seeds `argv[0]` as `vrun`, followed by the arguments supplied by the caller. `$1` is the first user argument; `$#` is the number of user arguments. An unset positional expands to empty.

- `"$@"` expands to zero or more arguments, preserving each argument boundary, including empty strings and embedded whitespace. It is valid in command argument lists and in `for` word lists; bare, embedded, or scalar-operand `$@` is a parse error.
- `$#` is the count of user arguments.
- `$1` .. `$N` are individual user arguments.
- `shift [N]` removes `N` leading user arguments (default `1`). `shift 0` succeeds without a change; invalid counts fail.

```sh
echo "$#"
echo "$1"
for ARG in "$@" {
    echo "$ARG"
}
shift
echo "$1"
```

`.vrun` has no bash-style mutable array variables (`arr=(...)`). Use positional arguments (`"$@"`), word lists, or `lines` / `glob` in `for` loops instead.

### Arithmetic and parameter expansion

`$(( ... ))` evaluates checked signed 64-bit integer arithmetic: `+`, `-`, `*`, `/`, `%`, unary `+` / `-`, and parentheses, over decimal literals and numeric `$NAME` / `$1` / `$#` references. Multiplication, division, and remainder outrank addition and subtraction; equal precedence associates left-to-right. Division truncates toward zero. Overflow, division or remainder by zero, and non-numeric references are errors.

```sh
N=3
echo $((N * 4 + 1))
echo $(( $# + 1 ))
```

Parameter expansion:

- `${V:-fallback}` (also spelled `${V:fallback}`) uses `fallback` if `V` is missing or empty.
- `${V:=fallback}` additionally assigns `fallback` to `V`.
- `${V:?msg}` makes a missing or empty `V` an error with message `msg`.
- `$$` produces one literal `$` in expandable text.

```sh
echo "${NAME:-anon}"
echo "${NAME:=anon}"
echo "$$NAME"
```

### Conditions, tests, and fail-fast

- A leading `!` on a pipeline maps a completed non-zero status to `0` and a completed zero status to `1`. It does not invert a runtime error.
- `set -e` enables fail-fast; `set +e` disables it. Fail-fast starts from the runner's setting, stops after a failing completed list, and does not break `try` / `catch` handling.
- Unary tests: `-e` exists, `-f` regular file, `-d` directory, `-s` nonempty file, `-L` symbolic link, `-x` executable, `-z` empty string, `-n` nonempty string.
- Comparisons: `==`, `!=`, `<`, `<=`, `>`, `>=`. If both operands are signed decimal integers they compare exactly as 128-bit integers; otherwise, if both parse as finite binary64 numbers they compare numerically; otherwise they compare as untrimmed strings by UTF-8 bytes.

### Pipelines

Commands in a pipeline stream concurrently: each stage's stdout feeds the next stage's stdin, and the pipeline status is the final stage's status (there is no `pipefail`). Every stage of a multi-stage pipeline runs in an isolated scope with the same starting script state, so `cd`, `export`, `set`, and `shift` inside a pipeline stage do not change the parent script state. Move those commands out of the pipeline to change the parent state. A single-stage stateful builtin, and a `( ... )` group in its own isolated scope, follow their own scope rules. Redirections and child-process effects are not rolled back on failure.

### Redirections

Redirections can appear on commands and supported compound nodes, and are applied in source order before the command or block runs. Opening or truncating a file is an effect and is not undone if a later operation fails.

| Form           | Meaning                                                                                         |
|----------------|-------------------------------------------------------------------------------------------------|
| `> FILE`       | Create or truncate the stdout destination                                                       |
| `>> FILE`      | Append stdout to a file                                                                         |
| `2> FILE`      | Create or truncate the stderr destination                                                       |
| `2>> FILE`     | Append stderr to a file                                                                         |
| `< FILE`       | Read stdin from a file                                                                          |
| `2>&1`         | Duplicate the current stdout destination onto stderr at this point                              |
| `1>&2`         | Duplicate the current stderr destination onto stdout at this point                              |
| `&> FILE`      | Route stdout and stderr to a newly opened destination                                           |
| `&>> FILE`     | Append stdout and stderr to a destination                                                       |
| `<<< WORD`     | Supply a here-string as stdin (expanded word plus LF)                                           |
| `<<EOF`        | Heredoc: read lines through the delimiter line; the body expands (`$VAR`, `$(...)`, `$((...))`) |
| `<<'EOF'`      | Heredoc with a quoted delimiter: the body is literal                                            |
| `< ( SCRIPT )` | Supply process-substitution stdout as stdin                                                     |
| `/dev/null`    | Portable discard for writes and EOF for reads, on all platforms                                 |

Source order matters for descriptor duplication:

```sh
cmd >out.txt 2>&1
cmd 2>&1 >out.txt
```

- `>out.txt 2>&1` joins both streams in `out.txt`.
- `2>&1 >out.txt` leaves stderr on the original stdout route, and only stdout goes to `out.txt`.

```sh
cat <<< "hello $NAME"

cat <<EOF
Dear $NAME,
total=$((1 + 2))
EOF

cat <<'EOF'
Dear $NAME,
total=$((1 + 2))
EOF

diff ./expected.txt < ( ./actual )
cmd >/dev/null 2>/dev/null
```

- Heredoc bodies are read after the header newline; the terminator line is not part of the body, and a missing terminator is a parse error.
- An unquoted delimiter permits expansion without word splitting; a quoted delimiter makes the body literal.

### What the runner fills in

A `.vrun` file does not need a system shell, and it does not need `echo` or `which` to be installed. The runner fills those gaps so the same file works on Linux, macOS, and Windows.

`export NAME=value` sets a variable for later lines in that file. `$NAME` and `$(...)` expand in the value. A line that is only `NAME=value` does the same. `NAME=value command` sets the variable for that command only. `unset NAME` removes it. On Windows, those names match without regard to case. `dotenv ./file.env` loads a dotenv file into the script environment. None of this changes the shell that started `vrun`.

```sh
# ./scripts/myscript.vrun
export GREETING="hello"
echo "$GREETING"
NAME=scoped echo "$NAME"
echo "$NAME"
```

The first `echo` prints `hello`. The second prints `scoped`. The third prints `hello` again, because the scoped assignment did not stick.

`cd` changes the script directory and updates `PWD` and `OLDPWD`. With no argument it uses `HOME`, or `USERPROFILE` on Windows. `cd -` returns to `OLDPWD`. `pwd` and `cwd` print the script directory. `pushd` and `popd` keep a directory stack for that script, including inside `( ... )` groups.

`echo`, `print`, `printf`, `cat`, and `which` run the program on `PATH` when one exists. When it does not, the runner uses its own copy:

- `echo` supports `-n`, `-e`, and `-E`.
- `print` supports `-n`, `-r`, and `--`.
- `printf` repeats a format and accepts the usual `%s`, `%d`, `%x`, and `%f` conversions.
- `cat` reads files, `-`, and a pipe. It supports `-n`, `-b`, `-s`, and `-E`.
- `which` searches the script `PATH`. On Windows it also honors `PATHEXT`. `-a` lists every match. In `neotales-exec-script 0.1.2`, a normal miss writes `which: command not found` to stderr (omitting raw `PATH` values) and exits `1`. `-s` writes nothing.

`true` and `false` always run inside the script, like `cd` and `export`; a program of the same name on `PATH` does not replace them. Extra arguments are ignored. `true` exits `0`; `false` exits `1`.

When `mkdir` is not on the script `PATH`, the runner provides `mkdir` and `mkdir -p`. `mkdir dir` creates that one directory and fails if a parent is missing or it already exists. `mkdir -p` creates parents and succeeds if the directory already exists. Any other flag, including `-m`, fails and creates nothing. If `mkdir` is already on `PATH`, that program runs instead.

When each of these is not on the script `PATH`, the runner also provides a portable fallback (a program already on `PATH` takes precedence, except for the always-in-process language builtins above). All of them accept `--` to end option parsing, and unsupported options are rejected before any file effects:

- `sleep`: one nonnegative decimal seconds operand, or an integral `ms` operand (for example `sleep 250ms`). It observes the runner timeout.
- `rm`: `-r` / `-R`, `-f`, `-rf`. Refuses the filesystem root, does not traverse symlinks, rejects empty operands and operands ending in `.` or `..` (checked for all operands before anything is deleted, even with `-f`); `rm -f` still ignores a missing entry.
- `cp`: `-r` / `-R` for recursive copies. Does not traverse symlinks or copy a file onto itself; only regular files may be overwritten by file copies. With an existing destination directory, the source basename is used under it.
- `mv`: `-f` permits replacing a non-directory entry. Rename semantics, without a copy-on-cross-filesystem fallback. With an existing destination directory, the source basename is used under it.
- `touch`: creates a file, or updates its modification time, without truncating contents. Rejects existing symlinks and other non-regular files, empty operands, and trailing-separator operands.

Relative paths for these utilities resolve from the script working directory. They provide no filesystem confinement.

Do not expect `ls` or `grep` inside a `.vrun` file; those are not filled in. For search, install ripgrep and call `rg`. For anything else, call a script or a program you installed.

```sh
false || echo or-ok
mkdir -p build/out
```

### Try and catch

```sh
try {
    false
} catch {
    echo "caught $EXIT_CODE"
}
```

```sh
try {
    missing-cmd-xyz
} catch 127 {
    echo missing
} catch 126 {
    echo cannot
} catch {
    echo other
}
```

- `try` / `catch` handles a bad exit code only.
- A body statement ending in a non-zero status stops the rest of the try body.
- A bad status runs a matching `catch`.
- `EXIT_CODE` contains the failing status.
- `false || echo ok` ends with status `0`, so it does not enter `catch`.
- `missing-cmd-xyz` returns `127`, so it enters `catch`.
- A timeout is a hard error and is not caught.
- A bad `cd` is a hard error and is not caught.
- Other hard errors stop the file.
- `exit` still leaves the script.
- If `catch` exits `0`, later file statements run.
- The first matching `catch` runs.
- A bare `catch` handles any other bad code.
- A bare `catch` must be last.
- `catch 0` is not allowed.
- If no clause matches, the bad status remains.
- Hard errors and `exit` are not caught.

### Missing and unexecutable programs

```sh
missing-cmd-xyz || echo or-ok
```

A missing program returns `127`; a program that exists but cannot run returns `126`. Both are
normal statuses inside the statement, so `&&` and `||` can continue. With fail-fast on, a later
top-level line still stops when the statement's final status is non-zero. Other runner failures
remain errors and do not continue.

## Short names, aliases, and `--detach`

- When a path such as `./dir/cmd`, `dir/cmd`, or `/abs/cmd` is neither an existing file nor directory, `vrun` executes `<path>.vrun` if that file exists.
- After an `[alias]` miss, an unqualified name `cmd` falls back to `<cwd>/cmd.vrun` before searching `[bin]` and `PATH`.
- Folder aliases in `vrun.ini` can point at a `.vrun` file (forwarding extra alias tokens and CLI arguments) or embed inline script syntax. See [Config](/guides/config/) and [Examples](/guides/examples/).
- `.vrun` files support `--detach` and `start` (re-executing `vrun` in the background with `VAELRUN_DETACHED=1`). Inline script aliases run synchronously in-process and do not detach.

## Environment, `PATH`, and `--sudo`

`.vrun` scripts and inline script aliases receive the merged child environment and working directory (`-C`). Commands invoked inside a `.vrun` script or script alias are resolved by `neotales-exec-script` on `PATH` and are exempt from `vrun` `[trust]` checks.

### XDG directories

- `vrun` sets these for a `.vrun` script only when they are missing or empty.
- A set value is kept.
- The directories are not created.
- Defaults use the host operating system ($VAEL_OS). A value already set in the environment is kept as given.
- Home is `HOME`, or `USERPROFILE` when `HOME` is missing.
- If neither home variable is set, defaults that need a home are skipped.

| Variable          | Linux                                   | macOS                               | Windows                                                              |
|-------------------|-----------------------------------------|-------------------------------------|----------------------------------------------------------------------|
| `XDG_CONFIG_HOME` | `$HOME/.config`                         | `$HOME/Library/Application Support` | `%APPDATA%`, or `$HOME\AppData\Roaming`                              |
| `XDG_DATA_HOME`   | `$HOME/.local/share`                    | `$HOME/Library/Application Support` | `%LOCALAPPDATA%`, or `$HOME\AppData\Local`                           |
| `XDG_STATE_HOME`  | `$HOME/.local/state`                    | `$HOME/Library/Application Support` | `%LOCALAPPDATA%`, or `$HOME\AppData\Local`                           |
| `XDG_CACHE_HOME`  | `$HOME/.cache`                          | `$HOME/Library/Caches`              | `%LOCALAPPDATA%`, or `$HOME\AppData\Local`                           |
| `XDG_CONFIG_DIRS` | `/etc/xdg`                              | `/Library/Application Support`      | `%PROGRAMDATA%`, or `C:\ProgramData`                                 |
| `XDG_DATA_DIRS`   | `/usr/local/share:/usr/share`           | `/Library/Application Support`      | `%PROGRAMDATA%`, or `C:\ProgramData`                                 |
| `XDG_RUNTIME_DIR` | `/run/user/$UID` only when `UID` is set | `TMPDIR`, or `/tmp`                 | `TEMP`, then `TMP`, then `$HOME\AppData\Local\Temp`                  |
| `XDG_BIN_HOME`    | `$HOME/.local/bin`                      | `$HOME/.local/bin`                  | `%LOCALAPPDATA%\Programs\bin`, or `$HOME\AppData\Local\Programs\bin` |

`XDG_CURRENT_DESKTOP` and `XDG_SESSION_TYPE` are not set.

When you pass `--sudo` to a `.vrun` script or script alias, `vrun` checks `sudo` against [Trust](/guides/trust/) once before execution starts (refusing a `PATH`-only `sudo` with exit `126`) rather than prefixing `sudo` onto each pipeline stage.

## Built-in file runners

For 35 other suffixes, `vrun` selects a host runtime through `neotales-run-script` (`0.1.2`), or through its own VaelJS registration, and checks that resolved runtime against [Trust](/guides/trust/) before spawning:

| Category                  | Suffixes                                                                  | Host runtime and preference                                                                                    |
|---------------------------|---------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| Shell                     | `.sh`, `.zsh`, `.fish`, `.bat`, `.cmd`                                    | `.sh` prefers `bash` then `sh`; `.zsh` uses `zsh`; `.fish` uses `fish`; `.bat` and `.cmd` use `cmd.exe`        |
| JavaScript and TypeScript | `.ts`, `.tsx`, `.js`, `.mjs`, `.cjs`                                      | `.ts` and `.tsx` use `bun`; `.js`, `.mjs`, and `.cjs` prefer `bun` then `node`                                 |
| VaelJS                    | `.vjs`, `.vts`                                                            | Prefers `vjs` then `vjs-lite` when that file is on disk                                                        |
| Python                    | `.py`                                                                     | Prefers `python` then `uv`                                                                                     |
| PowerShell                | `.ps1`                                                                    | Prefers `pwsh` then `powershell` (passes `-NoLogo` and `-File` only, never `-ExecutionPolicy` or `-NoProfile`) |
| .NET                      | `.cs`, `.csx`, `.dll`, `.csproj`, `.fsproj`, `.vbproj`                    | Runs with `dotnet`                                                                                             |
| Nushell                   | `.nu`                                                                     | Runs with `nu` (Nushell)                                                                                       |
| Systems and JVM           | `.go`, `.dart`, `.groovy`                                                 | Runs with `go`, `dart`, and `groovy`                                                                           |
| Scripting and scientific  | `.rb`, `.exs`, `.lua`, `.php`, `.tcl`, `.awk`, `.jl`, `.pl`, `.rkt`, `.r` | Runs with `ruby`, `elixir`, `lua`, `php`, `tclsh`, `awk`, `julia`, `perl`, `racket`, and `Rscript`             |

An `[extensions]` entry in [Config](/guides/config/) replaces the built-in executor for that suffix. A `#!` [shebang](/guides/shebang/) wins over both.

Files ending in `.exe` run directly as the program; `vrun` does not send them to `dotnet`.
`.dll`, `.cs`, `.csx`, and project files still use `dotnet`, while `.bat` and `.cmd` still use
`cmd`. `[extensions]` entries for `.exe`, `.cmd`, or `.bat` are ignored. `vrun` prints a warning
naming the config file and suffix, and keeps the built-in rule.

`.vjs` and `.vts` are VaelJS files: `vrun` runs them with `vjs` when it is on disk, then `vjs-lite`. `.ts` and `.tsx` are not VaelJS unless you map them yourself, for example `.ts = vjs $s` under `[extensions]`.
