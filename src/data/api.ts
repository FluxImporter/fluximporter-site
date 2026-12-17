// Data for the API route reference pages (ApiPage.dc.html). One object per route; the MDX page
// passes it to the components in src/components/api/. Until the reference is generated from the
// plugin's route schemas, these are written by hand from packages/emdash/src/plugin/routes.ts.

export const API_BASE = "/_emdash/api/plugins/fluximporter/";

export interface ApiField {
	name: string;
	type: string;
	/** true: required. A string: a condition shown instead, e.g. "one of". */
	required?: boolean | string;
	default?: string;
	description: string;
	link?: { label: string; href: string };
	/** Nested fields, shown in a <details> under the field. */
	fields?: ApiField[];
	/** Placeholder copy, shown muted until it is written. */
	placeholder?: boolean;
}

export interface ApiCode {
	label: string;
	lang: string;
	code: string;
}

export interface ApiRouteData {
	method: "GET" | "POST";
	/** The route's name under API_BASE, e.g. "jobs/create". */
	route: string;
	/** Who can call it. */
	role: string;
	/** Whether state-changing requests need the X-EmDash-Request: 1 header. */
	csrf: boolean;
	/** The agent tool name, when the route is also an MCP tool. */
	agentTool?: string;
	contentType: string;
	fields: ApiField[];
	request: ApiCode[];
	response: ApiCode & { status: number };
	errors: { code: string; status: number; meaning: string }[];
}

const TEMPLATE_KIDS: ApiField[] = [
	{ name: "version", type: "1", required: true, description: "The template format version. Always 1." },
	{ name: "source", type: "object", default: '{ "format": "csv" }', description: "How to read the data: format (csv, json, jsonl, xml or xlsx), and records, sheet, headerRow or filter where the format uses them." },
	{ name: "collection", type: "string", required: true, description: "The slug of the collection to import into." },
	{ name: "locale", type: "string", required: true, description: "The locale the entries are written in." },
	{ name: "key", type: "object", required: true, description: "The value that identifies each record, such as { \"from\": \"sku\" }. It matches a record to the entry it created before." },
	{ name: "slug", type: "object", description: "Where each entry's slug comes from." },
	{ name: "fields", type: "object", required: true, description: "The field mappings, by field slug: where each value comes from and its type. Map at least one field." },
	{ name: "taxonomies", type: "object", description: "Terms to assign, by taxonomy name." },
	{ name: "bylines", type: "object", description: "Existing bylines to credit." },
	{ name: "publishAt", type: "object", description: "Each record's publication time. Needs publish: true." },
	{ name: "publishedAt", type: "object", description: "From version 0.11.0: the date each entry was first published, such as a migrated post's original date. It doesn't schedule." },
	{ name: "translationOf", type: "object", description: "The key of the entry each record translates." },
	{ name: "rules", type: "object", description: "Record rules: write mode, update scope, edit protection, owner and missing entries." },
];

