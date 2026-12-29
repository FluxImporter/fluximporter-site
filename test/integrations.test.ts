import { describe, expect, it } from "vitest";
import { INTEGRATIONS } from "../src/data/integrations";

const row = (slug: string) => INTEGRATIONS.find((i) => i.slug === slug);

describe("integrations data", () => {
	it("the seven Wave 7 rows are Planned with plan Pro", () => {
		for (const slug of ["odoo", "akeneo", "webflow", "drupal", "hubspot", "cloud-drives"]) {
			expect(row(slug), slug).toMatchObject({
				status: "Planned",
				plan: "Pro",
				emdash: "Node and Workers",
				wordpress: "Yes",
			});
		}
		expect(row("oracle")).toMatchObject({
			status: "Planned",
			plan: "Pro",
			emdash: "Node; Workers through Flux Relay",
			wordpress: "Through Flux Relay",
		});
		expect(row("hubspot")?.name).toBe("HubSpot (blog, HubDB, CRM objects)");
		expect(row("cloud-drives")?.note).toBe("Google Drive, Dropbox and OneDrive");
	});

	it("salesforce, business-central, email-attachments, mongodb, sap and passle are still Vote", () => {
		for (const slug of ["salesforce", "business-central", "email-attachments", "mongodb", "sap", "passle"]) {
			expect(row(slug)?.status, slug).toBe("Vote");
		}
	});
});
