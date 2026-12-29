---
title: Drupal 7
description: Move a Drupal 7 site to WordPress by reading its MySQL database with Flux Importer Pro - the two queries, images, addresses and limits.
lede: Drupal 7 has no JSON:API, so there is no Drupal connector for it. Read its database with the MySQL connector instead.
sidebar:
  label: Drupal 7
tableOfContents:
  maxHeadingLevel: 2
---

Needs the MySQL source of Flux Importer Pro 1.1.0 or later. Drupal 9 and later use the [Drupal source](/wordpress/pro/drupal/).

## Connect to the database

Add a [MySQL or MariaDB source](/wordpress/pro/connectors/#mysql-and-mariadb) from the site, or use [Flux Relay](/wordpress/pro/relay/) when the site can't reach the database. Use a login that can only `SELECT`.

The queries below use MySQL functions and read a standard article setup. They were tested against MySQL 8.4 with tables built from Drupal 7's own definitions, not against a live Drupal 7 site. A PostgreSQL database needs them rewritten.

## Articles

```sql
SELECT
  n.nid AS id,
  r.title,
  n.status,
  FROM_UNIXTIME(n.created) AS created,
  FROM_UNIXTIME(n.changed) AS changed,
  u.name AS author,
  b.body_value AS body,
  b.body_summary AS summary,
  b.body_format AS format,
  (SELECT a.alias FROM url_alias a WHERE a.source = CONCAT('node/', n.nid) ORDER BY a.pid DESC LIMIT 1) AS path,
  (SELECT GROUP_CONCAT(t.name ORDER BY d.delta SEPARATOR ',')
     FROM field_data_field_tags d JOIN taxonomy_term_data t ON t.tid = d.field_tags_tid
     WHERE d.entity_type = 'node' AND d.entity_id = n.nid AND d.revision_id = n.vid AND d.deleted = 0) AS tags,
  f.uri AS image,
  i.field_image_alt AS image_alt
FROM node n
JOIN node_revision r ON r.vid = n.vid
LEFT JOIN users u ON u.uid = n.uid
LEFT JOIN field_data_body b
  ON b.entity_type = 'node' AND b.entity_id = n.nid AND b.revision_id = n.vid AND b.deleted = 0 AND b.delta = 0
LEFT JOIN field_data_field_image i
  ON i.entity_type = 'node' AND i.entity_id = n.nid AND i.revision_id = n.vid AND i.deleted = 0 AND i.delta = 0
LEFT JOIN file_managed f ON f.fid = i.field_image_fid
WHERE n.type = 'article' AND n.status = 1
ORDER BY n.nid
```

- It reads **published** articles only (`n.status = 1`). Without that line it returns drafts too, and nothing marks them as drafts.
- Tags come from the `field_tags` field's own table. A term field with another name needs its own column, and your content type's own fields need their `field_data_*` tables.
- `created` and `changed` come from `FROM_UNIXTIME`. The connector sets the database session to UTC, so set the date mapping's `tz` to `UTC`.

## Terms

```sql
SELECT t.tid AS id, t.name, t.description, v.machine_name AS vocabulary
FROM taxonomy_term_data t
JOIN taxonomy_vocabulary v ON v.vid = t.vid
ORDER BY t.tid
```

## Images and old addresses

`image` is Drupal's file address, such as `public://field/image/desk-lamp.png`. Turn it into a web address with an expression in the mapping (use your old site's address):

```text
image ? $replace(image, 'public://', 'https://old.example.com/sites/default/files/')
```

Keep the old site online until the import has downloaded the files. `private://` files aren't public, so they can't be downloaded this way.

`path` is the alias without the site's address:

```text
path ? 'https://old.example.com/' & path
```

## Map and import

In the wizard, key the records on `id`. There is no preset for Drupal 7: map `title`, `body`, `summary`, `image`, `tags` (split on `,`), `author` and `path` yourself. See [Templates](/wordpress/guides/templates/).
