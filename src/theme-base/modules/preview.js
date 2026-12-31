/*\
title: $:/plugins/nikorion/theme-base/preview.js
type: application/javascript
module-type: startup
\*/
(function(){
"use strict";

exports.name = "theme-base-preview";
exports.platforms = ["browser"];
exports.after = ["startup"];
exports.before = ["render"]; // the hook below is called at the end of the first render
exports.synchronous = true;

/*
 * The preview of a draft: the line dragged to share the width with the text, and the height of its content, which
 * the stylesheet (styles/preview) reduces as a picture.
 *
 * All of the geometry is in the stylesheet: this module only sets a variable on the root element, the distance of the
 * line from its rest position (positive to the right, 0px at rest). It is kept in one configuration tiddler, written
 * once at the end of a move and deleted at rest; no stylesheet reads that tiddler, so that a move never recomputes the
 * stylesheets of the wiki.
 */
const LINE = ".nk-preview-line",
	SHIFT = "--nk-preview-shift",
	STORE = "$:/config/nikorion/theme-base/preview-shift",
	TEXT_MIN = 360, // px, narrowest text (styles/preview has the same two limits)
	PREVIEW_MIN = 300, // px, narrowest preview, where the theme gives no width
	SAMPLES = 2, // positions of the pointer averaged, one per frame
	LAG = 25, // ms, time constant of the delay behind the pointer
	MAGNET = 10, // px, distance at which the rest position catches the line
	STEP = 16; // px, one press of an arrow key

let root = null, // set at startup: this module is also read by Node, without a document
	wanted = 0, // the shift kept in the wiki
	current = 0, // the shift on display
	drag = null, // {node, pointerId, startX, startShift, raw, samples, range}
	frame = null,
	lastTime = 0;

function widthOf(node) {
	return node.getBoundingClientRect().width;
}

function clamp(value, range) {
	return Math.max(range.min, Math.min(range.max, value));
}

function lineOf(event) {
	return event.target.closest && event.target.closest(LINE);
}

function display(value) {
	current = value;
	root.style.setProperty(SHIFT, value.toFixed(1) + "px");
	root.classList.toggle("nk-preview-shifted", Math.abs(value) >= 1); // for the button that puts the line back
}

/*
 * The limits of the shift, and the width of the preview at rest and now. The stylesheet has limits of its own, for a
 * narrower window: the widths are read, not deduced. null where there is nothing to share.
 */
function measure(node) {
	const editor = node && node.closest(".tc-tiddler-editor"),
		box = editor && editor.querySelector(".nk-preview-box");
	if(!box || getComputedStyle(node).display === "none") {
		return null;
	}
	const width = widthOf(box);
	root.style.setProperty(SHIFT, "0px");
	const rest = widthOf(box),
		given = getComputedStyle(root).getPropertyValue("--nk-preview-width").trim() !== "";
	root.style.setProperty(SHIFT, current.toFixed(1) + "px");
	return {
		min: Math.min(0, Math.round(rest + node.offsetWidth + TEXT_MIN - editor.clientWidth)),
		max: given ? 0 : Math.max(0, Math.round(rest - PREVIEW_MIN)), // narrower than at rest, its lines would get shorter
		width: width,
		rest: rest
	};
}

/* The width of the preview, in pixels */
function updateAria(node) {
	const range = measure(node);
	if(range) {
		node.setAttribute("aria-valuemin", Math.round(range.rest - range.max));
		node.setAttribute("aria-valuemax", Math.round(range.rest - range.min));
		node.setAttribute("aria-valuenow", Math.round(range.width));
	}
}

function stored() {
	return parseFloat($tw.wiki.getTiddlerText(STORE, "0")) || 0;
}

function save() {
	if(wanted === 0) {
		if($tw.wiki.tiddlerExists(STORE)) {
			$tw.wiki.deleteTiddler(STORE);
		}
	} else if(stored() !== wanted) {
		$tw.wiki.addTiddler(new $tw.Tiddler($tw.wiki.getCreationFields(), {title: STORE, text: wanted + "px"}, $tw.wiki.getModificationFields()));
	}
}

/*
 * One frame: the line covers part of the distance to its goal, whatever the refresh rate of the screen. While
 * dragging, the goal is the average of the last positions of the pointer.
 */
function tick(time) {
	const elapsed = Math.max(0, Math.min(50, time - lastTime));
	lastTime = time;
	if(drag) {
		drag.samples.push(drag.raw);
		if(drag.samples.length > SAMPLES) {
			drag.samples.shift();
		}
	}
	const goal = drag ? drag.samples.reduce((sum, x) => sum + x, 0) / drag.samples.length : wanted,
		gap = goal - current;
	if(Math.abs(gap) < 0.3 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		display(goal);
	} else {
		display(current + gap * (1 - Math.exp(-elapsed / LAG)));
	}
	if(drag || current !== wanted) {
		frame = requestAnimationFrame(tick);
	} else {
		frame = null;
		document.querySelectorAll(LINE).forEach(updateAria);
	}
}

function animate() {
	if(frame === null) {
		lastTime = performance.now();
		frame = requestAnimationFrame(tick);
	}
}

function moveTo(value, node) {
	const range = measure(node);
	if(range) {
		wanted = Math.round(clamp(value, range));
		save();
		animate();
	}
}

/* The shift really on display: a narrower window reduces it, in the stylesheet, without forgetting it */
function shown(range) {
	return range.rest - range.width;
}

function endDrag(event) {
	if(!drag || event.pointerId !== drag.pointerId) {
		return;
	}
	wanted = Math.round(event.type === "pointercancel" ? drag.startShift : drag.raw);
	drag.node.classList.remove("nk-preview-line-dragged");
	drag = null;
	root.classList.remove("nk-preview-resizing");
	save();
	animate();
}

/* The listeners are on the document: TiddlyWiki may redraw the line at any time */
function listen() {
	document.addEventListener("pointerdown", function(event) {
		const node = event.button === 0 && lineOf(event),
			range = node && measure(node);
		if(!range) {
			return;
		}
		event.preventDefault();
		node.setPointerCapture(event.pointerId);
		display(shown(range));
		drag = {node: node, pointerId: event.pointerId, startX: event.clientX, startShift: current, raw: current, samples: [current], range: range};
		node.classList.add("nk-preview-line-dragged");
		root.classList.add("nk-preview-resizing");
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
		const node = lineOf(event);
		if(node) {
			moveTo(0, node);
		}
	});
	document.addEventListener("click", function(event) {
		const button = event.target.closest && event.target.closest(".nk-preview-line-reset");
		if(button) {
			const node = button.closest(".tc-tiddler-editor").querySelector(LINE);
			moveTo(0, node);
			if(event.detail === 0) {
				node.focus(); // with the keyboard, the button that had the focus goes away
			}
		}
	});
	document.addEventListener("focusin", function(event) {
		const node = lineOf(event);
		if(node && !drag) {
			updateAria(node);
		}
	});
	// Captured: the editor template has shortcuts of its own on Escape and Enter
	document.addEventListener("keydown", function(event) {
		const node = event.ctrlKey || event.altKey || event.metaKey ? null : lineOf(event),
			step = event.shiftKey ? STEP * 4 : STEP,
			range = node && measure(node);
		if(!range) {
			return;
		}
		if(event.key === "ArrowLeft") {
			moveTo(shown(range) - step, node);
		} else if(event.key === "ArrowRight") {
			moveTo(shown(range) + step, node);
		} else if(event.key === "Enter" || event.key === "Escape") {
			moveTo(0, node);
		} else {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
	}, true);
	// Shift changed elsewhere (import, another browser on the same server)
	$tw.wiki.addEventListener("change", function(changes) {
		if(changes[STORE] && !drag && stored() !== wanted) {
			wanted = Math.round(stored());
			animate();
		}
	});
}

/*
 * The full height of the content of each preview, for the stylesheet to take off what the reduction leaves empty.
 * Written in the next frame, never by the observer itself: a page that gets shorter would change sizes already
 * reported, an error that TiddlyWiki shows in red.
 */
function followHeights() {
	const seen = new WeakSet(),
		observer = new ResizeObserver(function(entries) {
			const heights = entries.map((entry) => [entry.target, entry.target.offsetHeight]);
			requestAnimationFrame(() => heights.forEach(([node, height]) => node.style.setProperty("--nk-preview-height", height + "px")));
		});
	$tw.hooks.addHook("th-page-refreshed", function() {
		document.querySelectorAll(".nk-preview-room > .tc-tiddler-preview-preview").forEach(function(node) {
			if(!seen.has(node)) {
				seen.add(node);
				node.style.setProperty("--nk-preview-height", node.offsetHeight + "px"); // before it is first shown
				observer.observe(node);
			}
		});
	});
}

exports.startup = function() {
	root = document.documentElement;
	wanted = Math.round(stored());
	display(wanted);
	listen();
	followHeights();
};

})();
