---
title: Flux Importer Pro connectors
description: Settings for the FTP, FTPS, SFTP, SQL Server, MySQL, MariaDB and PostgreSQL connectors of Flux Importer Pro on EmDash - host key pinning, TLS, read-only logins, the watermark, the file format, size and time limits, and every error.
lede: "A connector fetches one file for the importer: the newest file matching a path on an FTP, FTPS or SFTP server, or the rows of a SQL Server, MySQL, MariaDB or PostgreSQL query as JSON Lines. The importer's readers then parse it like any other source."
sidebar:
  label: Connectors
tableOfContents:
  maxHeadingLevel: 2
---

Add a connector on the **Sources** tab with **Add a source**: choose a **Kind**, fill in its settings and save. See [Other kinds of source](/emdash/guides/url-sources/#other-kinds-of-source) for how the tab works. A connector runs on your own site's server on Node. On Workers and in sandboxed plugins, [Flux Relay](/emdash/pro/relay/) runs it instead, with the same settings. Every connector checks the [licence](/emdash/pro/licence/) before it connects. For a walk-through from source to schedule, see the guides for [SFTP or FTP](/guides/import-sftp-ftp-files-into-emdash/) and [SQL Server](/guides/import-sql-server-into-emdash/).

The MySQL, MariaDB and PostgreSQL connectors need Flux Importer Pro 1.1.0 or later, and Flux Relay 1.1.0 or later where Relay runs them.

## Passwords and keys are stored as credentials

A setting that holds a password, a private key or a passphrase is saved as a [secret credential](/emdash/guides/url-sources/#header-or-secret), encrypted with `EMDASH_ENCRYPTION_KEY`, and the source names it. The value is never shown again, and no API, export or log returns it. When you edit a source, leave the field empty to keep the stored secret.

## The file's format

A connector hands the importer the file as it is, and the importer reads it in the format the **template** names (`source.format`), which is CSV unless the template says otherwise. It doesn't read the format from the file's name.

- **SQL Server, MySQL, MariaDB and PostgreSQL** always produce JSON Lines, so their templates read `jsonl`. The wizard sets it.
- **FTP, FTPS and SFTP:** the wizard proposes the format from the path's extension, and CSV when the path has none. Check **Format** on the wizard's Source step and change it if the file is another format.

A template you use with a connector therefore always carries its format. See the [template format](/emdash/reference/template-format/).

## FTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. Up to 253 characters. |
| Port | no | `21` | 1 to 65535. |
| User | yes | | Up to 256 characters. |
| Password | yes | | Up to 1,024 characters. A secret. |
| Path | yes | | A file, or a pattern in the last part ([choosing the file](#choosing-the-file)). Up to 1,024 characters. A relative path starts in the login directory. |

:::caution[Plain FTP is not encrypted]
FTP sends the password and the file in clear text. The admin says so next to the settings. Use FTPS or SFTP when the server supports them.
:::

FTP and FTPS connect in **passive mode only**. There is no active-mode setting, and a source configured with `passive: false` through the API is refused with `BAD_CONFIG` before it connects.

## FTPS

Explicit FTPS: FTP over TLS, started with `AUTH TLS` on the control connection, with the data connection protected too. The settings are those of FTP, plus:

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as the system's, for a server with a private CA or a self-signed certificate. |

FTPS **always verifies the server's certificate**: its chain must lead to a trusted CA and it must name the host. No setting turns that off. A certificate you can't verify is `CONNECT_FAILED`: add the CA instead. Implicit FTPS (port 990) isn't supported.

## SFTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | As FTP. |
| Port | no | `22` | |
| User | yes | | |
| Password | one of password and private key | | Up to 1,024 characters. A secret. |
| Private key | one of password and private key | | An OpenSSH or PEM private key (RSA, ECDSA or Ed25519), up to 16,384 characters. A secret. |
| Key passphrase | no | | Only with a private key, and only when the key is encrypted. A secret. |
| Path | yes | | As FTP. |
| Host key | no | none | The server's key fingerprint, read-only in the admin. See below. |

Set a password or a private key, not both. The key is read before connecting, so a key that can't be read, or a missing or wrong passphrase, is `BAD_CONFIG`, not `AUTH_FAILED`.

### Host key pinning

SFTP trusts a server's key on first use, then holds it to that key.

- The **first connection** whose key exchange succeeds pins the key the server offered, whether the fetch then succeeds or fails (a file that doesn't exist yet, or a refused login). The source stores it and the admin shows it as the **Host key**. A failure before the key exchange completes pins nothing.
- **From then on**, a server that offers a different key is refused with `CONNECT_FAILED`, naming the expected and the offered fingerprint, before any login. Nothing is downloaded, the last successful fetch is unchanged, and the offered key isn't stored.
- **When the server was rekeyed on purpose**, choose **Forget** on the source. The next connection pins the new key. Changing the source's host or port forgets it too.
- You can also enter the fingerprint yourself, in OpenSSH's form: `SHA256:` and 43 characters, as `ssh-keygen -lf` prints it.

The pinned key is of the type the client negotiates with the server: Ed25519 when the server has one, then ECDSA, then RSA. A server that later adds a key of a preferred type looks changed until you **Forget** the stored one.

Symbolic links are followed: a link counts as the regular file it points to.

## SQL Server

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | As FTP. |
| Port | no | `1433` | |
| Database | yes | | 1 to 128 characters. |
| User | yes | | A SQL Server login: the connector uses SQL Server authentication. |
| Password | yes | | A secret. |
| Encrypt | no | on | Requires TLS for the whole session. |
| Trust the server certificate | no | off | Accepts a certificate that can't be verified, such as a self-signed one. No effect without Encrypt. |
| Query | yes | | T-SQL, 1 to 65,536 characters, run as written. It must return exactly one result set. |
| Rows per read | no | `1000` | 1 to 10,000. How many rows are read before they are written out. It bounds memory and doesn't change the result. |
| Watermark column | no | none | A column every change updates, such as `updated_at`. See [The watermark](#the-watermark). |

:::caution[Encrypt off sends the login in clear text]
With **Encrypt** off, the login, password included, travels unencrypted, and the admin says so. Leave it on, and use **Trust the server certificate** only for a server you know has a self-signed certificate.
:::

The connector doesn't parse or rewrite the query. Use a login that can only `SELECT`: see [A login that can only read](#a-login-that-can-only-read).

## MySQL and MariaDB

One kind, **MySQL or MariaDB**, reads both: they speak the same protocol.

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. Use a host name for a full certificate check ([TLS](#tls-for-mysql-mariadb-and-postgresql)). |
| Port | no | `3306` | |
| Database | yes | | 1 to 128 characters. |
| User | yes | | A MySQL or MariaDB user, with a password. |
| Password | yes | | A secret. |
| Encrypt (TLS) | no | on | Requires TLS for the whole session. |
| Trust the server certificate | no | off | Accepts a certificate that can't be verified, such as a self-signed one. No effect without Encrypt. |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as the system's. No effect without Encrypt. |
| Query | yes | | One `SELECT`, 1 to 65,536 characters, run as written. It must return exactly one result set. |
| Rows per read | no | `1000` | 1 to 10,000. How many rows are read from the server at a time. It bounds memory and doesn't change the result. |
| Watermark column | no | none | A column every change updates, such as `updated_at`. See [The watermark](#the-watermark). |

The query runs as written, one statement only, in a read-only transaction. A `CALL`, which adds a status result after its rows, fails with `QUERY_FAILED` ("returned more than one result set"), and so does a statement without rows, such as `DO 1` or an `UPDATE`. Use a `SELECT`, or read from a view.

## PostgreSQL

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. |
| Port | no | `5432` | |
| Database | yes | | 1 to 128 characters. |
| User | yes | | A PostgreSQL role that can log in, with a password. |
| Password | yes | | A secret. |
| Encrypt (TLS) | no | on | Requires TLS for the whole session and verifies the server's certificate for the host. |
| Trust the server certificate | no | off | Accepts a certificate that can't be verified, such as a self-signed one. No effect without Encrypt. |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as the system's. No effect without Encrypt. |
| Query | yes | | A `SELECT`, 1 to 65,536 characters, run as written. It must return exactly one result set. |
| Rows per read | no | `1000` | 1 to 10,000. How many rows are read from the server at a time. It bounds memory and doesn't change the result. |
| Watermark column | no | none | A column every change updates, such as `updated_at`. See [The watermark](#the-watermark). |

The connector reads the rows through a cursor, in a read-only transaction, so the query is a `SELECT`, `VALUES`, `TABLE …` or `WITH … SELECT`. Any other statement, such as `SHOW` or `INSERT … RETURNING`, fails with `QUERY_FAILED` and the server's message. A column PostgreSQL names itself keeps that name (`?column?` for `SELECT 1`): name it with `AS`.

The connector passes the host, port, database, user, password and TLS settings itself, so `PG*` environment variables and `~/.pgpass` on the site's server don't change a connection.

## TLS for MySQL, MariaDB and PostgreSQL

| Encrypt (TLS) | Trust the server certificate | What happens |
| --- | --- | --- |
| on | off (the default) | TLS is required. The certificate's chain must lead to a trusted CA (the system's, plus **Extra CA certificates**) and the certificate must name the host. No TLS, or a check that fails, is `CONNECT_FAILED`. |
| on | on | TLS is required, but the certificate isn't checked. This protects against eavesdropping, not against impersonation. |
| off | either | No TLS: the login, the password included, and the rows travel in clear text. The admin says so. |

- **A private CA.** Paste its certificate into **Extra CA certificates**. It adds to the system's CAs rather than replacing them.
- **MySQL and MariaDB with an IP address as the host** check only the certificate's chain, not its name: the driver sends no server name for an address. Use a host name the certificate names for a full check.
- **PostgreSQL with an IP address as the host** checks the certificate for that address, so the certificate must name the IP address.
- **MySQL 8 without TLS.** MySQL 8's default login method (`caching_sha2_password`) needs the server's RSA key to send the password over a connection without TLS. The connector fetches it only when **Encrypt** is off, which already sends everything in clear text.

## A login that can only read

The connectors don't parse or rewrite the query, so the login decides what it can do. Give each source a login that can only `SELECT` the tables or views its query reads, and, where the server allows it, only from the site's address. The MySQL, MariaDB and PostgreSQL connectors also run the query in a read-only transaction, in which a write fails, but that is a second line of defence, not the first.

**MySQL and MariaDB**, for a site whose server connects from 203.0.113.7:

```sql
CREATE USER 'flux_reader'@'203.0.113.7' IDENTIFIED BY '…';
GRANT SELECT ON shop.products TO 'flux_reader'@'203.0.113.7';
```

**PostgreSQL:**

```sql
CREATE ROLE flux_reader LOGIN PASSWORD '…';
GRANT CONNECT ON DATABASE shop TO flux_reader;
GRANT USAGE ON SCHEMA public TO flux_reader;
GRANT SELECT ON products TO flux_reader;
```

To limit the address on PostgreSQL, add a `hostssl` line for the role and the site's address to `pg_hba.conf`.

**SQL Server:**

```sql
CREATE LOGIN flux_reader WITH PASSWORD = '…';
USE shop;
CREATE USER flux_reader FOR LOGIN flux_reader;
GRANT SELECT ON dbo.products TO flux_reader;
```

## What the query produces

The rows become JSON Lines in UTF-8, one object per row in the order the server returns them, with the column names as keys. A query with no rows gives an empty file, a valid source with no records. A column without a name, or two with the same name, fails with `QUERY_FAILED`: name them with `AS`. A column of a type the connector can't read fails with `QUERY_FAILED` before any row is read, even when it holds only `NULL`s.

The same rows give the same bytes on EmDash, through Flux Relay and on WordPress, so a template works on all three.

### SQL Server

| SQL Server type | JSON value |
| --- | --- |
| `NULL` | `null` |
| `bit` | `true` or `false` |
| `tinyint`, `smallint`, `int`, `real`, `float` | number |
| `bigint` | number when it is between -(2^53 - 1) and 2^53 - 1, otherwise a string of its digits |
| `decimal`, `numeric`, `money`, `smallmoney` | string with the exact value (`"1234.50"`), so no precision is lost; `money` always has 4 places |
| `char`, `varchar`, `nchar`, `nvarchar`, `text`, `ntext`, `xml` | string |
| `uniqueidentifier` | string, uppercase |
| `date` | `"2026-03-01"` |
| `time` | `"09:30:00.000"` |
| `datetime`, `datetime2`, `smalldatetime` | `"2026-03-01T09:30:00.000"`, with no offset: the template's date mapping `tz` says which timezone it is in |
| `datetimeoffset` | `"2026-03-01T08:30:00.000Z"`, in UTC |
| `binary`, `varbinary`, `image`, `timestamp` | string, base64 |
| anything else (`sql_variant`, `geography`, `geometry`, `hierarchyid`, CLR types) | `QUERY_FAILED` naming the column: `CAST` it in the query |

Times finer than a millisecond are truncated. Example output:

```json
{"sku":"A-100","name":"Desk lamp","price":"24.90","updated_at":"2026-11-29T18:02:11.000"}
```

### MySQL and MariaDB

| MySQL or MariaDB type | JSON value |
| --- | --- |
| `NULL` | `null` |
| `tinyint`, `smallint`, `mediumint`, `int` (signed or unsigned), `year` | number |
| `bigint`, `bigint unsigned` | number when it is between -(2^53 - 1) and 2^53 - 1, otherwise a string of its digits |
| `bit(1)` | `true` or `false` |
| `bit(2)` to `bit(64)` | the bits as an unsigned integer, with the `bigint` rule |
| `float`, `double` | number |
| `decimal` | string, exactly as the server writes it (`"9.50"`), so no precision is lost |
| `char`, `varchar`, `tinytext` … `longtext`, `enum`, `set` | string (a `set` as the server writes it, `"a,b"`) |
| `json` (MySQL) | the JSON value itself, embedded, not a string |
| `date` | `"2026-03-01"` |
| `datetime` | `"2026-03-01T09:30:00.000"`, with no offset: the template's date mapping `tz` says which timezone it is in |
| `timestamp` | `"2026-03-01T08:30:00.000Z"`, in UTC |
| `time` | `"09:30:00.000"`; a value outside one day keeps MySQL's form (`"-12:00:00.000"`, `"100:00:00.000"`) |
| a zero date (`0000-00-00`, or a month or day of 0) | `null`, MySQL's "no date" |
| any other date in year 0 (`0000-01-01`) | `QUERY_FAILED` naming the column: turn it into `NULL` with a `CASE` |
| `binary`, `varbinary`, `tinyblob` … `longblob` | string, base64 |
| `geometry` and its subtypes, `vector`, any other type | `QUERY_FAILED` naming the column and the type: convert it in the query, such as `ST_AsText(col)` |

`tinyint(1)`, MySQL's usual boolean, is the number `0` or `1`, which a `boolean` mapping reads.

MariaDB has no JSON type: its `JSON` is a `longtext` with a validity check, so a MariaDB `JSON` column arrives as a **string** holding the JSON text. A template written against MySQL reads its fields by path, and one written against MariaDB parses the string first (or the query reads inside it with `JSON_VALUE`).

### PostgreSQL

| PostgreSQL type | JSON value |
| --- | --- |
| `NULL` | `null` |
| `bool` | `true` or `false` |
| `int2`, `int4`, `oid` | number |
| `int8` | number when it is between -(2^53 - 1) and 2^53 - 1, otherwise a string of its digits |
| `float4`, `float8` | number; `NaN` and `±Infinity` are `QUERY_FAILED` |
| `numeric` | string, exactly as the server writes it (`"9.50"`); `NaN` and `±Infinity` are `QUERY_FAILED` |
| `money` | `QUERY_FAILED`, because its text depends on the server's locale: cast it to `numeric` |
| `text`, `varchar`, `char` (padded, as PostgreSQL returns it), `name`, `xml`, `inet`, `cidr`, `macaddr`, `macaddr8` | string |
| `uuid` | string, lowercase |
| an enum, or another string type such as `citext` | string |
| a domain | as its base type |
| `json`, `jsonb` | the JSON value itself, embedded, not a string |
| `date` | `"2026-03-01"` |
| `time` | `"09:30:00.000"` |
| `timetz` | `"09:30:00.000+01:00"` |
| `timestamp` | `"2026-03-01T09:30:00.000"`, with no offset: the template's date mapping `tz` says which timezone it is in |
| `timestamptz` | `"2026-03-01T08:30:00.000Z"`, in UTC |
| `interval` | string, ISO 8601 (`"P1DT2H"`) |
| `bytea` | string, base64 |
| a date or timestamp before year 1 or after 9999, `BC`, `infinity`, `-infinity` | `QUERY_FAILED` naming the column: turn it into `NULL` with a `CASE` |
| arrays, composite and range types, `bit`, `varbit`, geometric types, `tsvector`, any other type | `QUERY_FAILED` naming the column and the type: `to_jsonb(col)` in the query embeds it as JSON |

### Rules for MySQL, MariaDB and PostgreSQL

- **Times** finer than a millisecond are truncated.
- **Embedded JSON** keeps its numbers' exact digits and its keys in the order the server sends them, with the whitespace between values removed, so each row stays on one line.
- **Text must be UTF-8.** The session reads UTF-8 (`utf8mb4` on MySQL and MariaDB), and the server converts other character sets. Bytes that still aren't valid UTF-8 fail with `QUERY_FAILED` naming the column, and are never replaced or passed through. A PostgreSQL query that changes `client_encoding` fails too.

## Choosing the file

For FTP, FTPS and SFTP, the **Path** names one file, or a pattern in its last part:

- `*` matches any run of characters, `?` one character, `[abc]` and `[a-z]` one character of a set, and `\` makes the next character literal. Matching is case-sensitive. The directory part is a plain path.
- Among the regular files that match, the connector takes the **newest by modification time**, and on a tie the greatest name. Nothing matching is `NOT_FOUND`, naming the directory and the pattern.
- A path without a pattern must be a regular file. A directory or anything else is `NOT_FOUND`.
- The file is kept byte for byte, under its own name.

For example, `/exports/products-*.csv` picks the newest `products-…csv` in `/exports`.

## The watermark

By default a SQL source runs its query on every fetch, and a [schedule](/emdash/guides/schedules/) then compares the result's SHA-256 with the last one. On a large table that mostly doesn't change, set a **Watermark column** to skip the query instead.

Before the query, the connector then runs a check over it: the row count and the column's highest value. When both are what the last fetch saw, and the query has already run at least a tick after they were first seen, the query doesn't run and the fetch is unchanged. The tick is one second, or 25 hours for a `date` column (one minute for SQL Server's `smalldatetime`), measured by the database server's own clock. So after a change, the query runs on two fetches before one is skipped. **A forced run never skips**: it always runs the query and reads everything.

**A safe column** is one that every insert and update sets from the database's clock, at a fine precision, or a version number taken from a sequence:

- MySQL and MariaDB: `updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`. Plain `ON UPDATE CURRENT_TIMESTAMP` keeps whole seconds.
- PostgreSQL: a `timestamptz` that a trigger sets to `clock_timestamp()` on every insert and update.
- SQL Server: a `datetime2(7)` set to `SYSUTCDATETIME()` on every insert and update.

A `date` column works, but skips only once the query has run 25 hours after the last change. A `time` column, MySQL's `year` and PostgreSQL's `timetz` can't be a watermark: every fetch fails with `QUERY_FAILED` ("use a date-and-time column").

The check catches an insert or an update that raises the highest value, a delete (the count changes), and a write in the same second as the last highest value. It **misses**, until a later change that it does catch:

- an update that doesn't touch the watermark column;
- a delete plus an insert that leave both the count and the highest value as they were;
- a write that commits late: the column holds the time a write set, not the time it committed, so a transaction that sets `updated_at` and commits after a fetch has already run the query a tick later raises nothing. Long write transactions make this likelier;
- writes that don't set the column in the order they reach the server, such as an application on two hosts whose clocks differ, or a value computed well before it is written. A clock that is ahead or behind by a constant amount is harmless;
- a clock that steps by more than a tick between two fetches, and daylight saving time: a column in local time, such as WordPress's `post_modified`, misses the updates made in the hour after the clocks go back.

When a source may have missed a change, fetch it with `force`, through [`sources/fetch`](/emdash/reference/api/sources/#sourcesfetch) or [`schedules/run`](/emdash/reference/api/schedules/#schedulesrun): a forced run reads everything.

The check costs about one run of the query on the server, though it transfers no rows, and it counts against the same time limit. Set a watermark only where most fetches find nothing new. The connector wraps the query in the check, so a query with a watermark can't end in `;`. On SQL Server it also can't be a CTE (`WITH …`: read it from a view), end in an `ORDER BY` without `TOP` or `OFFSET`, end in an `OPTION (…)` hint, be an `EXEC` or a batch, or use `FOR JSON` or `FOR XML`.

## Changes and schedules

A [schedule](/emdash/guides/schedules/) skips a source that hasn't changed, and a forced run always fetches.

- **Files:** the connector compares the chosen file's path, size and modification time with the last fetch before it downloads, and compares the content's SHA-256 afterwards. A server that reports no modification time always downloads and relies on the hash.
- **SQL Server, MySQL, MariaDB and PostgreSQL:** the query runs every time, unless its [watermark](#the-watermark) shows nothing changed, and the result is compared by its SHA-256.

## Limits and timeouts

- **Size.** The limit is the site's `maxSourceBytes`, 50 MiB by default (`maxXlsxBytes` for an `.xlsx` file). A file whose listed size is over it is refused before downloading, and a download or a result that grows past it is stopped. Both are `TOO_LARGE`.
- **Time.** 15 seconds to connect, covering DNS, TCP, TLS and the login, and 120 seconds for the whole fetch. Either running out is `TIMEOUT`, and the connection is closed. MySQL, MariaDB and PostgreSQL are also given the time left as the server's own limit for each statement, so a query the connector gave up on doesn't keep running on the server.
- **Nothing partial.** A failed fetch stages no file and leaves the last successful fetch as it was, so nothing is imported from half a file.

Private and loopback hosts are allowed for connectors: you enter the host, and it isn't taken from a feed. This is different from URL sources, which refuse them in production.

## Errors

A failure carries one of these codes, and a message saying what was tried (`host:port`, the path or "the query") and the server's own message. A message never contains a secret. They are the source's `lastError`.

| Code | When |
| --- | --- |
| `CONNECT_FAILED` | The host can't be resolved or reached, refuses the connection, or the TLS or SSH handshake fails: a certificate FTPS or a database connector can't verify, a database server without TLS while **Encrypt** is on, an SFTP host key that doesn't match the pinned one, no common cipher. |
| `AUTH_FAILED` | The server refuses the login: wrong user, password or key, or a database the login can't open. |
| `NOT_FOUND` | The file or directory doesn't exist or isn't readable, or nothing matches the pattern. |
| `TOO_LARGE` | The file or result is over the limit. |
| `QUERY_FAILED` | The database reports an error for the query (a write in the read-only transaction included), the query returns no result set or more than one, a column is unnamed, duplicated or of a type that isn't supported, a value can't be written (text that isn't UTF-8, a date outside years 1 to 9999), or the watermark column can't be one. |
| `TIMEOUT` | The 15 second or 120 second limit ran out. |
| `BAD_CONFIG` | The settings aren't valid for the kind, or a credential they name doesn't exist. Refused before any connection. |

The [licence's refusals](/emdash/pro/licence/#when-a-source-refuses-to-fetch) come before any of these. See [Error codes](/emdash/reference/error-codes/#sources) for the importer's own.

## Tested versions

The database connectors are tested against MySQL 8.4, MariaDB 11.4, PostgreSQL 16 and SQL Server 2022.
