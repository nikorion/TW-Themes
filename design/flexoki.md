# Flexoki et ses palettes TiddlyWiki

Flexoki est un schéma de couleurs pour lire et écrire à l’écran, créé par Steph Ango. Cette page décrit d’abord Flexoki tel que son auteur l’a conçu, puis la façon dont l’équipe de TiddlyWiki l’a adapté en 2 palettes du cœur, FlexokiLight et FlexokiDark. Elle finit par les palettes Folio, celles du thème du même nom de ce dépôt, qui reprennent ces couleurs avec d’autres seuils de contraste.

Les faits sur Flexoki viennent de la page de l’auteur et de son dépôt GitHub, lus le 13 décembre 2026, et ceux sur Solarized de la page d’Ethan Schoonover, lue le 22 décembre 2026. Ceux sur TiddlyWiki viennent du clone de TiddlyWiki 5.4.1 (`C:\projects\_clones\tiddlywiki5--tiddlywiki`, révision `d6613220f`). Les contrastes ont été mesurés avec `outils/mesurer.mjs` du guide de la documentation numérique.

## Flexoki, le schéma de couleurs de Steph Ango

### Origine, versions et licence

Steph Ango a créé Flexoki pour son site personnel. La version 1.0 date du 7 octobre 2023. La version 2.0, du 7 janvier 2025, ajoute 88 valeurs aux accents : chacun passe de 2 nuances à 13. Le schéma est libre, sous licence MIT. L’auteur demande que chaque portage cite Flexoki et renvoie à sa page.

### L’idée : de l’encre sur du papier

Ce schéma de couleurs imite des encres sur un papier chaud. Son nom vient de la flexographie, un procédé d’impression à plaques souples en relief et à encres à séchage rapide, très employé pour les emballages et les étiquettes. L’auteur le décrit comme minimaliste et contrasté, réglé pour la lisibilité et pour un équilibre perçu entre les écrans et entre les modes clair et sombre.

L’auteur part d’une difficulté. L’encre sur le papier est une couleur soustractive : plus on en met, plus la couleur fonce. Un écran, au contraire, ajoute de la lumière. Diluer une couleur à l’écran en baissant son opacité la rend grise, alors qu’une aquarelle diluée reste vive.

Pour garder les rapports de clarté que voit l’œil, Flexoki calcule ses couleurs dans l’espace OKLab. Il s’inspire en cela de Solarized, d’Ethan Schoonover (2011), construit sur un espace plus ancien, CIELAB. Celui-ci prédit moins bien les teintes, surtout les bleus : un bleu mélangé à du blanc y tire vers le violet, un défaut qu’OKLab corrige. L’intensité des accents monte de façon exponentielle, comme celle d’un pigment. L’auteur admet un compromis : une égalité parfaite de clarté rendrait la coloration du code trop terne, donc il a parfois préféré des couleurs bien distinctes.

### Ce que Flexoki change par rapport à Solarized

Solarized compte 16 couleurs : 8 tons neutres et 8 accents. Ses clartés sont réglées pour passer du mode clair au mode sombre en gardant les mêmes écarts entre les tons neutres. Il réduit volontairement le contraste de clarté, pour reposer l’œil. Flexoki s’en écarte sur 4 points :

- **une apparence d’encre sur papier** : un papier crème et un noir chaud, là où Solarized pose son texte sur un fond jaune pâle ou bleu-vert sombre ;
- **plus de contraste** : le texte courant atteint 18,6:1 en clair et 12,0:1 en sombre, contre 4,1:1 et 4,8:1 chez Solarized ;
- **des accents propres à chaque mode** : Solarized garde les 8 mêmes en clair et en sombre ;
- **bien plus de nuances** : 15 tons neutres et, depuis la version 2.0, 13 nuances par accent.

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

Le calcul dans OKLab ne garantit pas non plus le contraste. Il sert à l’harmonie : des nuances régulièrement espacées, et des teintes de même clarté apparente à la même nuance. Le contraste dépend des 2 couleurs posées l’une sur l’autre ; c’est le choix de la nuance pour chaque usage qui le règle. Flexoki a choisi les nuances 400 et 600 pour l’équilibre des teintes, et elles restent sous le seuil AAA sur son papier. Flexoki est donc un modèle de **structure**, pas de **valeurs** : une palette peut reprendre son organisation en rôles en choisissant et en mesurant ses propres couleurs.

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
- `primary`, donc les liens internes, prend le cyan, comme les liens de l’auteur ; les liens externes prennent le bleu 400, dans les 2 modes ;
- le titre des tiddlers et la barre des citations prennent le magenta ;
- les tags prennent le jaune : texte papier sur jaune 600 en clair, texte noir sur jaune 400 en sombre ;
- les bordures, les onglets et les tableaux prennent les valeurs `ui`, `ui-2` et `ui-3`.

