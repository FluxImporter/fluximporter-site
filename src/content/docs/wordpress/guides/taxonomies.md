---
title: Taxonomies, references and authors
description: Assign categories, tags and custom taxonomy terms on WordPress, link posts to other posts, set parents and authors from your data, and import users with a role.
lede: Assign terms by slug or name, link posts to other posts, and set authors, parents and roles. Every lookup runs before the write, so a dry run reports the same misses a real run would hit.
---

## Categories, tags and other taxonomies

The wizard's **Map** step has a row for each taxonomy of the post type, such as **Categories** and **Tags**. Choose the column that names each record's terms. A record's terms **replace** the post's terms in that taxonomy, and an empty value removes them.

How a value is read, by default:

- It is split into terms on commas: `Kitchen, Garden` is two terms.
- In a hierarchical taxonomy, `/` splits a term into levels from the top: `Home/Kitchen` is **Kitchen** under **Home**. A flat taxonomy, such as tags, keeps `AC/DC` as one term.
- Each term is found by its **slug**. The value is turned into a slug as WordPress does (`Home & Garden` becomes `home-garden`), so names usually match too. (EmDash compares slugs exactly.)
- A term that doesn't exist fails the record with `term_not_found`. Terms are **not created** unless you ask for it.

:::caution[Creating missing terms]
The WordPress wizard doesn't offer **Create missing terms** yet. To have an import create the terms it doesn't find, set `"create": true` on the taxonomy in the template file: save the template, [export it](/wordpress/guides/templates/#export-and-import), edit it, and import it again. A dry run lists the terms it would create, and creates none.
:::

The template's taxonomy mapping takes these options, the same as on EmDash:

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `match` | `"slug"`, `"label"` | `"slug"` | Finds terms by slug, or by name (exactly, then ignoring case; two terms of that name fail with `ambiguous_term`). |
| `separator` | 1 to 10 characters | `","` | Splits text into terms. |
| `hierarchy` | 1 to 10 characters | `"/"` | Splits a term into levels in a hierarchical taxonomy. Must differ from `separator`. |
| `create` | `true`, `false` | `false` | Creates the terms that don't exist, each level under the one before. |

```json
"taxonomies": {
  "category": { "from": "categories", "separator": ";", "create": true },
  "post_tag": { "from": "tags", "match": "label", "create": true }
}
```

At most 20 taxonomies per template, 100 terms per record, 10 levels each, 200 characters per level. Terms an import creates stay when the import is [rolled back](/wordpress/guides/rollback/).

## Import terms themselves

Choose **Terms: _taxonomy_** under **Import as** to import a taxonomy's terms, such as a category tree, with **Name** (required), **Description** and **Parent**.

**Parent** names an existing term of the same taxonomy, found by its slug, then its name (exactly, then ignoring case), then its ID; `0` or an empty value is the top level. A parent that isn't found fails the record with `parent_not_found`; parents are never created here. Import parents before children, in the same file or an earlier run.

## Linked posts

A **Linked posts** mapping links a post to other posts **of the same post type**: a related product, a chapter's course, a page's parent. It fits **Parent** and custom and ACF fields of a post. In Details, **Match by** says how each value finds its post:

- **Post ID**: the post with that ID.
- **Slug**: the post with that slug. Two posts of the type with that slug (pages under different parents can share one) fail with `ambiguous_reference`.
- **Import key**: the post an import created from a record with that key, whichever template wrote it.

**Separator** splits a value into several posts (a comma by default), up to 50. A custom or ACF field gets the posts' IDs as a list, in the source's order, which ACF's relationship and post object fields accept. A post that isn't found fails the record with `reference_not_found`.

Posts are linked to posts that exist when the record is written. In a **dry run**, a key that an earlier record of the same dry run would create counts as found, and shows as "_key_ (new post)". A real run writes record by record, so a record that links to a post a later record creates fails; run the import again (or [re-run](/wordpress/guides/re-import/) it) and it resolves. For a parent and child file, list parents first.

Links to other post types, to users and to terms aren't supported on WordPress yet.

## Parent

**Parent** of a post takes:

- a **Linked posts** mapping, matched as above, to one post;
- or a text or number value: the **ID** of a post of the same type. `0` is the top level.

Anything else fails the record with `parent_not_found`. A parent that would make a loop (the post under itself, or under one of its own children) fails with `parent_loop`, in the dry run and the real run alike.

## Author

**Author** names an existing user of this site, found by:

1. user **ID**, when the value is a whole number;
2. then **login** (user name);
3. then **email**.

Authors are **never created**. A value that finds no user fails the record with `author_not_found`. On a multisite network the user must be a member of this site: a network user who isn't is not found. Without an Author mapping, a post is credited to the user the import runs as.

Author, Parent and Role look up what exists, so [mapping suggestions](/wordpress/guides/ai-mapping/) never fill them: map them yourself.

## Users

Choose **Users** under **Import as** to import user accounts, with **Username** and **Email** (both required), **Password**, **Display name**, **First name**, **Last name**, **Biographical info**, **Website**, **Role** and custom fields (user meta).

- **The key** finds the user an earlier import created. An existing account with the same username or email that no import created is never taken over: the record fails, and asks you to give that user the key (the user meta `_flux_importer_key`) or change the record.
- **Password** is write-only. It is set when the user is created, and on an update only when the template's `rules.updateFields` names `user_pass`. It is never stored in the log, shown in a dry run or passed to a hook, and a rollback never changes it.
- **Role** must be a role of this site, by its key (`editor`, `subscriber`), or the record fails with `role_not_found`. An import can never give a role that could take over the site: one with `manage_options`, `promote_users`, `edit_users`, `create_users`, `delete_users`, `install_plugins`, `install_themes`, `activate_plugins`, `edit_plugins`, `edit_themes`, `update_core`, `edit_files` or any `manage_network` capability. Such a role, Administrator included, fails with `role_not_allowed`.

### User meta keys

A custom field written to a user must have a plain ASCII key: letters, digits, `_` and `-`. Any other key is refused with `meta_key_invalid` when the import is created. An import also never writes the user meta that holds roles and capabilities (`wp_capabilities` and `wp_user_level`, with the site's table prefix, and every site's on a network): such a key is refused with `capability_meta`. A key with a backslash, on any entity, is refused with `meta_key_backslash`, because WordPress would store it without the backslash.

So a feed can't give anyone more rights than the roles above allow, whatever it maps.

On a multisite network, a user account is shared by the network. See [Multisite](/wordpress/guides/multisite/) for what an import and a rollback do with accounts.

## Things to know

- Every lookup (terms, linked posts, parent, author, role) runs before the record is planned, so a dry run fails the same records a real run would.
- EmDash's bylines and translations have no WordPress counterpart: a template from EmDash keeps its `bylines` and `translationOf`, and a WordPress import ignores them.
