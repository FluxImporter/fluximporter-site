---
title: HubSpot
description: Publish or sync a HubSpot blog, HubDB table or CRM records into EmDash with Flux Importer Pro - service keys, scopes, settings, records, incremental runs, limits and errors.
lede: The HubSpot source publishes or syncs one of three things from your account into your site - your blog's posts, a HubDB table's published rows, or CRM records. It only reads.
sidebar:
  label: HubSpot
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

:::note
This source is built from HubSpot's API documentation and hasn't yet been run against a live HubSpot account.
:::

| Read | What it needs |
| --- | --- |
| Blog posts (default): every published post of every blog | Content Hub Starter or higher |
| A HubDB table's published rows | Content Hub Professional or higher |
| CRM records of one object type: products, companies or a custom object | Custom objects need Enterprise |

## The key

In HubSpot, make a service key (**Development → Keys → Service keys**) with read scopes only. A legacy private app token works too. There is no OAuth sign-in.

| Read | Scope |
| --- | --- |
| Blog posts, authors and tags | `cms.blogs.blog_posts.read` |
| HubDB rows and tables | `hubdb.rows.read` and `hubdb.tables.read` |
| Products | `crm.objects.products.read` (or `e-commerce`) |
| Companies | `crm.objects.companies.read` |
| Every custom object type | `crm.objects.custom.read`, and `crm.schemas.custom.read` to list them |

Don't give the key HubSpot's older `hubdb` scope: it also lets the key change your tables. Whether a service key offers `hubdb.rows.read` and `hubdb.tables.read` is unconfirmed: HubSpot's HubDB reference accepts them, and its page on scopes doesn't say.

A HubDB table allowed for public access needs no key. Give the **Portal ID** (your account ID) instead and type the table's name or ID.

## Settings

| Setting | Meaning |
| --- | --- |
| Read | Blog posts, a HubDB table or CRM records. |
| Service key or private app token | Not needed for a public HubDB table. |
| Portal ID | HubDB without a key. |
| HubDB table | Name or ID, chosen or typed. |
| Object type | Products, companies, or a custom object's ID or name. Contacts aren't offered: they are personal data with no place on a public site. You can still type `contacts`, which needs the `crm.objects.contacts.read` scope; whatever you map from them can end up public. |
| Properties | CRM only, optional: up to 100 property names separated by commas. Empty reads HubSpot's default properties. |

## What each record holds

**Blog posts:** `_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt`, `name`, `slug`, `url`, `postBody` and `postSummary` (HTML), `featuredImage` with its alt text, `metaDescription`, `htmlTitle`, `blogAuthorId`, `author`, `authorSlug`, `tagIds`, `tags` and `translatedFromId`. No author email address is written. Only `postBody` is read, so content a drag-and-drop layout holds outside it may not arrive.

**HubDB rows:** `_id`, the metadata keys, `path`, `name`, then each column by its name. Rich text is HTML, yes or no values are `true` and `false`, dates are ISO 8601, images and files are imported, and a select gives its option's name. The shape of a file value isn't documented by HubSpot, so it is assumed to match an image's.

**CRM records:** `_id`, the metadata keys, then the properties, as HubSpot gives them.

## Protected posts

Posts with a password, or for members only, are left out. **A post you protect after it was imported stays on your site:** it leaves the source like a deleted post, and the default [missing entries](/emdash/guides/missing-entries/) setting, **Leave them**, keeps the entry public. If your blog protects posts, set it to **Unpublish them**.

## Mapping

"Start from a preset" offers **HubSpot blog posts**. It maps the title, the last part of the post's path as the slug, content, summary, image, author, tags, the old address, the SEO description and the published date. Two posts with the same name in different blogs collide. Every blog of the account is in one source; to import one blog, filter on `url`. Links in the text still point at HubSpot. HubDB and CRM records have no preset.

## Incremental runs

A blog import asks HubSpot for one post updated since the last read, and reads the whole blog at least once every 24 hours, which is when deleted or unpublished posts and renamed authors and tags are picked up. Whether HubSpot marks a scheduled post as updated when it goes live is unconfirmed; if not, it arrives with that daily read. HubDB and CRM imports read everything every time, and import nothing when the output hasn't changed.

## Limits

A fetch has 120 seconds, and requests are 100 ms apart to stay within HubSpot's rate limits. The site's [size limit](/emdash/pro/sources/#time-limits) applies. On Workers Free a fetch fits about 900 blog posts, 48 pages of HubDB rows or 490 CRM records.

## Outbound hosts

`api.hubapi.com`. Images and files are downloaded from the hosts HubSpot serves them from by the importer's media fetch.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the key and its scopes, and your Content Hub tier. |
| `NOT_FOUND` | Check the table or object type. |
| `BAD_CONFIG` | Give a key, or a Portal ID for a public table. |
| `RATE_LIMITED` | Wait. The message says when your account's daily limit is used up. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Try again, or read fewer records. |
