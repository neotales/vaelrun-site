---
title: Usage
description: Assignments, dotenv files, edit, open, start, shebangs, and .vrun scripts.
---

Tokens before the command are environment assignments or dotenv paths. An assignment looks like `NAME=value`. A path is a dotenv file when it exists and the file name is `.env` or ends in `.env`.

They are merged in order: the parent environment, then each dotenv file, then `-u`, then inline assignments. Later values override. That ordered document is what a secrets injector sees.

A dotenv file is not interpolated. Single quotes in the file stay single quotes. `vrun` expands `$NAME` and `${NAME}` only for an assignment on its own command line. From a shell, single quotes are how you pass that through. The shell expands a bare `$` and a double-quoted one before `vrun` starts.

```sh
vrun MY_VAR='$HOME' ./app
vrun 'MY_VAR=$HOME' ./app
```

```sh
vrun MY_VAR=test ./path/to/.env dotnet build
```

`--env-file <path>` loads a dotenv file even when the name does not match. `--` ends `vrun` parsing. The next token is the command.

## Edit

`-e` / `--edit` opens a file in `$VISUAL`, then `$EDITOR`, then `vi` on Unix or `notepad` on Windows.

```sh
vrun -e ./path/to/file.cs
```

## Open

`open` forces the platform opener. A directory, including `.`, opens in the file manager. An `http://` or `https://` URL opens in the browser.

```sh
vrun .
vrun open ./notes.pdf
```

## Start and detach

`start` launches the command in the background. `--detach` does the same.

```sh
vrun start ghostty
vrun --detach ./server
```

## Shebang

A script with a shebang runs its interpreter, including on Windows. `vrun` reads the `#!` line and executes that interpreter.

## Extension executors

A mapped extension runs the executor from config. Extra arguments are appended. See [Config](/guides/config/).

Without a config override, `vrun` already knows `.sh`, `.ps1`, `.ts`, `.js`, `.go`, `.cs`, `.csproj`, `.py`, `.rb`, `.nu`, `.exs`, `.lua`, `.php`, `.tcl`, `.fish`, `.groovy`, `.awk`, `.dart`, `.jl`, `.pl`, `.rkt`, `.zsh`, `.bat`, `.cmd`, and `.r`. `.py` uses `uv` only when `python` is not found.

## .vrun scripts

A `*.vrun` file is one command graph per line, not a shell. `#` starts a comment. A leading `#!` line is skipped.

`|`, `&&`, `||`, and `;` join commands on a line. A failing line stops the file unless `||` handled it.

```sh
dotnet build && dotnet test
cargo test | head
missing-tool || echo skipped
```
