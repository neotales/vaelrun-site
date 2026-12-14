---
title: Examples
description: Copy-paste recipes for variables, dotenv files, scripts, aliases, tools, and secrets.
---

Each example is complete. The `vrun` commands work the same on Linux, macOS, and Windows; adjust file paths or helper shell snippets for your operating system.

## Set one variable and run a program

```sh
vrun MY_VAR=test ./app
```

`MY_VAR` is present in `./app` for that invocation only, and your shell environment stays untouched. See [Usage](/guides/usage/).

## Load `.env`, then override one value

```sh
vrun ./.env MY_VAR=override ./app
```

The dotenv file loads first, and the inline assignment overrides `MY_VAR`. Use `--env-file <path>` when the filename does not end in `.env`:

```sh
vrun --env-file ./config/staging.env ./app
```

The merge order is parent environment, dotenv files, `-u`, then inline assignments.

## Pass a variable through without shell expansion

In POSIX shells or PowerShell, single quotes keep `$HOME` literal so `vrun` expands it instead:

```sh
vrun MY_VAR='$HOME' ./app
vrun 'MY_VAR=$HOME' ./app
```

In Windows `cmd.exe`, leave the assignment unquoted (`vrun MY_VAR=$USERPROFILE ./app.exe`) or use a `.env` file, because `cmd.exe` preserves single quotes literally.

Dotenv files are always loaded literally without expansion. Only command-line assignments expand, and only after the secrets injector returns.

## Open the current folder, a PDF, and a URL

```sh
vrun .
vrun ./manual.pdf
vrun https://vaelrun.dev
```

A directory opens in the file manager, a document opens with the platform opener, and a URL opens in your browser when `[open] urls` is `on` in global [Config](/guides/config/).
A folder open exits `0` when the opener started.

## Edit a file with `-e`

```sh
vrun -e ./vrun.ini
```

`-e` (`--edit`) opens the file in `$VISUAL`, then `$EDITOR`, then `vi` on Unix or `notepad` on Windows.

## Run a script in the background with `--detach`

```sh
vrun --detach ./server
```

`--detach` starts the process in the background and returns `0` without waiting. The `start` subcommand enables `--detach` automatically.

## Omit `.vrun` on script paths

```sh
vrun ./dir/cmd
```

When `./dir/cmd` is not an existing file or directory, `vrun` runs `./dir/cmd.vrun` directly. See [Scripts](/guides/scripts/) for full short-name and alias rules.

## Run a `.vrun` file with a pipeline

```sh
# ./scripts/sort-list.vrun
printf '%s\n' beta alpha | sort
```

```sh
vrun ./scripts/sort-list.vrun
```

## Chain commands with `&&` and `||`

```sh
# ./scripts/test.vrun
dotnet build && dotnet test || echo "build or test failed"
```

```sh
vrun ./scripts/test.vrun
```

`&&` and `||` short-circuit within the statement, and execution stops on the first top-level statement that fails.

A missing command returns `127` and can be handled by `||` inside the statement:

```sh
missing-cmd-xyz || echo or-ok
```

## Conditionals with `if` / `else` in a `.vrun` file

```sh
# ./scripts/pick.vrun
if -f ./app.csproj {
    dotnet build
} else {
    echo "run from the project folder"
}
```

```sh
vrun ./scripts/pick.vrun
```

`if` and `else` are native `.vrun` script syntax. See [Scripts](/guides/scripts/).

## Branch on the host operating system

`neotales-exec-script` (`0.1.2`) provides five immutable, script-only runtime facts directly in every `.vrun` script. They are read-only: they cannot be assigned, exported, unset, loaded via `dotenv`, assigned via `:=`, or used as a `for` loop variable, and they are not copied to child process environments.

