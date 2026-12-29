---
title: For other plugins
description: The actions and filters Flux Importer for WordPress fires for other plugins and themes - after each record written or removed, after each run, and before a rollback deletes an attachment.
lede: Flux Importer fires three actions that other plugins and themes can build on - after each record it writes, after each entry it removes, and after each run - and a few filters to extend it.
---

The hooks are the plugin's public interface: their names and argument shapes stay, and a later version may add a context key but never removes one. The plugin ships the same reference as `HOOKS.md` in its folder.

| Hook | Fires |
| --- | --- |
| `flux_importer/record_written` | After a record creates or updates a post, user or term, or a rollback restores one |
| `flux_importer/record_removed` | After a rollback removes an entry an import created, and after the missing-entries step moves a post to the Trash or unpublishes it |
| `flux_importer/job_finished` | Once each time a real import's or rollback's run ends |

The names are also constants on `FluxImporter\Jobs\Hooks`: `Hooks::RECORD_WRITTEN`, `Hooks::RECORD_REMOVED` and `Hooks::JOB_FINISHED`.

On EmDash, other plugins see imports through EmDash's own content hooks instead: see [For other plugins](/emdash/guides/other-plugins/) on EmDash.

## What every listener must know

- **Dry runs fire nothing.** A dry run plans every record and writes nothing, so no hook runs. A dry rollback fires nothing either.
- **Delivery is at least once.** An import runs in steps. If PHP stops a step after a record was written and its hook ran, but before the record was marked done, the next step finishes that record and fires its hook again. Write listeners that are safe to run twice for the same record: check before you add, or overwrite instead of appending.
- **A listener that throws doesn't stop the import.** The record is kept as written and gets the warning `hook_failed` ("A listener of flux_importer/record_written failed: …"), which the job's log shows. A throwing `job_finished` listener is logged with `error_log()`.
- **Listeners run as the import's user.** A schedule's import runs as the person who turned the schedule on; WP-CLI as the user `--user` names. A rollback carried on in the background runs in a cron request, as the user who started it.

## `flux_importer/record_written`

```php
do_action( 'flux_importer/record_written', int $object_id, array $context );
```

Runs after each create or update, once the entry, its meta, its terms and its fingerprints are written. `$object_id` is the post, user or term ID, as `$context['entity']` says.

An update writes only the fields that changed, so one that changes only meta or terms doesn't save the post, and `save_post` doesn't run for it. Listen here to learn of every write.

| Key | Type | Value |
| --- | --- | --- |
| `entity` | `string` | `post`, `user` or `term` |
| `action` | `string` | `create`, `update`, or `restore` when a rollback put back the values the entry had before an import |
| `job_id` | `int` | The import job, or for `restore` the rollback job |
| `template_id` | `string` | The template the job ran |
| `schedule_id` | `?string` | The schedule that started the job (a UUID), or null |
| `owner` | `string` | The template's owner, or `''` |
| `key` | `?string` | The record's key |
| `changes` | `list<array{field: string, before: mixed, after: mixed}>` | The fields the record changed; on a create, every field it set, with `before` null. A mapped password is never passed: its `after` is `"[set]"` |
| `rollback_of` | `int` | Only for `restore`: the import the rollback undoes |

A record the import finds unchanged writes nothing and fires nothing. A rollback fires `restore` for each entry it gives its earlier values back to, including one it brings back from the Trash; an entry it keeps because it changed since fires nothing.

```php
add_action( 'flux_importer/record_written', function ( int $id, array $context ): void {
	if ( 'post' !== $context['entity'] || 'my-courses' !== $context['owner'] ) {
		return;
	}
	// Idempotent: the same record may arrive twice.
	update_post_meta( $id, '_my_synced_at', time() );
}, 10, 2 );
```

