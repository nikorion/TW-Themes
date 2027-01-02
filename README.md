# TW-Themes

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes holds the TiddlyWiki themes of nikorion and the tools to design them. Each theme is a plugin with its sources in `src/<theme>/`. One dev wiki shows them all: you pick the active theme and its palette there, check the result on a Demo page, and edit the theme from the browser.

The repository has 5 themes, all experimental: Bristol, plain and close to Vanilla, Gamut, as plain but with brighter colours, Folio, the default of the dev wiki and the demo, Kern, with the look of the first nikorion theme, and Flyleaf, light and fresh as the first page of a new book. All five stand on a plugin, nikorion Theme Base (`src/theme-base/`): the common interface, the palettes, the fonts and the JavaScript, which TiddlyWiki does not run from a theme. It also works alone, under the themes of TiddlyWiki, which it makes easier to read and to use. nikorion Layout (`src/layout/`), a page layout where the tiddlers and the sidebar scroll separately, is designed here too, since it has to look right with each theme.

The work stands in three layers. A common base, nikorion Theme Base, makes the interface accessible, readable, easy to use and elegant. Bristol, Gamut, Folio, Kern and Flyleaf add their own character on top of it (look, style, layout). Every theme works with any palette. The palettes of nikorion follow the same aims and work well in every theme, and they give all the keys of the Vanilla palette, so other themes can use them too.

## Installation

