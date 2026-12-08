# Les clés de la palette Vanilla

La palette Vanilla est la palette par défaut de TiddlyWiki. Ses 143 clés nomment toutes les couleurs que lisent le cœur et le thème Vanilla. Cette page les range par zone de l’interface, avec leur rôle et leur valeur, puis explique comment le cœur s’en sert, ce que cela impose aux thèmes de ce dépôt et ce que serait une palette conforme et moderne. Les faits viennent du clone de TiddlyWiki 5.4.1 (`C:\projects\_clones\tiddlywiki5--tiddlywiki`, révision `d6613220f`) ; le fichier source est cité à chaque fois.

## Palette et thème : deux choses distinctes

Le mot « Vanilla » désigne 2 objets différents, qu’on peut changer l’un sans l’autre :

- **la palette Vanilla** (`core/palettes/Vanilla.tid`) ne contient que des noms et des couleurs, par exemple `tag-background: #eecc66` ;
- **le thème Vanilla** (`themes/tiddlywiki/vanilla/base.tid`) contient les feuilles de style, qui disent où chaque couleur s’applique, par exemple `.tc-tag-label { background: <<colour tag-background>> }`.

Le thème Vanilla lit 124 des 143 clés et aucune clé extérieure à la palette. Les 19 autres servent ailleurs : au plugin Markdown, au thème Snow White et, pour les 16 clés `wikilist-…`, probablement à la liste des wikis de TiddlyDesktop, absente du clone.

## Comment le cœur lit une couleur

Une feuille de style obtient une couleur de 2 façons.

**La macro `colour`** (`core/wiki/macros/CSS.tid`) cherche la clé dans la palette active, désignée par `$:/palette`. Si la clé y manque, elle prend la valeur de la palette Vanilla, puis celle du tiddler `$:/config/DefaultColourMappings/<clé>`. Le cœur ne livre aucun de ces tiddlers.

**Les variables CSS `--tpc-<clé>`** viennent de la feuille `$:/core/stylesheets/custom-properties` (`core/stylesheets/custom-properties.tid`, depuis la version 5.4.0). Elle crée une variable pour chaque **nom** de clé de la palette Vanilla, avec la **valeur** de la palette active, obtenue par la macro `colour` et donc avec le même repli. Une clé absente de la palette Vanilla n’a pas de variable, même si la palette active la définit.

## La règle pour les thèmes de ce dépôt

Un thème de TW-Themes doit fonctionner avec n’importe quelle palette, et toute couleur doit retomber sur Vanilla :

1. Les feuilles ne lisent que les clés de la palette Vanilla, par `var(--tpc-<clé>)`. Aucune couleur n’est écrite en dur.
2. Une nuance de plus se calcule à partir de ces clés, avec `color-mix()`, plutôt que d’ajouter une clé.
3. Une clé propre au thème (`nk-…`) n’est créée que si aucune clé de Vanilla ne convient. Elle a toujours un repli, dans le fichier `palettes/fallbacks.tid` du thème, et le thème crée lui-même sa variable `--tpc-nk-…`, puisque le cœur ne le fait pas.
4. Ce repli vise de préférence une clé de Vanilla (`var(--tpc-primary)`, ou un mélange par `color-mix()`) plutôt qu’une couleur fixe : la couleur suit alors la palette active, claire ou sombre.
5. Une palette d’un thème donne une valeur à toutes les clés de Vanilla. Elle peut avoir en plus des clés internes, ses couleurs de base et ses rôles, que seule la palette lit : le thème ne les lit jamais.

Folio applique déjà les 5 points ; ses palettes n’ont pas de clés internes. Le thème Flexoki-APCA du dépôt, lui, en a : voir « Les palettes du thème Flexoki-APCA » plus bas. Les 13 replis actuels de Folio sont des couleurs fixes : 12 couleurs de coloration du code (`nk-hljs-…`) et l’ombre du titre du site.

## Les clés, zone par zone

Dans les tableaux, « → clé » signifie que la valeur reprend celle d’une autre clé ; « (vide) » signifie qu’il n’y a pas de valeur, et la règle CSS est alors ignorée : le navigateur garde son rendu par défaut. Les rôles viennent de la documentation officielle (`languages/fr-FR/Docs/PaletteColours.multids`), corrigée d’après `base.tid` : les clés `tiddler-title-foreground` et `tiddler-subtitle-foreground` visent le tiddler et non le wiki, et les clés `toolbar-…-button` colorent les icônes des barres d’outils, pas celles de la barre latérale.

### Les couleurs de base

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `background` | fond général | `#ffffff` |
| `foreground` | texte principal | `#333333` |
| `muted-foreground` | texte atténué | `#bbbbbb` |
| `very-muted-foreground` | texte très atténué | `#888888` |
| `primary` | couleur d’accent : liens, focus, éléments actifs | `#5778d8` |
| `page-background` | fond de la page, derrière les tiddlers | `#f4f4f4` |
| `selection-background` | fond du texte sélectionné | (vide) |
| `selection-foreground` | texte sélectionné | (vide) |

