// Kern (Light) and Kern (Dark), palettes of the nikorion Palettes plugin.
//
//   node scripts/kern-palettes.mjs     write src/palettes/palettes/kern-light.tid and kern-dark.tid
//                                      (then node scripts/palettes.mjs writes kern-auto.tid and checks the contrasts)
//
// Rebuilt on regular ranges on 2026-12-27 (choice of the user, on a board; before, colours chosen one by one), in the
// layers of the other families:
//   1. base colours: 8 hues and a grey, in numbered steps (nk-kern-<hue>-<step>), only those in use; a tone between two
//      steps takes the number of its lightness (stepNumber, effects.mjs);
//   2. roles (nk-<role>), pointing to them;
//   3. the keys of the Vanilla palette, pointing to the roles.
// Beside them, written as plain values: the colours of the tags, and the tones computed from the backgrounds, those of
// the visual effects (scripts/effects.mjs), of the callouts and of the tables (scripts/kinds.mjs).
// Each role takes the step that holds its thresholds, checked by scripts/palettes.mjs: 7:1 for the text (4.5:1 for the muted
// one), Lc 85 for the body text, 75 for links and code, 60 for the rest, 45 for the two large titles, borders apart.
// To change a colour, change its hue, its step or its role here and run the script again. Do not edit the generated files
// by hand.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { KERN_HUES, kernLines, kindIcons, kindTints } from "./kinds.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "palettes", "palettes");

// ---------- The colours ----------

// Hue (OKLCH, degrees) and chroma of each colour: the character of Kern, frosted glass and deep blue. No fluorescent
// colour, but colours that stand out (user, 2026-12-27)
const HUES = {
	red: [15, 0.17], orange: [52, 0.13], yellow: [88, 0.13], green: [155, 0.12],
	cyan: [205, 0.1], blue: [250, 0.145], purple: [293, 0.14], magenta: [345, 0.145],
};
// Steps, after the extended palette of Flexoki: OKLCH lightness, and share of the chroma, lower at both ends. The step
// 150 carries a text in dark mode and the step 700 in light mode (7:1 and Lc 75), hence their stronger share
const STEPS = {
	50: [0.96, 0.17], 100: [0.915, 0.36], 150: [0.87, 0.75], 200: [0.815, 0.85], 300: [0.73, 1], 400: [0.64, 1], 500: [0.57, 0.98],
	600: [0.5, 0.95], 700: [0.428, 0.85], 800: [0.335, 0.6], 850: [0.295, 0.45], 900: [0.26, 0.36], 950: [0.21, 0.22],
};
// The greys, tinted with the indigo of the night: OKLCH lightness and chroma
const GREY_HUE = 272;
const GREY = {
	paper: [0.988, 0.003], 50: [0.97, 0.006], 100: [0.949, 0.009], 150: [0.92, 0.017], 200: [0.89, 0.018], 300: [0.81, 0.024], 400: [0.69, 0.03], 500: [0.585, 0.032],
	600: [0.5, 0.033], 700: [0.41, 0.035], 800: [0.335, 0.036], 850: [0.285, 0.033], 900: [0.24, 0.028], 950: [0.2, 0.022], black: [0.15, 0.015],
};
const scale = (steps, tone) => Object.fromEntries(Object.entries(steps).map(([step, v]) => [step, tone(v)]));
const SCALES = {
	base: scale(GREY, ([L, C]) => inGamut(L, C, rad(GREY_HUE))),
	...Object.fromEntries(Object.entries(HUES).map(([hue, [h, c]]) => [hue, scale(STEPS, ([L, share]) => inGamut(L, c * share, rad(h)))])),
};

