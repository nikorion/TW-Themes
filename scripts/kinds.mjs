// Tints read by the plugin TW-Components, for the Folio and the Kern palettes: the callouts, one hue for each
// kind (nk-<kind>-head, their title, and nk-<kind>-body, the rest), and the header cells of the tables, at the
// choice of the writer of a note (nk-thead-<hue>). Matt.
//
// Folio (choice of the user, 2026-12-23, boards fonds-folio-*.png, "gouache"): the pigments of Flexoki, dense and
// opaque, each as deep as the text on it allows (deepest), under the texture of scripts/gouache.mjs; the titles and
// the headings in the black of the ink, or in the white of the paper (nk-tint-tx). Kern: one lightness and one
// chroma for all the hues (TINTS), but the yellow and one green (TINTS_APART): since 2026-12-29 (choice of the user, on a
// board), no kind stands out from the others by accident; before, yellow and green as in Folio, below.
// Yellow and green apart, in Folio, and in Kern until 2026-12-29 (LIVELY; "washed out", request of the user, the same day): at the lightness
// of the other hues, a yellow is beige and an olive green is grey. A true yellow and a leaf green, or an emerald
// in Kern, as deep as the text allows. The brown of the dark mode is the only yellow that a light text can stand on
// (kept as it is, choice of the user: no solid yellow with a dark text). Then, still the same day, blue and red
// in light mode, a little stronger, and the green of Folio: they go down to the levels STRONG.
// Lines of a tinted table (nk-thead-<hue>-line): the tint itself, muted in light mode, much darker in dark mode,
// instead of the grey of the other lines (request of the user, the same day).
//
// Callouts (choice of the user among 4 versions, 2026-12-23, boards C:\transit\unification-tw\callouts-*.png):
// always a full ground, in light and dark mode and in both themes, the title deeper than the rest. Since
// 2026-12-27 (choice of the user, on boards) the badges, the status of a plugin and the panels out of the flow take the
// same roles: head (with nk-tint-tx and icon) for the small ones, body for the panels. Refused: the paper as ground in
// light mode (the version before), one tone for all, the title alone, a title of solid ink.
// Header cells (same day, boards entetes-et-callouts-*.png): livelier than the first ones (OKLCH 0.968 0.018 and
// 0.278 0.026, "too faint"), but behind the callouts: one step up in light mode, two in dark mode.

import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { inGamut, rad, toHex, toOklch } from "./effects.mjs";
import { VEIL } from "./gouache.mjs";

export const KIND_HUES = { info: "blue", success: "green", warning: "yellow", danger: "red", abstract: "cyan", tip: "orange", question: "purple", example: "magenta" };

const TINTS = {
	light: { head: [0.872, 0.075], body: [0.95, 0.028], thead: [0.93, 0.04] },
	dark: { head: [0.385, 0.08], body: [0.28, 0.032], thead: [0.312, 0.055] },
};
// At the lightness of the others, a yellow is beige, and the title of the green sinks in the dark mode
const TINTS_APART = {
	light: { yellow: { head: [0.9, 0.105], body: [0.957, 0.045], thead: [0.938, 0.066] } },
	dark: { yellow: { head: [0.42, 0.08], body: [0.288, 0.036], thead: [0.325, 0.056] }, green: { head: [0.4, 0.076] } },
};

// Folio: [OKLCH hue in degrees, chroma of the title, of the text, of a header cell]
const LIVELY = {
	light: { yellow: [90, 0.155, 0.085, 0.1], green: [134, 0.155, 0.085, 0.08], blue: [238, 0.12, 0.07], red: [26, 0.14, 0.08] },
	dark: { yellow: [80, 0.13, 0.07, 0.075], green: [140, 0.13, 0.06, 0.07] },
};
const PARTS = ["head", "body", "thead"];
// Lc of the title (bold, 7:1 kept) and of the links in the text (4.5:1 kept; 62 as in the panels of the dark mode)
// on the grounds made stronger in light mode; 75 and 65 on the others
const STRONG = { title: 70, links: 62 };
const isStrong = (mode, hue) => mode === "light" && (hue === "blue" || hue === "red" || hue === "green");
// The grain of the paper that shows through the gouache (styles/tiddlers-grain): its strongest shade in light mode,
// its strongest light in dark mode (scripts/grain.mjs)
const PAPER = { light: 0.0118, dark: 0.014 };
// Steps of Flexoki the gouache starts from
const PIGMENTS = { light: { head: "200", body: "100", thead: "150" }, dark: { head: "700", body: "850", thead: "800" } };

