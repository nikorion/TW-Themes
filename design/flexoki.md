# Flexoki et ses palettes TiddlyWiki

Flexoki est un schéma de couleurs pour lire et écrire à l’écran, créé par Steph Ango. Cette page décrit d’abord Flexoki tel que son auteur l’a conçu, puis la façon dont l’équipe de TiddlyWiki l’a adapté en 2 palettes du cœur, FlexokiLight et FlexokiDark. Elle sert de point de départ au thème Flexoki-APCA de ce dépôt, qui reprend ces couleurs avec d’autres seuils de contraste.

Les faits sur Flexoki viennent de la page de l’auteur et de son dépôt GitHub, lus le 13 décembre 2026. Ceux sur TiddlyWiki viennent du clone de TiddlyWiki 5.4.1 (`C:\projects\_clones\tiddlywiki5--tiddlywiki`, révision `d6613220f`). Les contrastes ont été mesurés avec `outils/mesurer.mjs` du guide de la documentation numérique.

## Flexoki, le schéma de couleurs de Steph Ango

### Origine, versions et licence

Steph Ango a créé Flexoki pour son site personnel. La version 1.0 date du 7 octobre 2023. La version 2.0, du 7 janvier 2025, ajoute 88 valeurs aux accents : chacun passe de 2 nuances à 13. Le schéma est libre, sous licence MIT. L’auteur demande que chaque portage cite Flexoki et renvoie à sa page.

### L’idée : de l’encre sur du papier

Ce schéma de couleurs imite des encres sur un papier chaud. Son nom vient de la flexographie, un procédé d’impression sur papier et sur carton. L’auteur le décrit comme minimaliste et contrasté, réglé pour la lisibilité et pour un équilibre perçu entre les écrans et entre les modes clair et sombre.

L’auteur part d’une difficulté. L’encre sur le papier est une couleur soustractive : plus on en met, plus la couleur fonce. Un écran, au contraire, ajoute de la lumière. Diluer une couleur à l’écran en baissant son opacité la rend grise, alors qu’une aquarelle diluée reste vive.

Pour garder les rapports de clarté que voit l’œil, Flexoki calcule ses couleurs dans l’espace OKLab. Il s’inspire en cela de Solarized, d’Ethan Schoonover (2011), construit sur un espace plus ancien, CIELAB. L’intensité des accents monte de façon exponentielle, comme celle d’un pigment. L’auteur admet un compromis : une égalité parfaite de clarté rendrait la coloration du code trop terne, donc il a parfois préféré des couleurs bien distinctes.

### La gamme de base, du papier au noir

La gamme de base compte 15 valeurs neutres, d’un papier crème à un noir chaud. Le papier vaut 0 et le noir 1000 dans la numérotation. Seules 8 d’entre elles servent dans chaque mode : 3 pour le texte (normal, atténué, très atténué), 3 pour l’interface (normal, survol, actif) et 2 pour le fond (principal, secondaire). L’auteur conseille de créer d’autres nuances par opacité : par exemple, du noir à 60 % sur le papier donne la valeur 600.

| Valeur | Couleur | Mode clair | Mode sombre |
|---|---|---|---|
| `paper` | `#FFFCF0` | `bg` | |
| `base-50` | `#F2F0E5` | `bg-2` | |
| `base-100` | `#E6E4D9` | `ui` | |
| `base-150` | `#DAD8CE` | `ui-2` | |
| `base-200` | `#CECDC3` | `ui-3` | `tx` |
| `base-300` | `#B7B5AC` | `tx-3` | |
| `base-400` | `#9F9D96` | | |
| `base-500` | `#878580` | | `tx-2` |
| `base-600` | `#6F6E69` | `tx-2` | |
| `base-700` | `#575653` | | `tx-3` |
| `base-800` | `#403E3C` | | `ui-3` |
| `base-850` | `#343331` | | `ui-2` |
| `base-900` | `#282726` | | `ui` |
| `base-950` | `#1C1B1A` | | `bg-2` |
| `black` | `#100F0F` | `tx` | `bg` |

