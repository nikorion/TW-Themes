// Tones of the visual effects of the themes (settings "Visual effects": chrome, titanium, glazed paper,
// sparkles), computed from the tiddler and page backgrounds of a palette and held to the contrast
// thresholds. Shared by scripts/folio-palettes.mjs (Folio) and scripts/kern-effects.mjs (Kern).

import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";

// Glazed paper (choice of the user, 2026-12-08): a white, partly transparent, over a part of each
// tiddler cut by a sharp diagonal, barely visible. Written as the key nk-gloss, and text
// on the tiddlers is checked over it too (it lowers the contrast of light text a little). Dark 0.025
// (0.035 before, a little less visible as asked). Light: 0 from 2026-12-08, invisible on the
// near-white paper even at 0.5; 0.45 on 2026-12-12 on the cream paper (#FFF4DC), the lowest
// alpha seen without looking for it (0.3 only when looked for; board
// C:\transit\TW-Themes\plan4\papier-glace-clair.html): an OKLab difference of 0.020 from the
// paper, near the 0.024 of the dark mode. Back on the paper of Flexoki (#FFFCF0) the same day, white
// over near-white: 0.45 makes only 0.0085, and full white 0.019, about the cream value; hence 1.
// Dark: 0.025, then 0.017 (request of the user, 2026-12-23: a little less strong everywhere).
export const GLOSS = { light: 1, dark: 0.017 };