// The deepest tone of a hue, from lightness L, that its text and its links can stand on. env: the palette (title,
// text, links: colours; levels: Lc of the text and of a header cell, ratio of the links; veil: over the tone)
function deepest(mode, part, [L, C, h], env) {
	const dark = mode === "dark";
	const passes = (colour) => {
		const ground = env.veil ? over({ ...parse(dark ? "#FFFFFF" : "#000000"), a: env.veil }, parse(colour)) : parse(colour);
		const on = (text, r, lc) => ratio(parse(text), ground) >= r && Math.abs(apca(parse(text), ground)) >= lc;
		return on(part === "body" ? env.text : env.title, 7, { head: env.strong ? STRONG.title : 75, body: env.levels.body, thead: env.levels.thead }[part])
			&& (part === "head" || env.links.every((l) => on(l, dark ? env.levels.link : 4.5, part === "body" && !dark ? (env.strong ? STRONG.links : 65) : 60)));
	};
	for (; L > 0 && L < 1; L += dark ? -0.002 : 0.002) {
		const colour = inGamut(L, C, h);
		if (passes(colour)) return colour;
	}
	throw new Error(`${mode}: no ${part} of hue ${h} carries its text`);
}
const lively = (mode, hue, part, env) => {
	const spec = LIVELY[mode][hue];
	if (!spec?.[1 + PARTS.indexOf(part)]) return undefined;
	// in dark mode, the text stays well under its title, although it could be as light
	return deepest(mode, part, [mode === "dark" ? { head: 0.55, body: 0.29, thead: 0.33 }[part] : 0.6, spec[1 + PARTS.indexOf(part)], rad(spec[0])], { ...env, strong: isStrong(mode, hue) });
};
const keys = (tone, hues) => [
	...Object.entries({ ...KIND_HUES, note: "grey" }).flatMap(([kind, hue]) => ["head", "body"].map((part) => `nk-${kind}-${part}: ${tone(part, hue, kind)}`)),
	...hues.filter((h) => h !== "grey").flatMap((h) => {
		const colour = tone("thead", h), [L, C, angle] = toOklch(colour);
		return [`nk-thead-${h}: ${colour}`, `nk-thead-${h}-line: ${L > 0.5 ? inGamut(L - 0.13, C * 0.9, angle) : inGamut(L - 0.13, C * 0.8, angle)}`];
	}),
];

// Folio. flexoki: its colours; env: see deepest
export function gouacheTints(mode, flexoki, env) {
	env = { ...env, veil: PAPER[mode] + (mode === "dark" ? VEIL : 0) };
	return [`nk-tint-tx: ${env.title}`, ...keys((part, hue) => lively(mode, hue, part, env)
		?? deepest(mode, part, toOklch(flexoki[hue === "grey" ? "base" : hue][PIGMENTS[mode][part]]), env), Object.keys(KERN_HUES))];
}

// Headings of the code blocks of TW-Components in Folio (requests of the user, 2026-12-23): the grey by default, "still
// a little pale" at the base 300 with ink on it, and between that grey and the base 700 no text reaches Lc 60; the hues,
// those of the headings of tables, at the choice of the writer of a note. Deep in both modes with a light text, as the
// title bar of a terminal, which tells them from the pale headings of tables: steps 700 of Flexoki in light mode, 800 in
// dark mode, less where the text asks for it. The grey of the dark mode, too light at 800 (user, 2026-12-23): 900. The gouache only darkens them (styles/tiddlers-grain).
// nk-code-<hue>-bar: the bar of the marked lines (request of the user, 2026-12-23), 3:1 on their ground: the tone of the
// heading, too dark to be seen on the code in dark mode, so the step 400 there.
export function codeTints(mode, flexoki, title) {
	const dark = mode === "dark";
	const tone = (hue) => {
		const spec = LIVELY.dark[hue];
		return deepest("dark", "head", spec ? [dark ? 0.33 : 0.5, spec[dark ? 3 : 1], rad(spec[0])] : toOklch(flexoki[hue][!dark ? "700" : hue === "base" ? "900" : "800"]), { title, levels: {}, links: [], veil: PAPER.dark });
	};
	return [`nk-code-head: ${tone("base")}`, `nk-code-head-tx: ${title}`, ...CODE_HUES.flatMap((hue) => [`nk-code-${hue}: ${tone(hue)}`, `nk-code-${hue}-bar: ${dark ? flexoki[hue]["400"] : tone(hue)}`])];
}
// Text selected with the mouse, inverted (choice of the user, 2026-12-29, on a board; pale grounds under the colours of
// the text before, lost on the callouts): on a light ground, a deep colour of the family under light text, on a dark
// ground, a light one under dark text.
// Inline code, a step further from the text (-code). In a callout: its own colour (styles/typography of Theme Base).
export function selectionLines(mode, { deep, paper, pale, ink }) {
	const step = (colour, pole) => toHex(over({ ...parse(colour), a: 0.72 }, parse(pole)));
	const [ground, text, pole] = mode === "dark" ? [pale, ink, paper] : [deep, paper, ink];
	return [
		// Share of the colour of a callout in its selection, the rest from the text: as much as Lc 75 allows
		`nk-selection-tone: ${mode === "dark" ? 68 : 92}%`,
		`nk-selection-bg: ${ground}`, `nk-selection-tx: ${text}`, `nk-selection-code: ${step(ground, pole)}`,
	];
}

