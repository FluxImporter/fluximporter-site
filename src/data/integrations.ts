/**
 * The sources on /integrations/, in the order shown. Only "Available" rows exist in the released
 * plugin; the rest are plans or requests, and nothing here promises a date.
 */

export type IntegrationStatus = "Available" | "In development" | "Planned" | "Vote";
export type Plan = "Free" | "Pro" | "Service";

export interface Integration {
	/** Stable id, used in links and as the enquiry source (integrations-<slug>). */
	slug: string;
	name: string;
	category: string;
	status: IntegrationStatus;
	/** Omitted while undecided ("Vote" rows). */
	plan?: Plan;
	/** Where it runs: Workers, Node, Relay. Omitted while undecided. */
	runtime?: string;
	note?: string;
}

/** Available in the released plugin, on Node and Cloudflare Workers alike. */
const BOTH = "Workers, Node";

// TODO(owner): verify Hyperdrive usage from EmDash plugins before naming it for any database
// connector here or on /pricing/.

export const INTEGRATIONS: Integration[] = [
	// Available (Free): the formats and URL feeds the released plugin reads.
	{ slug: "csv", name: "CSV", category: "Files", status: "Available", plan: "Free", runtime: BOTH },
	{
		slug: "json",
		name: "JSON",
		category: "Files",
		status: "Available",
		plan: "Free",
		runtime: BOTH,
		note: "JSON and JSON Lines",
	},
	{ slug: "xml", name: "XML", category: "Files", status: "Available", plan: "Free", runtime: BOTH },
	{
		slug: "xlsx",
		name: "XLSX",
		category: "Files",
		status: "Available",
		plan: "Free",
		runtime: BOTH,
		note: "Excel workbooks",
	},
	{
		slug: "url-feeds",
		name: "URL feeds (HTTP/HTTPS)",
		category: "Feeds",
		status: "Available",
		plan: "Free",
		runtime: BOTH,
		note: "Fetched on demand or on a schedule, with an optional header credential",
	},
	{
		slug: "rest-apis",
		name: "REST APIs with pagination",
		category: "APIs",
		status: "Available",
		plan: "Free",
		runtime: BOTH,
		note: "JSON or JSON Lines over GET: Link header, next URL, page number or offset",
	},
	{
		slug: "run-notifications",
		name: "Run notifications",
		category: "Operations",
		status: "Available",
		plan: "Free",
		runtime: BOTH,
		note: "A summary email per scheduled run, plus alerts; needs an email provider in EmDash",
	},

	// In development (Pro).
	{
		slug: "ftp-sftp-ftps",
		name: "FTP, SFTP and FTPS",
		category: "File servers",
		status: "In development",
		plan: "Pro",
		runtime: "Node, Relay",
		note: "See the platform table on the pricing page",
	},
	{
		slug: "sql-server",
		name: "SQL Server",
		category: "Databases",
		status: "In development",
		plan: "Pro",
		runtime: "Node, Relay",
		note: "See the platform table on the pricing page",
	},
	{
		slug: "flux-relay",
		name: "Flux Relay",
		category: "Infrastructure",
		status: "In development",
		plan: "Pro",
		runtime: "Relay",
		note: "Runs next to a database or file server and serves it over HTTPS",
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
		note: "Recurring sync",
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

export const STATUSES: IntegrationStatus[] = ["Available", "In development", "Planned", "Vote"];
export const PLANS: Plan[] = ["Free", "Pro", "Service"];
