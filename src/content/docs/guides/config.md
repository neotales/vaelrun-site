---
title: Config
description: Where vrun looks for INI, what each section does, and which file wins.
---

Put a `vrun.ini` next to the work and it applies there:

```ini
# ./vrun.ini
[alias]
build = ./scripts/build.ps1 -c Release

[bin]
./tools
```

A missing file is ignored. A file that does not parse is an error.

Later files override earlier ones for the same extension, alias, trust key, secrets injector, or open key. `[bin]`, `[detach]`, and `[scripts]` append instead. The other sections replace by key.

## Search order

1. `/etc/vaelrun/config.ini`
2. `C:\ProgramData\vaelrun\etc\config.ini` on Windows only
3. `~/.config/vaelrun/config.ini`
4. `$VAELRUN_CONFIG` if set
5. `<cwd>/vrun.ini`
6. `<cwd>/.vrun.ini`

The working directory is the parsed `-C` directory, not the process directory.

## Folder config

Steps 5 and 6 are the folder files. `.vrun.ini` wins over `vrun.ini` for the same alias or extension. `[bin]`, `[detach]`, and `[scripts]` still append.

In a folder file only, `[trust]` and `[open]` are ignored completely. They are not applied, and a bad value such as `urls = maybe` is not an error. Global files still parse and apply both sections.

The other folder sections stay valid: `[alias]`, `[extensions]`, `[bin]`, `[detach]`, `[scripts]`, and `[secrets]`.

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

The `[trust]` block in this folder file is ignored. Trust stays on.

## Sections

### `[extensions]`

Maps a suffix to an argv template. `$s` is the subject path.

```ini
[extensions]
.cs = dotnet run --project $s
```

An entry replaces the built-in executor for that suffix. See [Scripts](/guides/scripts/).

### `[bin]`

One directory per line, no key. A name that resolves inside one of these directories is trusted.

```ini
[bin]
/usr/local/bin
C:\Tools\bin
```

### `[alias]`

Maps a name to an argv, a `.vrun` path, or exec-script source.

```ini
[alias]
build = dotnet build
```

A value whose first token is a path ending in `.vrun`, or whose path with `.vrun` appended exists, runs that file with the script runner. `vrun` runs the file itself; it is not spawned as a program name. Extra tokens in the alias and extra CLI arguments become script arguments.

```ini
[alias]
cmd = ./path/to/cmd.vrun
```

An indented line continues the previous alias value, joined with a newline. A line with `key = value` starts a new alias. That is enough to hold `if` / `else` without a template:

```ini
[alias]
pick = if -n "hi" {
        ./bin/yes
    } else {
        ./bin/no
    }
```

A value with a newline, `|`, `&&`, `||`, or one that starts with `if` is run as exec-script source with templates off. Anything else is argv.

### `[trust]`

`mode = on` or `mode = off`. The default is on. See [Trust](/guides/trust/).

### `[detach]`

Names programs that must not keep a console. On Linux, Ghostty is detached.

### `[scripts]`

One suffix per line. Those files may be sniffed for a shebang. They are not executors. See [Shebang](/guides/shebang/).

### `[open]`

- `urls = on|off`, default on.
- `wsl-xdg-open = on|off`, default off.

### `[secrets]`

Has `injector`. See [Secrets](/guides/secrets/).

## Strictness

Unknown sections and unknown keys are errors.
