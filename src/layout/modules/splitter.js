/*\
title: $:/plugins/nikorion/layout/splitter.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "layout-splitter";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

/*
 * The two lines dragged to share a width: between the sidebar and the story river, and between the
 * text and the preview of a draft.
 *
 * All of the geometry is in the stylesheet, relative to the metrics of the theme: this module only
 * sets a variable on the root element for each line, the distance from its rest position (positive to
 * the right, 0px at rest). So the rest position is always that of the theme, and going back to it is
 * setting the shift to 0. The shift is kept in one configuration tiddler, written once at the end of
 * a move and deleted at rest; no stylesheet reads it, so that a move never recomputes the
 * stylesheets of the wiki.
 */
const pages = require("$:/plugins/nikorion/layout/pages.js"),
	VANILLA = "$:/themes/tiddlywiki/vanilla/", // settings of the widths
	RIVER_MIN = 460, // px, narrowest story river, its margins included, where the theme sets no length of line
	SIDEBAR_MIN = 260, // px, narrowest sidebar
	SIDEBAR_SHARE = 0.5, // of the window, widest sidebar
	TEXT_MIN = 360, // px, narrowest text beside its preview (styles/editor.css has the same two limits)
	PREVIEW_MIN = 300, // px, narrowest preview
	SAMPLES = 2, // positions of the pointer averaged, one per frame
	LAG = 25, // ms, time constant of the delay behind the pointer
	MAGNET = 10, // px, distance at which the rest position catches the line
	STEP = 16; // px, one press of an arrow key

let root = null, // set at startup: this module is also read by Node, without a document
	natural = null, // {frames, widths}, the widths that the tables of the open tiddlers want (tableWidths)
	drag = null; // {line, pointerId, startX, startShift, raw, samples, range}

function query(selector) {
	return document.querySelector(selector);
}

function widthOf(node) {
	return node.getBoundingClientRect().width;
}

/* The value of a length, 0 without one */
function lengthOf(style, property) {
	return parseFloat(style.getPropertyValue(property)) || 0;
}

/* Inner margins and borders of an element, both sides */
function around(node) {
	const style = getComputedStyle(node);
	return ["padding-left", "padding-right", "border-left-width", "border-right-width"].reduce((sum, side) => sum + lengthOf(style, side), 0);
}

/*
 * The widths that the open tiddlers need for each of their tables to keep its rows on one line, as far as it can, and their blocks
 * of code too: the table with all the room it wants, and the margins of what holds it. One layout of the page, so kept until
 * something changes, other tiddlers included (one that closes stays in the page for a moment). Not the control panel nor the tabs, nor a table as wide as its tiddler: they take whatever room there is.
 */
function tableWidths(river) {
	const frames = Array.from(river.querySelectorAll(".tc-tiddler-view-frame"));
	if(!natural || natural.frames.length !== frames.length || natural.frames.some((frame, index) => frame !== frames[index])) {
		const tables = Array.from(river.querySelectorAll(".tc-tiddler-view-frame .tc-tiddler-body :is(table:not(.tc-max-width, .tc-max-width-80, .w-100), .nk-code, pre:not(.nk-code pre))"))
				.filter((table) => !table.parentElement.closest("table, .tc-control-panel, .tc-tab-set")),
			scrolled = river.scrollTop;
		river.classList.add("nk-layout-measuring"); // styles/splitter.css
		natural = {frames: frames, widths: tables.map(function(table) {
			let width = widthOf(table);
			for(let node = table.parentElement; node && node !== river; node = node.parentElement) {
				width += around(node);
				if(node.classList.contains("tc-tiddler-frame")) {
					break;
				}
			}
			return width;
		})};
		river.classList.remove("nk-layout-measuring");
		// The story was shorter for a moment, which may have moved it
		if(river.scrollTop !== scrolled) {
			river.scrollTop = scrolled;
		}
	}
	return natural.widths;
}

