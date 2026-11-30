/** Who does the work on /services/ and each package page. */

import photo from "../assets/people/dan-lapteacru.webp";
import photoLarge from "../assets/people/dan-lapteacru.jpg";

export const MAINTAINER = {
	name: "Dan Lapteacru",
	role: "Senior developer",
	years: 14,
	bio: "Works mostly on college websites: custom importers, API integrations and migrations.",
	location: "Based in Romania",
	/** ISO 3166-1 country code, for structured data. */
	country: "RO",
	/** 240px, shown at 120px. */
	photo,
	/** 400px, for structured data and link previews. */
	photoLarge,
	links: [
		{ text: "LinkedIn", href: "https://www.linkedin.com/in/danlapteacru/" },
		{ text: "GitHub", href: "https://github.com/danlapteacru" },
	],
} as const;