### Les écarts avec Flexoki

**Les accents abrégés ne changent pas avec le mode.** Chez l’auteur, `re` désigne la nuance du mode courant : 600 en clair, 400 en sombre. Dans les 2 palettes de TiddlyWiki, `flexoki-re` vaut toujours la nuance 400 et `flexoki-re-2` toujours la 600. La palette claire choisit donc la variante `-2` là où elle veut la nuance 600 : par exemple, `primary` vaut `flexoki-cy-2` en clair et `flexoki-cy` en sombre.

**4 couleurs ne viennent pas de Flexoki 2.0.** Le jaune clair du surlignage et des alertes (`flexoki-yellow-100`, `#FCEEB8`), le jaune foncé de ces mêmes zones en mode sombre (`flexoki-yellow-900`, `#4D3A0B`), `flexoki-cyan-950` (`#142625`) et `flexoki-cyan-050` (`#EBF2E7`), ces 2 dernières définies mais lues par aucune clé, diffèrent des nuances de même numéro publiées depuis, par exemple `#F6E2A0` pour le jaune 100. Elles datent de la première version des palettes, avant la gamme étendue de l’auteur ; leur origine n’a pas été trouvée.

**2 valeurs de la palette sombre sont légèrement décalées.** `flexoki-600` vaut `#6c6b66` au lieu de `#6F6E69`, et `flexoki-cyan-600` vaut `#227d77` au lieu de `#24837B`. Ces valeurs sont là depuis la première version ; aucune explication n’accompagne ce choix.

**Une clé manque dans la palette sombre.** La palette sombre nomme son noir `flexoki-999`, et non `flexoki-black`. Pourtant, sa clé `wikilist-item` lit `flexoki-black`, qu’elle ne définit pas. D’après la règle de repli de la macro `colour`, cette clé reste alors sans valeur, car la palette Vanilla ne connait pas `flexoki-black`. Elle ne sert qu’à la liste des wikis de TiddlyDesktop ; le rendu n’a pas été vérifié.

### Contraste des palettes du cœur

Les palettes de TiddlyWiki héritent des limites de Flexoki, et en ajoutent par leurs choix de rôle. Voici les mesures selon les WCAG 2 pour les paires les plus visibles de l’interface.

| Texte ou icône | Sur | FlexokiLight | FlexokiDark |
|---|---|---|---|
| `foreground` | `tiddler-background` | 18,6:1 | 12,0:1 |
| `tiddler-title-foreground` | `tiddler-background` | 6,5:1 | 5,1:1 |
| `tiddler-link-foreground` | `tiddler-background` | 4,4:1 échec | 6,7:1 |
| `external-link-foreground` | `tiddler-background` | 3,8:1 échec | 4,9:1 |
| `muted-foreground` | `tiddler-background` | 3,6:1 échec | 5,2:1 |
| `tiddler-subtitle-foreground` | `tiddler-background` | 2,0:1 échec | 2,6:1 échec |
| `sidebar-foreground` | `page-background` | 1,8:1 échec | 8,4:1 |
| `sidebar-tiddler-link-foreground` | `page-background` | 6,4:1 | 4,7:1 |
| `tab-foreground` | `tab-background` | 16,7:1 | 4,7:1 |
| `tag-foreground` | `tag-background` | 3,4:1 échec | 8,1:1 |
| `alert-highlight` | `alert-background` | 5,5:1 | 2,5:1 échec |
| `tiddler-controls-foreground` (icône) | `tiddler-background` | 1,6:1 échec | 2,6:1 échec |

FlexokiDark s’en sort mieux que FlexokiLight, mais aucune des 2 n’atteint le niveau AA partout. Une bonne part de ces échecs vient de l’adaptation, pas de Flexoki :

- les sous-titres, et en mode clair le texte de la barre latérale, utilisent `tx-3`, le texte très atténué de Flexoki, qui n’est pas prévu pour un contenu à lire ;
- les icônes des tiddlers utilisent en mode clair `ui-3`, une couleur de bordure, et en mode sombre `tx-3` ;
- les liens externes du mode clair utilisent le bleu 400, alors que Flexoki réserve la nuance 600 au texte en mode clair. Le bleu 600 donne 6,4:1 sur le papier.

