/**
 * Flux Importer Pro's launch day, the one place it is set. The legal pages show it as their
 * "Last updated" date, and the founder offer ends 60 days after it, at 23:59:59 UTC (the
 * FLUXFOUNDER discount's expires_at in Paddle must match FOUNDER_OFFER_ENDS).
 */

/** Launch day, YYYY-MM-DD (UTC). */
export const LAUNCH_DAY = "2026-12-17";

const DAY_MS = 24 * 60 * 60 * 1000;
const FOUNDER_OFFER_DAYS = 60;

function longDate(iso: string): string {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
}

/** The legal pages' "Last updated" date: launch day. */
export const LAUNCH_UPDATED = { iso: LAUNCH_DAY, text: longDate(LAUNCH_DAY) };

/** The last day of the founder offer: launch day + 60 days. */
const founderEndIso = new Date(Date.parse(`${LAUNCH_DAY}T00:00:00Z`) + FOUNDER_OFFER_DAYS * DAY_MS)
	.toISOString()
	.slice(0, 10);
export const FOUNDER_OFFER_ENDS = { iso: founderEndIso, text: longDate(founderEndIso) };
