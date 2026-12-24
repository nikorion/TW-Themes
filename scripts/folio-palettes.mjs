// Folio (Light) and Folio (Dark), palettes of the nikorion Palettes plugin (default of the Folio theme): after Flexoki
// (Steph Ango, MIT licence), contrast raised to WCAG AAA and APCA.
//
//   node scripts/folio-palettes.mjs     write src/palettes/palettes/folio-light.tid and -dark.tid
//                                         (then node scripts/palettes.mjs writes folio-auto.tid)
//
// Three layers, each one referring to the previous one with <<colour …>>:
//   1. base colours: the Flexoki scales (nk-flexoki-<hue>-<step>), only the steps in use;
//   2. roles (nk-<role>): text, muted text, link, page and tiddler backgrounds…;
//   3. the keys of the Vanilla palette, read by the theme, pointing to a role (or to a base colour
//      for purely decorative keys).
// Each text role starts from the Flexoki step and moves towards more contrast, one step at a time,
// until every pair it belongs to reaches its threshold (WCAG 2 ratio and APCA Lc). Accent roles of
// text (links, code) do not jump to a darker or lighter step: they keep the hue and chroma of their
// Flexoki accent and only their OKLCH lightness moves, which keeps them vivid (base colour
// nk-flexoki-<hue>-l<lightness in %>; links take the highest chroma the sRGB gamut holds,
// nk-flexoki-<hue>-l<lightness in %>c). The checks of
// node scripts/palettes.mjs then confirm the result. Do not edit the generated files by hand:
// change this script and run it again.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, ratio, apca, over } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { GLOSS, effectTones, inGamut, rad, toHex, toOklch } from "./effects.mjs";
import { KIND_HUES, codeTints, gouacheTints } from "./kinds.mjs";
import { FOLIO_TAGS } from "./tag-colours.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "src", "palettes", "palettes");
const prefix = "$:/palettes/nikorion/";

