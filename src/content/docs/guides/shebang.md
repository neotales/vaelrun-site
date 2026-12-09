---
title: Shebang
description: How vrun parses #! shebang lines across Linux, macOS, and Windows, including /usr/bin/env -S.
---

Place a standard `#!` line at the top of a script:

```py
#!/usr/bin/env python3
print("hello")
```

Running `vrun ./hello` launches `python3` with `./hello` on Linux, macOS, and Windows. Because Windows does not interpret `#!` lines natively, `vrun` reads and dispatches the header itself.

## What `vrun` sniffs

`vrun` reads at most the first 512 bytes of a file. If the sample contains any NUL byte, `vrun` treats the file as a binary and does not inspect it for `#!`. Otherwise, `#!` at byte 0 begins a shebang line.

Only these files are sniffed for `#!`:

- Extensionless files
- Files with built-in script suffixes (such as `.py`, `.sh`, or `.ps1`)
- Files whose suffix is configured in `[extensions]`
- Files whose suffix is listed under `[scripts]` in [Config](/guides/config/#scripts)

A `.pdf` starting with `#!` opens in your PDF viewer unless `.pdf` is listed in `[scripts]` or `[extensions]`.

:::note
`.vrun` files do not use shebang dispatch. `vrun` strips a leading `#!` line and runs `.vrun` scripts directly with `neotales-exec-script`. See [Scripts](/guides/scripts/).
:::

## Accepted forms and tokenization

`vrun` parses three shebang forms:

- `#!interpreter [arg...]`
- `#!/usr/bin/env interpreter [arg...]`
- `#!/usr/bin/env -S interpreter [arg...]`

`env`, `/usr/bin/env`, and `/bin/env` are all accepted, with optional `-S`. Tokens are split strictly on ASCII whitespace, so shell-style quotes inside a `#!` line are not parsed.

## `/usr/bin/env` on Windows

There is no `/usr/bin/env` on Windows, and `vrun` never looks for `C:\usr\bin\env`. The `env` token is only a marker: `vrun` reads the program name that follows it and finds that program through the usual runtime candidates, `[bin]`, and `PATH`. That is why `#!/usr/bin/env python3` works unchanged on Windows. `-S` is skipped, so `#!/usr/bin/env -S vjs --allow-remote` launches `vjs` with `--allow-remote`.

If an absolute interpreter path exists on disk, `vrun` uses that path directly. When `/usr/bin/NAME` does not exist on disk (for example on Windows), `vrun` strips `/usr/bin/` and resolves `NAME` so Unix scripts run cross-platform without edits.

If the `#!` interpreter is an absolute path and that file exists, `vrun` runs that file. It does
not strip the path to a bare name or trust-check that bare name: `C:\Program Files\nodejs\node.exe`
is that file, not the name `node`. A missing absolute path returns `127`. A bare name, including
`#!/usr/bin/env node`, is still resolved and trust-checked.

## Cross-platform runtime resolution

When the parsed interpreter matches one of the recognized runtime names (`bash`, `sh`, `zsh`, `pwsh`, `powershell`, `python`/`python3`, `ruby`, `node`, `bun`, `deno`, `vjs`, `vjs-lite`, `nu`, `elixir`, `uv`, `lua`, `php`, `tclsh`, `fish`, `groovy`, `awk`, `dart`, `julia`, `perl`, `racket`, and `Rscript`/`rscript`), `vrun` builds the launch command with `neotales-run-script` or its own VaelJS registration. This enables cross-platform Windows runtime discovery and default flags (such as `-NoLogo` on `pwsh` and `powershell` when the `#!` line supplies no interpreter flags).

All resolved shebang interpreters remain subject to [Trust](/guides/trust/). A shebang always wins over `[extensions]` and built-in suffix runners; see [Scripts](/guides/scripts/).
