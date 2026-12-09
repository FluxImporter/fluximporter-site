/**
 * Plans and prices on /pricing/. Prices are per year, excluding VAT, in whole units of each
 * currency. Flux Importer Pro is built and goes on sale at launch: nothing here can be bought yet.
 */

export type Currency = "usd" | "eur";

/** An amount in each currency the page offers. */
export type Price = Record<Currency, number>;

export const CURRENCIES: readonly { id: Currency; label: string; symbol: string }[] = [
	{ id: "usd", label: "USD", symbol: "$" },
	{ id: "eur", label: "EUR", symbol: "€" },
];

/** Whether a listed item exists today: "launch" is built and comes with Flux Importer Pro at launch. */
export type ItemStatus = "available" | "launch" | "planned";

export interface Item {
	text: string;
	/** Omitted for what the plan's own status already says. */
	status?: ItemStatus;
}

export const CORE = {
	name: "Core",
	price: "Free",
	licence: "MIT or GPL",
	summary: "The importer itself, for EmDash (MIT licence) and WordPress (GPL-2.0-or-later).",
	items: [
		{ text: "CSV, JSON, JSON Lines, XML and XLSX files, and URL feeds" },
		{ text: "URL feeds with paging, a saved credential, and ETag and Last-Modified checks" },
		{ text: "Visual mapping wizard, with optional AI suggestions (bring your own key)" },
		{ text: "Dry run before every import" },
		{ text: "Schedules for URL feeds, and a webhook trigger to start a run" },
		{ text: "Run notifications: a summary email per scheduled run, plus alerts" },
		{ text: "Rollback of any run" },
		{ text: "Record rules" },
		{ text: "Tools for AI agents: MCP on EmDash, the Abilities API on WordPress" },
		// Typed as Item[] so a later planned item still shows its badge.
	] satisfies Item[] as Item[],
};

export interface ProTier {
	id: "site" | "studio" | "agency";
	name: string;
	sites: string;
	firstYear: Price;
	renewal: Price;
}

export const PRO = {
	name: "Flux Importer Pro",
	status: "launch" as ItemStatus,
	founderOffer: "founders get 40% off the first year",
	tiers: [
		{
			id: "site",
			name: "Pro Site",
			sites: "1 production site, plus unlimited local and staging sites",
			firstYear: { usd: 149, eur: 149 },
			renewal: { usd: 99, eur: 99 },
		},
		{
			id: "studio",
			name: "Pro Studio",
			sites: "Up to 5 production sites",
			firstYear: { usd: 299, eur: 299 },
			renewal: { usd: 199, eur: 199 },
		},
		{
			id: "agency",
			name: "Pro Agency",
			sites: "Unlimited sites",
			firstYear: { usd: 599, eur: 599 },
			renewal: { usd: 399, eur: 399 },
		},
	] satisfies ProTier[],
	/** What every Pro tier includes. Everything in Pro is built unless marked planned. */
	includes: [
		{ text: "Connectors on EmDash and WordPress: FTP, FTPS and SFTP file servers, and SQL Server" },
		{ text: "One licence for both platforms: a site's domain uses one seat, whichever platforms activate it" },
		{ text: "MySQL and PostgreSQL connectors", status: "planned" },
		{
			text: "Flux Relay: a small service you run next to a database or file server, so a site that can only make HTTPS requests can import from it",
		},
		{ text: "Pro operations features", status: "planned" },
		{ text: "Updates and email support while your licence is active" },
	] satisfies Item[],
};

/** How a site reaches a source on each platform. */
export type Reach = "Direct" | "Via Flux Relay";

export interface PlatformRow {
	source: string;
	/** EmDash on Node, on Cloudflare Workers, and as a sandboxed plugin. */
	node: Reach;
	workers: Reach;
	sandboxed: Reach;
	wordpress: Reach;
}

// From the connector spike (FluxImporter/emdash spikes/connectors/FEASIBILITY.md, 2026-11-25):
// native Node ran all three drivers; on local workerd plain FTP worked, SQL Server only without
// encryption, SFTP only with workarounds and FTPS failed; EmDash's sandbox allows HTTPS only.
// Pro's Workers build therefore registers no direct connectors: Workers go through Flux Relay.
// WordPress Pro (FluxImporter/fluximporter-pro) adds FTP, FTPS (cURL) and SFTP (phpseclib) as direct
// sources, and SQL Server only as a Flux Relay setup (connectors.md section 1).
const RELAY = "Via Flux Relay";
export const PLATFORMS: PlatformRow[] = [
	{ source: "FTP", node: "Direct", workers: RELAY, sandboxed: RELAY, wordpress: "Direct" },
	{ source: "SFTP", node: "Direct", workers: RELAY, sandboxed: RELAY, wordpress: "Direct" },
	{ source: "FTPS", node: "Direct", workers: RELAY, sandboxed: RELAY, wordpress: "Direct" },
	{ source: "SQL Server", node: "Direct", workers: RELAY, sandboxed: RELAY, wordpress: RELAY },
	{
		source: "HTTPS sources (URL feeds, APIs)",
		node: "Direct",
		workers: "Direct",
		sandboxed: "Direct",
		wordpress: "Direct",
	},
];

/** Custom connector work starts at this price (see /services/). */
export const CUSTOM_CONNECTOR_FROM: Price = { usd: 2400, eur: 2200 };
