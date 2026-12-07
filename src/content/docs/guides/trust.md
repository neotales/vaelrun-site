---
title: Trust
description: Which programs vrun may start, and how to turn trust off.
---

Trust checks the program `vrun` starts for you. A bare name that is only found on `PATH` is refused:

```sh
vrun ls          # exit 126
vrun ./ls        # a relative path with a separator: allowed
```

Trust is on unless config or `--no-trust` turns it off.

A program `vrun` launches itself may run only if one of these is true:

- The argv is an absolute path.
- The argv is a relative path that contains a separator.
- The name resolves inside a `[bin]` directory.
- The name is a registered absolute tool hint that exists.

A bare `PATH` hit is refused with exit `126`. Exit `127` when nothing resolves.

## Scope

Trust applies to the command, the extension host, the shebang interpreter, `sudo`, and the secrets injector.

It does not apply to commands inside a `.vrun` file. Those are resolved by `neotales-exec-script`, including `PATH`. See [Scripts](/guides/scripts/).

## Overrides

`--no-trust` turns trust off for that invocation. `[trust] mode = off` turns it off in config. `--trust` turns it back on.

A `[trust]` block in a folder `vrun.ini` is ignored. Only global config changes the default. See [Config](/guides/config/).
