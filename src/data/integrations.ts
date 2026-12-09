/**
 * The sources on /integrations/, in the order shown. "Available" rows are in the free plugins (on
 * WordPress, "In review" until the WordPress.org listing is live: WP_IN_REVIEW); "At launch" rows
 * are built and come with Flux Importer Pro when it goes on sale; the rest are plans or requests,
 * and nothing here promises a date.
 */

import { WORDPRESS_ORG_URL } from "../site";

/** The free WordPress plugin is in review for WordPress.org until WORDPRESS_ORG_URL is set. */
export const WP_IN_REVIEW = WORDPRESS_ORG_URL === null;

export type IntegrationStatus = "Available" | "At launch" | "Planned" | "Vote";
export type Plan = "Free" | "Pro" | "Service";

export interface Integration {
	/** Stable id, used in links and as the enquiry source (integrations-<slug>). */
	slug: string;
	name: string;
	category: string;
	status: IntegrationStatus;
	/** Omitted while undecided ("Vote" rows). */
	plan?: Plan;
	/** How it works on EmDash, and on WordPress. Omitted while undecided. */
	emdash?: string;
	wordpress?: string;
	note?: string;
}

/**
 * In the free plugin on each platform: on EmDash, on Node and Cloudflare Workers alike. While
 * WP_IN_REVIEW, the WordPress cell of every Free row shows an "In review" badge instead of "Yes".
 */
const FREE = { emdash: "Node and Workers", wordpress: WP_IN_REVIEW ? "" : "Yes" };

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
		wordpress: WP_IN_REVIEW ? "Through wp_mail()" : "Yes, through wp_mail()",
		note: "A summary email per scheduled run, plus alerts",
	},

	// At launch (Pro): built on both platforms, on sale when Flux Importer Pro is.
	{
		slug: "ftp-sftp-ftps",
		name: "FTP and FTPS",
		category: "File servers",
		status: "At launch",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Direct",
		note: "Explicit FTPS, always verifying the server's certificate. Fetches the newest file matching a path or pattern",
	},
	{
		slug: "sftp",
		name: "SFTP",
		category: "File servers",
		status: "At launch",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Direct",
		note: "Pins the server's host key on first connect and refuses a different one",
	},
	{
		slug: "sql-server",
		name: "SQL Server",
		category: "Databases",
		status: "At launch",
		plan: "Pro",
		emdash: "Direct on Node; via Flux Relay on Workers",
		wordpress: "Via Flux Relay",
		note: "Runs a query and imports its rows as JSON Lines",
	},
	{
		slug: "flux-relay",
		name: "Flux Relay",
		category: "Infrastructure",
		status: "At launch",
		plan: "Pro",
		emdash: "For Workers and sandboxed sites",
		wordpress: "For SQL Server",
		note: "Runs next to a database or file server and serves it over HTTPS. Uses no licence seat",
	},

	// Planned.
	{ slug: "google-sheets", name: "Google Sheets", category: "Spreadsheets", status: "Planned", plan: "Free" },
	{ slug: "s3-r2", name: "S3 / R2 file pickup", category: "Cloud storage", status: "Planned", plan: "Free" },
	// Keeps the old "REST and GraphQL" slug, so enquiries made from that row still say where from.
	{
		slug: "rest-graphql",
		name: "GraphQL APIs",
		category: "APIs",
		status: "Planned",
		plan: "Free",
	},
	{ slug: "api-oauth", name: "OAuth for APIs", category: "APIs", status: "Planned", plan: "Pro" },
	{ slug: "mysql-mariadb", name: "MySQL / MariaDB", category: "Databases", status: "Planned", plan: "Pro" },
	{ slug: "postgresql", name: "PostgreSQL", category: "Databases", status: "Planned", plan: "Pro" },
	{
		slug: "webhooks",
		name: "Webhooks (push ingestion)",
		category: "APIs",
		status: "Planned",
		plan: "Pro",
	},
	{
		slug: "cms-presets",
		name: "Contentful, Sanity, Strapi and Ghost",
		category: "CMS migration",
		status: "Planned",
		plan: "Free",
		note: "Migration presets",
	},
	{
		slug: "wordpress-sync",
		name: "WordPress REST / WXR",
		category: "CMS migration",
		status: "Planned",
		plan: "Pro",
		note: "Recurring sync from a WordPress site",
	},
	{ slug: "airtable", name: "Airtable", category: "Productivity", status: "Planned", plan: "Free" },
	{ slug: "notion", name: "Notion", category: "Productivity", status: "Planned", plan: "Free" },
	{ slug: "shopify", name: "Shopify", category: "E-commerce", status: "Planned", plan: "Pro" },
	{ slug: "woocommerce", name: "WooCommerce", category: "E-commerce", status: "Planned", plan: "Pro" },
	{
		slug: "rss-atom",
		name: "RSS / Atom",
		category: "Feeds",
		status: "Planned",
		plan: "Free",
		note: "Preset",
	},
	{
		slug: "google-merchant",
		name: "Google Merchant feed",
		category: "E-commerce",
		status: "Planned",
		plan: "Free",
		note: "Preset",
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
	{ slug: "oracle", name: "Oracle", category: "Databases", status: "Vote" },
	{ slug: "mongodb", name: "MongoDB", category: "Databases", status: "Vote" },
];

export const STATUSES: IntegrationStatus[] = ["Available", "At launch", "Planned", "Vote"];
export const PLANS: Plan[] = ["Free", "Pro", "Service"];
