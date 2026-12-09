/**
 * schema.org structured data (JSON-LD): on the home page, the two free plugins as
 * SoftwareApplications; on the services pages, the maintainer as a Person, and each package as a
 * Service with its prices as Offers; on each guide, an Article by the maintainer with its FAQPage. Search engines and AI answer engines read it to tell what the
 * product is, who offers what, and for how much.
 */

import {
	DOCS_URL,
	EMDASH_GITHUB_URL,
	GUIDES_URL,
	EMDASH_VERSION,
	NPM_URL,
	WORDPRESS_DOCS_URL,
	WORDPRESS_GITHUB_URL,
	WORDPRESS_ORG_URL,
	WORDPRESS_VERSION,
} from "../site";
import { CURRENCIES } from "./pricing";
import { MAINTAINER } from "./maintainer";
import type { Service } from "./services";

/** The free plugins, one per platform. WordPress gets its version and listing once it's on WordPress.org. */
export function plugins(site: URL) {
	const free = { "@type": "Offer", price: 0, priceCurrency: "USD" };
	return [
		{
			"@type": "SoftwareApplication",
			"@id": `${new URL(DOCS_URL, site).href}#software`,
			name: "Flux Importer for EmDash",
			description:
				"Imports CSV, JSON, XML and Excel files, and URL feeds, into EmDash collections, with a visual mapping wizard, dry runs, schedules and rollback.",
			applicationCategory: "DeveloperApplication",
			operatingSystem: "EmDash 1.6 or later, on Node or Cloudflare Workers",
			softwareVersion: EMDASH_VERSION.replace(/^v/, ""),
			license: "https://opensource.org/license/mit",
			url: new URL(DOCS_URL, site).href,
			downloadUrl: NPM_URL,
			sameAs: [EMDASH_GITHUB_URL, NPM_URL],
			offers: free,
		},
		{
			"@type": "SoftwareApplication",
			"@id": `${new URL(WORDPRESS_DOCS_URL, site).href}#software`,
			name: "Flux Importer for WordPress",
			description:
				"Imports CSV, JSON, XML and Excel files, and URL feeds, into WordPress posts, pages, users and terms, with a mapping wizard, dry runs, schedules and rollback.",
			applicationCategory: "DeveloperApplication",
			operatingSystem: "WordPress 6.5 or later, PHP 8.1 or later",
			license: "https://www.gnu.org/licenses/gpl-2.0.html",
			url: new URL(WORDPRESS_DOCS_URL, site).href,
			sameAs: [WORDPRESS_GITHUB_URL],
			...(WORDPRESS_ORG_URL ? { softwareVersion: WORDPRESS_VERSION.replace(/^v/, ""), downloadUrl: WORDPRESS_ORG_URL } : {}),
			offers: free,
		},
	];
}

export const servicesUrl = (site: URL) => new URL("/services/", site).href;
export const serviceUrl = (site: URL, s: Service) => new URL(`/services/${s.id}/`, site).href;

export function person(site: URL) {
	return {
		"@type": "Person",
		"@id": `${servicesUrl(site)}#maintainer`,
		name: MAINTAINER.name,
		jobTitle: MAINTAINER.role,
		description: `${MAINTAINER.role} with ${MAINTAINER.years} years of experience. ${MAINTAINER.bio}`,
		image: new URL(MAINTAINER.photoLarge.src, site).href,
		address: { "@type": "PostalAddress", addressCountry: MAINTAINER.country },
		sameAs: MAINTAINER.links.map((l) => l.href),
	};
}

/** One Offer per price and currency. "From" prices are minimums; monthly prices are per month. */
function offers(site: URL, s: Service) {
	return s.prices.flatMap((p) =>
		CURRENCIES.map((c) => ({
			"@type": "Offer",
			url: serviceUrl(site, s),
			...(p.label ? { name: p.label } : {}),
			price: p.amount[c.id],
			priceCurrency: c.id.toUpperCase(),
			priceSpecification: {
				"@type": p.per ? "UnitPriceSpecification" : "PriceSpecification",
				...(s.from ? { minPrice: p.amount[c.id] } : { price: p.amount[c.id] }),
				priceCurrency: c.id.toUpperCase(),
				valueAddedTaxIncluded: false,
				...(p.per ? { unitText: "month" } : {}),
			},
		})),
	);
}

export function service(site: URL, s: Service) {
	return {
		"@type": "Service",
		"@id": `${serviceUrl(site, s)}#service`,
		name: s.name,
		serviceType: s.page.title,
		description: s.page.description,
		url: serviceUrl(site, s),
		provider: { "@id": `${servicesUrl(site)}#maintainer` },
		...(s.prices.length > 0 ? { offers: offers(site, s) } : {}),
	};
}

/** Who writes the guides: their byline (PageTitle.astro) and their Article's author. */
export const GUIDE_AUTHOR = {
	name: MAINTAINER.name,
	url: MAINTAINER.links.find((l) => l.text === "GitHub")?.href ?? "https://github.com/danlapteacru",
};

/** What a guide's structured data is built from: its URL path and its frontmatter. */
export interface GuideData {
	path: string;
	title: string;
	description?: string;
	platform: "emdash" | "wordpress";
	/** First published: the Article's datePublished. Defaults to `updated`. */
	published?: Date;
	/** Last checked against the plugin: the Article's dateModified. */
	updated: Date;
	faq: { q: string; a: string }[];
}

/**
 * A guide (/guides/<slug>/) as an Article about the plugin for its platform, written by the
 * maintainer and published by Flux Importer, with its questions and answers as a FAQPage and its
 * place under Guides as a BreadcrumbList.
 */
export function guide(site: URL, g: GuideData) {
	const url = new URL(g.path, site).href;
	const day = (d: Date) => d.toISOString().slice(0, 10);
	const flux = { "@type": "Organization", name: "Flux Importer", url: new URL("/", site).href };
	const software =
		g.platform === "wordpress"
			? { name: "Flux Importer for WordPress", url: new URL(WORDPRESS_DOCS_URL, site).href }
			: { name: "Flux Importer for EmDash", url: new URL(DOCS_URL, site).href };
	return [
		{
			"@type": "Article",
			"@id": `${url}#article`,
			headline: g.title,
			...(g.description ? { description: g.description } : {}),
			url,
			mainEntityOfPage: url,
			datePublished: day(g.published ?? g.updated),
			dateModified: day(g.updated),
			inLanguage: "en",
			author: { "@type": "Person", ...GUIDE_AUTHOR },
			publisher: flux,
			about: { "@type": "SoftwareApplication", ...software },
		},
		{
			"@type": "FAQPage",
			"@id": `${url}#faq`,
			url,
			mainEntity: g.faq.map((f) => ({
				"@type": "Question",
				name: f.q,
				acceptedAnswer: { "@type": "Answer", text: f.a },
			})),
		},
		{
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: "Flux Importer", item: new URL("/", site).href },
				{ "@type": "ListItem", position: 2, name: "Guides", item: new URL(GUIDES_URL, site).href },
				{ "@type": "ListItem", position: 3, name: g.title, item: url },
			],
		},
	];
}

/** A JSON-LD document, safe to put inside a <script> element. */
export function jsonLd(graph: object[]) {
	return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