// Opacity of the tiddlers, read in src/folio/styles/tiddlers.tid so that it stays the only
// place of it: if their background is a color-mix of tiddler-background with transparent, text on
// a tiddler sits on a mix of bg and bg-2, and a check against bg is also made against that mix.
// Opaque since 2026-12-08 (the user tried 65%, then removed the transparency): no mix, 1.
const opacityMatch = /tiddler-background\) (\d+)%, transparent/
	.exec(readFileSync(join(root, "src", "folio", "styles", "tiddlers.tid"), "utf8"));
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
const OKLCH = new Set(["site-title", "tx-2", "tx-muted", "tx-edit", "tx-term", "highlight-link", "highlight-link-ext", "highlight-link-visited"]);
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
const LINK_LIGHT = { "link": 0.493, "link-ext": null, "link-visited": null };
const LINK_DARK = { "link": 0.788, "link-ext": 0.798, "link-visited": 0.808 };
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
// the Regular, Medium and Bold faces exist). So the editor text (role tx-edit) is held at Lc 85 on the
// editor background, the level of the dark body text, and the bold tokens take Medium, 500 (key
// nk-editor-bold, read by styles/codemirror.tid). Light mode unchanged: body text, 700.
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
	const tx = parse(FLEXOKI.base["100"]), links = [["link", "cyan"], ["link-ext", "blue"], ["link-visited", "purple"]].map(([k, of]) => {
		const [, C, H] = toOklch(FLEXOKI[of]["400"]);
		return parse(inGamut(LINK_DARK[k], C, H));
	});
	for (let L = from; L > 0.1; L -= by) {
		const c = inGamut(L, chroma, h), b = parse(c);
		if (Math.abs(apca(tx, b)) >= 85 && links.every((l) => ratio(l, b) >= 7 && Math.abs(apca(l, b)) >= linkLc)) return [hue, c];
	}
	throw new Error(`no ground of ${hue}`);
}
// Badges of the panels in light mode: the kind at 20% over the panel, its text at 45% over the body text
const tint = (hue, top, a, under) => (hex) => [hue, toHex(over({ ...parse(hex(top)), a }, parse(hex(under))))];
// Their ground in dark mode: the hue of Flexoki, as strong as the kind matters (choice of the user,
// 2026-12-23, board C:\transit\TW-Components\trois-niveaux.html). Before, the same day: the 900 for all, where
// danger was one of the faintest. Links are at Lc 62 or more on them, still 7:1.
// - STRONG: the chroma of the 850, as light as the text (Lc 85) and the links (7:1) allow;
// - EVEN: the chroma of the 900, at 1.15:1 with the tiddler, the same for every hue;
// - FAINT: 70% of that chroma, at 1.05:1;
// - PLAIN: the 900 as it is, asked by the user for abstract, example and warning (matt, nothing electric);
//   the yellow 900 is already as light as the thresholds allow, STRONG only made it more saturated.
const STRONG = (hue) => { const [, C, h] = toOklch(FLEXOKI[hue]["850"]); return ground(hue, C, h, { linkLc: 60, from: 0.5, by: 0.001 }); };
const apart = (target, share) => (hue) => {
	const [, C, h] = toOklch(FLEXOKI[hue]["900"]), tiddler = parse(FLEXOKI.base["950"]), black = parse("#000000");
	for (let L = 0.15; L < 0.5; L += 0.001) {
		const c = inGamut(L, C * share, h), b = parse(c);
		if (ratio(b, tiddler) >= target && ratio(b, black) > ratio(tiddler, black)) return [hue, c];
	}
	throw new Error(`no ground of ${hue} at ${target}:1`);
};
const EVEN = apart(1.15, 1), FAINT = apart(1.05, 0.7), PLAIN = (hue) => [hue, FLEXOKI[hue]["900"]];
const KIND_LEVEL = {
	danger: STRONG,
	info: EVEN, success: EVEN, question: EVEN, tip: EVEN,
	warning: PLAIN, abstract: PLAIN, example: PLAIN,
	note: FAINT,
};
// Tints of the callouts and of the header cells of the tables: scripts/kinds.mjs, from the pigments of Flexoki
const tints = (mode, hex) => gouacheTints(mode, FLEXOKI, {
	title: FLEXOKI.base[mode === "dark" ? "paper" : "black"], text: hex("tx"),
	links: ["link", "link-ext", "link-visited"].map(hex), levels: { body: 85, thead: 85, link: 7 },
});
// The rest of the code blocks of TW-Components (their headings: codeTints, scripts/kinds.mjs). Light mode: an edge all
// around in the tone of the heading, to see the code better (requests of the user, 2026-12-23, for the light mode, then for both). A light
// line above, for a little relief. The system shown, and the one under the pointer: a wash, dark where the heading is as
// light as its text allows, light on the deeper headings of the dark mode. nk-code-line: the edge of a block with a grey
// heading; in dark mode that heading is too close to the paper to draw an edge, so the base 800
const codeTones = (mode) => [
	// Edge of the inline code, whose ground is that of the tiddler (request of the user, 2026-12-23, boards
	// folio-code-magenta-bordure-clair.png, variant A, and folio-code-fonds-doux-sombre.png, variant 9)
	`nk-inline-code-edge: ${FLEXOKI.base[mode === "dark" ? "850" : "100"]}`,
	...codeTints(mode, FLEXOKI, FLEXOKI.base.paper),
	...(mode === "dark"
		? ["nk-code-edge: 100%", `nk-code-line: ${FLEXOKI.base["800"]}`, "nk-code-mark-ink: 10%", "nk-code-mark-tone: #FFFFFF", "nk-code-tab: #FFFFFF1C", "nk-code-hover: #FFFFFF0F", "nk-code-sheen: #FFFFFF1F"]
		: ["nk-code-edge: 100%", `nk-code-line: ${codeTints(mode, FLEXOKI, FLEXOKI.base.paper)[0].split(": ")[1]}`, "nk-code-mark-ink: 25%", "nk-code-mark-tone: #000000", "nk-code-tab: #0000004D", "nk-code-hover: #00000026", "nk-code-sheen: #FFFFFF33"]),
];
// Inline code (choice of the user, 2026-12-23, boards C:\transit\TW-Themes\code-magenta, variants 6 and 9): a raspberry, the
// magenta of Flexoki turned by 10 degrees towards the red, with the chroma of its accent (600 in light mode, 400 in dark
// mode, as far as the gamut holds it) and the lightness closest to it that keeps 7:1 and Lc 75 on code-bg; Lc 65 in dark
// mode, the level of the links there (choice of the user): at Lc 75 a pink can only be pale (#FFBBCE)
const codeText = (mode) => (hex) => {
	const dark = mode === "dark", b = parse(hex("code-bg")), [L0, C] = toOklch(FLEXOKI.magenta[dark ? "400" : "600"]);
	for (let L = L0; L > 0 && L < 1; L += dark ? 0.001 : -0.001) {
		const c = inGamut(L, C, 0), t = parse(c);
		if (ratio(t, b) >= 7 && Math.abs(apca(t, b)) >= (dark ? 65 : 75)) return ["magenta", c];
	}
	throw new Error(`${mode}: no colour of inline code`);
};
const TONED = {
	"code-tx": { light: codeText("light"), dark: codeText("dark") },
	// The frame round the content of the tabs, and the line under the row: a stroke of ink, darker than the other
	// lines, so that one can tell it from the edge of a field inside (choice of the user, 2026-12-23, boards
	// C:\transit\unification-tw\bordures-*.png, F), then with a discreet reminder of the accent, the colour of the
	// bar of the active tab, removed the next day (request of the user, 2026-12-24: a neutral grey, no hue): the ink
	// alone, at the contrast the tinted lines had, 2.4:1 (C:\transit\TW-Themes\onglets-fermeture, variant 1).
	// tab-edge: the edges of the tabs, at the contrast they had too; not drawn in light mode.
	"tab-line": { light: tint("base", "tx", 0.41, "bg"), dark: tint("base", "tx", 0.302, "bg") },
	"tab-edge": { light: tint("base", "tx", 0.31, "bg"), dark: tint("base", "tx", 0.25, "bg") },
	// Strips of 2 callouts (request of the user, 2026-12-23). Example, light mode: the magenta 600 was too strong.
	// Success, dark mode: the green 400, an olive, did not go with the leaf green of its ground
	"example-line": { light: () => ["magenta", inGamut(0.6, 0.13, toOklch(FLEXOKI.magenta["600"])[2])] },
	"success-line": { dark: () => ["green", inGamut(0.74, 0.14, rad(138))] },
	// Marked lines of a code block. Light mode: between the base 100 and 150, 1.22:1 on the ground. Dark mode: between
	// the base 950 and 900, 1.16:1
	"code-mark": { light: () => ["base", "#E0DED3"], dark: () => ["base", "#20201F"] },
	"code-ground": { light: (hex) => ["base", toHex(over({ ...parse(hex("bg")), a: 0.3 }, parse(hex("inset"))))] },
	// Plain buttons: 16% of the accent (the internal link colour) over the tiddler
	"button-bg": Object.fromEntries(["light", "dark"].map((m) => [m, (hex) =>
		["button", toHex(over({ ...parse(hex("link")), a: 0.16 }, parse(hex("bg"))))]])),
	// Tag pills, dark mode: solid cyan, black ink (gouache, 2026-12-22). Before, from 2026-12-19: the cyan
	// 150 on the most vivid deep teal. Light mode unchanged.
	"tag-bg": { dark: () => solid("cyan", 60) },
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
	// Links on highlighted text: in dark mode, those of the text
	"highlight-link": { dark: (hex) => ["cyan", hex("link")] },
	"highlight-link-ext": { dark: (hex) => ["blue", hex("link-ext")] },
	"highlight-link-visited": { dark: (hex) => ["purple", hex("link-visited")] },
	// Text selected with the mouse: turquoise in both modes (choice of the user, 2026-12-22). Light mode: the
	// cyan 100 of Flexoki, lightened just until text and links keep their levels, a wash of the ink of the
	// tags and buttons (choice of the user, same day; #A6FFFE before, as vivid as a highlighter pen; #B9EEDB
	// refused). Dark mode: OKLCH hue 195, as vivid as the gamut allows where text and links keep their own
	// colours at the levels they have on the tiddler (7:1, Lc 65 for the links). The links are near their
	// limit there: a blue that passes is too faint or looks like the highlight (hues 234 and 262). Refused the same day: the blue 700 under light text
	// (too strong, it changed the colour of the text), a mid blue (links at 4.6:1)
	"selection-bg": { light: () => ["cyan", inGamut(0.91, 0.047, rad(171))], dark: () => ground("cyan", 0.1, rad(195)) },
	// Selection in the editor, light mode: OKLCH 0.882 0.065 240, the blue that stands out most from the
	// editor where the darkened code reaches Lc 75; on the blue 150 even black hardly does (2026-12-22)
	"editor-selection-bg": { light: () => ["blue", inGamut(0.882, 0.065, rad(240))] },
	// Other occurrences of the word selected in the editor: the selection at 45% over the editor, 50% in
	// dark mode, where 35% and 45% were too faint and 55% too visible (requests of the user, 2026-12-22)
	"editor-match-bg": {
		light: tint("blue", "editor-selection-bg", 0.45, "inset"),
		dark: tint("blue", "editor-selection-bg", 0.5, "inset"),
	},
	// Bar of the quotes, dark mode: the ochre of Flexoki as it is
	"quote-bar": { dark: () => ["yellow", FLEXOKI.yellow["400"]] },
	// Panels out of the flow and badges, by kind (KIND_LEVEL)
	...Object.fromEntries(Object.entries(KIND_LEVEL).map(([kind, level]) => [`${kind}-bg`, { dark: () => level(KIND_HUES[kind] ?? "base") }])),
	// The same grounds for what the core draws with its own keys (alert-*, message-*, notification-*), in a
	// tiddler or with another theme (request of the user, 2026-12-23)
	"alert-bg": { dark: () => KIND_LEVEL.danger("red") },
	"message-bg": { dark: () => KIND_LEVEL.info("blue") },
	"info-badge": { light: tint("blue", "info", 0.2, "info-bg"), dark: () => solid("blue", 60) },
	"warning-badge": { light: tint("yellow", "warning", 0.2, "warning-bg"), dark: () => solid("yellow", 60) },
	"danger-badge": { light: tint("red", "danger", 0.2, "danger-bg"), dark: () => solid("red", 60) },
	"info-badge-tx": { light: tint("blue", "info", 0.45, "tx") },
	"warning-badge-tx": { light: tint("yellow", "warning", 0.3, "tx") },
	"danger-badge-tx": { light: tint("red", "danger", 0.45, "tx") },
};
// Links on those panels: Lc 62 in dark mode (choice of the user, 2026-12-23), 65 elsewhere
const KINDS = [...Object.keys(KIND_HUES), "note"];
const ON_KINDS = KINDS.map((k) => [`${k}-bg`, [4.5, 7], [75, 62]]);
const ROLES = [
	// Backgrounds and borders (fixed)
	["bg", "base", "paper", "950"], // tiddlers
	["bg-2", "base", "50", "black"], // page, behind the tiddlers
	["inset", "base", "50", "black"], // code blocks, editor, info panel
	// Marked lines of a code block of TW-Components: a grey of the family of the ground (requests of the user, 2026-12-23).
	// Both modes in TONED. Light mode: not the paper, too close to the ground, nor a highlighter yellow, nor the base 150,
	// a little too strong. Dark mode: the base 950 was too faint, the base 900 too strong. The colours of the code are stronger on it, for 7:1 and
	// Lc 75: they take a share, nk-code-mark-ink, of black or white, nk-code-mark-tone
	["code-mark", "base", "150", "900"],
	// The rest of that block: its ground, in light mode a little lighter than the other insets, so that the code keeps
	// 7:1 under the grain of the paper (TONED); its heading, the grey of the title of a callout "note" (request of the
	// user, 2026-12-23: too pale before); see codeTones
	["code-ground", "base", "50", "black"],
	// Inline code: a raspberry (code-tx, TONED) on the ground of the tiddler, with a thin edge (nk-inline-code-edge;
	// choices of the user, 2026-12-23). In light mode this ground allows the lightest raspberry at 7:1.
	// From 2026-12-19: the text colour on the base 100 / 850, as an orange accent looked like a link. Refused on the
	// boards: magenta or plum on that grey, too dark or too pale; a pink or burgundy ground;
	// then the base 50 in light mode and the black in dark mode (holes in the tiddler), applied for an hour
	["code-bg", "base", "paper", "950"],
	["code-tx", "magenta", "600", "400"],
	// Inline code in the CodeMirror editor, whose own ground is close to code-bg: the former grey, or it would not be seen
	["editor-code-bg", "base", "100", "850"],
	["surface", "base", "100", "900"], // tabs, table header, drop-down tabs
	["surface-2", "base", "150", "850"], // table footer, selected list items
	["ui", "base", "150", "850"], // subtle borders and dividers
	// Lines of the interface (tables, tabs, hr, tiddlers, modals): soft in both modes, the grey of the
	// line under a tiddler title (choice of the user, 2026-12-20). Decorative, so no APCA minimum: at
	// Lc 15 the dark mode went up to base 600, much heavier than in light mode. Borders of the fields,
	// buttons and menus are not concerned (ui-field).
	["ui-2", "base", "200", "800"],
	["ui-3", "base", "300", "700", [["bg", 0, 15]]], // scrollbars, blockquote bar in light mode
	["quote-bar", "base", "300", "700", [["bg", 0, 15]]],
	// Border of the edit fields, buttons and drop-down menus: 3:1 (WCAG 1.4.11) on every surface they
	// stand on (tiddler, page for the sidebar search, inset for the modal footer); the field and the
	// button have nearly the colour of the tiddler, so their border is what shows where they are.
	["ui-field", "base", "300", "700", [["bg", 3, 0], ["bg-2", 3, 0], ["inset", 3, 0]]],
	// Alerts of the core (errors, lost connection): the soft red of Flexoki (choice of the user,
	// 2026-12-19, board plan7/alertes.html, variant D; yellow before). Notifications ("saved"…) are
	// not errors: the blue of the messages (message-bg), yellow until 2026-12-23.
	["alert-bg", "red", "50", "950"],
	// The panels out of the flow (styles/notices): the paper in light mode, two steps lighter than the
	// tiddler in dark mode, where the tiddler colour hardly stood out from the page (2026-12-20).
	["panel-bg", "base", "paper", "850"],
	// Those panels by kind (styles/notices), and the badges of the plugin TW-Components: paper in light mode, a
	// ground of the hue in dark mode (KIND_LEVEL); the callouts have their own grounds (scripts/kinds.mjs); -line, the
	// strip on their side and the icon of a callout, hence Lc 45; -badge and -badge-tx, the round badge (end of this list)
	...Object.entries(KIND_HUES).flatMap(([kind, hue]) => [
		[`${kind}-bg`, "base", "paper", "900"],
		[`${kind}-line`, hue, "600", "400", [[`${kind}-bg`, 3, 45]]],
	]),
	["note-bg", "base", "paper", "900"],
	["note-line", "base", "600", "400", [["note-bg", 3, 45]]],
	["message-bg", "blue", "50", "950"],
	["highlight-bg", "blue", "50", "850"],
	["highlight-tx", "base", "950", "100", [["highlight-bg", 7, 75]]],
	["tag-bg", "cyan", "100", "850"],
	["tag-tx", "base", "900", "black"], // text of the tag pills: the body text, black ink in dark mode
	["insert-bg", "green", "100", "900"],
	["delete-bg", "red", "100", "900"],
	// Text selected with the mouse, apart from highlighted text (request of the user, 2026-12-22: the blue
	// 150 and 800 looked too much like it): turquoise (TONED), under text and links that keep their colours
	// The CodeMirror editor has a blue of its own: it draws the selection behind the colours of the code
	["selection-bg", "cyan", "100", "900"],
	// (in dark mode the grey 800 and the purple 800 were tried and refused, 2026-12-22)
	["editor-selection-bg", "blue", "150", "800"],
	["editor-match-bg", "blue", "50", "900"], // the other occurrences of the selected word (TONED)
	["footnote-bg", "blue", "50", "950"],
	["on-accent", "base", "paper", "black"], // text on a solid accent background
	// Veil behind a modal: black in both modes. It was the text colour, which in dark mode lit the
	// whole screen (request of the user, 2026-12-20)
	["backdrop", "base", "black", "black"],
	// Text. APCA levels by role (APCA readability criterion, bronze level): body text Lc 90
	// preferred, 75 minimum; other content text 60; very muted text and icons 45; borders 15.
	// The user's rule (2026-12-08): body text, links, titles and code >= Lc 75 in both modes,
	// links never underlined; links in dark mode Lc 65 (2026-12-22, LINK_DARK above). Body text reaches Lc 90 in light mode, where it costs nothing; in
	// dark mode Lc 90 would need near-white text, against the "soft dark mode" rule, so 85: the
	// silver level of APCA asked Lc 83.5 for 17px text at weight 400 (choice of the user, 2026-12-11:
	// 17px kept then, weight and contrast raised instead; muted text stays at Lc 60, 25 points below).
	// A Lc given as [light, dark] differs by mode.
	// Secondary backgrounds (page, tabs, notices): muted text needs 4.5:1 and Lc 45 there, not 7:1
	// and Lc 60 (choice of the user, 2026-12-08): requiring the tiddler-background level on every
	// surface pushed muted text up to the body text, and the hierarchy of the text was lost.
	["tx", "base", "900", "200", [["bg", 7, [90, 85]], ["bg-2", 7, 75], ["inset", 7, 75], ["editor-code-bg", 7, 75], ["surface", 7, 60], ["surface-2", 7, 60], ["panel-bg", 7, 75], ...KINDS.map((k) => [`${k}-bg`, 7, 85])].concat(["alert-bg", "message-bg", "insert-bg", "delete-bg", "editor-selection-bg", "footnote-bg"].map((b) => [b, 7, 60]))],
	["tx-edit", "base", "900", "200", [["inset", 7, [75, 85]]]], // text of the editors (EDITOR_BOLD)
	// Terms of the definition lists (dt, bold; styles/typography.tid), a little lighter than the body
	// text in light mode (request of the user, 2026-12-12): at Lc 90, the level of the body text rule,
	// where base 900 gives Lc 100; 7:1 alone would reach the muted text (tx-2) and lose the hierarchy.
	// Dark mode: body text.
	["tx-term", "base", "600", "100", [["bg", 7, [90, 85]]]],
	["title", "base", "950", "100", [["bg", 7, 75]]],
	["tx-2", "base", "600", "500", [["bg", 7, 60], ["bg-2", 4.5, 45], ["surface", 4.5, 45], ["alert-bg", 4.5, 45], ["panel-bg", 4.5, 45]]],
	// Muted text in the tiddlers (muted-foreground, tiddler-subtitle-foreground), further from the body
	// text than tx-2, which stays that of the sidebar and of the tabs (choice of the user, 2026-12-23,
	// moderate variant): level AA is enough here, but 5.8:1 in light mode so that it keeps 4.5:1 on the
	// grey surfaces. Never below Lc 60 (rule of the user): in dark mode this gives the grey of tx-2, Lc 52
	// was tried and refused the same day.
	["tx-muted", "base", "600", "500", [["bg", [5.8, 4.5], 60], ["bg-2", 4.5, 45], ["surface", 4.5, 45], ["alert-bg", 4.5, 45], ["panel-bg", 4.5, 45]]],
	["tx-3", "base", "600", "500", [["bg", 4.5, 45]]], // very muted text, on the tiddlers
	// Very muted text on the page (sidebar): 4.5:1 is the WCAG AA floor for any text, it cannot be
	// relaxed; on the page background of the light palette, step 600 misses it (4.47:1), hence a role.
	["tx-3-page", "base", "600", "500", [["bg-2", 4.5, 45]]],
	["icon", "base", "500", "600", [["bg", 3, 45], ["bg-2", 3, 45]]],
	// A ratio given as [light, dark] differs by mode: links in light mode, LINK_LIGHT above
	["link", "cyan", "600", "400", [["bg", [4.5, 7], [75, 65]], ["bg-2", [4.5, 7], 60], ["panel-bg", 4.5, [60, 45]], ...ON_KINDS]],
	// Text on the page, outside the tiddlers: 4.5:1 at least (rule of the user, 2026-12-19), Lc 45 as
	// the other text of the page
	["link-ext", "blue", "600", "400", [["bg", [4.5, 7], [75, 65]], ["bg-2", 4.5, 45], ...ON_KINDS]],
	["link-visited", "purple", "600", "400", [["bg", [4.5, 7], [75, 65]], ["bg-2", 4.5, 45], ...ON_KINDS]],
	["highlight-link", "cyan", "600", "400", [["highlight-bg", 7, [75, 60]]]],
	["highlight-link-ext", "blue", "600", "400", [["highlight-bg", 7, [75, 60]]]],
	["highlight-link-visited", "purple", "600", "400", [["highlight-bg", 7, [75, 60]]]],
	// Plain site title and tiddler titles (choice of the user, 2026-12-21): the magenta of Flexoki, 600 as it
	// is in light mode; in dark mode its 400 (#CE5D97, Lc 35) lightened just to Lc 45. Large text only.
	["site-title", "magenta", "600", "400", [["bg", 4.5, 45], ["bg-2", 4.5, 45]]],
	// Syntax highlighting (highlight.js, styles/highlight.tid; 2026-12-09, the user asked for the colours
	// of Flexoki): the "Mappings" table of stephango.com/flexoki, one accent per kind of token, 600 in
	// light mode and 400 in dark mode; kinds it does not list follow the VS Code theme of the author
	// (kepano/flexoki, vscode/). Code is held to the rule of the user, 7:1 and Lc 75 on the code
	// background; comments, secondary text there, 7:1 and Lc 60 (Flexoki: very muted, tx-3).
	["hl-comment", "base", "300", "700", [["inset", 7, 60]]],
	["hl-punct", "base", "600", "500", [["inset", 7, 75]]], // punctuation, operators (tx-2)
	["hl-keyword", "green", "600", "400", [["inset", 7, 75]]],
	["hl-string", "cyan", "600", "400", [["inset", 7, 75]]],
	["hl-number", "purple", "600", "400", [["inset", 7, 75]]],
	["hl-function", "orange", "600", "400", [["inset", 7, 75]]], // functions, classes
	["hl-constant", "yellow", "600", "400", [["inset", 7, 75]]], // constants, literals, types
	["hl-variable", "blue", "600", "400", [["inset", 7, 75]]], // variables, attributes, tags
	["hl-invalid", "red", "600", "400", [["inset", 7, 75]]], // invalid, imports, deletions
	["hl-feature", "magenta", "600", "400", [["inset", 7, 75]]], // language features, meta, built-ins
	["danger", "red", "600", "400", [["alert-bg", [7, 4.5], [60, 45]], ["bg", [3, 7], [45, 58]], ["panel-bg", 4.5, 45]]],
	// Titles and count of an alert, on its ground
	["alert-tx", "red", "600", "400", [["alert-bg", 7, 60], ["danger-bg", 7, 60]]],
	["info", "blue", "600", "400", [["message-bg", 7, 60]]],
	["warning", "yellow", "600", "400", [["bg", 3, 45]]],
	["success", "green", "600", "400", [["bg", 3, 45]]],
	// The same as text: the status of a plugin (2026-12-23), a small text, so 4.5:1
	["warning-tx", "yellow", "600", "400", [["bg", 4.5, 45]]],
	["success-tx", "green", "600", "400", [["bg", 4.5, 45]]],
	["download-bg", "green", "600", "400", [["on-accent", 4.5, 60, "under"]]],
	["tab-line", "base", "300", "700"], // frame of the tabs (TONED)
	["tab-edge", "base", "200", "800"], // edges of the tabs (TONED)
	["button-bg", "cyan", "100", "850"], // tint of the plain buttons (TONED)
	["info-badge", "blue", "100", "400"],
	["warning-badge", "yellow", "100", "400"],
	["danger-badge", "red", "100", "400"],
	["info-badge-tx", "base", "900", "black"],
	["warning-badge-tx", "base", "900", "black"],
	["danger-badge-tx", "base", "900", "black"],
];

