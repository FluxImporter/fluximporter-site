---
title: Shopify
description: Import Shopify products, collections, blog articles or pages with Flux Importer Pro - registering an app, tokens and sign-in, variants as child records, throttling, capacity and errors.
lede: The Shopify source reads a store's products, collections, blog articles or pages through the GraphQL Admin API and hands them to the importer as records.
sidebar:
  label: Shopify
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first. The source only reads your products and content. It needs the `read_products` scope, and `read_content` for articles and pages.

## Choose how to sign in

| Sign in with | For |
| --- | --- |
| An Admin API access token | A custom app made in the Shopify admin before 1 January 2026. Shopify no longer makes new ones. |
| Client credentials | A Dev Dashboard app installed on a store in the **same** Shopify organisation. |
| Sign in to the store | An app on **custom distribution**. |

## Register a Shopify app

For client credentials or sign-in, make your own app in Shopify's Dev Dashboard.

1. Give it the `read_products` and `read_content` scopes.
2. For a sign-in, set **custom distribution** for the store. A custom-distribution app serves **one store**: make one app per store.
3. For a sign-in, add the redirect URL that the credential dialog shows (see [the redirect URL](/wordpress/pro/oauth/#the-redirect-url)) to the app's allowed redirection URLs.
4. In **Flux Importer → Imports → Sources**, under **Credentials**, add an [OAuth credential](/wordpress/pro/oauth/#add-a-credential) with the provider **Shopify**: the store's `myshopify.com` domain, the client ID and the secret.
5. For a sign-in, choose **Connect**.

## Fields

| Field | Meaning |
| --- | --- |
| Store address | The `myshopify.com` address, such as `your-store.myshopify.com` (**Settings → Domains**). A custom domain is refused. |
| Sign in with | See above. |
| Admin API access token | With the token method. |
| Shopify credential | With client credentials or sign-in. It must be of that kind, for this store. |
| Read | **Products** (default), **Collections**, **Blog articles** or **Pages**. |
| Product statuses | Default `ACTIVE`. Comma-separated, from `ACTIVE`, `DRAFT`, `ARCHIVED`, `UNLISTED`. |
| Metafields | Products only: up to 20 as `namespace.key`, such as `custom.material`. |
| Inventory | Products only: adds each variant's quantity. Every fetch then reads every product. |
| Push changes | Products and collections: see [Push updates](/wordpress/pro/push/). |
| API secret key | Only for push with an access token: the custom app's API secret key. |

## Records, variants and presets

Products have `_id`, `handle`, `title`, `descriptionHtml`, `vendor`, `productType`, `status`, `tags`, dates, SEO fields, `featuredImage`, `images` (up to 50), `options`, `collections` (up to 25 handles), one key per metafield, and `variants`. Collections carry their products' handles (the first 250). Articles and pages carry their body.

The **Shopify store** preset maps products and articles. It does **not** map variants. To import them, add them yourself: in the wizard's **Child records**, choose **Add child records from** `variants`, pick a post type, and map the fields. Each variant becomes a post. A product with more than 1,000 variants fails that record.

When a job would publish products, articles or pages, the wizard warns that hidden ones at the source could be published, and offers **Add the filter and unpublish rule**.

## Later runs

For products, a fetch lists IDs and update times and reads only changed products, and every product at least every 24 hours. Collections, articles and pages are read in full each time, as are products with **Inventory** on. A product added to or removed from a collection may not show until the full read.

## Limits and capacity

- **Time.** Up to 240 seconds for a fetch, in steps that fit your host's time limit.
- **Shopify's rate limit** counts query cost. A Standard store restores 100 points a second, about 4 simple products a second, so a first fetch reads roughly **900 simple products**. Advanced and Plus restore faster. Variants cost more.
- A store too large to read in 240 seconds times out on its first fetch every time.
- The site's upload limit applies to the result.

## Errors

| Message or code | What to do |
| --- | --- |
| "Use the store's myshopify.com address (Settings → Domains)" (`BAD_CONFIG`) | Enter the `myshopify.com` address. |
| "Use a Shopify credential of the kind …", "This credential signs in to …" (`BAD_CONFIG`) | Pick the credential for this store and sign-in method. |
| "Shopify refused the token" (`AUTH_FAILED`) | Check the token, or reconnect the credential. |
| "The app lacks …" (`AUTH_FAILED`) | Add the named scope to the app, then reconnect. |
| "The store is frozen or unpaid", "The store is locked" (`AUTH_FAILED`) | Resolve it in the Shopify admin. |
| "No Shopify store at …" (`NOT_FOUND`) | Check the store address. |
| `RATE_LIMITED` | Fetch later, or schedule less often. |
| `QUERY_FAILED` | Shopify refused the query; the message quotes it. |
| A warning that Shopify answered with another API version | Update Flux Importer Pro. |
