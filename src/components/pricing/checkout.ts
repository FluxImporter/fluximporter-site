// The "Buy" buttons on /pricing/: each opens Paddle's overlay checkout for its tier's first-year
// price, and a completed checkout sends the browser to /pricing/thanks/#<transaction id>, where
// thanks.ts asks the licence service for the key. Runs only when checkout is on (data/checkout.ts).
import type { CheckoutConfig, CheckoutTier } from "../../data/checkout";
import { THANKS_PATH } from "./thanks";

export const PADDLE_JS = "https://cdn.paddle.com/paddle/v2/paddle.js";

export interface PaddleEvent {
	name?: string;
	data?: { transaction_id?: string };
}

/** The part of Paddle.js v2 this page uses. */
export interface PaddleLike {
	Environment: { set(environment: string): void };
	Initialize(options: { token: string; eventCallback: (event: PaddleEvent) => void }): void;
	Checkout: {
		open(options: {
			items: { priceId: string; quantity: number }[];
			settings: { displayMode: "overlay"; showAddDiscounts: boolean };
		}): void;
	};
}

const TXN = /^txn_[a-z0-9]{26}$/;
const TIERS: readonly string[] = ["site", "studio", "agency"] satisfies CheckoutTier[];

const LOAD_FAILED =
	"The checkout didn't load. Check that your browser allows cdn.paddle.com, then try again, or write to enquiry@fluximporter.com.";

/** Adds Paddle.js to the page once and resolves with the global it defines. */
export function loadPaddle(): Promise<PaddleLike> {
	return new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = PADDLE_JS;
		script.async = true;
		script.onload = () => {
			const paddle = (window as unknown as { Paddle?: PaddleLike }).Paddle;
			if (paddle) resolve(paddle);
			else reject(new Error("Paddle.js loaded without defining Paddle"));
		};
		script.onerror = () => reject(new Error("Paddle.js didn't load"));
		document.head.append(script);
	});
}

/**
 * Makes every `[data-checkout-tier]` button in `root` open the checkout for that tier. Paddle.js is
 * loaded (`load`) and initialised on the first click; `go` navigates to the thanks page.
 */
export function wireCheckout(
	root: ParentNode,
	config: CheckoutConfig,
	load: () => Promise<PaddleLike>,
	go: (url: string) => void,
): void {
	if (config.mode === "off") return;
	let ready: Promise<PaddleLike> | null = null;
	const error = root.querySelector<HTMLElement>("[data-checkout-error]");

	const paddle = () => {
		ready ??= load().then((p) => {
			if (config.mode === "sandbox") p.Environment.set("sandbox");
			p.Initialize({
				token: config.clientToken,
				eventCallback: (event) => {
					const txn = event.data?.transaction_id;
					if (event.name === "checkout.completed" && txn && TXN.test(txn)) go(`${THANKS_PATH}#${txn}`);
				},
			});
			return p;
		});
		ready.catch(() => {
			ready = null;
		});
		return ready;
	};

	for (const button of root.querySelectorAll<HTMLElement>("[data-checkout-tier]")) {
		const tier = button.dataset.checkoutTier ?? "";
		if (!TIERS.includes(tier)) continue;
		button.addEventListener("click", async () => {
			if (error) error.hidden = true;
			try {
				(await paddle()).Checkout.open({
					items: [{ priceId: config.prices[tier as CheckoutTier], quantity: 1 }],
					settings: { displayMode: "overlay", showAddDiscounts: true },
				});
			} catch {
				if (error) {
					error.textContent = LOAD_FAILED;
					error.hidden = false;
				}
			}
		});
	}
}
