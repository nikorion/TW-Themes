// Flyleaf (Light) and Flyleaf (Dark), palettes of the nikorion Theme Base plugin: spring and hope. FIRST DRAFT
// (2027-01-02), nothing in it is chosen by the user yet.
// Light mode, a morning after the rain; dark mode, the dusk of a mild evening. In both, greys with a breath of green, the
// deep green of the leaves for what guides, apple blossom for the few accents. Lively and deep, never flashy; the green
// itself is subtle (user, 2027-01-02).
//
//   node scripts/flyleaf-palettes.mjs   write src/theme-base/palettes/flyleaf-light.tid and -dark.tid
//                                       (then node scripts/palettes.mjs writes flyleaf-auto.tid)
//
// Same three layers as the other families: base colours (nk-flyleaf-<hue>-<step>), roles (nk-<role>), keys of Vanilla
// (scripts/palette-keys.mjs). A colour of text starts from the lightness wished for it, and only that lightness moves, until
// every pair it belongs to reaches its threshold; a ground moves the same way until it carries its texts. Do not edit the
// generated files by hand: change SPEC and run the script again.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { STEPS, effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { CODE_HUES, KIND_HUES, kindIcons, selectionLines, sideShade, strongLinkLines, strongTableLines } from "./kinds.mjs";
import { KEYS, PLAIN_ROLES } from "./palette-keys.mjs";
import { DARK_TAGS, FOLIO_TAGS, gap } from "./tag-colours.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "theme-base", "palettes");

// ---------- The choices of the palette ----------

// Every pair is [light, dark]; a colour is [OKLCH lightness, chroma, hue of HUES or degrees], or a hex the user kept as it
// was on the first board (2027-01-02, C:\transit\TW-Themes\flyleaf\premier-jet\), filed under one of the 8 hues
const SPEC = {
	name: "flyleaf",
	title: "Flyleaf",
	description: ["Spring morning after the rain: white leaf, deep leaf green, apple blossom", "Dusk of a mild spring evening: soft grey, deep leaf green, apple blossom"],
	// Hue in degrees and chroma: the 8 hues of every family and no other (user, 2027-01-02). The green is that of the young
	// leaves and the red leans to the apple blossom, so that both come from their scale
	hues: {
		red: [10, 0.16], orange: [52, 0.14], yellow: [88, 0.135], green: [142, 0.11],
		cyan: [200, 0.1], blue: [254, 0.14], purple: [298, 0.14], magenta: [338, 0.135],
	},
	// Hue and chroma of the greys: a very light breath of the same green (user, the same day)
	grey: { light: [142, 0.005], dark: [142, 0.006] },
	page: [0.952, 0.2], // lightness of the page, a grey: the tender green of the first board was too flashy, its dark one too black
	paper: [0.994, 0.25],
	heading: ["#335100", [0.84, 0.062, "green"]],
	// Links to a note, to a site, to a site already seen
	link: ["#165A2C", "#9BDDA8"],
	linkExt: ["#134E94", "#A9D2FE"],
	linkVisited: ["#73336F", "#EEC0E9"],
	accent: ["#D56080", [0.62, 0.135, "red"]], // bar of the quotes, rule under h1
	tab: [[0.54, 0.105, "green"], [0.7, 0.095, "green"]], // what lights the active tab
	endpaper: [[0.56, 0.07, "green"], [0.42, 0.045, "green"]], // the strip along the spine of a tiddler
	tag: ["#CBE4A7", "#3E5223"],
	// Plain buttons: a deep green under a white text; in dark mode, a green close to the night under a pale green text, two
	// dull greens under a white text being refused (user, 2027-01-02). The main action: a light one under a black text
	button: [[0.42, 0.065, "green"], [0.295, 0.05, "green"]],
	primary: [[0.84, 0.07, "green"], [0.83, 0.065, "green"]],
	highlight: ["#F6EC8F", "#E5DA87"], // primrose, under a black text in both modes: a dark yellow is brown
	// Callouts: [lightness, chroma] of the title by hue, denser than on the first board; "all" for the others
	head: [
		{ all: [0.85, 0.1], yellow: [0.9, 0.11], orange: [0.82, 0.125], green: [0.86, 0.08], base: [0.87, 0] },
		{ all: [0.42, 0.11], yellow: [0.47, 0.1], orange: [0.45, 0.115], green: [0.42, 0.08], base: [0.4, 0] },
	],
	body: [{ all: [0.955, 0.03], yellow: [0.962, 0.05], orange: [0.955, 0.035] }, { all: [0.3, 0.045], yellow: [0.31, 0.045] }],
	// Tones of scripts/tag-colours.mjs too close to the default tag, here a tender green
	tags: { light: { "nk-tag-light-green": "#B5EBD3" }, dark: { "nk-tag-light-green": "#1C4F49" } },
};

