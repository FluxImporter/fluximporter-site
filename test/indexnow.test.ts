import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { annotation, diffArgs, findKey, main, pagesToSubmit, parseArgs, waitForDeploy } from "../scripts/indexnow.mjs";

const ORIGIN = "https://www.fluximporter.com";
const SITEMAP = [
	"/",
	"/pricing/",
	"/emdash/",
	"/emdash/guides/rollback/",
	"/wordpress/",
	"/guides/import-json-api-into-emdash/",
].map((p) => ORIGIN + p);

describe("pagesToSubmit", () => {
	it("maps a changed docs page to its URL, and only that", () => {
		expect(pagesToSubmit(["src/content/docs/emdash/guides/rollback.mdx"], SITEMAP)).toEqual([
			`${ORIGIN}/emdash/guides/rollback/`,
		]);
		expect(pagesToSubmit(["src/content/docs/emdash/configuration.md"], SITEMAP)).toEqual([
			`${ORIGIN}/emdash/configuration/`,
		]);
	});

	it("maps a changed index file to its folder, and the docs index to the home page", () => {
		expect(pagesToSubmit(["src/content/docs/wordpress/index.mdx"], SITEMAP)).toEqual([`${ORIGIN}/wordpress/`]);
		expect(pagesToSubmit(["src/content/docs/index.mdx"], SITEMAP)).toEqual([`${ORIGIN}/`]);
	});

	it("sends several changed pages once each", () => {
		const files = [
			"src/content/docs/pricing.mdx",
			"src/content/docs/emdash/index.mdx",
			"src/content/docs/pricing.mdx",
			"README.md",
		];
		expect(pagesToSubmit(files, SITEMAP).sort()).toEqual([`${ORIGIN}/emdash/`, `${ORIGIN}/pricing/`]);
	});

	it.each([
		"src/components/Header.astro",
		"src/components/home/Home.astro",
		"src/styles/site.css",
		"astro.config.mjs",
		"src/data/pricing.ts",
		"src/starlightRouteData.ts",
	])("sends every page when %s changes", (file) => {
		expect(pagesToSubmit([file], SITEMAP).sort()).toEqual([...SITEMAP].sort());
	});

	it("sends nothing for a change that is not a page or shared layout", () => {
		expect(pagesToSubmit(["README.md"], SITEMAP)).toEqual([]);
		expect(pagesToSubmit(["docs/superpowers/plans/x.md", ".github/workflows/indexnow.yml", "test/head.test.ts"], SITEMAP)).toEqual([]);
		expect(pagesToSubmit([], SITEMAP)).toEqual([]);
	});

	it("never sends the checkout thanks page", () => {
		expect(pagesToSubmit(["src/content/docs/pricing/thanks.mdx"], SITEMAP)).toEqual([]);
		expect(pagesToSubmit(["src/components/Header.astro"], [...SITEMAP, `${ORIGIN}/pricing/thanks/`])).not.toContain(
			`${ORIGIN}/pricing/thanks/`,
		);
		expect(
			pagesToSubmit(["src/content/docs/pricing/thanks.mdx", "src/content/docs/pricing.mdx"], SITEMAP),
		).toEqual([`${ORIGIN}/pricing/`]);
	});

	it("still sends the URL of a deleted page, so engines drop it", () => {
		// The page is gone from the sitemap; only the changed file names it.
		expect(pagesToSubmit(["src/content/docs/emdash/guides/old-page.mdx"], SITEMAP)).toEqual([
			`${ORIGIN}/emdash/guides/old-page/`,
		]);
		const both = pagesToSubmit(["src/content/docs/emdash/guides/old-page.mdx", "astro.config.mjs"], SITEMAP);
		expect(both).toContain(`${ORIGIN}/emdash/guides/old-page/`);
		expect(both).toHaveLength(SITEMAP.length + 1);
	});
});

describe("diffArgs", () => {
	it("diffs the two commits of a push", () => {
		expect(diffArgs("a".repeat(40), "b".repeat(40))).toEqual(["diff", "--name-only", "a".repeat(40), "b".repeat(40)]);
	});

	it("lists the pushed commit's own files when the branch is new (an all-zeros before)", () => {
		expect(diffArgs("0".repeat(40), "b".repeat(40))).toEqual([
			"diff-tree", "--no-commit-id", "--name-only", "-r", "-m", "--root", "b".repeat(40),
		]);
	});
});

describe("the key file", () => {
	it("is public/<key>.txt, with a 32 hex character key as its only content", () => {
		const keyFiles = readdirSync("public").filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
		expect(keyFiles).toHaveLength(1);
		expect(readFileSync(`public/${keyFiles[0]}`, "utf8")).toBe(keyFiles[0].replace(".txt", ""));
		expect(findKey("public")).toBe(keyFiles[0].replace(".txt", ""));
	});
});

