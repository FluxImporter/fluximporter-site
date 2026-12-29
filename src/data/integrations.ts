/**
 * The sources on /integrations/, in the order shown. "Available" rows are in the free plugins (on
 * WordPress, from the GitHub release while the WordPress.org listing is in review), or in Flux Importer
 * Pro where the plan is Pro; the rest are plans or requests, and nothing here promises a date.
 */

import { WORDPRESS_ORG_URL } from "../site";

/** The free WordPress plugin's WordPress.org listing is in review until WORDPRESS_ORG_URL is set. */
export const WP_IN_REVIEW = WORDPRESS_ORG_URL === null;

export type IntegrationStatus = "Available" | "Planned" | "Vote";
export type Plan = "Free" | "Pro" | "Service";

export interface Integration {
	/** Stable id, used in links and as the enquiry source (integrations-<slug>). */
	slug: string;
	name: string;
	/** A shorter name for running text, such as "FTP, FTPS" for the "FTP and FTPS" row, when the full one reads badly in a list. */
	shortName?: string;
	category: string;
	status: IntegrationStatus;
	/** Omitted while undecided ("Vote" rows). */
	plan?: Plan;
	/** How it works on EmDash, and on WordPress. Omitted while undecided. */
	emdash?: string;
	wordpress?: string;
	note?: string;
	/** False for a sign-in or a preset rather than a source, so running text doesn't call it one. */
	source?: false;
}

/**
 * In the free plugin on each platform: on EmDash, on Node and Cloudflare Workers alike.
 */
const FREE = { emdash: "Node and Workers", wordpress: "Yes" };

/** A Pro source read over HTTPS: the site connects itself, on every platform, without Flux Relay. */
const PRO_HTTPS = { emdash: "Node and Workers", wordpress: "Yes" };

// TODO(owner): verify Hyperdrive usage from EmDash plugins before naming it for any database
// connector here or on /pricing/.