// ---------- OKLCH (Björn Ottosson, "A perceptual color space for image processing", 2020) ----------

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function toOklch(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
// sRGB hex of an OKLCH colour, or null if it is outside the sRGB gamut
function fromOklch(L, C, h) {
	const A = C * Math.cos(h), B = C * Math.sin(h);
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
	if (rgb.some((v) => v < -1e-4 || v > 1 + 1e-4)) return null;
	return "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, delin(v))) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}
// Same hue, chroma at most C (less if the sRGB gamut cannot hold it at lightness L)
export function inGamut(L, C, h) {
	if (fromOklch(L, C, h)) return fromOklch(L, C, h);
	let lo = 0, hi = C;
	for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (fromOklch(L, mid, h)) lo = mid; else hi = mid; }
	return fromOklch(L, lo, h);
}

export const rad = (d) => (d * Math.PI) / 180;
export const toHex = (o) => "#" + ["r", "g", "b"].map((k) => Math.round(o[k]).toString(16).padStart(2, "0")).join("").toUpperCase();

// Size of the sparkles, written as nk-sparkle-size (tile of the dots) and -extra (tile of a
// second, denser layer, about 2.5 times as many dots, the first ones included; 0px = none).
// One-pixel glints showed no colour on the light paper: there, dots 1.7 times larger (choice of the
// user, 2026-12-09: 2.5 times larger was a bit too visible). Fewer in light mode, more in dark mode
// (request of the user, 2026-12-12; board C:\transit\TW-Themes\plan2\paillettes.html): the denser
// layer moved from the light mode (about 2.4 times fewer glints) to the dark one (about 2.9 times more).
const SPARKLE = { light: { size: "400px", extra: "0px" }, dark: { size: "240px", extra: "240px" } };
// The silver sparkles of Kern (its styles/sparkles) have dots drawn for each mode: tile of those of the dark mode
// (nk-silver-dark) and of the light one (nk-silver-light); 0px = the other mode. blend: how they lie on the paper.
const SILVER = { light: { dark: "0px", light: "400px", blend: "difference" }, dark: { dark: "240px", light: "0px", blend: "screen" } };

// ---------- Chrome of the headings (set aside) ----------
// Set aside on 2026-12-12 (request of the user: titanium on the headings, see below), kept for later:
// the tones are still generated and checked, and styles/metal.tid keeps the paint in --nk-metal-chrome,
// not applied. Chrome on the tiddler titles and the h1 and h2 headings of the text (chosen by
// the user on 2026-12-11 from the board C:\transit\TW-Themes\titres-metal.html, whose function
// paint this follows): a sharp horizon, cool sky above and warm ground below, in bands fixed to the
// window, plus a bright band swept across a heading as it moves up the window. Sober tones in light
// mode (7:1 until 2026-12-19, 4.5:1 since: large text), vivid ones in dark mode (4.5:1). Each tone is pushed away from the tiddler background,
// by 0.003 of OKLCH lightness, until it reaches that ratio and the APCA minimum of the heading size:
// Lc 45 for the tiddler title (37.6px), Lc 60 for h1 and h2 (Lc 90 above 36px is only advice: the
// reflections of the title exceed it, accepted). Written as nk-chrome-<tone> (h1, h2) and
// nk-chrome-title-<tone> (tiddler title). No swept band in light mode until 2026-12-19 (transparent, request of
// the user, 2026-12-12: not seen there): a grey band at 7:1 could not be lighter than the metal
// (#52585E against #4F5862, invisible), and the gold one tried the same day (fh, at the highest chroma
// of the gamut, board C:\transit\TW-Themes\plan5\titres-clair.html, variant C) did not show either.
// Stronger on 2026-12-19 (request of the user: "renforce l'effet chromé, si ça ne nuit pas à
// l'accessibilité"): the classic chrome, the sky brightening down to a sharp horizon, the ground
// dropping there to the darkest tone and warming up below, a highlight before the next sky. Every
// tone spans the whole range the thresholds leave (darkest at the ratio in dark mode, lightest at it
// in light mode), the sky and the ground more tinted (chroma 0.06 and 0.08); before, the horizon of
// dark mode joined two tones a few hundredths of lightness apart (#899EB4 over #919BA6): not seen.
const CHROME = { h: 250, c: 0.015, sc: 0.06, th: 60, tc: 0.08, fh: 75 }; // OKLCH hue and chroma of the metal, of the sky, of its warm ground, hue of the gold flash
// Large text (24px and more, 18.7px in bold) since 2026-12-19, in both modes: 4.5:1 is the AAA
// threshold of WCAG 1.4.6 there (request of the user: 4.5:1 rather than 7:1 where it makes the effect
// prettier and more visible). In light mode it opens the range of the chrome: from the same dark
// horizon (0.2) up to a lighter highlight, and room for a swept band.
const CHROME_RATIO = { light: 4.5, dark: 4.5 };
const CHROME_SPREAD = 0.7;
// The title of the draft in edit mode (request of the user, 2026-12-19: the chrome on it, so that
// its buttons do not stand apart from it): 16px, body text, so 7:1 and Lc 75 in both modes.
const CHROME_SETS = [["", 60], ["title-", 45], ["small-", 75, 7]];
function chrome(mode, bgs, minLc, target = CHROME_RATIO[mode]) {
	const light = mode === "light";
	const rad = (d) => (d * Math.PI) / 180;
	let L = light ? 0.9 : 0.35; // lightness where the metal itself reaches the ratio
	while (ratio(parse(inGamut(L, CHROME.c, rad(CHROME.h))), bgs[0]) < target) L += light ? -0.004 : 0.004;
	const ok = (x) => bgs.every((b) => ratio(parse(x), b) >= target && Math.abs(apca(parse(x), b)) >= minLc);
	const col = (l, c = CHROME.c, h = CHROME.h) => {
		let x;
		for (let i = 0; i < 300 && !ok((x = inGamut(l, c, rad(h)))); i++) l += light ? -0.003 : 0.003;
		if (!ok(x)) throw new Error(`${mode}: no chrome tone at Lc ${minLc}`);
		return x;
	};
	// CHROME_SPREAD of the range the thresholds leave: the whole of it made too strong a contrast
	// between the horizon and the highlight (request of the user, 2026-12-19: discreet)
	const lo = light ? L - (L - Math.max(0.2, L - 0.4)) * CHROME_SPREAD : L;
	const hi = light ? L : L + (0.975 - L) * CHROME_SPREAD;
	const at = (f) => lo + (hi - lo) * f;
	return {
		mid: col(at(0.35), CHROME.sc * 0.6), // top of the sky
		sky: col(at(0.88), CHROME.sc), // just above the horizon, the brightest of the sky
		lo: col(lo, CHROME.c, CHROME.th), // the horizon, the darkest tone
		ground: col(at(0.6), CHROME.tc, CHROME.th), // the warm ground below
		hi: col(hi, CHROME.c * 0.5), // the highlight before the next sky
	};
}

// ---------- Metal frame of the tiddlers ----------
// The border of the tiddlers (styles/frame.tid, 2026-12-12): iridescent titanium in both modes, the
// bands of the site title (choices of the user: chrome first, titanium in dark mode, then in light
// mode too), with the swept band of the headings. The tones of a border, not of a text: 3:1 on the
// page around the tiddler (WCAG 1.4.11, it is the edge of the tiddler) and on the paper inside, Lc 15
// (borders), so darker and more vivid than on the site title (chroma 0.12 in both modes, chosen over
// 0.07 in light mode, dull; board C:\transit\TW-Themes\plan4\cadre-etroit.html). The swept band
// (nk-frame-flash) and the glints of the thin line in the border (nk-frame-glint) are
// reflections, free of any threshold (decoration). Written as nk-frame-iris-1…6. (A black cut
// of 1px between the border and the paper, nk-frame-cut, was removed on 2026-12-12.)
const FRAME = { glint: "#FFFDF5" };
const FRAME_IRIS = { hues: [285, 330, 30, 90, 190, 250], c: 0.12, ratio: 3, lc: 15, floor: 0 };

// ---------- Iridescent titanium of the site title ----------
// Metallic paint of the site title (choice of the user, 2026-12-11, replacing the magenta of
// 2026-12-08): anodised titanium, broad bands of the rainbow at the OKLCH hues below, after the
// function paint of the board C:\transit\TW-Themes\titres-metal.html, plus the same swept band as
// the tiddler title (none in light mode). Held to the rule of the site title, 4.5:1 and Lc 60 in both modes, on the page
// where it stands and, like the headings, on the tiddler, its mix with the page and the glazed
// paper. Written as nk-site-iris-1…6 and nk-site-iris-flash. In dark mode, pastel
// bands (lightness 0.82 at least) until 2026-12-12, then more vivid (request of the user): each band
// at the highest chroma the sRGB gamut holds, at the first lightness that passes the thresholds.
// A spec: hues, c (chroma, at most; a number, or { light, dark }), ratio (a number, or { light, dark }), lc, and the start of the
// bands: a little past the lightness where the first hue reaches the ratio on the first background,
// as on the board, but not under floor in dark mode; or, with edge, each band at its own threshold.
const IRIS_HUES = [285, 330, 30, 90, 190, 250];
const IRIS = {
	light: { hues: IRIS_HUES, c: 0.1, ratio: 4.5, lc: 60 },
	dark: { hues: IRIS_HUES, c: 0.4, ratio: 4.5, lc: 60, edge: true }, // 0.4: beyond the gamut, inGamut keeps the most it holds
};
function iris(mode, bgs, spec) {
	const light = mode === "light";
	const rad = (d) => (d * Math.PI) / 180;
	const target = typeof spec.ratio === "object" ? spec.ratio[mode] : spec.ratio;
	spec = { ...spec, c: typeof spec.c === "object" ? spec.c[mode] : spec.c };
	// lightness where the first hue reaches the ratio on the first background
	let L = light ? 0.9 : 0.35;
	while (ratio(parse(inGamut(L, spec.c, rad(spec.hues[0]))), bgs[0]) < target) L += light ? -0.004 : 0.004;
	const start = spec.edge ? (light ? 0.97 : 0.3) : light ? L - 0.03 : Math.max(L + 0.05, spec.floor ?? 0);
	const ok = (x) => bgs.every((b) => ratio(parse(x), b) >= target && Math.abs(apca(parse(x), b)) >= spec.lc);
	const col = (l, c, h) => {
		let x;
		for (let i = 0; i < 300 && !ok((x = inGamut(l, c, rad(h)))); i++) l += light ? -0.003 : 0.003;
		if (!ok(x)) throw new Error(`${mode}: no iris tone at hue ${h}`);
		return x;
	};
	return {
		bands: spec.hues.map((h) => col(start, spec.c, h)),
		flash: light ? "transparent" : "#FFFDF5", // the swept band, as on the tiddler title: none in light mode
	};
}

// ---------- Iridescent titanium of the headings ----------
// The h1 and h2 headings of the text (styles/metal.tid), in place of the chrome (request of the user,
// 2026-12-12): the bands of the site title, held to the rules of the headings, on the backgrounds seen
// under them (the tiddler, its mix with the page, the glazed paper): 4.5:1 in both modes since 2026-12-19 (7:1 in light mode before), 4.5:1 in dark
// mode, Lc 60. Chroma 0.12, as the frame; 0.16 in light mode, for more presence without bold (request
// of the user, 2026-12-12). Written as nk-head-iris-1…6 (the swept band, -flash, is no longer
// painted: removed). The tiddler titles had their own set (Lc 45) for a few hours on 2026-12-12, then
// went back to the colour of the text (choice of the user).
// The h3 headings had the same titanium from 2026-12-12 to 2026-12-19, in their own set at 7:1 and
// Lc 70 (not large text); since then plain text colour in the serif (request of the user: their
// thresholds kept the rays out of light mode).
// Large text, h1 (32.3px) and h2 (25.5px): 4.5:1 and Lc 60 in both modes since 2026-12-19 (see
// CHROME_RATIO). In light mode the bands stay at 7:1, the step down to 4.5:1 goes to the rays (below).
const HEAD_IRIS = { hues: IRIS_HUES, c: { light: 0.16, dark: 0.12 }, ratio: { light: 7, dark: 4.5 } };
// Rays of light across the h1 and h2 headings (request of the user, 2026-12-12: like the frame, the
// light fixed to the window and the metal moving under it). A ray shows a lit titanium, the same
// bands lighter (styles/metal.tid: lighten of the titanium and of the lit titanium behind a mask of
// rays): in dark mode the bands half mixed with near white (#FFFDF5 at half opacity, as the rays
// before); in light mode the bands at 4.5:1, brighter and more vivid than the titanium at 7:1 (since
// 2026-12-19: no ray in light mode before, the thresholds of h3, 7:1, left no room above the
// titanium; a grey ray at 4.5:1, tried the same day, only dulled the colours). What a ray shows, the
// lighter of the two per channel, is checked at 4.5:1 and Lc 60. Written as nk-head-lit-1…6.
const HEAD_LIT = { light: { ratio: 4.5 }, dark: { white: "#FFFDF5", a: 0.5 } };

// ---------- The keys ----------

// The nk-* lines of a palette for the effects, by effect. bg, page: hex of the tiddler and of the page;
// opacity of the tiddlers. The bands of the sparkles (nk-holo-1…8) are left to each palette.
export function effectTones(mode, { bg, page, opacity = 1 }) {
	const dark = mode === "dark";
	// Backgrounds seen under a heading: the tiddler, its mix with the page, the glazed paper
	const mixed = over({ ...parse(bg), a: opacity }, parse(page));
	const bgs = [parse(bg), mixed, over({ r: 255, g: 255, b: 255, a: GLOSS[mode] }, mixed)];
	const chromeLines = CHROME_SETS.flatMap(([set, lc, target]) => {
		const t = chrome(mode, bgs, lc, target);
		const painted = Object.values(t).filter((x) => x !== "transparent");
		const lcs = painted.map((x) => Math.abs(apca(parse(x), bgs[0])));
		const low = Math.min(...painted.map((x) => ratio(parse(x), bgs[0])));
		console.log(`${mode} chrome ${set || "headings "}: Lc ${Math.round(Math.min(...lcs))} to ${Math.round(Math.max(...lcs))}, ${low.toFixed(2)}:1 at least`);
		return Object.entries(t).map(([k, v]) => `nk-chrome-${set}${k}: ${v}`);
	});
	// The buttons of the title bar take the chrome of the title through their icon (styles/metal.tid):
	// an ink, black or white, blended with lighten or darken; their tones are checked by pnpm palettes
	// on the hover surface too (3:1, WCAG 1.4.11).
	chromeLines.push(`nk-chrome-ink: ${dark ? "#FFFFFF" : "#000000"}`, `nk-chrome-blend: ${dark ? "darken" : "lighten"}`);
	// The frame stands between the page and the tiddler: checked on both, and under the glazed paper
	const frameBgs = [parse(page), ...bgs];
	const frameIris = iris(mode, frameBgs, FRAME_IRIS).bands;
	const frameIrisLow = Math.min(...frameIris.flatMap((x) => frameBgs.map((b) => ratio(parse(x), b))));
	console.log(`${mode} titanium of the frame: ${frameIrisLow.toFixed(2)}:1 at least on the page and the tiddler`);
	const frameLines = [...frameIris.map((x, i) => `nk-frame-iris-${i + 1}: ${x}`),
		`nk-frame-flash: ${FRAME.glint}`, `nk-frame-glint: ${FRAME.glint}`];
	// Titanium of the headings, on the backgrounds of the headings
	const head = iris(mode, bgs, { ...HEAD_IRIS, lc: 60 }).bands;
	const litSpec = HEAD_LIT[mode];
	const lit = litSpec.white
		? head.map((x) => toHex(over({ ...parse(litSpec.white), a: litSpec.a }, parse(x))))
		: iris(mode, bgs, { ...HEAD_IRIS, ratio: litSpec.ratio, lc: 60 }).bands;
	// what a ray shows: the lighter of the titanium and of the lit titanium, per channel (lighten)
	const seen = lit.map((x, i) => { const a = parse(x), b = parse(head[i]); return toHex({ r: Math.max(a.r, b.r), g: Math.max(a.g, b.g), b: Math.max(a.b, b.b) }); });
	for (const [what, set] of [["titanium", head], ["rays", seen]]) {
		const lcs = set.flatMap((x) => bgs.map((b) => Math.abs(apca(parse(x), b))));
		const low = Math.min(...set.flatMap((x) => bgs.map((b) => ratio(parse(x), b))));
		if (low < 4.5 || Math.min(...lcs) < 60) throw new Error(`${mode}: ${what} of the headings under the thresholds`);
		console.log(`${mode} ${what} of the h1 and h2 headings: Lc ${Math.round(Math.min(...lcs))} to ${Math.round(Math.max(...lcs))}, ${low.toFixed(2)}:1 at least`);
	}
	const headLines = [...head.map((x, i) => `nk-head-iris-${i + 1}: ${x}`), ...lit.map((x, i) => `nk-head-lit-${i + 1}: ${x}`)];
	// The site title stands on the page; checked there and on the backgrounds of the headings
	const irisBgs = [parse(page), ...bgs];
	const ir = iris(mode, irisBgs, IRIS[mode]);
	const irisAll = [...ir.bands, ir.flash].filter((x) => x !== "transparent");
	const irisLcs = irisAll.flatMap((x) => irisBgs.map((b) => Math.abs(apca(parse(x), b))));
	const irisLow = Math.min(...irisAll.flatMap((x) => irisBgs.map((b) => ratio(parse(x), b))));
	console.log(`${mode} iris of the site title: Lc ${Math.round(Math.min(...irisLcs))} to ${Math.round(Math.max(...irisLcs))}, ${irisLow.toFixed(2)}:1 at least`);
	const irisLines = [...ir.bands.map((x, i) => `nk-site-iris-${i + 1}: ${x}`), `nk-site-iris-flash: ${ir.flash}`];
	return {
		gloss: [
			`nk-gloss: rgba(255, 255, 255, ${GLOSS[mode]})`,
			// The lesser stops of the panes (styles/tiddlers.tid), as plain rgba: Gecko drew a dark hairline
			// at the one-pixel edges of a gradient whose stops were color-mix() of the key (2026-12-12)
			...[55, 85].map((p) => `nk-gloss-${p}: rgba(255, 255, 255, ${+(GLOSS[mode] * p / 100).toFixed(4)})`),
		],
		sparkles: [`nk-sparkle-size: ${SPARKLE[mode].size}`, `nk-sparkle-extra: ${SPARKLE[mode].extra}`,
			`nk-silver-dark: ${SILVER[mode].dark}`, `nk-silver-light: ${SILVER[mode].light}`, `nk-silver-blend: ${SILVER[mode].blend}`],
		chrome: chromeLines,
		headings: headLines,
		frame: frameLines,
		siteTitle: irisLines,
	};
}
