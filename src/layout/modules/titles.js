/*\
title: $:/plugins/nikorion/layout/titles.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "layout-titles";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

/*
 * Long tiddler titles: a title that does not fit beside its buttons gets smaller, down to the least size that the
 * theme gives (--nk-title-min, in sizes of the text). Still too long, it goes under the buttons (the theme does it,
 * in CSS), at the largest size that adds no line. A theme without --nk-title-min keeps its titles as they are.
 * All the titles are measured together, so that the page is laid out a few times at most, whatever their number.
 */
const BAR = ".tc-story-river .tc-tiddler-title > .tc-titlebar",
	CONTROLS = ".tc-tiddler-controls",
	BELOW = "nk-layout-title-below", // on .tc-tiddler-title: its buttons are above it
	STEPS = 4; // sizes tried at most, to come close to the largest that fits

let sizes = null, // ResizeObserver
	planned = false;
const widths = new WeakMap(), // last width of each element observed
	waiting = new Set(); // title bars to measure

function partsOf(bar) {
	const controls = bar.querySelector(":scope > " + CONTROLS),
		title = bar.querySelector(":scope > :not(" + CONTROLS + ")"),
		text = title && title.querySelector(".tc-title");
	return controls && text ? {bar: bar, controls: controls, title: title, text: text} : null;
}

/* Room for the title beside the buttons and under them */
function measure(item) {
	const style = getComputedStyle(item.bar),
		inside = item.bar.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
	item.base = parseFloat(getComputedStyle(item.title).fontSize);
	item.beside = inside - item.controls.getBoundingClientRect().width;
	item.under = inside - (parseFloat(style.getPropertyValue("--nk-title-overhang")) || 0);
}

/* On one line, at its own size (size 0) or at another one */
function unwrap(item, size) {
	item.size = size || item.base;
	item.title.style.cssText = "max-inline-size:none;inline-size:max-content;white-space:nowrap" + (size ? ";font-size:" + size.toFixed(2) + "px" : "");
}

function widthOf(item) {
	return item.title.getBoundingClientRect().width;
}

function linesOf(item) {
	return Math.round(item.text.getBoundingClientRect().height / parseFloat(getComputedStyle(item.text).lineHeight));
}

function resize(item, size) {
	item.size = size;
	item.title.style.cssText = size < item.base ? "font-size:" + size.toFixed(2) + "px" : "";
}

function fit(bars) {
	const root = getComputedStyle(document.documentElement),
		ratio = parseFloat(root.getPropertyValue("--nk-title-min")),
		least = ratio ? ratio * (parseFloat(root.getPropertyValue("--tp-body-font-size")) || 16) : Infinity,
		items = bars.map(partsOf).filter((item) => item);
	let line = [], // on one line, at a size to find
		wrapped = []; // on several
	items.forEach((item) => unwrap(item, 0));
	items.forEach(measure);
	items.forEach((item) => { item.natural = widthOf(item); });
	items.forEach(function(item) {
		item.lowest = Math.min(least, item.base);
		unwrap(item, item.lowest);
	});
	items.forEach((item) => { item.least = widthOf(item); });
	items.forEach(function(item) {
		item.below = item.least > item.beside;
		item.room = item.below ? item.under : item.beside;
		if(item.natural <= item.room) {
			resize(item, item.base);
		} else if(item.least <= item.room) {
			line.push(item);
			unwrap(item, item.base * item.room / item.natural);
		} else {
			wrapped.push(item);
			resize(item, item.lowest);
		}
	});
	// The width of the letters does not quite follow their size (hinting): tried, then corrected
	for(let step = 0; step < STEPS && line.length; step++) {
		const found = line.map(widthOf);
		line = line.filter(function(item, index) {
			const wide = found[index] > item.room;
			if(wide) {
				unwrap(item, Math.max(item.lowest, item.size * item.room / found[index] - 0.05));
			} else {
				resize(item, item.size);
			}
			return wide;
		});
	}
	line.forEach((item) => resize(item, item.lowest));
	// Several lines: the largest size that adds none
	wrapped = wrapped.filter((item) => item.lowest < item.base);
	wrapped.forEach((item) => { item.lines = linesOf(item); });
	wrapped.forEach((item) => resize(item, item.base));
	const counts = wrapped.map(linesOf);
	wrapped = wrapped.filter((item, index) => counts[index] > item.lines);
	wrapped.forEach(function(item) {
		item.low = item.lowest;
		item.high = item.base;
	});
	for(let step = 0; step < STEPS && wrapped.length; step++) {
		wrapped.forEach((item) => resize(item, (item.low + item.high) / 2));
		wrapped.map(linesOf).forEach(function(lines, index) {
			const item = wrapped[index];
			item[lines > item.lines ? "high" : "low"] = item.size;
		});
	}
	wrapped.forEach((item) => resize(item, item.low));
	items.forEach((item) => item.bar.parentNode.classList.toggle(BELOW, item.below));
}

/* At the next frame, once for all that has changed */
function later(bars) {
	bars.forEach((bar) => waiting.add(bar));
	if(!planned) {
		planned = true;
		requestAnimationFrame(function() {
			const list = Array.from(waiting).filter((bar) => bar.isConnected);
			planned = false;
			waiting.clear();
			fit(list);
		});
	}
}

function everything() {
	later(document.querySelectorAll(BAR));
}

function observe(zone) {
	const bars = Array.from(zone.querySelectorAll(BAR));
	bars.forEach(function(bar) {
		sizes.observe(bar);
		const controls = bar.querySelector(":scope > " + CONTROLS);
		if(controls) {
			sizes.observe(controls);
		}
	});
	return bars;
}

exports.startup = function() {
	if(typeof ResizeObserver === "undefined") {
		return;
	}
	// The height changes with the size of the title: only a new width calls for a measure. Never in the callback itself: a
	// size changed there is an error for the browser ("ResizeObserver loop"), that TiddlyWiki shows in red.
	sizes = new ResizeObserver(function(entries) {
		const changed = new Set();
		entries.forEach(function(entry) {
			const width = Math.round(entry.contentRect.width),
				bar = entry.target.closest(".tc-titlebar");
			if(bar && widths.get(entry.target) !== width) {
				widths.set(entry.target, width);
				changed.add(bar);
			}
		});
		later(changed);
	});
	// Before the page is painted: a tiddler that opens never shows its title at another size
	new MutationObserver(function(records) {
		const bars = new Set();
		records.forEach((record) => record.addedNodes.forEach(function(node) {
			if(node.nodeType === 1 && (node.matches(".tc-tiddler-frame, .tc-tiddler-title, .tc-titlebar") || node.querySelector(".tc-titlebar"))) {
				observe(node.parentNode || node).forEach((bar) => (node.contains(bar) || bar.contains(node)) && bars.add(bar));
			}
		}));
		if(bars.size) {
			fit(Array.from(bars));
		}
	}).observe(document.body, {childList: true, subtree: true});
	// Another theme, other settings, a font that has just loaded
	new MutationObserver(everything).observe(document.head, {childList: true, subtree: true, characterData: true});
	if(document.fonts && document.fonts.addEventListener) {
		document.fonts.addEventListener("loadingdone", everything);
	}
	fit(observe(document));
};

})();
