---
title: WordPress
description: Flux Importer for WordPress imports CSV, JSON, XML and Excel files, and live URL feeds, into posts, pages, users and terms.
lede: Bring CSV, JSON, XML and Excel files, and live URL feeds, into WordPress posts, pages, users and terms. Map fields in a wizard, preview a dry run, schedule repeats and roll back any run.
---

Flux Importer for WordPress has the same wizard, templates, dry runs, schedules and rollback as the EmDash plugin, and the same template format, so a template exported from one imports on the other.

## Requirements

- WordPress 6.5 or later. Agent abilities need WordPress 6.9 or later.
- PHP 8.1 or later, with the mbstring extension, and cURL for URL sources.

## Install

In the WordPress admin, go to **Plugins > Add New**, upload the plugin's zip, and activate it. Then open **Flux Importer > Imports** and choose **New import**. Only Administrators see the plugin's screens.

## AI agents

- [Imports from AI agents](/wordpress/guides/agents/): turning on Agent access, connecting through the MCP adapter, and what the plugin enforces.
- [Agent tools](/wordpress/reference/agent-tools/): ability names, the REST route and WP-CLI command, and every error code.
