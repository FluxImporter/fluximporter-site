// /pricing/thanks/: after a Paddle checkout, the browser lands on /pricing/thanks/#<transaction id>.
// This script takes the id out of the address bar, asks the licence service for the licence key
// (GET /v1/checkout/:transactionId, which answers 404 until Paddle's webhook has made the licence)
// and shows it. The key is never put in a URL: the WordPress download sends it in a header.
import { PRO } from "../../data/pricing";

export const THANKS_PATH = "/pricing/thanks/";

export const FALLBACK =
	"Your key is on its way by email. If it hasn't arrived within an hour, write to enquiry@fluximporter.com with your Paddle receipt number.";

const READY = "Your licence key is ready. Copy it and keep it somewhere safe: you need it to install Flux Importer Pro.";
const DOWNLOAD_FAILED =
	"The download didn't start. Try again, or write to enquiry@fluximporter.com with your Paddle receipt number.";

export const POLL_TRIES = 20;
export const POLL_INTERVAL_MS = 3000;

/** Requests to the licence service carry no cookies, no referrer and no cached answer. */
const REQUEST: RequestInit = { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" };

/** The Paddle transaction id in a location hash (`#txn_…`), or null. */
export function readTransactionId(hash: string): string | null {
	return /^#(txn_[a-z0-9]{26})$/.exec(hash)?.[1] ?? null;
}

interface PollDeps {
	fetch: typeof fetch;
	sleep: (ms: number) => Promise<void>;
	licenceUrl: string;
}

/** Asks for the transaction's key up to 20 times, 3 seconds apart; null if it never comes. */
export async function pollKey(txn: string, deps: PollDeps): Promise<{ key: string; tier: string } | null> {
	for (let attempt = 1; attempt <= POLL_TRIES; attempt++) {
		try {
			const response = await deps.fetch(`${deps.licenceUrl}/v1/checkout/${txn}`, { ...REQUEST });
			if (response.ok) {
				const body: unknown = await response.json();
				if (body && typeof body === "object") {
					const { key, tier } = body as Record<string, unknown>;
					if (typeof key === "string" && key && typeof tier === "string") return { key, tier };
				}
			}
		} catch {
			// A network error counts as "not yet".
		}
		if (attempt < POLL_TRIES) await deps.sleep(POLL_INTERVAL_MS);
	}
	return null;
}

export interface MountDeps extends Omit<PollDeps, "licenceUrl"> {
	/** The licence service, or null when checkout is off. */
	licenceUrl: string | null;
	/** The newest WordPress Pro release, or null while there is none (the download stays hidden). */
	wordpressProVersion: string | null;
	replaceUrl: (url: string) => void;
	copy: (text: string) => Promise<void>;
	save: (blob: Blob, filename: string) => void;
}

/** Runs the page: `root` is CheckoutThanks.astro's `[data-thanks]` element, `hash` the location hash. */
export async function mountThanks(root: HTMLElement, hash: string, deps: MountDeps): Promise<void> {
	const part = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`);
	const status = part("status");
	const say = (text: string) => {
		if (status) status.textContent = text;
	};

	const txn = readTransactionId(hash);
	if (hash) deps.replaceUrl(THANKS_PATH);
	if (!txn || !deps.licenceUrl) return say(FALLBACK);

	const found = await pollKey(txn, { fetch: deps.fetch, sleep: deps.sleep, licenceUrl: deps.licenceUrl });
	if (!found) return say(FALLBACK);

	const { key, tier } = found;
	const licenceUrl = deps.licenceUrl;
	say(READY);
	const keyEl = part("key");
	const tierEl = part("tier");
	if (keyEl) keyEl.textContent = key;
	if (tierEl) tierEl.textContent = PRO.tiers.find((t) => t.id === tier)?.name ?? PRO.name;

	const copyButton = part<HTMLButtonElement>("copy");
	copyButton?.addEventListener("click", async () => {
		try {
			await deps.copy(key);
			copyButton.textContent = "Copied";
		} catch {
			copyButton.textContent = "Select the key to copy it";
		}
	});

	const download = part<HTMLButtonElement>("download");
	const downloadStatus = part("download-status");
	const version = deps.wordpressProVersion;
	if (download && version) {
		download.hidden = false;
		download.addEventListener("click", async () => {
			if (downloadStatus) downloadStatus.hidden = true;
			download.disabled = true;
			try {
				const response = await deps.fetch(`${licenceUrl}/v1/download/wordpress/${encodeURIComponent(version)}`, {
					headers: { Authorization: `Bearer ${key}` },
					...REQUEST,
				});
				if (!response.ok) throw new Error(String(response.status));
				deps.save(await response.blob(), `flux-importer-pro-${version}.zip`);
			} catch {
				if (downloadStatus) {
					downloadStatus.textContent = DOWNLOAD_FAILED;
					downloadStatus.hidden = false;
				}
			} finally {
				download.disabled = false;
			}
		});
	}

	const panel = part("key-panel");
	if (panel) panel.hidden = false;
}

/** Saves a blob as a file through an object URL, so nothing secret goes in a URL. */
export function saveBlob(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
