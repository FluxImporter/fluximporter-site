---
title: Strapi
description: Import a Strapi 5 collection with Flux Importer Pro - API tokens, locales, populate, media, later runs, limits and errors.
lede: The Strapi source reads every entry of one Strapi 5 collection and hands it to the importer, with Blocks as HTML.
sidebar:
  label: Strapi
tableOfContents:
  maxHeadingLevel: 2
---

Strapi 5 only; Strapi 4 is refused. Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Fields

| Field | Meaning |
| --- | --- |
| Strapi URL | Your server, without `/admin` or `/api`. |
| Collection | The plural API ID, such as `articles` (**Content-Type Builder**, pick the type, **Edit**). |
| API token | A read-only token from **Settings → API Tokens**. Empty if the collection allows public `find`. |
| Locale | Empty for the default. |
| Status | **Published** (default) or **Draft**. |
| Populate | Default `*`: relations, media and components one level deep. For deeper ones give `populate` parameters, such as `populate[cover]=true&populate[blocks][populate]=*`. |

A private address is refused except on a `local` or `development` site. A redirect isn't followed: the error names the address to enter.

## Records

`_id` (the `documentId`), `_type`, `_locale`, `_createdAt`, `_updatedAt`, `_publishedAt`, then every other field. Related documents are IDs, media are imported into the media library, and Blocks are HTML. The **Strapi entries** preset reads the usual names of a blog collection: edit the expressions for others.

## Later runs

One request checks the count and newest update. Unchanged skips the fetch. A full read happens at least every 24 hours.

## Limits

120 seconds for the fetch, in steps that fit your host's time limit, and the site's upload limit.

## Errors

| Message or code | What to do |
| --- | --- |
| "The token can't read …" (`AUTH_FAILED`) | Give the token `find` on the collection, or make `find` public. |
| "No collection with the plural API ID …" (`NOT_FOUND`) | Check the ID. |
| "This is Strapi 4 …" (`BAD_CONFIG`) | Upgrade to Strapi 5, or read its REST API as a URL source. |
| "… redirects to …: enter that URL instead" (`CONNECT_FAILED`) | Enter it. |
| `BAD_CONFIG`, `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | The message says why. |
