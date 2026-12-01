# TW-Folio

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

Folio is a TiddlyWiki theme made for reading. It builds on the Vanilla theme and ships its own palette, so one plugin brings the whole look: stylesheets, Vanilla settings, overrides of third-party shadow tiddlers, and colours.

> [!WARNING]
> Folio is experimental. Version 0.1.0 merges two earlier plugins, PKM Theme and PKM Palette, without changing their look. The redesign, with a light and a dark variant, comes next.

## How the theme is built

- Vanilla stays loaded as a dependency (`dependents` in `plugin.info`), and nothing of it is copied. So there is nothing to update by hand when TiddlyWiki itself is updated.
- `src/folio/overrides/vanilla-settings.multids` holds the author's values of the Vanilla settings: fonts, sizes, sidebar width, background image.
- `src/folio/styles/` holds 7 stylesheets, titled `$:/themes/nikorion/folio/styles/*` like the source tree. They hard-code no colour: they read the palette keys as CSS variables (`--tpc-<key>`).
- `src/folio/palettes/` holds the *Folio Light* palette (`$:/themes/nikorion/folio/palettes/light`) and a `$:/palette` tiddler that selects it while Folio is the active theme.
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
```

In the dev wiki (`wiki/`), whatever you create or edit in the browser is written back into `src/folio/` while `pnpm dev` runs. The tiddler *Edits here become the theme* explains the rules, and the *Playground* tiddler shows every part of the theme.

## Files

| File | Role |
|---|---|
| `src/folio/plugin.info` | Plugin metadata and `plugin-priority` |
| `src/folio/styles/*.tid` | Stylesheets tagged `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | The palette and its default selection |
| `src/folio/images/` | Logo of the horizontal rule and background image |
| `src/folio/overrides/*` | Overrides of shadow tiddlers |
| `src/folio/language/` | Readme, licence and history in English and French |

## Licence

MIT licence, see `LICENSE`. The code highlighting stylesheet is the Obsidian theme of highlight.js, ported by Alexander Marenin (BSD 3-Clause licence).
