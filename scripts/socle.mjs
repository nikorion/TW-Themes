// Checks the common base of the themes: the files that every theme carries, the same apart from the
// theme's name (accessibility, readability, contrast rules, palette chooser). Reference theme: Folio,
// whose files are the common base except its own look (REFERENCE_OWN). Detects a change made in one
// theme and not carried into the others; copies nothing.
//   node scripts/socle.mjs     exit code 1 if a copy differs or is missing
//
// Three kinds of files in src/<theme>/ (rules: .claude/references/socle-des-themes.md):
// - common base: same path and content in every theme, apart from the theme's name;
// - common base with values of its own: same role everywhere (OWN_VALUES below), not compared, except
//   overrides/vanilla-settings.multids, whose keys must all be there (a theme may change a value);
// - the theme's own files: absent from the reference theme, or listed in REFERENCE_OWN for Folio;
//   never compared.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const REFERENCE = "folio";
const OWN_VALUES = [
	/^palettes\//,
	/^plugin\.info$/,
	/^(readme|history|licence)\.tid$/,
	/^language\/[^/]+\/(readme|history|license)\.tid$/,
];
// The own look of Folio: page backdrop, look without the effects, shadow and grain of the tiddlers, site title,
// font of the headings.
const REFERENCE_OWN = [
	/^styles\/(backdrop|without-effects|tiddlers-paper|tiddlers-grain|site-title|fonts)\.tid$/,
	/^settings\/(site-title|tiddlers)\.tid$/,
	/^language\/[^/]+\/(site-title|tiddlers)\.multids$/,
	/^default-config\.multids$/,
	/^images\/grain-/,
	/^fonts\//,
];
// The visual effects: not in the common base (a theme may do without them), but the same in every
// theme that has them.
const EFFECTS = [
	/^styles\/(metal|frame|gloss|sparkles)\.tid$/,
	/^settings\/effects\.tid$/,
	/^language\/[^/]+\/effects\.multids$/,
];
const KEYS_ONLY = "overrides/vanilla-settings.multids";
const TEXT = /\.(tid|multids|meta|info|txt|css|js|json|svg)$/;

function files(dir, base = dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? files(path, base) : [path.slice(base.length + 1).replaceAll("\\", "/")];
	});
}

// The theme's name in titles, settings, procedures and identifiers, then the lines that differ by theme.
function normalise(text, theme) {
	return text
		.replaceAll(`$:/themes/nikorion/${theme}`, "$:/themes/nikorion/<theme>")
		.replaceAll(`$:/config/nikorion/${theme}`, "$:/config/nikorion/<theme>")
		.replaceAll(`${theme}-lingo`, "<theme>-lingo")
		.replaceAll(`nk-${theme}-`, "nk-<theme>-")
		.replace(/^(created|modified): \d+$/gm, "")
		.replace(/^Configs\/Caption: .*$/gm, "")
		.replaceAll("\r\n", "\n");
}

// Keys of a .multids: the lines after the header (up to the first empty line).
function keys(text) {
	const lines = text.replaceAll("\r\n", "\n").split("\n");
	return new Set(lines.slice(lines.indexOf("") + 1).map((l) => l.split(":")[0].trim()).filter(Boolean));
}

// The themes (plugin-type "theme"): the nikorion Palettes plugin of src/palettes/ is not one
const themes = readdirSync("src").filter((d) => existsSync(join("src", d, "plugin.info")) && JSON.parse(readFileSync(join("src", d, "plugin.info"), "utf8"))["plugin-type"] === "theme");
const reference = files(join("src", REFERENCE)).filter((f) => ![...OWN_VALUES, ...REFERENCE_OWN].some((re) => re.test(f)));
let problems = 0;

for (const theme of themes.filter((t) => t !== REFERENCE)) {
	const errors = [];
	const effects = existsSync(join("src", theme, "settings/effects.tid"));
	const expected = reference.filter((f) => effects || !EFFECTS.some((re) => re.test(f)));
	for (const file of expected) {
		const ref = join("src", REFERENCE, file), copy = join("src", theme, file);
		if (!existsSync(copy)) { errors.push(`missing: ${file}`); continue; }
		const a = readFileSync(ref), b = readFileSync(copy);
		if (file === KEYS_ONLY) {
			const missing = [...keys(a.toString())].filter((k) => !keys(b.toString()).has(k));
			if (missing.length) errors.push(`${file}: keys missing: ${missing.join(", ")}`);
		} else if (TEXT.test(file) ? normalise(a.toString(), REFERENCE) !== normalise(b.toString(), theme) : !a.equals(b)) {
			errors.push(`differs: ${file}`);
		}
	}
	const own = files(join("src", theme)).filter((f) => !expected.includes(f));
	console.log(`${errors.length ? "❌" : "✅"} ${theme}: ${expected.length - errors.length}/${expected.length} files of the common base${effects ? " and of the effects" : ""} the same as in ${REFERENCE}, ${own.length} files of its own`);
	for (const e of errors) console.log(`   ${e}`);
	problems += errors.length;
}
if (problems) {
	console.log(`\n${problems} difference(s): carry the change into every theme, or move a trait of one theme into a file of its own.`);
	process.exit(1);
}
