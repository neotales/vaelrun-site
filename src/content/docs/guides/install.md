---
title: Install
description: Build vrun from source, or take a workflow artifact.
---

## Build from source

```sh
cargo build --release -p vaelrun
```

Cargo writes `vrun` to `target/release/vrun` (`vrun.exe` on Windows).

## Workflow artifacts

A `v*` tag builds six platform binaries as workflow artifacts. They are not signed and are not attached to a GitHub Release yet.

The launcher source is [github.com/neotales/vaelrun](https://github.com/neotales/vaelrun).

Next: [Usage](/guides/usage/).