Le mode sombre n’est pas l’exact miroir du mode clair. Son texte s’arrête à `base-200` au lieu du papier, et son texte atténué prend `base-500` au lieu de `base-400`.

### Les 8 accents

Les 8 accents sont le rouge, l’orange, le jaune, le vert, le cyan, le bleu, le violet et le magenta. Chacun a 13 nuances, de 50 à 950. Une nuance d’accent ne se fabrique pas par opacité : elle perdrait son éclat de pigment. Le mode clair emploie les nuances 600, plus foncées ; le mode sombre, les nuances 400, plus claires.

| Accent | 600, mode clair | 400, mode sombre |
|---|---|---|
| Rouge | `#AF3029` | `#D14D41` |
| Orange | `#BC5215` | `#DA702C` |
| Jaune | `#AD8301` | `#D0A215` |
| Vert | `#66800B` | `#879A39` |
| Cyan | `#24837B` | `#3AA99F` |
| Bleu | `#205EA6` | `#4385BE` |
| Violet | `#5E409D` | `#8B7EC8` |
| Magenta | `#A02F6F` | `#CE5D97` |

Les 11 autres nuances de chaque accent sont listées dans le README du dépôt de l’auteur. Le README nomme le tableau des nuances 600 *Dark colors* et celui des 400 *Light colors*. Ces noms décrivent la nuance elle-même, pas le mode où elle sert.

### Les rôles : 16 variables

L’auteur donne un nom court à chaque rôle. Les noms des accents abrègent la couleur : `re` pour le rouge, `or` pour l’orange, et ainsi de suite. Chaque accent a aussi une variante en `-2`, qui prend l’autre nuance : 400 en mode clair, 600 en mode sombre. Le tableau des correspondances de l’auteur dit à quoi sert chaque variable, dans une interface et dans la coloration du code.

| Variable | Interface | Coloration du code |
|---|---|---|
| `bg` | Fond principal | |
| `bg-2` | Fond secondaire | |
| `ui` | Bordures | |
| `ui-2` | Bordures au survol | |
| `ui-3` | Bordures actives | |
| `tx-3` | Texte très atténué | Commentaires |
| `tx-2` | Texte atténué | Ponctuation, opérateurs |
| `tx` | Texte principal | |
| `re` | Texte d’erreur | Invalide, imports |
| `or` | Texte d’avertissement | Fonctions |
| `ye` | | Constantes |
| `gr` | Texte de réussite | Mots-clés |
| `cy` | Liens, états actifs | Chaînes |
| `bl` | | Variables, attributs |
| `pu` | | Nombres |
| `ma` | | Éléments du langage |

Le cyan est donc la couleur des liens et des éléments actifs. Le jaune, le bleu, le violet et le magenta ne servent qu’au code.

### Diffusion et portages

Le dépôt de l’auteur fournit un fichier CSS, `css/flexoki.css`. Il ne déclare que les valeurs brutes, sous forme de variables CSS : `--flexoki-paper`, `--flexoki-black`, `--flexoki-50` à `--flexoki-950` pour la gamme de base (sans le préfixe `base-` de la page), et `--flexoki-<accent>-<nuance>` pour les accents. Les rôles (`bg`, `tx`, `re`…) n’y figurent pas : chaque portage les associe lui-même aux valeurs. Aucun paquet npm n’est proposé.

Le README recense environ 54 portages : des éditeurs de code (Visual Studio Code, Neovim, Zed), des terminaux, Obsidian, des thèmes de bureau Linux, des palettes pour les logiciels de dessin Figma et GIMP. On y trouve aussi des cadres de développement, dont Tailwind, Starlight et VitePress.

### Ce que Flexoki ne garantit pas

La page de l’auteur ne parle ni des WCAG ni d’un taux de contraste : « contrasté » y reste une intention. Les mesures montrent que le texte principal est très lisible, mais pas les rôles secondaires ni les accents du mode sombre.

