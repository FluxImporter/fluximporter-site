import { beforeEach, describe, expect, it } from "vitest";
import { type PaddleEvent, type PaddleLike, wireCheckout } from "../src/components/pricing/checkout";
import { CHECKOUT, type CheckoutConfig, checkoutConfig, WORDPRESS_PRO_VERSION } from "../src/data/checkout";

const SANDBOX_PRICES = {
	site: "pri_01m8nvfjhg316qbm16znpc38sn",
	studio: "pri_01m8nvfk1xjvq0nkab1np6tn16",
	agency: "pri_01m8nvfkgn9tgd3npn2qaaedpv",
};

const LIVE_PRICES = {
	site: "pri_01ma1nbye0thy5pk2450sw5316",
	studio: "pri_01ma1nbz2bjdg9ktpy4evqzkqd",
	agency: "pri_01ma1nc01se6zrfjypr4vm6a8z",
};

describe("checkoutConfig", () => {
	it("is off by default", () => {
		expect(checkoutConfig({})).toEqual({ mode: "off", clientToken: "", licenceUrl: "", prices: { site: "", studio: "", agency: "" } });
		expect(CHECKOUT.mode).toBe("off");
	});

	it("uses the sandbox's first-year prices and licence service in sandbox mode", () => {
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "sandbox", PUBLIC_PADDLE_CLIENT_TOKEN: "test_abc" })).toEqual({
			mode: "sandbox",
			clientToken: "test_abc",
			licenceUrl: "https://licences-sandbox.fluximporter.com",
			prices: SANDBOX_PRICES,
		});
	});

	it("stays off without a client token", () => {
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "sandbox" }).mode).toBe("off");
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "sandbox", PUBLIC_PADDLE_CLIENT_TOKEN: " " }).mode).toBe("off");
	});

	it("uses the live first-year prices and licence service in live mode", () => {
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "live", PUBLIC_PADDLE_CLIENT_TOKEN: "live_abc" })).toEqual({
			mode: "live",
			clientToken: "live_abc",
			licenceUrl: "https://licences.fluximporter.com",
			prices: LIVE_PRICES,
		});
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "live" }).mode).toBe("off");
	});

	it("stays off for anything unknown", () => {
		expect(checkoutConfig({ PUBLIC_CHECKOUT: "on", PUBLIC_PADDLE_CLIENT_TOKEN: "test_abc" }).mode).toBe("off");
	});

	it("offers WordPress Pro 1.0.0, the release on the licence service", () => {
		expect(WORDPRESS_PRO_VERSION).toBe("1.0.0");
	});
});

describe("wireCheckout", () => {
	const SANDBOX: CheckoutConfig = checkoutConfig({ PUBLIC_CHECKOUT: "sandbox", PUBLIC_PADDLE_CLIENT_TOKEN: "test_abc" });
	const TXN = "txn_01m8p27mamny3tcmh5fzqeeenn";

	let environments: string[];
	let initialized: { token: string; eventCallback: (event: PaddleEvent) => void }[];
	let opened: unknown[];
	let went: string[];
	let loads: number;
	let paddle: PaddleLike;

	beforeEach(() => {
		environments = [];
		initialized = [];
		opened = [];
		went = [];
		loads = 0;
		paddle = {
			Environment: { set: (env) => void environments.push(env) },
			Initialize: (options) => void initialized.push(options),
			Checkout: { open: (options) => void opened.push(options) },
		};
		document.body.innerHTML = `
			<button type="button" data-checkout-tier="site">Buy Pro Site</button>
			<button type="button" data-checkout-tier="studio">Buy Pro Studio</button>
			<p data-checkout-error hidden></p>`;
	});

	const load = async () => {
		loads++;
		return paddle;
	};
	const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
	const click = async (tier: string) => {
		document.querySelector<HTMLElement>(`[data-checkout-tier="${tier}"]`)!.click();
		await flush();
	};

	it("opens the overlay for the tier's first-year price", async () => {
		wireCheckout(document, SANDBOX, load, (url) => went.push(url));
		await click("studio");
		expect(environments).toEqual(["sandbox"]);
		expect(initialized).toHaveLength(1);
		expect(initialized[0]!.token).toBe("test_abc");
		expect(opened).toEqual([
			{
				items: [{ priceId: SANDBOX_PRICES.studio, quantity: 1 }],
				settings: { displayMode: "overlay", showAddDiscounts: true },
			},
		]);
	});

	it("loads and initialises Paddle once", async () => {
		wireCheckout(document, SANDBOX, load, (url) => went.push(url));
		await click("site");
		await click("studio");
		expect(loads).toBe(1);
		expect(initialized).toHaveLength(1);
		expect(opened).toHaveLength(2);
	});

	it("doesn't set the sandbox environment in live mode, and opens the live price", async () => {
		const live = checkoutConfig({ PUBLIC_CHECKOUT: "live", PUBLIC_PADDLE_CLIENT_TOKEN: "live_abc" });
		wireCheckout(document, live, load, (url) => went.push(url));
		await click("site");
		expect(environments).toEqual([]);
		expect(initialized[0]!.token).toBe("live_abc");
		expect(opened).toEqual([
			{
				items: [{ priceId: LIVE_PRICES.site, quantity: 1 }],
				settings: { displayMode: "overlay", showAddDiscounts: true },
			},
		]);
	});

	it("sends the browser to the thanks page with the transaction id on checkout.completed", async () => {
		wireCheckout(document, SANDBOX, load, (url) => went.push(url));
		await click("site");
		const callback = initialized[0]!.eventCallback;
		callback({ name: "checkout.loaded", data: { transaction_id: TXN } });
		callback({ name: "checkout.completed", data: { transaction_id: "not-a-txn" } });
		expect(went).toEqual([]);
		callback({ name: "checkout.completed", data: { transaction_id: TXN } });
		expect(went).toEqual([`/pricing/thanks/#${TXN}`]);
	});

	it("says so when Paddle doesn't load", async () => {
		wireCheckout(
			document,
			SANDBOX,
			async () => {
				throw new Error("blocked");
			},
			(url) => went.push(url),
		);
		await click("site");
		const error = document.querySelector<HTMLElement>("[data-checkout-error]")!;
		expect(error.hidden).toBe(false);
		expect(error.textContent).toContain("enquiry@fluximporter.com");
	});

	it("does nothing when checkout is off", async () => {
		wireCheckout(document, checkoutConfig({}), load, (url) => went.push(url));
		await click("site");
		expect(loads).toBe(0);
		expect(opened).toEqual([]);
	});
});
