// Visual comfort of a pair of colours, in OKLCH: what the WCAG 2 ratio and the APCA Lc cannot see, both
// measuring luminance only. No standard measures comfort: these are warnings, never failures, and the eye
// decides. Thresholds set from the choices already made (2026-12-28): refused #FFFF00 (glare), #021B52
// (electric ground), #76E0D4 and #38D2C5 (dark links too vivid); accepted #9DDBFF, #D6CDFF, #FCE489,
// #FFF3A6 and #1A2BD0.
import { toOklch, toHex } from "./effects.mjs";

export const COMFORT = {
	glare: { L: 0.8, C: 0.17 },     // a very light colour this saturated looks fluorescent
	lightText: { L: 0.7, C: 0.09 }, // light text (dark mode)
	deepGround: { L: 0.45, C: 0.09 },
	bodyText: 0.04,                 // chroma of the body text, read at length
	vibration: { C: 0.09, hue: 90, L: 0.4 }, // text and ground both saturated, hues this far apart, lightness this close
};

// Warnings on a colour and the ground under it (both { r, g, b }). body: the pair of the body text. text: fg
// is read (not a line, a bar or an icon). surface: the ground is a large one (not a button or a title band).
export function comfort(fg, bg, { body = false, text = true, surface = true } = {}) {
	const [f, g] = [fg, bg].map((c) => {
		const hex = toHex(c), [L, C, h] = toOklch(hex);
		return { hex, L, C, h: (h * 180) / Math.PI };
	});
	const out = [], c = (x) => `${x.hex} (C ${x.C.toFixed(3)})`;
	for (const x of [f, g]) if (x.L >= COMFORT.glare.L && x.C >= COMFORT.glare.C) out.push(`glare: ${c(x)}`);
	if (text && f.L >= COMFORT.lightText.L && f.C > COMFORT.lightText.C && g.L < 0.5) out.push(`vivid light text: ${c(f)}`);
	if (surface && g.L < COMFORT.deepGround.L && g.C > COMFORT.deepGround.C) out.push(`electric dark ground: ${c(g)}`);
	if (body && f.C > COMFORT.bodyText) out.push(`tinted body text: ${c(f)}`);
	const apart = Math.abs(((f.h - g.h + 540) % 360) - 180);
	if (f.C >= COMFORT.vibration.C && g.C >= COMFORT.vibration.C && apart >= COMFORT.vibration.hue && Math.abs(f.L - g.L) < COMFORT.vibration.L) out.push(`vibrating pair: ${c(f)} on ${c(g)}`);
	return out;
}
