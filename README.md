# TW-Themes

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes holds the TiddlyWiki themes of nikorion and the tools to design them. Each theme is a plugin with its sources in `src/<theme>/`. A single dev wiki shows them all: you pick the active theme and its palette there, check its rendering on a Specimen page, and edit it from the browser. A read-only demo shows the same Specimen page with each theme.

The repository has 2 themes for now: Folio and Flexoki-APCA.

## Work on the themes

```bash
pnpm install
pnpm dev      # dev wiki with hot reload; the URL (random free port) is printed on start
pnpm build    # dist/TW-<Theme>-Plugin.json for each theme, and the demo in docs/
pnpm palettes # regenerate the Auto palette of each theme, check the keys and the contrasts
pnpm flexoki  # Flexoki-APCA: regenerate its light and dark palettes from scripts/flexoki-palettes.mjs
```

The commands rely on the sibling repository `tw-dev`, which runs the dev server.

## The dev wiki

The dev wiki (`wiki/`) opens on the Dashboard. Its main tiddlers:

- *Dashboard* lists the themes with their version, their source folder and the names of their palettes (for Vanilla, the Vanilla palette of the core). Its radio buttons select the active theme and its palette. With Vanilla and Flexoki-APCA, the list of palettes also offers the original Flexoki palettes of TiddlyWiki (*Flexoki Light* and *Flexoki Dark*), to compare them with the reworked ones.
- *Specimen* shows every part of the interface the theme styles: headings, text, lists, quotes, tables, code, a picture, buttons, form fields, a collapsible block, tabs, a modal window and a notification.
- *Edits here become the theme* explains how the browser edits reach the sources (next section).
- *Inventory* lists every tiddler stored in the wiki itself, outside the plugins and the themes: content, overrides of shipped tiddlers, interface and procedures, other system tiddlers and translations, each group sorted by content type.

A sun and moon button in the page toolbar switches the active theme between its light and dark palettes. It appears only when the theme has both; a theme with a single palette keeps it. When the theme has several pairs, the button goes to the twin of the current palette: same title, with `light` and `dark` swapped (Flexoki-APCA Light and Flexoki-APCA Dark, for example).

Activating a theme deletes `$:/palette` rather than setting it. TiddlyWiki registers the shadow tiddlers of the active theme only, so the palettes of another theme do not exist until it is active. Once `$:/palette` is gone, the new theme’s own `$:/palette` shadow applies (*Folio Auto* for Folio, *Flexoki-APCA Auto* for Flexoki-APCA), otherwise the one of the core (Vanilla). The Dashboard still lists the palettes of an inactive theme: it reads them from the plugin tiddler itself.

## Edits written back into the sources

While `pnpm dev` runs, whatever you create or edit in the browser is written into the sources of a theme and removed from `wiki/tiddlers/`:

- a tiddler that a theme already ships updates its source file;
- a tiddler that several themes ship goes to the theme its title belongs to (`$:/themes/nikorion/<theme>/…`), even an inactive one, otherwise to the active theme (the same Vanilla setting, for example). A tiddler that only inactive themes ship counts as new for the active theme, since the browser only holds the active theme's tiddlers;
- a new tiddler goes to the theme its title belongs to (`$:/themes/nikorion/<theme>/…`), otherwise to the active theme (Flexoki-APCA when Vanilla is active);
- in that theme, an override (a title the core, Vanilla or a third-party plugin of the wiki already ships, or a title under `$:/core/`, `$:/language/`, `$:/palettes/`, `$:/plugins/`) goes to `overrides/`, an image to `images/`, a stylesheet to `styles/`, a palette to `palettes/`, procedures (tag `$:/tags/Global` or `$:/tags/Macro`) to `procedures/`, an interface piece (another `$:/tags/…` tag) to `ui/`, a `$:/config/…` setting to `config/`, anything else to `content/`. The server cannot see the shadow tiddlers of the browser: it recognises an override by reading the core, Vanilla and the plugin files of the wiki from disk.
- a tiddler deleted in the browser deletes its source too (its file, or its line of a `.multids`). Otherwise it would come back as a tiddler of the theme: deleting a tiddler that only a plugin holds changes nothing for the TiddlyWiki server. So the browser tells the `tw-dev` server directly. First, it asks for confirmation, naming the file or the line and saying what git can give back (file committed, modified or never committed).

