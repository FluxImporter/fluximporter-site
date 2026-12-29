---
title: GraphQL
description: Import the results of a GraphQL query with Flux Importer Pro - records path, cursor and offset paging, authentication, limits and errors.
lede: The GraphQL source runs your query, page by page, and hands each record to the importer.
sidebar:
  label: GraphQL
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first. It only reads: a mutation or subscription is refused before anything is sent. For Shopify, use the [Shopify source](/wordpress/pro/shopify/).

## Fields

| Field | Meaning |
| --- | --- |
| Endpoint URL | Such as `https://shop.example.com/graphql`. |
| Query | Query operations only. |
| Operation name | When the query has several. |
| Variables | A JSON object, sent with every request. |
| Records path | Where the records are inside `data`, such as `products.edges`. A connection's `edges` or `nodes` are read as records. |
| Paging | **None**, **Cursor (Relay connection)** or **Offset**. |
| Cursor variable, pageInfo path | Cursor paging. The variable defaults to `after`; ask for `pageInfo { hasNextPage endCursor }`. |
| Offset variable, Page size variable | Offset paging. |
| Page size | Default 100, 1 to 10,000. |
| Most pages | Default 100, up to 1,000. |
| Authentication | **None**, **Bearer token**, **Token in a header**, or **OAuth 2.0**. |
| Header name, Token | For a header or bearer token. |
| OAuth credential | An [OAuth credential](/wordpress/pro/oauth/). |

A private address is refused except on a `local` or `development` site. Redirects aren't followed.

## Later runs

Every run reads every page. A schedule skips an unchanged result. A partial response (with `errors`) is never imported.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, the site's upload limit, and **Most pages**.

## Errors

| Code | What to do |
| --- | --- |
| `QUERY_FAILED` | The message quotes the server's error. Fix the query, records path or `pageInfo`. |
| `AUTH_FAILED` | Check the token or reconnect the credential. |
| `TOO_MANY_PAGES` | Raise **Most pages**, or narrow the query. |
| `RATE_LIMITED` | Schedule less often. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Check the address, or narrow the query. |
