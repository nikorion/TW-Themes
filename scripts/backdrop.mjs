// Page backdrop of Folio and Flexoki-APCA: a plain page background under a grain of worn brushed steel.
//
//   node scripts/backdrop.mjs     write src/folio/styles/backdrop.tid and src/flexoki-apca/styles/backdrop.tid
//
// The grain is one SVG image the size of the window (background-size: cover, fixed, not tiled: tilted
// streaks would show the seams of a tile), drawn by SVG filters, black and white with a low alpha so
// that it suits any palette:
//   - base: a fine even grain everywhere, plus wear (broad blotches) in its white part only;
//   - 3 families of streaks, each with its own angle, length and strength, shown in soft patches cut
//     from a broad noise, patches that sometimes overlap.
// Both stylesheets are written with the same body: do not edit them by hand, change this script and
// run it again.

import { readFileSync, writeFileSync } from "node:fs";

const W = 1600, H = 900;

// One family of streaks: angle in degrees, baseFrequency (along, across: long thin lines when the
// first is small and the second large), noise seed, seed of its patches, feFuncA table that cuts the
// patches out of a noise centred on 0.5 (more leading zeros = smaller patches), strength.
const FAMILIES = [
	{ angle: -8, freq: "0.0025 0.75", seed: 7, patchSeed: 21, patches: "0 0 0 0.5 1 1", strength: 0.45 },
	{ angle: 6, freq: "0.004 0.5", seed: 13, patchSeed: 34, patches: "0 0 0 0.4 1 1", strength: 0.4 },
	{ angle: -21, freq: "0.007 0.32", seed: 29, patchSeed: 55, patches: "0 0 0 0.3 0.9 1", strength: 0.35 },
];

const ID = "1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1";

// Wear and fine grain. The wear is inverted (1 - R) and both noises are opaque, so the arithmetic sum
// keeps an alpha of 0.6 + 0.35 + 0.05 = 1 (a lower alpha would brighten the premultiplied result).
// BASE_LIGHT: strength of its white part, the only one seen on a dark page (lowered from 0.14 to
// 0.105 on 2026-12-08: grain too present in dark mode, fine in light mode).
const BASE_LIGHT = 0.105;
// Its black part, the only one seen on a light page, is drawn from the fine grain alone: the broad
// blotches of the wear looked like an out of focus picture there (removed on 2026-12-09). The matrix
// is the former one with the wear replaced by its mean, so the grain keeps the same strength.
const base =
	"<filter id='base' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>" +
	"<feTurbulence type='fractalNoise' baseFrequency='0.006 0.02' numOctaves='3' seed='3' result='w0'/>" +
	"<feColorMatrix in='w0' values='-1 0 0 0 1 -1 0 0 0 1 -1 0 0 0 1 0 0 0 0 1' result='wear'/>" +
	"<feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' seed='11' result='g0'/>" +
	`<feColorMatrix in='g0' values='${ID}' result='grain'/>` +
	"<feComposite in='wear' in2='grain' operator='arithmetic' k1='0' k2='0.6' k3='0.35' k4='0.05' result='n'/>" +
	"<feColorMatrix in='grain' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.077 0 0 0 -0.033' result='dark'/>" +
	`<feColorMatrix in='n' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${-BASE_LIGHT} 0 0 0 ${BASE_LIGHT / 2}' result='light'/>` +
	"<feMerge><feMergeNode in='dark'/><feMergeNode in='light'/></feMerge></filter>";

