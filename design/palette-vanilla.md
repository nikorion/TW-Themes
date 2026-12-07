# Les clés de la palette Vanilla

La palette Vanilla est la palette par défaut de TiddlyWiki. Ses 143 clés nomment toutes les couleurs que lisent le cœur et le thème Vanilla. Cette page les range par zone de l’interface, avec leur rôle et leur valeur, puis explique comment le cœur s’en sert et ce que cela impose aux thèmes de ce dépôt. Les faits viennent du clone de TiddlyWiki 5.4.1 (`C:\projects\_clones\tiddlywiki5--tiddlywiki`, révision `d6613220f`) ; le fichier source est cité à chaque fois.

## Palette et thème : deux choses distinctes

Le mot « Vanilla » désigne 2 objets différents, qu’on peut changer l’un sans l’autre :

- **la palette Vanilla** (`core/palettes/Vanilla.tid`) ne contient que des noms et des couleurs, par exemple `tag-background: #eecc66` ;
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
5. Les palettes d’un thème ne portent que les clés de Vanilla.

Folio applique déjà les points 1, 2, 3 et 5. Ses 13 replis actuels sont des couleurs fixes : 12 couleurs de coloration du code (`nk-hljs-…`) et l’ombre du titre du site.

## Les clés, zone par zone

Dans les tableaux, « → clé » signifie que la valeur reprend celle d’une autre clé ; « (vide) » signifie qu’il n’y a pas de valeur, et la règle CSS est alors ignorée : le navigateur garde son rendu par défaut. Les rôles viennent de la documentation officielle (`languages/fr-FR/Docs/PaletteColours.multids`), corrigée d’après `base.tid` : les clés `tiddler-title-foreground` et `tiddler-subtitle-foreground` visent le tiddler et non le wiki, et les clés `toolbar-…-button` colorent les icônes des barres d’outils, pas celles de la barre latérale.

### Les couleurs de base

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `background` | fond général | `#ffffff` |
| `foreground` | texte principal | `#333333` |
| `muted-foreground` | texte atténué | `#bbbbbb` |
| `very-muted-foreground` | texte très atténué | `#888888` |
| `primary` | couleur d'accent : liens, focus, éléments actifs | `#5778d8` |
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
| `tiddler-link-background` | fond d'un lien vers un tiddler | → `background` |
| `tiddler-info-background` | fond du panneau Info | `#f8f8f8` |
| `tiddler-info-border` | bordure du panneau Info | `#dddddd` |
| `tiddler-info-tab-background` | fond des onglets du panneau Info | `#f8f8f8` |

### L'éditeur

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `tiddler-editor-background` | fond de l'éditeur | `#f8f8f8` |
| `tiddler-editor-border` | bordure de l'éditeur | `#cccccc` |
| `tiddler-editor-border-image` | bordure de l'aperçu d'image | `#ffffff` |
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
| `sidebar-tab-background` | fond d'un onglet | `#e0e0e0` |
| `sidebar-tab-background-selected` | fond de l'onglet choisi | `#f4f4f4` |
| `sidebar-tab-border` | bordure d'un onglet | → `tab-border` |
| `sidebar-tab-border-selected` | bordure de l'onglet choisi | → `tab-border-selected` |
| `sidebar-tab-foreground` | texte d'un onglet | → `tab-foreground` |
| `sidebar-tab-foreground-selected` | texte de l'onglet choisi | (vide) |
| `sidebar-tab-divider` | séparateur des onglets | `#e4e4e4` |

### Les onglets hors de la barre latérale

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `tab-background` | fond d'un onglet | `#d8d8d8` |
| `tab-background-selected` | fond de l'onglet choisi | `#ffffff` |
| `tab-border` | bordure d'un onglet | `#cccccc` |
| `tab-border-selected` | bordure de l'onglet choisi | `#d8d8d8` |
| `tab-foreground` | texte d'un onglet | `#666666` |
| `tab-foreground-selected` | texte de l'onglet choisi | → `tab-foreground` |
| `tab-divider` | séparateur des onglets | `#d8d8d8` |

