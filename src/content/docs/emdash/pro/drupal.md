---
title: Drupal
description: Move Drupal content to EmDash with Flux Importer Pro - JSON:API, signing in, private files, records, mapping, incremental runs, limits and errors.
lede: The Drupal source reads the published content, taxonomy terms or media of one type from a Drupal 9 to 12 site through its core JSON:API module.
sidebar:
  label: Drupal
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later (with Flux Importer 0.12.0 or later). See [what all API sources share](/emdash/pro/sources/). For Drupal 7, see [Drupal 7](/emdash/pro/drupal-7/).

## Before you start

A new Drupal site has JSON:API off: turn it on under **Extend**. JSON:API is read-only by default and follows Drupal's access rules, so a source reads what its sign-in may view, and of that only published items.

## Signing in

| Authentication | Needs |
| --- | --- |
| None | Nothing. Reads what an anonymous visitor may see. |
| User name and password | The core **Basic Auth** module. Use an account allowed to view the content, and nothing more. |
| OAuth 2.0 | The contrib **Simple OAuth** module, and a client-credentials [credential](/emdash/pro/oauth/#add-a-credential) with the token URL `<site>/oauth/token`. |

With either sign-in the address must be `https`, except in development with `allowPrivateNetwork`. Drupal answers a wrong password as it answers a visitor, so with a password the source first checks that Drupal signed the account in. Drupal also locks out an account after repeated failures.

## Private files

A file an anonymous visitor can't read, such as one on an unpublished item or a private file, downloads **only with OAuth**: Drupal's private file route doesn't take Basic sign-in (tested on Drupal 11.5.1 with Simple OAuth 6.1.5). With a password or no sign-in, such a file fails.

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Drupal URL | yes | The site's address, with its path if Drupal is in a folder. |
| Read | no | Content (default), taxonomy terms or media. |
| Type | yes | The content type, vocabulary or media type, such as `article`. |
| Language | no | Such as `fr`. Empty reads the default. |
| Include | no | Relationships to read with each item, separated by commas. |
| Authentication, User name, Password, OAuth credential | | See above. |

**Include.** Left empty, the source includes the file and taxonomy fields Drupal names on the first page, so a field empty on every item there arrives as IDs. A media field needs a nested path, such as `field_media.field_media_image`, which is not added for you.

## What each record holds

`_id` (shared by a node's translations), `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt` (empty), `status`, then the attributes and relationships.

| In Drupal | In the record |
| --- | --- |
| Formatted text | The HTML Drupal's text format made, and `<field>_summary` |
| Path alias | `path`, the full address |
| Image, file, media | Images and files to import |
| Taxonomy terms and referenced nodes | Their UUIDs, and names in `<field>_names` |
| Paragraphs | A list of objects, for a `children` map |

Drafts, and unpublished terms, media and paragraphs they point at, are left out. A target the sign-in can't read stays as its UUID.

## Mapping

"Start from a preset" offers **Drupal content**: title, body, summary, image, tags, author and the old address. Its tags read `field_tags`, so an **Include** you type must name it. Every imported entry is published. For translations, make a source per language and link on `_id`.

## Incremental runs

A scheduled run reads the newest change first and skips the read when it hasn't moved; a full read runs at least once a day. JSON:API gives no total, so deletions show at that daily read. To remove entries unpublished in Drupal, set [missing entries](/emdash/guides/missing-entries/) to **Unpublish**.

## Limits

A fetch has 120 seconds, and the site's [size limit](/emdash/pro/sources/#time-limits) applies. It makes one request per 50 items, plus a few, so about 2,200 items fit on Workers Free.

## Outbound hosts

The Drupal address you enter, including its `/system/files/` downloads, and the token URL with OAuth. No redirect is followed by the connector.

## Errors

| Code | What to do |
| --- | --- |
| `AUTH_FAILED`, Drupal did not sign in | Check the name and password, that the account is active, and that Basic Auth is on. |
| `AUTH_FAILED` | Check the OAuth credential and the account's permissions. |
| `NOT_FOUND`, no JSON:API | Enable the module under **Extend**. |
| `NOT_FOUND` | Check the type. |
| `BAD_CONFIG` | Fix the **Include** path or address named. |
| `CONNECT_FAILED` | When it redirects, enter the address the message names. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Try again later, or read fewer relationships. |