// role: [light, dark], or one value for both: a step of a range, or a tone of its own where no step does:
//   the links of the dark mode (#9DDBFF, #D6CDFF), the most vivid sky blue and violet at 7:1 and Lc 75 on the tiddlers
//   and in the callouts (choice of the user, 2026-12-27, on boards; refused as dull: #B4D8FF, #BAD6F3, #C1D5EA);
//   the muted text and the icons of the dark mode (#B2B8CB), at Lc 60; the highlighter of the light mode (#FCE489);
//   the selected text of the page (#E1F0FF, #0D2F4F).
// "=key" → <<colour key>>; null: no such key in this mode. The names are those of Folio and Bristol where the use is the
// same; Kern has more of them, as its tones are finer.
// nk-hl-*: the colours of the code, in the notes and in the editor: cold hues, one for each kind of token (choice of the
// user, 2026-12-28, on a board; before, hues after Obsidian, with orange and yellow, on a dark block in both modes)
const ROLES = {
	"nk-alert-bg": ["yellow-100", "yellow-850"],
	"nk-alert-line": ["yellow-400", "yellow-600"],
	"nk-alert-tx": ["red-800", "red-150"],
	"nk-alert-muted": ["yellow-800", "yellow-150"],
	"nk-bg": ["base-paper", "base-900"],
	"nk-quote-bar": ["base-300", "base-700"],
	"nk-code-bg": ["base-100", "base-850"],
	"nk-pre-line": ["base-200", "base-800"],
	"nk-code-tx": ["orange-700", "orange-150"],
	"nk-delete-bg": ["red-100", "red-800"],
	"nk-insert-bg": ["green-100", "green-800"],
	"nk-unsaved": ["red-600", "red-300"],
	"nk-success-tx": ["green-600", "green-200"],
	"nk-on-accent": ["base-paper", "base-950"],
	"nk-menu-bg": ["base-paper", "base-850"],
	"nk-menu-line": ["base-300", "base-700"],
	"nk-menu-tab-bg": ["base-150", "base-900"],
	"nk-link-visited": ["purple-700", "#D6CDFF"],
	"nk-link-ext": ["blue-700", "#9DDBFF"],
	"nk-footnote-bg": ["blue-50", "blue-800"],
	"nk-tx": ["base-850", "base-150"],
	"nk-highlight-bg": ["#FCE489", "yellow-700"],
	"nk-highlight-tx": ["base-900", "base-100"],
	"nk-message-bg": ["blue-50", "blue-850"],
	"nk-message-line": ["blue-200", "blue-700"],
	"nk-message-tx": ["blue-700", "blue-150"],
	"nk-backdrop": ["base-850", "base-black"],
	"nk-modal-line": ["base-300", "base-800"],
	"nk-inset": ["base-50", "base-850"],
	"nk-ui": ["base-200", "base-800"],
	"nk-tx-muted": ["base-600", "#B2B8CB"],
	"nk-notification-bg": ["yellow-50", "yellow-900"],
	"nk-notification-line": ["yellow-400", "yellow-600"],
	"nk-bg-2": ["base-100", "base-950"],
	"nk-pre-bg": ["base-50", "base-950"],
	"nk-link": ["blue-700", "#9DDBFF"],
	"nk-tx-strong": ["base-900", "base-100"],
	"nk-sidebar-icon": ["base-600", "#B2B8CB"],
	"nk-sidebar-tx": ["base-700", "base-300"],
	"nk-tx-muted-2": ["base-600", "#B2B8CB"],
	"nk-sidebar-tab-bg": ["base-150", "base-900"],
	"nk-tab-line": ["base-300", "base-700"],
	"nk-tx-2": ["base-700", "base-300"],
	"nk-site-title": ["blue-850", "blue-50"],
	"nk-warning-tx": ["orange-600", "orange-200"],
	"nk-danger-tx": ["red-600", "red-200"],
	"nk-info-tx": ["blue-600", "blue-200"],
	"nk-surface": ["base-150", "base-950"],
	"nk-tab-edge": ["base-300", "base-700"],
	"nk-table-line": ["base-200", "base-800"],
	"nk-table-foot": ["base-150", "base-850"],
	"nk-table-head": ["base-100", "base-850"],
	"nk-tag-bg": ["base-150", "base-800"],
	"nk-tag-tx": ["base-850", "base-150"],
	"nk-testcase-1": ["blue-200", "blue-700"],
	"nk-testcase-2": ["yellow-200", "yellow-700"],
	"nk-testcase-3": ["green-200", "green-700"],
	"nk-tiddler-line": ["base-300", "base-800"],
	"nk-icon": ["base-600", "#B2B8CB"],
	"nk-field-bg": ["base-50", "base-950"],
	"nk-ui-field": "base-500",
	"nk-field-row-2": ["base-100", "base-850"],
	"nk-field-row": ["base-50", "base-900"],
	"nk-untagged": ["base-400", "base-600"],
	"nk-tx-faint": ["base-600", "#B2B8CB"],
	"nk-success-strong": ["green-800", "green-100"],
	"nk-info-strong": ["blue-800", "blue-100"],
	"nk-danger-strong": ["red-800", "red-150"],
	"nk-toolbar-bg": ["base-150", "base-850"],
	"nk-surface-2": ["base-200", "base-800"],
	"nk-scrollbar": ["cyan-700", "cyan-300"], // frost cyan, no orange in a winter theme (user, 2026-12-28)
	"nk-sidebar-tab-on": ["=nk-bg", null],
	"nk-control-shade": ["#272B3929", "#00000080"],
	"nk-tab-content-shade": ["#272B3929", "transparent"],
	"nk-tab-content-shade-wide": ["transparent", "#00000080"],
	"nk-code-mark": ["base-150", "base-850"],
	"nk-hl-comment": ["base-700", "#B2B8CB"],
	"nk-hl-punct": ["base-700", "base-200"],
	"nk-hl-keyword": ["blue-700", "blue-150"],
	"nk-hl-string": ["green-700", "green-150"],
	"nk-hl-number": ["purple-700", "purple-150"],
	"nk-hl-function": ["magenta-700", "magenta-150"],
	"nk-hl-constant": ["purple-700", "purple-150"],
	"nk-hl-variable": ["cyan-700", "cyan-150"],
	"nk-hl-invalid": ["red-700", "red-150"],
	"nk-hl-feature": ["magenta-700", "magenta-150"],
	"nk-editor-bold": [null, "500"],
	// The code blocks of TW-Components (choice of the user, 2026-12-27, on a board, as all that follows): a deep
	// heading, or in the hue chosen by the writer of a note, and the bar of the marked lines. Their ground is light in light
	// mode since 2026-12-28 (request of the user; night blue in both modes before)
	"nk-code-ground": ["base-50", "base-950"],
	"nk-code-head": ["base-700", "base-800"],
	"nk-code-head-tx": "base-paper",
	"nk-code-blue": ["blue-700", "blue-800"],
	"nk-code-blue-bar": ["blue-600", "blue-300"],
	"nk-code-cyan": ["cyan-700", "cyan-800"],
	"nk-code-cyan-bar": ["cyan-600", "cyan-300"],
	"nk-code-green": ["green-700", "green-800"],
	"nk-code-green-bar": ["green-600", "green-300"],
	"nk-code-yellow": ["yellow-700", "yellow-800"],
	"nk-code-yellow-bar": ["yellow-600", "yellow-300"],
	"nk-code-red": ["red-700", "red-800"],
	"nk-code-red-bar": ["red-600", "red-300"],
	"nk-code-orange": ["orange-700", "orange-800"],
	"nk-code-orange-bar": ["orange-600", "orange-300"],
	"nk-code-purple": ["purple-700", "purple-800"],
	"nk-code-purple-bar": ["purple-600", "purple-300"],
	"nk-code-magenta": ["magenta-700", "magenta-800"],
	"nk-code-magenta-bar": ["magenta-600", "magenta-300"],
	"nk-code-edge": "100%",
	// Header cells, thead-dark and thead-light: in light mode, a grey made of 22% of the text, and no ground; in dark mode,
	// the darkest ground, and that grey (choice of the user, 2026-12-28, on a board)
	"nk-thead-dark": ["#CBCDD2", "base-950"],
	"nk-thead-light": ["transparent", "#464A58"],
	"nk-code-line": ["base-700", "base-800"],
	"nk-code-mark-ink": ["25%", "10%"],
	"nk-code-mark-tone": ["#000000", "#FFFFFF"],
	"nk-code-tab": "#FFFFFF2E",
	"nk-code-hover": "#FFFFFF1A",
	"nk-code-sheen": "#FFFFFF1F",
	// Selected text, in the editor (nk-editor-selection-tx: the colour mixed with that of each token) and in the page, where
	// text and links keep their colours: the strongest blue on which they hold 7:1 and Lc 75
	"nk-editor-selection-bg": ["blue-100", "blue-800"],
	"nk-editor-selection-tx": ["base-black", "base-paper"],
	"nk-editor-match-bg": ["blue-50", "blue-850"],
	"nk-selection-bg": ["#E1F0FF", "#0D2F4F"],
	// Links on highlighted text and on tinted grounds
	"nk-highlight-link": ["blue-800", "blue-50"],
	"nk-highlight-link-ext": ["blue-800", "blue-50"],
	"nk-highlight-link-visited": ["purple-800", "purple-50"],
	"nk-inline-code-edge": ["base-200", "base-700"],
	// Plain buttons, at rest, hovered and pressed: a blue that stands out (choice of the user, 2026-12-28, on a board)
	"nk-button-bg": ["blue-100", "blue-800"],
	"nk-button-bg-hover": ["#BBD6F2", "#044070"],
	"nk-button-bg-active": ["#AEC9E5", "#0E4677"],
	// Button of a permanent deletion: a solid red, not too vivid (choice of the user, 2026-12-28, on a board; a red frame
	// alone before)
	"nk-button-danger": ["red-700", "#7D1E31"],
	"nk-button-danger-hover": ["#771C2D", "red-800"],
	"nk-button-danger-active": "red-800",
	"nk-button-danger-tx": ["base-paper", "base-150"],
	"nk-button-danger-edge": ["red-700", "red-200"],
	"nk-panel-bg": ["base-paper", "base-850"],
	// Relief: shadows in the indigo of the greys in light mode. nk-tiddler-shade-… and -edge: read by Folio, for its
	// tiddlers to keep their shadow with this palette
	"nk-button-shade": ["#272B3933", "#000000B3"],
	"nk-lift": ["#272B3929", "transparent"],
	"nk-field-shade": ["#272B3929", "#00000099"],
	"nk-field-lip": ["transparent", "#FFFFFF1A"],
	"nk-tab-shade": ["#272B391F", "#00000052"],
	"nk-tiddler-shade": ["#272B3929", "#00000099"],
	"nk-tiddler-shade-near": ["#272B393D", "#0000005C"],
	"nk-tiddler-shade-far": ["#272B3924", "#0000004D"],
	"nk-tiddler-shade-deep": ["transparent", "#000000D9"],
	"nk-tiddler-edge": "transparent",
	// Left out on purpose, the stylesheets fall back on the same colour or on none: nk-danger, -info, -warning, -glow,
	// -tab-glow, -tx-edit, -tx-term, -tag-ink, -title-rule, -inline-code-bg, -site-title-shadow
};