export const INTEGRATIONS: Integration[] = [
	// Available (Free): the formats and URL feeds the released plugins read.
	{ slug: "csv", name: "CSV", category: "Files", status: "Available", plan: "Free", ...FREE, note: "Any delimiter" },
	{
		slug: "json",
		name: "JSON",
		category: "Files",
		status: "Available",
		plan: "Free",
		...FREE,
		note: "JSON and JSON Lines",
	},
	{ slug: "xml", name: "XML", category: "Files", status: "Available", plan: "Free", ...FREE },
	{
		slug: "xlsx",
		name: "XLSX",
		category: "Files",
		status: "Available",
		plan: "Free",
		...FREE,
		note: "Excel workbooks",
	},
	{
		slug: "url-feeds",
		name: "URL feeds (HTTP/HTTPS)",
		category: "Feeds",
		status: "Available",
		plan: "Free",
		...FREE,
		note: "On demand or on a schedule, with a saved credential. ETag and Last-Modified skip unchanged feeds, and a webhook trigger lets another system start a scheduled run",
	},
	{
		slug: "rest-apis",
		name: "REST APIs with pagination",
		category: "APIs",
		status: "Available",
		plan: "Free",
		...FREE,
		note: "JSON or JSON Lines over GET: Link header, next URL, page number or offset",
	},
	{
		slug: "run-notifications",
		name: "Run notifications",
		category: "Operations",
		status: "Available",
		plan: "Free",
		emdash: "Needs an email provider in EmDash",
		wordpress: "Yes, through wp_mail()",
		note: "A summary email per scheduled run, plus alerts",
	},

	// Pro: on both platforms, with Flux Importer Pro.
	{
		slug: "ftp-sftp-ftps",
		name: "FTP and FTPS",
		shortName: "FTP, FTPS",
		category: "File servers",
		status: "Available",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Direct",
		note: "Explicit FTPS, always verifying the server's certificate. Fetches the newest file matching a path or pattern",
	},
	{
		slug: "sftp",
		name: "SFTP",
		category: "File servers",
		status: "Available",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Direct",
		note: "Pins the server's host key on first connect and refuses a different one",
	},
	{
		slug: "sql-server",
		name: "SQL Server",
		category: "Databases",
		status: "Available",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Via Flux Relay",
		note: "Runs a query and imports its rows as JSON Lines",
	},
	{
		slug: "flux-relay",
		name: "Flux Relay",
		category: "Infrastructure",
		status: "Available",
		plan: "Pro",
		emdash: "For Cloudflare Workers sites",
		wordpress: "For SQL Server",
		note: "Runs next to a database or file server and serves it over HTTPS. Uses no licence seat",
	},

	// Pro, from 1.1.0: services, CMSs, stores and feed presets, run by the site itself on every platform.
	{
		slug: "google-sheets",
		name: "Google Sheets",
		category: "Spreadsheets",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "A published sheet already imports as a CSV URL with the free plugin. Pro reads private sheets with a service account or a Google sign-in, with a tab picker",
	},
	{
		slug: "s3-r2",
		name: "S3 / R2 file pickup",
		shortName: "S3 / R2",
		category: "Cloud storage",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "The newest file matching a key or pattern, from AWS S3, Cloudflare R2 or another S3-compatible store",
	},
	// Keeps the old "REST and GraphQL" slug, so enquiries made from that row still say where from.
	{
		slug: "rest-graphql",
		name: "GraphQL APIs",
		shortName: "GraphQL",
		category: "APIs",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "A query's records, paged by Relay cursor or offset",
	},
	{
		slug: "api-oauth",
		name: "OAuth for APIs",
		category: "APIs",
		status: "Available",
		plan: "Pro",
		source: false,
		...PRO_HTTPS,
		note: "OAuth 2.0 credentials for URL, GraphQL, Google Sheets and Shopify sources, with your own OAuth client",
	},
	{ slug: "mysql-mariadb", name: "MySQL / MariaDB", category: "Databases", status: "Planned", plan: "Pro" },
	{ slug: "postgresql", name: "PostgreSQL", category: "Databases", status: "Planned", plan: "Pro" },
	{
		slug: "cms-presets",
		name: "Contentful, Sanity, Strapi and Ghost",
		shortName: "Contentful, Sanity, Strapi, Ghost",
		category: "CMS migration",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "A source and a migration preset for each",
	},
	{
		slug: "wordpress-sync",
		name: "WordPress REST / WXR",
		shortName: "WordPress",
		category: "CMS migration",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "Recurring sync from a WordPress site's REST API, or an import from its export file",
	},
	{
		slug: "airtable",
		name: "Airtable",
		category: "Productivity",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "A table or view",
	},
	{
		slug: "notion",
		name: "Notion",
		category: "Productivity",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "A data source, with its pages' content if you choose",
	},
	{
		slug: "shopify",
		name: "Shopify",
		category: "E-commerce",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "Products, collections, blog articles or pages. Push updates for products and collections",
	},
	{
		slug: "woocommerce",
		name: "WooCommerce",
		category: "E-commerce",
		status: "Available",
		plan: "Pro",
		...PRO_HTTPS,
		note: "Products with their variations, or product categories. Push updates for products",
	},
	{
		slug: "rss-atom",
		name: "RSS / Atom",
		category: "Feeds",
		status: "Available",
		plan: "Pro",
		source: false,
		...PRO_HTTPS,
		note: "An RSS feed is XML, so a basic import already works with the free plugin's URL sources. Pro adds a preset that maps the feed's fields",
	},
	{
		slug: "google-merchant",
		name: "Google Merchant feed",
		category: "E-commerce",
		status: "Available",
		plan: "Pro",
		source: false,
		...PRO_HTTPS,
		note: "Preset",
	},

	// Planned.
	{
		slug: "webhooks",
		name: "Webhooks (push ingestion)",
		category: "APIs",
		status: "Planned",
		plan: "Pro",
	},

	// Vote: not planned yet; requests decide.
	{
		slug: "cloud-drives",
		name: "Google Drive, Dropbox, OneDrive",
		category: "Cloud storage",
		status: "Vote",
	},
	{
		slug: "email-attachments",
		name: "Email attachments (Gmail, Microsoft 365, IMAP)",
		category: "Email",
		status: "Vote",
	},
	{ slug: "salesforce", name: "Salesforce", category: "CRM", status: "Vote" },
	{ slug: "hubspot", name: "HubSpot", category: "CRM", status: "Vote" },
	{ slug: "business-central", name: "Business Central", category: "ERP", status: "Vote" },
	{ slug: "odoo", name: "Odoo", category: "ERP", status: "Vote" },
	{ slug: "sap", name: "SAP", category: "ERP", status: "Vote" },
	{ slug: "akeneo", name: "Akeneo", category: "PIM", status: "Vote" },
	{ slug: "webflow", name: "Webflow", category: "CMS migration", status: "Vote" },
	{ slug: "drupal", name: "Drupal", category: "CMS migration", status: "Vote" },
	{ slug: "passle", name: "Passle", category: "CMS migration", status: "Vote" },
	{ slug: "oracle", name: "Oracle", category: "Databases", status: "Vote" },
	{ slug: "mongodb", name: "MongoDB", category: "Databases", status: "Vote" },
];

export const STATUSES: IntegrationStatus[] = ["Available", "Planned", "Vote"];
export const PLANS: Plan[] = ["Free", "Pro", "Service"];
