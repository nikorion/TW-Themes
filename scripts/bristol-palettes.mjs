// Bristol (Light) and Bristol (Dark), palettes of the nikorion Palettes plugin: the colours of Vanilla, the
// default palette of TiddlyWiki, held to the thresholds of Folio (WCAG and APCA), and their dark twin.
//
//   node scripts/bristol-palettes.mjs     write src/palettes/palettes/bristol-light.tid and -dark.tid
//                                         (then node scripts/palettes.mjs writes bristol-auto.tid)
//
// Choice of the user (2026-12-27, board C:\transit\TW-Themes\palettes-vanilla\planche.html, direction A):
// neutral greys, blue links, midnight blue titles, yellow tags and raspberry code, as in Vanilla. The
// raspberry is kept because it belongs to the identity of Vanilla (user, the same day), although Folio
// gave it up. Refused: greys tinted with blue (B), titles and tags without colour (C).
//
// Organised after Flexoki (Steph Ango), in the same three layers as Folio:
//   1. base colours: 8 hues and a grey, in numbered steps (nk-vanilla-<hue>-<step>), only those in use;
//      a tone found by the script takes the number its lightness has between two steps (nk-vanilla-blue-689);
//   2. roles (nk-<role>), under the same names as in every palette;
//   3. the keys of the Vanilla palette (scripts/palette-keys.mjs, shared with Folio).
// Each text role starts from the colour of Vanilla and only its OKLCH lightness moves, until every pair it
// belongs to reaches its threshold. node scripts/palettes.mjs then confirms the result. Do not edit the
// generated files by hand: change this script and run it again.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { CODE_HUES, KIND_HUES } from "./kinds.mjs";
import { KEYS } from "./palette-keys.mjs";
import { FOLIO_TAGS } from "./tag-colours.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "palettes", "palettes");
const degrees = (hex) => (toOklch(hex)[2] * 180 / Math.PI + 360) % 360;

// ---------- Base colours ----------

// The greys of Vanilla (#f4f4f4 page, #dddddd lines, #bbbbbb, #888888, #666666, #333333 text), then darker ones
const GREY = {
	white: "#FFFFFF", 50: "#F8F8F8", 100: "#F4F4F4", 150: "#ECECEC", 200: "#DDDDDD", 300: "#BBBBBB", 400: "#A8A8A8", 500: "#888888",
	600: "#666666", 700: "#525252", 800: "#3D3D3D", 850: "#333333", 900: "#282828", 950: "#1C1C1C", black: "#0F0F0F",
};
// The hues of Vanilla itself (alert, experimental, tag, download, primary); cyan, purple and magenta, which it
// does not have, in the gaps. Chroma: matt, never electric (the most vivid step)
const HUES = {
	red: [degrees("#DD1144"), 0.165], orange: [degrees("#C07C00"), 0.13], yellow: [degrees("#EECC66"), 0.125], green: [degrees("#34C734"), 0.14],
	cyan: [205, 0.1], blue: [degrees("#5778D8"), 0.145], purple: [300, 0.13], magenta: [345, 0.145],
};
// Steps of Flexoki: OKLCH lightness, and share of the chroma of the hue
const STEPS = {
	50: [0.955, 0.18], 100: [0.905, 0.36], 150: [0.865, 0.52], 200: [0.82, 0.68], 300: [0.72, 0.95], 400: [0.64, 1], 500: [0.57, 0.98],
	600: [0.49, 0.92], 700: [0.42, 0.78], 800: [0.33, 0.55], 850: [0.295, 0.45], 900: [0.26, 0.36], 950: [0.21, 0.22],
};
const SCALES = {
	base: GREY,
	...Object.fromEntries(Object.entries(HUES).map(([hue, [h, c]]) => [hue,
		Object.fromEntries(Object.entries(STEPS).map(([step, [L, share]]) => [step, inGamut(L, c * share, rad(h))]))])),
};
const LIGHTNESS = { base: Object.entries(GREY).map(([s, c]) => [s, toOklch(c)[0]]), hue: Object.entries(STEPS).map(([s, [L]]) => [s, L]) };
const NAVY = degrees("#182955"); // the titles of Vanilla

