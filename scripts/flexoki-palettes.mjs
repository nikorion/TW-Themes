// Flexoki-APCA Light and Flexoki-APCA Dark, palettes of the nikorion Palettes plugin (default of the Folio theme): after Flexoki
// (Steph Ango, MIT licence), contrast raised to WCAG AAA and APCA.
//
//   node scripts/flexoki-palettes.mjs     write src/palettes/palettes/flexoki-apca-light.tid and -dark.tid
//                                         (then node scripts/palettes.mjs writes flexoki-apca-auto.tid)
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
// Glazed paper (choice of the user, 2026-12-08): a white, partly transparent, over a part of each
// tiddler cut by a sharp diagonal, barely visible. Written as the key nk-gloss, and text
// on the tiddlers is checked over it too (it lowers the contrast of light text a little). Dark 0.025
// (0.035 before, a little less visible as asked). Light: 0 from 2026-12-08, invisible on the
// near-white paper even at 0.5; 0.45 on 2026-12-12 on the cream paper (#FFF4DC), the lowest
// alpha seen without looking for it (0.3 only when looked for; board
// C:\transit\TW-Themes\plan4\papier-glace-clair.html): an OKLab difference of 0.020 from the
// paper, near the 0.024 of the dark mode. Back on the paper of Flexoki (#FFFCF0) the same day, white
// over near-white: 0.45 makes only 0.0085, and full white 0.019, about the cream value; hence 1.
const GLOSS = { light: 1, dark: 0.025 };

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

// ---------- OKLCH (Björn Ottosson, "A perceptual color space for image processing", 2020) ----------

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function toOklch(hex) {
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
function inGamut(L, C, h) {
	if (fromOklch(L, C, h)) return fromOklch(L, C, h);
	let lo = 0, hi = C;
	for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (fromOklch(L, mid, h)) lo = mid; else hi = mid; }
	return fromOklch(L, lo, h);
}

