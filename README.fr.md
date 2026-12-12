# TW-Themes

[English](README.md) · **Français**

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes réunit les thèmes TiddlyWiki de nikorion et les outils pour les concevoir. Chaque thème est un plugin dont les sources sont dans `src/<thème>/`. Un seul wiki de dev les montre tous : vous y choisissez le thème actif et sa palette, vérifiez son rendu sur une page Specimen et le modifiez depuis le navigateur. Une démo en lecture seule montre la même page Specimen avec chaque thème.

Le dépôt contient 2 thèmes pour l’instant : Folio et Flexoki-APCA.

## Travailler sur les thèmes

```bash
pnpm install
pnpm dev      # wiki de dev avec rechargement à chaud ; l’URL (port libre aléatoire) s’affiche au démarrage
pnpm build    # dist/TW-<Thème>-Plugin.json pour chaque thème, et la démo dans docs/
pnpm palettes # régénère la palette Auto de chaque thème, vérifie les clés et les contrastes
pnpm flexoki  # Flexoki-APCA : régénère ses palettes claire et sombre depuis scripts/flexoki-palettes.mjs
```

Les commandes s’appuient sur le dépôt voisin `tw-dev`, qui fait tourner le serveur de dev.

## Le wiki de dev

Le wiki de dev (`wiki/`) s’ouvre sur le Dashboard. Ses principaux tiddlers :

- *Dashboard* liste les thèmes avec leur version, leur dossier source et le nom de leurs palettes (pour Vanilla, la palette Vanilla du cœur). Ses boutons radio choisissent le thème actif et sa palette. Avec Vanilla et Flexoki-APCA, la liste des palettes propose aussi les palettes Flexoki d’origine de TiddlyWiki (*Flexoki Light* et *Flexoki Dark*), pour les comparer aux palettes retravaillées.
- *Specimen* montre chaque partie de l’interface que le thème met en forme : titres, texte, listes, citations, tableaux, code, une image, boutons, champs de formulaire, un bloc repliable, des onglets, une fenêtre modale et une notification.
- *Edits here become the theme* explique comment les modifications faites dans le navigateur arrivent dans les sources (section suivante).
- *Inventory* liste tous les tiddlers enregistrés dans le wiki lui-même, hors des plugins et des thèmes : contenu, surcharges de tiddlers livrés, interface et procédures, autres tiddlers système et traductions, chaque groupe trié par type de contenu.

Un bouton soleil et lune, dans la barre d’outils de la page, fait passer le thème actif de sa palette claire à sa palette sombre. Il n’apparait que si le thème a les deux ; un thème à palette unique la garde. Quand le thème a plusieurs paires, le bouton passe à la jumelle de la palette actuelle : même titre, avec `light` et `dark` échangés (par exemple Flexoki-APCA Light et Flexoki-APCA Dark).

Activer un thème supprime `$:/palette` au lieu de le régler. TiddlyWiki n’enregistre que les shadow tiddlers du thème actif : les palettes d’un autre thème n’existent pas tant qu’il n’est pas actif. Une fois `$:/palette` supprimé, le shadow `$:/palette` du nouveau thème s’applique (*Folio Auto* pour Folio, *Flexoki-APCA Auto* pour Flexoki-APCA), sinon celui du cœur (Vanilla). Le Dashboard liste quand même les palettes d’un thème inactif : il les lit dans le tiddler du plugin lui-même.

## Modifications réécrites dans les sources

Tant que `pnpm dev` tourne, tout ce que vous créez ou modifiez dans le navigateur est écrit dans les sources d’un thème et supprimé de `wiki/tiddlers/` :

