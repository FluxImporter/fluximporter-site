/**
 * Questions on /pricing/. Answers are plain text, with one optional link each. An answer that
 * starts with "TODO(owner)" is shown as a placeholder until the owner supplies it.
 */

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
			"Everything in the free Core plugin, plus the paid connectors (FTP, SFTP and FTPS file servers, and SQL Server; MySQL and PostgreSQL are planned), Flux Relay, the Pro operations features as they're built, and updates and email support while your licence is active.",
			"Pro is in development. Nothing in Pro can be bought yet; join the waitlist to hear when it can.",
		],
	},
	{
		id: "site-counting",
		question: "What counts as a site?",
		answer: [
			"Tiers count production sites: 1 for Pro Site, up to 5 for Pro Studio, unlimited for Pro Agency. Local and staging copies don't count.",
			"TODO(owner): how a production site is identified (for example, by domain).",
		],
	},
	{
		id: "lapse",
		question: "What happens when my licence lapses?",
		answer: [
			"The installed version keeps working. Updates, Flux Relay images and support stop until you renew.",
		],
	},
	{
		id: "renewal",
		question: "How much is the renewal, and does it renew automatically?",
		answer: [
			"After the first year, Pro Site renews at $99 / €99, Pro Studio at $199 / €199 and Pro Agency at $399 / €399 per year.",
			"TODO(owner): whether renewal is automatic, and how to turn it off.",
		],
	},
	{
		id: "refunds",
		question: "Can I get a refund?",
		answer: ["Yes: within 30 days of buying, with no questions asked."],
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
		question: "Do the connectors work on Cloudflare Workers or in sandboxed plugins?",
		answer: [
			"It depends on the source. HTTPS sources work everywhere. File servers and SQL Server connect directly on Node, and through Flux Relay on Cloudflare Workers and from sandboxed plugins, with plain FTP on Workers still being tested.",
		],
		link: { text: "See which sources work where", href: "#platforms" },
	},
	{
		id: "core-free",
		question: "Is the core really free?",
		answer: [
			"Yes. The Flux Importer plugin for EmDash is open source under the MIT licence, and everything it does today is free, including schedules, rollback and the MCP tools for AI agents.",
		],
		link: { text: "The source on GitHub", href: "https://github.com/FluxImporter/emdash" },
	},
	{
		id: "founders",
		question: "What is founder pricing?",
		answer: [
			"Waitlist members get 40% off the first year of any Pro tier, until 60 days after Pro launches.",
		],
	},
	{
		id: "lifetime",
		question: "Is there a lifetime licence?",
		answer: ["No. Pro is a yearly licence."],
	},
];
