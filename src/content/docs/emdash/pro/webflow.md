---
title: Webflow
description: Move your Webflow CMS content to EmDash with Flux Importer Pro - site tokens, settings, field types, mapping, incremental runs, limits and errors.
lede: The Webflow source reads the published items of one Webflow CMS collection through Webflow's Data API, with your own site token.
sidebar:
  label: Webflow
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

:::note
This source is built from Webflow's API documentation and hasn't yet been run against a live Webflow site. Also unconfirmed: whether a site token works on a site on the free Starter plan.
:::

## The token

In your site's settings, open **Apps & integrations → API access** and make a site token (site administrators only). Give it read access to the CMS (`CMS:read`). To list your sites and locales in the form it also needs read access to sites (`sites:read`); you can type the IDs instead. Webflow expires a token that goes unused for 365 days.

A token belongs to one data region. Pick **EU** for a site hosted in the EU: the other region refuses its token.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Site token | yes | The token above. |
| Region | no | US (default) or EU. |
| Site | no | Only lists the site's collections and locales. |
| Collection | yes | Chosen or typed. |
| Locale | no | A CMS locale. Left empty, we expect Webflow to send the primary locale, which is unconfirmed. |

## Published items only

Drafts that were never published aren't read, and an item with draft changes is read as it is published. An item you archived may still be listed until the site is published again. The preset marks it as a draft, but EmDash doesn't hold it back.

## What each record holds

`_id`, `_type` (the collection's slug), `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt` (the last publish, not the first), `isDraft`, `isArchived`, then `name`, `slug` and every other field by its slug.

| Webflow field | In the record |
| --- | --- |
| Plain text, link, email, phone, colour, video link | Text |
| Rich text | HTML. Images in it stay plain addresses until the import downloads them. Webflow's API documentation says code blocks passed in rich text become empty; what reading returns is unconfirmed. |
| Number, switch, date and time | Number, yes or no, ISO 8601 |
| Image, file, multi-image | Images and files to import, with their alt text |
| Option | The option's name |
| Reference, multi-reference | The IDs of the referenced items. Import that collection too, so its entries can be linked. |

## Mapping

"Start from a preset" offers **Webflow collection items**, which reads the field slugs of Webflow's blog template: name, slug, body, summary, main image, author and published date. Edit the expressions for other slugs.

Whether an item keeps its ID across locales is unconfirmed, so the preset doesn't link translations.

## Incremental runs

A scheduled run first asks how many items there are and when the newest changed, and reads everything only when that moved, and at least once a day. A change to a referenced item is picked up by that daily read.

Webflow pages a collection by position, so an item deleted or unpublished during a fetch can hide one other item until the next fetch. With the [missing entries](/emdash/guides/missing-entries/) setting on **Unpublish**, that item is unpublished until then.

## Limits

Webflow allows 60 requests a minute on some plans, so requests are a second apart and a fetch may take 240 seconds, about 23,000 items. On Workers Free a fetch fits about 4,600 items (one request per 100, plus a few). The site's [size limit](/emdash/pro/sources/#time-limits) applies.

## Outbound hosts

`api.webflow.com`, or `api.eu.webflow.com` for the EU. Images and files are downloaded from Webflow's file hosts by the importer's media fetch.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the token belongs to this site and region. |
| `NOT_FOUND` | Check the collection, or the site in the picker. |
| `BAD_CONFIG` | Fix the setting Webflow's message names. |
| `RATE_LIMITED`, `TIMEOUT` | Run it less often. |
| `CONNECT_FAILED` | Try again. |
