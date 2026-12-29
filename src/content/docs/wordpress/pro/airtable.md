---
title: Airtable
description: Import an Airtable table or view with Flux Importer Pro - personal access tokens, linked records, attachments, incremental checks, API call limits and errors.
lede: The Airtable source reads one table of a base, or one view of it, and hands each record to the importer.
sidebar:
  label: Airtable
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Make a token

Create an Airtable **personal access token** with only the scopes `data.records:read` and `schema.bases:read`, and add only the bases you import.

## Fields

| Field | Meaning |
| --- | --- |
| Token | Stored encrypted as a credential. |
| Base | Chosen from the bases the token can see. |
| Table | Kept by its ID, so renaming it doesn't break the source. |
| View | Optional: only that view's records, in its order. |

## Records

`_id` (the record ID), `_createdTime`, then every field by name. Empty fields are `null` (checkboxes `false`). Linked records are lists of record IDs: import the linked table first, keyed by `_id`. Attachments are imported into the media library, and a re-run reuses them.

Airtable's attachment links expire after two hours. If a real run comes long after its dry run, fetch the source again first.

## Later runs

Between full reads, a fetch asks Airtable in one request whether any record changed. If none did, nothing is read. A full read happens at least every 24 hours. A deletion, a renamed field, or a change that reaches a record only through a lookup or rollup isn't noticed until then.

## Limits

- **Rate.** Flux Importer Pro sends at most 4 requests a second to a base. A fetch has 120 seconds, about 45,000 records. Use a filtered **View** for more.
- **Monthly calls.** Airtable caps calls per workspace by plan (1,000 on Free, 100,000 on Team). An hourly schedule costs about 744 calls a month for checks, plus about one call per 100 records for each full read. On Free, schedule every 2 hours or more.

## Errors

| Message or code | What to do |
| --- | --- |
| "The token can't read this base or table …" (`AUTH_FAILED`) | Add the base to the token with both scopes, or check the table still exists. |
| `AUTH_FAILED` | Make a new token. |
| `NOT_FOUND` | Check the table or view. |
| `RATE_LIMITED` | Wait, or schedule less often. Check your monthly allowance. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Fetch again, or use a smaller view. |
