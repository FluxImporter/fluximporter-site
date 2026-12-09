// A tiny mock of a paged JSON API, for trying Flux Importer's paging on your own machine.
// It serves the 45 made-up recipes in recipes.json, 20 at most per page, and wants an API key.
//
//   node recipes-api.mjs            (recipes.json must be in the same folder)
//   PORT=4432 API_KEY=demo-key-123 node recipes-api.mjs
//
// GET /v1/recipes?page=2&per_page=20   page numbers from 1; the next page's address is in a
//                                      Link: rel="next" header and in the body's "next" key
// GET /v1/recipes?offset=40&limit=20   an offset and a page size
// Every request needs the header  X-Api-Key: <API_KEY>
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 4432);
const apiKey = process.env.API_KEY ?? "demo-key-123";
const { recipes } = JSON.parse(readFileSync(new URL("./recipes.json", import.meta.url), "utf8"));
const MAX_PAGE_SIZE = 20;

function send(res, status, body, headers = {}) {
	res.writeHead(status, { "Content-Type": "application/json", ...headers });
	res.end(JSON.stringify(body));
}

function int(value, fallback) {
	const n = Number.parseInt(value ?? "", 10);
	return Number.isFinite(n) && n >= 0 ? n : fallback;
}

createServer((req, res) => {
	const url = new URL(req.url ?? "/", "http://localhost");
	const key = req.headers["x-api-key"];
	console.log(new Date().toISOString(), req.method, url.pathname + url.search, key ? "key" : "no key");
	if (url.pathname !== "/v1/recipes") return send(res, 404, { error: { code: "NOT_FOUND", message: "Try /v1/recipes" } });
	if (key !== apiKey) {
		return send(res, 401, { error: { code: "UNAUTHORIZED", message: "Send your API key in the X-Api-Key header." } });
	}

	if (url.searchParams.has("offset")) {
		const offset = int(url.searchParams.get("offset"), 0);
		const limit = Math.min(int(url.searchParams.get("limit"), MAX_PAGE_SIZE) || MAX_PAGE_SIZE, MAX_PAGE_SIZE);
		const items = recipes.slice(offset, offset + limit);
		return send(res, 200, { recipes: items, offset, limit, total: recipes.length });
	}

	const page = Math.max(int(url.searchParams.get("page"), 1), 1);
	const perPage = Math.min(int(url.searchParams.get("per_page"), MAX_PAGE_SIZE) || MAX_PAGE_SIZE, MAX_PAGE_SIZE);
	const items = recipes.slice((page - 1) * perPage, page * perPage);
	const more = page * perPage < recipes.length;
	const next = more ? `/v1/recipes?page=${page + 1}&per_page=${perPage}` : null;
	const headers = more ? { Link: `<${next}>; rel="next"` } : {};
	return send(res, 200, { recipes: items, page, per_page: perPage, total: recipes.length, next }, headers);
}).listen(port, "127.0.0.1", () => console.log(`Recipes API on http://127.0.0.1:${port}/v1/recipes (key: ${apiKey})`));
