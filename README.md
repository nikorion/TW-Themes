# TW-Themes

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes holds the TiddlyWiki themes of nikorion and the tools to design them. Each theme is a plugin with its sources in `src/<theme>/`. A single dev wiki shows them all: you pick the active theme and its palette there, check its rendering on a Specimen page, and edit it from the browser. A read-only demo shows the same Specimen page with each theme.

The repository has 1 theme for now: Folio.

## Work on the themes

```bash
pnpm install
pnpm dev      # dev wiki with hot reload; the URL (random free port) is printed on start
pnpm build    # dist/TW-<Theme>-Plugin.json for each theme, and the demo in docs/
pnpm palettes # Folio: regenerate palettes/auto.tid, check the keys and the contrasts
pnpm flexoki  # Folio: regenerate the Flexoki 2.0 palettes from scripts/flexoki-palettes.mjs
```

The commands rely on the sibling repository `tw-dev`, which runs the dev server.

## The dev wiki

The dev wiki (`wiki/`) opens on 4 tiddlers:

- *Dashboard* lists the themes with their version, their source folder and their number of palettes. Its buttons select the active theme and its palette.
- *Specimen* shows every part of the interface the theme styles: headings, text, lists, quotes, tables, code, a picture, buttons, form fields, a collapsible block, tabs, a modal window and a notification. It starts with the same buttons as the Dashboard.
- *Edits here become the theme* explains how the browser edits reach the sources (next section).
- *Playground* is the earlier showcase of Folio.

A sun and moon button in the page toolbar switches the active theme between its light and dark palettes. It appears only when the theme has both; a theme with a single palette keeps it. When the theme has several pairs, the button goes to the twin of the current palette: same title, with `light` and `dark` swapped (Flexoki Light 2.0 and Flexoki Dark 2.0, for example).

Activating a theme deletes `$:/palette` rather than setting it. TiddlyWiki registers the shadow tiddlers of the active theme only, so the palettes of another theme do not exist until it is active. Once `$:/palette` is gone, the new theme’s own `$:/palette` shadow applies (*Folio Auto* for Folio), otherwise the one of the core (Vanilla).

## Edits written back into the sources

While `pnpm dev` runs, whatever you create or edit in the browser is written into the sources of a theme and removed from `wiki/tiddlers/`:

- a tiddler that a theme already ships updates its source file;
- a tiddler that several themes ship (the same Vanilla setting, for example) updates the file of the active theme. A tiddler that only inactive themes ship counts as new for the active theme, since the browser only holds the active theme's tiddlers;
- a new tiddler goes to the theme its title belongs to (`$:/themes/nikorion/<theme>/…`), otherwise to the active theme;
- in that theme, a stylesheet goes to `styles/`, an image to `images/`, anything else to `overrides/`.

The tiddlers that were already files of the dev wiki when the server started stay in the wiki, and so do `$:/theme` and `$:/palette`. These 2 hold the choice made in the Dashboard: git ignores them, so each computer keeps its own. The rules are set in the `twDev.writeBack` field of `package.json` and applied by `tw-dev`.

## Add a theme

1. Create `src/<theme>/plugin.info` with the title `$:/themes/nikorion/<theme>` and `"plugin-type": "theme"`.
2. Link `src/<theme>` as `nikorion/<theme>` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, so TiddlyWiki finds the plugin.
3. Add `"nikorion/<theme>"` to the `plugins` of `wiki/tiddlywiki.info`.
4. Title its palettes under the theme title followed by `/` (for example `$:/themes/nikorion/<theme>/palettes/dark`) and tag them `$:/tags/Palette`, so the Dashboard counts them.
5. Give each palette a `color-scheme` field: `light`, `dark`, or `light dark` for a palette that follows the system. The light and dark button needs one `light` and one `dark` palette.

The build then makes `dist/TW-<Theme>-Plugin.json` and adds the theme to the demo without any other change.

## The demo

`pnpm build` writes the demo into `docs/`. It is the dev wiki without the Dashboard, the Playground and the editing tools: it opens on the Specimen page with Folio, and its buttons switch theme and palette. The files of `demo/` set the theme and the opening page and hide the buttons that create or change tiddlers.

## Folio

Folio is a theme made for reading. It builds on the Vanilla theme and works with any palette. It also ships 2 pairs of light and dark palettes, *Folio Light* and *Folio Dark*, then *Flexoki Light 2.0* and *Flexoki Dark 2.0* (Flexoki reworked for contrast), and a *Folio Auto* palette that follows the light or dark setting of the system.

> [!WARNING]
> Folio is experimental: it is being redesigned. Version 0.1.0 merged 2 earlier plugins, PKM Theme and PKM Palette (PKM: personal knowledge management); the palettes are the first part of the redesign.

## How Folio is built

