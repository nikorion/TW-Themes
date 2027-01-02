// Flexoki 2 (Light) and Flexoki 2 (Dark), after Flexoki (Steph Ango, MIT licence), contrast raised to WCAG AAA and APCA.
// They began as the palettes of Folio on 2027-01-02, before Folio left the colours of Flexoki for its own; the same day, nearly all
// their colours went back to the published steps of Flexoki: PUBLISHED, below, which wins over the calculations that follow.
//
//   node scripts/flexoki-palettes.mjs   write src/theme-base/palettes/flexoki-2-light.tid and -dark.tid
//                                         (then node scripts/palettes.mjs writes flexoki-2-auto.tid)
//
// The colours shared with Folio (kinds.mjs, tag-colours.mjs) are copied in flexoki-kinds.mjs and flexoki-tag-colours.mjs, so that a
// change made there for Folio does not reach this palette. Boards, dates and choices in the comments are those of Folio.
//
// Three layers, each one referring to the previous one with <<colour …>>:
//   1. base colours: the Flexoki scales (nk-flexoki-<hue>-<step>), only the steps in use;
//   2. roles (nk-<role>): text, muted text, link, page and tiddler backgrounds…;
//   3. the keys of the Vanilla palette, read by the theme, pointing to a role.
// Each text role starts from the Flexoki step and moves towards more contrast, one step at a time,
// until every pair it belongs to reaches its threshold (WCAG 2 ratio and APCA Lc). Accent roles of
// text (links, code) do not jump to a darker or lighter step: they keep the hue and chroma of their
// Flexoki accent and only their OKLCH lightness moves, which keeps them vivid. Such a colour takes the
// number its lightness has between two steps of its hue (nk-flexoki-cyan-689: between 600 and 700). The checks of
// node scripts/palettes.mjs then confirm the result. Do not edit the generated files by hand:
// change this script and run it again.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { GLOSS, effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { KIND_HUES, codeTints, gouacheTints, kindIcons, selectionLines, sideShade, strongLinkLines, strongTableLines } from "./flexoki-kinds.mjs";
import { KEYS, PLAIN_ROLES } from "./palette-keys.mjs";
import { FOLIO_TAGS } from "./flexoki-tag-colours.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "src", "theme-base", "palettes");
const prefix = "$:/palettes/nikorion/";

// Opacity of the tiddlers, read in the sheets of the tiddlers (that of Folio, then that of
// nikorion Theme Base, on which it stands), the only places of it: if their background is a color-mix of tiddler-background with transparent, text on
// a tiddler sits on a mix of bg and bg-2, and a check against bg is also made against that mix.
// Opaque since 2026-12-08 (the user tried 65%, then removed the transparency): no mix, 1.
const opacityMatch = /tiddler-background\) (\d+)%, transparent/
	.exec(["folio/styles/tiddlers-paper.tid", "theme-base/styles/tiddlers.tid"].map((f) => readFileSync(join(root, "src", f), "utf8")).join("\n"));
const TIDDLER_OPACITY = opacityMatch ? Number(opacityMatch[1]) / 100 : 1;

// ---------- Flexoki scales (README of kepano/flexoki, MIT licence, Copyright (c) 2023 Steph Ango) ----------

const BASE_STEPS = ["paper", "50", "100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950", "black"];
const STEPS = ["50", "100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"];
const scale = (steps, values) => Object.fromEntries(steps.map((s, i) => [s, values[i]]));

const FLEXOKI = {
	base: scale(BASE_STEPS, ["#FFFCF0", "#F2F0E5", "#E6E4D9", "#DAD8CE", "#CECDC3", "#B7B5AC", "#9F9D96", "#878580", "#6F6E69", "#575653", "#403E3C", "#343331", "#282726", "#1C1B1A", "#100F0F"]),
	red: scale(STEPS, ["#FFE1D5", "#FFCABB", "#FDB2A2", "#F89A8A", "#E8705F", "#D14D41", "#C03E35", "#AF3029", "#942822", "#6C201C", "#551B18", "#3E1715", "#261312"]),
	orange: scale(STEPS, ["#FFE7CE", "#FED3AF", "#FCC192", "#F9AE77", "#EC8B49", "#DA702C", "#CB6120", "#BC5215", "#9D4310", "#71320D", "#59290D", "#40200D", "#27180E"]),
	yellow: scale(STEPS, ["#FAEEC6", "#F6E2A0", "#F1D67E", "#ECCB60", "#DFB431", "#D0A215", "#BE9207", "#AD8301", "#8E6B01", "#664D01", "#503D02", "#3A2D04", "#241E08"]),
	green: scale(STEPS, ["#EDEECF", "#DDE2B2", "#CDD597", "#BEC97E", "#A0AF54", "#879A39", "#768D21", "#66800B", "#536907", "#3D4C07", "#313D07", "#252D09", "#1A1E0C"]),
	cyan: scale(STEPS, ["#DDF1E4", "#BFE8D9", "#A2DECE", "#87D3C3", "#5ABDAC", "#3AA99F", "#2F968D", "#24837B", "#1C6C66", "#164F4A", "#143F3C", "#122F2C", "#101F1D"]),
	blue: scale(STEPS, ["#E1ECEB", "#C6DDE8", "#ABCFE2", "#92BFDB", "#66A0C8", "#4385BE", "#3171B2", "#205EA6", "#1A4F8C", "#163B66", "#133051", "#12253B", "#101A24"]),
	purple: scale(STEPS, ["#F0EAEC", "#E2D9E9", "#D3CAE6", "#C4B9E0", "#A699D0", "#8B7EC8", "#735EB5", "#5E409D", "#4F3685", "#3C2A62", "#31234E", "#261C39", "#1A1623"]),
	magenta: scale(STEPS, ["#FEE4E5", "#FCCFDA", "#F9B9CF", "#F4A4C2", "#E47DA8", "#CE5D97", "#B74583", "#A02F6F", "#87285E", "#641F46", "#4F1B39", "#39172B", "#24131D"]),
};

// ---------- Roles ----------
// [role, hue, light step, dark step, checks]. A check [other role, min ratio, min Lc] makes the
// role move towards more contrast (darker in light mode, lighter in dark mode) until it passes;
// the role is the text and the other role the background, unless the check ends with "under".
// Roles without checks are fixed: backgrounds, borders and decorative colours.
// Roles in OKLCH move their OKLCH lightness instead of the step (choice of the user, 2026-12-08):
// the darker or lighter steps of Flexoki are greyer, the accents lost their vividness.
const OKLCH = new Set(["site-title", "quote-bar", "icon", "ui-field", "tx-2", "tx-muted", "tx-muted-2", "tx-muted-strong", "tx-term", "highlight-link", "highlight-link-ext", "highlight-link-visited"]);
// site-title (2026-12-08): the step 200 it reached in dark mode looked pale.
// Accents used as text (links, syntax highlighting): one fixed OKLCH lightness per mode, as Flexoki
// fixes its steps 600 and 400 (choice of the user, 2026-12-19, board plan6/liens.html, variant F).
// Each accent keeps the hue and the chroma of its Flexoki step (600 in light mode, 400 in dark mode);
// the chroma is cut only where the sRGB gamut cannot show it at that lightness. 0.42 is the lightest
// value at which all 8 accents pass 7:1 and Lc 75 on the paper and the page (cyan is the limit,
// 7.09:1); 0.87 the darkest, rounded up, at which they pass on the paper, under the glazed paper and
// on the page (magenta is the limit, Lc 75.2 at 0.865). Fixed: never recomputed per colour; the build
// fails if a role no longer passes, rather than move the lightness. Replaces the links at the highest
// chroma and the turned hues of external and visited links in dark mode (2026-12-12): too marked.
const ACCENT_TEXT = new Set(["link", "link-ext", "link-visited",
	"hl-keyword", "hl-string", "hl-number", "hl-function", "hl-constant", "hl-variable", "hl-invalid", "hl-feature"]);
