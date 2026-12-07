---
title: Examples
description: Copy-paste recipes for variables, dotenv files, scripts, aliases, tools, and secrets.
---

Each block is complete. Change the paths to match your machine. The commands work the same on Linux, macOS, and Windows.

## Set one variable and run a program

```sh
vrun MY_VAR=test ./app
```

`MY_VAR` is in the environment of `./app` for that run only. Your shell is unchanged.

## Load `.env`, then override one value

```sh
vrun ./.env MY_VAR=override ./app
```

The file loads first. The inline assignment wins. `--env-file <path>` loads a dotenv file even when its name is not `.env`:

```sh
vrun --env-file ./config/staging.env ./app
```

Merge order is parent environment, dotenv files, `-u`, then inline assignments.

## Pass a variable through without the shell expanding it

```sh
vrun MY_VAR='$HOME' ./app
```

The single quotes stop your shell. `vrun` expands `$HOME` from its own environment and passes the value to `./app`. This form works too:

```sh
vrun 'MY_VAR=$HOME' ./app
```

Dotenv files are not expanded, including single quotes. Only command-line assignments expand, and only after the secrets injector returns.

## Open the current folder, a PDF, and a URL

```sh
vrun .
vrun ./manual.pdf
vrun https://vaelrun.dev
```

A directory opens in the file manager. A URL opens in the browser when `[open] urls` is on. A document such as a PDF opens with the platform opener.

## Edit a file with `-e`

```sh
vrun -e ./vrun.ini
```

`-e` (also `--edit`) uses `$VISUAL`, then `$EDITOR`, then `vi` on Unix or `notepad` on Windows.

## Run a script in the background with `--detach`

```sh
vrun --detach ./server
```

`--detach` does not wait. `start` does the same thing. A detach that spawns exits `0`.

## Run `./dir/cmd` when the file is `./dir/cmd.vrun`

```sh
vrun ./dir/cmd
```

When `./dir/cmd` is not already a file, `vrun` runs `./dir/cmd.vrun`. The same applies to `dir/cmd` and to an absolute path.

## A `.vrun` file with a pipe

```sh
# ./scripts/sort-list.vrun
printf '%s\n' beta alpha | sort
```

```sh
vrun ./scripts/sort-list.vrun
```

## A `.vrun` file with `&&` and `||`

```sh
# ./scripts/test.vrun
dotnet build && dotnet test || echo "build or test failed"
```

```sh
vrun ./scripts/test.vrun
```

`&&` and `||` short-circuit inside the statement. The file stops on the first top-level line that fails.

## A `.vrun` file with `if` / `else` and no `{{`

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

`if` / `else` is script syntax, not a template. Templates are off, so `{{ }}` is not expanded.

## A folder `vrun.ini` alias that points at `./scripts/ship.vrun`

```ini
# ./vrun.ini
[alias]
ship = ./scripts/ship.vrun
```

```sh
vrun ship
```

`vrun` runs the file itself with the script runner. Extra alias tokens and extra CLI arguments become script arguments. If both files exist, `.vrun.ini` wins over `vrun.ini` for the same alias or extension.

## A folder alias whose value is an indented `if` / `else`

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

An indented line continues the previous alias value, joined with a newline. A line with `key = value` starts a new alias. That is enough to hold `if` / `else` without a template.

## A `[bin]` directory so a tool name is allowed

```ini
# ./vrun.ini
[bin]
./tools
```

With `./tools` listed, a program inside that directory can be launched by name:

```sh
vrun mytool
```

If you skip the `[bin]` entry, a bare name found only on `PATH` is refused with exit `126`. The same rule applies to the secrets injector and to shebang interpreters.

## A secrets injector that reads dotenv on stdin and prints dotenv on stdout

```ini
# ~/.config/vaelrun/config.ini
[secrets]
injector = ./scripts/inject
```

```sh
#!/bin/sh
# stdin is a dotenv document from vrun. stdout is the dotenv the program gets.
cat
printf 'API_TOKEN=%s\n' "$(cat /run/secrets/api_token)"
```

`vrun` writes the merged environment to the injector on stdin. The injector prints a dotenv document back on stdout, and vrun replaces the environment with it. A non-zero status stops the run before the program starts.

If you skip the injector, a secret left in a dotenv file is sent to the program as-is. The injector is where you keep secrets out of files and out of the environment your shell already has.