### Les icônes des barres d'outils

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
| `external-link-background` | fond d'un lien externe | `inherit` |
| `external-link-background-visited` | fond d'un lien déjà visité | `inherit` |
| `external-link-background-hover` | fond d'un lien au survol | `inherit` |

### Le code et les citations

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `code-background` | fond du code en ligne | `#f7f7f9` |
| `code-border` | bordure du code en ligne | `#e1e1e8` |
| `code-foreground` | texte du code en ligne | `#dd1144` |
| `pre-background` | fond d'un bloc de code | `#f5f5f5` |
| `pre-border` | bordure d'un bloc de code | `#cccccc` |
| `blockquote-bar` | barre à gauche d'une citation | → `muted-foreground` |

### Les tableaux et les tags

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `table-border` | bordure des tableaux | `#dddddd` |
| `table-header-background` | fond de l'en-tête | `#f0f0f0` |
| `table-footer-background` | fond du pied | `#a8a8a8` |
| `tag-background` | fond d'une pastille de tag | `#eecc66` |
| `tag-foreground` | texte d'une pastille de tag | `#ffffff` |
| `untagged-background` | pastille d'un tag sans couleur propre | `#999999` |

### Les boutons, menus et champs

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `button-background` | fond du bouton par défaut | (vide) |
| `button-foreground` | texte du bouton par défaut | (vide) |
| `button-border` | bordure du bouton par défaut | (vide) |
| `dropdown-background` | fond d'un menu déroulant | → `background` |
| `dropdown-border` | bordure d'un menu déroulant | → `muted-foreground` |
| `dropdown-tab-background` | onglet dans un menu | `#ececec` |
| `dropdown-tab-background-selected` | onglet choisi dans un menu | `#ffffff` |
| `select-tag-background` | fond d'une liste de choix | (vide) |
| `select-tag-foreground` | texte d'une liste de choix | (vide) |
| `download-background` | fond du bouton de téléchargement | `#34c734` |
| `download-foreground` | texte de ce bouton | → `background` |

### Les messages et les fenêtres

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `alert-background` | fond d'une alerte (erreur) | `#ffe476` |
| `alert-border` | bordure d'une alerte | `#b99e2f` |
| `alert-highlight` | texte mis en valeur dans une alerte | `#881122` |
| `alert-muted-foreground` | texte atténué d'une alerte | `#b99e2f` |
| `static-alert-foreground` | alerte de la version statique | `#aaaaaa` |
| `message-background` | fond d'une boîte de message | `#ecf2ff` |
| `message-border` | bordure d'une boîte de message | `#cfd6e6` |
| `message-foreground` | texte d'une boîte de message | `#547599` |
| `notification-background` | fond d'une notification | `#ffffdd` |
| `notification-border` | bordure d'une notification | `#999999` |
| `modal-backdrop` | voile derrière une fenêtre | → `foreground` |
| `modal-background` | fond d'une fenêtre | → `background` |
| `modal-border` | bordure d'une fenêtre | `#999999` |
| `modal-header-border` | trait sous l'en-tête | `#eeeeee` |
| `modal-footer-background` | fond du pied de fenêtre | `#f5f5f5` |
| `modal-footer-border` | trait au-dessus du pied | `#dddddd` |

### Le glisser-déposer, l'état et le surlignage

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `dragger-background` | fond de l'élément glissé | → `foreground` |
| `dragger-foreground` | texte de l'élément glissé | → `background` |
| `dropzone-background` | zone où déposer un fichier | `rgba(0,200,0,0.7)` |
| `dirty-indicator` | modifications non enregistrées | `#ff0000` |
| `network-activity-foreground` | activité réseau, synchronisation | `#448844` |
| `highlight-background` | fond du texte surligné | `#ffff00` |
| `highlight-foreground` | texte surligné | `#000000` |

