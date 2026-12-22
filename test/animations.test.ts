import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { assertLocal, checkSize, DEFAULTS, ffmpegArgs, parseConvertArgs, POSTER_LIMIT, resolveInTool } from "../tools/animations/args.mjs";

const base = { input: "in.webm", output: "out", from: 1.5, to: 8, fps: 12, width: 960 };

describe("ffmpegArgs", () => {
	it("builds a two-pass palette GIF", () => {
		const [first, second] = ffmpegArgs({ ...base, output: "out.gif", kind: "gif" });
		expect(ffmpegArgs({ ...base, output: "out.gif", kind: "gif" })).toHaveLength(2);
		const palette = first[first.length - 1];
		expect(palette).toMatch(/palette\.png$/);
		expect(first.join(" ")).toContain("palettegen");
		expect(first.join(" ")).toContain("fps=12,scale=960:-1:flags=lanczos");
		expect(second.join(" ")).toContain("paletteuse");
		expect(second).toContain(palette);
		expect(second).toContain("-loop");
		expect(second[second.indexOf("-loop") + 1]).toBe("0");
		expect(second[second.length - 1]).toBe("out.gif");
	});

	it("builds an animated WebP with loop 0", () => {
		const passes = ffmpegArgs({ ...base, output: "out.webp", kind: "webp" });
		expect(passes).toHaveLength(1);
		const [args] = passes;
		expect(args[args.indexOf("-c:v") + 1]).toBe("libwebp_anim");
		expect(args[args.indexOf("-loop") + 1]).toBe("0");
		expect(args[args.indexOf("-quality") + 1]).toBe(String(DEFAULTS.quality));
		expect(args[args.indexOf("-ss") + 1]).toBe("1.5");
		expect(args[args.indexOf("-to") + 1]).toBe("8");
		expect(args).toContain("-an");
		expect(args.join(" ")).toContain("fps=12,scale=960:-1:flags=lanczos");
		expect(args[args.length - 1]).toBe("out.webp");
	});

	it("takes the poster frame at the given second", () => {
		const [[...args]] = ffmpegArgs({ ...base, output: "out-poster.png", kind: "poster", at: 4.25 });
		expect(args[args.indexOf("-ss") + 1]).toBe("4.25");
		expect(args[args.indexOf("-frames:v") + 1]).toBe("1");
		expect(args).not.toContain("-to");
		expect(args.join(" ")).toContain("scale=960:-1");
		expect(args[args.length - 1]).toBe("out-poster.png");
	});

	it("takes the poster at the start of the clip when no second is given", () => {
		const [args] = ffmpegArgs({ ...base, output: "p.png", kind: "poster" });
		expect(args[args.indexOf("-ss") + 1]).toBe("1.5");
	});
});

describe("checkSize", () => {
	it("refuses an output over 1,048,576 bytes naming its size", () => {
		expect(() => checkSize(1_048_577)).toThrow(/1048577/);
		expect(() => checkSize(2_000_000, 1_048_576)).toThrow(/1048576/);
	});

	it("accepts an output at the limit", () => {
		expect(() => checkSize(1_048_576)).not.toThrow();
	});
});

describe("parseConvertArgs", () => {
	it("reads the name, the range and the defaults", () => {
		expect(parseConvertArgs(["connect", "--from", "1", "--to", "7"])).toMatchObject({
			name: "connect",
			from: 1,
			to: 7,
			fps: DEFAULTS.fps,
			width: DEFAULTS.width,
			gif: DEFAULTS.gif,
		});
	});

	it("reads fps, width, poster and --no-gif", () => {
		expect(
			parseConvertArgs(["a", "--from", "0", "--to", "5", "--fps", "10", "--width", "1280", "--poster", "3", "--no-gif"]),
		).toMatchObject({ fps: 10, width: 1280, poster: 3, gif: false });
	});

	it("rejects a missing range or an empty one", () => {
		expect(() => parseConvertArgs(["a", "--from", "1"])).toThrow(/--to/);
		expect(() => parseConvertArgs(["a", "--from", "5", "--to", "5"])).toThrow(/--from/);
	});
});

describe("resolveInTool", () => {
	it("resolves a relative path against the tool folder, never the current directory", () => {
		expect(resolveInTool("/repo/tools/animations", ".recordings/input/a.csv")).toBe("/repo/tools/animations/.recordings/input/a.csv");
		expect(resolveInTool("/repo/tools/animations", "/abs/a.csv")).toBe("/abs/a.csv");
	});
});

describe("assertLocal", () => {
	it("accepts a loopback dev site", () => {
		for (const url of ["http://127.0.0.1:4713", "http://localhost:8888/x", "http://[::1]:3000"]) expect(() => assertLocal(url)).not.toThrow();
	});
	it("refuses any other host, naming it", () => {
		expect(() => assertLocal("https://www.fluximporter.com")).toThrow(/www\.fluximporter\.com/);
	});
});

describe("poster size", () => {
	it("is held to about 150 KB", () => {
		expect(POSTER_LIMIT).toBe(150_000);
		expect(() => checkSize(150_001, POSTER_LIMIT)).toThrow(/150001/);
	});
});

describe("record.mjs --check", () => {
	const tool = resolve(dirname(fileURLToPath(import.meta.url)), "../tools/animations");
	const root = resolve(tool, "../..");
	it("finds an upload file from the repo root, as the README runs it", () => {
		const dir = join(tool, ".recordings", "input");
		mkdirSync(dir, { recursive: true });
		writeFileSync(join(dir, "check-fixture.csv"), "a\n1\n");
		const spec = join(tool, ".recordings", "check-spec.json");
		writeFileSync(
			spec,
			JSON.stringify({ name: "check", baseURL: "http://127.0.0.1:1", steps: [{ action: "upload", file: ".recordings/input/check-fixture.csv" }] }),
		);
		try {
			const out = execFileSync("node", ["tools/animations/record.mjs", "--check", spec], { cwd: root, encoding: "utf8" });
			expect(out).toContain("ok");
		} finally {
			rmSync(spec, { force: true });
			rmSync(join(dir, "check-fixture.csv"), { force: true });
		}
	});
	it("fails when an upload file is missing", () => {
		const spec = join(tool, ".recordings", "check-missing.json");
		mkdirSync(dirname(spec), { recursive: true });
		writeFileSync(spec, JSON.stringify({ name: "check", baseURL: "http://127.0.0.1:1", steps: [{ action: "upload", file: ".recordings/input/nope.csv" }] }));
		try {
			expect(() => execFileSync("node", ["tools/animations/record.mjs", "--check", spec], { cwd: root, stdio: "pipe" })).toThrow();
		} finally {
			rmSync(spec, { force: true });
		}
	});
});
