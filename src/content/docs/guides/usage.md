---
title: Usage
description: Assignments, dotenv files, flags, what gets run, and exit codes.
---

## What you type

Tokens before the command are `NAME=value` assignments or dotenv paths.

```sh
vrun MY_VAR=test ./.env ./app
```

A bare path counts as a dotenv file only when it exists and its name is `.env` or ends in `.env`. Inline assignments win over dotenv files.

## Variables

`vrun` builds one ordered environment document:

1. The parent environment.
2. Dotenv files, in the order you gave them.
3. `-u` / `--unset`.
4. Inline assignments.

Later values override earlier ones. A secrets injector receives that ordered document. See [Secrets](/guides/secrets/).

Dotenv files are not expanded, including single quotes. Only command-line assignments expand, and only after the injector returns. A key that exists only because the injector added it is not expanded.

Your shell expands a bare `$` and a double-quoted one before `vrun` starts. Use single quotes to pass the assignment through:

```sh
vrun MY_VAR='$HOME' ./app
vrun 'MY_VAR=$HOME' ./app
```

## Flags

Flags apply only before the command.

- `-e` / `--edit` opens a file in `$VISUAL`, then `$EDITOR`, then `vi` on Unix or `notepad` on Windows.
- `--env-file <path>` loads a dotenv file even when the name does not match.
- `-C` / `--chdir` changes the working directory.
- `-u` / `--unset` removes a variable.
- `--trust` / `--no-trust` override config.
- `--detach` does not wait. `start` does the same.
- `--sudo` prefixes the resolved argv with `sudo` after resolution. It is not an implicit escalation.
- `--` ends vrun parsing. The next token is the command, even if it is `open` or `.`.
- `-h` / `--help` is help only before the command. Help prints `vaelrun`, the version, and the invoked name.
- `--version` prints the version.

## What vrun does with the command

The first match wins:

1. `open`, `start`, `run`, and `complete` are subcommands when they are the first command token.
2. A directory, including `.`, opens in the file manager.
3. `http://` and `https://` open in the browser when `[open] urls` is on.
4. `*.vrun` runs as a portable script. See [Scripts](/guides/scripts/).
5. A path with no suffix, such as `./dir/cmd`, runs `./dir/cmd.vrun` when `cmd` is not already a file. An unqualified `cmd` falls back to `<cwd>/cmd.vrun` after an alias miss, before `PATH`.
6. A mapped extension runs its executor. Extra arguments are appended.
7. A shebang script runs its interpreter, including on Windows. A shebang wins over an extension executor.
8. An executable file runs.
9. Anything else with no mapping opens with the platform opener, unless `run` was asked to execute it.

`run` forces execute and skips the document opener. `open` forces the opener. `start` detaches. `complete bash|zsh|fish|pwsh` prints a completion script.

## Exit codes

- `0` success, including a detach that spawned.
- A waited command returns the child's status.
- `2` usage.
- `126` trust refusal or a file that cannot be executed.
- `127` not found.
- `1` config, script, or IO error.
