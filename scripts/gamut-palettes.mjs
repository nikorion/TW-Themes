// Gamut (Light) and Gamut (Dark), palettes of the nikorion Theme Base plugin: summer at noon, a white and neutral
// light, clear outlines, frank colours, none of which leads, never flashy (user, 2026-12-31). First drawn from Vanilla,
// the default palette of TiddlyWiki, and still held to the thresholds of Folio (WCAG and APCA).
// Named Bristol until 2026-12-31, as the theme (user).
//
//   node scripts/gamut-palettes.mjs     write src/theme-base/palettes/gamut-light.tid and -dark.tid
//                                       (then node scripts/palettes.mjs writes gamut-auto.tid)
//
// Links, tags, bar of the quotes, bar of the tab, buttons and highlighter: chosen by the user one by one on boards
// (2026-12-31, C:\transit\TW-Themes\gamut\tri-des-couleurs\, with the 101 colours refused). "Vibrant" means deeper and
// less washed out to him, not brighter. Titles in the colour of the text, headings of the tables in grey (each hue is that
// of a callout). Refused before: greys tinted with blue, coloured titles, coloured bullets.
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
import { STEPS, effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { CODE_HUES, KIND_HUES, kindIcons, selectionLines, sideShade, strongLinkLines, strongTableLines } from "./kinds.mjs";
import { KEYS, PLAIN_ROLES } from "./palette-keys.mjs";
import { DARK_TAGS, FOLIO_TAGS } from "./tag-colours.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "theme-base", "palettes");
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
const SCALES = {
	base: GREY,
	...Object.fromEntries(Object.entries(HUES).map(([hue, [h, c]]) => [hue,
		Object.fromEntries(Object.entries(STEPS).map(([step, [L, share]]) => [step, inGamut(L, c * share, rad(h))]))])),
};
const LIGHTNESS = { base: Object.entries(GREY).map(([s, c]) => [s, toOklch(c)[0]]), hue: Object.entries(STEPS).map(([s, [L]]) => [s, L]) };

// Near duplicates: the script finds each tone on its own, and some land a hair apart. The first one gives way to the
// second, which keeps every threshold (the deeper of two texts, the paler of two grounds in light mode; choice of the
// user, 2026-12-27, on a board). Not merged: the greys of the
// surfaces, the raspberry of the search in light mode.
// Veil of the fields over what holds them (nk-relief-ground), so that they take the tint of a callout. Light mode: over a
// tiddler, it gives the ground of the editor; dark mode: between the tiddler and the page (user, 2026-12-29)
const VEIL = { light: "#00000007", dark: "#00000040" };
const MERGED = {
	light: {
		"blue-671": "blue-686", "red-652": "red-666", "base-700": "base-719", "base-685": "base-719",
		"green-429": "green-456", "yellow-428": "yellow-459",
	},
	dark: {
		"green-850": "green-828", "red-232": "red-227",
		"base-337": "base-321", "red-157": "red-134",
		"yellow-349": "yellow-336",
	},
};

// The grounds of the callouts, of the notices and of the tables were computed to carry the links of 2026-12-27. They keep
// their colours, whatever the links become: scripts/palettes.mjs checks that the links of today hold on them
const GROUND_LINKS = { light: ["#125197", "#1A2BD0", "#37189B"], dark: ["#BED1FF", "#93DAFF", "#DBC9FF"] };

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
		["bg", "white", "950"], ["bg-2", "100", "black"], ["inset", "50", "black"], ["menu-bg", "white", "black"],
		["code-bg", "50", "black"], ["surface", "150", "900"], ["surface-2", "200", "850"],
		["ui", "200", "850"], ["ui-2", "200", "800"], ["ui-3", "400", "600"],
		["panel-bg", "white", "900"], ["code-ground", "50", "black"], ["code-mark", "150", "950"],
		["on-accent", "white", "black"], ["backdrop", "black", "black"], ["tab-line", "300", "700"], ["tab-edge", "300", "700"],
	]) set(role, "base", by(light, night));

	// Text. In dark mode, text and links are found on a tinted ground a little lighter than the tiddler: the
	// callouts, panels and selected text then keep them as they are, at the same levels
	const TINT = tone(by(0.966, 0.262), by(0.018, 0.028), "blue");
	set("field-bg", "base", dark ? toHex(over(parse(VEIL.dark), parse(hex("bg")))) : hex("inset")); // fields and editor
	const plain = ["bg", "bg-2", "inset", "panel-bg", "surface", "code-mark"].map(hex);
	const TX = by(SCALES.base[850], text(0.86, 0, "base", [[hex("bg"), 7, 85], [TINT, 7, 85.5], ...plain.map((b) => [b, 7, 85])]));
	set("tx", "base", TX);
	set("tx-term", "base", TX);
	set("title", "base", TX);
	set("tx-2", "base", text(0.6, 0, "base", ["bg", "bg-2", "surface", "panel-bg"].map((b) => [hex(b), b === "surface" ? 7.3 : 7, 60]))); // the tabs: a little more, for their shade
	const states = Object.fromEntries(["red", "blue"].map((h) => [h, tone(by(0.955, 0.25), by(0.026, 0.03), h)]));
	// 7:1 since 2026-12-30 (level AAA for every text), and no more, so that it stays apart from the body text: one tone for the
	// paper, one for the page, the fields and the tinted grounds, one for the darker ones (choice of the user, on a board)
	set("tx-muted", "base", text(0.6, 0, "base", by(["bg"], ["bg", "bg-2"]).map((b) => [hex(b), 7, 60])));
	// The page under the light grey of the sidebar (nk-side-bg)
	const SIDE = toHex(over(parse(sideShade(TX)), parse(hex("bg-2"))));
	set("tx-muted-2", "base", by(text(0.6, 0, "base", [hex("bg-2"), SIDE, hex("field-bg"), states.red, states.blue].map((b) => [b, 7, 60])), hex("tx-muted")));
	set("tx-muted-strong", "base", text(0.6, 0, "base", [...["surface", "surface-2", "panel-bg"].map(hex), states.red, states.blue].map((b) => [b, 7, 60])));
	// Borders of the fields and buttons at 7:1; icons at Lc 60 too, in dark mode the tone of the muted text (choice of the
	// user, 2026-12-27, on a board; Lc 52 before)
	const LINE = text(by(0.6, 0.55), 0, "base", ["bg", "bg-2"].map((b) => [hex(b), 7, by(60, 45)]));
	set("icon", "base", by(LINE, hex("tx-muted")));
	set("untagged", "base", by(hex("surface-2"), hex("icon"))); // the pill "untagged": pale in light mode, for its text to reach 7:1
	set("ui-field", "base", LINE);
	// Titles: the colour of the text (user, 2026-12-31: no coloured title)
	set("site-title", "base", TX);
	// Bar of a quote: a frank blue. Bar of the tab that is shown: blue-green
	set("quote-bar", "blue", by("#4987FF", "#6196FB"));
	set("tab-bar", "cyan", by("#007D7D", "#59A4A4"));

	// Links: blue-green to a note, blue to a site, purple to a site already seen. On the callouts, the panels and the
	// other tinted grounds, tones a little further from the ground (highlight-link, below)
	const LINKS = { "link": ["cyan", by("#005C60", "#7FDDE2")], "link-ext": ["blue", by("#004EAC", "#B7D0F2")], "link-visited": ["purple", by("#6F3E82", "#D9C6FF")] };
	const link = ([, fixed], on, deepen = false) => {
		const pairs = on.map((b) => [b, 7, 75]);
		if (passes(fixed, pairs)) return fixed;
		if (!deepen) throw new Error(`${mode}: ${fixed} fails as a link`);
		const [l, c, hue] = toOklch(fixed);
		return text(l, c, (hue * 180) / Math.PI, pairs);
	};
	for (const [role, tone] of Object.entries(LINKS)) {
		set(role, tone[0], link(tone, ["bg", "bg-2", "inset"].map(hex)));
	}
	const links = GROUND_LINKS[mode];
	const carries = (lc = 85) => [[TX, 7, lc], ...links.map((l) => [l, 7, 75])];

	// Tinted grounds: pale in light mode, deep in dark mode, always with the text and the links of the tiddler
	const tint = (hue, L, C, lc) => ground(L, C, hue, carries(lc));
	const KINDS = { ...KIND_HUES, note: "base" };
	for (const [kind, hue] of Object.entries(KINDS)) {
		// the strip, 3:1 on a ground a little deeper than the text of a callout too
		set(`${kind}-line`, hue, text(by(0.62, 0.66), by(0.15, 0.11), hue, [[tint(hue, by(0.95, 0.27), by(0.022, 0.032)), 3, 45], [hex("bg"), 3, 45], [hex("panel-bg"), 3, 45]]));
	}
	set("alert-bg", "red", states.red);
	set("message-bg", "blue", tint("blue", by(0.95, 0.27), by(0.022, 0.03)));
	set("footnote-bg", "blue", hex("message-bg"));
	// Highlighted text: a dense yellow under a black text, in dark mode too, the only way to a true yellow there (choices of
	// the user, 2027-01-01, on a board: #FFF3A6 was washed out; #FFFF00, too strong, and #FFF3CF, too pale, refused before).
	// Its links have tones of their own, dark in both modes
	set("highlight-bg", "yellow", by("#FFDE5D", "#F2CD5F"));
	set("highlight-tx", "base", "#000000");
	for (const [role, hue, C, h] of [["link", "cyan", 0.09, 200], ["link-ext", "blue", 0.19, 258], ["link-visited", "purple", 0.12, 316]]) {
		let l = 0.5;
		while (!passes(tone(l, C, h), [[hex("highlight-bg"), 7, 75]])) if ((l -= 0.002) <= 0) throw new Error(`${mode}: no ${role} on the highlighter`);
		set(`mark-${role}`, hue, tone(l, C, h));
	}
	set("insert-bg", "green", by(tone(0.93, 0.07, "green"), tone(0.31, 0.06, "green")));
	set("delete-bg", "red", by(tone(0.92, 0.05, "red"), tone(0.31, 0.07, "red")));
	// Buttons (choice of the user, 2027-01-01, on a board): the plain ones, the many, in the dense blue of the tags under a
	// white text, turquoise in dark mode; Import, the main action, in the sky of the tags, deep blue in dark mode, the
	// former colour of the plain ones
	const edge = (hue, L, C) => text(L, C, hue, ["bg", "bg-2", "inset", "panel-bg"].map((b) => [hex(b), 7, 0]));
	set("button-bg", by("blue", "cyan"), by("#005B91", "#7FDDE2"));
	set("button-bg-hover", by("blue", "cyan"), by("#005282", "#8CE0E5"));
	set("button-bg-active", by("blue", "cyan"), by("#004974", "#99E4E8"));
	set("button-tx", "base", by("white", "#1C1C1C"));
	set("button-edge", by("blue", "cyan"), by(edge(245, 0.42, 0.09), "#7FDDE2"));
	set("button-primary", "blue", by("#87D8FF", "#2A4E7D"));
	set("button-primary-hover", "blue", by("#93DCFF", "#264671"));
	set("button-primary-active", "blue", by("#9FE0FF", "#223E64"));
	set("button-primary-tx", "base", by("black", "white"));
	set("button-primary-edge", "blue", edge(by(232, 256), by(0.42, 0.72), 0.09));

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
	// The badges of Gamut keep a bright edge on a discreet ground, that of the text of a callout (choice of the user,
	// 2026-12-27: brighter than the solid ones of the other themes; styles/look): their icon, as vivid as the strip, at Lc 60
	const badges = ["info", "success", "warning", "danger"].map((kind) => {
		const ground = tints.find((l) => l.startsWith(`nk-${kind}-body:`)).split(": ")[1];
		return `nk-${kind}-badge-icon: ${text(by(0.62, 0.66), by(0.15, 0.11), KINDS[kind], [[ground, 3, 60]])}`;
	});
	const grounds = tints.filter((l) => /-(body|thead-\w+):|^nk-thead-\w+:/.test(l)).map((l) => l.split(": ")[1]);
	// The same links on a tinted ground, a little deeper in light mode, lighter in dark mode, where it needs it
	for (const [role, tone] of Object.entries(LINKS)) {
		const on = [...grounds, ...["bg-2", "surface", "panel-bg", "alert-bg", "message-bg", "footnote-bg"].map(hex), SIDE];
		set(`highlight-${role}`, tone[0], link(tone, on, true));
	}

	// Code within the text: the colour of the text (user, 2026-12-29; the raspberry of Vanilla before). What is typed in the
	// search of the sidebar keeps that raspberry (user, the same day, on a board)
	set("code-tx", "base", TX);
	set("search-tx", "red", by("#9F002D", "#FFC6C7"));

	// Tags: a sky blue, light under a dark ink, dense under a white one in dark mode (user, 2027-01-01)
	set("tag-bg", "blue", by("#87D8FF", "#005B91"));
	set("tag-tx", "base", by("950", "white"));

	// Syntax highlighting, in the colours of Vanilla (choice of the user, 2026-12-28, on a board): keywords in its raspberry,
	// commands and functions in its blue; numbers and constants share a tone, they were a hair apart
	const code = ["inset", "field-bg", "code-ground"].map((b) => [hex(b), 7, 75]);
	set("hl-comment", "base", text(0.6, 0, "base", ["inset", "field-bg", "code-mark"].map((b) => [hex(b), 7, 60])));
	set("hl-punct", "base", text(0.6, 0, "base", code));
	for (const [token, hue] of Object.entries({ string: "green", number: "orange", function: "blue", constant: "orange", variable: "cyan", invalid: "red", feature: "blue" })) {
		// in dark mode, the blue is the one merged with the links until 2026-12-31
		set(`hl-${token}`, hue, dark && hue === "blue" ? "#BED1FF" : text(by(0.58, 0.66), HUES[hue][1] * by(0.95, 0.72), hue, code.concat([[hex("code-mark"), 7, 75]])));
	}
	set("hl-keyword", "red", text(by(0.56, 0.7), by(0.18, 0.105), "red", code.concat([[hex("code-mark"), 7, 75]])));
	// Selection in the CodeMirror editor, behind the colours of the code, themselves mixed with black or white
	const mixed = (c) => toHex(over({ ...parse(c), a: 0.6 }, parse(TITLE)));
	const tokens = [...roles.keys()].filter((r) => r.startsWith("hl-") && r !== "hl-comment").map((r) => [mixed(hex(r)), 7, 75]);
	set("editor-selection-bg", "blue", ground(by(0.87, 0.4), by(0.07, 0.09), "blue", [...tokens, [mixed(hex("hl-comment")), 7, 60], [TX, 7, 60]]));
	set("editor-match-bg", "blue", dark ? toHex(over({ ...parse(hex("editor-selection-bg")), a: 0.5 }, parse(hex("inset")))) : "#E6EDFC");

	// States
	const small = (hue, on, r, lc) => text(by(0.6, 0.66), HUES[hue][1], hue, on.map((b) => [hex(b), r, lc]));
	set("danger", "red", small("red", ["bg", "panel-bg", "alert-bg"], 7, 60));
	set("alert-tx", "red", small("red", ["alert-bg"], 7, 60));
	set("info", "blue", small("blue", ["bg", "message-bg"], 7, 60));
	set("warning", "yellow", small("yellow", ["bg"], 3, 45));
	set("success", "green", small("green", ["bg"], 3, 45));
	// Button of a permanent deletion: a solid red, not too vivid (choice of the user, 2026-12-28, on a board; a red frame
	// alone before)
	set("button-danger", "red", by("#971C32", "#7A1F2D"));
	set("button-danger-hover", "red", by("#7A1F2D", "#66202A"));
	set("button-danger-active", "red", "#66202A");
	set("button-danger-tx", "base", by("white", TX));
	set("button-danger-edge", "red", by("#971C32", hex("danger")));
	set("warning-tx", "yellow", small("yellow", ["bg"], 7, 60));
	set("success-tx", "green", small("green", ["bg"], 7, 60));
	set("download-bg", "green", small("green", ["on-accent"].map(() => "bg"), 7, 60));
	for (const [role, [hue, light, night]] of Object.entries(PLAIN_ROLES)) set(role, hue, by(light, night));

	// Heading of the code blocks of TW-Components: pale in light mode, unlike Folio, to stay light on the page
	const bar = (hue) => text(0.6, HUES[hue][1], hue, [[hex("code-mark"), 3, 0]]);
	const blocks = [
		// The main tab of the sidebar that is shown, brighter than the others: the ground of the tiddlers in light
		// mode, a lighter grey in dark mode. In both: a key of one mode only is empty in the Auto palette in the
		// other mode, and an empty variable switches off the fallback of the stylesheets.
		...by(["nk-sidebar-tab-on: <<colour nk-bg>>"], ["nk-sidebar-tab-on: #474747"]),
		`nk-side-bg: ${sideShade(TX)}`,
		`nk-code-head: ${SCALES.base[by("150", "900")]}`, `nk-code-head-tx: ${by(SCALES.base[900], SCALES.base.white)}`,
		...CODE_HUES.flatMap((hue) => [`nk-code-${hue}: ${ground(by(0.915, 0.34), by(0.05, 0.065), hue, [[by(SCALES.base[900], SCALES.base.white), 7, 75]])}`, `nk-code-${hue}-bar: ${bar(hue)}`]),
		...strongTableLines(mode, SCALES.base, by(SCALES.base.black, SCALES.base.white)),
		...strongLinkLines(mode, strongTableLines(mode, SCALES.base, by(SCALES.base.black, SCALES.base.white)), hex),
		...selectionLines(mode, { deep: "#0E4E94", paper: "#FFFFFF", pale: "#B9CFFF", ink: "#0F0F0F" }),
		"nk-code-edge: 100%", `nk-code-line: ${SCALES.base[by("200", "800")]}`,
		// Ground of a code on the highlighter in dark mode, whose yellow is light: towards white, not towards the paper
		...by([], ["nk-mark-code: #FFFFFF4D"]),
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
		// Relief of the controls (styles/controls-relief; user, 2026-12-29): veil of the fields, sharp wall at their top,
		// light at their foot; shade cast by what stands out, tone of its side, light on its upper rim
		`nk-relief-ground: ${VEIL[mode]}`, `nk-relief-wall: ${by("#0000002E", "#000000E6")}`, `nk-relief-lip: ${by("#FFFFFF", "#FFFFFF40")}`,
		`nk-relief-cast: ${by("#00000038", "#000000CC")}`, "nk-relief-side: #000000", `nk-relief-shine: ${by("#FFFFFFB3", "#FFFFFF38")}`, `nk-relief-shine-deep: ${by("#FFFFFF33", "#FFFFFF38")}`,
		"nk-search-bg: <<colour nk-inset>>",
		`nk-tab-shade: ${by("#0000001A", "#00000052")}`, `nk-title-rule: ${hex("ui-2")}`,
	];
	// Colours of the tags: in light mode, those of Folio with a greener yellow; in dark mode, dark ones under a white ink,
	// like the default tag, but for the two greys, lighter than in Kern: they melted into the tiddler
	const tags = Object.entries({ ...by({ ...FOLIO_TAGS.light, "nk-tag-yellow": tone(0.76, 0.09, 104) }, { ...DARK_TAGS, "nk-tag-grey": "#3B3834", "nk-tag-light-grey": "#58544F" }), "nk-tag-ink": hex("tag-tx") }).map(([k, v]) => `${k}: ${v}`);

	// The keys of Vanilla
	const value = (v) => {
		if (v.startsWith("=")) return `<<colour ${v.slice(1)}>>`;
		if (roles.has(v)) return `<<colour nk-${v}>>`;
		return v;
	};
	const keys = Object.entries({ ...KEYS, "code-border": "ui-2", "code-foreground": "code-tx", "button-foreground": "button-tx", "button-border": "button-edge" }).map(([k, v]) => `${k}: ${value(v)}`);
	const selectionTx = name("base", SCALES.base[by("black", "white")]);

	// The near duplicates, once every colour has its name; a name that changed is an error, not a merge silently lost
	const merged = { ...MERGED[mode] };
	for (const [gone, kept] of Object.entries(merged)) {
		if (!base.has(gone) || !base.has(kept)) throw new Error(`${mode}: no ${base.has(gone) ? kept : gone} to merge (MERGED)`);
		base.delete(gone);
	}
	const follow = (line) => line.replace(/<<colour nk-vanilla-([\w-]+)>>/, (all, k) => (merged[k] ? `<<colour nk-vanilla-${merged[k]}>>` : all));

	const order = (k) => { const [h, s] = k.split("-"); return Object.keys(SCALES).indexOf(h) * 2000 + ({ white: 0, black: 975 }[s] ?? Number(s)); };
	return [
		`title: $:/palettes/nikorion/gamut-${mode}`,
		`name: ${by("Gamut (Light)", "Gamut (Dark)")}`,
		// French: src/theme-base/language/fr-FR/descriptions.multids
		`description: ${by("Smooth white card, blue ink", "Smooth black card, blue ink")}, after Vanilla. Maximum readability (contrast AAA, Lc 85+).`,
		"credit: After the Vanilla palette of TiddlyWiki (BSD licence); generated by scripts/gamut-palettes.mjs",
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...base.keys()].sort((a, b) => order(a) - order(b)).map((k) => `nk-vanilla-${k}: ${base.get(k)}`),
		"",
		...[...roles].map(([role, k]) => `nk-${role}: <<colour nk-vanilla-${k}>>`),
		...tints, ...kindIcons(mode, tints, (kind) => { const k = roles.get(`${kind}-line`); return base.get(merged[k] ?? k); }), ...badges, ...blocks, ...effects.gloss, ...holo,
		`nk-editor-bold: ${by(700, 500)}`, `nk-editor-selection-tx: <<colour nk-vanilla-${selectionTx}>>`,
		...effects.chrome, ...shades, ...effects.headings, ...effects.frame, ...effects.siteTitle, ...tags,
		"",
		...keys,
	].map(follow).join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `gamut-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/theme-base/palettes/gamut-${mode}.tid`);
}
