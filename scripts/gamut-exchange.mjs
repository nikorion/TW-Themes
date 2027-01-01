// The text selected with the mouse and the highlighted text of Gamut, on each ground (choices of the user, 2027-01-01, boards 8 to
// 11 of C:\transit\TW-Themes\gamut\tri-des-couleurs\). On the paper: a yellow, a blue, and a green where they meet. On a coloured
// ground, an exchange within its own hue: the highlighted text has the tone this ground has in the other mode, the selected text
// light letters on a deep ground, or the reverse in dark mode. Light letters are clearly tinted, dark ones are not: it does not show.
// Every pair holds 7:1 and Lc 75 (scripts/palettes.mjs). Read by src/theme-base/styles/typography-selection.tid.
// Each row: highlighted, its text, selected, its text, both, its text; then both in the title (kinds), in the headings and in the
// total (strong), where the ground is nearer to it.
export const EXCHANGE = {
	light: {
		page: ["#FFDE5D", "#0F0F0F", "#87D8FF", "#0F0F0F", "#9ADC76", "#0F0F0F"],
		info: ["#2E3E67", "#DEE8FF", "#374E92", "#ECF2FF", "#B4CAFF", "#0F0F0F", "#F2F6FF"],
		success: ["#264A24", "#D5F1D3", "#215E1E", "#DEFADB", "#ABD9A6", "#0F0F0F", "#E8FFE5"],
		warning: ["#4E3E01", "#EFE8D0", "#644F00", "#FAF2DA", "#DFC98A", "#0F0F0F", "#FFF6DA"],
		danger: ["#612E31", "#FFDFDF", "#8A353C", "#FFEDED", "#FFBABA", "#0F0F0F", "#FFF2F2"],
		abstract: ["#004950", "#C2F2F8", "#005C64", "#D5FBFF", "#84DBE5", "#0F0F0F", "#E1FCFF"],
		tip: ["#583807", "#F6E5D1", "#754900", "#FFF2E4", "#F7CB96", "#0F0F0F", "#FFF2E4"],
		question: ["#463661", "#EBE3FF", "#5F448B", "#F5F1FF", "#D5C1FD", "#0F0F0F", "#F7F4FF"],
		example: ["#5B2E49", "#FFDDEF", "#803764", "#FFECF6", "#FFC1E3", "#0F0F0F", "#FFEFF7"],
		note: ["#404040", "#FFFFFF", "#525252", "#F3F3F3", "#CCCCCC", "#0F0F0F", "#FAFAFA"],
		"thead-red": ["#502729", "#FFDFDF", "#893540", "#FFEDED", "#FFBFC2", "#0F0F0F"],
		"thead-orange": ["#472E0B", "#F6E5D1", "#734C00", "#FFF5E7", "#EDC48D", "#0F0F0F"],
		"thead-yellow": ["#403208", "#F0E7D0", "#675300", "#FFF8E1", "#DECA8A", "#0F0F0F"],
		"thead-green": ["#1E391D", "#D5F1D3", "#206224", "#E7FFE6", "#A9DAA8", "#0F0F0F"],
		"thead-cyan": ["#03393E", "#C2F2F8", "#005F66", "#E6FDFF", "#84DBE3", "#0F0F0F"],
		"thead-blue": ["#273254", "#DFE8FF", "#3A5095", "#F2F6FF", "#B6CBFF", "#0F0F0F"],
		"thead-purple": ["#3A2E50", "#EBE3FF", "#62438A", "#F6F1FF", "#D7C0FC", "#0F0F0F"],
		"thead-magenta": ["#4B273D", "#FFDCF0", "#7F3766", "#FFECF7", "#FFC0E5", "#0F0F0F"],
		"thead-strong": ["#4C4C4C", "#FFFFFF", "#3C3C3C", "#DFDFDF", "#FAFAFA", "#0F0F0F", "#E7E7E7", "#F2F2F2"],
	},
	dark: {
		page: ["#F2CD5F", "#0F0F0F", "#B9CFFF", "#0F0F0F", "#005450", "#FFE59A"],
		info: ["#D0DEFF", "#0F0F0F", "#B5CBFF", "#0F0F0F", "#2E4174", "#D0DEFF", "#162757"],
		success: ["#C4EBC0", "#0F0F0F", "#A6D8A2", "#0F0F0F", "#255123", "#C4EBC0", "#063606"],
		warning: ["#EFDDA9", "#0F0F0F", "#DFC986", "#0F0F0F", "#634F00", "#F9F1D9", "#362A00"],
		danger: ["#FFD1D1", "#0F0F0F", "#FFBCBD", "#0F0F0F", "#6B2C31", "#FFD1D1", "#4F131A"],
		abstract: ["#A6ECF4", "#0F0F0F", "#7CD9E4", "#0F0F0F", "#004F57", "#A6ECF4", "#003237"],
		tip: ["#FCD7AC", "#0F0F0F", "#E8C59B", "#0F0F0F", "#5E3B00", "#FCD7AC", "#3F2500"],
		question: ["#E3D6FF", "#0F0F0F", "#D6C1FF", "#0F0F0F", "#4B376C", "#E3D6FF", "#331E51"],
		example: ["#FFCDE8", "#0F0F0F", "#E5C1D5", "#0F0F0F", "#612B4C", "#FFCDE8", "#481335"],
		note: ["#DEDEDE", "#0F0F0F", "#CCCCCC", "#0F0F0F", "#454545", "#DEDEDE", "#2B2B2B"],
		"thead-red": ["#FADEDF", "#0F0F0F", "#FFBCBC", "#0F0F0F", "#76363A", "#FFDFDF"],
		"thead-orange": ["#F8E3C7", "#0F0F0F", "#E8C59C", "#0F0F0F", "#6A4200", "#F8E3C7"],
		"thead-yellow": ["#F0E5C2", "#0F0F0F", "#E2C885", "#0F0F0F", "#654E00", "#FAF1D9"],
		"thead-green": ["#D3EDD2", "#0F0F0F", "#A5D8A2", "#0F0F0F", "#265425", "#D5F1D3"],
		"thead-cyan": ["#C1EEF2", "#0F0F0F", "#7CD9E4", "#0F0F0F", "#00535A", "#C2F2F8"],
		"thead-blue": ["#DDE6FC", "#0F0F0F", "#B7CAFF", "#0F0F0F", "#38487D", "#DFE7FF"],
		"thead-purple": ["#EBE2FB", "#0F0F0F", "#D5C1FF", "#0F0F0F", "#544177", "#EBE3FF"],
		"thead-magenta": ["#F9DEED", "#0F0F0F", "#F3C1DE", "#0F0F0F", "#6E3759", "#FFDCEF"],
		"thead-strong": ["#CCCCCC", "#0F0F0F", "#D9D9D9", "#0F0F0F", "#131313", "#CCCCCC", "#131313", "#131313"],
	},
};
// The links of the highlighted text there: to a note, to a site, to a site already seen. One set for the callouts, one for the tables
export const EXCHANGE_LINKS = {
	light: { tint: ["#8EECF1", "#C9E0FF", "#E5D8FF"], thead: ["#87E5EA", "#BFD8FA", "#DECEFF"], strong: ["#9AF8FD", "#DAEAFF", "#EDE5FF"] },
	dark: { tint: ["#004043", "#00357B", "#532365"], thead: ["#005054", "#004397", "#643377"], strong: ["#001A1B", "#001438", "#250031"] },
};
// The differences between tiddlers, selected: the blue of the selection mixed with the green or the red of their ground (choice of
// the user, 2027-01-01, board 12, A). Each row: added, its text, removed, its text
export const EXCHANGE_DIFF = {
	light: ["#85DFC5", "#0F0F0F", "#E5C1D4", "#0F0F0F"],
	dark: ["#A0D6BC", "#0F0F0F", "#ECBED7", "#0F0F0F"],
};
const DIFF_KEYS = ["nk-insert-sel", "nk-insert-sel-tx", "nk-delete-sel", "nk-delete-sel-tx"];
export const EXCHANGE_KINDS = ["info", "success", "warning", "danger", "abstract", "tip", "question", "example", "note"];
const PARTS = ["mark", "mark-tx", "sel", "sel-tx", "both", "both-tx"], LINK_KEYS = ["link", "link-ext", "link-visited"];
const extra = (scope) => (scope === "thead-strong" ? ["both-head", "both-foot"] : scope === "page" || scope.startsWith("thead-") ? [] : ["both-head"]);
const family = (scope) => (scope === "thead-strong" ? "strong" : scope.startsWith("thead-") ? "thead" : "tint");

