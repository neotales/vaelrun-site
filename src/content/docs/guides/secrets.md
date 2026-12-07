---
title: Secrets
description: How to connect a secret manager or vault wrapper to vrun using the [secrets] injector hook.
---

Configure `[secrets] injector` in global `config.ini` or folder `vrun.ini` / `.vrun.ini` (see [Config](/guides/config/)):

```ini
[secrets]
injector = /usr/local/bin/vguard inject
```

`injector` accepts a quote-aware argv string. Setting `injector =` with an empty value disables an injector inherited from an earlier config file.

## Stdin and stdout dotenv contract

1. `vrun` builds the ordered environment document from the parent environment, dotenv files, `-u`, and inline assignments (see [Usage](/guides/usage/)).
2. `vrun` writes that document to the injector's stdin as dotenv text.
3. The injector prints the replacement dotenv document on stdout.
4. `vrun` replaces the entire child environment with the injector's stdout, removing any variable the injector omitted.
5. `vrun` expands inline command-line assignments after the injector returns against keys already present. Keys added only by the injector are not expanded.

Dotenv files and injector stdout are always loaded literally without template expansion. Quote values in injector stdout when they contain spaces, `#`, single or double quotes, or newlines (`KEY="value with spaces"`).

## Execution and error handling

`vrun` runs the injector in the working directory (`-C`) using the parent environment rather than the merged child environment, and inherits stderr so injector diagnostics appear directly.

- A non-zero exit status from the injector aborts the run before the target starts.
- Non-UTF-8 output or invalid dotenv syntax on stdout fails with exit code `1`, omitting the offending line text from error messages so secrets are not echoed.
- The injector executable is subject to [Trust](/guides/trust/), so a bare name found only on `PATH` fails with exit `126`.

See [Examples](/guides/examples/) for a working injector script.
