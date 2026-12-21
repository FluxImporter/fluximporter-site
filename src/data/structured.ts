/**
 * schema.org structured data (JSON-LD): on the home page, the two free plugins as
 * SoftwareApplications; on each guide, an Article by the maintainer with its FAQPage. Search
 * engines and AI answer engines read it to tell what the product is and who makes it.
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
import { MAINTAINER } from "./maintainer";

/** The square logo search engines may show for the site: a PNG, at least 112 pixels (public/logo-512.png). */
export const LOGO_PATH = "/logo-512.png";

/** Flux Importer, the publisher of the site and of each guide. */
export function organization(site: URL) {
	return {
		"@type": "Organization",
		"@id": `${new URL("/", site).href}#organization`,
		name: "Flux Importer",
		url: new URL("/", site).href,
		logo: new URL(LOGO_PATH, site).href,
	};
}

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
	const flux = organization(site);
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
