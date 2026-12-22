---
title: Configuration and settings
description: Register Flux Importer in astro.config.mjs, set its upload limits, and choose its settings in the admin.
lede: Two functions register Flux Importer in your Astro config. Everything else is a setting an Administrator changes in the admin.
tableOfContents:
  maxHeadingLevel: 2
---

## Register the plugin

Flux Importer has two parts, and both go in `astro.config.mjs`:

- **`fluxImporter()`** goes in EmDash's `plugins`. It's the plugin itself: the admin pages, the API and the scheduled tasks. It takes no options.
- **`fluxImporterRoutes()`** goes in Astro's `integrations`. It adds the streamed upload route, `/_emdash/api/fluximporter/uploads`. EmDash's plugin routes cap request bodies at 8 MiB, so files are uploaded through this route instead.

Leave out `fluxImporterRoutes()` and the wizard can't upload files.

### On Node

Use EmDash's `sqlite()` database and `local()` storage:

```js title="astro.config.mjs" {6,16,18}
import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";
import { fluxImporter, fluxImporterRoutes } from "@fluximporter/emdash";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [
    react(),
    emdash({
      database: sqlite({ url: "file:./data.db" }),
      storage: local({ directory: "./uploads", baseUrl: "/_emdash/api/media/file" }),
      plugins: [fluxImporter()],
    }),
    fluxImporterRoutes(),
  ],
});
```

Scheduled imports and log cleanup run on EmDash's built-in scheduler, which only runs while a Node process is running. Keep one running in production.

### On Cloudflare Workers

Use `d1()` and `r2()` from `@emdash-cms/cloudflare`. Nothing else changes:

```js title="astro.config.mjs" {6,16,18}
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import emdash from "emdash/astro";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { fluxImporter, fluxImporterRoutes } from "@fluximporter/emdash";

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  integrations: [
    react(),
    emdash({
      database: d1({ binding: "DB" }),
      storage: r2({ binding: "MEDIA" }),
      plugins: [fluxImporter()],
    }),
    fluxImporterRoutes(),
  ],
});
```

To store credentials or the AI provider's key, the site also needs `EMDASH_ENCRYPTION_KEY`, stored on the Worker and, on the current templates, declared in `cloudflare.config.ts`. See [Store the key on Cloudflare Workers](#store-the-key-on-cloudflare-workers).

On Workers, scheduled imports and log cleanup run on EmDash's Cron Trigger. Without one they don't run, though imports from the wizard still work. See [Schedules](/emdash/guides/schedules/).

### `fluxImporterRoutes()` options

| Option                | Default              | What it does                                                                                                                  |
| --------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `maxSourceBytes`      | `52428800` (50 MiB)  | The largest file the upload route accepts, and the largest URL source it fetches. A positive whole number of bytes.            |
| `allowPrivateNetwork` | `false`              | Lets URL sources reach private and loopback addresses. Only for local development: production builds ignore it.               |
| `shareReactQuery`     | automatic            | From version 0.11.0: points every `@tanstack/react-query` import in the site at the copy EmDash's admin uses. `true` always does, `false` never does. See [React Query](#react-query). |

```js
fluxImporterRoutes({ maxSourceBytes: 100 * 1024 * 1024 }),
```

Excel (`.xlsx`) files have their own limit of 10 MiB, or `maxSourceBytes` when that is lower. Pasted text is limited to 1 MiB.

### React Query

The importer's admin pages must use the same `@tanstack/react-query` as EmDash's admin. pnpm installs one copy. npm installs a second, newer one next to the admin's, and on 0.10.0 and earlier the pages stayed blank, with "No QueryClient set" in the browser console. From version 0.11.0, `fluxImporterRoutes()` points React Query at the admin's copy, the way EmDash already does for Lingui, so a site installed with npm needs no extra step. If you installed `@tanstack/react-query` in your site only to work around the blank pages, you can remove it.

This applies to the whole site: React Query code of your own also gets the admin's version (5.90.21 with EmDash 1.6 and 1.7). When your site's `package.json` asks for another major version of `@tanstack/react-query`, the plugin leaves React Query alone, so your pages keep their version, and the build prints a warning. The importer's pages then get your version, and may fail to build or stay blank. Choose with `shareReactQuery`:

- `true` always shares the admin's copy, your own code included;
- `false` never shares it.

```js
fluxImporterRoutes({ shareReactQuery: true }),
```

If the pages stay blank with "No QueryClient set", check that `fluxImporterRoutes()` is in Astro's `integrations`, and read the build output for a Flux Importer warning about React Query.

## Settings

Administrators change the settings on EmDash's **Plugins** page, from the settings control on the Flux Importer card. EmDash requires the `plugins:manage` permission to read or change them.

| Setting                      | Default                   | What it does                                                                                                     |
| ---------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Keep import logs for (days)  | 30                        | Finished jobs and their staged source files older than this are deleted hourly. From 0 to 3650.                   |
| Mapping suggestions          | None (name matching only) | Choose **Anthropic (Claude)** or **OpenAI-compatible endpoint** to also get mapping suggestions from AI.          |
| Provider API key             | empty                     | The key for the provider above. Stored encrypted.                                                                |
| Model                        | empty                     | Empty uses `claude-opus-5-5` with Anthropic. Required for an OpenAI-compatible endpoint.                          |
| OpenAI-compatible base URL   | empty                     | Only for an OpenAI-compatible endpoint.                                                                          |
| URL source credentials       | empty                     | Holds the credentials for URL sources. Don't edit it here: manage credentials on the **Sources** tab.            |

### Keep import logs for (days)

Every hour, at minute 17 UTC, the importer deletes the finished jobs (completed, cancelled or failed) that were created more than this many days ago, with their record logs, their rollback journal and the staged files no other job needs. Jobs that are still running or paused are kept.