// ---------- Roles ----------
// [role, hue, light step, dark step, checks]. A check [other role, min ratio, min Lc] makes the
// role move towards more contrast (darker in light mode, lighter in dark mode) until it passes;
// the role is the text and the other role the background, unless the check ends with "under".
// Roles without checks are fixed: backgrounds, borders and decorative colours.
// Roles in OKLCH move their OKLCH lightness instead of the step (choice of the user, 2026-12-08):
// the darker or lighter steps of Flexoki are greyer, the accents lost their vividness.
const OKLCH = new Set(["site-title", "tx-2", "tx-edit", "tx-term"]);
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
// own lowest lightness. The gain is small, the gamut leaves little chroma to a blue or a violet this light.
const LINK_DARK = { "link": 0.84, "link-ext": 0.851, "link-visited": 0.859 };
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
// Size of the sparkles, written as nk-sparkle-size (tile of the dots) and -extra (tile of a
// second, denser layer, about 2.5 times as many dots, the first ones included; 0px = none).
// One-pixel glints showed no colour on the light paper: there, dots 1.7 times larger (choice of the
// user, 2026-12-09: 2.5 times larger was a bit too visible). Fewer in light mode, more in dark mode
// (request of the user, 2026-12-12; board C:\transit\TW-Themes\plan2\paillettes.html): the denser
// layer moved from the light mode (about 2.4 times fewer glints) to the dark one (about 2.9 times more).
const SPARKLE = { light: { size: "400px", extra: "0px" }, dark: { size: "240px", extra: "240px" } };
// Backgrounds computed instead of taken from a Flexoki step, by mode:
// role → (hex of a role already built) → [hue name, colour].
const rad = (d) => (d * Math.PI) / 180;
const toHex = (o) => "#" + ["r", "g", "b"].map((k) => Math.round(o[k]).toString(16).padStart(2, "0")).join("").toUpperCase();
// Light backgrounds: the paper and base steps of Flexoki. A cream paper (#FFF4DC on a page #F0EADA,
// OKLCH hue 88) was tried on 2026-12-12 and removed the same day (choice of the user): back to the
// paper of Flexoki, and to its page, base 50, so that the gap tiddler / page stays 1.11:1 (the cream
// page under the white paper made 1.17:1).
// Gouache of the dark mode (choice of the user, 2026-12-22, board C:\transit\TW-Themes\plan11\gouache.html,
// variant C): where the light mode is ink on paper, the dark one lays opaque, matt paint on a black
// sheet. A solid is the accent 400 of Flexoki, its hue and chroma, lightened just until the black ink
// (base black) written on it reaches 7:1 and the Lc asked; a ground is the lightest deep tone of a hue
// (chroma 0.06 at most) on which the text keeps Lc 85 and the internal links 7:1 and Lc 75.
function solid(hue, lc) {
	const ink = parse(FLEXOKI.base.black), [L0, C, h] = toOklch(FLEXOKI[hue]["400"]);
	for (let L = L0; L < 1; L += 0.002) {
		const c = inGamut(L, C, h);
		if (ratio(ink, parse(c)) >= 7 && Math.abs(apca(ink, parse(c))) >= lc) return [hue, c];
	}
	throw new Error(`no solid of ${hue} at Lc ${lc}`);
}
function ground(hue) {
	const h = toOklch(FLEXOKI[hue]["400"])[2], [, linkC, linkH] = toOklch(FLEXOKI.cyan["400"]);
	const tx = parse(FLEXOKI.base["100"]), link = parse(inGamut(LINK_DARK.link, linkC, linkH));
	for (let L = 0.45; L > 0.1; L -= 0.002) {
		const c = inGamut(L, 0.06, h), b = parse(c);
		if (Math.abs(apca(tx, b)) >= 85 && ratio(link, b) >= 7 && Math.abs(apca(link, b)) >= 75) return [hue, c];
	}
	throw new Error(`no ground of ${hue}`);
}
// Badges of the panels in light mode: the kind at 20% over the panel, its text at 45% over the body text
const tint = (hue, top, a, under) => (hex) => [hue, toHex(over({ ...parse(hex(top)), a }, parse(hex(under))))];
const TONED = {
	// Plain buttons: 16% of the accent (the internal link colour) over the tiddler
	"button-bg": Object.fromEntries(["light", "dark"].map((m) => [m, (hex) =>
		["button", toHex(over({ ...parse(hex("link")), a: 0.16 }, parse(hex("bg"))))]])),
	// Tag pills, dark mode: solid cyan, black ink (gouache, 2026-12-22). Before, from 2026-12-19: the cyan
	// 150 on the most vivid deep teal. Light mode unchanged.
	"tag-bg": { dark: () => solid("cyan", 60) },
	// Highlighted text (mark, @@). Light mode (choice of the user, 2026-12-12): the yellow 150 of Flexoki
	// turned towards red; softened on 2026-12-19 (request of the user: too strong, above all in light
	// mode): paler and less saturated, OKLCH 0.93 0.075 85. Dark mode: solid ochre, black ink (gouache,
	// 2026-12-22), at Lc 75, the level of running text; a vivid blue (hue 250) before. Refused: the
	// brown of the yellow 850, magenta.
	"highlight-bg": {
		light: () => ["yellow", inGamut(0.93, 0.075, rad(85))],
		dark: () => solid("yellow", 75),
	},
	// Bar of the quotes, dark mode: the ochre of Flexoki as it is
	"quote-bar": { dark: () => ["yellow", FLEXOKI.yellow["400"]] },
	// Panels out of the flow, by kind
	"info-bg": { dark: () => ground("blue") },
	"warning-bg": { dark: () => ground("yellow") },
	"danger-bg": { dark: () => ground("red") },
	"info-badge": { light: tint("blue", "info", 0.2, "info-bg"), dark: () => solid("blue", 60) },
	"warning-badge": { light: tint("yellow", "warning", 0.2, "warning-bg"), dark: () => solid("yellow", 60) },
	"danger-badge": { light: tint("red", "danger", 0.2, "danger-bg"), dark: () => solid("red", 60) },
	"info-badge-tx": { light: tint("blue", "info", 0.45, "tx") },
	"warning-badge-tx": { light: tint("yellow", "warning", 0.3, "tx") },
	"danger-badge-tx": { light: tint("red", "danger", 0.45, "tx") },
};
const ROLES = [
	// Backgrounds and borders (fixed)
	["bg", "base", "paper", "950"], // tiddlers
	["bg-2", "base", "50", "black"], // page, behind the tiddlers
	["inset", "base", "50", "black"], // code blocks, editor, info panel
	// Inline code (choice of the user, 2026-12-19, variant B of the board plan6/code-en-ligne.html): text
	// colour and monospace font on a neutral background, no border, no accent colour. An accent made
	// it look like a link (links are coloured and underlined only on hover and focus); the monospace
	// font carries the cue. Base 100 / 850: tinted enough to be seen on the paper (1.24:1 and 1.36:1),
	// the body text keeps 11.7:1, Lc 86 and 9.9:1, Lc 84 on it (checked below, role tx).
	["code-bg", "base", "100", "850"],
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
	// 2026-12-19, board plan7/alertes.html, variant D; yellow before). Notifications ("saved"…) keep
	// the soft yellow (notice-bg): they are not errors.
	["alert-bg", "red", "50", "950"],
	["notice-bg", "yellow", "50", "950"],
	// The panels out of the flow (styles/notices): the paper in light mode, two steps lighter than the
	// tiddler in dark mode, where the tiddler colour hardly stood out from the page (2026-12-20).
	["panel-bg", "base", "paper", "850"],
	// Those panels by kind (styles/notices): paper in light mode, a deep tone of the kind in dark mode
	// (TONED); -line, the strip on their side; -badge and -badge-tx, the round badge (end of this list)
	["info-bg", "base", "paper", "950"],
	["warning-bg", "base", "paper", "950"],
	["danger-bg", "base", "paper", "950"],
	["info-line", "blue", "800", "400", [["info-bg", 3, 0]]],
	["warning-line", "yellow", "600", "400", [["warning-bg", 3, 0]]],
	["danger-line", "red", "800", "400", [["danger-bg", 3, 0]]],
	["message-bg", "blue", "50", "950"],
	["highlight-bg", "yellow", "150", "850"],
	["highlight-tx", "base", "950", "black"],
	["tag-bg", "cyan", "100", "850"],
	["tag-tx", "base", "900", "black"], // text of the tag pills: the body text, black ink in dark mode
	["insert-bg", "green", "100", "900"],
	["delete-bg", "red", "100", "900"],
	["selection-bg", "blue", "150", "800"],
	["footnote-bg", "blue", "50", "950"],
	["on-accent", "base", "paper", "black"], // text on a solid accent background
	// Veil behind a modal: black in both modes. It was the text colour, which in dark mode lit the
	// whole screen (request of the user, 2026-12-20)
	["backdrop", "base", "black", "black"],
	// Text. APCA levels by role (APCA readability criterion, bronze level): body text Lc 90
	// preferred, 75 minimum; other content text 60; very muted text and icons 45; borders 15.
	// The user's rule (2026-12-08): body text, links, titles and code >= Lc 75 in both modes,
	// links never underlined. Body text reaches Lc 90 in light mode, where it costs nothing; in
	// dark mode Lc 90 would need near-white text, against the "soft dark mode" rule, so 85: the
	// silver level of APCA asked Lc 83.5 for 17px text at weight 400 (choice of the user, 2026-12-11:
	// 17px kept then, weight and contrast raised instead; muted text stays at Lc 60, 25 points below).
	// A Lc given as [light, dark] differs by mode.
	// Secondary backgrounds (page, tabs, notices): muted text needs 4.5:1 and Lc 45 there, not 7:1
	// and Lc 60 (choice of the user, 2026-12-08): requiring the tiddler-background level on every
	// surface pushed muted text up to the body text, and the hierarchy of the text was lost.
	["tx", "base", "900", "200", [["bg", 7, [90, 85]], ["bg-2", 7, 75], ["inset", 7, 75], ["code-bg", 7, 75], ["surface", 7, 60], ["surface-2", 7, 60], ["panel-bg", 7, 75], ["info-bg", 7, 85], ["warning-bg", 7, 85], ["danger-bg", 7, 85]].concat(["alert-bg", "notice-bg", "message-bg", "insert-bg", "delete-bg", "selection-bg", "footnote-bg"].map((b) => [b, 7, 60]))],
	["tx-edit", "base", "900", "200", [["inset", 7, [75, 85]]]], // text of the editors (EDITOR_BOLD)
	// Terms of the definition lists (dt, bold; styles/typography.tid), a little lighter than the body
	// text in light mode (request of the user, 2026-12-12): at Lc 90, the level of the body text rule,
	// where base 900 gives Lc 100; 7:1 alone would reach the muted text (tx-2) and lose the hierarchy.
	// Dark mode: body text.
	["tx-term", "base", "600", "100", [["bg", 7, [90, 85]]]],
	["title", "base", "950", "100", [["bg", 7, 75]]],
	["tx-2", "base", "600", "500", [["bg", 7, 60], ["bg-2", 4.5, 45], ["surface", 4.5, 45], ["alert-bg", 4.5, 45], ["panel-bg", 4.5, 45]]],
	["tx-3", "base", "600", "500", [["bg", 4.5, 45]]], // very muted text, on the tiddlers
	// Very muted text on the page (sidebar): 4.5:1 is the WCAG AA floor for any text, it cannot be
	// relaxed; on the page background of the light palette, step 600 misses it (4.47:1), hence a role.
	["tx-3-page", "base", "600", "500", [["bg-2", 4.5, 45]]],
	["icon", "base", "500", "600", [["bg", 3, 45], ["bg-2", 3, 45]]],
	["link", "cyan", "600", "400", [["bg", 7, 75], ["bg-2", 7, 60], ["panel-bg", 4.5, 60], ["info-bg", 7, 75], ["warning-bg", 7, 75], ["danger-bg", 7, 75]]],
	// Text on the page, outside the tiddlers: 4.5:1 at least (rule of the user, 2026-12-19), Lc 45 as
	// the other text of the page
	["link-ext", "blue", "600", "400", [["bg", 7, 75], ["bg-2", 4.5, 45]]],
	["link-visited", "purple", "600", "400", [["bg", 7, 75], ["bg-2", 4.5, 45]]],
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
	["danger", "red", "600", "400", [["alert-bg", 7, 60], ["bg", 3, 45], ["panel-bg", 4.5, 45]]],
	["info", "blue", "600", "400", [["message-bg", 7, 60]]],
	["warning", "yellow", "600", "400", [["bg", 3, 45]]],
	["success", "green", "600", "400", [["bg", 3, 45]]],
	["download-bg", "green", "600", "400", [["on-accent", 4.5, 60, "under"]]],
	["button-bg", "cyan", "100", "850"], // tint of the plain buttons (TONED)
	["info-badge", "blue", "100", "400"],
	["warning-badge", "yellow", "100", "400"],
	["danger-badge", "red", "100", "400"],
	["info-badge-tx", "base", "900", "black"],
	["warning-badge-tx", "base", "900", "black"],
	["danger-badge-tx", "base", "900", "black"],
];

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

