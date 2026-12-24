/*\
title: $:/plugins/nikorion/scroll-layout/splitter.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "scroll-layout-splitter";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

/*
 * The line between the story river and the sidebar, dragged to share the width between them.
 *
 * All of the geometry is in the stylesheet, relative to the metrics of the theme: this module only
 * sets --nk-scroll-layout-shift on the root element, the distance between the line and its rest
 * position (positive to the right, 0px at rest). So the rest position is always that of the theme,
 * and going back to it is setting the shift to 0. The shift is kept in one configuration tiddler,
 * written once at the end of a move and deleted at rest; no stylesheet reads it, so that a move
 * never recomputes the stylesheets of the wiki.
 */
const SHIFT_TITLE = "$:/config/nikorion/scroll-layout/splitter-shift",
	VANILLA = "$:/themes/tiddlywiki/vanilla/", // settings of the widths and of the sidebar layout
	RIVER_MIN = 460, // px, narrowest story river, its margins and its scrollbar included
	SIDEBAR_MIN = 324, // px, narrowest sidebar: the "More" tab, in French, is not cut
	SIDEBAR_SHARE = 0.5, // of the window, widest sidebar
	SAMPLES = 2, // positions of the pointer averaged, one per frame
	LAG = 25, // ms, time constant of the delay behind the pointer
	MAGNET = 10, // px, distance at which the rest position catches the line
	STEP = 16; // px, one press of an arrow key

let wanted = 0, // shift asked for (kept in the wiki)
	current = 0, // shift displayed
	frame = null,
	lastTime = 0,
	drag = null; // {pointerId, startX, startShift, raw, samples}

let root = null; // set at startup: this module is also read by Node, without a document

function query(selector) {
	return document.querySelector(selector);
}

function reducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
 * Limits of the shift, from the widths on display: the same calculation for the two sidebar layouts of Vanilla.
 */
function limits() {
	const river = query(".tc-story-river"),
		sidebar = query(".tc-sidebar-scrollable");
	if(!river || !sidebar || getComputedStyle(sidebar).position !== "fixed") {
		return {min: 0, max: 0};
	}
	const riverWidth = river.getBoundingClientRect().width,
		sidebarWidth = sidebar.getBoundingClientRect().width,
		sidebarMax = root.clientWidth * SIDEBAR_SHARE;
	// The rest position always stays within reach, even where the theme itself goes past a limit
	return {
		min: Math.min(0, Math.round(current - Math.min(riverWidth - RIVER_MIN, sidebarMax - sidebarWidth))),
		max: Math.max(0, Math.round(current + (sidebarWidth - SIDEBAR_MIN)))
	};
}

function clamp(value, range) {
	return Math.max(range.min, Math.min(range.max, value));
}

function display(value) {
	current = value;
	root.style.setProperty("--nk-scroll-layout-shift", value.toFixed(1) + "px");
	root.classList.toggle("nk-scroll-layout-shifted", Math.abs(value) >= 0.5 || wanted !== 0);
}

function updateAria() {
	const splitter = query(".nk-scroll-layout-splitter"),
		sidebar = query(".tc-sidebar-scrollable");
	if(splitter && sidebar) {
		const range = limits(),
			width = sidebar.getBoundingClientRect().width;
		// Width of the sidebar, in pixels
		splitter.setAttribute("aria-valuemin", Math.round(width - (range.max - current)));
		splitter.setAttribute("aria-valuemax", Math.round(width + (current - range.min)));
		splitter.setAttribute("aria-valuenow", Math.round(width));
	}
}

function save() {
	const text = $tw.wiki.getTiddlerText(SHIFT_TITLE, "");
	if(wanted === 0) {
		if($tw.wiki.tiddlerExists(SHIFT_TITLE)) {
			$tw.wiki.deleteTiddler(SHIFT_TITLE);
		}
	} else if(text !== wanted + "px") {
		$tw.wiki.addTiddler(new $tw.Tiddler($tw.wiki.getCreationFields(), {title: SHIFT_TITLE, text: wanted + "px"}, $tw.wiki.getModificationFields()));
	}
}

/*
 * One frame: the line covers part of the distance to its goal, whatever the refresh rate of the
 * screen. While dragging, the goal is the average of the last positions of the pointer.
 */
