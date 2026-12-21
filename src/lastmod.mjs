// When each page last changed, for the sitemap's <lastmod> (astro.config.mjs): the date of the last git
// commit that touched the page's source file under src/content/docs/.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

// The site's root folder: the build and the tests both run from it. (import.meta.url is not a file URL
// under the tests' happy-dom environment.)
const SITE_ROOT = process.cwd();

/**
 * Whether to fetch the full history before anything reads git dates: on Workers Builds (WORKERS_CI is set),
 * which clones shallow, and only when the clone is shallow. Elsewhere a shallow clone is the caller's
 * choice, and lastModified() leaves the dates out.
 * @param {{ env: Record<string, string | undefined>, shallow: boolean }} state
 */
export function shouldUnshallow({ env, shallow }) {
	return shallow && Boolean(env.WORKERS_CI);
}

/**
 * Fetches the full history on Workers Builds, so git dates every page by its own last commit (this
 * sitemap's <lastmod> and Starlight's "Last updated"). Call it once, before anything reads git. If the fetch
 * fails the repository stays shallow, and lastModified() leaves the dates out.
 * @param {string} [root]
 */
export function ensureHistory(root = SITE_ROOT) {
	let shallow = false;
	try {
		shallow = git(root, ["rev-parse", "--is-shallow-repository"]) === "true";
	} catch {
		return; // not a repository
	}
	if (!shouldUnshallow({ env: process.env, shallow })) return;
	try {
		git(root, ["fetch", "--unshallow", "--quiet"]);
		usable.delete(root);
		cache.clear();
		console.log("[lastmod] Fetched the full git history (the clone was shallow).");
	} catch {
		console.log("[lastmod] Could not fetch the full git history: pages get no <lastmod>.");
	}
}

/** @type {Map<string, string | undefined>} per root and path, for the length of a build */
const cache = new Map();
/** @type {Map<string, boolean>} */
const usable = new Map();

/** @param {string} root @param {string[]} args @returns {string} */
function git(root, args) {
	return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/**
 * Whether git can date files under `root`. A shallow clone cannot: it holds only the newest commits, so
 * every file would look changed by the oldest of them, and every page would carry the date of a deploy.
 * @param {string} root
 */
function canDate(root) {
	if (!usable.has(root)) {
		try {
			usable.set(root, git(root, ["rev-parse", "--is-shallow-repository"]) === "false");
		} catch {
			usable.set(root, false);
		}
	}
	return usable.get(root);
}

/** The page's source file, relative to `root`, or undefined. @param {string} pathname @param {string} root */
function sourceOf(pathname, root) {
	const page = pathname.replace(/^\/+|\/+$/g, "");
	const base = `src/content/docs/${page}`;
	const candidates = page === "" ? ["src/content/docs/index"] : [base, `${base}/index`];
	for (const candidate of candidates) {
		for (const ext of [".mdx", ".md"]) if (existsSync(`${root}/${candidate}${ext}`)) return candidate + ext;
	}
}

/**
 * The date of the last commit that changed a page's source file, as an ISO 8601 string, for a URL path
 * such as "/emdash/guides/rollback/". Undefined when there is no such page, no git history for its file
 * (a file added in the same commit, uncommitted), or git cannot give a trustworthy date (not a repository,
 * a shallow clone). Never the time now.
 * @param {string} pathname
 * @param {string} [root] the site's root folder, for tests
 * @returns {string | undefined}
 */
export function lastModified(pathname, root = SITE_ROOT) {
	const key = `${root}\0${pathname}`;
	if (cache.has(key)) return cache.get(key);
	let date;
	const file = sourceOf(pathname, root);
	if (file && canDate(root)) {
		try {
			date = git(root, ["log", "-1", "--format=%cI", "--", file]) || undefined;
		} catch {
			date = undefined;
		}
	}
	cache.set(key, date);
	return date;
}
