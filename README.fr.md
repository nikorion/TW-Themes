# TW-Themes

[English](README.md) · **Français**

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes réunit les thèmes TiddlyWiki de nikorion et les outils pour les concevoir. Chaque thème est un plugin dont les sources sont dans `src/<thème>/`. Un seul wiki de dev les montre tous : vous y choisissez le thème actif et sa palette, vérifiez son rendu sur une page Specimen et le modifiez depuis le navigateur. Une démo en lecture seule montre la même page Specimen avec chaque thème.

Le dépôt contient 1 thème pour l’instant : Folio.

## Travailler sur les thèmes

```bash
pnpm install
pnpm dev      # wiki de dev avec rechargement à chaud ; l’URL (port libre aléatoire) s’affiche au démarrage
pnpm build    # dist/TW-<Thème>-Plugin.json pour chaque thème, et la démo dans docs/
pnpm palettes # Folio : régénère palettes/auto.tid, vérifie les clés et les contrastes
pnpm flexoki  # Folio : régénère les palettes Flexoki 2.0 depuis scripts/flexoki-palettes.mjs
```

Les commandes s’appuient sur le dépôt voisin `tw-dev`, qui fait tourner le serveur de dev.

## Le wiki de dev

Le wiki de dev (`wiki/`) s’ouvre sur 4 tiddlers :

- *Dashboard* liste les thèmes avec leur version, leur dossier source et leur nombre de palettes. Ses boutons choisissent le thème actif et sa palette.
- *Specimen* montre chaque partie de l’interface que le thème met en forme : titres, texte, listes, citations, tableaux, code, une image, boutons, champs de formulaire, un bloc repliable, des onglets, une fenêtre modale et une notification. Il commence par les mêmes boutons que le Dashboard.
- *Edits here become the theme* explique comment les modifications faites dans le navigateur arrivent dans les sources (section suivante).
- *Playground* est l’ancienne vitrine de Folio.

Un bouton soleil et lune, dans la barre d’outils de la page, fait passer le thème actif de sa palette claire à sa palette sombre. Il n’apparait que si le thème a les deux ; un thème à palette unique la garde. Quand le thème a plusieurs paires, le bouton passe à la jumelle de la palette actuelle : même titre, avec `light` et `dark` échangés (par exemple Flexoki Light 2.0 et Flexoki Dark 2.0).

Activer un thème supprime `$:/palette` au lieu de le régler. TiddlyWiki n’enregistre que les shadow tiddlers du thème actif : les palettes d’un autre thème n’existent pas tant qu’il n’est pas actif. Une fois `$:/palette` supprimé, le shadow `$:/palette` du nouveau thème s’applique (*Folio Auto* pour Folio), sinon celui du cœur (Vanilla).

## Modifications réécrites dans les sources

Tant que `pnpm dev` tourne, tout ce que vous créez ou modifiez dans le navigateur est écrit dans les sources d’un thème et supprimé de `wiki/tiddlers/` :

- un tiddler qu’un thème livre déjà met à jour son fichier source ;
- un tiddler que plusieurs thèmes livrent (le même réglage Vanilla, par exemple) met à jour le fichier du thème actif. Un tiddler que seuls des thèmes inactifs livrent compte comme nouveau pour le thème actif, puisque le navigateur n’a que les tiddlers du thème actif ;
- un nouveau tiddler va dans le thème auquel son titre appartient (`$:/themes/nikorion/<thème>/…`), sinon dans le thème actif ;
- dans ce thème, une feuille de style va dans `styles/`, une image dans `images/`, tout le reste dans `overrides/`.

Les tiddlers qui étaient déjà des fichiers du wiki de dev au démarrage du serveur restent dans le wiki, tout comme `$:/theme` et `$:/palette`. Ces 2 tiddlers gardent le choix fait dans le Dashboard : git les ignore, donc chaque ordinateur garde le sien. Les règles sont fixées dans le champ `twDev.writeBack` de `package.json` et appliquées par `tw-dev`.

## Ajouter un thème

