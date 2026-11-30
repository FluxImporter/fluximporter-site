/** The packages on /services/. Prices exclude VAT and are "from" prices unless `fixed`. */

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
}

export const SERVICES: Service[] = [
	{
		id: "import-setup",
		name: "Import setup",
		from: true,
		prices: [{ amount: { usd: 490, eur: 450 } }],
		summary: "One source and one collection, mapped and running.",
		includes: ["Mapping and transforms", "Dry run", "Schedule", "Rollback test", "Recorded handover"],
		duration: "3-5 working days",
	},
	{
		id: "pro-onboarding",
		name: "Pro onboarding and Relay deployment",
		from: true,
		prices: [{ amount: { usd: 890, eur: 820 } }],
		summary: "Flux Relay deployed next to your SQL Server or SFTP server. Includes 1 year of Pro Site.",
		includes: ["Relay with TLS and a token", "First scheduled sync", "Runbook"],
		duration: "5-7 working days",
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
	},
	{
		id: "sponsored-feature",
		name: "Sponsored feature",
		from: true,
		prices: [{ amount: { usd: 1200, eur: 1100 } }],
		summary: "A feature you need, built into Flux for everyone.",
		includes: ["Credited in the changelog and README"],
	},
];

export const HOW_IT_WORKS = [
	{ title: "Enquiry", text: "Tell us what you need." },
	{ title: "Fixed quote", text: "A fixed price and timeline for the work." },
	{ title: "Build", text: "The work, as quoted." },
	{ title: "Handover", text: "The finished setup, handed over to you." },
];