// thead-strong: the ordinary table, with no tint, but stronger, in the greys of the palette: darker in light mode, lighter in
// dark mode (choice of the user, 2026-12-29; it replaces thead-dark and thead-light, one of which always faded).
// OKLCH lightness of the header, the rows (-row) and the total (-foot); the ordinary table is at about 0.90, 0.975 and 0.945
// in light mode, 0.32, 0.25 and 0.28 in dark mode. The header stands out most, then the total, as there.
const TABLE_GREYS = { light: [0.845, 0.905, 0.875], dark: [0.415, 0.335, 0.37] };
// A grey of the scale at this lightness, between its two nearest steps
function greyAt(greys, L) {
	const steps = Object.values(greys).map((colour) => [toOklch(colour)[0], colour]).sort((a, b) => a[0] - b[0]);
	const above = steps.findIndex(([l]) => l >= L);
	if (above < 0) return steps.at(-1)[1];
	if (above === 0) return steps[0][1];
	const [[l0, c0], [l1, c1]] = [steps[above - 1], steps[above]];
	return toHex(over({ ...parse(c1), a: (L - l0) / (l1 - l0) }, parse(c0)));
}
// The panels at the sides of the tiddlers in nikorion Layout (sidebar, overview): a veil over the page, which shows through
// with its grain, 5% of the text (choice of the user, 2026-12-30, on a board; 9% refused, some text fell under 7:1).
// With a palette that lacks the key, the same 5% in src/layout/styles/styles.tid
export const sideShade = (tx, share = 0.05) => { const { r, g, b } = parse(tx); return `rgba(${r}, ${g}, ${b}, ${share})`; };

// greys: the scale of the family; ink: the text, its darkest or lightest one, for the ordinary text is short of Lc 75
export const strongTableLines = (mode, greys, ink) => [
	...["", "-row", "-foot"].map((part, i) => `nk-thead-strong${part}: ${greyAt(greys, TABLE_GREYS[mode][i])}`),
	`nk-thead-strong-tx: ${ink}`,
];

// The links on the rows (nk-thead-strong-link…) and on the total (nk-thead-strong-foot-link…) of that table: those of the
// tinted grounds, pushed away from its greys, their hue kept, until 7:1 and Lc 75; 0.3 and 2 more in light mode, which the
// grain of the paper takes. Nearly black on the total in light mode (choice of the user, 2026-12-30, on a board). In dark
// mode, one tone for both. linkOf: the colour of a role; Folio and Gamut
export function strongLinkLines(mode, tints, linkOf) {
	const tone = new Map(tints.map((l) => l.split(": "))), dark = mode === "dark", [min, lc] = dark ? [7, 75] : [7.3, 77];
	return ["row", "foot"].flatMap((part) => ["link", "link-ext", "link-visited"].map((link) => {
		const ground = parse(tone.get(`nk-thead-strong-${dark ? "foot" : part}`));
		let colour = linkOf(`highlight-${link}`);
		const [L, C, h] = toOklch(colour), away = dark ? 0.002 : -0.002;
		for (let l = L + away; ratio(parse(colour), ground) < min || Math.abs(apca(parse(colour), ground)) < lc; l += away) {
			if (l <= 0 || l >= 1) throw new Error(`${mode}: no ${link} passes on nk-thead-strong-${part}`);
			colour = inGamut(l, C, h);
		}
		return `nk-thead-strong-${part === "foot" ? "foot-" : ""}${link}: ${colour}`;
	}));
}

export const CODE_HUES = ["blue", "cyan", "green", "yellow", "red", "orange", "purple", "magenta"];

