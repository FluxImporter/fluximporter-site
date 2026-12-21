import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

/** Width, height and whether every pixel is fully opaque, for an 8-bit RGBA or RGB PNG. */
function png(file: string) {
	const buf = readFileSync(file);
	expect(buf.subarray(1, 4).toString()).toBe("PNG");
	const width = buf.readUInt32BE(16);
	const height = buf.readUInt32BE(20);
	const colour = buf[25];
	const idat: Buffer[] = [];
	for (let at = 8; at < buf.length; ) {
		const len = buf.readUInt32BE(at);
		if (buf.subarray(at + 4, at + 8).toString() === "IDAT") idat.push(buf.subarray(at + 8, at + 8 + len));
		at += 12 + len;
	}
	if (colour === 2) return { width, height, opaque: true };
	expect(colour).toBe(6);
	const raw = inflateSync(Buffer.concat(idat));
	const stride = width * 4;
	let prev = Buffer.alloc(stride);
	let opaque = true;
	for (let y = 0; y < height; y++) {
		const filter = raw[y * (stride + 1)];
		const row = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
		for (let x = 0; x < stride; x++) {
			const a = x >= 4 ? row[x - 4] : 0;
			const b = prev[x];
			const c = x >= 4 ? prev[x - 4] : 0;
			const p = a + b - c;
			const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
			const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
			row[x] = (row[x] + [0, a, b, (a + b) >> 1, paeth][filter]) & 255;
		}
		for (let x = 3; x < stride; x += 4) if (row[x] !== 255) opaque = false;
		prev = row;
	}
	return { width, height, opaque };
}

describe("the icon files", () => {
	it.each([
		["apple-touch-icon.png", 180],
		["icon-192.png", 192],
		["icon-512.png", 512],
		["icon-maskable-512.png", 512],
		["logo-512.png", 512],
	])("%s is %d pixels square", (name, size) => {
		const { width, height } = png(`public/${name}`);
		expect([width, height]).toEqual([size, size]);
	});

	it("keeps the apple-touch and maskable icons opaque", () => {
		expect(png("public/apple-touch-icon.png").opaque).toBe(true);
		expect(png("public/icon-maskable-512.png").opaque).toBe(true);
	});

	it("packs 16, 32 and 48 pixel images into favicon.ico", () => {
		const ico = readFileSync("public/favicon.ico");
		expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 3]);
		const sizes = [0, 1, 2].map((i) => ico[6 + i * 16]);
		expect(sizes).toEqual([16, 32, 48]);
	});
});

describe("the link preview image", () => {
	it("is 1200 by 630", () => {
		const { width, height } = png("public/og.png");
		expect([width, height]).toEqual([1200, 630]);
	});
});
