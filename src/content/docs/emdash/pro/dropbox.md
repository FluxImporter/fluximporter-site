---
title: Dropbox
description: Import the newest file from a Dropbox folder, or one file, into EmDash with Flux Importer Pro - your own app, scopes, sign-in, patterns, later runs, limits and errors.
lede: The Dropbox source downloads one file, or the newest file in a folder that matches a pattern, byte for byte, and the importer reads it like an upload.
sidebar:
  label: Dropbox
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

:::note
This source is built from Dropbox's API documentation and hasn't yet been run against a live Dropbox account.
:::

## Your Dropbox app

Register your own app in the Dropbox App Console. **App folder** access is the least privilege: the source then sees only the app's own folder, and paths start there. **Full Dropbox** reaches an existing shared folder. Team spaces aren't supported.

Tick `files.metadata.read` and `files.content.read`. Add your site's [redirect URL](/emdash/pro/oauth/#the-redirect-url).

## Sign in

Add an **OAuth 2.0 (sign in)** [credential](/emdash/pro/oauth/#add-a-credential) with a generic provider:

| Field | Value |
| --- | --- |
| Authorisation URL | `https://www.dropbox.com/oauth2/authorize?token_access_type=offline` |
| Token URL | `https://api.dropboxapi.com/oauth2/token` |
| Scope | `files.metadata.read files.content.read` |

Save it, then choose **Connect**.

## Settings

| Setting | Meaning |
| --- | --- |
| Dropbox sign-in | The credential above. |
| Path | A file, or a pattern in the last part such as `/Exports/stock-*.csv`. It starts with `/`. |

Patterns work as for [FTP](/emdash/pro/connectors/#choosing-the-file): the newest match wins, by Dropbox's modification time. A folder whose name holds `[`, `*` or `?` must be renamed, since those characters make a pattern.

## Later runs

An unchanged file isn't downloaded again.

## Limits

The site's size limit, and 120 seconds for the fetch. The file is streamed to storage, so a Worker keeps the full limit. A fetch makes one request for each page of the folder's listing, or one for a single file, then one download, well inside the Workers Free limit.

## Outbound hosts

`api.dropboxapi.com` and `content.dropboxapi.com`, and the token request.

## Errors

| Code and message | What to do |
| --- | --- |
| `AUTH_FAILED`, tick the scopes | Tick both scopes in the App Console, then sign in again. |
| `AUTH_FAILED` | **Reconnect** the credential. |
| `NOT_FOUND` | Check the path, and that the app's access reaches it. |
| `BAD_CONFIG` | Fix the path the message names. |
| `RATE_LIMITED`, `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Try again, narrow the pattern, or use a smaller file. |
