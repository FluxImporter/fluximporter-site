import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { ensureHistory, lastModified, shouldUnshallow } from "../src/lastmod.mjs";

const DATE = /^\d{4}-\d{2}-\d{2}T/;
const scratch = mkdtempSync(join(tmpdir(), "lastmod-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const who = ["-c", "user.name=t", "-c", "user.email=t@example.com"];
function git(cwd: string, ...args: string[]) {
	execFileSync("git", [...who, ...args], { cwd, stdio: "ignore" });
}

/** A repo with two docs pages committed on `date`. */
function repo(name: string, date: string) {
	const root = join(scratch, name);
	mkdirSync(join(root, "src/content/docs"), { recursive: true });
	git(root, "init", "-q");
	writeFileSync(join(root, "src/content/docs/old.mdx"), "old\n");
	writeFileSync(join(root, "src/content/docs/index.mdx"), "home\n");
	git(root, "add", ".");
	execFileSync("git", [...who, "commit", "-q", "-m", "one"], {
		cwd: root,
		env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
	});
	return root;
}

describe("lastModified", () => {
	it("dates a page by its last commit", () => {
		expect(lastModified("/emdash/")).toMatch(DATE);
		expect(lastModified("/")).toMatch(DATE);
		expect(lastModified("/emdash/guides/rollback/")).toMatch(DATE);
	});

	it("leaves out a page that has no source file", () => {
		expect(lastModified("/no-such-page/")).toBeUndefined();
	});

	it("maps a path to its .mdx file, and / to index.mdx", () => {
		const root = repo("paths", "2026-01-02T03:04:05Z");
		const at = Date.parse("2026-01-02T03:04:05Z");
		expect(Date.parse(lastModified("/old/", root) ?? "")).toBe(at);
		expect(Date.parse(lastModified("/", root) ?? "")).toBe(at);
	});

	it("leaves out a page with no git history yet, rather than using the time now", () => {
		const root = repo("new-page", "2026-01-02T03:04:05Z");
		writeFileSync(join(root, "src/content/docs/fresh.mdx"), "new\n");
		expect(lastModified("/fresh/", root)).toBeUndefined();
		git(root, "add", "src/content/docs/fresh.mdx");
		expect(lastModified("/fresh/", root)).toBeUndefined();
	});

	it("leaves out every page in a shallow clone, where each file looks changed by the one commit", () => {
		const origin = repo("origin", "2026-01-02T03:04:05Z");
		writeFileSync(join(origin, "src/content/docs/other.mdx"), "x\n");
		git(origin, "add", ".");
		git(origin, "commit", "-q", "-m", "two");
		const clone = join(scratch, "shallow");
		execFileSync("git", ["clone", "-q", "--depth", "1", `file://${origin}`, clone]);
		expect(lastModified("/old/", clone)).toBeUndefined();
		expect(lastModified("/other/", clone)).toBeUndefined();
	});

	it("leaves out the date where there is no git repository", () => {
		const root = join(scratch, "no-git");
		mkdirSync(join(root, "src/content/docs"), { recursive: true });
		writeFileSync(join(root, "src/content/docs/a.mdx"), "a\n");
		expect(lastModified("/a/", root)).toBeUndefined();
	});
});

describe("the built sitemap", () => {
	const xml = readFileSync("dist/sitemap-0.xml", "utf8");

	it("dates the pricing page", () => {
		const entry = xml.match(/<url><loc>https:\/\/www\.fluximporter\.com\/pricing\/<\/loc>(.*?)<\/url>/)?.[1];
		expect(entry).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}T[^<]+<\/lastmod>/);
	});

	it("still leaves out the checkout thanks page", () => {
		expect(xml).not.toContain("/pricing/thanks/");
	});

	it("never dates a page with the build time", () => {
		const built = Date.now();
		for (const [, date] of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
			expect(Date.parse(date)).toBeLessThan(built - 1000);
		}
	});
});

describe("shouldUnshallow", () => {
	it("fetches the history on Workers Builds when the clone is shallow", () => {
		expect(shouldUnshallow({ env: { WORKERS_CI: "1" }, shallow: true })).toBe(true);
	});

	it("leaves a full clone alone", () => {
		expect(shouldUnshallow({ env: { WORKERS_CI: "1" }, shallow: false })).toBe(false);
	});

	it("leaves a shallow clone alone anywhere but Workers Builds", () => {
		expect(shouldUnshallow({ env: {}, shallow: true })).toBe(false);
		expect(shouldUnshallow({ env: { WORKERS_CI: "" }, shallow: true })).toBe(false);
	});
});

describe("ensureHistory", () => {
	it("unshallows a clone on Workers Builds, so pages get their own dates", () => {
		const origin = repo("origin-ws", "2026-01-02T03:04:05Z");
		writeFileSync(join(origin, "src/content/docs/other.mdx"), "x\n");
		git(origin, "add", ".");
		git(origin, "commit", "-q", "-m", "two");
		const clone = join(scratch, "ws-clone");
		execFileSync("git", ["clone", "-q", "--depth", "1", `file://${origin}`, clone]);
		expect(lastModified("/old/", clone)).toBeUndefined();
		process.env.WORKERS_CI = "1";
		try {
			ensureHistory(clone);
		} finally {
			delete process.env.WORKERS_CI;
		}
		expect(Date.parse(lastModified("/old/", clone) ?? "")).toBe(Date.parse("2026-01-02T03:04:05Z"));
	});

	it("leaves a shallow clone shallow elsewhere", () => {
		const origin = repo("origin-local", "2026-01-02T03:04:05Z");
		writeFileSync(join(origin, "src/content/docs/other.mdx"), "x\n");
		git(origin, "add", ".");
		git(origin, "commit", "-q", "-m", "two");
		const clone = join(scratch, "local-clone");
		execFileSync("git", ["clone", "-q", "--depth", "1", `file://${origin}`, clone]);
		ensureHistory(clone);
		expect(lastModified("/old/", clone)).toBeUndefined();
	});
});
