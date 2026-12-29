---
title: Odoo
description: Import Odoo website products, blog posts and events into EmDash with Flux Importer Pro - API keys, settings, records, mapping, incremental runs, limits and errors.
lede: The Odoo source reads the published products, blog posts or events of an Odoo website, with their images.
sidebar:
  label: Odoo
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

It reads Odoo 17 and later: 19 through the JSON-2 API, 17 and 18 through JSON-RPC. Odoo 16 uses the same path as 17 but isn't tested, and Odoo Online hasn't been tested either. The website modules you read (Website Sale, Blog or Events) must be installed.

## The API key

Make a key for a user that can read only what you import. In Odoo, open that user's profile, **Account Security**, then **New API Key**.

Odoo 18 and later limit a key to 90 days unless an administrator makes it, so a scheduled source stops when its key expires. Odoo Online gives access to the external API only on Custom pricing plans.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Odoo URL | yes | The address of your Odoo, such as `https://example.odoo.com`. A path is kept. `https` only, except in development with `allowPrivateNetwork`. |
| Database | 17 and 18 | The database name. On 19, only when the server holds several databases. |
| Login | 17 and 18 | The user's login, often an email address. |
| API key | yes | The key above. |
| Records | no | Products (default), blog posts or events. |
| Language | no | Empty reads the user's language. |
| Website | no | Empty reads every website. With one, only its records and those shared by all websites. |

Only published records are read.

## What each record holds

Each record has `_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt` and `_publishedAt` (the post date of a blog post, otherwise empty), then Odoo's own fields:

| In Odoo | In the record |
| --- | --- |
| Text, selection, number, yes or no | As given. An empty value is `null`. |
| Date and time | ISO 8601 in UTC |
| Rich text | HTML, with relative links and image addresses made absolute |
| A link to one record (`author_id`) | The ID, and the name in `author_id_name` |
| A link to several (`public_categ_ids`, `tag_ids`) | The IDs, and the names in `public_categ_ids_names` or `tag_ids_names` |
| Main image | An image to import |
| Gallery images | `images`, a list of images |
| Variants | `variants`, a list with `_id`, `default_code`, `barcode`, `price`, `attributes` and `image` |
| An event's address | `venue`, with `name`, `street`, `city`, `zip` and `country` |

Images are Odoo's public `/web/image` addresses. An edit to a record downloads its images once more.

## Mapping

"Start from a preset" offers **Odoo website**, with variants for products, blog posts and events. It maps the title, content, summary, image (products), price and SKU (products), author (posts), start, end and venue (events), and the old address. Variants aren't mapped. To write them as entries of their own, add a `children` map from `variants` in the Map step's JSON, as for [Shopify variants](/emdash/pro/shopify/#variants-as-their-own-entries).

For translations, make a second source with another **Language** and link the entries on `_id`.

## Incremental runs

A scheduled run first asks how many records there are and when the newest changed, and reads everything only when that moved, and at least once a day. A change to a variant or a category name alone is picked up by that daily read.

## Limits

A fetch has 120 seconds, and the size limit is the site's [size limit](/emdash/pro/sources/#time-limits). It makes about one request per 100 records, plus a few, so about 3,800 products without categories, gallery images or variant attributes fit in one fetch on Workers Free; with them, fewer do. Use the Paid plan for more.

## Outbound hosts

The Odoo address you enter, which must be public except in development. No redirect is followed. Images are downloaded from the same site by the importer's media fetch.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED`, the key was refused or has expired | Make a new API key. |
| `AUTH_FAILED`, the user can't read a model | Give the Odoo user access to the model the message names. |
| `NOT_FOUND`, a model isn't in this Odoo | Install Website Sale, Blog or Events. |
| `BAD_CONFIG` | Check the database name and the login (17 and 18), and the Odoo version. |
| `CONNECT_FAILED` | Check the address. When it redirects, enter the address the message names. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Run it less often, or read fewer records (a website). |
