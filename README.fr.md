# TW-Folio

[English](README.md) · **Français**

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

Folio est un thème TiddlyWiki pensé pour la lecture. Il s’appuie sur le thème Vanilla et livre sa propre palette, si bien qu’un seul plugin apporte toute l’apparence : feuilles de style, réglages de Vanilla, surcharges de shadow tiddlers tiers et couleurs.

> [!WARNING]
> Folio est expérimental. La version 0.1.0 réunit deux plugins plus anciens, PKM Theme et PKM Palette, sans changer leur apparence. La refonte, avec une variante claire et une variante sombre, vient ensuite.

## Comment le thème est construit

- Vanilla reste chargé comme dépendance (`dependents` de `plugin.info`) et rien n’en est copié. Il n’y a donc rien à mettre à jour à la main quand TiddlyWiki lui-même est mis à jour.
- `src/folio/overrides/vanilla-settings.multids` contient les valeurs de l’auteur pour les réglages de Vanilla : polices, tailles, largeur de la barre latérale, image de fond.
- `src/folio/styles/` contient 7 feuilles de style, titrées `$:/themes/nikorion/folio/styles/*` comme l’arborescence des sources. Elles ne contiennent aucune couleur en dur : elles lisent les clés de la palette comme variables CSS (`--tpc-<clé>`).
- `src/folio/palettes/` contient la palette *Folio Light* (`$:/themes/nikorion/folio/palettes/light`) et un tiddler `$:/palette` qui la sélectionne tant que Folio est le thème actif.
- `src/folio/overrides/` contient des tiddlers qui portent le titre d’un shadow tiddler du cœur, du thème Vanilla ou d’un plugin tiers, et le remplacent donc.
- `plugin-priority` 100 fait enregistrer le plugin après le cœur (0), les autres thèmes et tous les plugins ordinaires (1) : ses shadow tiddlers l’emportent toujours.

Un thème ne peut pas se sélectionner lui-même : TiddlyWiki lit `$:/theme` avant de charger les plugins de thème. Sélectionnez Folio dans *Panneau de contrôle > Apparence > Thème*, ou créez un tiddler `$:/theme` dont le texte est `$:/themes/nikorion/folio`.

## Installer le thème

Depuis les sources, reliez `src/folio` sous le nom `nikorion/folio` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, puis ajoutez `"nikorion/folio"` aux `plugins` du `tiddlywiki.info` du wiki. Gardez `tiddlywiki/vanilla` dans ses `themes` : Folio en a besoin.

Folio demande TiddlyWiki 5.3.5 ou plus récent, et les polices Inter, Palatino Linotype et JetBrains Mono installées sur la machine.

## Travailler sur le thème

```bash
pnpm install
pnpm dev      # wiki de dev avec rechargement à chaud ; l’URL (port libre aléatoire) s’affiche au démarrage
pnpm build    # dist/TW-Folio-Plugin.json et la démo dans docs/
```

Dans le wiki de dev (`wiki/`), tout ce que vous créez ou modifiez dans le navigateur est réécrit dans `src/folio/` tant que `pnpm dev` tourne. Le tiddler *Edits here become the theme* en explique les règles, et le tiddler *Playground* montre chaque partie du thème.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/folio/plugin.info` | Métadonnées du plugin et `plugin-priority` |
| `src/folio/styles/*.tid` | Feuilles de style taguées `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | La palette et sa sélection par défaut |
| `src/folio/images/` | Logo du filet horizontal et image de fond |
| `src/folio/overrides/*` | Surcharges de shadow tiddlers |
| `src/folio/language/` | Readme, licence et historique en anglais et en français |

## Licence

Licence MIT, voir `LICENSE`. La feuille de coloration du code est le thème Obsidian de highlight.js, porté par Alexander Marenin (licence BSD 3-Clause).
