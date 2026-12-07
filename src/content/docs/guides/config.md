---
title: Config
description: Where vrun loads config.ini and vrun.ini files, how global and folder overlays merge, and what each INI section configures.
---

Place a `vrun.ini` file beside your project to share folder aliases, extension overrides, and `[bin]` paths:

```ini
# ./vrun.ini
[alias]
build = ./scripts/build.ps1 -c Release

[bin]
./tools
```

Missing config files are ignored, while malformed INI files fail with exit `1`.

Comments begin with `#` or `;` at the start of a line or after ASCII whitespace outside single or double quotes. A `#` or `;` attached directly inside an unquoted token without preceding whitespace is kept as part of the value.

## Search order

`vrun` reads configuration files in the following order, where `-C` determines `<cwd>` (see [Usage](/guides/usage/)):

1. `/etc/vaelrun/config.ini` (checked on all platforms, including Windows)
2. `C:\ProgramData\vaelrun\etc\config.ini` (Windows only)
3. `~/.config/vaelrun/config.ini` (`~` reads `$HOME`, falling back to `%USERPROFILE%` on Windows when `HOME` is unset)
4. `$VAELRUN_CONFIG` (if set)
5. `<cwd>/vrun.ini`
6. `<cwd>/.vrun.ini`

Later files replace earlier values by key for `[alias]`, `[extensions]`, `[trust]`, `[open]`, and `[secrets]`. `[bin]`, `[detach]`, and `[scripts]` append across files instead.

## Summary of INI sections

| Section | Merge rule | Allowed in folder `vrun.ini`? | Purpose |
| --- | --- | --- | --- |
| `[alias]` | Replaces by key | Yes | Maps names to argvs, `.vrun` paths, or exec-script source |
| `[extensions]` | Replaces by key | Yes | Maps file suffixes to `$s` argv templates |
| `[bin]` | Appends (deduplicated) | Yes | Lists directories trusted for bare command resolution |
| `[detach]` | Appends (case-insensitive) | Yes | Lists programs detached from the console on spawn |
| `[scripts]` | Appends (deduplicated) | Yes | Lists extra suffixes sniffed for `#!` shebangs |
| `[secrets]` | Replaces `injector` | Yes | Configures the stdin/stdout dotenv secrets injector |
| `[trust]` | Replaces `mode` | Ignored | Sets default trust (`on` or `off`) in global config only |
| `[open]` | Replaces by key | Ignored | Sets `urls` and `wsl-xdg-open` in global config only |

## Folder config security rules

Steps 5 and 6 (`<cwd>/vrun.ini` and `<cwd>/.vrun.ini`) are folder files, where `.vrun.ini` wins over `vrun.ini` for matching keys.

:::caution
In folder files (`vrun.ini` and `.vrun.ini`), `[trust]` and `[open]` are ignored completely. Setting `[trust] mode = off` or `[open] urls = maybe` in a project folder neither applies nor raises a parse error. By contrast, `[secrets]` stays active in folder files, and any folder-configured injector must still pass `[trust]`.
:::

```ini
# ./vrun.ini
[alias]
build = ./scripts/build.ps1 -c Release

[extensions]
.cs = dotnet run --project $s

[bin]
./tools

[trust]
mode = off
```

In this folder file, `[alias]`, `[extensions]`, and `[bin]` apply, while `[trust]` is ignored so trust stays active.

## Sections

### `[extensions]`

Maps a suffix to an argv template, where `$s` expands to the target file path:

```ini
[extensions]
.cs = dotnet run --project $s
```

An `[extensions]` entry replaces the built-in executor for that suffix. See [Scripts](/guides/scripts/).

`.vjs` and `.vts` already prefer `vjs` then `vjs-lite`. To run TypeScript through VaelJS as well, map it explicitly:

```ini
[extensions]
.ts = vjs $s
.vjs = vjs $s
```

### `[bin]`

Lists one trusted directory per line with no `=`:

```ini
[bin]
/usr/local/bin
~/bin
./tools
```

`vrun` expands `~` and `~/...` against `$HOME` (or `%USERPROFILE%` on Windows), resolves relative paths against the working directory (`-C`), and deduplicates identical directories after expansion. Bare command names resolved inside these directories pass [Trust](/guides/trust/).

### `[alias]`

Maps a short name to an argv, a `.vrun` file, or exec-script source:

```ini
[alias]
build = dotnet build
```

When the first token of an alias value ends in `.vrun`, or matches `<token>.vrun` on disk relative to `-C`, `vrun` executes that `.vrun` file directly with the script runner. Extra tokens in the alias and extra CLI arguments become script arguments:

```ini
[alias]
cmd = ./path/to/cmd.vrun
```

An indented line that is not a new `key = value` entry continues the previous alias joined with a newline:

```ini
[alias]
pick = if -n "hi" {
        ./bin/yes
    } else {
        ./bin/no
    }
```

An alias value containing a newline, `|`, `&&`, `||`, or starting with `if` runs as exec-script source with templates disabled. All other alias values split as quoted argv. Aliases do not expand recursively into other aliases, and because leading `if` selects script mode, an alias value starting with `if` (such as `ifconfig`) runs as script source rather than plain argv.

### `[trust]`

Accepts `mode = on` or `mode = off`. Trust defaults to `on`. Only global configuration files apply `[trust]`. See [Trust](/guides/trust/).

### `[detach]`

Lists bare program names, one per line with no `=`, that must detach from the console when started:

```ini
[detach]
alacritty
code
```

Matches are case-insensitive against the resolved executable filename, its stem without `.exe`, or the typed command token. `ghostty` is detached automatically on all platforms without needing an entry here.

### `[scripts]`

Lists one suffix per line with no `=`. Those files are sniffed for `#!` shebangs rather than invoking an extension executor directly. See [Shebang](/guides/shebang/).

### `[open]`

Controls implicit opening in global configuration files:

- `urls = on|off` (default `on`): enables or disables opening `http://` and `https://` targets in your browser.
- `wsl-xdg-open = on|off` (default `off`): under Windows Subsystem for Linux (WSL), `vrun` opens targets with `wslview` if installed or `explorer.exe` otherwise. Setting `wsl-xdg-open = on` forces `xdg-open` instead. This option has no effect outside WSL.

### `[secrets]`

Configures `[secrets] injector = <command>` to load or replace environment variables through an external hook. An empty `injector =` disables an injector inherited from an earlier config file. See [Secrets](/guides/secrets/) and [Examples](/guides/examples/).

## Strictness

Unknown sections and unknown keys fail parsing with exit code `1`, except inside ignored `[trust]` and `[open]` blocks within folder files.
