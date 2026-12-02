# TW-Folio

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

Folio is a TiddlyWiki theme made for reading. It builds on the Vanilla theme and works with any palette. It also ships its own light and dark palettes, and a *Folio Auto* palette that follows the light or dark setting of the system.

> [!WARNING]
> Folio is experimental: it is being redesigned. Version 0.1.0 merged two earlier plugins, PKM Theme and PKM Palette; the palettes are the first part of the redesign.

## How the theme is built

- Vanilla stays loaded as a dependency (`dependents` in `plugin.info`), and nothing of it is copied. So there is nothing to update by hand when TiddlyWiki itself is updated.
- `src/folio/overrides/vanilla-settings.multids` holds the author's values of the Vanilla settings: fonts, sizes, sidebar width, background image.
- `src/folio/styles/` holds 7 stylesheets, titled `$:/themes/nikorion/folio/styles/*` like the source tree. They hard-code no colour: they read the palette keys as CSS variables (`--tpc-<key>`), and only the keys every palette has (those of the Vanilla palette of the core), so that any palette works.
- A few optional keys of Folio (`nk-hljs-*` for code highlighting, `nk-site-title-shadow`) are not standard: `palettes/fallbacks.tid` gives their value when the current palette lacks them, and `styles/properties.tid` emits them as CSS variables.
- `src/folio/palettes/` holds three palettes. *Folio Light* and *Folio Dark* carry exactly the Vanilla keys. *Folio Auto* (`auto.tid`, generated) takes each value from `pick.tid`, which reads the light or dark palette named in `$:/config/nikorion/folio/palette-light` and `palette-dark` (Folio Light and Dark by default, any palette in the settings tab) according to `$:/info/browser/darkmode`; the switch is live when the system setting changes (TiddlyWiki 5.4 or later). A `$:/palette` tiddler selects *Folio Auto* while Folio is the active theme and the wiki has no `$:/palette` of its own.
- `src/folio/overrides/` holds tiddlers that share the title of a shadow tiddler of the core, the Vanilla theme or a third-party plugin, and so replace it.
- `plugin-priority` 100 makes the plugin register after the core (0), the other themes and all ordinary plugins (1), so its shadow tiddlers always win.

A theme cannot select itself: TiddlyWiki reads `$:/theme` before it loads the theme plugins. Select Folio in *Control Panel → Appearance → Theme*, or create a `$:/theme` tiddler whose text is `$:/themes/nikorion/folio`.

## Install the theme

From the sources, link `src/folio` as `nikorion/folio` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, then list `"nikorion/folio"` in the `plugins` of the wiki’s `tiddlywiki.info`. Keep `tiddlywiki/vanilla` in its `themes`: Folio needs it.

Folio needs TiddlyWiki 5.3.5 or later, and the fonts Inter, Palatino Linotype and JetBrains Mono installed on the machine.

## Work on the theme

```bash
pnpm install
pnpm dev      # dev wiki with hot reload; the URL (random free port) is printed on start
pnpm build    # dist/TW-Folio-Plugin.json and the demo in docs/
pnpm palettes # regenerate palettes/auto.tid, check the keys and the contrasts
```

After changing `light.tid`, `dark.tid` or `fallbacks.tid`, run `pnpm palettes`. It writes `auto.tid` again and checks each text colour against its background: 7:1 at least for text (WCAG 1.4.6, AAA), plus an APCA contrast of Lc 74 for body text, links and code, Lc 60 for code comments, and 3:1 for icons. The script needs no dependency.

In the dev wiki (`wiki/`), whatever you create or edit in the browser is written back into `src/folio/` while `pnpm dev` runs. The tiddler *Edits here become the theme* explains the rules, and the *Playground* tiddler shows every part of the theme.

## Files

| File | Role |
|---|---|
| `src/folio/plugin.info` | Plugin metadata and `plugin-priority` |
| `src/folio/styles/*.tid` | Stylesheets tagged `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | The palettes, the fallbacks of the optional keys and the default selection |
| `src/folio/default-config.multids` | Default light and dark palettes of *Folio Auto* |
| `scripts/palettes.mjs` | Generates *Folio Auto*, checks keys and contrasts |
| `src/folio/images/` | Logo of the horizontal rule and background image |
| `src/folio/overrides/*` | Overrides of shadow tiddlers |
| `src/folio/language/` | Readme, licence and history in English and French |

## Licence

MIT licence, see `LICENSE`. The code highlighting stylesheet is the Obsidian theme of highlight.js, ported by Alexander Marenin (BSD 3-Clause licence).
