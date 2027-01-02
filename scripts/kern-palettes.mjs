// Kern (Light) and Kern (Dark), palettes of the nikorion Theme Base plugin.
//
//   node scripts/kern-palettes.mjs     write src/theme-base/palettes/kern-light.tid and kern-dark.tid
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
// Each role takes the step that holds its thresholds, checked by scripts/palettes.mjs: 7:1 for every text but the two
// large titles (4.5:1), Lc 85 for the body text, 75 for links and code, 60 for the rest, 45 for the two large titles, borders apart.
// To change a colour, change its hue, its step or its role here and run the script again. Do not edit the generated files
// by hand.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { effectTones, inGamut, rad, stepNumber, toHex, toOklch } from "./effects.mjs";
import { KERN_COLOURS, KERN_GREY, kernLines, kindIcons, kindTints, selectionLines, sideShade, strongTableLines } from "./kinds.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "theme-base", "palettes");

// ---------- The colours ----------

// Hue and chroma of each colour: KERN_COLOURS (scripts/kinds.mjs), shared with the callouts and the tables. Direction
// "Givre" (choice of the user, 2026-12-29, on a board): ice by day, polar night. The greys join the blues, where they were
// violet beside them; no fluorescent colour, but colours that stand out (user, 2026-12-27)
// Steps, after the extended palette of Flexoki: OKLCH lightness, and share of the chroma, lower at both ends. The step
// 150 carries a text in dark mode and the step 700 in light mode (7:1 and Lc 75), hence their stronger share
const STEPS = {
	50: [0.96, 0.17], 100: [0.915, 0.36], 150: [0.87, 0.75], 200: [0.815, 0.85], 300: [0.73, 1], 400: [0.64, 1], 500: [0.57, 0.98],
	600: [0.5, 0.95], 700: [0.428, 0.85], 800: [0.335, 0.6], 850: [0.295, 0.45], 900: [0.26, 0.36], 950: [0.21, 0.22],
};
// The greys: OKLCH lightness and chroma, in an icy blue, and in a night blue under GREY_NIGHT (at 240, a dark grey looks
// green)
const GREY = {
	paper: [0.99, 0.003], 50: [0.974, 0.007], 100: [0.945, 0.014], 150: [0.915, 0.021], 200: [0.882, 0.024], 300: [0.8, 0.03], 400: [0.69, 0.03], 500: [0.585, 0.032],
	600: [0.5, 0.033], 700: [0.398, 0.036], 800: [0.34, 0.038], 850: [0.288, 0.034], 900: [0.24, 0.03], 950: [0.19, 0.024], black: [0.15, 0.015],
};
const GREY_NIGHT = 0.45;
const scale = (steps, tone) => Object.fromEntries(Object.entries(steps).map(([step, v]) => [step, tone(v)]));
const SCALES = {
	base: scale(GREY, ([L, C]) => inGamut(L, C, rad(KERN_GREY[L < GREY_NIGHT ? "dark" : "light"]))),
	...Object.fromEntries(Object.entries(KERN_COLOURS).map(([hue, [h, c]]) => [hue, scale(STEPS, ([L, share]) => inGamut(L, c * share, rad(h)))])),
};

