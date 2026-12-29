---
title: Dropbox
description: Import the newest file from a Dropbox folder, or one file, into WordPress with Flux Importer Pro - your own app, scopes, sign-in, patterns, later runs, limits and errors.
lede: The Dropbox source downloads one file, or the newest file in a folder that matches a pattern, byte for byte, and the importer reads it like an upload.
sidebar:
  label: Dropbox
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

:::note
This source is built from Dropbox's API documentation and hasn't yet been run against a live Dropbox account.
:::

## Your app and sign-in

Register your own app in the Dropbox App Console. **App folder** access is the least privilege: paths then start inside the app's folder. **Full Dropbox** reaches an existing shared folder. Team spaces aren't supported. Tick `files.metadata.read` and `files.content.read`, and add your site's [redirect URL](/wordpress/pro/oauth/#the-redirect-url).

Add an **OAuth sign-in** [credential](/wordpress/pro/oauth/#add-a-credential) with the **Generic** provider:

| Field | Value |
| --- | --- |
| Authorisation URL | `https://www.dropbox.com/oauth2/authorize?token_access_type=offline` |
| Token URL | `https://api.dropboxapi.com/oauth2/token` |
| Scope | `files.metadata.read files.content.read` |

Then choose **Connect**.

## Fields

| Field | Meaning |
| --- | --- |
| Dropbox sign-in | The credential above. |
| Path | A file, or a pattern in its last part, such as `/Exports/stock-*.csv`. It starts with `/`. |

The newest match wins, as for [FTP](/wordpress/pro/connectors/#choosing-the-file). Rename a folder whose name holds `[`, `*` or `?`.

## Later runs

An unchanged file isn't downloaded again.

## Limits

The site's upload limit, and 120 seconds for the fetch, in steps that fit your host's time limit. A download resumes across steps; if the file changes meanwhile, it starts over once.

## Errors

| Message or code | What to do |
| --- | --- |
| Tick the scopes, then sign in again (`AUTH_FAILED`) | Tick both scopes in the App Console and reconnect. |
| `AUTH_FAILED` | **Reconnect** the credential. |
| `NOT_FOUND` | Check the path and the app's access. |
| `BAD_CONFIG`, `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE`, `RATE_LIMITED` | The message says why. |
