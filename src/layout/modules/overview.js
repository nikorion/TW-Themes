/*\
title: $:/plugins/nikorion/layout/overview.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "layout-overview";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

/*
 * The overview at the right of the window: the whole height of the story in small, as in code editors, with the
 * part on display, to click or drag. It takes the place of the scrollbar, and like it is hidden from
 * screen readers. Nothing runs while nothing changes size.
 */
const RIVER = ".tc-story-river",
	FRAME = ".tc-tiddler-frame",
	OVERVIEW = ".nk-layout-overview",
	PAD = 8, // px, on both sides of the drawing
	VIEW_MIN = 14, // px, height of the part on display
	LINE = 26, // px, height of a line of text in a tiddler
	DELAY = 160, // ms without a change of size before drawing
	READING = 1500, // ms, the title on display after a touch
	BODY = ":is(.tc-tiddler-body, .tc-tiddler-preview-preview)",
	BLOCKS = BODY + " :is(h1, h2, h3, h4, p, li, dt, dd, pre, table, img)";

let river = null, // the story river followed
	sizes = null, // ResizeObserver
	children = null, // MutationObserver
	timer = null,
	drag = null, // {pointerId, grab}
	naming = null, // timer: the title stays a moment after the finger has left
	scale = 1, // of the drawing, vertically
	places = []; // {top, bottom, left, right, title} of each tiddler in the drawing

function query(selector) {
	return document.querySelector(selector);
}

function framesOf(zone) {
	return Array.from(zone.querySelectorAll(FRAME));
}

/* ---------- Drawing ---------- */

function styleOf(selector, property, fallback) {
	const node = river.querySelector(selector);
	return node ? getComputedStyle(node)[property] : fallback;
}

function draw() {
	const map = query(OVERVIEW),
		width = map && map.clientWidth,
		height = map && map.clientHeight;
	if(!river || !width || !height) {
		return; // hidden: narrow window, or a draft is open
	}
	const canvas = map.querySelector("canvas"),
		ratio = window.devicePixelRatio || 1,
		context = canvas.getContext("2d"),
		origin = river.getBoundingClientRect(),
		padding = parseFloat(getComputedStyle(river).paddingLeft),
		top = origin.top - river.scrollTop,
		across = (width - 2 * PAD) / Math.max(1, origin.width - 2 * padding),
		text = styleOf(BODY + " p", "color", getComputedStyle(document.body).color),
		colours = {
			text: text,
			title: styleOf(".tc-tiddler-title .tc-title", "color", text),
			heading: styleOf(BODY + " :is(h1, h2, h3)", "color", text),
			sheet: styleOf(FRAME, "backgroundColor", "transparent")
		};
	scale = Math.min(height / river.scrollHeight, across * 1.6);
	const box = (rect) => ({
			x: PAD + (rect.left - origin.left - padding) * across,
			y: (rect.top - top) * scale,
			width: rect.width * across,
			height: rect.height * scale
		}),
		fill = function(colour, alpha, x, y, w, h) {
			context.globalAlpha = alpha;
			context.fillStyle = colour;
			context.fillRect(x, y, w, h);
		},
		// Sheets told apart from each other and from the page, above all in dark mode (choice of the user, 2026-12-30, on a
		// board; 25% too, paler). Inside the sheet, on whole pixels of the screen, or the line would be blurred
		outline = function(sheet) {
			const pixel = (value) => Math.round(value * ratio) / ratio,
				line = Math.max(1, Math.round(ratio)) / ratio,
				x = pixel(sheet.x),
				y = pixel(sheet.y);
			context.globalAlpha = 0.45;
			context.strokeStyle = colours.text;
			context.lineWidth = line;
			context.strokeRect(x + line / 2, y + line / 2, pixel(sheet.x + sheet.width) - x - line, Math.max(line, pixel(sheet.y + sheet.height) - y - line));
		};
	canvas.width = Math.round(width * ratio);
	canvas.height = Math.round(height * ratio);
	context.scale(ratio, ratio);
	places = [];
	framesOf(river).forEach(function(frame) {
		const rect = frame.getBoundingClientRect();
		if(!rect.width || !rect.height) {
			return;
		}
		const sheet = box(rect),
			title = frame.querySelector(".tc-title");
		places.push({top: sheet.y, bottom: sheet.y + sheet.height, left: sheet.x, right: sheet.x + sheet.width, title: frame.getAttribute("data-tiddler-title")});
		fill(colours.sheet, 1, sheet.x, sheet.y, sheet.width, sheet.height);
		outline(sheet);
		if(title) {
			// From the top of the sheet: a sticky title may stand elsewhere at this moment
			const line = title.getBoundingClientRect();
			fill(colours.title, 1, box(line).x, sheet.y + 85 * scale, Math.min(line.width * across, sheet.width - PAD), Math.max(2.5, line.height * scale * 0.55));
		}
		frame.querySelectorAll(BLOCKS).forEach((node) => drawBlock(node, frame, box, fill, colours));
	});
	follow();
}

