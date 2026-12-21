import { readFileSync } from "node:fs";

/** A page of the built site (dist/), parsed. @param path the URL path, e.g. "/wordpress/" */
export function builtPage(path: string): Document {
	const html = readFileSync(`dist${path}index.html`, "utf8");
	return new DOMParser().parseFromString(html, "text/html");
}
