---
title: Config
description: INI search paths and the extensions, bin, alias, trust, and detach sections.
---

`vrun` reads INI files. Later files override earlier ones.

1. `/etc/vaelrun/config.ini`
2. `C:\ProgramData\vaelrun\etc\config.ini`
3. `~/.config/vaelrun/config.ini`

`$VAELRUN_CONFIG`, when set, is read after those.

## Sample

```ini
[extensions]
.cs = dotnet run --project $s

[bin]
/usr/local/bin
C:\Tools\bin

[alias]
build = dotnet build

[trust]
mode = on

[detach]
ghostty
```

`[extensions]` maps a suffix to an argv template. `$s` is the subject path.

`[bin]` is one directory per line, with no key. A command that resolves inside one of these directories is trusted.

`[alias]` maps a name to an argv.

`[trust]` sets `mode` to `on` or `off`.

`[detach]` names programs that must not keep a console.
