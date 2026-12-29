---
title: HubSpot
description: Publish or sync a HubSpot blog, HubDB table or CRM records into WordPress with Flux Importer Pro - service keys, scopes, fields, records, later runs, limits and errors.
lede: The HubSpot source publishes or syncs your blog's posts, a HubDB table's published rows or CRM records into WordPress. It only reads.
sidebar:
  label: HubSpot
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

:::note
This source is built from HubSpot's API documentation and hasn't yet been run against a live HubSpot account.
:::

The blog needs Content Hub Starter or higher, HubDB needs Professional or higher, and custom objects need Enterprise.

## The key

Make a service key (**Development → Keys → Service keys**), or use a legacy private app token, with read scopes only.

| Read | Scope |
| --- | --- |
| Blog posts, authors and tags | `cms.blogs.blog_posts.read` |
| HubDB rows and tables | `hubdb.rows.read` and `hubdb.tables.read` |
| Products | `crm.objects.products.read` |
| Companies | `crm.objects.companies.read` |
| Every custom object type | `crm.objects.custom.read`, and `crm.schemas.custom.read` to list them |

Don't give the key HubSpot's older `hubdb` scope: it also lets the key change your tables. Whether a service key offers `hubdb.rows.read` and `hubdb.tables.read` is unconfirmed.

A HubDB table allowed for public access needs no key: give the **Portal ID** (your account ID) and type the table's name or ID.

## Fields

| Field | Meaning |
| --- | --- |
| What to read | **Blog posts** (default), **A HubDB table** or **CRM records**. |
| Service key or private app token | Stored encrypted as a credential. |
| Portal ID | HubDB without a key. |
| HubDB table | Chosen or typed. |
| CRM object type | Products, companies, or a custom object. Contacts aren't offered: they are personal data with no place on a public site. You can still type `contacts`, which needs the `crm.objects.contacts.read` scope; whatever you map from them can end up public. |
| CRM properties | Optional, up to 100 names separated by commas. |

## Records

**Blog posts** hold `name`, `slug`, `url`, `postBody` and `postSummary` as HTML, `featuredImage`, `metaDescription`, `htmlTitle`, `author`, `tags` and `translatedFromId`, with the usual `_id`, `_type`, `_locale` and dates. No author e-mail is written. Only `postBody` is read, so content a drag-and-drop layout holds outside it may not arrive.

**HubDB rows** hold `path`, `name` and each column by its name. **CRM records** hold the properties. The shape of a HubDB file value isn't documented by HubSpot, so it is assumed to match an image's.

The **HubSpot blog posts** preset maps the title, content, excerpt, featured image, author, tags, old address, SEO description and date, and takes the last part of each post's path as the slug. Two posts with the same name in different blogs collide.

## Protected posts

Password-protected and members-only posts aren't imported. **A post you protect after it was imported stays published:** to WordPress it is just missing from the source, and missing entries are left as they are by default. If your blog protects posts, set the template's **Missing from the feed** option to **Unpublish them**.

## Later runs

A blog run asks for one post updated since the last read, and reads the whole blog at least once a day, which picks up deletions and renamed authors and tags. Whether a scheduled post going live counts as updated is unconfirmed. HubDB and CRM runs read everything, and import nothing when nothing changed.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| `AUTH_FAILED` | Check the key, its scopes and your Content Hub tier. |
| `NOT_FOUND` | Check the table or object type. |
| `BAD_CONFIG` | Give a key, or a Portal ID for a public table. |
| "HubSpot's daily API limit for this account is used up" (`RATE_LIMITED`) | Wait until it resets. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Schedule less often, or read fewer records. |