Once a job is deleted, it leaves the **Jobs** tab, its log can't be downloaded and it can no longer be [rolled back](/emdash/guides/rollback/). The entries it wrote stay. Set 0 to delete finished jobs at the next hourly run.

### Mapping suggestions

With **None (name matching only)**, the Map step matches columns to fields by their names. That always works and sends nothing anywhere.

With a provider, the Map step also asks it for a suggestion. Each request sends the provider the target collection's name and label; the names, labels, types, required flags and short option lists of the fields name matching didn't settle; the column or path names of the sample; and up to 5 sample records, each value cut to 200 characters. With Anthropic, the SDK also sends its client details (SDK version, OS, runtime). It never sends IDs, source URLs, credentials or user details. The provider's own data policy applies.

At most 30 suggestions per UTC hour use the provider. After that, the Map step uses name matching alone until the next hour.

- **Provider API key:** use a key you can revoke, with a spending limit. With `claude-opus-5-5`, one suggestion can cost up to about $0.40, billed even when it times out. Clear the field to remove the key.
- **Model:** for an OpenAI-compatible endpoint, enter the model name as that endpoint names it.
- **OpenAI-compatible base URL:** the URL before `/chat/completions`, for example `https://api.example.com/v1`. It must be `https` on a public host, and the endpoint must support JSON-schema response formats.

See [AI mapping](/emdash/guides/ai-mapping/) for how suggestions show in the wizard.

### URL source credentials

This setting stores every credential for URL sources as one encrypted value. Add, replace and delete credentials on the **Sources** tab instead. Saving other text in this setting removes every credential. See [URL sources and credentials](/emdash/guides/url-sources/).

## The encryption key

The provider API key and URL source credentials are EmDash secret settings. EmDash encrypts them with `EMDASH_ENCRYPTION_KEY`, so your site needs that variable set before you save either one.

Generate a key with EmDash's CLI:

```sh
npx emdash secrets generate
```

On Node, add the value to the server's environment.

### Store the key on Cloudflare Workers

The current EmDash Cloudflare templates (`@astrojs/cloudflare` 15) configure the Worker in `cloudflare.config.ts`. Set the key up in this order.

1. **Store the key on the deployed Worker.** In the project's folder, run the command EmDash's [Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/#worker-secrets) gives, and paste the key when asked:

   ```sh
   pnpm exec cf workers secrets update EMDASH_ENCRYPTION_KEY
   ```

   In a non-interactive shell or CI, add `--type secret_text` and pipe the value on stdin. If the Worker isn't deployed yet, skip this step and upload the key with the first deploy instead: `cf deploy --secrets-file <file>`, with a file that holds only secrets.

2. **Give local development the key.** `npx emdash secrets generate --write .env` writes a new key to `.env`, as EmDash's [CLI reference](https://docs.emdashcms.com/reference/cli/#secrets-generate) shows; to reuse the key from step 1, add the line `EMDASH_ENCRYPTION_KEY=…` yourself. Cloudflare's Vite plugin reads both `.env` and `.dev.vars`, but Wrangler reads `.env` only when the project has no `.dev.vars`, so if your project has a `.dev.vars`, put the key there. Keep both files out of git.

3. **Declare the key as a secret** under `worker.env`, beside the template's other bindings:

   ```ts title="cloudflare.config.ts"
   env: {
   	EMDASH_ENCRYPTION_KEY: bindings.secret(),
   	DB: bindings.d1({
   		name: "my-emdash-site",
   	}),
   	// …the template's other bindings
   },
   ```

   EmDash's template doesn't declare the key, and EmDash's docs don't mention this step. We add it because Cloudflare's docs say local development passes a secret from those files to the Worker only when `cloudflare.config.ts` declares it with `bindings.secret()`, and because we saw exactly that: on EmDash's Cloudflare starter under `astro dev`, saving a credential failed with `CREDENTIALS_UNAVAILABLE` until the key was declared.

   The declaration also makes `cf deploy`, and so Workers Builds, refuse to deploy until the secret is stored on the Worker. That's why step 1 comes first.

On `@astrojs/cloudflare` 14, where the Worker is configured in `wrangler.jsonc`, store the key with `npx wrangler secret put EMDASH_ENCRYPTION_KEY` and put its local value in `.dev.vars` or `.env`. See Cloudflare's [local variables and secrets](https://developers.cloudflare.com/cf/projects/#local-variables-and-secrets).

### Back up the key

The key isn't stored in the database, so a database backup doesn't include it. Keep it in a secret manager: without it, saved secrets can't be read. See EmDash's [secrets guide](https://docs.emdashcms.com/deployment/secrets/) for rotation.

## Version compatibility

Each Flux Importer release follows one version of Kumo, EmDash's UI library, because EmDash's admin only styles the Kumo version it ships.

| Flux Importer | EmDash     | `@cloudflare/kumo` |
| ------------- | ---------- | ------------------ |
| 0.8           | 1.6        | 2.19.0             |
| 0.7           | 1.2 to 1.4 | 2.6.0              |

EmDash 1.5 (Kumo 2.15.0) has no matching release. Update EmDash to 1.6.

## Upgrading

- **Update `@fluximporter/emdash` and `emdash` together.** When an EmDash release moves its admin to a new Kumo version, a Flux Importer release follows with the matching `@cloudflare/kumo` version.
- **Turn Agent access off and on again** after an upgrade that changes the MCP tools. EmDash stops serving the tools until an Administrator does, even though the switch on the Plugins page still shows them on. See [Imports from AI agents](/emdash/guides/agents/).
- **Read the release notes.** Releases before 1.0 may change stored data or options; the release notes say how.