- un tiddler qu’un thème livre déjà met à jour son fichier source ;
- un tiddler que plusieurs thèmes livrent va au thème auquel son titre appartient (`$:/themes/nikorion/<thème>/…`), même inactif, sinon au thème actif (le même réglage de Vanilla, par exemple). Un tiddler que seuls des thèmes inactifs livrent compte comme nouveau pour le thème actif, puisque le navigateur n’a que les tiddlers du thème actif ;
- un nouveau tiddler va dans le thème auquel son titre appartient (`$:/themes/nikorion/<thème>/…`), sinon dans le thème actif (Flexoki-APCA quand Vanilla est actif) ;
- dans ce thème, une surcharge (titre que livre déjà le cœur, Vanilla ou un plugin tiers du wiki, ou titre en `$:/core/`, `$:/language/`, `$:/palettes/`, `$:/plugins/`) va dans `overrides/`, une image dans `images/`, une feuille de style dans `styles/`, une palette dans `palettes/`, des procédures (tag `$:/tags/Global` ou `$:/tags/Macro`) dans `procedures/`, un morceau d’interface (autre tag `$:/tags/…`) dans `ui/`, un réglage `$:/config/…` dans `config/`, tout le reste dans `content/`. Le serveur ne voit pas les shadow tiddlers du navigateur : il reconnaît une surcharge en lisant sur le disque le cœur, Vanilla et les fichiers de plugins du wiki.
- un tiddler supprimé dans le navigateur supprime aussi sa source (son fichier, ou sa ligne d’un `.multids`). Sans cela, il reviendrait comme tiddler du thème : supprimer un tiddler qui n’existe plus que dans un plugin ne change rien pour le serveur de TiddlyWiki. Le navigateur prévient donc directement le serveur de `tw-dev`. Avant, il demande confirmation en nommant le fichier ou la ligne, et en disant ce que git pourra rendre (fichier commité, modifié ou jamais commité).

Les tiddlers qui étaient déjà des fichiers du wiki de dev au démarrage du serveur restent dans le wiki, tout comme `$:/theme` et `$:/palette`. Ces 2 tiddlers gardent le choix fait dans le Dashboard : git les ignore, donc chaque ordinateur garde le sien. Les règles sont fixées dans le champ `twDev.writeBack` de `package.json` et appliquées par `tw-dev`. Le Dashboard du wiki de dev les résume sous le tableau des thèmes et renvoie au tiddler *Edits here become the theme*, qui les donne en entier.

## Ajouter un thème

1. Créez `src/<thème>/plugin.info` avec le titre `$:/themes/nikorion/<thème>` et `"plugin-type": "theme"`.
2. Reliez `src/<thème>` sous le nom `nikorion/<thème>` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, pour que TiddlyWiki trouve le plugin.
3. Ajoutez `"nikorion/<thème>"` aux `plugins` de `wiki/tiddlywiki.info`.
4. Titrez ses palettes sous le titre du thème suivi de `/` (par exemple `$:/themes/nikorion/<thème>/palettes/dark`) et taguez-les `$:/tags/Palette`, pour que le Dashboard les liste.
5. Donnez à chaque palette un champ `color-scheme` : `light`, `dark`, ou `light dark` pour une palette qui suit le système. Le bouton clair et sombre demande une palette `light` et une palette `dark`.

La construction produit alors `dist/TW-<Thème>-Plugin.json` et ajoute le thème à la démo sans autre changement.

## La démo

`pnpm build` écrit la démo dans `docs/`. C’est le wiki de dev sans les outils de modification : elle s’ouvre sur le Dashboard, dont les boutons radio changent de thème et de palette, et sur la page Specimen, avec Flexoki-APCA. Le Dashboard de la démo omet ce qui ne vaut que dans le wiki de dev (où vont les modifications). Les fichiers de `demo/` fixent le thème et la page d’ouverture, et masquent les boutons qui créent ou modifient des tiddlers.

## Folio

Folio est un thème pensé pour la lecture. Il s’appuie sur le thème Vanilla et fonctionne avec n’importe quelle palette. Il livre aussi 3 palettes : *Folio Light*, *Folio Dark*, et *Folio Auto*, qui suit le réglage clair ou sombre du système.

> [!WARNING]
> Folio est expérimental : sa refonte est en cours. La version 0.1.0 a réuni 2 plugins plus anciens, PKM Theme et PKM Palette (PKM pour <i lang="en">personal knowledge management</i>, gestion des connaissances personnelles) ; les palettes sont la première partie de la refonte.

## Comment Folio est construit

