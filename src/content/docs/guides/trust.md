---
title: Trust
description: How vrun restricts PATH-only launches, built-in tool hints, exemptions, and trust overrides.
---

Trust controls which executables `vrun` is willing to launch directly. By default, bare command names found only on `PATH` are refused with exit code `126`:

```sh
vrun ls          # refused with exit 126 when trust is on
vrun ./ls        # allowed because the relative path contains a separator
```

## When a program is allowed

With trust enabled (the default), `vrun` allows an executable only when one of the following holds:

- The command token is an absolute path.
- The command token is a relative path containing a directory separator (`/` or `\`).
- The bare name resolves inside a configured `[bin]` directory.
- The bare name matches a built-in tool hint whose executable exists on disk.

A bare name found only on `PATH` fails with exit code `126`. If no executable resolves anywhere, `vrun` exits with code `127`.

## Built-in tool hints

Five common tools resolve directly from standard install locations even when trust is on and `[bin]` is empty:

| Tool | Checked locations |
| --- | --- |
| `dotnet` | `$DOTNET_ROOT/dotnet`, `$ProgramFiles/dotnet/dotnet`, `/usr/share/dotnet/dotnet`, `/usr/local/share/dotnet/dotnet` |
| `go` | `$GOROOT/bin/go`, `/usr/local/go/bin/go`, `/usr/lib/go/bin/go` |
| `pwsh` | `/usr/bin/pwsh`, `/usr/local/bin/pwsh`, `$ProgramFiles/PowerShell/7/pwsh.exe`, `$ProgramFiles/PowerShell/7-preview/pwsh.exe` |
| `bun` | `~/.bun/bin/bun`, `/usr/local/bin/bun` |
| `ghostty` | `/usr/bin/ghostty`, `/usr/local/bin/ghostty` |

On Windows, `dotnet`, `go`, and `bun` check `.exe` suffixes. Built-in script runtimes resolved via registered paths in `neotales-exec` also pass runtime trust, whereas shims placed on `PATH` by version managers (such as `mise`, Homebrew, or Volta) are refused unless their `bin` directory is added to `[bin]` or trust is turned off.

:::tip
To use tools installed via Homebrew, `mise`, or Volta without passing `--no-trust`, add their shim or bin directories under `[bin]` in `~/.config/vaelrun/config.ini`.
:::

## Scope and exemptions

Trust checks apply to:

- Direct commands launched by `vrun`
- Host runtimes for built-in script suffixes and `[extensions]` templates
- Interpreters parsed from `#!` [shebangs](/guides/shebang/)
- `sudo` when `--sudo` is passed
- The `[secrets] injector` program (see [Secrets](/guides/secrets/))

Three launch paths are exempt and allow `PATH` hits even when trust is enabled:

- Commands executed inside a `.vrun` file or an inline script `[alias]` (resolved by `neotales-exec-script`; see [Scripts](/guides/scripts/))
- Text editors invoked via `-e` / `--edit` (`$VISUAL`, `$EDITOR`, `vi`, `notepad`)
- Platform openers (`xdg-open`, `open`, `wslview`, `explorer.exe`)

## Trust controls and overrides

`vrun` does not have a separate `trust` subcommand; configure trust using CLI flags or INI settings:

| Control | Scope | Behavior |
| --- | --- | --- |
| `--trust` | CLI flag (single run) | Forces trust checks on, overriding `[trust] mode = off`. |
| `--no-trust` | CLI flag (single run) | Disables trust checks for the run, allowing `PATH` hits. |
| `[trust] mode = on` | Global `config.ini` | Enables trust checks by default (initial default). |
| `[trust] mode = off` | Global `config.ini` | Disables trust checks by default across invocations. |
| `[bin]` | Global or folder INI | Whitelists one directory per line for bare command lookup. |

A `[trust]` section placed in a folder `vrun.ini` or `.vrun.ini` is ignored so project folders cannot disable trust for callers. See [Config](/guides/config/).
