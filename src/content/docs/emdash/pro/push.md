---
title: Push changes from Shopify and WooCommerce
description: Let Shopify or WooCommerce tell your EmDash site when products change - turning push on, the push URL and secret, disabled webhooks, how to re-enable them, and limits.
lede: With push on, the store sends a webhook when a record changes, and the source's schedules run soon after instead of at their next time.
sidebar:
  label: Push changes
tableOfContents:
  maxHeadingLevel: 2
---

Push needs Flux Importer Pro 1.1.0 or later. It works for [Shopify](/emdash/pro/shopify/) products and collections, and [WooCommerce](/emdash/pro/woocommerce/) products.

A webhook is never imported itself. It names the records that changed; the next run reads those by ID and reuses the rest. The full read at least once a day still happens, so a missed webhook is caught within a day.

## Before you start

- **A public `https` site URL** the store can reach: `siteUrl` in `emdash({ … })`, `EMDASH_SITE_URL`, or the **Site URL** under **Settings → General**.
- **A [schedule](/emdash/guides/schedules/)** on the source. Push only brings its next run forward; a paused schedule stays paused.
- **An active licence.** See [below](#the-licence).

## The push URL

Each push source gets its own address, shown in the source dialog after you save:

```text
https://<your site>/_emdash/api/plugins/fluximporter/push?to=<id>
```

Turning push off and on again makes a new address, and for WooCommerce a new secret.

## Shopify

1. Turn on **Push changes** in the source dialog. With an Admin API access token, also enter the custom app's **API secret key**, which signs its webhooks. With a Shopify credential, its client secret is used.
2. Save. The site makes the store's webhook subscriptions for products or collections.

Turning push off, or deleting the source, deletes them. Remove the API secret key when you turn push off: a key without push is refused. If a subscription can't be made or deleted, the source shows a warning.

**When Shopify removes them.** Shopify retries a failed delivery for about 4 hours, then removes the subscription. The daily full read makes it again and says so. To make them at once, fix the site and save the source.

## WooCommerce

1. Turn on **Push changes** and save. The dialog shows the push URL and a secret. **The secret is shown once.**
2. In WooCommerce, **Settings → Advanced → Webhooks**, add four webhooks, one for each topic: **Product created**, **Product updated**, **Product deleted** and **Product restored**. Give each the push URL as **Delivery URL**, the secret, and **Status: Active**.

When you save a webhook, WooCommerce sends an unsigned ping. It shows only that the address is reached, not that the secret matches. After a product change, check **Last delivery** and **Last failed verification** in the source dialog.

**Rotate the secret** makes a new one and accepts the old one for 24 hours, so paste the new one into all four webhooks. **Revoke the old secret now** stops the old one at once.

**When WooCommerce disables a webhook.** WooCommerce doesn't retry a delivery, disables a webhook at the 7th failure in a row, and doesn't send again what you missed. To re-enable it:

1. Fix what made deliveries fail, such as the site being down.
2. In WooCommerce, **Settings → Advanced → Webhooks**, open the webhook.
3. Set **Status** to **Active** and save.

## What the site answers

- A delivery with a bad or missing signature, to an unknown address, or to a source with push off gets `401`.
- Every verified delivery gets `2xx`, so your site's own errors don't disable a webhook. A site that is down still does.
- A body over 8 MiB is refused.
- Past 600 new records a minute, or 10,000 waiting, the next run reads everything instead.

On Cloudflare Workers, the run starts at the next Cron Trigger.

## The licence

Deliveries are checked against the licence the site last confirmed, without calling the licence service. While it isn't active (lapsed, never checked, or not checked for more than 30 days), deliveries are kept but don't bring a run forward. The next run after renewal reads them.

## Problems

| What you see | What to do |
| --- | --- |
| No push URL | Set the site's URL. |
| **No delivery yet** | Check that the store can reach the site, and that the webhooks are Active. |
| **Last failed verification** | The secret differs. Paste the current one into each webhook, or **Rotate**. For Shopify, check the API secret key or client secret. |
| Deliveries arrive but nothing runs | Check that the source has an active schedule and the licence is active. |
