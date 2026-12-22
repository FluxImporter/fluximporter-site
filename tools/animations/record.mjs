// Records a flow in a local dev site as a 1280 x 800 video, for convert.mjs to cut into an animation.
// Usage: node record.mjs [--check] specs/<name>.json (--check validates the spec and its upload files, with no browser)
// Run it locally in WSL against a dev site you started yourself (the EmDash dev site or wp-env), never in CI.
// The spec's `setup` steps run first in a context that is not recorded and keep its session (sign in, create
// a collection); the `steps` then run in a second, recorded context that reuses that session.
// Writes .recordings/<name>.webm, and prints when each step began, in seconds from the video's start, so
// they can be used as convert.mjs's --from, --to and --poster.
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { assertLocal, resolveInTool } from "./args.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const SIZE = { width: 1280, height: 800 };

const check = process.argv[2] === "--check";
const specPath = process.argv[check ? 3 : 2];
if (!specPath) {
	console.error("Usage: node record.mjs [--check] specs/<name>.json");
	process.exit(1);
}
const spec = JSON.parse(readFileSync(resolve(specPath), "utf8"));
const baseURL = spec.baseURL;
if (!spec.name || !baseURL || !Array.isArray(spec.steps)) throw new Error("A spec needs name, baseURL and steps");
assertLocal(baseURL);
// Upload files are resolved against this folder, so the tool runs the same from anywhere.
const uploadFile = (step) => resolveInTool(here, step.file);
if (check) {
	// --check: validates the spec and finds its upload files, without a browser or a dev site.
	for (const step of [...(spec.setup ?? []), ...spec.steps]) {
		if (step.action === "upload" && !existsSync(uploadFile(step))) throw new Error(`upload file not found: ${uploadFile(step)}`);
	}
	console.log(`${spec.name}: ok`);
	process.exit(0);
}

/** @param {import("playwright").Page} page @param {Record<string, string>} t */
function locate(page, t) {
	if (t.role) return page.getByRole(t.role, t.name ? { name: new RegExp(t.name) } : undefined).first();
	if (t.text) return page.getByText(new RegExp(t.text)).first();
	if (t.label) return page.getByLabel(new RegExp(t.label)).first();
	if (t.css) return page.locator(t.css).first();
	throw new Error(`A target needs role, text, label or css: ${JSON.stringify(t)}`);
}

/**
 * One step: goto, click, fill, select, upload, waitFor, pause (and api, for setup). `optional: true` skips a step that fails.
 * @param {import("playwright").Page} page
 */
async function run(page, step) {
	// An optional step (a dialog that may not show) is skipped when it can't be done.
	if (step.optional) return run(page, { ...step, optional: false }).catch(() => {});
	const timeout = step.timeout ?? 30_000;
	switch (step.action) {
		case "goto":
			await page.goto(new URL(step.url, baseURL).href, { waitUntil: "networkidle", timeout: Math.max(timeout, 120_000) });
			break;
		case "click":
			await locate(page, step.target).click({ timeout });
			break;
		case "fill":
			// `typeDelay` types key by key, so the viewer sees the text appear.
			if (step.typeDelay) {
				const el = locate(page, step.target);
				await el.click({ timeout });
				await el.pressSequentially(step.value, { delay: step.typeDelay });
			} else await locate(page, step.target).fill(step.value, { timeout });
			break;
		case "select":
			await locate(page, step.target).click({ timeout });
			await page.getByRole("option", { name: new RegExp(step.option) }).first().click({ timeout });
			break;
		case "upload":
			await page.locator(step.css ?? 'input[type="file"]').first().setInputFiles(uploadFile(step));
			break;
		case "waitFor":
			await locate(page, step.target).waitFor({ timeout });
			break;
		case "pause":
			await page.waitForTimeout(step.ms);
			break;
		case "api":
			await page.evaluate(
				async ([method, path, body]) => {
					const res = await fetch(path, {
						method,
						headers: { "Content-Type": "application/json", "X-EmDash-Request": "1" },
						...(body === undefined ? {} : { body: JSON.stringify(body) }),
					});
					if (!res.ok && res.status !== 409) throw new Error(`${method} ${path} answered ${res.status}`);
				},
				[step.method ?? "POST", step.path, step.body],
			);
			break;
		default:
			throw new Error(`Unknown step action "${step.action}"`);
	}
}

const recordings = join(here, ".recordings");
const videoDir = join(recordings, `.${spec.name}-video`);
rmSync(videoDir, { recursive: true, force: true });
mkdirSync(videoDir, { recursive: true });

const browser = await chromium.launch();
try {
	const setup = await browser.newContext({ viewport: SIZE });
	const setupPage = await setup.newPage();
	for (const step of spec.setup ?? []) await run(setupPage, step);
	const state = await setup.storageState();
	await setup.close();

	const context = await browser.newContext({
		viewport: SIZE,
		storageState: state,
		recordVideo: { dir: videoDir, size: SIZE },
	});
	const started = Date.now();
	const page = await context.newPage();
	const video = page.video();
	for (const [i, step] of spec.steps.entries()) {
		console.log(`${((Date.now() - started) / 1000).toFixed(1).padStart(5)} s  ${i + 1}. ${step.action}${step.note ? ` (${step.note})` : ""}`);
		await run(page, step);
	}
	console.log(`${((Date.now() - started) / 1000).toFixed(1).padStart(5)} s  end`);
	await context.close();
	renameSync(await video.path(), join(recordings, `${spec.name}.webm`));
} finally {
	await browser.close();
	rmSync(videoDir, { recursive: true, force: true });
}
console.log(`Wrote .recordings/${spec.name}.webm`);