/* Width of the river once the draft is closed: while one is open, the overview leaves its room */
function riverWidth(river) {
	const end = root.clientWidth - river.getBoundingClientRect().right;
	return widthOf(river) - Math.max(0, lengthOf(getComputedStyle(root), "--nk-layout-overview") - end);
}

/*
 * The room that the river can give: down to a sheet of prose with its lines whole (--nk-line-length, the nikorion
 * themes), to two side by side in this mode (pages.js), and to the widest table of the open tiddlers, so that nothing wraps. A table that already lacks room with the
 * line at rest does not count: it would forbid any move. As when reading: while a draft is open the overview
 * leaves its room, which it takes back when the draft is closed.
 */
function riverRoom(river, shift) {
	const page = getComputedStyle(root),
		length = lengthOf(page, "--nk-line-length"),
		frame = river.querySelector(".tc-tiddler-frame"),
		room = riverWidth(river);
	if(!length || !frame) {
		return room - RIVER_MIN;
	}
	const margins = around(river),
		atRest = room + shift - margins,
		tables = tableWidths(river).filter((width) => width <= atRest);
	return room - Math.ceil(margins + Math.max(length + around(frame), pages.needed(), ...tables));
}

function reducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clamp(value, range) {
	return Math.max(range.min, Math.min(range.max, value));
}

/*
 * wanted: the shift asked for, kept in the wiki; current: the shift on display.
 * measure(line, node) gives the limits of the shift and the width shared, from the widths on display;
 * null where there is nothing to share.
 */
const sidebarLine = {
		selector: ".nk-layout-splitter",
		variable: "--nk-layout-shift",
		title: "$:/config/nikorion/layout/sidebar-shift",
		moved: "nk-layout-shifted", // class on the root element, for the button that puts the line back
		wanted: 0, current: 0, frame: null, lastTime: 0,
		measure(line) {
			const river = query(".tc-story-river"),
				sidebar = query(".tc-sidebar-scrollable");
			if(!river || !sidebar || getComputedStyle(sidebar).position !== "fixed") {
				return null;
			}
			const width = widthOf(sidebar);
			// The rest position always stays within reach, even where the theme itself goes past a limit
			return {
				min: Math.min(0, Math.round(line.current - (width - SIDEBAR_MIN))),
				max: Math.max(0, Math.round(line.current + Math.min(riverRoom(river, line.current), root.clientWidth * SIDEBAR_SHARE - width))),
				width: width,
				grows: 1 // the sidebar widens as the line goes to the right
			};
		}
	},
	editorLine = {
		selector: ".nk-layout-editor-line",
		variable: "--nk-layout-editor-shift",
		title: "$:/config/nikorion/layout/editor-shift",
		wanted: 0, current: 0, frame: null, lastTime: 0,
		measure(line, node) {
			const handle = node || query(line.selector),
				editor = handle && handle.closest(".tc-tiddler-editor"),
				preview = editor && editor.querySelector(".tc-tiddler-preview-preview");
			if(!preview) {
				return null;
			}
			// The stylesheet has limits of its own, for a narrower window: the width at rest is read, not deduced
			const width = widthOf(preview);
			root.style.setProperty(line.variable, "0px");
			const rest = widthOf(preview);
			root.style.setProperty(line.variable, line.current.toFixed(1) + "px");
			return {
				min: Math.min(0, Math.round(rest + handle.offsetWidth + TEXT_MIN - editor.clientWidth)),
				max: Math.max(0, Math.round(rest - PREVIEW_MIN)),
				width: width,
				shown: rest - width, // the shift really on display
				grows: -1
			};
		}
	},
	LINES = [sidebarLine, editorLine];

/* The line under an event, and its element */
function lineOf(event) {
	for(const line of LINES) {
		const node = event.target.closest && event.target.closest(line.selector);
		if(node) {
			return {line: line, node: node};
		}
	}
	return null;
}

function display(line, value) {
	line.current = value;
	root.style.setProperty(line.variable, value.toFixed(1) + "px");
	if(line.moved) {
		root.classList.toggle(line.moved, Math.abs(value) >= 0.5 || line.wanted !== 0);
	}
}

