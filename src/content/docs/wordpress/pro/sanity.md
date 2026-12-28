---
title: Sanity
description: Import Sanity documents with Flux Importer Pro - tokens, drafts, translations, Portable Text as HTML, later runs, limits and errors.
lede: The Sanity source reads every document of one type and hands it to the importer, with Portable Text as HTML.
sidebar:
  label: Sanity
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Fields

| Field | Meaning |
| --- | --- |
| Project ID | On your project at sanity.io/manage. |
| Dataset | Such as `production`. |
| Token | A robot token with the **Viewer** role. A public dataset needs none for published documents. |
| Document type | Chosen or typed. |
| Documents | **Published** (default) or **With drafts (needs a token)**. |
| Language | For a translated dataset, such as `fr`. |
| Language field | Default `language`. |
| Base language | When importing translations: the original's language. Each record names its original in `_translationOf`. |

## Records

`_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt` (empty), `_rev`, then every other field. Slugs are strings, references are IDs, and images and files are imported into the media library. The **Sanity documents** preset reads the usual names of a blog schema: edit the expressions for others.

## Later runs

One query checks the count and newest update. Unchanged skips the fetch. A full read happens at least every 24 hours. A change to a referenced document shows only then.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| "Sanity refused the token" (`AUTH_FAILED`) | Check the token. |
| "Reading drafts needs a token" (`BAD_CONFIG`) | Add a Viewer token. |
| `NOT_FOUND` | Check the project and dataset. |
| `BAD_CONFIG` | The message quotes Sanity's query error. |
| `RATE_LIMITED`, `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Fetch later, or narrow the source. |
