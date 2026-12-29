---
title: Google Drive
description: Import the newest file from a Google Drive folder, or one file, into EmDash with Flux Importer Pro - service accounts, sharing, patterns, later runs, limits and errors.
lede: The Google Drive source downloads one file, or the newest file in a folder that matches a pattern, byte for byte, and the importer reads it like an upload.
sidebar:
  label: Google Drive
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

It reads files with their own bytes: CSV, XLSX, JSON, JSON Lines and XML. Google Docs, Sheets and shortcuts can't be read here; use the [Google Sheets source](/emdash/pro/google-sheets/) for a sheet.

:::note
This source is built from Google's API documentation and hasn't yet been run against a live Drive. In particular, whether a download answers directly or with a redirect is unconfirmed; the source handles both.
:::

## The service account

There is no Google sign-in and no file picker in the browser, so no token ever reaches it.

1. In a Google Cloud project, enable the **Google Drive API**.
2. Create a service account and a JSON key for it.
3. Share the file or folder with the account's email address, as with a person, or add the account to the shared drive. Viewer access is enough.

The key is used with the `drive.readonly` scope only.

## Settings

| Setting | Meaning |
| --- | --- |
| Service account key | The JSON file's contents, stored encrypted. |
| Folder | Chosen, or its ID or `…/folders/<id>` address. Fill in a folder or a file, not both. |
| File name pattern | With a folder, such as `stock-*.csv`. Empty matches every file. |
| File | Instead of a folder: one file's ID or `…/file/d/<id>` address. |

Patterns work as for [FTP](/emdash/pro/connectors/#choosing-the-file): the newest match by modification time wins. Files in sub-folders aren't read. The file's format is the one the template names; the wizard proposes it from the extension.

## Later runs

A file whose size, modification time and MD5 checksum haven't changed isn't downloaded again.

## Limits

The site's size limit, and 120 seconds for the fetch. A file is streamed to storage, so a Worker keeps the site's full limit. A fetch makes a token request when none is cached, a request for the file or one per 1,000 files of the folder, and the download, plus one if Google redirects it. A folder listing stops at 100 pages.

## Outbound hosts

`www.googleapis.com` and `oauth2.googleapis.com`. If Google redirects a download, the address it names is asked once, without the token, and must be public.

## Errors

| Code and message | What to do |
| --- | --- |
| `AUTH_FAILED`, share the file or folder | Share it with the service account's email address. |
| `BAD_CONFIG`, enable the Google Drive API | Enable it in the key's project. |
| `BAD_CONFIG`, a Google Sheets or Docs file | Use the Google Sheets source, or upload a real file. |
| `NOT_FOUND` | Check the folder, the file and the pattern, and that it is shared with the account. |
| `RATE_LIMITED` | Run it less often. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Try again, narrow the pattern, or use a smaller file. A file that changed during the download fails: run it again. |
