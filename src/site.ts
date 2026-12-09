/** Links used across the site. */

import release from "./data/release.json";

export const GITHUB_URL = "https://github.com/FluxImporter/emdash";

export const NPM_URL = "https://www.npmjs.com/package/@fluximporter/emdash";

export const PACKAGE = "@fluximporter/emdash";

/**
 * The latest @fluximporter/emdash release on npm, shown in the product switcher, on the home page
 * and in the docs' page titles. The "Sync release version" workflow keeps release.json current.
 */
export const EMDASH_VERSION = `v${release.version}`;

export const DOCS_URL = "/emdash/";
export const REFERENCE_URL = "/emdash/reference/api/jobs/create/";

export const WORDPRESS_DOCS_URL = "/wordpress/";

/** The free WordPress plugin's slug: its folder, text domain and WordPress.org address. */
export const WORDPRESS_SLUG = "flux-importer";

/**
 * The free WordPress plugin's page on WordPress.org, or null while the listing isn't live. While it
 * is null, the WordPress pages say the plugin is coming to WordPress.org and show no download
 * button. To switch the button on, set it to "https://wordpress.org/plugins/flux-importer/".
 */
export const WORDPRESS_ORG_URL: string | null = null;

/** The free WordPress plugin's current version (its readme's Stable tag). Update it with each release. */
export const WORDPRESS_VERSION = "v0.1.0";

export const RELEASES_URL = "https://github.com/FluxImporter/emdash/releases";
export const SPONSORS_URL = "https://github.com/sponsors/FluxImporter";

/**
 * Where the waitlist and enquiry forms send, as a mailto: message. Cloudflare Email Routing
 * forwards it to the maintainer's inbox. If it's ever emptied, the forms say they can't send.
 */
export const ENQUIRY_EMAIL = "enquiry@fluximporter.com";

/** The site's main navigation, in the header and both mobile menus. */
export const NAV = [
	{ label: "Docs", href: DOCS_URL, match: ["/emdash/", "/wordpress/"] },
	{ label: "Integrations", href: "/integrations/", match: ["/integrations/"] },
	{ label: "Pricing", href: "/pricing/", match: ["/pricing/"] },
	{ label: "Services", href: "/services/", match: ["/services/"] },
] as const;

/** The docs' products, by the first segment of their pages' paths. */
export const PRODUCTS = {
	emdash: { name: "EmDash", href: DOCS_URL, tile: "E" },
	wordpress: { name: "WordPress", href: WORDPRESS_DOCS_URL, tile: "W" },
} as const;

export type Product = keyof typeof PRODUCTS;

/** The product a path belongs to: WordPress under /wordpress/, EmDash everywhere else. */
export function productOf(path: string): Product {
	return path.startsWith(WORDPRESS_DOCS_URL) ? "wordpress" : "emdash";
}
