// Grain of the tiddlers of Folio (its own look, not in the common base): the faint honeycomb emboss of
// a drawing paper, Canson Mi-Teintes, barely visible.
//
//   node scripts/grain.mjs     write src/folio/images/grain-light.png, grain-light-soft.png and grain-dark.png
//
// Honeycomb and strength chosen by the user (2026-12-23) among 3 grains, then 4 strengths, on the
// boards C:\transit\TW-Themes\gaufrage\planche.html and planche-nid-abeille.html: number 3 in
// dark mode, where number 2 hardly showed (request of the user, the same day). Light mode: number 2 at
// first, then as strong to the eye as the dark mode (same deviation of L*, choice of the user, the same
// day; 0.034 was tried: its diagonals began to read as a pattern).
// Small pre-rendered tiles rather than an SVG filter: Firefox runs the filters again at each repaint
// (see scripts/backdrop.mjs), and there is one of these per tiddler. Black and white with a low alpha,
// so they suit any palette: one for a light paper, one for a dark one (styles/tiddlers-grain picks it).
// Contrast measured on the darkest or lightest 1% of the paper, with the Folio palettes: body text
// Lc 97 in light mode and 88 in dark mode; links Lc 74.0 (76.4 on average, accepted by the user) and 65.7.

import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const SIZE = 288; // a multiple of the 6px and 4px steps of the honeycomb, so that the edges join
// Alpha of the shadows (black) and of the lights (white) where the relief is the strongest
// light-soft: the light tile on the grey surfaces of the tabs and of the headings of tables, where its lights
// show too: same deviation of L* there as on the paper (choice of the user, 2026-12-23)
const STRENGTH = { light: { shadow: 0.024, light: 0.3 }, "light-soft": { shadow: 0.0118, light: 0.133 }, dark: { shadow: 0.07, light: 0.014 } };
const LEVELS = 8; // few levels of alpha, for a lighter file

const wrap = (i) => ((i % SIZE) + SIZE) % SIZE;
// Repeatable random numbers (mulberry32): the same tiles at each run
const random = (seed) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// Mean 0, standard deviation 1
const normalise = (map) => {
	const mean = map.reduce((sum, v) => sum + v, 0) / map.length;
	const deviation = Math.sqrt(map.reduce((sum, v) => sum + (v - mean) ** 2, 0) / map.length);
	return map.map((v) => (v - mean) / deviation);
};
const blur = (map, sigma) => {
	const radius = Math.ceil(sigma * 3);
	const kernel = Array.from({ length: 2 * radius + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
	const total = kernel.reduce((a, b) => a + b);
	const pass = (from, dx, dy) => from.map((_, i) => {
		const x = i % SIZE, y = Math.floor(i / SIZE);
		return kernel.reduce((sum, k, j) => sum + k * from[wrap(y + dy * (j - radius)) * SIZE + wrap(x + dx * (j - radius))], 0) / total;
	});
	return pass(pass(map, 1, 0), 0, 1);
};

// Heights: staggered hollows, slightly irregular, and a little fine noise
function heights() {
	const cells = new Float64Array(SIZE * SIZE);
	const [stepX, stepY, radius, jitter] = [6, 4, 1.35, 0.9];
	let next = random(7);
	for (let row = 0; row < SIZE / stepY; row++) for (let column = 0; column < SIZE / stepX; column++) {
		const cx = (column + (row % 2) / 2) * stepX + (next() - 0.5) * jitter;
		const cy = row * stepY + (next() - 0.5) * jitter;
		const depth = 0.7 + next() * 0.6;
		for (let y = Math.floor(cy) - 8; y <= cy + 8; y++) for (let x = Math.floor(cx) - 8; x <= cx + 8; x++) {
			cells[wrap(y) * SIZE + wrap(x)] -= depth * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * radius * radius));
		}
	}
	next = random(9);
	const white = Float64Array.from({ length: SIZE * SIZE }, () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()));
	const coarse = blur(white, 2);
	const noise = normalise(blur(white, 0.8).map((v, i) => v - coarse[i]));
	return normalise(normalise(cells).map((v, i) => v + 0.35 * noise[i]));
}

// Slopes lit from above, a little from the left: -1 in the shadow, 1 in the light
function relief(map) {
	return normalise(map.map((_, i) => {
		const x = i % SIZE, y = Math.floor(i / SIZE);
		const dx = map[y * SIZE + wrap(x + 1)] - map[y * SIZE + wrap(x - 1)];
		const dy = map[wrap(y + 1) * SIZE + x] - map[wrap(y - 1) * SIZE + x];
		return dx * 0.45 + dy * 0.9;
	})).map((v) => Math.max(-1, Math.min(1, v / 2.5)));
}

function chunk(type, data) {
	const bytes = Buffer.alloc(12 + data.length);
	bytes.writeUInt32BE(data.length, 0);
	bytes.write(type, 4, "latin1");
	data.copy(bytes, 8);
	bytes.writeUInt32BE(crc32(bytes.subarray(4, 8 + data.length)) >>> 0, 8 + data.length);
	return bytes;
}
// Grey and alpha, 8 bits each
function png(map, { shadow, light }) {
	const rows = Buffer.alloc(SIZE * (1 + 2 * SIZE));
	map.forEach((v, i) => {
		const at = Math.floor(i / SIZE) * (1 + 2 * SIZE) + 1 + 2 * (i % SIZE);
		rows[at] = v > 0 ? 255 : 0;
		rows[at + 1] = Math.round(255 * Math.round(Math.abs(v) * LEVELS) / LEVELS * (v > 0 ? light : shadow));
	});
	const header = Buffer.alloc(13);
	header.writeUInt32BE(SIZE, 0);
	header.writeUInt32BE(SIZE, 4);
	header[8] = 8;
	header[9] = 4;
	const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
	return Buffer.concat([signature, chunk("IHDR", header), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const map = relief(heights());
for (const [mode, strength] of Object.entries(STRENGTH)) {
	const file = `src/folio/images/grain-${mode}.png`;
	const data = png(map, strength);
	writeFileSync(file, data);
	console.log(`${file}: ${(data.length / 1024).toFixed(0)} KB`);
}
