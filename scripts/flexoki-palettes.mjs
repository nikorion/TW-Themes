// Flexoki Light 2.0 and Flexoki Dark 2.0: palettes after Flexoki (Steph Ango, MIT licence).
//
//   node scripts/flexoki-palettes.mjs     write palettes/flexoki-light-2.0.tid and palettes/flexoki-dark-2.0.tid
//
// Three layers, each one referring to the previous one with <<colour …>>:
//   1. base colours: the Flexoki scales (nk-flexoki-<hue>-<step>), only the steps in use;
//   2. roles (nk-flexoki-<role>): text, muted text, link, page and tiddler backgrounds…;
//   3. the keys of the Vanilla palette, read by the theme, pointing to a role (or to a base colour
//      for purely decorative keys) — plus the optional nk-hljs-* keys of Folio.
// Each text role starts from the Flexoki step and moves towards more contrast, one step at a time,
// until every pair it belongs to reaches its threshold (WCAG 2 ratio and APCA Lc). The checks of
// node scripts/palettes.mjs then confirm the result. Do not edit the generated files by hand:
// change this script and run it again.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, ratio, apca } from "./contrast.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "src", "folio", "palettes");
const prefix = "$:/themes/nikorion/folio/palettes/";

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

const TEXT_BGS = ["bg", "bg-2", "inset", "surface"];
const ROLES = [
	// Backgrounds and borders (fixed)
	["bg", "base", "paper", "950"], // tiddlers
	["bg-2", "base", "50", "black"], // page, behind the tiddlers
	["inset", "base", "50", "black"], // code, editor, info panel
	["surface", "base", "100", "900"], // tabs, table header, drop-down tabs
	["surface-2", "base", "150", "850"], // table footer, selected list items
	["ui", "base", "150", "850"], // subtle borders and dividers
	["ui-2", "base", "200", "800"], // borders of tiddlers, fields, menus
	["ui-3", "base", "300", "700"], // blockquote bar, scrollbars
	["alert-bg", "yellow", "50", "950"],
	["message-bg", "blue", "50", "950"],
	["highlight-bg", "yellow", "150", "850"],
	["tag-bg", "yellow", "100", "900"],
	["insert-bg", "green", "100", "900"],
	["delete-bg", "red", "100", "900"],
	["selection-bg", "blue", "150", "800"],
	["footnote-bg", "blue", "50", "950"],
	["on-accent", "base", "paper", "black"], // text on a solid accent background
	// Text
	// Lc 74 on the tiddler background only, where the body text is: requiring it on every surface
	// pushed the dark text up to paper white, against the "no pure white" rule of the design notes.
	["tx", "base", "900", "200", TEXT_BGS.map((b) => [b, 7, b === "bg" ? 74 : 0]).concat([["alert-bg", 7, 0], ["message-bg", 7, 0], ["tag-bg", 7, 0], ["insert-bg", 7, 0], ["delete-bg", 7, 0], ["selection-bg", 7, 0], ["footnote-bg", 7, 0]])],
	["title", "base", "950", "100", [["bg", 7, 74], ["highlight-bg", 7, 0]]], // also the text of highlighted words
	["tx-2", "base", "600", "500", [["bg", 7, 0], ["bg-2", 7, 0], ["surface", 7, 0], ["alert-bg", 7, 0]]],
	["tx-3", "base", "600", "500", [["bg", 4.5, 0], ["bg-2", 4.5, 0]]],
	["icon", "base", "500", "600", [["bg", 3, 0], ["bg-2", 3, 0]]],
	["link", "cyan", "600", "400", [["bg", 7, 74], ["bg-2", 7, 0]]],
	["link-ext", "blue", "600", "400", [["bg", 7, 74]]],
	["link-visited", "purple", "600", "400", [["bg", 7, 74]]],
	["site-title", "magenta", "600", "400", [["bg-2", 4.5, 0]]],
	["code", "orange", "600", "400", [["inset", 7, 74]]],
	["danger", "red", "600", "400", [["alert-bg", 7, 0], ["bg", 3, 0]]],
	["info", "blue", "600", "400", [["message-bg", 7, 0]]],
	["warning", "yellow", "600", "400", [["bg", 3, 0]]],
	["success", "green", "600", "400", [["bg", 3, 0]]],
	["download-bg", "green", "600", "400", [["on-accent", 4.5, 0, "under"]]],
	// Syntax colouring of code blocks (on the inset background)
	["hl-keyword", "green", "600", "400", [["inset", 7, 0]]],
	["hl-string", "cyan", "600", "400", [["inset", 7, 0]]],
	["hl-number", "purple", "600", "400", [["inset", 7, 0]]],
	["hl-attribute", "yellow", "600", "400", [["inset", 7, 0]]],
	["hl-regexp", "orange", "600", "400", [["inset", 7, 0]]],
	["hl-meta", "magenta", "600", "400", [["inset", 7, 0]]],
	["hl-tag", "blue", "600", "400", [["inset", 7, 0]]],
	["hl-comment", "base", "600", "500", [["inset", 4.5, 60]]],
];

