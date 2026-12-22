import { describe, expect, it } from "vitest";
import { checkSize, DEFAULTS, ffmpegArgs, parseConvertArgs } from "../tools/animations/args.mjs";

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
