import { describe, expect, it } from "vitest";
import { FOUNDER_OFFER_ENDS, LAUNCH_DAY, LAUNCH_UPDATED } from "../src/data/launch";

describe("launch day", () => {
	it("is a YYYY-MM-DD date", () => {
		expect(LAUNCH_DAY).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(Number.isNaN(Date.parse(`${LAUNCH_DAY}T00:00:00Z`))).toBe(false);
	});

	it("is the legal pages' updated date, written out in full", () => {
		expect(LAUNCH_UPDATED.iso).toBe(LAUNCH_DAY);
		expect(LAUNCH_UPDATED.text).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
	});

	it("ends the founder offer 60 days later", () => {
		const days = (Date.parse(FOUNDER_OFFER_ENDS.iso) - Date.parse(LAUNCH_DAY)) / 86_400_000;
		expect(days).toBe(60);
		expect(FOUNDER_OFFER_ENDS.text).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
	});

	it("matches FLUXFOUNDER's expiry for the 2026-12-17 launch", () => {
		expect(LAUNCH_DAY).toBe("2026-12-17");
		expect(LAUNCH_UPDATED.text).toBe("17 December 2026");
		expect(FOUNDER_OFFER_ENDS).toEqual({ iso: "2027-02-15", text: "15 February 2027" });
	});
});