// Colours of the tags (scripts/tag-colours.mjs)
const TAGS = {
	"nk-tag-pink": ["#F59FB4", "#550125"],
	"nk-tag-light-pink": ["#FFCCE3", "#772A54"],
	"nk-tag-red": ["#FAA695", "#543232"],
	"nk-tag-light-red": ["#FFDED9", "#7F2920"],
	"nk-tag-orange": ["#ECA974", "#491C00"],
	"nk-tag-light-orange": ["#FFD6B3", "#6B3B00"],
	"nk-tag-yellow": ["#D1B565", "#392800"],
	"nk-tag-light-yellow": ["#F4E9B0", "#524600"],
	"nk-tag-green": ["#9EC37A", "#003600"],
	"nk-tag-light-green": ["#CEF4D2", "#324D36"],
	"nk-tag-blue": ["#A3B9E2", "#032F47"],
	"nk-tag-light-blue": ["#B9E2FF", "#204585"],
	"nk-tag-purple": ["#D0A8EE", "#35155D"],
	"nk-tag-light-purple": ["#E3D7FF", "#533E65"],
	"nk-tag-grey": ["#BBB7B3", "#2D2B27"],
	"nk-tag-light-grey": ["#E1DDD6", "#4A4642"],
	"nk-tag-l": ["0.85", "0.38"],
	"nk-tag-c": ["0.07", "0.08"],
};