// ---------- Keys read by the theme ----------
// "role" → <<colour nk-flexoki-role>>; "hue-step" → <<colour nk-flexoki-hue-step>>; "=key" → <<colour key>>;
// anything else is written as it is ("", inherit, transparent).

const KEYS = {
	"alert-background": "alert-bg", "alert-border": "yellow-L600-D400", "alert-highlight": "danger", "alert-muted-foreground": "tx-2",
	"background": "bg", "blockquote-bar": "ui-3",
	"button-background": "", "button-foreground": "", "button-border": "",
	"code-background": "inset", "code-border": "ui", "code-foreground": "code",
	"diff-delete-background": "delete-bg", "diff-delete-foreground": "=foreground", "diff-equal-background": "", "diff-equal-foreground": "=foreground",
	"diff-insert-background": "insert-bg", "diff-insert-foreground": "=foreground", "diff-invisible-background": "", "diff-invisible-foreground": "=muted-foreground",
	"dirty-indicator": "danger", "download-background": "download-bg", "download-foreground": "on-accent",
	"dragger-background": "=foreground", "dragger-foreground": "=background",
	"dropdown-background": "bg", "dropdown-border": "ui-2", "dropdown-tab-background-selected": "bg", "dropdown-tab-background": "surface",
	"dropzone-background": "green-L150-D850",
	"external-link-background-hover": "inherit", "external-link-background-visited": "inherit", "external-link-background": "inherit",
	"external-link-foreground-hover": "inherit", "external-link-foreground-visited": "link-visited", "external-link-foreground": "link-ext",
	"footnote-target-background": "footnote-bg", "foreground": "tx",
	"highlight-background": "highlight-bg", "highlight-foreground": "title",
	"message-background": "message-bg", "message-border": "blue-L150-D800", "message-foreground": "info",
	"modal-backdrop": "=foreground", "modal-background": "bg", "modal-border": "ui-2", "modal-footer-background": "inset", "modal-footer-border": "ui", "modal-header-border": "ui",
	"muted-foreground": "tx-2", "network-activity-foreground": "success",
	"notification-background": "alert-bg", "notification-border": "yellow-L600-D400",
	"page-background": "bg-2", "pre-background": "inset", "pre-border": "ui", "primary": "link",
	"selection-background": "selection-bg", "selection-foreground": "tx", "select-tag-background": "", "select-tag-foreground": "",
	"sidebar-button-foreground": "=foreground", "sidebar-controls-foreground-hover": "tx", "sidebar-controls-foreground": "icon",
	"sidebar-foreground-shadow": "transparent", "sidebar-foreground": "tx-2", "sidebar-muted-foreground-hover": "tx", "sidebar-muted-foreground": "tx-3",
	"sidebar-tab-background-selected": "=page-background", "sidebar-tab-background": "surface", "sidebar-tab-border-selected": "=tab-border-selected", "sidebar-tab-border": "=tab-border",
	"sidebar-tab-divider": "ui", "sidebar-tab-foreground-selected": "", "sidebar-tab-foreground": "=tab-foreground",
	"sidebar-tiddler-link-foreground-hover": "link", "sidebar-tiddler-link-foreground": "tx-2", "site-title-foreground": "site-title",
	"stability-stable": "success", "stability-experimental": "warning", "stability-deprecated": "danger", "stability-legacy": "info",
	"static-alert-foreground": "tx-3",
	"tab-background-selected": "bg", "tab-background": "surface", "tab-border-selected": "ui-2", "tab-border": "ui-2", "tab-divider": "ui-2",
	"tab-foreground-selected": "=tab-foreground", "tab-foreground": "tx-2",
	"table-border": "ui-2", "table-footer-background": "surface-2", "table-header-background": "surface",
	"tag-background": "tag-bg", "tag-foreground": "tx",
	"testcase-accent-level-1": "blue-L150-D800", "testcase-accent-level-2": "yellow-L200-D700", "testcase-accent-level-3": "green-L200-D700",
	"tiddler-background": "=background", "tiddler-border": "ui-2",
	"tiddler-controls-foreground-hover": "tx", "tiddler-controls-foreground": "icon", "tiddler-controls-foreground-selected": "title",
	"tiddler-editor-background": "inset", "tiddler-editor-border-image": "=background", "tiddler-editor-border": "ui-2",
	"tiddler-editor-fields-even": "inset", "tiddler-editor-fields-odd": "bg",
	"tiddler-info-background": "inset", "tiddler-info-border": "ui", "tiddler-info-tab-background": "inset",
	"tiddler-link-background": "=background", "tiddler-link-foreground": "=primary",
	"tiddler-subtitle-foreground": "tx-2", "tiddler-title-foreground": "title",
	"toolbar-new-button": "", "toolbar-options-button": "", "toolbar-save-button": "", "toolbar-info-button": "", "toolbar-edit-button": "",
	"toolbar-close-button": "", "toolbar-delete-button": "", "toolbar-cancel-button": "", "toolbar-done-button": "",
	"untagged-background": "icon", "very-muted-foreground": "tx-3",
	"wikilist-background": "surface", "wikilist-item": "=background", "wikilist-info": "=foreground", "wikilist-title": "tx-2",
	"wikilist-title-svg": "=wikilist-title", "wikilist-url": "tx-3",
	"wikilist-button-open": "success", "wikilist-button-open-hover": "tx", "wikilist-button-reveal": "link", "wikilist-button-reveal-hover": "tx",
	"wikilist-button-remove": "danger", "wikilist-button-remove-hover": "tx",
	"wikilist-toolbar-background": "surface", "wikilist-toolbar-foreground": "tx-2", "wikilist-droplink-dragover": "delete-bg",
	"wikilist-button-background": "surface-2", "wikilist-button-foreground": "tx",
	// Optional keys of Folio (see fallbacks.tid)
	"nk-site-title-shadow": "transparent",
	"nk-hljs-foreground": "tx", "nk-hljs-background": "inset", "nk-hljs-code": "tx",
	"nk-hljs-keyword": "hl-keyword", "nk-hljs-string": "hl-string", "nk-hljs-number": "hl-number", "nk-hljs-attribute": "hl-attribute",
	"nk-hljs-regexp": "hl-regexp", "nk-hljs-meta": "hl-meta", "nk-hljs-tag": "hl-tag", "nk-hljs-selector-class": "hl-meta",
	"nk-hljs-comment": "hl-comment",
	// Opt-in keys of Folio, without fallback (see styles/backdrop.tid): a palette that has them
	// gets a plain page background with large rounded shapes and a brushed grain, instead of the image.
	"nk-page-shape-1": "bg", "nk-page-shape-2": "base-L100-D900",
};