Les palettes FlexokiLight et FlexokiDark restent proposées dans le tableau de bord du wiki de dev de ce dépôt, pour comparer.

## Les palettes Folio, du thème du même nom

Le thème Folio de ce dépôt (nommé Flexoki-APCA jusqu’au 21 décembre 2026) ne reprend pas les palettes du cœur. Il a ses propres palettes : Folio (Light), Folio (Dark) et Folio (Auto), qui suit le réglage clair ou sombre du système. Elles gardent les couleurs de Flexoki (licence MIT) et leur organisation en 3 couches, avec des clés `nk-…` en plus de celles de Vanilla :

- les couleurs de base, internes à la palette{I}: les nuances de Flexoki réellement utilisées, par exemple `nk-flexoki-base-900`, et les tons recalculés des accents de texte, par exemple `nk-flexoki-cyan-739` ;
- les rôles : `nk-tx` (texte), `nk-tx-2` (texte atténué), `nk-link`, `nk-bg` (fond des tiddlers), `nk-bg-2` (fond de la page)… ; les thèmes en lisent certains (`nk-hl-keyword`, `nk-tiddler-shade`…), sous des noms communs à toutes les palettes du dépôt ;
- les 143 clés de Vanilla, qui désignent un rôle, ou directement une couleur de base pour les clés purement décoratives.

### Comment le script choisit les couleurs

Les palettes sont produites par le script `scripts/folio-palettes.mjs` (commande `pnpm folio`). Pour chaque rôle de texte, il part de la nuance de Flexoki et avance d’une nuance à la fois vers plus de contraste, jusqu’à ce que chaque paire du rôle atteigne 2 seuils. Le premier est un rapport WCAG : 7:1 pour le texte, 4,5:1 pour le texte très atténué et pour les liens du mode clair, 3:1 pour les icônes. Le second est un niveau APCA, propre à chaque rôle :

- Lc 90 pour le texte courant en mode clair, Lc 85 en mode sombre ;
- Lc 75 au moins pour le code, dans les 2 modes, et pour les liens ;
- Lc 45 et 4,5:1 pour le titre du wiki et les titres de tiddlers, du grand texte ;
- Lc 60 pour le reste du texte de contenu ; le texte atténué des tiddlers n’y demande que 4,5:1 ;
- Lc 45 pour le texte très atténué et les icônes ;
- Lc 15 pour les bordures, en mode clair seulement : en sombre, les lignes d’interface restent discrètes (environ 1,6:1), comme en clair.

Les liens ne sont jamais soulignés pour gagner du contraste. La commande `pnpm palettes` vérifie les mêmes niveaux.

Sur les fonds secondaires (page, onglets, encadrés), le texte atténué n’a besoin que de 4,5:1 et Lc 45. Exiger partout le niveau du fond des tiddlers le poussait jusqu’au texte courant et effaçait la hiérarchie du texte. Le texte très atténué de la barre latérale a son propre rôle, `nk-tx-3-page`, qui tient au moins 4,5:1 sur le fond de la page. Plus généralement, tout texte posé sur la page, hors du fond des tiddlers, atteint au moins 4,5:1, le minimum du niveau AA : barre latérale, ses liens, titre du wiki. La commande `pnpm palettes` le vérifie dans toutes les palettes.

### Des clartés figées pour les accents de texte

Flexoki fige ses nuances : 600 pour les accents en mode clair, 400 en mode sombre. Ces nuances n’atteignent pas 7:1 sur son papier. Folio fige donc ses propres clartés, une par mode, pour les liens.

| Mode | Clarté OKLCH | Accent qui fixe la limite |
|---|---|---|
| clair | 0,42 | le cyan, à 7,09:1 sur la page |
| sombre | 0,87 | le magenta, à Lc 75,2 sur le papier à 0,865 |

Chaque accent garde la teinte et le chroma de sa nuance Flexoki, 600 en clair et 400 en sombre. Seule la clarté change, calculée en OKLCH, une forme d’OKLab. 0,42 est la clarté la plus haute où les 8 accents tiennent 7:1 et Lc 75 sur le papier et sur la page. 0,87 est la plus basse, arrondie, où ils tiennent ces seuils sur le papier, sous le papier glacé et sur la page. Le chroma n’est réduit que là où l’écran ne peut pas l’afficher à cette clarté, dans l’espace sRGB. C’est le cas en clair pour l’orange, le jaune, le vert et le cyan ; en sombre pour le rouge, l’orange, le bleu, le violet et le magenta. Le bleu et le violet tombent à 0,068 et 0,069 au lieu de 0,110.