| Builtin            | Value                                                                |
|--------------------|----------------------------------------------------------------------|
| `$VAEL_OS`         | Target OS: `linux`, `macos`, `windows`, etc. (`macos`, not `darwin`) |
| `$VAEL_ARCH`       | Target architecture: `x86_64`, `aarch64`, etc.                       |
| `$VAEL_OS_FAMILY`  | `unix` or `windows`                                                  |
| `$VAEL_EXE_SUFFIX` | `.exe` on Windows, empty on Unix                                     |
| `$VAEL_PATH_SEP`   | `\` on Windows, `/` on Unix                                          |

```sh
# ./scripts/os.vrun
if "$VAEL_OS" == "windows" {
    echo "windows$VAEL_EXE_SUFFIX"
} else if "$VAEL_OS" == "macos" {
    echo macos
} else if "$VAEL_OS_FAMILY" == "unix" {
    echo "$VAEL_OS $VAEL_ARCH"
}
```

```sh
vrun ./scripts/os.vrun
```

> **NOTE:** Migration: `vrun` no longer injects `VAELRUN_OS` or `VAELRUN_ARCH` (or synthesizes `OS` / `ARCH`) into `.vrun` scripts, because `$VAEL_OS`, `$VAEL_ARCH`, and `$VAEL_OS_FAMILY` are built in. Replace `$VAELRUN_OS` with `$VAEL_OS` (note `macos`, not `darwin`) and `$VAELRUN_ARCH` with `$VAEL_ARCH`. Installer architecture selection is unchanged; see [Install](/guides/install/). See [Scripts](/guides/scripts/) for XDG directory defaults.

Go templates (`gotmpl`) and Sprig functions were removed in `neotales-exec-script 0.1.0`: `.vrun` now has native loops, conditionals, `switch`, `try` / `catch`, checked arithmetic, parameter defaults (`${V:-fallback}`, `${V:=fallback}`, `${V:?msg}`), and the `$VAEL_*` builtins above, so no separate template pass is needed. `{{ }}` is ordinary literal text.

## Loop over arguments, a range, lines, and files

```sh
# ./scripts/each.vrun
for ARG in "$@" {
    echo "arg: $ARG"
}

for N in 1..4 {
    echo "n=$N"
}

for N in 1..=3 {
    echo "n=$N"
}

for LINE in lines < ./names.txt {
    echo "line: $LINE"
}

for FILE in glob "src/*.txt" {
    echo "file: $FILE"
}
```

```sh
vrun ./scripts/each.vrun alpha "b c"
```

- `"$@"` preserves argument boundaries, empty strings, and whitespace; `$#` is the argument count and `$1` .. `$N` are individual arguments. `shift [N]` drops leading arguments (default `1`).
- `1..4` excludes the end; `1..=3` includes it.
- `lines < FILE` (or `lines $(...)`) strips a trailing CR and preserves interior empty lines. `glob "PATTERN"` is relative to the script working directory, matches `*` and `?` per path component, returns UTF-8 names sorted by bytes, skips dotfiles, rejects `**`, absolute patterns, and `..`, and does not follow directory symlinks.
- `.vrun` has no bash-style mutable array variables (`arr=(...)`); use `"$@"`, word lists, or `lines` / `glob` in `for` loops.
- `while CONDITION { ... }` reevaluates its condition each iteration. `break` and `continue` work as in other shells, and the loop variable's previous binding is restored on exit.
- Limits: 100,000 loop-body entries and a 5-minute timeout by default.

## Arithmetic and parameter defaults

```sh
# ./scripts/calc.vrun
echo $(( $# * 2 + 1 ))
echo "${NAME:-anon}"
echo "${NAME:=anon}"
echo "$$NAME"
missing-cmd-xyz || echo "handled"
! false && echo negated-ok
```

- `$(( ... ))` is checked 64-bit integer arithmetic (`+`, `-`, `*`, `/`, `%`, unary `+` / `-`, parentheses, `$VAR`, `$1`, `$#`); overflow, division by zero, and non-numeric operands are errors.
- `${V:-fallback}` uses the fallback when `V` is missing or empty (also spelled `${V:fallback}`); `${V:=fallback}` also assigns it; `${V:?msg}` errors when `V` is missing or empty. `$$` is a literal `$`.
- `!` negates a completed pipeline status. `set -e` / `set +e` toggles fail-fast. Tests include `-s`, `-L`, and `-x` alongside `-e`, `-f`, `-d`, `-z`, and `-n`, plus numeric comparisons.

## Redirect output, input, and errors

```sh
# ./scripts/log.vrun
cmd >build.log 2>&1
cmd 2>&1 >build.log
echo done &>>build.log
cat <<< "hello $VAEL_OS"
cat <<EOF
os=$VAEL_OS arch=$VAEL_ARCH
EOF
cat <<'EOF'
os=$VAEL_OS arch=$VAEL_ARCH
EOF
diff ./expected.txt < ( ./actual )
cmd >/dev/null 2>/dev/null
```

- Redirections apply in source order: `>build.log 2>&1` joins both streams in the file; `2>&1 >build.log` leaves stderr on the original stdout route.
- `<<< WORD` feeds a here-string. `<<EOF` expands its body; `<<'EOF'` keeps it literal. `< ( SCRIPT )` feeds process-substitution stdout as stdin. `/dev/null` discards output portably on every platform.
- Full form list: `>`, `>>`, `2>`, `2>>`, `<`, `2>&1`, `1>&2`, `&>`, `&>>`, `<<< WORD`, `<<EOF` / `<<'EOF'`, `< ( SCRIPT )`. See [Scripts](/guides/scripts/).

