/**
 * The packages on /services/, each with its own page at /services/<id>/
 * (src/pages/services/[id].astro). Prices exclude VAT and are "from" prices unless `from` is false.
 */

import type { Price } from "./pricing";

export interface ServicePrice {
	amount: Price;
	/** Shown after the amount, such as "per month". */
	per?: string;
	/** What this price buys, when a package has more than one. */
	label?: string;
}

export interface Service {
	/** Anchor and enquiry topic; the enquiry source is services-<id>. */
	id: string;
	name: string;
	/** "from" prices, unless the package has fixed options. */
	from: boolean;
	prices: ServicePrice[];
	summary: string;
	includes: string[];
	/** Omitted when not set. */
	duration?: string;
	note?: string;
	/** The package page: its <title> (before " | Flux Importer") and its opening paragraphs. */
	page: {
		title: string;
		/** The meta description, without the price and duration, which are added from the data. */
		description: string;
		intro: string[];
		/** Docs and pages that go with the package. */
		related: { text: string; href: string }[];
	};
}

export const SERVICES: Service[] = [
	{
		id: "import-setup",
		name: "Import setup",
		from: true,
		prices: [{ amount: { usd: 490, eur: 450 } }],
		summary: "One source and one collection or post type, mapped and running.",
		includes: ["Mapping and transforms", "Dry run", "Schedule", "Rollback test", "Recorded handover"],
		duration: "3-5 working days",
		page: {
			title: "Import setup for EmDash and WordPress",
			description:
				"Flux Importer set up on your EmDash or WordPress site: one CSV, JSON, XML, Excel or feed source mapped into one collection or post type, with a dry run, a schedule, a rollback test and a recorded handover.",
			intro: [
				"Send us your data and where it belongs: an EmDash collection, or a WordPress post type. The data can be a CSV, JSON, XML or Excel file, or a feed URL.",
				"We set up Flux Importer to bring it in: the field mapping and any transforms, a dry run to check the result, a schedule if the data changes, and a rollback test, so you know an import can be undone. You get a recorded handover that walks through the setup.",
			],
			related: [
				{ text: "Your first import", href: "/emdash/first-import/" },
				{ text: "The import wizard", href: "/emdash/guides/wizard/" },
				{ text: "Templates", href: "/emdash/guides/templates/" },
				{ text: "Schedule a URL import", href: "/emdash/guides/schedules/" },
				{ text: "Roll back an import", href: "/emdash/guides/rollback/" },
				{ text: "Your first import on WordPress", href: "/wordpress/first-import/" },
			],
		},
	},
	{
		id: "pro-onboarding",
		name: "Pro onboarding and Relay deployment",
		from: true,
		prices: [{ amount: { usd: 890, eur: 820 } }],
		summary: "Flux Relay deployed next to your SQL Server or SFTP server. Includes 1 year of Pro Site.",
		includes: ["Relay with TLS and a token", "First scheduled sync", "Runbook"],
		duration: "5-7 working days",
		page: {
			title: "Flux Relay deployment for EmDash and WordPress",
			description:
				"Flux Relay deployed next to your SQL Server or SFTP server, with TLS and a token, the first scheduled sync into your EmDash or WordPress site and a runbook. Includes 1 year of Flux Importer Pro Site.",
			intro: [
				"Flux Relay runs next to a database or file server and serves its data over HTTPS, so a site that can't connect to it directly can import from it: SQL Server on WordPress, or any Pro source on EmDash on Cloudflare Workers. We deploy it next to your SQL Server or SFTP server, secured with TLS and a token, set up the first scheduled sync, and write a runbook for your team.",
				"The package includes 1 year of Flux Importer Pro Site. Flux Importer Pro and Flux Relay go on sale at launch: join the waitlist on the pricing page to hear when.",
			],
			related: [
				{ text: "Where each connector runs", href: "/pricing/#platforms" },
				{ text: "Flux Relay on EmDash", href: "/emdash/pro/relay/" },
				{ text: "SQL Server through Flux Relay on WordPress", href: "/wordpress/pro/relay/" },
				{ text: "Flux Importer Pro plans", href: "/pricing/" },
				{ text: "Integrations", href: "/integrations/" },
			],
		},
	},
	{
		id: "custom-connector",
		name: "Custom connector",
		from: true,
		prices: [{ amount: { usd: 2400, eur: 2200 } }],
		summary: "A connector for your ERP, API or database, with tests and docs.",
		includes: ["Connector built for your system", "Tests", "Docs"],
		duration: "2-4 weeks",
		note: "20% off if it can be open-sourced as a Flux connector.",
		page: {
			title: "Custom connector for Flux Importer",
			description:
				"A Flux Importer connector for your ERP, API or database, built for your system with tests and docs, so its data imports into EmDash or WordPress.",
			intro: [
				"When your data lives in a system Flux Importer doesn't read yet, such as an ERP, an API or a database, we build a connector for it, with tests and docs.",
				"If the connector can be open-sourced as a Flux connector, the price is 20% lower, and other sites can use it too.",
			],
			related: [
				{ text: "Sources Flux reads today", href: "/integrations/" },
				{ text: "URL sources and credentials", href: "/emdash/guides/url-sources/" },
				{ text: "Source formats", href: "/emdash/reference/source-formats/" },
				{ text: "URL sources on WordPress", href: "/wordpress/guides/url-sources/" },
			],
		},
	},
	{
		id: "wordpress-migration",
		name: "WordPress to EmDash migration",
		from: true,
		prices: [{ amount: { usd: 1900, eur: 1750 } }],
		summary: "Up to 1,000 posts, with standard ACF fields.",
		includes: [
			"Audit",
			"Import",
			"Custom types and fields, through Flux",
			"Redirect map",
			"Verification report",
		],
		duration: "1-3 weeks",
		note: "Theme build not included.",
		page: {
			title: "WordPress to EmDash migration",
			description:
				"Move a WordPress site's content to EmDash: up to 1,000 posts with standard ACF fields, with an audit, the import, custom types and fields, a redirect map and a verification report.",
			intro: [
				"We move a WordPress site's content into EmDash: up to 1,000 posts, with standard ACF fields. It starts with an audit of your content. Then we import it with Flux Importer, bringing custom post types and fields across.",
				"You also get a redirect map from the old addresses to the new ones, and a verification report on the result. Building the theme isn't included.",
			],
			related: [
				{ text: "Taxonomies, references and bylines", href: "/emdash/guides/taxonomies/" },
				{ text: "Media", href: "/emdash/guides/media/" },
				{ text: "Translations", href: "/emdash/guides/translations/" },
			],
		},
	},
	{
		id: "headless-wordpress",
		name: "Headless WordPress with Astro",
		from: false,
		// TODO(owner): a "from" price, what's included and a typical duration. Until then the
		// package shows "Quoted per project".
		prices: [],
		summary: "An Astro front end for your WordPress site. Editors keep WordPress; Astro builds the pages.",
		includes: [],
		page: {
			title: "Headless WordPress with Astro",
			description:
				"An Astro front end for your WordPress site: your content stays in WordPress, where your editors already work, and Astro builds the pages visitors see.",
			intro: [
				"Keep WordPress for editing, and serve your site from Astro. We build an Astro front end that reads your content from WordPress, so your editors keep the admin they know.",
				"If you'd rather move off WordPress altogether, see the WordPress to EmDash migration: EmDash is a CMS built on Astro.",
			],
			related: [
				{ text: "WordPress to EmDash migration", href: "/services/wordpress-migration/" },
				{ text: "Custom connector", href: "/services/custom-connector/" },
			],
		},
	},
	{
		id: "priority-support",
		name: "Priority support",
		from: false,
		prices: [
			{
				amount: { usd: 290, eur: 270 },
				per: "per month",
				label: "4 hours, next-business-day response",
			},
			{
				amount: { usd: 690, eur: 640 },
				per: "per month",
				label: "10 hours, response within 4 business hours",
			},
		],
		summary: "Hours each month, with a set response time.",
		includes: [],
		duration: "3-month minimum",
		page: {
			title: "Priority support for Flux Importer",
			description:
				"Support hours each month for Flux Importer on EmDash or WordPress, with a set response time: 4 hours with a next-business-day response, or 10 hours with a response within 4 business hours.",
			intro: [
				"Support hours each month for Flux Importer on your sites, with a set response time. Choose 4 hours with a next-business-day response, or 10 hours with a response within 4 business hours.",
				"The minimum term is 3 months.",
			],
			related: [
				{ text: "Error codes", href: "/emdash/reference/error-codes/" },
				{ text: "Job states and record outcomes", href: "/emdash/reference/job-states/" },
				{ text: "Flux Importer for EmDash", href: "/emdash/" },
				{ text: "Flux Importer for WordPress", href: "/wordpress/" },
			],
		},
	},
	{
		id: "sponsored-feature",
		name: "Sponsored feature",
		from: true,
		prices: [{ amount: { usd: 1200, eur: 1100 } }],
		summary: "A feature you need, built into Flux for everyone.",
		includes: ["Credited in the changelog and README"],
		page: {
			title: "Sponsor a Flux Importer feature",
			description:
				"Fund a feature you need in Flux Importer for EmDash or WordPress. It's built into the open-source plugins for everyone, and you're credited in the changelog and README.",
			intro: [
				"Fund a feature you need, and it's built into Flux Importer for everyone. The free plugins are open source, MIT on EmDash and GPL on WordPress, so the feature stays open source.",
				"Sponsors are credited in the changelog and README.",
			],
			related: [
				{ text: "What's planned", href: "/integrations/" },
				{ text: "Flux Importer on GitHub", href: "https://github.com/FluxImporter" },
			],
		},
	},
];