Une exception date du 21 décembre 2026 : en mode sombre, le lien interne descend à la clarté 0,84 (`#76E0D4`), pour se rapprocher du cyan de Flexoki. C’est le plus profond qui garde 7:1 et Lc 75. Depuis le 22 décembre 2026, le lien externe (0,851) et le lien visité (0,859) suivent la même règle : la clarté commune de 0,87 ne sert plus à aucun lien.

Le même jour, les 3 liens du mode sombre sont descendus plus bas encore, à Lc 65 au lieu de 75, pour être plus colorés : `#65CFC4`, `#82C4FF` et `#C0B5FF`, aux clartés 0,788, 0,798 et 0,808. À Lc 75, l’écran ne pouvait presque plus saturer le bleu ni le violet, qui restaient des pastels. Leur chroma reste celui de Flexoki, là où l’écran le permet. Quelques heures plus tôt, le lien interne montait à 0,125 (`#38D2C5`) : il brillait comme un écran et ne s’accordait plus à la gouache mate des tags. Le contraste WCAG reste au niveau AAA, à 9,2:1 environ sur les tiddlers.

Toujours le 22 décembre 2026, les liens du mode clair sont devenus plus vifs. Le lien externe et le lien visité reprennent la nuance 600 de Flexoki sans retouche. Le lien interne descend de son cyan 600 jusqu’à la clarté 0,49 (`#007169`), où il atteint Lc 75 même sous le papier glacé. Tous gardent Lc 75 sur les tiddlers, mais plus 7:1 : le minimum passe à 4,5:1, celui du niveau AA. Sur la page et sur du texte sélectionné, ils descendent vers Lc 70. La clarté de 0,42 ne sert donc plus qu’à la coloration du code.

Le 25 décembre 2026, tous les liens reviennent à 7:1 et Lc 75, dans les 2 modes, pour ne plus passer sous le niveau Bronze d’APCA. En sombre, une seule couleur par lien vaut sur tous les fonds : `#7DE6DB`, `#B2DAFF` et `#D6D0FF`. En clair, le lien interne est `#00625B` et le lien externe `#18579E` sur le papier ; sur un fond teinté (surlignage, encadré, en-tête de tableau), ils prennent un ton plus foncé, `#004E49` et `#004489`. Les fonds des encadrés n’ont pas changé.

La coloration syntaxique suit une autre règle depuis le 19 décembre 2026 au soir. Ses couleurs prennent le chroma de Flexoki multiplié par 1,3. En mode sombre, chacune prend la clarté la plus basse qui passe ses seuils : vive sans être plus lumineuse. En mode clair, elle reste vers 0,42, et le vert tourne vers un vert feuille (teinte 142), l’olive de Flexoki étant terne à cette clarté. Le cyan du mode sombre, teinte de l’accent, garde le chroma de Flexoki.

Les clartés des liens ne sont jamais recalculées couleur par couleur. Si un rôle ne passe plus ses seuils, le script s’arrête avec une erreur au lieu de déplacer la clarté. Le nom de la couleur de base porte un numéro calculé d’après sa clarté : `nk-flexoki-cyan-739` se place entre les nuances 700 et 800 du cyan de Flexoki. Avec une clarté commune, c’est l’accent le plus difficile qui fixe le niveau : les autres dépassent un peu les seuils.

Ce choix date du 19 décembre 2026. Avant, chaque lien prenait le chroma le plus fort que l’écran peut afficher, et le lien externe et le lien visité tournaient vers d’autres teintes en mode sombre. Ces liens étaient trop marqués, surtout en sombre. En contrepartie, le lien externe et le lien visité se distinguent moins en mode sombre : ce sont deux tons clairs voisins, bleu et violet.

### L’encre le jour, la gouache la nuit

Le mode clair garde l’image de Flexoki : une encre sur un papier chaud. En mode sombre, cette image fonctionne moins bien, car une encre translucide ne se verrait pas sur du papier noir. Depuis le 22 décembre 2026, Folio (Dark) prend donc une autre image : la gouache, une peinture mate et opaque posée sur un papier noir.

Le petit texte ne peut pas porter cette densité. À Lc 75, une couleur doit être si claire que l’écran ne peut plus saturer le bleu, le violet, le magenta, l’orange ni le rouge : ils deviennent des pastels. La couleur dense va donc dans les surfaces, avec un texte à l’encre noire (`#100F0F`) :

