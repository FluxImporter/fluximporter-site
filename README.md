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

Every push to `main` deploys: Cloudflare Workers Builds runs `pnpm run build`, then
`npx wrangler deploy`, on the Worker `fluximporter-website`. The site's address is
https://www.fluximporter.com; fluximporter.com redirects there with a 301 (a Redirect Rule on the
Cloudflare zone). Both are custom domains in `wrangler.jsonc`. Build logs are in the Cloudflare
dashboard under Workers & Pages → fluximporter-website → Deployments.

To deploy by hand: `pnpm deploy` (needs `npx wrangler login`).

## Content

- Docs pages: `src/content/docs/` (Markdown and MDX).
- API reference data: `src/data/api.ts`, written by hand from the plugin's route schemas
  (`packages/flux-import/src/plugin/routes.ts` in FluxImporter/emdash).
- Admin screenshots: `src/assets/admin/*-{light,dark}.png`, shown by
  `src/components/docs/AdminScreenshot.astro` in the reader's theme.
- Design tokens and styles: `src/styles/flux.css` and `src/styles/site.css`, from the design
  handoff in the plugin repo (`docs/flux-design-handoff/website`).