// The keys of Vanilla: the role each one takes, never a colour directly; "=key" → <<colour key>>; anything else is
// written as it is ("", inherit, transparent)
const KEYS = {
	"alert-background": "alert-bg",
	"alert-border": "alert-line",
	"alert-highlight": "alert-tx",
	"alert-muted-foreground": "alert-muted",
	"background": "bg",
	"blockquote-bar": "quote-bar",
	"button-background": "button-bg",
	"button-foreground": "tx-strong", // Lc 85 at rest in both modes, hovered and pressed too in dark mode (user, 2026-12-28)
	"button-border": "link",
	"code-background": "code-bg",
	"code-border": "pre-line",
	"code-foreground": "tx", // code in the text is neutral: colour is kept for what guides the eye (user, 2026-12-28)
	"diff-delete-background": "delete-bg",
	"diff-delete-foreground": "=foreground",
	"diff-equal-background": "",
	"diff-equal-foreground": "=foreground",
	"diff-insert-background": "insert-bg",
	"diff-insert-foreground": "=foreground",
	"diff-invisible-background": "",
	"diff-invisible-foreground": "=muted-foreground",
	"dirty-indicator": "unsaved",
	"download-background": "success-tx",
	"download-foreground": "on-accent",
	"dragger-background": "=foreground",
	"dragger-foreground": "=background",
	"dropdown-background": "menu-bg",
	"dropdown-border": "menu-line",
	"dropdown-tab-background-selected": "menu-bg",
	"dropdown-tab-background": "menu-tab-bg",
	"dropzone-background": ["rgba(24,118,69,0.7)", "rgba(139,214,166,0.5)"],
	"external-link-background-hover": "inherit",
	"external-link-background-visited": "inherit",
	"external-link-background": "inherit",
	"external-link-foreground-hover": "=external-link-foreground",
	"external-link-foreground-visited": "link-visited",
	"external-link-foreground": "link-ext",
	"footnote-target-background": "footnote-bg",
	"foreground": "tx",
	"highlight-background": "highlight-bg",
	"highlight-foreground": "highlight-tx",
	"message-background": "message-bg",
	"message-border": "message-line",
	"message-foreground": "message-tx",
	"modal-backdrop": "backdrop",
	"modal-background": "bg",
	"modal-border": "modal-line",
	"modal-footer-background": "inset",
	"modal-footer-border": "ui",
	"modal-header-border": "ui",
	"muted-foreground": "tx-muted",
	"network-activity-foreground": "success-tx",
	"notification-background": "notification-bg",
	"notification-border": "notification-line",
	"page-background": "bg-2",
	"pre-background": "pre-bg",
	"pre-border": "pre-line",
	"primary": "link",
	"selection-background": "selection-bg",
	"selection-foreground": "currentColor",
	"select-tag-background": "",
	"select-tag-foreground": "",
	"sidebar-button-foreground": "=foreground",
	"sidebar-controls-foreground-hover": "tx-strong",
	"sidebar-controls-foreground": "sidebar-icon",
	"sidebar-foreground-shadow": "transparent",
	"sidebar-foreground": "sidebar-tx",
	"sidebar-muted-foreground-hover": "tx",
	"sidebar-muted-foreground": "tx-muted-2",
	"sidebar-tab-background-selected": "=page-background",
	"sidebar-tab-background": "sidebar-tab-bg",
	"sidebar-tab-border-selected": "=tab-border-selected",
	"sidebar-tab-border": "=tab-border",
	"sidebar-tab-divider": "tab-line",
	"sidebar-tab-foreground-selected": "",
	"sidebar-tab-foreground": "=tab-foreground",
	"sidebar-tiddler-link-foreground-hover": "=primary",
	"sidebar-tiddler-link-foreground": "tx-2",
	"site-title-foreground": "site-title",
	"stability-stable": "success-tx",
	"stability-experimental": "warning-tx",
	"stability-deprecated": "danger-tx",
	"stability-legacy": "info-tx",
	"static-alert-foreground": "tx-muted-2",
	"tab-background-selected": "=background",
	"tab-background": "surface",
	"tab-border-selected": "tab-edge",
	"tab-border": "tab-edge",
	"tab-divider": "tab-line",
	"tab-foreground-selected": "=tab-foreground",
	"tab-foreground": "tx-2",
	"table-border": "table-line",
	"table-footer-background": "table-foot",
	"table-header-background": "table-head",
	"tag-background": "tag-bg",
	"tag-foreground": "tag-tx",
	"testcase-accent-level-1": "testcase-1",
	"testcase-accent-level-2": "testcase-2",
	"testcase-accent-level-3": "testcase-3",
	"tiddler-background": "=background",
	"tiddler-border": "tiddler-line",
	"tiddler-controls-foreground-hover": "tx",
	"tiddler-controls-foreground": "icon",
	"tiddler-controls-foreground-selected": "tx-strong",
	"tiddler-editor-background": "field-bg",
	"tiddler-editor-border-image": "=background",
	"tiddler-editor-border": "ui-field",
	"tiddler-editor-fields-even": "field-row-2",
	"tiddler-editor-fields-odd": "field-row",
	"tiddler-info-background": "inset",
	"tiddler-info-border": "ui",
	"tiddler-info-tab-background": "inset",
	"tiddler-link-background": "=background",
	"tiddler-link-foreground": "=primary",
	"tiddler-subtitle-foreground": "tx-muted",
	"tiddler-title-foreground": "=site-title-foreground",
	"toolbar-new-button": "",
	"toolbar-options-button": "",
	"toolbar-save-button": "",
	"toolbar-info-button": "",
	"toolbar-edit-button": "",
	"toolbar-close-button": "",
	"toolbar-delete-button": "",
	"toolbar-cancel-button": "",
	"toolbar-done-button": "",
	"untagged-background": "untagged",
	"very-muted-foreground": "tx-faint",
	"wikilist-background": "surface",
	"wikilist-item": "=background",
	"wikilist-info": "=foreground",
	"wikilist-title": "tx-2",
	"wikilist-title-svg": "=wikilist-title",
	"wikilist-url": "tx-faint",
	"wikilist-button-open": "success-tx",
	"wikilist-button-open-hover": "success-strong",
	"wikilist-button-reveal": "info-tx",
	"wikilist-button-reveal-hover": "info-strong",
	"wikilist-button-remove": "danger-tx",
	"wikilist-button-remove-hover": "danger-strong",
	"wikilist-toolbar-background": "toolbar-bg",
	"wikilist-toolbar-foreground": "sidebar-tx",
	"wikilist-droplink-dragover": "delete-bg",
	"wikilist-button-background": "surface-2",
	"wikilist-button-foreground": "tx-strong",
};

