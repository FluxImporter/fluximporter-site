import { beforeEach, describe, expect, it } from "vitest";
import {
	FALLBACK,
	type MountDeps,
	mountThanks as mount,
	pollKey,
	readTransactionId,
} from "../src/components/pricing/thanks";

const TXN = "txn_01m8p27mamny3tcmh5fzqeeenn";
const LICENCE_URL = "https://licences-sandbox.fluximporter.com";
// A made-up key in the real shape; no real key appears in tests.
const KEY = "FLUX-AAAAA-BBBBB-CCCCC-DDDDD";

let calls = 0;
let urls: string[] = [];
let lastInit: RequestInit | undefined;
let slept: number[] = [];
let replaced: string[] = [];
let saved: { blob: Blob; filename: string }[] = [];
let root: HTMLElement;

beforeEach(() => {
	calls = 0;
	urls = [];
	lastInit = undefined;
	slept = [];
	replaced = [];
	saved = [];
});

/** A fetch that answers the checkout route 404 `misses` times, then 200 with the key. */
function fetchAfter404s(misses: number): typeof fetch {
	return (async (input: RequestInfo | URL, init?: RequestInit) => {
		calls++;
		urls.push(String(input));
		lastInit = init;
		if (calls <= misses) {
			return new Response(JSON.stringify({ error: { code: "NOT_FOUND", message: "No licence for this purchase yet." } }), {
				status: 404,
			});
		}
		return new Response(JSON.stringify({ key: KEY, tier: "site" }), { status: 200 });
	}) as typeof fetch;
}

const sleep = async (ms: number) => {
	slept.push(ms);
};

function after404s(misses: number) {
	return { fetch: fetchAfter404s(misses), sleep, licenceUrl: LICENCE_URL };
}

const always404 = after404s(Number.POSITIVE_INFINITY);

// The markup CheckoutThanks.astro renders: thanks.ts reads only these data attributes.
const MARKUP = `
<div data-thanks>
	<p data-status role="status">Finding your licence key.</p>
	<div data-key-panel hidden>
		<p>Plan: <strong data-tier></strong></p>
		<code data-key></code>
		<button type="button" data-copy>Copy</button>
		<button type="button" data-download hidden>Download Flux Importer Pro for WordPress</button>
		<p data-download-status hidden></p>
	</div>
</div>`;

async function mountThanks(hash: string, overrides: Partial<MountDeps> = {}) {
	document.body.innerHTML = MARKUP;
	root = document.querySelector<HTMLElement>("[data-thanks]")!;
	await mount(root, hash, {
		...after404s(1),
		wordpressProVersion: null,
		replaceUrl: (url) => replaced.push(url),
		copy: async () => {},
		save: (blob, filename) => saved.push({ blob, filename }),
		...overrides,
	});
}

const text = () => root.querySelector("[data-status]")!.textContent ?? "";
const el = (selector: string) => root.querySelector<HTMLElement>(selector)!;

describe("readTransactionId", () => {
	it("reads a transaction id from the fragment only", () => {
		expect(readTransactionId(`#${TXN}`)).toBe(TXN);
		expect(readTransactionId("#txn_x")).toBeNull();
		expect(readTransactionId(TXN)).toBeNull();
		expect(readTransactionId(`#${TXN}&x=1`)).toBeNull();
		expect(readTransactionId("")).toBeNull();
	});
});