/** Dependencies for main(): a fake git diff, sitemap and IndexNow, and a log. */
function deps(overrides: Record<string, unknown> = {}) {
	const logs: string[] = [];
	const warnings: string[] = [];
	const posts: { url: string; body: any }[] = [];
	return {
		logs,
		warnings,
		posts,
		deps: {
			changedFiles: () => ["src/content/docs/pricing.mdx"],
			sitemap: async () => SITEMAP,
			exists: () => true,
			key: "0123456789abcdef0123456789abcdef",
			fetch: async (url: string, init: { body: string }) => {
				posts.push({ url, body: JSON.parse(init.body) });
				return { status: 200, text: async () => "" };
			},
			waitForDeploy: async () => true,
			log: (m: string) => logs.push(m),
			warn: (m: string) => {
				warnings.push(m);
				logs.push(m);
			},
			...overrides,
		},
	};
}

describe("main", () => {
	const args = { before: "a".repeat(40), after: "b".repeat(40), dryRun: false };

	it("posts the changed pages to IndexNow and logs the status", async () => {
		const { deps: d, posts, logs } = deps();
		expect(await main(args, d)).toBe(0);
		expect(posts).toEqual([
			{
				url: "https://api.indexnow.org/indexnow",
				body: {
					host: "www.fluximporter.com",
					key: "0123456789abcdef0123456789abcdef",
					keyLocation: `${ORIGIN}/0123456789abcdef0123456789abcdef.txt`,
					urlList: [`${ORIGIN}/pricing/`],
				},
			},
		]);
		expect(logs.join("\n")).toMatch(/200/);
	});

	it("drops a docs file that is not a public page, but keeps a deleted page", async () => {
		const draft = deps({ changedFiles: () => ["src/content/docs/design-preview.mdx", "src/content/docs/404.mdx"] });
		await main(args, draft.deps);
		expect(draft.posts).toEqual([]);
		const gone = deps({
			changedFiles: () => ["src/content/docs/emdash/guides/old-page.mdx", "src/content/docs/design-preview.mdx"],
			exists: (f: string) => f.includes("design-preview"),
		});
		await main(args, gone.deps);
		expect(gone.posts[0].body.urlList).toEqual([`${ORIGIN}/emdash/guides/old-page/`]);
	});

	it("still submits the changed pages when the sitemap cannot be read", async () => {
		const { deps: d, posts } = deps({
			sitemap: async () => {
				throw new Error("sitemap 503");
			},
		});
		await main(args, d);
		expect(posts[0].body.urlList).toEqual([`${ORIGIN}/pricing/`]);
	});

	it("posts nothing, and does not wait for the deploy, when no page changed", async () => {
		let waited = false;
		const { deps: d, posts } = deps({
			changedFiles: () => ["README.md"],
			waitForDeploy: async () => ((waited = true), true),
		});
		expect(await main(args, d)).toBe(0);
		expect(posts).toEqual([]);
		expect(waited).toBe(false);
	});

	it("posts nothing on a dry run, and prints the list", async () => {
		const { deps: d, posts, logs } = deps();
		expect(await main({ ...args, dryRun: true }, d)).toBe(0);
		expect(posts).toEqual([]);
		expect(logs).toContain(`${ORIGIN}/pricing/`);
	});

	it("ends green, with a warning, when IndexNow answers with an error", async () => {
		const { deps: d, warnings } = deps({ fetch: async () => ({ status: 429, text: async () => "Too Many Requests" }) });
		expect(await main(args, d)).toBe(0);
		expect(warnings).toHaveLength(1);
		expect(warnings[0]).toMatch(/429/);
	});

	it("only logs a 200 or a 202, without a warning", async () => {
		for (const status of [200, 202]) {
			const { deps: d, warnings, logs } = deps({ fetch: async () => ({ status, text: async () => "" }) });
			await main(args, d);
			expect(warnings).toEqual([]);
			expect(logs.join("\n")).toContain(`answered ${status} for 1 URL(s)`);
		}
	});

	it("warns, rather than only saying no URLs, when the sitemap cannot be read", async () => {
		const { deps: d, warnings, posts } = deps({
			changedFiles: () => ["astro.config.mjs"],
			sitemap: async () => {
				throw new Error("the sitemap answered 503");
			},
		});
		expect(await main(args, d)).toBe(0);
		expect(posts).toEqual([]);
		expect(warnings.join("\n")).toContain("the sitemap answered 503");
	});

	it("with all, submits every sitemap URL but the thanks page, without a git diff or a wait", async () => {
		let diffed = false;
		let waited = false;
		const { deps: d, posts } = deps({
			sitemap: async () => [...SITEMAP, `${ORIGIN}/pricing/thanks/`],
			changedFiles: () => ((diffed = true), []),
			waitForDeploy: async () => ((waited = true), true),
		});
		expect(await main({ all: true, dryRun: false }, d)).toBe(0);
		expect(posts[0].body.urlList).toEqual(SITEMAP);
		expect(diffed || waited).toBe(false);
	});

	it("with all, warns when the sitemap cannot be read", async () => {
		const { deps: d, warnings, posts } = deps({
			sitemap: async () => {
				throw new Error("ENOENT");
			},
		});
		await main({ all: true, dryRun: false }, d);
		expect(posts).toEqual([]);
		expect(warnings.join("\n")).toContain("ENOENT");
	});

	it("warns when it is given no commits and not --all", async () => {
		const { deps: d, warnings } = deps();
		await main({ before: "", after: "", dryRun: false }, d);
		expect(warnings.join("\n")).toMatch(/two commits/);
	});

	it("ends green, with a warning, when the request fails or times out", async () => {
		for (const error of [new Error("connect ECONNREFUSED"), Object.assign(new Error("The operation timed out"), { name: "TimeoutError" })]) {
			const { deps: d, logs, warnings } = deps({
				fetch: async () => {
					throw error;
				},
			});
			expect(await main(args, d)).toBe(0);
			expect(logs.join("\n")).toContain(error.message);
			expect(warnings).toHaveLength(1);
		}
	});

	it("ends green when git or the sitemap fails", async () => {
		const git = deps({
			changedFiles: () => {
				throw new Error("bad revision");
			},
		});
		expect(await main(args, git.deps)).toBe(0);
		expect(git.logs.join("\n")).toContain("bad revision");
		const sitemap = deps({
			changedFiles: () => ["astro.config.mjs"],
			sitemap: async () => {
				throw new Error("sitemap 503");
			},
		});
		expect(await main(args, sitemap.deps)).toBe(0);
		expect(sitemap.posts).toEqual([]);
	});

	it("skips the submission when the deploy never goes live", async () => {
		const { deps: d, posts, logs } = deps({ waitForDeploy: async () => false });
		expect(await main(args, d)).toBe(0);
		expect(posts).toEqual([]);
		expect(logs.join("\n")).toMatch(/not live/i);
	});

	it("exits 0 from the command line when git cannot diff the commits", () => {
		const out = execFileSync("node", ["scripts/indexnow.mjs", "--dry-run", "0".repeat(40), "f".repeat(40)], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		});
		expect(out).toMatch(/could not|failed/i);
	});
});

