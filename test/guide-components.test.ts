import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FOUNDER_OFFER_ENDS } from "../src/data/launch";
import { founderLine, integrationName, proAdds } from "../src/data/guide-cta";

/** The /design-preview/ page, built with drafts by test/global-setup.ts into .preview-dist/. */
function builtPage(path: string): Document {
	// Stylesheet links are dropped, so the parser doesn't try to load them.
	const html = readFileSync(`.preview-dist${path}index.html`, "utf8").replace(/<link[^>]*>/g, "");
	return new DOMParser().parseFromString(html, "text/html");
}

const endsAt = Date.parse(`${FOUNDER_OFFER_ENDS.iso}T23:59:59Z`);

describe("the guide CTA's data", () => {
	it("takes an integration's name from the integrations data", () => {
		expect(integrationName("airtable")).toBe("Airtable");
		expect(integrationName("google-sheets")).toBe("Google Sheets");
	});

	it("fails the build on an unknown integration slug", () => {
		expect(() => integrationName("not-a-source")).toThrow(/not-a-source/);
	});

	it("generates what Pro adds from the Pro rows marked Available", () => {
		expect(proAdds("emdash")).toBe(
			"Pro adds FTP, FTPS, SFTP, SQL Server, Google Sheets, S3 / R2, GraphQL, Contentful, Sanity, Strapi, Ghost, WordPress, Airtable, Notion, Shopify and WooCommerce sources to Flux Importer for EmDash, with Flux Relay for FTP, SFTP and database sources on Cloudflare Workers.",
		);
		expect(proAdds("wordpress")).toBe(
			"Pro adds FTP, FTPS, SFTP, Google Sheets, S3 / R2, GraphQL, Contentful, Sanity, Strapi, Ghost, WordPress, Airtable, Notion, Shopify and WooCommerce sources to Flux Importer for WordPress, and SQL Server through Flux Relay.",
		);
	});

	it("shows the founder line until the offer's last second, then not", () => {
		expect(founderLine(new Date(endsAt))?.endsAt).toBe(`${FOUNDER_OFFER_ENDS.iso}T23:59:59Z`);
		expect(founderLine(new Date(endsAt))?.text).toBe(
			`Founder price: use code FLUXFOUNDER at checkout until ${FOUNDER_OFFER_ENDS.text}.`,
		);
		expect(founderLine(new Date(endsAt + 1000))).toBeNull();
	});
});

describe("the guide components on /design-preview/", () => {
	it("the top CTA names the integration and links pricing", () => {
		const top = builtPage("/design-preview/").querySelector(".fx-guide-cta[data-placement='top']");
		expect(top?.textContent).toContain("Flux Importer Pro adds the Airtable connector");
		expect(top?.querySelector("a")?.getAttribute("href")).toBe("/pricing/");
	});

	it("the end CTA shows the founder line with data-ends while the offer runs", () => {
		const end = builtPage("/design-preview/").querySelector(".fx-guide-cta[data-placement='end']");
		const line = end?.querySelector("[data-ends]");
		if (Date.now() <= endsAt) {
			expect(line?.getAttribute("data-ends")).toBe(`${FOUNDER_OFFER_ENDS.iso}T23:59:59Z`);
			expect(line?.textContent).toContain("FLUXFOUNDER");
			expect(line?.textContent).toContain(FOUNDER_OFFER_ENDS.text);
		} else {
			expect(line).toBeNull();
		}
	});

	it("an animation shows the poster under reduced motion and lazy-loads", () => {
		const pic = builtPage("/design-preview/").querySelector(".fx-guide-animation picture");
		const sources = [...pic!.querySelectorAll("source")];
		expect(sources.length).toBeGreaterThan(0);
		expect(sources.every((s) => s.getAttribute("media") === "(prefers-reduced-motion: no-preference)")).toBe(true);
		const img = pic!.querySelector("img");
		expect(img?.getAttribute("loading")).toBe("lazy");
		expect(img?.getAttribute("alt")).not.toBe("");
		expect(img?.getAttribute("alt")).not.toBeNull();
		expect(img?.getAttribute("width")).toBeTruthy();
		expect(img?.getAttribute("height")).toBeTruthy();
	});

	it("the page ships no script for the animation", () => {
		const figure = builtPage("/design-preview/").querySelector(".fx-guide-animation");
		expect(figure).not.toBeNull();
		expect(figure!.querySelectorAll("script").length).toBe(0);
	});
});
