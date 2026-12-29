---
title: Media
description: Set featured images and fill image and file fields from URLs in your data on WordPress, and import the images inside HTML and Markdown into the Media Library.
lede: Point the featured image, or an image or file field, at a column of URLs. The importer downloads each file once, adds it to the Media Library and reuses it on later runs. Images inside HTML and Markdown come along too.
---

## Map an image or file

In the wizard's **Map** step, choose a column of URLs for one of these, with the mapping type **Image** or **File**:

- **Featured image** (posts): an **Image** mapping sets the post's featured image. An empty value removes it. The post type must support featured images; otherwise the import is refused with `thumbnail_not_supported`.
- **A custom field** (`meta:<key>`): the attachment's ID is stored, as WordPress stores `_thumbnail_id`.
- **An ACF image or file field** (`acf:<name>`): the attachment's ID, which is what ACF stores.

The other core fields can't hold an attachment, so an image or file mapping into one is refused when the template is saved.

Each value is one URL, as text. It is trimmed and normalised (the `#fragment` is dropped); a value that isn't an `http` or `https` URL fails the record with `invalid_media_url`. An empty value clears the field.

A template can have at most 5 image and file mappings, counted together with a [block layout](/wordpress/guides/block-layouts/)'s image placeholders.

## When files are downloaded

A **dry run never downloads**. It looks each URL up among the files the importer already stored, and shows a file it would download as "new media from _URL_".

A real run downloads only for records whose plan writes something, after the dry-run-style lookup, one file at a time. A record whose feed values haven't changed downloads nothing.

Each new file goes through WordPress's own upload handling: the Media Library entry, its image sizes and the upload hooks, in the month folder of the post it belongs to. The post becomes its parent, and the import's user its author.

## Reuse or download again

Each attachment the importer stores remembers the URL it came from, and a hash (SHA-256) of its bytes.

- **The same URL again** reuses the attachment without downloading, on this and every later run.
- **The same bytes from another URL** reuse the attachment with those bytes, after the download.
- **Files uploaded by hand** have no hash and are never reused.

To pick up a file that changes at the same URL, tick **Download the file again on every run** in the mapping's Details (`"refresh": true` in the template). A real run then asks the server whether the file changed (with its `ETag` and `Last-Modified`), at most once per job: unchanged keeps the attachment, changed stores the new bytes, and the URL then points at the new attachment. The old one stays in the Media Library.

## Alt text

In an image mapping's Details, **Alt text** is **None**, a **Source key** or an **Expression** (`"alt": { "from": "image_alt" }` in the template). It is set on a **new** attachment's alt text. An attachment the importer reuses keeps its own alt text, and a change of alt alone doesn't count as a change. At most 1,000 characters; more fails the record with `alt_too_long`.

See the template format's [`image` and `file`](/emdash/reference/template-format/#image-and-file) for the same settings in a template file.

## File types

The file's bytes decide its type, not its name. A file is stored when its type is one of these and the site allows it (WordPress's allowed upload types):

- images: PNG, JPEG, GIF, WebP, AVIF and JPEG XL;
- video and audio;
- PDF.

An **Image** mapping takes images only. SVG and HTML are never imported. Anything else fails the record with `media_type_not_allowed`.

## Size and time limits

- A file can be as large as the site's upload limit. A `Content-Length` over it is refused before the download, and a download that grows past it is stopped: `media_too_large`.
- The server has 10 seconds to answer and 30 seconds to send the file, after at most 5 redirects.
- Downloads use the same [allowed hosts](/wordpress/guides/url-sources/#allowed-hosts) as URL sources (`media_blocked`), and never send a URL source's credential. A file from a source that needs its own sign-in is downloaded with the source's header. Other plugins can see that header through WordPress's HTTP hooks. See [Files that need the source's sign-in](/emdash/reference/template-format/#files-that-need-the-sources-sign-in).
- Downloads run inside the import's step. When too little of the step's time is left, the record waits for the next step, which reuses what was already stored.

## When a download fails

A failed download fails the record, and nothing of it is written, so its post keeps the featured image and fields it had. The record's error says why:

| Code | What happened |
| --- | --- |
| `invalid_media_url` | The value isn't a usable URL. |
| `media_blocked` | The URL's host isn't allowed. |
| `media_fetch_failed` | The server couldn't be reached, didn't answer in time, or sent an empty file. |
| `media_http_error` | The server answered with an error status. |
| `media_too_large` | The file is over the upload limit. |
| `media_type_not_allowed` | The file's type isn't allowed, or isn't an image for an Image mapping. |
| `media_upload_failed` | WordPress refused the upload, with its own message. |

When the uploads folder can't be written, the whole import fails with `media_config`.

## Images in HTML and Markdown

A **Rich text (HTML)** mapping imports the images inside its HTML or Markdown by default:

- Each `<img>` is downloaded like an image mapping's URL, and its `src` is rewritten to the attachment, with the class `wp-image-<id>` the editor uses. A lazy-loaded image's real address (`data-src`, or the widest `srcset` entry) is used when `src` is empty.
- Each image keeps its own `alt`, cut to 1,000 characters.
- At most 50 different image URLs per record.
- A relative link or image address is resolved against the mapping's `baseUrl`. Without one, a relative link keeps its text and loses its address, with the warning `link_dropped`.

The rich text mapping's Details set **Base URL for relative links**, **Images** (**Import them** or **Skip them**), **When an image cannot be imported** (**Leave it out**, with the warning `image_dropped`, or **Fail the record**) and **Markup WordPress removes** (in the template: `baseUrl`, `images`, `imageErrors`, `unknownMarkup`). Active content (scripts, iframes, forms, embeds) is removed with what's inside it before the images are read.

## Media and rollback

A [rollback](/wordpress/guides/rollback/#images-and-files) deletes the attachments the import created once nothing else uses them, and puts back the featured image a post had before. An attachment that another post, a term, the site's logo or icon, or another import uses is kept.

This differs from EmDash, which keeps every downloaded file at rollback.
