import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { guide, jsonLd } from "./data/structured";
import { GUIDES_URL, PRODUCTS, isGuidePath, productOf } from "./site";

type Entry = StarlightRouteData["sidebar"][number];
type Link = Extract<Entry, { type: "link" }>;

function links(entries: Entry[]): Link[] {
	return entries.flatMap((e) => (e.type === "link" ? [e] : links(e.entries)));
}

/** A link to another product's docs, last in each product's sidebar (astro.config.mjs). */
function isCrossLink(entry: Entry): boolean {
	return entry.type === "link" && String(entry.attrs.class ?? "").includes("fx-cross-link");
}

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;

	// The icons are linked in astro.config.mjs (head); drop Starlight's own link to favicon.svg, which
	// would name it twice.
	route.head = route.head.filter((h) => !(h.tag === "link" && h.attrs?.rel === "shortcut icon"));

	// One product's docs at a time: the groups whose links are all under the page's product (WordPress
	// under /wordpress/, EmDash everywhere else), and the link to the other product's docs. The guides
	// (/guides/) are a section of their own: their group, and links to both products' docs.
	const product = productOf(context.url.pathname);
	const guides = isGuidePath(context.url.pathname);
	const root = guides ? GUIDES_URL : PRODUCTS[product].href;
	route.sidebar = route.sidebar.filter((entry) =>
		entry.type === "link" && isCrossLink(entry)
			? entry.href !== root
			: (entry.type === "link" ? [entry] : links(entry.entries)).every((l) => l.href.startsWith(root)),
	);

	if (guides) {
		// Both products' docs, last and in the products' order (EmDash, then WordPress).
		const order = Object.values(PRODUCTS).map((p) => p.href as string);
		const at = (e: Entry) => (e.type === "link" && isCrossLink(e) ? order.indexOf(e.href) : -1);
		route.sidebar = [
			...route.sidebar.filter((e) => at(e) < 0),
			...route.sidebar.filter((e) => at(e) >= 0).sort((a, b) => at(a) - at(b)),
		];
		guidePage(route, context.site ?? context.url);
	}

	// WordPress pages share many titles with EmDash's ("Templates", "Media"): name the product in the
	// browser tab, search results and link previews, unless the title already does.
	const title = route.entry.data.title;
	if (product === "wordpress" && !title.includes("WordPress")) {
		const named = `${title} · WordPress`;
		for (const h of route.head) {
			if (h.tag === "title") h.content = h.content?.replace(title, named);
			if (h.tag === "meta" && h.attrs?.property === "og:title") h.attrs.content = named;
		}
	}

	// Starlight marks only the first link to a page current, which for /wordpress/ is the cross link
	// that the filter above takes out: mark the product's own link instead.
	const path = context.url.pathname;
	const pages = links(route.sidebar).filter((l) => !isCrossLink(l));
	for (const l of pages) if (l.href === path) l.isCurrent = true;

	// Previous and next follow the product's own pages, unless the page sets them itself.
	const at = pages.findIndex((l) => l.isCurrent);
	if (at >= 0) {
		const { prev, next } = route.entry.data;
		if (prev === undefined) route.pagination.prev = pages[at - 1];
		if (next === undefined) route.pagination.next = pages[at + 1];
	}

	// Pages outside the sidebar (an API route such as jobs/create) mark their parent's link current,
	// the longest sidebar link their path starts with, so the sidebar and breadcrumb show where
	// they sit (ApiPage.dc.html: "jobs" is current on jobs/create).
	if (at >= 0) return;
	const parent = pages
		.filter((l) => l.href !== "/" && path.startsWith(l.href))
		.sort((a, b) => b.href.length - a.href.length)[0];
	if (parent) parent.isCurrent = true;
});

/**
 * A guide's own data. Every guide but the index must set platform, plan, updated and 3 to 5 faq
 * entries (the build stops otherwise); `published` is optional and defaults to `updated`. Its "Last updated" date is its `updated`, and its head gets
 * its Article and FAQPage data (src/data/structured.ts).
 */
function guidePage(route: StarlightRouteData, site: URL) {
	const { id, data } = route.entry;
	if (id === "guides") return;
	const { platform, plan, published, updated, faq } = data;
	if (!platform || !plan || !updated || !faq || faq.length < 3 || faq.length > 5) {
		throw new Error(`${id}: a guide needs platform, plan, updated and 3 to 5 faq entries in its frontmatter`);
	}
	route.lastUpdated = updated;
	const graph = guide(site, {
		path: `/${id}/`,
		title: data.title,
		description: data.description,
		platform,
		published,
		updated,
		faq,
	});
	route.head.push({ tag: "script", attrs: { type: "application/ld+json" }, content: jsonLd(graph) });
}
