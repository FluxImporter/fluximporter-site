---
title: Shopify
description: Import Shopify products, collections, articles and pages into EmDash with Flux Importer Pro - signing in, metafields, variants as entries, publishing, incremental runs, limits and errors.
lede: The Shopify source reads a store's products, collections, blog articles or pages through the Shopify GraphQL Admin API, version 2026-10.
sidebar:
  label: Shopify
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Sign in

Choose one. All need the scope `read_products`, and `read_content` for articles and pages.

| Sign in with | For |
| --- | --- |
| An Admin API access token | A custom app made in the Shopify admin before 2026. Shopify stopped new ones on 1 January 2026. |
| Client credentials | A Dev Dashboard app in the same Shopify organisation as the store. |
| Sign in to the store | A Dev Dashboard app on custom distribution: one app for each store. |

The last two use a [Shopify credential](/emdash/pro/oauth/#shopify) made for this store.

## Settings

| Setting | Meaning |
| --- | --- |
| Store address | The `myshopify.com` address (**Settings → Domains**), not a custom domain. |
| Sign in with | As above. |
| Admin API access token or Shopify credential | For that way of signing in. |
| Read | Products, collections, blog articles or pages. |
| Product statuses | `ACTIVE` by default. Also `DRAFT`, `ARCHIVED`, `UNLISTED`, separated by commas. |
| Metafields | Products: up to 20, as `namespace.key`. |
| Inventory | Products: adds each variant's quantity. Every run then reads every product. |
| Push changes, API secret key | Products and collections: see [Push changes](/emdash/pro/push/). |

## Mapping

"Start from a preset" offers **Shopify store**, with a **Shopify product** variant (title, handle, description, SEO description, featured image, vendor, product type, tags, published date) and a **Shopify blog article** variant (title, handle, body, summary, image, author, tags, published date). Map collections and pages by hand. A collection lists at most its first 250 products, and the job warns when one has more.

## Variants as their own entries

The preset maps the product only. To write each variant as an entry linked to its product, make a `variants` collection with a reference field `product` to your products collection, then add a children map to the template in the Map step's JSON:

```json
{
  "children": {
    "variants": {
      "from": "variants",
      "collection": "variants",
      "key": { "from": "_id" },
      "fields": {
        "title": { "type": "text", "expr": "$parent.title & ', ' & title" },
        "sku": { "type": "text", "from": "sku" },
        "price": { "type": "number", "from": "price" },
        "image": { "type": "image", "from": "image" }
      },
      "parent": "product",
      "missing": "trash"
    }
  }
}
```

`"missing": "trash"` moves a variant's entry to the Trash when the variant is gone from its product. Leave it out to keep it. A product with more than 1,000 variants fails with `too_many_children`.

## Publishing

**Every job for a Shopify source starts with "Publish" off**, so entries arrive as drafts. Turning it on shows a warning for products, articles and pages. The wizard's **Use the filter and unpublish rule** keeps only active products (`status = 'ACTIVE'`), or visible articles and pages (`isPublished = true`), and unpublishes entries that leave that set.

## Incremental runs

For products, each run lists what changed since the last one and reads only that, with a full read at least once a day. Shopify may not mark a product changed when only its stock moves, which is why **Inventory** reads everything. Collections, articles and pages are read in full every time.

## Limits

A fetch has 240 seconds, and Shopify's own rate limit binds. A Standard store gives about 4 simple products a second, so a full read covers roughly 900 of them. A larger store on that plan fails with `TIMEOUT`, on the first fetch and on the daily full read. Stores on higher Shopify plans are given more per second.

A full read makes one request per 5 products, plus more for a product with over 10 variants, images or collections, plus one to check the licence. On Workers Free that is about 240 simple products. A run that only lists changes reads 250 products per request.

When Shopify answers with a newer API version than 2026-10, the fetch carries on and says to update Flux Importer Pro.

## Errors

| Code and message | What to do |
| --- | --- |
| `BAD_CONFIG` | Use the `myshopify.com` address, and a sign-in that matches **Sign in with**, made for this store. |
| `AUTH_FAILED`, refused the token | Check the token, or reconnect. |
| `AUTH_FAILED`, the app lacks a scope | Add the scope to the app and sign in again. |
| `AUTH_FAILED`, frozen, unpaid or locked | Fix the store's account with Shopify. |
| `NOT_FOUND` | No store at that address. |
| `QUERY_FAILED` | Read the message; check the metafield names. |
| `RATE_LIMITED`, `TIMEOUT` | See [Limits](#limits). |
