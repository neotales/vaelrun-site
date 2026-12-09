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

`vrun` strips a leading `#!` line if present and passes the remaining source directly to `neotales-exec-script` (`0.0.0-alpha.3`). Because `vrun` executes the script in-process rather than spawning the `#!` interpreter, `#!/usr/bin/env vrun` works on Unix without infinite recursion.

Template interpolation is disabled inside `.vrun` scripts, so `{{ }}` stays literal and `if` / `elseif` / `else` blocks are native script syntax.

The runner supports:

- Pipelines (`|`) and short-circuit `&&` / `||`
- Parenthesized groups (`( ... )`)
- `if`, `elseif` (`elif`, `else if`), and `else` blocks using `{ }`
- Conditions: `true`, `false`, `-e`, `-f`, `-d`, `-z`, `-n`, comparisons, `!`, `&&`, and `||`
- Command substitution (`$( ... )`)
- Redirections (`>`, `>>`, `2>`, `2>>`, `<`, and `<(command)`)
- Builtins: `export`, `unset`, `dotenv`, `cd`, `pwd`, `pushd`, `popd`, and `exit`
- Fallbacks for `echo`, `cat`, `print`, `printf`, and `which` when those binaries are absent from `PATH`

Execution stops at the first top-level statement that returns a non-zero exit code, while `&&` and `||` continue to short-circuit within a single statement.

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

When you pass `--sudo` to a `.vrun` script or script alias, `vrun` checks `sudo` against [Trust](/guides/trust/) once before execution starts (refusing a `PATH`-only `sudo` with exit `126`) rather than prefixing `sudo` onto each pipeline stage.

## Built-in file runners

For 35 other suffixes, `vrun` selects a host runtime through `neotales-run-script` (`0.0.0-alpha.3`), or through its own VaelJS registration, and checks that resolved runtime against [Trust](/guides/trust/) before spawning:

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
