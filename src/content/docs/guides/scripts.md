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

`vrun` strips a leading `#!` line if present and passes the remaining source directly to `neotales-exec-script` (`0.0.0-alpha.5`). Because `vrun` executes the script in-process rather than spawning the `#!` interpreter, `#!/usr/bin/env vrun` works on Unix without infinite recursion.

Template interpolation is disabled inside `.vrun` scripts, so `{{ }}` stays literal and `if` / `elseif` / `else` blocks are native script syntax.

The runner supports:

- Pipelines (`|`) and short-circuit `&&` / `||`
- Parenthesized groups (`( ... )`)
- `if`, `elseif` (`elif`, `else if`), and `else` blocks using `{ }`
- Conditions: `true`, `false`, `-e`, `-f`, `-d`, `-z`, `-n`, comparisons, `!`, `&&`, and `||`
- `switch` / `case` blocks
- Command substitution (`$( ... )`)
- Redirections (`>`, `>>`, `2>`, `2>>`, `<`, and `<(command)`)
- Builtins that always run inside the script, even if a program of the same name is on `PATH`: `export`, `unset`, `dotenv`, `cd`, `pwd`, `cwd`, `pushd`, `popd`, `exit`, `true`, and `false`
- Fallbacks for `echo`, `cat`, `print`, `printf`, and `which` when those names are absent from the script `PATH`

Execution stops at the first top-level statement that returns a non-zero exit code, while `&&` and `||` continue to short-circuit within a single statement.

Semicolons end statements, just like newlines. `echo a; echo b` runs both commands. `&&` and `||` are unchanged. `#` starts a comment; `//` is not a comment.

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

`switch` expands the value in parentheses once and compares it to each case as text. It does not use glob matching. A case does not fall through; the next `case` or `default` ends it. `case "a", "b":` matches either value. `fallthrough` continues into the next body and must be last in its case. `break` leaves the switch, then the script continues after it.

`return` leaves the script, like `exit` with no status; `return 2` leaves with status `2`. It does not merely leave the switch. `default` is optional and last. With no match and no default, the switch does nothing and exits `0`.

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
- `which` searches the script `PATH`. On Windows it also honors `PATHEXT`. `-a` lists every match. `-s` stays quiet. A miss exits `1`.

`true` and `false` always run inside the script, like `cd` and `export`; a program of the same name on `PATH` does not replace them. Extra arguments are ignored. `true` exits `0`; `false` exits `1`.

When `mkdir` is not on the script `PATH`, the runner provides `mkdir` and `mkdir -p`. `mkdir dir` creates that one directory and fails if a parent is missing or it already exists. `mkdir -p` creates parents and succeeds if the directory already exists. Any other flag, including `-m`, fails and creates nothing. If `mkdir` is already on `PATH`, that program runs instead.

Do not expect `ls`, `cp`, or `grep` inside a `.vrun` file; those are not filled in. For search, install ripgrep and call `rg`. For anything else, call a script or a program you installed.

```sh
false || echo or-ok
mkdir -p build/out
```

### Catching a failing exit status

`try` / `catch` handles a bad exit code only. It does not catch a timeout, a bad `cd`, or another hard error; those still stop the file.

```sh
try {
    false
} catch {
    echo "caught $EXIT_CODE"
}
```

A body statement whose final status is non-zero stops the rest of the try body and runs `catch`. `EXIT_CODE` is that status. `false || echo ok` does not enter `catch`, because the statement ends at `0`; `missing-cmd-xyz` returns `127` and does enter `catch`. `exit` still leaves the script. If `catch` exits `0`, later lines in the file still run.

Catch clauses can match specific exit codes:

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

The first matching catch runs. A bare `catch` handles any other bad code and must be last. `catch 0` is not allowed. If nothing matches, the bad status remains. Hard errors and `exit` are still not caught.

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

`vrun` sets `VAELRUN_ARCH` for a `.vrun` script; if already set, its value is normalized. If `ARCH` is unset, `vrun` sets it to that normalized value. If `ARCH` is set and `VAELRUN_ARCH` is not, `VAELRUN_ARCH` becomes the normalized `ARCH`, while `ARCH` stays unchanged. If neither is set, both come from the host. Normalization maps `x86_64` and `x64` to `amd64`; `x86`, `i386`, and `i686` to `amd32`; `aarch64` to `arm64`; and `arm` and `armv7` to `arm32`. Any other value is lowercased and kept, so `riscv64` stays `riscv64`. The installers use `ARCH` if set, otherwise `VAELRUN_ARCH`, otherwise the machine; only `amd64` and `arm64` have a release archive.