1. Créez `src/<thème>/plugin.info` avec le titre `$:/themes/nikorion/<thème>` et `"plugin-type": "theme"`.
2. Reliez `src/<thème>` sous le nom `nikorion/<thème>` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, pour que TiddlyWiki trouve le plugin.
3. Ajoutez `"nikorion/<thème>"` aux `plugins` de `wiki/tiddlywiki.info`.
4. Titrez ses palettes sous le titre du thème suivi de `/` (par exemple `$:/themes/nikorion/<thème>/palettes/dark`) et taguez-les `$:/tags/Palette`, pour que le Dashboard les compte.
5. Donnez à chaque palette un champ `color-scheme` : `light`, `dark`, ou `light dark` pour une palette qui suit le système. Le bouton clair et sombre demande une palette `light` et une palette `dark`.

La construction produit alors `dist/TW-<Thème>-Plugin.json` et ajoute le thème à la démo sans autre changement.

## La démo

`pnpm build` écrit la démo dans `docs/`. C’est le wiki de dev sans le Dashboard, le Playground ni les outils de modification : elle s’ouvre sur la page Specimen avec Folio, et ses boutons changent de thème et de palette. Les fichiers de `demo/` fixent le thème et la page d’ouverture, et masquent les boutons qui créent ou modifient des tiddlers.

## Folio

Folio est un thème pensé pour la lecture. Il s’appuie sur le thème Vanilla et fonctionne avec n’importe quelle palette. Il livre aussi 2 paires de palettes claire et sombre, *Folio Light* et *Folio Dark*, puis *Flexoki Light 2.0* et *Flexoki Dark 2.0* (Flexoki retravaillé pour le contraste), et une palette *Folio Auto* qui suit le réglage clair ou sombre du système.

> [!WARNING]
> Folio est expérimental : sa refonte est en cours. La version 0.1.0 a réuni 2 plugins plus anciens, PKM Theme et PKM Palette (PKM pour <i lang="en">personal knowledge management</i>, gestion des connaissances personnelles) ; les palettes sont la première partie de la refonte.

## Comment Folio est construit

