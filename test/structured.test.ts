import { describe, expect, it } from "vitest";
import { guide, jsonLd, organization } from "../src/data/structured";

const site = new URL("https://www.fluximporter.com");
const data = {
	path: "/guides/example/",
	title: "An example guide",
	description: "What the example guide does.",
	platform: "emdash" as const,
	updated: new Date("2026-12-09"),
	faq: [
		{ q: "First question?", a: "First answer." },
		{ q: "Second <question>?", a: "Second answer." },
	],
};

describe("guide", () => {
	it("describes the guide as an Article about the plugin for its platform", () => {
		const [article] = guide(site, data);
		expect(article).toMatchObject({
			"@type": "Article",
			headline: "An example guide",
			description: "What the example guide does.",
			url: "https://www.fluximporter.com/guides/example/",
			dateModified: "2026-12-09",
			about: { "@type": "SoftwareApplication", name: "Flux Importer for EmDash" },
			author: { "@type": "Person", name: "Dan Lapteacru", url: "https://github.com/danlapteacru" },
			publisher: { "@type": "Organization", name: "Flux Importer" },
		});
		const [wordpress] = guide(site, { ...data, platform: "wordpress" });
		expect(wordpress).toMatchObject({ about: { name: "Flux Importer for WordPress" } });
	});

	it("dates it published when it was published, and modified when it was last updated", () => {
		const [same] = guide(site, data);
		expect(same).toMatchObject({ datePublished: "2026-12-09", dateModified: "2026-12-09" });
		const [later] = guide(site, { ...data, published: new Date("2026-12-09"), updated: new Date("2027-02-01") });
		expect(later).toMatchObject({ datePublished: "2026-12-09", dateModified: "2027-02-01" });
	});

	it("builds the FAQPage from the same questions and answers the page shows", () => {
		const faq = guide(site, data).find((n) => n["@type"] === "FAQPage");
		expect(faq?.mainEntity).toEqual([
			{ "@type": "Question", name: "First question?", acceptedAnswer: { "@type": "Answer", text: "First answer." } },
			{ "@type": "Question", name: "Second <question>?", acceptedAnswer: { "@type": "Answer", text: "Second answer." } },
		]);
	});

	it("is safe inside a script element", () => {
		const doc = jsonLd(guide(site, data));
		expect(doc).not.toContain("<");
		expect(JSON.parse(doc)["@graph"]).toHaveLength(3);
	});
});

describe("organization", () => {
	it("names the logo, an absolute URL to a square PNG", () => {
		expect(organization(site)).toEqual({
			"@type": "Organization",
			"@id": "https://www.fluximporter.com/#organization",
			name: "Flux Importer",
			url: "https://www.fluximporter.com/",
			logo: "https://www.fluximporter.com/logo-512.png",
		});
	});

	it("is the publisher of each guide", () => {
		const [article] = guide(site, data);
		expect((article as { publisher?: unknown }).publisher).toEqual(organization(site));
	});
});