- Vanilla reste chargé comme dépendance (`dependents` de `plugin.info`) et rien n’en est copié. Il n’y a donc rien à mettre à jour à la main quand TiddlyWiki lui-même est mis à jour.
- `src/folio/overrides/vanilla-settings.multids` contient les valeurs de l’auteur pour les réglages de Vanilla : polices, tailles, largeur de la barre latérale.
- `src/folio/styles/` contient 10 feuilles de style, titrées `$:/themes/nikorion/folio/styles/*` comme l’arborescence des sources. Elles ne contiennent aucune couleur en dur : elles lisent les clés de la palette comme variables CSS (`--tpc-<clé>`), et seulement les clés que toute palette possède (celles de la palette Vanilla du cœur), pour que n’importe quelle palette fonctionne.
- Quelques clés optionnelles de Folio (`nk-hljs-*` pour la coloration du code, `nk-site-title-shadow`) ne sont pas standard : `palettes/fallbacks.tid` donne leur valeur quand la palette actuelle ne les a pas, et `styles/properties.tid` les émet comme variables CSS.
- `src/folio/palettes/` contient 3 palettes, et chacune donne une valeur à toutes les clés de Vanilla. *Folio Light* et *Folio Dark* ne portent que ces clés. *Folio Auto* (`auto.tid`, généré) prend chaque valeur dans `pick.tid`, qui lit la palette claire ou sombre désignée par `$:/config/nikorion/folio/palette-light` et `palette-dark` (Folio Light et Dark par défaut, n’importe quelle palette dans l’onglet de réglages) selon `$:/info/browser/darkmode` ; la bascule se fait en direct quand le réglage du système change (TiddlyWiki 5.4 ou plus récent). Un tiddler `$:/palette` sélectionne *Folio Auto* tant que Folio est le thème actif et que le wiki n’a pas son propre `$:/palette`.
- `styles/backdrop.tid` donne à la page un fond uni, la clé de Vanilla `page-background`, sous un grain d’acier brossé usé : il suit n’importe quelle palette. Le grain réunit l’usure, un grain fin et 3 familles de liserés inclinés, par zones, en une seule image SVG à la taille de la fenêtre. Flexoki-APCA livre la même feuille. Les deux sont écrites par `pnpm backdrop` (`scripts/backdrop.mjs`) : modifiez le script, pas les feuilles.
- `styles/links.tid` place une petite icône après chaque lien du texte d’un tiddler : un maillon pour un tiddler, un maillon brisé pour un tiddler qui n’existe pas encore, une flèche qui sort d’une boîte pour un autre site. Les liens ne sont pas soulignés, et avec un texte et des liens tous deux à 7:1 sur le fond, leur clarté ne peut pas s’écarter de celle du texte des 3:1 que demande le critère WCAG 1.4.1 : l’icône est l’indice qui ne dépend pas de la couleur. Elle est dessinée sur une espace insécable, donc elle ne passe jamais seule à la ligne. Flexoki-APCA livre la même feuille.
- `styles/focus.tid` place le contour du focus clavier des champs de saisie un pixel plus à l’intérieur que Vanilla. La bordure d’un champ doit contraster à 3:1 avec le tiddler (WCAG 1.4.11) ; le contour de Vanilla la recouvrait, et seule la moitié du contour changeait assez quand le champ prend le focus. Les 2 px du contour se posent maintenant sur le fond du champ (WCAG 2.4.13, niveau AAA). Flexoki-APCA livre la même feuille.
- `overrides/palette-switcher.tid` et `overrides/palette-preview.tid`, avec `styles/palette-chooser.tid` (copies identiques dans les deux thèmes), remplacent le sélecteur de palettes du cœur (*Panneau de contrôle → Apparence → Palette*) : deux onglets, les palettes de TiddlyWiki (claires, puis sombres) et les palettes personnalisées et tierces (par thème ou plugin, puis celles du wiki), chaque palette en carte avec un échantillon de son texte sur son papier et sa page, et une pastille par accent. Le cœur montrait sept cases, surtout des gris, laissées vides pour une palette Auto, dont les valeurs se calculent à l’affichage ; le nouvel aperçu rend chaque valeur avec la palette prévisualisée. Les palettes Auto n’y figurent pas : le thème choisit la sienne. Ces deux titres sont des extraits du cœur : les comparer avec le cœur à chaque nouvelle version de TiddlyWiki.
- `src/folio/overrides/` contient des tiddlers qui portent le titre d’un shadow tiddler du cœur, du thème Vanilla ou d’un plugin tiers, et le remplacent donc.
- `plugin-priority` 100 fait enregistrer le plugin après le cœur (0), les autres thèmes et tous les plugins ordinaires (1) : ses shadow tiddlers l’emportent toujours.

