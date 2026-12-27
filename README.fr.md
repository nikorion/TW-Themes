# TW-Themes

[English](README.md) · **Français**

![Statut](https://img.shields.io/badge/statut-exp%C3%A9rimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.3.5-blue)

TW-Themes rassemble les thèmes TiddlyWiki de nikorion et les outils pour les concevoir. Chaque thème est un plugin, dont les sources sont dans `src/<thème>/`. Un seul wiki de dev les montre tous : vous y choisissez le thème actif et sa palette, vérifiez le résultat sur une page Demo et modifiez le thème depuis le navigateur.

Le dépôt contient 3 thèmes, tous expérimentaux : Bristol, simple et proche de Vanilla, et deux thèmes qui reposent sur lui, Folio, thème par défaut du wiki de dev et de la démo, et Kern, avec l’apparence du premier thème de nikorion. Leurs palettes sont dans un plugin à part, nikorion Palettes (`src/palettes/`), pour que chaque palette soit présente quel que soit le thème actif. nikorion Layout (`src/layout/`), une mise en page où les tiddlers et la barre latérale défilent séparément, est conçu ici aussi, car il doit aller avec chaque thème.

Le travail se range en trois couches. Un socle commun, porté par Bristol, rend l’interface accessible, lisible, ergonomique et élégante. Folio et Kern y ajoutent leur propre caractère (apparence, esthétique, agencement). Chaque thème fonctionne avec n’importe quelle palette. Les palettes de nikorion suivent les mêmes buts et vont bien dans chaque thème ; elles donnent toutes les clés de la palette Vanilla, pour servir aussi à d’autres thèmes.

## Installation

**Démo en ligne** : [nikorion.github.io/TW-Themes](https://nikorion.github.io/TW-Themes/), pour essayer les thèmes et leurs palettes avant de les installer.

**Depuis la bibliothèque de plugins nikorion** (TiddlyWiki propose ensuite chaque nouvelle version en mise à jour) :

1. Sur [nikorion.github.io/TW-Plugin-Library](https://nikorion.github.io/TW-Plugin-Library/), glissez le bouton **Bibliothèque de plugins nikorion** sur votre wiki (une fois par wiki).
2. Ouvrez *Panneau de configuration → Plugins → Obtenir d’autres plugins → Ouvrir la bibliothèque de plugins*, choisissez l’onglet nikorion et installez **Folio** ou **Kern**, parmi les thèmes. Vérifiez que **nikorion Palettes** et **nikorion Fonts** viennent avec. **nikorion Layout** est facultatif.
3. Enregistrez et rechargez le wiki, puis choisissez le thème dans *Panneau de configuration → Apparence → Thème*. Un thème ne peut pas se choisir lui-même : TiddlyWiki lit `$:/theme` avant de charger les plugins de thème.

**En un seul fichier** : sur la page de la bibliothèque, [Folio](https://nikorion.github.io/TW-Plugin-Library/?select=folio,components#plugins) ou [Kern](https://nikorion.github.io/TW-Plugin-Library/?select=kern,components#plugins) avec tout ce qu’il lui faut, déjà coché : ajoutez ou retirez des plugins, téléchargez le fichier et glissez-le sur votre wiki, puis suivez l’étape 3 ci-dessus. [Components](https://github.com/nikorion/TW-Components) (callouts, badges, fiches, blocs de code pour vos notes) est coché aussi : recommandé, pas obligatoire.

**À la main** : téléchargez le thème, [`TW-Folio-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Folio-Plugin.json) ou [`TW-Kern-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Kern-Plugin.json), avec [`TW-Palettes-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Palettes-Plugin.json) et [`TW-Fonts-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Fonts-Plugin.json), et glissez-les sur votre wiki. [`TW-Layout-Plugin.json`](https://nikorion.github.io/TW-Themes/TW-Layout-Plugin.json) est facultatif.

**Recommandé avec tous les thèmes** : [Lucide Core](https://pmario.github.io/lucide-tiddlywiki-plugin/), un plugin de pmario qui remplace les icônes de TiddlyWiki par celles de Lucide. La démo l’utilise. Il n’est pas dans la bibliothèque nikorion : récupérez-le sur sa propre page. Les thèmes fonctionnent sans lui.

**Avec Node.js, depuis les sources** : liez `src/<thème>`, `src/palettes` et `src/fonts` sous les noms `nikorion/<thème>`, `nikorion/palettes` et `nikorion/fonts` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, puis ajoutez-les aux `plugins` du `tiddlywiki.info` du wiki. Gardez `tiddlywiki/vanilla` dans ses `themes` : tous les thèmes en ont besoin.

Sans nikorion Palettes, un thème fonctionne quand même, avec la palette Vanilla ; sans nikorion Fonts, il prend des polices installées proches. Les thèmes demandent TiddlyWiki 5.3.5 ou plus ; la bascule claire ou sombre en direct demande la version 5.4.

## Travailler sur les thèmes

```bash
pnpm install
pnpm dev      # wiki de dev avec rechargement à chaud ; l’adresse (port libre au hasard) s’affiche au démarrage
pnpm build    # dist/TW-<Thème>-Plugin.json pour chaque thème, un pour chaque autre plugin, et la démo dans docs/
pnpm folio    # régénère les palettes Folio
pnpm bristol  # régénère les palettes Bristol
pnpm kern     # régénère les palettes Kern, tons des effets compris
pnpm palettes # régénère les palettes Auto, contrôle les clés et les contrastes
pnpm backdrop # régénère les fonds de page : bois dans Folio, acier dans Kern
pnpm grain    # régénère le grain du papier des tiddlers de Folio
pnpm lint     # contrôle les modules JavaScript de nikorion Layout
```

Les commandes s’appuient sur le dépôt voisin `tw-dev`, qui fait tourner le serveur de dev. `pnpm folio`, `pnpm bristol`, `pnpm kern` et `pnpm palettes` importent aussi leurs mesures de contraste d’un projet voisin, situé quatre dossiers plus haut : `documents/documentation-numerique`. Sans lui, ces 4 commandes s’arrêtent sur une erreur ; les thèmes se construisent quand même, car les palettes qu’elles écrivent sont commitées.

## Le wiki de dev

Le wiki de dev (`wiki/`) s’ouvre sur le Dashboard :

- *Dashboard* liste les thèmes avec leur version, leur dossier source et leurs palettes. Ses boutons radio choisissent le thème actif et sa palette. Les palettes Flexoki d’origine de TiddlyWiki (*Flexoki Light* et *Flexoki Dark*) sont proposées aussi, pour comparer.
- *Demo* montre chaque partie de l’interface qu’un thème met en forme : titres, texte, listes, tableaux, code, image, boutons, champs de formulaire, onglets, fenêtre modale et notification.
- *Edits here become the theme* explique où vont les modifications faites dans le navigateur (section suivante).
- *Inventory* liste les tiddlers enregistrés dans le wiki lui-même, hors plugins et thèmes.

Un bouton soleil et lune, dans la barre d’outils de la page, livré par nikorion Palettes à tout wiki qui le charge, remplace la palette actuelle par sa jumelle claire ou sombre : celle dont le titre échange `light` et `dark` (ou `day` et `night`). Depuis une palette Auto, il va à l’une des deux palettes qu’elle suit, et revenir au mode du système reprend la palette Auto. Une palette sans jumelle masque le bouton.

Activer un thème supprime `$:/palette` au lieu de le régler. TiddlyWiki n’enregistre que les tiddlers shadow du thème actif : les palettes d’un autre thème n’existent pas tant qu’il n’est pas actif. Une fois `$:/palette` supprimé, le tiddler shadow `$:/palette` du thème s’applique et choisit sa palette Auto.

## Les modifications reportées dans les sources

Pendant que `pnpm dev` tourne, tout ce que vous créez ou modifiez dans le navigateur est écrit dans les sources d’un thème et retiré de `wiki/tiddlers/` :

- un tiddler qu’un thème livre déjà met à jour son fichier source ;
- un tiddler que seul Bristol livre retourne dans Bristol, même quand Folio ou Kern est actif ;
- un nouveau tiddler va au thème auquel son titre appartient (`$:/themes/nikorion/<thème>/…`), sinon au thème actif (Folio quand Vanilla est actif) ;
- un tiddler de nikorion Layout met aussi à jour sa source, feuilles de style et modules compris (un module modifié redémarre le wiki) ;
- dans ce thème, le genre du tiddler choisit le dossier : `overrides/` pour un titre que le cœur, Vanilla ou un autre plugin livre déjà, puis `images/`, `styles/`, `palettes/`, `procedures/`, `ui/`, `config/`, et `content/` pour tout le reste ;
- un tiddler supprimé dans le navigateur supprime son fichier source ou sa ligne de `.multids`, après une confirmation qui le nomme et dit ce que git peut restaurer.

Les fichiers présents dans `wiki/tiddlers/` au démarrage du serveur restent dans le wiki, de même que `$:/theme`, `$:/palette`, `$:/layout` et la place de la ligne de nikorion Layout, que git ignore : chaque ordinateur garde son propre choix. Les règles sont dans le champ `twDev.writeBack` de `package.json` et appliquées par `tw-dev` ; le tiddler *Edits here become the theme* les donne en entier.

## Ajouter un thème

1. Créez `src/<thème>/plugin.info` avec le titre `$:/themes/nikorion/<thème>` et `"plugin-type": "theme"`.
2. Liez `src/<thème>` sous le nom `nikorion/<thème>` dans le dossier désigné par `TIDDLYWIKI_PLUGIN_PATH`, pour que TiddlyWiki trouve le plugin.
3. Ajoutez `"nikorion/<thème>"` aux `plugins` de `wiki/tiddlywiki.info`.
4. Nommez sa palette par défaut dans `palettes/select.tid`, un tiddler `$:/palette` dont le texte est le titre de cette palette, et ajoutez `$:/plugins/nikorion/palettes` à côté de Vanilla dans les `dependents` de son `plugin.info` quand cette palette vient de nikorion Palettes.
5. Pour reposer sur le socle commun comme Folio et Kern, ajoutez `$:/themes/nikorion/bristol` à ces `dependents` et réglez `plugin-priority` à 110, pour que ses tiddlers l’emportent sur ceux de Bristol.

Le build produit alors `dist/TW-<Thème>-Plugin.json` et ajoute le thème à la démo.

## Ajouter une palette

1. Créez son fichier dans `src/palettes/palettes/`, avec le titre `$:/palettes/nikorion/<nom>`, le tag `$:/tags/Palette`, une valeur pour chaque clé de la palette Vanilla et un champ `color-scheme` : `light`, `dark`, ou `light dark` pour une palette qui suit le système. Le serveur de dev peut rester lancé : il charge aussitôt le nouveau fichier. Créez le fichier ainsi la première fois seulement : une palette neuve faite dans le navigateur serait reportée dans le thème actif, pas dans le plugin. Une fois le fichier en place, les modifications faites dans le navigateur y sont reportées.
2. Ajoutez-la à une famille de `FAMILIES` dans `scripts/palettes.mjs`, puis lancez `pnpm palettes`, qui écrit la palette Auto de la famille et contrôle le contraste.

## La démo

`pnpm build` écrit dans `docs/` une démo en lecture seule : le wiki de dev sans les outils d’édition, ouvert sur le Dashboard et la page Demo avec Folio. Les fichiers de `demo/` règlent le thème et la page d’accueil, et masquent les boutons qui créent ou modifient des tiddlers.

**Le thème des autres démos.** La construction écrit aussi `docs/demo-theme.js` : Folio, Bristol sur lequel il repose, nikorion Palettes, nikorion Fonts et nikorion Layout en un seul script. La démo d’un plugin de nikorion le charge depuis ce site avant le démarrage de TiddlyWiki : publier TW-Themes met donc à jour l’apparence de ces démos, sans les reconstruire. Si le script ne se charge pas, la démo s’ouvre avec Vanilla. `pnpm check`, lancé à la fin de la construction, ouvre un wiki avec ce script dans Chrome, en clair et en sombre, et bloque la publication si Folio n’apparaît pas ou si une erreur se produit.

## Les règles communes aux thèmes

- **Toute palette fonctionne.** Les feuilles de style ne lisent que les clés de la palette Vanilla du cœur, sous forme de variables CSS (`var(--tpc-<clé>)`), et n’écrivent aucune couleur en dur. Une clé en plus (`nk-…`) désigne un rôle, sous le même nom dans tous les thèmes et toutes les palettes du dépôt (`nk-hl-keyword`, `nk-tiddler-shade`), et a toujours un repli vers une clé de Vanilla : le thème s’affiche encore avec une palette qu’il ne connaît pas. Les palettes sont dans le plugin nikorion Palettes, pas dans un thème : chacune est présente quel que soit le thème actif, et le wiki de dev les propose toutes avec chaque thème.
- **Vanilla reste chargé** comme dépendance, et rien n’en est copié. `plugin-priority` 100 fait passer les tiddlers shadow de Bristol devant ceux de Vanilla et des plugins ordinaires. Les thèmes ont aussi besoin de nikorion Palettes, qui contient leurs palettes par défaut, et de nikorion Fonts.
- **Le contraste est mesuré, pas estimé.** `pnpm palettes` contrôle toutes les palettes du dépôt : 7:1 pour le texte (WCAG 1.4.6, niveau AAA), 4,5:1 pour le texte secondaire (niveau AA), niveaux APCA par rôle, 3:1 pour la bordure des champs (7:1 dans Folio) et le contour du focus (WCAG 1.4.11).
- **Les liens portent une icône.** Les liens du texte ne sont pas soulignés : une petite icône suit donc chacun d’eux, un maillon pour un tiddler, un maillon brisé pour un tiddler manquant, une flèche qui sort d’une boîte pour un autre site. Le texte et les liens sont tous deux très contrastés : la couleur seule ne peut pas les distinguer (WCAG 1.4.1).
- **Le socle commun est Bristol**, sur lequel reposent Folio et Kern, pour une interface accessible, lisible, ergonomique et élégante : la typographie, les icônes de liens, le focus clavier des champs, les commandes, les tableaux, les notifications, l’éditeur, et un sélecteur de palettes qui remplace celui du cœur par des cartes montrant le texte, le papier et les accents de chaque palette. Toutes les palettes sont sur une seule page, par thème ou plugin, puis celles de TiddlyWiki, et enfin celles de TiddlyWiki sans jumelle claire ou sombre. Palettes claires et sombres sont rangées en 2 colonnes, et les versions claire et sombre d’une même palette sont toujours sur la même ligne. Folio et Kern nomment Bristol dans les `dependents` de leur `plugin.info` : TiddlyWiki charge alors les deux. **Un wiki qui charge l’un d’eux doit aussi charger Bristol**, sinon le thème perd tout cela ; la bibliothèque de plugins l’ajoute d’elle-même, un wiki Node.js a besoin de `"nikorion/bristol"` dans son `tiddlywiki.info`. Leur `plugin-priority` est de 110, au-dessus des 100 de Bristol, pour qu’un tiddler livré sous le même titre l’emporte. Ce qui fait l’apparence propre d’un thème vit dans ses propres fichiers, dont les feuilles de style portent un champ `list-after` vide pour passer après le socle. L’apparence propre de Bristol tient dans une seule feuille, `styles/look.tid`, active seulement quand Bristol est le thème choisi. L’onglet de réglages est aussi dans Bristol : il prend le nom du thème choisi et montre les sections communes, puis celles de ce thème.
- **Les copies de tiddlers du cœur** (sélecteur de palettes, sélecteur de thèmes, listes de plugins, date sous le titre, liste des tags) sont dans `overrides/`. Comparez-les au cœur à chaque montée de version de TiddlyWiki.
- **Descriptifs des palettes** : l’anglais dans le champ `description`, le français dans `src/palettes/language/fr-FR/descriptions.multids`, une ligne par palette, y compris celles de TiddlyWiki. Le sélecteur de palettes des thèmes lit la ligne de la langue actuelle, sinon le champ. Une modification de l’un se reporte dans l’autre.
- **Descriptifs des thèmes et des plugins** : l’anglais dans `description`, le français dans `description-fr-FR`, tous deux dans le `plugin.info` ; ceux de TiddlyWiki et des autres dépôts sont dans `language/fr-FR/plugins.multids` de Bristol. La fonction `nk-plugin-description` trouve le bon.
- **Le contraste AAA du texte courant et du code est garanti pour une palette avec le thème du même nom.** Avec tout autre thème, la palette fonctionne en mode compatibilité : elle a toutes les couleurs, mais c’est le thème qui décide où elles vont.

## Folio

Folio repose sur Bristol et lui donne l’aspect du papier d’imprimerie. Il s’est nommé Flexoki-APCA jusqu’au 21 décembre 2026. Sa palette par défaut est *Folio (Auto)*, du plugin nikorion Palettes, qui suit le réglage clair ou sombre du système avec *Folio (Light)* et *Folio (Dark)* : les couleurs de [Flexoki](https://stephango.com/flexoki) retravaillées pour le contraste. Toute autre palette fonctionne aussi.

**Palettes Folio.** Les palettes claire et sombre sont générées par `scripts/folio-palettes.mjs` dans `src/palettes/palettes/` : ne les modifiez jamais à la main, changez le script, puis lancez `pnpm folio` et `pnpm palettes`. Elles ont 3 couches, comme les palettes Flexoki du cœur : couleurs de base, rôles (texte, texte atténué, lien…), puis clés de Vanilla, qui pointent toujours vers un rôle. Pour chaque rôle de texte, le script part de la nuance de Flexoki et avance vers plus de contraste jusqu’à atteindre 7:1 et le niveau APCA du rôle : Lc 90 pour le texte courant en mode clair et Lc 85 en mode sombre, Lc 75 pour les titres et le code, Lc 60 pour le texte secondaire, Lc 45 pour le texte très atténué et les icônes. En mode clair, les liens sont plus vifs : 4,5:1 au moins et Lc 75. En mode sombre, ils tiennent 7:1 et Lc 65, pour rester colorés, comme le code dans le texte.

**Typographie.** Texte courant en 16 px, graisse 400, en Noto Sans ; titres en Domitian, un clone libre de Palatino, jamais en gras ; code en JetBrains Mono, ramené à la hauteur des minuscules du texte. Domitian, Noto Sans (alphabet latin), JetBrains Mono (alphabets latin et grec, cadres, flèches et signes mathématiques, sans ligatures) et Rochester, la police manuscrite proposée pour le titre du wiki dans les réglages de Folio (à empattements par défaut), sont dans un plugin à part, nikorion Fonts (`src/fonts/`) : un wiki qui a les deux thèmes ne les contient qu’une fois. Seul le thème actif inclut leurs règles `@font-face` (`styles/fonts.tid`) ; sans le plugin, il prend des polices proches installées. Les blocs de texte font 36,9 em de large au plus, pour que les lignes restent sous 90 caractères (80 est la limite du critère WCAG 1.4.8, niveau AAA ; le niveau AA n’en fixe aucune) ; tableaux, code et formulaires gardent toute la largeur.

**Densité.** Aucun réglage : l’affichage suit l’appareil, dans tous les thèmes. Les autres feuilles de style décrivent l’affichage tactile, avec des cibles de 44 × 44 px (WCAG 2.5.5). `styles/density.tid` le complète, puis réduit les marges, les interlignes et les commandes quand aucun écran tactile n’est présent : 32 px pour la plupart des commandes, jamais sous les 24 px du niveau AA (WCAG 2.5.8). La variable `--nk-target` porte la taille d’une cible dans chaque cas ; une nouvelle commande demande ses deux tailles.

**Composants.** Les tableaux défilent de côté au lieu de déborder. Alertes, notifications, brouillons, bandeau de rechargement et fenêtres modales ressemblent à de petits tiddlers bordés de couleur. Un bouton peut prendre l’une de 4 classes : `nk-btn-primary` (action principale), `nk-btn-quiet` (annuler), `nk-btn-danger` (suppression définitive) et `nk-btn-neutral`.

**Éditeur.** Avec [TW-Editor](https://github.com/nikorion/TW-Editor), éditeur CodeMirror 6 qui donne à la syntaxe des noms de classes stables (`tok-*`), l’éditeur prend les couleurs du thème et la coloration du code de la lecture. Le thème ne livre aucun réglage de ce plugin : l’éditeur reconnait seul une palette Folio et garde ses propres couleurs sinon.

**Ombre.** Folio a l’aspect du papier d’imprimerie et de l’encre : ni reflet, ni métal, ni paillettes. L’ombre sous les tiddlers, légère en mode clair, profonde en mode sombre, est activée par défaut et se désactive dans l’onglet de réglages ; la palette en donne les couleurs et la force (`nk-tiddler-shade-near`, `nk-tiddler-shade-far`, `nk-tiddler-shade-deep`), `styles/tiddlers-paper.tid` la taille. Avec les palettes de Folio, les tiddlers n’ont pas de bordure (`nk-tiddler-edge` est transparente) : l’ombre seule les détache de la page.

**Grain du papier.** Dans Folio seulement, les tiddlers ont le très léger relief en nid d’abeille d’un papier à dessin. Il est activé par défaut et se désactive dans l’onglet de réglages. `styles/tiddlers-grain.tid` choisit l’une des 2 petites images, pour un papier clair ou sombre, d’après la couleur de fond des tiddlers : il fonctionne donc avec n’importe quelle palette. Les onglets et les en-têtes de tableaux l’ont aussi ; sur leur gris, un papier clair prend une troisième image, plus douce, pour que le grain y paraisse aussi marqué qu’autour. `scripts/grain.mjs` dessine ces images dans `src/folio/images/` et règle leur force.

**Gouache.** Dans Folio seulement, les callouts, les blocs de code et les en-têtes de tableaux colorés du plugin TW-Components ont à la place une légère texture, celle d’une peinture posée à la main. Elle suit le réglage du grain du papier. `scripts/gouache.mjs` dessine ses 2 images ; `scripts/kinds.mjs` choisit les couleurs, aussi denses que le permet le contraste du texte.

## Bristol

Bristol est le thème simple, proche de Vanilla, et la base sur laquelle reposent Folio et Kern. Tout ce qu’il contient leur revient aussi, sauf `styles/look.tid`, son apparence propre : des tiddlers à fine bordure et sans ombre, des boutons et des champs un peu plus anguleux (4 px au lieu de 7), les titres et le titre du wiki dans la police du texte, sans empattements. Il n’a ni fond de page, ni texture, ni effet, et un seul réglage, le style des onglets de la barre latérale, dont Kern change la valeur par défaut. Rien de décoratif n’entre dans ses autres fichiers, car les autres thèmes en hériteraient.

**Palettes Bristol.** Sa palette par défaut est *Bristol (Auto)*, qui suit le système avec *Bristol (Light)* et *Bristol (Dark)* : les couleurs de la palette Vanilla tenues aux seuils de Folio, et leur jumelle sombre. `scripts/bristol-palettes.mjs` les génère avec les 3 mêmes couches que celles de Folio. Les couleurs de base sont 8 teintes, d’abord celles de Vanilla, dans les paliers numérotés de Flexoki. Changez le script, puis lancez `pnpm bristol` et `pnpm palettes`.

La table qui donne un rôle à chaque clé de Vanilla (`scripts/palette-keys.mjs`) est commune avec Folio : la modifier touche les deux familles, donc lancez aussi `pnpm folio`.

## Kern

Kern est le premier thème de nikorion, nommé Folio jusqu’au 21 décembre 2026, refait sur Bristol. Par-dessus, ses propres feuilles mettent le titre du wiki et les titres en Domitian avec ligatures, le h1 centré entre deux filets, le h2 suivi d’un filet, le h3 dans la police du texte, en gras ; le séparateur (`<hr>`) orné du logo de la chèvre, dans la couleur du texte et sans masque CSS ; une double bordure autour des tiddlers ; le texte en Noto Sans à 16 px ; les encadrés `info0`, `interro0` et `alert0` en Verdana ; la coloration du code Obsidian ; et la couleur du compteur de notes de Kookma Refnotes.

Sa palette par défaut est *Kern (Auto)*, du plugin nikorion Palettes, avec *Kern (Light)* et *Kern (Dark)*. *Kern (Auto)* (`kern-auto.tid`, généré) prend chaque valeur dans `pick/kern.tid`, qui lit la palette claire ou sombre nommée dans `$:/config/nikorion/palettes/kern-light` et `kern-dark`, selon `$:/info/browser/darkmode`, et y suit les renvois entre ses couleurs. Aucune palette Auto ne contient donc de couleurs de base. L’onglet de réglages *Palettes de nikorion* propose les palettes claires et les palettes sombres, rangées d’après la couleur de fond de leurs tiddlers, quoi que dise leur champ `color-scheme` (`src/palettes/ui/dark-list.tid`, lu aussi par le sélecteur de palettes). Kern (Light) et Kern (Dark) donnent aussi les couleurs de la coloration du code, une teinte par sorte de jeton (clés `nk-hl-*`, sur un bloc sombre à part, `nk-hl-background`, que partagent les blocs de code sans langage), que le socle commun applique dans chaque thème. Pour l’éditeur CodeMirror 6, dont le fond suit la palette, elles donnent les couleurs des jetons dans les clés `nk-editor-hl-*`, qui l’emportent sur `nk-hl-*`. Ces deux fichiers sont générés par `scripts/kern-palettes.mjs` : ne les modifiez jamais à la main, changez le script, puis lancez `pnpm kern` et `pnpm palettes`. Il construit 8 teintes et un gris en paliers réguliers pour l’œil (OKLCH), d’après la palette étendue de Flexoki ; chaque rôle prend le palier qui tient son contraste. Les 3 couches sont celles de Folio, avec des couleurs de base nommées par teinte et par palier (`nk-kern-blue-700`), et le script ajoute les tons calculés des effets, des callouts et des tableaux.

**Effets.** 6 effets visuels, propres à Kern, s’activent un par un dans son onglet de réglages : chrome sur le titre des tiddlers, titane irisé sur les titres et sur le titre du wiki, cadre métallique autour des tiddlers, papier glacé et paillettes. Le papier glacé et les paillettes sont activés par défaut. Les paillettes sont argentées, comme une fine couche de glace, ou multicolores, au choix. Ils sont en pur CSS et ne s’appliquent jamais en mode de couleurs forcées. Leurs tons sont des clés `nk-*` des palettes de nikorion, celles de Folio comprises, calculées par `scripts/effects.mjs` ; avec une autre palette, un effet privé de ses tons laisse l’aspect simple, sauf les paillettes, qui restent argentées.

Kern emploie les mêmes polices que Folio, sauf Rochester.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/<thème>/` | Sources d’un plugin de thème |
| `src/<thème>/styles/` | Feuilles de style |
| `src/<thème>/palettes/` | Palette par défaut du thème |
| `src/layout/` | Plugin nikorion Layout : mise en page à zones de défilement séparées, avec une ligne pour partager la largeur |
| `src/palettes/` | Plugin nikorion Palettes : les palettes, leur bascule Auto et son réglage |
| `src/<thème>/overrides/` | Réglages de Vanilla et copies de tiddlers du cœur |
| `src/<thème>/language/` | Readme, licence, historique et réglages en anglais et en français |
| `src/fonts/` | Plugin nikorion Fonts : Domitian, Noto Sans, JetBrains Mono et Rochester, avec leurs licences et leurs règles `@font-face` |
| `wiki/` | Wiki de dev : Dashboard, Demo, Inventory |
| `demo/` | Réglages de la démo |
| `design/` | Notes sur le design visuel de TiddlyWiki, en français |
| `scripts/` | Générateurs de palettes, de contrastes, du fond de page et du grain du papier |
| `package.json` | Commandes et règles de report (`twDev.writeBack`) |

## Glossaire

- **APCA** : *Accessible Perceptual Contrast Algorithm*, une mesure de contraste prévue pour les futures WCAG. Elle donne un niveau en Lc ; plus il est haut, plus la lecture est facile.
- **AAA** : le plus exigeant des 3 niveaux des WCAG (A, AA, AAA).
- **palette** : l’ensemble des couleurs nommées qu’utilise un wiki, un tiddler qui donne une valeur à chaque clé, comme `page-background` ou `foreground`.
- **tiddler shadow** : un tiddler livré par un plugin. Un vrai tiddler du même titre le remplace tant qu’il existe.
- **WCAG** : *Web Content Accessibility Guidelines*, les règles d’accessibilité du web.

## Licence

Licence MIT, voir `LICENSE`. La coloration du code de Kern (jetons en gras dans `highlight-obsidian`, teintes des jetons dans les palettes de Kern) s’inspire du thème Obsidian de highlight.js, porté par Alexander Marenin (licence BSD à 3 clauses). La police Domitian est de (URW)++ Design & Development et Daniel Benjamin Miller, sous licence SIL Open Font License 1.1 (`src/fonts/files/Domitian-OFL.txt`). La police Noto Sans est de The Noto Project Authors, sous la même licence (`src/fonts/files/NotoSans-OFL.txt`). La police JetBrains Mono est de The JetBrains Mono Project Authors, sous la même licence (`src/fonts/files/JetBrainsMono-OFL.txt`). La police Rochester est de Gillian Fisher pour Font Diner, sous licence Apache 2.0 (`src/fonts/files/Rochester-LICENSE.txt`). Les couleurs des palettes Folio viennent de Flexoki, de Steph Ango, sous licence MIT.
