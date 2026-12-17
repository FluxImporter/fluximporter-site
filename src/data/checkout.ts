/**
 * Paddle checkout on /pricing/ and the confirmation page /pricing/thanks/. Off unless the build sets
 * PUBLIC_CHECKOUT ("sandbox" or "live") and PUBLIC_PADDLE_CLIENT_TOKEN (a Paddle client-side token,
 * public by design). With checkout off (local builds), /pricing/ links each tier to the contact page.
 */

export type CheckoutMode = "off" | "sandbox" | "live";

export type CheckoutTier = "site" | "studio" | "agency";

export interface CheckoutConfig {
	mode: CheckoutMode;
	clientToken: string;
	/** The licence service the confirmation page asks for the key ("" when off). */
	licenceUrl: string;
	/** Each tier's first-year price ("" when off). */
	prices: Record<CheckoutTier, string>;
}

const NO_PRICES: Record<CheckoutTier, string> = { site: "", studio: "", agency: "" };

/** Paddle's prices and the licence service, per environment. */
const ENVIRONMENTS: Record<Exclude<CheckoutMode, "off">, { licenceUrl: string; prices: Record<CheckoutTier, string> }> = {
	sandbox: {
		licenceUrl: "https://licences-sandbox.fluximporter.com",
		prices: {
			site: "pri_01m8nvfjhg316qbm16znpc38sn",
			studio: "pri_01m8nvfk1xjvq0nkab1np6tn16",
			agency: "pri_01m8nvfkgn9tgd3npn2qaaedpv",
		},
	},
	// The live catalog (licence service README "Live"). Buyers enter the founder code FLUXFOUNDER
	// (dsc_01ma1p7tdszvtfpg9es0mn6rp3, first-year prices only) in the checkout's discount field.
	live: {
		licenceUrl: "https://licences.fluximporter.com",
		prices: {
			site: "pri_01ma1nbye0thy5pk2450sw5316",
			studio: "pri_01ma1nbz2bjdg9ktpy4evqzkqd",
			agency: "pri_01ma1nc01se6zrfjypr4vm6a8z",
		},
	},
};

export function checkoutConfig(env: { PUBLIC_CHECKOUT?: string; PUBLIC_PADDLE_CLIENT_TOKEN?: string }): CheckoutConfig {
	const mode = env.PUBLIC_CHECKOUT;
	const clientToken = env.PUBLIC_PADDLE_CLIENT_TOKEN?.trim() ?? "";
	if ((mode === "sandbox" || mode === "live") && clientToken) {
		const { licenceUrl, prices } = ENVIRONMENTS[mode];
		return { mode, clientToken, licenceUrl, prices };
	}
	return { mode: "off", clientToken: "", licenceUrl: "", prices: NO_PRICES };
}

export const CHECKOUT: CheckoutConfig = checkoutConfig({
	PUBLIC_CHECKOUT: import.meta.env.PUBLIC_CHECKOUT,
	PUBLIC_PADDLE_CLIENT_TOKEN: import.meta.env.PUBLIC_PADDLE_CLIENT_TOKEN,
});

/**
 * The newest Flux Importer Pro for WordPress release on the licence service, offered as a download on
 * the confirmation page. Null until the first release exists; the download button is hidden till then.
 */
export const WORDPRESS_PRO_VERSION: string | null = null;
