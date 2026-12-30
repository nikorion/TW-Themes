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
 * length. Without it, no mode and no button. In a narrower window, the inner margins of the sheets give way: the theme
 * says how much a sheet can give up, --nk-page-give, and takes from each margin the length --nk-layout-page-lack.
 */
exports.SETTING = "$:/config/nikorion/layout/pages"; // "2", or no tiddler
const ABLE = "nk-layout-room-for-two",
	ACTIVE = "nk-layout-two-pages",
	LACK = "--nk-layout-page-lack";

let width = 0; // px that the tiddlers need in this mode, in this window, 0 out of it

/* Width of two sheets and the gap between them, 0 when the theme gives none, and what they can give up */
function widthsOfTwo() {
	const style = getComputedStyle(document.documentElement),
		length = (property) => parseFloat(style.getPropertyValue(property)) || 0,
		sheet = length("--nk-page-width");
	return {full: sheet && Math.ceil(2 * sheet + length("--nk-layout-page-gap")), give: 2 * length("--nk-page-give")};
}

/*
 * The room asked for is the one with the line of the sidebar at rest: a sidebar made wider gives way (riverRoom in
 * splitter.js) before the margins do, so the button stays in place whatever its width. In the zoomin story view, one tiddler shows at a time.
 * roomAtRest: width for the tiddlers with the line at rest, null on a narrow window.
 */
exports.update = function(roomAtRest) {
	const root = document.documentElement,
		two = widthsOfTwo(),
		lack = Math.max(0, two.full - roomAtRest),
		able = !!two.full && roomAtRest !== null && lack <= two.give && $tw.wiki.getTiddlerText("$:/view") !== "zoomin";
	root.classList.toggle(ABLE, able);
	const active = able && $tw.wiki.getTiddlerText(exports.SETTING) === "2";
	root.classList.toggle(ACTIVE, active);
	width = active ? two.full - lack : 0;
	if(active && lack) {
		// Rounded up: two sheets a hair too wide would no longer share their row
		root.style.setProperty(LACK, Math.min(two.give / 4, Math.ceil(lack / 4 * 10) / 10) + "px");
	} else {
		root.style.removeProperty(LACK);
	}
};

/* Width that the tiddlers need in this mode, 0 out of it */
exports.needed = function() {
	return width;
};

})();
