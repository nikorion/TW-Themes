// Folio palettes: generate the Auto palette and check the contrast of the Folio variants.
//
//   node scripts/palettes.mjs          generate palettes/auto.tid, check keys, report contrasts
//   node scripts/palettes.mjs --check  same, but write nothing (non-zero exit on failure)
//
// light.tid, dark.tid and fallbacks.tid are the sources (hand edited, or edited in the UI and
// written back by tw-dev). auto.tid is generated: one entry per key of the Vanilla palette of the
// core and of fallbacks.tid, each transcluding pick.tid, which takes the value from the light or
// dark palette named in $:/config/nikorion/folio/palette-light|dark, following
// $:/info/browser/darkmode (live system preference, TiddlyWiki >= 5.4).
// Folio Light and Dark carry the Vanilla keys only; the optional nk-* keys live in fallbacks.tid.
// No dependency: WCAG 2 ratio and APCA (0.0.98G-4g constants) are computed here.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "src", "folio", "palettes");
const prefix = "$:/themes/nikorion/folio/palettes/";
const checkOnly = process.argv.includes("--check");

// ---------- Reading a palette (.tid dictionary) ----------

function readPalette(file) {
	const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
	const cut = text.indexOf("\n\n");
	const header = cut < 0 ? text : text.slice(0, cut);
	const body = cut < 0 ? "" : text.slice(cut + 2);
	const fields = {}, entries = new Map();
	for (const line of header.split("\n")) {
		const i = line.indexOf(":");
		if (i > 0) fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
	}
	for (const line of body.split("\n")) {
		const i = line.indexOf(":");
		if (i > 0) entries.set(line.slice(0, i).trim(), line.slice(i + 1).trim());
	}
	return { fields, entries };
}

// Value of a key as the theme sees it: the palette, else fallbacks.tid, else Vanilla;
// <<colour key>> references are followed.
function resolve(pal, key, seen = new Set()) {
	if (seen.has(key)) return null;
	const v = [pal, fallbacks, vanilla].map((p) => p.entries.get(key)).find((x) => x !== undefined);
	if (v === undefined) return null;
	const m = /^<<colou?r\s+([\w-]+)\s*>>$/.exec(v);
	if (m) return resolve(pal, m[1], new Set([...seen, key]));
	return v;
}

// ---------- Colour parsing and blending ----------

function parse(v) {
	if (!v) return null;
	let m = /^#([0-9a-f]{3,8})$/i.exec(v);
	if (m) {
		let h = m[1];
		if (h.length <= 4) h = [...h].map((c) => c + c).join("");
		const n = (i) => parseInt(h.slice(i, i + 2), 16);
		return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
	}
	m = /^rgba?\(([^)]+)\)$/i.exec(v);
	if (m) {
		const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
		return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
	}
	return null;
}

const over = (fg, bg) => ({
	r: fg.r * fg.a + bg.r * (1 - fg.a),
	g: fg.g * fg.a + bg.g * (1 - fg.a),
	b: fg.b * fg.a + bg.b * (1 - fg.a),
	a: 1,
});

// ---------- WCAG 2 ----------

