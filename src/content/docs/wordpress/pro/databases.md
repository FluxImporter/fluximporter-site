---
title: MySQL, MariaDB and PostgreSQL
description: Import query results from MySQL, MariaDB or PostgreSQL with Flux Importer Pro on WordPress - TLS, watermark columns, value types, the step time limit and every error.
lede: The database sources run your SELECT and hand each row to the importer. The site connects itself, from PHP.
sidebar:
  label: MySQL and PostgreSQL
tableOfContents:
  maxHeadingLevel: 2
---

Every fetch checks the [licence](/wordpress/pro/install/) first. For SQL Server, or a database the web host can't reach, use [Flux Relay](/wordpress/pro/relay/).

## Before you start

- MySQL or MariaDB needs PHP's `mysqli`. PostgreSQL needs `pgsql` or `pdo_pgsql`. Without one the source shows a notice naming Flux Relay, and a fetch fails with `DRIVER_MISSING`.
- The web server can reach the database.
- A login that can only `SELECT`. The query runs in a read-only transaction.

## Fields

| Field | Meaning |
| --- | --- |
| Host | A host name or IP address. |
| Port | `3306` (MySQL, MariaDB) or `5432` (PostgreSQL). |
| Database, User, Password | The password is stored encrypted as a credential. |
| Encrypt (TLS) | On by default. Off, everything, password included, travels in clear text. |
| Trust the server certificate | Accepts a certificate that can't be verified, such as a self-signed one. |
| Extra CA certificates | PEM certificates for a private CA. |
| Query | One `SELECT` that returns one result set. |
| Rows per read | Default 1,000, 1 to 10,000. It only bounds memory. |
| Watermark column | Optional. See below. |

The result is always JSON Lines, one object per row, keyed by column name. Name every column once, with `AS` if needed.

## Value types

Whole numbers are numbers (very large ones become strings) and decimals are strings (`"9.50"`). Dates are `"2026-03-01"`, date-times `"2026-03-01T09:30:00.000"` without a timezone, and `TIMESTAMP` (MySQL) and `timestamptz` (PostgreSQL) are in UTC with `Z`. JSON columns are embedded as JSON (MariaDB's are strings). Binary values are base64. Types that can't be read, such as PostgreSQL `money`, arrays and geometry, fail with `QUERY_FAILED` naming the column: cast them.

With `pdo_pgsql` only, `?` and `:name` in a query are read as placeholders. Use `jsonb_exists()` instead of the `?` operator.

## Skip unchanged queries

With a **Watermark column** that every write updates, such as `updated_at`, a fetch skips the query while the column's maximum and the row count stay the same. It can miss updates that don't move the column, late commits, and local-time columns around clock changes. Force a run now and then. Use a date-and-time column; `TIME` and `YEAR` are refused. Without a watermark the query runs each time.

## One step

A query can't resume in a new request, so the whole fetch must fit one step of your host's time limit (20 seconds by default). If it doesn't, narrow the query, add a watermark column, or use [Flux Relay](/wordpress/pro/relay/). The site's upload limit applies to the result.

## Errors

| Code | What to do |
| --- | --- |
| `CONNECT_FAILED` | Check the host, port and TLS. |
| `AUTH_FAILED` | Check the user, password and database. |
| `QUERY_FAILED` | The message quotes the database's error. |
| `TIMEOUT` | See [One step](#one-step). |
| `TOO_LARGE` | Return fewer rows. |
| `DRIVER_MISSING` | Ask your host for the extension, or use Flux Relay. |