const ACCENT_TEXT_L = { light: 0.42, dark: 0.87 };
const CODE_CHROMA = 1.3, LEAF_HUE = 142; // syntax colours, see below
// Internal links in dark mode (choice of the user, 2026-12-21): deeper than the shared lightness, to
// come closer to the cyan of Flexoki. The lowest lightness that keeps 7:1 and Lc 75 under the glazed
// paper, with the chroma of Flexoki: higher ones were found too vivid (#76E0D4).
// External and visited links too since 2026-12-22 (request of the user: closer to Flexoki): each at its
// own lowest lightness.
// Then, the same day, all three deeper and more colourful (choice of the user, variant 2 of the board
// C:\transit\TW-Themes\liens-sombres-folio.png): Lc 65 instead of 75, still 7:1 (9.2:1). At Lc 75 the
// gamut left little chroma to a blue or a violet, hence pastels. LINK_DARK: the lowest lightness that
// keeps Lc 65 under the glazed paper, with the chroma of Flexoki: a chroma of 0.125 (#38D2C5, a few hours
// the same day) made the internal link glow like a screen, away from the matt gouache of the tags.
// Light mode, links alone (choice of the user, 2026-12-22): a little more vivid, Lc 75 kept on the
// tiddlers but no longer 7:1 (4.5:1 at least, WCAG AA): a knowledge base is read by its links. External
// and visited links are the 600 of Flexoki, as they are; the internal link, its cyan 600, is darkened
// until it reaches Lc 75 under the glazed paper too. The other accents (code) keep ACCENT_TEXT_L.
// Since 2026-12-25 (choice of the user: everything at 7:1 but the muted text, and never under the bronze level of
// APCA), 7:1 and Lc 75 in both modes. Dark mode: one colour per link for every ground it lies on (callouts, panels,
// highlighted or selected text), paler than at Lc 65. Light mode: those values on the paper, a deeper tone on the
// tinted grounds (role highlight-link).
const LINK_LIGHT = { "link": 0.446, "link-ext": 0.458, "link-visited": null };
const LINK_DARK = { "link": 0.859, "link-ext": 0.871, "link-visited": 0.877 };
// The links the grounds were made for (callouts, panels, selection), before that day: the grounds, chosen by the
// user on boards, keep their colours
const GROUND_LINKS = {
	light: ["#007169", "#205EA6", "#5E409D"],
	dark: ["#65CFC4", "#82C4FF", "#C0B5FF"],
};
// tx-2, muted text (2026-12-08): under the glazed paper the next Flexoki step came near the body
// text (800 in light mode with transparent tiddlers, 200 in dark mode with opaque ones); a grey
// between two steps, just enough for the thresholds, keeps the hierarchy of the text (user's choice).

