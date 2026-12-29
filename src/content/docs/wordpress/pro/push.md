---
title: Push updates
description: Let Shopify or WooCommerce tell your site when a product changes - the Push screen, webhook secrets, re-enabling a disabled webhook, security plugins and plain permalinks.
lede: With push on, a store tells your site that something changed, and the source's schedules run sooner. Push never imports from the message itself; the next fetch reads the changed records from the store.
sidebar:
  label: Push updates
tableOfContents:
  maxHeadingLevel: 2
---

Push works for [Shopify](/wordpress/pro/shopify/) products and collections and [WooCommerce](/wordpress/pro/woocommerce/) products. It needs Flux Importer 1.1.0 or later.

## Before you start

- The store can reach your site over HTTPS.
- The source has an active [schedule](/wordpress/guides/schedules/). Push brings a run forward. It doesn't create one, and a paused schedule isn't run.

## Turn it on

Edit the source, tick **Push changes** and save. Then open **Flux Importer → Push**. Each source with push on has a card with its **Push URL**, **Last delivery**, **Last failed verification** and any warning.

## Shopify

Flux Importer Pro makes the webhook subscriptions (create, update and delete) when you save. With an access token you also enter the app's API secret key. With a credential, its client secret is used. Once a day the subscriptions are checked and recreated if Shopify removed them, with the warning "Shopify had removed the push subscriptions; they were recreated". Turning push off or deleting the source removes them.

## WooCommerce

Make the webhooks yourself. In the store, open **WooCommerce → Settings → Advanced → Webhooks** and add one each for **Product created**, **Product updated**, **Product deleted** and **Product restored**, with:

- **Status**: Active;
- **Delivery URL**: the Push URL;
- **Secret**: the **Webhook secret** from the Push screen.

The secret is shown **once**, the first time you open the screen. Copy it then. **Rotate** makes a new one and shows it once; the old one is accepted for 24 hours while you paste the new one into all four webhooks. **Revoke the old secret now** ends that at once, for a leaked secret.

Saving a webhook sends a ping. The ping is unsigned: it shows the URL reaches your site, not that the secret is right. A wrong secret shows as **Last failed verification**.

Turning push off and on again makes a new URL and secret. Update all four webhooks.

## A disabled WooCommerce webhook

WooCommerce doesn't retry a failed delivery, and it disables a webhook after repeated failures (at the 7th in a row by default). To turn it back on:

1. Open the webhook under **WooCommerce → Settings → Advanced → Webhooks**.
2. Set **Status** to **Active**.
3. Choose **Save webhook**.

What it missed is caught up by the daily full read. Check **Last delivery** to see that deliveries arrive again. Your site answers `2xx` to every delivery it can verify, so a webhook fails only when the site is unreachable, the request is blocked, the signature is wrong, or the body is over 8 MiB.

## Security plugins

The push address takes no WordPress login. The signature authenticates it. A security plugin or firewall that blocks anonymous REST requests makes every delivery fail. Allow requests to `flux-importer-pro/v1/push/`.

## Plain permalinks

With **Settings → Permalinks** set to **Plain**, WordPress writes REST addresses with `?rest_route=`, so the push URL looks like this:

```
https://example.com/index.php?rest_route=/flux-importer-pro/v1/push/<push-id>
```

Copy it from the Push screen. If you change the permalink setting, copy the new URL into each webhook. A firewall rule for the path `/wp-json/` won't match this form.

## What a run does

A delivery records only the IDs it names. It asks for a run at the earliest time the schedule allows, at least 60 seconds after the last one. The run happens on WP-Cron, like any scheduled run. It reads just the changed records (up to 250), and otherwise lists the store as usual. If too much arrived at once, or a body couldn't be read, it reads everything. While the licence is inactive, changes are held and no run is started.

## Responses

| Answer | Meaning |
| --- | --- |
| `202` | Recorded. |
| `200` | WooCommerce's ping, a repeated delivery, or a Shopify delivery over 5 hours old. |
| `401` | Unknown URL, push turned off, or a bad signature. |
| `413` | Over 8 MiB, or without a `Content-Length`. |
