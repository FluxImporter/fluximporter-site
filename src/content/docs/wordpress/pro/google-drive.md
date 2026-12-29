---
title: Google Drive
description: Import the newest file from a Google Drive folder, or one file, into WordPress with Flux Importer Pro - service accounts, sharing, patterns, later runs, limits and errors.
lede: The Google Drive source downloads one file, or the newest file in a folder that matches a pattern, byte for byte, and the importer reads it like an upload.
sidebar:
  label: Google Drive
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

It reads CSV, XLSX, JSON, JSON Lines and XML files. Google Docs, Sheets and shortcuts can't be read; use [Google Sheets](/wordpress/pro/google-sheets/) for a sheet.

:::note
This source is built from Google's API documentation and hasn't yet been run against a live Drive. Whether a download answers directly or with a redirect is unconfirmed; the source handles both.
:::

## The service account

In a Google Cloud project, enable the **Google Drive API**, make a service account and download its JSON key. Share the file or folder with the account's e-mail, as with a person (viewer access is enough), or add it to the shared drive. The key is used with the `drive.readonly` scope only. There is no Google sign-in or file picker.

## Fields

| Field | Meaning |
| --- | --- |
| Service account key | The JSON file's contents, stored encrypted. |
| Folder | Chosen, or its ID or URL. Fill in a folder or a file, not both. |
| File name pattern | With a folder, such as `stock-*.csv`. Empty matches every file. |
| File | One file's ID or URL, instead of a folder. |

Patterns work as for [FTP](/wordpress/pro/connectors/#choosing-the-file): the newest match wins. Files in sub-folders aren't read. The wizard proposes the format from the extension.

## Later runs

A file whose size, modified time and MD5 checksum are unchanged isn't downloaded again.

## Limits

The site's upload limit, and 120 seconds for the fetch, in steps that fit your host's time limit. A download resumes across steps; if the file changes meanwhile, it starts over once. If Google redirects a download, the address it names is asked without the token and must be public.

## Errors

| Message | What to do |
| --- | --- |
| Share the file or folder with … (`AUTH_FAILED`) | Share it with the named address. |
| Enable the Google Drive API (`BAD_CONFIG`) | Enable it in the key's project. |
| This is a Google Sheets or Docs file (`BAD_CONFIG`) | Use the Google Sheets source, or upload a real file. |
| `NOT_FOUND` | Check the folder, file and pattern, and the sharing. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE`, `RATE_LIMITED` | Try again, narrow the pattern or use a smaller file. |