describe("waitForDeploy", () => {
	const sha = "c".repeat(40);
	const page = (commit: string) => `<html><head><meta name="generator-commit" content="${commit}"/></head></html>`;

	it("returns once the page serves the commit", async () => {
		const served = [page("d".repeat(40)), page("d".repeat(40)), page(sha)];
		let sleeps = 0;
		const live = await waitForDeploy(sha, {
			fetch: async () => ({ ok: true, text: async () => served.shift() as string }),
			sleep: async () => void sleeps++,
			now: () => 0,
		});
		expect(live).toBe(true);
		expect(sleeps).toBe(2);
	});

	it("gives up after the limit", async () => {
		let t = 0;
		const live = await waitForDeploy(sha, {
			fetch: async () => ({ ok: true, text: async () => page("d".repeat(40)) }),
			sleep: async () => void (t += 60_000),
			now: () => t,
			limitMs: 600_000,
		});
		expect(live).toBe(false);
	});

	it("keeps trying when a request fails", async () => {
		let calls = 0;
		const live = await waitForDeploy(sha, {
			fetch: async () => {
				if (++calls < 3) throw new Error("network");
				return { ok: true, text: async () => page(sha) };
			},
			sleep: async () => {},
			now: () => 0,
		});
		expect(live).toBe(true);
	});
});

describe("the commit marker", () => {
	it("is in the head of the built pages, as a 40 character commit", () => {
		for (const path of ["dist/index.html", "dist/wordpress/index.html", "dist/guides/import-json-api-into-emdash/index.html"]) {
			const html = readFileSync(path, "utf8");
			expect(html, path).toMatch(/<meta name="generator-commit" content="[0-9a-f]{40}"\/?>/);
		}
	});
});