/* Width shared by the line, in pixels: that of the sidebar, that of the preview */
function updateAria(line, node) {
	const splitter = node || query(line.selector),
		range = splitter && line.measure(line, splitter);
	if(range) {
		const shift = range.shown === undefined ? line.current : range.shown,
			ends = [range.width + (range.min - shift) * range.grows, range.width + (range.max - shift) * range.grows];
		splitter.setAttribute("aria-valuemin", Math.round(Math.min(...ends)));
		splitter.setAttribute("aria-valuemax", Math.round(Math.max(...ends)));
		splitter.setAttribute("aria-valuenow", Math.round(range.width));
	}
}

function stored(line) {
	return parseFloat($tw.wiki.getTiddlerText(line.title, "0")) || 0;
}

function save(line) {
	if(line.wanted === 0) {
		if($tw.wiki.tiddlerExists(line.title)) {
			$tw.wiki.deleteTiddler(line.title);
		}
	} else if(stored(line) !== line.wanted) {
		$tw.wiki.addTiddler(new $tw.Tiddler($tw.wiki.getCreationFields(), {title: line.title, text: line.wanted + "px"}, $tw.wiki.getModificationFields()));
	}
}

/*
 * One frame: the line covers part of the distance to its goal, whatever the refresh rate of the
 * screen. While dragging, the goal is the average of the last positions of the pointer.
 */
function tick(line, time) {
	const elapsed = Math.max(0, Math.min(50, time - line.lastTime)),
		dragged = drag && drag.line === line;
	line.lastTime = time;
	if(dragged) {
		drag.samples.push(drag.raw);
		if(drag.samples.length > SAMPLES) {
			drag.samples.shift();
		}
	}
	const goal = dragged ? drag.samples.reduce((sum, x) => sum + x, 0) / drag.samples.length : line.wanted,
		gap = goal - line.current;
	if(Math.abs(gap) < 0.3 || reducedMotion()) {
		display(line, goal);
	} else {
		display(line, line.current + gap * (1 - Math.exp(-elapsed / LAG)));
	}
	if(dragged || line.current !== line.wanted) {
		line.frame = requestAnimationFrame((next) => tick(line, next));
	} else {
		line.frame = null;
		updateAria(line);
	}
}

function animate(line) {
	if(line.frame === null) {
		line.lastTime = performance.now();
		line.frame = requestAnimationFrame((time) => tick(line, time));
	}
}

function moveTo(line, value, node) {
	const range = line.measure(line, node);
	line.wanted = range ? Math.round(clamp(value, range)) : 0;
	save(line);
	animate(line);
}

function endDrag(event) {
	if(!drag || event.pointerId !== drag.pointerId) {
		return;
	}
	const line = drag.line,
		target = event.type === "pointercancel" ? drag.startShift : drag.raw;
	drag.node.classList.remove("nk-layout-dragged");
	line.wanted = Math.round(target);
	drag = null;
	root.classList.remove("nk-layout-resizing");
	save(line);
	animate(line);
}

/*
 * The listeners are on the document: TiddlyWiki may redraw the lines at any time.
 */
