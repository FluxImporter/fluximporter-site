---
title: Airtable
description: Import an Airtable table or view into EmDash with Flux Importer Pro - the token, the fields, linked records, incremental runs, API call limits and errors.
lede: The Airtable source reads a table, or one view of it, and keys each record on its Airtable record ID.
sidebar:
  label: Airtable
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Settings

In Airtable, create a personal access token with the scopes `data.records:read` and `schema.bases:read`, and add the bases to import to it.

| Setting | Required | Meaning |
| --- | --- | --- |
| Personal access token | yes | The token. |
| Base | yes | Picked from the token's bases. |
| Table | yes | Renaming the table later keeps the source working. |
| View | no | Only the view's records, in its order. **All records** reads the whole table. |

Each record has `_id`, `_createdTime` and every field by name. Attachments import as images and files.

## Linked records

A linked-record field holds record IDs. Import the linked table first, keyed on `_id`, then map the field to a reference.

## Incremental runs

A scheduled run asks Airtable once whether any record changed, and reads the whole table at least once a day. A deleted record, a change that arrives only through a lookup or rollup, and a renamed field don't count as changes until that daily read.

## Limits

Airtable caps API calls per workspace each month: 1,000 on Free, 100,000 on Team. An hourly schedule costs about 744 calls a month in checks alone, plus one call per 100 records and one more for each full read. On the Free plan, schedule every 2 hours or more.

The connector sends at most 4 requests a second, so one fetch reads about 45,000 records in its 120 seconds. For a larger table, use a view that filters it.

On Workers Free, one fetch reads about 4,700 records.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the token, its two scopes and that the base is added to it. |
| `NOT_FOUND` | The table or view is gone. Choose it again. |
| `RATE_LIMITED` | Airtable's rate or monthly limit. Run it less often. |
| `BAD_CONFIG`, `CONNECT_FAILED` | Follow the message, or try again. |