// role: [light, dark], or one value for both: a step of a range, or a tone of its own where no step does:
//   the links of the dark mode (#9DDBFF, #D6CDFF), the most vivid sky blue and violet at 7:1 and Lc 75 on the tiddlers
//   and in the callouts (choice of the user, 2026-12-27, on boards; refused as dull: #B4D8FF, #BAD6F3, #C1D5EA);
//   the muted text and the icons of the dark mode (#AABCC9), at Lc 60; the highlighter of the light mode (#FCE489);
//   the selected text of the page (#E4F2FF and its dark twin); the links of the light mode (#004F86, 7:1 on the page and in the callouts too; #00538C until 2026-12-30).
//   the surfaces of the dark mode, each with a lightness of its own (choice of the user, 2026-12-29, on a board; page,
//   code and fields were one colour before): code sunk under the tiddler (#111A25), fields and editor sunk a little less
//   (#131C28; #1B2634, above it, for a few hours the same day, now the search of the sidebar alone), the foot of a table
//   above its head (#263345).
// "=key" → <<colour key>>; null: no such key in this mode. The names are those of Folio and Gamut where the use is the
// same; Kern has more of them, as its tones are finer.
// nk-hl-*: the colours of the code, in the notes and in the editor: cold hues, one for each kind of token (choice of the
// user, 2026-12-28, on a board; before, hues after Obsidian, with orange and yellow, on a dark block in both modes)
const ROLES = {
	"nk-alert-bg": ["yellow-100", "yellow-850"],
	"nk-alert-line": ["yellow-400", "yellow-600"],
	"nk-alert-tx": ["red-800", "red-150"],
	"nk-alert-muted": "=nk-danger-icon", // the red of the sign of the alert, on its red ground (choice of the user, 2027-01-02, on a board; yellow before)
	"nk-bg": ["base-paper", "base-900"],
	"nk-quote-bar": ["base-300", "base-700"],
	"nk-code-bg": ["base-100", "base-850"],
	"nk-pre-line": ["base-200", "base-800"],
	"nk-code-tx": ["orange-700", "orange-150"],
	"nk-delete-bg": ["red-100", "red-800"],
	"nk-insert-bg": ["green-100", "green-800"],
	"nk-unsaved": ["red-600", "red-300"],
	"nk-success-tx": ["green-700", "green-200"],
	"nk-on-accent": ["base-paper", "base-950"],
	"nk-menu-bg": ["base-paper", "base-850"],
	"nk-menu-line": ["base-300", "base-700"],
	"nk-menu-tab-bg": ["base-150", "base-900"],
	"nk-link-visited": ["purple-700", "#D6CDFF"],
	"nk-link-ext": ["#004F86", "#9DDBFF"],
	"nk-footnote-bg": ["blue-50", "blue-800"],
	"nk-tx": ["base-850", "base-150"],
	// Dark mode: water under the ice, a deep cold ground as in Folio (choice of the user, 2027-01-02, on a board; before, #5D4B1A, a
	// brown, and almost the title of the callout Warning)
	"nk-highlight-bg": ["#FCE489", "#0F5365"],
	"nk-highlight-tx": ["base-900", "base-100"],
	"nk-message-bg": ["blue-50", "blue-850"],
	"nk-message-line": ["blue-200", "blue-700"],
	"nk-message-tx": ["blue-700", "blue-150"],
	"nk-backdrop": ["base-850", "base-black"],
	"nk-modal-line": ["base-300", "base-800"],
	"nk-inset": ["base-50", "base-850"],
	"nk-ui": ["base-200", "base-800"],
	// 7:1 (level AAA for every text), and no more, so that it stays apart from the body text (choice of the user, 2026-12-30, on
	// a board): on the paper; -2 on the page, in the fields and on the tinted grounds; -strong on the darker ones
	"nk-tx-muted": ["#455967", "#AABCC9"],
	"nk-tx-muted-strong": ["base-700", "#B1C3D0"],
	"nk-notification-bg": ["yellow-50", "yellow-900"],
	"nk-notification-line": ["yellow-400", "yellow-600"],
	"nk-bg-2": ["base-100", "base-950"],
	"nk-pre-bg": ["base-50", "#111A25"],
	"nk-link": ["#004F86", "#9DDBFF"],
	"nk-tx-strong": ["base-900", "base-100"],
	"nk-sidebar-icon": ["base-600", "#AABCC9"],
	"nk-sidebar-tx": ["base-700", "base-300"],
	"nk-tx-muted-2": ["#384B58", "#AABCC9"],
	"nk-sidebar-tab-bg": ["base-150", "base-900"],
	"nk-tab-line": ["base-300", "base-700"],
	"nk-tx-2": ["base-700", "base-300"],
	"nk-site-title": ["blue-850", "blue-50"],
	"nk-warning-tx": ["orange-700", "orange-200"],
	"nk-danger-tx": ["red-700", "red-200"],
	"nk-info-tx": ["blue-700", "blue-200"],
	"nk-surface": ["base-150", "base-950"],
	"nk-tab-edge": ["base-300", "base-700"],
	"nk-table-line": ["base-200", "base-800"],
	// The header stands out more than the total: deeper in light mode, lighter in dark mode (user, 2026-12-29)
	"nk-table-foot": ["base-100", "base-850"],
	"nk-table-head": ["base-150", "#263345"],
	"nk-tag-bg": ["base-150", "base-300"],
	"nk-tag-tx": ["base-850", "base-900"],
	"nk-testcase-1": ["blue-200", "blue-800"],
	"nk-testcase-2": ["yellow-200", "yellow-700"],
	"nk-testcase-3": ["green-200", "green-700"],
	"nk-tiddler-line": ["base-300", "base-800"],
	"nk-icon": ["base-600", "#AABCC9"],
	// Fields and editor: one ground, that of a tiddler under the veil nk-relief-ground. In light mode too (user, 2026-12-29)
	"nk-field-bg": ["#F0F5F9", "#131C28"],
	"nk-search-bg": ["base-50", "#1B2634"],
	"nk-search-tx": ["cyan-700", "cyan-150"], // user, 2026-12-29, on a board
	"nk-ui-field": "base-500",
	"nk-field-row-2": ["base-100", "base-850"],
	"nk-field-row": ["base-50", "base-900"],
	"nk-untagged": ["base-300", "base-700"],
	"nk-tx-faint": ["#455967", "#AABCC9"],
	"nk-success-strong": ["green-800", "green-100"],
	"nk-info-strong": ["blue-800", "blue-100"],
	"nk-danger-strong": ["red-800", "red-150"],
	"nk-toolbar-bg": ["base-150", "base-850"],
	"nk-surface-2": ["base-200", "base-800"],
	"nk-scrollbar": ["cyan-700", "cyan-300"], // frost cyan, no orange in a winter theme (user, 2026-12-28)
	"nk-sidebar-tab-on": ["=nk-bg", null],
	"nk-control-shade": ["#222C3929", "#00000080"],
	"nk-tab-content-shade": ["#222C3929", "transparent"],
	"nk-tab-content-shade-wide": ["transparent", "#00000080"],
	"nk-code-mark": ["base-150", "base-850"],
	"nk-hl-comment": ["base-700", "#AABCC9"],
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
	"nk-code-ground": ["base-50", "#111A25"],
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
	"nk-code-line": ["base-700", "base-800"],
	"nk-code-mark-ink": ["25%", "10%"],
	"nk-code-mark-tone": ["#000000", "#FFFFFF"],
	"nk-code-tab": ["#00000033", "#FFFFFF1F"], // the system shown, its label at 7:1
	"nk-code-hover": "#FFFFFF1A",
	"nk-code-sheen": "#FFFFFF1F",
	// Selected text in the editor (nk-editor-selection-tx: the colour mixed with that of each token)
	"nk-editor-selection-bg": ["blue-100", "blue-800"],
	"nk-editor-selection-tx": ["base-black", "base-paper"],
	"nk-editor-match-bg": ["blue-50", "blue-850"],
	// Links on highlighted text and on tinted grounds
	"nk-highlight-link": ["blue-800", "blue-50"],
	"nk-highlight-link-ext": ["blue-800", "blue-50"],
	"nk-highlight-link-visited": ["purple-800", "purple-50"],
	// Plain buttons, at rest, hovered and pressed: a blue that stands out (choice of the user, 2026-12-28, on a board)
	// Plain buttons: a full colour, not a tint with an edge (user, 2026-12-29); Lc 60 is enough for a button, as in the
	// other families
	"nk-button-bg": ["#A2CFF7", "#004470"],
	"nk-button-bg-hover": ["#96C6F1", "#003E68"],
	"nk-button-bg-active": ["#8ABDEA", "#00375E"],
	"nk-button-line": ["blue-800", "#9DDBFF"],
	// Button of a permanent deletion: a solid red, not too vivid (choice of the user, 2026-12-28, on a board; a red frame
	// alone before)
	"nk-button-danger": ["red-700", "#7E2032"],
	"nk-button-danger-hover": ["#791B2E", "red-800"],
	"nk-button-danger-active": "red-800",
	"nk-button-danger-tx": ["base-paper", "base-150"],
	"nk-button-danger-edge": ["red-700", "red-200"],
	"nk-panel-bg": ["base-paper", "base-850"],
	// Relief: shadows in the night blue of the greys in light mode. nk-tiddler-shade-… and -edge: read by Folio, for its
	// tiddlers to keep their shadow with this palette
	"nk-button-shade": ["#222C3933", "#000000B3"],
	"nk-lift": ["#222C3929", "transparent"],
	"nk-field-shade": ["#222C3929", "#00000099"],
	"nk-field-lip": ["transparent", "#FFFFFF1A"],
	// Relief of the controls (styles/controls-relief; choices of the user, 2026-12-29, on boards): veil of the fields,
	// sharp wall at their top, light at their foot; shade cast by what stands out, tone that darkens its side, light on its
	// upper rim
	"nk-relief-ground": ["#0046820A", "#0000001F"],
	"nk-relief-wall": ["#1E324B33", "#000000CC"],
	"nk-relief-lip": ["#FFFFFF", "#C8E1FA47"],
	"nk-relief-cast": ["#1E324B47", "#000000CC"],
	"nk-relief-side": ["#1E324B", "#05080D"],
	"nk-relief-shine": ["#FFFFFFB3", "#E4F2FF40"],
	"nk-relief-shine-deep": ["#FFFFFF33", "#E4F2FF40"],
	"nk-tab-shade": ["#222C391F", "#00000052"],
	"nk-tiddler-shade": ["#222C3929", "#00000099"],
	"nk-tiddler-shade-near": ["#222C393D", "#0000005C"],
	"nk-tiddler-shade-far": ["#222C3924", "#0000004D"],
	"nk-tiddler-shade-deep": ["transparent", "#000000D9"],
	"nk-tiddler-edge": "transparent",
	// Left out on purpose, the stylesheets fall back on the same colour or on none: nk-danger, -info, -warning, -glow,
	// -tab-glow, -tx-term, -tag-ink, -title-rule, -site-title-shadow
};