### Le tiddler

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `tiddler-background` | fond du tiddler | → `background` |
| `tiddler-border` | bordure du tiddler | → `background` |
| `tiddler-title-foreground` | titre du tiddler | `#182955` |
| `tiddler-subtitle-foreground` | sous-titre : auteur et date | `#c0c0c0` |
| `tiddler-controls-foreground` | icônes de la barre du tiddler | `#cccccc` |
| `tiddler-controls-foreground-hover` | ces icônes au survol | `#888888` |
| `tiddler-controls-foreground-selected` | icône active de cette barre | `#444444` |
| `tiddler-link-foreground` | lien vers un tiddler | → `primary` |
| `tiddler-link-background` | fond d’un lien vers un tiddler | → `background` |
| `tiddler-info-background` | fond du panneau Info | `#f8f8f8` |
| `tiddler-info-border` | bordure du panneau Info | `#dddddd` |
| `tiddler-info-tab-background` | fond des onglets du panneau Info | `#f8f8f8` |

### L’éditeur

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `tiddler-editor-background` | fond de l’éditeur | `#f8f8f8` |
| `tiddler-editor-border` | bordure de l’éditeur | `#cccccc` |
| `tiddler-editor-border-image` | bordure de l’aperçu d’image | `#ffffff` |
| `tiddler-editor-fields-even` | lignes paires de la liste des champs | `#e0e8e0` |
| `tiddler-editor-fields-odd` | lignes impaires de la liste des champs | `#f0f4f0` |

### La barre latérale

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `site-title-foreground` | titre du wiki | → `tiddler-title-foreground` |
| `sidebar-foreground` | texte de la barre | `#acacac` |
| `sidebar-foreground-shadow` | ombre du texte (lue par Snow White seul) | `#ffffff` |
| `sidebar-muted-foreground` | texte atténué | `#c0c0c0` |
| `sidebar-muted-foreground-hover` | texte atténué au survol | `#444444` |
| `sidebar-controls-foreground` | icônes de commande du haut | `#aaaaaa` |
| `sidebar-controls-foreground-hover` | ces icônes au survol | `#000000` |
| `sidebar-button-foreground` | boutons de la barre | → `foreground` |
| `sidebar-tiddler-link-foreground` | liens des listes, comme Récents | `#999999` |
| `sidebar-tiddler-link-foreground-hover` | ces liens au survol | `#444444` |
| `sidebar-tab-background` | fond d’un onglet | `#e0e0e0` |
| `sidebar-tab-background-selected` | fond de l’onglet choisi | `#f4f4f4` |
| `sidebar-tab-border` | bordure d’un onglet | → `tab-border` |
| `sidebar-tab-border-selected` | bordure de l’onglet choisi | → `tab-border-selected` |
| `sidebar-tab-foreground` | texte d’un onglet | → `tab-foreground` |
| `sidebar-tab-foreground-selected` | texte de l’onglet choisi | (vide) |
| `sidebar-tab-divider` | séparateur des onglets | `#e4e4e4` |

### Les onglets hors de la barre latérale

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `tab-background` | fond d’un onglet | `#d8d8d8` |
| `tab-background-selected` | fond de l’onglet choisi | `#ffffff` |
| `tab-border` | bordure d’un onglet | `#cccccc` |
| `tab-border-selected` | bordure de l’onglet choisi | `#d8d8d8` |
| `tab-foreground` | texte d’un onglet | `#666666` |
| `tab-foreground-selected` | texte de l’onglet choisi | → `tab-foreground` |
| `tab-divider` | séparateur des onglets | `#d8d8d8` |

### Les icônes des barres d’outils

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `toolbar-new-button` | Nouveau tiddler, barre de la page | (vide) |
| `toolbar-options-button` | Options, barre de la page | (vide) |
| `toolbar-save-button` | Enregistrer, barre de la page | (vide) |
| `toolbar-info-button` | Info, barre du tiddler | (vide) |
| `toolbar-edit-button` | Modifier, barre du tiddler | (vide) |
| `toolbar-close-button` | Fermer, barre du tiddler | (vide) |
| `toolbar-delete-button` | Supprimer, barre du tiddler | (vide) |
| `toolbar-cancel-button` | Annuler, barre du tiddler | (vide) |
| `toolbar-done-button` | Terminé, barre du tiddler | (vide) |

### Les liens externes

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `external-link-foreground` | lien externe | `#0000ee` |
| `external-link-foreground-visited` | lien externe déjà visité | `#0000aa` |
| `external-link-foreground-hover` | lien externe au survol | `inherit` |
| `external-link-background` | fond d’un lien externe | `inherit` |
| `external-link-background-visited` | fond d’un lien déjà visité | `inherit` |
| `external-link-background-hover` | fond d’un lien au survol | `inherit` |