function drawBlock(node, frame, box, fill, colours) {
	const name = node.nodeName,
		outer = node.parentElement.closest("table, pre");
	if((outer && frame.contains(outer)) || (name !== "TABLE" && node.querySelector("p, table, pre, li"))) {
		return; // drawn with what holds it, or by what it holds
	}
	const rect = node.getBoundingClientRect(),
		b = box(rect);
	if(!rect.width || !rect.height) {
		return;
	}
	if(/^H\d$/.test(name)) {
		fill(colours.heading, 0.95, b.x, b.y + b.height * 0.15, Math.min(b.width, b.width * node.textContent.length * 11 / rect.width), Math.max(1.6, b.height * 0.5));
	} else if(name === "TABLE" || name === "PRE" || name === "IMG") {
		fill(colours.text, 0.3, b.x, b.y, b.width, b.height);
		if(name === "TABLE") {
			fill(colours.text, 0.55, b.x, b.y, b.width, Math.max(1.2, 30 * scale));
		}
	} else {
		// Lines of text, the last one shorter; too close to be told apart, a grey block
		const count = Math.max(1, Math.round(rect.height / LINE)),
			step = b.height / count;
		if(step < 1.7) {
			fill(colours.text, 0.34, b.x, b.y, b.width, b.height);
		} else {
			for(let i = 0; i < count; i++) {
				fill(colours.text, 0.5, b.x, b.y + step * (i + 0.25), b.width * (count > 1 && i === count - 1 ? 0.6 : 1), Math.max(0.8, step * 0.42));
			}
		}
	}
}

/* The part of the story on display */
function follow() {
	const view = query(OVERVIEW + "-view");
	if(view && river) {
		view.style.height = Math.max(VIEW_MIN, river.clientHeight * scale) + "px";
		view.style.transform = "translateY(" + (river.scrollTop * scale).toFixed(1) + "px)";
	}
}

/* Drawn once the sizes have settled, at a quiet moment: never between two keystrokes */
function later() {
	clearTimeout(timer);
	timer = setTimeout(function() {
		if(window.requestIdleCallback) {
			window.requestIdleCallback(draw, {timeout: 500});
		} else {
			draw();
		}
	}, DELAY);
}

/* ---------- What it follows ---------- */

function resized() {
	follow();
	later();
}

/* TiddlyWiki may replace the river (another layout) and its tiddlers */
function attach() {
	const found = query(RIVER);
	if(found === river) {
		return;
	}
	if(river) {
		sizes.disconnect();
		children.disconnect();
	}
	river = found;
	if(river) {
		const inner = river.firstElementChild || river;
		sizes.observe(river);
		sizes.observe(inner);
		framesOf(river).forEach((frame) => sizes.observe(frame));
		children.observe(inner, {childList: true});
		resized();
	}
}

function scrollFrom(event) {
	const y = event.clientY - query(OVERVIEW).getBoundingClientRect().top;
	// Ends the move of startup.js towards a tiddler
	if(river._slActiveScroll) {
		river._slActiveScroll.cancelled = true;
		river._slActiveScroll = null;
	}
	river.scrollTop = (y - drag.grab) / scale;
}

/* Title of the tiddler under the pointer */
function name(event) {
	const map = event.target.closest && event.target.closest(OVERVIEW),
		label = query(OVERVIEW + "-name");
	if(!label) {
		return;
	}
	clearTimeout(naming);
	const box = map && map.getBoundingClientRect(),
		x = map ? event.clientX - box.left : 0,
		y = map ? event.clientY - box.top : 0,
		away = (p) => Math.max(p.left - x, x - p.right, 0),
		// Two side by side: the nearer one
		place = map && places.filter((p) => y >= p.top && y <= p.bottom).sort((a, b) => away(a) - away(b))[0];
	label.hidden = !place;
	if(place) {
		label.textContent = place.title;
		label.style.top = Math.max(0, Math.min(y - label.offsetHeight / 2, map.clientHeight - label.offsetHeight)) + "px";
	}
}

/* The listeners are on the document: TiddlyWiki may redraw the overview at any time */
function listen() {
	document.addEventListener("pointerdown", function(event) {
		const map = event.button === 0 && event.target.closest && event.target.closest(OVERVIEW);
		if(!map || !river) {
			return;
		}
		event.preventDefault();
		map.setPointerCapture(event.pointerId);
		const view = map.querySelector(OVERVIEW + "-view").getBoundingClientRect(),
			inside = event.clientY >= view.top && event.clientY <= view.bottom;
		drag = {pointerId: event.pointerId, grab: inside ? event.clientY - view.top : view.height / 2};
		scrollFrom(event);
		name(event); // a finger does not hover: the title as soon as it is down
	});
	document.addEventListener("pointermove", function(event) {
		if(drag && event.pointerId === drag.pointerId) {
			scrollFrom(event);
		}
		name(event);
	});
	["pointerup", "pointercancel"].forEach((type) => document.addEventListener(type, () => { drag = null; }));
	document.documentElement.addEventListener("pointerleave", function(event) {
		if(event.pointerType === "touch") {
			clearTimeout(naming);
			naming = setTimeout(name, READING, {target: document});
		} else {
			name(event);
		}
	});
	document.addEventListener("scroll", function(event) {
		if(event.target === river) {
			follow();
		}
	}, {capture: true, passive: true});
	window.addEventListener("resize", () => river && resized());
	// Another layout, another theme, other colours: once the page is redrawn
	$tw.wiki.addEventListener("change", function() {
		requestAnimationFrame(attach);
	});
	new MutationObserver(later).observe(document.head, {childList: true, subtree: true, characterData: true});
}

exports.startup = function() {
	if(typeof ResizeObserver === "undefined") {
		return;
	}
	sizes = new ResizeObserver(resized);
	children = new MutationObserver(function(records) {
		records.forEach(function(record) {
			record.addedNodes.forEach((node) => node.matches && node.matches(FRAME) && sizes.observe(node));
			record.removedNodes.forEach((node) => node.matches && node.matches(FRAME) && sizes.unobserve(node));
		});
		resized();
	});
	listen();
	attach();
	requestAnimationFrame(attach);
};

})();
