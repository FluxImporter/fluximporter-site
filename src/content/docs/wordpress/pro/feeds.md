---
title: RSS, Atom and Google Merchant presets
description: Flux Importer Pro's import presets for RSS and Atom feeds and Google Merchant product feeds on WordPress - what they map and how to use them.
lede: Pro adds two presets that fill in the field mapping for common feeds. You read the feed as a normal URL source.
sidebar:
  label: Feed presets
---

Needs Flux Importer 1.1.0 or later.

1. Add the feed as a [URL source](/wordpress/guides/url-sources/), or upload the file.
2. In the wizard, choose it, and under **Start from a preset** pick one.
3. Check the mapping, then import or [schedule](/wordpress/guides/schedules/) it.

| Preset | Reads | Maps |
| --- | --- | --- |
| RSS or Atom feed | RSS 2.0, RSS 1.0 (RDF) and Atom 1.0: blogs, news, podcasts | Title, link, summary, content, author, date, and in RSS 2.0 and Atom the image and enclosure |
| Google Merchant feed | Google Merchant Center product feeds in RSS 2.0 or Atom | Titles, descriptions, images, price, sale price, currency, availability, brand, GTIN, MPN, condition, product type and item group |

A preset gives an ordinary template that you can edit. It never removes posts that leave the feed. Applying a preset needs an active [licence](/wordpress/pro/install/); a saved template keeps running without one.
