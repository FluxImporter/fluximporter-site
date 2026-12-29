---
title: Strapi
description: Move a Strapi 5 collection to EmDash with Flux Importer Pro - API tokens, populate, media, relations, locales, incremental runs, limits and errors.
lede: The Strapi source reads every entry of one collection from a Strapi 5 server, with its media, relations and Blocks fields.
sidebar:
  label: Strapi
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later and **Strapi 5**. Strapi 4 isn't supported. See [what all API sources share](/emdash/pro/sources/).

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Strapi URL | yes | Without `/admin` or `/api`. |
| Collection | yes | The plural API ID, such as `articles`: in the Content-Type Builder, pick the type, then **Edit**. |
| API token | no | A read-only token (**Settings → API Tokens**). Leave it empty if the collection allows public `find`. |
| Locale | no | Empty for the default locale. Picked, or typed when the token can't list locales. |
| Status | no | Published or draft. |
| Populate | no | `*` reads relations, media and components one level deep. For deeper ones, give `populate` parameters, such as `populate[cover]=true&populate[blocks][populate]=*`. |

Use `https`: an `http://` address sends the token unencrypted.

## Mapping

"Start from a preset" offers **Strapi entries**, which finds the usual field names. Check the mapping.

Records are keyed on `_id`, Strapi's `documentId`. Blocks fields arrive as HTML. A Markdown field is mapped as HTML by the preset: switch its format to Markdown in the Map step. Relations are IDs: import the related collection first.

**Translations.** Make one source per locale and import the default first. The wizard then proposes `_id` as `translationOf`.

## Incremental runs

A scheduled run first asks how many entries there are and when the newest changed, and reads everything only when that moved, and at least once a day.

## Limits

A fetch has 120 seconds. On Workers Free it reads about 4,600 entries.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Give the token `find` on the collection, or make `find` public. |
| `NOT_FOUND` | Check the plural API ID. |
| `BAD_CONFIG` | Follow the message: Strapi 4, or a `populate` value that isn't only `populate` parameters. |
| `CONNECT_FAILED` | Check the URL. When it redirects, enter the address the message names. |
