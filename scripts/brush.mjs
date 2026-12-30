// Brushstrokes of Folio (choice of the user, 2026-12-30, boards C:\transit\TW-Themes\folio\coup-de-pinceau): the
// callouts, the badges, the cards and the tables are painted instead of cut out. styles/brush lays them out.
//
//   node scripts/brush.mjs     write src/folio/styles/brush-shapes.tid and src/folio/images/brush-*
//
// No colour here: the outlines are clip-path polygons over the grounds that the palette gives, so any palette
// works and no contrast changes. The same outline in both modes. Dark mode: gouache, whose streaks can only darken
// the tone, under a light text. Light mode: printing ink, flat, with a few gaps at the very ends, never under the text.

import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const STREAK = 0.065; // the strongest usual streak, in part of black (half of the first board, choice of the user)
const PASS = 44;      // height of one pass of the brush in a content, in px
const STEP = 4.4;     // height between two points of an end, in px
const TALL = 1408;    // past this height, the ends of a content are straight

// Repeatable random numbers (mulberry32): the same shapes at each run
const random = (seed) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (next) => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
// Smooth noise that repeats after n points: mean 0, standard deviation 1
function wave(next, n, sigma) {
	const white = Array.from({ length: n }, () => gauss(next));
	const smooth = white.map((_, i) => white.reduce((sum, v, j) => {
		const d = Math.min(Math.abs(i - j), n - Math.abs(i - j));
		return sum + v * Math.exp(-(d * d) / (2 * sigma * sigma));
	}, 0));
	const mean = smooth.reduce((a, b) => a + b) / n;
	const deviation = Math.sqrt(smooth.reduce((a, b) => a + (b - mean) ** 2, 0) / n) || 1;
	return smooth.map((v) => (v - mean) / deviation);
}
const round = (v) => String(Math.round(v * 10) / 10);

// The ends of a stroke, in px from the side: rounded, one curve per pass, hardly uneven (calmed three times at the request of
// the user, by about half each time)
function end(seed, points, passes, [base, curve, slow, quick]) {
	const next = random(seed);
	const [a, b] = [wave(next, points, 1.6), wave(next, points, 0.4)];
	return a.map((v, i) => {
		const u = ((i / points) * passes) % 1;
		return Math.max(0.4, base + curve * (2 * Math.abs(u - 0.5)) ** 3 + slow * v + quick * b[i]);
	});
}
const LEFT = [2.6, 1, 0.18, 0.06], RIGHT = [6, 1.6, 0.4, 0.14];
const scaled = (ends, k) => ends.map((v) => v * k);
const edge = (seed, n) => wave(random(seed), n, 1).map((v) => 0.8 + 0.2 * v).map((v) => Math.max(0, v));

// One stroke: a title, a badge. Heights in %, so that it fits any line
function stroke(seed, points, width, k) {
	const left = end(seed, points, 1, scaled(LEFT, k)), right = end(seed + 1, points, 1, scaled(RIGHT, k));
	const top = edge(seed + 2, width), bottom = edge(seed + 3, width);
	const across = (i) => 4 + (92 * i) / (width - 1);
	const down = (i) => 3 + (94 * i) / (points - 1);
	return [
		...top.map((v, i) => `${round(across(i))}% ${round(v)}px`),
		...right.map((v, i) => `calc(100% - ${round(v)}px) ${round(down(i))}%`),
		...bottom.map((v, i) => `${round(across(width - 1 - i))}% calc(100% - ${round(v)}px)`),
		...left.map((v, i) => `${round(left[points - 1 - i])}px ${round(down(points - 1 - i))}%`),
	].join(", ");
}
// A content: as many passes as its height needs, each PASS high. Past the bottom, min() folds the points on its edge
function passes(seed) {
	const tile = Math.round((2 * PASS) / STEP), rows = Math.round(TALL / STEP), width = 16;
	const left = end(seed, tile, 2, LEFT), right = end(seed + 1, tile, 2, RIGHT);
	const top = edge(seed + 2, width), bottom = edge(seed + 3, width);
	const across = (i) => 4 + (92 * i) / (width - 1);
	const y = (i) => `min(${round((i + 0.3) * STEP)}px, 100% - ${round(bottom[i % width])}px)`;
	const all = Array.from({ length: rows }, (_, i) => i);
	return [
		...top.map((v, i) => `${round(across(i))}% ${round(v)}px`),
		...all.map((i) => `calc(100% - ${round(right[i % tile])}px) ${y(i)}`),
		`calc(100% - ${round(right[0])}px) calc(100% - 0.8px)`,
		...bottom.map((v, i) => `${round(across(width - 1 - i))}% calc(100% - ${round(v)}px)`),
		`${round(left[0])}px calc(100% - 0.8px)`,
		...all.map((i) => rows - 1 - i).map((i) => `${round(left[i % tile])}px ${y(i)}`),
	].join(", ");
}

