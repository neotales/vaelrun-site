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

`vrun` sets `VAELRUN_OS` for every `.vrun` file and inline script alias, so one script can branch on the platform. Compare `VAELRUN_OS` in `if` / `else if` / `else`:

```sh
# ./scripts/os.vrun
if "$VAELRUN_OS" == "windows" {
    echo windows
} else if "$VAELRUN_OS" == "darwin" {
    echo darwin
} else {
    echo linux
}
```

```sh
vrun ./scripts/os.vrun
```

The generated value is the host's `std::env::consts::OS` name, with Apple's `macos` reported as `darwin`. On the common hosts that is `windows`, `darwin`, `linux`, `freebsd`, `netbsd`, `openbsd`, `dragonfly`, `android`, or `ios`, and every other Rust target string — `solaris`, `illumos`, `aix`, `hurd`, `haiku`, `redox`, `fuchsia`, `vxworks`, `espidf`, `horizon`, `vita`, `emscripten`, `wasi`, `hermit`, `cuda`, `none` — is passed through unchanged. A custom or future Rust target still works because `vrun` never substitutes `linux` for a name it does not know.

A `VAELRUN_OS` already present in the environment is kept exactly, so you can force a branch while testing.

`vrun` also sets `OS` only when it is absent, to the same host name. An `OS` the system or the user already set is left alone: its spelling and value are not rewritten, and `VAELRUN_OS` remains the normalized name to compare. The known aliases are normalized — `Windows_NT` and `win32` become `windows`, and `Darwin`, `macos`, `mac`, and `osx` become `darwin` — while any other existing `OS` value is lowercased and used as given.

## Read the normalized architecture

- `vrun` sets `VAELRUN_ARCH` for a `.vrun` script.
- If `VAELRUN_ARCH` is set, it is normalized.
- If `ARCH` is missing or empty, it becomes that normalized value.
- If `ARCH` is set and `VAELRUN_ARCH` is not, `VAELRUN_ARCH` is the normalized `ARCH`.
- In that case, `ARCH` stays unchanged.
- If neither variable is set, both come from the host.

Names are matched without regard to case:

| Input                                                         | VAELRUN_ARCH |
|---------------------------------------------------------------|--------------|
| `amd64`, `x86_64`, `x64`                                      | `amd64`      |
| `amd32`, `x86`, `i386`, `i486`, `i586`, `i686`, `ia32`        | `amd32`      |
| `arm64`, `aarch64`, `arm64ec`                                 | `arm64`      |
| `arm32`, `arm`, `armv6`, `armv6l`, `armv7`, `armv7l`, `armhf` | `arm32`      |

Any other value is lowercased and kept.
`riscv64` stays `riscv64`.

```sh
# ./scripts/arch.vrun
echo "$VAELRUN_ARCH"
echo "$ARCH"
```

- Installers use `ARCH` when set, otherwise `VAELRUN_ARCH`, otherwise the machine.
- `amd64` selects the `x86_64` archive.
- `arm64` selects the `aarch64` archive.
- `amd32`, `arm32`, and any other name fail as unsupported.
See [Scripts](/guides/scripts/) for XDG directory defaults.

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
