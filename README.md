# fluximporter.com

The Flux Importer website and docs: Astro 7 with Starlight, served by a Cloudflare Worker that
only serves the static build (`wrangler.jsonc`, no Worker script).

## Develop

```sh
pnpm install
pnpm dev            # http://localhost:4321
pnpm typecheck      # astro check
pnpm build          # static site in dist/
pnpm check-links    # internal links in dist/
pnpm preview        # the build under wrangler dev
```

## Deploy

```sh
pnpm deploy         # astro build, then wrangler deploy
```

The Worker is `fluximporter-website`. Wrangler needs a login (`npx wrangler login`) or a
`CLOUDFLARE_API_TOKEN` with Workers edit rights.

## Content

- Docs pages: `src/content/docs/` (Markdown and MDX).
- API reference data: `src/data/api.ts`, written by hand from the plugin's route schemas
  (`packages/flux-import/src/plugin/routes.ts` in the plugin repo).
- Admin screenshots: `src/assets/admin/*-{light,dark}.png`, shown by
  `src/components/docs/AdminScreenshot.astro` in the reader's theme.
- Design tokens and styles: `src/styles/flux.css` and `src/styles/site.css`, from the design
  handoff in the plugin repo (`docs/flux-design-handoff/website`).
