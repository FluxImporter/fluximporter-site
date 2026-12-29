---
title: Flux Relay
description: Run Flux Relay next to your file server or database so an EmDash site on Workers imports from it over HTTPS - docker run, the configuration reference, TLS, the API, the licence and SFTP host keys.
lede: Flux Relay is a small service you run next to a file server or database. It makes the FTP, FTPS, SFTP, SQL Server, MySQL, MariaDB, PostgreSQL or Oracle connection on a schedule and serves the result over HTTPS, and your site imports it as a URL source.
sidebar:
  label: Flux Relay
tableOfContents:
  maxHeadingLevel: 2
---

Pro has no direct connectors on Cloudflare Workers, so Relay does that part: it runs the [connectors](/emdash/pro/connectors/) with their own settings, keeps each connection's latest file, and serves it with a Bearer token. The site imports it as an ordinary [URL source](/emdash/guides/url-sources/), and WordPress sites can read it the same way. For a worked example on Workers, see [Import from a private database or file server into EmDash on Cloudflare Workers](/guides/import-private-database-file-server-into-emdash-on-cloudflare-workers/).

Relay is under the Flux Importer Pro licence and needs a key, but **a Relay instance doesn't use one of your licence's production sites**. MySQL, MariaDB and PostgreSQL connections need Relay 1.1.0 or later. Oracle connections need the Relay release that ships with Flux Importer Pro 1.2.0.

## Run it

Relay reads its configuration from `/config/relay.json` and keeps its state in `/data`. Keep `/data` on a volume, so staged files, pinned SFTP host keys and the last licence check survive a restart.

```sh
docker run -d --name relay --restart unless-stopped \
  -p 8443:8443 \
  -v /srv/relay/relay.json:/config/relay.json:ro \
  -v /srv/relay/tls:/config/tls:ro \
  -v relay-data:/data \
  -e FLUX_LICENCE_KEY -e RELAY_TOKEN -e FTP_PASSWORD -e SHOP_DB_PASSWORD -e CMS_PG_PASSWORD \
  ghcr.io/fluximporter/relay:1
```

Or with Docker Compose:

```yaml title="compose.yaml"
services:
  relay:
    image: ghcr.io/fluximporter/relay:1
    restart: unless-stopped
    ports: ["8443:8443"]
    volumes:
      - ./relay.json:/config/relay.json:ro
      - ./tls:/config/tls:ro
      - relay-data:/data
    env_file: relay.env # FLUX_LICENCE_KEY, RELAY_TOKEN, FTP_PASSWORD, …
volumes:
  relay-data:
```

The image runs Node 22 on `linux/amd64` and `linux/arm64`, as the non-root user `node` (UID 1000, GID 1000). It must be able to read `relay.json` and the TLS files and to write `/data`: a named volume is already right, and a bind-mounted directory needs `sudo chown -R 1000:1000 /srv/relay/data`. A file Relay can't read stops it at start with `EACCES` in its log.

The image's tags are the exact version, the major version (`1`) and `latest`. `1` follows fixes and features within the major version.

## A configuration file

A complete example, with an FTP file, an SFTP file, a SQL Server query and a PostgreSQL query with a watermark:

