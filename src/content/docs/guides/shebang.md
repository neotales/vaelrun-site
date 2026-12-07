---
title: Shebang
description: How vrun reads a first line, and why that works on Windows.
---

Put a normal shebang at the top of a script:

```sh
#!/usr/bin/env python3
print("hello")
```

`vrun ./hello` runs the interpreter from the first line. Windows does not know how to do that on its own; `vrun` parses the line itself.

## What is read

`vrun` reads at most 512 bytes. A NUL byte means binary, and a binary is not treated as a script. A shebang is `#!` at the start of a non-binary sample.

Only extensionless files and suffixes listed in `[scripts]` are sniffed, plus files `vrun` is already treating as scripts. A `.pdf` with a shebang is opened, not interpreted, unless its suffix is in `[scripts]` or it has no extension.

## Accepted forms

- `#!interpreter`
- `#!/usr/bin/env interpreter`
- `#!/usr/bin/env -S interpreter arg...`

An absolute interpreter that exists is used as-is. `/usr/bin/NAME` is resolved as the name `NAME` when that absolute path is missing, so a Windows file with a Unix shebang can still run.

The interpreter is subject to [Trust](/guides/trust/).

## Windows

This is how shebangs work on Windows: `vrun` parses the line, not the OS.

A shebang wins over an extension executor. See [Scripts](/guides/scripts/).
