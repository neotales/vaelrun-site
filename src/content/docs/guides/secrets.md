---
title: Secrets
description: The injector hook, its protocol, and its failure modes.
---

`[secrets] injector` is the hook. The value is a quote-aware argv. An empty value turns the injector off. A later config file can replace it.

```ini
[secrets]
injector = /usr/local/bin/vguard inject
```

## Protocol

vrun merges the environment in the order under [Usage](/guides/usage/), writes that merge as one dotenv document, and sends it to the injector on stdin.

The injector must print a dotenv document back on stdout. vrun replaces the environment with that document. Then vrun expands remaining command-line assignments. A key that exists only because the injector added it is not expanded.

## Execution

The injector runs in the working directory, with the parent environment, not the merged child environment. Its stderr is inherited.

A non-zero status stops the run and the child does not start. Invalid dotenv on stdout is an error and does not include the line text.

The injector program is subject to [Trust](/guides/trust/): a bare `PATH` name is refused with `126`.