function luminance({ r, g, b }) {
	const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(a, b) {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

// ---------- APCA 0.0.98G-4g (same results as apca-w3 APCAcontrast) ----------

function apcaY({ r, g, b }) {
	const y = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
	return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
}

function apca(text, bg) {
	const yt = apcaY(text), yb = apcaY(bg);
	if (Math.abs(yb - yt) < 0.0005) return 0;
	let s;
	if (yb > yt) {
		s = (yb ** 0.56 - yt ** 0.57) * 1.14;
		s = s < 0.1 ? 0 : s - 0.027;
	} else {
		s = (yb ** 0.65 - yt ** 0.62) * 1.14;
		s = s > -0.1 ? 0 : s + 0.027;
	}
	return s * 100;
}

// ---------- Pairs to check: [text key, background key, minimum WCAG ratio, minimum |Lc|] ----------
// Text 7:1 (WCAG 1.4.6, AAA). Body text, links and code also APCA Lc >= 74 (markdown-html rules).
// Icons and UI boundaries 3:1 (1.4.11). Code comments Lc >= 60.

const pairs = [
	["foreground", "background", 7, 74],
	["foreground", "page-background", 7, 0],
	["muted-foreground", "background", 7, 0],
	["muted-foreground", "page-background", 7, 0],
	["very-muted-foreground", "background", 4.5, 0],
	["tiddler-title-foreground", "background", 7, 0],
	["tiddler-subtitle-foreground", "background", 7, 0],
	["tiddler-link-foreground", "background", 7, 74],
	["external-link-foreground", "background", 7, 74],
	["external-link-foreground-visited", "background", 7, 74],
	["tiddler-controls-foreground", "background", 3, 0],
	["tiddler-controls-foreground-hover", "background", 7, 0],
	["sidebar-foreground", "page-background", 7, 0],
	["sidebar-tiddler-link-foreground", "page-background", 7, 0],
	["sidebar-tiddler-link-foreground-hover", "page-background", 7, 0],
	["sidebar-muted-foreground", "page-background", 4.5, 0],
	["sidebar-controls-foreground", "page-background", 3, 0],
	["site-title-foreground", "page-background", 4.5, 0],
	["tab-foreground", "tab-background", 7, 0],
	["tab-foreground-selected", "tab-background-selected", 7, 0],
	["sidebar-tab-foreground", "sidebar-tab-background", 7, 0],
	["code-foreground", "code-background", 7, 74],
	["foreground", "pre-background", 7, 0],
	["foreground", "tiddler-editor-background", 7, 0],
	["foreground", "tiddler-info-background", 7, 0],
	["foreground", "table-header-background", 7, 0],
	["foreground", "table-footer-background", 7, 0],
	["foreground", "dropdown-background", 7, 0],
	["foreground", "dropdown-tab-background", 7, 0],
	["foreground", "modal-footer-background", 7, 0],
	["foreground", "notification-background", 7, 0],
	["foreground", "footnote-target-background", 7, 0],
	["message-foreground", "message-background", 7, 0],
	["alert-highlight", "alert-background", 7, 0],
	["alert-muted-foreground", "alert-background", 7, 0],
	["foreground", "alert-background", 7, 0],
	["highlight-foreground", "highlight-background", 7, 0],
	["tag-foreground", "tag-background", 7, 0],
	["download-foreground", "download-background", 4.5, 0],
	["static-alert-foreground", "background", 4.5, 0],
	["diff-delete-foreground", "diff-delete-background", 7, 0],
	["diff-insert-foreground", "diff-insert-background", 7, 0],
	["stability-stable", "background", 3, 0],
	["stability-experimental", "background", 3, 0],
	["stability-deprecated", "background", 3, 0],
	["stability-legacy", "background", 3, 0],
	["nk-hljs-foreground", "nk-hljs-background", 7, 74],
	["nk-hljs-keyword", "nk-hljs-background", 7, 0],
	["nk-hljs-number", "nk-hljs-background", 7, 0],
	["nk-hljs-attribute", "nk-hljs-background", 7, 0],
	["nk-hljs-regexp", "nk-hljs-background", 7, 0],
	["nk-hljs-meta", "nk-hljs-background", 7, 0],
	["nk-hljs-tag", "nk-hljs-background", 7, 0],
	["nk-hljs-string", "nk-hljs-background", 7, 0],
	["nk-hljs-selector-class", "nk-hljs-background", 7, 0],
	["nk-hljs-code", "nk-hljs-background", 7, 0],
	["nk-hljs-comment", "nk-hljs-background", 4.5, 60],
];

// ---------- Main ----------

// The Vanilla palette of the installed core (the keys every palette is expected to have)
const vanilla = readPalette(join(root, "node_modules", "tiddlywiki", "core", "palettes", "Vanilla.tid"));
const fallbacks = readPalette(join(dir, "fallbacks.tid"));
const variants = ["light", "dark"];
const pals = Object.fromEntries(variants.map((v) => [v, readPalette(join(dir, v + ".tid"))]));
let failures = 0;

// Each variant has exactly the Vanilla keys
const vanillaKeys = [...vanilla.entries.keys()];
for (const v of variants) {
	const keys = [...pals[v].entries.keys()];
	const missing = vanillaKeys.filter((k) => !pals[v].entries.has(k));
	const extra = keys.filter((k) => !vanilla.entries.has(k));
	if (missing.length || extra.length) {
		failures++;
		console.log(`❌ ${v}: missing ${missing.join(", ") || "none"}; not in Vanilla ${extra.join(", ") || "none"}.`);
	}
}

for (const v of variants) {
	const pal = pals[v];
	const pageBg = parse(resolve(pal, "page-background"));
	console.log(`\n${pal.fields.name}`);
	for (const [t, b, minRatio, minLc] of pairs) {
		const bgRaw = parse(resolve(pal, b));
		const fgRaw = parse(resolve(pal, t));
		if (!bgRaw || !fgRaw) {
			console.log(`  ❓ ${t} on ${b}: not a plain colour (${resolve(pal, t)} / ${resolve(pal, b)})`);
			continue;
		}
		const bg = bgRaw.a < 1 ? over(bgRaw, pageBg) : bgRaw;
		const fg = fgRaw.a < 1 ? over(fgRaw, bg) : fgRaw;
		const r = ratio(fg, bg), lc = Math.abs(apca(fg, bg));
		const ok = r >= minRatio && lc >= minLc;
		if (!ok) failures++;
		const need = `>= ${minRatio}` + (minLc ? `, Lc >= ${minLc}` : "");
		console.log(`  ${ok ? "✅" : "❌"} ${t} on ${b}: ${r.toFixed(2)}:1, Lc ${lc.toFixed(1)} (${need})`);
	}
}

// Auto palette: one entry per key of Vanilla and of fallbacks.tid
const autoKeys = [...new Set([...vanillaKeys, ...fallbacks.entries.keys()])];
const auto = [
	"title: " + prefix + "auto",
	"name: Folio Auto",
	"description: Light or dark following the setting of the system (palettes chosen in the Folio settings)",
	"tags: $:/tags/Palette",
	"type: application/x-tiddler-dictionary",
	"color-scheme: light dark",
	"",
	...autoKeys.map((k) => `${k}: <$transclude $tiddler="${prefix}pick" key="${k}"/>`),
].join("\n");

if (!checkOnly) {
	writeFileSync(join(dir, "auto.tid"), auto, "utf8");
	console.log(`\nWrote palettes/auto.tid (${autoKeys.length} keys).`);
} else {
	const current = readFileSync(join(dir, "auto.tid"), "utf8").replace(/\r\n/g, "\n");
	if (current !== auto) {
		failures++;
		console.log("\n❌ palettes/auto.tid is out of date: run node scripts/palettes.mjs");
	}
}

console.log(failures ? `\n${failures} problem(s).` : "\nAll checks passed.");
process.exitCode = failures ? 1 : 0;
