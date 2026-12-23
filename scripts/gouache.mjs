// Texture of the coloured grounds of Folio (its own look, not in the common base): gouache laid by hand, never
// quite even. Broad washes, brush marks and a fine grain, on the callouts and on the tinted headings of the tables
// (styles/tiddlers-grain).
//
//   node scripts/gouache.mjs     write src/folio/images/gouache-light.png and gouache-dark.png
//
// Choice of the user (2026-12-23, boards C:\transit\unification-tw\fonds-folio-*.png, number 3), stronger in
// light mode than on the board, where it hardly showed. Light mode: white only, over the tone. The paint is a
// little thinner in places and the paper shows through, so the text can only gain contrast, and the tone itself
// may be as deep as the text allows; a black veil looked like stains. Dark mode: lights and shades, at most VEIL,
// which scripts/kinds.mjs counts when it picks the tones.

import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";

// The strongest light laid over a tone of the dark mode
export const VEIL = 0.035;

const SIZE = 256;
const LEVELS = 12; // few levels of alpha, for a lighter file

const wrap = (i) => ((i % SIZE) + SIZE) % SIZE;
// Repeatable random numbers (mulberry32): the same tiles at each run
const random = (seed) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function blur(map, sigma) {
	const radius = Math.min(Math.ceil(sigma * 3), SIZE / 2 - 1);
	const kernel = Array.from({ length: 2 * radius + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
	const total = kernel.reduce((a, b) => a + b);
	const pass = (from, dx, dy) => {
		const to = new Float64Array(from.length);
		for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
			let sum = 0;
			for (let j = -radius; j <= radius; j++) sum += kernel[j + radius] * from[wrap(y + dy * j) * SIZE + wrap(x + dx * j)];
			to[y * SIZE + x] = sum / total;
		}
		return to;
	};
	return pass(pass(map, 1, 0), 0, 1);
}
// Noise between two sizes, in pixels: mean 0, standard deviation 1
function band(seed, fine, coarse) {
	const next = random(seed);
	const white = Float64Array.from({ length: SIZE * SIZE }, () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()));
	const [a, b] = [blur(white, fine), blur(white, coarse)];
	const map = a.map((v, i) => v - b[i]);
	const deviation = Math.sqrt(map.reduce((sum, v) => sum + v * v, 0) / map.length);
	return map.map((v) => v / deviation);
}
function chunk(type, data) {
	const bytes = Buffer.alloc(12 + data.length);
	bytes.writeUInt32BE(data.length, 0);
	bytes.write(type, 4, "latin1");
	data.copy(bytes, 8);
	bytes.writeUInt32BE(crc32(bytes.subarray(4, 8 + data.length)) >>> 0, 8 + data.length);
	return bytes;
}
// Grey and alpha, 8 bits each. alpha: from -max (black) to max (white)
function png(alpha, max) {
	const rows = Buffer.alloc(SIZE * (1 + 2 * SIZE));
	alpha.forEach((v, i) => {
		const at = Math.floor(i / SIZE) * (1 + 2 * SIZE) + 1 + 2 * (i % SIZE);
		const level = Math.round((Math.min(max, Math.abs(v)) / max) * LEVELS) / LEVELS;
		rows[at] = v > 0 ? 255 : 0;
		rows[at + 1] = Math.floor(255 * level * max);
	});
	const header = Buffer.alloc(13);
	header.writeUInt32BE(SIZE, 0);
	header.writeUInt32BE(SIZE, 4);
	header[8] = 8;
	header[9] = 4;
	return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const washes = band(3, 9, 40), marks = band(5, 2.2, 9), grain = band(8, 0.6, 1.5);
	const mix = (a, b, c) => washes.map((v, i) => a * v + b * marks[i] + c * grain[i]);
	const tiles = {
		light: [mix(0.8, 0.3, 0.45).map((v) => Math.max(0, 0.1 + 0.065 * v)), 0.3],
		dark: [mix(0.6, 0.5, 0.6).map((v) => 0.0135 * v), VEIL],
	};
	for (const [mode, [alpha, max]] of Object.entries(tiles)) {
		const file = `src/folio/images/gouache-${mode}.png`;
		const data = png(alpha, max);
		writeFileSync(file, data);
		writeFileSync(`${file}.meta`, `title: $:/themes/nikorion/folio/images/gouache-${mode}.png\ntype: image/png\n`);
		console.log(`${file}: ${(data.length / 1024).toFixed(0)} KB`);
	}
}
