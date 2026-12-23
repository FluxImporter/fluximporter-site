---
title: Flux Importer Pro for WordPress
description: What Flux Importer Pro adds to the free WordPress importer - FTP, FTPS, SFTP, MySQL, MariaDB and PostgreSQL sources, and SQL Server through Flux Relay - under one licence for WordPress and EmDash.
lede: Flux Importer Pro is a paid add-on that gives the free importer more places to read from - FTP, FTPS and SFTP servers, MySQL, MariaDB and PostgreSQL databases, and SQL Server through Flux Relay. The free importer stays as it is.
sidebar:
  label: Overview
---

Flux Importer Pro is a separate plugin, `flux-importer-pro`, that needs the free Flux Importer installed and active. It has no screens of its own besides its **Licence** screen: its sources are added on the free plugin's **Sources** tab, chosen in the same wizard, scheduled by the same schedules, and rolled back the same way.

:::note
Installing Flux Importer Pro needs a licence key, which comes with each [Flux Importer Pro plan](/pricing/).
:::

The free plugin isn't listed on WordPress.org yet. Until it is, install it from its [GitHub releases](https://github.com/FluxImporter/wordpress/releases); once it's listed, it updates through WordPress as usual. [Install and licence](/wordpress/pro/install/) has the steps.

## What Pro adds

**FTP, FTPS and SFTP sources.** Each downloads the newest file that matches a path or a pattern on the server, byte for byte, and the importer reads it in the format the template names, as it reads an upload. See [FTP, SFTP and databases](/wordpress/pro/connectors/).

**MySQL, MariaDB and PostgreSQL sources.** Each runs a query from the site's PHP and hands the importer its rows as JSON Lines, in one step of the host's time limit. A watermark column can skip the query while nothing changed. See [FTP, SFTP and databases](/wordpress/pro/connectors/#mysql-and-mariadb).

**Databases through Flux Relay.** [Flux Relay](/wordpress/pro/relay/) is a small service you run next to the database. It runs your query on a timetable and serves the rows as JSON Lines over HTTPS; Pro sets the site up to read it as a URL source. SQL Server always goes through Relay, and MySQL or PostgreSQL can when the site can't run the query itself. A Relay instance doesn't use a licence seat.

| Source | On WordPress |
| --- | --- |
| FTP | Direct, from the site's server |
| FTPS (explicit TLS) | Direct |
| SFTP | Direct |
| MySQL, MariaDB | Direct, through `mysqli`, or through Flux Relay |
| PostgreSQL | Direct, through `pgsql` or `pdo_pgsql`, or through Flux Relay |
| SQL Server | Through Flux Relay |

The connectors run inside the site's PHP, in steps that fit the host's time limit, as URL sources do. The file servers need no extension beyond what the free plugin needs (cURL with FTP support for FTP and FTPS; SFTP comes with its own library). MySQL uses `mysqli`, which WordPress uses too, and PostgreSQL needs `pgsql` or `pdo_pgsql`, which many hosts don't load. Plain FTP sends the password and the file in clear text, and the admin says so next to its settings. FTPS always verifies the server's certificate, and SFTP pins the server's host key the first time it connects.

## How it differs from Pro on EmDash

- **SQL Server** runs through Flux Relay on WordPress; EmDash on Node connects to it directly.
- **MySQL and PostgreSQL** run in one step of the host's time limit on WordPress; EmDash has no step limit.
- **FTP and FTPS** offer **Passive mode**, on by default, which you can turn off for a server that needs active mode; EmDash connects in passive mode only.
- **The licence** is activated on the **Licence** screen under **Flux Importer**, and **updates** come through WordPress's own Updates screen.
- **The SFTP host key** is shown read-only, and cleared with **Forget**; EmDash also lets you type a fingerprint.

## One licence for WordPress and EmDash

One Flux Importer Pro licence covers both platforms, with shared seats. A production domain uses one seat, whichever platforms activate it, so WordPress and EmDash on the same domain use one. Local, staging and preview hosts use no seat: the [Terms](/terms/#licences-and-plans) list exactly which. Pro for WordPress is GPL-2.0-or-later; your licence key turns on its sources and gets you its updates and support, and a lapsed licence keeps working on the sites already activated. See [Licence](/licence/) and [Pricing](/pricing/) for the tiers: Pro Site, Pro Studio and Pro Agency.

## Guides

- [Install and licence](/wordpress/pro/install/): the plugin's zip, activating your key, seats, checks, updates and removing the key.
- [FTP, SFTP and databases](/wordpress/pro/connectors/): each connector's settings, choosing the file, host key pinning, TLS, the watermark, limits and errors.
- [Databases through Flux Relay](/wordpress/pro/relay/): when to use it, setting up the source, the public HTTPS address Relay needs, and Relay's errors.
