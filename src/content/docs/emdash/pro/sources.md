---
title: Pro sources on Node and Workers
description: What the Flux Importer Pro API sources for EmDash share - how to add one, Cloudflare Workers limits, timeouts, change detection, outbound hosts and error codes.
lede: Google Sheets, Airtable, S3 and R2, GraphQL, Notion, Contentful, Sanity, Strapi, Ghost, WordPress, WooCommerce, Shopify, Odoo, Akeneo, Webflow, Drupal, HubSpot, Google Drive, Dropbox and OneDrive sources run on your own site, on Node and on Cloudflare Workers. This page is what they share.
sidebar:
  label: Node, Workers and limits
tableOfContents:
  maxHeadingLevel: 2
---

These sources need Flux Importer Pro 1.1.0 or later; Odoo, Akeneo, Webflow, Drupal, HubSpot and the three drives need 1.2.0. They use only HTTPS, so they run on your own site on Node and on Workers, without [Flux Relay](/emdash/pro/relay/). Each one checks the [licence](/emdash/pro/licence/) before it connects.

| Source | What it reads |
| --- | --- |
| [Google Sheets](/emdash/pro/google-sheets/) | One tab of a spreadsheet |
| [Airtable](/emdash/pro/airtable/) | A table, or one view of it |
| [S3 and R2](/emdash/pro/s3/) | The newest file that matches a key or pattern |
| [GraphQL](/emdash/pro/graphql/) | The records of a query |
| [Notion](/emdash/pro/notion/) | The pages of a data source |
| [Contentful](/emdash/pro/contentful/), [Sanity](/emdash/pro/sanity/), [Strapi](/emdash/pro/strapi/), [Ghost](/emdash/pro/ghost/) | One content type, document type, collection, or posts or pages |
| [WordPress](/emdash/pro/wordpress/) | One post type, from the REST API or an export file |
| [WooCommerce](/emdash/pro/woocommerce/) | Products or product categories |
| [Shopify](/emdash/pro/shopify/) | Products, collections, blog articles or pages |
| [Odoo](/emdash/pro/odoo/) | Published products, blog posts or events |
| [Akeneo](/emdash/pro/akeneo/) | Products and product models, or categories |
| [Webflow](/emdash/pro/webflow/) | The published items of a CMS collection |
| [Drupal](/emdash/pro/drupal/) | Published content, terms or media of one type |
| [HubSpot](/emdash/pro/hubspot/) | Blog posts, a HubDB table or CRM records |
| [Google Drive](/emdash/pro/google-drive/), [Dropbox](/emdash/pro/dropbox/), [OneDrive](/emdash/pro/onedrive/) | The newest file that matches a path or pattern |

## Add a source

