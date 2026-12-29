---
title: Odoo
description: Import Odoo website products, blog posts and events into WordPress with Flux Importer Pro - API keys, fields, records, later runs, limits and errors.
lede: The Odoo source reads the published products, blog posts or events of an Odoo website, with their images.
sidebar:
  label: Odoo
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

It reads Odoo 17 and later: 19 through the JSON-2 API, 17 and 18 through JSON-RPC. Odoo 16 isn't tested, and neither is Odoo Online. The website modules you read (Website Sale, Blog or Events) must be installed.

## The API key

Make a key for a user that can read only what you import: in Odoo, open the user's profile, **Account Security**, then **New API Key**. Odoo 18 and later limit a key to 90 days unless an administrator makes it, so replace it under **Credentials** before it expires. Odoo Online gives access to the external API only on Custom pricing plans.

## Fields

| Field | Meaning |
| --- | --- |
| Odoo URL | The address of your Odoo. `https` only, except on a `local` or `development` site. |
| Database | Required for Odoo 17 and 18. |
| Login | Required for Odoo 17 and 18. |
| API key | Stored encrypted as a credential. |
| Records | **Products** (default), **Blog posts** or **Events**. |
| Language | Empty reads the user's language. |
| Website | Empty reads every website. |

## Records

Only published records are read. Each has `_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt`, then Odoo's fields. Empty values are `null`, dates are ISO 8601 in UTC, and rich text is HTML with relative links made absolute. A link to another record gives its ID and its name (`author_id_name`, `public_categ_ids_names`, `tag_ids_names`). The main image and `images` are imported into the media library. A product's `variants` is a list, and an event has a `venue`.

The **Odoo website** preset maps the title, content, excerpt, featured image, price, SKU, author, event dates, venue and old address, by record type. Variants aren't mapped. An edit to a record downloads its images once more.

For translations, make a source in each language and link on `_id`.

## Later runs

Two small requests compare the record count and the newest change. Unchanged skips the fetch. A change to a variant or a category name alone is picked up by the full read, at least once a day.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| The API key was refused or has expired (`AUTH_FAILED`) | Make a new key and replace the credential. |
| The user can't read a model (`AUTH_FAILED`) | Give the Odoo user access to it. |
| A model isn't in this Odoo (`NOT_FOUND`) | Install Website Sale, Blog or Events. |
| `BAD_CONFIG` | Check the database, the login and the Odoo version. |
| `CONNECT_FAILED` | Check the address. When it redirects, enter the one the message names. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Schedule less often, or read one website. |
