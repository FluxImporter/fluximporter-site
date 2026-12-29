---
title: Template format
description: The template JSON that tells Flux Importer how to read a source and write each record into an EmDash collection.
lede: A template is one JSON object that says how to read the source, which collection to write, and how each record becomes an entry. This page lists every key it accepts.
---

The wizard writes templates for you, and you can keep them on the **Templates** tab. You only need this page when you edit a template by hand, import one from a file, or send one to the API (`jobs/create`, `templates/create`) or an agent tool.

Every object in a template is strict: a key the format doesn't define makes the template invalid, as does a value of the wrong type. Problems come back as a list, each one starting with the path of the key, such as `fields.price: thousands must differ from decimal`.

## A complete example

This template imports a CSV of products into a `products` collection in English. It keeps only active rows, reads a European price, a day-first date, a yes/no flag and a colour, downloads a photo, converts an HTML description to Portable Text, and assigns categories, creating the ones that don't exist.

```json
{
  "version": 1,
  "source": { "format": "csv", "filter": "status = 'active'" },
  "collection": "products",
  "locale": "en",
  "key": { "from": "sku" },
  "slug": { "from": "name" },
  "fields": {
    "title": { "type": "text", "from": "name" },
    "price": { "type": "number", "from": "price", "decimal": ",", "thousands": "." },
    "released": { "type": "date", "from": "released", "format": "dd/MM/yyyy", "tz": "Europe/Paris" },
    "in_stock": { "type": "boolean", "from": "in_stock" },
    "colour": { "type": "select", "from": "colour", "map": { "Bordeaux": "red" } },
    "label": { "type": "text", "expr": "name & ' (' & sku & ')'" },
    "photo": { "type": "image", "from": "image_url", "alt": { "from": "name" } },
    "body": { "type": "portableText", "from": "description", "format": "html" }
  },
  "taxonomies": {
    "category": { "from": "categories", "separator": ";", "create": true }
  },
  "rules": { "mode": "upsert", "protectEdited": true }
}
```

It fits a CSV whose header has the columns `sku`, `name`, `status`, `price`, `released`, `in_stock`, `colour`, `image_url`, `description` and `categories`, and a collection with the fields `title`, `price`, `released`, `in_stock`, `colour`, `label`, `photo` and `body` and the `category` taxonomy attached.

## Top-level keys

