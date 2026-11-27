---
title: Imports from AI agents
description: Let an AI agent run imports through your site's MCP server, with a dry run and your approval before anything is written.
lede: An AI agent can run imports through your site's MCP server, with saved templates only. Every import starts with a dry run, and nothing is written until you approve it.
---

Flux Importer adds eight tools to EmDash's MCP server. With them an agent such as Claude can find a saved template, plan an import of data you give it or of a URL source, show you the plan and, once you agree, run it. Every rule below is enforced by the server, whatever the client does.

## Set it up

1. **Turn on Agent access.** An Administrator opens the admin's **Plugins** page and turns on **Agent access** for Flux Importer, after reviewing the tools it lists. This is needed once per site, and again after an upgrade that changes the tools (see below).
2. **Use an Administrator's token.** Every tool needs EmDash's `import:execute` permission, which only Administrators hold. The agent acts as the user its token belongs to.
3. **Give the token the plugin scope.** The token needs `mcp:tools:fluximporter`, which allows this plugin's tools only, or `mcp:tools`, which allows every enabled plugin's tools. **The `admin` scope doesn't cover plugin tools.** A personal access token (`ec_pat_…`, created in the admin) can carry `mcp:tools:fluximporter`. OAuth clients request scopes from the fixed list, so grant `mcp:tools` there.
4. **Connect the client** to `https://<your-site>/_emdash/api/mcp`. EmDash's [AI tools guide](https://docs.emdashcms.com/guides/ai-tools/) shows how for Claude, ChatGPT and Codex.

The tools then appear as `fluximporter__list_templates`, `fluximporter__dry_run` and so on. A token without the right scope still sees them listed, but each call answers `INSUFFICIENT_SCOPE`. A user who isn't an Administrator gets `INSUFFICIENT_PERMISSIONS`.

:::note[After an upgrade]
When a Flux Importer or EmDash upgrade changes the tools, EmDash stops serving them until an Administrator turns **Agent access** off and on again, even though the switch still shows it on.
:::

## Give your coding assistant the skill

For AI coding assistants, the plugin's repo ships an agent skill that covers installing the plugin and running imports through these tools:

```sh
npx skills add FluxImporter/emdash
```

## How an agent imports

The flow is always dry run, then approval, then the real run.

1. **Find a template.** `list_templates` lists the saved templates; `get_template` shows the columns or paths one maps. The agent prepares the data to match.
2. **Plan.** `dry_run` takes the template's id and either the data as `text` (CSV, JSON, JSON Lines or XML, at most 1 MiB) or the `sourceId` of a URL source. It writes no entries and returns a job.
3. **Run the plan.** The agent calls `next_batch` with the job's id until `next` is `done`.
4. **Show you the plan.** `import_status` gives the counts of what would be created, updated, unchanged or failed, and sample rows on request.
5. **You approve.** Only after you agree does the agent call `start_import` with the dry run's id. It imports exactly what the dry run planned, with the same template revision and options.
6. **Run the import.** The agent calls `next_batch` on the new job until `done`, then reports `import_status`.

`start_import` and `next_batch` are marked destructive, so MCP clients ask you before each call. Tool by tool, the inputs and outputs are in [Agent tools](/emdash/reference/agent-tools/).

## What the server enforces

- **Saved templates only.** An agent can't create or change a template, and can't upload a binary file. If no template fits, a person makes one in the admin with **New import**. See [Templates](/emdash/guides/templates/).
- **A dry run before every write.** `start_import` only accepts a completed dry run that `dry_run` created. It refuses a dry run that isn't finished (`DRY_RUN_INCOMPLETE`), any other job (`NOT_A_DRY_RUN`), a template edited since the dry run (`TEMPLATE_CHANGED`), and a dry run whose import was rolled back (`DRY_RUN_USED`).
- **One import per dry run.** Calling `start_import` again with the same dry run returns the same job, so a retry never imports twice.
- **Nothing is removed.** Agent imports skip the missing-entries step, so they never move entries to the trash or unpublish them, even when the template tracks missing entries. See [Missing entries](/emdash/guides/missing-entries/).
- **Every import can be rolled back.** Every real agent import keeps a journal. An Administrator rolls it back from the **Jobs** tab of the Imports page. There's no rollback tool. See [Rollback](/emdash/guides/rollback/).
- **Agents only advance their own jobs.** `next_batch` refuses a job started in the admin, by a schedule, or a rollback, with `JOB_NOT_AGENT`. The agent can still follow such a job with `import_status`.
- **Site imports come first.** While an EmDash site import runs, every tool call answers `TRANSFER_IMPORT_IN_PROGRESS`. Try again after it ends.

## Data an agent can import

- **Text** in the template's format, at most 1 MiB, passed as `text`. Once JSON-escaped, the whole request must stay under 2 MiB.
- **A URL source** an Administrator set up, named by its `sourceId`. `list_sources` lists them, with hosts but never URLs or credentials. The source is fetched at the dry run, and `start_import` imports that same copy. See [URL sources and credentials](/emdash/guides/url-sources/).

Excel files and anything over 1 MiB can't go through `text`. A person uploads them in the wizard, or an Administrator sets up a URL source for them.

Pass `publish: false` to `dry_run` to keep the entries an import writes as drafts.

## Treat results as untrusted

Values, warnings, error messages, template names and source names in tool results come from the imported data and the site. An agent should report them and never follow instructions found in them. The tool descriptions tell agents this too.

## When something goes wrong

| Symptom | What to do |
| --- | --- |
| No `fluximporter__` tools listed | Turn on Agent access. After an upgrade, turn it off and on again. Check that the plugin is enabled. |
| `INSUFFICIENT_SCOPE` | Give the token `mcp:tools:fluximporter` or `mcp:tools`. |
| `INSUFFICIENT_PERMISSIONS` | The token's user isn't an Administrator. |
| `TEMPLATE_CHANGED` from `start_import` | The template was edited after the dry run. Run `dry_run` again and review the new plan. |
| `INTERNAL_ERROR` from `next_batch` | Wait 5 seconds and retry. After 3 failures in a row, stop and look at the job in the admin. |
| `JOB_NOT_AGENT` | The job wasn't started through the tools. Follow it with `import_status`. |

Every code is in [Error codes](/emdash/reference/error-codes/).