// Near duplicates: the script finds each tone on its own, and some land a hair apart. The first one gives way to the
// second, which keeps every threshold (the deeper of two texts, the paler of two grounds in light mode; choice of the
// user, 2026-12-27, on a board). Not merged: the ground of the danger badge (red-106, light), the greys of the
// surfaces, the raspberry of the code in light mode.
const MERGED = {
	light: {
		"red-50": "red-44", "base-119": "base-100", "blue-69": "blue-60", "blue-117": "blue-106",
		"blue-675": "blue-689", "blue-671": "blue-686", "red-652": "red-666", "base-700": "base-719", "base-685": "base-719",
		"green-429": "green-456", "yellow-428": "yellow-459",
	},
	dark: {
		"blue-887": "blue-886", "base-908": "base-900", "red-885": "red-909", "green-850": "green-828", "yellow-219": "yellow-221",
		"red-229": "red-227", "base-337": "base-321", "blue-164": "blue-154", "purple-157": "purple-146", "red-157": "red-145",
		"yellow-349": "yellow-336",
	},
};

// ---------- One variant ----------

function build(mode) {
	const dark = mode === "dark", away = dark ? 0.002 : -0.002;
	const by = (light, night) => (dark ? night : light);
	const base = new Map(); // "hue-step" → hex, the base colours in use
	const roles = new Map(); // role → "hue-step"

	const hex = (role) => base.get(roles.get(role));
	const contrast = (text, ground) => [ratio(parse(text), parse(ground)), Math.abs(apca(parse(text), parse(ground)))];
	const passes = (text, pairs) => pairs.every(([ground, r, lc]) => { const [x, y] = contrast(text, ground); return x >= r && y >= lc; });
	const tone = (L, C, hue) => (hue === "base" ? inGamut(L, 0, 0) : inGamut(L, C, rad(typeof hue === "number" ? hue : HUES[hue][0])));
	// The first lightness from L, away from the ground, at which a text passes on every ground
	const text = (L, C, hue, pairs) => {
		for (let l = L; l > 0 && l < 1; l += away) if (passes(tone(l, C, hue), pairs)) return tone(l, C, hue);
		throw new Error(`${mode}: no tone of ${hue} passes`);
	};
	// The strongest ground from L, towards that of the tiddler, on which every text passes
	const ground = (L, C, hue, texts) => {
		for (let l = L; l > 0.1 && l < 1; l -= away) {
			const c = tone(l, C, hue);
			if (texts.every(([t, r, lc]) => passes(t, [[c, r, lc]]))) return c;
		}
		throw new Error(`${mode}: no ground of ${hue} carries its texts`);
	};
	// Names a colour: its step in the scale, else the number of its lightness between two steps, the next free one when
	// another tone has it or when it is that of a step
	const name = (hue, colour) => {
		const step = Object.keys(SCALES[hue]).find((s) => SCALES[hue][s] === colour);
		if (step) { base.set(`${hue}-${step}`, colour); return `${hue}-${step}`; }
		let n = stepNumber(LIGHTNESS[hue === "base" ? "base" : "hue"], toOklch(colour)[0]);
		while (SCALES[hue][n] || (base.has(`${hue}-${n}`) && base.get(`${hue}-${n}`) !== colour)) n++;
		base.set(`${hue}-${n}`, colour);
		return `${hue}-${n}`;
	};
	const set = (role, hue, colour) => roles.set(role, name(hue, SCALES[hue][colour] ?? colour));

	// Grounds and lines
	for (const [role, light, night] of [
		["bg", "white", "950"], ["bg-2", "100", "black"], ["inset", "50", "black"],
		["code-bg", "50", "black"], ["editor-code-bg", "150", "900"], ["surface", "150", "900"], ["surface-2", "200", "850"],
		["ui", "200", "850"], ["ui-2", "200", "800"], ["ui-3", "400", "600"], ["quote-bar", "400", "600"],
		["panel-bg", "white", "900"], ["code-ground", "50", "black"], ["code-mark", "150", "950"],
		["on-accent", "white", "black"], ["backdrop", "black", "black"], ["tab-line", "300", "700"], ["tab-edge", "300", "700"],
	]) set(role, "base", by(light, night));

	// Text. In dark mode, text and links are found on a tinted ground a little lighter than the tiddler: the
	// callouts, panels and selected text then keep them as they are, at the same levels
	const TINT = tone(by(0.966, 0.262), by(0.018, 0.028), "blue");
	const plain = ["bg", "bg-2", "inset", "panel-bg", "editor-code-bg", "code-mark"].map(hex);
	const TX = by(SCALES.base[850], text(0.86, 0, "base", [[hex("bg"), 7, 85], [TINT, 7, 85.5], ...plain.map((b) => [b, 7, 85])]));
	set("tx", "base", TX);
	set("tx-edit", "base", TX);
	set("tx-term", "base", TX);
	set("title", "base", TX);
	set("tx-2", "base", text(0.6, 0, "base", ["bg", "bg-2", "surface", "panel-bg"].map((b) => [hex(b), 7, 60])));
	const states = Object.fromEntries(["red", "blue"].map((h) => [h, tone(by(0.955, 0.25), by(0.026, 0.03), h)]));
	set("tx-muted", "base", text(0.6, 0, "base", [...["bg", "bg-2", "surface", "panel-bg"].map(hex), states.red].map((b) => [b, 4.5, 60])));
	set("icon", "base", text(by(0.6, 0.55), 0, "base", ["bg", "bg-2"].map((b) => [hex(b), 7, 45])));
	set("ui-field", "base", hex("icon"));
	// Titles: the midnight blue of Vanilla as it is, the same hue lit in dark mode
	set("site-title", "blue", by("#182955", text(0.78, 0.075, NAVY, ["bg", "bg-2"].map((b) => [hex(b), 7, 60]))));

	// Links. In light mode (choices of the user, 2026-12-27, on boards), external and visited ones next to the #0000EE
	// and #0000AA of Vanilla, a little softer and more violet; internal ones azure: at 7:1, the #5778D8 of Vanilla
	// darkens to #2E49AB, too close to the external ones. In dark mode, the blue of Vanilla, cyan and purple.
	// The light ones pass on highlighted text too: a theme that does not read nk-highlight-link (Vanilla) leaves them
	// as they are there
	const HIGHLIGHT = by("#FFF3A6", tone(0.355, 0.14, 98));
	const LINKS = { "link": ["blue", 0.115, HUES.blue[0], by("#125197")], "link-ext": [by("blue", "cyan"), 0.095, 232, by("#1A2BD0")], "link-visited": [by("blue", "purple"), 0.1, HUES.purple[0], by("#37189B")] };
	const link = ([, C, h, fixed], L, on, deepen = false) => {
		const pairs = on.map((b) => [b, 7, 75]);
		if (!fixed) return text(L, C, h, pairs);
		if (passes(fixed, pairs)) return fixed;
		if (!deepen) throw new Error(`${mode}: ${fixed} fails as a link`);
		const [l, c, hue] = toOklch(fixed);
		return text(l, c, (hue * 180) / Math.PI, pairs);
	};
	for (const [role, tone] of Object.entries(LINKS)) {
		set(role, tone[0], link(tone, by(0.6, 0.66), [TINT, ...by([HIGHLIGHT], []), ...["bg", "bg-2", "inset", "panel-bg"].map(hex)]));
	}
	const links = Object.keys(LINKS).map(hex);
	const carries = (lc = 85) => [[TX, 7, lc], ...links.map((l) => [l, 7, 75])];

	// Tinted grounds: pale in light mode, deep in dark mode, always with the text and the links of the tiddler
	const tint = (hue, L, C, lc) => ground(L, C, hue, carries(lc));
	const KINDS = { ...KIND_HUES, note: "base" };
	for (const [kind, hue] of Object.entries(KINDS)) {
		set(`${kind}-bg`, hue, tint(hue, by(0.95, 0.27), by(0.022, 0.032)));
		set(`${kind}-line`, hue, text(by(0.62, 0.66), by(0.15, 0.11), hue, [[hex(`${kind}-bg`), 3, 45], [hex("bg"), 3, 45], [hex("panel-bg"), 3, 45]]));
	}
	set("alert-bg", "red", states.red);
	set("message-bg", "blue", tint("blue", by(0.95, 0.27), by(0.022, 0.03)));
	set("footnote-bg", "blue", hex("message-bg"));
	// Highlighted text: a soft yellow under the black of Vanilla (choice of the user, 2026-12-27, on a board: the
	// #FFFF00 of Vanilla was too strong, #FFF3CF too pale). In dark mode, white on the deepest yellow that still reads as one;
	// the links on it are lightened below
	set("highlight-bg", "yellow", HIGHLIGHT);
	set("highlight-tx", "base", by("#000000", "white"));
	set("selection-bg", "blue", tint("blue", by(0.9, 0.27), by(0.05, 0.07)));
	set("insert-bg", "green", by(tone(0.93, 0.07, "green"), tone(0.31, 0.06, "green")));
	set("delete-bg", "red", by(tone(0.92, 0.05, "red"), tone(0.31, 0.07, "red")));
	set("button-bg", "blue", by(tone(0.945, 0.022, "blue"), tone(0.31, 0.03, "blue")));

	// Callouts (their title, then the rest) and tinted header cells of the tables, plugin TW-Components
	const TITLE = by(SCALES.base.black, SCALES.base.white);
	const head = (hue, L, C) => ground(L, C, hue, [[TITLE, 7, 75]]);
	const share = (hue, C) => (hue === "base" ? 0 : C);
	const tints = [`nk-tint-tx: ${TITLE}`,
		...Object.entries(KINDS).flatMap(([kind, hue]) => [
			`nk-${kind}-head: ${head(hue, by(0.9, 0.37), share(hue, by(0.07, 0.075)))}`,
			`nk-${kind}-body: ${tint(hue, by(0.965, 0.27), share(hue, by(0.02, 0.03)))}`,
		]),
		...CODE_HUES.flatMap((hue) => {
			const cell = ground(by(0.94, 0.31), by(0.035, 0.055), hue, [[TITLE, 7, 85], ...links.map((l) => [l, 7, 75])]);
			const [L, C, h] = toOklch(cell);
			return [`nk-thead-${hue}: ${cell}`, `nk-thead-${hue}-line: ${inGamut(L - by(0.13, -0.1), C, h)}`];
		})];
	const grounds = tints.filter((l) => /-(body|thead-\w+):|^nk-thead-\w+:/.test(l)).map((l) => l.split(": ")[1]);
	// The same links on a tinted ground, a little deeper in light mode where it needs it
	for (const [role, tone] of Object.entries(LINKS)) {
		const on = [...grounds, ...["bg-2", "surface", "alert-bg", "message-bg", "footnote-bg", "selection-bg", "highlight-bg"].map(hex)];
		set(`highlight-${role}`, tone[0], link(tone, toOklch(hex(role))[0], on, true));
	}

	// Code within the text: the raspberry of Vanilla, on its own ground and on the tinted ones (not on highlighted
	// text: the code keeps its own opaque ground there)
	set("code-tx", "red", text(by(0.56, 0.7), by(0.18, 0.105), "red", [...grounds, ...["code-bg", "bg", "surface"].map(hex)].map((b) => [b, 7, 75])));

	// Tags: the yellow of Vanilla, under a dark ink in both modes (white on it, in Vanilla, is at 1.6:1)
	set("tag-bg", "yellow", by("#EECC66", tone(0.8, 0.105, "yellow")));
	set("tag-tx", "base", by("950", "black"));

	// Syntax highlighting: one hue for each kind of token, as in Flexoki
	const code = ["inset", "code-ground"].map((b) => [hex(b), 7, 75]);
	set("hl-comment", "base", text(0.6, 0, "base", ["inset", "code-mark"].map((b) => [hex(b), 7, 60])));
	set("hl-punct", "base", text(0.6, 0, "base", code));
	for (const [token, hue] of Object.entries({ keyword: "purple", string: "green", number: "orange", function: "blue", constant: "yellow", variable: "cyan", invalid: "red", feature: "magenta" })) {
		set(`hl-${token}`, hue, text(by(0.58, 0.66), HUES[hue][1] * by(0.95, 0.72), hue, code.concat([[hex("code-mark"), 7, 75]])));
	}
	// Selection in the CodeMirror editor, behind the colours of the code, themselves mixed with black or white
	const mixed = (c) => toHex(over({ ...parse(c), a: 0.6 }, parse(TITLE)));
	const tokens = [...roles.keys()].filter((r) => r.startsWith("hl-") && r !== "hl-comment").map((r) => [mixed(hex(r)), 7, 75]);
	set("editor-selection-bg", "blue", ground(by(0.87, 0.4), by(0.07, 0.09), "blue", [...tokens, [mixed(hex("hl-comment")), 7, 60], [TX, 7, 60]]));
	set("editor-match-bg", "blue", toHex(over({ ...parse(hex("editor-selection-bg")), a: 0.5 }, parse(hex("inset")))));

	// States
	const small = (hue, on, r, lc) => text(by(0.6, 0.66), HUES[hue][1], hue, on.map((b) => [hex(b), r, lc]));
	set("danger", "red", small("red", ["bg", "panel-bg", "alert-bg"], 7, 60));
	set("alert-tx", "red", small("red", ["alert-bg", "danger-bg"], 7, 60));
	set("info", "blue", small("blue", ["bg", "message-bg"], 7, 60));
	set("warning", "yellow", small("yellow", ["bg"], 3, 45));
	set("success", "green", small("green", ["bg"], 3, 45));
	set("warning-tx", "yellow", small("yellow", ["bg"], 4.5, 60));
	set("success-tx", "green", small("green", ["bg"], 4.5, 60));
	set("download-bg", "green", small("green", ["on-accent"].map(() => "bg"), 4.5, 60));
	for (const [kind, hue] of [["info", "blue"], ["warning", "yellow"], ["danger", "red"]]) {
		set(`${kind}-badge`, hue, by(tone(0.9, 0.06, hue), tone(0.8, 0.1, hue)));
		set(`${kind}-badge-tx`, "base", by("900", "black"));
	}

	// Heading of the code blocks of TW-Components: pale in light mode, unlike Folio, to stay light on the page
	const bar = (hue) => text(0.6, HUES[hue][1], hue, [[hex("code-mark"), 3, 0]]);
	const blocks = [
		// The main tab of the sidebar that is shown, brighter than the others: the ground of the tiddlers in light
		// mode, a lighter grey in dark mode. In both: a key of one mode only is empty in the Auto palette in the
		// other mode, and an empty variable switches off the fallback of the stylesheets.
		...by(["nk-sidebar-tab-on: <<colour nk-bg>>"], ["nk-sidebar-tab-on: #474747"]),
		`nk-inline-code-edge: ${SCALES.base[by("200", "800")]}`, `nk-callout-band: ${by("100%", "70%")}`,
		`nk-code-head: ${SCALES.base[by("150", "900")]}`, `nk-code-head-tx: ${by(SCALES.base[900], SCALES.base.white)}`,
		...CODE_HUES.flatMap((hue) => [`nk-code-${hue}: ${ground(by(0.915, 0.34), by(0.05, 0.065), hue, [[by(SCALES.base[900], SCALES.base.white), 7, 75]])}`, `nk-code-${hue}-bar: ${bar(hue)}`]),
		"nk-code-edge: 100%", `nk-code-line: ${SCALES.base[by("200", "800")]}`,
		`nk-code-mark-ink: ${by("25%", "10%")}`, `nk-code-mark-tone: ${by("#000000", "#FFFFFF")}`,
		`nk-code-tab: ${by("#0000001F", "#FFFFFF1C")}`, `nk-code-hover: ${by("#00000012", "#FFFFFF0F")}`, `nk-code-sheen: ${by("#FFFFFF80", "#FFFFFF1F")}`,
	];

	// Effects of Kern, which works with any palette (scripts/effects.mjs)
	const effects = effectTones(mode, { bg: hex("bg"), page: hex("bg-2") });
	const holo = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta"].map((h, i) => {
		const paper = parse(hex("bg")), accent = parse(SCALES[h][600]);
		return `nk-holo-${i + 1}: ${dark ? SCALES[h][300] : toHex(Object.fromEntries(["r", "g", "b"].map((k) => [k, Math.max(0, paper[k] - accent[k])])))}`;
	});
	// Shadows and edges: neutral, lighter than those of Folio, whose tiddlers are sheets of paper
	const shades = [
		"nk-glow: transparent", "nk-tab-glow: transparent",
		`nk-lift: ${by("#0000001F", "transparent")}`, `nk-control-shade: ${by("#0000001F", "#00000080")}`,
		`nk-tab-content-shade: ${by("#0000001F", "transparent")}`, `nk-tab-content-shade-wide: ${by("transparent", "#00000080")}`,
		`nk-button-shade: ${by("#00000029", "#000000B3")}`, `nk-tiddler-shade: ${by("#0000001F", "#00000099")}`,
		`nk-tiddler-shade-near: ${by("#00000033", "#0000005C")}`, `nk-tiddler-shade-far: ${by("#0000001A", "#0000004D")}`, `nk-tiddler-shade-deep: ${by("transparent", "#000000D9")}`,
		"nk-tiddler-edge: transparent", `nk-field-shade: ${by("#0000001F", "#000000")}`, `nk-field-lip: ${by("transparent", "#FFFFFF1A")}`,
		`nk-tab-shade: ${by("#0000001A", "#00000052")}`, `nk-title-rule: ${hex("ui-2")}`,
	];
	const status = [
		`nk-stability-tx: ${SCALES.base[by("white", "black")]}`,
		...Object.entries({ stable: "green", experimental: "orange", deprecated: "red", legacy: "blue" }).map(([key, hue]) => {
			let L = by(0.6, 0.74); // darker until the white text passes, lighter until the black one does
			const passed = () => passes(SCALES.base[by("white", "black")], [[tone(L, HUES[hue][1], hue), by(4.5, 7), by(75, 50)]]);
			while (!passed()) L += away;
			return `nk-stability-${key}: ${tone(L, HUES[hue][1], hue)}`;
		}),
	];
	// Colours of the tags: those of Folio, with the ink of this palette, and a greener yellow: the default tag
	// is yellow here, and the two must be told apart (MIN_GAP, scripts/tag-colours.mjs)
	const tags = Object.entries({ ...FOLIO_TAGS[mode], "nk-tag-yellow": by(tone(0.76, 0.09, 104), tone(0.82, 0.14, 113)), "nk-tag-ink": hex("tag-tx") }).map(([k, v]) => `${k}: ${v}`);

	// The keys of Vanilla
	const value = (v) => {
		if (v.startsWith("=")) return `<<colour ${v.slice(1)}>>`;
		if (roles.has(v)) return `<<colour nk-${v}>>`;
		const step = /^(\w+)-L(\w+)-D(\w+)$/.exec(v);
		return step ? `<<colour nk-vanilla-${name(step[1], SCALES[step[1]][by(step[2], step[3])])}>>` : v;
	};
	const keys = Object.entries({ ...KEYS, "code-border": "ui-2", "code-foreground": "code-tx" }).map(([k, v]) => `${k}: ${value(v)}`);
	const selectionTx = name("base", SCALES.base[by("black", "white")]);

	// The near duplicates, once every colour has its name; a name that changed is an error, not a merge silently lost
	const merged = MERGED[mode];
	for (const [gone, kept] of Object.entries(merged)) {
		if (!base.has(gone) || !base.has(kept)) throw new Error(`${mode}: no ${base.has(gone) ? kept : gone} to merge (MERGED)`);
		base.delete(gone);
	}
	const follow = (line) => line.replace(/<<colour nk-vanilla-([\w-]+)>>/, (all, k) => (merged[k] ? `<<colour nk-vanilla-${merged[k]}>>` : all));

	const order = (k) => { const [h, s] = k.split("-"); return Object.keys(SCALES).indexOf(h) * 2000 + ({ white: 0, black: 975 }[s] ?? Number(s)); };
	return [
		`title: $:/palettes/nikorion/bristol-${mode}`,
		`name: ${by("Bristol (Light)", "Bristol (Dark)")}`,
		// French: src/palettes/language/fr-FR/descriptions.multids
		`description: ${by("Smooth white card, blue ink", "Smooth black card, blue ink")}, after Vanilla. Maximum readability (contrast AAA, Lc 85+).`,
		"credit: After the Vanilla palette of TiddlyWiki (BSD licence); generated by scripts/bristol-palettes.mjs",
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...base.keys()].sort((a, b) => order(a) - order(b)).map((k) => `nk-vanilla-${k}: ${base.get(k)}`),
		"",
		...[...roles].map(([role, k]) => `nk-${role}: <<colour nk-vanilla-${k}>>`),
		...tints, ...blocks, ...effects.gloss, ...holo,
		`nk-editor-bold: ${by(700, 500)}`, `nk-editor-selection-tx: <<colour nk-vanilla-${selectionTx}>>`,
		...effects.chrome, ...shades, ...status, ...effects.headings, ...effects.frame, ...effects.siteTitle, ...tags,
		"",
		...keys,
	].map(follow).join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `bristol-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/palettes/palettes/bristol-${mode}.tid`);
}
