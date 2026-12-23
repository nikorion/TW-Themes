// Tints read by the plugin TW-Components, for the Folio and the Kern palettes: the callouts, one hue for each
// kind (nk-<kind>-head, their title, and nk-<kind>-body, the rest), and the header cells of the tables, at the
// choice of the writer of a note (nk-thead-<hue>). Matt: one lightness and one chroma for all the hues.
//
// Callouts (choice of the user among 4 versions, 2026-12-23, boards C:\transit\unification-tw\callouts-*.png):
// always a full ground, in light and dark mode and in both themes, the title deeper than the rest. The panels
// out of the flow and the badges keep nk-<kind>-bg. Refused: the paper as ground in light mode (the version
// before), one tone for all, the title alone, a title of solid ink.
// Header cells (same day, boards entetes-et-callouts-*.png): livelier than the first ones (OKLCH 0.968 0.018 and
// 0.278 0.026, "too faint"), but behind the callouts: one step up in light mode, two in dark mode.

import { inGamut, rad } from "./effects.mjs";

export const KIND_HUES = { info: "blue", success: "green", warning: "yellow", danger: "red", abstract: "cyan", tip: "orange", question: "purple", example: "magenta" };

const TINTS = {
	light: { head: [0.885, 0.08], body: [0.955, 0.026], thead: [0.945, 0.036] },
	dark: { head: [0.36, 0.085], body: [0.262, 0.03], thead: [0.297, 0.065] },
};

// hues: the OKLCH hue, in radians, of each colour name, and of "grey" for the kind note; lift: added to
// the lightness, for a palette whose tiddlers are lighter (or darker) than those of Folio
export function kindTints(mode, hues, lift = {}) {
	const t = (part, hue, share = 1) => {
		const [L, C] = TINTS[mode][part];
		return inGamut(L + (lift[part] ?? 0), C * share, hues[hue]);
	};
	return [
		...Object.entries({ ...KIND_HUES, note: "grey" }).flatMap(([kind, hue]) => {
			const share = kind === "note" ? 0.2 : kind === "danger" ? 1.3 : 1;
			return [`nk-${kind}-head: ${t("head", hue, share)}`, `nk-${kind}-body: ${t("body", hue, share)}`];
		}),
		...Object.keys(hues).filter((h) => h !== "grey").map((h) => `nk-thead-${h}: ${t("thead", h)}`),
	];
}

// The hues of Kern, and the line of each kind (strip and icon of the callouts, border of the badges), which Folio
// has among its roles
export const KERN_HUES = Object.fromEntries(Object.entries({ red: 15, orange: 45, yellow: 80, green: 155, cyan: 200, blue: 245, purple: 295, magenta: 345, grey: 270 }).map(([k, d]) => [k, rad(d)]));
export const kernLines = (mode) => Object.entries({ ...KIND_HUES, note: "grey" }).map(([kind, hue]) => {
	const [L, C] = mode === "dark" ? [0.79, 0.1] : [0.5, 0.13];
	return `nk-${kind}-line: ${inGamut(L, kind === "note" ? C * 0.2 : C, KERN_HUES[hue])}`;
});

// Contrast pairs, for scripts/palettes.mjs. lc: levels of the family for the text of a callout, the text of a header
// cell, and the ratio of a link in dark mode
export const kindPairs = ({ body, thead, link }) => {
	const LINKS = ["tiddler-link-foreground", "external-link-foreground", "external-link-foreground-visited"];
	return [
		...[...Object.keys(KIND_HUES), "note"].flatMap((k) => [
			["foreground", `nk-${k}-head`, 7, 75],
			// the icon: 60% of the line, 40% of the text (callout.css of TW-Components)
			[`nk-${k}-line~foreground`, `nk-${k}-head`, 3, 45],
			["foreground", `nk-${k}-body`, 7, body],
			...LINKS.map((l) => [l, `nk-${k}-body`, [4.5, link], [65, 60]]),
		]),
		...Object.keys(KERN_HUES).filter((h) => h !== "grey").flatMap((h) => [
			["foreground", `nk-thead-${h}`, 7, thead],
			...LINKS.map((l) => [l, `nk-thead-${h}`, [4.5, link], 60]),
		]),
	];
};