describe("pollKey", () => {
	it("polls through 404 and returns the key", async () => {
		expect(await pollKey(TXN, after404s(3))).toEqual({ key: KEY, tier: "site" });
		expect(calls).toBe(4);
		expect(urls[0]).toBe(`${LICENCE_URL}/v1/checkout/${TXN}`);
		expect(slept).toEqual([3000, 3000, 3000]);
	});

	it("stops after 20 polls and shows the fallback", async () => {
		expect(await pollKey(TXN, always404)).toBeNull();
		expect(calls).toBe(20);
		expect(slept).toHaveLength(19);
	});

	it("keeps polling when a request fails outright", async () => {
		let n = 0;
		const flaky = (async () => {
			n++;
			if (n === 1) throw new TypeError("Failed to fetch");
			return new Response(JSON.stringify({ key: KEY, tier: "studio" }), { status: 200 });
		}) as unknown as typeof fetch;
		expect(await pollKey(TXN, { fetch: flaky, sleep, licenceUrl: LICENCE_URL })).toEqual({ key: KEY, tier: "studio" });
	});

	it("sends no custom headers, no credentials and no referrer", async () => {
		await pollKey(TXN, after404s(0));
		expect(lastInit).toEqual({ credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
	});
});

describe("mountThanks", () => {
	it("strips the transaction id from the URL", async () => {
		await mountThanks(`#${TXN}`);
		expect(replaced).toEqual(["/pricing/thanks/"]);
	});

	it("shows the key, the tier and a Copy button", async () => {
		let copied = "";
		await mountThanks(`#${TXN}`, { copy: async (value) => void (copied = value) });
		expect(el("[data-key-panel]").hidden).toBe(false);
		expect(el("[data-key]").textContent).toBe(KEY);
		expect(el("[data-tier]").textContent).toBe("Pro Site");
		el("[data-copy]").click();
		await Promise.resolve();
		expect(copied).toBe(KEY);
	});

	it("shows the fallback without polling when the page has no transaction id", async () => {
		await mountThanks("");
		expect(calls).toBe(0);
		expect(replaced).toEqual([]);
		expect(text()).toContain("Your key is on its way by email");
		expect(el("[data-key-panel]").hidden).toBe(true);
	});

	it("shows the fallback when polling gives up", async () => {
		await mountThanks(`#${TXN}`, always404);
		expect(calls).toBe(20);
		expect(text()).toBe(FALLBACK);
		expect(el("[data-key-panel]").hidden).toBe(true);
	});

	it("shows the fallback without polling when checkout is off", async () => {
		await mountThanks(`#${TXN}`, { licenceUrl: null });
		expect(calls).toBe(0);
		expect(replaced).toEqual(["/pricing/thanks/"]);
		expect(text()).toBe(FALLBACK);
	});

	it("hides the WordPress download while no WordPress release exists", async () => {
		await mountThanks(`#${TXN}`, { wordpressProVersion: null });
		expect(el("[data-key-panel]").hidden).toBe(false);
		expect(el("[data-download]").hidden).toBe(true);
	});

	it("downloads the WordPress add-on with the key in the Authorization header only", async () => {
		let downloadUrl = "";
		let downloadInit: RequestInit | undefined;
		const keyFetch = fetchAfter404s(0);
		const fetchBoth = (async (input: RequestInfo | URL, init?: RequestInit) => {
			if (String(input).includes("/v1/download/")) {
				downloadUrl = String(input);
				downloadInit = init;
				return new Response(new Blob(["zip"], { type: "application/zip" }), { status: 200 });
			}
			return keyFetch(input, init);
		}) as typeof fetch;
		await mountThanks(`#${TXN}`, { fetch: fetchBoth, wordpressProVersion: "1.0.0" });
		expect(el("[data-download]").hidden).toBe(false);
		el("[data-download]").click();
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(downloadUrl).toBe(`${LICENCE_URL}/v1/download/wordpress/1.0.0`);
		expect(downloadUrl).not.toContain(KEY);
		expect(downloadInit).toEqual({
			headers: { Authorization: `Bearer ${KEY}` },
			credentials: "omit",
			referrerPolicy: "no-referrer",
			cache: "no-store",
		});
		expect(saved).toHaveLength(1);
		expect(saved[0]!.filename).toBe("flux-importer-pro-1.0.0.zip");
		expect(await saved[0]!.blob.text()).toBe("zip");
	});

	it("says so when the WordPress download fails", async () => {
		const fetchBoth = (async (input: RequestInfo | URL, init?: RequestInit) => {
			if (String(input).includes("/v1/download/")) {
				return new Response(JSON.stringify({ error: { code: "UPDATES_ENDED", message: "…" } }), { status: 403 });
			}
			return fetchAfter404s(0)(input, init);
		}) as typeof fetch;
		await mountThanks(`#${TXN}`, { fetch: fetchBoth, wordpressProVersion: "1.0.0" });
		el("[data-download]").click();
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(saved).toHaveLength(0);
		expect(el("[data-download-status]").hidden).toBe(false);
		expect(el("[data-download-status]").textContent).toContain("enquiry@fluximporter.com");
	});
});