// Hues of the sparkles: the accents of Flexoki, steps 600 (light mode) and 300 (dark mode), as in
// Folio. The stylesheet blends them in mode difference: the complement to the paper in light mode.
const HOLO = {
	light: ["#AF3029", "#BC5215", "#AD8301", "#66800B", "#24837B", "#205EA6", "#5E409D", "#A02F6F"],
	dark: ["#E8705F", "#EC8B49", "#DFB431", "#A0AF54", "#5ABDAC", "#66A0C8", "#A699D0", "#E47DA8"],
};

// ---------- Names of the base colours ----------

const hex = (v) => { // a step ("blue-150") or a colour, as a colour
	const [hue, step] = v.split("-");
	return SCALES[hue]?.[step] ?? v;
};
const STEP_OF = new Map(Object.entries(SCALES).flatMap(([hue, steps]) => Object.entries(steps).map(([step, colour]) => [colour, `${hue}-${step}`])));

// colour → name: its step, else the closest hue and the number of its lightness between two steps
function baseColours(colours) {
	const names = new Map();
	for (const colour of colours) {
		if (STEP_OF.has(colour)) { names.set(colour, STEP_OF.get(colour)); continue; }
		const [L, C, h] = toOklch(colour), degrees = (h * 180 / Math.PI + 360) % 360;
		const far = (angle) => Math.min(Math.abs(angle - degrees), 360 - Math.abs(angle - degrees));
		const hue = C < 0.04 ? "base" : Object.keys(HUES).sort((x, y) => far(HUES[x][0]) - far(HUES[y][0]))[0];
		const ruler = Object.entries(hue === "base" ? GREY : STEPS).map(([step, [l]]) => [step === "black" ? "975" : step, l]);
		const name = `${hue}-${stepNumber(ruler, L)}`;
		if ([...names.values()].includes(name)) throw new Error(`two colours are named ${name}`);
		names.set(colour, name);
	}
	return names;
}