Après toute modification de `light.tid`, `dark.tid` ou `fallbacks.tid`, lancez `pnpm palettes`. Le script réécrit `auto.tid` et vérifie chaque couleur de texte sur son fond : un rapport d’au moins 7:1 pour le texte, comme le demande le niveau AAA des règles pour l’accessibilité des contenus web (WCAG 1.4.6), plus un contraste APCA (Accessible Perceptual Contrast Algorithm) de Lc 74 pour le texte courant, les liens et le code, de Lc 60 pour les commentaires de code, et 3:1 pour les icônes. Il n’a besoin d’aucun paquet npm, mais il prend ses mesures de contraste dans un projet voisin, `documents/documentation-numerique`, situé quatre dossiers plus haut (`C:\projects\documents\documentation-numerique` sur la machine de l’auteur). Sans lui, `pnpm palettes` et `pnpm flexoki` s’arrêtent sur une erreur ; les thèmes se construisent quand même, car les palettes qu’ils écrivent sont commitées.

## Installer Folio

Depuis les sources, reliez `src/folio` sous le nom `nikorion/folio` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, puis ajoutez `"nikorion/folio"` aux `plugins` du `tiddlywiki.info` du wiki. Gardez `tiddlywiki/vanilla` dans ses `themes` : Folio en a besoin.

Un thème ne peut pas se sélectionner lui-même : TiddlyWiki lit `$:/theme` avant de charger les plugins de thème. Sélectionnez Folio dans *Panneau de contrôle > Apparence > Thème*, ou créez un tiddler `$:/theme` dont le texte est `$:/themes/nikorion/folio`.

Folio demande TiddlyWiki 5.3.5 ou plus récent, et les polices Inter, Palatino Linotype et JetBrains Mono installées sur la machine.

## Flexoki-APCA

