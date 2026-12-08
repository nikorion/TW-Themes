// Colour parsing and contrast measures shared by the palette scripts.
// No dependency: WCAG 2 ratio and APCA (0.0.98G-4g constants, same results as apca-w3 APCAcontrast).

export function parse(v) {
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

// Colour fg drawn over an opaque background bg
export const over = (fg, bg) => ({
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

export function ratio(a, b) {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

// ---------- APCA ----------

function apcaY({ r, g, b }) {
	const y = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
	return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
}

// Lc of a text colour on a background colour (signed: negative for light text on dark)
export function apca(text, bg) {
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
