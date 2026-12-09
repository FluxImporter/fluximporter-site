import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { PRODUCTS, productOf } from "./site";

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

	// One product's docs at a time: the groups whose links are all under the page's product (WordPress
	// under /wordpress/, EmDash everywhere else), and the link to the other product's docs.
	const product = productOf(context.url.pathname);
	const root = PRODUCTS[product].href;
	route.sidebar = route.sidebar.filter((entry) =>
		entry.type === "link" && isCrossLink(entry)
			? entry.href !== root
			: (entry.type === "link" ? [entry] : links(entry.entries)).every((l) => l.href.startsWith(root)),
	);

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
