---
title: GraphQL
description: Import the records of a GraphQL query into EmDash with Flux Importer Pro - settings, paging, authentication, limits and errors.
lede: The GraphQL source runs a query, follows its pages and imports the records. It only reads.
sidebar:
  label: GraphQL
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## Settings

| Setting | Meaning |
| --- | --- |
| Endpoint URL | Required. |
| Query | Required. Query operations only: a mutation or subscription is refused. |
| Operation name | Which operation to run, when the document has more than one. |
| Variables | A JSON object sent with every request. |
| Records path | Required. Where the records are inside `data`, such as `products.edges`. Edges and nodes of a connection are read as records. |
| Paging | **None**, **Cursor** (Relay connections) or **Offset**. |
| Cursor variable, pageInfo path | Cursor paging. Default `after`, and `pageInfo` beside the records. |
| Offset variable, Page size variable, Page size | Offset paging. Default `offset` and 100. |
| Most pages | 100 by default, up to 1,000. |
| Authentication | None, a bearer token, a token in a named header, or an [OAuth 2.0 credential](/emdash/pro/oauth/). |

With cursor paging, the query must ask for `pageInfo { hasNextPage endCursor }`:

```graphql
query Items($after: String) {
  items(first: 100, after: $after) {
    nodes { id name }
    pageInfo { hasNextPage endCursor }
  }
}
```

A Shopify store has its own [Shopify source](/emdash/pro/shopify/).

## Incremental runs

Every run reads every page, and imports nothing when the result is the same. To read less, filter in the query.

## Limits

The size limit counts all pages together, and the fetch has 120 seconds. A throttled or rate-limited answer is waited out while time allows.

On Workers Free, one fetch reads about 45 pages, whatever their size: 47 with cursor paging, 46 with offset paging, and 3 fewer when an OAuth sign-in is refreshed during the fetch.

## Errors

A response with any GraphQL error fails the fetch: part of a result is never imported.

| Code | What to do |
| --- | --- |
| `QUERY_FAILED` | Fix the query or the records path, following the message. |
| `TOO_MANY_PAGES` | Raise **Most pages** or filter the query. |
| `AUTH_FAILED` | Check the token or credential. |
| `CONNECT_FAILED` | Check the URL. Redirects aren't followed. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Read less, or run it less often. |