const SPEC_GAP = 1.1; // CIEDE2000
const { hues: HUES } = SPEC;
const greyOf = (L) => inGamut(L, L > 0.5 ? SPEC.grey.light[1] : SPEC.grey.dark[1], rad(L > 0.5 ? SPEC.grey.light[0] : SPEC.grey.dark[0]));
const GREY_STEPS = { 50: 0.977, 100: 0.96, 150: 0.937, 200: 0.893, 300: 0.8, 400: 0.72, 500: 0.62, 600: 0.52, 700: 0.44, 800: 0.37, 850: 0.335, 900: 0.295, 950: 0.25, black: 0.17 };
const GREY = { white: "#FFFFFF", ...Object.fromEntries(Object.entries(GREY_STEPS).map(([s, L]) => [s, greyOf(L)])) };
const SCALES = {
	base: GREY,
	...Object.fromEntries(Object.entries(HUES).map(([hue, [h, c]]) => [hue, Object.fromEntries(Object.entries(STEPS).map(([step, [L, share]]) => [step, inGamut(L, c * share, rad(h))]))])),
};
const LIGHTNESS = { base: Object.entries(GREY).map(([s, c]) => [s, toOklch(c)[0]]), hue: Object.entries(STEPS).map(([s, [L]]) => [s, L]) };
const VEIL = { light: "#00000007", dark: "#00000040" }; // of the fields over what holds them (nk-relief-ground), as in the other families

// ---------- One variant ----------

