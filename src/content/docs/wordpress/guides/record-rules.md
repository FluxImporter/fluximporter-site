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

**Update only these fields**, under Options in the Map step, limits what an update writes. Tick the fields the feed owns, and every other field of an existing entry stays as it is. Tick none to update every mapped field. You can tick at most 200. It isn't shown with **Create only**, which never updates.

A new entry still gets every mapped field. The list can name a field (`post_title`, `meta:price`, `acf:colour`), the slug or a taxonomy, each one the template maps; unmapping a ticked field takes it off the list. In the template it is `rules.updateFields`.

## Keep changes made in the admin

Without this option, each run that imports writes the feed's value over a change someone made in WordPress, even when the source didn't change: an edited title, a new featured image or a status goes back to what the feed says. Flux Importer for EmDash does the same.

**Never overwrite fields edited in the admin** protects editors' work. When someone changed a field in the admin after the last import wrote it, the import leaves that field alone and writes the others. The record's log says: "Not updated: the value was changed outside the import since the import last wrote it".

After each write, the importer keeps a fingerprint of each field as the entry holds it. A field whose value no longer matches its fingerprint counts as edited. The protection covers every mapped field, the slug, the taxonomies and the featured image. It lifts on its own when the feed's value and the entry's value are the same again, or when a run without this option writes the field. A field the importer has never written, such as a slug the source left blank or a field you added to the template later, is written like any other while nobody has saved the post since the last import. Once someone has, it counts as edited, and stays so even when later runs write other fields, until the feed and the post agree, or a run without this option writes it. Users and terms keep no saved time, so there such a field counts as edited. Fields WordPress can't read back, such as one a destination plugin writes, are written when the feed's value changes, and a change made there isn't reported.

A plugin that changes a field after the import wrote it counts as an editor too. Without this option the next run writes the feed's value back and the plugin may change it again, on every run. Tick this option, or leave the field out of **Update only these fields**.

A published date the feed didn't change leaves an editor's schedule alone. A publication time (**Publish at**) or a **Date** (`post_date`) mapping is different: like any field, it writes the feed's time over an editor's schedule on the next run unless this option keeps it, and a time that has passed publishes the post. On WordPress a post's date is its schedule, so when the feed changes the published date, an import that publishes the post writes the feed's date, and publishes the post if that date has passed, unless this option keeps the editor's date. Flux Importer for EmDash keeps a schedule apart from the published date.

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

## Rules every import follows

Whatever the options, an import never writes over **a post someone has open in the editor**. The record counts as **locked**, with "Not imported: the entry is being edited (locked)", and the post keeps its values. A dry run reports it the same way, and its plan has a **Locked** count and filter. The real run checks again: before it downloads the record's images and files, and once more on the plan it writes after the downloads, so a post opened while an image downloads is still left alone. A lock released after the dry run doesn't stop the real run. Your own lock doesn't count, and a record with nothing to change is never locked. Users and terms have no edit lock.

An image downloaded for a record that then turns out locked stays in the Media Library, unattached, and the next run reuses it. A post opened in the moment between the last check and the write isn't seen: WordPress has no lock an import could hold.

The one conflict an import reports on WordPress is a key whose post the missing-entries step moved to the Trash: see [Keys that come back](/wordpress/guides/missing-entries/#keys-that-come-back). EmDash also counts a conflict when someone else's draft or schedule waits on an entry; WordPress has no such drafts.

Run the import again (or [dry run the whole file again](/wordpress/guides/re-import/)) once the post is closed to write the records that were locked.

## Owner and missing entries

The template's **Owner**, under Options → **Advanced** in the Map step, is stamped on the entries its imports create. It decides which entries count as the template's own:

- **Missing from the feed** only ever trashes or unpublishes posts with the template's owner. See [Missing entries](/wordpress/guides/missing-entries/).
- When a record of a template with another owner (or none) reaches an entry, the entry loses the first owner's stamp, so the first template stops treating it as its own.

The wizard fills Owner from the template's name, or from what you import into for a one-off run. You can type another: 1 to 100 letters, digits, dots, underscores, colons or hyphens. The field warns when:

- another saved template has the same owner and imports into the same place: the two imports then behave as one, and each one's missing entries can include the other's;
- the owner already owns entries on the site: the template will treat them as its own, and with **Missing from the feed** set, may trash or unpublish the ones its feed lacks;
- you save a template under a new owner while its old owner owns entries: those entries keep the old owner, so the template's missing entries leave them alone.

A saved template that sets no owner shows the field empty, and its imports stamp none, until you type one.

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