```json title="relay.json"
{
  "licenceKey": { "env": "FLUX_LICENCE_KEY" },
  "publicHost": "relay.example.com",
  "tokens": [{ "env": "RELAY_TOKEN" }],
  "listen": { "port": 8443 },
  "tls": { "cert": "/config/tls/fullchain.pem", "key": "/config/tls/privkey.pem" },
  "refreshMinutes": 60,
  "connections": {
    "products": {
      "kind": "ftp",
      "host": "files.example.com",
      "user": "feeds",
      "password": { "env": "FTP_PASSWORD" },
      "path": "/exports/products-*.csv"
    },
    "stock": {
      "kind": "sftp",
      "host": "sftp.example.com",
      "user": "feeds",
      "privateKey": { "env": "SFTP_KEY" },
      "path": "outgoing/stock_*.jsonl",
      "refreshMinutes": 15
    },
    "orders": {
      "kind": "sqlserver",
      "host": "db.example.com",
      "database": "shop",
      "user": "flux_reader",
      "password": { "env": "SHOP_DB_PASSWORD" },
      "query": "SELECT sku, name, price, updated_at FROM dbo.products WHERE active = 1"
    },
    "articles": {
      "kind": "postgres",
      "host": "pg.internal",
      "database": "cms",
      "user": "flux_reader",
      "password": { "env": "CMS_PG_PASSWORD" },
      "query": "SELECT id, title, body, updated_at FROM articles WHERE published",
      "watermark": "updated_at",
      "refreshMinutes": 15
    }
  }
}
```

Relay checks the whole file at start and exits with a list of every problem, each named by its path (`tokens[0]`, `connections.orders`), never with a value.

## Configuration reference

| Setting | Type | Default | Meaning |
| --- | --- | --- | --- |
| `licenceKey` | secret | required | Your Flux Importer Pro licence key. |
| `publicHost` | string | required | The host name sites reach Relay at, such as `relay.example.com`, in ASCII (punycode for a Unicode name), without scheme, port or path. The licence is activated for this host. |
| `tokens` | list of secrets | required | The Bearer tokens sites send. Each is 43 to 512 characters of `A-Z a-z 0-9 _ -`. Several tokens let you rotate one without downtime. |
| `listen` | `{ "host", "port" }` | `0.0.0.0`, `8080` | The address and port Relay listens on. |
| `tls` | `{ "cert", "key" }` | none | Paths of a PEM certificate, with its chain, and its private key. Relay then serves HTTPS itself. |
| `behindProxy` | boolean | `false` | `true` when a reverse proxy in front of Relay serves HTTPS. |
| `dataDir` | string | `/data` | Where Relay keeps its files. |
| `maxBytes` | integer | `52428800` (50 MiB) | The largest file or query result Relay stages. A larger one fails with `TOO_LARGE`. |
| `refreshMinutes` | integer, 1 to 1440 | `60` | How often each connection is fetched. |
| `connections` | object | required | The connections, by name. |

Make a token with:

```sh
openssl rand -base64 32 | tr '+/' '-_' | tr -d '='
```

### Connections

Each key of `connections` is the connection's name, used in its URL: 1 to 64 characters of `a-z`, `0-9`, `_` and `-`, starting with a letter or a digit. Each value is a connector's configuration from [Connectors](/emdash/pro/connectors/), with these differences:

