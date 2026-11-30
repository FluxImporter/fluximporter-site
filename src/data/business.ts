/**
 * The business behind fluximporter.com, as registered (ONRC trade register; ANAF, checked
 * 2026-11-30). Romanian law (Law 365/2002, art. 5) requires a site that sells online to show
 * these details. Not registered for VAT.
 */
export const BUSINESS = {
	/** The registered name, exactly. */
	legalName: "LAPTEACRU DAN PERSOANĂ FIZICĂ AUTORIZATĂ",
	/** The short form used in running text. */
	shortName: "Lapteacru Dan PFA",
	/** Trade register number (Nr. Reg. Com.). */
	tradeRegister: "F22/933/2021",
	/** Tax identification code (CUI). */
	taxId: "44470365",
	address: "Str. Alexandru Lăpușneanu nr. 4, camera 1, Valea Adâncă, comuna Miroslava, județul Iași, 707317, Romania",
} as const;
