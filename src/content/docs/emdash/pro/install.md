---
title: Install Flux Importer Pro
description: Install Flux Importer Pro in an EmDash site with your licence key - the .npmrc line, FLUX_PRO_KEY locally and in CI, the two calls in astro.config.mjs, and what to do on Workers.
lede: Flux Importer Pro installs from the licence service with your licence key, then replaces the free importer's two calls in astro.config.mjs. On Workers, FTP, SFTP and database connections go through Flux Relay.
sidebar:
  label: Install
tableOfContents:
  maxHeadingLevel: 2
---

You need a licence key to install Flux Importer Pro: the package downloads only for a valid key, which comes with each [Flux Importer Pro plan](/pricing/). If you haven't read it yet, [Flux Importer Pro](/emdash/pro/) says what Pro adds.

## Requirements

- Everything the [free importer needs](/emdash/#requirements): EmDash, Astro, `@astrojs/react` and `@cloudflare/kumo`.
- A Flux Importer Pro **licence key**, which looks like `FLUX-7K2QD-0M4XR-PZ9TB-3HC1W`. It comes in your purchase email.
- For the FTP, FTPS, SFTP and SQL Server connectors to run on your own site: **Node 22.16** or later. A site on Cloudflare Workers, or a sandboxed plugin, can't open those connections. [See below](#workers-and-sandboxed-sites).
- `EMDASH_ENCRYPTION_KEY` set on the site, because the licence key and the connectors' passwords are stored encrypted. See [the encryption key](/emdash/guides/url-sources/#the-encryption-key).

## Install in four steps

1. **Tell your package manager where the key goes.** Add one line to the `.npmrc` in your project's root:

   ```ini title=".npmrc"
   //licences.fluximporter.com/:_authToken=${FLUX_PRO_KEY}
   ```

   The line holds no secret, only the name of an environment variable, so it is safe to commit. npm and pnpm send the variable's value as `Authorization: Bearer <key>` to that host, and only that host. The key never goes in a URL, and the lockfile stores only the URL.

   **With pnpm 11**, which EmDash's site templates use, put the line in your user-level `~/.npmrc` instead. pnpm 11 doesn't read an environment variable in a project `.npmrc`'s credentials: it warns `Ignored project-level auth setting` and sends no key.

2. **Set `FLUX_PRO_KEY` to your key** in the shell you install from, without putting it in a file you commit:

   ```sh
   export FLUX_PRO_KEY=FLUX-…
   ```

3. **Add the package** from the licence service, with the version you want in place of `<version>`. The current version is `1.1.0`, and this page names the newest one whenever a new version comes out.

   ```sh
   pnpm add https://licences.fluximporter.com/v1/download/emdash/<version>
   ```

   With npm, `npm install` takes the same address. The package is `@fluximporter/emdash-pro`. It depends on the free importer and brings it along, so you don't add `@fluximporter/emdash` yourself.

   **With pnpm 11**, the first install stops with `ERR_PNPM_IGNORED_BUILDS` for `ssh2` and `cpu-features`. Pro doesn't need their native build, so set both to `false` under `allowBuilds` in `pnpm-workspace.yaml`, then run `pnpm install`:

   ```yaml title="pnpm-workspace.yaml"
   allowBuilds:
     cpu-features: false
     ssh2: false
   ```

   **With npm**, Pro 1.0.1 and later need no extra step. Pro 1.0.0 needed React Query and Lingui added by hand; if you added them only for Pro, you can remove them after you update. [React Query](/emdash/configuration/#react-query) explains how the importer shares the admin's copy.

4. **Register the plugin.** Pro replaces the importer's two calls with its own, which take the same options. Import them from `@fluximporter/emdash-pro` instead of `@fluximporter/emdash`:

   ```js title="astro.config.mjs" {6,16,18}
   import { defineConfig } from "astro/config";
   import cloudflare from "@astrojs/cloudflare";
   import react from "@astrojs/react";
   import emdash from "emdash/astro";
   import { d1, r2 } from "@emdash-cms/cloudflare";
   import { fluxImporterPro, fluxImporterProRoutes } from "@fluximporter/emdash-pro";

   export default defineConfig({
     output: "server",
     adapter: cloudflare(),
     integrations: [
       react(),
       emdash({
         database: d1({ binding: "DB" }),
         storage: r2({ binding: "MEDIA" }),
         plugins: [fluxImporterPro()],
       }),
       fluxImporterProRoutes(),
     ],
   });
   ```

   This example is the Workers setup, the free importer's [setup](/emdash/#install-in-three-steps) with the import and the two highlighted calls changed. On Workers, FTP, SFTP and database connections run in [Flux Relay](#workers-and-sandboxed-sites); the other Pro sources run on the site itself.

   On Node, where the connectors run on your own site, the two Pro calls are the same. Keep your own adapter, and use EmDash's `sqlite()` database and `local()` storage in place of `d1()` and `r2()`:

   ```js title="astro.config.mjs"
   emdash({
     database: sqlite({ url: "file:./data.db" }),
     storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
     plugins: [fluxImporterPro()],
   }),
   fluxImporterProRoutes(),
   ```

   `fluxImporterPro()` replaces `fluxImporter()`, and `fluxImporterProRoutes()` replaces `fluxImporterRoutes()`. Pro uses the importer's plugin ID, so a site that already runs the free importer keeps its settings, templates, sources, schedules and history.

Then start the site, open **Imports → Pro licence** in the admin and activate your key there. [Licence](/emdash/pro/licence/) explains what activating does. Until you do, a Pro source refuses to fetch and says why.

:::note
A reinstall keeps working after your licence lapses: a version released while your licence was paid still downloads, whatever today's date. Only versions released after your updates ended are refused (`UPDATES_ENDED`).
:::

## In CI

The install needs `FLUX_PRO_KEY` wherever it runs, because the lockfile holds only the address. Without the variable, or with it empty, the install fails. pnpm gets `401`, and so does npm with an empty variable. npm with no variable at all sends the text `${FLUX_PRO_KEY}` as the key, which the licence service refuses with `401` too, so npm reports `E401` ("Unable to authenticate"). Older versions of the service answered `404` to that text.

If the variable isn't set, pnpm warns `Failed to replace env in config: ${FLUX_PRO_KEY}`; npm says nothing until the download fails. Export it before you install. A command that doesn't install Pro doesn't need the key, so an empty `FLUX_PRO_KEY` is fine there.

**GitHub Actions.** Keep the key as a repository secret and pass it to the install step:

```yaml title=".github/workflows/ci.yml"
- run: pnpm install --frozen-lockfile
  env:
    FLUX_PRO_KEY: ${{ secrets.FLUX_PRO_KEY }}
```

With pnpm 11, write the `.npmrc` line to the runner's `~/.npmrc` in a step before the install. The single quotes keep `${FLUX_PRO_KEY}` as text, for pnpm to fill in:

```yaml title=".github/workflows/ci.yml"
- run: echo '//licences.fluximporter.com/:_authToken=${FLUX_PRO_KEY}' >> ~/.npmrc
```

**Cloudflare Workers Builds.** In the Worker's **Settings → Build**, add `FLUX_PRO_KEY` under **Build variables and secrets**, as a secret. It has to be a build variable: the install runs in the build, before the Worker exists, so a runtime secret isn't visible to it. This works with npm and pnpm 10. A site on pnpm 11 has only its project `.npmrc` there, which pnpm 11 doesn't take the key from: install it [from a committed tarball](#if-your-package-manager-doesnt-send-the-token) instead.

Other CI systems work the same way: put the key in the system's secret store and expose it as `FLUX_PRO_KEY` to the install step.

## If your package manager doesn't send the token

Some package managers don't send `_authToken` for a plain tarball address, and pnpm 11 doesn't take it from a project `.npmrc`. Download the tarball once with `curl`, commit it, and install the file:

```sh
mkdir -p vendor
curl --fail -H "Authorization: Bearer $FLUX_PRO_KEY" \
  -o vendor/emdash-pro-<version>.tgz \
  https://licences.fluximporter.com/v1/download/emdash/<version>
pnpm add file:vendor/emdash-pro-<version>.tgz
```

Install from the committed file in CI, so no key is needed there. To update, download the new version the same way.

## Workers and sandboxed sites

A site on Cloudflare Workers, and an EmDash sandboxed plugin, can only make HTTPS requests. They can't open an FTP, SFTP or SQL Server connection, so Pro registers no FTP, SFTP or database connectors there: its Workers build holds none of that connector or driver code.

Read the connection through [Flux Relay](/emdash/pro/relay/) instead. Relay runs next to your file server or database, makes the connection, and serves the file over HTTPS. The site reads it as an ordinary [URL source](/emdash/guides/url-sources/) with a credential, which the free importer already supports, and Relay checks its own licence. A site that only reads from Relay needs no Pro package at all.

Install Pro on a Workers site for its [HTTPS sources](/emdash/pro/sources/) (Google Sheets, Airtable, S3 and R2, GraphQL, Notion, the CMS, WordPress and store sources), their presets and [OAuth sign-in](/emdash/pro/oauth/). They run on the Worker, within [its limits](/emdash/pro/sources/#on-cloudflare-workers). Keep the adapter's default prerendering in workerd: `prerenderEnvironment: "node"` isn't supported.

## If something goes wrong

| What you see | Why |
| --- | --- |
| The install fails with `401` (npm: `E401`, "Unable to authenticate") | `FLUX_PRO_KEY` isn't set where the install runs, or is empty, or holds something that isn't a licence key (a licence key looks like `FLUX-XXXXX-XXXXX-XXXXX-XXXXX`). With pnpm 11, also when the `.npmrc` line is only in the project's `.npmrc` (step 1). |
| The install fails with `404` | The key, or the version in the address, isn't known to the licence service. Check both. (npm showed this too when `FLUX_PRO_KEY` wasn't set at all, before the licence service learned to answer `401` for that.) |
| pnpm 11 stops with `ERR_PNPM_IGNORED_BUILDS` for `ssh2` or `cpu-features` | Set both to `false` under `allowBuilds` (step 3). |
| pnpm stops with `ERR_PNPM_NO_MATURE_MATCHING_VERSION` or `ERR_PNPM_NO_MATCHING_VERSION` for `@fluximporter/emdash` | That Pro version needs a free importer released less than a day ago, and your `pnpm-workspace.yaml` holds back new releases with `minimumReleaseAge` (a day in EmDash's templates). Wait a day, or add `"@fluximporter/emdash"` under `minimumReleaseAgeExclude`. |
| The importer's admin pages stay blank, with `No QueryClient set` in the browser console | Pro 1.0.0 installed with npm. Update to the current version. If the pages are still blank, see [React Query](/emdash/configuration/#react-query). |
| The install fails with `403` | The licence was refunded or charged back, or that version was released after your updates ended. |
| Activating the key fails with "The licence key can't be stored or read: Plugin secret settings require EMDASH_ENCRYPTION_KEY" | Pro stores the key as an EmDash secret setting, encrypted with `EMDASH_ENCRYPTION_KEY`, and the server can't see that variable. A built Node server (`node dist/server/entry.mjs`, the template's `npm start`) doesn't load `.env`, so a key kept only there never reaches it. Set the variable in the server's environment (your host or process manager), or start the server with `node --env-file=.env dist/server/entry.mjs`. No key yet? Generate one with `npx emdash secrets generate`. See [The encryption key](/emdash/configuration/#the-encryption-key) and EmDash's [Node.js deployment guide](https://docs.emdashcms.com/deployment/nodejs/#plugin-settings-encryption). |
| A Pro source says `LICENCE_REQUIRED` or `NOT_ACTIVATED` | The package is installed but the key isn't activated for this site. Open **Imports → Pro licence**. |
| Sources of a Pro kind show `PROVIDER_MISSING` | The site no longer loads Pro, for example after it was removed from `astro.config.mjs`. Install it again, or delete the sources. |

The licence page's [error codes](/emdash/pro/licence/#when-a-source-refuses-to-fetch) and the [connector errors](/emdash/pro/connectors/#errors) list the rest.
