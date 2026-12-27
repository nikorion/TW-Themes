// Tints read by the plugin TW-Components, for the Folio and the Kern palettes: the callouts, one hue for each
// kind (nk-<kind>-head, their title, and nk-<kind>-body, the rest), and the header cells of the tables, at the
// choice of the writer of a note (nk-thead-<hue>). Matt.
//
// Folio (choice of the user, 2026-12-23, boards fonds-folio-*.png, "gouache"): the pigments of Flexoki, dense and
// opaque, each as deep as the text on it allows (deepest), under the texture of scripts/gouache.mjs; the titles and
// the headings in the black of the ink, or in the white of the paper (nk-tint-tx). Kern: one lightness and one
// chroma for all the hues (TINTS).
// Yellow and green apart, in both themes (LIVELY; "washed out", request of the user, the same day): at the lightness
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
	light: { head: [0.885, 0.08], body: [0.955, 0.026], thead: [0.945, 0.036] },
	dark: { head: [0.36, 0.085], body: [0.262, 0.03], thead: [0.297, 0.065] },
};

// [OKLCH hue in degrees, chroma of the title, of the text, of a header cell]
const LIVELY = {
	folio: {
		light: { yellow: [90, 0.155, 0.085, 0.1], green: [134, 0.155, 0.085, 0.08], blue: [238, 0.12, 0.07], red: [26, 0.14, 0.08] },
		dark: { yellow: [80, 0.13, 0.07, 0.075], green: [140, 0.13, 0.06, 0.07] },
	},
	kern: {
		light: { yellow: [88, 0.15, 0.08, 0.075], green: [155, 0.13, 0.06, 0.06], blue: [248, 0.12, 0.07], red: [17, 0.14, 0.08] },
		dark: { yellow: [80, 0.13, 0.06, 0.075], green: [155, 0.12, 0.045, 0.065] },
	},
};
const PARTS = ["head", "body", "thead"];
// Lc of the title (bold, 7:1 kept) and of the links in the text (4.5:1 kept; 62 as in the panels of the dark mode)
// on the grounds made stronger in light mode; 75 and 65 on the others
const STRONG = { title: 70, links: 62 };
const isStrong = (theme, mode, hue) => mode === "light" && (hue === "blue" || hue === "red" || (hue === "green" && theme === "folio"));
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
const lively = (theme, mode, hue, part, env) => {
	const spec = LIVELY[theme][mode][hue];
	if (!spec?.[1 + PARTS.indexOf(part)]) return undefined;
	// in dark mode, the text stays well under its title, although it could be as light
	return deepest(mode, part, [mode === "dark" ? { head: 0.55, body: 0.29, thead: 0.33 }[part] : 0.6, spec[1 + PARTS.indexOf(part)], rad(spec[0])], { ...env, strong: isStrong(theme, mode, hue) });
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
	return [`nk-tint-tx: ${env.title}`, ...keys((part, hue) => lively("folio", mode, hue, part, env)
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
		const spec = LIVELY.folio.dark[hue];
		return deepest("dark", "head", spec ? [dark ? 0.33 : 0.5, spec[dark ? 3 : 1], rad(spec[0])] : toOklch(flexoki[hue][!dark ? "700" : hue === "base" ? "900" : "800"]), { title, levels: {}, links: [], veil: PAPER.dark });
	};
	return [`nk-code-head: ${tone("base")}`, `nk-code-head-tx: ${title}`, ...CODE_HUES.flatMap((hue) => [`nk-code-${hue}: ${tone(hue)}`, `nk-code-${hue}-bar: ${dark ? flexoki[hue]["400"] : tone(hue)}`])];
}
export const CODE_HUES = ["blue", "cyan", "green", "yellow", "red", "orange", "purple", "magenta"];

// Kern. hues: the OKLCH hue, in radians, of each colour name, and of "grey" for the kind note; lift: added to
// the lightness, for its tiddlers are lighter (or darker) than those of Folio; env: see deepest
export function kindTints(mode, hues, lift, env) {
	const t = (part, hue, share = 1) => {
		const [L, C] = TINTS[mode][part];
		return inGamut(L + (lift[part] ?? 0), C * share, hues[hue]);
	};
	return [`nk-tint-tx: ${env.title}`, ...keys((part, hue, kind) => lively("kern", mode, hue, part, env)
		?? t(part, hue, part === "thead" ? 1 : kind === "note" ? 0.2 : kind === "danger" ? 1.3 : 1), Object.keys(hues))];
}

// The icon of each kind (nk-<kind>-icon), on its title, its text and its panels: 60% of its line and 40% of the text of
// the titles, then pushed away from the title, its hue kept, until Lc 60 (choice of the user, 2026-12-27; Lc 45 before).
// tints: the lines made above; lineOf: the colour of the line of a kind
export function kindIcons(mode, tints, lineOf) {
	const tone = new Map(tints.map((l) => l.split(": "))), away = mode === "dark" ? 0.002 : -0.002;
	return [...Object.keys(KIND_HUES), "note"].map((kind) => {
		const head = parse(tone.get(`nk-${kind}-head`));
		let colour = toHex(over({ ...parse(lineOf(kind)), a: 0.6 }, parse(tone.get("nk-tint-tx"))));
		const [L, C, h] = toOklch(colour);
		for (let l = L + away; Math.abs(apca(parse(colour), head)) < 60; l += away) {
			if (l <= 0 || l >= 1) throw new Error(`${mode}: no icon of ${kind} passes on its title`);
			colour = inGamut(l, C, h);
		}
		return `nk-${kind}-icon: ${colour}`;
	});
}

// The hues of Kern, and the line of each kind (strip of the callouts and of the panels), which Folio
// has among its roles
export const KERN_HUES = Object.fromEntries(Object.entries({ red: 15, orange: 45, yellow: 80, green: 155, cyan: 200, blue: 245, purple: 295, magenta: 345, grey: 270 }).map(([k, d]) => [k, rad(d)]));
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