| Élément, en mode sombre | Couleur | Contraste du texte |
|---|---|---|
| tags | cyan `#53BFB4` | 8,6:1, Lc 60 |
| filet des citations | ocre 400, `#D0A215` | sans texte |

Chaque aplat part de la nuance 400 de Flexoki. Le script l’éclaircit juste assez pour que l’encre noire y atteigne son seuil.

Les notifications, les alertes et le bandeau de rechargement prennent un fond profond, bleu, rouge ou ocre, un filet clair (nuances 200 à 400) et une pastille opaque. Les callouts du plugin TW-Components suivent la même règle : les 8 teintes de Flexoki, une par type, et le gris pour les notes et les tâches.

Depuis le 23 décembre 2026, l’intensité de ces fonds suit leur importance :

- **fort** (danger) : aussi clair que le permettent les seuils, avec la saturation de la nuance 850 ;
- **moyen** (information, succès, question, conseil) : la saturation de la nuance 900, et le même écart avec le tiddler pour toutes les teintes, 1,15:1 ;
- **nuance 900 telle quelle** (avertissement, résumé, exemple) : retouchés par le calcul, ces trois fonds perdaient leur aspect mat, et le jaune 900 est déjà presque aussi clair que les seuils le permettent ;
- **léger** (note, tâche) : un gris à peine plus clair que le tiddler, 1,05:1.

Le texte y garde Lc 85, et les liens au moins Lc 62 et 7:1. Le texte surligné suit le même principe : le bleu 850 de Flexoki (`#133051`), mat, et plus clair que le fond des notifications pour s’en distinguer. Les liens y tiennent Lc 62 et 7:1. Il remplace un bleu très saturé (`#021B52`), qui faisait électrique. Le mode clair en reprend la teinte, avec un bleu pâle (`#CCEAFC`). Ce bleu n’est pas une nuance de Flexoki : le bleu 50 se voyait trop peu sur le papier, et le bleu 100 obligeait à noircir les liens. Un ocre plein a été essayé, puis écarté le même jour : l’encre noire y effaçait la couleur des liens. Flexoki ne prévoit d’ailleurs aucune couleur de surlignage. Le texte sélectionné à la souris s’en distingue par un turquoise, pâle (`#C3ECDD`) ou profond (`#002626`) selon le mode. Le pâle est le cyan 100 de Flexoki, à peine éclairci : un lavis de l’encre des tags et des boutons. Il remplace un turquoise vif (`#A6FFFE`) qui faisait plus feutre fluo qu’encre. Le texte et les liens y gardent leur couleur ; le texte y garde ses seuils, et les liens du mode sombre 7:1 et Lc 65 au moins (en clair, 4,5:1 et Lc 60). Les liens sont déjà près de cette limite, et un bleu qui la respecte se voit trop peu ou ressemble au surlignage.

### Les valeurs retenues

| Rôle | Flexoki | Light | Dark |
|---|---|---|---|
| texte | noir / 200 | base 900, `#282726` | base 100, `#E6E4D9` |
| texte atténué | 600 / 500 | gris, `#64635E` | gris, `#B7B5B0` |
| lien interne | cyan 600 / 400 | `#007169` | `#65CFC4` |
| lien externe | bleu 600 / 400 | `#205EA6` | `#82C4FF` |
| lien visité | violet 600 / 400 | `#5E409D` | `#C0B5FF` |
| fond du code en ligne | base 100 / 850 | papier, `#FFFCF0` | voile du texte à 3 % |
| texte du code en ligne | magenta 600 / 400 | base 900, `#282726` | base 100, `#E6E4D9` |
| texte d’alerte | rouge 600 / 400 | rouge 800 | rouge 200 |
| titre du wiki et titres de tiddlers | magenta 600 / 400 | magenta 600, `#A02F6F` | `#E572AC` |

Les fonds suivent les choix de l’ancien Folio, devenu Kern. En mode clair, les tiddlers ont la couleur du papier (`#FFFCF0`) sur une page un peu plus grise (base 50, `#F2F0E5`). En mode sombre, ils sont un peu plus clairs (base 950, `#1C1B1A`) que la page (noir, `#100F0F`), et rien n’est blanc pur. Le code en ligne garde la couleur du texte, dans un fin contour, sur le fond du tiddler en clair et sur un voile translucide en sombre : [Le code en ligne et les titres](code-et-titres.md). Le texte courant du mode sombre monte à la nuance 100 pour atteindre Lc 85 (13,48:1, Lc −88,7) ; il reste loin du papier.

