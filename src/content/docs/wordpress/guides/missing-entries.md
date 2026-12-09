---
title: Missing entries
description: Move posts to the Trash, or unpublish them, when a later feed on WordPress no longer lists them, with a threshold that stops a short feed from removing everything.
lede: When a product leaves the feed, its post can leave the site too. After each complete run, the importer moves the posts its template created to the Trash, or unpublishes them, when the feed no longer lists them. Nothing is deleted for good, and a rollback brings them back.
---

## Set it up

Missing entries need a saved template, because a template is what the importer compares runs of.

1. In the wizard's **Map** step, under Options, tick **Save as template** and name the template.
2. Under **Missing from the feed**, choose **Unpublish them** or **Move them to the trash**. The default, **Leave them**, does nothing.
3. Set **Stop the run if more than this share is missing (%)**, 25 by default. See [The threshold](#the-threshold).

From then on, each real run of the template, from the wizard or a schedule, ends with the missing-entries step. A [schedule](/wordpress/guides/schedules/#missing-entries) of such a template also chooses whether its runs apply it.

Missing entries work for **posts** of any post type. A template that imports users or terms can't remove missing ones: `rules.missing` on such a template is refused.

## Which posts it can touch

Only posts this template's imports **created**. Each post an import creates is stamped with the template's **owner**, which the wizard derives from the template's name unless you set one; the step looks only at posts of the template's post type with that owner. Posts you wrote yourself, posts another template created, and posts that existed before the first import are never touched.

When a record of another template (another owner) updates a post, the post loses the first template's stamp, so that template stops treating it as its own.

Two feeds with one owner would see each other's posts as missing. The step refuses to run when the owner also has posts created from another saved source: "give each feed its own owner". To choose an owner yourself, type it under Options → **Advanced** → **Owner** in the Map step, which warns when another template already uses it for the same place. See [Owner and missing entries](/wordpress/guides/record-rules/#owner-and-missing-entries).

## Trash or unpublish

- **Move them to the trash**: the post goes to the Trash, where an editor can restore it.
- **Unpublish them**: a published post becomes a draft. A post that isn't published is left alone.

Nothing is deleted for good by choice. On a site with the Trash turned off (`EMPTY_TRASH_DAYS` 0), moving a post to the Trash would delete it, so the step refuses **Move them to the trash** there and leaves every post alone.

## When it runs

After an import has read the whole feed. It doesn't run, and the import's warnings say why, when:

- any record had no readable key, since its post may still be in the feed;
- the import read no record with a key, as with an empty feed: an empty feed never empties the site;
- the file was fetched without the template's paging, so it holds only part of the feed (the import is refused with `partial_feed`).

It never runs for a dry run's writes (the dry run plans it and shows the posts **to remove**), a [re-import of one post](/wordpress/guides/re-import/#re-import-this-post), or an import an [AI agent](/wordpress/guides/agents/) started.

## The threshold

Before it changes anything, the step counts the posts it would remove against the posts the owner had before this import. Above **Stop the run if more than this share is missing (%)**, it leaves every post alone, and the import's warnings say how many were missing, for example "Missing entries were left alone: 40 of the 120 entries owner products created before this import are not in the feed (34%), more than the limit of 25%." The import itself still completes.

When the feed really did shrink, run the import again with a higher limit for that run: through the REST API, create its dry run with the option `missing: { "maxPercent": 40 }`, then start it; the real run keeps the dry run's limit. See [WP-CLI and REST](/wordpress/reference/cli-and-rest/). A schedule whose run is stopped this way pauses with **too many entries were missing from the feed**.

[Too few records](/wordpress/guides/schedules/#too-few-records) is a second guard: it fails a run whose feed is far shorter than usual before anything is written.

## Posts it leaves alone

Even when a post is missing from the feed, the step keeps it, with a warning in the log, when:

- someone edited it since the import last wrote it, changed its status included;
- it is scheduled (`future`) or pending;
- **Unpublish them** finds it isn't published;
- someone has it open in the editor (counted as **locked**);
- a plugin refused the change (counted as **failed**);
- it is already gone, or in the Trash.

## Keys that come back

When a record's key names a post the step moved to the Trash, the import doesn't create a second post: the record is a **conflict**, "Not imported: the import moved this entry to Trash because it was missing from an earlier feed (job 41); restore it from Trash, or roll that job back, then retry". Restore the post, or roll that job back, and import again.

A post the step unpublished is published again by the next run that lists its key with **Publish** on.

## On a schedule

A schedule of a template with missing entries must choose, under **Entries missing from the feed**: **As the template sets**, **Off**, or **A lower threshold** than the template's. See [Schedules](/wordpress/guides/schedules/#missing-entries).

## Undo it

The step is part of its import, and its journal records each post it moved. [Rolling the import back](/wordpress/guides/rollback/) takes those posts out of the Trash, or publishes them again, counted **to bring back**.

Each post the step removes fires [`flux_importer/record_removed`](/wordpress/guides/other-plugins/#flux_importerrecord_removed), with the action `trash` or `unpublish`.
