---
title: Sanity
description: Move Sanity documents to EmDash with Flux Importer Pro - tokens, settings, Portable Text, references, translations, incremental runs, limits and errors.
lede: The Sanity source reads every document of one type, with its assets, references and Portable Text.
sidebar:
  label: Sanity
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Project ID | yes | From your project at sanity.io/manage. |
| Dataset | yes | Such as `production`. |
| Token | no | A robot token with the Viewer role (**API → Tokens**). A public dataset needs none for published documents. |
| Document type | yes | Picked or typed. |
| Documents | no | **Published**, or **With drafts**, which needs a token. |
| Language | no | Read this language's documents, and this language of field-level translations. |
| Language field | no | The field that holds a document's language, `language` by default. |
| Base language | no | When importing translations: the original's language. Each record then names its original in `_translationOf`. |

## Mapping

"Start from a preset" offers **Sanity documents**, which finds the usual field names. Check the mapping.

Records are keyed on `_id`. Portable Text arrives as HTML, slugs as text and references as IDs: import the referenced type first. For translations, import the base language first, then each language with **Base language** set; the wizard proposes `_translationOf`.

## Incremental runs

A scheduled run first asks how many documents there are and when the newest changed, and reads everything only when that moved, and at least once a day.

## Limits

A fetch has 120 seconds. On Workers Free it reads about 11,000 documents, or 7,500 with translations.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the token. |
| `NOT_FOUND` | Check the project ID and dataset. |
| `BAD_CONFIG` | Follow the message: drafts need a token, and the language field must be a usable field name. |
| `RATE_LIMITED` | Try again later. |
