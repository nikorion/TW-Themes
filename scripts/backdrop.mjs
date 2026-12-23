// Page backdrops, the own look of each theme (not in the common base): a plain page background under a
// grain, the top of a wooden desk in Folio, on which the sheets of paper lie, worn steel in Kern, the
// metallic theme (choice of the user, 2026-12-23; steel was in Folio before).
//
//   node scripts/backdrop.mjs     write src/<theme>/styles/backdrop.tid of the themes of BACKDROPS
//
// The grain is one SVG image the size of the window (background-size: cover, fixed, not tiled: the
// broad blotches of the wear would show the repeat of a tile), drawn by SVG filters, black and white
// with a low alpha so that it suits any palette. Steel: a fine even grain everywhere, plus wear (broad
// blotches) in its white part only.
// No more streaks (3 families of tilted streaks in patches, with a few glints, from 2026-12-08 to
// 2026-12-13): Firefox runs the SVG filters again each time it repaints the layer (a resize, a switch
// between light and dark), and the streaks were about 85% of that cost: 745 ms per resize with them,
// 225 ms without, 190 ms with no grain at all (measured in Firefox 162 with 8 tiddlers open). Choice
// of the user, 2026-12-13, rather than a pre-rendered bitmap (1.4 MB or more in the plugin).
// The stylesheets differ by their grain only: do not edit them by hand, change this script and run it again.

import { readFileSync, writeFileSync } from "node:fs";

const W = 1600, H = 900;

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

// Wood: the growth rings are the contour lines of a broad noise, stretched along the board (each level of
// the noise goes from dark to light and back, WOOD.rings times), crossed by fine fibres, stretched too. Barely
// visible (request of the user, 2026-12-23): dark and light are the alpha per unit of grain, for a light and a
// dark page, half of it at the very most. 0.13 was plainly wood, 0.6 shows the drawing; dark is 0.07 so that
// the icons of the sidebar keep 3:1 on the darkest fibres (3.2:1 on the plain page of Folio); light went from 0.08 to 0.055 the same day (request of the user:
// a little fainter in dark mode). 3 octaves of noise in all, 5 for the steel: no
// slower to paint.
const WOOD = { rings: 14, dark: 0.07, light: 0.055 };
const wood =
	"<filter id='base' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>" +
	"<feTurbulence type='fractalNoise' baseFrequency='0.0005 0.0065' numOctaves='1' seed='7'/>" +
	`<feColorMatrix values='${ID}'/>` +
	`<feComponentTransfer result='rings'><feFuncR type='table' tableValues='${Array.from({ length: WOOD.rings * 2 + 1 }, (_, i) => i % 2).join(" ")}'/></feComponentTransfer>` +
	"<feTurbulence type='fractalNoise' baseFrequency='0.009 0.55' numOctaves='2' seed='21'/>" +
	`<feColorMatrix values='${ID}' result='fibres'/>` +
	"<feComposite in='rings' in2='fibres' operator='arithmetic' k1='0' k2='0.5' k3='0.7' k4='-0.1' result='n'/>" +
	`<feColorMatrix in='n' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-WOOD.dark} 0 0 0 ${WOOD.dark / 2}' result='dark'/>` +
	`<feColorMatrix in='n' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${WOOD.light} 0 0 0 ${-WOOD.light / 2}' result='light'/>` +
	"<feMerge><feMergeNode in='dark'/><feMergeNode in='light'/></feMerge></filter>";

const BACKDROPS = {
	folio: { filter: wood, what: "the grain of a wooden desk, barely visible (growth rings and fibres)" },
	kern: { filter: base, what: "a grain of worn steel (wear and fine grain)" },
};
const svg = (filter) => `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>` +
	`<defs>${filter}</defs><rect width='${W}' height='${H}' filter='url(#base)'/></svg>`;
const uri = (filter) => svg(filter).split("%").join("%25").split("<").join("%3C").split(">").join("%3E").split("#").join("%23");

const body = ({ filter, what }) => `/* Page backdrop: plain page background under ${what}.
   Generated by scripts/backdrop.mjs (pnpm backdrop), which explains it: do not edit by hand. Colours
   from the Vanilla key page-background only (the grain is black and white with a low alpha), so it
   follows any palette. */
:root {
	--nk-grain: url("data:image/svg+xml,${uri(filter)}");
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

for (const [theme, backdrop] of Object.entries(BACKDROPS)) {
	const file = `src/${theme}/styles/backdrop.tid`;
	const header = readFileSync(file, "utf8").split("\n\n")[0];
	const text = body(backdrop);
	writeFileSync(file, `${header}\n\n${text}`);
	console.log(`${file}: ${text.length} characters`);
}
