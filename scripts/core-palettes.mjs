// A first version of a palette in the style of one of TiddlyWiki, with enough contrast:
//   node scripts/core-palettes.mjs <palette of the core> "<new name>", for example: SpartanNight "Iris (Dark)"
// It writes src/theme-base/palettes/<name>.tid, titled $:/palettes/nikorion/<name>, then to be added to a family of FAMILIES
// (scripts/palettes.mjs). The palettes of TiddlyWiki themselves are never replaced (user, 2027-01-01): no run without a new name,
// no title of the core, no file written over.
// Grounds keep their colour wherever they can; a text keeps its hue and its chroma, only its lightness moves, by the least that
// reaches the thresholds below (WCAG AAA and APCA). A ground moves only when it is of the other polarity (a light alert in a dark
// palette) or too close to the middle for any text. The colours of the code are those of the Gamut palettes.
// Before a real use: TEXT is looser than the palettes of nikorion (icons and field borders 7:1, line of the quotes 3:1).
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, over, ratio, apca } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { toOklch, toHex, inGamut } from "./effects.mjs";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "node_modules/tiddlywiki/core/palettes/"), OUT = join(root, "src/theme-base/palettes");
const core = readdirSync(SRC).filter((f) => f.endsWith(".tid")).map((f) => f.slice(0, -4));
const [from, name] = process.argv.slice(2), slug = (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stop = (why) => { console.error(`❌ ${why} Nothing written.`); process.exit(1); };
if (!core.includes(from) || !slug) stop(`Usage: node scripts/core-palettes.mjs <palette> "<new name>"; palettes: ${core.join(", ")}.`);
if (existsSync(join(OUT, slug + ".tid"))) stop(`src/theme-base/palettes/${slug}.tid exists already.`);

// [text key, ratio, Lc, grounds]
const TEXT = [
	["foreground", 7, 85, ["background"]],
	["muted-foreground", 7, 60, ["background"]], ["very-muted-foreground", 7, 60, ["background"]],
	["nk-tx-muted-2", 7, 60, ["background", "page-background", "@side", "tiddler-editor-background", "pre-background", "message-background", "alert-background", "notification-background"]],
	["nk-tx-muted-strong", 7, 60, ["background", "table-header-background", "table-footer-background", "sidebar-tab-background", "tab-background", "@tile"]],
	["primary", 7, 60, ["background"]],
	["tiddler-title-foreground", 4.5, 45, ["background"]], ["tiddler-subtitle-foreground", 7, 60, ["background"]],
	["tiddler-link-foreground", 7, 75, ["background"]], ["external-link-foreground", 7, 75, ["background"]], ["external-link-foreground-visited", 7, 75, ["background"]],
	["tiddler-controls-foreground", 4.5, 60, ["background"]], ["tiddler-controls-foreground-hover", 7, 60, ["background"]], ["tiddler-controls-foreground-selected", 7, 60, ["background"]],
	["static-alert-foreground", 7, 60, ["background"]],
	["sidebar-foreground", 7, 60, ["page-background", "@side"]], ["sidebar-muted-foreground", 7, 60, ["page-background", "@side"]], ["sidebar-muted-foreground-hover", 7, 60, ["page-background", "@side"]],
	["sidebar-tiddler-link-foreground", 7, 60, ["page-background", "@side"]], ["sidebar-tiddler-link-foreground-hover", 7, 60, ["page-background", "@side"]],
	["sidebar-controls-foreground", 4.5, 60, ["page-background", "@side"]], ["sidebar-controls-foreground-hover", 7, 60, ["page-background", "@side"]],
	["site-title-foreground", 4.5, 45, ["page-background", "@side"]],
	["tab-foreground", 7, 60, ["tab-background", "background", "@side"]], ["tab-foreground-selected", 7, 60, ["tab-background-selected"]],
	["sidebar-tab-foreground", 7, 60, ["sidebar-tab-background", "@side", "@tile"]], ["sidebar-tab-foreground-selected", 7, 60, ["sidebar-tab-background-selected"]],
	["code-foreground", 7, 75, ["code-background"]],
	...["punct", "keyword", "string", "number", "function", "constant", "variable", "invalid", "feature"].map((k) => ["nk-hl-" + k, 7, 75, ["pre-background", "background"]]), ["nk-hl-comment", 7, 60, ["pre-background", "background"]],
	["message-foreground", 7, 60, ["message-background"]],
	["alert-highlight", 7, 60, ["alert-background"]], ["alert-muted-foreground", 7, 60, ["alert-background"]],
	["highlight-foreground", 7, 60, ["highlight-background"]], ["tag-foreground", 7, 60, ["tag-background"]], ["download-foreground", 7, 60, ["download-background"]],
	["button-foreground", 7, 60, ["button-background"]], ["select-tag-foreground", 7, 60, ["select-tag-background"]], ["selection-foreground", 7, 60, ["selection-background"]],
	["tiddler-editor-border", 3, 0, ["background"]], ["dropdown-border", 3, 0, ["dropdown-background"]],
	["wikilist-title", 7, 60, ["wikilist-item"]], ["wikilist-url", 7, 60, ["wikilist-item"]], ["wikilist-info", 7, 60, ["wikilist-item"]],
];
// Grounds that carry the body text: they follow it
const UNDER_BODY = ["pre-background", "tiddler-editor-background", "tiddler-info-background", "table-header-background", "table-footer-background", "dropdown-background",
	"dropdown-tab-background", "modal-background", "modal-footer-background", "notification-background", "footnote-target-background", "alert-background", "message-background",
	"diff-insert-background", "diff-delete-background", "tiddler-editor-fields-even", "tiddler-editor-fields-odd", "tiddler-info-tab-background", "tab-background", "sidebar-tab-background"];

function read(file) {
	const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n"), cut = text.indexOf("\n\n");
	const lines = text.slice(cut + 2).split("\n"), entries = new Map();
	for (const l of lines) { const i = l.indexOf(":"); if (i > 0 && !l.startsWith("#")) entries.set(l.slice(0, i).trim(), l.slice(i + 1).trim()); }
	return { head: text.slice(0, cut), lines, entries, name: /^name: (.*)$/m.exec(text)[1], title: /^title: (.*)$/m.exec(text)[1], scheme: /^color-scheme: (.*)$/m.exec(text)?.[1] };
}
const vanilla = read(SRC + "Vanilla.tid");
const report = [];
const known = new Map(); // corrected Vanilla, on which the others fall back

function correct(file, write) {
	const pal = read(SRC + file), now = new Map(pal.entries), base = file === "Vanilla.tid" ? now : known;
	const raw = (key, map, seen = new Set()) => {
		if (seen.has(key)) return null;
		const v = map.has(key) ? map.get(key) : (map === now ? base : vanilla.entries).get(key);
		if (v === undefined) return null;
		const m = /^<<colou?r\s+"?([\w-]+)"?\s*>>$/.exec(v);
		return m ? raw(m[1], map, new Set([...seen, key])) : v;
	};
	const colour = (key, ground, map = now) => { const c = parse(raw(key, map)); return c && (c.a < 1 ? over(c, ground || { r: 255, g: 255, b: 255 }) : c); };
	const tint = (key, share) => over({ ...colour("foreground", paper()), a: share }, colour(key, paper()) || colour("page-background", paper())); // the grounds the sheets make of a key and of the text
	const paper = () => colour("background"), at = (key) => { if (key === "@side") return tint("page-background", 0.05); if (key === "@tile") return tint("sidebar-tab-background", 0.06); const v = raw(key, now); return v ? colour(key, paper()) : null; };
	const changes = [];
	const own = read(join(root, `src/theme-base/palettes/gamut-${pal.scheme}.tid`)).entries; // the code, in the hues of Vanilla
	for (const [k, v] of own) if (k.startsWith("nk-hl-")) { let x = v, m; while ((m = /^<<colour ([\w-]+)>>$/.exec(x))) x = own.get(m[1]); now.set(k, x); }
	for (const k of ["nk-tx-muted-2", "nk-tx-muted-strong"]) now.set(k, raw("muted-foreground", now)); // the muted text on the darker grounds
	const put = (key, hex, kind) => {
		// A key that points to another keeps pointing at it when this gives the same colour
		changes.push({ key, kind, from: raw(key, now), to: hex });
		now.set(key, hex);
	};
	const passes = (fg, bg, r, lc) => ratio(fg, bg) >= r && Math.abs(apca(fg, bg)) >= lc;
	const solve = (from, ok) => { // nearest lightness that passes, same hue and chroma
		const [L, C, h] = toOklch(toHex(from));
		let best = null;
		for (let l = 0; l <= 1.0001; l += 0.0025) { const hex = inGamut(Math.min(l, 1), C, h); if (hex && ok(parse(hex)) && (!best || Math.abs(l - L) < Math.abs(best.l - L))) best = { l, hex }; }
		return best && best.hex;
	};
	// 1. The tiddler and the page leave the middle if no text can pass on them
	for (const key of ["background", "page-background"]) {
		const bg = at(key); if (!bg) continue;
		const can = (b) => [{ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }].some((t) => passes(t, b, 8.5, 88));
		if (!can(bg)) { const hex = solve(bg, can); if (hex) put(key, hex, "fond"); }
	}
	// 2. The body text, then the grounds that carry it
	const step = ([key, r, lc, grounds]) => {
		const fg0 = raw(key, now); if (!fg0 || !parse(fg0)) return;
		const bgs = grounds.map(at).filter(Boolean); if (!bgs.length) return;
		const fg = colour(key, bgs[0]);
		if (bgs.every((b) => passes(fg, b, r, lc))) return;
		const same = [...pal.entries].find(([k]) => k === key)?.[1] || "";
		const ref = /^<<colou?r\s+"?([\w-]+)"?\s*>>$/.exec(same);
		let hex = solve(fg, (f) => bgs.every((b) => passes(f, b, r, lc)));
		if (!hex) { // a ground too close to the middle: it moves, then the text
			for (const g of grounds) { const b = at(g), h2 = solve(b, (x) => [{ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }].some((t) => passes(t, x, r + 0.5, lc + 3))); if (h2 && h2 !== toHex(b)) put(g, h2, "fond"); }
			hex = solve(colour(key, at(grounds[0])), (f) => grounds.map(at).every((b) => passes(f, b, r, lc)));
		}
		if (hex) put(key, hex, "texte" + (ref ? " (renvoi)" : ""));
	};
	step(TEXT[0]);
	const ink = at("foreground");
	for (const key of UNDER_BODY) {
		const v = raw(key, now); if (!v || !parse(v)) continue;
		const bg = at(key); if (passes(ink, bg, 7, 60)) continue;
		const dark = toOklch(toHex(paper()))[0] < 0.5, [, C, h] = toOklch(toHex(bg)), L0 = toOklch(toHex(paper()))[0];
		const flip = (toOklch(toHex(bg))[0] < 0.5) !== dark;
		// Of the other polarity: next to the tiddler, a tint of its own hue; else the nearest that passes
		const hex = flip ? inGamut(dark ? Math.max(L0 + 0.06, 0.25) : L0 - 0.06, Math.min(C, dark ? 0.05 : 0.06), h) : solve(bg, (b) => passes(ink, b, 7, 60));
		if (hex) put(key, passes(ink, parse(hex), 7, 60) ? hex : toHex(paper()), flip ? "fond inversé" : "fond");
	}
	const on = tint("sidebar-tab-background", 0.17); // the tab shown: that of styles/sidebar-tabs, unless the text would not be read on it
	now.set("nk-sidebar-tab-on", passes(ink, on, 7, 60) ? toHex(on) : solve(on, (b) => passes(ink, b, 7, 60)));
	TEXT.slice(1).forEach(step);

	if (base === now) for (const [k, v] of now) known.set(k, v);
	if (!write) return;
	const left = TEXT.filter(([k, r, lc, g]) => { const f = at(k), b = at(g[0]); return raw(k, now) && f && b && !passes(f, b, r - 0.05, lc - 0.5); }).map(([k]) => k);
	report.push({ name, moved: changes.length, left });
	const done = new Set(), body = pal.lines.map((l) => { const i = l.indexOf(":"), k = i > 0 ? l.slice(0, i).trim() : ""; if (k && now.has(k) && !l.startsWith("#")) { done.add(k); return now.get(k) === pal.entries.get(k) ? l : `${k}: ${now.get(k)}`; } return l; });
	const more = [...now].filter(([k]) => !done.has(k)).map(([k, v]) => `${k}: ${v}`);
	const head = pal.head.replace(/^title: .*$/m, `title: $:/palettes/nikorion/${slug}`).replace(/^name: .*$/m, () => `name: ${name}`);
	writeFileSync(join(OUT, slug + ".tid"), head + "\n\n" + [...more, ...body].join("\n"), { encoding: "utf8", flag: "wx" });
}
if (from !== "Vanilla") correct("Vanilla.tid", false); // the others fall back on it
correct(from + ".tid", true);
for (const r of report) console.log(`${r.left.length ? "❌" : "✅"} ${r.name}: ${r.moved} colours moved${r.left.length ? ", under the thresholds: " + r.left.join(", ") : ""}`);
if (report.some((r) => r.left.length)) process.exitCode = 1;
