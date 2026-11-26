---
title: Config
description: INI search paths and the extensions, bin, alias, trust, detach, and secrets sections.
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

[secrets]
injector = /usr/local/bin/vguard inject
```

`[extensions]` maps a suffix to an argv template. `$s` is the subject path.

`[bin]` is one directory per line, with no key. A command that resolves inside one of these directories is trusted.

`[alias]` maps a name to an argv.

`[trust]` sets `mode` to `on` or `off`.

`[detach]` names programs that must not keep a console.

`[secrets]` sets `injector` to a command. `vrun` writes the merged environment as one dotenv document and sends it on that command's stdin. The command prints the document back on stdout after replacing secret references. A non-zero status stops the run. The program is subject to trust.
