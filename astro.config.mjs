// @ts-check
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { execFileSync } from "node:child_process";
import { defineConfig } from "astro/config";
import { ensureHistory, lastModified } from "./src/lastmod.mjs";

// Workers Builds clones shallow: fetch the history before the sitemap or Starlight read git dates.
ensureHistory();

/** The link preview image every page sends (public/og.png, scripts/og.svg). */
const OG_IMAGE = "https://www.fluximporter.com/og.png";

/**
 * The commit being built: Workers Builds sets WORKERS_CI_COMMIT_SHA, and elsewhere it is git's HEAD. Every
 * page names it (a generator-commit meta tag) so the IndexNow workflow can tell when a deploy is live
 * (.github/workflows/indexnow.yml). Left out when neither is known.
 */
const commit = (() => {
	const sha = process.env.WORKERS_CI_COMMIT_SHA?.trim();
	if (sha && /^[0-9a-f]{40}$/.test(sha)) return sha;
	try {
		return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	} catch {
		return undefined;
	}
})();

const fonts =
	"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap";

/** A sidebar count (44, 8), restyled as plain mono text in CSS. @param {string} text */
const count = (text) => ({ text, variant: /** @type {const} */ ("default"), class: "fx-count" });

export default defineConfig({
	site: "https://www.fluximporter.com",
	integrations: [
		// Added here so the checkout thanks page can be left out of the sitemap (Starlight only adds its
		// own sitemap when none is configured).
		// Each entry is dated by its source file's last git commit (src/lastmod.mjs), or left undated.
		sitemap({
			filter: (page) => new URL(page).pathname !== "/pricing/thanks/",
			serialize(item) {
				const lastmod = lastModified(new URL(item.url).pathname);
				if (lastmod) item.lastmod = lastmod;
				return item;
			},
		}),
		starlight({
			title: "Flux Importer",
			editLink: {
				baseUrl: "https://github.com/FluxImporter/fluximporter-site/edit/main/",
			},
			lastUpdated: true,
			routeMiddleware: "./src/starlightRouteData.ts",
			customCss: ["./src/styles/flux.css", "./src/styles/site.css"],
			components: {
				Footer: "./src/components/Footer.astro",
				Header: "./src/components/Header.astro",
				MobileMenuFooter: "./src/components/MobileMenuFooter.astro",
				PageTitle: "./src/components/PageTitle.astro",
				Pagination: "./src/components/Pagination.astro",
				Sidebar: "./src/components/Sidebar.astro",
				TableOfContents: "./src/components/TableOfContents.astro",
				ThemeProvider: "./src/components/ThemeProvider.astro",
				ThemeSelect: "./src/components/ThemeSelect.astro",
			},
			head: [
				{ tag: "link", attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" } },
				{
					tag: "link",
					attrs: { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
				},
				{ tag: "link", attrs: { rel: "stylesheet", href: fonts } },
				...(commit ? [{ tag: /** @type {const} */ ("meta"), attrs: { name: "generator-commit", content: commit } }] : []),
				// Icons: favicon.svg is the mark; the .ico and the PNGs are rendered from it
				// (scripts/render-icons.mjs).
				{ tag: "link", attrs: { rel: "icon", href: "/favicon.ico", sizes: "32x32" } },
				{ tag: "link", attrs: { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" } },
				{ tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
				{ tag: "link", attrs: { rel: "manifest", href: "/site.webmanifest" } },
				// The link preview image (public/og.png). The same on every page.
				{ tag: "meta", attrs: { property: "og:image", content: OG_IMAGE } },
				{ tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
				{ tag: "meta", attrs: { property: "og:image:height", content: "630" } },
				{
					tag: "meta",
					attrs: {
						property: "og:image:alt",
						content:
							"Flux Importer: import CSV, JSON, XML and Excel files, and URL feeds, into EmDash or WordPress.",
					},
				},
				{ tag: "meta", attrs: { name: "twitter:image", content: OG_IMAGE } },
				// The toolbar tint follows the page background in each colour scheme (src/styles/flux.css).
				{ tag: "meta", attrs: { name: "theme-color", content: "#ffffff", media: "(prefers-color-scheme: light)" } },
				{ tag: "meta", attrs: { name: "theme-color", content: "#0b1824", media: "(prefers-color-scheme: dark)" } },
			],
			sidebar: [
				// The guides (/guides/), shown only on their own pages (src/starlightRouteData.ts). Each guide
				// is listed by its sidebar.label and sidebar.order, so adding one needs no change here.
				{ label: "Guides", items: [{ autogenerate: { directory: "guides" } }] },

				// EmDash.
				{
					label: "Start here",
					items: [
						{ label: "Install", link: "/emdash/" },
						{ label: "Your first import", link: "/emdash/first-import/" },
						{ label: "Configuration and settings", link: "/emdash/configuration/" },
						{ label: "Permissions", link: "/emdash/permissions/" },
					],
				},
				{
					label: "Guides",
					items: [
						{ label: "The import wizard", link: "/emdash/guides/wizard/" },
						{ label: "Templates", link: "/emdash/guides/templates/" },
						{ label: "URL sources and credentials", link: "/emdash/guides/url-sources/" },
						{ label: "Schedules", link: "/emdash/guides/schedules/" },
						{ label: "Rollback", link: "/emdash/guides/rollback/" },
						{ label: "Re-run and re-import", link: "/emdash/guides/re-import/" },
						{ label: "Record rules", link: "/emdash/guides/record-rules/" },
						{ label: "Missing entries", link: "/emdash/guides/missing-entries/" },
						{ label: "Media", link: "/emdash/guides/media/" },
						{ label: "Taxonomies", link: "/emdash/guides/taxonomies/" },
						{ label: "Translations", link: "/emdash/guides/translations/" },
						{ label: "AI mapping", link: "/emdash/guides/ai-mapping/" },
						{ label: "Imports from AI agents", link: "/emdash/guides/agents/" },
						{ label: "For other plugins", link: "/emdash/guides/other-plugins/" },
					],
				},
				{
					label: "Flux Importer Pro",
					items: [
						{ label: "Overview", link: "/emdash/pro/" },
						{ label: "Install", link: "/emdash/pro/install/" },
						{ label: "Licence", link: "/emdash/pro/licence/" },
						{ label: "Connectors", link: "/emdash/pro/connectors/" },
						{ label: "Flux Relay", link: "/emdash/pro/relay/" },
						{ label: "Node, Workers and limits", link: "/emdash/pro/sources/" },
						{ label: "OAuth 2.0 sign-in", link: "/emdash/pro/oauth/" },
						{
							label: "Data sources",
							collapsed: true,
							items: [
								{ label: "Google Sheets", link: "/emdash/pro/google-sheets/" },
								{ label: "Airtable", link: "/emdash/pro/airtable/" },
								{ label: "S3 and R2", link: "/emdash/pro/s3/" },
								{ label: "GraphQL", link: "/emdash/pro/graphql/" },
								{ label: "Notion", link: "/emdash/pro/notion/" },
								{ label: "Feed presets", link: "/emdash/pro/feeds/" },
								{ label: "Oracle", link: "/emdash/pro/oracle/" },
								{ label: "Odoo", link: "/emdash/pro/odoo/" },
								{ label: "Akeneo", link: "/emdash/pro/akeneo/" },
								{ label: "HubSpot", link: "/emdash/pro/hubspot/" },
								{ label: "Google Drive", link: "/emdash/pro/google-drive/" },
								{ label: "Dropbox", link: "/emdash/pro/dropbox/" },
								{ label: "OneDrive", link: "/emdash/pro/onedrive/" },
							],
						},
						{
							label: "CMS migrations",
							collapsed: true,
							items: [
								{ label: "WordPress", link: "/emdash/pro/wordpress/" },
								{ label: "Contentful", link: "/emdash/pro/contentful/" },
								{ label: "Sanity", link: "/emdash/pro/sanity/" },
								{ label: "Strapi", link: "/emdash/pro/strapi/" },
								{ label: "Ghost", link: "/emdash/pro/ghost/" },
								{ label: "Webflow", link: "/emdash/pro/webflow/" },
								{ label: "Drupal", link: "/emdash/pro/drupal/" },
								{ label: "Drupal 7", link: "/emdash/pro/drupal-7/" },
							],
						},
						{
							label: "Stores",
							collapsed: true,
							items: [
								{ label: "Shopify", link: "/emdash/pro/shopify/" },
								{ label: "WooCommerce", link: "/emdash/pro/woocommerce/" },
								{ label: "Push changes", link: "/emdash/pro/push/" },
							],
						},
					],
				},
				{
					label: "Reference",
					items: [
						{
							label: "API routes",
							badge: count("45"),
							collapsed: true,
							items: [
								{ label: "jobs", link: "/emdash/reference/api/jobs/" },
								{ label: "jobs/create", link: "/emdash/reference/api/jobs/create/" },
								{ label: "templates", link: "/emdash/reference/api/templates/" },
								{ label: "sources", link: "/emdash/reference/api/sources/" },
								{ label: "schedules", link: "/emdash/reference/api/schedules/" },
								{ label: "credentials", link: "/emdash/reference/api/credentials/" },
								{ label: "schema", link: "/emdash/reference/api/schema/" },
							],
						},
						{ label: "Agent tools", link: "/emdash/reference/agent-tools/", badge: count("8") },
						{ label: "Template format", link: "/emdash/reference/template-format/" },
						{ label: "Source formats", link: "/emdash/reference/source-formats/" },
						{ label: "Hooks", link: "/emdash/reference/hooks/" },
						{ label: "Error codes", link: "/emdash/reference/error-codes/" },
						{
							label: "Job states and record outcomes",
							link: "/emdash/reference/job-states/",
						},
						{ label: "Storage", link: "/emdash/reference/storage/" },
					],
				},
				// The other product's docs, last in each product's sidebar (src/starlightRouteData.ts keeps the
				// groups of the page's product and the link to the other one).
				{ label: "WordPress docs", link: "/wordpress/", attrs: { class: "fx-cross-link" } },

				// WordPress.
				{
					label: "Start here",
					items: [
						{ label: "Install", link: "/wordpress/" },
						{ label: "Your first import", link: "/wordpress/first-import/" },
						{ label: "Settings and permissions", link: "/wordpress/settings/" },
					],
				},
				{
					label: "Guides",
					items: [
						{ label: "The import wizard", link: "/wordpress/guides/wizard/" },
						{ label: "Templates", link: "/wordpress/guides/templates/" },
						{ label: "URL sources and credentials", link: "/wordpress/guides/url-sources/" },
						{ label: "Schedules", link: "/wordpress/guides/schedules/" },
						{ label: "Rollback and the run log", link: "/wordpress/guides/rollback/" },
						{ label: "Re-run and re-import", link: "/wordpress/guides/re-import/" },
						{ label: "Record rules", link: "/wordpress/guides/record-rules/" },
						{ label: "Missing entries", link: "/wordpress/guides/missing-entries/" },
						{ label: "Media", link: "/wordpress/guides/media/" },
						{ label: "Taxonomies, references and authors", link: "/wordpress/guides/taxonomies/" },
						{ label: "Block layouts", link: "/wordpress/guides/block-layouts/" },
						{ label: "AI mapping", link: "/wordpress/guides/ai-mapping/" },
						{ label: "Imports from AI agents", link: "/wordpress/guides/agents/" },
						{ label: "Multisite", link: "/wordpress/guides/multisite/" },
						{ label: "For other plugins", link: "/wordpress/guides/other-plugins/" },
					],
				},
				{
					label: "Flux Importer Pro",
					items: [
						{ label: "Overview", link: "/wordpress/pro/" },
						{ label: "Install and licence", link: "/wordpress/pro/install/" },
						{ label: "FTP, SFTP and databases", link: "/wordpress/pro/connectors/" },
						{ label: "S3 and R2", link: "/wordpress/pro/s3/" },
						{ label: "MySQL and PostgreSQL", link: "/wordpress/pro/databases/" },
						{ label: "Databases through Flux Relay", link: "/wordpress/pro/relay/" },
						{ label: "Google Sheets", link: "/wordpress/pro/google-sheets/" },
						{ label: "Airtable", link: "/wordpress/pro/airtable/" },
						{ label: "Notion", link: "/wordpress/pro/notion/" },
						{ label: "GraphQL", link: "/wordpress/pro/graphql/" },
						{ label: "Contentful", link: "/wordpress/pro/contentful/" },
						{ label: "Sanity", link: "/wordpress/pro/sanity/" },
						{ label: "Strapi", link: "/wordpress/pro/strapi/" },
						{ label: "Ghost", link: "/wordpress/pro/ghost/" },
						{ label: "WordPress sites", link: "/wordpress/pro/wordpress/" },
						{ label: "Shopify", link: "/wordpress/pro/shopify/" },
						{ label: "WooCommerce", link: "/wordpress/pro/woocommerce/" },
						{ label: "Push updates", link: "/wordpress/pro/push/" },
						{ label: "OAuth sign-ins", link: "/wordpress/pro/oauth/" },
						{ label: "Feed presets", link: "/wordpress/pro/feeds/" },
						{ label: "Odoo", link: "/wordpress/pro/odoo/" },
						{ label: "Akeneo", link: "/wordpress/pro/akeneo/" },
						{ label: "HubSpot", link: "/wordpress/pro/hubspot/" },
						{ label: "Webflow", link: "/wordpress/pro/webflow/" },
						{ label: "Drupal", link: "/wordpress/pro/drupal/" },
						{ label: "Drupal 7", link: "/wordpress/pro/drupal-7/" },
						{ label: "Google Drive", link: "/wordpress/pro/google-drive/" },
						{ label: "Dropbox", link: "/wordpress/pro/dropbox/" },
						{ label: "OneDrive", link: "/wordpress/pro/onedrive/" },
						{ label: "Oracle", link: "/wordpress/pro/oracle/" },
					],
				},
				{
					label: "Reference",
					items: [
						{ label: "Agent tools", link: "/wordpress/reference/agent-tools/", badge: count("8") },
						{ label: "WP-CLI and REST", link: "/wordpress/reference/cli-and-rest/" },
					],
				},
				{ label: "EmDash docs", link: "/emdash/", attrs: { class: "fx-cross-link" } },
			],
		}),
	],
});
