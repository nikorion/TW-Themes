// Tones of the visual effects (chrome, titanium, glazed paper, sparkles) in Kern Light and Kern Dark.
// The two palettes are edited by hand, except these keys, computed from their backgrounds
// (background, page-background) by scripts/effects.mjs, with the thresholds of the effects of
// Folio, and the colours of the callouts and tables (scripts/kinds.mjs). Run by pnpm palettes before the checks, so that they follow a change of background.
//
//   node scripts/kern-effects.mjs     rewrite the keys at the end of kern-light.tid and kern-dark.tid

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../../../../documents/documentation-numerique/outils/contrast.mjs";
import { effectTones, toHex } from "./effects.mjs";
import { KERN_HUES, kernLines, kindTints } from "./kinds.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "palettes", "palettes");
const KEYS = /^nk-(gloss|holo|sparkle|silver|chrome|head-iris|head-lit|frame|site-iris|thead|tint|\w+(?=-(?:line|head|body):))(-[\w-]+)?:/;
// Hues of the sparkles: the accents of Flexoki, steps 600 (light mode) and 300 (dark mode), as in
// Folio. The stylesheet blends them in mode difference: the complement to the paper in light mode.
const HOLO = {
	light: ["#AF3029", "#BC5215", "#AD8301", "#66800B", "#24837B", "#205EA6", "#5E409D", "#A02F6F"],
	dark: ["#E8705F", "#EC8B49", "#DFB431", "#A0AF54", "#5ABDAC", "#66A0C8", "#A699D0", "#E47DA8"],
};

for (const mode of ["light", "dark"]) {
	const file = join(dir, `kern-${mode}.tid`);
	const lines = readFileSync(file, "utf8").replaceAll("\r\n", "\n").split("\n").filter((l) => !KEYS.test(l));
	while (lines.at(-1) === "") lines.pop();
	const hex = (key) => {
		const value = lines.find((l) => l.startsWith(`${key}: `))?.slice(key.length + 2).trim();
		if (!/^#[0-9a-f]{6}$/i.test(value ?? "")) throw new Error(`kern-${mode}: ${key} is not a #rrggbb colour (${value})`);
		return value;
	};
	const bg = hex("background"), paper = parse(bg);
	const holo = HOLO[mode].map((h) => {
		const a = parse(h);
		return mode === "dark" ? h : toHex(Object.fromEntries(["r", "g", "b"].map((k) => [k, Math.max(0, paper[k] - a[k])])));
	});
	const tones = effectTones(mode, { bg, page: hex("page-background") });
	lines.push(...tones.gloss, ...holo.map((h, i) => `nk-holo-${i + 1}: ${h}`), ...tones.sparkles,
		...tones.chrome, ...tones.headings, ...tones.frame, ...tones.siteTitle,
		// The glazed paper on the callouts (styles/gloss): under the text, and a fainter sheen over the titles and icons
		...Object.entries({ "tint-gloss": mode === "dark" ? 0.018 : 0.4, "tint-glare": mode === "dark" ? 0.012 : 0.07 }).flatMap(([k, a]) =>
			[["", 1], ["-55", 0.55], ["-85", 0.85]].map(([s, part]) => `nk-${k}${s}: rgba(255, 255, 255, ${+(a * part).toFixed(4)})`)),
		...kernLines(mode), ...kindTints(mode, KERN_HUES, mode === "dark" ? { head: 0.015, body: 0.015, thead: 0.015 } : { thead: -0.01 }, {
			title: mode === "dark" ? "#FCFCFF" : hex("foreground"), veil: mode === "dark" ? 0.03 : 0, text: hex("foreground"), levels: { body: mode === "dark" ? 80 : 85, thead: mode === "dark" ? 80 : 85, link: 6 },
			links: ["primary", "external-link-foreground", "external-link-foreground-visited"].map(hex),
		}));
	writeFileSync(file, lines.join("\n"), "utf8");
	console.log(`Wrote the effects of src/palettes/palettes/kern-${mode}.tid`);
}