| Key | Required | What it holds |
| --- | --- | --- |
| `version` | Yes | Always `1`. A template with another integer version is refused (`UNSUPPORTED_TEMPLATE_VERSION`). |
| `source` | No | How to read the source. Defaults to `{ "format": "csv" }`. See [Source block](#source-block). |
| `collection` | Yes | The collection's slug: a lowercase letter, then up to 62 lowercase letters, digits or `_`. |
| `locale` | Yes | The locale entries are written in. With i18n configured it must be one of the site's locales (matched ignoring case); without i18n any valid locale code is kept. |
| `key` | Yes | The record's import key. See [Key and slug](#key-and-slug). |
| `slug` | No | Where the entry's slug comes from. |
| `fields` | Yes | At least one field mapping, by field slug. See [Field mappings](#field-mappings). |
| `taxonomies` | No | Terms to assign, by taxonomy name. See [Taxonomies](#taxonomies). |
| `bylines` | No | Existing bylines to credit. See [Bylines](#bylines). |
| `translationOf` | No | The record this one translates. See [Translations](#translations). |
| `publishAt` | No | When the entry goes live. See [Publication time](#publication-time). |
| `publishedAt` | No | The date the entry was first published, such as the original date of a migrated post. See [Published date](#published-date). From version 0.11.0. |
| `target` | No | What a WordPress import writes. From version 0.9.0, EmDash accepts it and ignores it. See [Templates from another platform](#templates-from-another-platform). |
| `rules` | No | Write mode, update scope, edit protection and missing entries. See [Record rules](#record-rules). |

## Reading a value: `from` or `expr`

Every value the template reads (the key, the slug, each field, alt text, taxonomies, bylines, `translationOf`, `publishAt` and `publishedAt`) names exactly one of:

- **`from`**: a path in the record. In CSV and XLSX it's the column name exactly as the header has it, dots and spaces included. In JSON and JSON Lines it's dot-separated keys (`price.amount`). In XML it's `/`-separated element names, optionally ending in `@attribute` or `#text` (`price/@currency`). [Source formats](/emdash/reference/source-formats/#paths-and-nested-data) has the details.
- **`expr`**: a [JSONata](https://jsonata.org) expression, evaluated on the whole record. See [Expressions](#expressions).

Setting both, or neither, is an error: `Set exactly one of "from" and "expr"`.

A path that doesn't exist reads as empty. An expression that returns nothing (`undefined`) reads as empty too, and its result goes through the same conversion as a path value.

## Key and slug

`key` is required. It's what links a record to its entry across runs: the first import creates the entry, and later imports with the same key in the same collection and locale update it. The importer stores the key in a field it adds to the collection, `flux_source_id`. That name is reserved, so you can't map a field to it.

The key is read as text and trimmed. A record fails with `missing_key` when it's empty, `key_too_long` when it's over 256 characters, and `not_scalar` when the value is an object or array.

`slug` is optional. The value is turned into a slug: accents removed, lowercased, every run of other characters replaced with `-`, and cut to 200 characters. A value with nothing left fails with `empty_slug`.

```json
"key": { "from": "sku" },
"slug": { "expr": "$lowercase(name & ' ' & sku)" }
```

## Field mappings

`fields` maps each collection field slug to a mapping. Field slugs follow the same rule as collection slugs. Each mapping has a `type`, one of `from` or `expr`, and the options for that type.

In general an empty value (a missing path, `null`, or blank text) writes an empty field, and an object or array fails the record with `not_scalar`. `multiSelect`, `json`, `reference` and the link mappings accept arrays.

Each mapping type writes into certain EmDash field types. A mismatch is a template problem that stops the job before it starts:

| Mapping `type` | Writes into EmDash fields of type |
| --- | --- |
| `text` | `string`, `text`, `url`, `slug` |
| `number` | `number`, `integer` |
| `date` | `datetime`, `string`, `text` |
| `boolean` | `boolean` |
| `select` | `select` |
| `multiSelect` | `multiSelect` |
| `json` | `json` |
| `slug` | `slug`, `string` |
| `reference` | `reference` |
| `image` | `image` |
| `file` | `file` |
| `portableText` | `portableText` |

After conversion each value is checked against the field's own rules, as EmDash checks them: `required` (fails with `required`), whole numbers for `integer` fields (`invalid_integer`), `min` and `max` (`out_of_range`), `minLength` and `maxLength` (`too_short`, `too_long`) and `pattern` (`pattern_mismatch`).

### `text`

Text as given, not trimmed. Numbers and booleans become their text. Blank text is empty.

```json
"title": { "type": "text", "from": "Name" }
```

### `slug`

Like `text`, then turned into a slug as the top-level `slug` is. Fails with `empty_slug` when nothing is left.

### `number`

A JSON number is kept as it is. Text is trimmed and read as a number. Fails with `invalid_number`.

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `decimal` | `"."` or `","` | `"."` | The decimal separator. |
| `thousands` | `","`, `"."`, `" "`, `"'"` or `"_"` | none | A separator that groups the integer part in threes. It must differ from `decimal`. `" "` also matches the non-breaking spaces spreadsheets write. |

```json
"price": { "type": "number", "from": "Price", "decimal": ",", "thousands": "." }
```

With these options `1.234,50` reads as 1234.5, and `12.34` fails, because `.` groups thousands here.

### `date`

Reads a date or time and writes it in EmDash's form.

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `format` | a [Luxon format](https://moment.github.io/luxon/#/parsing?id=table-of-tokens), `"unix"` or `"unixMs"` | ISO 8601 | How the source writes dates. `"unix"` reads seconds and `"unixMs"` milliseconds, as numbers or text. |
| `tz` | an IANA timezone, or `"site"` | `"UTC"` | The timezone for values that carry no offset. `"site"` uses the site's timezone setting, read when the job is created. |
| `output` | a Luxon format, at most 100 characters | `yyyy-MM-dd` | How the date is written into a `string` or `text` field. Not allowed for a `datetime` field. |

Into a `datetime` field the value is UTC with milliseconds (`2026-03-01T09:30:00.000Z`). Into a `string` or `text` field it's formatted in `tz` with `output`.

A number is read as a date only with `"unix"` or `"unixMs"`. A local time the clocks skip (a daylight-saving gap) fails with `invalid_date`; a time that happens twice takes the earlier one. Years outside 0000 to 9999 fail too.

```json
"released": { "type": "date", "from": "Released", "format": "dd/MM/yyyy", "tz": "site" }
```

### `boolean`

JSON `true` and `false`, and the numbers `1` and `0`, are kept. Text is trimmed, lowercased and looked up in two token lists. Fails with `invalid_boolean`.

| Option | Default | What it does |
| --- | --- | --- |
| `true` | `["true", "yes", "y", "1", "on"]` | The words that mean true. A list you set replaces the default list. |
| `false` | `["false", "no", "n", "0", "off"]` | The words that mean false. |

Each list holds 1 to 50 tokens of 1 to 100 characters, none blank. No token can be in both lists, counting the default list for one you leave out.

```json
"featured": { "type": "boolean", "from": "Featured", "true": ["ja"], "false": ["nein"] }
```

### `select`

One option of the field. The value is trimmed, then looked up in `map`, then matched against the field's options. Fails with `invalid_option`, naming the options.

| Option | Default | What it does |
| --- | --- | --- |
| `map` | none | Source values to options, such as `{ "Bordeaux": "red" }`. Up to 1,000 entries, keys and values of 1 to 200 characters. Every value must be one of the field's options. |
| `ignoreCase` | `true` | Matches `map` keys and options ignoring case. An option is only matched this way when exactly one option has that spelling. |

A select field without options takes any non-empty text.

### `multiSelect`

Several options. An array is taken item by item; text is split on `separator`. Items are trimmed, empty items dropped, each one matched as for `select`, and duplicates dropped. At most 1,000 items (`too_many_items`).

| Option | Default | What it does |
| --- | --- | --- |
| `separator` | `","` | Splits text into items. 1 to 10 characters. |
| `map`, `ignoreCase` | as for `select` | |

### `json`

Objects, arrays, numbers and booleans are stored as they are.

| Option | Default | What it does |
| --- | --- | --- |
| `parse` | `true` | Parses text as JSON. With `false`, text is stored as a JSON string. |

Either way, a string that starts with `{` or `[`, or that looks like a number, is refused with `invalid_json`, because EmDash would read it back as parsed JSON or as a number. A value is at most 1 MiB as JSON (`value_too_large`).

### `reference`

Links the entry to entries in the collection the reference field points to. The field must be bound to a relation, and that collection must exist. An array is taken item by item; text is split on `separator`.

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `match` | `"id"`, `"slug"`, `"key"` | `"id"` | How each item finds its entry: by entry ID, by slug, or by the import key an earlier import gave it. `"key"` needs entries imported into that collection, unless it's the collection this template writes. |
| `separator` | 1 to 10 characters | `","` | Splits text into items. |

A field that takes one entry takes one item; others take up to 50. Each item is at most 200 characters (256 with `"key"`). An item that finds no entry fails with `reference_not_found`.

### `image` and `file`

The value is the URL of an image or file to download, upload to the media library and link. It is an absolute `http` or `https` URL as text or, from Flux Importer 0.12.0 on EmDash and 1.1.0 on WordPress, an attachment object (see [below](#files-that-need-the-sources-sign-in)). A template maps at most 5 image and file fields together. [Media](/emdash/guides/media/) explains downloads, size limits and reuse.

| Option | Types | Default | What it does |
| --- | --- | --- | --- |
| `alt` | `image` | none | Alt text, from `{ "from": … }` or `{ "expr": … }`. Trimmed, at most 1,000 characters (`alt_too_long`). |
| `refresh` | both | `false` | A URL the site already downloaded is reused. With `true` the importer asks the server whether the file changed and downloads it again if so, at most once per job. |

```json
"photo": { "type": "image", "from": "image_url", "alt": { "expr": "name & ' photo'" } }
```

#### Files that need the source's sign-in

Some sources serve their files only to a signed-in client. Such a source gives each file as an attachment object, not as a URL in text, and marks it with `auth`. This needs Flux Importer 0.12.0 or later on EmDash, or 1.1.0 or later on WordPress.

```json
{ "id": "a1b2c3", "url": "https://pim.example.com/files/a1b2c3", "filename": "lamp.jpg", "auth": "source" }
```

An `image` or `file` mapping takes an attachment object, or the first item of a list of them. The `id` (1 to 200 characters) and a `url` are required, `filename` is optional, and the file is stored and reused under its `id`.

| Where | Name | Value | Meaning |
| --- | --- | --- | --- |
| Attachment object | `auth` | `"source"` | The file's URL needs the source's credentials. Any other value is ignored, and the file is downloaded without them. |
| `<img>` in HTML | `data-flux-attachment-auth` | `source` | The same, for an image that also has `data-flux-attachment-id`. Without the id it does nothing. The `data-flux-*` attributes are removed from what is stored. |

For such a file, the importer asks the job's source for an `Authorization` header for the URL's origin, and sends it with the download:

- The header goes only to the origin (scheme, host and port) of the file's URL. A redirect to another origin drops it for the rest of that download.
- It is never stored, logged or shown.
- The source is asked at most once per origin in each step of an import, and once more if the server answers `401`.
- A dry run downloads nothing, and a file that is already in the media library is reused without a request, unless the mapping has `refresh: true`.
- A source without this support, a URL source and an uploaded file send no header, so a file that needs one fails.

A refused file's error says where to look. After `401`: "This file needs the source's credentials: check the source's sign-in, and that Flux Importer Pro is active." After `403`: "The source doesn't allow this file: check that the source's account can read it, and that Flux Importer Pro is active."

On WordPress, other plugins can see this header. WordPress's HTTP hooks (`http_api_debug`, `pre_http_request`, `http_request_args`) and debugging plugins such as Query Monitor receive the request's arguments, headers included, as they already do for a URL source's credential header. Flux Importer can't hide a request's headers from code that runs in the same WordPress, so only install plugins you trust.

### `portableText`

Converts HTML, Markdown or plain text to Portable Text. A template maps at most 3 `portableText` fields.

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `format` | `"html"`, `"markdown"`, `"text"` | required | What the source text is. |
| `baseUrl` | an absolute `http` or `https` URL | none | Resolves relative links and image URLs. |
| `images` | `"import"`, `"skip"` | `"import"` | Downloads the images the text contains, or leaves them out. |
| `imageErrors` | `"drop"`, `"fail"` | `"drop"` | What an image that can't be imported does: it's left out with a warning, or the record fails. |
| `unknownMarkup` | `"warn"`, `"fail"` | `"warn"` | What markup with no Portable Text equivalent does: a warning, or the record fails. |
| `allowedTags` | a list of tag names, with `format` `"html"` or `"markdown"` | all | The tags that stay. Any other tag is removed and its text kept. See [Allowed tags](#allowed-tags). |

Only text is accepted; a number or boolean fails with `not_scalar`. The limits per record: 512 KiB of source text per field (128 KiB for Markdown) and in total, 1 MiB of Portable Text, and 50 distinct image URLs.

#### Allowed tags

`allowedTags` limits a field to the tags you list. It's for a field that should hold plain paragraphs and links, for example, whatever the source's editor produced. Use it with `format` `"html"` or `"markdown"` (for Markdown, the list applies to the HTML the Markdown converts to). With `"text"` the template is refused, at `fields.<name>.allowedTags`.

Each name is lowercase and comes from this set: `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `s`, `a`, `ul`, `ol`, `li`, `blockquote`, `h2`, `h3`, `h4`, `h5`, `h6`, `code`, `pre`, `hr` and `img`. Any other name is refused, at `allowedTags.<index>`, where the index is the name's position in the list, from 0. A name listed twice does no harm.

```json
"body": { "from": "description", "type": "portableText", "format": "html", "allowedTags": ["p", "a", "strong", "em"] }
```

- A tag not in the list is unwrapped: the tag goes and its text stays, so `<h2>Hi</h2><p>x</p>` with `["p"]` gives the paragraphs "Hi" and "x". That includes tags that aren't in the set, such as `h1`, `table`, `div` and `span`.
- Active content is removed together with its content, exactly as when `allowedTags` isn't set: `script`, `style`, `noscript`, `template`, `iframe`, `object`, `embed`, `video`, `audio`, `canvas`, `svg`, `math`, `form`, `input`, `button`, `select`, `textarea` and the like.
- Every block-level or line-breaking tag that is unwrapped leaves a space where it ended, so words don't join: `a<br>b` and `<div>a</div><div>b</div>` both read "a b" when `br` and `div` aren't listed. That covers `br`, `hr`, `p`, `div`, `h1` to `h6`, `ul`, `ol`, `li`, `blockquote`, `pre`, tables and their rows and cells, and sections such as `section`, `article` and `header`. Inline tags such as `span` leave nothing. Inside a `pre` that stays, no space is added, and an unwrapped `br` becomes a line break, as it does in a `pre` without `allowedTags`: `<pre>a<br>b</pre>` with `["pre"]` keeps `a` and `b` on separate lines.
- When `img` isn't in the list, the images are left out, and nothing is downloaded for them.
- The record gets one `removed_markup` warning, however many tags were unwrapped or removed. It counts the tags whose text was kept and the active content removed separately. With `unknownMarkup` set to `"fail"`, the record fails with `unknown_markup` instead.
- The list only narrows. A tag with no Portable Text equivalent stays dropped when you list it, and the attributes of a tag that stays (`href`, `src`, `alt`) follow the usual rules.
- An empty list unwraps every tag, so only the text stays.

`allowedTags` needs Flux Importer 0.10.0 or later; an earlier version refuses a template that has it.

## Taxonomies

`taxonomies` maps a taxonomy name to the terms each entry gets. A record's terms replace the entry's terms of that taxonomy. At most 20 taxonomies, each attached to the collection. [Taxonomies](/emdash/guides/taxonomies/) explains matching and term creation.

| Option | Values | Default | What it does |
| --- | --- | --- | --- |
| `match` | `"slug"`, `"label"` | `"slug"` | Finds terms by slug or by label. |
| `separator` | 1 to 10 characters | `","` | Splits text into terms. |
| `hierarchy` | 1 to 10 characters | `"/"` | Splits a term into levels in a hierarchical taxonomy, as in `Clothing/Shoes`. Must differ from `separator`. A flat taxonomy ignores it, so a tag like `AC/DC` stays one term. |
| `create` | `true`, `false` | `false` | Creates the terms that don't exist. Without it a missing term fails the record with `term_not_found`. |

At most 100 terms per record, 10 levels each, 200 characters per level.

```json
"taxonomies": {
  "category": { "from": "Categories", "separator": ";", "create": true },
  "tag": { "from": "Tags", "match": "label" }
}
```

## Bylines

`bylines` credits existing bylines, in order, and replaces the entry's bylines. Flux Importer never creates bylines.

| Option | Values | Default |
| --- | --- | --- |
| `match` | `"slug"`, `"name"` | `"slug"` |
| `separator` | 1 to 10 characters | `","` |

At most 50 bylines per record. One that isn't found fails the record with `byline_not_found`.

## Translations

`translationOf` makes each record a translation of an entry imported in another locale. It reads the import key of the source record, plus:

| Option | What it does |
| --- | --- |
| `locale` | The source entry's locale. Defaults to the site's default locale, and must differ from the template's `locale`. |

It needs i18n with at least two locales. A record whose value is blank is imported as an entry of its own. Fields EmDash shares across a translation group (fields that aren't translatable, reference fields and taxonomies) aren't written by a record that names a source. See [Translations](/emdash/guides/translations/).

```json
"translationOf": { "from": "source_sku", "locale": "en" }
```

## Publication time

`publishAt` reads when the entry goes live, with the `format` and `tz` options of a `date` mapping. A time in the future schedules the entry; a past or empty time publishes it now. It needs the job option `publish: true` (the default).

From version 0.9.0, when the collection doesn't allow scheduling (EmDash's `no-scheduling`), a record with a future time is saved as a draft with the warning `scheduling_disabled`, instead of failing.

```json
"publishAt": { "from": "go_live", "tz": "site" }
```

## Published date

`publishedAt` sets the date an entry was first published: EmDash's `publishedAt`, which themes show and sort by, feeds carry and dated permalinks use. An import that moves content from another site uses it to keep each post's original date. It doesn't decide whether the entry is published or when: the job option `publish` does that as before, and `publishAt` schedules.

`publishedAt` needs Flux Importer 0.11.0 or later; an earlier version refuses a template that has it. The WordPress version of Flux Importer reads the same key, so a template keeps it when it moves between the platforms.

```json
"publishedAt": { "from": "date_gmt", "tz": "UTC" }
```

| Key | Required | What it holds |
| --- | --- | --- |
| `from` or `expr` | exactly one | Where the date is read, as for any value. |
| `format` | No | As for a `date` mapping: a Luxon format such as `yyyy-MM-dd HH:mm:ss`, `"unix"` or `"unixMs"`. ISO 8601 when absent. |
| `tz` | No | The timezone of a value that names none: an IANA timezone such as `Europe/Paris`, `"site"` for the site's own, or `"UTC"`. Read as UTC when absent; dates that name no timezone then get a warning (below). |

Any other key is refused at the path `publishedAt`, such as `publishedAt: Unrecognized key: "output"`.

### How the date is read

The value is read as a `date` mapping into a datetime field reads it, which gives a UTC instant. A value with `Z` or an offset keeps it; one without (`2024-03-01T09:30:00`) is read in `tz`, and a date alone (`2024-03-01`) is midnight in `tz`. Then:

- **Empty**: a missing path, `null`, blank text, an expression that gives nothing, and WordPress's zero dates `0000-00-00 00:00:00`, `0000-00-00T00:00:00` and `0000-00-00` (whatever the `format`) write no date. A new entry gets the time it is first published, and an existing entry keeps its date. It isn't an error.
- **Whole seconds**: the date is cut to its whole second (`09:30:00.250Z` is `09:30:00.000Z`). The comparisons below use the cut value.
- **Not a date** (text the format can't read, an impossible date, a number without `"unix"`) is `invalid_date`, and an object or array is `not_scalar`.
- **Before the year 1000** is `invalid_date`: "The published date is before the year 1000". Some JSON APIs send `0001-01-01T00:00:00Z` for a date that isn't set; empty it with an expression, such as `"expr": "created = '0001-01-01T00:00:00Z' ? null : created"`.
- **In the future**, 60 seconds or more after the record is read, is `published_in_future`: "The published date is in the future; use publishAt to schedule". A date less than 60 seconds ahead is written as it is, for clocks that differ a little.

Each of these errors fails the record for the field `publishedAt`, as any value does: nothing of it is written, and the next record goes on.

**No timezone.** When `publishedAt` sets no `tz` and a date was read from a value without a timezone (ISO 8601 text with no `Z` or offset, a date alone, or text read with a `format` that has no `Z` or `z` token), the job gets one warning, in a dry run too: "Some publishedAt values had no timezone and were read as UTC. Set publishedAt.tz to the source's timezone, or to UTC if that is right." A date counts once it is read, also when its record then fails as before the year 1000 or in the future, since the timezone may be why; text that can't be read as a date doesn't count. The dates are written as read. Setting `tz`, `"UTC"` included, says the choice is deliberate, and there is no warning. Unix times always name an instant.

### Dates from WordPress

Map the UTC column: `date_gmt` from the REST API (ISO 8601 without an offset, so set `"tz": "UTC"`), or `post_date_gmt` from a database export or a WXR file, with `"format": "yyyy-MM-dd HH:mm:ss"` and `"tz": "UTC"`. Map the local `date` or `post_date` only with `tz` set to the source site's own timezone; `"site"` is this site's timezone, which is right only when both sites share one.

A draft in WordPress has no published date: the REST API fills its `date_gmt` with its last save, which would stay the post's date when you publish it later. Leave the date empty for drafts:

```json
"publishedAt": { "expr": "status in ['publish', 'private'] ? date_gmt : null", "tz": "UTC" }
```

A template that imports only drafts can leave `publishedAt` out.

### Drafts, schedules and updates

- **Published entries** get the date when the job publishes them.
- **Drafts** (`publish: false`) keep the date, and publishing them later keeps it too. When an editor schedules such a draft, EmDash publishes it with the imported date, not the scheduled time. On a collection with revisions, an update that leaves new content waiting in a draft changes the live entry's date at once: the date belongs to the entry, not to the draft.
- **With `publishAt`**: a template can set both. A record that `publishAt` schedules (a time more than a minute ahead) is scheduled as without `publishedAt`; its date is neither checked nor written, and EmDash dates the entry with its scheduled time when it publishes it, unless the entry already has a date. Every other record is published now with `publishedAt`'s date; with that empty too, it gets the time it's published. So one template can migrate scheduled and published posts alike, with both keys reading the same column.
- **Scheduled entries**: an existing entry that is scheduled and was never published keeps its date when the record leaves it scheduled. The record writes everything else and, when its date differs from the entry's, gets the warning `published_date_scheduled`: "The entry is scheduled, so its date was left as it is".
- **Updates** write the date only when it differs from the stored one, compared to the second, so the same moment written another way (`+01:00`, or with milliseconds) is no change. A dry run shows the change as `publishedAt`, before and after as UTC times.
- **Record rules** treat `publishedAt` like `slug`: `rules.updateFields` can list it, and an update that lists other names and not `publishedAt` leaves the date alone (a new entry still gets it). `protectEdited` keeps a date an editor changed since the import last wrote it, with the warning `field_edited`.
- **Rollback** gives each entry back the date it had before the job, or no date for an entry that had none, and names the change `publishedAt` in its dry run. That includes a date EmDash gave the entry itself when the job published it, or when the scheduler published a record the job scheduled, while the template maps `publishedAt`. An entry the job created is deleted, as before.

## Record rules

`rules` controls how each record treats the entry it matches. All keys are optional. [Record rules](/emdash/guides/record-rules/) and [Missing entries](/emdash/guides/missing-entries/) explain them in full.

| Key | Values | Default | What it does |
| --- | --- | --- | --- |
| `mode` | `"upsert"`, `"create"`, `"update"` | `"upsert"` | `create` only creates entries and skips records whose entry exists; `update` only updates and skips records with no entry. A skipped record counts as unchanged, with a warning. |
| `updateFields` | 1 to 200 mapping names | all | Updates only these mappings when the entry exists; a new entry still gets every mapping. Names are field slugs, `slug`, `publishedAt`, `taxonomies.<name>` and `bylines`, each mapped by the template and listed once. |
| `protectEdited` | `true`, `false` | `false` | Leaves a value alone when someone changed it outside the import since the import last wrote it (`field_edited` warning). |
| `owner` | 1 to 100 of `A-Z a-z 0-9 . _ : -` | none | Names the entries this template's jobs create, so a later run can tell which entries it owns. |
| `missing` | `{ "action", "maxPercent" }` | none | Acts on owned entries a later feed no longer has. Needs `owner`. |

`missing.action` is `"trash"` or `"unpublish"`. `missing.maxPercent`, 0 to 100 and 25 by default, is the most of the owner's entries a run may act on; a run that finds more missing leaves them all alone. `updateFields` and `protectEdited` can't be used with `mode: "create"`, which never updates.

```json
"rules": {
  "mode": "upsert",
  "updateFields": ["price", "in_stock", "taxonomies.category"],
  "owner": "shop-feed",
  "missing": { "action": "unpublish", "maxPercent": 10 }
}
```

## Source block

| Key | Formats | What it does |
| --- | --- | --- |
| `format` | all | `"csv"` (the default), `"json"`, `"jsonl"`, `"xml"` or `"xlsx"`. |
| `records` | `json`, `xml` | Where the records are. JSON: a dot path to an array, such as `data.products`; leave it out for a top-level array. XML: required, the element path from the root, such as `feed/item`. |
| `sheet` | `xlsx` | The sheet, by name (1 to 100 characters, matched ignoring case) or number from 1. Defaults to the first sheet. |
| `headerRow` | `xlsx` | The row that holds the column names, from 1. Defaults to 1. |
| `filter` | all | A JSONata expression run on each record. Only records it's `true` for are imported. |
| `paging` | `json`, `jsonl` | How a URL source asks an API for its next page. See [Paging](#paging). |

A key used with a format that doesn't take it is refused (`source.sheet is only allowed for xlsx`). [Source formats](/emdash/reference/source-formats/) describes each format.

The filter must return `true` or `false`. `false` or no result skips the record, which counts as filtered. Any other result fails the record with `filter_not_boolean`, and an error in the expression with `filter_error`.

### Paging

`paging` makes a [URL source](/emdash/guides/url-sources/#apis-that-return-pages) that returns one page at a time fetch every page and stage them as one file, so the import, its filter and the [missing-entries](/emdash/guides/missing-entries/) phase see the whole feed. It applies to URL sources read as `json` or `jsonl`. An uploaded or pasted file, and a source of [another kind](/emdash/guides/url-sources/#other-kinds-of-source), is read as it is.

`paging` is an object with a `kind` and the keys that kind needs:

| `kind` | Keys | The next request |
| --- | --- | --- |
| `link` | none | The target of the `rel="next"` entry in the page's `Link` header. |
| `next` | `path` | The URL at `path` in the page's JSON, such as `meta.next`. Not for `jsonl`. |
| `page` | `param`, `start` | The source URL with `param` set to the page number, from `start` (default 1), adding 1 each time. |
| `offset` | `param`, `size`, `sizeParam` | The source URL with `param` set to the offset, from 0, moved on by the number of records each page returned. `size` (1 to 10,000) is sent as `sizeParam` when you set it. |

`maxPages`, from 1 to 1,000 (default 100), caps the pages that return records. `start` and `sizeParam` are optional.

```json
"source": { "format": "json", "records": "data", "paging": { "kind": "next", "path": "meta.next", "maxPages": 50 } }
```

```json
"source": {
  "format": "json",
  "records": "products",
  "paging": { "kind": "offset", "param": "skip", "size": 100, "sizeParam": "limit" }
}
```

- **When it stops.** A page with no records ends the fetch, as does a `link` or `next` page with no next URL. After `maxPages` pages with records, one more request is made: if that page has records too, the fetch fails with `TOO_MANY_PAGES`.
- **Every page, one file.** For `json`, the staged file is page 1's document with the array at `records` holding every page's records in order. For `jsonl`, it's every page's lines in order.
- **Same site only.** A next URL must have the source URL's scheme, host and port, or the fetch fails with `PAGING_OTHER_HOST` before it is requested, so the credential never goes elsewhere. Each page request sends the source's credential.
- **Bad pages.** A page that isn't valid JSON, or whose records aren't where `records` says, fails the fetch with `INVALID_SOURCE`, as does a next URL the fetch already requested (the feed would never end).
- **All or nothing.** Any failure on any page fails the whole fetch, and nothing is staged. All pages share the source's size limit and the 120-second limit. On Cloudflare Workers, all pages together are capped at 32 MiB at most, and each page at 8 MiB.
- **No missing entries from part of a feed.** A job whose template has `paging` and `rules.missing` is refused with `PARTIAL_FEED` when its file is a fetch made without that paging, such as page 1 alone.

A problem in `paging` is reported at its path, such as `source.paging.kind` or `source.paging.maxPages`. `paging` needs Flux Importer 0.10.0 or later; an earlier version refuses a template that has it.

## Expressions

The filter and every `expr` are [JSONata](https://jsonata.org) expressions, evaluated on one record at a time. The record's keys are the names: in CSV, the column names (put names with spaces in backticks, as in `` `Unit price` ``).

```json
"price": { "type": "number", "expr": "$round($number(price) * 1.2, 2)" },
"name": { "type": "text", "expr": "first & ' ' & last" },
"slug": { "expr": "$lowercase($replace(title, ' ', '-'))" }
```

Expressions must give the same result on every run and finish in bounded time, so they're limited:

- At most 4,096 bytes each.
- Only these functions: `$string`, `$substring`, `$substringBefore`, `$substringAfter`, `$lowercase`, `$uppercase`, `$length`, `$trim`, `$pad`, `$contains`, `$replace`, `$split`, `$join`, `$encodeUrlComponent`, `$encodeUrl`, `$decodeUrlComponent`, `$decodeUrl`, `$number`, `$floor`, `$ceil`, `$round`, `$abs`, `$sqrt`, `$power`, `$formatBase`, `$sum`, `$max`, `$min`, `$average`, `$boolean`, `$not`, `$exists`, `$type`, `$count`, `$map`, `$filter`, `$single`, `$reduce`, `$append`, `$reverse`, `$lookup`, `$keys`, `$toMillis` and `$fromMillis`.
- `$now`, `$millis`, `$random` and `$shuffle` are refused, as is every other JSONata function (`$sort`, `$match`, `$eval` and so on).
- Functions can only be called, not passed as values, bound to variables or partially applied. Write a lambda instead: `$map(tags, function($t) { $trim($t) })`.
- Not supported: regular expressions (`/…/`; `$contains`, `$replace` and `$split` take plain text patterns), the transform operator `|…|`, the wildcards `*` and `**`, grouping (`items{…}`), and the `@` and `#` bindings. The order-by operator `^(…)` and object constructors are allowed.
- `$pad` widths are capped at 10,000 characters, and `$fromMillis` pictures at 256 characters. `$toMillis` reads ISO 8601 only; use a date mapping's `format` for other layouts.

Each evaluation also has a step budget. A record whose expression runs over it, or nests arrays more than 32 deep, fails with `expr_limit`. An expression that throws fails the record with `expr_error`; the message names the JSONata error code. Syntax errors are found before the job starts, with the character position.

## Size and name limits

- A saved template is at most 262,144 bytes of JSON (`TEMPLATE_TOO_LARGE`).
- A saved template's name is 1 to 100 characters, with no leading or trailing spaces and no control characters, and unique. Its description is at most 2,000 characters.

## Template files

**Export** on the **Templates** tab, or the `templates/export` route, downloads a saved template as a file named `fluximporter-template-<name>.json`:

```json
{
  "format": "fluximporter.template",
  "formatVersion": 1,
  "exportedAt": "2026-11-16T10:00:00.000Z",
  "generator": { "plugin": "fluximporter", "version": "0.8.0" },
  "name": "Shop feed",
  "description": "Nightly",
  "template": { "version": 1, "collection": "products", "…": "…" }
}
```

| Key | What it holds |
| --- | --- |
| `format` | Always `"fluximporter.template"`. |
| `formatVersion` | The file format version, `1`. |
| `exportedAt` | When the file was written, in UTC. |
| `generator` | The plugin ID and version that wrote it. |
| `name` | The template's name. |
| `description` | Its description, when it has one. |
| `template` | The template, as stored. |

The file leaves out the template's ID, revision, timestamps and users.

**Import a template** on the same tab, or the `templates/import` route, never overwrites a saved template: it creates a new one when the file is accepted. It reads only the keys above. You can give a new `name`, which you need when the file's name is taken or isn't a valid name, and a new `owner`, which replaces `rules.owner`. The import is refused with:

- `INVALID_FILE` when `format` isn't `"fluximporter.template"`, `formatVersion` isn't the integer `1`, or the template, name or description is missing or invalid.
- `UNSUPPORTED_FILE_VERSION` for a file written by a newer Flux Importer with a higher `formatVersion`.
- `NAME_TAKEN` when a template with that name exists.
- `REMAP_REQUIRED` (from version 0.9.0) when the file was made on another platform and needs a re-map. See [Templates from another platform](#templates-from-another-platform).
- `OWNER_IN_USE` when the template has `rules.missing` and its owner is already used in the same collection and locale. Import it with a new `owner`, or with the same one to share it on purpose.

The template inside goes through every check a saved template does. [Error codes](/emdash/reference/error-codes/) lists the rest.

## Templates from another platform

:::note[From version 0.9.0]
The `target` block and the re-map step described here are part of version 0.9.0 of the EmDash plugin. Earlier versions refuse a template with a `target` block, or without a `collection` or `locale`.
:::

A template made by the WordPress version of Flux Importer can carry a `target` block, which says what a WordPress import writes (posts of a post type, users, or terms of a taxonomy). EmDash accepts `target`, checks its shape, otherwise ignores it, and keeps it in the template when you save or export.

Such a template can't run on EmDash as it is. Its field keys are WordPress's (`post_title`, `meta:price`), and it may have no `collection` or `locale`, or a `blocks` mapping that EmDash has no equivalent for. So **Import a template** answers `REMAP_REQUIRED` (409) instead of saving it, and lists what needs your answer:

- the `collection` and the `locale`, when the template has none. For a file another platform wrote (`generator.plugin` isn't `"fluximporter"`), also when its collection doesn't exist on this site;
- each field to re-map: the collection field it should write to, or a different mapping type, or drop it. A `blocks` mapping must be re-mapped as another type or dropped;
- each taxonomy name EmDash doesn't accept, which you re-map to an EmDash taxonomy or drop;
- when dropping fields leaves `rules.updateFields` empty, which fields to update instead. Removing `updateFields` would widen updates to every field, so the importer asks.

The admin's **Import template** dialog asks for these in its **Re-map this template** step; see [Import a template](/emdash/guides/templates/#templates-made-on-wordpress). Through the API, the answer is in the `details` of the 409 response, and you send the same file again with `remap`: `collection`, `locale`, `fields` (the old key to a collection field, to `null` to drop it, or to `{ "to", "mapping" }` to replace the mapping), optionally `taxonomies` (the old name to an EmDash taxonomy, or `null` to drop it) and `updateFields`. Nothing is kept between the two calls. The re-mapped template then goes through every check a saved template does. An answer for a field the template doesn't map, or a field that was asked and left unanswered, is refused with `VALIDATION_ERROR`.

A file that EmDash wrote keeps the earlier behaviour: fields the site doesn't have yet are reported by the site check, so you can import the template before adding them.
