---
title: Contentful
description: Move a Contentful content type to EmDash with Flux Importer Pro - tokens, settings, rich text, assets, translations, incremental runs, limits and errors.
lede: The Contentful source reads every entry of one content type, with its assets, links and Rich Text.
sidebar:
  label: Contentful
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Settings

Make an access token under **Settings → API keys** in your space.

| Setting | Required | Meaning |
| --- | --- | --- |
| Access token | yes | A delivery token reads published entries. A preview token reads drafts too. |
| Space ID | yes | |
| Environment | no | `master` by default. |
| Region | no | US or EU. |
| API | no | Published entries (delivery) or with drafts (preview). It must match the token. |
| Content type | yes | Picked or typed. |
| Locale | no | Empty reads the space's default locale. |

## Mapping

"Start from a preset" offers **Contentful entries**, which finds the usual field names: title, body, slug, image, tags and so on. Check the mapping, since the field names are yours.

Records are keyed on `_id`. Rich Text arrives as HTML. A Text field may hold Markdown, which the preset maps as HTML: switch that field's format to Markdown in the Map step. `_fieldTypes` names each field's type. Links to entries are their IDs; import the linked content type first and map them to references.

**Translations.** Make one source per locale. Import the default locale first. For another locale, the wizard proposes `_id` as `translationOf`.

## Incremental runs

A scheduled run first asks how many entries and assets there are and when the newest changed, and reads everything only when that moved, and at least once a day.

## Limits

A fetch has 120 seconds. On Workers Free it reads about 4,300 entries.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the token, and that it matches the API you chose. |
| `NOT_FOUND` | Check the space, environment, region and content type. |
| `TOO_LARGE` | Some entries are too large for Contentful to return, or the result is over the site's limit. |
| `RATE_LIMITED` | Try again later. |
| `BAD_CONFIG` | Follow Contentful's message. |
