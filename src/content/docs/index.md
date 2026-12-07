---
title: Vaelrun
description: Cross-platform run, open, and start.
---

Vaelrun is the cross-platform `vrun` launcher. It runs a command, opens a path or URL, or detaches a process.

`NAME=value` prefixes, dotenv files, and `#!` scripts work the same way on Linux, macOS, and Windows. The binary is one static executable. It does not embed a JavaScript runtime.

```sh
vrun MY_VAR=test ./path/to/.env dotnet build
vrun .
vrun --detach ./server
```

## Packages

- `vaelrun-core` is the library crate.
- `vaelrun` is the CLI package. Its executable is `vrun`, because that name is taken on crates.io.
- `vaelrun-ui` is the desktop app.

## License

MIT. There is no hosted auth.

Start with [Install](/guides/install/), then read [Usage](/guides/usage/).
