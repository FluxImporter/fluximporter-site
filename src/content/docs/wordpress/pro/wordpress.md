---
title: WordPress sites and export files
description: Import another WordPress site with Flux Importer Pro - reading its REST API or an export file (WXR), application passwords, statuses, later runs, comments as child records, limits and errors.
lede: The WordPress source reads one post type from another WordPress site, through its REST API or from an export file, and the importer maps it like any other source.
sidebar:
  label: WordPress sites
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Add the source

1. Open **Flux Importer → Imports**, then **Sources**, and choose **Add a source**.
2. Under **Kind**, choose **WordPress**, give it a **Name** and fill in the fields.
3. **Save**, then **Fetch now**.
4. In the wizard, choose it under **Saved source**, and start from the **WordPress site** preset.

## Fields

| Field | Applies to | Meaning |
| --- | --- | --- |
| Read from | | **A live site (REST API)** (default) or **An export file (WXR)**. |
| Site address | REST | The Site Address from that site's **Settings → General**, such as `https://blog.example.com`. |
| User name | REST | Optional. The user the application password belongs to. |
| Application password | REST | Optional, with the user name. From **Users → Profile → Application Passwords** on the site you read from. Needed for drafts, scheduled, pending and private posts. |
| Export file | WXR | The `.xml` file from **Tools → Export** on that site. |
| Post type | both | Default `post`. The list comes from the site or the file; you can also type a type. |
| Statuses | both | Default `publish`. Comma-separated, from `publish`, `future`, `draft`, `pending`, `private`. |
| Meta keys | both | Optional, up to 50, comma-separated. Through the REST API, only keys registered with `show_in_rest`. |
| Comments | WXR | Adds each post's approved comments. |

The application password is stored encrypted as a credential. It is sent only to the site address you entered, over `https` (`http` only on a `local` or `development` site). A proxy that ends TLS must pass `HTTPS` through to WordPress.

## What each record holds

`_id`, `type`, `status`, `slug`, `link`, `title`, `content`, `excerpt`, `protected`, `date_gmt`, `modified_gmt`, `author`, `parent`, `menu_order`, `featured_image`, one key per taxonomy (`categories`, `tags`, …) with the term names and a `…_slugs` key, `meta`, and `comments` when you turn them on.

The two ways of reading differ:

- **Content.** REST gives the rendered HTML. An export file gives what the database stores: block comments, unrendered shortcodes, and in classic-editor posts no `<p>` tags, so paragraphs can merge. Use the REST API when you want rendered content.
- **Excerpts** in an export file are empty for posts with an automatic excerpt.
- **Protected posts** read through the REST API without an application password have empty content.

## Don't publish what was private

The preset sets each post's status from the source: private stays private, drafts stay drafts, and password-protected and scheduled posts become drafts. Each run that imports writes the source's status again, so a status you set on your site, a schedule included, goes back to the source's at the next run. If editors change synced posts on your site, tick **Never overwrite fields edited in the admin** in the template's options: the status and any other field changed on your site then keep their values, and the run notes each one it left alone ([record rules](/wordpress/guides/record-rules/)). A post that leaves the feed (with the default `publish` statuses, a post made private or a draft) gets no record and is left as it is.

If a job would publish without the wizard's filter and unpublish rule, the wizard warns that posts private, protected or drafts at the source could be published. **Add the filter and unpublish rule** keeps only public posts and returns those that leave the feed to draft. The unpublish rule runs only for a saved template, and follows the [missing-entries](/wordpress/guides/missing-entries/) safety limits.

## Comments

Comments are a list inside each record. Map them yourself: in the wizard's **Child records**, choose **Add child records from** `comments`, and pick the post type to write them to. They become posts, not WordPress comments. E-mail addresses, URLs and IP addresses of commenters aren't in the records.

## Later runs

A live site's posts are listed by ID and modified time, and only changed posts are read again. Every post is read again at least every 24 hours, and on a forced run. Renaming a term may not show until then. An export file is unchanged when you upload the same bytes.

## Limits

- **Time.** Up to 240 seconds for a fetch, in steps that fit your host's time limit. A live site is read 100 posts a request, and the list of posts is read on every run.
- **Size.** The site's upload limit, for the result and for an export file. Split a large export by post type or date in **Tools → Export**, and make a source for each part.

## Errors

| Message | What to do |
| --- | --- |
| "WordPress refused the application password" (`AUTH_FAILED`) | Check the user and password. If they are right, the host may drop the `Authorization` header: ask it to pass it through. |
| "The REST API is restricted on this site; add an application password" (`AUTH_FAILED`) | Add a user and application password. A security plugin that blocks anonymous REST requests causes this. |
| "Reading drafts and other statuses needs the application password" (`AUTH_FAILED`) | Add one, or set **Statuses** to `publish`. |
| "No WordPress REST API at …" (`NOT_FOUND`) | Check the address. If the REST API is turned off, use an export file. |
| "… isn't available in the REST API (show_in_rest is off)" (`NOT_FOUND`) | Turn `show_in_rest` on for the post type, or use an export file. |
| "WordPress redirects to …" (`CONNECT_FAILED`) | Use the address shown in **Settings → General**. |
| "Posts changed while reading; try again" (`CONNECT_FAILED`) | Fetch again. |
| "This isn't a WordPress export file (WXR)" (`BAD_CONFIG`) | Upload the file from **Tools → Export**. |
| "Upload the file again" (`BAD_CONFIG`) | The uploaded file is gone. Edit the source and upload it. |
| `TOO_LARGE`, `TIMEOUT` | Read fewer statuses, or split the export. |