// ---------- Keys read by the theme ----------
// "role" → <<colour nk-role>>; "hue-step" → <<colour nk-flexoki-hue-step>>; "=key" → <<colour key>>;
// anything else is written as it is ("", inherit, transparent).

const KEYS = {
	"alert-background": "alert-bg", "alert-border": "red-L600-D400", "alert-highlight": "danger", "alert-muted-foreground": "tx-2",
	"background": "bg", "blockquote-bar": "quote-bar",
	// Buttons (styles/controls.tid): a light tint of the accent, the body text, a border in the accent
	// (choice of the user, 2026-12-20, against a solid accent fill, too flashy, and the neutral surface)
	"button-background": "button-bg", "button-foreground": "tx", "button-border": "link",
	"code-background": "code-bg", "code-border": "code-bg", "code-foreground": "tx",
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
	"muted-foreground": "tx-2", "network-activity-foreground": "success",
	"notification-background": "notice-bg", "notification-border": "yellow-L600-D400",
	"page-background": "bg-2", "pre-background": "inset", "pre-border": "ui", "primary": "link",
	"selection-background": "selection-bg", "selection-foreground": "tx", "select-tag-background": "=background", "select-tag-foreground": "=foreground",
	"sidebar-button-foreground": "=foreground", "sidebar-controls-foreground-hover": "tx", "sidebar-controls-foreground": "icon",
	"sidebar-foreground-shadow": "transparent", "sidebar-foreground": "tx-2", "sidebar-muted-foreground-hover": "tx", "sidebar-muted-foreground": "tx-3-page",
	"sidebar-tab-background-selected": "=page-background", "sidebar-tab-background": "surface", "sidebar-tab-border-selected": "=tab-border-selected", "sidebar-tab-border": "=tab-border",
	"sidebar-tab-divider": "ui", "sidebar-tab-foreground-selected": "", "sidebar-tab-foreground": "=tab-foreground",
	"sidebar-tiddler-link-foreground-hover": "link", "sidebar-tiddler-link-foreground": "tx-2", "site-title-foreground": "site-title",
	"stability-stable": "success", "stability-experimental": "warning", "stability-deprecated": "danger", "stability-legacy": "info",
	"static-alert-foreground": "tx-3",
	"tab-background-selected": "bg", "tab-background": "surface", "tab-border-selected": "ui-2", "tab-border": "ui-2", "tab-divider": "ui-2",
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
	"tiddler-subtitle-foreground": "tx-2", "tiddler-title-foreground": "site-title",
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
			// a step of Flexoki keeps its name
			const known = Object.keys(FLEXOKI[h] ?? {}).find((s) => FLEXOKI[h][s] === c);
			const step = known ?? `l${Math.round(toOklch(c)[0] * 100)}`;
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
			return ratio(t, b) >= min && Math.abs(apca(t, b)) >= (Array.isArray(lc) ? lc[dark ? 1 : 0] : lc);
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
			const own = dark && LINK_DARK[name];
			const L = own ? LINK_DARK[name] : ACCENT_TEXT_L[mode], c = inGamut(L, C0, h);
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
			const step = `l${Math.round(toOklch(c)[0] * 100)}`;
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
	// Backgrounds seen under a heading: the tiddler, its mix with the page, the glazed paper
	const mixed = over({ ...parse(hex("bg")), a: TIDDLER_OPACITY }, parse(hex("bg-2")));
	const bgs = [parse(hex("bg")), mixed, over({ r: 255, g: 255, b: 255, a: GLOSS[mode] }, mixed)];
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
	// An active element stands out (requests of the user, 2026-12-19). In light mode it is lifted by
	// soft shadows, black at 14% (nk-lift, variant 1 of the board); the selected tab also
	// loses its grey border (nk-tab-edge), which made it look like an inactive tab under a
	// shadow. In dark mode nothing but its sharp ring or bar: the glow tried there (primary at 35%,
	// nk-glow and nk-tab-glow) was removed the same day, as light colours on a dark
	// background already seem to bleed (halation, worse with astigmatism); the keys stay, transparent.
	chromeLines.push(`nk-glow: transparent`);
	chromeLines.push(
		`nk-tab-glow: transparent`,
		`nk-lift: ${dark ? "transparent" : "#100F0F24"}`,
		// The shadow under form buttons, check boxes and radio buttons (styles/controls)
		`nk-control-shade: ${dark ? "#00000080" : "#100F0F29"}`,
		// stronger, for the buttons and, in dark mode, for the tiddlers (request of the user, 2026-12-20)
		`nk-button-shade: ${dark ? "#000000B3" : "#100F0F38"}`,
		// softer in dark mode since 2026-12-21 (request of the user: full black was too strong)
		`nk-tiddler-shade: ${dark ? "#00000099" : "#100F0F29"}`,
		// Dark mode only (request of the user, 2026-12-22): a deeper shadow under the tiddlers, and a
		// thin light on their edges, brighter at the top, since a shadow alone hardly shows on a page
		// this dark (themes: styles/tiddlers-paper of Folio)
		`nk-tiddler-shade-deep: ${dark ? "#000000D9" : "transparent"}`,
		`nk-tiddler-rim: ${dark ? "#FFFCF014" : "transparent"}`,
		`nk-tiddler-rim-top: ${dark ? "#FFFCF052" : "transparent"}`,
		// inner relief of the text fields: a black shade cannot be seen on the black of a dark field
		`nk-field-shade: ${dark ? "#000000" : "#100F0F29"}`,
		`nk-field-lip: ${dark ? "#FFFCF01F" : "transparent"}`,
		// The shade on the edge of an inactive tab where it goes under its content (styles/controls)
		`nk-tab-shade: ${dark ? "#00000052" : "#100F0F1F"}`,
		`nk-tab-edge: ${dark ? hex("ui-2") : "transparent"}`,
		// The line under a tiddler title (styles/typography), the same grey as the other lines
		`nk-title-rule: ${hex("ui-2")}`,
	);
	// The frame stands between the page and the tiddler: checked on both, and under the glazed paper
	const frameBgs = [parse(hex("bg-2")), ...bgs];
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
	const irisBgs = [parse(hex("bg-2")), ...bgs];
	const ir = iris(mode, irisBgs, IRIS[mode]);
	const irisAll = [...ir.bands, ir.flash].filter((x) => x !== "transparent");
	const irisLcs = irisAll.flatMap((x) => irisBgs.map((b) => Math.abs(apca(parse(x), b))));
	const irisLow = Math.min(...irisAll.flatMap((x) => irisBgs.map((b) => ratio(parse(x), b))));
	console.log(`${mode} iris of the site title: Lc ${Math.round(Math.min(...irisLcs))} to ${Math.round(Math.max(...irisLcs))}, ${irisLow.toFixed(2)}:1 at least`);
	const irisLines = [...ir.bands.map((x, i) => `nk-site-iris-${i + 1}: ${x}`), `nk-site-iris-flash: ${ir.flash}`];
	const order = (k) => { const [h, s] = k.split("-"); const i = (h === "base" ? BASE_STEPS : STEPS).indexOf(s); return Object.keys(FLEXOKI).indexOf(h) * 100 + (i < 0 ? 50 : i); };
	const name = dark ? "Flexoki-APCA Dark" : "Flexoki-APCA Light";
	return [
		`title: ${prefix}flexoki-apca-${mode}`,
		`name: ${name}`,
		`description: ${dark ? "Dark" : "Light"} palette after Flexoki by Steph Ango (MIT licence), contrast raised to WCAG AAA and APCA; generated by scripts/flexoki-palettes.mjs`,
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...used].sort((a, b) => order(a) - order(b)).map((k) => { const [h, s] = k.split("-"); return `nk-flexoki-${k}: ${colour(h, s)}`; }),
		"",
		...[...roles].map(([r, { hue, step }]) => `nk-${r}: ${`<<colour nk-flexoki-${hue}-${step}>>`}`),
		`nk-gloss: rgba(255, 255, 255, ${GLOSS[mode]})`,
		// The lesser stops of the panes (styles/tiddlers.tid), as plain rgba: Gecko drew a dark hairline
		// at the one-pixel edges of a gradient whose stops were color-mix() of the key (2026-12-12)
		...[55, 85].map((p) => `nk-gloss-${p}: rgba(255, 255, 255, ${+(GLOSS[mode] * p / 100).toFixed(4)})`),
		...HOLO.map((h, i) => `nk-holo-${i + 1}: ${holo(h)}`),
		`nk-editor-bold: ${EDITOR_BOLD[mode]}`,
		`nk-sparkle-size: ${SPARKLE[mode].size}`,
		`nk-sparkle-extra: ${SPARKLE[mode].extra}`,
		...chromeLines,
		...headLines,
		...frameLines,
		...irisLines,
		"",
		...Object.entries(KEYS).map(([k, v]) => `${k}: ${value(v)}`),
	].join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `flexoki-apca-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/palettes/palettes/flexoki-apca-${mode}.tid`);
}
