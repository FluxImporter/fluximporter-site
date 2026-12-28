---
title: Flux Importer Pro licence on EmDash
description: Activate a Flux Importer Pro licence key on an EmDash site, which sites use a seat, how the licence is checked, how long a site works offline, what a lapsed licence keeps, and how to deactivate.
lede: A Pro licence is a key you activate once per production site. The site checks it when a Pro source first fetches and every 7 days after, and keeps working for 30 days if the licence service can't be reached.
sidebar:
  label: Licence
tableOfContents:
  maxHeadingLevel: 2
---

This page is about the licence key on an EmDash site: activating it, what uses a seat, and what the site does when a check fails. The terms themselves are on the [Licence](/licence/) and [Terms](/terms/) pages, and the tiers on [Pricing](/pricing/).

## Activate a key

1. Open **Imports → Pro licence** in the EmDash admin. Only an administrator can: activating spends one of the licence's seats.
2. Enter the licence key and choose **Activate**.

Activating saves the key, stored encrypted (it needs `EMDASH_ENCRYPTION_KEY`), and tells the licence service that this site uses the licence. The site is identified by the host of its public URL, such as `shop.example.org`. The page then shows the status, the key's last characters, the site, when it was last checked, "Updates until" with a date, and the sites using the licence.

The key is also a setting of the plugin, **Flux Importer Pro licence key**, but a key saved only there isn't activated. Use the Pro licence page.

The key is never put in a URL, a log or an error message. The site's server sends it to the licence service, never the browser.

## Seats

| Tier | Production sites |
| --- | --- |
| Pro Site | 1 |
| Pro Studio | 5 |
| Pro Agency | unlimited |

One licence covers EmDash and WordPress, with shared seats. **A production domain uses one seat, whichever platforms activate it**: EmDash and WordPress on `shop.example.org` use one seat together. [Flux Relay](/emdash/pro/relay/) never uses a seat.

These hosts aren't production sites. They use no seat, and you can activate as many as you like:

- `localhost`, IP addresses, and single-label hosts such as `wordpress` or an intranet name;
- hosts ending `.local`, `.test`, `.localhost` or `.example`;
- hosts starting `staging.`, `stage.`, `dev.` or `preview.`;
- `*.pages.dev`, `*.workers.dev`, `*.vercel.app` and `*.netlify.app`.

A leading `www.`, a port and the case of the host don't matter: `www.Shop.com:8443` and `shop.com` are one site. Everything else is a production domain.

The page lists every site using the licence, with its platform, whether it uses a seat and when it was last seen, and the seats in use ("3 of 5 sites in use"). When the licence is full, **Free this seat** on another site removes that site's activation. That site stops at its next licence check.

Activating one more production domain than the tier allows is refused with `SITE_LIMIT`, and the message says how many seats are in use. After a downgrade below the number of sites in use, those sites keep working, but new production sites get `SITE_LIMIT` until enough are deactivated.

If the site's host changes, for example after a move to a new domain, the next Pro fetch activates the new host first, with the same seat rules.

## How the site checks

The site doesn't ask the licence service on every import.

- **When.** The first time a Pro source fetches, and again once 7 days have passed since the last check (`checkAgainAfter`). Between checks it uses the stored answer. **Check now** on the licence page asks at once. A new key, or a changed host, is checked at once too.
- **Where.** Flux Importer Pro's own features: its sources and their pickers, OAuth sign-in (including a URL source that uses an OAuth credential), creating a template from a preset, and [push](/emdash/pro/push/#the-licence), which uses the last stored answer. Everything else in the free importer never looks at the licence.
- **Offline: 30 days.** When the licence service can't be reached (a network error, a timeout, a redirect, `429`, a `5xx`, or an answer that isn't the service's own, such as a proxy's error page), a stored "ok" keeps working for 30 days after the last successful check. The site retries on each later use. On day 31 without a successful check, Pro sources stop with a clear message until one succeeds.
- **Answers are final.** When the service itself says no, the site stops at once and forgets its stored "ok": an unknown key (`LICENCE_NOT_FOUND`), a site that isn't activated, or a revoked licence.

## Lapsed and revoked

| Status | What happens |
| --- | --- |
| Active | Everything works. A renewal payment being retried (past due) counts as active. |
| Lapsed | The subscription ended. **Sites already activated keep working**, and the page says so, except that [push changes](/emdash/pro/push/#the-licence) no longer bring a run forward. New activations are refused (`LICENCE_LAPSED`), and updates stop: versions of Pro released after "Updates until" don't download. Versions released before it still do, so a reinstall from your lockfile keeps working. |
| Revoked | The licence was refunded or charged back, a refunded renewal included. Pro sources stop at the site's next check. |

Updates, new Relay images and support follow "Updates until", the end of the paid period. It doesn't affect whether code you've installed runs.

## Deactivate a site

**Deactivate** on the licence page stops Flux Importer Pro on this site: the Pro sources can't fetch until a key is activated again. It frees the site's seat and removes the key from the site. Use it before moving the licence to another site, or **Free this seat** from the other site's page.

A **lapsed** licence can't be deactivated: it couldn't be activated again, so the site keeps its activation and its key, and the page shows the message. Deactivating a site that isn't activated does nothing.

If the service says it doesn't know the key (`LICENCE_NOT_FOUND`) or that the licence was revoked, there is no seat to free, so Deactivate removes the key from the site anyway. If the service can't be reached, Deactivate fails with `LICENCE_UNREACHABLE` and the site keeps its key: try again when the service is reachable.

Deactivate before you remove Pro from `astro.config.mjs`: once the package is gone, the page that frees the seat is gone too.

## When a source refuses to fetch

A Pro source that fails the licence check is refused before it connects, with one of these codes and a message for the admin. None of the messages holds the key.

| Code | Meaning | What to do |
| --- | --- | --- |
| `LICENCE_REQUIRED` | No key is saved, or the saved key can't be read (for example a missing `EMDASH_ENCRYPTION_KEY`). | Activate a key on the Pro licence page, or fix the encryption key. |
| `NOT_ACTIVATED` | The key isn't activated for this host, or the service refused the check. | Choose **Activate on this site**. |
| `LICENCE_NOT_FOUND` | The service doesn't know the key. | Check the key. |
| `LICENCE_REVOKED` | The licence was revoked. | Contact support, or buy a new licence. |
| `LICENCE_LAPSED` | The licence has lapsed and this site isn't activated. | Buy a new licence. |
| `SITE_LIMIT` | Every seat is used. | Free a seat, or move to a larger tier. |
| `LICENCE_UNREACHABLE` | The service can't be reached and no stored "ok" is under 30 days old. | Check the site's outbound access to `licences.fluximporter.com`, then **Check now**. |

The licence service runs at `https://licences.fluximporter.com`. The site only calls it from the server.
