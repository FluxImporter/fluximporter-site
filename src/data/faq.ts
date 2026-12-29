/**
 * Questions on /pricing/. Answers are plain text, with one optional link each. An answer that
 * starts with "TODO(owner)" is shown as a placeholder until the owner supplies it.
 */

import { FOUNDER_OFFER_ENDS } from "./launch";

export interface Faq {
	id: string;
	question: string;
	answer: string[];
	link?: { text: string; href: string };
}

export const FAQ: Faq[] = [
	{
		id: "pro-includes",
		question: "What does Pro include?",
		answer: [
			"Everything in the free Core plugin, plus the paid connectors on EmDash and WordPress (FTP, FTPS and SFTP file servers, and SQL Server; MySQL and PostgreSQL are planned; and sources for services, CMSs and stores, such as Google Sheets, Airtable, Notion, WordPress and Shopify), Flux Relay, the Pro operations features as they're built, and updates and email support while your licence is active.",
		],
	},
	{
		id: "site-counting",
		question: "What counts as a site?",
		answer: [
			"Tiers count production sites: 1 for Pro Site, up to 5 for Pro Studio, unlimited for Pro Agency. A site is counted by its domain, without \"www.\", so example.com and www.example.com are one site.",
			"One Flux Importer Pro licence covers EmDash and WordPress. A site uses one of your licence's places whichever platforms activate it.",
			"Local, staging and preview copies don't count: localhost, IP addresses, single-label hosts without a dot (such as wordpress or db), domains ending in .local, .test, .localhost or .example, hosts starting with staging., stage., dev. or preview., and preview domains on pages.dev, workers.dev, vercel.app and netlify.app. Deactivating Pro on a site frees its place for another.",
		],
		link: { text: "Licences and plans in the Terms", href: "/terms/#licences-and-plans" },
	},
	{
		id: "lapse",
		question: "What happens when my licence lapses?",
		answer: [
			"The installed version keeps working. Updates, Flux Relay images and support stop until you buy a new licence.",
		],
	},
	{
		id: "renewal",
		question: "How much is the renewal, and does it renew automatically?",
		answer: [
			"After the first year, Pro Site renews at $99 / €99, Pro Studio at $199 / €199 and Pro Agency at $399 / €399 per year.",
			"Yes, it renews automatically every year at the renewal price, through Paddle, our merchant of record. You can cancel any time, in Paddle's customer portal, from the link in your Paddle receipt email, or by emailing us; your licence stays active until the end of the year you've paid for.",
		],
		link: { text: "Payment and renewal in the Terms", href: "/terms/#payment-and-renewal" },
	},
	{
		id: "refunds",
		question: "Can I get a refund?",
		answer: [
			"Yes: within 30 days of buying or renewing Flux Importer Pro, you can have a full refund with no questions asked. Ask Paddle or email us.",
			"A refund ends the licence: Pro stops on your sites the next time they check the licence. To use Pro again, buy a new licence.",
		],
		link: { text: "Refund policy", href: "/refund-policy/" },
	},
	{
		id: "vat",
		question: "Do prices include VAT? Do I get an invoice?",
		answer: [
			"Prices exclude VAT. VAT is added at checkout where it applies, and you get an invoice for every purchase.",
		],
	},
	{
		id: "platforms",
		question: "Do the connectors work on WordPress and on Cloudflare Workers?",
		answer: [
			"It depends on the source. URL feeds and other HTTPS sources connect directly everywhere the importer runs. On EmDash, file servers and SQL Server connect directly on Node, and through Flux Relay on Cloudflare Workers. On WordPress, file servers connect directly and SQL Server goes through Flux Relay. On EmDash, Flux Importer and Pro are native plugins, so they don't run on a site that allows only sandboxed plugins.",
		],
		link: { text: "See which sources work where", href: "#platforms" },
	},
	{
		id: "core-free",
		question: "Is the core really free?",
		answer: [
			"Yes. Both Flux Importer plugins are open source, the EmDash plugin under the MIT licence and the WordPress plugin under GPL-2.0-or-later, and everything they do today is free, including schedules, rollback and the tools for AI agents.",
		],
		link: { text: "The source on GitHub", href: "https://github.com/FluxImporter" },
	},
	{
		id: "founders",
		question: "What is founder pricing?",
		answer: [
			`Everyone who joined the waitlist before launch gets the founder code by email. It takes 40% off the first year of any Pro tier, entered at checkout, and works until ${FOUNDER_OFFER_ENDS.text}.`,
		],
	},
	{
		id: "lifetime",
		question: "Is there a lifetime licence?",
		answer: ["No. Pro is a yearly licence."],
	},
];