// ---------- Keys read by the theme ----------
// "role" → <<colour nk-role>>; "hue-step" → <<colour nk-flexoki-hue-step>>; "=key" → <<colour key>>;
// anything else is written as it is ("", inherit, transparent).

// Text selected in the CodeMirror editor: in dark mode the colours of the code are mixed with the paper,
// 60 / 40 (styles/codemirror.tid): pastels, on which the blue behind is seen better, all at 7:1 and Lc 75
// on it, comments Lc 71 (requests of the user, 2026-12-22; a plain light text lost the syntax). In light
// mode they are mixed with the black ink in the same way, all at 7:1 and Lc 75 (request of the user, the
// same day: as they were, 4.9:1 on the blue 150). Checked in scripts/palettes.mjs
const EDITOR_SELECTION_TX = { light: "base-black", dark: "base-paper" };
const KEYS = {
	"alert-background": "alert-bg", "alert-border": "red-L600-D400", "alert-highlight": "alert-tx", "alert-muted-foreground": "tx-2",
	"background": "bg", "blockquote-bar": "quote-bar",
	// Buttons (styles/controls.tid): a light tint of the accent, the body text, a border in the accent
	// (choice of the user, 2026-12-20, against a solid accent fill, too flashy, and the neutral surface)
	"button-background": "button-bg", "button-foreground": "tx", "button-border": "link",
	"code-background": "code-bg", "code-border": "code-bg", "code-foreground": "code-tx",
	"diff-delete-background": "delete-bg", "diff-delete-foreground": "=foreground", "diff-equal-background": "", "diff-equal-foreground": "=foreground",
	"diff-insert-background": "insert-bg", "diff-insert-foreground": "=foreground", "diff-invisible-background": "", "diff-invisible-foreground": "=muted-foreground",
	"dirty-indicator": "danger", "download-background": "download-bg", "download-foreground": "on-accent",
	"dragger-background": "=foreground", "dragger-foreground": "=background",
	// dropdown-border 3:1: a menu has the colour of the tiddler it covers
	"dropdown-background": "bg", "dropdown-border": "ui-field", "dropdown-tab-background-selected": "bg", "dropdown-tab-background": "surface",
	"dropzone-background": "green-L150-D850",
	"external-link-background-hover": "inherit", "external-link-background-visited": "inherit", "external-link-background": "inherit",
	"external-link-foreground-hover": "link-ext", "external-link-foreground-visited": "link-visited", "external-link-foreground": "link-ext",
	"footnote-target-background": "footnote-bg", "foreground": "tx",
	"highlight-background": "highlight-bg", "highlight-foreground": "highlight-tx",
	"message-background": "message-bg", "message-border": "blue-L150-D800", "message-foreground": "info",
	"modal-backdrop": "backdrop", "modal-background": "bg", "modal-border": "ui-2", "modal-footer-background": "inset", "modal-footer-border": "ui", "modal-header-border": "ui",
	"muted-foreground": "tx-muted", "network-activity-foreground": "success",
	"notification-background": "message-bg", "notification-border": "blue-L150-D800",
	"page-background": "bg-2", "pre-background": "inset", "pre-border": "ui", "primary": "link",
	"selection-background": "selection-bg", "selection-foreground": "currentColor", "select-tag-background": "=background", "select-tag-foreground": "=foreground",
	"sidebar-button-foreground": "=foreground", "sidebar-controls-foreground-hover": "tx", "sidebar-controls-foreground": "icon",
	"sidebar-foreground-shadow": "transparent", "sidebar-foreground": "tx-2", "sidebar-muted-foreground-hover": "tx", "sidebar-muted-foreground": "tx-3-page",
	"sidebar-tab-background-selected": "=page-background", "sidebar-tab-background": "surface", "sidebar-tab-border-selected": "=tab-border-selected", "sidebar-tab-border": "=tab-border",
	"sidebar-tab-divider": "tab-line", "sidebar-tab-foreground-selected": "", "sidebar-tab-foreground": "=tab-foreground",
	"sidebar-tiddler-link-foreground-hover": "link", "sidebar-tiddler-link-foreground": "tx-2", "site-title-foreground": "site-title",
	"stability-stable": "success-tx", "stability-experimental": "warning-tx", "stability-deprecated": "danger", "stability-legacy": "info",
	"static-alert-foreground": "tx-3",
	"tab-background-selected": "bg", "tab-background": "surface", "tab-border-selected": "tab-edge", "tab-border": "tab-edge", "tab-divider": "tab-line",
	"tab-foreground-selected": "=tab-foreground", "tab-foreground": "tx-2",
	"table-border": "ui-2", "table-footer-background": "surface-2", "table-header-background": "surface",
	"tag-background": "tag-bg", "tag-foreground": "tag-tx",
	"testcase-accent-level-1": "blue-L150-D800", "testcase-accent-level-2": "yellow-L200-D700", "testcase-accent-level-3": "green-L200-D700",
	"tiddler-background": "=background", "tiddler-border": "ui-2",
	"tiddler-controls-foreground-hover": "tx", "tiddler-controls-foreground": "icon", "tiddler-controls-foreground-selected": "title",
	"tiddler-editor-background": "inset", "tiddler-editor-border-image": "=background", "tiddler-editor-border": "ui-field",
	"tiddler-editor-fields-even": "inset", "tiddler-editor-fields-odd": "bg",
	"tiddler-info-background": "inset", "tiddler-info-border": "ui", "tiddler-info-tab-background": "inset",
	"tiddler-link-background": "=background", "tiddler-link-foreground": "=primary",
	"tiddler-subtitle-foreground": "tx-muted", "tiddler-title-foreground": "site-title",
	"toolbar-new-button": "", "toolbar-options-button": "", "toolbar-save-button": "", "toolbar-info-button": "", "toolbar-edit-button": "",
	"toolbar-close-button": "", "toolbar-delete-button": "", "toolbar-cancel-button": "", "toolbar-done-button": "",
	"untagged-background": "icon", "very-muted-foreground": "tx-3",
	"wikilist-background": "surface", "wikilist-item": "=background", "wikilist-info": "=foreground", "wikilist-title": "tx-2",
	"wikilist-title-svg": "=wikilist-title", "wikilist-url": "tx-3",
	"wikilist-button-open": "success", "wikilist-button-open-hover": "tx", "wikilist-button-reveal": "link", "wikilist-button-reveal-hover": "tx",
	"wikilist-button-remove": "danger", "wikilist-button-remove-hover": "tx",
	"wikilist-toolbar-background": "surface", "wikilist-toolbar-foreground": "tx-2", "wikilist-droplink-dragover": "delete-bg",
	"wikilist-button-background": "surface-2", "wikilist-button-foreground": "tx",
};