const TEXT_BGS = ["bg", "bg-2", "inset", "surface"];
// Hues of the holographic sparkles (choice of the user, 2026-12-08), written as nk-holo-1…8.
// Decorative: tiny glints, no text on them. The stylesheet blends them in mode difference,
// which shows |paper - value|: in dark mode the value is the accent itself, at a light step so that
// the glints keep the brightness of the former white ones; in light mode it is the complement of the
// accent to the paper (paper - accent, channel by channel), so that a glint shows the accent, not
// its opposite.
const HOLO = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta"];
const HOLO_STEP = { light: "600", dark: "300" };
// Text of the editors in dark mode (choice of the user, 2026-12-12: it "stings the eyes", brighter
// than the body text). Measured: the plain text of CodeMirror 6 was the body text (base 100) on the
// black of the editor, Lc 89.8 against Lc 88.7 for the body text on the tiddler, nearly the same; what
// made it glare is the weight: JetBrains Mono has thicker stems than Segoe UI at 400, and its bold
// tokens (strong, headings, links and transclusions of WikiText) came out in Bold 700 (600 too: only
// the Regular, Medium and Bold faces exist). So the bold tokens take Medium, 500 (key nk-editor-bold,
// read by styles/codemirror.tid); 700 in light mode. The text itself had a softer tone too, at Lc 85, until
// 2026-12-28: the user saw no difference on a board, even at Lc 80.
const EDITOR_BOLD = { light: 700, dark: 500 };
// Backgrounds computed instead of taken from a Flexoki step, by mode:
// role → (hex of a role already built) → [hue name, colour].
// Light backgrounds: the paper and base steps of Flexoki. A cream paper (#FFF4DC on a page #F0EADA,
// OKLCH hue 88) was tried on 2026-12-12 and removed the same day (choice of the user): back to the
// paper of Flexoki, and to its page, base 50, so that the gap tiddler / page stays 1.11:1 (the cream
// page under the white paper made 1.17:1).
// Gouache of the dark mode (choice of the user, 2026-12-22, board C:\transit\TW-Themes\plan11\gouache.html,
// variant C): where the light mode is ink on paper, the dark one lays opaque, matt paint on a black
// sheet. A solid is the accent 400 of Flexoki, its hue and chroma, lightened just until the black ink
// (base black) written on it reaches 7:1 and the Lc asked; a ground is the lightest deep tone of a hue
// (chroma 0.06 at most, unless asked) on which the text keeps Lc 85 and the three links 7:1 and Lc 65.
function solid(hue, lc) {
	const ink = parse(FLEXOKI.base.black), [L0, C, h] = toOklch(FLEXOKI[hue]["400"]);
	for (let L = L0; L < 1; L += 0.002) {
		const c = inGamut(L, C, h);
		if (ratio(ink, parse(c)) >= 7 && Math.abs(apca(ink, parse(c))) >= lc) return [hue, c];
	}
	throw new Error(`no solid of ${hue} at Lc ${lc}`);
}
function ground(hue, chroma = 0.06, h = toOklch(FLEXOKI[hue]["400"])[2], { linkLc = 65, from = 0.45, by = 0.002 } = {}) {
	const tx = parse(FLEXOKI.base["100"]), links = GROUND_LINKS.dark.map(parse);
	for (let L = from; L > 0.1; L -= by) {
		const c = inGamut(L, chroma, h), b = parse(c);
		if (Math.abs(apca(tx, b)) >= 85 && links.every((l) => ratio(l, b) >= 7 && Math.abs(apca(l, b)) >= linkLc)) return [hue, c];
	}
	throw new Error(`no ground of ${hue}`);
}
// A colour laid over another
const tint = (hue, top, a, under) => (hex) => [hue, toHex(over({ ...parse(hex(top)), a }, parse(hex(under))))];
// Grounds of the alerts and of the messages of the core in dark mode: the hue of Flexoki, as strong as the kind matters
// (choice of the user, 2026-12-23, board C:\transit\TW-Components\trois-niveaux.html).
// - strong: the chroma of the 850, as light as the text (Lc 85) and the links (7:1) allow;
// - even: the chroma of the 900, at 1.15:1 with the tiddler.
const strong = (hue) => { const [, C, h] = toOklch(FLEXOKI[hue]["850"]); return ground(hue, C, h, { linkLc: 60, from: 0.5, by: 0.001 }); };
const even = (hue) => {
	const [, C, h] = toOklch(FLEXOKI[hue]["900"]), tiddler = parse(FLEXOKI.base["950"]), black = parse("#000000");
	for (let L = 0.15; L < 0.5; L += 0.001) {
		const c = inGamut(L, C, h), b = parse(c);
		if (ratio(b, tiddler) >= 1.15 && ratio(b, black) > ratio(tiddler, black)) return [hue, c];
	}
	throw new Error(`no ground of ${hue}`);
};
// Tints of the callouts and of the header cells of the tables: scripts/kinds.mjs, from the pigments of Flexoki
const tints = (mode, hex) => gouacheTints(mode, FLEXOKI, {
	title: FLEXOKI.base[mode === "dark" ? "paper" : "black"], text: hex("tx"),
	links: GROUND_LINKS[mode], levels: { body: 85, thead: 85, link: 7 },
});
// The rest of the code blocks of TW-Components (their headings: codeTints, scripts/kinds.mjs). Light mode: an edge all
// around in the tone of the heading, to see the code better (requests of the user, 2026-12-23, for the light mode, then for both). A light
// line above, for a little relief. The system shown, and the one under the pointer: a wash, dark where the heading is as
// light as its text allows, light on the deeper headings of the dark mode. nk-code-line: the edge of a block with a grey
// heading; in dark mode that heading is too close to the paper to draw an edge, so the base 800
const codeTones = (mode) => [
	...strongTableLines(mode, FLEXOKI.base, FLEXOKI.base[mode === "dark" ? "paper" : "black"]),
	...selectionLines(mode, { deep: "#164F4A", paper: FLEXOKI.base.paper, pale: "#A2DECE", ink: FLEXOKI.base.black }),
	// The main tab of the sidebar that is shown: the paper in light mode, brighter than the others; the theme mixes one in dark mode
	...(mode === "dark" ? [] : ["nk-sidebar-tab-on: <<colour nk-bg>>"]),
	...codeTints(mode, FLEXOKI, FLEXOKI.base.paper),
	...(mode === "dark"
		? ["nk-code-edge: 100%", `nk-code-line: ${FLEXOKI.base["800"]}`, "nk-code-mark-ink: 10%", "nk-code-mark-tone: #FFFFFF", "nk-code-tab: #FFFFFF1C", "nk-code-hover: #FFFFFF0F", "nk-code-sheen: #FFFFFF1F"]
		: ["nk-code-edge: 100%", `nk-code-line: ${codeTints(mode, FLEXOKI, FLEXOKI.base.paper)[0].split(": ")[1]}`, "nk-code-mark-ink: 25%", "nk-code-mark-tone: #000000", "nk-code-tab: #0000004D", "nk-code-hover: #00000026", "nk-code-sheen: #FFFFFF33"]),
];
// Veil of the fields over what holds them (nk-relief-ground), so that they take the tint of a callout. Light mode: over a
// tiddler, it gives the ground of the editor; dark mode: between the tiddler and the page (user, 2026-12-29)
const VEIL = { light: "#100F0F0E", dark: "#00000040" };
// Edge of a button in dark mode: its ground at 58%, near the tone of its side (styles/controls-relief)
const sideTone = (c) => { const [L, C, h] = toOklch(c); return inGamut(L * 0.58, C * 0.58, h); };
const TONED = {
	"field-bg": { dark: (hex) => ["base", toHex(over(parse(VEIL.dark), parse(hex("bg"))))] },
	// The frame round the content of the tabs, and the line under the row: a stroke of ink, darker than the other
	// lines, so that one can tell it from the edge of a field inside (choice of the user, 2026-12-23, boards
	// C:\transit\unification-tw\bordures-*.png, F), then with a discreet reminder of the accent, the colour of the
	// bar of the active tab, removed the next day (request of the user, 2026-12-24: a neutral grey, no hue): the ink
	// alone (C:\transit\TW-Themes\onglets-fermeture, variant 1), then a little fainter, by a fifth, more subtle (request
	// of the user, the same day).
	// tab-edge: the edges of the tabs, at the contrast they had too; not drawn in light mode.
	"tab-line": { light: tint("base", "tx", 0.34, "bg"), dark: tint("base", "tx", 0.25, "bg") },
	"tab-edge": { light: tint("base", "tx", 0.31, "bg"), dark: tint("base", "tx", 0.25, "bg") },
	// Strips of 2 callouts (request of the user, 2026-12-23). Example, light mode: the magenta 600 was too strong.
	// Success, dark mode: the green 400, an olive, did not go with the leaf green of its ground
	"example-line": { light: () => ["magenta", inGamut(0.6, 0.13, toOklch(FLEXOKI.magenta["600"])[2])] },
	"success-line": { dark: () => ["green", inGamut(0.74, 0.14, rad(138))] },
	// Marked lines of a code block. Light mode: between the base 100 and 150, 1.22:1 on the ground. Dark mode: between
	// the base 950 and 900, 1.16:1
	"code-mark": { light: () => ["base", "#E0DED3"], dark: () => ["base", "#20201F"] },
	"code-ground": { light: (hex) => ["base", toHex(over({ ...parse(hex("bg")), a: 0.3 }, parse(hex("inset"))))] },
	// Plain buttons hovered and pressed, light mode: a wash of cyan, paler than its steps
	"button-bg": { dark: () => ["cyan", "#18514C"] },
	"button-bg-hover": { light: () => ["cyan", "#7FCCBC"], dark: () => ["cyan", "#144640"] },
	"button-bg-active": { light: () => ["cyan", "#77C5B5"], dark: () => ["cyan", "#113D38"] },
	// The red between the 700 and the 800 of Flexoki, at 7:1 under the text in dark mode, where the 700 is at 6.4:1
	"button-edge": { light: (hex) => ["cyan", hex("highlight-link")], dark: () => ["cyan", "#0D2F2C"] },
	"button-primary-edge": { light: (hex) => ["cyan", hex("link")], dark: (hex) => ["cyan", sideTone(hex("link"))] },
	"button-danger-edge": { dark: (hex) => ["red", sideTone(hex("button-danger"))] },
	"button-danger": { dark: () => ["red", "#80241F"] },
	"button-danger-hover": { light: () => ["red", "#80241F"] },
	// Icons, dark mode: the tone of the muted text, Lc 60 at least (choice of the user, 2026-12-27, on a board; Lc 54 before)
	"icon": { dark: (hex) => ["base", hex("tx-muted")] },
	"tx-muted-2": { dark: (hex) => ["base", hex("tx-muted")] },
	"untagged": { light: (hex) => ["base", hex("surface-2")], dark: (hex) => ["base", hex("icon")] },
	// Tag pills, dark mode: solid cyan, black ink (gouache, 2026-12-22). Before, from 2026-12-19: the cyan
	// 150 on the most vivid deep teal. Light mode unchanged.
	"tag-bg": { light: () => ["cyan", inGamut(0.91, 0.047, rad(171))], dark: () => solid("cyan", 60) }, // light: a hair from the cyan 100
	// Highlighted text (mark, @@). Light mode (request of the user, 2026-12-22: the hues of the dark
	// mode): a pale blue, OKLCH 0.92 0.04 234, as far
	// from the paper as the yellow it replaces (OKLab 0.087 and 0.084). The blue 50 of Flexoki was too
	// faint (0.059, request of the user), and on its blue 100 the links, at Lc 75, came out nearly black; a yellow before (#FFE5AF, OKLCH 0.93
	// 0.075 85). Dark mode (choice of the user, 2026-12-22, board
	// C:\transit\TW-Themes\folio-sombre-surlignage.png, variant 3): the blue 850 of Flexoki as it is, matt
	// and lighter than the notifications; text and links keep their colours, the links at Lc 62 there
	// (Lc 60 accepted on the highlight, still 7:1). Refused: a deep blue of chroma 0.105 (#021B52, "electric",
	// a few hours the same day), matt blues at Lc 65 (#0F2040, #1A1F41, too faint), a line of blue under the
	// text (removed in both modes the same day), solid ochre (black ink and black links, tried a few hours
	// the same day), the brown of the yellow 850, magenta.
	"highlight-bg": {
		light: () => ["blue", inGamut(0.92, 0.04, rad(234))],
	},
	// Links on highlighted text and tinted grounds: in dark mode, those of the text. Light mode, a hair deeper since
	// 2026-12-30 (choice of the user, on a board): Lc 75 on the callouts and the totals of the tables with the grain too
	"highlight-link": { light: () => ["cyan", "#004A45"], dark: (hex) => ["cyan", hex("link")] },
	"highlight-link-ext": { light: () => ["blue", "#003F81"], dark: (hex) => ["blue", hex("link-ext")] },
	"highlight-link-visited": { light: () => ["purple", "#4D2E89"], dark: (hex) => ["purple", hex("link-visited")] },
	// Selection in the editor, light mode: OKLCH 0.882 0.065 240, the blue that stands out most from the
	// editor where the darkened code reaches Lc 75; on the blue 150 even black hardly does (2026-12-22)
	"editor-selection-bg": { light: () => ["blue", inGamut(0.882, 0.065, rad(240))] },
	// Other occurrences of the word selected in the editor: the selection at 45% over the editor, 50% in
	// dark mode, where 35% and 45% were too faint and 55% too visible (requests of the user, 2026-12-22)
	"editor-match-bg": {
		light: tint("blue", "editor-selection-bg", 0.45, "inset"),
		dark: tint("blue", "editor-selection-bg", 0.5, "inset"),
	},
	// Grounds of what the core draws with its own keys (alert-*, message-*, notification-*), in a tiddler or with another
	// theme (request of the user, 2026-12-23)
	"alert-bg": { dark: () => strong("red") },
	"message-bg": { dark: () => even("blue") },
	// Differences between two texts, dark mode (choice of the user, 2026-12-29, board
	// C:\transit\TW-Themes\folio\differences-sombre, variant 2): the 900 of Flexoki hardly showed on the tiddler.
	// A leaf green, like the callout "success", further from the red than the olive; the red of the alerts. As light
	// as the signs of the line breaks (muted text) allow, at Lc 60: no margin left
	// Light mode (choice of the user, 2026-12-30, board C:\transit\TW-Themes\largeur-lecture, variant 2): the 100 of Flexoki
	// was a washed-out olive. The same leaf green, the furthest from the red of the three shown; a little above the chroma of
	// Flexoki at this lightness (0.110 against 0.098)
	"insert-bg": { light: () => ["green", "#BDEBA0"], dark: () => ["green", "#19360D"] },
	"delete-bg": { dark: () => ["red", "#541A17"] },
};
// The published steps of Flexoki, as they are (choice of the user, 2027-01-02, variant 1 of the board
// C:\transit\TW-Themes\flexoki\refonte): "hue step" in light mode, in dark mode. Each is the step nearest to the 600 (light mode) or
// the 400 (dark mode) that reaches the thresholds of scripts/palettes.mjs. Refused: titles in ink and grey buttons (variant 2).
// null: the tone calculated below stays. Refused there, both modes: the olive of Flexoki for the keywords and the callout
// "success"; dark mode: the blue 100 for the external links. The other green grounds (added text, tables, headings of code) keep
// the leaf green of that callout too; so do the highlighter and the selection of the editor their blues: the blue 50 was too faint.
const PUBLISHED = {
	"link": ["cyan 800", "cyan 150"], "link-ext": ["blue 700", null], "link-visited": ["purple 600", "purple 150"],
	"highlight-link": ["cyan 800", "cyan 100"], "highlight-link-ext": ["blue 800", null], "highlight-link-visited": ["purple 700", "purple 100"],
	"hl-string": ["cyan 800", "cyan 150"], "hl-number": ["purple 700", "purple 150"], "hl-function": ["orange 800", "orange 150"],
	"hl-constant": ["yellow 850", "yellow 200"], "hl-variable": ["blue 700", "blue 100"], "hl-invalid": ["red 700", "red 100"],
	"hl-feature": ["magenta 700", "magenta 100"],
	"site-title": ["magenta 600", "magenta 300"], "quote-bar": ["magenta 600", "magenta 300"],
	"button-bg": ["cyan 200", "cyan 800"], "button-bg-hover": ["cyan 150", "cyan 850"], "button-bg-active": ["cyan 100", "cyan 900"],
	"button-edge": [null, "cyan 900"], "button-primary-edge": [null, "cyan 700"],
	"button-danger": ["red 700", "red 800"], "button-danger-hover": ["red 800", "red 850"], "button-danger-active": ["red 850", "red 900"],
	"tag-bg": ["cyan 100", "cyan 200"], "delete-bg": ["red 100", "red 850"],
	"info-line": ["blue 600", "blue 400"], "warning-line": ["yellow 600", "yellow 400"], "danger-line": ["red 600", "red 400"],
	"abstract-line": ["cyan 600", "cyan 400"], "tip-line": ["orange 600", "orange 400"], "question-line": ["purple 600", "purple 400"],
	"example-line": ["magenta 600", "magenta 400"],
};
// The same for the tints: callouts (head, body, icon), header cells of the tables and their lines, headings of code and their bars
const PUBLISHED_TINTS = {
	...Object.fromEntries(Object.entries({
		info: ["150 50 850", "700 900 100"], warning: ["200 50 850", "800 950 150"], danger: ["150 50 850", "700 900 100"],
		abstract: ["200 50 850", "800 900 150"], tip: ["150 50 850", "800 900 150"], question: ["150 50 800", "700 900 150"],
		example: ["150 50 850", "700 900 100"],
	}).flatMap(([kind, modes]) => ["head", "body", "icon"].map((part, i) => [`nk-${kind}-${part}`, modes.map((m) => `${KIND_HUES[kind]} ${m.split(" ")[i]}`)]))),
	...Object.fromEntries(["red", "orange", "yellow", "cyan", "blue", "purple", "magenta"].flatMap((h) => [
		[`nk-thead-${h}`, [`${h} 50`, `${h} 900`]], [`nk-thead-${h}-line`, [`${h} 200`, `${h} 950`]],
		[`nk-code-${h}`, [`${h} ${["orange", "yellow", "cyan"].includes(h) ? 800 : 700}`, `${h} 800`]], [`nk-code-${h}-bar`, [`${h} 700`, `${h} 400`]],
	])),
};
const ROLES = [
	// Backgrounds and borders (fixed)
	["bg", "base", "paper", "950"], // tiddlers
	["bg-2", "base", "50", "black"], // page, behind the tiddlers
	["inset", "base", "50", "black"], // code blocks, editor, info panel
	["field-bg", "base", "50", "950"], // fields and editor; dark mode: TONED
	// Drop-down menus and lists: the paper in light mode, the ground of the fields in dark mode (request of the user,
	// 2026-12-27: the same everywhere, the lists that the browser draws included)
	["menu-bg", "base", "paper", "black"],
	// Marked lines of a code block of TW-Components: a grey of the family of the ground (requests of the user, 2026-12-23).
	// Both modes in TONED. Light mode: not the paper, too close to the ground, nor a highlighter yellow, nor the base 150,
	// a little too strong. Dark mode: the base 950 was too faint, the base 900 too strong. The colours of the code are stronger on it, for 7:1 and
	// Lc 75: they take a share, nk-code-mark-ink, of black or white, nk-code-mark-tone
	["code-mark", "base", "150", "900"],
	// The rest of that block: its ground, in light mode a little lighter than the other insets, so that the code keeps
	// 7:1 under the grain of the paper (TONED); its heading, the grey of the title of a callout "note" (request of the
	// user, 2026-12-23: too pale before); see codeTones
	["code-ground", "base", "50", "black"],
	// Code: the paper (inline code: styles/typography of Theme Base, without a key of its own). A raspberry tried for a day
	// drew the eye before the links
	["code-bg", "base", "paper", "950"],
	// Inline code in the CodeMirror editor, whose own ground is close to code-bg: the former grey, or it would not be seen
	["surface", "base", "100", "900"], // tabs, table header, drop-down tabs
	["surface-2", "base", "150", "850"], // table footer, selected list items
	["ui", "base", "150", "850"], // subtle borders and dividers
	// Lines of the interface (tables, tabs, hr, tiddlers, modals): soft in both modes, the grey of the
	// line under a tiddler title (choice of the user, 2026-12-20). Decorative, so no APCA minimum: at
	// Lc 15 the dark mode went up to base 600, much heavier than in light mode. Borders of the fields,
	// buttons and menus are not concerned (ui-field).
	["ui-2", "base", "200", "800"],
	["ui-3", "base", "300", "700", [["bg", 0, 15]]], // scrollbars
	// Bar of the quotes: the magenta of the titles (choice of the user, 2026-12-29, on a board; a grey in light mode and an
	// ochre in dark mode before). The bullets of the lists take it too: styles/components of Folio
	["quote-bar", "magenta", "600", "400", [["bg", 4.5, 45], ["bg-2", 4.5, 45]]],
	// Border of the edit fields and drop-down menus: 7:1 (choice of the user, 2026-12-25; WCAG 1.4.11 asks 3:1) on every surface they
	// stand on (tiddler, page for the sidebar search, inset for the modal footer); the field and the
	// button have nearly the colour of the tiddler, so their border is what shows where they are.
	["ui-field", "base", "300", "600", [["bg", 7, 0], ["bg-2", 7, 0], ["inset", 7, 0]]],
	// Alerts of the core (errors, lost connection): the soft red of Flexoki (choice of the user,
	// 2026-12-19, board plan7/alertes.html, variant D; yellow before). Notifications ("saved"…) are
	// not errors: the blue of the messages (message-bg), yellow until 2026-12-23.
	["alert-bg", "red", "50", "950"],
	// The panels out of the flow (styles/notices): the paper in light mode, two steps lighter than the
	// tiddler in dark mode, where the tiddler colour hardly stood out from the page (2026-12-20).
	["panel-bg", "base", "paper", "850"],
	// The strip of each kind, on the callouts and on the panels out of the flow; the grounds and the icons: scripts/kinds.mjs
	...Object.entries(KIND_HUES).map(([kind, hue]) => [`${kind}-line`, hue, "600", { info: "200", abstract: "300" }[kind] ?? "400", [["bg", 3, 45]]]),
	["note-line", "base", "600", "400", [["bg", 3, 45]]],
	["message-bg", "blue", "50", "950"],
	["highlight-bg", "blue", "50", "850"],
	["highlight-tx", "base", "950", "100", [["highlight-bg", 7, 75]]],
	["tag-bg", "cyan", "100", "850"],
	["tag-tx", "base", "900", "black"], // text of the tag pills: the body text, black ink in dark mode
	["insert-bg", "green", "100", "900"],
	["delete-bg", "red", "100", "900"],
	// The CodeMirror editor has a blue of its own: it draws the selection behind the colours of the code
	["editor-selection-bg", "blue", "150", "800"],
	["editor-match-bg", "blue", "50", "900"], // the other occurrences of the selected word (TONED)
	["footnote-bg", "blue", "50", "950"],
	["on-accent", "base", "paper", "black"], // text on a solid accent background
	// Veil behind a modal: black in both modes. It was the text colour, which in dark mode lit the
	// whole screen (request of the user, 2026-12-20)
	["backdrop", "base", "black", "black"],
	// Text. APCA levels by role (APCA readability criterion, bronze level): body text Lc 90
	// preferred, 75 minimum; other content text and icons 60; borders 15.
	// The user's rule (2026-12-08): body text, links, titles and code >= Lc 75 in both modes,
	// links never underlined; links in dark mode Lc 65 (2026-12-22, LINK_DARK above). Body text reaches Lc 90 in light mode, where it costs nothing; in
	// dark mode Lc 90 would need near-white text, against the "soft dark mode" rule, so 85: the
	// silver level of APCA asked Lc 83.5 for 17px text at weight 400 (choice of the user, 2026-12-11:
	// 17px kept then, weight and contrast raised instead; muted text stays at Lc 60, 25 points below).
	// A Lc given as [light, dark] differs by mode.
	// Since 2026-12-25 (choice of the user) one muted text only, 4.5:1 and Lc 60 on every ground, set apart by its
	// colour and its size (styles/typography); all the rest at 7:1, the sidebar and the tabs (tx-2) included.
	["tx", "base", "900", "200", [["bg", 7, [90, 85]], ["bg-2", 7, 75], ["inset", 7, 75], ["surface", 7, 60], ["surface-2", 7, 60], ["panel-bg", 7, 75]].concat(["alert-bg", "message-bg", "insert-bg", "delete-bg", "editor-selection-bg", "footnote-bg"].map((b) => [b, 7, 60]))],
	// Terms of the definition lists (dt, bold; styles/typography.tid), a little lighter than the body
	// text in light mode (request of the user, 2026-12-12): at Lc 90, the level of the body text rule,
	// where base 900 gives Lc 100; 7:1 alone would reach the muted text (tx-2) and lose the hierarchy.
	// Dark mode: body text.
	["tx-term", "base", "600", "100", [["bg", 7, [90, 85]]]],
	["title", "base", "950", "100", [["bg", 7, 75]]],
	["tx-2", "base", "600", "500", [["bg", 7, 60], ["bg-2", 7, 60], ["surface", [7.3, 7], 60]]],
	// Muted text in the tiddlers (muted-foreground, tiddler-subtitle-foreground), further from the body
	// text than tx-2, which stays that of the sidebar and of the tabs (choice of the user, 2026-12-23,
	// moderate variant): level AA is enough here, but 5.8:1 in light mode so that it keeps 4.5:1 on the
	// grey surfaces. Never below Lc 60 (rule of the user): in dark mode this gives the grey of tx-2, Lc 52
	// was tried and refused the same day. At 7:1 since 2026-12-30 (level AAA for every text), and no more, so
	// that it stays apart from the body text: one tone for the paper, two deeper ones for the darker grounds (choice of the user
	// on a board, with a size of 14px; refused: 8:1 everywhere, too close to the body text, and a blacker body text).
	["tx-muted", "base", "600", "500", [["bg", 7, 60], ["surface", [1, 4.5], [0, 60]], ["alert-bg", [1, 4.5], [0, 60]]]],
	// On the page (a little more there, for the grain of its wood and for the callouts), in the fields and on the tinted grounds. Dark mode: the same tone (TONED)
	["tx-muted-2", "base", "600", "500", [["bg-2", 7.75, 60], ["field-bg", 7, 60], ["alert-bg", 7, 60], ["message-bg", 7, 60]]],
	["tx-muted-strong", "base", "600", "500", ["surface", "surface-2", "panel-bg", "alert-bg", "message-bg"].map((b) => [b, 7, 60])],
	["icon", "base", "500", "600", [["bg", 7, 60], ["bg-2", 7, 60]]], // dark mode: TONED
	["untagged", "base", "200", "600"], // the pill "untagged": pale in light mode, for its text to reach 7:1 (TONED)
	// Links: LINK_LIGHT and LINK_DARK above
	["link", "cyan", "600", "400", [["bg", 7, 75], ["panel-bg", 7, 75], ["bg-2", 4.5, [60, 75]]]],
	["link-ext", "blue", "600", "400", [["bg", 7, 75], ["panel-bg", 7, 75], ["bg-2", 4.5, [60, 75]]]],
	["link-visited", "purple", "600", "400", [["bg", 7, 75], ["panel-bg", 7, 75], ["bg-2", 4.5, [60, 75]]]],
	// The same links on a tinted ground (highlighted text, callouts, header cells, page, notices; styles/links and
	// styles/components), deeper in light mode, those of the text in dark mode
	...[["highlight-link", "cyan"], ["highlight-link-ext", "blue"], ["highlight-link-visited", "purple"]]
		.map(([k, hue]) => [k, hue, "600", "400", ["highlight-bg", "bg-2", "surface", "alert-bg", "message-bg", "footnote-bg"].map((b) => [b, 7, 75])]),
	// Plain site title and tiddler titles (choice of the user, 2026-12-21): the magenta of Flexoki, 600 as it
	// is in light mode; in dark mode its 400 (#CE5D97, Lc 35) lightened just to Lc 45. Large text only.
	["site-title", "magenta", "600", "400", [["bg", 4.5, 45], ["bg-2", 4.5, 45]]],
	// Syntax highlighting (highlight.js, styles/highlight.tid; 2026-12-09, the user asked for the colours
	// of Flexoki): the "Mappings" table of stephango.com/flexoki, one accent per kind of token, 600 in
	// light mode and 400 in dark mode; kinds it does not list follow the VS Code theme of the author
	// (kepano/flexoki, vscode/). Code is held to the rule of the user, 7:1 and Lc 75 on the code
	// background; comments, secondary text there, 7:1 and Lc 60 (Flexoki: very muted, tx-3).
	["hl-comment", "base", "300", "700", [["inset", 7, 60], ["field-bg", 7, 60]]],
	["hl-punct", "base", "600", "500", [["inset", 7, 75], ["field-bg", 7, 75]]], // punctuation, operators (tx-2)
	["hl-keyword", "green", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]],
	["hl-string", "cyan", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]],
	["hl-number", "purple", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]],
	["hl-function", "orange", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]], // functions, classes
	["hl-constant", "yellow", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]], // constants, literals, types
	["hl-variable", "blue", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]], // variables, attributes, tags
	["hl-invalid", "red", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]], // invalid, imports, deletions
	["hl-feature", "magenta", "600", "400", [["inset", 7, 75], ["field-bg", 7, 75]]], // language features, meta, built-ins
	["danger", "red", "600", "400", [["alert-bg", [7, 4.5], [60, 45]], ["bg", [3, 7], [45, 58]], ["panel-bg", 4.5, 45]]],
	// Titles and count of an alert, on its ground
	["alert-tx", "red", "600", "400", [["alert-bg", 7, 60]]],
	["info", "blue", "600", "400", [["message-bg", 7, 60]]],
	["warning", "yellow", "600", "400", [["bg", 3, 45]]],
	["success", "green", "600", "400", [["bg", 3, 45]]],
	// The same as text: the status of a plugin (2026-12-23), a small text, so 7:1
	["warning-tx", "yellow", "600", "400", [["bg", 7, 60]]],
	["success-tx", "green", "600", "400", [["bg", 7, 60]]],
	["download-bg", "green", "600", "400", [["on-accent", 7, 60, "under"]]],
	["tab-line", "base", "300", "700"], // frame of the tabs (TONED)
	["tab-edge", "base", "200", "800"], // edges of the tabs (TONED)
	// Plain buttons: a frame in the accent on the ground of the tiddler, washed with cyan when hovered and pressed (choice of
	// the user, 2026-12-28, on a board: the main button is already a solid green, a second one is not needed)
	["button-bg", "cyan", "200", "800"], // dark mode: TONED
	["button-bg-hover", "cyan", "50", "900"], // light mode: TONED
	["button-bg-active", "cyan", "100", "850"], // light mode: TONED
	// Button of a permanent deletion: a solid red, not too vivid (choice of the user, 2026-12-28, on a
	// board; a red frame alone before)
	["button-danger", "red", "700", "700"], // dark mode: TONED
	["button-danger-hover", "red", "700", "800"], // light mode: TONED
	["button-danger-active", "red", "800", "800"],
	["button-danger-tx", "base", "paper", "100"],
	["button-danger-edge", "red", "700", "800"], // dark mode: TONED
	// Edge of the plain buttons (TONED): the accent in light mode; in dark mode, the tone of the side of the button. A bright
	// edge caught the eye more than the label, which tells the button by itself (choice of the user, 2026-12-29, on a
	// board). The knob of the sliders, without a label, keeps the bright one: nk-knob-edge
	["button-edge", "cyan", "600", "900"],
	["button-primary-edge", "cyan", "600", "900"], // the main action, the same day
];

