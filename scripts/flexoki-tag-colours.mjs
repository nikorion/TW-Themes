// Copy of tag-colours.mjs on 2027-01-02, for scripts/flexoki-palettes.mjs alone: see there.
// Colours of the tags: the 16 tones that the tag manager of the themes offers (overrides/tag-manager),
// 8 hues, each deep and light, and the measure of the gap between two colours.
//
// Same names in every palette (nk-tag-<name>), tones of its own: the palette of Kern in dark mode has
// light text on its tags, so its tones are dark. What a tag stores is the plain colour of
// src/theme-base/tag-colours.json, whatever the palette; a colour outside this list is softened by the
// theme to the lightness nk-tag-l, with a chroma of nk-tag-c at most (OKLCH), hue kept.
//
// The tones were searched (2026-12-22) to push the two closest ones as far apart as possible, the default
// tag and the tiddler included, with hue, lightness and chroma held in ranges that keep the names true and
// the look matt. Gap: CIEDE2000, normal vision. Choice of the user, the same day: no constraint for colour
// blindness, which made the tones uneven and less beautiful (with it, 8 colours only); the name beside each
// tone in the list is the second cue. 16 rather than 8, at the request of the user.
// A palette without these keys (TiddlyWiki, other authors) borrows those of Folio, light or dark after its
// own background, with their ink nk-tag-ink (styles/tags of the themes; request of the user, 2026-12-22).
// Checked by scripts/palettes.mjs: text 7:1 and Lc 60 on every tone, gap of MIN_GAP at least.

import { inGamut, rad } from "./effects.mjs";

export const HUES = ["pink", "red", "orange", "yellow", "green", "blue", "purple", "grey"];
export const TAG_NAMES = HUES.flatMap((h) => [h, `light-${h}`]);
export const MIN_GAP = 9;

// Keys of the Folio palettes, by mode (Kern: written by hand in its two palettes)
const tones = (deep, light) => Object.fromEntries(HUES.flatMap((h, i) => [[`nk-tag-${h}`, deep[i]], [`nk-tag-light-${h}`, light[i]]]));
export const FOLIO_TAGS = {
	light: {
		...tones(["#F39DB2", "#FFAA99", "#EBA773", "#C7B664", "#85C48E", "#8EB7F9", "#CDA7EE", "#B9B6AF"],
			["#FFCAE2", "#FFDCD8", "#EBCAAE", "#F9E7AF", "#D3EDB7", "#C8E8FF", "#DFDCFF", "#E2DFDC"]),
		"nk-tag-l": "0.85", "nk-tag-c": "0.07", "nk-tag-ink": "#282726",
	},
	dark: {
		...tones(["#F690AA", "#F99481", "#EC9C5B", "#CDAB45", "#92BB62", "#5AB7F5", "#CA9CEF", "#B1AFAA"],
			["#FFC6E0", "#FFDAD3", "#FECDA2", "#F4E6A0", "#C1F4C7", "#C0E5FF", "#DEDBFF", "#E6E4DF"]),
		"nk-tag-l": "0.775", "nk-tag-c": "0.11", "nk-tag-ink": "#100F0F",
	},
};

// Dark tones under a white text, for the dark palettes that have it: those of Kern (scripts/kern-palettes.mjs)
export const DARK_TAGS = {
	"nk-tag-pink": "#550125", "nk-tag-light-pink": "#772A54", "nk-tag-red": "#543232", "nk-tag-light-red": "#7F2920",
	"nk-tag-orange": "#491C00", "nk-tag-light-orange": "#6B3B00", "nk-tag-yellow": "#392800", "nk-tag-light-yellow": "#524600",
	"nk-tag-green": "#003600", "nk-tag-light-green": "#324D36", "nk-tag-blue": "#00264F", "nk-tag-light-blue": "#204585",
	"nk-tag-purple": "#35155D", "nk-tag-light-purple": "#533E65", "nk-tag-grey": "#2D2B27", "nk-tag-light-grey": "#4A4642",
	"nk-tag-l": "0.38", "nk-tag-c": "0.08",
};

// The tones that the softening of any other colour can give, one every 15 degrees of hue
export const softened = (l, c) => Array.from({ length: 24 }, (_, i) => inGamut(l, c, rad(i * 15)));

// CIEDE2000 between two colours ({ r, g, b }, 0 to 255): about 2 is just visible side by side, 10 plain
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function lab(o) {
	const [r, g, b] = [lin(o.r), lin(o.g), lin(o.b)], f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
	const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
	return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function gap(c1, c2) {
	const [L1, a1, b1] = lab(c1), [L2, a2, b2] = lab(c2), d = Math.PI / 180;
	const C = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = 0.5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)));
	const A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
	const hue = (a, b) => (a || b ? (Math.atan2(b, a) / d + 360) % 360 : 0), h1 = hue(A1, b1), h2 = hue(A2, b2);
	let dh = C1 * C2 ? h2 - h1 : 0;
	if (dh > 180) dh -= 360;
	if (dh < -180) dh += 360;
	const dL = L2 - L1, dC = C2 - C1, dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * d), L = (L1 + L2) / 2, Cm = (C1 + C2) / 2;
	let h = h1 + h2;
	if (C1 * C2) h = Math.abs(h1 - h2) <= 180 ? h / 2 : h < 360 ? h / 2 + 180 : h / 2 - 180;
	const T = 1 - 0.17 * Math.cos((h - 30) * d) + 0.24 * Math.cos(2 * h * d) + 0.32 * Math.cos((3 * h + 6) * d) - 0.2 * Math.cos((4 * h - 63) * d);
	const SL = 1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2), SC = 1 + 0.045 * Cm, SH = 1 + 0.015 * Cm * T;
	const RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * d * Math.exp(-(((h - 275) / 25) ** 2)));
	return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
