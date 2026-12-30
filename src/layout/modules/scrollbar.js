/*\
title: $:/plugins/nikorion/layout/scrollbar.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "layout-scrollbar";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.synchronous = true;

/*
 * The scrollbars of the story river and of the tabs of the sidebar, drawn by the plugin (layout.tid,
 * styles/scrollbar.css) so that they are the same in every browser: Firefox gives no way to put
 * arrows at the ends of its own, nor to set its place, its width or its colour under the pointer.
 * The two zones are still scrolled by the browser (wheel, keyboard, touch): this module only shows
 * where they are, and moves them from the bar. That of the river gives its place to the overview of the
 * story where there is one (overview.js). Hidden from screen readers, like the scrollbar of a
 * browser. Nothing runs while nothing moves.
 */
const ZONES = {river: ".tc-story-river", tabs: ".tc-tab-content.tc-sidebar-tabs-main"},
	PANEL = ".tc-sidebar-scrollable",
	SEARCH = ".tc-sidebar-search .tc-search",
	RESULTS_ROOM = "--nk-layout-results-room", // read by styles.tid
	RESULTS_GAP = 8, // px, above and under the list of results
	BAR = "nk-layout-bar", // class, and prefix of the others
	THUMB_MIN = 40, // px
	ARROW_STEP = 90, // px, one press on an arrow
	REPEAT_DELAY = 350, // ms before a held press repeats
	REPEAT_SPEED = 0.9, // px per ms while an arrow is held
	PAGE_SHARE = 0.9, // of the height of the zone, one press beside the thumb
	GLIDE = 45, // ms, time constant of a gentle move
	observers = {}; // by zone: {observer, nodes}

let drag = null, // {pointerId, bar, zone, startY, startScroll}
	held = null, // {timer, frame}, an arrow held down
	gliding = null, // {zone, position, goal, last, frame}, a gentle move
	pending = false;

function nameOf(bar) {
	return bar.classList.contains(BAR + "-tabs") ? "tabs" : "river";
}

/* The bar an event comes from, and the zone it scrolls */
function barOf(event) {
	return event.target.closest ? event.target.closest("." + BAR) : null;
}

function zoneOf(bar) {
	return document.querySelector(ZONES[nameOf(bar)]);
}

/* Height of the thumb, distance it can travel, distance the zone can scroll */
function geometry(bar, zone) {
	const room = bar.querySelector("." + BAR + "-track").clientHeight,
		thumb = Math.min(room, Math.max(THUMB_MIN, Math.round(room * zone.clientHeight / zone.scrollHeight)));
	return {thumb: thumb, travel: Math.max(1, room - thumb), max: zone.scrollHeight - zone.clientHeight};
}

function drawBar(bar) {
	const name = nameOf(bar),
		zone = zoneOf(bar);
	if(!zone || !zone.clientHeight) {
		bar.classList.add(BAR + "-idle");
		return;
	}
	watch(name, zone);
	// The place of the bar of the river is in the stylesheet; the tabs move with what stands above them
	if(name === "tabs") {
		const rect = zone.getBoundingClientRect(),
			panel = zone.closest(PANEL) || zone;
		bar.style.top = (rect.top + zone.clientTop) + "px";
		bar.style.height = zone.clientHeight + "px";
		bar.style.left = (panel.getBoundingClientRect().right - bar.offsetWidth) + "px";
	}
	const g = geometry(bar, zone),
		thumb = bar.querySelector("." + BAR + "-thumb");
	bar.classList.toggle(BAR + "-idle", g.max < 1);
	thumb.style.height = g.thumb + "px";
	thumb.style.transform = "translateY(" + (g.max < 1 ? 0 : g.travel * Math.min(1, zone.scrollTop / g.max)).toFixed(1) + "px)";
}

/* The sidebar does not scroll as a whole: the list of results, laid over the tabs, would be cut at the bottom.
   Its height at most is the room left under the search field, which depends on what stands above. */
function fitResults() {
	const search = document.querySelector(SEARCH),
		head = search && search.closest(".tc-sidebar-header");
	if(head) {
		const room = Math.floor(head.getBoundingClientRect().bottom - search.getBoundingClientRect().bottom - RESULTS_GAP);
		document.documentElement.style.setProperty(RESULTS_ROOM, Math.max(0, room) + "px");
	}
}

/* At most one drawing per frame */
function redraw() {
	if(!pending) {
		pending = true;
		requestAnimationFrame(function() {
			pending = false;
			document.querySelectorAll("." + BAR).forEach(drawBar);
			fitResults();
		});
	}
}

/* The sizes of the zone and of its content are followed; TiddlyWiki may replace both at any time */
function watch(name, zone) {
	const nodes = [zone].concat(Array.from(zone.children)),
		known = observers[name];
	if(typeof ResizeObserver === "undefined" ||
		(known && known.nodes.length === nodes.length && known.nodes.every((node, index) => node === nodes[index]))) {
		return;
	}
	if(known) {
		known.observer.disconnect();
	}
	const observer = new ResizeObserver(redraw);
	nodes.forEach((node) => observer.observe(node));
	observers[name] = {observer: observer, nodes: nodes};
}

