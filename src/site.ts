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
