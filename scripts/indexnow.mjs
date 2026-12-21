// Tells search engines which pages changed, through IndexNow (https://www.indexnow.org/documentation).
// Run by .github/workflows/indexnow.yml after each push to main. The key is public by design: it is the
// name of the file public/<key>.txt, which proves we own the site.
//
//   node scripts/indexnow.mjs [--dry-run] [--wait] [--sitemap <url-or-file>] <before> <after>
//
// Reads the files changed between the two commits (git diff), works out which pages that touches
// (pagesToSubmit), and, once the deploy of <after> is live (--wait), POSTs them to IndexNow. With
// --dry-run it prints the list and posts nothing. It always exits 0: a failure is logged, and never fails
// the workflow.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const ORIGIN = "https://www.fluximporter.com";
const HOST = "www.fluximporter.com";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const SITEMAP_URL = `${ORIGIN}/sitemap-0.xml`;
/** The checkout confirmation page: noindex, never submitted. */
const THANKS = `${ORIGIN}/pricing/thanks/`;

/** Files whose change can alter every page: the layout, components, styles, data and config. */
const SHARED = [
	/^src\/(components|styles|data)\//,
	/^src\/(site|starlightRouteData|content\.config)\.ts$/,
	/^astro\.config\.mjs$/,
];

/** The URL of a docs page's source file, e.g. src/content/docs/emdash/index.mdx -> /emdash/. @param {string} file */
export function pageUrl(file) {
	const match = file.match(/^src\/content\/docs\/(.+)\.mdx?$/);
	if (!match) return undefined;
	const path = match[1].replace(/(^|\/)index$/, "");
	return path ? `${ORIGIN}/${path}/` : `${ORIGIN}/`;
}

/**
 * The git arguments that list the files a push changed. A new branch has an all-zeros "before": list the
 * files of the pushed commit alone then.
 * @param {string} before @param {string} after @returns {string[]}
 */
export function diffArgs(before, after) {
	return /^0+$/.test(before)
		? ["diff-tree", "--no-commit-id", "--name-only", "-r", "-m", "--root", after]
		: ["diff", "--name-only", before, after];
}

/**
 * Whether any of the changed files can change a page: a docs page, or something every page shares.
 * @param {string[]} changedFiles
 */
export function affectsPages(changedFiles) {
	return changedFiles.some((f) => pageUrl(f) || SHARED.some((re) => re.test(f)));
}

/**
 * The URLs to tell search engines about. A changed docs page gives its own URL, including a deleted
 * page's (so engines re-crawl it and drop it). A change to anything every page shares gives every
 * sitemap URL as well. Never the thanks page.
 * @param {string[]} changedFiles paths from the repository root, as `git diff --name-only` prints them
 * @param {string[]} sitemapUrls every URL in the live sitemap
 * @returns {string[]}
 */
export function pagesToSubmit(changedFiles, sitemapUrls) {
	const urls = new Set();
	for (const file of changedFiles) {
		const url = pageUrl(file);
		if (url) urls.add(url);
	}
	if (changedFiles.some((f) => SHARED.some((re) => re.test(f)))) for (const url of sitemapUrls) urls.add(url);
	urls.delete(THANKS);
	return [...urls];
}