function listen() {
	document.addEventListener("pointerdown", function(event) {
		const found = event.button === 0 && lineOf(event),
			range = found && found.line.measure(found.line, found.node);
		if(!range) {
			return;
		}
		event.preventDefault();
		found.node.setPointerCapture(event.pointerId);
		if(range.shown !== undefined) {
			display(found.line, range.shown);
		}
		const from = found.line.current;
		drag = {line: found.line, node: found.node, pointerId: event.pointerId, startX: event.clientX, startShift: from, raw: from, samples: [from], range: range};
		found.node.classList.add("nk-layout-dragged");
		root.classList.add("nk-layout-resizing");
		animate(found.line);
	});
	document.addEventListener("pointermove", function(event) {
		if(drag && event.pointerId === drag.pointerId) {
			const raw = clamp(drag.startShift + event.clientX - drag.startX, drag.range);
			drag.raw = Math.abs(raw) < MAGNET ? 0 : raw;
		}
	});
	document.addEventListener("pointerup", endDrag);
	document.addEventListener("pointercancel", endDrag);
	document.addEventListener("dblclick", function(event) {
		const found = lineOf(event);
		if(found) {
			moveTo(found.line, 0, found.node);
		}
	});
	document.addEventListener("click", function(event) {
		if(event.target.closest && event.target.closest(".nk-layout-splitter-reset")) {
			const splitter = query(sidebarLine.selector);
			moveTo(sidebarLine, 0);
			// The button disappears: with the keyboard, the focus goes to the line
			if(splitter && event.detail === 0) {
				splitter.focus({preventScroll: true});
			}
		}
	});
	document.addEventListener("focusin", function(event) {
		const found = lineOf(event);
		if(found && !drag) {
			updateAria(found.line, found.node);
		}
	});
	// Captured: the editor template has shortcuts of its own on Escape and Enter
	document.addEventListener("keydown", function(event) {
		const found = event.ctrlKey || event.altKey || event.metaKey ? null : lineOf(event);
		if(!found) {
			return;
		}
		const step = event.shiftKey ? STEP * 4 : STEP;
		if(event.key === "ArrowLeft") {
			moveTo(found.line, found.line.wanted - step, found.node);
		} else if(event.key === "ArrowRight") {
			moveTo(found.line, found.line.wanted + step, found.node);
		} else if(event.key === "Enter" || event.key === "Escape") {
			moveTo(found.line, 0, found.node);
		} else {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
	}, true);
	window.addEventListener("resize", fit);
	// A passage unfolded, a picture that arrives: other widths
	["toggle", "load"].forEach((type) => document.addEventListener(type, () => { natural = null; }, true));
	// Shift changed elsewhere (import, another browser on the same server)
	$tw.wiki.addEventListener("change", function(changes) {
		if(Object.keys(changes).some((title) => !LINES.some((line) => line.title === title))) {
			natural = null;
		}
		LINES.forEach(function(line) {
			if(changes[line.title] && !drag && stored(line) !== line.wanted) {
				const range = line.measure(line); // that window may have had more room than this one
				line.wanted = Math.round(range ? clamp(stored(line), range) : stored(line));
				animate(line);
			}
		});
		// Width of the theme, sidebar shown again, other theme: once the page is redrawn
		if(Object.keys(changes).some((title) => title.startsWith(VANILLA) || title === "$:/state/sidebar" || title === "$:/view" || title === pages.SETTING || title === "$:/theme" || title === "$:/layout")) {
			requestAnimationFrame(() => requestAnimationFrame(fit));
		}
	});
}

/* One tiddler or two in a row, according to the setting and to the room */
function updatePages() {
	const river = query(".tc-story-river"),
		shift = query(sidebarLine.selector) ? sidebarLine.current : 0, // 0 too when the sidebar is hidden
		wide = river && getComputedStyle(document.body).overflowY === "hidden"; // narrow.css otherwise
	pages.update(wide ? riverWidth(river) + shift - around(river) : null);
}

/*
 * A narrower window may leave no room for the shift asked for: it is reduced on display, not forgotten.
 * The stylesheet does it for the line of the editor.
 */
function fit() {
	if(!drag) {
		updatePages();
		const range = sidebarLine.measure(sidebarLine);
		display(sidebarLine, range ? clamp(stored(sidebarLine), range) : 0);
		sidebarLine.wanted = Math.round(sidebarLine.current);
		updateAria(sidebarLine);
	}
}

exports.startup = function() {
	root = document.documentElement;
	listen();
	LINES.forEach(function(line) {
		line.wanted = Math.round(stored(line));
		display(line, line.wanted);
	});
	// Once the page is drawn, within the limits of the window
	requestAnimationFrame(() => requestAnimationFrame(fit));
};

})();
