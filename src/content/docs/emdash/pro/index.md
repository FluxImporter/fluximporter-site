---
title: Flux Importer Pro
description: What Flux Importer Pro adds to the free EmDash importer - file server, database, service, CMS and store sources, and Flux Relay for FTP, SFTP and database sources on Cloudflare Workers - under one licence for EmDash and WordPress.
lede: Flux Importer Pro adds file server, database, service, CMS and store sources to the importer, and Flux Relay for sites that have no direct connector, such as EmDash on Cloudflare Workers. The free importer stays free.
sidebar:
  label: Flux Importer Pro
---

Flux Importer Pro is a paid add-on to the free Flux Importer. Pro gives the importer more places to read from; the free importer stays as it is.

:::note
Installing Flux Importer Pro needs a licence key, which comes with each [Flux Importer Pro plan](/pricing/).
:::

## What Pro adds

**Connectors.** A connector fetches one file for the importer, and the importer's readers parse it, so a template works with a connector as it does with any other source.

- **FTP, FTPS and SFTP** download the newest file that matches a path or a glob, byte for byte, and the importer reads it in the format you choose.
- **SQL Server, MySQL, MariaDB, PostgreSQL and [Oracle](/emdash/pro/oracle/)** run a query and hand the importer its rows as JSON Lines. A watermark column can skip the query while nothing changed.

**Flux Relay.** Pro has no direct FTP, SFTP or database connectors on Cloudflare Workers, because SFTP and FTPS weren't reliable there in our tests. Flux Relay is a small service you run next to the file server or database. It makes the connection and the site reads the result over HTTPS, as a URL source with a credential. A Relay instance doesn't use one of your licence's production sites.

| Connector | EmDash on Node | EmDash on Cloudflare Workers |
| --- | --- | --- |
| FTP | Direct | Via Flux Relay |
| FTPS (explicit) | Direct | Via Flux Relay |
| SFTP | Direct | Via Flux Relay |
| SQL Server | Direct | Via Flux Relay |
| MySQL, MariaDB | Direct | Via Flux Relay |
| PostgreSQL | Direct | Via Flux Relay |
| Oracle | Direct | Via Flux Relay |

Implicit FTPS (port 990) isn't supported. On EmDash and in Relay, FTP and FTPS connect in passive mode only. Plain FTP sends the password and the file in clear text, and the admin says so next to its settings. FTPS always verifies the server's certificate, and SFTP pins the server's host key the first time it connects and refuses a different key afterwards.

**Sources over HTTPS.** From version 1.1.0, Pro also reads these services directly, on Node and on Workers, without Relay:

- **Data:** [Google Sheets](/emdash/pro/google-sheets/), [Airtable](/emdash/pro/airtable/), [S3 and R2](/emdash/pro/s3/), [GraphQL](/emdash/pro/graphql/) and [Notion](/emdash/pro/notion/).
- **Moving a CMS:** [WordPress](/emdash/pro/wordpress/), [Contentful](/emdash/pro/contentful/), [Sanity](/emdash/pro/sanity/), [Strapi](/emdash/pro/strapi/) and [Ghost](/emdash/pro/ghost/).
- **Stores:** [Shopify](/emdash/pro/shopify/) and [WooCommerce](/emdash/pro/woocommerce/), with [push changes](/emdash/pro/push/).

From version 1.2.0 it also reads:

- **Business systems:** [Odoo](/emdash/pro/odoo/), [Akeneo](/emdash/pro/akeneo/) and [HubSpot](/emdash/pro/hubspot/).
- **More CMSs:** [Webflow](/emdash/pro/webflow/), [Drupal](/emdash/pro/drupal/) and, through MySQL, [Drupal 7](/emdash/pro/drupal-7/).
- **Cloud drives:** [Google Drive](/emdash/pro/google-drive/), [Dropbox](/emdash/pro/dropbox/) and [OneDrive](/emdash/pro/onedrive/).

It also adds [OAuth 2.0 sign-in](/emdash/pro/oauth/) and [presets for RSS, Atom and Google Merchant feeds](/emdash/pro/feeds/).

## One licence for EmDash and WordPress

One Flux Importer Pro licence covers both platforms, with shared seats. A production domain uses one seat, whichever platforms activate it, so EmDash and WordPress on the same domain use one. Local, staging and preview hosts that don't count as production sites use no seat: the [Terms](/terms/#licences-and-plans) list exactly which. See [Licence](/licence/) for the licence and [Pricing](/pricing/) for the tiers: Pro Site, Pro Studio and Pro Agency.

## Guides

- [Install](/emdash/pro/install/): the `.npmrc` line, your key locally and in CI, and the two calls in `astro.config.mjs`.
- [Licence](/emdash/pro/licence/): activating a key, seats, how the site checks it, offline use and what a lapsed licence keeps.
- [Connectors](/emdash/pro/connectors/): each connector's settings, host key pinning, TLS, read-only logins, the watermark, limits and errors.
- [Flux Relay](/emdash/pro/relay/): running Relay, its configuration and API, and reading it from a site on Workers.
- [Node, Workers and limits](/emdash/pro/sources/): what the HTTPS sources share, their Workers capacity, outbound hosts and errors.

Step by step, with a working example:

- [Import files from SFTP or FTP into EmDash on a schedule](/guides/import-sftp-ftp-files-into-emdash/)
- [Import a SQL Server database into EmDash](/guides/import-sql-server-into-emdash/)
- [Import from a private database or file server into EmDash on Cloudflare Workers](/guides/import-private-database-file-server-into-emdash-on-cloudflare-workers/)
