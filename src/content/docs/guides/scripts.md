---
title: Scripts
description: Portable .vrun files and the runtimes used for other file suffixes.
---

Write the commands in a `.vrun` file and run the file:

```sh
# ./scripts/build.vrun
cd ./app
dotnet build && dotnet test
```

```sh
vrun ./scripts/build.vrun
```

## A `.vrun` file is not a shell

`vrun` strips a first-line `#!` and runs the rest with `neotales-exec-script` `0.0.0-alpha.3`.

Templates are off. `{{ }}` is not expanded. `if` / `elseif` / `else` is script syntax, not a Go template.

The runner handles:

- pipelines (`|`)
- short-circuit `&&` and `||`
- parenthesized groups `( ... )`
- `if`, `elseif` (`elif`, `else if`), and `else` with `{ }` blocks
- conditions: `true`, `false`, `-e`, `-f`, `-d`, `-z`, `-n`, comparisons, `!`, `&&`, `||`
- `$( ... )` command substitution
- redirections `>`, `>>`, `2>`, `2>>`, `<`, and `<(command)`
- assignments, `export`, `unset`, `dotenv`, `cd`, `pwd`, `pushd`, `popd`, `exit`
- fallback `echo`, `cat`, `print`, `printf`, and `which` when those names are not on `PATH`

`fail_fast` is on: the first top-level statement that returns non-zero stops the file. `&&` and `||` still short-circuit inside a statement.

## Examples

A pipeline:

```sh
printf '%s\n' alpha beta | sort
```

An `&&` / `||` chain:

```sh
dotnet build && dotnet test || echo "build or test failed"
```

An `if` / `else` block:

```sh
if -f ./app.csproj {
    dotnet build
} else {
    echo "run from the project folder"
}
```

More are on [Examples](/guides/examples/).

## Short names and aliases

`vrun ./dir/cmd` runs `./dir/cmd.vrun` when `./dir/cmd` is not already a file. The same applies to `dir/cmd` and to an absolute path. After an alias miss, an unqualified `cmd` also falls back to `<cwd>/cmd.vrun` before `PATH`.

A folder alias can point at a `.vrun` file or hold the same script syntax:

```ini
[alias]
ship = ./path/to/cmd.vrun
pick = if -n "hi" {
        ./bin/yes
    } else {
        ./bin/no
    }
```

A `.vrun` alias runs the file itself with the script runner. Extra alias tokens and extra CLI arguments become script arguments.

## Environment and resolution

The script receives the prepared vaelrun environment and the working directory. Commands inside the file, and inside an alias written as script source, are resolved by `neotales-exec-script`, including `PATH`. `vrun` trust does not re-check those names.

`--sudo` on a `.vrun` file is checked once up front, before the script starts. A PATH-only `sudo` is still exit `126` and the script does not start. `sudo` is not prefixed onto each pipeline stage.

## Other file suffixes

Host runtimes for other suffixes come from `neotales-run-script` `0.0.0-alpha.3`, which builds a `neotales-exec` command. `vrun` still trust-checks that runtime before it runs.

Built-in suffixes include `.sh`, `.ps1`, `.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.py`, `.go`, `.cs`, `.csx`, `.dll`, `.exe`, `.csproj`, `.fsproj`, `.vbproj`, `.rb`, `.nu`, `.exs`, `.lua`, `.php`, `.tcl`, `.fish`, `.groovy`, `.awk`, `.dart`, `.jl`, `.pl`, `.rkt`, `.zsh`, `.bat`, `.cmd`, and `.r`.

`.ps1` uses PowerShell with `-NoLogo` only. `vrun` does not add `-ExecutionPolicy` or `-NoProfile`. `pwsh` is preferred when it can be found. `nushell` runs `nu`.

An `[extensions]` entry replaces the built-in executor for that suffix. A [shebang](/guides/shebang/) still wins over both.
