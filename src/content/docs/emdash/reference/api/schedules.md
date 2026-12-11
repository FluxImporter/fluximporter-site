---
title: schedules
description: Routes that create, change, run, list and delete scheduled URL imports, and read the site fence.
lede: Create scheduled imports of a URL source with a saved template, run one now, and read when each runs next and how its last runs went.
---

Every route here is a `POST` to `/_emdash/api/plugins/fluximporter/<route>` with a JSON body, and needs an Administrator, except the public [`schedules/trigger`](#schedulestrigger), which takes the schedule's ID in the query. See [Before you call the API](/emdash/reference/api/jobs/#before-you-call-the-api) for authentication, the response envelope and the errors any route can return. Every other schedule route is **strict** and takes a body of at most 16 KiB; `schedules/trigger` accepts any body up to 64 KiB and ignores it. For how schedules behave, see [Schedules](/emdash/guides/schedules/).

<div class="fx-table" role="region" aria-label="Schedule routes" tabindex="0">

| Route | What it does | MCP tool |
| --- | --- | --- |
| [`schedules/create`](#schedulescreate) | Creates a schedule | none |
| [`schedules/update`](#schedulesupdate) | Changes, pauses or resumes a schedule | none |
| [`schedules/delete`](#schedulesdelete) | Deletes a schedule | none |
| [`schedules/run`](#schedulesrun) | Runs a schedule now | none |
| [`schedules/trigger-token`](#schedulestrigger-token) | Creates, rotates or revokes a schedule's webhook token | none |
| [`schedules/trigger`](#schedulestrigger) | Starts a schedule from a webhook, with its token and no session | none |
| [`schedules/list`](#scheduleslist) | Lists schedules | none |
| [`schedules/overview`](#schedulesoverview) | Lists schedules as an agent may see them | `fluximporter__list_schedules` |
| [`schedules/fence`](#schedulesfence) | Says whether the site takes imports now | none |

</div>

A schedule imports one URL source with one revision of a saved template. Its times are in UTC. A site holds at most 20 schedules. Before each run, the scheduler checks that the Administrator who last enabled the schedule still exists and can import. Every run keeps a journal, so you can roll it back.

## The schedule

`schedules/create`, `schedules/update` and `schedules/run` answer with `{ schedule }`; `schedules/list` lists the same rows. A schedule has:

<div class="fx-table" role="region" aria-label="Schedule fields" tabindex="0">

| Field | What it holds |
| --- | --- |
| `id`, `name` | Its ID and its unique name. |
| `templateId`, `templateRevision` | The saved template and the revision it runs. |
| `sourceId` | The URL source it imports. |
| `cron` | Its timing. |
| `publish`, `batchSize`, `budgetMs`, `missing`, `minRecords` | The import options. |
| `notify` | Who to email and when: `{ recipients, summary }`. See [`schedules/create`](#schedulescreate). |
| `notifications` | The newest alerts about launches that failed before an import started, newest first: `{ kind, to, at, ok, error? }`, one per address. |
| `trigger`, `triggerUrl`, `lastTriggerAt` | `trigger` is `true` while a [webhook token](#schedulestrigger-token) is set, with the trigger's `triggerUrl` when the site has an address. `lastTriggerAt` is the last accepted trigger. The token itself is never returned. |
| `enabled` | `false` while it's paused. |
| `pause` | Why it was paused, when the scheduler paused it: `{ reason, at, jobId? }`. |
| `nextRunAt` | Its next run, or `null` while it's disabled. |
| `due`, `current` | A run waiting to launch, and the launch in progress. |
| `lastLaunch` | `{ at, outcome, jobId?, errorCode? }`, with `outcome` `started`, `unchanged`, `busy` or `failed`. |
| `runs` | Its last 20 runs, newest first: `{ jobId, at, outcome, counters, missingAction?, rolledBack?, notified? }`. `missingAction`, from version 0.11.0, says what the missing-entries step did to the `removed` entries: `trash` or `unpublish`. It's set when `counters.removed` isn't 0; runs logged before 0.11.0 have none. `notified` lists who was emailed about the run, as `{ to, ok }`. |
| `launchFailures` | Failed launches in a row. |
| `revision` | Starts at 1 and goes up with each change. |
| `sourcePin`, `armedBy`, `createdAt`, `updatedAt`, `createdBy`, `updatedBy` | Bookkeeping. |

</div>

`pause.reason` is one of `template_gone`, `template_changed`, `source_gone`, `source_changed`, `creator_gone`, `invalid_template`, `credential_missing`, `url_blocked`, `too_large`, `fetch_failed`, `job_failed`, `cancelled`, `rolled_back`, `missing_refused`, `empty_feed`, `too_few_records`, `too_many_pages` or `paging_other_host`.

### `schedules/create`

`POST /_emdash/api/plugins/fluximporter/schedules/create`

Checks the template, the source and the timing, then saves the schedule and, when it's enabled, books its runs.

<div class="fx-table" role="region" aria-label="schedules/create fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | string | yes | 1 to 100 characters, unique among schedules, with no leading or trailing whitespace and no control or format characters. |
| `templateId` | string | yes | A saved template's ID. |
| `templateRevision` | integer ≥ 1 | yes | The template's current revision. |
| `sourceId` | string | yes | A URL source's ID. |
| `cron` | string | yes | Five cron fields (minute, hour, day of month, month, day of week), or `@hourly`, `@daily`, `@weekly`, `@monthly` or `@yearly`. UTC. |
| `publish` | boolean | no | Default `true`. |
| `batchSize` | integer | no | 1 to 500, default 50. |
| `budgetMs` | integer | no | 500 to 20,000, default 4,000. |
| `enabled` | boolean | no | Default `true`. |
| `missing` | `false`, `"template"` or object | for some | Required when the template has `rules.missing`, refused when it hasn't. `false` skips the missing-entries phase, `"template"` uses the template's threshold, and `{ "maxPercent": 0–100 }` a lower one. See [Missing entries](/emdash/guides/missing-entries/). |
| `minRecords` | integer | no | 1 to 1,000,000. A run whose source has fewer records fails with `TOO_FEW_RECORDS`, writing nothing, and pauses the schedule. See [Too few records](/emdash/guides/schedules/#too-few-records). |
| `notify` | object | no | `{ recipients, summary }`: up to 10 email addresses, each listed once, and `summary` `"always"`, `"problems"` or `"off"`. Alerts go to the same addresses. See [Notification emails](/emdash/guides/schedules/#notification-emails). |

</div>

```sh
curl -X POST "https://example.com/_emdash/api/plugins/fluximporter/schedules/create" \
  -H "Authorization: Bearer $EMDASH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nightly supplier import",
    "templateId": "01JDQ6Y2B9C4D7E1F3G5H8J0KM",
    "templateRevision": 3,
    "sourceId": "01JDQ9A4V7W2X5Y8Z1B3C6D9EF",
    "cron": "0 2 * * *"
  }'
```

```js
const res = await fetch("/_emdash/api/plugins/fluximporter/schedules/create", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-EmDash-Request": "1" },
  body: JSON.stringify({
    name: "Nightly supplier import",
    templateId,
    templateRevision: 3,
    sourceId,
    cron: "@daily",
  }),
});
const { data: { schedule } } = await res.json();
console.log(schedule.nextRunAt);
```

<div class="fx-table" role="region" aria-label="schedules/create errors" tabindex="0">

| Code | Status | Meaning |
| --- | --- | --- |
| `NAME_TAKEN` | 409 | Another schedule has this name. |
| `SCHEDULE_LIMIT` | 409 | The site already has 20 schedules. |
| `TEMPLATE_NOT_FOUND` | 404 | No saved template has this ID. |
| `TEMPLATE_CHANGED` | 409 | The template isn't at `templateRevision`. `details.revision` has the current one. |
| `TEMPLATE_PROBLEMS` | 409 | The template doesn't fit the site. `details.problems` says why. |
| `SOURCE_NOT_FOUND` | 404 | No URL source has this ID. |
| `INVALID_CRON` | 400 | The timing isn't valid, or never comes. |
| `MISSING_REQUIRED` | 400 | The template has `rules.missing`, and `missing` isn't set. |
| `INVALID_OPTIONS` | 400 | `missing` is set for a template without `rules.missing`, or its `maxPercent` is over the template's. |
| `CONFLICT` | 409 | The schedule kept changing. Try again. |

</div>

### `schedules/update`

`POST /_emdash/api/plugins/fluximporter/schedules/update`

Changes a schedule at the revision you read. Send `id`, `revision` and at least one other field from `schedules/create`. `enabled: false` pauses the schedule; `enabled: true` resumes it, clears its pause and failures, and makes you the Administrator the scheduler checks for.

<div class="fx-table" role="region" aria-label="schedules/update fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The schedule's ID. |
| `revision` | integer ≥ 1 | yes | The revision you read. |
| `name`, `sourceId`, `cron`, `publish`, `batchSize`, `budgetMs`, `enabled` | | no | As for `schedules/create`. |
| `templateId` | string | no | Needs `templateRevision`. |
| `templateRevision` | integer ≥ 1 | no | On its own, moves the schedule to another revision of its template. |
| `missing` | as for create, or `null` | no | `null` removes it, for a template without `rules.missing`. |
| `minRecords`, `notify` | as for create, or `null` | no | `null` removes it. Changing either never counts as moving the schedule, so it isn't refused with `SCHEDULE_BUSY`; an import already running keeps the value it started with. |

</div>

**Response:** `{ schedule }`.

**Errors:** those of `schedules/create`, and `NOT_FOUND` (404); `SCHEDULE_CHANGED` (409) when the schedule isn't at `revision`, with the current one in `details.revision`; `SCHEDULE_BUSY` (409) when you change its template, source or `missing` while one of its imports is unfinished.

### `schedules/delete`

`POST /_emdash/api/plugins/fluximporter/schedules/delete`

<div class="fx-table" role="region" aria-label="schedules/delete fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The schedule's ID. |
| `revision` | integer ≥ 1 | yes | The revision you read. |

</div>

**Response:** `{ "deleted": true }`. The jobs it ran stay.

**Errors:** `NOT_FOUND` (404); `SCHEDULE_CHANGED` (409); `SCHEDULE_BUSY` (409) while one of its imports is unfinished; `CONFLICT` (409).

### `schedules/run`

`POST /_emdash/api/plugins/fluximporter/schedules/run`

Queues a run now, as **Run now** does. The scheduler starts it at its next tick; the route itself fetches nothing.

<div class="fx-table" role="region" aria-label="schedules/run fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The schedule's ID. |
| `force` | boolean | no | `true` imports even when the feed and the template haven't changed since the last run. |

</div>

**Response:** `{ "queued": true, "schedule": … }`.

**Errors:** `NOT_FOUND` (404); `SCHEDULE_DISABLED` (409) when it's paused: resume it first; `SCHEDULE_BUSY` (409) when an import of it, or of its source, is unfinished; `CONFLICT` (409).

### `schedules/trigger-token`

`POST /_emdash/api/plugins/fluximporter/schedules/trigger-token`

Creates a webhook token for a schedule, as **Create a trigger token** does in the schedule's dialog. Calling it again while a token is set rotates it: the old token stops working at once. Only the token's SHA-256 is stored, and the schedule's `revision` doesn't change.

<div class="fx-table" role="region" aria-label="schedules/trigger-token fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The schedule's ID. |
| `revoke` | `true` | no | Removes the token instead, so every trigger answers 401. |

</div>

**Response:** `{ token, url }`, or `{ "revoked": true }` with `revoke`. `token` is 43 characters and is shown this once. `url` is the trigger URL on the site's address, and is left out when the site has none.

**Errors:** `NOT_FOUND` (404).

### `schedules/trigger`

`POST /_emdash/api/plugins/fluximporter/schedules/trigger?id=<scheduleId>`

The one public route: it needs no session, no API token and no `X-EmDash-Request` header. The caller sends the schedule's token in the `X-Flux-Trigger-Token` header. A body is optional and ignored, up to 64 KiB. The schedule's ID comes from the `id` query parameter only.

```sh
curl -X POST "https://example.com/_emdash/api/plugins/fluximporter/schedules/trigger?id=01JDQ…" \
  -H "X-Flux-Trigger-Token: $FLUX_TRIGGER_TOKEN"
```

**Response:** `202` with `{ "due": "…" }`: the schedule is queued, as `schedules/run` queues it.

<div class="fx-table" role="region" aria-label="schedules/trigger answers" tabindex="0">

| Status | Code | Meaning |
| --- | --- | --- |
| 401 | `UNAUTHORIZED` | A wrong or missing token, an unknown schedule, or one with no token: one answer for all. Checked first. |
| 409 | `SCHEDULE_PAUSED` | The schedule is paused. |
| 409 | `SCHEDULE_BUSY` | A run of the schedule, or another import of its source, is in progress. Nothing is queued. |
| 409 | `CONFLICT` | The schedule kept changing while the trigger was being recorded. |
| 429 | `TOO_MANY_TRIGGERS` | Within 60 seconds of the last accepted trigger. `Retry-After` gives the seconds left. |
| 403 | (EmDash) | The request carries a browser `Origin` from another site. |
| 405 | (EmDash) | Not a `POST`. |
| 413 | `INVALID_PLUGIN_REQUEST` | The body is over 64 KiB. |

</div>

Refusals carry a fixed message and never a job ID. Only a `202` starts the 60-second interval. See [Start a run from a webhook](/emdash/guides/schedules/#start-a-run-from-a-webhook) for retries and Cloudflare Access.

### `schedules/list`

`POST /_emdash/api/plugins/fluximporter/schedules/list`

Takes an optional `cursor` and answers with `{ items, hasMore, cursor? }`, 20 schedules a page, so normally all of them on one page.

### `schedules/overview`

`POST /_emdash/api/plugins/fluximporter/schedules/overview` · MCP tool `fluximporter__list_schedules`

Lists schedules as an agent may see them. Takes an optional `cursor`. Each item has `id`, `name`, `templateId`, `templateRevision`, `sourceId`, `cron`, `enabled`, `publish`, `batchSize`, `budgetMs`, `missing`, `minRecords` when set, `trigger` (`true` while a webhook token is set), `pause` (its reason as a code), `due` (`true` when a run is queued), `runningJobId`, `lastLaunch`, its newest 5 `runs` and `runCount`, `launchFailures`, `nextRunAt`, `revision`, `createdAt` and `updatedAt`. Users, the source pin and the notification addresses are left out.

### `schedules/fence`

`POST /_emdash/api/plugins/fluximporter/schedules/fence`

Takes `{}` and answers with `{ "fence": … }`: `clear` when the site takes imports, or what holds them back: `import` (an EmDash site import is running), `export`, `media`, or `error` when it couldn't be checked. Scheduled imports wait while the site is fenced; the Schedules tab shows a banner then.
