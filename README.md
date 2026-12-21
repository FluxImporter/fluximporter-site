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
pnpm test           # unit tests (vitest); some read dist/, so run pnpm build first
pnpm preview        # the build under wrangler dev
```

### Checkout

Paddle checkout on /pricing/ is off unless the build sets `PUBLIC_CHECKOUT` (`sandbox` or `live`)
and `PUBLIC_PADDLE_CLIENT_TOKEN` (a Paddle client-side token, public by design). For local work, put
the sandbox token in a git-ignored `.env` and run `PUBLIC_CHECKOUT=sandbox pnpm dev`. Prices, the
licence service and the WordPress Pro release offered on /pricing/thanks/ are in
`src/data/checkout.ts`, for both environments. Production sets the Workers Builds variables
`PUBLIC_CHECKOUT=live` and `PUBLIC_PADDLE_CLIENT_TOKEN=live_9ccbd9f39b9bd8303a66aaf2f78` (the live
client-side token `ctkn_01ma1p84ejq8gn67fnj132ms5j`). A build without them (local work) has no
checkout, and /pricing/ links each tier to the contact page. Founders enter the code `FLUXFOUNDER`
in the checkout's discount field.

Launch day is `LAUNCH_DAY` in `src/data/launch.ts`: the legal pages' "Last updated" date and the
end of the founder offer (60 days later) follow it.

## Deploy

Every push to `main` deploys: Cloudflare Workers Builds runs `pnpm run build`, then
`npx wrangler deploy`, on the Worker `fluximporter-website`. The site's address is
https://www.fluximporter.com; fluximporter.com redirects there with a 301 (a Redirect Rule on the
Cloudflare zone). Both are custom domains in `wrangler.jsonc`. Build logs are in the Cloudflare
dashboard under Workers & Pages → fluximporter-website → Deployments.

The build command in `wrangler.jsonc` builds the site before `wrangler deploy` and `wrangler preview`, so a Workers Builds run may build twice.

To deploy by hand: `pnpm deploy` (needs `npx wrangler login`).

## Content

- Docs pages: `src/content/docs/` (Markdown and MDX).
- API reference data: `src/data/api.ts`, written by hand from the plugin's route schemas
  (`packages/flux-import/src/plugin/routes.ts` in FluxImporter/emdash).
- Admin screenshots: `src/assets/admin/*-{light,dark}.png`, shown by
  `src/components/docs/AdminScreenshot.astro` in the reader's theme. The WordPress admin has no
  dark theme, so its screenshots (`wp-*.png`) are one image each.
- WordPress docs: `src/content/docs/wordpress/`. Each product's pages show only that product's
  sidebar groups (`src/starlightRouteData.ts`). The free plugin links its GitHub release
  (`WORDPRESS_RELEASE_URL`) until `WORDPRESS_ORG_URL` in `src/site.ts` names its WordPress.org page; `WORDPRESS_VERSION` there is
  the plugin's version, updated by hand with each release.
- Design tokens and styles: `src/styles/flux.css` and `src/styles/site.css`, from the design
  handoff in the plugin repo (`docs/flux-design-handoff/website`).
