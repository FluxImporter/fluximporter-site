// Cuts a recording into an animated WebP, a GIF (unless --no-gif) and a poster PNG.
// Usage: node convert.mjs <name> --from <s> --to <s> [--fps 12] [--width 960] [--quality 60] [--poster <s>] [--no-gif | --gif]
// Reads .recordings/<name>.webm (from record.mjs) and writes <name>.webp, <name>.gif and <name>-poster.png
// next to it, using the ffmpeg binary from the ffmpeg-static package. Fails when an output is over
// 1,048,576 bytes, naming its size, so nothing over about 1 MB lands in a guide.
import { execFileSync } from "node:child_process";
import { existsSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import { checkSize, POSTER_LIMIT, ffmpegArgs, parseConvertArgs } from "./args.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const opts = parseConvertArgs(process.argv.slice(2));
const input = join(here, ".recordings", `${opts.name}.webm`);
if (!existsSync(input)) throw new Error(`${input} not found: run record.mjs first`);

/** @type {{ file: string; kind: "webp" | "gif" | "poster" }[]} */
const outputs = [
	{ file: `${opts.name}.webp`, kind: "webp" },
	...(opts.gif ? [{ file: `${opts.name}.gif`, kind: /** @type {const} */ ("gif") }] : []),
	{ file: `${opts.name}-poster.png`, kind: "poster" },
];

let failed = false;
for (const { file, kind } of outputs) {
	const output = join(here, ".recordings", file);
	const passes = ffmpegArgs({ input, output, from: opts.from, to: opts.to, fps: opts.fps, width: opts.width, quality: opts.quality, kind, at: opts.poster });
	for (const args of passes) execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", ...args], { stdio: "inherit" });
	if (kind === "gif") rmSync(`${output}.palette.png`, { force: true });
	const bytes = statSync(output).size;
	try {
		checkSize(bytes, kind === "poster" ? POSTER_LIMIT : undefined);
		console.log(`${file}: ${bytes} bytes`);
	} catch (error) {
		failed = true;
		console.error(`${file}: ${error.message}`);
	}
}
if (failed) process.exit(1);