// Kern. title: the colour of the text of the titles and of the header cells
export function kindTints(mode, title) {
	return [`nk-tint-tx: ${title}`, ...keys((part, hue) => {
		const [L, C] = TINTS_APART[mode][hue]?.[part] ?? TINTS[mode][part];
		return hue === "grey" ? inGamut(L, C * (mode === "dark" ? 0.38 : 0.3), rad(KERN_GREY[mode])) : inGamut(L, C, KERN_HUES[hue]);
	}, Object.keys(KERN_HUES))];
}

// The icon of each kind (nk-<kind>-icon), on its title, its text and its panels: 60% of its line and 40% of the text of
// the titles, then pushed away from the title, its hue kept, until Lc 60 (choice of the user, 2026-12-27; Lc 45 before).
// tints: the lines made above; lineOf: the colour of the line of a kind
export function kindIcons(mode, tints, lineOf, lc = 60) {
	const tone = new Map(tints.map((l) => l.split(": "))), away = mode === "dark" ? 0.002 : -0.002;
	return [...Object.keys(KIND_HUES), "note"].map((kind) => {
		const head = parse(tone.get(`nk-${kind}-head`));
		let colour = toHex(over({ ...parse(lineOf(kind)), a: 0.6 }, parse(tone.get("nk-tint-tx"))));
		const [L, C, h] = toOklch(colour);
		for (let l = L + away; Math.abs(apca(parse(colour), head)) < lc; l += away) {
			if (l <= 0 || l >= 1) throw new Error(`${mode}: no icon of ${kind} passes on its title`);
			colour = inGamut(l, C, h);
		}
		return `nk-${kind}-icon: ${colour}`;
	});
}

// The colours of Kern: OKLCH hue (degrees) and chroma, the only place of them; the hue of its greys, icy blue by day and
// night blue in the dark tones (scripts/kern-palettes.mjs)
export const KERN_COLOURS = {
	red: [14, 0.16], orange: [52, 0.12], yellow: [92, 0.12], green: [165, 0.11],
	cyan: [215, 0.1], blue: [245, 0.14], purple: [288, 0.135], magenta: [340, 0.135],
};
export const KERN_GREY = { light: 240, dark: 256 };
// Their hues in radians, and the line of each kind (strip of the callouts and of the panels), which Folio
// has among its roles
export const KERN_HUES = Object.fromEntries([...Object.entries(KERN_COLOURS).map(([k, [h]]) => [k, rad(h)]), ["grey", rad(KERN_GREY.light)]]);
export const kernLines = (mode) => Object.entries({ ...KIND_HUES, note: "grey" }).map(([kind, hue]) => {
	// the yellow of the light mode lighter: at 0.5 it is a brown, too strong beside its ground (user, 2026-12-23). Both a
	// little deeper since 2026-12-27, for the icon to reach Lc 60 on the title
	const [L, C] = mode === "dark" ? [0.79, 0.1] : [hue === "yellow" ? 0.55 : 0.46, 0.13];
	return `nk-${kind}-line: ${inGamut(L, kind === "note" ? C * 0.2 : C, KERN_HUES[hue])}`;
});

// Contrast pairs, for scripts/palettes.mjs. lc: levels of the family for the text of a callout, the text of a header
// cell, and the ratio of a link in dark mode; title: the key of the text of the titles and of the header cells
export const kindPairs = ({ body, thead, link, title = "foreground" }) => {
	const LINKS = ["tiddler-link-foreground", "external-link-foreground", "external-link-foreground-visited"];
	return [
		...[...Object.keys(KIND_HUES), "note"].flatMap((k) => [
			[title, `nk-${k}-head`, 7, [STRONG.title, 75]],
			// the icon, on a title, a badge or a panel; the strip, a border
			[`nk-${k}-icon`, `nk-${k}-head`, 3, 60], [`nk-${k}-icon`, `nk-${k}-body`, 3, 60],
			[`nk-${k}-line`, "background", 3, 15],
			["foreground", `nk-${k}-body`, 7, body],
			...LINKS.map((l) => [l, `nk-${k}-body`, [4.5, link], [STRONG.links, 60]]),
		]),
		// the sign of the modals, on their neutral ground
		["nk-question-icon", "nk-panel-bg", 3, 60], ["nk-question-icon", "background", 3, 60],
		...Object.keys(KERN_HUES).filter((h) => h !== "grey").flatMap((h) => [
			[title, `nk-thead-${h}`, 7, thead],
			...LINKS.map((l) => [l, `nk-thead-${h}`, [4.5, link], 60]),
		]),
	];
};