### Le code et les citations

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `code-background` | fond du code en ligne | `#f7f7f9` |
| `code-border` | bordure du code en ligne | `#e1e1e8` |
| `code-foreground` | texte du code en ligne | `#dd1144` |
| `pre-background` | fond d’un bloc de code | `#f5f5f5` |
| `pre-border` | bordure d’un bloc de code | `#cccccc` |
| `blockquote-bar` | barre à gauche d’une citation | → `muted-foreground` |

### Les tableaux et les tags

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `table-border` | bordure des tableaux | `#dddddd` |
| `table-header-background` | fond de l’en-tête | `#f0f0f0` |
| `table-footer-background` | fond du pied | `#a8a8a8` |
| `tag-background` | fond d’une pastille de tag | `#eecc66` |
| `tag-foreground` | texte d’une pastille de tag | `#ffffff` |
| `untagged-background` | pastille d’un tag sans couleur propre | `#999999` |

### Les boutons, menus et champs

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `button-background` | fond du bouton par défaut | (vide) |
| `button-foreground` | texte du bouton par défaut | (vide) |
| `button-border` | bordure du bouton par défaut | (vide) |
| `dropdown-background` | fond d’un menu déroulant | → `background` |
| `dropdown-border` | bordure d’un menu déroulant | → `muted-foreground` |
| `dropdown-tab-background` | onglet dans un menu | `#ececec` |
| `dropdown-tab-background-selected` | onglet choisi dans un menu | `#ffffff` |
| `select-tag-background` | fond d’une liste de choix | (vide) |
| `select-tag-foreground` | texte d’une liste de choix | (vide) |
| `download-background` | fond du bouton de téléchargement | `#34c734` |
| `download-foreground` | texte de ce bouton | → `background` |

### Les messages et les fenêtres

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `alert-background` | fond d’une alerte (erreur) | `#ffe476` |
| `alert-border` | bordure d’une alerte | `#b99e2f` |
| `alert-highlight` | texte mis en valeur dans une alerte | `#881122` |
| `alert-muted-foreground` | texte atténué d’une alerte | `#b99e2f` |
| `static-alert-foreground` | alerte de la version statique | `#aaaaaa` |
| `message-background` | fond d’une boîte de message | `#ecf2ff` |
| `message-border` | bordure d’une boîte de message | `#cfd6e6` |
| `message-foreground` | texte d’une boîte de message | `#547599` |
| `notification-background` | fond d’une notification | `#ffffdd` |
| `notification-border` | bordure d’une notification | `#999999` |
| `modal-backdrop` | voile derrière une fenêtre | → `foreground` |
| `modal-background` | fond d’une fenêtre | → `background` |
| `modal-border` | bordure d’une fenêtre | `#999999` |
| `modal-header-border` | trait sous l’en-tête | `#eeeeee` |
| `modal-footer-background` | fond du pied de fenêtre | `#f5f5f5` |
| `modal-footer-border` | trait au-dessus du pied | `#dddddd` |

### Le glisser-déposer, l’état et le surlignage

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `dragger-background` | fond de l’élément glissé | → `foreground` |
| `dragger-foreground` | texte de l’élément glissé | → `background` |
| `dropzone-background` | zone où déposer un fichier | `rgba(0,200,0,0.7)` |
| `dirty-indicator` | modifications non enregistrées | `#ff0000` |
| `network-activity-foreground` | activité réseau, synchronisation | `#448844` |
| `highlight-background` | fond du texte surligné | `#ffff00` |
| `highlight-foreground` | texte surligné | `#000000` |

### La comparaison de textes

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `diff-insert-background` | fond d’un ajout | `#aaefad` |
| `diff-insert-foreground` | texte d’un ajout | → `foreground` |
| `diff-delete-background` | fond d’une suppression | `#ffc9c9` |
| `diff-delete-foreground` | texte d’une suppression | → `foreground` |
| `diff-equal-background` | fond d’une partie inchangée | (vide) |
| `diff-equal-foreground` | texte d’une partie inchangée | → `foreground` |
| `diff-invisible-background` | fond des caractères invisibles | (vide) |
| `diff-invisible-foreground` | caractères invisibles | → `muted-foreground` |

### La documentation et les scénarios de test

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `stability-stable` | badge « stable » | `#00b700` |
| `stability-experimental` | badge « expérimental » | `#c07c00` |
| `stability-deprecated` | badge « obsolète » | `#ff0000` |
| `stability-legacy` | badge « ancien » | `#0000ff` |
| `testcase-accent-level-1` | cadre d’un scénario de test | `#c1eaff` |
| `testcase-accent-level-2` | scénario imbriqué une fois | `#E3B740` |
| `testcase-accent-level-3` | scénario imbriqué deux fois ou plus | `#5FD564` |

