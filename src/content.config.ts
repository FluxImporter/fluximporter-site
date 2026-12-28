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
				// Guides (/guides/<slug>/) only; src/starlightRouteData.ts requires all but `published`
				// there. The platform the guide is about, the plan it needs, the day it was first published
				// (its Article's datePublished; `updated` when absent), the day it was last checked against
				// the plugin (shown as "Last updated", and its dateModified), and its 3 to 5 questions with
				// plain-text answers, rendered by GuideFAQ and sent as FAQPage data, so the two can't drift.
				platform: z.enum(["emdash", "wordpress"]).optional(),
				plan: z.enum(["free", "pro"]).optional(),
				published: z.coerce.date().optional(),
				updated: z.coerce.date().optional(),
				faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
				// Guides only: the slug of the src/data/integrations.ts row the guide is about. The
				// /integrations/ table links the guide from that row; an unknown slug fails the build.
				integration: z.string().optional(),
			}),
		}),
	}),
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
