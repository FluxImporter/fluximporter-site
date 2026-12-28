---
title: Notion
description: Import a Notion data source into EmDash with Flux Importer Pro - the connection token, properties and page content, relations, incremental runs, limits and errors.
lede: The Notion source reads one data source. Each page becomes a record with its properties, files and, if you choose, its content.
sidebar:
  label: Notion
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Set up access

1. In Notion's developer portal, create an internal connection (a workspace owner can) with only the **Read content** capability, and copy its token.
2. In Notion, open the database, choose **••• → Add connections** and pick the connection.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Token | yes | The connection's token. |
| Data source | yes | Picked from those shared with the connection, or a pasted ID. |
| Page content | no | On by default. Reads each page's content into `_content`, as HTML, which becomes Portable Text with its images. |
| Include archived pages | no | Off by default. Pages in the trash are never read. |

The wizard keys pages on `_id`, and properties are read by name. A date range imports its start.

**Relations** hold page IDs. Import the related data source too, and map the relation to a reference. A relation to a data source that isn't shared with the connection doesn't appear at all. Files inside a rollup import as file names only.

Notion's file links expire after an hour. The import asks for a fresh one when it needs it, which also needs the licence.

A file property keeps its media item while its name and position stay the same. If you replace a file under the same name, set `refresh: true` on that field's mapping.

## Incremental runs

Every run lists all pages, and reads the content only of pages edited since the last run. All content is read again at least once a day.

## Limits

Notion allows about 3 requests a second, and a fetch has 240 seconds, about 680 requests. A first fetch with content reads about 600 short pages. For a larger data source, import it once with **Page content** off, or use a smaller data source. Notion returns at most 10,000 pages for a query.

On Workers Free, a fetch reads at most 47 pages with their content, fewer when pages have nested blocks, or about 4,800 pages without content. A first import with content of more needs the Paid plan.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the token, and that the connection has Read content. |
| `NOT_FOUND` | Share the database with the connection (**••• → Add connections**). |
| `TIMEOUT` | The message says how far it got. See [Limits](#limits). |
| `TOO_LARGE` | Over 10,000 pages, or one page over 10,000 blocks. Split it. |
| `RATE_LIMITED` | Run it less often. |
| `BAD_CONFIG` | Follow Notion's message. |
