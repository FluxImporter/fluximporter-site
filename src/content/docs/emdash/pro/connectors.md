---
title: Flux Importer Pro connectors
description: Settings for the FTP, FTPS, SFTP and SQL Server connectors of Flux Importer Pro on EmDash - host key pinning, clear-text warnings, the file format, size and time limits, and every error.
lede: "A connector fetches one file for the importer: the newest file matching a path on an FTP, FTPS or SFTP server, or the rows of a SQL Server query as JSON Lines. The importer's readers then parse it like any other source."
sidebar:
  label: Connectors
tableOfContents:
  maxHeadingLevel: 2
---

Add a connector on the **Sources** tab with **Add a source**: choose a **Kind**, fill in its settings and save. See [Other kinds of source](/emdash/guides/url-sources/#other-kinds-of-source) for how the tab works. A connector runs on your own site's server on Node. On Workers and in sandboxed plugins, [Flux Relay](/emdash/pro/relay/) runs it instead, with the same settings. Every connector checks the [licence](/emdash/pro/licence/) before it connects. For a walk-through from source to schedule, see the guides for [SFTP or FTP](/guides/import-sftp-ftp-files-into-emdash/) and [SQL Server](/guides/import-sql-server-into-emdash/).

## Passwords and keys are stored as credentials

A setting that holds a password, a private key or a passphrase is saved as a [secret credential](/emdash/guides/url-sources/#header-or-secret), encrypted with `EMDASH_ENCRYPTION_KEY`, and the source names it. The value is never shown again, and no API, export or log returns it. When you edit a source, leave the field empty to keep the stored secret.

## The file's format

A connector hands the importer the file as it is, and the importer reads it in the format the **template** names (`source.format`), which is CSV unless the template says otherwise. It doesn't read the format from the file's name.

- **SQL Server** always produces JSON Lines, so its template reads `jsonl`. The wizard sets it.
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

:::caution[Encrypt off sends the login in clear text]
With **Encrypt** off, the login, password included, travels unencrypted, and the admin says so. Leave it on, and use **Trust the server certificate** only for a server you know has a self-signed certificate.
:::

The connector doesn't parse or rewrite the query. Use a login that can only `SELECT`.

### What the query produces

The rows become JSON Lines in UTF-8, one object per row in the order the server returns them, with the column names as keys. A query with no rows gives an empty file, a valid source with no records. A column without a name, or two with the same name, fails with `QUERY_FAILED`: name them with `AS`.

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

## Choosing the file

For FTP, FTPS and SFTP, the **Path** names one file, or a pattern in its last part:

- `*` matches any run of characters, `?` one character, `[abc]` and `[a-z]` one character of a set, and `\` makes the next character literal. Matching is case-sensitive. The directory part is a plain path.
- Among the regular files that match, the connector takes the **newest by modification time**, and on a tie the greatest name. Nothing matching is `NOT_FOUND`, naming the directory and the pattern.
- A path without a pattern must be a regular file. A directory or anything else is `NOT_FOUND`.
- The file is kept byte for byte, under its own name.

For example, `/exports/products-*.csv` picks the newest `products-…csv` in `/exports`.

## Changes and schedules

A [schedule](/emdash/guides/schedules/) skips a source that hasn't changed, and a forced run always fetches.

- **Files:** the connector compares the chosen file's path, size and modification time with the last fetch before it downloads, and compares the content's SHA-256 afterwards. A server that reports no modification time always downloads and relies on the hash.
- **SQL Server:** the query runs every time, and the result is compared by its SHA-256.

## Limits and timeouts

- **Size.** The limit is the site's `maxSourceBytes`, 50 MiB by default (`maxXlsxBytes` for an `.xlsx` file). A file whose listed size is over it is refused before downloading, and a download or a result that grows past it is stopped. Both are `TOO_LARGE`.
- **Time.** 15 seconds to connect, covering DNS, TCP, TLS and the login, and 120 seconds for the whole fetch. Either running out is `TIMEOUT`, and the connection is closed.
- **Nothing partial.** A failed fetch stages no file and leaves the last successful fetch as it was, so nothing is imported from half a file.

Private and loopback hosts are allowed for connectors: you enter the host, and it isn't taken from a feed. This is different from URL sources, which refuse them in production.

## Errors

A failure carries one of these codes, and a message saying what was tried (`host:port`, the path or "the query") and the server's own message. A message never contains a secret. They are the source's `lastError`.

| Code | When |
| --- | --- |
| `CONNECT_FAILED` | The host can't be resolved or reached, refuses the connection, or the TLS or SSH handshake fails: a certificate FTPS or SQL Server can't verify, an SFTP host key that doesn't match the pinned one, no common cipher. |
| `AUTH_FAILED` | The server refuses the login: wrong user, password or key, or a SQL Server database the login can't open. |
| `NOT_FOUND` | The file or directory doesn't exist or isn't readable, or nothing matches the pattern. |
| `TOO_LARGE` | The file or result is over the limit. |
| `QUERY_FAILED` | SQL Server reports an error for the query, the query returns no result set or more than one, or a column is unnamed, duplicated or of a type that isn't supported. |
| `TIMEOUT` | The 15 second or 120 second limit ran out. |
| `BAD_CONFIG` | The settings aren't valid for the kind, or a credential they name doesn't exist. Refused before any connection. |

The [licence's refusals](/emdash/pro/licence/#when-a-source-refuses-to-fetch) come before any of these. See [Error codes](/emdash/reference/error-codes/#sources) for the importer's own.