function tick(time) {
	const elapsed = Math.min(50, time - lastTime);
	lastTime = time;
	if(drag) {
		drag.samples.push(drag.raw);
		if(drag.samples.length > SAMPLES) {
			drag.samples.shift();
		}
	}
	const goal = drag ? drag.samples.reduce((sum, x) => sum + x, 0) / drag.samples.length : wanted,
		gap = goal - current;
	if(Math.abs(gap) < 0.3 || reducedMotion()) {
		display(goal);
	} else {
		display(current + gap * (1 - Math.exp(-elapsed / LAG)));
	}
	if(drag || current !== wanted) {
		frame = requestAnimationFrame(tick);
	} else {
		frame = null;
		updateAria();
	}
}

function animate() {
	if(frame === null) {
		lastTime = performance.now();
		frame = requestAnimationFrame(tick);
	}
}

function moveTo(value) {
	wanted = Math.round(clamp(value, limits()));
	save();
	animate();
}

function endDrag(event) {
	if(!drag || event.pointerId !== drag.pointerId) {
		return;
	}
	const target = event.type === "pointercancel" ? drag.startShift : drag.raw;
	drag = null;
	root.classList.remove("nk-scroll-layout-resizing");
	moveTo(target);
}

/*
 * The listeners are on the document: TiddlyWiki may redraw the line at any time.
 */
function listen() {
	document.addEventListener("pointerdown", function(event) {
		const splitter = event.target.closest && event.target.closest(".nk-scroll-layout-splitter");
		if(!splitter || event.button !== 0) {
			return;
		}
		event.preventDefault();
		splitter.setPointerCapture(event.pointerId);
		drag = {pointerId: event.pointerId, startX: event.clientX, startShift: current, raw: current, samples: [current], range: limits()};
		root.classList.add("nk-scroll-layout-resizing");
		animate();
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
		if(event.target.closest && event.target.closest(".nk-scroll-layout-splitter")) {
			moveTo(0);
		}
	});
	document.addEventListener("click", function(event) {
		if(event.target.closest && event.target.closest(".nk-scroll-layout-splitter-reset")) {
			const splitter = query(".nk-scroll-layout-splitter");
			moveTo(0);
			// The button disappears: with the keyboard, the focus goes to the line
			if(splitter && event.detail === 0) {
				splitter.focus({preventScroll: true});
			}
		}
	});
	document.addEventListener("keydown", function(event) {
		if(!event.target.classList || !event.target.classList.contains("nk-scroll-layout-splitter") || event.ctrlKey || event.altKey || event.metaKey) {
			return;
		}
		const step = event.shiftKey ? STEP * 4 : STEP;
		if(event.key === "ArrowLeft") {
			moveTo(wanted - step);
		} else if(event.key === "ArrowRight") {
			moveTo(wanted + step);
		} else if(event.key === "Enter" || event.key === "Escape") {
			moveTo(0);
		} else {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
	});
	window.addEventListener("resize", fit);
	// Shift changed elsewhere (import, another browser on the same server)
	$tw.wiki.addEventListener("change", function(changes) {
		if(changes[SHIFT_TITLE] && !drag && stored() !== wanted) {
			wanted = Math.round(clamp(stored(), limits()));
			animate();
		}
		// Sidebar layout or width of the theme, sidebar shown again, other theme: once the page is redrawn
		if(Object.keys(changes).some((title) => title.startsWith(VANILLA) || title === "$:/state/sidebar" || title === "$:/theme" || title === "$:/layout")) {
			requestAnimationFrame(() => requestAnimationFrame(fit));
		}
	});
}

/*
 * A narrower window may leave no room for the shift asked for: it is reduced on display, not forgotten.
 */
function fit() {
	if(!drag) {
		display(clamp(stored(), limits()));
		wanted = Math.round(current);
		updateAria();
	}
}

function stored() {
	return parseFloat($tw.wiki.getTiddlerText(SHIFT_TITLE, "0")) || 0;
}

exports.startup = function() {
	root = document.documentElement;
	listen();
	wanted = Math.round(stored());
	display(wanted);
	// Once the page is drawn, within the limits of the window
	requestAnimationFrame(() => requestAnimationFrame(fit));
};

})();
