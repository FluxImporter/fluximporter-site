---
title: Re-run and re-import
description: Dry run a source's last file again on WordPress, re-import one post from its edit screen, and see on each post which import wrote it.
lede: Run an import again on the file its source last fetched, without fetching it again, and see on each post which import wrote it - with a button to re-import that post alone.
---

These tools work on imports from a saved [source](/wordpress/guides/url-sources/), because they read the file the source last fetched, which the site keeps. An import from an uploaded file can't be run again this way: start a new import with the file instead. Only Administrators see them.

## Dry run the whole file again

On the **Jobs** tab, an import that has ended offers **Dry run the whole file again** while the file it read is still its source's latest fetch. It's useful after you fix a template, or the entries an import couldn't write, such as ones that were locked.

It starts a dry run of the same file, with the import's template at its current revision (or the import's own copy, for a one-off import) and the same publish choice, and opens its plan. Nothing is fetched, and the dry run runs even when the feed hasn't changed since the last import. **Run import** in the plan imports what it shows.

When the file is no longer the source's latest fetch, the action isn't offered, and the row says "The file this import reads is no longer stored." Fetch the source again and start a new import.

## A dry run is imported as planned

On WordPress every import starts from a dry run: the wizard's **Run import** and the plan's **Run import** both start the dry run's own job. The import reads the dry run's copy of the data, with the template revision, publish choice, [missing entries](/wordpress/guides/missing-entries/) limit and minimum record count the dry run used. So it imports exactly what the dry run showed, even if the source has fetched a newer copy since.

The **Dry runs** line on the Jobs tab lists the dry runs still kept; **View plan** opens one again.

## On each post

A post the importer wrote shows it in two places, for Administrators only:

- **The Import box** on its edit screen, in the block editor's settings sidebar. It says **Imported by** the template (or "a one-off import", or "a deleted template"), with the last run's time and outcome, **Run by the schedule** when a schedule ran it, and the post's **Record key**. **Open the run log** opens that import's row on the Jobs tab.
- **The Last import column** in the post list, once you turn it on for the post type under **Flux Importer → Settings → General**. It shows when the importer last wrote the post and how, such as "Today 10:14 UTC · Updated", with the template's name as its tooltip. A post the importer never wrote shows a dash.

Both read the import logs, so a post whose last import is older than the [30 days logs are kept](/wordpress/settings/#logs-are-kept-30-days) says "No import of this post is on record." After a rollback, they show the rollback.

Users and terms have no Import box or column.

### Re-import this post

**Re-import this post**, in the Import box, dry runs that post's record alone, from the file its source last fetched, and opens the dry run's plan on the Imports page. Check it, then choose **Run import** there. If the dry run can't start, the box says why when you come back to the post.

A re-import of one record:

- imports only the records with that key, and fails with `KEY_NOT_FOUND` when the file has none (for example when the record has left the feed);
- never handles missing entries, and ignores a minimum record count, since one record is never the whole feed;
- doesn't count as the schedule's last import, so the next scheduled run imports the whole feed as usual.

The button isn't offered when the post came from an uploaded file, or when its template was deleted: the box says so. Start a new import instead.

## Through the API

`POST /wp-json/flux-importer/v1/jobs` takes `reuseStaged: true` with a `sourceId` and `dryRun: true` to dry run the source's last fetch, and `onlyKey` to import one record's key; `POST jobs/<id>/start` imports a finished dry run. See [WP-CLI and REST](/wordpress/reference/cli-and-rest/).
