---
title: Shebang
description: How vrun reads a shebang, and how scripts run on Windows.
---

vrun reads at most 512 bytes. A NUL byte means binary, and a binary is not treated as a script. A shebang is `#!` at the start of a non-binary sample.

Only extensionless files and suffixes listed in `[scripts]` are sniffed, plus files vrun is already treating as scripts. A `.pdf` with a shebang is opened, not interpreted, unless its suffix is in `[scripts]` or it has no extension.

## Accepted forms

- `#!interpreter`
- `#!/usr/bin/env interpreter`
- `#!/usr/bin/env -S interpreter arg...`

An absolute interpreter that exists is used as-is. `/usr/bin/NAME` is resolved as the name `NAME` when that absolute path is missing, so a Windows file with a Unix shebang can still run.

The interpreter is subject to [Trust](/guides/trust/).

## Windows

This is how shebangs work on Windows: vrun parses the line. The OS does not.

A shebang wins over an extension executor. See [Scripts](/guides/scripts/).