// Colours of the tags (scripts/tag-colours.mjs). Cold since 2027-01-02 (choice of the user, on a board,
// C:\transit\TW-Themes\kern\revue-hiver\): before, an olive green and beige greys in light mode; in dark mode, the dark tones of
// Gamut under a light text, browns for the most part: an orange or a yellow deep enough for that text is always a brown. So
// light pills with a dark text there, as in Folio, the default tag too (nk-tag-bg, nk-tag-tx)
const TAGS = {
	"nk-tag-pink": ["#F59FB4", "#EB9CC1"],
	"nk-tag-light-pink": ["#FFCCE3", "#FFCFEC"],
	"nk-tag-red": ["#FAA695", "#F29D9A"],
	"nk-tag-light-red": ["#FFDED9", "#FFD3CE"],
	"nk-tag-orange": ["#ECA974", "#ECA275"],
	"nk-tag-light-orange": ["#FFD6B3", "#F8D0AF"],
	"nk-tag-yellow": ["#CDB860", "#C7B560"],
	"nk-tag-light-yellow": ["#F3F0C7", "#EAE6BD"],
	"nk-tag-green": ["#6ACAA0", "#6FC49C"],
	"nk-tag-light-green": ["#C5F0DF", "#C5EFDD"],
	"nk-tag-blue": ["#9ABAF2", "#76B9F2"],
	"nk-tag-light-blue": ["#A6DBFF", "#BED5FF"],
	"nk-tag-purple": ["#D0A8EE", "#BDA8F2"],
	"nk-tag-light-purple": ["#E9D3FF", "#D2CAE9"],
	"nk-tag-grey": ["#A9BCC4", "#B3B3B3"],
	"nk-tag-light-grey": ["#C9CCE5", "#E0E2E6"],
	"nk-tag-l": ["0.85", "0.8"],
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
	"button-foreground": "tx-strong",
	"button-border": "button-line",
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
	"selection-background": "=nk-selection-bg",
	"selection-foreground": "=nk-selection-tx",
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
	"sidebar-tiddler-link-foreground-hover": ["highlight-link", "=primary"],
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
		const hue = C < 0.04 ? "base" : Object.keys(KERN_COLOURS).sort((x, y) => far(KERN_COLOURS[x][0]) - far(KERN_COLOURS[y][0]))[0];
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
	const lines = kernLines(mode), tints = kindTints(mode, mode === "dark" ? "#FCFCFF" : colourOf("foreground"));
	const computed = [...tones.gloss, ...holo.map((h, i) => `nk-holo-${i + 1}: ${h}`),
		...tones.chrome, ...tones.headings, ...tones.frame, ...tones.siteTitle,
		// The glazed paper on the callouts (styles/gloss): under the text, and a fainter sheen over the titles and icons
		...Object.entries({ "tint-gloss": mode === "dark" ? 0.018 : 0.4, "tint-glare": mode === "dark" ? 0.012 : 0.07 }).flatMap(([k, a]) =>
			[["", 1], ["-55", 0.55], ["-85", 0.85]].map(([s, part]) => `nk-${k}${s}: rgba(255, 255, 255, ${+(a * part).toFixed(4)})`)),
		`nk-side-bg: ${sideShade(colourOf("foreground"))}`,
		...strongTableLines(mode, SCALES.base, SCALES.base[mode === "dark" ? "paper" : "black"]),
		...selectionLines(mode, { deep: "#00538C", paper: "#FCFCFF", pale: "#9DDBFF", ink: "#0D141E" }),
		...lines, ...tints, ...kindIcons(mode, tints, (kind) => lines.find((l) => l.startsWith(`nk-${kind}-line:`)).split(": ")[1])];

	const order = (name) => { const [h, n] = name.split("-"); return Object.keys(SCALES).indexOf(h) * 2000 + ({ paper: 0, black: 975 }[n] ?? Number(n)); };
	return [
		`title: $:/palettes/nikorion/kern-${mode}`,
		`name: ${dark ? "Kern (Dark)" : "Kern (Light)"}`,
		// French: src/theme-base/language/fr-FR/descriptions.multids
		`description: ${dark ? "Winter evening, midnight blue: smoked glass, icy blues" : "Frosty morning: frosted glass, icy blues"}. Maximum readability (contrast AAA, Lc 85+).`,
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
	console.log(`Wrote src/theme-base/palettes/kern-${mode}.tid`);
}
