import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { builtPage } from "./built";

const GUIDE = "/guides/import-json-api-into-emdash/";
const PAGES = { home: "/", wordpress: "/wordpress/", guide: GUIDE, "a WordPress guide": "/wordpress/guides/wizard/" };

describe.each(Object.entries(PAGES))("the head of %s", (_name, path) => {
	const doc = builtPage(path);
	const one = (selector: string) => {
		const found = doc.head.querySelectorAll(selector);
		expect(found.length, selector).toBe(1);
		return found[0];
	};

	it("links the icons and the manifest", () => {
		one(`link[rel=icon][href="/favicon.ico"][sizes="32x32"]`);
		one(`link[rel=icon][href="/favicon.svg"][type="image/svg+xml"]`);
		one(`link[rel=apple-touch-icon][href="/apple-touch-icon.png"]`);
		one(`link[rel=manifest][href="/site.webmanifest"]`);
	});

	it("tints the toolbar for light and dark", () => {
		const tints = [...doc.head.querySelectorAll("meta[name=theme-color]")].map((m) => m.getAttribute("media"));
		expect(tints.sort()).toEqual(["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"]);
	});

	it("sends one link preview image, with its size and description", () => {
		expect(one(`meta[property="og:image"]`).getAttribute("content")).toBe("https://www.fluximporter.com/og.png");
		expect(one(`meta[property="og:image:width"]`).getAttribute("content")).toBe("1200");
		expect(one(`meta[property="og:image:height"]`).getAttribute("content")).toBe("630");
		expect(one(`meta[property="og:image:alt"]`).getAttribute("content")?.trim()).toBeTruthy();
		expect(one(`meta[name="twitter:image"]`).getAttribute("content")).toBe("https://www.fluximporter.com/og.png");
	});
});

describe("WordPress pages", () => {
	it("keep the product in og:title next to the new og tags", () => {
		const doc = builtPage("/wordpress/guides/wizard/");
		expect(doc.head.querySelector(`meta[property="og:title"]`)?.getAttribute("content")).toContain("WordPress");
		expect(doc.head.querySelector(`meta[property="og:image"]`)).not.toBeNull();
	});
});

describe("guides", () => {
	const ld = () =>
		[...builtPage(GUIDE).head.querySelectorAll(`script[type="application/ld+json"]`)].map((s) =>
			JSON.parse(s.textContent ?? ""),
		);

	it("still have exactly one JSON-LD block, with an Article, FAQPage and BreadcrumbList", () => {
		const blocks = ld();
		expect(blocks).toHaveLength(1);
		const types = blocks[0]["@graph"].map((n: { "@type": string }) => n["@type"]);
		expect(types).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
	});

	it("name the logo once, on the Article publisher", () => {
		const [article] = ld()[0]["@graph"];
		expect(article.publisher.logo).toBe("https://www.fluximporter.com/logo-512.png");
		expect(JSON.stringify(ld()).match(/logo-512/g)).toHaveLength(1);
	});
});

describe("the home page JSON-LD", () => {
	it("has one Organization, with the logo", () => {
		const doc = builtPage("/");
		const graph = [...doc.querySelectorAll(`script[type="application/ld+json"]`)].flatMap(
			(s) => JSON.parse(s.textContent ?? "")["@graph"],
		);
		const orgs = graph.filter((n: { "@type": string }) => n["@type"] === "Organization");
		expect(orgs).toHaveLength(1);
		expect(orgs[0].logo).toBe("https://www.fluximporter.com/logo-512.png");
	});
});

describe("site.webmanifest", () => {
	const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));

	it("names the site", () => {
		expect(manifest.name).toBe("Flux Importer");
	});

	it("lists 192 and 512 PNG icons and a maskable one", () => {
		const has = (sizes: string, purpose?: string) =>
			manifest.icons.some(
				(i: { sizes: string; type: string; purpose?: string }) =>
					i.sizes === sizes && i.type === "image/png" && i.purpose === purpose,
			);
		expect(has("192x192")).toBe(true);
		expect(has("512x512")).toBe(true);
		expect(has("512x512", "maskable")).toBe(true);
	});
});
