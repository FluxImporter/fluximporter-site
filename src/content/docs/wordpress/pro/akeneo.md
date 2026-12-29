---
title: Akeneo
description: Import Akeneo PIM products, product models, variants and categories into WordPress with Flux Importer Pro - Connections, fields, records, images, later runs, limits and errors.
lede: The Akeneo source reads the products, with their product models and variants, or the categories of an Akeneo PIM.
sidebar:
  label: Akeneo
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

It reads Akeneo 7.0 or later, or SaaS. It was tested against Community Edition; SaaS behaviour is unconfirmed.

## The Connection

In Akeneo, open **Connect → Connections** and create one: it gives a client ID, a secret, a username and a password. Give that user read access to only what you import.

## Fields

| Field | Meaning |
| --- | --- |
| Akeneo URL | The PIM's address. `https` only, except on a `local` or `development` site. |
| Client ID, Secret, Username, Password | From the Connection. The secret and password are stored encrypted. |
| Records | **Products** (default) or **Categories**. |
| Channel | For products: whose values are read. |
| Locale | Such as `en_US`. |
| Family | Optional: only that family. |
| Enabled products only | On by default. |

## Records

One record for each simple product, then one for each root product model, with its variants in `variants`. Each has `_id`, `_type`, `_locale`, dates, `family`, `categories`, `categories_labels`, `enabled` and every attribute by its code. Text areas with the rich text editor are HTML, and select options are their labels. A variant whose model wasn't read is skipped and counted in a warning.

The **Akeneo products** preset maps the title, content, excerpt, featured image and SKU from common attribute codes. Variants aren't mapped. For translations, make a source for each locale and link on `_id`.

## Images and files

Images and files download with the Connection's token, sent only to the PIM's own address. On WordPress, other plugins can see that header through WordPress's HTTP hooks (`http_api_debug`, `pre_http_request`, `http_request_args`) and debugging plugins such as Query Monitor. See [files that need the source's sign-in](/emdash/reference/template-format/).

## Later runs

A run first asks whether a product or product model changed, and reads everything only if one did, and at least once a day. A deletion, or a product disabled since the last full read, is picked up by that daily read.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit. A large catalogue is held in a temporary file, not in memory, and a product model keeps at most 1,001 variants.

## Errors

| Message or code | What to do |
| --- | --- |
| Akeneo refused the connection's credentials (`AUTH_FAILED`) | Check the four values. |
| Akeneo refused access (`AUTH_FAILED`) | Check the Connection's permissions. |
| `NOT_FOUND` | Check the address and channel. |
| `BAD_CONFIG` | Fix the setting named. |
| `CONNECT_FAILED` | Set the URL to the PIM's public address. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Schedule less often, or choose a family. |