The tiddlers that were already files of the dev wiki when the server started stay in the wiki, and so do `$:/theme` and `$:/palette`. These 2 hold the choice made in the Dashboard: git ignores them, so each computer keeps its own. The rules are set in the `twDev.writeBack` field of `package.json` and applied by `tw-dev`. The Dashboard of the dev wiki sums them up under the table of themes and links to the tiddler *Edits here become the theme*, which gives them in full.

## Add a theme

1. Create `src/<theme>/plugin.info` with the title `$:/themes/nikorion/<theme>` and `"plugin-type": "theme"`.
2. Link `src/<theme>` as `nikorion/<theme>` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, so TiddlyWiki finds the plugin.
3. Add `"nikorion/<theme>"` to the `plugins` of `wiki/tiddlywiki.info`.
4. Title its palettes under the theme title followed by `/` (for example `$:/themes/nikorion/<theme>/palettes/dark`) and tag them `$:/tags/Palette`, so the Dashboard lists them.
5. Give each palette a `color-scheme` field: `light`, `dark`, or `light dark` for a palette that follows the system. The light and dark button needs one `light` and one `dark` palette.

The build then makes `dist/TW-<Theme>-Plugin.json` and adds the theme to the demo without any other change.

## The demo

`pnpm build` writes the demo into `docs/`. It is the dev wiki without the editing tools: it opens on the Dashboard, whose radio buttons switch theme and palette, and on the Specimen page, with Flexoki-APCA. The Dashboard of the demo leaves out what only holds in the dev wiki (where edits go). The files of `demo/` set the theme and the opening page and hide the buttons that create or change tiddlers.

## Folio

Folio is a theme made for reading. It builds on the Vanilla theme and works with any palette. It also ships 3 palettes: *Folio Light*, *Folio Dark*, and *Folio Auto*, which follows the light or dark setting of the system.

> [!WARNING]
> Folio is experimental: it is being redesigned. Version 0.1.0 merged 2 earlier plugins, PKM Theme and PKM Palette (PKM: personal knowledge management); the palettes are the first part of the redesign.

## How Folio is built

- Vanilla stays loaded as a dependency (`dependents` in `plugin.info`), and nothing of it is copied. So there is nothing to update by hand when TiddlyWiki itself is updated.
- `src/folio/overrides/vanilla-settings.multids` holds the author’s values of the Vanilla settings: fonts, sizes, sidebar width.
- `src/folio/styles/` holds 10 stylesheets, titled `$:/themes/nikorion/folio/styles/*` like the source tree. They hard-code no colour: they read the palette keys as CSS variables (`--tpc-<key>`), and only the keys every palette has (those of the Vanilla palette of the core), so that any palette works.
- A few optional keys of Folio (`nk-hljs-*` for code highlighting, `nk-site-title-shadow`) are not standard: `palettes/fallbacks.tid` gives their value when the current palette lacks them, and `styles/properties.tid` emits them as CSS variables.
- `src/folio/palettes/` holds 3 palettes, and each one gives a value to every Vanilla key. *Folio Light* and *Folio Dark* carry those keys only. *Folio Auto* (`auto.tid`, generated) takes each value from `pick.tid`, which reads the light or dark palette named in `$:/config/nikorion/folio/palette-light` and `palette-dark` (Folio Light and Dark by default, any palette in the settings tab) according to `$:/info/browser/darkmode`; the switch is live when the system setting changes (TiddlyWiki 5.4 or later). A `$:/palette` tiddler selects *Folio Auto* while Folio is the active theme and the wiki has no `$:/palette` of its own.
- `styles/backdrop.tid` gives the page a plain background, the Vanilla key `page-background`, under a grain of worn brushed steel, so it follows any palette: wear, a fine grain and 3 families of tilted streaks in patches, one SVG image the size of the window. Flexoki-APCA ships the same stylesheet. Both are written by `pnpm backdrop` (`scripts/backdrop.mjs`): change the script, not the stylesheets.
- `styles/links.tid` puts a small icon after each link in the text of a tiddler: a chain for a tiddler, a broken chain for a tiddler that does not exist yet, an arrow leaving a box for another site. Links are not underlined, and with text and links both at 7:1 on the background, their lightness cannot differ from the text's by the 3:1 that WCAG 1.4.1 asks for: the icon is the cue that does not depend on colour. It is drawn on a no-break space, so it never moves alone to the next line. Flexoki-APCA ships the same stylesheet.
- `styles/focus.tid` moves the keyboard focus outline of edit fields one pixel further in than Vanilla does. The border of a field must contrast 3:1 with the tiddler (WCAG 1.4.11); Vanilla's outline covered it and only half of the outline changed enough when the field gets the focus. Now the 2px of the outline lie on the background of the field (WCAG 2.4.13, level AAA). Flexoki-APCA ships the same stylesheet.
- `overrides/palette-switcher.tid` and `overrides/palette-preview.tid`, with `styles/palette-chooser.tid` (identical copies in both themes), replace the palette chooser of the core (*Control Panel → Appearance → Palette*): two tabs, the palettes of TiddlyWiki (light, then dark) and the custom and third-party ones (by theme or plugin, then those of the wiki), each palette as a card showing a sample of its text on its paper and page, and one dot per accent. The core showed seven swatches, mostly greys, and left them empty for an Auto palette, whose values are computed at render time; the new preview renders each value with the previewed palette. Auto palettes are left out: the theme selects its own. These two titles are snippets of the core: compare them with the core at each TiddlyWiki upgrade.
- `src/folio/overrides/` holds tiddlers that share the title of a shadow tiddler of the core, the Vanilla theme or a third-party plugin, and so replace it.
- `plugin-priority` 100 makes the plugin register after the core (0), the other themes and all ordinary plugins (1), so its shadow tiddlers always win.

