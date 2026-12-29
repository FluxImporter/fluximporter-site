---
title: OneDrive and SharePoint
description: Import the newest file from a OneDrive or SharePoint folder, or one file, into EmDash with Flux Importer Pro - your own Entra app, admin consent, settings, limits and errors.
lede: The OneDrive source downloads one file from OneDrive or a SharePoint document library, or the newest file in a folder that matches a pattern, byte for byte.
sidebar:
  label: OneDrive
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 or later. See [what all API sources share](/emdash/pro/sources/).

:::note
This source is built from Microsoft Graph's documentation and hasn't yet been run against a live account.
:::

## Your Microsoft app

Register your own app in Microsoft Entra, and choose one way to sign in. Both use a generic provider in an OAuth 2.0 [credential](/emdash/pro/oauth/#add-a-credential).

| Credential | Values |
| --- | --- |
| **Sign in** (a person signs in) | Authorisation URL `https://login.microsoftonline.com/<tenant>/oauth2/v2.0/authorize`, token URL `https://login.microsoftonline.com/<tenant>/oauth2/v2.0/token`, scope `offline_access Files.Read` |
| **Client credentials** (unattended) | Token URL as above, scope `https://graph.microsoft.com/.default`, application permission `Files.Read.All` |

For files in another person's drive or a SharePoint library, set the sign-in credential's **Scope** to `offline_access Files.Read.All` instead, have an administrator consent (below), and connect again.

`<tenant>` is your tenant ID. For a sign-in, `common` works too, or `consumers` for personal accounts. For a sign-in, add the site's [redirect URL](/emdash/pro/oauth/#the-redirect-url) to the app.

## Tenant administrator consent

In a work or school tenant, some permissions can't be granted by the person signing in:

- `Files.Read` reaches your own OneDrive and needs no administrator by default. A tenant can turn user consent off, and then an administrator approves the app.
- Files in other people's drives or in SharePoint libraries need `Files.Read.All` or `Sites.Read.All`. The default consent policy of a new tenant doesn't let users grant these, so an administrator does.
- Client credentials use application permissions, which always need an administrator's consent.

An administrator consents in the Entra admin center (the app's API permissions), or at `https://login.microsoftonline.com/<tenant>/adminconsent?client_id=<id>&redirect_uri=<a redirect URI of the app>`.

## Settings

| Setting | Meaning |
| --- | --- |
| Microsoft credential | The credential above. |
| Drive | `me` (default), your own OneDrive, or a drive ID for another drive or a SharePoint library. Client credentials need a drive ID. There is no drive picker: find the ID with Microsoft Graph (for a SharePoint site, list its drives). |
| Path | A file, or a pattern in the last part such as `/Exports/stock-*.csv`. It starts with `/`. |

Patterns work as for [FTP](/emdash/pro/connectors/#choosing-the-file): the newest match wins. A folder whose name holds `[`, `*` or `?` must be renamed.

## Later runs

An unchanged file isn't downloaded again.

## Limits

The site's size limit, and 120 seconds for the fetch. The file is streamed to storage, so a Worker keeps the full limit. A fetch makes one request for each page of the folder's listing, or one for a single file, reads the file's entry once more, and downloads it.

## Outbound hosts

`graph.microsoft.com`, the token URL, and the download host Graph names (such as `<tenant>-my.sharepoint.com`), which is asked without the token and must be public.

## Errors

| Code and message | What to do |
| --- | --- |
| `AUTH_FAILED`, can't read that drive | Files outside your own OneDrive need `Files.Read.All` with an administrator's consent. |
| `AUTH_FAILED` | **Reconnect** the credential, or check the app's secret. |
| `BAD_CONFIG`, set drive to a drive ID | Client credentials have no drive of their own. |
| `NOT_FOUND` | Check the path, folder and drive. |
| `RATE_LIMITED`, `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE` | Try again, narrow the pattern, or use a smaller file. |
