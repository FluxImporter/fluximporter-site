---
title: Oracle
description: Import Oracle Database query results into EmDash with Flux Importer Pro - settings, TLS ports, the watermark, dates, types, limits and errors.
lede: The Oracle source runs a query on Oracle Database and hands the importer its rows as JSON Lines.
sidebar:
  label: Oracle
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later, with an active [licence](/emdash/pro/licence/).

It connects from **EmDash on Node**, with node-oracledb in Thin mode: no Oracle client to install. On Cloudflare Workers, run the query in [Flux Relay](/emdash/pro/relay/) instead.

It reads Oracle Database 12.1 or later, over TLS or plain TCP. Oracle's native network encryption isn't supported. It was tested against Oracle Database Free 23.

## A login that can only read

Use an Oracle user with `SELECT` only. The query runs in a read-only transaction, but Oracle commits around a DDL statement, so that is a second line of defence, not the first.

## Settings

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address. Over TLS the server's certificate must name it. |
| Port | no | `2484` with **Encrypt** on, `1521` with it off | |
| Service name | yes | | Such as `FREEPDB1` or `orcl.example.com`. Not a SID. |
| User | yes | | |
| Password | yes | | A secret. |
| Encrypt (TCPS) | no | on | Connects to the server's TLS listener, a port of its own, and verifies its certificate. |
| Query | yes | | One `SELECT` returning one result set, with **no semicolon at the end**. |
| Rows per read | no | `1000` | 1 to 10,000. |
| Watermark column | no | none | A column every change updates. |

With **Encrypt** off, the rows travel in clear text, and the admin says so.

### TLS and private certificates

Oracle serves TLS on a listener of its own, often port 2484. The certificate must chain to a CA that Node.js trusts and must name the host. There is no field for a CA. For a private or self-signed CA, set `NODE_EXTRA_CA_CERTS` to its PEM file before the site's server starts. It adds the CA for every TLS connection the server makes. A host that can't set the server's environment reads Oracle through Relay instead.

## Dates

A `DATE` or `TIMESTAMP` has no timezone, and the driver reads it in the server process's local time.

- **Run the server with `TZ=UTC`.** In a zone with daylight saving time, a time the zone skips reads an hour later.
- **Years 0001 to 0099 read as 1901 to 1999,** whatever `TZ` is, without an error. An ERP's "no date" value `0001-01-01` would be imported as `1901-01-01`. Select a column that can hold one as text:

```sql
TO_CHAR(valid_from, 'YYYY-MM-DD"T"HH24:MI:SS') AS "valid_from"
```

## Column names and values

Oracle upper-cases unquoted names, so `SELECT sku FROM products` gives the key `SKU`. Write `SELECT sku AS "sku"` for another case, and name the watermark column as the output does.

| Oracle type | JSON value |
| --- | --- |
| `NUMBER` with scale 0 and up to 18 digits | number, or a string when too large for an exact number |
| Other `NUMBER` | string with the exact value |
| `BINARY_FLOAT`, `BINARY_DOUBLE` | number |
| Character types and `CLOB` | string |
| `DATE`, `TIMESTAMP` | ISO 8601, without an offset |
| `TIMESTAMP WITH TIME ZONE`, `WITH LOCAL TIME ZONE` | ISO 8601 in UTC |
| `RAW`, `BLOB` | base64 |
| `BOOLEAN` | `true` or `false` |
| `INTERVAL`, `JSON`, `XMLTYPE`, object and vector types | `QUERY_FAILED` naming the column: `CAST` or `TO_CHAR` it |

A `TIMESTAMP WITH LOCAL TIME ZONE` on a database whose time zone is a region name is refused.

## The watermark

With a **Watermark column**, a scheduled run first checks the row count and the column's highest value, and skips the query when neither changed. A forced run always reads everything. It works as for the [other databases](/emdash/pro/connectors/#sql-server). Set it from a `TIMESTAMP(6)` updated by a trigger with `SYS_EXTRACT_UTC(SYSTIMESTAMP)`, or from a `NUMBER` out of a sequence.

## Limits

A fetch has 15 seconds to connect and 120 seconds in all. Oracle has no per-statement time limit of its own here: the limit applies to each round trip on the client side. The result can be as large as the site's size limit. Nothing partial is imported.

## Outbound hosts

The host and port you enter, over TCP, from the site's server. Private and loopback hosts are allowed, as for other database connectors.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the user and password. |
| `CONNECT_FAILED` | Check the host and port. With **Encrypt** on, check that the server has a TLS listener (often 2484). A server that requires native network encryption refuses these connections unless it allows TLS without it. |
| `QUERY_FAILED` | Read the `ORA-` message; `CAST` or `TO_CHAR` an unsupported type. |
| `BAD_CONFIG` | Fix the setting named, such as a semicolon at the end of the query. |
| `TIMEOUT`, `TOO_LARGE` | Narrow the query. |
