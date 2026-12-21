# Search Engines, Icons and Link Previews Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Give www.fluximporter.com a full icon set, a link preview image, a logo in structured data, sitemap
`<lastmod>` dates and IndexNow submissions after each deploy.

**Architecture:**
- Icons and the preview image are PNG/ICO files, rendered once from SVG sources by a committed script. The
  outputs are committed under `public/`.
- Head tags go in through Starlight's `head` config, or through the existing route middleware
  (`src/starlightRouteData.ts`).
- The sitemap gets `lastmod` from `@astrojs/sitemap`'s `serialize`, using git dates.
- IndexNow runs as a GitHub Actions workflow on push to `main`.

**Tech Stack:** Astro 7.3 + Starlight 0.42, `@astrojs/sitemap` 3.7, Vitest + happy-dom, Workers static assets,
GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-21-search-icons-previews-design.md`

## Global Constraints

- Site origin: `https://www.fluximporter.com`. All `og:image`, `twitter:image`, logo and manifest URLs are absolute
  on that origin.
- Mark colours: yellow `#ffd23f`, navy `#0f2233`. Source: `public/favicon.svg`.
- No cookies, analytics or tracking. The privacy page's promise stands.
- `/pricing/thanks/` is never in the sitemap and never submitted to IndexNow.
- Page appearance is unchanged, apart from the tab icon and the toolbar tint.
- No AI attribution anywhere. Stage files by name.
- The definition of done is `pnpm typecheck`, `pnpm test`, `pnpm build`, then `pnpm check-links`.

## Review Focus

1. **WordPress pages.** The route middleware rewrites `og:title` for them. The new og tags must survive on
   `/wordpress/...` pages too.
2. **Guides pages** (`/guides/...`), which get extra JSON-LD from `guidePage()`. The logo must not duplicate or
   break that JSON-LD.
3. **A page whose source file has no git history yet** (new in the same commit, or a shallow clone in Workers
   Builds). `lastmod` is left out for it, never set to the build time, and the build doesn't fail. Workers Builds
   may clone shallow; check `git log` works there or fall back to leaving it out.
4. **IndexNow on a docs-only change.** Only those pages' URLs are sent. On a change to `src/components/**`,
   `src/styles/**`, `astro.config.mjs` or `src/data/**`, every sitemap URL is sent, minus the thanks page.
5. **An IndexNow API error or timeout** is logged and the workflow still ends green. The deploy never waits on
   it.

---

### Task 1: Icons, manifest, theme colour and logo

**Files:**
- Create: `scripts/render-icons.mjs` (a one-off render, documented in its header);
  `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`,
  `public/icon-maskable-512.png`, `public/site.webmanifest`, `public/logo-512.png`.
- Modify: `astro.config.mjs` (`head`), `src/data/structured.ts` (Organization `logo`).
- Test: `test/head.test.ts` (new), `test/structured.test.ts`.

- [ ] **Step 1: Write the failing tests.**
  - `test/head.test.ts` reads the built `dist/index.html` and `dist/wordpress/index.html`. Follow the existing
    tests' pattern for reading built pages; if they render differently, match them.
  - Assert these links:
    - `link[rel=icon][href="/favicon.ico"][sizes="32x32"]`;
    - `link[rel=icon][href="/favicon.svg"][type="image/svg+xml"]`;
    - `link[rel=apple-touch-icon][href="/apple-touch-icon.png"]`;
    - `link[rel=manifest][href="/site.webmanifest"]`.
  - Assert two `meta[name=theme-color]` tags, with media `(prefers-color-scheme: light)` and
    `(prefers-color-scheme: dark)`.
  - `structured.test.ts`: the Organization node has
    `logo === "https://www.fluximporter.com/logo-512.png"`.
  - A test parses `public/site.webmanifest`:
    - `name` is "Flux Importer";
    - the icons include 192 and 512 `image/png`, plus one `purpose: "maskable"`.
