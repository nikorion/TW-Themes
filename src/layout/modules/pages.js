/*\
title: $:/plugins/nikorion/layout/pages.js
type: application/javascript
module-type: library
\*/
(function(){
"use strict";

/*
 * Two tiddlers side by side: whether there is room for them, and the classes that the stylesheets read
 * (styles/pages.css, and the theme for its margins). Called by splitter.js, which shares the widths, each time they may change.
 *
 * The theme gives the width of a sheet of prose with the margins it has in this mode, --nk-page-width, registered as a
 * length. Without it, no mode and no button.
 */
exports.SETTING = "$:/config/nikorion/layout/pages"; // "2", or no tiddler
const ABLE = "nk-layout-room-for-two",
	ACTIVE = "nk-layout-two-pages";

/* Width of two sheets and the gap between them, 0 when the theme gives none */
function widthOfTwo() {
	const style = getComputedStyle(document.documentElement),
		sheet = parseFloat(style.getPropertyValue("--nk-page-width")) || 0;
	return sheet && Math.ceil(2 * sheet + (parseFloat(style.getPropertyValue("--nk-layout-page-gap")) || 0));
}

/*
 * The room asked for is the one with the line of the sidebar at rest: a sidebar made wider gives way (riverRoom in
 * splitter.js), so the button stays in place whatever its width. In the zoomin story view, one tiddler shows at a time.
 * roomAtRest: width for the tiddlers with the line at rest, null on a narrow window.
 */
exports.update = function(roomAtRest) {
	const root = document.documentElement,
		two = widthOfTwo(),
		able = !!two && roomAtRest !== null && two <= roomAtRest && $tw.wiki.getTiddlerText("$:/view") !== "zoomin";
	root.classList.toggle(ABLE, able);
	root.classList.toggle(ACTIVE, able && $tw.wiki.getTiddlerText(exports.SETTING) === "2");
};

/* Width that the tiddlers need in this mode, 0 out of it */
exports.needed = function() {
	return document.documentElement.classList.contains(ACTIVE) ? widthOfTwo() : 0;
};

})();
