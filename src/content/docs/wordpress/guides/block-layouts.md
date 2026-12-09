---
title: Block layouts
description: Build each imported post from a Gutenberg block pattern with placeholders on WordPress, so imported posts are ordinary, editable blocks.
lede: Design a post once as a block pattern, with placeholders such as {{name}} where each record's values go. Every imported post is then real blocks, editable in the block editor like any other.
---

A block layout fills a post's content from a **pattern** for each record: headings, paragraphs, buttons, images and covers, with the record's values in place of the placeholders. It is WordPress-only; the content of other imports is text, HTML or Markdown.

## Make the layout

1. Under **Appearance → Editor → Patterns**, create a pattern and design the post as it should look.
2. Where a record's value goes, type a placeholder: the source key in double braces, such as `{{name}}` or `{{price}}`. For JSON and XML, a path such as `{{details.colour}}` reads a nested value, as a mapping's key does.
3. Save the pattern. A synced pattern and an unsynced one both work, and so do the theme's registered patterns.

## Use it in the wizard

In the **Map** step, choose **A block layout** in the **Content** row's **Value from** list, or set Content's **Mapping type** to **Block layout**. Then pick the pattern under **Block layout** in Details. Synced patterns are listed first, then registered ones; **Load more layouts** shows more on a site with many.

Details then lists the layout's placeholders, and warns about the ones the importer can't fill (see [Where placeholders work](#where-placeholders-work)). Map the other fields as usual: the placeholders read the record directly, so they need no rows of their own.

In the Preview, each post's content reads as text ("Lamp 12 Buy"), without the block markup.

In a template, the mapping is:

```json
"post_content": { "type": "blocks", "layout": { "pattern": "123" } }
```

where the pattern is a synced pattern's post ID, in digits, or a registered pattern's name, such as `"twentytwentyfive/hero"`. A pattern that doesn't exist refuses the import with `layout_not_found`.

## Where placeholders work

A placeholder is filled where a value can safely go:

- **Text**: inside a paragraph, heading, list item, quote and its citation, pullquote, preformatted and code block, details summary, caption, table cell, and a button's text.
- **Links**: the address of a link in that text, of a button, and of an image's or media-and-text block's link.
- **Alt text**: of an image, a media-and-text block and a cover.
- **Images**: the image of an image block, a media-and-text block and a cover. The placeholder must be the whole address: `https://cdn.example.com/{{sku}}.jpg` is left as written.

Anything else, such as a placeholder in a block's settings, a class name or another block's attribute, is left as written. When you save the template, the importer warns once for each block that holds such placeholders, and for links and images where a placeholder is only part of the address.

A synced pattern used inside the layout stays a reference to that pattern, so a shared block (a newsletter form, say) stays shared. Placeholders inside it are not filled, and the importer warns about them.

## What each value does

- **Text** is inserted as text: `<b>`, `&` and `-->` in a value show as written, never as markup. A number or yes-or-no value inserts its text. A list or an object fails the record with `not_scalar`.
- **A missing or empty value** inserts nothing. A caption or citation left empty is removed, as the editor would save it.
- **A link** is inserted when the value is a whole `http`, `https` or `mailto` address. Anything else inserts nothing, with the warning `link_dropped`.
- **Alt text** is trimmed, at most 1,000 characters (`alt_too_long` fails the record).
- **An image** is downloaded into the Media Library as an [image mapping's](/wordpress/guides/media/) is, once, and reused. The block gets the attachment as the editor would set it, at the image size the block names. An image that can't be imported leaves the block without its image, with the warning `image_dropped`. A dry run downloads nothing.

A layout's image placeholders count toward the 5 image and file mappings a template can have.

## How it behaves as a field

- **Every record of an import uses the same layout.** It is read when the import starts, and the real run uses the layout its dry run showed, even if someone edits the pattern meanwhile. Edit the pattern, and the next import uses the new version.
- **The filled content is the post's content**, so it is compared, protected by **Never overwrite fields edited in the admin**, limited by `rules.updateFields`, journalled and [rolled back](/wordpress/guides/rollback/) like any field. An editor's change to the post's content counts as an edit.
- **Each filled block is written as the block itself saves it**, so the block editor opens imported posts without asking to recover them (with one exception, below).

:::note[A cover's alt text and kses]
WordPress filters the content an import writes for a user without the `unfiltered_html` capability. Administrators of a single site have it; on a multisite network only super admins do, and a [schedule](/wordpress/guides/schedules/#who-a-schedule-runs-as) runs as the person who turned it on. For such a user, `&`, `<` and `>` in a **cover** block's alt text are stored as `&amp;`, `&lt;` and `&gt;` in the block's settings, as when that user saves the block in the editor, and the editor may offer to recover that one block. The page is right either way: the cover's image shows the alt text as written. Image and media-and-text blocks are not affected.
:::

## Templates on EmDash

EmDash has no blocks. A template with a block layout, imported on EmDash, asks you to replace the `post_content` mapping with text from a column, or to drop it. See [Templates](/wordpress/guides/templates/#templates-made-on-emdash).
