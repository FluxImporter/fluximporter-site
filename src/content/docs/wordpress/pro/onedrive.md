---
title: OneDrive and SharePoint
description: Import the newest file from a OneDrive or SharePoint folder, or one file, into WordPress with Flux Importer Pro - your own Entra app, admin consent, fields, limits and errors.
lede: The OneDrive or SharePoint source downloads one file, or the newest file in a folder that matches a pattern, byte for byte, and the importer reads it like an upload.
sidebar:
  label: OneDrive
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.2.0 and Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

:::note
This source is built from Microsoft Graph's documentation and hasn't yet been run against a live account.
:::

## Your app and sign-in

Register your own app in Microsoft Entra, and add one [credential](/wordpress/pro/oauth/#add-a-credential) with the **Generic** provider.

| Credential | Values |
| --- | --- |
| **OAuth sign-in** | Authorisation URL `https://login.microsoftonline.com/<tenant>/oauth2/v2.0/authorize`, token URL `https://login.microsoftonline.com/<tenant>/oauth2/v2.0/token`, scope `offline_access Files.Read`. Add the site's [redirect URL](/wordpress/pro/oauth/#the-redirect-url) to the app. |
| **OAuth client credentials** (unattended) | The same token URL, scope `https://graph.microsoft.com/.default`, application permission `Files.Read.All` |

For files in another person's drive or a SharePoint library, set the sign-in credential's **Scope** to `offline_access Files.Read.All` instead, have an administrator consent (below), and connect again.

`<tenant>` is your tenant ID. For a sign-in, `common` works too, or `consumers` for personal accounts.

## Tenant administrator consent

In a work or school tenant, some permissions can't be granted by the person signing in:

- `Files.Read` reaches your own OneDrive and needs no administrator by default, unless the tenant turned user consent off.
- Files in other people's drives or SharePoint libraries need `Files.Read.All` or `Sites.Read.All`, which a new tenant's default policy doesn't let users grant.
- Client credentials use application permissions, which always need an administrator.

An administrator consents in the Entra admin center (the app's API permissions), or at `https://login.microsoftonline.com/<tenant>/adminconsent?client_id=<id>&redirect_uri=<a redirect URI of the app>`.

## Fields

| Field | Meaning |
| --- | --- |
| Microsoft sign-in | The credential above. |
| Drive | `me` (default), or a drive ID. Client credentials need a drive ID. There is no drive picker: find the ID with Microsoft Graph. |
| Path | A file, or a pattern in its last part, such as `/Exports/stock-*.csv`. It starts with `/`. |

The newest match wins, as for [FTP](/wordpress/pro/connectors/#choosing-the-file). Rename a folder whose name holds `[`, `*` or `?`.

## Later runs

An unchanged file isn't downloaded again.

## Limits

The site's upload limit, and 120 seconds for the fetch, in steps that fit your host's time limit. A download resumes across steps; if the file changes meanwhile, it starts over once. The download comes from the host Graph names (such as `<tenant>-my.sharepoint.com`), over `https`, without the token.

## Errors

| Message or code | What to do |
| --- | --- |
| This sign-in can't read that drive (`AUTH_FAILED`) | Grant `Files.Read.All` with an administrator's consent. |
| `AUTH_FAILED` | **Reconnect**, or check the app's secret. |
| Set drive to a drive ID (`BAD_CONFIG`) | Client credentials have no drive of their own. |
| `NOT_FOUND` | Check the path, folder and drive. |
| `CONNECT_FAILED`, `TIMEOUT`, `TOO_LARGE`, `RATE_LIMITED` | The message says why. |
