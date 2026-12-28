---
title: WordPress
description: Move a WordPress site to EmDash with Flux Importer Pro - REST API or export file, application passwords, publishing, incremental runs, limits and errors.
lede: The WordPress source reads every post of one post type, from a live site's REST API or from an export file, for moving a site or keeping it in step.
sidebar:
  label: WordPress
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

## REST API or export file

| | REST API | Export file (**Tools → Export**) |
| --- | --- | --- |
| Content | As visitors see it: blocks and shortcodes rendered | As stored: block markup, unexpanded shortcodes, and line breaks instead of paragraphs in classic posts |
| Automatic excerpts | Included | Empty |
| Comments | No | Optional |
| Meta | Keys registered with `show_in_rest` | Any key in the file |
| Updates | Scheduled runs read what changed | Upload a new file |

Use the REST API when you can.

## Set up the REST API

Enter the **Site Address** from the site's **Settings → General**. Public posts need nothing else.

Drafts, scheduled, pending and private posts need a WordPress user name and an application password (**Users → Profile → Application Passwords**). It is sent only to that site. WordPress accepts it over `https`, or on a site whose environment type is `local`. A host that ends TLS at a proxy must pass `HTTPS` through to WordPress.

## Set up an export file

Export from **Tools → Export** and upload the `.xml` file in the source dialog. The upload limit is the site's (50 MiB by default). For a larger site, export by post type or by date and make each part its own source.

## Settings

| Setting | Used by | Meaning |
| --- | --- | --- |
| Read from | both | **A live site (REST API)** or **An export file (WXR)**. |
| Site address | REST | |
| User name, Application password | REST | Optional, for posts that aren't public. |
| Export file | file | The `.xml` upload. |
| Post type | both | `post` by default. Picked or typed. |
| Statuses | both | `publish` by default. Any of `publish`, `future`, `draft`, `pending`, `private`, separated by commas. |
| Meta keys | both | Optional, at most 50. |
| Comments | file | Adds each post's approved comments, without e-mail addresses or IP addresses. |

## Mapping

"Start from a preset" offers the WordPress preset: title, slug, content, excerpt, featured image, categories, tags and published date. Records are keyed on the post ID.

Each record also has `type`, `status`, `link`, `protected`, `modified_gmt`, `author`, `parent`, `menu_order`, one key per taxonomy with its term names (and `<taxonomy>_slugs`), and `meta`. ACF fields registered with `show_in_rest` arrive through `meta`.

## Publishing

**Every job for a WordPress source starts with "Publish" off**, so new entries arrive as drafts. A private, draft, scheduled or password-protected post must never be published by accident.

If you turn it on, you see a warning. The wizard's **Use the filter and unpublish rule** keeps only public posts (`status = 'publish' and protected = false`) and unpublishes entries whose post leaves that set.

With "Publish" off, a later run doesn't change whether an entry is published.

## Incremental runs

- **REST API.** Each run lists every post's ID and modified time and reads again only the posts that changed, with a full read at least once a day.
- **Export file.** A run with the same file and settings reads nothing.

## Limits

A fetch has 240 seconds. On Workers Free, a REST source reads about 4,300 posts; every run lists them all, so later runs need as many requests. On Workers the records of one source are capped at 32 MiB, so split a large export. Large exports also need the Paid plan for CPU time.

## Errors

| Code and message | What to do |
| --- | --- |
| `AUTH_FAILED`, application password refused | Check it and the user's role. Some hosts drop the `Authorization` header: ask the host to pass it through. |
| `AUTH_FAILED`, needs the application password | Add one, or read only `publish`. |
| `AUTH_FAILED`, the REST API is restricted | Add an application password. |
| `NOT_FOUND`, no REST API | Check the address. On plain permalinks, turn on pretty permalinks. |
| `NOT_FOUND`, post type not in the REST API | The type has `show_in_rest` off. Use an export file. |
| `CONNECT_FAILED`, redirects | Enter the address from **Settings → General**. |
| `CONNECT_FAILED`, posts changed while reading | Run it again. |
| `BAD_CONFIG`, not a WordPress export | Upload the file from **Tools → Export**. |
