---
title: Ghost
description: Move Ghost posts or pages to EmDash with Flux Importer Pro - Admin and Content API keys, settings, mapping, incremental runs, limits and errors.
lede: The Ghost source reads every post or page, with its images, tags and authors.
sidebar:
  label: Ghost
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Keys

In Ghost Admin, go to **Integrations** and add a custom integration just for the move; delete it afterwards. It gives two keys. Fill in one.

- **Admin API key.** Best for moving a site: it also reads members-only posts and email-only newsletters.
- **Content API key.** For public sites. Members-only posts come back empty.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Admin URL | yes | The address you sign in to Ghost on, without `/ghost`. A Ghost(Pro) site uses its `*.ghost.io` address. |
| Read | no | Posts or pages. |
| Status | no | Admin key only: published and newsletters, or all, with drafts and scheduled. |
| Admin API key or Content API key | one of them | |

## Mapping

"Start from a preset" offers **Ghost posts and pages**, which maps Ghost's fields: title, content, summary, image and its caption, author, tags, the address, SEO title and description, featured, and the published date. Records are keyed on `_id`. No e-mail address is read.

**Move video, audio and file cards first.** Their links still point to the old Ghost site and break when you shut it down. Embeds in an `<iframe>` are removed.

## Incremental runs

A scheduled run first asks how many posts there are and when the newest changed, and reads everything only when that moved, and at least once a day.

## Limits

A fetch has 120 seconds. On Workers Free it reads about 4,600 posts.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the key, and for an Admin key the server's clock. |
| `NOT_FOUND` | Use the admin domain, not the public one. |
| `CONNECT_FAILED` | When it redirects, enter the address the message names. |
| `BAD_CONFIG` | Fill in exactly one key. |
| `RATE_LIMITED` | Try again later. |
