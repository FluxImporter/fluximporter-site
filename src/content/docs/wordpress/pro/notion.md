---
title: Notion
description: Import a Notion data source with Flux Importer Pro - connection tokens and sharing, page content as HTML, relations, later runs, rate limits and errors.
lede: The Notion source reads one data source and hands each page to the importer, with its properties and, if you want, its content as HTML.
sidebar:
  label: Notion
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Make a connection

1. In Notion's developer portal, make an **internal connection** (a workspace owner can) with only **Read content**, and copy its token.
2. In Notion, open the database, then **••• → Add connections**. The connection sees nothing until you do.

## Fields

| Field | Meaning |
| --- | --- |
| Token | Stored encrypted as a credential. |
| Data source | Chosen from those shared with the connection. You can paste an ID. |
| Page content | On by default: each page's content in `_content`, as HTML. |
| Include archived pages | Off by default. Trashed pages are never read. |

## Records

`_id`, `_url`, `_createdTime`, `_lastEditedTime`, `_icon`, `_cover`, every property by name, and `_content`. Relations are lists of page IDs: import the related data source too, keyed by `_id`. A date range imports its start. Files are imported into the media library. Notion's links last an hour, and an expired one is refreshed during the run. Files inside a rollup give only names.

A replaced file with the same name in the same position isn't downloaded again. Set **refresh** on that mapping if you need it.

## Later runs

Each fetch lists every page, reads content only for pages that changed, and reads all of it at least every 24 hours.

## Limits

A fetch has up to 240 seconds, in steps that fit your host's time limit. The source sends about 3 requests a second, so a first fetch reads about **600 short pages** with content. For a larger data source, import once with **Page content** off. Notion returns at most 10,000 pages per query.

## Errors

| Message or code | What to do |
| --- | --- |
| "Notion refused the token" (`AUTH_FAILED`) | Make a new token. |
| "The connection lacks the Read content capability" (`AUTH_FAILED`) | Add it. |
| "The data source isn't shared with this connection" (`NOT_FOUND`) | **••• → Add connections** on the database. |
| `TOO_LARGE` | Split the database, or read a smaller one. |
| `TIMEOUT` | The message says how far it got. Turn **Page content** off. |
| `RATE_LIMITED`, `CONNECT_FAILED` | Fetch later. |