- Vanilla stays loaded as a dependency (`dependents` in `plugin.info`), and nothing of it is copied. So there is nothing to update by hand when TiddlyWiki itself is updated.
- `src/folio/overrides/vanilla-settings.multids` holds the author’s values of the Vanilla settings: fonts, sizes, sidebar width, background image.
- `src/folio/styles/` holds 7 stylesheets, titled `$:/themes/nikorion/folio/styles/*` like the source tree. They hard-code no colour: they read the palette keys as CSS variables (`--tpc-<key>`), and only the keys every palette has (those of the Vanilla palette of the core), so that any palette works.
- A few optional keys of Folio (`nk-hljs-*` for code highlighting, `nk-site-title-shadow`) are not standard: `palettes/fallbacks.tid` gives their value when the current palette lacks them, and `styles/properties.tid` emits them as CSS variables.
- `src/folio/palettes/` holds 5 palettes, and each one gives a value to every Vanilla key. *Folio Light* and *Folio Dark* carry those keys only. *Flexoki Light 2.0* and *Flexoki Dark 2.0* (generated) are built in 3 layers, like the Flexoki palettes of the core: base colours of [Flexoki](https://stephango.com/flexoki), roles (text, muted text, link…), then the Vanilla keys, each layer pointing to the previous one with `<<colour …>>`. Their internal keys (`nk-flexoki-*`) are read by the palette only, never by the stylesheets. *Folio Auto* (`auto.tid`, generated) takes each value from `pick.tid`, which reads the light or dark palette named in `$:/config/nikorion/folio/palette-light` and `palette-dark` (Folio Light and Dark by default, any palette in the settings tab) according to `$:/info/browser/darkmode`; the switch is live when the system setting changes (TiddlyWiki 5.4 or later). It also lists the internal keys of every palette, so that their `<<colour …>>` links still resolve when *Folio Auto* is the current palette. A `$:/palette` tiddler selects *Folio Auto* while Folio is the active theme and the wiki has no `$:/palette` of its own.
- `src/folio/overrides/` holds tiddlers that share the title of a shadow tiddler of the core, the Vanilla theme or a third-party plugin, and so replace it.
- `plugin-priority` 100 makes the plugin register after the core (0), the other themes and all ordinary plugins (1), so its shadow tiddlers always win.

After changing `light.tid`, `dark.tid` or `fallbacks.tid`, run `pnpm palettes`. It writes `auto.tid` again and checks each text colour against its background: a ratio of 7:1 at least for text, as level AAA of the Web Content Accessibility Guidelines requires (WCAG 1.4.6), plus an APCA (Accessible Perceptual Contrast Algorithm) contrast of Lc 74 for body text, links and code, Lc 60 for code comments, and 3:1 for icons. The script needs no dependency.

The Flexoki 2.0 palettes are not edited by hand: change the roles or the keys in `scripts/flexoki-palettes.mjs`, then run `pnpm flexoki` and `pnpm palettes`. For each text role, the script starts from the Flexoki step and moves one step at a time towards more contrast, until every pair the role belongs to reaches its threshold.

## Install Folio

From the sources, link `src/folio` as `nikorion/folio` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, then list `"nikorion/folio"` in the `plugins` of the wiki’s `tiddlywiki.info`. Keep `tiddlywiki/vanilla` in its `themes`: Folio needs it.

A theme cannot select itself: TiddlyWiki reads `$:/theme` before it loads the theme plugins. Select Folio in *Control Panel → Appearance → Theme*, or create a `$:/theme` tiddler whose text is `$:/themes/nikorion/folio`.

Folio needs TiddlyWiki 5.3.5 or later, and the fonts Inter, Palatino Linotype and JetBrains Mono installed on the machine.

## Files

| File | Role |
|---|---|
| `src/<theme>/` | Sources of a theme plugin |
| `wiki/` | Dev wiki: Dashboard, Specimen, theme and palette buttons |
| `demo/` | Settings of the demo: theme, opening page, hidden buttons |
| `design/` | Notes on the visual design of TiddlyWiki, in French |
| `package.json` | Scripts and write-back rules (`twDev.writeBack`) |
| `scripts/palettes.mjs` | Generates *Folio Auto*, checks keys and contrasts |
| `scripts/flexoki-palettes.mjs` | Generates *Flexoki Light 2.0* and *Flexoki Dark 2.0* |
| `scripts/contrast.mjs` | WCAG 2 ratio and APCA contrast, shared by the 2 scripts |
| `src/folio/styles/*.tid` | Stylesheets tagged `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | The palettes, the fallbacks of the optional keys and the default selection |
| `src/folio/default-config.multids` | Default light and dark palettes of *Folio Auto* |
| `src/folio/images/` | Logo of the horizontal rule and background image |
| `src/folio/overrides/*` | Overrides of shadow tiddlers |
| `src/folio/language/` | Readme, licence and history in English and French |

## Glossary

- **palette**: the set of named colours a wiki uses, one tiddler with a value for each key such as `page-background` or `foreground`.
- **shadow tiddler**: a tiddler that a plugin ships. A real tiddler with the same title replaces it while it exists.

## Licence

MIT licence, see `LICENSE`. The code highlighting stylesheet of Folio is the Obsidian theme of highlight.js, ported by Alexander Marenin (BSD 3-Clause licence).