| Texte sur fond | Rapport WCAG | APCA |
|---|---|---|
| `tx` sur `bg`, clair | 18,62:1 | Lc 103,6 |
| `tx-2` sur `bg`, clair | 4,97:1 | Lc 73,4 |
| `tx-3` sur `bg-2`, clair | 1,80:1 | Lc 31,0 |
| `cy` sur `bg`, clair | 4,43:1 | Lc 69,4 |
| `tx` sur `bg`, sombre | 11,98:1 | Lc −75,6 |
| `tx-3` sur `bg`, sombre | 2,61:1 | Lc −16,1 |
| `cy` sur `bg`, sombre | 6,70:1 | Lc −47,1 |
| `bl` sur `bg`, sombre | 4,86:1 | Lc −34,8 |

Le texte très atténué (`tx-3`) reste sous 3:1 dans les 2 modes : il ne convient qu’à un texte décoratif. En mode clair, le cyan des liens (`#24837B`) n’atteint pas 4,5:1, le minimum du niveau AA pour le texte courant. En mode sombre, les accents passent 4,5:1, mais leur Lc reste sous 60 : APCA les réserve à de grands textes.

## L’adaptation de l’équipe de TiddlyWiki

### Historique

Jeremy Ruston, le créateur de TiddlyWiki, a ajouté les palettes FlexokiLight et FlexokiDark au cœur dans la version 5.3.6 (demande de fusion n° 8545, novembre 2024). Ce travail précède la version 2.0 de Flexoki. Leilei332 les a ensuite retouchées à 4 reprises :

- **5.3.6** : couleurs des fenêtres modales en mode clair, et `primary` plus foncé en mode clair pour améliorer le contraste ;
- **5.3.7** (n° 8807 et 8909) : couleurs de TiddlyDesktop (clés `wikilist-…`), du surlignage, et meilleur contraste du surlignage ;
- **5.3.8** (n° 9175) : correction de 2 régressions en mode sombre, la barre des citations et le texte de la barre de menus.

Les 2 palettes sont dans `core/palettes/FlexokiLight.tid` et `core/palettes/FlexokiDark.tid`. Elles portent le champ `color-scheme` (`light` ou `dark`), qui permet au cœur de les classer en clair et en sombre.

### Trois couches de clés dans chaque palette

Chaque palette empile 3 couches. Seule la dernière est lue par le cœur et par le thème Vanilla. Les 2 premières sont des clés internes, qui ne servent qu’à écrire la suivante avec la macro `colour`, l’outil de TiddlyWiki qui lit une couleur dans la palette active.

1. **Les valeurs brutes** : `flexoki-paper`, `flexoki-black`, `flexoki-050` à `flexoki-950` (le noir s’appelle `flexoki-999` dans la palette sombre), les nuances 600 et 400 des 8 accents (`flexoki-red-600`, `flexoki-red-400`…) et 4 autres nuances, décrites plus bas. La gamme de base n’a pas de valeur 400, qui ne sert à aucun rôle.
2. **Les rôles de l’auteur** : `flexoki-bg`, `flexoki-tx-2`, `flexoki-ui-3`…, puis les accents abrégés `flexoki-re` à `flexoki-ma` et leurs variantes `flexoki-re-2` à `flexoki-ma-2`.
3. **Les 143 clés de la palette Vanilla** : `background`, `foreground`, `primary`, `tag-background`… Leur rôle est décrit dans [Les clés de la palette Vanilla](palette-vanilla.md).

### Les choix de l’adaptation

Les correspondances principales suivent l’esprit de Flexoki :

- le tiddler est sur le fond principal (`bg`, le papier en clair) et la page sur le fond secondaire (`bg-2`) ;
- `primary`, donc les liens internes, prend le cyan, comme les liens de l’auteur ; les liens externes prennent le bleu ;
- le titre des tiddlers et la barre des citations prennent le magenta ;
- les tags prennent le jaune : texte papier sur jaune 600 en clair, texte noir sur jaune 400 en sombre ;
- les bordures, les onglets et les tableaux prennent les valeurs `ui`, `ui-2` et `ui-3`.

