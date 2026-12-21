# Le design visuel de TiddlyWiki

Ce dossier rassemble un savoir qui évolue : l’ergonomie, l’esthétique, le confort de lecture et l’accessibilité propres à TiddlyWiki. Il fait partie de TW-Themes, le dépôt de vos thèmes, et sert à concevoir les thèmes, leurs outils et les plugins qui ont une interface. Le design en général est déjà écrit ailleurs ; ce dossier y renvoie au lieu de le recopier.

## Ce que contient ce dossier

Ce fichier sert de point d’entrée. Chaque sujet approfondi a son propre fichier, listé ici.

- [Les clés de la palette Vanilla](palette-vanilla.md) : les 143 couleurs que lisent le cœur et le thème Vanilla, leur rôle, leur contraste, et la règle de repli des thèmes de ce dépôt.
- [Flexoki et ses palettes TiddlyWiki](flexoki.md) : le schéma de couleurs de Steph Ango, son idée, ses valeurs et ses rôles, puis son adaptation en palettes FlexokiLight et FlexokiDark par l’équipe de TiddlyWiki, avec leurs écarts et leurs contrastes, et enfin les palettes qu’en tire un thème de ce dépôt, à d’autres seuils de contraste.
- [Le code en ligne et les titres](code-et-titres.md) : à quoi réserver le code en ligne, comment le mettre en forme sans le confondre avec un lien, et comment distinguer les titres du texte, avec ou sans couleur.

Le dossier `sources` contient des notes reprises de vos trois wikis : kms, praxisland et wiki-pi. Wiki-pi est l’ancien wiki du Raspberry Pi, appelé W: jusqu’au 4 décembre 2026. Les trois wikis sont maintenant sur votre ordinateur, dans `C:\Users\Nico\tw\`. Ce sont des copies : rien n’a été modifié dans les wikis. Leur liste, avec la date et l’état de chaque note, est dans `sources/index.md`. L’état comparé de l’apparence des trois wikis, source d’idées pour les thèmes de ce dépôt, conçus à l’écart des wikis (l’un d’eux deviendra le thème du wiki issu de leur fusion), est dans `sources/apparence-des-3-wikis.md`. Ce dossier disparaîtra quand les trois wikis seront fusionnés et que leurs notes auront été reprises ici.

## Questions propres à TiddlyWiki

### La colonne de lecture

Dans la story river, chaque tiddler ouvert s’empile sous le précédent, et ils sont souvent nombreux à la fois. Quelle largeur garder pour ne pas dépasser 80 caractères par ligne ? Comment laisser le lecteur l’élargir, comme le demandent les WCAG (Web Content Accessibility Guidelines, les règles d’accessibilité du web) ? Comment bien séparer des tiddlers ouverts les uns sous les autres ?

### La barre latérale

Elle contient la recherche, les onglets et de longues listes de titres. Quelle densité lui donner ? Comment couper un titre trop long sans perdre l’information ? Quand la fenêtre est étroite, vaut-il mieux masquer la barre que la déplacer sous le texte ?

### Les palettes interchangeables

Dans TiddlyWiki, la palette se choisit à part du thème. Un thème ne doit donc pas fixer ses couleurs : il lit celles de la palette active. Comment garder un bon contraste avec n’importe quelle palette ? Comment suivre le réglage clair ou sombre du système ?

### L’édition et le panneau de contrôle

Le thème habille aussi l’éditeur, l’aperçu, la barre d’outils et le panneau de contrôle. Comment garder un faible écart de contraste entre l’éditeur et l’aperçu, pour ne pas fatiguer l’œil quand les deux sont côte à côte ? Comment rendre lisibles les écrans de réglage, très denses ?

## Projets liés

### Projets TiddlyWiki

- **Thèmes et leurs outils**, dans le reste de ce dépôt (dossiers `src` et `wiki`) : tous les thèmes, Folio, le thème par défaut, et Kern, construit sur Folio, et leurs outils : le tableau de bord qui choisit le thème actif et sa palette, la page Specimen et la bascule entre mode clair et mode sombre.

### Le design en général

- **Guide de la documentation numérique** (`C:\projects\documents\documentation-numerique\`) : la référence, en 11 chapitres. Il couvre le contraste et la couleur, le daltonisme, les thèmes clair et sombre, la lisibilité du texte, la structure et les tableaux, l’émotion et la culture, le vocabulaire, la vérification et les choix faits. Il contient aussi le calculateur de contraste (`outils/contrast.mjs`) qu’emploient les scripts de palettes de ce dépôt.
- **Règles du gabarit de la skill `markdown-html`** : vos gouts chiffrés. On y trouve la part de lisibilité et d’esthétique, le thème sombre doux, les seuils de contraste, les 80 caractères par ligne au plus et la durée des transitions. Ces règles sont les plus récentes : elles l’emportent sur les notes plus anciennes.
- **Skill `calibre-style`** : un autre thème de lecture, clair et sombre, pour la visionneuse de livres numériques Calibre.
- **Skills `redaction-fr` et `redaction-en`** : la lisibilité du texte lui-même, avec des phrases courtes, un niveau collège et une écriture pensée pour l’écran.
- **Skill `classeur-accessible`** : l’accessibilité appliquée aux classeurs Excel et LibreOffice.
- **Projet Orrery** (`C:\projects\design\orrery\`) : un système d’interface pour tableaux de bord, fondé sur des jetons de design. Son dossier `docs/research` contient un état de l’art, des références et une liste de lectures.

## Glossaire

- **tiddler** : l’unité de contenu de TiddlyWiki, une sorte de fiche avec un titre et un texte.
- **story river** : la colonne centrale où s’affichent, les uns sous les autres, les tiddlers ouverts.
- **thème** : une extension qui règle la mise en page et le style d’un wiki TiddlyWiki.
- **palette** : un ensemble de couleurs nommées (fond, texte, liens) qu’un thème utilise. On peut en changer sans changer de thème.
- **jetons de design** : des valeurs de base nommées (couleurs, tailles, espacements) qu’une interface réutilise partout.
- **skill** : une consigne réutilisable de Claude, chargée quand une tâche la demande.
