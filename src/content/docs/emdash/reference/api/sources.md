---
title: sources
description: Routes that stage pasted text, sample source data, and manage and fetch saved URL sources.
lede: Stage pasted text, read a sample of your data, and create, fetch and delete the URL sources that imports and schedules read.
---

Every route here is a `POST` to `/_emdash/api/plugins/fluximporter/<route>` with a JSON body, and needs an Administrator. See [Before you call the API](/emdash/reference/api/jobs/#before-you-call-the-api) for authentication, the response envelope and the errors any route can return. Files are uploaded with the [upload route](/emdash/reference/api/jobs/#upload-a-file).

<div class="fx-table" role="region" aria-label="Source routes" tabindex="0">

| Route | What it does | MCP tool |
| --- | --- | --- |
| [`sources/paste`](#sourcespaste) | Stages pasted text like an upload | none |
| [`sources/sample`](#sourcessample) | Reads the first records of an upload | none |
| [`sources/create`](#sourcescreate) | Saves a URL source | none |
| [`sources/update`](#sourcesupdate) | Renames a source or changes its URL or credential | none |
| [`sources/delete`](#sourcesdelete) | Deletes a source | none |
| [`sources/get`](#sourcesget) | Reads a source | none |
| [`sources/list`](#sourceslist) | Lists sources | none |
| [`sources/fetch`](#sourcesfetch) | Fetches a source now | none |
| [`sources/overview`](#sourcesoverview) | Lists sources without URLs or credentials | `fluximporter__list_sources` |

</div>

A source's `id` is 1 to 64 characters from `A-Z`, `a-z`, `0-9`, `_` and `-`. For how URL sources and credentials work, see [URL sources and credentials](/emdash/guides/url-sources/).

## Data

### `sources/paste`

`POST /_emdash/api/plugins/fluximporter/sources/paste`

Stages text as if it were an uploaded file, and answers with its upload ID. The template's `source` block decides how it's parsed, as for a file. The whole body can be at most 1 MiB, so the text must fit in it once JSON-escaped.

<div class="fx-table" role="region" aria-label="sources/paste fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `format` | string | yes | `csv`, `json`, `jsonl` or `xml`. `xlsx` is refused: a workbook can only be uploaded. |
| `text` | string | yes | The data, at most 1 MiB of UTF-8. |

</div>

**Response:** `{ uploadId, bytes, sha256 }`, as the upload route answers.

**Errors:** `INVALID_FORMAT` (400) for `xlsx`; `EMPTY_BODY` (400) for empty or blank text; `INVALID_PLUGIN_REQUEST` (413) for a body over 1 MiB, which text over 1 MiB always is.

```sh
curl -X POST "https://example.com/_emdash/api/plugins/fluximporter/sources/paste" \
  -H "Authorization: Bearer $EMDASH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"format":"csv","text":"sku,Name,Price\r\nSKU-1,Desk lamp,24.50\r\n"}'
```

### `sources/sample`

`POST /_emdash/api/plugins/fluximporter/sources/sample`

Reads the first records of an upload, as the wizard's Source step shows them, so you can see the columns or paths to map.

<div class="fx-table" role="region" aria-label="sources/sample fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `uploadId` | string | yes | From the upload route, `sources/paste` or `sources/fetch`. |
| `n` | integer | no | 1 to 20 records. Default 5. |
| `source` | object | no | The template's `source` block: `format` (default `csv`), and `records`, `sheet`, `headerRow` and `filter` where the format takes them. See [Template format](/emdash/reference/template-format/). |

</div>

**Response:** for CSV, `{ headers, rows }`, the header names and the rows as lists of strings. For JSON, JSON Lines, XML and XLSX, `{ records, paths }`, the parsed records and the paths found in them. XLSX paths are the header names.

```json
{
  "success": true,
  "data": {
    "headers": ["sku", "Name", "Price"],
    "rows": [["SKU-1", "Desk lamp", "24.50"], ["SKU-2", "Shelf", "89.00"]]
  }
}
```

**Errors:** `UPLOAD_NOT_FOUND` (404); `INVALID_SOURCE` (400) when the `source` block is invalid or the data can't be read, with the reader's code in `details.code` for text formats; `TOO_LARGE` (413) for an XLSX file over its limit.

## URL sources

A URL source is an `http` or `https` address, at most 2,048 characters, without a user name or password. Private and loopback addresses are refused, unless `allowPrivateNetwork` is on in development. A feed that needs a key uses a [credential](/emdash/reference/api/credentials/).

A source row has `id`, `name`, `url`, `createdAt` and `updatedAt`, and, once set, `credential` (its name), `lastFetch` (`at`, `status`, `etag`, `lastModified`, `sha256`, `bytes`, `uploadId`), `lastError` (`at`, `code`, `message`) and `lastImport` (the content and template of the last real import from it).

### `sources/create`

`POST /_emdash/api/plugins/fluximporter/sources/create`

<div class="fx-table" role="region" aria-label="sources/create fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | string | yes | 1 to 100 characters, unique among sources. |
| `url` | string | yes | 1 to 2,048 characters. |
| `credential` | string | no | The name of a stored credential. |

</div>

**Response:** the new source row. It isn't fetched yet.

**Errors:** `URL_BLOCKED` (400) for an address that isn't allowed; `CONFLICT` (409) when the name is taken; `NOT_FOUND` (404) when the credential doesn't exist.

```sh
curl -X POST "https://example.com/_emdash/api/plugins/fluximporter/sources/create" \
  -H "Authorization: Bearer $EMDASH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Supplier feed","url":"https://feeds.example.net/products.json","credential":"supplier-key"}'
```

### `sources/update`

`POST /_emdash/api/plugins/fluximporter/sources/update`

Changes a source. Changing its URL or credential clears `lastFetch`, `lastError` and `lastImport`, so the next fetch is a full one and its content counts as new.

<div class="fx-table" role="region" aria-label="sources/update fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The source's ID. |
| `name` | string | no | 1 to 100 characters, unique. |
| `url` | string | no | 1 to 2,048 characters. |
| `credential` | string or `null` | no | A credential's name; `null` removes it. |

</div>

**Response:** the source row. When a schedule reads the source and was set up with another URL or credential, the row also has `warnings`, one string per schedule: that schedule pauses at its next run until it's enabled again.

**Errors:** `NOT_FOUND` (404) for the source or the credential; `URL_BLOCKED` (400); `CONFLICT` (409) when the name is taken or the source kept changing.

### `sources/delete`

`POST /_emdash/api/plugins/fluximporter/sources/delete`

Deletes a source and its latest fetched copy, unless a job still reads that copy.

<div class="fx-table" role="region" aria-label="sources/delete fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The source's ID. |

</div>

**Response:** `{ "deleted": true }`.

**Errors:** `NOT_FOUND` (404); `SOURCE_IN_USE` (409) when a schedule reads it, with the schedules' IDs in `details.scheduleIds`.

### `sources/get`

`POST /_emdash/api/plugins/fluximporter/sources/get`

Takes `{ "id": "…" }` and answers with the source row. **Errors:** `NOT_FOUND` (404).

### `sources/list`

`POST /_emdash/api/plugins/fluximporter/sources/list`

Lists source rows, newest first, 50 a page. Takes an optional `cursor` (1 to 1,024 characters) and answers with `{ items, hasMore, cursor? }`.

### `sources/fetch`

`POST /_emdash/api/plugins/fluximporter/sources/fetch`

Fetches a source now and stages the result, as **Fetch now** does on the Sources tab. By default it sends the last fetch's `ETag` and `Last-Modified`, so an unchanged feed costs no download. A fetch may take up to 15 seconds for the headers and 2 minutes in all, and is limited to `maxSourceBytes` (50 MiB by default).

<div class="fx-table" role="region" aria-label="sources/fetch fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | The source's ID. |
| `force` | boolean | no | `true` fetches in full, without the cached validators. Default `false`. |

</div>

**Response:** `{ changed, uploadId, bytes, sha256 }`. `changed` is `false` when the feed is the same as the last fetch; `uploadId` then names the copy already stored. A failed fetch is saved as the source's `lastError`.

```json
{
  "success": true,
  "data": {
    "changed": true,
    "uploadId": "01JDQ9C6A1B2D3E4F5G6H7J8KM9c3e5a7b1d2f4a6c8e0b2d4f6a8c0e2b",
    "bytes": 52311,
    "sha256": "a1c3e5f7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5b7d9f1a3"
  }
}
```

<div class="fx-table" role="region" aria-label="sources/fetch errors" tabindex="0">

| Code | Status | Meaning |
| --- | --- | --- |
| `NOT_FOUND` | 404 | No source has this ID. |
| `CREDENTIAL_MISSING` | 409 | The source's credential no longer exists. |
| `CREDENTIALS_UNAVAILABLE` | 500 | Stored credentials can't be read, usually because `EMDASH_ENCRYPTION_KEY` isn't set. |
| `URL_BLOCKED` | 400 | The address, or one it redirects to, isn't allowed. |
| `FETCH_FAILED` | 502 | The address couldn't be reached, or it timed out. |
| `HTTP_ERROR` | 502 | The server answered with an error status. |
| `TOO_MANY_REDIRECTS` | 502 | More than 5 redirects. |
| `LENGTH_REQUIRED` | 502 | On Workers, the response has no usable `Content-Length` and is larger than the 32 MiB Workers can buffer. |
| `TOO_LARGE` | 413 | The feed is over the size limit. |
| `CONFLICT` | 409 | The source was changed or deleted during the fetch. |

</div>

### `sources/overview`

`POST /_emdash/api/plugins/fluximporter/sources/overview` · strict · MCP tool `fluximporter__list_sources`

Lists sources as an agent may see them, newest first, 50 a page: no URL, path or credential. The body can be at most 16 KiB.

<div class="fx-table" role="region" aria-label="sources/overview fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `cursor` | string | no | From the previous page. |

</div>

**Response:** `{ items, hasMore, cursor? }`. Each item has `id`, `name`, `host`, `credential` (`true` when one is set), `createdAt` and `updatedAt`, and, once set, `lastFetch` (`at`, `status`, `bytes`) and `lastError` (`at`, `code`).
