// /llms.txt (https://llmstxt.org): an index of the site's pages for AI agents, built from the
// docs collection, so it lists every published page without being kept up to date by hand.
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { SERVICES, priceSentence } from "../data/services";

// Not useful to an agent: the 404 page, the security page not written yet, and the checkout
// confirmation page.
const SKIP = new Set(["404", "security", "pricing/thanks"]);
const PRODUCT = new Set(["index", "integrations", "pricing", "services"]);
/** The guides index and the guides: worked examples with sample files, listed apart from the docs. */
const isGuide = (id: string) => id === "guides" || id.startsWith("guides/");

export const GET: APIRoute = async ({ site }) => {
	const entries = (await getCollection("docs", (e) => !e.data.draft && !SKIP.has(e.id))).sort((a, b) =>
		a.id.localeCompare(b.id),
	);
	const line = (e: (typeof entries)[number]) => {
		const url = new URL(e.id === "index" ? "/" : `/${e.id}/`, site);
		return `- [${e.data.title}](${url})${e.data.description ? `: ${e.data.description}` : ""}`;
	};
	const body = [
		"# Flux Importer",
		"",
		"> Flux Importer imports CSV, JSON, XML, XLSX and URL feeds into EmDash collections and WordPress posts, pages, users and terms, with saved templates, dry runs, schedules and rollback. The EmDash plugin is MIT licensed (npm: @fluximporter/emdash); the WordPress plugin is GPL-2.0-or-later (slug: flux-importer). EmDash docs are under /emdash/, WordPress docs under /wordpress/, and worked examples with sample files under /guides/. Flux Importer Pro, a paid add-on that goes on sale at launch, adds FTP, FTPS, SFTP and SQL Server sources on both platforms, with Flux Relay for SQL Server on WordPress and for every Pro source on EmDash on Cloudflare Workers or in a sandbox; one licence covers both platforms.",
		"",
		"## Product",
		"",
		...entries.filter((e) => PRODUCT.has(e.id)).map(line),
		"",
		"## Services",
		"",
		...SERVICES.map(
			(s) => `- [${s.page.title}](${new URL(`/services/${s.id}/`, site)}): ${s.page.description} ${priceSentence(s)}`,
		),
		"",
		"## Guides",
		"",
		...entries.filter((e) => isGuide(e.id)).map(line),
		"",
		"## Docs",
		"",
		...entries.filter((e) => !PRODUCT.has(e.id) && !isGuide(e.id)).map(line),
		"",
	].join("\n");
	return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
