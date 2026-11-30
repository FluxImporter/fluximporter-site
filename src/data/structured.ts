/**
 * schema.org structured data (JSON-LD) for the services pages: the maintainer as a Person, and
 * each package as a Service with its prices as Offers. Search engines and AI answer engines read
 * it to tell who offers what, for how much.
 */

import { CURRENCIES } from "./pricing";
import { MAINTAINER } from "./maintainer";
import type { Service } from "./services";

export const servicesUrl = (site: URL) => new URL("/services/", site).href;
export const serviceUrl = (site: URL, s: Service) => new URL(`/services/${s.id}/`, site).href;

export function person(site: URL) {
	return {
		"@type": "Person",
		"@id": `${servicesUrl(site)}#maintainer`,
		name: MAINTAINER.name,
		jobTitle: MAINTAINER.role,
		description: `${MAINTAINER.role} with ${MAINTAINER.years} years of experience. ${MAINTAINER.bio}`,
		image: new URL(MAINTAINER.photoLarge.src, site).href,
		address: { "@type": "PostalAddress", addressCountry: MAINTAINER.country },
		sameAs: MAINTAINER.links.map((l) => l.href),
	};
}

/** One Offer per price and currency. "From" prices are minimums; monthly prices are per month. */
function offers(site: URL, s: Service) {
	return s.prices.flatMap((p) =>
		CURRENCIES.map((c) => ({
			"@type": "Offer",
			url: serviceUrl(site, s),
			...(p.label ? { name: p.label } : {}),
			price: p.amount[c.id],
			priceCurrency: c.id.toUpperCase(),
			priceSpecification: {
				"@type": p.per ? "UnitPriceSpecification" : "PriceSpecification",
				...(s.from ? { minPrice: p.amount[c.id] } : { price: p.amount[c.id] }),
				priceCurrency: c.id.toUpperCase(),
				valueAddedTaxIncluded: false,
				...(p.per ? { unitText: "month" } : {}),
			},
		})),
	);
}

export function service(site: URL, s: Service) {
	return {
		"@type": "Service",
		"@id": `${serviceUrl(site, s)}#service`,
		name: s.name,
		serviceType: s.page.title,
		description: s.page.description,
		url: serviceUrl(site, s),
		provider: { "@id": `${servicesUrl(site)}#maintainer` },
		...(s.prices.length > 0 ? { offers: offers(site, s) } : {}),
	};
}

/** A JSON-LD document, safe to put inside a <script> element. */
export function jsonLd(graph: object[]) {
	return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