// ---------- One variant ----------

function build(mode) {
	const dark = mode === "dark";
	const of = (table) => Object.entries(table).map(([k, v]) => [k, Array.isArray(v) ? v[dark ? 1 : 0] : v]).filter(([, v]) => v !== null);
	const keys = of(KEYS), roles = of(ROLES).map(([k, v]) => [k, hex(v)]);
	const plain = (v) => /^#[0-9A-F]{6}$/.test(v);
	const names = baseColours(new Set(roles.map(([, v]) => v).filter(plain)));
	const line = ([k, v]) => `${k}: ${v.startsWith("=") ? `<<colour ${v.slice(1)}>>` : names.has(v) ? `<<colour nk-kern-${names.get(v)}>>` : `nk-${v}` in ROLES ? `<<colour nk-${v}>>` : v}`.trimEnd();
	const colourOf = (key) => {
		const value = Object.fromEntries(roles)[`nk-${KEYS[key]}`];
		if (!plain(value ?? "")) throw new Error(`kern-${mode}: ${key} is not a #RRGGBB colour (${value})`);
		return value;
	};

	const bg = colourOf("background"), paper = parse(bg);
	const holo = HOLO[mode].map((h) => {
		const a = parse(h);
		return dark ? h : toHex(Object.fromEntries(["r", "g", "b"].map((k) => [k, Math.max(0, paper[k] - a[k])])));
	});
	const tones = effectTones(mode, { bg, page: colourOf("page-background") });
	const lines = kernLines(mode), tints = kindTints(mode, KERN_HUES, mode === "dark" ? { head: 0.015, body: 0.015, thead: 0.015 } : { thead: -0.01 }, {
		title: mode === "dark" ? "#FCFCFF" : colourOf("foreground"), veil: mode === "dark" ? 0.03 : 0, text: colourOf("foreground"), levels: { body: mode === "dark" ? 80 : 85, thead: mode === "dark" ? 80 : 85, link: 6 },
		links: ["primary", "external-link-foreground", "external-link-foreground-visited"].map(colourOf),
	});
	const computed = [...tones.gloss, ...holo.map((h, i) => `nk-holo-${i + 1}: ${h}`),
		...tones.chrome, ...tones.headings, ...tones.frame, ...tones.siteTitle,
		// The glazed paper on the callouts (styles/gloss): under the text, and a fainter sheen over the titles and icons
		...Object.entries({ "tint-gloss": mode === "dark" ? 0.018 : 0.4, "tint-glare": mode === "dark" ? 0.012 : 0.07 }).flatMap(([k, a]) =>
			[["", 1], ["-55", 0.55], ["-85", 0.85]].map(([s, part]) => `nk-${k}${s}: rgba(255, 255, 255, ${+(a * part).toFixed(4)})`)),
		...lines, ...tints, ...kindIcons(mode, tints, (kind) => lines.find((l) => l.startsWith(`nk-${kind}-line:`)).split(": ")[1])];

	const order = (name) => { const [h, n] = name.split("-"); return Object.keys(SCALES).indexOf(h) * 2000 + ({ paper: 0, black: 975 }[n] ?? Number(n)); };
	return [
		`title: $:/palettes/nikorion/kern-${mode}`,
		`name: ${dark ? "Kern (Dark)" : "Kern (Light)"}`,
		// French: src/palettes/language/fr-FR/descriptions.multids
		`description: ${dark ? "Winter night, smoked glass, deep blue" : "Frosted glass, deep blue"}. Maximum readability (contrast AAA, Lc 85+).`,
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...names].sort(([, a], [, b]) => order(a) - order(b)).map(([colour, name]) => `nk-kern-${name}: ${colour}`),
		"",
		...roles.map(line), ...of(TAGS).map(line), ...computed,
		"",
		...keys.map(line),
	].join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `kern-${mode}.tid`), build(mode), "utf8");
	console.log(`Wrote src/palettes/palettes/kern-${mode}.tid`);
}