After changing `light.tid`, `dark.tid` or `fallbacks.tid`, run `pnpm palettes`. It writes `auto.tid` again and checks each text colour against its background: a ratio of 7:1 at least for text, as level AAA of the Web Content Accessibility Guidelines requires (WCAG 1.4.6), plus an APCA (Accessible Perceptual Contrast Algorithm) contrast of Lc 74 for body text, links and code, Lc 60 for code comments, and 3:1 for icons. The script has no npm dependency, but it imports its contrast measures from a sibling project, `documents/documentation-numerique`, found four folders up (`C:\projects\documents\documentation-numerique` on the author's machine). Without it, `pnpm palettes` and `pnpm flexoki` stop with an error; the themes still build, since the palettes they write are committed.

## Install Folio

From the sources, link `src/folio` as `nikorion/folio` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, then list `"nikorion/folio"` in the `plugins` of the wiki’s `tiddlywiki.info`. Keep `tiddlywiki/vanilla` in its `themes`: Folio needs it.

A theme cannot select itself: TiddlyWiki reads `$:/theme` before it loads the theme plugins. Select Folio in *Control Panel → Appearance → Theme*, or create a `$:/theme` tiddler whose text is `$:/themes/nikorion/folio`.

Folio needs TiddlyWiki 5.3.5 or later, and the fonts Inter, Palatino Linotype and JetBrains Mono installed on the machine.

## Flexoki-APCA

Flexoki-APCA is the Vanilla theme with the colours of [Flexoki](https://stephango.com/flexoki), reworked for contrast. It is built like Folio, so that it can grow: `plugin-priority` 100, the Vanilla settings in `overrides/vanilla-settings.multids` (its fonts, sizes and line heights), a settings tab (empty for now), and `styles/properties.tid`, which emits the internal keys of its palettes as CSS variables (`--tpc-nk-flexoki-tx-2`…) for its stylesheets. Its stylesheets are the 3 it shares with Folio (page backdrop, link icons, focus of edit fields) and its typography. It ships 3 palettes: *Flexoki-APCA Light*, *Flexoki-APCA Dark*, and *Flexoki-APCA Auto*, which follows the system. They are not the Flexoki palettes of the core, which keep the original steps of Flexoki.

- *Flexoki-APCA Light* and *Flexoki-APCA Dark* (generated) are built in 3 layers, like the Flexoki palettes of the core: base colours of Flexoki, roles (text, muted text, link…), then the Vanilla keys, each layer pointing to the previous one with `<<colour …>>`. Their internal keys (`nk-flexoki-*`) are read by the palette and, as CSS variables, by the stylesheets of the theme; with another palette these variables are not defined, so a stylesheet that reads one gives a Vanilla key as fallback.
- Typography (`styles/typography.tid` and the Vanilla settings): body text at 17px, weight 400, in Segoe UI Variable; headings in Palatino Linotype; code in JetBrains Mono. Each font stack puts that font first where it is installed, then free fonts found on Linux: Noto Sans, Source Sans 3 and DejaVu Sans for the text, the Palatino clones Domitian, TeX Gyre Pagella and P052 for headings (Domitian, roman and italic, is shipped in `src/flexoki-apca/fonts/`, so headings keep a Palatino design everywhere; an installed Domitian is used first), Cascadia Mono, DejaVu Sans Mono and Noto Sans Mono for code, brought to the x-height of the text so that inline code does not look bigger than the words around it. The site title is in Rochester, a script font shipped in `src/flexoki-apca/fonts/` too (an installed Rochester is used first). Headings of the tiddler text follow the TiddlyWiki convention (`!` is h1): each level is smaller than the tiddler title and distinct from the next. Text blocks are at most 32.8em wide, so lines keep to 80 characters (WCAG 1.4.8); tables and code keep the whole width.
- *Flexoki-APCA Auto* (`auto.tid`, generated) takes each value from `pick.tid`, which reads *Flexoki-APCA Dark* or *Flexoki-APCA Light* according to `$:/info/browser/darkmode`. It also lists the internal keys, so that their `<<colour …>>` links still resolve when it is the current palette.

The palettes are not edited by hand: change the roles or the keys in `scripts/flexoki-palettes.mjs`, then run `pnpm flexoki` and `pnpm palettes`. For each text role, the script starts from the Flexoki step and moves one step at a time towards more contrast, until every pair the role belongs to reaches its threshold: 7:1 (WCAG AAA) and the APCA level of the role. Body text Lc 90 in light mode and Lc 85 in dark mode, links, titles and code Lc 75, secondary text Lc 60, very muted text and icons Lc 45, borders Lc 15; links are never underlined. On the secondary backgrounds (page, tabs, notices), muted text needs only 4.5:1 and Lc 45, so that it stays lighter than the body text. `pnpm palettes` checks the same levels. The border of edit fields (role `ui-field`) reaches 3:1 against the tiddler (WCAG 1.4.11), and `pnpm palettes` checks it in every palette, Folio included, along with the focus outline (colour `primary`), 3:1 against the field, the tiddler and the page. Accents of text (links, visited links, code) do not change step: the darker or lighter steps of Flexoki are greyer, so these roles keep the hue and chroma of their Flexoki accent and only their OKLCH lightness moves (base colour `nk-flexoki-<hue>-l<lightness in %>`).

Install it like Folio: link `src/flexoki-apca` as `nikorion/flexoki-apca`, list `"nikorion/flexoki-apca"` in the `plugins` of the wiki, and keep `tiddlywiki/vanilla` in its `themes`.

## Files

| File | Role |
|---|---|
| `src/<theme>/` | Sources of a theme plugin |
| `wiki/` | Dev wiki: Dashboard, Specimen, theme and palette picker |
| `demo/` | Settings of the demo: theme, opening page, hidden buttons |
| `design/` | Notes on the visual design of TiddlyWiki, in French |
| `package.json` | Scripts and write-back rules (`twDev.writeBack`) |
| `scripts/palettes.mjs` | Generates the Auto palette of each theme, checks keys and contrasts |
| `scripts/flexoki-palettes.mjs` | Generates *Flexoki-APCA Light* and *Flexoki-APCA Dark* |
| `scripts/backdrop.mjs` | Generates the page backdrop of both themes |
| `src/flexoki-apca/palettes/*.tid` | The palettes of Flexoki-APCA (generated) and its default selection |
| `src/folio/styles/*.tid` | Stylesheets tagged `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | The palettes, the fallbacks of the optional keys and the default selection |
| `src/folio/default-config.multids` | Default light and dark palettes of *Folio Auto* |
| `src/folio/images/` | Logo of the horizontal rule |
| `src/folio/overrides/*` | Overrides of shadow tiddlers |
| `src/folio/language/` | Readme, licence and history in English and French |

## Glossary

- **palette**: the set of named colours a wiki uses, one tiddler with a value for each key such as `page-background` or `foreground`.
- **shadow tiddler**: a tiddler that a plugin ships. A real tiddler with the same title replaces it while it exists.

## Licence

MIT licence, see `LICENSE`. The code highlighting stylesheet of Folio is the Obsidian theme of highlight.js, ported by Alexander Marenin (BSD 3-Clause licence). The Domitian font shipped with Flexoki-APCA is by (URW)++ Design & Development and Daniel Benjamin Miller, under the SIL Open Font License 1.1 (`src/flexoki-apca/fonts/Domitian-OFL.txt`). The Rochester font shipped with Flexoki-APCA is by Gillian Fisher for Font Diner, under the Apache License 2.0 (`src/flexoki-apca/fonts/Rochester-LICENSE.txt`).
