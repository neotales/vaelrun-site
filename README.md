# vaelrun.dev (`vaelrun-site`)

Documentation site for [Vaelrun](https://vaelrun.dev) (`vrun`), built with Astro and Starlight. The launcher source code lives in [vaelworks/vaelrun](https://github.com/vaelworks/vaelrun), maintained by [Neotales](https://neotales.dev).

## Prerequisites

- Node.js 26 or newer
- pnpm 12 or newer

## Local development

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
```

- `pnpm dev` starts the local development server.
- `pnpm build` writes the static output to `dist/`.
- `pnpm preview` serves the built `dist/` bundle locally.

This repository contains only documentation and theme assets (`dev`, `build`, and `preview` scripts in `package.json`). There is no separate test or lint script.

## Deployment

`wrangler.jsonc` configures Cloudflare Workers static asset hosting from `./dist` with custom domains `vaelrun.dev` and `www.vaelrun.dev`.

## Design system

See `DESIGN.md` for the typography tokens, 6-theme specification, and Starlight UI rules.

## License

Vaelrun and this documentation site are released under the MIT license. See `LICENSE`.
