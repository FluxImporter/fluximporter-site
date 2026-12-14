---
title: Re-run and re-import
description: Dry run a source's last file again, import exactly what a dry run previewed, and re-import one entry from the entry itself.
lede: Run an import again on the file its source last fetched, without fetching it again, import exactly what a dry run showed, and see on each entry which import wrote it.
---

These tools work on imports from a [URL source](/emdash/guides/url-sources/), because they read the file the source last fetched, which the site keeps. From version 0.11.0 that includes the wizard's imports **From a URL** or from a **Saved source**, which are linked to their source; before 0.11.0, the wizard's imports counted as uploaded files. An import from an uploaded or pasted file can't be run again this way: start a new import with the file instead. Only Administrators see them.

## Dry run the whole file again

On the **Jobs** tab, the **⋯** menu of an import that has ended (completed, failed or cancelled) offers **Dry run the whole file again** while the file it read is still its source's latest fetch. It's useful after you fix a template, or the entries an import couldn't write, such as ones that were locked.

It starts a dry run of the same file, with the import's template at its current version (or the import's own template, for a one-off import) and the same publish choice, and opens its **Run** screen. Nothing is fetched, and the dry run runs even when the feed hasn't changed since the last import.

When the file is no longer the source's latest fetch, the action isn't offered. Fetch the source again and start a new import.

## Import for real

When a dry run of a source finishes, its **Run** screen offers **Import for real**. The import that follows reads the dry run's own file, with the template version, publish choice, [missing entries](/emdash/guides/missing-entries/) limit and minimum record count the dry run used. So it imports exactly what the dry run previewed, even if the source has fetched a newer copy since.

A dry run is imported once. After that, its **Run** screen says **This dry run was imported.**, with a link to the import. A dry run an agent made with [`dry_run`](/emdash/reference/agent-tools/#dry_run) is imported by the agent, with `start_import`, so it has no **Import for real**.

## On each entry

Every collection's list has a **Last import** column, and a saved entry has an **Import** panel in its settings sidebar. Both show for Administrators only, and the column hides on narrow screens, as EmDash hides plugin columns.

- The column shows when the importer last wrote the entry and how, such as "Today 10:14 UTC · Updated". Hover over it for the template's name. An entry the importer never wrote shows a dash.
- The panel says **Imported by** the template (or "a one-off import", or "a deleted template"), with the last run's time and outcome, **Run by the schedule** when a schedule ran it, and the entry's **Record key**. **Open the run log** opens that import's **Run** screen.

The panel and the column read the import logs, so an entry whose last import was removed by [log retention](/emdash/reference/storage/#retention) shows nothing. After a rollback, they show the rollback.

### Re-import this entry

**Re-import this entry**, in the panel, dry runs that entry's record alone, from the file its source last fetched. Its status line then says **Dry run started.** with **Open the dry run**. Check the dry run, then choose **Import for real** there.

A re-import of one record:

- imports only the records with that key, and fails with `KEY_NOT_FOUND` when the file has none (for example when the record has left the feed);
- never handles missing entries, and ignores a minimum record count, since one record is never the whole feed;
- doesn't count as the source's last import, so the next scheduled run imports the whole feed as usual.

The button isn't offered when the entry came from an uploaded or pasted file, or when its template was deleted. Start a new import instead.

## Through the API

- [`jobs/create`](/emdash/reference/api/jobs/create/) takes `reuseStaged: true` with a `sourceId` and `dryRun: true` to dry run the source's last fetch, `onlyKey` to import one record's key, and `dryRunOf` to import a finished dry run.
- [`entries/info`](/emdash/reference/api/jobs/#entriesinfo) answers, for up to 100 entries of a collection and locale, which import last wrote each one.