:::caution[Don't save the post from a listener]
A listener that saves the post itself (`wp_update_post()`, or a change to a field the template maps) moves its modified time, so the post looks edited since the import: the [missing-entries step](/wordpress/guides/missing-entries/) then keeps it even when the feed no longer lists it, and a rollback keeps it too. Write to meta of your own, as above, when you only need to note the import.
:::

## `flux_importer/record_removed`

```php
do_action( 'flux_importer/record_removed', int $object_id, array $context );
```

Its context is `record_written`'s, with these `action`s:

- **A rollback** removes an entry the import created: a post goes to the Trash (`trash`), where an editor can still restore it; a user or term is deleted (`delete`). With the Trash turned off (`EMPTY_TRASH_DAYS` 0), WordPress deletes the post for good, comments included, and the action is `delete`. `job_id` is the rollback job, `rollback_of` the import, and `changes` is empty.
- **On a multisite network**, a rollback takes a user it created off the site and keeps the account (`remove_from_site`). See [Multisite](/wordpress/guides/multisite/#users-are-network-wide).
- **The missing-entries step** fires it for each post of the template's owner that the feed no longer lists and that it moves to the Trash (`trash`) or unpublishes to a draft (`unpublish`). `job_id` is the import, `key` the post's key, and `changes` the status change, such as `{"field": "status", "before": "publish", "after": "trashed"}`. It fires after the change. A step that is refused or skipped fires nothing.

No hook fires when an editor brings a trashed post back from the Trash; use core's `untrashed_post` action for that. Rolling the import back brings each removed post back and fires `record_written` with `restore`.

## `flux_importer/job_finished`

```php
do_action( 'flux_importer/job_finished', int $job_id, array $summary );
```

Runs once each time a run ends: when an import or rollback reaches `completed`, `failed` or `cancelled`. A failed import that is resumed starts a new run, so when that run ends this fires again with its new status. Cancelling an import that had already failed ends no run, so nothing fires.

| Key | Type | Value |
| --- | --- | --- |
| `status` | `string` | `completed`, `failed` or `cancelled` |
| `counters` | `array<string, int>` | `created`, `updated`, `unchanged`, `locked`, `conflict`, `failed`, `filtered`, `reverted` (a rollback's entries deleted, restored or brought back) |
| `template_id` | `string` | The template the job ran |
| `schedule_id` | `?string` | The schedule that started the job, or null |
| `origin` | `string` | `wizard`, `schedule`, `cli` or `api` |
| `kind` | `string` | `import` or `rollback` |

```php
add_action( 'flux_importer/job_finished', function ( int $job_id, array $summary ): void {
	if ( 'failed' === $summary['status'] ) {
		wp_mail( get_option( 'admin_email' ), 'An import failed', sprintf( 'Job %d failed.', $job_id ) );
	}
}, 10, 2 );
```

## Filters

### `flux_importer/attachment_in_use`

```php
apply_filters( 'flux_importer/attachment_in_use', array $users, int $attachment_id, int $import_id );
```

Runs before a rollback deletes an image or file the import stored. `$users` lists what the importer found using it (`post 12`, `term 3`, `import 41`, `the site logo`); the attachment is deleted only when the list comes back empty. A plugin that keeps attachment IDs where the importer can't see them (its own meta or tables) adds a short name, and the rollback keeps the attachment with "Used by _name_; it is kept". The deletion is permanent, so add a name when unsure. A return that isn't an array is ignored.

### Prefixed fields

The filters `flux_importer/field_prefixes` and `flux_importer/destinations` let a plugin add its own field targets, written as `<prefix>:<name>`. A prefixed destination can implement `FluxImporter\Destination\JournaledFieldInterface`: its `metaKeys( $entity, $name )` names the meta keys its `write()` stores, so the run journal keeps them and a rollback puts them back. One that doesn't is left as the import wrote it, and the rollback's row warns `rollback_partial`.

On a user target, the [user meta rules](/wordpress/guides/taxonomies/#user-meta-keys) hold for prefixed destinations too: the key after the prefix, and each key `metaKeys()` names, must be plain ASCII and never a capability key. A destination that writes user meta under another name must refuse role and capability keys itself.

### `flux_importer/source_setups`

Adds setup options to the Sources dialog's **Kind** list, after the source kinds: a form whose values an add-on's own REST route turns into a source of a kind that already exists. Flux Importer Pro's **Database through Flux Relay (SQL Server, MySQL, PostgreSQL)** is one. The plugin's `HOOKS.md` describes the entry's shape.

### Other filters

No filter changes who may use the importer: every screen, route and agent tool checks `manage_options`.


- `flux-importer/agent/enabled` decides [Agent access](/wordpress/guides/agents/) in code; the Settings screen then shows that the filter sets it.
- `flux_importer_ai_providers` points the OpenAI provider at another OpenAI-compatible endpoint. See [AI mapping](/wordpress/guides/ai-mapping/).