export const HOW_IT_WORKS = [
	{ title: "Enquiry", text: "Tell us what you need." },
	{ title: "Fixed quote", text: "A fixed price and timeline for the work." },
	{ title: "Build", text: "The work, as quoted." },
	{ title: "Handover", text: "The finished setup, handed over to you." },
];

/** The enquiry form's topics on /services/ and the package pages. */
export const ENQUIRY_TOPICS = [
	...SERVICES.map((s) => ({ value: s.id, label: s.name })),
	{ value: "connector-request", label: "Request or vote for a connector" },
	{ value: "other", label: "Something else" },
];

/** "3-5 working days. Theme build not included." from a package's duration and note. */
export const fineprint = (s: Service) =>
	[s.duration, s.note]
		.filter((t): t is string => Boolean(t))
		.map((t) => (t.endsWith(".") ? t : `${t}.`))
		.join(" ");

/** A package's price and duration as a sentence, for its meta description. */
export function priceSentence(s: Service) {
	const p = s.prices[0];
	if (!p) return "Quoted per project.";
	const from = s.from || s.prices.length > 1 ? "From " : "";
	const per = p.per ? ` ${p.per}` : "";
	const duration = s.duration ? `, ${s.duration}` : "";
	const n = (x: number) => x.toLocaleString("en-US");
	return `${from}$${n(p.amount.usd)} (€${n(p.amount.eur)})${per}${duration}, excluding VAT.`;
}