// The lines of a palette
export function exchangeLines(mode) {
	const { page, ...scopes } = EXCHANGE[mode];
	return [
		`nk-selection-bg: ${page[2]}`, `nk-selection-tx: ${page[3]}`, `nk-selection-code: ${page[2]}`, `nk-selection-tone: ${mode === "dark" ? 68 : 92}%`,
		`nk-selection-mark-bg: ${page[4]}`, `nk-selection-mark-tx: ${page[5]}`,
		...EXCHANGE_DIFF[mode].map((colour, i) => `${DIFF_KEYS[i]}: ${colour}`),
		...Object.entries(scopes).flatMap(([scope, row]) => [...PARTS, ...extra(scope)].map((part, i) => `nk-${scope}-${part}: ${row[i]}`)),
		...Object.entries(EXCHANGE_LINKS[mode]).flatMap(([set, links]) => links.map((colour, i) => `nk-mark-${set}-${LINK_KEYS[i]}: ${colour}`)),
	];
}
// The pairs to check: [text, ground, ratio, Lc]
export const EXCHANGE_PAIRS = [
	["nk-selection-tx", "nk-selection-bg", 7, 75], ["nk-selection-mark-tx", "nk-selection-mark-bg", 7, 75],
	["nk-insert-sel-tx", "nk-insert-sel", 7, 75], ["nk-delete-sel-tx", "nk-delete-sel", 7, 75],
	...Object.keys(EXCHANGE.light).filter((scope) => scope !== "page").flatMap((scope) => [
		["mark-tx", "mark"], ["sel-tx", "sel"], ["both-tx", "both"], ...extra(scope).map((part) => ["both-tx", part]),
	].map(([text, ground]) => [`nk-${scope}-${text}`, `nk-${scope}-${ground}`, 7, 75])
		.concat(LINK_KEYS.map((key) => [`nk-mark-${family(scope)}-${key}`, `nk-${scope}-mark`, 7, 75]))),
];
