---
title: WP-CLI and REST
description: The WP-CLI commands and REST routes of Flux Importer for WordPress - imports, fetches, the cron token and agent tools from the command line, and the routes for scripts.
lede: Everything the admin does goes through REST routes an Administrator can call too, and four WP-CLI commands cover imports, fetches, the cron token and the agent tools from a shell.
tableOfContents:
  maxHeadingLevel: 2
---

## WP-CLI

Run the commands with `--user=<an administrator>`: an import acts as that user (it is the author of new posts, and its hooks run as them), and `agent` refuses a call without one. WP-CLI has no time limit, so it is the way through a fetch or import that a host's request limit would cut short.

### `wp flux-importer import`

```sh
wp flux-importer import --template=<id|file.json> --file=<path> [--delimiter=<c>] [--publish=<bool>] [--dry-run] --user=admin
```

Runs a template over a file to the end, in one process. Unlike the wizard, the real run starts at once, without a dry run first; `--dry-run` plans every record and writes nothing.

- `--template`: a saved template's ID, or a JSON file, either a template file or a bare template. A file never overwrites a saved template: the one of the same name and JSON runs, or the file is saved as a new template ("name (2)" and so on).
- `--file`: the file to import.
- `--delimiter`: the CSV delimiter. Default `,`.
- `--publish=false`: write new posts as drafts. Default `true`.

### `wp flux-importer fetch`

```sh
wp flux-importer fetch <source> [--force] [--template=<template>] --user=admin
```

Fetches a saved source, by ID or name, in one process. `--force` downloads it whole, without asking the server whether it changed. `--template` fetches every page that template's [paging](/wordpress/guides/url-sources/#apis-that-return-pages) asks for, as its imports and schedules do.

### `wp flux-importer cron-token`

```sh
wp flux-importer cron-token [--revoke]
```

Makes the token of the [real cron endpoint](/wordpress/guides/schedules/#run-schedules-from-a-real-cron-job) and prints it once, with a crontab line, or revokes it. Making one revokes the one before.

### `wp flux-importer agent`

```sh
wp flux-importer agent <tool> --input='<json>' --user=admin
```

Runs one of the eight [agent tools](/wordpress/reference/agent-tools/), such as `list_templates` or `dry_run`, and prints its answer as JSON. `--input=-` reads the JSON from standard input.

## REST routes

The routes are under `/wp-json/flux-importer/v1/` and answer JSON. Every route needs a user who can `manage_options`: from a script, an Administrator's [application password](https://make.wordpress.org/core/2020/11/05/application-passwords-integration-guide/). Errors are WordPress's REST errors, `{ "code", "message", "data": { "status" } }`, with lower-case codes; a list answers `{ "items", "hasMore", "total" }`.

| Routes | What they do |
| --- | --- |
| `GET jobs`, `GET jobs/<id>`, `GET jobs/<id>/records` | Imports and rollbacks, one job, and its record rows. `?dryRun=1` lists dry runs. |
| `POST jobs` | Creates a **dry run**: `templateId` or an inline `template`, `sourceId` or `fileId`, `dryRun: true`, and optionally `publish`, `delimiter`, `missing`, `minRecords`, `reuseStaged` and `onlyKey`. A real run is refused here with `dry_run_required`. |
| `POST jobs/<id>/run` | Runs one step of a job; call it until the answer's `more` is false. |
| `POST jobs/<id>/start` | Starts the real import of a finished dry run, which reads the dry run's copy of the data. |
| `POST jobs/<id>/pause`, `/resume`, `/cancel` | Pauses, resumes or cancels a job. |
| `POST jobs/<id>/rollback` | Rolls an import back; `dryRun: true` only counts. |
| `GET jobs/<id>/log.csv` | The run log as CSV; `?status=` for one status. See [The run log](/wordpress/guides/rollback/#the-run-log). |
| `GET`, `POST templates`; `GET`, `PATCH`, `DELETE templates/<id>`; `GET templates/<id>/export`; `POST templates/import` | Templates. A save or delete sends the `revision` it read, and gets `template_changed` if it changed meanwhile. |
| `GET`, `POST sources`; `GET`, `PATCH`, `DELETE sources/<id>`; `POST sources/<id>/fetch`; `GET sources/kinds` | Sources. A fetch runs one step: call it until `done` is true. |
| `GET credentials`; `PUT`, `DELETE credentials/<name>` | [Credentials](/wordpress/guides/url-sources/#credentials), never their values. A delete of a credential sources use is refused with `credential_in_use` unless it sends `force=true`. |
| `GET`, `POST schedules`; `GET`, `PATCH`, `DELETE schedules/<id>`; `POST schedules/<id>/run`; `GET schedules/<id>/runs` | Schedules, Run now, and the run log. |
| `POST schedules/trigger?id=<id>` | The [webhook trigger](/wordpress/guides/schedules/#start-a-run-from-a-webhook). Checks its own token instead of a login. |
| `POST cron`; `GET`, `POST`, `DELETE cron/token` | The [real cron endpoint](/wordpress/guides/schedules/#run-schedules-from-a-real-cron-job), which checks its own token, and its token. |
| `GET owners/entries` | How many entries an owner has stamped, for the Map step's Owner warnings. |
| `POST files`; `POST sample` | Uploads a file, and reads a sample of up to 20 records, as the wizard does. |
| `GET layouts` | The patterns a [block layout](/wordpress/guides/block-layouts/) can use, with their placeholders. |
| `POST agent/<tool>` | The [agent tools](/wordpress/reference/agent-tools/). |
| `GET`, `PATCH settings`; `POST settings/reset`; `POST settings/ai/test` | The Settings screen. |

Request bodies for templates, sources and credentials are capped (2 MiB for templates, 256 KiB for sources and credentials), and so is the agent route (2 MiB).

Templates, sources and schedules have nearly the same shapes as on EmDash, whose [API reference](/emdash/reference/api/jobs/) documents them field by field. WordPress uses `target` where EmDash has `collection` and `locale`, REST verbs on each resource where EmDash uses one POST route per action, and lower-case error codes.
