import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				// Larger intro paragraph under the title (GuidePage.dc.html header).
				lede: z.string().optional(),
				// Status pill next to the title: "available" renders "Available · <version>".
				status: z.enum(["available"]).optional(),
				// Guides (/guides/<slug>/) only; src/starlightRouteData.ts requires them there. The platform
				// the guide is about, the plan it needs, the day it was last checked against the plugin
				// (shown as "Last updated" and used in its Article data), and its questions and answers,
				// rendered by GuideFAQ and sent as FAQPage data, so the two can't drift.
				platform: z.enum(["emdash", "wordpress"]).optional(),
				plan: z.enum(["free", "pro"]).optional(),
				updated: z.coerce.date().optional(),
				faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
			}),
		}),
	}),
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
