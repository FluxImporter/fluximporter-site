/**
 * What a guide's call to action says, worked out from the site's data so the wording is never ahead
 * of the product: names come from src/data/integrations.ts, and the founder line follows
 * FOUNDER_OFFER_ENDS in src/data/launch.ts.
 */

import { INTEGRATIONS } from "./integrations";
import { FOUNDER_OFFER_ENDS } from "./launch";

export type Platform = "emdash" | "wordpress";

/** An integration's display name by slug. An unknown slug throws, which fails the build. */
export function integrationName(slug: string): string {
	const row = INTEGRATIONS.find((i) => i.slug === slug);
	if (!row) throw new Error(`GuideCTA: unknown integration "${slug}" (not in src/data/integrations.ts)`);
	return row.name;
}

function list(names: string[]): string {
	return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * What Pro adds on a platform, from the Pro rows marked Available. Infrastructure (Flux Relay) is
 * not a source, nor is a sign-in or a preset: on EmDash it is named for what needs it on Workers; on WordPress, sources that
 * run "Via Flux Relay" are named apart from the direct ones.
 */
export function proAdds(platform: Platform): string {
	const rows = INTEGRATIONS.filter((i) => i.plan === "Pro" && i.status === "Available" && i.category !== "Infrastructure" && i.source !== false);
	const label = (i: (typeof rows)[number]) => i.shortName ?? i.name;
	const hasRelay = INTEGRATIONS.some((i) => i.slug === "flux-relay" && i.plan === "Pro" && i.status === "Available");
	if (platform === "emdash") {
		const relay = hasRelay ? ", with Flux Relay for FTP, SFTP and database sources on Cloudflare Workers" : "";
		return `Pro adds ${list(rows.map(label))} sources to Flux Importer for EmDash${relay}.`;
	}
	const viaRelay = (i: (typeof rows)[number]) => /^via flux relay/i.test(i.wordpress ?? "");
	const direct = rows.filter((i) => !viaRelay(i));
	const relayed = rows.filter(viaRelay);
	const tail = relayed.length ? `, and ${list(relayed.map(label))} through Flux Relay` : "";
	return `Pro adds ${list(direct.map(label))} sources to Flux Importer for WordPress${tail}.`;
}

/** The founder line while the offer runs (to its last second, UTC), or null after. */
export function founderLine(now: Date): { text: string; endsAt: string } | null {
	const endsAt = `${FOUNDER_OFFER_ENDS.iso}T23:59:59Z`;
	if (now.getTime() > Date.parse(endsAt)) return null;
	return { text: `Founder price: use code FLUXFOUNDER at checkout until ${FOUNDER_OFFER_ENDS.text}.`, endsAt };
}
