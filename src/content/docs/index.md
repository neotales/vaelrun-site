---
title: Vaelrun
description: Cross-platform run, open, and start.
---

`vrun` runs a command, opens a path, or starts a process the same way on Linux, macOS, and Windows. Assignments and dotenv files go before the command. A directory, a URL, or a document opens with the platform opener.

The binary is one static executable. It does not embed a JavaScript runtime.

```sh
vrun MY_VAR=test ./path/to/.env dotnet build
vrun .
vrun -e ./path/to/file.cs
```