Depuis le 21 décembre 2026, les titres prennent le magenta de Flexoki. En clair, c’est la nuance 600 telle quelle. En sombre, la nuance 400 (`#CE5D97`) ne donne que Lc 35 : elle est éclaircie juste assez pour atteindre Lc 45. Le titre du wiki garde cette couleur unie tant que ses effets sont coupés, ce qui est le réglage par défaut. Activé dans les réglages du thème, l’effet le peint en titane irisé, comme le cadre des tiddlers.

## Sources consultées

- [Flexoki, page de Steph Ango](https://stephango.com/flexoki)
- [Dépôt kepano/flexoki : README, valeurs et portages](https://github.com/kepano/flexoki)
- [Fichier css/flexoki.css du dépôt kepano/flexoki](https://github.com/kepano/flexoki/blob/main/css/flexoki.css)
- [Palette FlexokiLight, core/palettes/FlexokiLight.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/palettes/FlexokiLight.tid)
- [Palette FlexokiDark, core/palettes/FlexokiDark.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/palettes/FlexokiDark.tid)
- [TiddlyWiki5, demande de fusion n° 8545 : ajout des palettes Flexoki](https://github.com/TiddlyWiki/TiddlyWiki5/pull/8545)
- [TiddlyWiki5, demande de fusion n° 8807 : couleurs supplémentaires](https://github.com/TiddlyWiki/TiddlyWiki5/pull/8807)
- [TiddlyWiki5, demande de fusion n° 9175 : correction de régressions](https://github.com/TiddlyWiki/TiddlyWiki5/pull/9175)
- [Solarized, page d’Ethan Schoonover](https://ethanschoonover.com/solarized/)
- [Björn Ottosson : l’espace de couleurs OKLab](https://bottosson.github.io/posts/oklab/)

## Glossaire

- **MIT** : une licence libre très courte, qui permet de réutiliser et de modifier l’œuvre à condition de citer son auteur.
- **CIELAB** : un espace de couleurs de 1976 qui cherche, comme OKLab après lui, à suivre la perception de l’œil.
- **GIMP** : un logiciel libre de retouche d’images.
- **schéma de couleurs** : un ensemble de couleurs choisies ensemble, avec le rôle de chacune (fond, texte, liens).
- **palette** : dans TiddlyWiki, un tiddler qui associe un nom de clé à une couleur. On peut en changer sans changer de thème.
- **accent** : une couleur vive qui fait ressortir un élément (lien, erreur, mot-clé du code) sur les couleurs neutres.
- **nuance** : une des 13 clartés d’une couleur dans Flexoki, numérotée de 50 (la plus claire) à 950 (la plus foncée).
- **OKLab** : une façon de décrire les couleurs où des écarts de valeur égaux semblent égaux à l’œil.
- **OKLCH** : la forme d’OKLab qui décrit une couleur par sa clarté (L), son chroma (C, la saturation) et sa teinte (H, *hue* en anglais) ; on peut y changer la clarté d’une couleur sans toucher à sa teinte ni à sa saturation.
- **portage** : l’adaptation de Flexoki à un logiciel donné, par exemple un thème pour un éditeur de code.
- **coloration du code** : l’affichage du code avec une couleur par sorte d’élément (mot-clé, chaîne, commentaire), pour le lire plus vite.
- **WCAG** : les règles d’accessibilité du web (Web Content Accessibility Guidelines).
- **AA** : le niveau de conformité des WCAG visé par la plupart des sites ; il exige un contraste de 4,5:1 pour le texte courant.
- **AAA** : le niveau de conformité le plus exigeant des WCAG ; il exige un contraste de 7:1 pour le texte courant.
- **APCA** : un calcul du contraste plus fidèle à l’œil que celui des WCAG (Accessible Perceptual Contrast Algorithm), noté Lc. Un Lc négatif indique un texte clair sur fond sombre.
- **clés internes** : des clés de palette que le cœur ne lit pas, et qui ne servent qu’à calculer d’autres clés.
- **TiddlyDesktop** : l’application de bureau qui ouvre et range des wikis TiddlyWiki.
- **demande de fusion** : une proposition de modification envoyée à un projet sur GitHub, discutée puis intégrée (*pull request*).
- **régressions** : des défauts qui apparaissent après une modification, alors que tout fonctionnait avant.
- **tiddler** : l’unité de contenu de TiddlyWiki, une sorte de fiche avec un titre et un texte.
