import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { builtPage } from "./built";

// Every guide whose frontmatter names an integration, read from the source files.
const DIR = "src/content/docs/guides";
const tagged = readdirSync(DIR)
	.filter((f) => f.endsWith(".mdx"))
	.map((f) => ({ slug: f.replace(/\.mdx$/, ""), integration: /^integration:\s*(\S+)\s*$/m.exec(readFileSync(`${DIR}/${f}`, "utf8"))?.[1] }))
	.filter((g): g is { slug: string; integration: string } => g.integration !== undefined);

describe("the integrations table", () => {
	it("links each guide from the row of the integration it names", () => {
		expect(tagged.length).toBeGreaterThan(0);
		const page = builtPage("/integrations/");
		for (const g of tagged) {
			const row = page.getElementById(g.integration);
			expect(row, g.integration).not.toBeNull();
			const hrefs = [...(row?.querySelectorAll(".guides a") ?? [])].map((a) => a.getAttribute("href"));
			expect(hrefs, g.slug).toContain(`/guides/${g.slug}/`);
		}
	});
});