### Les clés que le thème Vanilla ne lit pas

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `footnote-target-background` | note de bas de page ciblée (plugin Markdown) | `#ecf2ff` |
| `wikilist-background` | liste des wikis : fond | `#e5e5e5` |
| `wikilist-item` | liste des wikis : fond d’un wiki | `#ffffff` |
| `wikilist-info` | liste des wikis : informations | `#000000` |
| `wikilist-title` | liste des wikis : titre | `#666666` |
| `wikilist-title-svg` | liste des wikis : icône du titre | → `wikilist-title` |
| `wikilist-url` | liste des wikis : adresse | `#aaaaaa` |
| `wikilist-droplink-dragover` | liste des wikis : dépôt d’un lien | `#ffc0c0` |
| `wikilist-toolbar-background` | liste des wikis : fond de la barre d’outils | `#d3d3d3` |
| `wikilist-toolbar-foreground` | liste des wikis : texte de la barre d’outils | `#888888` |
| `wikilist-button-background` | liste des wikis : fond des boutons | `#acacac` |
| `wikilist-button-foreground` | liste des wikis : texte des boutons | `#000000` |
| `wikilist-button-open` | liste des wikis : bouton Ouvrir | `#4fb82b` |
| `wikilist-button-open-hover` | ce bouton au survol | `#009300` |
| `wikilist-button-reveal` | liste des wikis : bouton Montrer | `#5778d8` |
| `wikilist-button-reveal-hover` | ce bouton au survol | `#0000ff` |
| `wikilist-button-remove` | liste des wikis : bouton Retirer | `#d85778` |
| `wikilist-button-remove-hover` | ce bouton au survol | `#ff0000` |

## Le contraste des couleurs de Vanilla

Les rapports de contraste ci-dessous sont calculés avec la formule des WCAG (Web Content Accessibility Guidelines, les règles d’accessibilité du web), version 2. Le seuil est de 4,5:1 pour du texte courant (niveau AA), 7:1 pour le niveau AAA, et 3:1 pour une icône ou un contour de focus.

| Texte ou icône | Sur | Rapport | Verdict |
|---|---|---|---|
| `foreground` | `tiddler-background` | 12,6:1 | AAA |
| `tiddler-title-foreground` | `tiddler-background` | 14,1:1 | AAA |
| `external-link-foreground` | `tiddler-background` | 9,4:1 | AAA |
| `alert-highlight` | `alert-background` | 7,7:1 | AAA |
| `code-foreground` | `code-background` | 4,6:1 | AA de justesse |
| `primary` (contour de focus) | `tiddler-background` | 4,1:1 | conforme |
| `tiddler-link-foreground` | `tiddler-background` | 4,1:1 | échec |
| `tab-foreground` | `tab-background` | 4,0:1 | échec |
| `message-foreground` | `message-background` | 4,3:1 | échec |
| `very-muted-foreground` | `tiddler-background` | 3,5:1 | échec |
| `sidebar-tiddler-link-foreground` | `page-background` | 2,6:1 | échec |
| `sidebar-foreground` | `page-background` | 2,1:1 | échec |
| `muted-foreground` | `tiddler-background` | 1,9:1 | échec |
| `tiddler-subtitle-foreground` | `tiddler-background` | 1,8:1 | échec |
| `tag-foreground` | `tag-background` | 1,6:1 | échec |
| `tiddler-controls-foreground` (icône) | `tiddler-background` | 1,6:1 | échec |
| `sidebar-controls-foreground` (icône) | `page-background` | 2,1:1 | échec |

Le texte principal et les titres sont très lisibles. En revanche, les liens internes, la barre latérale, les sous-titres, les tags et les icônes de commande échouent, souvent de loin. La palette Vanilla sert donc de **liste de clés**, pas de **modèle de valeurs** : une palette de ce dépôt reprend ses clés mais choisit ses propres couleurs, mesurées.

## Une palette conforme et moderne

Les systèmes de couleurs actuels ne nomment pas une couleur par élément d’interface, comme le fait Vanilla. Ils empilent 3 couches, où chaque couche renvoie à la précédente par un alias :

1. **Les couleurs de base** : une gamme de gris en plusieurs paliers de clarté, et quelques teintes d’accent, chacune en 2 paliers ou plus. Ce sont les seules valeurs écrites en hexadécimal.
2. **Les rôles** : fond, surface, texte, texte atténué, bordure, accent, texte posé sur l’accent, contour de focus, succès, avertissement, danger, information, sélection. Chaque rôle désigne une couleur de base.
3. **Les composants** : la couleur de chaque élément (un onglet, un tag, la barre latérale) désigne un rôle.

Le format d’échange des jetons de design, rédigé par un groupe communautaire du W3C (Design Tokens Community Group), prévoit ces alias : la valeur d’un jeton peut être une référence à un autre jeton. Une palette de TiddlyWiki permet la même chose, puisqu’une valeur peut être `<<colour autre-clé>>`.

Une palette moderne et propre a aussi ces 4 qualités :