/** The IndexNow key: the name of the one public/<32 hex>.txt file. @param {string} [dir] */
export function findKey(dir = "public") {
	const files = readdirSync(dir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
	if (files.length !== 1) throw new Error(`expected one IndexNow key file in ${dir}/, found ${files.length}`);
	return files[0].replace(".txt", "");
}

/** @param {string} xml the <loc> URLs of a sitemap */
export function sitemapLocs(xml) {
	return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/**
 * Waits until the live home page carries the commit (the generator-commit meta tag, astro.config.mjs), which
 * means the Workers Builds deploy of it is serving. Polls every 15 seconds for at most 10 minutes.
 * @param {string} sha
 * @param {{ fetch?: Function, sleep?: (ms: number) => Promise<unknown>, now?: () => number, limitMs?: number, everyMs?: number }} [options]
 * @returns {Promise<boolean>} false if it never went live
 */
export async function waitForDeploy(sha, options = {}) {
	const {
		fetch: get = fetch,
		sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
		now = Date.now,
		limitMs = 600_000,
		everyMs = 15_000,
	} = options;
	const start = now();
	for (;;) {
		try {
			// The query string keeps an edge cache from answering with the previous deploy's page.
			const res = await get(`${ORIGIN}/?indexnow=${sha}`, { signal: AbortSignal.timeout(15_000) });
			const html = await res.text();
			if (res.ok && html.match(/<meta name="generator-commit" content="([0-9a-f]{40})"/)?.[1] === sha) return true;
		} catch {
			// Keep polling: a request can fail while the deploy switches over.
		}
		if (now() - start + everyMs > limitMs) return false;
		await sleep(everyMs);
	}
}

/**
 * @typedef {object} Deps
 * @property {(before: string, after: string) => string[]} changedFiles
 * @property {() => Promise<string[]>} sitemap the live sitemap's URLs
 * @property {(file: string) => boolean} exists whether a file is in the checkout (a deleted page's is not)
 * @property {string} key
 * @property {Function} fetch
 * @property {(sha: string) => Promise<boolean>} waitForDeploy
 * @property {(message: string) => void} log
 */

/**
 * The whole job. Resolves to the exit code, which is always 0.
 * @param {{ before: string, after: string, dryRun: boolean }} args
 * @param {Deps} deps
 * @returns {Promise<number>}
 */
export async function main({ before, after, dryRun }, deps) {
	const { log } = deps;
	try {
		const files = deps.changedFiles(before, after);
		if (!affectsPages(files)) {
			log(`No page changed in ${before.slice(0, 7)}..${after.slice(0, 7)}: nothing to submit.`);
			return 0;
		}
		if (!dryRun && !(await deps.waitForDeploy(after))) {
			log(`The deploy of ${after.slice(0, 7)} was not live after 10 minutes: nothing submitted.`);
			return 0;
		}
		const sitemap = await deps.sitemap().catch((error) => {
			log(`The sitemap could not be read (${error instanceof Error ? error.message : error}).`);
			return /** @type {string[]} */ ([]);
		});
		// A docs file that is not a public page (a draft, the 404 page) is dropped: only pages in the sitemap
		// and pages whose file is gone (to be dropped by engines) are sent. Unless the sitemap is unknown.
		const deleted = new Set(files.filter((f) => !deps.exists(f)).map(pageUrl));
		const urls = pagesToSubmit(files, sitemap).filter(
			(url) => sitemap.length === 0 || sitemap.includes(url) || deleted.has(url),
		);
		if (urls.length === 0) {
			log("No URLs to submit.");
			return 0;
		}
		if (dryRun) {
			log(`Would submit ${urls.length} URL(s):`);
			for (const url of urls) log(url);
			return 0;
		}
		const res = await deps.fetch(ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "application/json; charset=utf-8" },
			body: JSON.stringify({ host: HOST, key: deps.key, keyLocation: `${ORIGIN}/${deps.key}.txt`, urlList: urls }),
			signal: AbortSignal.timeout(30_000),
		});
		const body = (await res.text()).slice(0, 300);
		// 200: submitted. 202: accepted, the key is still being checked. Anything else is only logged.
		log(`IndexNow answered ${res.status} for ${urls.length} URL(s).${body ? ` ${body}` : ""}`);
	} catch (error) {
		log(`IndexNow could not be told: ${error instanceof Error ? error.message : error}`);
	}
	return 0;
}

/** @param {string} source a URL or a file path @returns {Promise<string[]>} */
async function loadSitemap(source) {
	if (!/^https?:/.test(source)) return sitemapLocs(readFileSync(source, "utf8"));
	const res = await fetch(source, { signal: AbortSignal.timeout(15_000) });
	if (!res.ok) throw new Error(`the sitemap answered ${res.status}`);
	return sitemapLocs(await res.text());
}

if (process.argv[1]?.endsWith("indexnow.mjs")) {
	const argv = process.argv.slice(2);
	const flag = (name) => argv.includes(name);
	const value = (name) => argv[argv.indexOf(name) + 1];
	const positional = argv.filter((a, i) => !a.startsWith("--") && !["--sitemap"].includes(argv[i - 1]));
	const [before, after] = positional;
	const sitemap = value("--sitemap") ?? SITEMAP_URL;
	process.exitCode = await main(
		{ before, after, dryRun: flag("--dry-run") },
		{
			changedFiles: (b, a) =>
				execFileSync("git", diffArgs(b, a), { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
					.split("\n")
					.filter(Boolean),
			exists: (file) => existsSync(file),
			sitemap: () => loadSitemap(sitemap),
			get key() {
				return findKey();
			},
			fetch,
			waitForDeploy: (sha) => (flag("--wait") ? waitForDeploy(sha) : Promise.resolve(true)),
			log: (message) => console.log(message),
		},
	);
}