// ---------- Keys read by the theme: KEYS, scripts/palette-keys.mjs ----------

// Text selected in the CodeMirror editor: in dark mode the colours of the code are mixed with the paper,
// 60 / 40 (styles/codemirror.tid): pastels, on which the blue behind is seen better, all at 7:1 and Lc 75
// on it, comments Lc 71 (requests of the user, 2026-12-22; a plain light text lost the syntax). In light
// mode they are mixed with the black ink in the same way, all at 7:1 and Lc 75 (request of the user, the
// same day: as they were, 4.9:1 on the blue 150). Checked in scripts/palettes.mjs
const EDITOR_SELECTION_TX = { light: "base-black", dark: "base-paper" };

// Near duplicates: two tones found apart that land a hair from each other. The first gives way to the second, which
// keeps every threshold (choice of the user, 2026-12-27, on a board). Not merged: the ground of the code blocks in
// light mode (base-34), on which the marked lines would stand out less.
const MERGED = {
	light: { "base-304": "base-300" },
	dark: { "base-290": "base-277", "blue-899": "blue-887" },
};

// ---------- Building one variant ----------

function build(mode) {
	const dark = mode === "dark";
	const roles = new Map(); // role → { hue, step }; step: of Flexoki, or the number of a tone, colour in tones
	const tones = new Map(); // "hue-number" → hex
	// Name of a tone: the step of Flexoki or the tone already made that has this colour, else the number of its lightness
	// between two steps, the next free one when another tone has it or when it is that of a step
	const toneStep = (hue, c) => {
		const scale = FLEXOKI[hue];
		const known = Object.keys(scale).find((s) => scale[s] === c) ?? [...tones].find(([k, v]) => k.startsWith(`${hue}-`) && v === c)?.[0].slice(hue.length + 1);
		if (known) return known;
		let n = stepNumber(Object.entries(scale).map(([s, v]) => [s, toOklch(v)[0]]), toOklch(c)[0]);
		while (scale[n] || tones.has(`${hue}-${n}`)) n++;
		tones.set(`${hue}-${n}`, c);
		return String(n);
	};
	const colour = (hue, step) => tones.get(`${hue}-${step}`) ?? FLEXOKI[hue][step];
	const hex = (r) => colour(roles.get(r).hue, roles.get(r).step);
	const published = (pair) => pair?.[dark ? 1 : 0]?.split(" ");
	for (const [name, hue, lightStep, darkStep, checks = []] of ROLES) {
		const own = published(PUBLISHED[name]);
		if (own) {
			roles.set(name, { hue: own[0], step: own[1] });
			continue;
		}
		if (TONED[name]?.[mode]) {
			const [h, c] = TONED[name][mode](hex);
			const step = toneStep(h, c);
			roles.set(name, { hue: h, step });
			continue;
		}
		const steps = hue === "base" ? BASE_STEPS : STEPS;
		let i = steps.indexOf(dark ? darkStep : lightStep);
		const mixed = () => over({ ...parse(hex("bg")), a: TIDDLER_OPACITY }, parse(hex("bg-2")));
		const seen = (o) => [o].concat(o === "bg" ? [mixed(), over({ r: 255, g: 255, b: 255, a: GLOSS[mode] }, mixed())] : []);
		const passes = (c) => checks.every(([other, min, lc, under]) => seen(other).every((ob) => {
			const me = parse(c), o = typeof ob === "string" ? parse(hex(ob)) : ob;
			const [t, b] = under ? [o, me] : [me, o];
			return ratio(t, b) >= (Array.isArray(min) ? min[dark ? 1 : 0] : min) && Math.abs(apca(t, b)) >= (Array.isArray(lc) ? lc[dark ? 1 : 0] : lc);
		}));
		// Syntax colours (request of the user, 2026-12-19: less washed out, not brighter). Dark mode: each
		// accent at the lowest OKLCH lightness at which it still passes, chroma up to CODE_CHROMA times that of
		// Flexoki where the gamut holds it (at the shared 0.87 of the links they were pastels, the blue
		// glaring). Light mode: the lightness of the links, the green turned from Flexoki's hue (123, olive,
		// dull once darkened) to a leaf green.
		if (name.startsWith("hl-") && hue !== "base") {
			const [, C0, h0] = toOklch(FLEXOKI[hue][steps[i]]);
			const h = !dark && hue === "green" ? rad(LEAF_HUE) : h0, C = dark ? C0 * (hue === "cyan" ? 1 : CODE_CHROMA) : C0; // cyan, the hue of the accent: less flashy (2026-12-20)
			let L = ACCENT_TEXT_L[mode], c = inGamut(L, C, h);
			// light mode: a hair darker where the leaf green just misses 7:1
			if (!dark) while (L > 0.38 && !passes(c)) c = inGamut(L -= 0.002, C, h);
			if (!passes(c)) throw new Error(`${mode}: role ${name} no longer passes its thresholds`);
			if (dark) while (passes(inGamut(L - 0.002, C, h))) c = inGamut(L -= 0.002, C, h);
			const step = toneStep(hue, c);
			roles.set(name, { hue, step });
			continue;
		}
		if (ACCENT_TEXT.has(name)) {
			const [, C0, h] = toOklch(FLEXOKI[hue][steps[i]]);
			const links = dark ? LINK_DARK : LINK_LIGHT, own = name in links;
			if (own && links[name] === null) {
				if (!passes(FLEXOKI[hue][steps[i]])) throw new Error(`${mode}: role ${name} (${hue}-${steps[i]}) no longer passes its thresholds`);
				roles.set(name, { hue, step: steps[i] });
				continue;
			}
			const L = own ? links[name] : ACCENT_TEXT_L[mode], c = inGamut(L, C0, h);
			if (!passes(c)) throw new Error(`${mode}: role ${name} (${hue} at OKLCH lightness ${L}) no longer passes its thresholds`);
			const step = toneStep(hue, c);
			roles.set(name, { hue, step });
			continue;
		}
		if (OKLCH.has(name) && !passes(FLEXOKI[hue][steps[i]])) {
			const [L0, C0, h] = toOklch(FLEXOKI[hue][steps[i]]);
			let L = L0, c;
			while (!passes(c = inGamut(L, C0, h))) {
				L += dark ? 0.002 : -0.002;
				if (L <= 0 || L >= 1) throw new Error(`${mode}: no OKLCH lightness of ${hue} passes for role ${name}`);
			}
			const step = toneStep(hue, c);
			roles.set(name, { hue, step });
			continue;
		}
		while (!passes(FLEXOKI[hue][steps[i]])) {
			i += dark ? -1 : 1;
			if (i < 0 || i >= steps.length) throw new Error(`${mode}: no step of ${hue} passes for role ${name}`);
		}
		roles.set(name, { hue, step: steps[i] });
	}
	for (const [role, [hue, light, night]] of Object.entries(PLAIN_ROLES)) roles.set(role, { hue, step: dark ? night : light });
	// Base colours in use
	const used = new Set([...roles.values()].map(({ hue, step }) => `${hue}-${step}`));
	used.add(EDITOR_SELECTION_TX[mode]);
	if (dark) for (const h of HOLO) used.add(`${h}-${HOLO_STEP.dark}`);
	const holo = (h) => {
		if (dark) return `<<colour nk-flexoki-${h}-${HOLO_STEP.dark}>>`;
		const p = parse(hex("bg")), a = parse(FLEXOKI[h][HOLO_STEP.light]);
		return "#" + ["r", "g", "b"].map((k) => Math.max(0, p[k] - a[k]).toString(16).padStart(2, "0")).join("").toUpperCase();
	};
	const value = (v) => {
		if (v.startsWith("=")) return `<<colour ${v.slice(1)}>>`;
		if (roles.has(v)) return `<<colour nk-${v}>>`;
		return v;
	};
	// Tones of the visual effects, for the tiddler (alone, and mixed with the page) and the page
	const effects = effectTones(mode, { bg: hex("bg"), page: hex("bg-2"), opacity: TIDDLER_OPACITY });
	// An active element stands out (requests of the user, 2026-12-19). In light mode it is lifted by
	// soft shadows, black at 14% (nk-lift, variant 1 of the board); the selected tab also
	// loses its grey border (nk-tab-edge), which made it look like an inactive tab under a
	// shadow. In dark mode nothing but its sharp ring or bar: the glow tried there (primary at 35%,
	// nk-glow and nk-tab-glow) was removed the same day, as light colours on a dark
	// background already seem to bleed (halation, worse with astigmatism); the keys stay, transparent.
	const stateLines = [
		`nk-glow: transparent`,
		`nk-tab-glow: transparent`,
		`nk-lift: ${dark ? "transparent" : "#100F0F24"}`,
		// The shadow under form buttons, check boxes and radio buttons (styles/controls)
		`nk-control-shade: ${dark ? "#00000080" : "#100F0F29"}`,
		// The shadow under the framed content of the tabs: very light in light mode, light and wider in
		// dark mode (choice of the user, 2026-12-23; styles/controls)
		`nk-tab-content-shade: ${dark ? "transparent" : "#100F0F29"}`,
		`nk-tab-content-shade-wide: ${dark ? "#00000080" : "transparent"}`,
		// stronger, for the buttons and, in dark mode, for the tiddlers (request of the user, 2026-12-20)
		`nk-button-shade: ${dark ? "#000000B3" : "#100F0F38"}`,
		// softer in dark mode since 2026-12-21 (request of the user: full black was too strong)
		`nk-tiddler-shade: ${dark ? "#00000099" : "#100F0F29"}`,
		// The two layers of the shadow under the tiddlers, close and wide (themes: styles/tiddlers-paper
		// of Folio). Light mode: crisp on the edge, like a sheet laid on the page (choice of the user, 2026-12-23)
		`nk-tiddler-shade-near: ${dark ? "#0000005C" : "#100F0F3D"}`,
		`nk-tiddler-shade-far: ${dark ? "#0000004D" : "#100F0F24"}`,
		// Dark mode only: one more layer, as short as the others, or the shadow would not show on a page
		// that is nearly black (themes: styles/tiddlers-paper of Folio)
		`nk-tiddler-shade-deep: ${dark ? "#000000D9" : "transparent"}`,
		// The border of the tiddlers (themes: styles/tiddlers-edge of Folio): none, the shadow
		// alone sets them off, like a sheet of printing paper (choice of the user, 2026-12-23; in dark
		// mode, a thin light was there before)
		`nk-tiddler-edge: transparent`,
		// Relief of the controls (styles/controls-relief; user, 2026-12-29): veil of the fields, sharp wall at their top,
		// light at their foot; shade cast by what stands out, tone of its side, light on its upper rim
		`nk-relief-ground: ${VEIL[mode]}`, `nk-relief-wall: ${dark ? "#000000E6" : "#100F0F2E"}`,
		`nk-relief-lip: ${dark ? "#FFFCF040" : "#FFFCF0"}`, `nk-relief-cast: ${dark ? "#000000CC" : "#100F0F38"}`,
		`nk-relief-side: ${dark ? "#000000" : "#100F0F"}`, `nk-relief-shine: ${dark ? "#FFFCF038" : "#FFFCF0B3"}`, `nk-relief-shine-deep: ${dark ? "#FFFCF038" : "#FFFCF033"}`,
		"nk-search-bg: <<colour nk-inset>>", "nk-search-tx: <<colour nk-hl-string>>", // cyan (user, 2026-12-29, on a board)
		// inner relief of the search of the sidebar: a black shade cannot be seen on the black of a dark field
		`nk-field-shade: ${dark ? "#000000" : "#100F0F29"}`,
		`nk-field-lip: ${dark ? "#FFFCF01F" : "transparent"}`,
		// The shade on the edge of an inactive tab where it goes under its content (styles/controls)
		`nk-tab-shade: ${dark ? "#00000052" : "#100F0F1F"}`,
		`nk-tab-edge: ${dark ? hex("tab-edge") : "transparent"}`,
		// The line under a tiddler title (styles/typography), the same grey as the other lines
		`nk-title-rule: ${hex("ui-2")}`,
	];
	const kindTints = tints(mode, hex);
	const inSteps = (line) => { const [key] = line.split(": "), own = published(PUBLISHED_TINTS[key]); return own ? `${key}: ${FLEXOKI[own[0]][own[1]]}` : line; };
	// The near duplicates, once every colour has its name; a name that changed is an error, not a merge silently lost
	const merged = MERGED[mode];
	for (const [gone, kept] of Object.entries(merged)) {
		if (!used.has(gone) || !used.has(kept)) throw new Error(`${mode}: no ${used.has(gone) ? kept : gone} to merge (MERGED)`);
		used.delete(gone);
	}
	const follow = (line) => line.replace(/<<colour nk-flexoki-([\w-]+)>>/, (all, k) => (merged[k] ? `<<colour nk-flexoki-${merged[k]}>>` : all));
	const order = (k) => { const [h, s] = k.split("-"); return Object.keys(FLEXOKI).indexOf(h) * 2000 + ({ paper: 0, black: 975 }[s] ?? Number(s)); };
	const name = dark ? "Flexoki 2 (Dark)" : "Flexoki 2 (Light)";
	return [
		`title: ${prefix}flexoki-2-${mode}`,
		`name: ${name}`,
		// French: src/theme-base/language/fr-FR/descriptions.multids
		`description: ${dark ? "Ink on black paper, after Flexoki: pink and blue-green" : "Ink on cream paper, after Flexoki: pink and blue-green"}. Maximum readability (contrast AAA, Lc 85+).`,
		"credit: After Flexoki by Steph Ango (MIT licence); generated by scripts/flexoki-palettes.mjs",
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...used].sort((a, b) => order(a) - order(b)).map((k) => { const [h, s] = k.split("-"); return `nk-flexoki-${k}: ${colour(h, s)}`; }),
		"",
		...[...roles].map(([r, { hue, step }]) => `nk-${r}: ${`<<colour nk-flexoki-${hue}-${step}>>`}`),
		...kindTints,
		...strongLinkLines(mode, codeTones(mode), hex),
		// 2 more in light mode: the grain of the paper shows in the ink of the titles (styles/brush) and takes 1.5 from them
		...kindIcons(mode, kindTints, (kind) => hex(`${kind}-line`), mode === "dark" ? 60 : 62),
		`nk-side-bg: ${sideShade(hex("tx"))}`,
		...codeTones(mode),
		...effects.gloss,
		...HOLO.map((h, i) => `nk-holo-${i + 1}: ${holo(h)}`),
		"nk-knob-edge: <<colour nk-highlight-link>>",
		// the active tab of the lists of the sidebar (styles/controls)
		"nk-page-link: <<colour nk-highlight-link>>",
		`nk-editor-bold: ${EDITOR_BOLD[mode]}`,
		`nk-editor-selection-tx: <<colour nk-flexoki-${EDITOR_SELECTION_TX[mode]}>>`,
		...effects.chrome,
		...stateLines,
		...effects.headings,
		...effects.frame,
		...effects.siteTitle,
		// Colours of the tags (scripts/tag-colours.mjs)
		...Object.entries(FOLIO_TAGS[mode]).map(([k, v]) => `${k}: ${v}`),
		"",
		...Object.entries({ ...KEYS, "button-border": "button-edge" }).map(([k, v]) => `${k}: ${value(v)}`),
	].map(inSteps).map(follow).join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `flexoki-2-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/theme-base/palettes/flexoki-2-${mode}.tid`);
}