- **Un contraste mesuré par paire** : chaque couple texte et fond prévu atteint son seuil, 4,5:1 ou 7:1 pour le texte, 3:1 pour une icône, une bordure de champ ou un contour de focus. Radix, par exemple, garantit pour ses 2 paliers de texte un contraste APCA (Accessible Perceptual Contrast Algorithm) de Lc 60 et Lc 90 sur son fond de référence.
- **Les mêmes rôles en clair et en sombre** : seules les couleurs de base changent d’une variante à l’autre.
- **Des états prévus** : survol, appui, sélection, désactivé, focus. Radix réserve à chacun un palier de sa gamme de 12.
- **Des couleurs de statut** distinctes pour succès, avertissement, danger et information. Le thème ne doit jamais faire porter un sens par la couleur seule (WCAG, critère 1.4.1) : une icône ou un mot accompagne la couleur.

### Minimale ou complète ?

Une palette doit être **minimale en couleurs de base** et **complète en rôles**. Peu de valeurs choisies à la main donnent une palette cohérente et facile à décliner ; mais chaque couleur dont le contraste compte doit être fixée par la palette, pas calculée par le thème.

Le partage du travail est donc le suivant :

- la palette fixe tout ce qui doit rester lisible : texte, liens, icônes, bordures de champs, focus, couleurs de statut, avec leurs états ;
- le thème peut dériver par `color-mix()` les nuances décoratives, comme un fond de survol léger ou un séparateur, dont le contraste n’est pas exigé.

Un thème qui calculerait lui-même la couleur d’un texte ne pourrait plus garantir son contraste avec une palette qu’il ne connaît pas.

### Une palette conforme pour nos thèmes, avec repli sur Vanilla

Une telle palette est possible, et compatible avec la règle de repli des thèmes. Elle se construit ainsi :

1. Elle donne une valeur à chacune des 143 clés de Vanilla, par alias vers ses rôles. Tout thème qui lit les clés de Vanilla fonctionne donc avec elle, Vanilla compris.
2. Ses couleurs de base et ses rôles sont des clés internes que seule la palette lit, comme le font les palettes Flexoki. Le thème ne les lit jamais. Ces clés internes étaient d’abord interdites, puisque la règle ne permettait aux palettes que les clés de Vanilla. Ce point est réglé depuis le 8 décembre 2026 : la règle les autorise (point 5 de la règle ci-dessus).
3. Les rôles absents de Vanilla dont le thème a besoin deviennent des clés `nk-…` de la palette, avec un repli sur une clé de Vanilla dans le thème (exemples ci-dessous).

Avec cette palette, le thème est conforme. Avec la palette Vanilla ou une autre, il fonctionne encore, grâce aux replis, mais il hérite de leurs contrastes : la conformité appartient à la palette, pas au thème.

| Rôle voulu | Clé du thème | Repli sur Vanilla |
|---|---|---|
| texte posé sur l’accent | `nk-on-primary` | `background` |
| contour de focus | `nk-focus` | `primary` |
| succès | `nk-success` | `download-background` |
| avertissement | `nk-warning` | `alert-border` |
| danger | `nk-danger` | `alert-highlight` |
| information | `nk-info` | `message-foreground` |

## Les palettes Flexoki

Flexoki est une palette créée par Steph Ango pour son site, décrite comme « an inky color scheme for prose and code », c’est-à-dire une palette couleur d’encre pour la prose et le code. Ses couleurs sont calculées dans l’espace Oklab, qui suit la clarté perçue par l’œil. Elle comprend :

- une gamme de gris chauds, du papier (`paper`) au noir (`black`), en paliers de 50 à 950 ;
- 8 teintes d’accent (rouge, orange, jaune, vert, cyan, bleu, violet, magenta), chacune en 2 paliers principaux, 600 et 400 ;
- 8 rôles par variante : 3 textes (`tx`, `tx-2`, `tx-3`, du normal au plus pâle), 3 couleurs d’interface (`ui`, `ui-2`, `ui-3`, normal, survol, actif) et 2 fonds (`bg`, `bg-2`).

Les palettes FlexokiLight et FlexokiDark de TiddlyWiki (`core/palettes/FlexokiLight.tid` et `FlexokiDark.tid`) suivent exactement les 3 couches décrites plus haut : couleurs de base `flexoki-…`, rôles `flexoki-tx`, `flexoki-ui`, `flexoki-bg`…, puis les clés de Vanilla par alias. C’est la structure la plus propre des palettes officielles, et un bon modèle à imiter.

Leur contraste, en revanche, n’est pas conforme partout. La page de Flexoki parle d’une palette « high-contrast », sans citer les WCAG ni APCA. Mesures selon les WCAG 2, avec les mêmes paires que pour Vanilla :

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

FlexokiDark s’en sort mieux que FlexokiLight, mais aucune des 2 n’est conforme au niveau AA partout.

