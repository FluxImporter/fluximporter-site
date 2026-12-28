/** Links used across the site. */

import release from "./data/release.json";

/** The FluxImporter organisation on GitHub, home of both plugins' repositories. */
export const GITHUB_URL = "https://github.com/FluxImporter";
export const EMDASH_GITHUB_URL = "https://github.com/FluxImporter/emdash";
export const WORDPRESS_GITHUB_URL = "https://github.com/FluxImporter/wordpress";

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

/** The guides: worked examples for either platform, with their own sidebar group. */
export const GUIDES_URL = "/guides/";

/** The free WordPress plugin's slug: its folder, text domain and WordPress.org address. */
export const WORDPRESS_SLUG = "flux-importer";

/**
 * The free WordPress plugin's page on WordPress.org, or null while the listing isn't live. While it
 * is null, the WordPress pages link the GitHub release (WORDPRESS_RELEASE_URL) and say the
 * WordPress.org listing is in review. To switch to the listing, set it to
 * "https://wordpress.org/plugins/flux-importer/".
 */
export const WORDPRESS_ORG_URL: string | null = "https://wordpress.org/plugins/flux-importer/";

/** The free WordPress plugin's current version (its readme's Stable tag). Update it with each release. */
export const WORDPRESS_VERSION = "v1.0.0";

/** Where the free WordPress plugin can be downloaded now: its GitHub release (a zip to upload in WordPress). */
export const WORDPRESS_RELEASE_URL = `${WORDPRESS_GITHUB_URL}/releases/tag/${WORDPRESS_VERSION}`;

export const EMDASH_RELEASES_URL = `${EMDASH_GITHUB_URL}/releases`;
/** The WordPress plugin's changelog: the Changelog section of its readme.txt. */
export const WORDPRESS_CHANGELOG_URL = `${WORDPRESS_GITHUB_URL}/blob/main/readme.txt`;
export const SPONSORS_URL = "https://github.com/sponsors/FluxImporter";

/**
 * Where the enquiry form sends, as a mailto: message. Cloudflare Email Routing
 * forwards it to the maintainer's inbox. If it's ever emptied, the forms say they can't send.
 */
export const ENQUIRY_EMAIL = "enquiry@fluximporter.com";

/** The site's main navigation, in the header and both mobile menus. */
export const NAV = [
	{ label: "EmDash", href: DOCS_URL, match: ["/emdash/"] },
	{ label: "WordPress", href: WORDPRESS_DOCS_URL, match: ["/wordpress/"] },
	{ label: "Integrations", href: "/integrations/", match: ["/integrations/"] },
	{ label: "Pricing", href: "/pricing/", match: ["/pricing/"] },
	{ label: "Contact", href: "/contact/", match: ["/contact/"] },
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

/** Whether a path is in the guides section, which has its own sidebar and no product switcher. */
export function isGuidePath(path: string): boolean {
	return path.startsWith(GUIDES_URL);
}
