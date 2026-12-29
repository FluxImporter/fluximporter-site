---
title: Oracle
description: Import Oracle Database query results into WordPress with Flux Importer Pro through Flux Relay - the Relay connection, TLS ports, dates, setting up the source and errors.
lede: WordPress reads Oracle Database through Flux Relay, a small service you run next to the database. Relay runs your query and serves its rows as JSON Lines over HTTPS.
sidebar:
  label: Oracle
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later and a Flux Relay release that reads Oracle. The plugin itself has no Oracle driver (PHP's needs Oracle's client libraries), so the site never connects to the database.

Oracle Database 12.1 or later, over TLS or plain TCP. Native network encryption isn't supported.

## Set up Relay

Add an `oracle` connection to Relay's configuration, as [Flux Relay](/emdash/pro/relay/#databases) describes. Use an Oracle user with `SELECT` only.

```json
"orders": {
  "kind": "oracle",
  "host": "oracle.internal",
  "database": "FREEPDB1",
  "user": "flux_reader",
  "password": { "env": "ORACLE_PASSWORD" },
  "query": "SELECT sku AS \"sku\", name AS \"name\" FROM products"
}
```

`database` is the **service name**, not a SID. The query returns one result set and has no semicolon at the end.

### TLS ports

`encrypt` is on by default. Oracle serves TLS on a listener of its own, often port **2484**; with `encrypt` off the port is **1521** and the rows travel in clear text. Relay verifies the certificate and the host name. For a private or self-signed CA, mount its PEM file into Relay's container and set `NODE_EXTRA_CA_CERTS`:

```sh
-v /etc/flux/oracle-ca.pem:/certs/oracle-ca.pem:ro -e NODE_EXTRA_CA_CERTS=/certs/oracle-ca.pem
```

It adds the CA for every TLS connection Relay makes.

## Dates and column names

A `DATE` or `TIMESTAMP` has no timezone and is read in Relay's local time, so run Relay with `TZ=UTC`: in a zone with daylight saving time, a skipped time reads an hour later.

**Years 0001 to 0099 read as 1901 to 1999,** whatever `TZ` is, without an error. An ERP's "no date" value `0001-01-01` would be imported as `1901-01-01`. Select such a column as text:

```sql
TO_CHAR(valid_from, 'YYYY-MM-DD"T"HH24:MI:SS') AS "valid_from"
```

Oracle upper-cases unquoted column names, so `SELECT sku` gives the field `SKU`; write `sku AS "sku"` to keep it lower-case.

## Add the source

Open **Flux Importer → Imports**, then **Sources**, choose **Add a source**, and pick **Database through Flux Relay (SQL Server, MySQL, PostgreSQL, Oracle)**. Enter Relay's address, the connection name and a token, as [Databases through Flux Relay](/wordpress/pro/relay/) describes. In the wizard, set **Format** to **JSON Lines** if it doesn't.

## Later runs and limits

A source is a URL source, so an unchanged result imports nothing. A connection may set a `watermark` column, which lets Relay skip the query while nothing changed. Relay fetches each connection on its own timetable, with 120 seconds for a fetch, and the site's upload limit applies.

## Errors

Errors when saving and fetching are Relay's: see [Databases through Flux Relay](/wordpress/pro/relay/#errors-when-saving). A refused login is `AUTH_FAILED`, a failed query `QUERY_FAILED` with the `ORA-` message, and an unsupported type (such as `INTERVAL` or `JSON`) `QUERY_FAILED` naming the column: `CAST` or `TO_CHAR` it. A TLS failure says to check the port, often 2484.