// A family: dark and light streaks from one noise, kept only inside its patches. Black streaks only
// show on a light page and white ones only on a dark page: LIGHT sets the white ones, so the strength
// of the streaks on a dark page (2026-12-08: raised from 0.15 to 0.45, too faint in dark mode, then
// lowered to 0.34 with BASE_LIGHT, the whole grain a little too present in dark mode). DARK sets the
// black ones, so the strength on a light page (raised from 0.5 to 1.1 on 2026-12-09: too faint there).
// Both lowered by a fifth on 2026-12-11 (1.1 → 0.88, 0.34 → 0.27; the user: streaks a little too
// visible in both modes); the grain and the glints are left as they were.
const DARK = 0.88, LIGHT = 0.27;
// Glints: a few streaks with more shine (choice of 2026-12-08: about 0.1% of the page). They are the
// lowest values of each family's noise, where its white streaks already are, drawn in white with a
// steep alpha and outside the patches too. GLINT_BELOW sets how many there are: the share of the
// page they cover, the 3 families together, measured in Chromium (glint layers alone, alpha > 0):
// 0.165 → 0.07%, 0.21 → 0.49%, 0.235 → 1.2%, 0.255 → 2.2%; the value below gives about 0.1%.
// GLINT_SLOPE sets their shine (lowered from 4 to 2.2 on 2026-12-08: too bright).
const GLINT_BELOW = 0.173, GLINT_SLOPE = 2.2;
const family = ({ freq, seed, patchSeed, patches, strength }, i) => {
	const d = DARK * strength, l = LIGHT * strength;
	const glint = `<feColorMatrix in='b' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${-GLINT_SLOPE} 0 0 0 ${+(GLINT_SLOPE * GLINT_BELOW).toFixed(4)}' result='gl'/>`;
	return `<filter id='f${i}' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
		`<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}' result='b'/>` +
		`<feColorMatrix in='b' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${d} 0 0 0 ${-d / 2}' result='dk'/>` +
		`<feColorMatrix in='b' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${-l} 0 0 0 ${l / 2}' result='lt'/>` +
		"<feMerge result='st'><feMergeNode in='dk'/><feMergeNode in='lt'/></feMerge>" +
		`<feTurbulence type='fractalNoise' baseFrequency='0.0016' numOctaves='2' seed='${patchSeed}' result='m'/>` +
		"<feColorMatrix in='m' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0' result='ma'/>" +
		`<feComponentTransfer in='ma' result='mask'><feFuncA type='table' tableValues='${patches}'/></feComponentTransfer>` +
		"<feComposite in='st' in2='mask' operator='in' result='sm'/>" + glint +
		"<feMerge><feMergeNode in='sm'/><feMergeNode in='gl'/></feMerge></filter>";
};

// Each family is drawn on a rectangle larger than the image, turned around its centre.
const layers = `<rect width='${W}' height='${H}' filter='url(#base)'/>` + FAMILIES.map((f, i) =>
	`<g transform='rotate(${f.angle} ${W / 2} ${H / 2})'>` +
	`<rect x='${Math.round(-W * 0.4)}' y='${Math.round(-H * 0.6)}' width='${Math.round(W * 1.8)}' height='${Math.round(H * 2.2)}' filter='url(#f${i})'/></g>`).join("");

const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>` +
	`<defs>${base}${FAMILIES.map(family).join("")}</defs>${layers}</svg>`;
const uri = svg.split("%").join("%25").split("<").join("%3C").split(">").join("%3E").split("#").join("%23");

const angles = FAMILIES.map((f) => (f.angle > 0 ? "+" : "") + f.angle).join(", ");
const body = `/* Page backdrop: plain page background under a grain of worn brushed steel (wear, fine grain and
   3 families of streaks tilted ${angles} degrees, in patches). Generated by scripts/backdrop.mjs
   (pnpm backdrop), which explains it: do not edit by hand. Colours from the Vanilla key
   page-background only (the grain is black and white with a low alpha), so it follows any palette. */
:root {
	--nk-grain: url("data:image/svg+xml,${uri}");
}
/* The grain is painted on its own layer, fixed behind the page, not as a fixed background of the
   body: that one was repainted at every scroll step (flicker on fast scroll, 2026-12-10), a layer is
   painted once and then only composited. */
html body.tc-body {
	background: var(--tpc-page-background);
}
html body.tc-body::before {
	content: "";
	position: fixed;
	inset: 0;
	z-index: -1;
	pointer-events: none;
	background: var(--nk-grain) center / cover no-repeat;
	will-change: transform;
}
`;

for (const theme of ["folio", "flexoki-apca"]) {
	const file = `src/${theme}/styles/backdrop.tid`;
	const header = readFileSync(file, "utf8").split("\n\n")[0];
	writeFileSync(file, `${header}\n\n${body}`);
	console.log(`${file}: ${body.length} characters`);
}
