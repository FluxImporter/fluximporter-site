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

export const RELEASES_URL = "https://github.com/FluxImporter/emdash/releases";
export const SPONSORS_URL = "https://github.com/sponsors/FluxImporter";

/**
 * Where the waitlist and enquiry forms send, as a mailto: message. Cloudflare Email Routing
 * forwards it to the maintainer's inbox. If it's ever emptied, the forms say they can't send.
 */
export const ENQUIRY_EMAIL = "enquiry@fluximporter.com";

/** The site's main navigation, in the header and both mobile menus. */
export const NAV = [
	{ label: "Docs", href: DOCS_URL, match: "/emdash/" },
	{ label: "Integrations", href: "/integrations/", match: "/integrations/" },
	{ label: "Pricing", href: "/pricing/", match: "/pricing/" },
	{ label: "Services", href: "/services/", match: "/services/" },
] as const;
