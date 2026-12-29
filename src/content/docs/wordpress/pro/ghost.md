---
title: Ghost
description: Import Ghost posts and pages with Flux Importer Pro - Admin or Content API keys, members-only posts, newsletters, later runs, limits and errors.
lede: The Ghost source reads every post or page of a Ghost site, with tags, feature images and SEO fields.
sidebar:
  label: Ghost
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Which key

In Ghost Admin, under **Integrations**, add a custom integration just for the move, and delete it afterwards. Set one key, not both.

- **Admin API key.** Best for moving a site: it reads members-only and paid posts and email newsletters.
- **Content API key.** For public sites. Members-only posts come back empty and newsletters aren't served.

## Fields

| Field | Meaning |
| --- | --- |
| Admin URL | Where you sign in to Ghost, without `/ghost`, such as `https://example.ghost.io`. |
| Read | **Posts** (default) or **Pages**. |
| Status | Admin key only. **Published and newsletters** (default), or **All, with drafts and scheduled**. |
| Admin API key or Content API key | Stored encrypted as a credential. |

## Records

`_id`, `_type`, `title`, `slug`, `html`, excerpts, the feature image, `visibility`, `status`, SEO and social fields, `url`, `tags`, `authors`, `_createdAt`, `_updatedAt`, `_publishedAt`. Authors' e-mail addresses are left out. Card images are imported; `<iframe>` embeds are removed. Video, audio and file cards keep links to the old site: move those files before you close it.

## Later runs

One request checks the count and newest update. Unchanged skips the fetch. A full read happens at least every 24 hours.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| "Ghost refused the key" (`AUTH_FAILED`) | Check the key and the server's clock. |
| "No Ghost API at …: use the admin domain" (`NOT_FOUND`) | Enter the admin address, not the public one. |
| "… redirects to …: enter that URL instead" (`CONNECT_FAILED`) | Enter it. |
| `BAD_CONFIG` | Set exactly one key. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Fetch later. |
