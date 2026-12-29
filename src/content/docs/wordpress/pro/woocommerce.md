---
title: WooCommerce
description: Import a WooCommerce store's products and variations, or its product categories, with Flux Importer Pro - REST API keys, variations as child records, later runs, limits and errors.
lede: The WooCommerce source reads another store's products, with their variations, or its product categories, through the WooCommerce REST API.
sidebar:
  label: WooCommerce
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Make a key

On the store you read from, open **WooCommerce → Settings → Advanced → REST API** and add a key with **Read** permission, for a shop manager or administrator. Copy the consumer key (`ck_…`) and secret (`cs_…`). WooCommerce shows them once.

## Fields

| Field | Meaning |
| --- | --- |
| Store address | The store's Site Address from **Settings → General**, such as `https://shop.example.com`. |
| Consumer key | Starts `ck_`. |
| Consumer secret | Starts `cs_`. Stored encrypted as a credential. |
| Send the key in the address | For hosts that drop the `Authorization` header. The secret then appears in the store's access logs. |
| Read | **Products** (default) or **Product categories**. |
| Statuses | Products. Default `publish`; comma-separated, from `publish`, `draft`, `pending`, `private`. |
| Variations | Products. On by default. |
| Meta keys | Products. Up to 50 `meta_data` keys to add. |
| Push changes | Products. See [Push updates](/wordpress/pro/push/). |

The key is sent only to the store address you entered, over `https` (`http` only on a `local` or `development` site).

## Records, variations and the preset

Products have `_id`, `name`, `slug`, `permalink`, `type`, `status`, the descriptions, `sku`, prices, stock, `weight`, `dimensions`, `categories`, `tags` (with `…_slugs`), `images`, `featured_image`, `attributes`, dates, your meta keys and `variations`. Categories have `_id`, `name`, `slug`, `parent`, `description`, `image` and `count`.

The **WooCommerce store** preset maps products. It does **not** map variations. To import them, add them yourself: in the wizard's **Child records**, choose **Add child records from** `variations`, pick a post type, and map the fields. Each variation becomes a post. A product with more than 1,000 variations fails that record.

When a job would publish products, the wizard warns that private, draft or pending ones at the source could be published, and offers **Add the filter and unpublish rule**.

## Later runs

A fetch lists IDs and modified times and reads only the changed products, and every product at least every 24 hours. Categories are read in full each time. A variation changed directly in the database, without changing the product's modified time, shows at the next full read.

## Limits and capacity

- **Time.** Up to 240 seconds for a fetch, in steps that fit your host's time limit.
- **Requests.** 100 products a request, plus one request per page of variations for each variable product. At about 400 ms a request, a fetch reads the variations of about **600 variable products**.
- **Size.** The site's upload limit applies to the result.

## Errors

| Message | What to do |
| --- | --- |
| "WooCommerce received no key" (`AUTH_FAILED`) | The host may drop the `Authorization` header: turn on **Send the key in the address**. A proxy that ends TLS must pass HTTPS through to WordPress. |
| "The key's user can't read products" (`AUTH_FAILED`) | Make the key for a shop manager or administrator. |
| "WooCommerce refused the key: …" (`AUTH_FAILED`) | Check the key, the secret and Read permission. |
| "WooCommerce isn't active at …" (`NOT_FOUND`) | Check the address and that WooCommerce is active. |
| "WooCommerce keys need the store's https address" (`BAD_CONFIG`) | Use `https`. |
| "Products changed while reading; try again" (`CONNECT_FAILED`) | Fetch again. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Fetch less often, narrow **Statuses**, or turn **Variations** off. |