**Live demo**: [nikorion.github.io/TW-Themes](https://nikorion.github.io/TW-Themes/), to try the themes and their palettes before installing them.

**From the nikorion plugin library** (TiddlyWiki then offers each new version as an update):

1. On [nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/), drag the **nikorion plugin library** button onto your wiki (once per wiki).
2. Open *Control Panel → Plugins → Get more plugins → Open plugin library*, pick the nikorion tab and install **Folio**, **Kern**, **Gamut**, **Flyleaf** or **Bristol**, in the themes. Check that **nikorion Theme Base** comes with it. **nikorion Layout** is optional. Without a nikorion theme, install **nikorion Theme Base** alone, in the plugins.
3. Save and reload the wiki, then select the theme in *Control Panel → Appearance → Theme*. A theme cannot select itself, because TiddlyWiki reads `$:/theme` before it loads the theme plugins.

**In one file**: on the page of the library, [Folio](https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins), [Kern](https://nikorion.github.io/TW-Plugin-Library/?select=kern,components#plugins), [Gamut](https://nikorion.github.io/TW-Plugin-Library/?select=gamut#plugins), [Flyleaf](https://nikorion.github.io/TW-Plugin-Library/?select=flyleaf,components#plugins) or [Bristol](https://nikorion.github.io/TW-Plugin-Library/?select=bristol#plugins) with everything it needs, already ticked: add or remove plugins, download the file and drag it onto your wiki, then follow step 3 above. [Components](https://github.com/nikorion/TW-Components) (callouts, badges, cards, code blocks for your notes) is ticked with Folio, Kern and Flyleaf: recommended, not required.

**By hand**: download [`TW-Theme-Base-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Theme-Base-Plugin.json), needed by every theme, then [`TW-Folio-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Folio-Plugin.json), [`TW-Kern-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Kern-Plugin.json), [`TW-Gamut-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Gamut-Plugin.json), [`TW-Flyleaf-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Flyleaf-Plugin.json) or [`TW-Bristol-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Bristol-Plugin.json), and drag them onto your wiki. [`TW-Layout-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Layout-Plugin.json) is optional.

**Icons**: [Lucide Core](https://pmario.github.io/lucide-tiddlywiki-plugin/), a plugin by pmario that replaces the icons of TiddlyWiki with those of Lucide, is installed with every theme from the library. By hand, add [`TW-Lucide-Core-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Lucide-Core-Plugin.json). The themes also work without it.

**On Node.js, from the sources**: link `src/<theme>` and `src/theme-base` as `nikorion/<theme>` and `nikorion/theme-base` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, then list them in the `plugins` of the wiki’s `tiddlywiki.info`. Keep `tiddlywiki/vanilla` in its `themes`: every theme needs it.

Without nikorion Theme Base, a theme shows no error but loses most of its look. The themes need TiddlyWiki 5.3.5 or later; the live light and dark switch needs 5.4.

## Work on the themes

```bash
pnpm install
pnpm dev      # dev wiki with hot reload; the URL (random free port) is printed on start
pnpm build    # dist/TW-<Theme>-Plugin.json for each theme, one for each other plugin, and the demo in docs/
pnpm folio    # regenerate the Folio palettes
pnpm bristol  # regenerate the Bristol palettes
pnpm flexoki  # regenerate the Flexoki 2 palettes
pnpm gamut    # regenerate the Gamut palettes
pnpm kern     # regenerate the Kern palettes, effect tones included
pnpm flyleaf  # regenerate the Flyleaf palettes
pnpm palettes # regenerate the Auto palettes, check the keys and the contrasts
pnpm backdrop # regenerate the page backdrops: wood in Folio, steel in Kern
pnpm grain    # regenerate the paper grain and the gouache of Folio
pnpm brush    # regenerate the brushstrokes of Folio
pnpm lint     # check the JavaScript modules
```

The commands rely on the sibling repository `tw-dev`, which runs the dev server. `pnpm bristol`, `pnpm flexoki`, `pnpm folio`, `pnpm gamut`, `pnpm kern`, `pnpm flyleaf` and `pnpm palettes` also import their contrast measures from a sibling project found four folders up, `documents/documentation-numerique`. Without it, these 7 commands stop with an error; the themes still build, since the palettes they write are committed.

## The dev wiki

The dev wiki (`wiki/`) opens on the Dashboard:

- *Dashboard* selects the active theme and its palette, and lists the themes with their version, source folder and default palette. The dev wiki and the demo offer the palettes of nikorion only, in the palette chooser too: `$:/config/nikorion/theme-base/core-palettes` is set to `no` there.
- *Demo* shows every element a theme styles in TiddlyWiki, once (text, links, lists, table, picture, controls, tabs, modal window, notification).
- *Plugins demo* shows what other plugins add (callouts, badges, cards, table and code block variants of TW-Components, dynamic table). Its last link opens *Highlight demo* in the editor: the same WikiText and code in a note and in TW-Editor.
- *Edits here become the theme* explains where the browser edits go (next section).
- *Inventory* lists the tiddlers stored in the wiki itself, outside plugins and themes, and counts the texts of each page in both languages.

A sun and moon button in the page toolbar, shipped by nikorion Theme Base for every wiki that loads it, switches the current palette to its light or dark twin: the title with `light` and `dark` (or `day` and `night`) swapped. From an Auto palette it goes to one of the two palettes it follows, and going back to the mode of the system selects the Auto palette again. A palette without a twin hides the button.

Activating a theme deletes `$:/palette` rather than setting it. TiddlyWiki registers the shadow tiddlers of the active theme only, so the palettes of another theme do not exist until it is active. Once `$:/palette` is gone, the theme’s own shadow tiddler `$:/palette` applies, which selects its Auto palette.

## Edits written back into the sources

While `pnpm dev` runs, whatever you create or edit in the browser is written into the sources of a theme and removed from `wiki/tiddlers/`:

- a tiddler that a theme already ships updates its source file;
- a tiddler that only nikorion Theme Base ships goes back to `src/theme-base/`, whatever the active theme;
- a new tiddler goes to the theme its title belongs to (`$:/themes/nikorion/<theme>/…`), otherwise to the active theme (Folio when Vanilla is active);
- a tiddler of nikorion Layout updates its source too, its stylesheets and modules included (a changed module restarts the wiki);
- inside that theme, the type of the tiddler picks the folder: `overrides/` for a title that the core, Vanilla or another plugin already ships, then `images/`, `styles/`, `palettes/`, `procedures/`, `ui/`, `config/`, and `content/` for anything else;
- a tiddler deleted in the browser deletes its source file or its line of a `.multids`, after a confirmation that names it and says what git can restore.

The files of `wiki/tiddlers/` present when the server started stay in the wiki, and so do `$:/theme`, `$:/palette`, `$:/layout`, the places of the lines to drag and the choice of one page or two of nikorion Layout, which git ignores: each computer keeps its own choice. The rules live in the `twDev.writeBack` field of `package.json` and are applied by `tw-dev`; the tiddler *Edits here become the theme* gives them in full.

## Add a theme

1. Create `src/<theme>/plugin.info` with the title `$:/themes/nikorion/<theme>` and `"plugin-type": "theme"`.
2. Link `src/<theme>` as `nikorion/<theme>` in the folder named by `TIDDLYWIKI_PLUGIN_PATH`, so TiddlyWiki finds the plugin.
3. Add `"nikorion/<theme>"` to the `plugins` of `wiki/tiddlywiki.info`.
4. Name its default palette in `palettes/select.tid`, a `$:/palette` tiddler whose text is the title of that palette, and list `$:/plugins/nikorion/theme-base` next to Vanilla in the `dependents` of its `plugin.info` when that palette comes from nikorion Theme Base.
5. To stand on the common base like Folio and Kern, add `$:/plugins/nikorion/theme-base` to these `dependents`, set `plugin-priority` to 110, so that its tiddlers win over those of the base, and copy `overrides/theme-base-settings.multids` (the options of the base), `vanilla-settings.multids` and `tags-view-template.tid` from another theme.

The build then makes `dist/TW-<Theme>-Plugin.json` and adds the theme to the demo.

## Add a palette

1. Create its file in `src/theme-base/palettes/`, with the title `$:/palettes/nikorion/<name>`, the tag `$:/tags/Palette`, a value for every key of the Vanilla palette, and a `color-scheme` field: `light`, `dark`, or `light dark` for a palette that follows the system. The dev server can stay running: it loads the new file at once. Create the file this way the first time only: a new palette made in the browser would be written back into the active theme, not into the plugin. Once the file exists, edits made in the browser go back into it.
2. Add it to a family of `FAMILIES` in `scripts/palettes.mjs`, then run `pnpm palettes`, which writes the Auto palette of the family and checks the contrast.

## The demo

`pnpm build` writes a read-only demo into `docs/`: the dev wiki without the editing tools, opening on the Dashboard and the Demo page with Folio. The files of `demo/` set the theme and the opening page and hide the buttons that create or change tiddlers.

**Theme of the other demos.** The build also writes `docs/demo-theme.js`: Folio, nikorion Theme Base on which it stands and nikorion Layout in one script. The demo of a nikorion plugin loads it from this site before TiddlyWiki starts, so publishing TW-Themes updates the look of these demos without building them again. If the script does not load, the demo opens with Vanilla. `pnpm check`, run at the end of the build, opens a wiki with this script in Chrome, light and dark, and stops the publication if Folio does not appear or if an error does.

## Rules shared by the themes

- **Any palette works.** The stylesheets read only the keys of the Vanilla palette of the core, as CSS variables (`var(--tpc-<key>)`), and hard-code no colour. An extra key (`nk-…`) names a role, with the same name in every theme and palette of the repository (`nk-hl-keyword`, `nk-tiddler-shade`), and always falls back to a Vanilla key, so a theme still renders with a palette it does not know.
- **Contrast is measured, not guessed.** `pnpm palettes` checks every palette of the repository: 7:1 for every text, the muted one too, and 4.5:1 for the titles of 24px or more (WCAG 1.4.6, level AAA), 3:1 for field borders (7:1 in Folio) and the focus outline (WCAG 1.4.11). It also checks an APCA level per role: Lc 85 for body text, Lc 75 for links, code and headings in the text, Lc 60 for the rest, Lc 45 for the site title and the tiddler titles.
- **The contrast of the text is at level AAA (WCAG 1.4.6) for a palette with the theme of the same name.** This says nothing of the other criteria of that level: the targets, for instance, are smaller with a mouse (see Density). With any other theme, the palette works in compatibility mode: it has every colour, but the theme decides where they go.
- **Links carry an icon.** Links in the text are not underlined, so a small icon follows each one: a chain for a tiddler, a broken chain for a missing tiddler, an arrow leaving a box for another site, or the logo of Wikipedia, GitHub or TiddlyWiki. Text and links are both highly contrasted, so colour alone cannot tell them apart (WCAG 1.4.1).
- **Vanilla, then nikorion Theme Base, then the theme.** Vanilla stays loaded and nothing of it is copied. The themes list nikorion Theme Base in the `dependents` of their `plugin.info`: the plugin library adds it by itself, a Node.js wiki needs `"nikorion/theme-base"` in its `tiddlywiki.info`. When two of them ship the same title, `plugin-priority` decides: 100 for the base, 110 for the themes.
- **Copies of core tiddlers** (palette chooser and editor, theme chooser, plugin lists and pages, reload warning, search results, tabs of the sidebar, title of a tiddler, drafts, date under the title, tag list, tag manager) sit in `overrides/`, and that of the body of the editor in `src/layout/overrides/`. Compare them with the core at each TiddlyWiki upgrade.
- **Descriptions**: English in the `description` field, of a palette or of a `plugin.info`. French is in `src/theme-base/language/fr-FR/descriptions.multids` for the palettes, in `description-fr-FR` for the themes and plugins of this repository, and in `src/theme-base/language/fr-FR/plugins.multids` for those of others. A change to one goes into the other.

## nikorion Theme Base: the common base

Everything in this section holds for the five themes, and under any other theme too, except what an option turns off.

**Options.** What changes the character of a theme depends on a setting, `$:/config/nikorion/theme-base/…`: colour of inline code, icons of the links, length of the lines (`full`, `column` or `sheet`), fonts, tables, relief, icons instead of buttons, sidebar, date. `options.multids` holds the values for a theme that knows nothing of this plugin: they keep its character. A nikorion theme ships its own in `overrides/theme-base-settings.multids`, which win by `plugin-priority`; a choice of the user, in the settings tab (`theme-settings.tid`), wins over both. A new rule that is a matter of taste goes behind an option; one that serves contrast, size or focus does not.

**Palettes of TiddlyWiki.** The plugin ships none and changes none: the core provides them, and the palette chooser shows them all. A palette drawn from one of them takes a title of its own, `$:/palettes/nikorion/<name>`.

**Look of Bristol.** `src/bristol/styles/look.tid`: that of Gamut, which was named Bristol at first, with the colours of Vanilla; code within the text keeps its raspberry (`code-colour` option of the common base).

**Look of Gamut.** `src/gamut/styles/look.tid`: tiddlers with a thin border and no shadow, buttons and fields with corners of 4px (7px in Kern, 2px in Folio), headings and site title in the font of the text, without a serif. No backdrop, texture or effect. The own look of Folio, Kern and Flyleaf lives in their files too, whose stylesheets carry an empty `list-after` field to come after the common base.

**Typography.** Body text at 16px, weight 400, in Noto Sans; code in JetBrains Mono, brought to the x-height of the text. Text blocks are at most 36.9em wide, so lines keep under 90 characters (80 is the limit of WCAG 1.4.8, level AAA; level AA sets none); they stand in a column in the middle of a sheet that fits what it holds: a table, a set of tabs or a block of code wraps in the column, and only what cannot wrap any further widens the sheet and leaves the column, on both sides. The title of the tiddler starts with the text. The fonts are in nikorion Theme Base (`src/theme-base/`): Noto Sans (Latin script), JetBrains Mono (Latin and Greek scripts, box drawing, arrows and maths signs, no ligatures), Domitian, a free Palatino clone for the headings of Folio, Kern and Flyleaf, and Rochester, a script font. A wiki with several themes holds them only once, and only the active theme includes their `@font-face` rules (`styles/fonts.tid`).

**Density.** No setting: the display follows the device. The other stylesheets describe the touch display, with targets of 44 × 44 px (WCAG 2.5.5). `styles/density.tid` completes it, then reduces margins, line heights and controls when no touch screen is present: 32px for most controls, never under the 24px of level AA (WCAG 2.5.8). The variable `--nk-target` holds the size of a target in each case; a new control needs both sizes.

**Controls.** Tables scroll sideways rather than overflow. Alerts, notifications, drafts, the reload banner and modal windows take the colours of the callouts. A button can take one of 3 classes: `nk-btn-primary` (main action), `nk-btn-quiet` (cancel) and `nk-btn-danger` (permanent deletion). Icon, button or switch (`styles/icon-buttons.tid`): an icon for what is done often, on what stands beside it, and understood without a word (fold, add, clear); a button with its text for what concludes or commits; a switch (`nk-switch`, on a `$checkbox`) for what is on or off. An icon with nothing to act on is greyed.

**Standard layout.** `styles/standard-layout.tid` applies only without nikorion Layout, which has its own scroll areas and widths: the grey of the sidebar, the content of its tab that scrolls alone, the place and the shade of a sticky title. In a window less than 560px high, the whole sidebar scrolls.

**Preview of a draft.** Its lines break exactly where they break in the note. nikorion Theme Base (`styles/preview.tid`, `modules/preview.js`) lays its content out at full size, in the width of the note, then reduces it with `transform: scale()`, from 14px for a text of 16px up to full size. Smaller letters (`zoom`, `font-size`) do not keep the breaks: Firefox rounds their widths to the pixels of the screen. A theme gives the width at rest, the width at full size and the smallest scale (`--nk-preview-width`, `--nk-preview-full`, `--nk-preview-least`, set for all in `styles/options.tid`).

**Palette chooser.** It replaces the one of the core with cards showing each palette’s text, paper and accents, all on one page: by theme or plugin, then those of TiddlyWiki, and last those of TiddlyWiki without a light or dark twin. Light and dark palettes stand in 2 columns, twins on the same row.

**Settings.** One tab for the 5 themes, named after the theme chosen: the common section (style of the sidebar tabs), then those of that theme.

**Editor.** With [TW-Editor](https://github.com/nikorion/TW-Editor), a CodeMirror 6 editor which gives the syntax stable class names (`tok-*`), a palette of nikorion gives the editor the colours of the theme and of the code in the notes. The themes ship no setting of that plugin; with another palette, the editor keeps its own colours.

**Bristol palettes.** *Bristol (Auto)*, the default, follows the system with *Bristol (Light)* and *Bristol (Dark)*: the colours of Vanilla held to the thresholds above, with the dark twin that Vanilla does not have: neutral greys, blue links, midnight blue titles, yellow tags, raspberry code. `scripts/bristol-palettes.mjs` generates them: change the script, then run `pnpm bristol` and `pnpm palettes`. They are the ground on which the palettes drawn from those of TiddlyWiki are compared.

**Gamut palettes.** *Gamut (Auto)*, the default, follows the system with *Gamut (Light)* and *Gamut (Dark)*: neutral greys and frank colours held to the thresholds above. `scripts/gamut-palettes.mjs` generates them from 8 hues, in the numbered steps of Flexoki, and from the colours chosen one by one for the links, the tags, the buttons, the bar of the quotes and the highlighted text: change the script, then run `pnpm gamut` and `pnpm palettes`. The table that gives a role to each key of Vanilla (`scripts/palette-keys.mjs`) is shared with Bristol, Flexoki 2, Folio and Flyleaf: after a change there, run `pnpm bristol`, `pnpm flexoki`, `pnpm folio` and `pnpm flyleaf` too.

## Flyleaf

Flyleaf has the look of a new book in spring. It follows Folio, the reference for a new theme: the same options of the common base, the same link rules, one stylesheet per subject. It has no image, no script and no setting of its own.

**Look.** `styles/tiddlers.tid`: the strip of the binding, the shade of the fold and the edge of the next page, all made of one background and one shadow; on a narrow screen, the strip and the shade get thinner so as not to reach the text. `styles/corners.tid`: the outline of a leaf, two lengths held by `--nk-leaf` and `--nk-leaf-large`. `styles/titles.tid`: the italics and the line under h1.

**Flyleaf palettes.** *Flyleaf (Auto)*, the default, follows the system with *Flyleaf (Light)* and *Flyleaf (Dark)*. `scripts/flyleaf-palettes.mjs` generates them from 8 hues and a grey with a very light breath of green, and no other base hue: the leaf green comes from the green, the apple blossom from the red. `SPEC`, at the top of the script, holds every choice; a colour written there in hexadecimal was kept by eye and stays as it is. Change the script, then run `pnpm flyleaf` and `pnpm palettes`.

## Folio

Folio has the look of printing paper and ink: no reflection, no metal, no sparkles. It was named Flexoki-APCA until 2026-12-21. Headings are in Domitian, never bold; the site title is in Rochester, or in Domitian through a setting. The corners are square, as those of cut paper (`styles/corners.tid`).

**Folio palettes.** *Folio (Auto)*, the default, follows the system with *Folio (Light)* and *Folio (Dark)*: the colours of [Flexoki](https://stephango.com/flexoki) reworked for contrast. `scripts/folio-palettes.mjs` generates them: never edit them by hand, change the script, then run `pnpm folio` and `pnpm palettes`. They have 3 layers, like the Flexoki palettes of the core: base colours, roles (text, muted text, link…), then the Vanilla keys, which point to a role. For each text role, the script moves from the Flexoki step towards more contrast until the role reaches its thresholds. Inline code is the same in every theme: the colour of the text around it, tinged with a grey of the palette, or with the colour of the callout or the table that holds it, on a translucent ground of that tone (`styles/typography.tid` of nikorion Theme Base).

**Flexoki 2 palettes.** *Flexoki 2 (Light)*, *(Dark)* and *(Auto)* belong to no theme: the published steps of Flexoki, listed in the `PUBLISHED` table of `scripts/flexoki-palettes.mjs`, with a leaf green instead of its olive for success and keywords. Change the script, then run `pnpm flexoki` and `pnpm palettes`. The *2* tells them from the Flexoki palettes of the core.

**Shadow.** The shadow under the tiddlers, light in light mode, deep in dark mode, is on by default and can be turned off in the settings tab; the palette gives its colours and strength (`nk-tiddler-shade-near`, `nk-tiddler-shade-far`, `nk-tiddler-shade-deep`), `styles/tiddlers-paper.tid` its size. With the palettes of Folio, the tiddlers have no border (`nk-tiddler-edge` is transparent): the shadow alone sets them off from the page.

**Paper grain.** The tiddlers have the faint honeycomb emboss of a drawing paper. It is on by default and can be turned off in the settings tab. `styles/tiddlers-grain.tid` picks one of 2 small tiles, for a light or a dark paper, from the background colour of the tiddlers, so it works with any palette. The tabs and the headings of the tables have it too; on their grey, a light paper takes a third, softer tile, so that the grain looks as strong there as around them. `scripts/grain.mjs` draws the tiles into `src/folio/images/` and sets their strength.

**Gouache.** The tags have a light texture instead, that of paint laid by hand; so do the headings of the callouts, the code blocks and the coloured tables of TW-Components when the brushstrokes below are turned off. It follows the setting of the paper grain. `scripts/gouache.mjs` draws its 2 tiles; `scripts/kinds.mjs` picks the colours, as deep as the contrast of the text allows.

**Brushstrokes.** By default, the callouts, badges, cards and code blocks of TW-Components, the tables, the bar of the quotes, the rules and the highlighted text are painted with a brush: gouache with faint streaks in dark mode, flat printing ink in light mode, with the same outline. The grain of the paper shows in the ink, a thin film, and not in the gouache, which fills it. The setting `$:/config/nikorion/folio/component-paint` (`brush` or `flat`) goes back to the flat blocks, with the gouache above. `scripts/brush.mjs` draws the outlines (`styles/brush-shapes.tid`, `clip-path` polygons), the streaks and the ends of the rows; `styles/brush.tid` lays them out. The outlines only cut the grounds that the palette gives and the streaks only darken, in dark mode alone: no contrast goes down. A table cell is not cut, since the menu of a tag in it would be too: what lies under the table (the paper, a callout, a card, the cell of another table) is laid over its end instead, in its colour. A highlighted passage goes on from line to line: its ends are images, repeated for each line, in the colour of the palette or of the callout.

## Kern

Kern is the first nikorion theme, named Folio until 2026-12-21, rebuilt on nikorion Theme Base. On top of it, its own stylesheets set the site title and the headings in Domitian with discretionary ligatures, the h1 centred between two rules, the h2 followed by a rule, the h3 in the text font, bold; the rule between parts of a text (`<hr>`) with the goat logo, inlined in the colour of the text without a CSS mask; a double border around tiddlers; the text in Noto Sans at 16px; the coloured blocks `info0`, `interro0` and `alert0` in Verdana, kept for older notes (new ones use the callouts of TW-Components); and the colour of the footnote counter of Kookma Refnotes.

Its default palette is *Kern (Auto)*, of the nikorion Theme Base plugin, with *Kern (Light)* and *Kern (Dark)*. *Kern (Auto)* (`kern-auto.tid`, generated) takes each value from `pick/kern.tid`, which reads the light or dark palette named in `$:/config/nikorion/palettes/kern-light` and `kern-dark` according to `$:/info/browser/darkmode`, and follows the links between its colours within it. So no Auto palette holds base colours. The *nikorion Palettes* settings tab lists the light palettes and the dark ones, sorted by the background colour of their tiddlers whatever their `color-scheme` field says (`src/theme-base/ui/dark-list.tid`, also read by the palette chooser). Kern (Light) and Kern (Dark) also give the colours of code highlighting, one hue for each kind of token (`nk-hl-*` keys), which the common base applies in every theme, to the notes and to the CodeMirror 6 editor. Both files are generated by `scripts/kern-palettes.mjs`: never edit them by hand, change the script, then run `pnpm kern` and `pnpm palettes`. It builds 8 hues and a grey in regular steps, even to the eye (OKLCH), after the extended palette of Flexoki; each role takes the step that holds its contrast. The 3 layers are those of Folio, with base colours named by hue and step (`nk-kern-blue-700`), and the script adds the computed tones of the effects, callouts and tables.

**Effects.** 6 visual effects, of Kern only, can be turned on one by one in its settings tab: chrome on the tiddler titles, iridescent titanium on headings and on the site title, a metal border around tiddlers, glossy paper and sparkles. Glossy paper alone is on by default. The sparkles are silver, like a thin layer of ice, or multicoloured, at your choice. They are pure CSS and never apply in forced-colour mode. Their tones are `nk-*` keys of the nikorion palettes, those of Folio included, computed by `scripts/effects.mjs`; with another palette, an effect without its tones leaves the plain look, except the sparkles, which turn silver.

Kern uses the same fonts as Folio, except Rochester.

## Files

| File | Role |
|---|---|
| `src/<theme>/` | Sources of a theme plugin |
| `src/<theme>/styles/` | Stylesheets |
| `src/<theme>/palettes/` | Default palette of the theme |
| `src/theme-base/` | nikorion Theme Base plugin: the common stylesheets and the tiddlers of the core they need changed, the options; the palettes, their Auto switch and its settings; the fonts, with their licences and their `@font-face` rules; the line between a draft and its preview |
| `src/layout/` | nikorion Layout plugin: page layout with separate scroll areas, the sidebar at the left, an overview of the story at the right, one page or two side by side, and a line to share the width |
| `src/lucide-core/` | Lucide Core, the plugin of pmario, copied unmodified from [its repository](https://github.com/pmario/lucide-tiddlywiki-plugin) (folder `plugins/tiddlywiki/lucide-core`, commit `c67eedf`, 5 November 2026). Never edit it here: to update it, replace the whole folder, then raise the version of the themes if their look changes. `writeBack.exclude` protects it from edits made in the dev wiki |
| `src/<theme>/overrides/` | Vanilla settings and copies of core tiddlers |
| `src/<theme>/language/` | Readme, licence, history and settings in English and French |
| `wiki/` | Dev wiki: Dashboard, Demo, Plugins demo, Highlight demo, Inventory |
| `demo/` | Settings of the demo |
| `design/` | Notes on the visual design of TiddlyWiki, in French |
| `scripts/` | Generators of the palettes, backdrops, paper grain, gouache and brushstrokes; contrast checks; check of the demo theme |
| `package.json` | Commands and write-back rules (`twDev.writeBack`) |

## Glossary

- **APCA**: Accessible Perceptual Contrast Algorithm, a contrast measure planned for future WCAG versions. It gives a level in Lc; a higher level means easier reading.
- **AAA**: the highest of the 3 levels of WCAG (A, AA, AAA).
- **palette**: the set of named colours a wiki uses, one tiddler with a value for each key such as `page-background` or `foreground`.
- **shadow tiddler**: a tiddler that a plugin ships. A real tiddler with the same title replaces it while it exists.
- **WCAG**: Web Content Accessibility Guidelines, the accessibility rules of the web.

## Licence

MIT licence, see `LICENSE`. The Domitian font is by (URW)++ Design & Development and Daniel Benjamin Miller, under the SIL Open Font License 1.1 (`src/theme-base/files/Domitian-OFL.txt`). The Noto Sans font is by The Noto Project Authors, under the same licence (`src/theme-base/files/NotoSans-OFL.txt`). The JetBrains Mono font is by The JetBrains Mono Project Authors, under the same licence (`src/theme-base/files/JetBrainsMono-OFL.txt`). The Rochester font is by Gillian Fisher for Font Diner, under the Apache License 2.0 (`src/theme-base/files/Rochester-LICENSE.txt`). The colours of the Folio and Flexoki 2 palettes come from Flexoki by Steph Ango, under the MIT licence. The icons of `src/lucide-core/` are by the Lucide and Feather contributors, and the plugin by pmario, under the ISC licence (`licences-lucide-core.txt`).
