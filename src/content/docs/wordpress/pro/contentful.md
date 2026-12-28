---
title: Contentful
description: Import Contentful entries with Flux Importer Pro - access tokens, spaces, locales and drafts, rich text and assets, later runs, limits and errors.
lede: The Contentful source reads every entry of one content type and hands it to the importer, with rich text as HTML.
sidebar:
  label: Contentful
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Fields

| Field | Meaning |
| --- | --- |
| Access token | A delivery or preview token, from **Settings → API keys** in your space. A delivery token reads only published content. |
| Space ID | Your space's ID. |
| Environment | Default `master`. |
| Region | **US** (default) or **EU**. |
| API | **Published entries (delivery)**, or **With drafts (preview)** with a preview token. |
| Content type | Chosen or typed. |
| Locale | Empty reads the space's default. |

## Records

`_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt`, `_tags`, `_fieldTypes`, then each field by its ID. Links to entries are entry IDs, links to assets are imported into the media library, and rich text is HTML. Long text fields may be Markdown: `_fieldTypes` shows the type. The **Contentful entries** preset reads the usual names of a blog model: edit the expressions for others. For another locale, make a source for it and link translations on `_id`.

## Later runs

Two small requests check the newest change and the counts of entries and assets. Unchanged skips the fetch. A full read happens at least every 24 hours.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| "Contentful refused the token" (`AUTH_FAILED`) | Check the token matches the API and region. |
| "No content type … in environment …" (`NOT_FOUND`) | Check the content type and environment. |
| `NOT_FOUND` | Check the space. |
| "Contentful refused entries … as over its 7 MB response limit" (`TOO_LARGE`) | Those entries are too large for Contentful's API. |
| `BAD_CONFIG`, `RATE_LIMITED`, `CONNECT_FAILED`, `TIMEOUT` | The message says why. |