function build(mode) {
	const dark = mode === "dark", away = dark ? 0.002 : -0.002;
	const by = (light, night) => (dark ? night : light);
	const spec = (key) => SPEC[key][dark ? 1 : 0];
	const base = new Map(); // "hue-step" → hex, the base colours in use
	const roles = new Map(); // role → "hue-step"

	const hex = (role) => base.get(roles.get(role));
	const passes = (text, pairs) => pairs.every(([ground, r, lc]) => ratio(parse(text), parse(ground)) >= r && Math.abs(apca(parse(text), parse(ground))) >= lc);
	// A colour of SPEC, a hex or [lightness, chroma, hue]
	const colour = (v) => (typeof v === "string" ? v : tone(...v));
	const start = (v) => { if (typeof v !== "string") return v; const [l, c, h] = toOklch(v); return [l, c, (h * 180) / Math.PI]; };
	const angle = (hue) => (typeof hue === "number" ? hue : HUES[hue][0]);
	const tone = (L, C, hue) => (hue === "base" ? greyOf(L) : inGamut(L, C, rad(angle(hue))));
	// The first lightness from L, away from the ground, at which a text passes on every ground
	const text = (from, pairs) => {
		if (typeof from === "string" && passes(from, pairs)) return from;
		const [L, C, hue] = start(from);
		for (let l = L; l > 0 && l < 1; l += away) if (passes(tone(l, C, hue), pairs)) return tone(l, C, hue);
		throw new Error(`${mode}: no tone of ${hue} passes`);
	};
	// The strongest ground from L, towards that of the tiddler, on which every text passes
	const ground = ([L, C, hue], texts) => {
		for (let l = L; l > 0.1 && l < 1; l -= away) {
			const c = tone(l, C, hue);
			if (texts.every(([t, r, lc]) => passes(t, [[c, r, lc]]))) return c;
		}
		throw new Error(`${mode}: no ground of ${hue} carries its texts`);
	};
	const name = (hue, colour) => {
		const step = Object.keys(SCALES[hue]).find((s) => SCALES[hue][s] === colour);
		if (step) { base.set(`${hue}-${step}`, colour); return `${hue}-${step}`; }
		// A hair from a tone in use: that one (scripts/palettes.mjs then checks it in each of its roles)
		const near = [...base].find(([k, c]) => k.startsWith(`${hue}-`) && gap(parse(c), parse(colour)) < SPEC_GAP);
		if (near) return near[0];
		let n = stepNumber(LIGHTNESS[hue === "base" ? "base" : "hue"], toOklch(colour)[0]);
		while (SCALES[hue][n] || (base.has(`${hue}-${n}`) && base.get(`${hue}-${n}`) !== colour)) n++;
		base.set(`${hue}-${n}`, colour);
		return `${hue}-${n}`;
	};
	const set = (role, hue, colour) => roles.set(role, name(hue, SCALES[hue][colour] ?? colour));
	const all = (names, r, lc) => names.map((n) => [n.startsWith("#") ? n : hex(n), r, lc]);

	// Grounds and lines: a leaf of paper on the endpaper of the book
	set("bg", "base", greyOf(spec("paper")));
	set("bg-2", "base", greyOf(spec("page")));
	for (const [role, light, night] of [
		["inset", "50", "black"], ["menu-bg", "white", "black"], ["code-bg", "50", "black"], ["surface", "150", "900"], ["surface-2", "200", "850"],
		["ui", "200", "850"], ["ui-2", "200", "800"], ["ui-3", "400", "600"], ["panel-bg", "white", "900"], ["code-ground", "50", "black"],
		["code-mark", "150", "950"], ["on-accent", "white", "black"], ["backdrop", "black", "black"], ["tab-line", "300", "700"], ["tab-edge", "300", "700"],
	]) set(role, "base", by(light, night));

	// Text, as in Gamut: in dark mode it must also hold on tinted grounds a little lighter than the tiddler
	set("field-bg", "base", dark ? toHex(over(parse(VEIL.dark), parse(hex("bg")))) : hex("inset"));
	const TX = text([by(0.3, 0.87), 0, "base"], all(["bg", "bg-2", "inset", "panel-bg", "surface", "code-mark", tone(by(0.966, 0.27), by(0.018, 0.028), "blue")], 7, 85.5));
	for (const role of ["tx", "tx-term", "code-tx", "search-tx"]) set(role, "base", TX);
	const SIDE = toHex(over(parse(sideShade(TX)), parse(hex("bg-2")))); // the page under the veil of the sidebar
	set("tx-2", "base", text([0.6, 0, "base"], all(["bg", "bg-2", SIDE, "surface", "panel-bg"], 7.2, 60)));
	const states = Object.fromEntries(["red", "blue"].map((h) => [h, tone(by(0.955, 0.25), by(0.026, 0.03), h)]));
	set("tx-muted", "base", text([0.6, 0, "base"], all(by(["bg"], ["bg", "bg-2"]), 7, 60)));
	set("tx-muted-2", "base", text([0.6, 0, "base"], all(["bg-2", SIDE, "field-bg", states.red, states.blue], 7, 60)));
	set("tx-muted-strong", "base", text([0.6, 0, "base"], all(["surface", "surface-2", "panel-bg", states.red, states.blue], 7, 60)));
	const LINE = text([0.6, 0, "base"], all(["bg", "bg-2"], 7, by(60, 45)));
	set("icon", "base", by(LINE, hex("tx-muted")));
	set("untagged", "base", by(hex("surface-2"), hex("icon")));
	set("ui-field", "base", LINE);
	// Titles in the green of a young leaf, at 7:1 although 4.5:1 is enough for them
	for (const role of ["title", "site-title"]) set(role, "green", text(spec("heading"), all(["bg", "bg-2", SIDE], 7, 60)));
	set("quote-bar", "red", text(spec("accent"), all(["bg", "bg-2"], 3, 45)));
	set("tab-bar", "green", text(spec("tab"), all(["bg", "bg-2", "surface"], 3, 45)));

	set("endpaper", "green", colour(spec("endpaper"))); // along the spine of a tiddler (src/flyleaf/styles/tiddlers)

	// Links. On the callouts and the other tinted grounds, tones a little further from the ground (highlight-link, below)
	const LINKS = { "link": ["green", spec("link")], "link-ext": ["blue", spec("linkExt")], "link-visited": ["magenta", spec("linkVisited")] };
	for (const [role, [hue, from]] of Object.entries(LINKS)) set(role, hue, text(from, all(["bg", "bg-2", "inset"], 7, 75)));
	const carries = (lc = 85) => [[TX, 7, lc], ...Object.keys(LINKS).map((l) => [hex(l), 7, by(70, 75)])];

	// Tinted grounds: pale in light mode, deep in dark mode, always with the text and the links of the tiddler
	const tint = (hue, L, C, lc) => ground([L, C, hue], carries(lc));
	const KINDS = { ...KIND_HUES, note: "base" };
	for (const [kind, hue] of Object.entries(KINDS)) set(`${kind}-line`, hue, text([by(0.62, 0.66), by(0.14, 0.1), hue], all(["bg", "panel-bg", tint(hue, by(0.95, 0.27), by(0.022, 0.032))], 3, 45)));
	set("alert-bg", "red", states.red);
	set("message-bg", "blue", tint("blue", by(0.95, 0.27), by(0.022, 0.03)));
	set("footnote-bg", "blue", hex("message-bg"));
	set("highlight-tx", "base", "black");
	set("highlight-bg", "yellow", colour(spec("highlight")));
	// Its links, dark in both modes
	for (const [role, hue, C, h] of [["link", "green", 0.1, 150], ["link-ext", "blue", 0.13, 256], ["link-visited", "magenta", 0.12, 330]]) {
		let l = 0.5;
		while (!passes(tone(l, C, h), all(["highlight-bg"], 7.4, 77))) if ((l -= 0.002) <= 0) throw new Error(`${mode}: no ${role} on the highlighter`);
		set(`mark-${role}`, hue, tone(l, C, h));
	}
	set("insert-bg", "green", tone(by(0.91, 0.36), by(0.085, 0.075), "green"));
	set("delete-bg", "red", tone(by(0.9, 0.36), by(0.06, 0.085), "red"));

	// Buttons
	const shift = ([L, C, h], by) => tone(L + by, C, h);
	const edge = text([by(0.45, 0.6), 0.09, "green"], all(["bg", "bg-2", "inset", "panel-bg"], 7, 0));
	const button = spec("button"), primary = spec("primary");
	for (const [suffix, step, plain = step] of [["", 0], ["-hover", by(-0.03, -0.03), by(-0.03, 0.045)], ["-active", by(-0.055, -0.055), by(-0.055, -0.04)]]) {
		set(`button-bg${suffix}`, "green", shift(button, plain));
		set(`button-primary${suffix}`, "green", shift(primary, step));
	}
	if (mode === "light") set("button-tx", "base", "white");
	else set("button-tx", "green", text(spec("heading"), all(["button-bg", "button-bg-hover", "button-bg-active"], 7, 60)));
	set("button-edge", "green", edge);
	set("button-primary-tx", "base", "black");
	set("button-primary-edge", "green", edge);

	// Callouts (their title, then the rest) and tinted header cells of the tables, plugin TW-Components
	const TITLE = by(SCALES.base.black, SCALES.base.white);
	const tints = [`nk-tint-tx: ${TITLE}`,
		...Object.entries(KINDS).flatMap(([kind, hue]) => [
			`nk-${kind}-head: ${ground([...(spec("head")[hue] ?? spec("head").all), hue], [[TITLE, 7, 75]])}`,
			`nk-${kind}-body: ${tint(hue, ...(spec("body")[hue] ?? spec("body").all))}`,
		]),
		...CODE_HUES.flatMap((hue) => {
			const cell = ground([by(0.92, 0.33), by(0.055, 0.06), hue], [[TITLE, 7, 85], ...Object.keys(LINKS).map((l) => [hex(l), 7, by(70, 75)])]);
			const [L, C, h] = toOklch(cell);
			return [`nk-thead-${hue}: ${cell}`, `nk-thead-${hue}-line: ${inGamut(L - by(0.13, -0.1), C, h)}`];
		})];
	const grounds = tints.filter((l) => /-body:|^nk-thead-\w+:/.test(l)).map((l) => l.split(": ")[1]);
	for (const [role, [hue]] of Object.entries(LINKS)) {
		const on = all([...grounds, "bg-2", "surface", "panel-bg", "alert-bg", "message-bg", "footnote-bg", SIDE], 7, 75);
		set(`highlight-${role}`, hue, text(hex(role), on));
	}

	// Tags: a tender green under a dark ink, deep under a white one in dark mode
	set("tag-tx", "base", by("black", "white"));
	set("tag-bg", "green", colour(spec("tag")));

	// Syntax highlighting
	const code = all(["inset", "field-bg", "code-ground", "code-mark"], 7.6, 77);
	set("hl-comment", "base", text([0.6, 0, "base"], all(["inset", "field-bg", "code-mark"], 7.6, 62)));
	set("hl-punct", "base", text([0.6, 0, "base"], code));
	for (const [token, hue] of Object.entries({ keyword: "magenta", string: "green", number: "orange", function: "blue", constant: "orange", variable: "cyan", invalid: "red", feature: "blue" }))
		set(`hl-${token}`, hue, text([by(0.58, 0.68), HUES[hue][1] * by(1, 0.72), hue], code));
	// Code selected in the editor: 60% of its colour, the rest black or white
	const mixed = (c) => toHex(over({ ...parse(c), a: 0.6 }, parse(TITLE)));
	const tokens = [...roles.keys()].filter((r) => r.startsWith("hl-") && r !== "hl-comment").map((r) => [mixed(hex(r)), 7, 75]);
	set("editor-selection-bg", "blue", ground([by(0.87, 0.4), by(0.065, 0.08), "blue"], [...tokens, [mixed(hex("hl-comment")), 7, 60], [TX, 7, 60]]));
	set("editor-match-bg", "blue", toHex(over({ ...parse(hex("editor-selection-bg")), a: 0.5 }, parse(hex("inset")))));

	// States
	const small = (hue, on, r, lc) => text([by(0.6, 0.66), HUES[hue][1] * by(1, 0.8), hue], all(on, r, lc));
	set("danger", "red", small("red", ["bg", "panel-bg", "alert-bg"], 7, 60));
	set("alert-tx", "red", small("red", ["alert-bg"], 7, 60));
	set("info", "blue", small("blue", ["bg", "message-bg"], 7, 60));
	set("warning", "yellow", small("yellow", ["bg"], 3, 45));
	set("success", "green", small("green", ["bg"], 3, 45));
	set("warning-tx", "yellow", small("yellow", ["bg"], 7, 60));
	set("success-tx", "green", small("green", ["bg"], 7, 60));
	set("download-bg", "green", small("green", ["bg"], 7.2, 62));
	set("button-danger", "red", by("#8F2733", "#7A2530"));
	set("button-danger-hover", "red", by("#7A2530", "#68222B"));
	set("button-danger-active", "red", "#68222B");
	set("button-danger-tx", "base", "white");
	set("button-danger-edge", "red", by("#8F2733", hex("danger")));
	for (const [role, [hue, light, night]] of Object.entries(PLAIN_ROLES)) set(role, hue, by(light, night));

	const bar = (hue) => text([0.6, HUES[hue][1], hue], all(["code-mark"], 3, 0));
	const headTx = by(SCALES.base[900], SCALES.base.white);
	const strong = strongTableLines(mode, SCALES.base, TITLE);
	const blocks = [
		`nk-sidebar-tab-on: ${by("<<colour nk-bg>>", greyOf(0.4))}`,
		`nk-side-bg: ${sideShade(TX)}`,
		`nk-code-head: ${SCALES.base[by("150", "900")]}`, `nk-code-head-tx: ${headTx}`,
		...CODE_HUES.flatMap((hue) => [`nk-code-${hue}: ${ground([by(0.915, 0.35), by(0.05, 0.06), hue], [[headTx, 7, 75]])}`, `nk-code-${hue}-bar: ${bar(hue)}`]),
		...strong, ...strongLinkLines(mode, strong, hex),
		...selectionLines(mode, { deep: tone(0.41, 0.065, "green"), paper: "#FFFFFF", pale: tone(0.87, 0.05, "green"), ink: SCALES.base.black }),
		"nk-code-edge: 100%", `nk-code-line: ${SCALES.base[by("200", "800")]}`,
		`nk-code-mark-ink: ${by("25%", "10%")}`, `nk-code-mark-tone: ${by("#000000", "#FFFFFF")}`,
		`nk-code-tab: ${by("#0000001F", "#FFFFFF1C")}`, `nk-code-hover: ${by("#00000012", "#FFFFFF0F")}`, `nk-code-sheen: ${by("#FFFFFF80", "#FFFFFF1F")}`,
	];

	// Effects of Kern, which works with any palette (scripts/effects.mjs)
	const effects = effectTones(mode, { bg: hex("bg"), page: hex("bg-2") });
	const holo = CODE_HUES.map((h, i) => {
		const paper = parse(hex("bg")), accent = parse(SCALES[h][600]);
		return `nk-holo-${i + 1}: ${dark ? SCALES[h][300] : toHex(Object.fromEntries(["r", "g", "b"].map((k) => [k, Math.max(0, paper[k] - accent[k])])))}`;
	});
	const shades = [
		// The hollow of the fold, beside the endpaper (src/flyleaf/styles/tiddlers)
		`nk-fold: ${by("#2A3F1C1F", "#00000073")}`,
		"nk-glow: transparent", "nk-tab-glow: transparent",
		`nk-lift: ${by("#0000001F", "transparent")}`, `nk-control-shade: ${by("#0000001F", "#00000080")}`,
		`nk-tab-content-shade: ${by("#0000001F", "transparent")}`, `nk-tab-content-shade-wide: ${by("transparent", "#00000080")}`,
		`nk-button-shade: ${by("#00000029", "#000000B3")}`, `nk-tiddler-shade: ${by("#0000001F", "#00000099")}`,
		`nk-tiddler-shade-near: ${by("#00000033", "#0000005C")}`, `nk-tiddler-shade-far: ${by("#0000001A", "#0000004D")}`, `nk-tiddler-shade-deep: ${by("transparent", "#000000D9")}`,
		"nk-tiddler-edge: transparent", `nk-field-shade: ${by("#0000001F", "#000000")}`, `nk-field-lip: ${by("transparent", "#FFFFFF1A")}`,
		`nk-relief-ground: ${VEIL[mode]}`, `nk-relief-wall: ${by("#0000002E", "#000000E6")}`, `nk-relief-lip: ${by("#FFFFFF", "#FFFFFF40")}`,
		`nk-relief-cast: ${by("#00000038", "#000000CC")}`, "nk-relief-side: #000000", `nk-relief-shine: ${by("#FFFFFFB3", "#FFFFFF38")}`, `nk-relief-shine-deep: ${by("#FFFFFF33", "#FFFFFF38")}`,
		// As in Folio: the knob of the sliders has no label, and a link on the page needs the tone of the tinted grounds
		"nk-knob-edge: <<colour nk-button-edge>>", "nk-page-link: <<colour nk-highlight-link>>",
		"nk-search-bg: <<colour nk-inset>>",
		`nk-tab-shade: ${by("#0000001A", "#00000052")}`, `nk-title-rule: ${hex("ui-2")}`,
	];
	// Colours of the tags: those of Folio and of Kern, but the ones too close to the default tag
	const tags = Object.entries({ ...by({ ...FOLIO_TAGS.light, ...SPEC.tags?.light }, { ...DARK_TAGS, "nk-tag-grey": "#3B3834", "nk-tag-light-grey": "#58544F", ...SPEC.tags?.dark }), "nk-tag-ink": hex("tag-tx") }).map(([k, v]) => `${k}: ${v}`);

	const value = (v) => (v.startsWith("=") ? `<<colour ${v.slice(1)}>>` : roles.has(v) ? `<<colour nk-${v}>>` : v);
	const keys = Object.entries({ ...KEYS, "code-border": "ui-2", "code-foreground": "code-tx", "button-foreground": "button-tx", "button-border": "button-edge" }).map(([k, v]) => `${k}: ${value(v)}`);
	const selectionTx = name("base", SCALES.base[by("black", "white")]);

	const order = (k) => { const [h, s] = k.split("-"); return Object.keys(SCALES).indexOf(h) * 2000 + ({ white: 0, black: 975 }[s] ?? Number(s)); };
	return [
		`title: $:/palettes/nikorion/${SPEC.name}-${mode}`,
		`name: ${SPEC.title} ${by("(Light)", "(Dark)")}`,
		`description: ${SPEC.description[dark ? 1 : 0]}. Maximum readability (contrast AAA, Lc 85+).`,
		`credit: Generated by scripts/${SPEC.name}-palettes.mjs`,
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...base.keys()].sort((a, b) => order(a) - order(b)).map((k) => `nk-flyleaf-${k}: ${base.get(k)}`),
		"",
		...[...roles].map(([role, k]) => `nk-${role}: <<colour nk-flyleaf-${k}>>`),
		...tints, ...kindIcons(mode, tints, (kind) => hex(`${kind}-line`)), ...blocks, ...effects.gloss, ...holo,
		`nk-editor-bold: ${by(700, 500)}`, `nk-editor-selection-tx: <<colour nk-flyleaf-${selectionTx}>>`,
		...effects.chrome, ...shades, ...effects.headings, ...effects.frame, ...effects.siteTitle, ...tags,
		"",
		...keys,
	].join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `${SPEC.name}-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/theme-base/palettes/${SPEC.name}-${mode}.tid`);
}
