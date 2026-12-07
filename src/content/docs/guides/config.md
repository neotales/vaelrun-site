---
title: Config
description: INI search order, sections, and override rules.
---

vrun reads INI. A missing file is ignored. A file that does not parse is an error.

Later files override earlier ones for the same extension, alias, trust key, secrets injector, or open key. `[bin]`, `[detach]`, and `[scripts]` append. The other sections replace by key.

## Search order

1. `/etc/vaelrun/config.ini`
2. `C:\ProgramData\vaelrun\etc\config.ini` on Windows only
3. `~/.config/vaelrun/config.ini`
4. `$VAELRUN_CONFIG` if set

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

Maps a name to an argv. An alias may point at a script.

```ini
[alias]
build = dotnet build
```

### `[trust]`

`mode = on` or `mode = off`. The default is on.

### `[detach]`

Names programs that must not keep a console. On Linux, Ghostty is detached.

### `[scripts]`

One suffix per line. Those files may be sniffed for a shebang. They are not executors.

### `[open]`

- `urls = on|off`, default on.
- `wsl-xdg-open = on|off`, default off.

### `[secrets]`

Has `injector`. See [Secrets](/guides/secrets/).

## Strictness

Unknown sections and unknown keys are errors.