// ---------- Building one variant ----------

function build(mode) {
	const dark = mode === "dark";
	const roles = new Map(); // role → { hue, step }; step "l<n>" = OKLCH tone, colour in tones
	const tones = new Map(); // "hue-l<n>" → hex
	const colour = (hue, step) => tones.get(`${hue}-${step}`) ?? FLEXOKI[hue][step];
	const hex = (r) => colour(roles.get(r).hue, roles.get(r).step);
	for (const [name, hue, lightStep, darkStep, checks = []] of ROLES) {
		if (TONED[name]?.[mode]) {
			const [h, c] = TONED[name][mode](hex);
			// a step of Flexoki, or a tone already made, keeps its name
			const known = Object.keys(FLEXOKI[h] ?? {}).find((s) => FLEXOKI[h][s] === c)
				?? [...tones].find(([k, v]) => k.startsWith(`${h}-`) && v === c)?.[0].slice(h.length + 1);
			const step = known ?? `l${Math.round(toOklch(c)[0] * 100)}${name.startsWith("highlight-") ? "h" : ""}`; // h: of the highlight
			if (tones.has(`${h}-${step}`) && tones.get(`${h}-${step}`) !== c) throw new Error(`${mode}: two tones named ${h}-${step}`);
			tones.set(`${h}-${step}`, c);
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
			const step = `l${Math.round(L * 100)}c`;
			if (tones.has(`${hue}-${step}`) && tones.get(`${hue}-${step}`) !== c) throw new Error(`${mode}: two tones named ${hue}-${step}`);
			tones.set(`${hue}-${step}`, c);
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
			const step = `l${Math.round(L * 100)}${own ? "x" : ""}`; // x: its own chroma
			if (tones.has(`${hue}-${step}`) && tones.get(`${hue}-${step}`) !== c) throw new Error(`${mode}: two tones named ${hue}-${step}`);
			tones.set(`${hue}-${step}`, c);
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
			const step = `l${Math.round(toOklch(c)[0] * 100)}${name.startsWith("highlight-") ? "h" : ""}`; // h: on the highlight
			if (tones.has(`${hue}-${step}`) && tones.get(`${hue}-${step}`) !== c) throw new Error(`${mode}: two tones named ${hue}-${step}`);
			tones.set(`${hue}-${step}`, c);
			roles.set(name, { hue, step });
			continue;
		}
		while (!passes(FLEXOKI[hue][steps[i]])) {
			i += dark ? -1 : 1;
			if (i < 0 || i >= steps.length) throw new Error(`${mode}: no step of ${hue} passes for role ${name}`);
		}
		roles.set(name, { hue, step: steps[i] });
	}
	// Base colours in use: those of the roles, plus those named directly by keys
	const used = new Set([...roles.values()].map(({ hue, step }) => `${hue}-${step}`));
	const direct = (v) => {
		const m = /^(\w+)-L(\w+)-D(\w+)$/.exec(v);
		return m ? `${m[1]}-${dark ? m[3] : m[2]}` : null;
	};
	for (const v of Object.values(KEYS)) if (direct(v)) used.add(direct(v));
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
		if (direct(v)) return `<<colour nk-flexoki-${direct(v)}>>`;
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
		// inner relief of the text fields: a black shade cannot be seen on the black of a dark field
		`nk-field-shade: ${dark ? "#000000" : "#100F0F29"}`,
		`nk-field-lip: ${dark ? "#FFFCF01F" : "transparent"}`,
		// The shade on the edge of an inactive tab where it goes under its content (styles/controls)
		`nk-tab-shade: ${dark ? "#00000052" : "#100F0F1F"}`,
		`nk-tab-edge: ${dark ? hex("tab-edge") : "transparent"}`,
		// The line under a tiddler title (styles/typography), the same grey as the other lines
		`nk-title-rule: ${hex("ui-2")}`,
	];
	// Badges of the status of a plugin (styles/controls): solid and vivid (choice of the user, 2026-12-24, variant 3 of the
	// boards C:\transit\TW-Themes\pastilles-plugins in both modes). Light mode, under the paper: a leaf green, a burnt
	// ochre (a yellow deep enough for a light text is a dull brown), and the red and blue 600 of Flexoki. Dark mode,
	// under the black ink, like the tags: the same four hues, light. The keys stability-* stay the colours of the
	// outlines drawn by the other themes.
	const statusLines = [
		`nk-stability-tx: ${FLEXOKI.base[dark ? "black" : "paper"]}`,
		...Object.entries({
			stable: [inGamut(0.51, 0.15, rad(138)), inGamut(0.76, 0.15, rad(138))],
			experimental: [inGamut(0.54, 0.14, rad(58)), inGamut(0.79, 0.155, rad(84))],
			deprecated: [FLEXOKI.red["600"], inGamut(0.72, 0.165, rad(28))],
			legacy: [FLEXOKI.blue["600"], inGamut(0.75, 0.125, rad(247))],
		}).map(([status, tones]) => `nk-stability-${status}: ${tones[dark ? 1 : 0]}`),
	];
	const order = (k) => { const [h, s] = k.split("-"); const i = (h === "base" ? BASE_STEPS : STEPS).indexOf(s); return Object.keys(FLEXOKI).indexOf(h) * 100 + (i < 0 ? 50 : i); };
	const name = dark ? "Folio (Dark)" : "Folio (Light)";
	return [
		`title: ${prefix}folio-${mode}`,
		`name: ${name}`,
		// French: src/palettes/language/fr-FR/descriptions.multids
		`description: ${dark ? "Soft, warm black paper, gouache" : "Soft, warm paper, printing ink"}. Maximum readability (contrast AAA, Lc 85+).`,
		"credit: After Flexoki by Steph Ango (MIT licence); generated by scripts/folio-palettes.mjs",
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...used].sort((a, b) => order(a) - order(b)).map((k) => { const [h, s] = k.split("-"); return `nk-flexoki-${k}: ${colour(h, s)}`; }),
		"",
		...[...roles].map(([r, { hue, step }]) => `nk-${r}: ${`<<colour nk-flexoki-${hue}-${step}>>`}`),
		...tints(mode, hex),
		...codeTones(mode),
		...effects.gloss,
		...HOLO.map((h, i) => `nk-holo-${i + 1}: ${holo(h)}`),
		`nk-editor-bold: ${EDITOR_BOLD[mode]}`,
		`nk-editor-selection-tx: <<colour nk-flexoki-${EDITOR_SELECTION_TX[mode]}>>`,
		...effects.sparkles,
		...effects.chrome,
		...stateLines,
		...statusLines,
		...effects.headings,
		...effects.frame,
		...effects.siteTitle,
		// Colours of the tags (scripts/tag-colours.mjs)
		...Object.entries(FOLIO_TAGS[mode]).map(([k, v]) => `${k}: ${v}`),
		"",
		...Object.entries(KEYS).map(([k, v]) => `${k}: ${value(v)}`),
	].join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `folio-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/palettes/palettes/folio-${mode}.tid`);
}
