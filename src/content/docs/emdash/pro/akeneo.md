---
title: Akeneo
description: Import Akeneo PIM products, product models, variants and categories into EmDash with Flux Importer Pro - Connections, channels and locales, records, incremental runs, limits and errors.
lede: The Akeneo source reads the products, with their product models and variants, or the categories of an Akeneo PIM through its REST API.
sidebar:
  label: Akeneo
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later (with Flux Importer 0.12.0 or later). See [what all API sources share](/emdash/pro/sources/).

It reads Akeneo 7.0 or later, or SaaS. It was tested against Community Edition; SaaS behaviour, including whether a media download can redirect, is unconfirmed.

## The Connection

In Akeneo, open **Connect → Connections** and create one. It gives a client ID, a secret, a username and a password. Give the Connection's user read access to only what you import. The secret and password are stored as credentials, and each fetch asks Akeneo for a new token, which the source never stores.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Akeneo URL | yes | The PIM's address. `https` only, except in development with `allowPrivateNetwork`. |
| Client ID, Secret, Username, Password | yes | From the Connection. |
| Records | no | Products (default) or categories. |
| Channel | products | The channel whose values are read. |
| Locale | yes | Such as `en_US`. For products, one of the channel's locales. |
| Family | no | Only that family's products and product models. |
| Enabled products only | no | On by default. |

## What each record holds

One record for each simple product, then one for each root product model, with every variant product below it in `variants`. Each has `_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt` (empty), `family`, `categories`, `categories_labels`, `enabled`, then each attribute by its code.

| Attribute type | In the record |
| --- | --- |
| Identifier, text, text area | Text. A text area with the rich text editor is HTML. |
| Number, yes or no, date | As given; dates as `YYYY-MM-DD` |
| Simple and multi select | The option labels in the locale |
| Price, measurement | As Akeneo gives them |
| Image, file | Images and files to import |

A variant whose product model wasn't read is skipped and counted in a warning.

**Images and files download with the Connection's token**, sent only to the PIM's own address. See [files that need the source's sign-in](/emdash/reference/template-format/).

## Mapping

"Start from a preset" offers **Akeneo products**, which maps the title, content, summary, image and SKU from common attribute codes, and the categories. Variants aren't mapped; add a `children` map from `variants` to write them as entries, as for [Shopify variants](/emdash/pro/shopify/#variants-as-their-own-entries). For translations, make a source for each locale and link on `_id`.

## Incremental runs

A scheduled run first asks whether a product or product model changed since the last one, and reads everything only when one has, and at least once a day. Deletions, and a product disabled since the last full read, are picked up by that daily read.

## Limits

A fetch has 120 seconds, and the site's [size limit](/emdash/pro/sources/#time-limits) applies. It makes one request per 100 products and product models, plus a few, so about 3,800 fit in one fetch on Workers Free. Use the Paid plan for more.

## Outbound hosts

The PIM address you enter, for the API and the media files. No redirect is followed by the connector.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED`, refused the connection's credentials | Check the client ID, secret, username and password. |
| `AUTH_FAILED`, refused access | Check the Connection's permissions. |
| `NOT_FOUND` | Check the address and the channel. |
| `BAD_CONFIG` | Fix the setting named; an `http` address is refused. |
| `CONNECT_FAILED` | Set the source's URL to the PIM's public address. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Run it less often, or choose a family. |