For `.vrun` scripts, `vrun` sets the following XDG directories only when each variable is missing or empty. Existing non-empty values are kept, and the directories are not created:

- **Linux:** `XDG_CONFIG_HOME` defaults to `$HOME/.config`, `XDG_DATA_HOME` to `$HOME/.local/share`, `XDG_STATE_HOME` to `$HOME/.local/state`, and `XDG_CACHE_HOME` to `$HOME/.cache`. `XDG_CONFIG_DIRS` defaults to `/etc/xdg`, and `XDG_DATA_DIRS` to `/usr/local/share:/usr/share`. `XDG_RUNTIME_DIR` defaults to `/run/user/$UID` only when `UID` is set.
- **macOS:** config, data, and state default to `$HOME/Library/Application Support`; cache defaults to `$HOME/Library/Caches`. `XDG_RUNTIME_DIR` uses `TMPDIR`, or `/tmp` when `TMPDIR` is unavailable.
- **Windows:** config defaults to `%APPDATA%`; data, state, and cache default to `%LOCALAPPDATA%`. `XDG_RUNTIME_DIR` uses `TEMP`.

When you pass `--sudo` to a `.vrun` script or script alias, `vrun` checks `sudo` against [Trust](/guides/trust/) once before execution starts (refusing a `PATH`-only `sudo` with exit `126`) rather than prefixing `sudo` onto each pipeline stage.

## Built-in file runners

For 35 other suffixes, `vrun` selects a host runtime through `neotales-run-script` (`0.0.0-alpha.5`), or through its own VaelJS registration, and checks that resolved runtime against [Trust](/guides/trust/) before spawning:

| Category | Suffixes | Host runtime and preference |
| --- | --- | --- |
| Shell | `.sh`, `.zsh`, `.fish`, `.bat`, `.cmd` | `.sh` prefers `bash` then `sh`; `.zsh` uses `zsh`; `.fish` uses `fish`; `.bat` and `.cmd` use `cmd.exe` |
| JavaScript and TypeScript | `.ts`, `.tsx`, `.js`, `.mjs`, `.cjs` | `.ts` and `.tsx` use `bun`; `.js`, `.mjs`, and `.cjs` prefer `bun` then `node` |
| VaelJS | `.vjs`, `.vts` | Prefers `vjs` then `vjs-lite` when that file is on disk |
| Python | `.py` | Prefers `python` then `uv` |
| PowerShell | `.ps1` | Prefers `pwsh` then `powershell` (passes `-NoLogo` and `-File` only, never `-ExecutionPolicy` or `-NoProfile`) |
| .NET | `.cs`, `.csx`, `.dll`, `.csproj`, `.fsproj`, `.vbproj` | Runs with `dotnet` |
| Nushell | `.nu` | Runs with `nu` (Nushell) |
| Systems and JVM | `.go`, `.dart`, `.groovy` | Runs with `go`, `dart`, and `groovy` |
| Scripting and scientific | `.rb`, `.exs`, `.lua`, `.php`, `.tcl`, `.awk`, `.jl`, `.pl`, `.rkt`, `.r` | Runs with `ruby`, `elixir`, `lua`, `php`, `tclsh`, `awk`, `julia`, `perl`, `racket`, and `Rscript` |

An `[extensions]` entry in [Config](/guides/config/) replaces the built-in executor for that suffix. A `#!` [shebang](/guides/shebang/) wins over both.

Files ending in `.exe` run directly as the program; `vrun` does not send them to `dotnet`.
`.dll`, `.cs`, `.csx`, and project files still use `dotnet`, while `.bat` and `.cmd` still use
`cmd`. `[extensions]` entries for `.exe`, `.cmd`, or `.bat` are ignored. `vrun` prints a warning
naming the config file and suffix, and keeps the built-in rule.

`.vjs` and `.vts` are VaelJS files: `vrun` runs them with `vjs` when it is on disk, then `vjs-lite`. `.ts` and `.tsx` are not VaelJS unless you map them yourself, for example `.ts = vjs $s` under `[extensions]`.
