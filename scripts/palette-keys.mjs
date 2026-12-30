// The keys of the Vanilla palette, and the role each one takes, for the generated families (Folio:
// scripts/folio-palettes.mjs; Bristol: scripts/bristol-palettes.mjs).

// Roles of the borders and grounds that no theme reads, the same steps in both families: [hue, light, dark]
export const PLAIN_ROLES = {
	"alert-line": ["red", "600", "400"], "message-line": ["blue", "150", "800"], "notification-line": ["blue", "150", "800"],
	"dropzone-bg": ["green", "150", "850"],
	"testcase-1": ["blue", "150", "800"], "testcase-2": ["yellow", "200", "700"], "testcase-3": ["green", "200", "700"],
};

// "role" → <<colour nk-role>>, never a base colour directly (choice of the user, 2026-12-27); "=key" → <<colour key>>;
// anything else is written as it is ("", inherit, transparent).
export const KEYS = {
	"alert-background": "alert-bg", "alert-border": "alert-line", "alert-highlight": "alert-tx", "alert-muted-foreground": "tx-muted-2",
	"background": "bg", "blockquote-bar": "quote-bar",
	// Buttons (styles/controls.tid): a light tint of the accent, the body text, a border in the accent
	// (choice of the user, 2026-12-20, against a solid accent fill, too flashy, and the neutral surface)
	"button-background": "button-bg", "button-foreground": "tx", "button-border": "highlight-link",
	"code-background": "code-bg", "code-border": "code-bg", "code-foreground": "tx",
	"diff-delete-background": "delete-bg", "diff-delete-foreground": "=foreground", "diff-equal-background": "", "diff-equal-foreground": "=foreground",
	"diff-insert-background": "insert-bg", "diff-insert-foreground": "=foreground", "diff-invisible-background": "", "diff-invisible-foreground": "=muted-foreground",
	"dirty-indicator": "danger", "download-background": "download-bg", "download-foreground": "on-accent",
	"dragger-background": "=foreground", "dragger-foreground": "=background",
	// dropdown-border 3:1: in light mode, a menu has the colour of the tiddler it covers
	"dropdown-background": "menu-bg", "dropdown-border": "ui-field", "dropdown-tab-background-selected": "menu-bg", "dropdown-tab-background": "surface",
	"dropzone-background": "dropzone-bg",
	"external-link-background-hover": "inherit", "external-link-background-visited": "inherit", "external-link-background": "inherit",
	"external-link-foreground-hover": "link-ext", "external-link-foreground-visited": "link-visited", "external-link-foreground": "link-ext",
	"footnote-target-background": "footnote-bg", "foreground": "tx",
	"highlight-background": "highlight-bg", "highlight-foreground": "highlight-tx",
	"message-background": "message-bg", "message-border": "message-line", "message-foreground": "info",
	"modal-backdrop": "backdrop", "modal-background": "bg", "modal-border": "ui-2", "modal-footer-background": "inset", "modal-footer-border": "ui", "modal-header-border": "ui",
	"muted-foreground": "tx-muted", "network-activity-foreground": "success",
	"notification-background": "message-bg", "notification-border": "notification-line",
	"page-background": "bg-2", "pre-background": "inset", "pre-border": "ui", "primary": "link",
	"selection-background": "=nk-selection-bg", "selection-foreground": "=nk-selection-tx", "select-tag-background": "=background", "select-tag-foreground": "=foreground",
	"sidebar-button-foreground": "=foreground", "sidebar-controls-foreground-hover": "tx", "sidebar-controls-foreground": "tx-muted-2",
	"sidebar-foreground-shadow": "transparent", "sidebar-foreground": "tx-2", "sidebar-muted-foreground-hover": "tx", "sidebar-muted-foreground": "tx-muted-2",
	"sidebar-tab-background-selected": "=page-background", "sidebar-tab-background": "surface", "sidebar-tab-border-selected": "=tab-border-selected", "sidebar-tab-border": "=tab-border",
	"sidebar-tab-divider": "tab-line", "sidebar-tab-foreground-selected": "", "sidebar-tab-foreground": "=tab-foreground",
	"sidebar-tiddler-link-foreground-hover": "highlight-link", "sidebar-tiddler-link-foreground": "tx-2", "site-title-foreground": "site-title",
	"stability-stable": "success-tx", "stability-experimental": "warning-tx", "stability-deprecated": "danger", "stability-legacy": "info",
	"static-alert-foreground": "tx-muted",
	"tab-background-selected": "bg", "tab-background": "surface", "tab-border-selected": "tab-edge", "tab-border": "tab-edge", "tab-divider": "tab-line",
	"tab-foreground-selected": "=tab-foreground", "tab-foreground": "tx-2",
	"table-border": "ui-2", "table-footer-background": "surface", "table-header-background": "surface-2", // the header stands out more than the total (user, 2026-12-29)
	"tag-background": "tag-bg", "tag-foreground": "tag-tx",
	"testcase-accent-level-1": "testcase-1", "testcase-accent-level-2": "testcase-2", "testcase-accent-level-3": "testcase-3",
	"tiddler-background": "=background", "tiddler-border": "ui-2",
	"tiddler-controls-foreground-hover": "tx", "tiddler-controls-foreground": "icon", "tiddler-controls-foreground-selected": "title",
	"tiddler-editor-background": "field-bg", "tiddler-editor-border-image": "=background", "tiddler-editor-border": "ui-field",
	"tiddler-editor-fields-even": "inset", "tiddler-editor-fields-odd": "bg",
	"tiddler-info-background": "inset", "tiddler-info-border": "ui", "tiddler-info-tab-background": "inset",
	"tiddler-link-background": "=background", "tiddler-link-foreground": "=primary",
	"tiddler-subtitle-foreground": "tx-muted", "tiddler-title-foreground": "site-title",
	"toolbar-new-button": "", "toolbar-options-button": "", "toolbar-save-button": "", "toolbar-info-button": "", "toolbar-edit-button": "",
	"toolbar-close-button": "", "toolbar-delete-button": "", "toolbar-cancel-button": "", "toolbar-done-button": "",
	"untagged-background": "untagged", "very-muted-foreground": "tx-muted",
	"wikilist-background": "surface", "wikilist-item": "=background", "wikilist-info": "=foreground", "wikilist-title": "tx-2",
	"wikilist-title-svg": "=wikilist-title", "wikilist-url": "tx-muted",
	"wikilist-button-open": "success", "wikilist-button-open-hover": "tx", "wikilist-button-reveal": "link", "wikilist-button-reveal-hover": "tx",
	"wikilist-button-remove": "danger", "wikilist-button-remove-hover": "tx",
	"wikilist-toolbar-background": "surface", "wikilist-toolbar-foreground": "tx-2", "wikilist-droplink-dragover": "delete-bg",
	"wikilist-button-background": "surface-2", "wikilist-button-foreground": "tx",
};