- `kind` is `ftp`, `ftps`, `sftp`, `sqlserver`, `mysql` (MySQL and MariaDB), `postgres` or `oracle`.
- The other settings are JSON keys with the connector's setting names in camel case: `host`, `port`, `user`, `path`, `database`, `query`, `encrypt`, `trustServerCertificate`, `pageSize`, `ca`, `watermark` and `hostKey`.
- The secrets (`password`, `privateKey`, `passphrase`) sit next to them, written as in [Secrets](#secrets).
- A connection may set its own `refreshMinutes`, which overrides the top-level one.

FTP and FTPS run in passive mode only. Connector hosts may be private or loopback addresses.

### Databases

The `sqlserver`, `mysql`, `postgres` and `oracle` connections take the settings, defaults and TLS rules of their [connectors](/emdash/pro/connectors/#sql-server) ([Oracle](/emdash/pro/oracle/)), and stage the query's rows as JSON Lines, written exactly as on a site that connects directly. Give each one a [login that can only read](/emdash/pro/connectors/#a-login-that-can-only-read), allowed from Relay's address. A query has 15 seconds to connect and log in and 120 seconds in all, and MySQL, MariaDB and PostgreSQL are given the time left as the server's own limit. Oracle has no such limit: Relay limits each round trip to the time left, on its own side only.

```json
"catalogue": {
  "kind": "mysql",
  "host": "mysql.internal",
  "database": "shop",
  "user": "flux_reader",
  "password": { "env": "SHOP_MYSQL_PASSWORD" },
  "query": "SELECT sku, name, price, updated_at FROM products WHERE active = 1",
  "watermark": "updated_at"
}
```

A `watermark` works as on a site ([The watermark](/emdash/pro/connectors/#the-watermark)): before each fetch Relay checks the row count and the column's highest value, and when both are unchanged, and the query has already run a tick after they were first seen, it keeps the staged file and moves `Flux-Fetched-At`. Relay has no forced fetch: `POST …/refresh` runs the check as a scheduled fetch does. When a connection serves stale rows, change one of its settings that doesn't change the result, such as `pageSize`, and restart Relay: the next fetch then runs the query.

Relay passes a PostgreSQL connection's settings itself, so `PG*` environment variables in its container don't change it. Relay is tested against MySQL 8.4, MariaDB 11.4, PostgreSQL 16 SQL Server 2022 and Oracle Database Free 23.

For **Oracle**, `database` is the service name, and `port` defaults to `2484` with `encrypt` on (Oracle's TLS listener) and `1521` with it off. The query has no semicolon at the end. For a private or self-signed CA, mount its PEM file into the container and set `NODE_EXTRA_CA_CERTS`, which adds it for every TLS connection Relay makes. Run Relay with `TZ=UTC`, and select any column that can hold a year before 100 with `TO_CHAR`: Oracle's years 0001 to 0099 otherwise read as 1901 to 1999. See [Oracle](/emdash/pro/oracle/#dates).

### Secrets

`licenceKey`, each token, and each connection's `password`, `privateKey` and `passphrase` are written either inline as a string, or as `{ "env": "NAME" }`, read from the environment variable `NAME`. Prefer the environment for anything you don't want in the file. A private key written inline in JSON needs its line breaks as `\n`. Relay never logs a secret and never returns one in an answer.

## TLS, or a proxy

Sites read Relay over HTTPS, and EmDash refuses private and loopback addresses for URL sources in production, so Relay needs a **public host name with a certificate**. Plain HTTP is for `localhost` only: without `tls`, Relay refuses to start on a non-loopback `listen.host` unless `behindProxy` is `true`.

- **Relay's own certificate.** Set `tls` to the certificate and key files, mounted read-only. Relay reads them at start, so restart it after renewing them. The key must be readable by UID 1000. Let's Encrypt keeps `privkey.pem` readable by root only, so mounting `/etc/letsencrypt/live/…` directly fails with `EACCES`. Copy the files for Relay in a certbot deploy hook:

  ```sh title="/etc/letsencrypt/renewal-hooks/deploy/relay.sh"
  install -o 1000 -g 1000 -m 600 "$RENEWED_LINEAGE/privkey.pem" /srv/relay/tls/privkey.pem
  install -o 1000 -g 1000 -m 644 "$RENEWED_LINEAGE/fullchain.pem" /srv/relay/tls/fullchain.pem
  docker restart relay
  ```

- **A reverse proxy** (Caddy, nginx, Traefik, a Cloudflare Tunnel) that serves HTTPS and forwards to Relay over HTTP. Set `behindProxy: true` and don't publish Relay's port anywhere else. This avoids handling the key at all.

## Read it from EmDash

On the site's **Sources** tab:

1. Add a credential of the kind **Sent as a header**: header `Authorization`, value `Bearer <token>`, where the token is one of Relay's `tokens`. See [Credentials](/emdash/guides/url-sources/#header-or-secret).
2. Add a URL source with the address `https://<publicHost>/v1/sources/<name>` (the connection's name) and that credential.
3. In the wizard, choose the saved source. The template's `source.format` decides how the file is read, as for any source: `jsonl` for a database connection. The `Content-Type` Relay sends is informational.

The URL source's conditional requests, size limit and timeouts apply unchanged. When Relay refuses, EmDash shows Relay's `code` and `message`, such as `HTTP 401 · UNAUTHORIZED`, and imports nothing. See [The server's own error](/emdash/guides/url-sources/#the-servers-own-error).

A WordPress site reads the same address with the same header, as a URL source that Flux Importer Pro sets up for you: see [Databases through Flux Relay](/wordpress/pro/relay/).

## How Relay works

Relay never makes a request wait on an upstream fetch. It fetches each connection at start and then every `refreshMinutes` minutes, and keeps the result as a staged file. A successful fetch replaces it, an unchanged one keeps it, and a failed one keeps the last file and records the failure's code. `GET` and `HEAD` only read the staged file, so they answer at once, well inside EmDash's 15 second wait for response headers.

## The API

Every route except `/health` needs `Authorization: Bearer <token>`. A missing or wrong token gets `401` with `WWW-Authenticate: Bearer` and the code `UNAUTHORIZED`. Tokens are compared in constant time.

| Route | Answer |
| --- | --- |
| `GET /health` | No token. `200` with `{ "status": "ok", "version": "1.0.0" }`. While the licence is inactive, `503 LICENCE_INACTIVE`. |
| `GET /v1/sources/<name>` | The connection's last staged file, at once, with `200` and its bytes. |
| `HEAD /v1/sources/<name>` | The same status and headers, without the body. |
| `POST /v1/sources/<name>/refresh` | Starts a fetch now, with no body. `202` with `{ "status": "started" }`, or `{ "status": "running" }` when one is already running. |

A staged file comes with these headers:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/jsonl` for a database connection. For a file, by its extension (`text/csv`, `application/json`, `application/jsonl`, `application/xml` or the spreadsheet type), else `application/octet-stream`. |
| `Content-Length` | The byte count. |
| `Content-Disposition` | `attachment; filename="<file name>"`, `query.jsonl` for a database connection. |
| `ETag` | The SHA-256 of the body in quotes, a strong ETag. |
| `Last-Modified` | The file's modification time, for file connectors that know it. |
| `Flux-Fetched-At` | When the file was last fetched or confirmed unchanged, ISO 8601 in UTC. |
| `Flux-Last-Error` | The code of the latest fetch, when it failed and the file is older. |
| `Accept-Ranges` | `bytes` |
| `Cache-Control` | `no-store` |

- **`If-None-Match`** equal to the `ETag` gets `304` with no body. `If-Modified-Since` is ignored.
- **`Range`** with one range (`bytes=<first>-<last>`, `bytes=<first>-` or `bytes=-<suffix>`) gets `206` with `Content-Range`. A range starting at or past the end gets `416 RANGE_NOT_SATISFIABLE`. Several ranges, or one Relay can't parse, are ignored.
- **`If-Range`** equal to the `ETag` lets `Range` apply. Any other value gets the whole file.
- **Before the first fetch** has finished, there is no staged file: the answer is `503 NOT_STAGED` with `Retry-After: 30`. When the first fetch failed, it is that failure's status and code.

### Errors

Errors are JSON, with `Content-Type: application/json`:

```json
{ "error": { "code": "NOT_FOUND", "message": "No file matches /exports/products-*.csv on files.example.com:21" } }
```

| Code | Status |
| --- | --- |
| `UNAUTHORIZED` | 401 |
| `UNKNOWN_SOURCE`, a connection name Relay doesn't have | 404 |
| `NOT_FOUND`, the connector's: no file | 404 |
| `ROUTE_NOT_FOUND`, a path Relay doesn't have | 404 |
| `METHOD_NOT_ALLOWED`, with an `Allow` header | 405 |
| `RANGE_NOT_SATISFIABLE` | 416 |
| `TOO_LARGE` | 413 |
| `CONNECT_FAILED`, `AUTH_FAILED`, `QUERY_FAILED`, `TIMEOUT` | 503 |
| `NOT_STAGED` | 503 |
| `LICENCE_INACTIVE` | 503 |
| `INTERNAL` | 500 |

A failed upstream fetch is `503`, never `502` or `504`: Cloudflare replaces those with its own page, which would hide the code and message. Go by the body's `code`; the status only says to try again later. An SFTP private key that can't be read at fetch time is served as `CONNECT_FAILED`. A `HEAD` error has the status and no body. The connector codes are explained under [Errors](/emdash/pro/connectors/#errors).

## Licence

At start Relay activates its licence key for `publicHost` with the platform `relay`, which never uses a seat, then checks it. It exits with a non-zero status and a log line naming the reason when the licence is inactive: an unknown or refunded key, a licence that lapsed before this Relay was activated, or a key whose updates ended before the image was released. For that last case, run an image released before then, or renew.

While it runs, Relay checks the licence once a day.

- A **lapsed** licence keeps an activated Relay working.
- When the licence service can't be reached, Relay keeps working for **30 days** after the last successful check, then counts the licence as inactive.
- When a check finds the licence inactive, Relay stops serving and fetching: `/health` and the `/v1/sources` routes answer `503 LICENCE_INACTIVE`. It checks again every hour, and an active answer resumes both.

The last check is kept in `<dataDir>/licence.json`, without the key. The `/health` answer doesn't say why the licence is inactive, because it needs no token. The reason is in Relay's log.

### Moving the key to another Relay

Release it from this one with the `deactivate` command, with the same configuration and data volume:

```sh
docker stop relay
docker run --rm -v /srv/relay/relay.json:/config/relay.json:ro -v relay-data:/data \
  -e FLUX_LICENCE_KEY ghcr.io/fluximporter/relay:1 deactivate
```

With Compose, `docker compose run --rm relay deactivate`. A lapsed licence can't be deactivated, because it couldn't be activated again.

## SFTP host keys

Relay pins an SFTP server's host key the way the [connector does](/emdash/pro/connectors/#host-key-pinning), in `<dataDir>/pins.json`, and refuses a different key afterwards with `CONNECT_FAILED`, naming both fingerprints. When a server was rekeyed on purpose, clear the pin with `forget-host-key`. Relay can keep running:

```sh
docker compose exec relay node /app/relay.cjs forget-host-key stock
# or, with Relay stopped: docker compose run --rm relay forget-host-key stock
```

Relay reads `pins.json` again before each SFTP fetch, so the next fetch of that connection pins the key the server offers now. To fetch at once, `POST /v1/sources/stock/refresh`. You can instead set the connection's `hostKey` to the fingerprint `ssh-keygen -lf` prints (`SHA256:…`): a configured `hostKey` is never stored in `pins.json`.

If `pins.json` exists but Relay can't read it, or it isn't valid JSON, every SFTP connection without a `hostKey` fails with `CONNECT_FAILED` naming the file, and `forget-host-key` exits with status 1. Relay never connects without the pins and never writes over the file. Fix it, or remove it to pin every key again.

## The data directory and commands

| Path in `dataDir` | Contents |
| --- | --- |
| `staged/<name>/<sha256>` | The connection's staged file. |
| `staged/<name>/meta.json` | Its name, type, size, hash, fetch time and last error. |
| `pins.json` | Pinned SFTP host keys, by connection. |
| `licence.json` | The last licence check. |

Every file is written to a temporary file and renamed, so a crash never leaves a partial one.

| Command | Does |
| --- | --- |
| `serve` | The default: runs Relay. |
| `deactivate` | Releases the licence key from this Relay. |
| `forget-host-key <name>` | Clears an SFTP connection's pinned host key. |
| `healthcheck` | Exits 0 when `/health` answers `200`. The image's `HEALTHCHECK` runs it. |
