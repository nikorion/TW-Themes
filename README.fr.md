# TW-Themes

[English](README.md) · **Français**

![Statut](https://img.shields.io/badge/statut-exp%C3%A9rimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes rassemble les thèmes TiddlyWiki de nikorion et les outils pour les concevoir. Chaque thème est un plugin, dont les sources sont dans `src/<thème>/`. Un seul wiki de dev les montre tous : vous y choisissez le thème actif et sa palette, vérifiez le résultat sur une page Demo et modifiez le thème depuis le navigateur.

Le dépôt contient 5 thèmes, tous expérimentaux : Bristol, simple et proche de Vanilla, Gamut, aussi simple mais aux couleurs plus vives, Folio, thème par défaut du wiki de dev et de la démo, Kern, avec l’apparence du premier thème de nikorion, et Flyleaf, léger et frais comme la première page d’un livre neuf. Tous les cinq reposent sur un plugin, nikorion Theme Base (`src/theme-base/`) : l’interface commune, les palettes, les polices et le JavaScript, que TiddlyWiki n’exécute pas depuis un thème. Il fonctionne aussi seul, avec les thèmes de TiddlyWiki, qu’il rend plus faciles à lire et à utiliser. nikorion Layout (`src/layout/`), une mise en page où les tiddlers et la barre latérale défilent séparément, est conçu ici aussi, car il doit aller avec chaque thème.

Le travail se range en trois couches. Un socle commun, nikorion Theme Base, rend l’interface accessible, lisible, ergonomique et élégante. Bristol, Gamut, Folio, Kern et Flyleaf y ajoutent leur propre caractère (apparence, esthétique, agencement). Chaque thème fonctionne avec n’importe quelle palette. Les palettes de nikorion suivent les mêmes buts et vont bien dans chaque thème ; elles donnent toutes les clés de la palette Vanilla, pour servir aussi à d’autres thèmes.

## Installation

**Démo en ligne** : [nikorion.github.io/TW-Themes](https://nikorion.github.io/TW-Themes/), pour essayer les thèmes et leurs palettes avant de les installer.

**Depuis la bibliothèque de plugins nikorion** (TiddlyWiki propose ensuite chaque nouvelle version en mise à jour) :

1. Sur [nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/), glissez le bouton **Bibliothèque de plugins nikorion** sur votre wiki (une fois par wiki).
2. Ouvrez *Panneau de configuration → Plugins → Obtenir d’autres plugins → Ouvrir la bibliothèque de plugins*, choisissez l’onglet nikorion et installez **Folio**, **Kern**, **Gamut**, **Flyleaf** ou **Bristol**, parmi les thèmes. Vérifiez que **nikorion Theme Base** vient avec. **nikorion Layout** est facultatif. Sans thème de nikorion, installez **nikorion Theme Base** seul, parmi les plugins.
3. Enregistrez et rechargez le wiki, puis choisissez le thème dans *Panneau de configuration → Apparence → Thème*. Un thème ne peut pas se choisir lui-même : TiddlyWiki lit `$:/theme` avant de charger les plugins de thème.

**En un seul fichier** : sur la page de la bibliothèque, [Folio](https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins), [Kern](https://nikorion.github.io/TW-Plugin-Library/?select=kern,components#plugins), [Gamut](https://nikorion.github.io/TW-Plugin-Library/?select=gamut#plugins), [Flyleaf](https://nikorion.github.io/TW-Plugin-Library/?select=flyleaf,components#plugins) ou [Bristol](https://nikorion.github.io/TW-Plugin-Library/?select=bristol#plugins) avec tout ce qu’il lui faut, déjà coché : ajoutez ou retirez des plugins, téléchargez le fichier et glissez-le sur votre wiki, puis suivez l’étape 3 ci-dessus. [Components](https://github.com/nikorion/TW-Components) (callouts, badges, fiches, blocs de code pour vos notes) est coché avec Folio, Kern et Flyleaf : recommandé, pas obligatoire.

**À la main** : téléchargez [`TW-Theme-Base-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Theme-Base-Plugin.json), nécessaire à tous les thèmes, puis [`TW-Folio-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Folio-Plugin.json), [`TW-Kern-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Kern-Plugin.json), [`TW-Gamut-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Gamut-Plugin.json), [`TW-Flyleaf-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Flyleaf-Plugin.json) ou [`TW-Bristol-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Bristol-Plugin.json), et glissez-les sur votre wiki. [`TW-Layout-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Layout-Plugin.json) est facultatif.

**Icônes** : [Lucide Core](https://pmario.github.io/lucide-tiddlywiki-plugin/), un plugin de pmario qui remplace les icônes de TiddlyWiki par celles de Lucide, s’installe avec chaque thème depuis la bibliothèque. À la main, ajoutez [`TW-Lucide-Core-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Lucide-Core-Plugin.json). Les thèmes fonctionnent aussi sans lui.

**Avec Node.js, depuis les sources** : liez `src/<thème>` et `src/theme-base` sous les noms `nikorion/<thème>` et `nikorion/theme-base` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, puis ajoutez-les aux `plugins` du `tiddlywiki.info` du wiki. Gardez `tiddlywiki/vanilla` dans ses `themes` : tous les thèmes en ont besoin.

Sans nikorion Theme Base, un thème n’affiche aucune erreur, mais perd l’essentiel de son apparence. Les thèmes demandent TiddlyWiki 5.3.5 ou plus ; la bascule claire ou sombre en direct demande la version 5.4.

## Travailler sur les thèmes

```bash
pnpm install
pnpm dev      # wiki de dev avec rechargement à chaud ; l’adresse (port libre au hasard) s’affiche au démarrage
pnpm build    # dist/TW-<Thème>-Plugin.json pour chaque thème, un pour chaque autre plugin, et la démo dans docs/
pnpm folio    # régénère les palettes Folio
pnpm bristol  # régénère les palettes Bristol
pnpm flexoki  # régénère les palettes Flexoki 2
pnpm gamut    # régénère les palettes Gamut
pnpm kern     # régénère les palettes Kern, tons des effets compris
pnpm flyleaf  # régénère les palettes Flyleaf
pnpm palettes # régénère les palettes Auto, contrôle les clés et les contrastes
pnpm backdrop # régénère les fonds de page : bois dans Folio, acier dans Kern
pnpm grain    # régénère le grain du papier et la gouache de Folio
pnpm brush    # régénère les coups de pinceau de Folio
pnpm lint     # contrôle les modules JavaScript
```

Les commandes s’appuient sur le dépôt voisin `tw-dev`, qui fait tourner le serveur de dev. `pnpm bristol`, `pnpm flexoki`, `pnpm folio`, `pnpm gamut`, `pnpm kern`, `pnpm flyleaf` et `pnpm palettes` importent aussi leurs mesures de contraste d’un projet voisin, situé quatre dossiers plus haut : `documents/documentation-numerique`. Sans lui, ces 7 commandes s’arrêtent sur une erreur ; les thèmes se construisent quand même, car les palettes qu’elles écrivent sont commitées.

## Le wiki de dev

Le wiki de dev (`wiki/`) s’ouvre sur le Dashboard :

- *Dashboard* choisit le thème actif et sa palette, et liste les thèmes avec leur version, leur dossier source et leur palette par défaut. Le wiki de dev et la démo ne proposent que les palettes de nikorion, dans le sélecteur de palettes aussi : `$:/config/nikorion/theme-base/core-palettes` y vaut `no`.
- *Demo* montre une seule fois chaque élément qu’un thème met en forme dans TiddlyWiki (texte, liens, listes, tableau, image, commandes, onglets, fenêtre modale, notification).
- *Plugins demo* montre ce qu’ajoutent d’autres plugins (callouts, badges, fiches, variantes de tableaux et de blocs de code de TW-Components, tableau dynamique). Son dernier lien ouvre *Highlight demo* dans l’éditeur : le même WikiText et le même code dans une note et dans TW-Editor.
- *Edits here become the theme* explique où vont les modifications faites dans le navigateur (section suivante).
- *Inventory* liste les tiddlers enregistrés dans le wiki lui-même, hors plugins et thèmes, et compte les textes de chaque page dans les deux langues.

Un bouton soleil et lune, dans la barre d’outils de la page, livré par nikorion Theme Base à tout wiki qui le charge, remplace la palette actuelle par sa jumelle claire ou sombre : celle dont le titre échange `light` et `dark` (ou `day` et `night`). Depuis une palette Auto, il va à l’une des deux palettes qu’elle suit, et revenir au mode du système reprend la palette Auto. Une palette sans jumelle masque le bouton.

Activer un thème supprime `$:/palette` au lieu de le régler. TiddlyWiki n’enregistre que les tiddlers shadow du thème actif : les palettes d’un autre thème n’existent pas tant qu’il n’est pas actif. Une fois `$:/palette` supprimé, le tiddler shadow `$:/palette` du thème s’applique et choisit sa palette Auto.

## Les modifications reportées dans les sources

Pendant que `pnpm dev` tourne, tout ce que vous créez ou modifiez dans le navigateur est écrit dans les sources d’un thème et retiré de `wiki/tiddlers/` :

- un tiddler qu’un thème livre déjà met à jour son fichier source ;
- un tiddler que seul nikorion Theme Base livre retourne dans `src/theme-base/`, quel que soit le thème actif ;
- un nouveau tiddler va au thème auquel son titre appartient (`$:/themes/nikorion/<thème>/…`), sinon au thème actif (Folio quand Vanilla est actif) ;
- un tiddler de nikorion Layout met aussi à jour sa source, feuilles de style et modules compris (un module modifié redémarre le wiki) ;
- dans ce thème, le genre du tiddler choisit le dossier : `overrides/` pour un titre que le cœur, Vanilla ou un autre plugin livre déjà, puis `images/`, `styles/`, `palettes/`, `procedures/`, `ui/`, `config/`, et `content/` pour tout le reste ;
- un tiddler supprimé dans le navigateur supprime son fichier source ou sa ligne de `.multids`, après une confirmation qui le nomme et dit ce que git peut restaurer.

Les fichiers présents dans `wiki/tiddlers/` au démarrage du serveur restent dans le wiki, de même que `$:/theme`, `$:/palette`, `$:/layout`, les places des lignes à faire glisser et le choix d’une page ou deux de nikorion Layout, que git ignore : chaque ordinateur garde son propre choix. Les règles sont dans le champ `twDev.writeBack` de `package.json` et appliquées par `tw-dev` ; le tiddler *Edits here become the theme* les donne en entier.

## Ajouter un thème

1. Créez `src/<thème>/plugin.info` avec le titre `$:/themes/nikorion/<thème>` et `"plugin-type": "theme"`.
2. Liez `src/<thème>` sous le nom `nikorion/<thème>` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, pour que TiddlyWiki trouve le plugin.
3. Ajoutez `"nikorion/<thème>"` aux `plugins` de `wiki/tiddlywiki.info`.
4. Nommez sa palette par défaut dans `palettes/select.tid`, un tiddler `$:/palette` dont le texte est le titre de cette palette, et ajoutez `$:/plugins/nikorion/theme-base` à côté de Vanilla dans les `dependents` de son `plugin.info` quand cette palette vient de nikorion Theme Base.
5. Pour reposer sur le socle commun comme Folio et Kern, ajoutez `$:/plugins/nikorion/theme-base` à ces `dependents`, réglez `plugin-priority` à 110, pour que ses tiddlers l’emportent sur ceux du socle, et copiez d’un autre thème `overrides/theme-base-settings.multids` (les options du socle), `vanilla-settings.multids` et `tags-view-template.tid`.

Le build produit alors `dist/TW-<Thème>-Plugin.json` et ajoute le thème à la démo.

## Ajouter une palette

1. Créez son fichier dans `src/theme-base/palettes/`, avec le titre `$:/palettes/nikorion/<nom>`, le tag `$:/tags/Palette`, une valeur pour chaque clé de la palette Vanilla et un champ `color-scheme` : `light`, `dark`, ou `light dark` pour une palette qui suit le système. Le serveur de dev peut rester lancé : il charge aussitôt le nouveau fichier. Créez le fichier ainsi la première fois seulement : une palette neuve faite dans le navigateur serait reportée dans le thème actif, pas dans le plugin. Une fois le fichier en place, les modifications faites dans le navigateur y sont reportées.
2. Ajoutez-la à une famille de `FAMILIES` dans `scripts/palettes.mjs`, puis lancez `pnpm palettes`, qui écrit la palette Auto de la famille et contrôle le contraste.

## La démo

`pnpm build` écrit dans `docs/` une démo en lecture seule : le wiki de dev sans les outils d’édition, ouvert sur le Dashboard et la page Demo avec Folio. Les fichiers de `demo/` règlent le thème et la page d’accueil, et masquent les boutons qui créent ou modifient des tiddlers.

**Le thème des autres démos.** La construction écrit aussi `docs/demo-theme.js` : Folio, nikorion Theme Base sur lequel il repose et nikorion Layout en un seul script. La démo d’un plugin de nikorion le charge depuis ce site avant le démarrage de TiddlyWiki : publier TW-Themes met donc à jour l’apparence de ces démos, sans les reconstruire. Si le script ne se charge pas, la démo s’ouvre avec Vanilla. `pnpm check`, lancé à la fin de la construction, ouvre un wiki avec ce script dans Chrome, en clair et en sombre, et bloque la publication si Folio n’apparaît pas ou si une erreur se produit.

## Les règles communes aux thèmes

- **Toute palette fonctionne.** Les feuilles de style ne lisent que les clés de la palette Vanilla du cœur, sous forme de variables CSS (`var(--tpc-<clé>)`), et n’écrivent aucune couleur en dur. Une clé en plus (`nk-…`) désigne un rôle, sous le même nom dans tous les thèmes et toutes les palettes du dépôt (`nk-hl-keyword`, `nk-tiddler-shade`), et a toujours un repli vers une clé de Vanilla : le thème s’affiche encore avec une palette qu’il ne connait pas.
- **Le contraste est mesuré, pas estimé.** `pnpm palettes` contrôle toutes les palettes du dépôt : 7:1 pour tout le texte, atténué compris, et 4,5:1 pour les titres de 24 px ou plus (WCAG 1.4.6, niveau AAA), 3:1 pour la bordure des champs (7:1 dans Folio) et le contour du focus (WCAG 1.4.11). Elle contrôle aussi un niveau APCA par rôle : Lc 85 pour le texte courant, Lc 75 pour les liens, le code et les titres dans le texte, Lc 60 pour le reste, Lc 45 pour le titre du wiki et ceux des tiddlers.
- **Le contraste du texte est au niveau AAA (WCAG 1.4.6) pour une palette avec le thème du même nom.** Cela ne dit rien des autres critères de ce niveau : les cibles, par exemple, sont plus petites à la souris (voir Densité). Avec tout autre thème, la palette fonctionne en mode compatibilité : elle a toutes les couleurs, mais c’est le thème qui décide où elles vont.
- **Les liens portent une icône.** Les liens du texte ne sont pas soulignés : une petite icône suit donc chacun d’eux, un maillon pour un tiddler, un maillon brisé pour un tiddler manquant, une flèche qui sort d’une boite pour un autre site, ou le logo de Wikipédia, de GitHub ou de TiddlyWiki. Le texte et les liens sont tous deux très contrastés : la couleur seule ne peut pas les distinguer (WCAG 1.4.1).
- **Vanilla, puis nikorion Theme Base, puis le thème.** Vanilla reste chargé et rien n’en est copié. Les thèmes nomment nikorion Theme Base dans les `dependents` de leur `plugin.info` : la bibliothèque de plugins l’ajoute d’elle-même, un wiki Node.js a besoin de `"nikorion/theme-base"` dans son `tiddlywiki.info`. Quand deux d’entre eux livrent le même titre, `plugin-priority` décide : 100 pour le socle, 110 pour les thèmes.
- **Les copies de tiddlers du cœur** (sélecteur et éditeur de palettes, sélecteur de thèmes, listes et pages des plugins, avertissement de rechargement, résultats de recherche, onglets de la barre latérale, brouillons, date sous le titre, liste des tags, gestionnaire de tags) sont dans `overrides/`, et celle du corps de l’éditeur dans `src/layout/overrides/`. Comparez-les au cœur à chaque montée de version de TiddlyWiki.
- **Descriptifs** : l’anglais dans le champ `description`, d’une palette ou d’un `plugin.info`. Le français est dans `src/theme-base/language/fr-FR/descriptions.multids` pour les palettes, dans `description-fr-FR` pour les thèmes et plugins de ce dépôt, et dans `src/theme-base/language/fr-FR/plugins.multids` pour ceux des autres. Une modification de l’un se reporte dans l’autre.

## nikorion Theme Base : le socle commun

Tout ce que décrit cette section vaut pour les cinq thèmes, et avec tout autre thème aussi, sauf ce qu’une option désactive.

**Options.** Ce qui change le caractère d’un thème dépend d’un réglage, `$:/config/nikorion/theme-base/…` : couleur du code dans le texte, icônes des liens, longueur des lignes (`full`, `column` ou `sheet`), polices, tableaux, relief, barre latérale, date. `options.multids` donne les valeurs pour un thème qui ignore ce plugin : elles gardent son caractère. Un thème de nikorion livre les siennes dans `overrides/theme-base-settings.multids`, qui l’emportent par `plugin-priority` ; un choix fait dans l’onglet de réglages (`theme-settings.tid`) l’emporte sur les deux. Une nouvelle règle qui relève du goût passe derrière une option ; une règle qui sert le contraste, la taille ou le focus, non.

**Palettes de TiddlyWiki.** Le plugin n’en livre ni n’en modifie aucune : elles viennent du cœur, et le sélecteur de palettes les montre toutes. Une palette tirée de l’une d’elles prend un titre à elle, `$:/palettes/nikorion/<nom>`.

**Apparence de Bristol.** `src/bristol/styles/look.tid` : celle de Gamut, qui s’est d’abord appelé Bristol, avec les couleurs de Vanilla ; le code dans le texte garde son framboise (option `code-colour` du socle).

**Apparence de Gamut.** `src/gamut/styles/look.tid` : des tiddlers à fine bordure et sans ombre, des boutons et des champs aux angles de 4 px (7 px dans Kern, 2 px dans Folio), les titres et le titre du wiki dans la police du texte, sans empattements. Ni fond de page, ni texture, ni effet. L’apparence propre de Folio, de Kern et de Flyleaf vit aussi dans leurs fichiers, dont les feuilles de style portent un champ `list-after` vide pour passer après le socle.

**Typographie.** Texte courant en 16 px, graisse 400, en Noto Sans ; code en JetBrains Mono, ramené à la hauteur des minuscules du texte. Les blocs de texte font 36,9 em de large au plus, pour que les lignes restent sous 90 caractères (80 est la limite du critère WCAG 1.4.8, niveau AAA ; le niveau AA n’en fixe aucune) ; ils forment une colonne au milieu d’une feuille qui s’ajuste à son contenu : un tableau, un jeu d’onglets ou un bloc de code passe à la ligne dans la colonne, et seul ce qui ne peut plus se couper élargit la feuille et sort de la colonne, des deux côtés. Le titre du tiddler commence avec le texte. Les polices sont dans nikorion Theme Base (`src/theme-base/`) : Noto Sans (alphabet latin), JetBrains Mono (alphabets latin et grec, cadres, flèches et signes mathématiques, sans ligatures), Domitian, un clone libre de Palatino pour les titres de Folio, de Kern et de Flyleaf, et Rochester, une police manuscrite. Un wiki qui a plusieurs thèmes ne les contient qu’une fois, et seul le thème actif inclut leurs règles `@font-face` (`styles/fonts.tid`).

**Densité.** Aucun réglage : l’affichage suit l’appareil. Les autres feuilles de style décrivent l’affichage tactile, avec des cibles de 44 × 44 px (WCAG 2.5.5). `styles/density.tid` le complète, puis réduit les marges, les interlignes et les commandes quand aucun écran tactile n’est présent : 32 px pour la plupart des commandes, jamais sous les 24 px du niveau AA (WCAG 2.5.8). La variable `--nk-target` porte la taille d’une cible dans chaque cas ; une nouvelle commande demande ses deux tailles.

**Commandes.** Les tableaux défilent de côté au lieu de déborder. Alertes, notifications, brouillons, bandeau de rechargement et fenêtres modales prennent les couleurs des callouts. Un bouton peut prendre l’une de 3 classes : `nk-btn-primary` (action principale), `nk-btn-quiet` (annuler) et `nk-btn-danger` (suppression définitive).

**Mise en page standard.** `styles/standard-layout.tid` ne s’applique que sans nikorion Layout, qui a ses propres zones de défilement et largeurs : gris de la barre latérale, contenu de son onglet qui défile seul, place et ombre d’un titre collant. Dans une fenêtre de moins de 560 px de haut, toute la barre latérale défile.

**Aperçu d’un brouillon.** Ses lignes se coupent exactement là où elles se coupent dans la note. nikorion Theme Base (`styles/preview.tid`, `modules/preview.js`) met son contenu en page à sa taille normale, dans la largeur de la note, puis le réduit par `transform: scale()`, de 14 px pour un texte de 16 px jusqu’à la taille normale. Des lettres plus petites (`zoom`, `font-size`) ne gardent pas les coupures : Firefox arrondit leurs largeurs aux pixels de l’écran. Un thème donne la largeur au repos, la largeur à la taille normale et la plus petite échelle (`--nk-preview-width`, `--nk-preview-full`, `--nk-preview-least`, réglées pour tous dans `styles/options.tid`).

**Sélecteur de palettes.** Il remplace celui du cœur par des cartes montrant le texte, le papier et les accents de chaque palette, toutes sur une seule page : par thème ou plugin, puis celles de TiddlyWiki, et enfin celles de TiddlyWiki sans jumelle claire ou sombre. Palettes claires et sombres sont rangées en 2 colonnes, les jumelles sur la même ligne.

**Réglages.** Un seul onglet pour les 5 thèmes, au nom du thème choisi : la section commune (style des onglets de la barre latérale), puis celles de ce thème.

**Éditeur.** Avec [TW-Editor](https://github.com/nikorion/TW-Editor), éditeur CodeMirror 6 qui donne à la syntaxe des noms de classes stables (`tok-*`), une palette de nikorion donne à l’éditeur les couleurs du thème et celles du code dans les notes. Les thèmes ne livrent aucun réglage de ce plugin ; avec une autre palette, l’éditeur garde ses propres couleurs.

**Palettes Bristol.** *Bristol (Auto)*, la palette par défaut, suit le système avec *Bristol (Light)* et *Bristol (Dark)* : les couleurs de Vanilla tenues aux seuils ci-dessus, avec la jumelle sombre que Vanilla n’a pas : gris neutres, liens bleus, titres bleu nuit, tags jaunes, code framboise. `scripts/bristol-palettes.mjs` les génère : changez le script, puis lancez `pnpm bristol` et `pnpm palettes`. Les palettes tirées de celles de TiddlyWiki se comparent sur ce fond.

**Palettes Gamut.** *Gamut (Auto)*, la palette par défaut, suit le système avec *Gamut (Light)* et *Gamut (Dark)* : des gris neutres et des couleurs franches tenus aux seuils ci-dessus. `scripts/gamut-palettes.mjs` les génère à partir de 8 teintes, dans les paliers numérotés de Flexoki, et des couleurs choisies une à une pour les liens, les tags, les boutons, le filet des citations et le texte surligné : changez le script, puis lancez `pnpm gamut` et `pnpm palettes`. La table qui donne un rôle à chaque clé de Vanilla (`scripts/palette-keys.mjs`) est commune avec Bristol, Flexoki 2, Folio et Flyleaf : après l’avoir modifiée, lancez aussi `pnpm bristol`, `pnpm flexoki`, `pnpm folio` et `pnpm flyleaf`.

## Flyleaf

Flyleaf a l’aspect d’un livre neuf au printemps. Il suit Folio, la référence pour un nouveau thème : mêmes options du socle commun, mêmes règles de liens, une feuille de style par sujet. Il n’a ni image, ni script, ni réglage propre.

**Apparence.** `styles/tiddlers.tid` : la bande de la reliure, l’ombre du pli et le bord de la page suivante, faits d’un seul fond et d’une seule ombre ; sur un écran étroit, la bande et l’ombre s’amincissent pour ne pas atteindre le texte. `styles/corners.tid` : le contour d’une feuille, deux longueurs portées par `--nk-leaf` et `--nk-leaf-large`. `styles/titles.tid` : l’italique et le trait sous h1.

**Palettes Flyleaf.** *Flyleaf (Auto)*, la palette par défaut, suit le système avec *Flyleaf (Light)* et *Flyleaf (Dark)*. `scripts/flyleaf-palettes.mjs` les génère à partir de 8 teintes et d’un gris à peine teinté de vert, sans autre teinte de base : le vert feuille vient du vert, le rose pommier du rouge. `SPEC`, en tête du script, contient tous les choix ; une couleur écrite en hexadécimal y a été retenue à l’œil et reste telle quelle. Changez le script, puis lancez `pnpm flyleaf` et `pnpm palettes`.

## Folio

Folio a l’aspect du papier d’imprimerie et de l’encre : ni reflet, ni métal, ni paillettes. Il s’est nommé Flexoki-APCA jusqu’au 21 décembre 2026. Les titres sont en Domitian, jamais en gras ; le titre du wiki est en Rochester, ou en Domitian par un réglage. Les angles sont droits, comme ceux du papier coupé (`styles/corners.tid`).

**Palettes Folio.** *Folio (Auto)*, la palette par défaut, suit le système avec *Folio (Light)* et *Folio (Dark)* : les couleurs de [Flexoki](https://stephango.com/flexoki) retravaillées pour le contraste. `scripts/folio-palettes.mjs` les génère : ne les modifiez jamais à la main, changez le script, puis lancez `pnpm folio` et `pnpm palettes`. Elles ont 3 couches, comme les palettes Flexoki du cœur : couleurs de base, rôles (texte, texte atténué, lien…), puis clés de Vanilla, qui pointent vers un rôle. Pour chaque rôle de texte, le script part de la nuance de Flexoki et avance vers plus de contraste jusqu’à atteindre les seuils du rôle. Le code dans le texte est le même dans tous les thèmes : la couleur du texte qui l’entoure, teintée d’un gris de la palette, ou de la couleur du callout ou du tableau qui le contient, sur un fond translucide de ce ton (`styles/typography.tid` de nikorion Theme Base).

**Palettes Flexoki 2.** *Flexoki 2 (Light)*, *(Dark)* et *(Auto)* ne sont liées à aucun thème : les paliers publiés de Flexoki, listés dans la table `PUBLISHED` de `scripts/flexoki-palettes.mjs`, avec un vert feuille au lieu de son olive pour le succès et les mots-clés. Changez le script, puis lancez `pnpm flexoki` et `pnpm palettes`. Le *2* les distingue des palettes Flexoki du cœur.

**Ombre.** L’ombre sous les tiddlers, légère en mode clair, profonde en mode sombre, est activée par défaut et se désactive dans l’onglet de réglages ; la palette en donne les couleurs et la force (`nk-tiddler-shade-near`, `nk-tiddler-shade-far`, `nk-tiddler-shade-deep`), `styles/tiddlers-paper.tid` la taille. Avec les palettes de Folio, les tiddlers n’ont pas de bordure (`nk-tiddler-edge` est transparente) : l’ombre seule les détache de la page.

**Grain du papier.** Les tiddlers ont le très léger relief en nid d’abeille d’un papier à dessin. Il est activé par défaut et se désactive dans l’onglet de réglages. `styles/tiddlers-grain.tid` choisit l’une des 2 petites images, pour un papier clair ou sombre, d’après la couleur de fond des tiddlers : il fonctionne donc avec n’importe quelle palette. Les onglets et les en-têtes de tableaux l’ont aussi ; sur leur gris, un papier clair prend une troisième image, plus douce, pour que le grain y paraisse aussi marqué qu’autour. `scripts/grain.mjs` dessine ces images dans `src/folio/images/` et règle leur force.

**Gouache.** Les tags ont à la place une légère texture, celle d’une peinture posée à la main ; les en-têtes des callouts, des blocs de code et des tableaux colorés de TW-Components l’ont aussi quand les coups de pinceau ci-dessous sont désactivés. Elle suit le réglage du grain du papier. `scripts/gouache.mjs` dessine ses 2 images ; `scripts/kinds.mjs` choisit les couleurs, aussi denses que le permet le contraste du texte.

**Coups de pinceau.** Par défaut, les callouts, les badges, les fiches et les blocs de code de TW-Components, ainsi que les tableaux, la barre des citations, les séparateurs et le surlignage, sont peints au pinceau : gouache à fines stries en mode sombre, aplat d’encre d’imprimerie en mode clair, avec le même contour. Le grain du papier se voit dans l’encre, un film mince, et pas dans la gouache, qui le comble. Le réglage `$:/config/nikorion/folio/component-paint` (`brush` ou `flat`) rend les blocs à bords droits, avec la gouache décrite plus haut. `scripts/brush.mjs` dessine les contours (`styles/brush-shapes.tid`, polygones `clip-path`), les stries et les bouts des lignes ; `styles/brush.tid` les met en place. Les contours découpent seulement les fonds donnés par la palette, et les stries ne font qu’assombrir, en mode sombre uniquement : aucun contraste ne baisse. Une case de tableau n’est pas découpée, car le menu d’un tag placé dedans le serait aussi : ce qui se trouve sous le tableau (le papier, un callout, une fiche, la case d’un autre tableau) est posé sur son bout, dans sa couleur. Un passage surligné continue d’une ligne à l’autre : ses bouts sont des images, répétées à chaque ligne, à la couleur de la palette ou du callout.

## Kern

Kern est le premier thème de nikorion, nommé Folio jusqu’au 21 décembre 2026, refait sur nikorion Theme Base. Par-dessus, ses propres feuilles mettent le titre du wiki et les titres en Domitian avec ligatures, le h1 centré entre deux filets, le h2 suivi d’un filet, le h3 dans la police du texte, en gras ; le séparateur (`<hr>`) orné du logo de la chèvre, dans la couleur du texte et sans masque CSS ; une double bordure autour des tiddlers ; le texte en Noto Sans à 16 px ; les encadrés `info0`, `interro0` et `alert0` en Verdana, gardés pour les anciennes notes (les nouvelles emploient les callouts de TW-Components) ; et la couleur du compteur de notes de Kookma Refnotes.

Sa palette par défaut est *Kern (Auto)*, du plugin nikorion Theme Base, avec *Kern (Light)* et *Kern (Dark)*. *Kern (Auto)* (`kern-auto.tid`, généré) prend chaque valeur dans `pick/kern.tid`, qui lit la palette claire ou sombre nommée dans `$:/config/nikorion/palettes/kern-light` et `kern-dark`, selon `$:/info/browser/darkmode`, et y suit les renvois entre ses couleurs. Aucune palette Auto ne contient donc de couleurs de base. L’onglet de réglages *Palettes de nikorion* propose les palettes claires et les palettes sombres, rangées d’après la couleur de fond de leurs tiddlers, quoi que dise leur champ `color-scheme` (`src/theme-base/ui/dark-list.tid`, lu aussi par le sélecteur de palettes). Kern (Light) et Kern (Dark) donnent aussi les couleurs de la coloration du code, une teinte par sorte de jeton (clés `nk-hl-*`), que le socle commun applique dans chaque thème, aux notes et à l’éditeur CodeMirror 6. Ces deux fichiers sont générés par `scripts/kern-palettes.mjs` : ne les modifiez jamais à la main, changez le script, puis lancez `pnpm kern` et `pnpm palettes`. Il construit 8 teintes et un gris en paliers réguliers pour l’œil (OKLCH), d’après la palette étendue de Flexoki ; chaque rôle prend le palier qui tient son contraste. Les 3 couches sont celles de Folio, avec des couleurs de base nommées par teinte et par palier (`nk-kern-blue-700`), et le script ajoute les tons calculés des effets, des callouts et des tableaux.

**Effets.** 6 effets visuels, propres à Kern, s’activent un par un dans son onglet de réglages : chrome sur le titre des tiddlers, titane irisé sur les titres et sur le titre du wiki, cadre métallique autour des tiddlers, papier glacé et paillettes. Seul le papier glacé est activé par défaut. Les paillettes sont argentées, comme une fine couche de glace, ou multicolores, au choix. Ils sont en pur CSS et ne s’appliquent jamais en mode de couleurs forcées. Leurs tons sont des clés `nk-*` des palettes de nikorion, celles de Folio comprises, calculées par `scripts/effects.mjs` ; avec une autre palette, un effet privé de ses tons laisse l’aspect simple, sauf les paillettes, qui restent argentées.

Kern emploie les mêmes polices que Folio, sauf Rochester.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/<thème>/` | Sources d’un plugin de thème |
| `src/<thème>/styles/` | Feuilles de style |
| `src/<thème>/palettes/` | Palette par défaut du thème |
| `src/layout/` | Plugin nikorion Layout : mise en page à zones de défilement séparées, barre latérale à gauche, aperçu de toute la hauteur à droite, une page ou deux côte à côte, et ligne pour partager la largeur |
| `src/lucide-core/` | Lucide Core, le plugin de pmario, copié sans modification depuis [son dépôt](https://github.com/pmario/lucide-tiddlywiki-plugin) (dossier `plugins/tiddlywiki/lucide-core`, commit `c67eedf`, 5 novembre 2026). Ne le modifiez jamais ici : pour le mettre à jour, remplacez tout le dossier, puis augmentez la version des thèmes si leur aspect change. `writeBack.exclude` le protège des modifications faites dans le wiki de dev |
| `src/theme-base/` | Plugin nikorion Theme Base : les feuilles de style communes et les tiddlers du cœur qu’elles ont besoin de changer, les options ; les palettes, leur bascule Auto et ses réglages ; les polices, avec leurs licences et leurs règles `@font-face` ; la ligne entre un brouillon et son aperçu |
| `src/<thème>/overrides/` | Réglages de Vanilla et copies de tiddlers du cœur |
| `src/<thème>/language/` | Readme, licence, historique et réglages en anglais et en français |
| `wiki/` | Wiki de dev : Dashboard, Demo, Plugins demo, Highlight demo, Inventory |
| `demo/` | Réglages de la démo |
| `design/` | Notes sur le design visuel de TiddlyWiki, en français |
| `scripts/` | Générateurs des palettes, des fonds de page, du grain du papier, de la gouache et des coups de pinceau ; contrôle des contrastes et du thème des démos |
| `package.json` | Commandes et règles de report (`twDev.writeBack`) |

## Glossaire

- **APCA** : *Accessible Perceptual Contrast Algorithm*, une mesure de contraste prévue pour les futures WCAG. Elle donne un niveau en Lc ; plus il est haut, plus la lecture est facile.
- **AAA** : le plus exigeant des 3 niveaux des WCAG (A, AA, AAA).
- **palette** : l’ensemble des couleurs nommées qu’utilise un wiki, un tiddler qui donne une valeur à chaque clé, comme `page-background` ou `foreground`.
- **tiddler shadow** : un tiddler livré par un plugin. Un vrai tiddler du même titre le remplace tant qu’il existe.
- **WCAG** : *Web Content Accessibility Guidelines*, les règles d’accessibilité du web.

## Licence

Licence MIT, voir `LICENSE`. La police Domitian est de (URW)++ Design & Development et Daniel Benjamin Miller, sous licence SIL Open Font License 1.1 (`src/theme-base/files/Domitian-OFL.txt`). La police Noto Sans est de The Noto Project Authors, sous la même licence (`src/theme-base/files/NotoSans-OFL.txt`). La police JetBrains Mono est de The JetBrains Mono Project Authors, sous la même licence (`src/theme-base/files/JetBrainsMono-OFL.txt`). La police Rochester est de Gillian Fisher pour Font Diner, sous licence Apache 2.0 (`src/theme-base/files/Rochester-LICENSE.txt`). Les couleurs des palettes Folio et Flexoki 2 viennent de Flexoki, de Steph Ango, sous licence MIT. Les icônes de `src/lucide-core/` sont des contributeurs de Lucide et de Feather, et le plugin de pmario, sous licence ISC (`licences-lucide-core.txt`).