Une bonne part de ces échecs vient de l’adaptation de TiddlyWiki, pas de Flexoki :

- le texte de la barre latérale et les sous-titres utilisent `tx-3`, le texte « pâle » de Flexoki (2,0:1 sur le papier), qui n’est pas prévu pour du contenu à lire ;
- les icônes de commande utilisent `ui-3`, une couleur de bordure (1,6:1) ;
- les liens externes du mode clair utilisent le bleu 400, alors que Flexoki réserve le palier 600 au texte en mode clair. Le bleu 600 donne 6,4:1 sur le papier.

Flexoki lui-même n’atteint pas non plus AAA partout : son texte atténué `tx-2` est à 5,0:1 et son cyan 600, choisi pour les liens, à 4,4:1. Les palettes du thème Flexoki-APCA, plus bas, relèvent ces valeurs.

Le calcul dans Oklab ne garantit pas non plus le contraste. Il sert à l’harmonie : des paliers régulièrement espacés et des teintes de même clarté apparente au même palier. Le contraste, lui, dépend des 2 couleurs qu’on met l’une sur l’autre : c’est le choix du palier pour chaque usage qui le règle. Flexoki a choisi les paliers 400 et 600 pour l’équilibre visuel des teintes, et ces paliers se trouvent sous le seuil AAA sur son papier. Flexoki est donc un modèle de **structure**, pas de **valeurs** : une palette de ce dépôt peut reprendre son organisation en 3 couches, en choisissant et en mesurant ses propres couleurs.

## Les palettes du thème Flexoki-APCA

Le thème Flexoki-APCA du dépôt est le thème Vanilla avec 3 palettes et les feuilles qu’il partage avec Folio (fond de page, icônes de lien, focus des champs) : Flexoki-APCA Light, Flexoki-APCA Dark et Flexoki-APCA Auto, qui suit le réglage du système.

Flexoki-APCA Light et Flexoki-APCA Dark mettent en pratique les sections précédentes. Elles reprennent les couleurs de Flexoki (licence MIT) et leur organisation en 3 couches, avec des clés internes `nk-flexoki-…` :

- les couleurs de base : les paliers de Flexoki réellement utilisés, par exemple `nk-flexoki-base-900`, et les tons recalés des accents de texte, par exemple `nk-flexoki-cyan-l42` ;
- les rôles : `nk-flexoki-tx` (texte), `nk-flexoki-tx-2` (texte atténué), `nk-flexoki-link`, `nk-flexoki-bg` (fond des tiddlers), `nk-flexoki-bg-2` (fond de la page)… ;
- les 143 clés de Vanilla, qui désignent un rôle, ou directement une couleur de base pour les clés purement décoratives.

Elles sont produites par le script `scripts/flexoki-palettes.mjs` (commande `pnpm flexoki`). Pour chaque rôle de texte, il part du palier de Flexoki et avance d’un palier à la fois vers plus de contraste, jusqu’à ce que chaque paire du rôle atteigne son seuil : 7:1 pour le texte (4,5:1 pour le texte très atténué, 3:1 pour les icônes), et le niveau APCA du rôle. Ces niveaux suivent la grille d’APCA par usage : Lc 90 conseillé et 75 au moins pour le texte courant, 60 pour le reste du texte de contenu, 45 pour le texte très atténué et les icônes, 15 pour les bordures. Les liens, les titres et le code restent à Lc 75 au moins dans les deux modes, sans soulignement des liens. Le texte courant atteint Lc 90 en clair, où cela ne coûte rien ; en sombre, Lc 90 demanderait un texte presque blanc, contraire à la règle du sombre doux, donc il s’arrête à 75. Les vérifications de `pnpm palettes` contrôlent les mêmes niveaux, et passent toutes. Elles contrôlent aussi 2 couleurs d’interface, dans toutes les palettes du dépôt, Folio compris : la bordure des champs de saisie, à 3:1 sur le fond des tiddlers, car le fond d’un champ est presque celui du tiddler et c’est sa bordure qui le montre (WCAG 1.4.11) ; et le contour du focus clavier (clé `primary`), à 3:1 sur le champ, le tiddler et la page. Le texte n’y est pas en jeu, donc pas de niveau APCA.

Les accents de texte (lien interne, lien externe, lien visité, code) ne changent pas de palier. Les paliers plus foncés ou plus clairs de Flexoki sont aussi plus gris : avec eux, les liens et le code perdaient la vivacité des accents de Flexoki. Ces rôles gardent donc la teinte et la saturation (chroma) de leur accent Flexoki, et seule leur clarté bouge, du minimum nécessaire pour atteindre les mêmes seuils. Le calcul se fait en OKLCH, une forme d’Oklab. Le nom de la couleur de base porte cette clarté en pourcentage : `nk-flexoki-cyan-l42` est le cyan de Flexoki à 42 % de clarté. En clair, le chroma du lien interne passe ainsi de 0,058 (cyan 800) à 0,074, celui du code de 0,101 (orange 800) à 0,127 ; en sombre, celui du lien externe de 0,029 (bleu 100) à 0,079. Le code en sombre n’y gagne rien : à cette clarté, l’orange de Flexoki sort de l’espace des couleurs de l’écran (sRGB), et son chroma est limité à ce que l’écran peut afficher.

