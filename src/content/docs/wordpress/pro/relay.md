---
title: Databases through Flux Relay
description: Import SQL Server, MySQL, MariaDB, PostgreSQL or Oracle query results into WordPress with Flux Importer Pro and Flux Relay - when to use it, setting up the source, the public HTTPS address Relay needs, how it fetches, and every error.
lede: Flux Relay runs your query next to the database and serves its rows as JSON Lines over HTTPS. Flux Importer Pro checks Relay and saves a URL source that reads them, so the WordPress site opens no database connection.
sidebar:
  label: Databases through Flux Relay
tableOfContents:
  maxHeadingLevel: 2
---

[Flux Relay](/emdash/pro/relay/) is a small service, shipped as a Docker image, that you run near your database. It runs each connection's query when it starts and then every few minutes, keeps the latest result as a file, and serves it at `https://<relay>/v1/sources/<connection>` to callers with one of its tokens. Relay is the same for WordPress and EmDash: run it as [Run it](/emdash/pro/relay/#run-it) and [A configuration file](/emdash/pro/relay/#a-configuration-file) describe, with a `sqlserver`, `mysql`, `postgres` or `oracle` connection. A Relay instance never uses a licence seat.

## When to use it

- **SQL Server**: always. WordPress reads SQL Server only through Relay.
- **Oracle**: always. See [Oracle](/wordpress/pro/oracle/) for its connection, TLS port and dates.
- **MySQL, MariaDB and PostgreSQL** connect [directly](/wordpress/pro/connectors/#mysql-and-mariadb) from the site's PHP. Use Relay instead when:
  - the site's PHP has no extension for the database (`pgsql` or `pdo_pgsql` for PostgreSQL, `mysqli` for MySQL), and the source fails with `DRIVER_MISSING`;
  - the query doesn't finish within the site's [one step](/wordpress/pro/connectors/#one-step-per-fetch), 20 seconds by default. Relay has no step limit, and the site then only downloads its last result, in resumable steps;
  - the web server can't reach the database, such as one on a private network.

MySQL, MariaDB and PostgreSQL connections need Flux Importer Pro 1.1.0 and Relay 1.1.0 or later.

## Before you start

- Flux Importer Pro installed, with its [licence activated](/wordpress/pro/install/).
- Flux Relay running, with a database connection, and one of its tokens.
- **A public HTTPS address for Relay.** The site fetches Relay as it fetches any URL source, so the [allowed hosts](/wordpress/guides/url-sources/#allowed-hosts) rules apply: a production site refuses private and local addresses. Give Relay an `https://` address the site's server can reach, with TLS of its own or behind a reverse proxy or tunnel (see [TLS, or a proxy](/emdash/pro/relay/#tls-or-a-proxy)). Plain `http://` is accepted only for Relay on the site's own server (`localhost`), and only on a site whose environment type is `local` or `development`, so the token never crosses a network in clear text.

## Add the source

1. Open **Flux Importer → Imports**, then **Sources**, and choose **Add a source**.
2. Under **Kind**, choose **Database through Flux Relay (SQL Server, MySQL, PostgreSQL, Oracle)**.
3. Enter a **Name** for the source.
4. **Relay address**: where Flux Relay answers, a public `https://` address such as `https://relay.example.com`. You can also paste the connection's full address, `https://relay.example.com/v1/sources/stock`; any other path is refused. As the field's help says, this server (`localhost`) or a private network works only on a site whose environment type is `local` or `development`, and there plain `http://` works for Relay on this server.
5. **Connection name**: the database connection's name in Relay's configuration, 1 to 64 characters of `a-z`, `0-9`, `_` and `-`, starting with a letter or digit. Leave it empty when the address ends in `/v1/sources/<name>`.
6. **Token**: one of the tokens in Relay's configuration.
7. Choose **Save**.

Saving checks, in order: the licence; the values; that the address answers as Relay does (`/health`), with its version; and that Relay takes the token and has the connection. Only then does it save, and it saves nothing if any check fails. The Sources tab then says, for example, "Flux Relay 1.0.0 answered, and stock is ready to fetch."

What it saves is a plain [URL source](/wordpress/guides/url-sources/) of `<address>/v1/sources/<connection>`, with a header [credential](/wordpress/guides/url-sources/#credentials) that sends the token as `Authorization: Bearer <token>`, stored encrypted. If Relay hasn't fetched the connection yet, or its last fetch failed, the source is saved anyway and the message says so: it works once Relay has a result.

## Import it

In the wizard's **Saved source** tab, choose the source. Relay's rows are JSON Lines, one object per row with the column names as keys, so set **Format** to **JSON Lines** if the wizard doesn't. Map and import as usual, or [schedule](/wordpress/guides/schedules/) it.

Because it is a URL source, everything about URL sources applies: the conditional requests and hash check, so an unchanged result imports nothing on a schedule; the site's upload limit; and fetches in steps that resume, which Relay supports. How each column type becomes JSON is in [What the query produces](/emdash/pro/connectors/#what-the-query-produces): the same rows give the same bytes through Relay as from a direct source. A connection with a `watermark` skips the query in Relay while nothing changed, as [the watermark](/emdash/pro/relay/#databases) describes.

## Change the token

When Relay's tokens change, give the saved source the new one from the same form, so Relay checks it first:

1. Choose **Add a source**, then **Database through Flux Relay (SQL Server, MySQL, PostgreSQL, Oracle)**.
2. Enter the saved source's **Name**, **Relay address** and **Connection name**, and the new **Token**.
3. Tick **Replace the token of a saved source**, and choose **Save**.

Saving runs the same checks as a new source, with the new token. If Relay refuses it, nothing changes. Otherwise the new token is stored under the source's own credential, the source and its schedules use it from their next fetch, and the message starts "Replaced the token." With the box ticked, the setup only replaces: it answers `source_not_found` when no source has that name, and `not_this_relay_source` when the source wasn't saved by this setup with that address and connection. Neither asks Relay anything.

The token's credential is also listed under **Credentials** on the Sources tab, where **Replace** on its row changes the value without asking Relay (see [Replace or delete a credential](/wordpress/guides/url-sources/#replace-or-delete-a-credential)).

Deleting a source this setup saved deletes its token's credential too, unless another source still uses it.

## Errors when saving

| Code | What it means | What to do |
| --- | --- | --- |
| `LICENCE_INACTIVE` | The site's Pro licence isn't active, or Relay's own licence is inactive ("Flux Relay at _host_ answered LICENCE_INACTIVE"). | Activate the key on the **Licence** screen, or check Relay's licence. |
| `BAD_CONFIG` | A value can't be used: an address that isn't `https`, has a query, a path other than `/v1/sources/<name>`, or is refused by the allowed-hosts rules; a connection name or token of the wrong form. | Fix the value the message names. |
| `CONNECT_FAILED` | Relay could not be reached, or didn't answer within 15 seconds. | Check the address and that the site's server can reach it. |
| `NOT_RELAY` | Something answered at the address, but not as Relay does. | Check the address: it is where Relay answers. |
| `UNAUTHORIZED` | Relay refused the token. | Use one of the tokens in Relay's configuration. |
| `UNKNOWN_SOURCE` | Relay has no connection by that name. | Check the connection's name in Relay's configuration. |
| `ROUTE_NOT_FOUND` | Relay has no such route. | Check the address: it is Relay's root, without `/v1/sources`. |
| `HTTP_ERROR` | Relay answered with another error status. | The message gives the status, and Relay's code and message when it sent them. |
| `name_taken` | A source with that name exists. | Choose another name, or tick **Replace the token of a saved source** to give that source a new token. |
| `source_not_found` | **Replace the token of a saved source** is ticked, and no source has that name. | Check the name, or untick Replace to save a new source. |
| `not_this_relay_source` | **Replace the token of a saved source** is ticked, but that source wasn't saved by this setup with this address and connection. | Give the address and connection the source reads, or change its credential under **Credentials**. |

## Errors when fetching

Once saved, the source fetches like any URL source, and Relay explains its refusals in its own words, which the source's row shows next to the status, such as "HTTP 401 · UNAUTHORIZED":

- `401 UNAUTHORIZED`: the token was removed from Relay's configuration. Replace the credential's value under **Credentials**.
- `503 NOT_STAGED`: Relay's first fetch of the connection hasn't finished. Fetch the source again in a minute.
- `503` with the connection's error, such as `CONNECT_FAILED`, `AUTH_FAILED` or `QUERY_FAILED`: Relay's first fetch of the database failed, so it has no result to serve. Check Relay's logs and its connection settings. Once a fetch has succeeded, Relay keeps serving that result even when a later fetch fails.
- `503 LICENCE_INACTIVE`: Relay's licence is inactive.

Nothing is imported from a refused fetch. See [Errors](/emdash/pro/relay/#errors) in the Relay docs for every code Relay answers.
