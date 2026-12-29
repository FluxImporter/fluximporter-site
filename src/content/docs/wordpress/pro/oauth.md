---
title: OAuth sign-ins
description: OAuth 2.0 credentials for Flux Importer Pro on WordPress - registering your own app with a provider, the redirect URL, client credentials and sign-in, Google and Shopify, and every error.
lede: An OAuth credential lets a source use a sign-in instead of a fixed key. You register your own app with the provider, save its client ID and secret on your site, and connect.
sidebar:
  label: OAuth sign-ins
tableOfContents:
  maxHeadingLevel: 2
---

Nothing goes through a Flux Importer server. Your site talks to the provider directly, with your own app. Flux Importer Pro supplies the sign-in protocol, so a [licence](/wordpress/pro/install/) is needed to connect and to use a token. Flux Importer 1.1.0 or later is needed.

## Where OAuth can be used

| Source | Credential |
| --- | --- |
| A [URL source](/wordpress/guides/url-sources/) | Client credentials (Generic), or sign-in (Generic or Google) |
| [GraphQL](/wordpress/pro/graphql/) | The same as a URL source |
| [Google Sheets](/wordpress/pro/google-sheets/) | Sign-in (Google) |
| [Shopify](/wordpress/pro/shopify/) | Client credentials (Shopify) or sign-in (Shopify) |
| [Dropbox](/wordpress/pro/dropbox/) | A sign-in (other providers) |
| [OneDrive](/wordpress/pro/onedrive/) | A sign-in or client credentials (other providers) |
| [Drupal](/wordpress/pro/drupal/) | Client credentials (other providers) |

Notion's public connections and Airtable's OAuth integrations aren't supported. Use their tokens.

## Before you start

- The site has a public `https` address. A sign-in needs it: **Connect** answers "Set the site's public URL to an https address to sign in with OAuth" otherwise. Development sites may use `http://localhost` or `http://127.0.0.1`.
- You can register an app with the provider.

## Add a credential

1. Open **Flux Importer → Imports**, then **Sources**. Under **Credentials**, choose **Add a credential**.
2. Give it a **Name** and choose the **Kind**: **OAuth client credentials** or **OAuth sign-in**.
3. Choose the **Provider**: **Generic**, **Google** or **Shopify**.
4. Fill in the fields below, and the **Client secret**.
5. **Save credential**.

| Provider | Client credentials asks for | Sign-in asks for |
| --- | --- | --- |
| Generic | Token URL, Client ID, Scope and Audience (optional) | Authorisation URL, Token URL, Client ID, Scope (optional) |
| Google | not offered | Client ID |
| Shopify | Shop domain, Client ID | Shop domain, Client ID |

A **Generic** credential also has **Client authentication**: **HTTP Basic** or **In the request body**. A generic sign-in may leave the secret blank, for a public client that signs in with PKCE alone. Token URLs must be `https`, and follow the same [address rules](/wordpress/guides/url-sources/#allowed-hosts) as URL sources.

The secret and the tokens are stored encrypted and never shown again. Changing the provider, the shop, a URL, the client ID or the scope drops the saved sign-in: connect again.

## The redirect URL

A sign-in needs a redirect URL registered with the provider. The dialog shows it, with a **Copy** button. It is your site's:

```
https://example.com/wp-admin/admin-post.php?action=flux_importer_oauth
```

Register it exactly as shown, query string included.

## Connect

On the credential's row, choose **Connect**. The provider asks you to allow access and sends you back to the Sources tab, which says "Connected. Sources that use this credential can fetch now."

Finish in the same browser tab, signed in as the same WordPress user, within 10 minutes. **Reconnect** signs in again. **Disconnect** removes the saved tokens. For Google it also revokes the grant. For Shopify, uninstall the app from the store. For a generic provider, remove its access in your account there.

## Google

Make a **Web application** OAuth client in your own Google Cloud project, enable the Google Sheets API, and add the redirect URL. The sign-in asks only for `spreadsheets.readonly`.

- An **Internal** app (Google Workspace) needs no verification.
- An **External** app left in **Testing** issues refresh tokens that expire after 7 days. You would reconnect every week.
- A published External app with this scope goes through Google's verification, or shows the unverified-app screen with its user cap.

## Shopify

See [Register a Shopify app](/wordpress/pro/shopify/#register-a-shopify-app). One app serves one store.

## Errors

| Message or code | What to do |
| --- | --- |
| "The provider refused the client ID or secret" (`AUTH_FAILED`) | Check both, and save the credential again. |
| "Reconnect …: the provider no longer accepts the saved sign-in" (`AUTH_FAILED`) | **Reconnect** the credential. Every source using it fails until you do. |
| "The sign-in expired, was already used, or the credential changed. Connect again." | Choose **Connect** again and finish within 10 minutes, in the same tab. |
| "The sign-in was refused at the provider." | Allow access at the provider, then connect again. |
| "The answer didn't come from the expected provider." or "The provider's answer couldn't be verified." | Connect again. Check the client secret. |
| "The answer came from another Shopify store." | Sign in to the store named in the credential. |
| "This sign-in was started by another user." | Connect from the account that will finish it. |
| "The refresh may have succeeded; try again, and reconnect if it keeps failing" (`CONNECT_FAILED`) | Fetch again. Reconnect if it repeats. |
| `PRO_REQUIRED`, "needs Flux Importer Pro" | Activate Pro and its licence. |
