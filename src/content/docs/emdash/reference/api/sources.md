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
| [`sources/create`](#sourcescreate) | Saves a source | none |
| [`sources/update`](#sourcesupdate) | Renames a source or changes its URL, credential or config | none |
| [`sources/delete`](#sourcesdelete) | Deletes a source | none |
| [`sources/get`](#sourcesget) | Reads a source | none |
| [`sources/list`](#sourceslist) | Lists sources | none |
| [`sources/fetch`](#sourcesfetch) | Fetches a source now | none |
| [`sources/overview`](#sourcesoverview) | Lists sources without URLs or credentials | `fluximporter__list_sources` |
| [`sources/kinds`](#sourceskinds) | Lists the kinds of source installed packages add | none |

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

A source row has `id`, `name`, `url`, `createdAt` and `updatedAt`, and, once set, `credential` (its name), `lastFetch` (`at`, `status`, `etag`, `lastModified`, `sha256`, `bytes`, `uploadId`, `pages` (the page requests it made), `paged`, a key for the [paging](/emdash/reference/template-format/#paging) it was fetched with, and `records` once an import has read it, and from version 0.11.2 `contentType`, the response's media type), `lastError` (`at`, `code`, `message`), `lastImport` (the content and template of the last real import from it) and, from version 0.11.0, `format`: the format the last real import read the source in (`csv`, `json`, `jsonl`, `xml` or `xlsx`), which the wizard proposes the next time the source is used. A real import from the wizard counts too, from 0.11.0.

From version 0.9.0, an `HTTP_ERROR` in `lastError` also has the `status` the server answered, and `remote` (`code`, `message`) when the server named its own error in a JSON body, as Flux Relay does. See [The server's own error](/emdash/guides/url-sources/#the-servers-own-error).

### `sources/create`

`POST /_emdash/api/plugins/fluximporter/sources/create`

<div class="fx-table" role="region" aria-label="sources/create fields" tabindex="0">

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | string | yes | 1 to 100 characters, unique among sources. |
| `url` | string | yes | 1 to 2,048 characters. |
| `credential` | string | no | The name of a stored header credential. |

</div>

For [another kind of source](#other-kinds-of-source), send `kind` and `config` instead of `url` and `credential`.

**Response:** the new source row. It isn't fetched yet.

**Errors:** `URL_BLOCKED` (400) for an address that isn't allowed; `CONFLICT` (409) when the name is taken; `NOT_FOUND` (404) when the credential doesn't exist; `VALIDATION_ERROR` (400) when the credential is a secret, when `url` is missing ("A URL source needs a url") or when a URL source is sent a `config` ("A URL source takes no config").

:::note[Changed in version 0.9.0]
Before 0.9.0, a body without `url` was refused with the generic message "Invalid request body", and a `kind` or `config` key was ignored. Now a missing `url` gets its own message, a `config` on a URL source is refused, and a `kind` other than `url` creates that kind of source, or is refused with `PROVIDER_MISSING` (409) when no installed package adds it. The body can be at most 256 KiB.
:::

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
| `credential` | string or `null` | no | A header credential's name; `null` removes it. |
| `config` | object | no | From version 0.9.0, for [another kind of source](#other-kinds-of-source) only: its whole new config. |

</div>

A URL source refuses `config`, and another kind refuses `url` and `credential`, with `VALIDATION_ERROR` (400). Changing a config clears the fetch history, as changing a URL does.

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
| `source` | object | no | A template's [`source` block](/emdash/reference/template-format/#source-block). With `paging`, the fetch reads every page and stages them as one file, as an import from the source does. Without it, a URL source's fetch reads one page. |

</div>

**Response:** `{ changed, uploadId, bytes, sha256, pagesRead }`. `pagesRead` is the number of page requests a URL source's fetch made: 1 without paging. From version 0.11.2, a URL source's answer also has `contentType` when the server sent one: the response's media type, lower-cased and without parameters, such as `application/jsonl`. The wizard proposes the format from it when the URL's path has no extension. `changed` is `false` when the feed is the same as the last fetch; `uploadId` then names the copy already stored. A failed fetch is saved as the source's `lastError`.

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

Before 0.10.0, `FETCH_FAILED`, `HTTP_ERROR`, `TOO_MANY_REDIRECTS` and `LENGTH_REQUIRED` answered 502. See [Error codes](/emdash/reference/error-codes/#sources).

<div class="fx-table" role="region" aria-label="sources/fetch errors" tabindex="0">

| Code | Status | Meaning |
| --- | --- | --- |
| `NOT_FOUND` | 404 | No source has this ID. |
| `CREDENTIAL_MISSING` | 409 | The source's credential no longer exists. |
| `CREDENTIALS_UNAVAILABLE` | 500 | Stored credentials can't be read, usually because `EMDASH_ENCRYPTION_KEY` isn't set. |
| `URL_BLOCKED` | 400 | The address, or one it redirects to, isn't allowed. |
| `FETCH_FAILED` | 503 | The address couldn't be reached, or it timed out. |
| `HTTP_ERROR` | 503 | The server answered with an error status. |
| `TOO_MANY_REDIRECTS` | 503 | More than 5 redirects. |
| `LENGTH_REQUIRED` | 503 | On Workers, the response has no usable `Content-Length` and is larger than the 32 MiB Workers can buffer. |
| `TOO_LARGE` | 413 | The feed is over the size limit. |
| `TOO_MANY_PAGES` | 413 | With `source.paging`: more pages with records than `maxPages`. |
| `PAGING_OTHER_HOST` | 400 | With `source.paging`: a next page on another host than the source. |
| `INVALID_SOURCE` | 400 | With `source.paging`: a page that can't be read as the `source` block says, or a next page already fetched. |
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

**Response:** `{ items, hasMore, cursor? }`. Each item has `id`, `name`, `host`, `credential` (`true` when one is set), `createdAt` and `updatedAt`, and, once set, `lastFetch` (`at`, `status`, `bytes`) and `lastError` (`at`, `code`). From version 0.9.0, a source of another kind also has its `kind`, with an empty `host`, and never its config.

## Other kinds of source

From version 0.9.0, a package that wraps the importer, such as [Flux Importer Pro](/emdash/pro/), can add kinds of source besides URLs: FTP, SFTP, SQL Server or PostgreSQL, for example. Such a source's row has `kind` and `config` instead of `url` and `credential`. The package checks the config. A password or key is never in it: `config.credentials` maps each secret the source needs to the name of a stored [secret credential](/emdash/reference/api/credentials/).

Fetching, sampling, importing and scheduling work the same for every kind. A source whose package is no longer installed fails with `PROVIDER_MISSING` (409).

### `sources/kinds`

`POST /_emdash/api/plugins/fluximporter/sources/kinds`

Takes `{}` and answers `{ kinds }`, sorted by kind: each installed kind's `kind`, `label` and `form` (the settings the admin asks for, or `null` when the kind has no form). The built-in URL kind isn't listed. On a site without such a package, `kinds` is empty.