/* Hands the scrolling back to the user: ends a gentle move, or that of startup.js towards a tiddler */
function takeOver(zone) {
	if(gliding) {
		cancelAnimationFrame(gliding.frame);
		gliding = null;
	}
	if(zone._slActiveScroll) {
		zone._slActiveScroll.cancelled = true;
		zone._slActiveScroll = null;
	}
}

/* A gentle move, computed here: that of the browsers does not last the same in each. Several in a row add up. */
function glide(zone, distance) {
	const max = zone.scrollHeight - zone.clientHeight,
		from = gliding && gliding.zone === zone ? gliding.goal : zone.scrollTop,
		goal = Math.max(0, Math.min(max, from + distance));
	takeOver(zone);
	if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		zone.scrollTop = goal;
		return;
	}
	const move = {zone: zone, position: zone.scrollTop, goal: goal, last: performance.now(), frame: 0},
		step = function(time) {
			const elapsed = Math.max(0, Math.min(50, time - move.last)),
				gap = move.goal - move.position;
			move.last = time;
			move.position = Math.abs(gap) < 0.5 ? move.goal : move.position + gap * (1 - Math.exp(-elapsed / GLIDE));
			zone.scrollTop = move.position;
			if(move.position === move.goal) {
				gliding = null;
			} else {
				move.frame = requestAnimationFrame(step);
			}
		};
	gliding = move;
	move.frame = requestAnimationFrame(step);
}

function pressArrow(zone, direction) {
	glide(zone, direction * ARROW_STEP);
	held = {frame: 0, timer: setTimeout(function() {
		takeOver(zone);
		let last = performance.now();
		const step = function(time) {
			zone.scrollTop += direction * REPEAT_SPEED * Math.max(0, Math.min(50, time - last));
			last = time;
			held.frame = requestAnimationFrame(step);
		};
		held.frame = requestAnimationFrame(step);
	}, REPEAT_DELAY)};
}

function release() {
	if(held) {
		clearTimeout(held.timer);
		cancelAnimationFrame(held.frame);
		held = null;
	}
	if(drag) {
		drag.bar.classList.remove(BAR + "-dragging");
		drag = null;
	}
}

/* The tabs, for the wheel over what stands above them in the sidebar; not over a menu, nor over
   anything that scrolls by itself (the tabs themselves, the whole sidebar on a narrow window) */
function zoneUnder(target) {
	const panel = target.closest && target.closest(PANEL);
	if(!panel || target.closest(".tc-drop-down, .tc-block-dropdown")) {
		return null;
	}
	for(let node = target; node; node = node === panel ? null : node.parentElement) {
		if(node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
			return null;
		}
	}
	return panel.querySelector(ZONES.tabs);
}

/* The listeners are on the document: TiddlyWiki may redraw the bars at any time */
function listen() {
	document.addEventListener("pointerdown", function(event) {
		const bar = barOf(event),
			zone = bar && zoneOf(bar);
		if(!zone || event.button !== 0) {
			return;
		}
		event.preventDefault();
		bar.setPointerCapture(event.pointerId);
		const arrow = event.target.closest("." + BAR + "-arrow"),
			thumb = bar.querySelector("." + BAR + "-thumb").getBoundingClientRect();
		if(arrow) {
			pressArrow(zone, arrow.classList.contains(BAR + "-up") ? -1 : 1);
		} else if(event.clientY >= thumb.top && event.clientY <= thumb.bottom) {
			takeOver(zone);
			drag = {pointerId: event.pointerId, bar: bar, zone: zone, startY: event.clientY, startScroll: zone.scrollTop};
			bar.classList.add(BAR + "-dragging");
		} else {
			glide(zone, (event.clientY < thumb.top ? -1 : 1) * zone.clientHeight * PAGE_SHARE);
		}
	});
	document.addEventListener("pointermove", function(event) {
		if(drag && event.pointerId === drag.pointerId) {
			const g = geometry(drag.bar, drag.zone);
			drag.zone.scrollTop = drag.startScroll + (event.clientY - drag.startY) * g.max / g.travel;
		}
	});
	document.addEventListener("pointerup", release);
	document.addEventListener("pointercancel", release);
	// The wheel over a bar or the overview scrolls its zone, as over a scrollbar of the browser; over the head of the sidebar, its tabs
	document.addEventListener("wheel", function(event) {
		const bar = barOf(event) || (event.target.closest && event.target.closest(".nk-layout-overview")),
			zone = event.ctrlKey ? null : bar ? zoneOf(bar) : zoneUnder(event.target);
		if(zone) {
			glide(zone, event.deltaY * (event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? zone.clientHeight : 1));
		} else if(gliding) {
			takeOver(gliding.zone);
		}
	}, {passive: true});
	document.addEventListener("scroll", function(event) {
		if(event.target.matches && event.target.matches(ZONES.river + "," + ZONES.tabs)) {
			redraw();
		}
	}, {capture: true, passive: true});
	window.addEventListener("resize", redraw);
	$tw.wiki.addEventListener("change", redraw);
}

exports.startup = function() {
	listen();
	redraw();
};

})();