On the **Sources** tab, choose **Add a source**, pick a **Kind**, fill in its settings and save. Passwords, tokens and keys are stored as [credentials](/emdash/guides/url-sources/#header-or-secret), encrypted with `EMDASH_ENCRYPTION_KEY`, and are never shown again. Where a setting is a list to pick from, fill in the fields above it first.

Every source but S3 and R2 and the three drives gives the importer JSON Lines, one record per line, and the wizard sets that format. S3 and the drives give the file as it is, in the format you choose.

## Changes and schedules

A [schedule](/emdash/guides/schedules/) imports nothing when the source hasn't changed. Each source's page says how it finds that out. **Fetch now** and **Run now** follow the same rules, so they don't force a full read; only a request to the [sources API](/emdash/reference/api/sources/) with `force` does.

Records that are gone from the source follow the template's [missing entries](/emdash/guides/missing-entries/) setting, which leaves them alone by default.

## Time limits

A request has 15 seconds to connect. A whole fetch has 120 seconds, or 240 seconds for Notion, WordPress, WooCommerce, Shopify and Webflow. Waits for a service's rate limit count too. A fetch that runs out fails with `TIMEOUT`, and nothing partial is imported.

The size limit is the site's `maxSourceBytes`, 50 MiB by default.

## On Cloudflare Workers

**Size.** A Worker has 128 MB of memory, so every source but S3 and R2 and the drives is capped at 32 MiB, or the site's limit when that is lower. A larger result fails with `TOO_LARGE`. S3 and R2 and the drives stream the file to storage and keep the site's limit.

**Requests.** The Free plan allows 50 subrequests per fetch and the Paid plan 10,000. Media downloads happen later, in the import, and don't count. For a host you type (S3, GraphQL, Strapi, Ghost, WordPress, WooCommerce, Odoo, Akeneo, Drupal), looking up its address takes 2 of them. Checking the licence, at most once every 7 days, takes 1, and refreshing a sign-in's token up to 3. A fetch past the limit fails with `CONNECT_FAILED`.

| Source | About this much fits in one fetch on the Free plan |
| --- | --- |
| Airtable | 4,700 records |
| GraphQL | 45 pages of results |
| Notion | 4,800 pages without content; with content, at most 47, fewer with nested blocks |
| Contentful | 4,500 entries |
| Strapi, Ghost | 4,600 entries or posts |
| Sanity | 11,500 documents, or 7,500 with translations |
| WordPress (REST API) | 4,200 posts |
| WooCommerce | 4,500 simple products, or 45 variable ones |
| Shopify | 240 simple products on a first or daily full read |
| Odoo | 3,800 products without categories, gallery images or variant attributes |
| Akeneo | 3,800 products and product models |
| Webflow | 4,600 items |
| Drupal | 2,200 items |
| HubSpot | 900 blog posts, 48 pages of HubDB rows or 490 CRM records |

For more, use the Paid plan.

**CPU time** also counts, and grows with the amount read. The Free plan allows 10 ms per request, so large sources need the Paid plan. Reading a 50 MiB WordPress export took about 2 seconds on a local Workers dev site.

Keep the Cloudflare adapter's default prerendering in workerd. Flux Importer Pro doesn't support `prerenderEnvironment: "node"`.

## Outbound hosts

Flux Importer Pro runs as the importer's own plugin, which declares `network:request:unrestricted`, so EmDash can't list the hosts it calls. These are the hosts.

| Host | Used by |
| --- | --- |
| `sheets.googleapis.com`, `www.googleapis.com` | Google Sheets (cells and pickers; Drive's modified time) |
| `oauth2.googleapis.com` | Google Sheets with a service account, and Google sign-ins |
| `accounts.google.com` | Google sign-in consent page, in your browser only |
| `api.airtable.com` | Airtable |
| `api.notion.com` | Notion |
| `cdn.contentful.com`, `cdn.eu.contentful.com`, `preview.contentful.com`, `preview.eu.contentful.com` | Contentful, one of them by region and API |
| `<project ID>.api.sanity.io` | Sanity |
| `<shop>.myshopify.com` | Shopify, and Shopify credentials |
| The S3 endpoint, GraphQL URL, Strapi URL, Ghost admin URL, WordPress site or WooCommerce store you enter | That source |
| The Odoo, Akeneo or Drupal address you enter | That source, and its media |
| `api.webflow.com`, `api.eu.webflow.com` | Webflow, one by region |
| `api.hubapi.com` | HubSpot |
| `www.googleapis.com`, `oauth2.googleapis.com`, and a redirect Google names | Google Drive |
| `api.dropboxapi.com`, `content.dropboxapi.com` | Dropbox |
| `graph.microsoft.com`, and the download host it names | OneDrive and SharePoint |
| The token URL you enter | [Other OAuth 2.0 providers](/emdash/pro/oauth/) |

A host you type, and a download address a service names, go through the same check as a [URL source](/emdash/guides/url-sources/): public addresses only, and private ones only in development with `allowPrivateNetwork`. Google Drive follows one redirect for a download, without the token. No other source follows a redirect.

Images and files are downloaded by the importer's own media fetch, from hosts such as Airtable's, Notion's, Contentful's, Sanity's and Shopify's file servers, or your CMS or store's uploads.

## Errors

A failed fetch stages nothing and keeps the last good one. The source shows the code and a message.

| Code | What to do |
| --- | --- |
| `BAD_CONFIG` | Fix the setting the message names. |
| `AUTH_FAILED` | Check the token, key or sign-in, and what it is allowed to read. |
| `NOT_FOUND` | Check the ID, name or address, and that it is shared with the token. |
| `CONNECT_FAILED` | Check the address. When the message says it redirects, enter the address it names. Otherwise try again. |
| `TOO_LARGE` | Narrow what the source reads, or raise the site's limit (not past 32 MiB on Workers). |
| `TIMEOUT` | Narrow what the source reads. |
| `RATE_LIMITED` | Wait, then run it less often. |
| `QUERY_FAILED` | Fix the query (GraphQL, Shopify), following the message. |
| `CREDENTIAL_MISSING` | The stored credential was deleted. Choose another. |
| `LICENCE_…`, `NOT_ACTIVATED`, `SITE_LIMIT` | See the [licence errors](/emdash/pro/licence/#when-a-source-refuses-to-fetch). |
