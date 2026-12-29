---
title: Flux Importer Pro for WordPress
description: What Flux Importer Pro adds to the free WordPress importer - files, databases, apps, CMSs and stores as sources, and push updates - under one licence for WordPress and EmDash.
lede: Flux Importer Pro is a paid add-on that gives the free importer more places to read from - file servers, buckets, databases, apps, CMSs and stores. The free importer stays as it is.
sidebar:
  label: Overview
---

Flux Importer Pro is a separate plugin, `flux-importer-pro`, that needs the free Flux Importer installed and active. It has no screens of its own besides its **Licence** screen: its sources are added on the free plugin's **Sources** tab, chosen in the same wizard, scheduled by the same schedules, and rolled back the same way.

:::note
Installing Flux Importer Pro needs a licence key, which comes with each [Flux Importer Pro plan](/pricing/).
:::

Most Pro sources need Flux Importer 1.1.0 or later; FTP, FTPS, SFTP, the database sources and Flux Relay work with 1.0.0. Pro checks what the free plugin can do, and its notice says what is missing. Install the free plugin from [WordPress.org](https://wordpress.org/plugins/flux-importer/) (**Plugins → Add New**, search for Flux Importer); it updates through WordPress as usual. [Install and licence](/wordpress/pro/install/) has the steps.

## What Pro adds

| Source | What it reads |
| --- | --- |
| [FTP, FTPS and SFTP](/wordpress/pro/connectors/) | The newest matching file on a server |
| [S3 and R2](/wordpress/pro/s3/) | The newest matching object in a bucket |
| [MySQL, MariaDB and PostgreSQL](/wordpress/pro/databases/) | A query, directly |
| [Flux Relay](/wordpress/pro/relay/) | SQL Server, MySQL, MariaDB, PostgreSQL or Oracle through a service next to the database |
| [Google Sheets](/wordpress/pro/google-sheets/) | A tab of a spreadsheet |
| [Airtable](/wordpress/pro/airtable/) | A table or view |
| [Notion](/wordpress/pro/notion/) | A data source |
| [GraphQL](/wordpress/pro/graphql/) | A query's results |
| [Contentful](/wordpress/pro/contentful/), [Sanity](/wordpress/pro/sanity/), [Strapi](/wordpress/pro/strapi/), [Ghost](/wordpress/pro/ghost/) | A content type, document type, collection, or posts and pages |
| [WordPress](/wordpress/pro/wordpress/) | Another site's posts, live or from an export file |
| [Shopify](/wordpress/pro/shopify/) | Products, collections, articles or pages |
| [WooCommerce](/wordpress/pro/woocommerce/) | Products or product categories |
| [Oracle](/wordpress/pro/oracle/) | A query, through Flux Relay |
| [Odoo](/wordpress/pro/odoo/) | Published products, blog posts or events |
| [Akeneo](/wordpress/pro/akeneo/) | Products and product models, or categories |
| [HubSpot](/wordpress/pro/hubspot/) | Blog posts, a HubDB table or CRM records |
| [Webflow](/wordpress/pro/webflow/) | The published items of a CMS collection |
| [Drupal](/wordpress/pro/drupal/), [Drupal 7](/wordpress/pro/drupal-7/) | Content, terms or media; Drupal 7 through MySQL |
| [Google Drive](/wordpress/pro/google-drive/), [Dropbox](/wordpress/pro/dropbox/), [OneDrive](/wordpress/pro/onedrive/) | The newest matching file |

Pro also adds [OAuth sign-ins](/wordpress/pro/oauth/), [push updates](/wordpress/pro/push/) from Shopify and WooCommerce, and [presets](/wordpress/pro/feeds/) for RSS, Atom and Google Merchant feeds. A Relay instance doesn't use a licence seat.

The sources run inside the site's PHP. FTP and FTPS need cURL with FTP support; SFTP brings its own library; the database sources need `mysqli`, `pgsql` or `pdo_pgsql`. Plain FTP sends the password and the file in clear text. FTPS always verifies the server's certificate, and SFTP pins the server's host key the first time it connects.

## Outbound connections

Every source connects from your server, to the service's API or to the address you enter, and the licence check goes to `licences.fluximporter.com`. A site with `WP_HTTP_BLOCK_EXTERNAL` must list the hosts it uses in `WP_ACCESSIBLE_HOSTS`.

## How it differs from Pro on EmDash

- **SQL Server and Oracle** run through Flux Relay on WordPress; EmDash on Node connects to them directly.
- **Push** has its own screen, **Flux Importer → Push**.
- **FTP and FTPS** offer **Passive mode**, on by default, which you can turn off for a server that needs active mode; EmDash connects in passive mode only.
- **The licence** is activated on the **Licence** screen under **Flux Importer**, and **updates** come through WordPress's own Updates screen.
- **The SFTP host key** is shown read-only, and cleared with **Forget**; EmDash also lets you type a fingerprint.

## One licence for WordPress and EmDash

One Flux Importer Pro licence covers both platforms, with shared seats. A production domain uses one seat, whichever platforms activate it, so WordPress and EmDash on the same domain use one. Local, staging and preview hosts use no seat: the [Terms](/terms/#licences-and-plans) list exactly which. Pro for WordPress is GPL-2.0-or-later; your licence key turns on its sources and gets you its updates and support, and a lapsed licence keeps working on the sites already activated. See [Licence](/licence/) and [Pricing](/pricing/) for the tiers: Pro Site, Pro Studio and Pro Agency.

## Guides

- [Install and licence](/wordpress/pro/install/): the plugin's zip, activating your key, seats, checks, updates and removing the key.
- Each source above has its own page: setup, fields, later runs, limits and errors.
- [OAuth sign-ins](/wordpress/pro/oauth/) and [Push updates](/wordpress/pro/push/).
