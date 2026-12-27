# TW-Themes

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes holds the TiddlyWiki themes of nikorion and the tools to design them. Each theme is a plugin with its sources in `src/<theme>/`. One dev wiki shows them all: you pick the active theme and its palette there, check the result on a Demo page, and edit the theme from the browser.

The repository has 3 themes, all experimental: Bristol, plain and close to Vanilla, and two themes that stand on it, Folio, the default of the dev wiki and the demo, and Kern, with the look of the first nikorion theme. Their palettes live in a plugin of their own, nikorion Palettes (`src/palettes/`), so that every palette is there whatever the active theme. nikorion Layout (`src/layout/`), a page layout where the tiddlers and the sidebar scroll separately, is designed here too, since it has to look right with each theme.

The work stands in three layers. A common base, held by Bristol, makes the interface accessible, readable, easy to use and elegant. Folio and Kern add their own character on top of it (look, style, layout). Every theme works with any palette. The palettes of nikorion follow the same aims and work well in every theme, and they give all the keys of the Vanilla palette, so other themes can use them too.

## Installation

**Live demo**: [nikorion.github.io/TW-Themes](https://nikorion.github.io/TW-Themes/), to try the themes and their palettes before installing them.

**From the nikorion plugin library** (TiddlyWiki then offers each new version as an update):

1. On [nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/), drag the **nikorion plugin library** button onto your wiki (once per wiki).
2. Open *Control Panel → Plugins → Get more plugins → Open plugin library*, pick the nikorion tab and install **Folio** or **Kern**, in the themes. Check that **nikorion Palettes** and **nikorion Fonts** come with it. **nikorion Layout** is optional.
3. Save and reload the wiki, then select the theme in *Control Panel → Appearance → Theme*. A theme cannot select itself, because TiddlyWiki reads `$:/theme` before it loads the theme plugins.

**In one file**: on the page of the library, [Folio](https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins) or [Kern](https://nikorion.github.io/TW-Plugin-Library/?select=kern,components#plugins) with everything it needs, already ticked: add or remove plugins, download the file and drag it onto your wiki, then follow step 3 above. [Components](https://github.com/nikorion/TW-Components) (callouts, badges, cards, code blocks for your notes) is ticked too: recommended, not required.

**By hand**: download the theme, [`TW-Folio-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Folio-Plugin.json) or [`TW-Kern-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Kern-Plugin.json), with [`TW-Palettes-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Palettes-Plugin.json) and [`TW-Fonts-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Fonts-Plugin.json), and drag them onto your wiki. [`TW-Layout-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Layout-Plugin.json) is optional.

**Recommended with every theme**: [Lucide Core](https://pmario.github.io/lucide-tiddlywiki-plugin/), a plugin by pmario that replaces the icons of TiddlyWiki with those of Lucide. The demo uses it. It is not in the nikorion library: get it from its own page. The themes work without it.

**On Node.js, from the sources**: link `src/<theme>`, `src/palettes` and `src/fonts` as `nikorion/<theme>`, `nikorion/palettes` and `nikorion/fonts` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, then list them in the `plugins` of the wiki’s `tiddlywiki.info`. Keep `tiddlywiki/vanilla` in its `themes`: every theme needs it.

Without nikorion Palettes a theme still works, with the Vanilla palette; without nikorion Fonts, it takes similar installed fonts. Both themes need TiddlyWiki 5.3.5 or later; the live light and dark switch needs 5.4.

## Work on the themes

```bash
pnpm install
pnpm dev      # dev wiki with hot reload; the URL (random free port) is printed on start
pnpm build    # dist/TW-<Theme>-Plugin.json for each theme, one for each other plugin, and the demo in docs/
pnpm folio    # regenerate the Folio palettes
pnpm bristol  # regenerate the Bristol palettes
pnpm kern     # regenerate the Kern palettes, effect tones included
pnpm palettes # regenerate the Auto palettes, check the keys and the contrasts
pnpm backdrop # regenerate the page backdrops: wood in Folio, steel in Kern
pnpm grain    # regenerate the paper grain of the tiddlers of Folio
pnpm lint     # check the JavaScript modules of nikorion Layout
```

The commands rely on the sibling repository `tw-dev`, which runs the dev server. `pnpm folio`, `pnpm bristol`, `pnpm kern` and `pnpm palettes` also import their contrast measures from a sibling project found four folders up, `documents/documentation-numerique`. Without it, these 4 commands stop with an error; the themes still build, since the palettes they write are committed.

## The dev wiki

The dev wiki (`wiki/`) opens on the Dashboard:

- *Dashboard* lists the themes with their version, source folder and palettes. Its radio buttons select the active theme and its palette. The original Flexoki palettes of TiddlyWiki (*Flexoki Light* and *Flexoki Dark*) are offered too, for comparison.
- *Demo* shows every part of the interface a theme styles: headings, text, lists, tables, code, a picture, buttons, form fields, tabs, a modal window and a notification.
- *Edits here become the theme* explains where the browser edits go (next section).
- *Inventory* lists the tiddlers stored in the wiki itself, outside plugins and themes.

A sun and moon button in the page toolbar, shipped by nikorion Palettes for every wiki that loads it, switches the current palette to its light or dark twin: the title with `light` and `dark` (or `day` and `night`) swapped. From an Auto palette it goes to one of the two palettes it follows, and going back to the mode of the system selects the Auto palette again. A palette without a twin hides the button.

Activating a theme deletes `$:/palette` rather than setting it. TiddlyWiki registers the shadow tiddlers of the active theme only, so the palettes of another theme do not exist until it is active. Once `$:/palette` is gone, the theme’s own shadow tiddler `$:/palette` applies, which selects its Auto palette.

## Edits written back into the sources

While `pnpm dev` runs, whatever you create or edit in the browser is written into the sources of a theme and removed from `wiki/tiddlers/`:

- a tiddler that a theme already ships updates its source file;
- a tiddler that only Bristol ships goes back to Bristol, also while Folio or Kern is active;
- a new tiddler goes to the theme its title belongs to (`$:/themes/nikorion/<theme>/…`), otherwise to the active theme (Folio when Vanilla is active);
- a tiddler of nikorion Layout updates its source too, its stylesheets and modules included (a changed module restarts the wiki);
- inside that theme, the type of the tiddler picks the folder: `overrides/` for a title that the core, Vanilla or another plugin already ships, then `images/`, `styles/`, `palettes/`, `procedures/`, `ui/`, `config/`, and `content/` for anything else;
- a tiddler deleted in the browser deletes its source file or its line of a `.multids`, after a confirmation that names it and says what git can restore.

The files of `wiki/tiddlers/` present when the server started stay in the wiki, and so do `$:/theme`, `$:/palette`, `$:/layout` and the place of the line of nikorion Layout, which git ignores: each computer keeps its own choice. The rules live in the `twDev.writeBack` field of `package.json` and are applied by `tw-dev`; the tiddler *Edits here become the theme* gives them in full.

## Add a theme

1. Create `src/<theme>/plugin.info` with the title `$:/themes/nikorion/<theme>` and `"plugin-type": "theme"`.
2. Link `src/<theme>` as `nikorion/<theme>` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, so TiddlyWiki finds the plugin.
3. Add `"nikorion/<theme>"` to the `plugins` of `wiki/tiddlywiki.info`.
4. Name its default palette in `palettes/select.tid`, a `$:/palette` tiddler whose text is the title of that palette, and list `$:/plugins/nikorion/palettes` next to Vanilla in the `dependents` of its `plugin.info` when that palette comes from nikorion Palettes.
5. To stand on the common base like Folio and Kern, add `$:/themes/nikorion/bristol` to these `dependents` and set `plugin-priority` to 110, so that its tiddlers win over those of Bristol.

The build then makes `dist/TW-<Theme>-Plugin.json` and adds the theme to the demo.

## Add a palette

1. Create its file in `src/palettes/palettes/`, with the title `$:/palettes/nikorion/<name>`, the tag `$:/tags/Palette`, a value for every key of the Vanilla palette, and a `color-scheme` field: `light`, `dark`, or `light dark` for a palette that follows the system. The dev server can stay running: it loads the new file at once. Create the file this way the first time only: a new palette made in the browser would be written back into the active theme, not into the plugin. Once the file exists, edits made in the browser go back into it.
2. Add it to a family of `FAMILIES` in `scripts/palettes.mjs`, then run `pnpm palettes`, which writes the Auto palette of the family and checks the contrast.

## The demo

`pnpm build` writes a read-only demo into `docs/`: the dev wiki without the editing tools, opening on the Dashboard and the Demo page with Folio. The files of `demo/` set the theme and the opening page and hide the buttons that create or change tiddlers.

**Theme of the other demos.** The build also writes `docs/demo-theme.js`: Folio, Bristol on which it stands, nikorion Palettes, nikorion Fonts and nikorion Layout in one script. The demo of a nikorion plugin loads it from this site before TiddlyWiki starts, so publishing TW-Themes updates the look of these demos without building them again. If the script does not load, the demo opens with Vanilla. `pnpm check`, run at the end of the build, opens a wiki with this script in Chrome, light and dark, and stops the publication if Folio does not appear or if an error does.

## Rules shared by the themes

- **Any palette works.** The stylesheets read only the keys of the Vanilla palette of the core, as CSS variables (`var(--tpc-<key>)`), and hard-code no colour. An extra key (`nk-…`) names a role, with the same name in every theme and palette of the repository (`nk-hl-keyword`, `nk-tiddler-shade`), and always falls back to a Vanilla key, so a theme still renders with a palette it does not know. The palettes are in the nikorion Palettes plugin, not in a theme: each one is there whatever the active theme, and the dev wiki offers all of them with every theme.
- **Vanilla stays loaded** as a dependency, and nothing of it is copied. `plugin-priority` 100 makes the shadow tiddlers of Bristol win over Vanilla and ordinary plugins. The themes also need nikorion Palettes, which holds their default palettes, and nikorion Fonts.
- **Contrast is measured, not guessed.** `pnpm palettes` checks every palette of the repository: 7:1 for text (WCAG 1.4.6, level AAA), 4.5:1 for secondary text (level AA), APCA levels per role, 3:1 for field borders (7:1 in Folio) and the focus outline (WCAG 1.4.11).
- **Links carry an icon.** Links in the text are not underlined, so a small icon follows each one: a chain for a tiddler, a broken chain for a missing tiddler, an arrow leaving a box for another site. Text and links are both highly contrasted, so colour alone cannot tell them apart (WCAG 1.4.1).
- **The common base is Bristol**, on which Folio and Kern stand, for an interface that is accessible, readable, easy to use and elegant: typography, link icons, keyboard focus of fields, controls, tables, notices, editor, and a palette chooser that replaces the one of the core with cards showing each palette’s text, paper and accents. All the palettes are on one page, by theme or plugin, then those of TiddlyWiki, and last those of TiddlyWiki without a light or dark twin. Light and dark palettes stand in 2 columns, and the light and dark versions of a palette always share a row. Folio and Kern list Bristol in the `dependents` of their `plugin.info`: TiddlyWiki then loads both. **A wiki that loads one of them must load Bristol too**, otherwise the theme loses all of this; the plugin library adds it by itself, a Node.js wiki needs `"nikorion/bristol"` in its `tiddlywiki.info`. Their `plugin-priority` is 110, over the 100 of Bristol, so that a tiddler they ship under the same title wins. What makes a theme’s own look lives in its own files, whose stylesheets carry an empty `list-after` field to come after the common base. The own look of Bristol is in a single sheet, `styles/look.tid`, active only while Bristol is the theme chosen. The settings tab is in Bristol too: it takes the name of the theme chosen and shows the common sections, then those of that theme.
- **Copies of core tiddlers** (palette chooser, theme chooser, plugin lists, date under the title, tag list, tag manager) sit in `overrides/`. Compare them with the core at each TiddlyWiki upgrade.
- **Descriptions of the palettes**: English in the `description` field, French in `src/palettes/language/fr-FR/descriptions.multids`, one line per palette, those of TiddlyWiki included. The palette chooser of the themes reads the line of the current language, else the field. A change to one goes into the other.
- **Descriptions of the themes and plugins**: English in `description`, French in `description-fr-FR`, both in the `plugin.info`; those of TiddlyWiki and of other repositories are in `language/fr-FR/plugins.multids` of Bristol. The `nk-plugin-description` function finds the right one.
- **AAA contrast of body text and code is guaranteed for a palette with the theme of the same name.** With any other theme, the palette works in compatibility mode: it has every colour, but the theme decides where they go.

## Folio

Folio stands on Bristol and gives it the look of printing paper. It was named Flexoki-APCA until 2026-12-21. Its default palette is *Folio (Auto)*, of the nikorion Palettes plugin, which follows the light or dark setting of the system with *Folio (Light)* and *Folio (Dark)*: the colours of [Flexoki](https://stephango.com/flexoki) reworked for contrast. Any other palette works too.

**Folio palettes.** The light and dark palettes are generated by `scripts/folio-palettes.mjs` into `src/palettes/palettes/`: never edit them by hand, change the script, then run `pnpm folio` and `pnpm palettes`. They have 3 layers, like the Flexoki palettes of the core: base colours, roles (text, muted text, link…), then the Vanilla keys, which always point to a role. For each text role, the script moves from the Flexoki step towards more contrast until the role reaches 7:1 and its APCA level: Lc 90 for body text in light mode and Lc 85 in dark mode, Lc 75 for headings and code, Lc 60 for secondary text, Lc 45 for very muted text and icons. Links are more vivid: 4.5:1 at least and Lc 75 in light mode, 7:1 and Lc 65 in dark mode. Inline code has the colour of the text; in dark mode its ground is translucent (`nk-inline-code-bg`).

**Typography.** Body text at 16px, weight 400, in Noto Sans; headings in Domitian, a free Palatino clone, never bold; code in JetBrains Mono, brought to the x-height of the text. Domitian, Noto Sans (Latin script), JetBrains Mono (Latin and Greek scripts, box drawing, arrows and maths signs, no ligatures) and Rochester, the script font offered for the site title in the settings of Folio (serif by default), are in a plugin of their own, nikorion Fonts (`src/fonts/`): a wiki with both themes holds them only once. Only the active theme includes their `@font-face` rules (`styles/fonts.tid`); without the plugin, it takes similar installed fonts. Text blocks are at most 36.9em wide, so lines keep under 90 characters (80 is the limit of WCAG 1.4.8, level AAA; level AA sets none); tables, code and forms keep the whole width.

**Density.** No setting: the display follows the device, in every theme. The other stylesheets describe the touch display, with targets of 44 × 44 px (WCAG 2.5.5). `styles/density.tid` completes it, then reduces margins, line heights and controls when no touch screen is present: 32px for most controls, never under the 24px of level AA (WCAG 2.5.8). The variable `--nk-target` holds the size of a target in each case; a new control needs both sizes.

**Components.** Tables scroll sideways rather than overflow. Alerts, notifications, drafts, the reload banner and modal windows look like small tiddlers with a coloured edge. A button can take one of 4 classes: `nk-btn-primary` (main action), `nk-btn-quiet` (cancel), `nk-btn-danger` (permanent deletion) and `nk-btn-neutral`.

**Editor.** With [TW-Editor](https://github.com/nikorion/TW-Editor), a CodeMirror 6 editor which gives the syntax stable class names (`tok-*`), the editor takes the colours of the theme and the code highlighting of the reading view. The theme ships no setting of that plugin: the editor detects a Folio palette by itself and keeps its own colours otherwise.

**Shadow.** Folio looks like printing paper and ink: no reflection, no metal, no sparkles. The shadow under the tiddlers, light in light mode, deep in dark mode, is on by default and can be turned off in the settings tab; the palette gives its colours and strength (`nk-tiddler-shade-near`, `nk-tiddler-shade-far`, `nk-tiddler-shade-deep`), `styles/tiddlers-paper.tid` its size. With the palettes of Folio, the tiddlers have no border (`nk-tiddler-edge` is transparent): the shadow alone sets them off from the page.

**Paper grain.** In Folio only, the tiddlers have the faint honeycomb emboss of a drawing paper. It is on by default and can be turned off in the settings tab. `styles/tiddlers-grain.tid` picks one of 2 small tiles, for a light or a dark paper, from the background colour of the tiddlers, so it works with any palette. The tabs and the headings of the tables have it too; on their grey, a light paper takes a third, softer tile, so that the grain looks as strong there as around them. `scripts/grain.mjs` draws the tiles into `src/folio/images/` and sets their strength.

**Gouache.** In Folio only, the callouts, the code blocks and the coloured headings of tables of the TW-Components plugin have a light texture instead, that of paint laid by hand. It follows the setting of the paper grain. `scripts/gouache.mjs` draws its 2 tiles; `scripts/kinds.mjs` picks the colours, as deep as the contrast of the text allows.

## Bristol

Bristol is the plain theme, close to Vanilla, and the base on which Folio and Kern stand. Everything it holds goes to them too, except `styles/look.tid`, its own look: tiddlers with a thin border and no shadow, buttons and fields a little more angular (4px against 7px), headings and site title in the font of the text, without a serif. It has no backdrop, texture or effect, and one setting, the style of the sidebar tabs, which Kern sets to another default. Nothing decorative goes into its other files, since the other themes would inherit it.

**Bristol palettes.** Its default palette is *Bristol (Auto)*, which follows the system with *Bristol (Light)* and *Bristol (Dark)*: the colours of the Vanilla palette held to the thresholds of Folio, and their dark twin. `scripts/bristol-palettes.mjs` generates them in the same 3 layers as those of Folio. The base colours are 8 hues, those of Vanilla first, in the numbered steps of Flexoki. Change the script, then run `pnpm bristol` and `pnpm palettes`.

The table that gives a role to each key of Vanilla (`scripts/palette-keys.mjs`) is shared with Folio: a change there touches both families, so run `pnpm folio` too.

## Kern

Kern is the first nikorion theme, named Folio until 2026-12-21, rebuilt on Bristol. On top of it, its own stylesheets set the site title and the headings in Domitian with discretionary ligatures, the h1 centred between two rules, the h2 followed by a rule, the h3 in the text font, bold; the rule between parts of a text (`<hr>`) with the goat logo, inlined in the colour of the text without a CSS mask; a double border around tiddlers; the text in Noto Sans at 16px; the coloured blocks `info0`, `interro0` and `alert0` in Verdana; the Obsidian code highlighting; and the colour of the footnote counter of Kookma Refnotes.

Its default palette is *Kern (Auto)*, of the nikorion Palettes plugin, with *Kern (Light)* and *Kern (Dark)*. *Kern (Auto)* (`kern-auto.tid`, generated) takes each value from `pick/kern.tid`, which reads the light or dark palette named in `$:/config/nikorion/palettes/kern-light` and `kern-dark` according to `$:/info/browser/darkmode`, and follows the links between its colours within it. So no Auto palette holds base colours. The *nikorion Palettes* settings tab lists the light palettes and the dark ones, sorted by the background colour of their tiddlers whatever their `color-scheme` field says (`src/palettes/ui/dark-list.tid`, also read by the palette chooser). Kern (Light) and Kern (Dark) also give the colours of code highlighting, one hue for each kind of token (`nk-hl-*` keys, on a dark block of their own, `nk-hl-background`, which the code blocks without a language share), which the common base applies in every theme. For the CodeMirror 6 editor, whose surface follows the palette, they give the token colours in the `nk-editor-hl-*` keys, which win over `nk-hl-*`. Both files are generated by `scripts/kern-palettes.mjs`: never edit them by hand, change the script, then run `pnpm kern` and `pnpm palettes`. It builds 8 hues and a grey in regular steps, even to the eye (OKLCH), after the extended palette of Flexoki; each role takes the step that holds its contrast. The 3 layers are those of Folio, with base colours named by hue and step (`nk-kern-blue-700`), and the script adds the computed tones of the effects, callouts and tables.

**Effects.** 6 visual effects, of Kern only, can be turned on one by one in its settings tab: chrome on the tiddler titles, iridescent titanium on headings and on the site title, a metal border around tiddlers, glossy paper and sparkles. Glossy paper and sparkles are on by default. The sparkles are silver, like a thin layer of ice, or multicoloured, at your choice. They are pure CSS and never apply in forced-colour mode. Their tones are `nk-*` keys of the nikorion palettes, those of Folio included, computed by `scripts/effects.mjs`; with another palette, an effect without its tones leaves the plain look, except the sparkles, which turn silver.

Kern uses the same fonts as Folio, except Rochester.

## Files

| File | Role |
|---|---|
| `src/<theme>/` | Sources of a theme plugin |
| `src/<theme>/styles/` | Stylesheets |
| `src/<theme>/palettes/` | Default palette of the theme |
| `src/palettes/` | nikorion Palettes plugin: the palettes, their Auto switch and its settings |
| `src/layout/` | nikorion Layout plugin: page layout with separate scroll areas and a line to share the width |
| `src/<theme>/overrides/` | Vanilla settings and copies of core tiddlers |
| `src/<theme>/language/` | Readme, licence, history and settings in English and French |
| `src/fonts/` | nikorion Fonts plugin: Domitian, Noto Sans, JetBrains Mono and Rochester, with their licences and their `@font-face` rules |
| `wiki/` | Dev wiki: Dashboard, Demo, Inventory |
| `demo/` | Settings of the demo |
| `design/` | Notes on the visual design of TiddlyWiki, in French |
| `scripts/` | Palette, contrast, backdrop and paper grain generators |
| `package.json` | Commands and write-back rules (`twDev.writeBack`) |

## Glossary

- **APCA**: Accessible Perceptual Contrast Algorithm, a contrast measure planned for future WCAG versions. It gives a level in Lc; a higher level means easier reading.
- **AAA**: the highest of the 3 levels of WCAG (A, AA, AAA).
- **palette**: the set of named colours a wiki uses, one tiddler with a value for each key such as `page-background` or `foreground`.
- **shadow tiddler**: a tiddler that a plugin ships. A real tiddler with the same title replaces it while it exists.
- **WCAG**: Web Content Accessibility Guidelines, the accessibility rules of the web.

## Licence

MIT licence, see `LICENSE`. The code highlighting of Kern (bold tokens in `highlight-obsidian`, hues of the tokens in the Kern palettes) is based on the Obsidian theme of highlight.js, ported by Alexander Marenin (BSD 3-Clause licence). The Domitian font is by (URW)++ Design & Development and Daniel Benjamin Miller, under the SIL Open Font License 1.1 (`src/fonts/files/Domitian-OFL.txt`). The Noto Sans font is by The Noto Project Authors, under the same licence (`src/fonts/files/NotoSans-OFL.txt`). The JetBrains Mono font is by The JetBrains Mono Project Authors, under the same licence (`src/fonts/files/JetBrainsMono-OFL.txt`). The Rochester font is by Gillian Fisher for Font Diner, under the Apache License 2.0 (`src/fonts/files/Rochester-LICENSE.txt`). The colours of the Folio palettes come from Flexoki by Steph Ango, under the MIT licence.
