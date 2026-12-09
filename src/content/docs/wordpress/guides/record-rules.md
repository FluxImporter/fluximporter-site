---
title: Record rules
description: Choose which records a WordPress import creates or updates, which fields an update may touch, how editors' changes are kept, and when posts go live.
lede: Record rules decide what each record does to the post, user or term it matches. Create only, update only, or both; update only some fields; keep editors' changes; filter rows; publish now, as drafts, or at a date.
---

## Create, update or both

**Records**, under Options in the wizard's Map step, sets what a record may do:

| Option | Template value | A record whose entry exists | A record with no entry |
| --- | --- | --- | --- |
| **Create and update** (default) | `"upsert"` | updates it | creates one |
| **Create only** | `"create"` | is skipped | creates one |
| **Update only** | `"update"` | updates it | is skipped |

A skipped record counts as unchanged, with a warning in the import's log: "Skipped: the entry exists and the import only creates entries (mode create)" or "Skipped: no entry has this key and the import only updates entries (mode update)". A dry run reports the same.

Use **Update only** for a feed that should change entries but never add any, such as a price list for products you already have.

## Update only some fields

`rules.updateFields` limits what an update writes: list the mappings the feed owns, and every other field of an existing entry stays as it is. A new entry still gets every mapped field. The list can name a field (`post_title`, `meta:price`, `acf:colour`), `slug` or `taxonomies.<name>`, at most 200, each one the template maps.

The WordPress wizard doesn't show this list yet: set it in the template file (see [In the template](#in-the-template)).

## Keep changes made in the admin

**Never overwrite fields edited in the admin** protects editors' work. When someone changed a field in the admin after the last import wrote it, the import leaves that field alone and writes the others. The record's log says: "Not updated: the value was changed outside the import since the import last wrote it".

After each write, the importer keeps a fingerprint of each field as the entry holds it. A field whose value no longer matches its fingerprint counts as edited. The protection covers every mapped field, the slug, the taxonomies and the featured image. It lifts on its own when the feed's value and the entry's value are the same again, or when a run without this option writes the field. A field the importer has never written counts as edited, so an entry imported before you turned this on keeps all its fields until the feed and the entry agree.

## Filter rows

**Row filter**, in the **Source** step under **How to read it**, imports only the records it is true for. It is a [JSONata](https://jsonata.org/) expression over the record's keys. CSV values are text, so convert numbers first:

```
$number(price) > 4 and status = "active"
```

Records the filter leaves out count as **filtered**. The filter is part of what the feed selects, so for the [missing-entries step](/wordpress/guides/missing-entries/) a filtered record is not in the feed: a post it created earlier can be moved to the Trash or unpublished.

## Publish, draft or schedule

These apply to posts. Users and terms have no status.

- **Publish** (the wizard's **Status**, a schedule's **Publish them**): the import publishes what it writes, new posts and updated ones.
- **Draft** (**Save them as drafts**): new posts are saved as drafts. An update keeps the post's status as it is, so a published post stays published.
- **A Status mapping**: map a column to **Status** (`post_status`) and its value decides, whatever you choose above. A status the feed hasn't changed since the last import is left as the post has it.
- **A publication time** (`publishAt`, in the template): each post is published at a date from the feed, or scheduled when the date is still ahead. The wizard then shows **As the saved template sets it (Publish at).**

## What an import doesn't check on WordPress

EmDash counts a record as **locked** when someone has its entry open in the editor, and as a **conflict** when someone else's draft or schedule waits on it. WordPress has neither: an import writes a post even while it is open in the editor. Turn on **Never overwrite fields edited in the admin** to keep saved edits. A rollback and the missing-entries step do respect the editor's lock.

The one conflict an import reports on WordPress is a key whose post the missing-entries step moved to the Trash: see [Keys that come back](/wordpress/guides/missing-entries/#keys-that-come-back).

## Owner and missing entries

The template's **owner** names the entries it creates, and **Missing from the feed** decides what happens to them when a later feed no longer lists them. See [Missing entries](/wordpress/guides/missing-entries/).

## In the template

In a [template file](/emdash/reference/template-format/), the rules sit under `rules`, the publication time at the top level as `publishAt`, and the row filter under `source`:

```json
{
  "version": 1,
  "source": { "format": "csv", "filter": "$number(price) > 0" },
  "target": { "entity": "post", "postType": "product" },
  "key": { "from": "sku" },
  "fields": {
    "post_title": { "from": "name", "type": "text" },
    "meta:price": { "from": "price", "type": "number" }
  },
  "publishAt": { "from": "available", "format": "yyyy-MM-dd", "tz": "site" },
  "rules": {
    "mode": "upsert",
    "updateFields": ["meta:price"],
    "protectEdited": true
  }
}
```

- `mode`: `"upsert"`, `"create"` or `"update"`. Default `"upsert"`.
- `updateFields`: 1 to 200 mapping names. Each must be mapped, once.
- `protectEdited`: `true` to keep changes made in the admin.
- `publishAt`: `from` (a source key) or `expr` (an expression), with an optional `format`, and `tz` set to an IANA timezone, `site`, or `UTC` (the default).

Whether posts are published or kept as drafts is not part of the template: it is set for each run (the wizard's **Status**, a schedule's **Imported entries**, or `publish` through REST and WP-CLI). Publishing is the default.
