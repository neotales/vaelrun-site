---
title: Vaelrun
description: Run, open, and start things the same way on Linux, macOS, and Windows.
---

Most tools assume you have a Unix shell. On Windows, `cmd` and PowerShell do not accept `NAME=value` before a command. They do not run `#!` scripts. They do not have one command that opens a folder, a URL, and a program.

`vrun` does those things the same way everywhere. You type the same line on Linux, macOS, and Windows. It is one static program. There is no account and no service to sign in to. MIT.

Copy one of these and change the path:

```sh
vrun MY_VAR=test ./app
vrun .
vrun https://vaelrun.dev
vrun --detach ./server
```

The first line puts `MY_VAR=test` in the program's environment for that run. `vrun .` opens the current folder. `vrun https://vaelrun.dev` opens the URL in your browser. `vrun --detach ./server` starts the program and returns without waiting.

Start with [Install](/guides/install/), read the flags in [Usage](/guides/usage/), or copy a whole setup from [Examples](/guides/examples/).

## Packages

- `vaelrun-core` is the library crate.
- `vaelrun` is the CLI package. Its executable is `vrun`, because that name is taken on crates.io.
- `vaelrun-ui` is the desktop app.

The source is [github.com/neotales/vaelrun](https://github.com/neotales/vaelrun).

## License

MIT.