### Les écarts avec Flexoki

**Les accents abrégés ne changent pas avec le mode.** Chez l’auteur, `re` désigne la nuance du mode courant : 600 en clair, 400 en sombre. Dans les 2 palettes de TiddlyWiki, `flexoki-re` vaut toujours la nuance 400 et `flexoki-re-2` toujours la 600. La palette claire choisit donc la variante `-2` là où elle veut la nuance 600 : par exemple, `primary` vaut `flexoki-cy-2` en clair et `flexoki-cy` en sombre.

**4 couleurs ne viennent pas de Flexoki 2.0.** Le jaune clair du surlignage et des alertes (`flexoki-yellow-100`, `#FCEEB8`), le jaune foncé de ces mêmes zones en mode sombre (`flexoki-yellow-900`, `#4D3A0B`), `flexoki-cyan-950` (`#142625`) et `flexoki-cyan-050` (`#EBF2E7`), ces 2 dernières définies mais lues par aucune clé, diffèrent des nuances de même numéro publiées depuis, par exemple `#F6E2A0` pour le jaune 100. Elles datent de la première version des palettes, avant la gamme étendue de l’auteur ; leur origine n’a pas été trouvée.

**2 valeurs de la palette sombre sont légèrement décalées.** `flexoki-600` vaut `#6c6b66` au lieu de `#6F6E69`, et `flexoki-cyan-600` vaut `#227d77` au lieu de `#24837B`. Ces valeurs sont là depuis la première version ; aucune explication n’accompagne ce choix.

**Une clé manque dans la palette sombre.** La palette sombre nomme son noir `flexoki-999`, et non `flexoki-black`. Pourtant, sa clé `wikilist-item` lit `flexoki-black`, qu’elle ne définit pas. D’après la règle de repli de la macro `colour`, cette clé reste alors sans valeur, car la palette Vanilla ne connait pas `flexoki-black`. Elle ne sert qu’à la liste des wikis de TiddlyDesktop ; le rendu n’a pas été vérifié.

### Contraste des palettes du cœur

Les palettes de TiddlyWiki héritent des limites de Flexoki, et en ajoutent quelques-unes par leurs choix de rôle. Voici les couples les plus visibles de l’interface.

| Élément | Couleurs | Rapport WCAG | APCA |
|---|---|---|---|
| Texte, clair | `#100F0F` sur `#FFFCF0` | 18,62:1 | Lc 103,6 |
| Liens, clair | `#24837B` sur `#FFFCF0` | 4,43:1 | Lc 69,4 |
| Titre, clair | `#A02F6F` sur `#FFFCF0` | 6,53:1 | Lc 80,2 |
| Barre latérale, clair | `#B7B5AC` sur `#F2F0E5` | 1,80:1 | Lc 31,0 |
| Boutons des tiddlers, clair | `#CECDC3` sur `#FFFCF0` | 1,55:1 | Lc 25,1 |
| Tags, clair | `#FFFCF0` sur `#AD8301` | 3,39:1 | Lc −65,5 |
| Texte, sombre | `#CECDC3` sur `#100F0F` | 11,98:1 | Lc −75,6 |
| Liens, sombre | `#3AA99F` sur `#100F0F` | 6,70:1 | Lc −47,1 |
| Liens externes, sombre | `#4385BE` sur `#100F0F` | 4,86:1 | Lc −34,8 |
| Titre, sombre | `#CE5D97` sur `#100F0F` | 5,14:1 | Lc −37,0 |
| Boutons des tiddlers, sombre | `#575653` sur `#100F0F` | 2,61:1 | Lc −16,1 |
| Tags, sombre | `#100F0F` sur `#D0A215` | 8,08:1 | Lc 57,0 |

Le texte principal est bon dans les 2 modes. En revanche, la barre latérale du mode clair (`sidebar-foreground`, valeur 300) et les boutons des tiddlers dans les 2 modes (`tiddler-controls-foreground`) restent sous 3:1, le minimum des WCAG pour une icône utile. Les liens du mode clair manquent de peu le niveau AA (4,5:1). Ces écarts ne remettent pas en cause les couleurs de Flexoki : ils viennent du choix d’une valeur atténuée pour un rôle qui demande plus de contraste.

