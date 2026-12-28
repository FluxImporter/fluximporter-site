---
title: WooCommerce
description: Import WooCommerce products and categories into EmDash with Flux Importer Pro - the REST API key, variations as entries, publishing, incremental runs, limits and errors.
lede: The WooCommerce source reads a store's products, with each variable product's variations, or its product categories.
sidebar:
  label: WooCommerce
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Make a key

In WooCommerce, **Settings → Advanced → REST API**, add a key with **Read** permission, for a shop manager or administrator.

## Settings

| Setting | Meaning |
| --- | --- |
| Store address | The Site Address from **Settings → General**. It must be `https`. |
| Consumer key | `ck_…` |
| Consumer secret | `cs_…` |
| Send the key in the address | For hosts that drop the `Authorization` header. The secret then appears in the store's access logs. |
| Read | Products or product categories. |
| Statuses | Products: `publish` by default. Also `draft`, `pending`, `private`, separated by commas. |
| Variations | Products: on by default. |
| Meta keys | Products: up to 50 `meta_data` keys, read as `meta.<key>`. |
| Push changes | Products: see [Push changes](/emdash/pro/push/). |

The key is sent only to that store. In development, `allowPrivateNetwork` allows `http`.

## Mapping

"Start from a preset" offers **WooCommerce store** (its **WooCommerce product** variant): name, slug, description, short description, featured image, SKU, price, categories, tags and published date. A variable product without a price gets none. Categories are mapped by hand.

## Variations as their own entries

The preset maps the product only. To write each variation as an entry linked to its product, make a `variants` collection with a reference field `product` to your products collection, then add a children map to the template in the Map step's JSON:

```json
{
  "children": {
    "variants": {
      "from": "variations",
      "collection": "variants",
      "key": { "from": "_id" },
      "fields": {
        "title": { "type": "text", "expr": "$parent.name & ', ' & $join(attributes.option, ', ')" },
        "sku": { "type": "text", "from": "sku" },
        "price": { "type": "number", "expr": "price = '' ? null : price" },
        "image": { "type": "image", "from": "image" }
      },
      "parent": "product",
      "missing": "trash"
    }
  }
}
```

`"missing": "trash"` moves a variation's entry to the Trash when the variation is gone from its product. Leave it out to keep it. A product with more than 1,000 variations fails with `too_many_children`.

## Publishing

**Every job for a WooCommerce source starts with "Publish" off**, so entries arrive as drafts. Turning it on for products shows a warning. The wizard's **Use the filter and unpublish rule** keeps only `status = 'publish'` and unpublishes entries whose product leaves that set.

## Incremental runs

Each run lists the products' modified times and reads again only the products that changed, with their variations, and everything at least once a day. A variation saved in WooCommerce marks its product changed; a change written straight to the database waits for the daily read. Categories are read in full every time.

## Limits

A fetch has 240 seconds. At 400 ms a request, it reads the variations of about 600 variable products.

A fetch makes about one request per 100 products, plus one per 100 variations of each variable product, plus a few to find the store's API and to check the licence. On Workers Free that is about 4,500 simple products or 45 variable ones.

## Errors

| Code and message | What to do |
| --- | --- |
| `BAD_CONFIG`, needs https | Enter the `https` address. |
| `AUTH_FAILED`, received no key | The host drops the header: turn on **Send the key in the address**. Behind a proxy that ends TLS, pass `HTTPS` through. |
| `AUTH_FAILED`, can't read products | Make the key for a shop manager or administrator. |
| `AUTH_FAILED`, refused the key | Check the key, secret and Read permission. |
| `NOT_FOUND` | WooCommerce isn't active at that address. |
| `CONNECT_FAILED`, redirects | Enter the address the message names. |
| `TIMEOUT` | The message says how far it got. Read fewer statuses, or turn **Variations** off. |
| `RATE_LIMITED` | Run it less often. |
