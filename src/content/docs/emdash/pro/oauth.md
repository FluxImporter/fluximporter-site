---
title: Sign in with OAuth 2.0
description: OAuth 2.0 credentials in Flux Importer Pro for EmDash - the site URL and redirect URL, Google, Shopify and other providers, client credentials, Reconnect and errors.
lede: With Flux Importer Pro, a source can sign in with OAuth 2.0, either once in your browser or with a client ID and secret. The importer stores the tokens encrypted and renews them.
sidebar:
  label: OAuth 2.0 sign-in
tableOfContents:
  maxHeadingLevel: 2
---

OAuth credentials need Flux Importer Pro 1.1.0 or later with an active [licence](/emdash/pro/licence/). Signing in, renewing a token and using one all check it.

| Source | Credential |
| --- | --- |
| [URL source](/emdash/guides/url-sources/) | Client credentials (other providers), or a sign-in (Google or other) |
| [GraphQL](/emdash/pro/graphql/) | Client credentials (other providers), or a sign-in (Google or other) |
| [Google Sheets](/emdash/pro/google-sheets/) | A Google sign-in |
| [Shopify](/emdash/pro/shopify/) | A Shopify client credential or sign-in |
| [Dropbox](/emdash/pro/dropbox/) | A sign-in (other providers) |
| [OneDrive](/emdash/pro/onedrive/) | A sign-in or client credentials (other providers) |
| [Drupal](/emdash/pro/drupal/) | Client credentials (other providers) |

A source sends the token as `Authorization: Bearer <token>` (Shopify: `X-Shopify-Access-Token`). Airtable and Notion use their own tokens, not OAuth.

## Before you start

- **The site's public URL** must be `https`. Set `siteUrl` in `emdash({ … })` or `EMDASH_SITE_URL`, or the **Site URL** under **Settings → General**. In development, `http://localhost` and `http://127.0.0.1` work too. Restart the site after you change its configuration.
- **`EMDASH_ENCRYPTION_KEY`** must be set, because secrets and tokens are stored encrypted.

## The redirect URL

For a sign-in, register this exact address with the provider:

```text
https://<your site>/_emdash/api/plugins/fluximporter/oauth/callback
```

The credential dialog shows it with a **Copy** button. Client credentials need no redirect URL.

## Add a credential

On the **Sources** tab, under **Credentials**, choose **Add a credential** and the kind **OAuth 2.0 (sign in)** or **OAuth 2.0 (client credentials)**. Then choose the provider.

For a sign-in, save it, choose **Connect** and approve the access at the provider. Finish in the same browser tab, signed in as the same administrator.

## Google

For [Google Sheets](/emdash/pro/google-sheets/), or any Google API a URL or GraphQL source reads.

1. In your own Google Cloud project, enable the API you read (the Google Sheets API for sheets).
2. Create an OAuth client of the type **Web application** and add the redirect URL.
3. Add the credential with its client ID and client secret.

A Sheets source asks only for `spreadsheets.readonly`. Mind the app's audience:

- **Internal** (Google Workspace) apps need no verification.
- **External** apps left in **Testing** issue sign-ins that expire after 7 days.
- A published **External** app goes through Google's verification, or shows the unverified-app screen with a user cap.

## Shopify

1. Make an app in Shopify's Dev Dashboard with the access scopes `read_products`, and `read_content` for blog articles and pages.
2. Choose how the site signs in:
   - **Client credentials**, when the store is in the same Shopify organisation as the app. No redirect URL.
   - **Sign in**, for any other store. Add the redirect URL and use **custom distribution**. Custom distribution allows one store per app, so make one app for each store.
3. Add the credential with the provider **Shopify**, the store's `myshopify.com` address, the client ID and the client secret.

A credential works only for the store it names. Shopify sign-ins last 90 days without use; after that, **Reconnect**.

## Other providers

- **Sign in:** the authorisation URL, the token URL, the client ID, and the client secret (optional for a public client that uses PKCE only). Scope is optional. PKCE is always sent.
- **Client credentials:** the token URL, client ID and client secret, with an optional scope and audience.

The token URL must be `https` and public (in development, `allowPrivateNetwork` allows a local one). The token must be a `Bearer` token.

## Renewing and disconnecting

The importer renews a token shortly before it expires. When the provider no longer accepts the sign-in, the credential shows **needs to sign in again** and its sources fail with `AUTH_FAILED`: choose **Reconnect**.

Changing the provider, shop, URLs, client ID or scope drops the tokens: connect again. Changing only the client secret keeps them.

**Disconnect** deletes the tokens. Deleting or disconnecting a Google sign-in also revokes it at Google. For Shopify, uninstall the app in the Shopify admin to remove its access. For other providers, remove it in your account there.

## Errors

| What you see | What to do |
| --- | --- |
| Set the site's public URL to an https address | Set the site URL ([above](#before-you-start)). |
| The provider refuses the redirect URL | Register the exact address the credential dialog shows. |
| The sign-in expired or was already used | Connect again. A sign-in must be finished within a few minutes. |
| The sign-in was cancelled or refused | Approve the access, or check the app's settings. |
| The answer came from another shop | Sign in to the store the credential names. |
| Another administrator started this sign-in | Only they can finish it, or start again yourself. |
| `AUTH_FAILED`: the provider refused the client ID or secret | Check both. |
| `AUTH_FAILED` naming a scope | Give the app that scope, then connect again. |
| `CONNECT_FAILED`: the refresh may have succeeded | Try again. If it keeps failing, reconnect. |
| `PRO_REQUIRED` | Install Flux Importer Pro 1.1.0 or later. |