| Rôle | Flexoki | Light | Dark |
|---|---|---|---|
| texte | noir / 200 | base 900 | base 150 |
| texte atténué | 600 / 500 | base 700 | base 300 |
| lien interne | cyan 600 / 400 | cyan, clarté 42 % | cyan, clarté 84 % |
| lien externe | bleu 600 / 400 | bleu, clarté 46 % | bleu, clarté 85 % |
| lien visité | violet 600 / 400 | violet 600 | violet, clarté 85 % |
| code en ligne | orange 600 / 400 | orange, clarté 44 % | orange, clarté 85 % |
| texte d’alerte | rouge 600 / 400 | rouge 700 | rouge 150 |
| titre du wiki | magenta 600 / 400 | magenta 600 | magenta 200 |

Les choix des fonds suivent les notes visuelles de Folio : en clair, des tiddlers couleur papier sur une page un peu plus grise ; en sombre, des tiddlers un peu plus clairs que la page, et pas de blanc pur. Le texte courant sombre monte au palier 150, gris clair chaud : le palier 200 n’atteint que Lc 74,5 sur le fond des tiddlers. Il reste loin du papier.

Sur les fonds secondaires (page, onglets, encadrés), le texte atténué n’a besoin que de 4,5:1 et Lc 45, au lieu de 7:1 et Lc 60 sur le fond des tiddlers. Exiger partout le niveau du fond des tiddlers le poussait jusqu’au texte courant (palier 800 contre 900 en clair, 200 contre 150 en sombre) et effaçait la hiérarchie du texte. Avec cet assouplissement, les 3 niveaux restent distincts : 900, 700 et 600 en clair, 150, 300 et 400 en sombre. Le texte très atténué de la barre latérale a son propre rôle : sur le fond de page clair, le palier 600 donne 4,47:1, sous le minimum de 4,5:1 que tout texte doit atteindre, donc il passe à 700.

## Les variables qui ne sont pas des couleurs

> [!NOTE]
> Aucun thème officiel n’utilise les variables `--tp-…`, ni d’ailleurs les variables de couleur `--tpc-…`, pas même Vanilla. Elles existent depuis TiddlyWiki{i}5.4.0 pour les personnes qui écrivent leurs propres feuilles de style en CSS pur.

La même feuille `custom-properties` crée aussi 16 variables `--tp-…`, lues directement dans les réglages du thème Vanilla (`$:/themes/tiddlywiki/vanilla/…`) et dans `$:/config/AnimationDuration` :

| Variable | Réglage lu |
|---|---|
| `--tp-font-family` | `settings/fontfamily` |
| `--tp-code-font-family` | `settings/codefontfamily` |
| `--tp-editor-font-family` | `settings/editorfontfamily` |
| `--tp-font-size` | `metrics/fontsize` |
| `--tp-line-height` | `metrics/lineheight` |
| `--tp-body-font-size` | `metrics/bodyfontsize` |
| `--tp-body-line-height` | `metrics/bodylineheight` |
| `--tp-story-left` | `metrics/storyleft` |
| `--tp-story-top` | `metrics/storytop` |
| `--tp-story-right` | `metrics/storyright` |
| `--tp-story-width` | `metrics/storywidth` |
| `--tp-tiddler-width` | `metrics/tiddlerwidth` |
| `--tp-sidebar-breakpoint` | `metrics/sidebarbreakpoint` |
| `--tp-sidebar-width` | `metrics/sidebarwidth` |
| `--tp-code-wrapping` | `options/codewrapping` |
| `--tp-animation-duration` | `$:/config/AnimationDuration`, suivi de `ms` |

Ces variables sont un miroir en lecture seule : ni le cœur ni le thème Vanilla ne les lisent. `base.tid` continue d’insérer les réglages eux-mêmes, par exemple `{{$:/themes/tiddlywiki/vanilla/metrics/fontsize}}`. Redéfinir `--tp-font-size` ne change donc rien à l’affichage de Vanilla ; seules les feuilles qui lisent la variable en tiennent compte.

Le dossier `themes` du clone n’en contient aucune occurrence : tous les thèmes officiels sont plus anciens que ces variables et lisent encore les couleurs par la macro `colour` et les réglages par transclusion. Seule la documentation de tiddlywiki.com les présente, dans la page `Writing stylesheets in vanilla CSS`.