- Vanilla reste chargé comme dépendance (`dependents` de `plugin.info`) et rien n’en est copié. Il n’y a donc rien à mettre à jour à la main quand TiddlyWiki lui-même est mis à jour.
- `src/folio/overrides/vanilla-settings.multids` contient les valeurs de l’auteur pour les réglages de Vanilla : polices, tailles, largeur de la barre latérale, image de fond.
- `src/folio/styles/` contient 7 feuilles de style, titrées `$:/themes/nikorion/folio/styles/*` comme l’arborescence des sources. Elles ne contiennent aucune couleur en dur : elles lisent les clés de la palette comme variables CSS (`--tpc-<clé>`), et seulement les clés que toute palette possède (celles de la palette Vanilla du cœur), pour que n’importe quelle palette fonctionne.
- Quelques clés optionnelles de Folio (`nk-hljs-*` pour la coloration du code, `nk-site-title-shadow`) ne sont pas standard : `palettes/fallbacks.tid` donne leur valeur quand la palette actuelle ne les a pas, et `styles/properties.tid` les émet comme variables CSS.
- `src/folio/palettes/` contient 5 palettes, et chacune donne une valeur à toutes les clés de Vanilla. *Folio Light* et *Folio Dark* ne portent que ces clés. *Flexoki Light 2.0* et *Flexoki Dark 2.0* (générées) sont bâties en 3 couches, comme les palettes Flexoki du cœur : couleurs de base de [Flexoki](https://stephango.com/flexoki), rôles (texte, texte atténué, lien…), puis clés de Vanilla, chaque couche désignant la précédente par `<<colour …>>`. Leurs clés internes (`nk-flexoki-*`) ne sont lues que par la palette, jamais par les feuilles de style. *Folio Auto* (`auto.tid`, généré) prend chaque valeur dans `pick.tid`, qui lit la palette claire ou sombre désignée par `$:/config/nikorion/folio/palette-light` et `palette-dark` (Folio Light et Dark par défaut, n’importe quelle palette dans l’onglet de réglages) selon `$:/info/browser/darkmode` ; la bascule se fait en direct quand le réglage du système change (TiddlyWiki 5.4 ou plus récent). Elle liste aussi les clés internes de toutes les palettes, pour que leurs liens `<<colour …>>` se résolvent encore quand *Folio Auto* est la palette actuelle. Un tiddler `$:/palette` sélectionne *Folio Auto* tant que Folio est le thème actif et que le wiki n’a pas son propre `$:/palette`.
- `src/folio/overrides/` contient des tiddlers qui portent le titre d’un shadow tiddler du cœur, du thème Vanilla ou d’un plugin tiers, et le remplacent donc.
- `plugin-priority` 100 fait enregistrer le plugin après le cœur (0), les autres thèmes et tous les plugins ordinaires (1) : ses shadow tiddlers l’emportent toujours.

Après toute modification de `light.tid`, `dark.tid` ou `fallbacks.tid`, lancez `pnpm palettes`. Le script réécrit `auto.tid` et vérifie chaque couleur de texte sur son fond : un rapport d’au moins 7:1 pour le texte, comme le demande le niveau AAA des règles pour l’accessibilité des contenus web (WCAG 1.4.6), plus un contraste APCA (Accessible Perceptual Contrast Algorithm) de Lc 74 pour le texte courant, les liens et le code, de Lc 60 pour les commentaires de code, et 3:1 pour les icônes. Il n’a besoin d’aucune dépendance.

Les palettes Flexoki 2.0 ne se modifient pas à la main : changez les rôles ou les clés dans `scripts/flexoki-palettes.mjs`, puis lancez `pnpm flexoki` et `pnpm palettes`. Pour chaque rôle de texte, le script part du palier de Flexoki et avance d’un palier à la fois vers plus de contraste, jusqu’à ce que chaque paire du rôle atteigne son seuil.

## Installer Folio

Depuis les sources, reliez `src/folio` sous le nom `nikorion/folio` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, puis ajoutez `"nikorion/folio"` aux `plugins` du `tiddlywiki.info` du wiki. Gardez `tiddlywiki/vanilla` dans ses `themes` : Folio en a besoin.

Un thème ne peut pas se sélectionner lui-même : TiddlyWiki lit `$:/theme` avant de charger les plugins de thème. Sélectionnez Folio dans *Panneau de contrôle > Apparence > Thème*, ou créez un tiddler `$:/theme` dont le texte est `$:/themes/nikorion/folio`.

Folio demande TiddlyWiki 5.3.5 ou plus récent, et les polices Inter, Palatino Linotype et JetBrains Mono installées sur la machine.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/<thème>/` | Sources d’un plugin de thème |
| `wiki/` | Wiki de dev : Dashboard, Specimen, boutons de thème et de palette |
| `demo/` | Réglages de la démo : thème, page d’ouverture, boutons masqués |
| `design/` | Savoir sur le design visuel de TiddlyWiki, en français |
| `package.json` | Scripts et règles de réécriture (`twDev.writeBack`) |
| `scripts/palettes.mjs` | Génère *Folio Auto*, vérifie les clés et les contrastes |
| `scripts/flexoki-palettes.mjs` | Génère *Flexoki Light 2.0* et *Flexoki Dark 2.0* |
| `scripts/contrast.mjs` | Rapport WCAG 2 et contraste APCA, communs aux 2 scripts |
| `src/folio/styles/*.tid` | Feuilles de style taguées `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | Les palettes, les valeurs de repli des clés optionnelles et la sélection par défaut |
| `src/folio/default-config.multids` | Palettes claire et sombre par défaut de *Folio Auto* |
| `src/folio/images/` | Logo du filet horizontal et image de fond |
| `src/folio/overrides/*` | Surcharges de shadow tiddlers |
| `src/folio/language/` | Readme, licence et historique en anglais et en français |

## Glossaire

- **palette** : l’ensemble des couleurs nommées qu’utilise un wiki, un tiddler qui donne une valeur à chaque clé comme `page-background` ou `foreground`.
- **shadow tiddler** : un tiddler livré par un plugin. Un vrai tiddler du même titre le remplace tant qu’il existe.

## Licence

Licence MIT, voir `LICENSE`. La feuille de coloration du code de Folio est le thème Obsidian de highlight.js, porté par Alexander Marenin (licence BSD 3-Clause).