// ---------- Building one variant ----------

function build(mode) {
	const dark = mode === "dark";
	const roles = new Map(); // role → { hue, step }
	const hex = (r) => FLEXOKI[roles.get(r).hue][roles.get(r).step];
	for (const [name, hue, lightStep, darkStep, checks = []] of ROLES) {
		const steps = hue === "base" ? BASE_STEPS : STEPS;
		let i = steps.indexOf(dark ? darkStep : lightStep);
		const passes = () => checks.every(([other, min, lc, under]) => {
			const me = parse(FLEXOKI[hue][steps[i]]), o = parse(hex(other));
			const [t, b] = under ? [o, me] : [me, o];
			return ratio(t, b) >= min && Math.abs(apca(t, b)) >= lc;
		});
		while (!passes()) {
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
	const value = (v) => {
		if (v.startsWith("=")) return `<<colour ${v.slice(1)}>>`;
		if (roles.has(v)) return `<<colour nk-flexoki-${v}>>`;
		if (direct(v)) return `<<colour nk-flexoki-${direct(v)}>>`;
		return v;
	};
	const order = (k) => { const [h, s] = k.split("-"); return Object.keys(FLEXOKI).indexOf(h) * 100 + (h === "base" ? BASE_STEPS : STEPS).indexOf(s); };
	const name = dark ? "Flexoki Dark 2.0" : "Flexoki Light 2.0";
	return [
		`title: ${prefix}flexoki-${mode}-2.0`,
		`name: ${name}`,
		`description: ${dark ? "Dark" : "Light"} palette after Flexoki by Steph Ango (MIT licence), contrast raised to WCAG AAA and APCA; generated by scripts/flexoki-palettes.mjs`,
		"tags: $:/tags/Palette",
		"type: application/x-tiddler-dictionary",
		`color-scheme: ${mode}`,
		"",
		...[...used].sort((a, b) => order(a) - order(b)).map((k) => { const [h, s] = k.split("-"); return `nk-flexoki-${k}: ${FLEXOKI[h][s]}`; }),
		"",
		...[...roles].map(([r, { hue, step }]) => `nk-flexoki-${r}: <<colour nk-flexoki-${hue}-${step}>>`),
		"",
		...Object.entries(KEYS).map(([k, v]) => `${k}: ${value(v)}`),
	].join("\n");
}

for (const mode of ["light", "dark"]) {
	writeFileSync(join(dir, `flexoki-${mode}-2.0.tid`), build(mode), "utf8");
	console.log(`Wrote palettes/flexoki-${mode}-2.0.tid`);
}