Elles servent à écrire une feuille de style de type `text/css`, en CSS pur, au lieu d’une feuille en wikitext. Une feuille en wikitext mélange 2 syntaxes : elle a besoin d’une ligne `\rules` pour que TiddlyWiki ne transforme pas `--` en tiret, elle ne passe pas dans les outils de vérification du CSS et une erreur y casse une règle sans message. Une feuille en CSS pur n’a aucun de ces pièges : `var(--tpc-tag-background)` et `var(--tp-font-size)` y remplacent `<<colour tag-background>>` et la transclusion du réglage.

Les feuilles de Folio suivent déjà cette voie pour les couleurs, avec `var(--tpc-…)`. Elles n’utilisent pas encore les variables `--tp-…`. Ces variables lisent toujours les réglages de Vanilla, quel que soit le thème actif.

Contrairement aux couleurs, ces réglages n’ont ni liste partagée entre thèmes, ni repli, ni documentation des unités : ce sont les réglages propres à Vanilla. Un thème qui ne repose pas sur Vanilla n’a pas ces réglages, et les variables restent vides.

> [!WARNING]
> Dans TiddlyWiki 5.4.0 et 5.4.1, 2 de ces variables sont fausses : `--tp-story-width` lit un réglage mal orthographié (`storyrwidth`) et reste vide, et `--tp-animation-duration` contient le filtre écrit en toutes lettres, parce que la règle `filteredtranscludeinline` manque dans la feuille. Le correctif (#9958) sort avec la version 5.5.0. D’ici là, ne pas s’appuyer sur ces 2 variables.

Une variable CSS ne peut pas servir dans une requête média (`@media`) : `--tp-sidebar-breakpoint` ne permet donc pas de régler le point de rupture de la barre latérale.

## Glossaire

- **AA** : le niveau de conformité des WCAG visé par la plupart des sites ; il exige un contraste de 4,5:1 pour le texte courant.
- **AAA** : le niveau de conformité le plus exigeant des WCAG ; il exige un contraste de 7:1 pour le texte courant.
- **alias** : une couleur définie comme égale à une autre, par son nom plutôt que par sa valeur.
- **APCA** : une méthode récente de calcul du contraste, qui tient compte de la taille et de la graisse du texte. Elle donne un score Lc ; elle est candidate pour la future version 3 des WCAG.
- **cœur** : la partie de TiddlyWiki toujours présente, quel que soit le thème ou les plugins (dossier `core` des sources).
- **clé** : le nom d’une couleur dans une palette, comme `tag-background`. Les feuilles de style demandent une couleur par sa clé.
- **jetons de design** : une valeur de base nommée (couleur, taille, espacement) qu’une interface réutilise partout.
- **Oklab** : une façon de décrire les couleurs dont les écarts suivent ceux que perçoit l’œil, utile pour bâtir des gammes régulières.
- **OKLCH** : la forme d’Oklab qui décrit une couleur par sa clarté (L), son chroma (C, la saturation) et sa teinte (H, *hue* en anglais) ; on peut y changer la clarté d’une couleur sans toucher à sa teinte ni à sa saturation.
- **palette** : un ensemble de couleurs nommées, choisi à part du thème. On peut changer de palette sans changer de thème.
- **repli** : la valeur utilisée quand la valeur voulue manque.
- **variable CSS** : une valeur nommée, écrite `--nom`, qu’une feuille de style relit ailleurs par `var(--nom)`.
- **requête média** : une partie d’une feuille de style qui ne s’applique que dans certaines conditions, par exemple une fenêtre étroite.

## Sources consultées

- [Palette Vanilla, core/palettes/Vanilla.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/palettes/Vanilla.tid)
- [Macro colour et son repli, core/wiki/macros/CSS.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/wiki/macros/CSS.tid)
- [Variables CSS du cœur, core/stylesheets/custom-properties.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/stylesheets/custom-properties.tid)
- [Feuille principale du thème Vanilla, base.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/themes/tiddlywiki/vanilla/base.tid)
- [Rôle des clés, PaletteColours.multids (fr-FR)](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/languages/fr-FR/Docs/PaletteColours.multids)
- [Ajout des variables CSS, demande de fusion #9333](https://github.com/TiddlyWiki/TiddlyWiki5/pull/9333)
- [Correctif de --tp-story-width, demande de fusion #9958](https://github.com/TiddlyWiki/TiddlyWiki5/pull/9958)
- [Gamme de 12 paliers et contraste garanti, Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- [Palette Flexoki, site de Steph Ango](https://stephango.com/flexoki)
- [Alias entre jetons, format des Design Tokens (W3C)](https://www.designtokens.org/tr/drafts/format/)
- [Palette FlexokiLight, core/palettes/FlexokiLight.tid](https://github.com/TiddlyWiki/TiddlyWiki5/blob/master/core/palettes/FlexokiLight.tid)
- [Écrire ses feuilles en CSS pur, doc de tiddlywiki.com](https://tiddlywiki.com/#Writing%20stylesheets%20in%20vanilla%20CSS)
- [Formule du rapport de contraste, WCAG 2.2](https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio)
