// Renders the icon set and the link preview image into public/ from the mark in public/favicon.svg and
// scripts/og.svg. A one-off: run it after changing either source, and commit the outputs.
//
//   node scripts/render-icons.mjs
//
// Writes favicon.ico (16, 32, 48), apple-touch-icon.png (180), icon-192.png, icon-512.png,
// icon-maskable-512.png, logo-512.png and og.png (1200x630). The fonts for og.svg are in scripts/fonts/
// (Space Grotesk and Inter, SIL Open Font License 1.1, subset to Latin; the licences are beside them), so the render never depends on
// installed fonts.
import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const write = (path, data) => writeFileSync(new URL(path, root), data);

const NAVY = "#0f2233";
const YELLOW = "#ffd23f";

/** The mark: a yellow rounded square with the navy bars. Same as public/favicon.svg. */
const mark = read("public/favicon.svg");

/**
 * The bars alone on a yellow square that fills the canvas, scaled about the centre so they sit inside the
 * 80% safe zone (a circle of 80% of the width): the bars' corners are 10.5 units from the centre of 24, so 0.9.
 */
const opaque = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${YELLOW}"/><g transform="translate(12 12) scale(0.9) translate(-12 -12)" fill="${NAVY}"><rect x="4" y="6.2" width="6" height="2.6" rx="1.3"/><rect x="4" y="10.7" width="8.5" height="2.6" rx="1.3"/><rect x="4" y="15.2" width="6" height="2.6" rx="1.3"/><rect x="13.8" y="5.2" width="6.2" height="13.6" rx="1.6"/></g></svg>`;

/** @param {string} svg @param {number} width @param {object} [options] @returns {Buffer} */
function png(svg, width, options = {}) {
	return new Resvg(svg, { fitTo: { mode: "width", value: width }, ...options }).render().asPng();
}

/** An ICO file holding PNG images, one per size. @param {{ size: number, data: Buffer }[]} images */
function ico(images) {
	const head = Buffer.alloc(6 + 16 * images.length);
	head.writeUInt16LE(1, 2); // type: icon
	head.writeUInt16LE(images.length, 4);
	let offset = head.length;
	images.forEach(({ size, data }, i) => {
		const at = 6 + 16 * i;
		head[at] = size;
		head[at + 1] = size;
		head.writeUInt16LE(1, at + 4); // colour planes
		head.writeUInt16LE(32, at + 6); // bits per pixel
		head.writeUInt32LE(data.length, at + 8);
		head.writeUInt32LE(offset, at + 12);
		offset += data.length;
	});
	return Buffer.concat([head, ...images.map((i) => i.data)]);
}

write("public/favicon.ico", ico([16, 32, 48].map((size) => ({ size, data: png(mark, size) }))));
write("public/apple-touch-icon.png", png(opaque, 180));
write("public/icon-192.png", png(mark, 192));
write("public/icon-512.png", png(mark, 512));
write("public/icon-maskable-512.png", png(opaque, 512));
write("public/logo-512.png", png(mark, 512));

write(
	"public/og.png",
	png(read("scripts/og.svg"), 1200, {
		font: {
			loadSystemFonts: false,
			fontFiles: ["scripts/fonts/SpaceGrotesk-Bold.ttf", "scripts/fonts/Inter-Medium.ttf"].map((f) =>
				new URL(f, root).pathname,
			),
			defaultFontFamily: "Inter",
		},
	}),
);
console.log("Rendered the icons and og.png into public/.");
