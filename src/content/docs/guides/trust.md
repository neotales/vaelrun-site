---
title: Trust
description: Which commands may run when trust is on, and how to turn it off.
---

Trust is on by default. A program may run only when one of these is true:

- The argv is an absolute path.
- The path contains a separator.
- The name resolves inside a configured `[bin]` directory.
- The name matches a registered tool hint that exists.

Anything else is refused. The exit status is 126. A bare `PATH` hit is not enough.

`--no-trust` turns trust off for that invocation. `[trust] mode = off` turns it off in config. `--trust` turns it back on.
