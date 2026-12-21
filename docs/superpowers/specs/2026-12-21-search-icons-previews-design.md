# Search engines, icons and link previews: design

Approved by the owner on 2026-12-21. This is a small change: one site PR.

## Why

www.fluximporter.com is live and fully crawlable. robots.txt allows everything, the sitemap lists 81 pages, and
every page has a canonical URL and a description. On 2026-12-21 the owner verified the domain in Google Search
Console (a DNS TXT record) and added the site to Bing Webmaster Tools.

What's still missing is anything that helps search engines and people sharing links:

- **Icons:** only `favicon.svg` exists. `/favicon.ico`, `/apple-touch-icon.png` and `/site.webmanifest` return
  404.
- **Link previews:** pages send `twitter:card=summary_large_image` but no `og:image`, so shared links show no
  picture.
- **Sitemap dates:** the sitemap has no `<lastmod>`.
- **IndexNow:** nothing notifies search engines when pages change.

## Goals

1. **Icons**, all generated from the current `public/favicon.svg` mark (yellow `#ffd23f` rounded square, navy
   `#0f2233` bars):
   - `favicon.ico` (16, 32, 48);
   - `apple-touch-icon.png` (180×180, opaque, no transparency);
   - `icon-192.png` and `icon-512.png`;
   - a maskable 512 icon with the mark inside the safe zone;
   - `site.webmanifest` (name "Flux Importer", theme and background colours);
   - `<link>` tags for all of them, and a `theme-color` meta tag for light and dark.
2. **Logo in structured data:** the site's JSON-LD names the logo (an absolute URL to a square PNG of at least
   112×112), so Google can show it.
3. **Link preview image:** one branded 1200×630 PNG, with the logo, "Flux Importer" and the tagline in the site's
   style. Every page sends it as `og:image` (absolute URL) with `og:image:width`, `og:image:height` and
   `og:image:alt`, and as `twitter:image`.
4. **Sitemap `<lastmod>`:** each page's last git commit date for its source file. Leave it out where no date can be
   found; never use the build time.
5. **IndexNow:**
   - A key file at `/<key>.txt`. The key is public by design; generate it once and commit it.
   - A GitHub Actions workflow that runs on push to `main` after the Workers Builds deploy is live. It decides
     "live" by polling for a marker of the new commit.
   - It submits the changed pages to `https://api.indexnow.org/indexnow`: pages whose source content changed
     map to their URLs; a change to shared layout, components, styles or config submits every sitemap URL.
   - Never submit the `noindex` thanks page.
   - It logs the response code. A failure must not fail anything else.

## Non-goals

- A preview image for each page.
- Analytics or visitor counting. The privacy page promises none.
- Content or copy changes.
- New pages.

## Anti-goals

- Anything that breaks the "no cookies, no analytics" promise.
- Anything that changes how pages look in the browser, apart from the tab icon and toolbar tint.
- Submitting URLs on preview builds.

## Approaches considered

- **IndexNow through Cloudflare Crawler Hints (a dashboard switch).** Rejected: Cloudflare's docs say no hint is
  sent when a Worker serves the URL, and this site is a Worker with static assets. We couldn't confirm it ever
  fires.
- **IndexNow from our own workflow after each deploy.** Chosen: reliable, logged, and limited to changed pages.
- **The whole sitemap on every deploy.** Rejected as the default: IndexNow asks for changed URLs only. Used only
  when shared layout changes.

## Left to the builder

- How to render the PNGs and ICO: a small script committed under `scripts/` and run once, with the outputs
  committed, or a build step.
- How the workflow detects that the deploy is live.
- Where the Starlight head tags are added: `astro.config.mjs` `head`, or the existing components.

Prefer whatever fits the repo's existing patterns.
