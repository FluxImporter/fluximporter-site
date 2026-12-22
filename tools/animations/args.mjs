// Pure helpers for convert.mjs: the ffmpeg argument lists, the size guard and the command line.
// Nothing here runs ffmpeg or touches a file, so the site's Vitest tests them without any binary.

import { isAbsolute, resolve } from "node:path";

/** The most an animation or poster may weigh, in bytes: about 1 MB (1 MiB). */
export const SIZE_LIMIT = 1_048_576;

/**
 * What the spike chose (tools/animations/FINDINGS.md): frames per second, width in pixels, the WebP
 * quality, and whether a GIF fallback ships beside the WebP.
 */
export const DEFAULTS = { fps: 12, width: 960, quality: 60, gif: false };

/** A poster is a still, so it is held to about 150 KB, far below the animation's limit. */
export const POSTER_LIMIT = 150_000;

/**
 * A relative path in a spec (an upload file) is resolved against the tool's folder, never the current
 * directory, so the tool runs the same from the repo root or from tools/animations.
 * @param {string} toolDir
 * @param {string} path
 */
export function resolveInTool(toolDir, path) {
	return isAbsolute(path) ? path : resolve(toolDir, path);
}

/**
 * Recordings come from a local dev site: refuses a baseURL that is not loopback, since a spec's `api`
 * steps write to the site.
 * @param {string} baseURL
 */
export function assertLocal(baseURL) {
	const host = new URL(baseURL).hostname;
	if (!["127.0.0.1", "localhost", "[::1]", "::1"].includes(host)) throw new Error(`baseURL ${baseURL}: ${host} is not a local dev site`);
}

/** @param {number} n */
const sec = (n) => String(n);

/**
 * The ffmpeg argument lists for one output, run in order (a GIF needs two passes).
 * @param {{ input: string; output: string; from: number; to: number; fps: number; width: number;
 *   kind: "webp" | "gif" | "poster"; at?: number; quality?: number }} opts
 * @returns {string[][]}
 */
export function ffmpegArgs({ input, output, from, to, fps, width, kind, at, quality = DEFAULTS.quality }) {
	const scale = `scale=${width}:-1:flags=lanczos`;
	const clip = ["-y", "-ss", sec(from), "-to", sec(to), "-i", input];
	if (kind === "poster") {
		// 128 colours with no dithering: flat interface colours, about a third of the size of a full-colour PNG.
		const vf = `${scale},split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none`;
		return [["-y", "-ss", sec(at ?? from), "-i", input, "-frames:v", "1", "-vf", vf, output]];
	}
	if (kind === "webp") {
		return [[...clip, "-vf", `fps=${fps},${scale}`, "-an", "-c:v", "libwebp_anim", "-quality", String(quality), "-loop", "0", output]];
	}
	const palette = `${output}.palette.png`;
	return [
		[...clip, "-vf", `fps=${fps},${scale},palettegen=stats_mode=diff`, palette],
		[...clip, "-i", palette, "-lavfi", `fps=${fps},${scale} [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, "-loop", "0", output],
	];
}

/**
 * Throws when an output is over the limit, naming its size, so nothing over about 1 MB lands.
 * @param {number} bytes
 * @param {number} [limit]
 */
export function checkSize(bytes, limit = SIZE_LIMIT) {
	if (bytes > limit) throw new Error(`${bytes} bytes is over the ${limit}-byte limit; lower --fps or --width, or trim the clip`);
}

/**
 * `convert.mjs <name> --from <s> --to <s> [--fps 12] [--width 960] [--quality 60] [--poster <s>] [--no-gif | --gif]`
 * @param {string[]} argv
 * @returns {{ name: string; from: number; to: number; fps: number; width: number; poster: number; quality: number; gif: boolean }}
 */
export function parseConvertArgs(argv) {
	const [name, ...rest] = argv;
	if (!name || name.startsWith("--")) throw new Error("Usage: convert.mjs <name> --from <s> --to <s> [--fps n] [--width n] [--quality n] [--poster <s>] [--no-gif | --gif]");
	/** @type {Record<string, string>} */
	const values = {};
	let gif = DEFAULTS.gif;
	for (let i = 0; i < rest.length; i++) {
		const flag = rest[i];
		if (flag === "--no-gif") gif = false;
		else if (flag === "--gif") gif = true;
		else if (flag.startsWith("--")) {
			const value = rest[++i];
			if (value === undefined) throw new Error(`${flag} needs a value`);
			values[flag.slice(2)] = value;
		} else throw new Error(`Unexpected argument ${flag}`);
	}
	/** @param {string} key */
	const num = (key) => {
		const n = Number(values[key]);
		if (values[key] === undefined || !Number.isFinite(n) || n < 0) throw new Error(`--${key} needs a number of seconds`);
		return n;
	};
	const from = num("from");
	const to = num("to");
	if (to <= from) throw new Error("--from must be earlier than --to");
	const fps = values.fps === undefined ? DEFAULTS.fps : Number(values.fps);
	const width = values.width === undefined ? DEFAULTS.width : Number(values.width);
	if (!(fps > 0) || !(width > 0)) throw new Error("--fps and --width must be positive numbers");
	const quality = values.quality === undefined ? DEFAULTS.quality : Number(values.quality);
	if (!(quality >= 0 && quality <= 100)) throw new Error("--quality must be 0 to 100");
	return { name, from, to, fps, width, quality, poster: values.poster === undefined ? from : num("poster"), gif };
}
