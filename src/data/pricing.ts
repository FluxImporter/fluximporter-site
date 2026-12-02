/**
 * Plans and prices on /pricing/. Prices are per year, excluding VAT, in whole units of each
 * currency. Flux Importer Pro is in development: nothing here can be bought yet.
 */

export type Currency = "usd" | "eur";

/** An amount in each currency the page offers. */
export type Price = Record<Currency, number>;

export const CURRENCIES: readonly { id: Currency; label: string; symbol: string }[] = [
	{ id: "usd", label: "USD", symbol: "$" },
	{ id: "eur", label: "EUR", symbol: "€" },
];

/** Whether a listed item exists today. */
export type ItemStatus = "available" | "in-development" | "planned";

export interface Item {
	text: string;
	/** Omitted for what the plan's own status already says. */
	status?: ItemStatus;
}

export const CORE = {
	name: "Core",
	price: "Free",
	licence: "MIT",
	summary: "The importer itself, open source.",
	items: [
		{ text: "CSV, JSON, JSON Lines, XML and XLSX files, and URL feeds" },
		{ text: "Visual mapping wizard, with optional AI suggestions (bring your own key)" },
		{ text: "Dry run before every import" },
		{ text: "Schedules for URL feeds" },
		{ text: "Run notifications: a summary email per scheduled run, plus alerts" },
		{ text: "Rollback of any run" },
		{ text: "Record rules" },
		{ text: "MCP tools for AI agents" },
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
	status: "in-development" as ItemStatus,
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
	/** What every Pro tier includes. Everything in Pro is in development unless marked planned. */
	includes: [
		{ text: "Paid connectors: FTP, SFTP and FTPS file servers, and SQL Server" },
		{ text: "MySQL and PostgreSQL connectors", status: "planned" },
		{
			text: "Flux Relay: a small service you run next to a database or file server, so a site that can only make HTTPS requests can import from it",
		},
		{ text: "Pro operations features", status: "planned" },
		{ text: "Updates and email support while your licence is active" },
	] satisfies Item[],
};

/** How a site reaches a source on each platform. */
export type Reach = "Direct" | "Being tested" | "Via Flux Relay";

export interface PlatformRow {
	source: string;
	node: Reach;
	workers: Reach;
	sandboxed: Reach;
	/** Shown after the Node cell, for a value still to be confirmed. */
	nodeTodo?: string;
}

// From the connector spike (FluxImporter/emdash spikes/connectors/FEASIBILITY.md, 2026-11-25):
// native Node ran all three drivers; on local workerd plain FTP worked, SQL Server only without
// encryption, SFTP only with workarounds and FTPS failed; EmDash's sandbox allows HTTPS only.
export const PLATFORMS: PlatformRow[] = [
	{ source: "FTP", node: "Direct", workers: "Being tested", sandboxed: "Via Flux Relay" },
	{ source: "SFTP", node: "Direct", workers: "Via Flux Relay", sandboxed: "Via Flux Relay" },
	{
		source: "FTPS",
		node: "Direct",
		nodeTodo: "TODO(owner): confirm",
		workers: "Via Flux Relay",
		sandboxed: "Via Flux Relay",
	},
	{ source: "SQL Server", node: "Direct", workers: "Via Flux Relay", sandboxed: "Via Flux Relay" },
	{
		source: "HTTPS sources (URL feeds, APIs)",
		node: "Direct",
		workers: "Direct",
		sandboxed: "Direct",
	},
];

/** Custom connector work starts at this price (see /services/). */
export const CUSTOM_CONNECTOR_FROM: Price = { usd: 2400, eur: 2200 };