### Ce qu’en fait Flexoki-APCA

Le thème Flexoki-APCA de ce dépôt garde les couleurs de Flexoki, mais ne reprend pas les palettes du cœur. Son script `scripts/flexoki-palettes.mjs` part des mêmes 3 couches. Pour chaque rôle de texte, il monte d’une nuance à la suivante dans la gamme de Flexoki jusqu’à atteindre 7:1 et le niveau APCA fixé pour ce rôle. Il recale aussi la clarté des accents de texte, comme les liens et le code, en gardant leur teinte. Les palettes FlexokiLight et FlexokiDark restent proposées dans le tableau de bord du wiki de dev, pour comparer.

## Sources consultées

- [Flexoki, page de Steph Ango](https://stephango.com/flexoki)
- [Dépôt kepano/flexoki : README, valeurs et portages](https://github.com/kepano/flexoki)
- [Fichier css/flexoki.css du dépôt kepano/flexoki](https://github.com/kepano/flexoki/blob/main/css/flexoki.css)
- [TiddlyWiki5, demande de fusion n° 8545 : ajout des palettes Flexoki](https://github.com/TiddlyWiki/TiddlyWiki5/pull/8545)
- [TiddlyWiki5, demande de fusion n° 8807 : couleurs supplémentaires](https://github.com/TiddlyWiki/TiddlyWiki5/pull/8807)
- [TiddlyWiki5, demande de fusion n° 9175 : correction de régressions](https://github.com/TiddlyWiki/TiddlyWiki5/pull/9175)
- [Solarized, page d’Ethan Schoonover](https://ethanschoonover.com/solarized/)

## Glossaire

- **MIT** : une licence libre très courte, qui permet de réutiliser et de modifier l’œuvre à condition de citer son auteur.
- **CIELAB** : un espace de couleurs de 1976 qui cherche, comme OKLab après lui, à suivre la perception de l’œil.
- **GIMP** : un logiciel libre de retouche d’images.
- **schéma de couleurs** : un ensemble de couleurs choisies ensemble, avec le rôle de chacune (fond, texte, liens).
- **palette** : dans TiddlyWiki, un tiddler qui associe un nom de clé à une couleur. On peut en changer sans changer de thème.
- **accent** : une couleur vive qui fait ressortir un élément (lien, erreur, mot-clé du code) sur les couleurs neutres.
- **nuance** : une des 13 clartés d’une couleur dans Flexoki, numérotée de 50 (la plus claire) à 950 (la plus foncée).
- **OKLab** : une façon de décrire les couleurs où des écarts de valeur égaux semblent égaux à l’œil.
- **portage** : l’adaptation de Flexoki à un logiciel donné, par exemple un thème pour un éditeur de code.
- **coloration du code** : l’affichage du code avec une couleur par sorte d’élément (mot-clé, chaîne, commentaire), pour le lire plus vite.
- **WCAG** : les règles d’accessibilité du web (Web Content Accessibility Guidelines). Le niveau AA demande un rapport de contraste de 4,5:1 pour le texte courant, le niveau AAA 7:1.
- **APCA** : un calcul du contraste plus fidèle à l’œil que celui des WCAG (Accessible Perceptual Contrast Algorithm), noté Lc. Un Lc négatif indique un texte clair sur fond sombre.
- **clés internes** : des clés de palette que le cœur ne lit pas, et qui ne servent qu’à calculer d’autres clés.
- **TiddlyDesktop** : l’application de bureau qui ouvre et range des wikis TiddlyWiki.
- **demande de fusion** : une proposition de modification envoyée à un projet sur GitHub, discutée puis intégrée (*pull request*).
- **régressions** : des défauts qui apparaissent après une modification, alors que tout fonctionnait avant.
- **tiddler** : l’unité de contenu de TiddlyWiki, une sorte de fiche avec un titre et un texte.
