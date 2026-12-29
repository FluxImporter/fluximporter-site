---
title: FTP, SFTP and databases
description: Settings for the FTP, FTPS, SFTP, MySQL, MariaDB and PostgreSQL sources of Flux Importer Pro on WordPress - choosing the file, host key pinning, TLS, read-only logins, the watermark, the one-step limit, the PHP extensions, and every error.
lede: An FTP, FTPS or SFTP source fetches the newest file that matches a path on the server, and a MySQL, MariaDB or PostgreSQL source fetches the rows of a query as JSON Lines. The importer reads either like an upload. The site's own PHP makes the connection.
sidebar:
  label: FTP, SFTP and databases
tableOfContents:
  maxHeadingLevel: 2
---

Add one on the **Sources** tab with **Add a source**: choose the **Kind** (**FTP**, **FTPS (explicit TLS)**, **SFTP**, **MySQL or MariaDB**, or **PostgreSQL**), give the source a **Name**, fill in its settings and **Save**. Then choose **Fetch now** to check it, pick it in the wizard's **Saved source** tab, or [schedule](/wordpress/guides/schedules/) it. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Passwords and keys are stored as credentials

A password, a private key or a passphrase is saved as a **secret** [credential](/wordpress/guides/url-sources/#credentials), encrypted, and named after the source and the setting, such as `nightly-stock-password`. It is listed under **Credentials** on the Sources tab as "Secret, for connectors such as SFTP", and its value is never shown again. When you edit the source, the field says **Saved**: **Keep** the stored value, **Replace** it, or **Remove** it.

## The file's format

A connector hands the importer the file as it is, and the importer reads it in the format the **template** names. In the wizard, the format is proposed from the file's extension, and the wizard asks you to confirm it ("The file is read as CSV, from its extension. Is that its format?") before you go on: choose **Yes, it is CSV**, or another format. The template then carries it, so schedules read the file the same way.

A MySQL, MariaDB or PostgreSQL source always produces JSON Lines, and the wizard reads it so without asking.

The MySQL, MariaDB and PostgreSQL sources need Flux Importer Pro 1.1.0 or later.

## FTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. Up to 253 characters. |
| Port | no | `21` | |
| User | yes | | Up to 256 characters. |
| Password | yes | | Up to 1,024 characters. A secret. |
| Path | yes | | A file, or a pattern in the last part ([choosing the file](#choosing-the-file)). Up to 1,024 characters. A relative path starts in the login directory. |
| Passive mode | no | on | Turn it off only for a server that needs active mode. |

:::caution[Plain FTP is not encrypted]
FTP sends the password and the file in clear text. The admin says so next to the settings. Use FTPS or SFTP when the server supports them.
:::

## FTPS

Explicit FTPS: FTP over TLS, started with `AUTH TLS`, with the data connection protected too. The settings are those of FTP, plus:

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as WordPress's, for a server with a private CA or a self-signed certificate. |

FTPS **always verifies the server's certificate**: its chain must lead to a trusted CA and it must name the host. No setting turns that off: add the CA instead. Implicit FTPS (port 990) isn't supported.

## SFTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | As FTP. |
| Port | no | `22` | |
| User | yes | | |
| Password | one of password and private key | | Up to 1,024 characters. A secret. |
| Private key | one of password and private key | | An OpenSSH or PEM private key (RSA, ECDSA or Ed25519), up to 16,384 characters. A secret. |
| Key passphrase | no | | Only for a private key that is encrypted. A secret. |
| Path | yes | | As FTP. |
| Host key | | | The server's key fingerprint, stored by the first connection. Read-only. See below. |

Set a password or a private key, not both. The key is read before connecting, so a key that can't be read, or a missing or wrong passphrase, is `BAD_CONFIG`, not `AUTH_FAILED`.

An encrypted OpenSSH key is decrypted on every fetch step, which takes about 2 seconds at OpenSSH's default 16 rounds, and more with more rounds. On a host with a short time limit, use a PEM key, or an OpenSSH key made with few rounds.

SFTP needs no PHP extension: Pro brings its own SSH library.

### Host key pinning

SFTP trusts a server's key on first use, then holds it to that key.

- The **first connection** whose key exchange succeeds stores the key the server offered, whether the fetch then succeeds or fails. The source's **Host key** shows its fingerprint (`SHA256:…`, as `ssh-keygen -lf` prints it).
- **From then on**, a server that offers another key is refused with `CONNECT_FAILED`, naming both fingerprints, before any login. Nothing is downloaded, and the last good fetch stays.
- **When the server was rekeyed on purpose**, edit the source and choose **Forget** next to the host key, then save. The next connection stores the new key. Changing the host or the port forgets it too.

## MySQL and MariaDB

One kind, **MySQL or MariaDB**, reads both. It connects through PHP's `mysqli` extension, which WordPress itself uses, so it is there on almost every site.

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. `localhost` connects over TCP to `127.0.0.1` on the port below, not through a socket. |
| Port | no | `3306` | |
| Database | yes | | 1 to 128 characters. |
| User | yes | | A MySQL or MariaDB user, with a password. |
| Password | yes | | A secret. |
| Encrypt (TLS) | no | on | Requires TLS for the whole session. |
| Trust the server certificate | no | off | Accepts a certificate that can't be verified, such as a self-signed one. No effect without Encrypt. |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as WordPress's. No effect without Encrypt. |
| Query | yes | | One `SELECT`, 1 to 65,536 characters, run as written. It must return exactly one result set. |
| Rows per read | no | `1000` | 1 to 10,000. How many rows are read from the server at a time. It bounds memory and doesn't change the result. |
| Watermark column | no | none | A column every change updates, such as `updated_at`. See [The watermark](#the-watermark). |

The query runs as written, one statement only, in a read-only transaction. A `CALL`, which adds a status result after its rows, fails with `QUERY_FAILED`, and so does a statement without rows. Use a `SELECT`, or read from a view.

A site without `mysqli`, such as one on the SQLite integration, still lists the kind, with the notice "This site's PHP has no mysqli extension. Ask your host to enable it, or read MySQL through Flux Relay (Sources → Add → Database through Flux Relay)." Saving works, and a fetch fails with `DRIVER_MISSING` and the same text.

## PostgreSQL

The settings are those of MySQL, with the port `5432`, and a PostgreSQL role that can log in as the **User**. The query is a `SELECT`, `VALUES`, `TABLE …` or `WITH … SELECT`, read through a cursor in a read-only transaction. Any other statement, such as `SHOW` or `INSERT … RETURNING`, fails with `QUERY_FAILED` and the server's message.

### The PHP extension

WordPress doesn't need PostgreSQL, so many hosts don't load a PostgreSQL extension. The source uses:

1. `pgsql`, when PHP has it;
2. otherwise `pdo_pgsql`;
3. otherwise neither. The kind is still listed, with the notice "This site's PHP has no PostgreSQL extension (pgsql or pdo_pgsql). Ask your host to enable one, or read PostgreSQL through Flux Relay (Sources → Add → Database through Flux Relay)." Saving works, so nothing needs setting up again once the host adds an extension, and until then a fetch fails with `DRIVER_MISSING` and the same text. [Flux Relay](/wordpress/pro/relay/) runs the query next to the database instead and needs no extension on the site.

**On `pdo_pgsql`**, PHP reads `?` and `:name` in a query as placeholders, even inside the query's own text. So the `jsonb` operators `?`, `?|` and `?&` fail there: use `jsonb_exists()`, `jsonb_exists_any()` and `jsonb_exists_all()`, which work everywhere. Before PHP 8.4, a query that holds both a dollar quote (`$$`) and a `?` is refused on `pdo_pgsql` for the same reason. With `pgsql` none of this applies.

The source sets the host, port, database, user, password, TLS mode and CA file itself, so `PG*` environment variables, `~/.pgpass`, `pg_service.conf` and `~/.postgresql/root.crt` on the web server don't change a connection.

## TLS for MySQL, MariaDB and PostgreSQL

| Encrypt (TLS) | Trust the server certificate | What happens |
| --- | --- | --- |
| on | off (the default) | TLS is required. The certificate's chain must lead to a CA in WordPress's bundle (`wp-includes/certificates/ca-bundle.crt`) or in **Extra CA certificates**, and the certificate must name the host. No TLS, or a check that fails, is `CONNECT_FAILED`. |
| on | on | TLS is required, but the certificate isn't checked. This protects against eavesdropping, not against impersonation. |
| off | either | No TLS: the login, the password included, and the rows travel in clear text. The admin says so. |

- **The name is always checked**, for an IP address too. A verified connection to `10.0.0.5`, or to `localhost` (which is `127.0.0.1`), needs a certificate that names that address. Use a host name the certificate names, or turn on **Trust the server certificate**.
- **A private CA.** Paste its certificate into **Extra CA certificates**. During a fetch the source writes WordPress's bundle and your certificates to a private temporary file, and deletes it when the step ends.
- **MySQL 8 without TLS.** MySQL 8's default login method (`caching_sha2_password`) needs the server's RSA key to send the password without TLS. PHP fetches it, which only happens with **Encrypt** off.

## A login that can only read

The source doesn't parse or rewrite the query, so the login decides what it can do. Give each source a login that can only `SELECT` the tables or views its query reads, and, where the server allows it, only from the web server's address. The read-only transaction stops writes too, but it is a second line of defence, not the first.

**MySQL and MariaDB**, for a web server at 203.0.113.7:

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

To limit the address on PostgreSQL, add a `hostssl` line for the role and the web server's address to `pg_hba.conf`.

## What the query produces

The rows become JSON Lines in UTF-8, one object per row, with the column names as keys. The same rows give the same bytes on WordPress, on EmDash and through Flux Relay, so how each type is written is in one place: [What the query produces](/emdash/pro/connectors/#what-the-query-produces) in the EmDash docs. A few points to know:

- A column without a name, or two with the same name, fails with `QUERY_FAILED`: name them with `AS`. So does a column of a type the source can't read, such as a geometry or a PostgreSQL array: the message suggests a cast (`ST_AsText(col)`, `to_jsonb(col)`).
- `decimal` and `numeric` values arrive as strings with their exact digits (`"9.50"`). A number mapping reads them.
- MySQL's `json` and PostgreSQL's `json` and `jsonb` arrive as JSON. A MariaDB `JSON` column is text, so it arrives as a string holding the JSON.
- `datetime` and PostgreSQL's `timestamp` have no offset (the template's date mapping says which timezone they are in), and `timestamp` (MySQL) and `timestamptz` arrive in UTC.

## One step per fetch

A file download can stop at the end of one web request and carry on in the next. A query can't: its connection ends with the request. So a MySQL, MariaDB or PostgreSQL fetch runs whole in **one step** of the site's time budget, 20 seconds by default. The watermark check, the query and writing the rows all fit in it.

When the step runs out, the fetch fails with `TIMEOUT`: "The query on _host:port_ didn't finish within this site's 20 s step. Narrow the query, add a watermark column, or run it through Flux Relay, which has no step limit." In order:

- **Narrow the query** to the columns and rows the import maps.
- **Add a [watermark column](#the-watermark)**, so most scheduled fetches skip the query.
- **Run it through [Flux Relay](/wordpress/pro/relay/)**, which runs the query next to the database on its own timetable and serves the last result. The site then only downloads a file, in resumable steps.

## The watermark

By default a database source runs its query on every fetch, and a [schedule](/wordpress/guides/schedules/) then compares the result's SHA-256 with the last one. On a large table that mostly doesn't change, set a **Watermark column** to skip the query instead.

Before the query, the source then runs a check over it: the row count and the column's highest value. When both are what the last fetch saw, and the query has already run at least a tick after they were first seen, the query doesn't run and the fetch is unchanged. The tick is one second, or 25 hours for a `date` column, measured by the database server's own clock. So after a change, the query runs on two fetches before one is skipped. **A forced fetch never skips**: `wp flux-importer fetch <source> --force` always runs the query and reads everything.

**A safe column** is one that every insert and update sets from the database's clock, at a fine precision, or a version number taken from a sequence:

- MySQL and MariaDB: `updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`. Plain `ON UPDATE CURRENT_TIMESTAMP` keeps whole seconds.
- PostgreSQL: a `timestamptz` that a trigger sets to `clock_timestamp()` on every insert and update.

A `date` column works, but skips only once the query has run 25 hours after the last change. A `time` column, MySQL's `year` and PostgreSQL's `timetz` can't be a watermark: every fetch fails with `QUERY_FAILED` ("use a date-and-time column").

The check catches an insert or an update that raises the highest value, a delete (the count changes), and a write in the same second as the last highest value. It **misses**, until a later change that it does catch:

- an update that doesn't touch the watermark column;
- a delete plus an insert that leave both the count and the highest value as they were;
- a write that commits late: the column holds the time a write set, not the time it committed, so a transaction that sets `updated_at` and commits after a fetch has already run the query a tick later raises nothing. Long write transactions make this likelier;
- writes that don't set the column in the order they reach the server, such as an application on two hosts whose clocks differ, or a value computed well before it is written. A clock that is ahead or behind by a constant amount is harmless;
- a clock that steps by more than a tick between two fetches, and daylight saving time: a column in local time, such as WordPress's own `post_modified`, misses the updates made in the hour after the clocks go back.

When a source may have missed a change, fetch it with `--force`. The check costs about one run of the query on the server, though it transfers no rows, and it counts against the same step. Set a watermark only where most fetches find nothing new. The source wraps the query in the check, so a query with a watermark can't end in `;`.

## Choosing the file

The **Path** names one file, or a pattern in its last part:

- `*` matches any run of characters, `?` one character, `[abc]` and `[a-z]` one character of a set, and `\` makes the next character literal. Matching is case-sensitive. The directory part is a plain path.
- Among the regular files that match, the connector takes the **newest by modification time**, and on a tie the greatest name. Nothing matching is `NOT_FOUND`, naming the directory and the pattern.
- A path without a pattern must be a regular file. On SFTP, a symbolic link counts as the file it points to.

For example, `exports/products-*.csv` picks the newest `products-…csv` in `exports`.

## Changes and schedules

The connector compares the chosen file's path, size and modification time with the last fetch before it downloads, and the content's SHA-256 afterwards. An unchanged file isn't downloaded again, so a [schedule](/wordpress/guides/schedules/) skips it, as it skips an unchanged URL feed. A server that reports no modification time always downloads, and relies on the hash.

A database source runs its query on every fetch, unless its [watermark](#the-watermark) shows nothing changed, and compares the result's SHA-256 with the last fetch's. An unchanged result imports nothing.

## Limits and timeouts

- **Size.** The site's upload limit, as for URL sources. A file whose listed size is over it is refused before downloading; a download or a query result that grows past it is stopped. Both are `TOO_LARGE`.
- **Time.** 15 seconds to connect (DNS, TCP, TLS or SSH, and the login) and 120 seconds for the whole fetch, summed over its steps. Running out is `TIMEOUT`.
- **Steps.** A download that doesn't fit one step carries on in the next, from where it stopped, when the server can resume. A file whose server can't resume must arrive within one step; otherwise the fetch fails with `TIMEOUT`, naming the host's time limit. `wp flux-importer fetch <source>` has no time limit. A database query always runs in [one step](#one-step-per-fetch), and the database server is given the time left as its own limit, so a query the site gave up on doesn't keep running.
- **Nothing partial.** A failed fetch keeps no file and leaves the last successful fetch as it was.

Private and loopback hosts are allowed: you enter the host yourself. This is different from URL sources, whose addresses come from feeds and redirects.

## Errors

A failure carries one of these codes, and a message saying what was tried (`host:port`, the path or "the query") and the server's own words, with every secret masked. It shows on the source's row.

| Code | When |
| --- | --- |
| `LICENCE_INACTIVE` | The licence check refused; the message says why. Nothing was sent to the server. |
| `CONNECT_FAILED` | The host can't be resolved or reached, refuses the connection, or the TLS or SSH handshake fails: a certificate FTPS or a database source can't verify, a database server without TLS while **Encrypt** is on, an SFTP host key that doesn't match the stored one. |
| `AUTH_FAILED` | The server refuses the login, or the login can't open the database. |
| `NOT_FOUND` | The file or directory doesn't exist or isn't readable, or nothing matches the pattern. |
| `TOO_LARGE` | The file or query result is over the limit. |
| `QUERY_FAILED` | The database reports an error for the query (a write in the read-only transaction included), the query returns no result set or more than one, a column is unnamed, duplicated or of a type that isn't supported, a value can't be written (text that isn't UTF-8, a date outside years 1 to 9999), or the watermark column can't be one. |
| `DRIVER_MISSING` | The site's PHP has no extension for the database: `mysqli` for MySQL, `pgsql` or `pdo_pgsql` for PostgreSQL. See [The PHP extension](#the-php-extension). |
| `TIMEOUT` | The 15 second or 120 second limit ran out, a download that can't resume outgrew one step, or a query didn't finish within [one step](#one-step-per-fetch). |
| `BAD_CONFIG` | The settings aren't valid for the kind, or a credential they name doesn't exist. Refused before any connection. |

## Tested versions

The database sources are tested against MySQL 8.4, MariaDB 11.4 and PostgreSQL 16, through `mysqli`, `pgsql` and `pdo_pgsql`.