### La comparaison de textes

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `diff-insert-background` | fond d'un ajout | `#aaefad` |
| `diff-insert-foreground` | texte d'un ajout | → `foreground` |
| `diff-delete-background` | fond d'une suppression | `#ffc9c9` |
| `diff-delete-foreground` | texte d'une suppression | → `foreground` |
| `diff-equal-background` | fond d'une partie inchangée | (vide) |
| `diff-equal-foreground` | texte d'une partie inchangée | → `foreground` |
| `diff-invisible-background` | fond des caractères invisibles | (vide) |
| `diff-invisible-foreground` | caractères invisibles | → `muted-foreground` |

### La documentation et les scénarios de test

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `stability-stable` | badge « stable » | `#00b700` |
| `stability-experimental` | badge « expérimental » | `#c07c00` |
| `stability-deprecated` | badge « obsolète » | `#ff0000` |
| `stability-legacy` | badge « ancien » | `#0000ff` |
| `testcase-accent-level-1` | cadre d'un scénario de test | `#c1eaff` |
| `testcase-accent-level-2` | scénario imbriqué une fois | `#E3B740` |
| `testcase-accent-level-3` | scénario imbriqué deux fois ou plus | `#5FD564` |

### Les clés que le thème Vanilla ne lit pas

| Clé | Rôle | Valeur dans Vanilla |
|---|---|---|
| `footnote-target-background` | note de bas de page ciblée (plugin Markdown) | `#ecf2ff` |
| `wikilist-background` | liste des wikis : fond | `#e5e5e5` |
| `wikilist-item` | liste des wikis : fond d'un wiki | `#ffffff` |
| `wikilist-info` | liste des wikis : informations | `#000000` |
| `wikilist-title` | liste des wikis : titre | `#666666` |
| `wikilist-title-svg` | liste des wikis : icône du titre | → `wikilist-title` |
| `wikilist-url` | liste des wikis : adresse | `#aaaaaa` |
| `wikilist-droplink-dragover` | liste des wikis : dépôt d'un lien | `#ffc0c0` |
| `wikilist-toolbar-background` | liste des wikis : fond de la barre d'outils | `#d3d3d3` |
| `wikilist-toolbar-foreground` | liste des wikis : texte de la barre d'outils | `#888888` |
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

## Les variables qui ne sont pas des couleurs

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

Ces variables sont un miroir en lecture seule : ni le cœur ni le thème Vanilla ne les lisent. `base.tid` continue d’insérer les réglages eux-mêmes, par exemple `{{$:/themes/tiddlywiki/vanilla/metrics/fontsize}}`. Redéfinir `--tp-font-size` ne change donc rien à l’affichage de Vanilla ; seules les feuilles qui lisent la variable en tiennent compte.

Contrairement aux couleurs, ces réglages n’ont ni liste partagée entre thèmes, ni repli, ni documentation des unités : ce sont les réglages propres à Vanilla. Un thème qui ne repose pas sur Vanilla n’a pas ces réglages, et les variables restent vides.

> [!WARNING]
> Dans TiddlyWiki 5.4.0 et 5.4.1, 2 de ces variables sont fausses : `--tp-story-width` lit un réglage mal orthographié (`storyrwidth`) et reste vide, et `--tp-animation-duration` contient le filtre écrit en toutes lettres, parce que la règle `filteredtranscludeinline` manque dans la feuille. Le correctif (#9958) sort avec la version 5.5.0. D’ici là, ne pas s’appuyer sur ces 2 variables.

Une variable CSS ne peut pas servir dans une requête média (`@media`) : `--tp-sidebar-breakpoint` ne permet donc pas de régler le point de rupture de la barre latérale.

## Glossaire

- **AA** : le niveau de conformité des WCAG visé par la plupart des sites ; il exige un contraste de 4,5:1 pour le texte courant.
- **AAA** : le niveau de conformité le plus exigeant des WCAG ; il exige un contraste de 7:1 pour le texte courant.
- **cœur** : la partie de TiddlyWiki toujours présente, quel que soit le thème ou les plugins (dossier `core` des sources).
- **clé** : le nom d’une couleur dans une palette, comme `tag-background`. Les feuilles de style demandent une couleur par sa clé.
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
- [Formule du rapport de contraste, WCAG 2.2](https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio)
