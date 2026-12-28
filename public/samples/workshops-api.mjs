// A tiny mock of an API behind OAuth 2.0 client credentials, for trying Flux Importer on your own
// machine. It serves 30 made-up workshops, 10 per page.
//
//   node workshops-api.mjs
//   PORT=4433 CLIENT_ID=demo-client CLIENT_SECRET=demo-secret TOKEN_TTL=3600 node workshops-api.mjs
//
// POST /oauth/token                 grant_type=client_credentials, with the client ID and secret
//                                   as HTTP Basic or in the body; answers a Bearer token
// GET  /v1/workshops?page=2         needs  Authorization: Bearer <token>; the next page's address
//                                   is in the body's "next" key, null on the last page
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 4433);
const clientId = process.env.CLIENT_ID ?? "demo-client";
const clientSecret = process.env.CLIENT_SECRET ?? "demo-secret";
const ttl = Number(process.env.TOKEN_TTL ?? 3600);
const PAGE_SIZE = 10;

const TOPICS = ["Bread", "Pottery", "Bicycle repair", "Weaving", "Bookbinding", "Woodwork"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const workshops = Array.from({ length: 30 }, (_, i) => {
	const topic = TOPICS[i % TOPICS.length];
	const level = LEVELS[Math.floor(i / TOPICS.length) % LEVELS.length];
	return {
		id: `WS-${101 + i}`,
		title: `${topic}: ${level.toLowerCase()} workshop ${Math.floor(i / 18) + 1}`,
		level,
		seats: 6 + (i % 5) * 2,
		price: 25 + (i % 4) * 10,
		starts_on: new Date(Date.UTC(2027, 1, 1 + i * 3)).toISOString().slice(0, 10),
		summary: `A ${level.toLowerCase()} session on ${topic.toLowerCase()}. All materials included.`,
	};
});

const tokens = new Map(); // token -> expiry, in milliseconds

function send(res, status, body) {
	res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
	res.end(JSON.stringify(body));
}

/** The client ID and secret of a token request: from HTTP Basic, else from the body. */
function client(req, form) {
	const basic = /^Basic (.+)$/i.exec(req.headers.authorization ?? "")?.[1];
	if (!basic) return [form.get("client_id"), form.get("client_secret")];
	const [id = "", secret = ""] = Buffer.from(basic, "base64").toString("utf8").split(":");
	const decode = (v) => new URLSearchParams(`v=${v}`).get("v");
	return [decode(id), decode(secret)];
}

createServer(async (req, res) => {
	const url = new URL(req.url ?? "/", "http://localhost");
	console.log(new Date().toISOString(), req.method, url.pathname + url.search);

	if (req.method === "POST" && url.pathname === "/oauth/token") {
		let body = "";
		for await (const chunk of req) body += chunk;
		const form = new URLSearchParams(body);
		const [id, secret] = client(req, form);
		if (id !== clientId || secret !== clientSecret) return send(res, 401, { error: "invalid_client" });
		if (form.get("grant_type") !== "client_credentials") return send(res, 400, { error: "unsupported_grant_type" });
		const token = randomBytes(24).toString("base64url");
		tokens.set(token, Date.now() + ttl * 1000);
		return send(res, 200, { access_token: token, token_type: "Bearer", expires_in: ttl });
	}

	if (url.pathname !== "/v1/workshops") return send(res, 404, { error: "not_found" });
	const token = /^Bearer (.+)$/i.exec(req.headers.authorization ?? "")?.[1];
	if (!token || !(tokens.get(token) > Date.now())) return send(res, 401, { error: "invalid_token" });

	const page = Math.max(Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1, 1);
	const items = workshops.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
	const next = page * PAGE_SIZE < workshops.length ? `/v1/workshops?page=${page + 1}` : null;
	return send(res, 200, { workshops: items, page, total: workshops.length, next });
}).listen(port, "127.0.0.1", () =>
	console.log(`Workshops API on http://127.0.0.1:${port} (client: ${clientId} / ${clientSecret})`),
);