- [ ] **Step 2:** `pnpm build && pnpm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Render the files with `scripts/render-icons.mjs`.**
  - Use a rasteriser already available, or one dev dependency added for it (e.g. `sharp`/`@resvg/resvg-js`), plus
    an ICO packer. Pick the lightest.
  - The apple-touch and maskable icons are opaque: a yellow background filling the square, with the mark scaled
    into the 80% safe zone.
  - Add the head tags and the JSON-LD `logo`.
- [ ] **Step 4:** Run the DoD. Expected: everything passes, and `file public/*.png public/favicon.ico` reports the
  right sizes.
- [ ] **Step 5:** Commit: "Add the icon set, web manifest and logo".

### Task 2: Link preview image

**Files:**
- Create: `public/og.png` (1200×630), plus its SVG source and render step in `scripts/render-icons.mjs`.
- Modify: `astro.config.mjs` `head`, or `src/starlightRouteData.ts` if the tags must be set per route.
- Test: `test/head.test.ts`.

- [ ] **Step 1: Write the failing tests.** On the home page, a WordPress page and a guides page, assert:
  - `meta[property="og:image"]` content is `https://www.fluximporter.com/og.png`;
  - `og:image:width` is 1200 and `og:image:height` is 630;
  - `og:image:alt` is non-empty;
  - `meta[name="twitter:image"]` is the same URL;
  - each of these appears exactly once per page.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Draw and add the image.**
  - Navy background, with the mark, "Flux Importer", and the tagline from the home page `<title>` /
    description lead ("Import CSV, JSON, XML and Excel files, and URL feeds, into EmDash or WordPress").
  - Fonts: Space Grotesk for headings, Inter for body. Embed them or convert the text to outlines, so the render
    doesn't depend on installed fonts.
  - Add the tags.
- [ ] **Step 4:** Run the DoD. Look at `public/og.png` at full size.
- [ ] **Step 5:** Commit: "Add a link preview image to every page".

### Task 3: Sitemap last-changed dates

**Files:**
- Create: `src/lastmod.mjs`, exporting `lastModified(pathname: string): string | undefined`. It returns an ISO date
  from `git log -1 --format=%cI -- <source file>` for the page's file under `src/content/docs/`, or `undefined`.
  Cache per build.
- Modify: `astro.config.mjs` sitemap `serialize(item)`, which sets `item.lastmod` when defined.
- Test: `test/lastmod.test.ts`.

- [ ] **Step 1: Write the failing tests.**
  - `lastModified("/emdash/")` matches `/^\d{4}-\d{2}-\d{2}T/`.
  - `lastModified("/no-such-page/")` is `undefined`.
  - After `pnpm build`, `dist/sitemap-0.xml` has a `<lastmod>` for `https://www.fluximporter.com/pricing/`, and
    still has no `/pricing/thanks/`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Map the URL path to its `.mdx`/`.md` file: index files, and trailing slashes.
  - If `git` fails or the history is shallow and has no commit for the file, return `undefined`.
- [ ] **Step 4:** Run the DoD.
- [ ] **Step 5:** Commit: "Date each sitemap entry by its last change".

### Task 4: IndexNow after each deploy

**Files:**
- Create:
  - `public/<key>.txt`: the key is 32 hex characters from `crypto.randomBytes(16)`; the file contains only the
    key.
  - `scripts/indexnow.mjs`, exporting `pagesToSubmit(changedFiles: string[], sitemapUrls: string[]): string[]`
    and a CLI.
  - `.github/workflows/indexnow.yml`.
- Test: `test/indexnow.test.ts`.

**Interfaces:** `pagesToSubmit` is pure. The CLI does the following:
- reads the changed files from `git diff --name-only ${{ github.event.before }} ${{ github.sha }}`;
- fetches the live `sitemap-0.xml`;
- POSTs to `https://api.indexnow.org/indexnow` with this body:

  ```json
  { "host": "www.fluximporter.com", "key": "<key>", "keyLocation": "https://www.fluximporter.com/<key>.txt", "urlList": [ ... ] }
  ```
- logs the status, and exits 0 whatever happens.

- [ ] **Step 1: Write the failing tests.**
  - `["src/content/docs/emdash/guides/rollback.mdx"]` → exactly `["https://www.fluximporter.com/emdash/guides/rollback/"]`.
  - `["src/components/Header.astro"]` → every sitemap URL.
  - `["README.md"]` → `[]`.
  - `/pricing/thanks/` is never returned.
  - A deleted page's URL is still returned, so engines re-crawl and drop it.
  - A changed `src/content/docs/index.mdx` → the home URL.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement the script and the workflow.**
  - The workflow runs on `push` to `main`.
  - It waits for the deploy by polling `https://www.fluximporter.com/` until it serves this commit, at most 10
    minutes:
    - First check whether the build already puts the commit SHA in the page.
    - If it doesn't, add `<meta name="generator-commit" content="…">` from `WORKERS_CI_COMMIT_SHA`, falling back
      to `git rev-parse HEAD` at build time.
  - Then it runs the CLI.
  - It skips the run when `pagesToSubmit` returns `[]`.
  - No secrets are needed: the key is public.
- [ ] **Step 4:** Run the DoD. Locally, `node scripts/indexnow.mjs --dry-run <before> <after>` prints the list.
- [ ] **Step 5:** Commit: "Tell search engines about changed pages after each deploy".

### Finish

Open the PR "Add icons, link previews, sitemap dates and IndexNow". Wait for Workers Builds, merge with `--merge`,
then check on the live site:
- the icon files return 200;
- a page's og tags;
- `<lastmod>` in the sitemap;
- `/<key>.txt` returns 200;
- the IndexNow workflow run logs 200 or 202.
