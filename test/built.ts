import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

/** A page of the built site (dist/), parsed. @param path the URL path, e.g. "/wordpress/" */
export function builtPage(path: string): Document {
	const window = new Window({ settings: { disableCSSFileLoading: true, disableJavaScriptFileLoading: true } });
	window.document.write(readFileSync(`dist${path}index.html`, "utf8"));
	return window.document as unknown as Document;
}
