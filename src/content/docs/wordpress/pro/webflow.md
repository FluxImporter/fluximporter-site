---
title: Webflow
description: Move your Webflow CMS content to WordPress with Flux Importer Pro - site tokens, fields, field types, later runs, limits and errors.
lede: The Webflow source reads the published items of one Webflow CMS collection, with your own site token.
sidebar:
  label: Webflow
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

:::note
This source is built from Webflow's API documentation and hasn't yet been run against a live Webflow site. Also unconfirmed: whether a site token works on a site on the free Starter plan.
:::

## The token

In your site's settings, open **Apps & integrations → API access** and make a site token (site administrators only) with read access to the CMS. To list sites and locales in the form, also give read access to sites; otherwise type the IDs. Webflow expires a token that goes unused for 365 days. Pick **EU** for a site hosted in the EU: the other region refuses its token.

## Fields

| Field | Meaning |
| --- | --- |
| Site token | Stored encrypted as a credential. |
| Region | **US** (default) or **EU**. |
| Site | Only lists the site's collections and locales. |
| Collection | Chosen or typed. |
| Locale | A CMS locale. We expect an empty one to read the primary locale, which is unconfirmed. |

## Records

`_id`, `_type` (the collection's slug), `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt` (the last publish), `isDraft`, `isArchived`, then `name`, `slug` and each field by its slug. Rich text is HTML, images and files are imported, an option gives its name, and a reference gives the referenced item's ID: import that collection too. Webflow's API documentation says code blocks passed in rich text become empty; what reading returns is unconfirmed.

Never-published drafts aren't read, and an item with draft changes is read as published. The **Webflow collection items** preset reads the slugs of Webflow's blog template, and imports an item you archived, which Webflow may still list, as a draft.

## Later runs

One request compares the item count and the newest change; unchanged skips the fetch. A full read happens at least once a day, which picks up changes to referenced items.

Webflow pages by position, so an item deleted or unpublished during a fetch can hide one other item until the next fetch. With **Missing from the feed** set to unpublish, that item is unpublished until then.

## Limits

Requests are a second apart, and a fetch has 240 seconds in steps that fit your host's time limit, about 23,000 items. The site's upload limit applies.

## Errors

| Message or code | What to do |
| --- | --- |
| The site token was refused (`AUTH_FAILED`) | Check it belongs to this site and region. |
| `NOT_FOUND` | Check the collection, or the site. |
| `BAD_CONFIG` | Fix what Webflow's message names. |
| `RATE_LIMITED`, `TIMEOUT`, `CONNECT_FAILED` | Try again, or schedule less often. |