// The ends of a row of a table: the paper laid over the cell, in the colour that styles/brush gives (currentColor).
// A cell is not clipped: the menu of a tag in it would be cut
function paper(seed, side) {
	const height = 33, points = 11, ends = end(seed, points, 1, side === "left" ? scaled(LEFT, 0.85) : scaled(RIGHT, 0.7));
	const width = side === "left" ? 6 : 10, x = (v) => round(side === "left" ? Math.min(v, width) : width - Math.min(v, width));
	const outer = side === "left" ? 0 : width;
	const line = ends.map((v, i) => `L${x(v)} ${round((height * (i + 0.5)) / points)}`).join("");
	// 1px left empty outside: at 125% or 150%, a browser repeats the last column of an image over its first one, and the
	// paper drew a pale line inside the row
	const image = svg(width + 1, height, `<path d="M${outer} 0L${x(ends[0])} 0${line}L${x(ends[0])} ${height}L${outer} ${height}z"/>`);
	return side === "left" ? image.split(`viewBox="0 0`).join(`viewBox="-1 0`) : image;
}
// The gaps in the ink of the light mode, thinner and rarer away from the end
function gaps(seed, side) {
	const next = random(seed), width = 18, height = 2 * PASS, spots = [];
	for (let i = 0; i < 26; i++) {
		const far = 3 + (width - 4) * next() ** 2.2, long = 0.8 + 2.2 * next() * (1 - far / width), high = 0.35 + 0.45 * next();
		spots.push(`<ellipse cx="${round(side === "left" ? far : width - far)}" cy="${round(2 + (height - 4) * next())}" rx="${round(long)}" ry="${round(high)}"/>`);
	}
	return svg(width, height, spots.join(""));
}
const svg = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="currentColor">${body}</svg>`;

// The streaks of the hairs: black, from nothing to a little more than STREAK. The tile repeats both ways
function streaks(width, height, seed, strength) {
	const next = random(seed);
	const blurred = (sy, sx) => {
		const pass = (map, w, h, sigma, along) => {
			const radius = Math.ceil(sigma * 3), kernel = Array.from({ length: 2 * radius + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
			return map.map((_, at) => {
				const x = at % w, y = Math.floor(at / w);
				let sum = 0;
				for (let j = -radius; j <= radius; j++) sum += kernel[j + radius] * (along ? map[y * w + (((x + j) % w) + w) % w] : map[((((y + j) % h) + h) % h) * w + x]);
				return sum;
			});
		};
		let map = Float64Array.from({ length: width * height }, () => gauss(next));
		map = pass(map, width, height, sy, false);
		if (width > 8) map = pass(map, width, height, sx, true);
		else map = map.map((_, at) => map[Math.floor(at / width) * width]); // the rows of a table: the same all along, from cell to cell
		const deviation = Math.sqrt(map.reduce((sum, v) => sum + v * v, 0) / map.length);
		return map.map((v) => v / deviation);
	};
	const fine = blurred(1.3, 70), broad = blurred(4.5, 110);
	const mix = fine.map((v, i) => (0.55 * v + 0.45 * broad[i]) / 0.71);
	return mix.map((v) => strength * Math.min(1.6, Math.max(0, 0.5 + 0.42 * v)));
}
function chunk(type, data) {
	const bytes = Buffer.alloc(12 + data.length);
	bytes.writeUInt32BE(data.length, 0);
	bytes.write(type, 4, "latin1");
	data.copy(bytes, 8);
	bytes.writeUInt32BE(crc32(bytes.subarray(4, 8 + data.length)) >>> 0, 8 + data.length);
	return bytes;
}
// Grey (black) and alpha, 8 bits each
function png(alpha, width, height) {
	const rows = Buffer.alloc(height * (1 + 2 * width));
	alpha.forEach((v, i) => { rows[Math.floor(i / width) * (1 + 2 * width) + 2 + 2 * (i % width)] = Math.round(255 * v); });
	const header = Buffer.alloc(13);
	header.writeUInt32BE(width, 0);
	header.writeUInt32BE(height, 4);
	header[8] = 8;
	header[9] = 4;
	return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const TITLE = "$:/themes/nikorion/folio/";
const image = (name, data, type) => {
	const file = `src/folio/images/${name}`;
	writeFileSync(file, data);
	writeFileSync(`${file}.meta`, `title: ${TITLE}images/${name}\ntype: ${type}\n`);
	console.log(`${file}: ${(data.length / 1024).toFixed(1)} KB`);
};
image("brush-streaks.png", png(streaks(640, 4 * PASS, 14, STREAK), 640, 4 * PASS), "image/png");
image("brush-streaks-rows.png", png(streaks(8, 66, 21, STREAK * 0.6), 8, 66), "image/png");
for (const [i, side] of ["left", "right"].entries()) {
	image(`brush-paper-${side}.svg`, paper(31 + i, side), "image/svg+xml");
	image(`brush-gaps-${side}.svg`, gaps(41 + i, side), "image/svg+xml");
}
const shapes = `created: 20261230120000000
creator: nikorion
modified: 20261230120000000
modifier: nikorion
tags: $:/tags/Stylesheet
title: ${TITLE}styles/brush-shapes
type: text/css

/* Generated by scripts/brush.mjs (pnpm brush): do not edit. The outlines of the brushstrokes, for styles/brush. */
:root {
	--nk-brush-title: polygon(${stroke(11, 10, 18, 1)});
	--nk-brush-mark: polygon(${stroke(17, 9, 6, 0.55)});
	--nk-brush-content: polygon(${passes(14)});
}
`;
writeFileSync("src/folio/styles/brush-shapes.tid", shapes);
console.log(`src/folio/styles/brush-shapes.tid: ${(shapes.length / 1024).toFixed(1)} KB`);