Flexoki-APCA est le thème Vanilla avec les couleurs de [Flexoki](https://stephango.com/flexoki), retravaillées pour le contraste. Il est bâti comme Folio, pour pouvoir grandir : `plugin-priority` 100, les réglages de Vanilla dans `overrides/vanilla-settings.multids` (ses polices, tailles et interlignes), un onglet de réglages (vide pour l’instant), et `styles/properties.tid`, qui émet les clés internes de ses palettes comme variables CSS (`--tpc-nk-flexoki-tx-2`…) pour ses feuilles de style. Ses feuilles sont les 3 qu’il partage avec Folio (fond de page, icônes de lien, focus des champs) et sa typographie. Il livre 3 palettes : *Flexoki-APCA Light*, *Flexoki-APCA Dark*, et *Flexoki-APCA Auto*, qui suit le système. Ce ne sont pas les palettes Flexoki du cœur, qui gardent les paliers d’origine de Flexoki.

- *Flexoki-APCA Light* et *Flexoki-APCA Dark* (générées) sont bâties en 3 couches, comme les palettes Flexoki du cœur : couleurs de base de Flexoki, rôles (texte, texte atténué, lien…), puis clés de Vanilla, chaque couche désignant la précédente par `<<colour …>>`. Leurs clés internes (`nk-flexoki-*`) sont lues par la palette et, comme variables CSS, par les feuilles du thème ; avec une autre palette, ces variables ne sont pas définies : une feuille qui en lit une donne une clé de Vanilla en repli.
- Typographie (`styles/typography.tid` et les réglages de Vanilla) : texte courant en 17 px, graisse 400, en Segoe UI Variable ; titres en Palatino Linotype ; code en JetBrains Mono. Chaque pile de polices met cette police en tête là où elle est installée, puis des polices libres présentes sous Linux : Noto Sans, Source Sans 3 et DejaVu Sans pour le texte, les clones de Palatino Domitian, TeX Gyre Pagella et P052 pour les titres (Domitian, romain et italique, est livré dans `src/flexoki-apca/fonts/`, pour que les titres gardent partout un dessin de Palatino ; un Domitian installé passe en premier), Cascadia Mono, DejaVu Sans Mono et Noto Sans Mono pour le code, ramené à la hauteur des minuscules du texte pour que le code en ligne ne paraisse pas plus gros que les mots qui l’entourent. Le titre du wiki est en Rochester, une police cursive livrée elle aussi dans `src/flexoki-apca/fonts/` (une Rochester installée passe en premier). Les titres du texte des tiddlers suivent la convention de TiddlyWiki (`!` donne un h1) : chaque niveau est plus petit que le titre du tiddler et distinct du suivant. Les blocs de texte font au plus 32,8 em de large, pour des lignes de 80 caractères au plus (WCAG 1.4.8) ; les tableaux et le code gardent toute la largeur.
- *Flexoki-APCA Auto* (`auto.tid`, généré) prend chaque valeur dans `pick.tid`, qui lit *Flexoki-APCA Dark* ou *Flexoki-APCA Light* selon `$:/info/browser/darkmode`. Elle liste aussi les clés internes, pour que leurs liens `<<colour …>>` se résolvent encore quand elle est la palette actuelle.

Les palettes ne se modifient pas à la main : changez les rôles ou les clés dans `scripts/flexoki-palettes.mjs`, puis lancez `pnpm flexoki` et `pnpm palettes`. Pour chaque rôle de texte, le script part du palier de Flexoki et avance d’un palier à la fois vers plus de contraste, jusqu’à ce que chaque paire du rôle atteigne son seuil : 7:1 (WCAG AAA) et le niveau APCA du rôle. Texte courant Lc 90 en clair et Lc 85 en sombre, liens, titres et code Lc 75, texte secondaire Lc 60, texte très atténué et icônes Lc 45, bordures Lc 15 ; les liens ne sont jamais soulignés. Sur les fonds secondaires (page, onglets, encadrés), le texte atténué n’a besoin que de 4,5:1 et Lc 45, pour rester plus clair que le texte courant. `pnpm palettes` contrôle les mêmes niveaux. La bordure des champs de saisie (rôle `ui-field`) atteint 3:1 sur le tiddler (WCAG 1.4.11), et `pnpm palettes` la contrôle dans toutes les palettes, Folio compris, avec le contour du focus (couleur `primary`), à 3:1 sur le champ, le tiddler et la page. Les accents de texte (liens, liens visités, code) ne changent pas de palier : les paliers plus foncés ou plus clairs de Flexoki sont plus gris, donc ces rôles gardent la teinte et le chroma de leur accent Flexoki et seule leur clarté OKLCH bouge (couleur de base `nk-flexoki-<teinte>-l<clarté en %>`).

Installez-le comme Folio : reliez `src/flexoki-apca` sous le nom `nikorion/flexoki-apca`, ajoutez `"nikorion/flexoki-apca"` aux `plugins` du wiki, et gardez `tiddlywiki/vanilla` dans ses `themes`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/<thème>/` | Sources d’un plugin de thème |
| `wiki/` | Wiki de dev : Dashboard, Specimen, choix du thème et de la palette |
| `demo/` | Réglages de la démo : thème, page d’ouverture, boutons masqués |
| `design/` | Savoir sur le design visuel de TiddlyWiki, en français |
| `package.json` | Scripts et règles de réécriture (`twDev.writeBack`) |
| `scripts/palettes.mjs` | Génère la palette Auto de chaque thème, vérifie les clés et les contrastes |
| `scripts/flexoki-palettes.mjs` | Génère *Flexoki-APCA Light* et *Flexoki-APCA Dark* |
| `scripts/backdrop.mjs` | Génère le fond de page des deux thèmes |
| `src/flexoki-apca/palettes/*.tid` | Les palettes de Flexoki-APCA (générées) et sa sélection par défaut |
| `src/folio/styles/*.tid` | Feuilles de style taguées `$:/tags/Stylesheet` |
| `src/folio/palettes/*.tid` | Les palettes, les valeurs de repli des clés optionnelles et la sélection par défaut |
| `src/folio/default-config.multids` | Palettes claire et sombre par défaut de *Folio Auto* |
| `src/folio/images/` | Logo du filet horizontal |
| `src/folio/overrides/*` | Surcharges de shadow tiddlers |
| `src/folio/language/` | Readme, licence et historique en anglais et en français |

## Glossaire

- **palette** : l’ensemble des couleurs nommées qu’utilise un wiki, un tiddler qui donne une valeur à chaque clé comme `page-background` ou `foreground`.
- **shadow tiddler** : un tiddler livré par un plugin. Un vrai tiddler du même titre le remplace tant qu’il existe.

## Licence

Licence MIT, voir `LICENSE`. La feuille de coloration du code de Folio est le thème Obsidian de highlight.js, porté par Alexander Marenin (licence BSD 3-Clause). La police Domitian livrée avec Flexoki-APCA est de (URW)++ Design & Development et Daniel Benjamin Miller, sous licence SIL Open Font License 1.1 (`src/flexoki-apca/fonts/Domitian-OFL.txt`). La police Rochester livrée avec Flexoki-APCA est de Gillian Fisher pour Font Diner, sous licence Apache 2.0 (`src/flexoki-apca/fonts/Rochester-LICENSE.txt`).
