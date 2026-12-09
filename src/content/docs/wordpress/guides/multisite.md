---
title: Multisite
description: Run Flux Importer on a WordPress multisite network - network or per-site activation, what each site keeps to itself, and how user imports and rollbacks treat network-wide accounts.
lede: On a network, each site imports on its own, with its own templates, sources, schedules, imports and settings. User accounts are the one thing sites share, and the importer treats them with care.
---

## Activate it

Activate Flux Importer for the whole network under **Network Admin → Plugins**, or on single sites from each site's **Plugins** screen.

- **Network activation** sets up the network's sites as time allows; the rest are set up on their first request, as after an update.
- **A site added later**, while the plugin is network-active, is set up as it is created.
- **A site deleted** from the network loses everything Flux Importer kept for it.

There are no network admin screens: each site has its own **Flux Importer** menu, used by that site's Administrators (`manage_options` on the site). A super admin can use it on every site.

## Each site keeps to itself

Every site has its own:

- templates, sources, credentials, schedules and imports, with their logs and journals;
- settings: the AI provider and key, the Last import column, Agent access;
- scheduled event, which runs that site's schedules and rollbacks;
- files, in the site's uploads folder.

Nothing is shared between sites. A template moves from one site to another as a [file](/wordpress/guides/templates/#export-and-import).

`FLUX_IMPORTER_ENCRYPTION_KEY` and `FLUXIMPORTER_AI_API_KEY`, being constants in `wp-config.php`, apply to every site of the network.

## Content is filtered for site Administrators

On a network, only super admins have the `unfiltered_html` capability. An import that runs as a site's Administrator (from the wizard, or a [schedule](/wordpress/guides/schedules/#who-a-schedule-runs-as) that Administrator turned on) has its post content filtered as WordPress filters that user's own saves: scripts, iframes and other markup WordPress doesn't allow them are removed. See also the note on [a cover's alt text](/wordpress/guides/block-layouts/#how-it-behaves-as-a-field).

## Users are network-wide

A user account belongs to the whole network, so user imports follow a few extra rules:

- **Authors.** An **Author** mapping finds only users who are members of this site. A network user who isn't is not found (`author_not_found`).
- **Roles.** The role is this site's. The refused roles (Administrator and any role that can manage users or run code) are refused on every site. See [Users](/wordpress/guides/taxonomies/#users).
- **Capability meta.** An import never writes the capability or user level meta of any site of the network, whatever prefix a key carries.
- **Rollback** of a user import takes each user it created **off this site** and keeps the account, which may belong to other sites. The rollback's log marks each one with the warning `removed_from_site`.
- **Coming back.** When a later import on the same site, under a template with the same owner, has a record with that user's key, it adds the user back to the site with the mapped role and updates them, but only when this site's own import log shows that it created the user and its rollback took them off. A user of another site is never taken over, even under the same owner name: the record fails on the existing username.

## Flux Importer Pro on a network

Each site activates [Flux Importer Pro's licence](/wordpress/pro/install/) on its own **Licence** screen. A seat follows the site's domain: sites of a subdirectory network share a domain and use one seat together; each subdomain or mapped domain is a production domain of its own, unless it is a local, staging or preview host.

## Uninstalling

Deleting the plugin from the network removes its data from every site it ran on. A network too large for one request is cleaned in passes: the admin says "Flux Importer removed its data from part of the network before running out of time. Delete the plugin again to go on where it stopped." WP-CLI (`wp plugin delete flux-importer`) has no time limit and does it in one go.