## Use the portable fallback utilities

When a name is not on the script `PATH`, the runner provides `sleep`, `rm`, `cp`, `mv`, and `touch` (alongside `echo`, `print`, `printf`, `cat`, `which`, and `mkdir`):

```sh
# ./scripts/files.vrun
mkdir -p build/out
cp src/main.txt build/out/
mv build/out/main.txt build/out/app.txt
touch build/out/app.txt
sleep 250ms
rm build/out/app.txt
rm -rf build/out
```

- `sleep` takes one nonnegative decimal seconds operand, or an integral `ms` operand.
- `rm` supports `-r` / `-R`, `-f`, and `-rf`; it refuses the filesystem root and does not traverse symlinks.
- `cp` supports `-r` / `-R` and does not traverse symlinks or copy a file onto itself; `mv` supports `-f` to replace a non-directory entry; `touch` creates or updates modification time without truncating, and rejects symlinks.
- Every stage of a multi-stage pipeline runs in an isolated scope, so move `cd`, `export`, `set`, and `shift` out of a pipeline when the parent script state must change.

## Run a file through `#!/usr/bin/env`

```py
#!/usr/bin/env python3
print("hello")
```

```sh
vrun ./hello
```

`/usr/bin/env` is a marker, not a program `vrun` tries to execute. It reads the program name after `env` and launches that. On Windows it never looks for `C:\usr\bin\env`. See [Shebang](/guides/shebang/).

## Run a `.vjs` file with VaelJS

```js
// ./app.vjs
print("hello from VaelJS")
```

```sh
vrun ./app.vjs
```

`.vjs` and `.vts` prefer `vjs`, then `vjs-lite`, when that file is on disk. `.ts` and `.tsx` are not VaelJS by default: they stay on `bun`. Point a suffix at VaelJS explicitly when you want it:

```ini
[extensions]
.ts = vjs $s
```

## Point a folder `vrun.ini` alias at a `.vrun` file

```ini
# ./vrun.ini
[alias]
ship = ./scripts/ship.vrun
```

```sh
vrun ship
```

`vrun` executes `./scripts/ship.vrun` directly with the script runner, forwarding any extra alias tokens and CLI arguments to the script. If both files exist, `.vrun.ini` overrides `vrun.ini` for matching alias keys. See [Config](/guides/config/).

## Write a multiline `if` / `else` alias in `vrun.ini`

```ini
# ./vrun.ini
[alias]
pick = if -n "hi" {
        ./bin/yes
    } else {
        ./bin/no
    }
```

```sh
vrun pick
```

Indented lines continue the previous alias value joined by newlines, while any unindented `key = value` line starts a new alias.

## Whitelist a project `[bin]` directory

```ini
# ./vrun.ini
[bin]
./tools
```

With `./tools` listed under `[bin]`, `vrun` trusts bare names resolved inside that folder:

```sh
vrun mytool
```

Without `[bin]` (or `--no-trust`), a bare command found only on `PATH` fails with exit `126`. The same rule applies to secrets injectors and [shebang](/guides/shebang/) interpreters. See [Trust](/guides/trust/).

## Wire a secrets injector in config

```ini
# ~/.config/vaelrun/config.ini
[secrets]
injector = ./scripts/inject
```

```sh
#!/bin/sh
# stdin carries the merged dotenv document from vrun.
# stdout replaces the child environment.
cat
token="$(tr -d '\r\n' < /run/secrets/api_token)"
printf 'API_TOKEN="%s"\n' "$token"
```

`vrun` sends the merged environment on stdin and replaces the child environment with the dotenv document returned on stdout. Quote values that contain spaces, `#`, quotes, or newlines so stdout stays valid dotenv, and check [Secrets](/guides/secrets/) for full error and trust rules.

## Catch a missing command in a `.vrun` file

```sh
# ./scripts/recover.vrun
try {
    missing-cmd-xyz
} catch 127 {
    echo missing
} catch {
    echo "failed $EXIT_CODE"
}
```

- This catches a bad exit code only.
- A timeout still stops the file.
- A bad `cd` still stops the file.
- See [Scripts](/guides/scripts/) for the full rules.

## Switch on a value in a `.vrun` file

```sh
# ./scripts/kind.vrun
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

- A case does not fall through unless it ends with `fallthrough`.
- `break` leaves the switch.
- `return` leaves the script.
- See [Scripts](/guides/scripts/) for the full rules.
