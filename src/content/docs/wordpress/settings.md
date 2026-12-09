---
title: Settings and permissions
description: Who can use Flux Importer on WordPress, the Settings screen's General, AI and Advanced tabs, the wp-config.php constants, limits, background work and what uninstalling removes.
lede: Flux Importer is for Administrators. Its Settings screen holds the Last import column, the AI provider and Agent access; everything else lives with each import, template and schedule.
tableOfContents:
  maxHeadingLevel: 2
---

## Who can use it

Every screen and REST route of Flux Importer needs the `manage_options` capability, which WordPress gives to Administrators. Editors, authors and other roles don't see the **Flux Importer** menu, the **Import** box on posts or the **Last import** column.

- **REST routes** (`/wp-json/flux-importer/v1/…`) need an Administrator's login, such as an [application password](https://make.wordpress.org/core/2020/11/05/application-passwords-integration-guide/). See [WP-CLI and REST](/wordpress/reference/cli-and-rest/).
- **WP-CLI** commands run as the user `--user` names; give an Administrator. The `agent` command refuses a call without one.
- **On a multisite network**, `manage_options` is a site's own: each site's Administrators use the plugin on their site, and a super admin can on every site. See [Multisite](/wordpress/guides/multisite/).
- **Schedules** run as the Administrator who last turned them on, and pause when that person can no longer `manage_options`. See [Who a schedule runs as](/wordpress/guides/schedules/#who-a-schedule-runs-as).

Two endpoints are open to callers without a login, because they check a token of their own: the [real cron endpoint](/wordpress/guides/schedules/#run-schedules-from-a-real-cron-job) and a schedule's [webhook trigger](/wordpress/guides/schedules/#start-a-run-from-a-webhook).

## The Settings screen

Open **Flux Importer → Settings**. It has three tabs, and **Save settings** saves them.

### General

- **Chunk size** currently has no effect: an import's steps are sized by the host's time limit, not by a number of records.
- **Post lists: Show a Last import column.** Tick the post types whose admin lists should show a **Last import** column: when the importer last wrote each post and what it did. It is off for every post type by default. Posts also show their import on their edit screen, whatever you tick. See [Re-run and re-import](/wordpress/guides/re-import/#on-each-post).

### AI

The AI features are optional and off until you choose a provider. See [AI mapping](/wordpress/guides/ai-mapping/) for what each one sends.

- **Provider**: **None (AI off)**, **OpenAI** or **Anthropic**.
- **API key**: your own key for that provider. Once saved, it is never shown again; **Clear saved API key** removes it.
- **Model**: leave it empty for the provider's default, or name another model. **Test connection** checks the key and lists the provider's models.
- **Instructions**: up to 4,000 characters added to the prompt of **Detect with AI**, and of nothing else.

### Advanced

- **AI agents: Let AI agents use the import tools.** Off by default. See [Imports from AI agents](/wordpress/guides/agents/).
- **Reset to defaults** puts every setting back to its default and removes a saved AI API key, after you confirm. Imports, templates, sources, schedules and logs are not affected.

## Settings in wp-config.php

A constant defined in `wp-config.php` wins over the setting, and the Settings screen says "Defined in wp-config.php."

| Constant | What it does |
| --- | --- |
| `FLUXIMPORTER_AI_API_KEY` | The AI provider's API key, kept out of the database. |
| `FLUX_IMPORTER_ENCRYPTION_KEY` | The key that encrypts [credentials](/wordpress/guides/url-sources/#credentials), at least 32 characters. Without it, the importer derives one from the site's `AUTH_KEY` and `AUTH_SALT`. |

:::caution[Changing the salts]
Credentials are sealed with that key. If you change `AUTH_KEY` or `AUTH_SALT` (or `FLUX_IMPORTER_ENCRYPTION_KEY`), the saved credentials can't be read any more: each URL source that uses one fails with `CREDENTIAL_MISSING` until you set its value again. The importer never sends a value it can't decrypt.
:::

## Limits

- **Files and fetches** can be as large as the site's upload limit (WordPress's `wp_max_upload_size()`, which follows PHP's `upload_max_filesize` and `post_max_size`). An Excel workbook is limited to 10 MiB, or the upload limit when that is lower.
- **Images and files** from URLs follow the same upload limit, per file. See [Media](/wordpress/guides/media/).
- **Schedules**: at most 20 per site.
- **Templates**: at most 256 KiB of JSON each.

## Work in the background

Imports you start in the wizard run from your browser, in short steps. Everything else runs on WordPress's scheduler, WP-Cron: an event every 5 minutes, and another 10 seconds later while work is left. It runs scheduled imports, finishes rollbacks you closed, and deletes old logs. Every step is sized to fit the host's PHP time limit, so it works on shared hosting.

WP-Cron runs only when the site gets visits. For exact timing on a quiet or busy site, call the importer's [cron endpoint from a real cron job](/wordpress/guides/schedules/#run-schedules-from-a-real-cron-job).

## Logs are kept 30 days

A finished import's job, its record log and its journal are deleted 30 days after it started. Until then you can [roll it back](/wordpress/guides/rollback/) and download its log; after that you can't. Unfinished jobs are never deleted. The 30 days can't be changed.

## Deactivating and uninstalling

- **Deactivating** stops the scheduler's event. Nothing is deleted, and schedules carry on when you activate the plugin again.
- **Deleting** the plugin removes everything it keeps: its tables (imports, logs, journals, templates, sources, schedules), its options, its saved credentials and settings, and its files under `wp-content/uploads/flux-importer/`. On a network it does this on every site; a network too large for one request is cleaned in passes, and the admin asks you to delete the plugin again to go on. The posts, users, terms and media it imported stay.

Export the templates you want to keep before you delete the plugin. See [Templates](/wordpress/guides/templates/#export-and-import).