export const jobsCreate: ApiRouteData = {
	method: "POST",
	route: "jobs/create",
	role: "Administrator",
	csrf: true,
	contentType: "application/json",
	fields: [
		{ name: "uploadId", type: "string", required: "one of", description: "An uploaded or pasted file, from the upload route or sources/paste. Set exactly one of uploadId and sourceId." },
		{ name: "sourceId", type: "string", required: "one of", description: "A saved URL source, fetched first. A real run is skipped when the feed and the template are unchanged since its last import." },
		{ name: "force", type: "boolean", default: "false", description: "With sourceId: fetch without the cached validators, and create the job even if nothing changed." },
		{
			name: "template",
			type: "object",
			required: "one of",
			description: "How source columns or paths map to fields. Set exactly one of template and templateId.",
			link: { label: "Template format", href: "/emdash/reference/template-format/" },
			fields: TEMPLATE_KIDS,
		},
		{ name: "templateId", type: "string", required: "one of", description: "A saved template, read once; the job keeps a copy of it." },
		{ name: "templateRevision", type: "integer · ≥ 1", description: "With templateId: refuse with TEMPLATE_CHANGED unless the template is at this revision." },
		{ name: "dryRun", type: "boolean", required: true, description: "true plans the import and writes no entries." },
		{ name: "publish", type: "boolean", default: "true", description: "Publish the entries the job writes; false keeps them as drafts." },
		{ name: "batchSize", type: "integer · 1–500", default: "50", description: "Records per jobs/next call. On Cloudflare Workers a batch can hold fewer." },
		{ name: "budgetMs", type: "integer · 500–25,000", default: "4000", description: "Time per jobs/next call, in milliseconds." },
		{ name: "journal", type: "boolean", default: "true", description: "Keep a journal so the job can be rolled back. Dry runs keep none.", link: { label: "Rollback", href: "/emdash/guides/rollback/" } },
		{ name: "origin", type: "\"wizard\"", description: "From version 0.9.0: marks a job the admin's wizard started, shown as Wizard on the Jobs tab. Any other value is ignored." },
		{ name: "missing", type: "false | object", description: "Only for a template with rules.missing. false skips the missing-entries phase for this run; { \"maxPercent\": 0–100 } replaces its threshold.", link: { label: "Missing entries", href: "/emdash/guides/missing-entries/" } },
		{ name: "minRecords", type: "integer · 1–1,000,000", description: "Fail the job with TOO_FEW_RECORDS, writing nothing, when the source has fewer records than this (those that can be read and that the filter keeps).", link: { label: "Too few records", href: "/emdash/guides/schedules/#too-few-records" } },
		{ name: "reuseStaged", type: "boolean", default: "false", description: "With sourceId and dryRun: true: dry run the source's latest fetched file without fetching it again. It's never skipped as unchanged. Not with force. Import the dry run with dryRunOf.", link: { label: "Re-run and re-import", href: "/emdash/guides/re-import/" } },
		{ name: "onlyKey", type: "string · 1–256", description: "Import only the records with this key. The missing-entries phase is off and minRecords is ignored. A file with no such record fails the job with KEY_NOT_FOUND. The job never becomes the source's last import." },
		{ name: "dryRunOf", type: "string", description: "The real run of a completed dry run, with dryRun: false. It imports the dry run's own file with its template revision, publish choice, missing limit, minRecords and onlyKey, so it takes no uploadId, sourceId, template or other options except batchSize and budgetMs. A dry run is imported once." },
		{ name: "linkSourceId", type: "string", description: "From version 0.11.0, with uploadId: the URL source the file was fetched from, with sources/fetch, as the wizard sends for an import from a URL or a saved source. The job is linked to the source as one made with sourceId is: the entries' Import panel names the source and offers Re-import this entry, the source's schedule waits while the job is unfinished, and a real run whose file is still the source's latest fetch becomes its last import. Not with sourceId or dryRunOf.", link: { label: "Re-run and re-import", href: "/emdash/guides/re-import/" } },
	],
	request: [
		{
			label: "curl",
			lang: "sh",
			code: [
				'curl -X POST "https://example.com/_emdash/api/plugins/fluximporter/jobs/create" \\',
				'  -H "Authorization: Bearer $EMDASH_TOKEN" \\',
				'  -H "Content-Type: application/json" \\',
				"  -d '{",
				'    "uploadId": "01JDQ7M3X8K4N2P5R6S7T8V9WA3f9c2a7e5b1d4c6a8e0f2b4d6a8c0e1f",',
				'    "templateId": "01JDQ6Y2B9C4D7E1F3G5H8J0KM",',
				'    "dryRun": true',
				"  }'",
			].join("\n"),
		},
		{
			label: "fetch",
			lang: "js",
			code: [
				"// From the admin, signed in as an Administrator.",
				"const res = await fetch(",
				'  "/_emdash/api/plugins/fluximporter/jobs/create",',
				"  {",
				'    method: "POST",',
				"    headers: {",
				'      "Content-Type": "application/json",',
				'      "X-EmDash-Request": "1",',
				"    },",
				"    body: JSON.stringify({",
				"      uploadId,",
				"      template: {",
				"        version: 1,",
				'        collection: "products",',
				'        locale: "en",',
				'        key: { from: "sku" },',
				"        fields: {",
				'          title: { from: "Name", type: "text" },',
				'          price: { from: "Price", type: "number" },',
				"        },",
				"      },",
				"      dryRun: false,",
				"      batchSize: 100,",
				"    }),",
				"  },",
				");",
				"const { data: job } = await res.json();",
			].join("\n"),
		},
	],
	response: {
		status: 200,
		label: "response.json · abridged",
		lang: "json",
		code: [
			"{",
			'  "success": true,',
			'  "data": {',
			'    "id": "01JDQ8B5ZK3W9Y7C2M4N6P8R0T",',
			'    "status": "created",',
			'    "templateId": "01JDQ6Y2B9C4D7E1F3G5H8J0KM",',
			'    "templateRevision": 3,',
			'    "dryRun": true,',
			'    "publish": true,',
			'    "batchSize": 50,',
			'    "budgetMs": 4000,',
			'    "columns": ["sku", "Name", "Price"],',
			'    "warnings": [],',
			'    "counters": { "created": 0, "updated": 0, "unchanged": 0, "locked": 0,',
			'                  "conflict": 0, "failed": 0, "filtered": 0 },',
			'    "error": null,',
			'    "createdAt": "2026-11-27T09:14:02.511Z",',
			'    "updatedAt": "2026-11-27T09:14:02.511Z"',
			"  }",
			"}",
		].join("\n"),
	},
	errors: [
		{ code: "VALIDATION_ERROR", status: 400, meaning: "The body doesn't match the schema, or sets both or neither of uploadId and sourceId, or of template and templateId, or sets linkSourceId without uploadId." },
		{ code: "INVALID_TEMPLATE", status: 400, meaning: "The template is invalid, or doesn't fit the source or the collection. details.problems lists why." },
		{ code: "INVALID_OPTIONS", status: 400, meaning: "An option is out of range or doesn't fit the template, such as missing without rules.missing." },
		{ code: "INVALID_SOURCE", status: 400, meaning: "The upload is gone or can't be read as the template's format. details.code has the reader's code." },
		{ code: "TEMPLATE_NOT_FOUND", status: 404, meaning: "No saved template has this templateId." },
		{ code: "TEMPLATE_CHANGED", status: 409, meaning: "The saved template isn't at templateRevision. details.revision has the current one." },
		{ code: "NOT_FOUND", status: 404, meaning: "No URL source has this sourceId or linkSourceId." },
		{ code: "CREDENTIAL_MISSING", status: 409, meaning: "The source's credential no longer exists." },
		{ code: "URL_BLOCKED", status: 400, meaning: "The source's address can't be fetched from the site." },
		{ code: "FETCH_FAILED", status: 503, meaning: "The source's address couldn't be reached. HTTP_ERROR, TOO_MANY_REDIRECTS and LENGTH_REQUIRED are 503 too (502 before 0.10.0)." },
		{ code: "TOO_LARGE", status: 413, meaning: "The fetched feed, or an XLSX file, is over the size limit." },
		{ code: "TOO_MANY_PAGES", status: 413, meaning: "A paged feed had more pages with records than its template's maxPages." },
		{ code: "PAGING_OTHER_HOST", status: 400, meaning: "A paged feed's next page was on another host than the source." },
		{ code: "PARTIAL_FEED", status: 409, meaning: "The template pages and removes missing entries, but the file is a fetch made without that paging, such as page 1 alone." },
		{ code: "NO_STAGED_FILE", status: 409, meaning: "reuseStaged or dryRunOf: the source was never fetched, or the file is no longer stored." },
		{ code: "DRY_RUN_USED", status: 409, meaning: "dryRunOf: the dry run was already imported. details.jobId is its import." },
		{ code: "NOT_A_DRY_RUN", status: 409, meaning: "dryRunOf names a job that isn't a dry run." },
		{ code: "DRY_RUN_INCOMPLETE", status: 409, meaning: "dryRunOf names a dry run that hasn't completed. details.status has its status." },
		{ code: "AGENT_DRY_RUN", status: 409, meaning: "dryRunOf names a dry run an agent made; the agent imports it with start_import." },
		{ code: "INVALID_PLUGIN_REQUEST", status: 413, meaning: "The request body is over 2 MiB." },
	],
};
