---
title: Drupal
description: Move Drupal content to WordPress with Flux Importer Pro - JSON:API, signing in, private files, fields, records, later runs, limits and errors.
lede: The Drupal source reads the published content, taxonomy terms or media of one type from a Drupal 9 to 12 site through its core JSON:API module.
sidebar:
  label: Drupal
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first. For Drupal 7, see [Drupal 7](/wordpress/pro/drupal-7/).

A new Drupal site has JSON:API off: turn it on under **Extend**.

## Signing in

| Authentication | Needs |
| --- | --- |
| **None** | Reads what anonymous visitors see. |
| **User name and password** | The core Basic Auth module. |
| **OAuth 2.0** | The contrib Simple OAuth module and a client-credentials [credential](/wordpress/pro/oauth/) with the token URL `<site>/oauth/token`. |

With a sign-in, an `http` address works only on a `local` or `development` site. Give the account only the access it needs.

**Private files** that an anonymous visitor can't read download **only with OAuth**: Drupal's private file route doesn't take Basic sign-in (tested on Drupal 11.5.1 with Simple OAuth 6.1.5). The token is sent only to the site's own address. Other plugins can see that header through WordPress's HTTP hooks and debugging plugins such as Query Monitor.

## Fields

| Field | Meaning |
| --- | --- |
| Drupal URL | The site's address, with its folder if any. |
| Read | **Content** (default), **Taxonomy terms** or **Media**. |
| Type | Such as `article`. |
| Language | Empty reads the default. |
| Include | Relationships to read with each item. Empty includes the file and taxonomy fields on the first page; name a media field's file as `field_media.field_media_image`. |
| Authentication, User name, Password, OAuth credential | See above. |

## Records

`_id`, `_type`, `_locale`, `_createdAt`, `_updatedAt`, `status`, then every attribute and relationship. Formatted text is HTML, `path` is the full address, images and files are imported, terms and referenced nodes come with `<field>_names`, and paragraphs are objects. Drafts and unpublished targets are left out. A target the sign-in can't read stays as its UUID.

The **Drupal content** preset maps title, body, excerpt, featured image, tags, author and old address. Its tags read `field_tags`, so name it in an **Include** you type. For translations, make a source per language and link on `_id`.

## Later runs

A run reads the newest change first and skips the read when it hasn't moved, and reads everything at least once a day, which is when deletions show. To remove posts unpublished in Drupal, set **Missing from the feed** to unpublish.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| Drupal did not sign in (`AUTH_FAILED`) | Check the name and password and the Basic Auth module. |
| `AUTH_FAILED` | Check the OAuth credential and the account's permissions. |
| No JSON:API (`NOT_FOUND`) | Enable JSON:API under **Extend**. |
| `NOT_FOUND` | Check the type. |
| `BAD_CONFIG` | Fix the **Include** path or address. |
| `CONNECT_FAILED`, `TIMEOUT`, `RATE_LIMITED`, `TOO_LARGE` | Check the address, or read less. |