describe("parseArgs", () => {
	const A = "a".repeat(40);
	const B = "b".repeat(40);
	const LIVE = "https://www.fluximporter.com/sitemap-0.xml";

	it("reads the workflow's own command line: --wait <before> <after>", () => {
		expect(parseArgs(["--wait", A, B])).toEqual({
			before: A,
			after: B,
			dryRun: false,
			wait: true,
			all: false,
			sitemap: LIVE,
		});
	});

	it("reads --dry-run <before> <after>", () => {
		expect(parseArgs(["--dry-run", A, B])).toMatchObject({ before: A, after: B, dryRun: true, wait: false, sitemap: LIVE });
	});

	it("takes the flags in any order, and the commits in order", () => {
		const want = { before: A, after: B, dryRun: true, wait: true, sitemap: "s.xml" };
		expect(parseArgs([A, B, "--wait", "--dry-run", "--sitemap", "s.xml"])).toMatchObject(want);
		expect(parseArgs([A, "--dry-run", B, "--sitemap", "s.xml", "--wait"])).toMatchObject(want);
		expect(parseArgs(["--sitemap", "s.xml", "--dry-run", A, "--wait", B])).toMatchObject(want);
	});

	it("never takes a flag for the sitemap, or a sitemap for a commit", () => {
		expect(parseArgs(["--wait", A, B]).sitemap).toBe(LIVE);
		expect(parseArgs(["--sitemap", "s.xml", A, B])).toMatchObject({ before: A, after: B });
		expect(parseArgs(["--sitemap"]).sitemap).toBe(LIVE);
	});

	it("reads --all, with no commits", () => {
		expect(parseArgs(["--all"])).toMatchObject({ all: true, before: undefined, after: undefined });
	});
});

describe("annotation", () => {
	it("is a one-line GitHub warning", () => {
		expect(annotation("Command failed: git diff\nfatal: bad revision")).toBe(
			"::warning::Command failed: git diff fatal: bad revision",
		);
	});
});

describe("the command line", () => {
	const script = resolve("scripts/indexnow.mjs");
	const scratch = mkdtempSync(join(tmpdir(), "indexnow-"));
	afterAll(() => rmSync(scratch, { recursive: true, force: true }));
	const run = (cwd: string, ...args: string[]) =>
		execFileSync("node", [script, ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
	const git = (cwd: string, ...args: string[]) =>
		execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd, stdio: "ignore" });

	// A repo whose second commit changes the pricing page and a draft, and a sitemap file listing pricing.
	const repo = join(scratch, "repo");
	mkdirSync(join(repo, "src/content/docs"), { recursive: true });
	git(repo, "init", "-q");
	for (const f of ["pricing", "design-preview"]) writeFileSync(join(repo, `src/content/docs/${f}.mdx`), "one\n");
	git(repo, "add", ".");
	git(repo, "commit", "-q", "-m", "one");
	for (const f of ["pricing", "design-preview"]) writeFileSync(join(repo, `src/content/docs/${f}.mdx`), "two\n");
	git(repo, "commit", "-qam", "two");
	const sitemap = join(scratch, "sitemap.xml");
	writeFileSync(
		sitemap,
		["/", "/pricing/", "/pricing/thanks/"].map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`).join(""),
	);

	it("lists a push's pages for --dry-run <before> <after>, flags in any order", () => {
		for (const args of [
			["--dry-run", "HEAD~1", "HEAD", "--sitemap", sitemap],
			["HEAD~1", "--sitemap", sitemap, "HEAD", "--dry-run"],
			["--wait", "--dry-run", "--sitemap", sitemap, "HEAD~1", "HEAD"],
		]) {
			const out = run(repo, ...args);
			expect(out, args.join(" ")).toContain(`Would submit 1 URL(s):\n${ORIGIN}/pricing/\n`);
			expect(out).not.toContain("design-preview");
			expect(out).not.toContain("::warning::");
		}
	});

	it("lists every sitemap URL but the thanks page for --all --dry-run", () => {
		const out = run(repo, "--all", "--dry-run", "--sitemap", sitemap);
		expect(out).toContain(`Would submit 2 URL(s):\n${ORIGIN}/\n${ORIGIN}/pricing/\n`);
		expect(out).not.toContain("thanks");
	});

	it("exits 0 with a warning annotation when the sitemap file is missing", () => {
		const out = run(repo, "--all", "--dry-run", "--sitemap", join(scratch, "missing.xml"));
		expect(out).toMatch(/^::warning::The sitemap could not be read \(ENOENT/m);
	});

	it("exits 0 with a warning when git cannot diff the commits", () => {
		const out = run(repo, "--dry-run", "--sitemap", sitemap, "0".repeat(40), "f".repeat(40));
		expect(out).toMatch(/^::warning::IndexNow could not be told/m);
	});
});
