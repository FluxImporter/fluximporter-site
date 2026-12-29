---
title: RSS, Atom and Google Merchant presets
description: Import RSS and Atom feeds or a Google Merchant product feed into EmDash with the presets of Flux Importer Pro.
lede: Flux Importer Pro adds two presets that map a feed onto your collection. The feed itself is read by an ordinary URL source or uploaded file.
sidebar:
  label: Feed presets
tableOfContents:
  maxHeadingLevel: 2
---

The presets need Flux Importer Pro 1.1.0 or later.

## Use a preset

1. Add the feed as a [URL source](/emdash/guides/url-sources/), or upload the file.
2. In the wizard, once the data is sampled, choose **Start from a preset**.
3. Check the mapping, and save it as a template.

Creating a template from a preset needs an active [licence](/emdash/pro/licence/). Templates you saved keep working without one.

## RSS or Atom

For RSS 2.0, RSS 1.0 (RDF) and Atom 1.0. It maps the title, link, summary, content (with its images), author, updated date, image, enclosure, categories and published date. Each entry is keyed on the item's GUID or ID, or its link.

## Google Merchant

For a Google Merchant Center product feed in RSS 2.0 or Atom. It maps the title, description, link, image, up to 10 additional images, price, currency, sale price, availability, brand, GTIN, MPN, condition, product type, item group ID and product categories. Products are keyed on `g:id`.

A feed is read and refreshed as any [URL source](/emdash/guides/url-sources/) is, with its size and time limits.
