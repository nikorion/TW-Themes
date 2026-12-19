# Le code en ligne et les titres

Deux questions de style pour un contenu éditorial soigné. D’abord, à quoi réserver le code en ligne et comment le mettre en forme. Ensuite, comment distinguer les titres du texte, avec ou sans couleur. Les conseils valent pour tous les thèmes de ce dépôt ; l’état de chaque thème est indiqué à part.

## À quoi réserver le code en ligne

Le code en ligne a sa place dans un contenu éditorial de qualité, à une condition : le réserver au texte littéral. C’est ce que le lecteur pourrait taper, copier ou retrouver tel quel à l’écran. Un test simple le repère : si une seule lettre de différence casse quelque chose, c’est du code.

Les guides de style techniques de Google et de Microsoft suivent cette règle. Tous deux excluent du code les noms de produits, de services et d’organisations. Microsoft met les libellés d’interface en gras.

| Élément | Mise en forme | Exemple |
|---|---|---|
| Commande, fonction, variable | code | `ffmpeg`, `getAttribute` |
| Fichier, chemin, extension | code | `tiddlywiki.info` |
| Champ, clé, valeur exacte | code | `$:/palette`, `light` |
| Outil, produit, marque | texte normal, casse de la marque | FFmpeg, TiddlyWiki |
| Nom propre, nom de projet | texte normal | Flexoki, Folio |
| Libellé d’interface | gras | **Enregistrer** |
| Terme nouveau | italique, à sa première apparition | *palette* |

La commande `ffmpeg` et le logiciel FFmpeg montrent la différence : la première se tape, le second se nomme. Mettre les noms d’outils en code alourdit la page. Le lecteur voit alors des pastilles partout, et le signal « ceci est littéral » ne veut plus rien dire. Le code ne sert pas non plus à mettre un mot en valeur : le gras s’en charge, rarement.

## Mettre en forme le code en ligne

### La chasse fixe porte le signal

Le premier signal du code est sa police à chasse fixe. Le fond, le cadre et la couleur ne font que le soutenir. Un mot dans la police du texte, entouré d’un cadre, ne suffit donc pas : il ressemble à une étiquette ou à une touche de clavier.

À taille égale, une police à chasse fixe peut paraitre plus grosse que celle du texte. JetBrains Mono a ainsi des minuscules 10 % plus hautes que Segoe UI. La propriété `font-size-adjust` du CSS (Cascading Style Sheets, le langage de mise en forme du web) ramène le code à la hauteur des minuscules du texte.

### Trois dosages possibles

- Discret : chasse fixe, couleur du texte, fond teinté très léger, sans bordure, petit arrondi. C’est le choix le plus courant des documentations soignées, et il suffit dans la plupart des cas.
- Repérable : le même, avec une couleur d’accent désaturée. Il aide à trouver le code d’un coup d’œil dans une page qui en contient beaucoup.
- Criard : couleur vive et cadre, comme le rouge de Vanilla. Le code attire alors l’œil plus que le texte qui l’entoure. Ce dosage est à éviter dans un contenu éditorial.

### Le piège des liens colorés

Dans les thèmes de ce dépôt, les liens du texte sont colorés et ne sont soulignés qu’au survol et au focus clavier. Au repos, un code coloré peut donc passer pour un lien. Le fond teinté du code l’en distingue, et un code de la couleur du texte supprime l’ambigüité. Si le code prend une couleur d’accent, elle doit appartenir à une autre famille de teintes que les liens.

### Le code en ligne dans les thèmes

- Vanilla, le thème de base de TiddlyWiki : texte rouge vif (`#dd1144`), fond gris clair, bordure de 1 px, arrondi de 3 px. Source : `themes/tiddlywiki/vanilla/base.tid` du dépôt de TiddlyWiki.
- Flexoki-APCA : dosage repérable. Le texte est orange brun, `#913900` en clair et `#FFC095` en sombre, sur un fond teinté, avec un contraste d’au moins 7:1. La bordure et l’arrondi restent ceux de Vanilla. Détail des couleurs : [Flexoki et ses palettes TiddlyWiki](flexoki.md).

## Distinguer les titres du texte

### La forme d’abord, la couleur ensuite

Dans l’édition soignée, un titre se distingue par sa taille, sa police, sa graisse et l’espace qui l’entoure. La couleur n’est qu’un supplément. Un titre à empattements au-dessus d’un texte sans empattements forme déjà un contraste net. Avec la taille, il suffit souvent, et la graisse forte devient superflue : en grande taille, une police à empattements de graisse normale parait plus élégante qu’en gras. Flexoki-APCA suit ce choix : ses titres en Palatino ne sont jamais gras.

### Ajouter de la couleur sans brouiller la lecture

Une couleur peut égayer les titres, à condition de rester au service de la hiérarchie :

- une encre plutôt qu’une couleur vive : un ton un peu plus sombre ou plus chaud que le texte, à peine perceptible, qui donne de la profondeur ;
- la couleur sur un détail plutôt que sur le texte : un filet sous les titres de niveau 2, un numéro ou un surtitre en accent ;
- une couleur vive sur un seul niveau, par exemple le niveau 3, jamais sur tous ;
- jamais la teinte des liens : un titre coloré et non souligné se lit comme un lien.

Quel que soit le choix, le titre doit tenir les seuils de contraste du thème.

Flexoki-APCA va plus loin. Le titre du wiki et les titres de niveau 1 à 3 sont peints en titane irisé, avec des reflets liés au défilement. Ce décor est propre à ce thème ; son script de palettes en contrôle le contraste.

## Sources consultées

- [Google, guide de style : le code dans le texte](https://developers.google.com/style/code-in-text)
- [Microsoft, guide de style : éléments de texte des développeurs](https://learn.microsoft.com/en-us/style-guide/developer-content/formatting-developer-text-elements)
- [Microsoft, guide de style : mise en forme des consignes](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/formatting-text-in-instructions)

## Glossaire

- **chasse fixe** : une police où chaque caractère occupe la même largeur, comme sur une machine à écrire. Les colonnes de code restent ainsi alignées.
- **empattements** : les petits traits qui terminent les lettres de certaines polices, comme Palatino. En anglais, on les appelle *serif*.
- **graisse** : l’épaisseur des traits d’une police, du maigre au gras.
- **focus clavier** : l’état d’un élément atteint avec la touche Tab, prêt à être activé au clavier.
- **palette** : un ensemble de couleurs nommées (fond, texte, liens) qu’un thème utilise. On peut en changer sans changer de thème.
- **surtitre** : une ligne courte, en petits caractères, placée au-dessus d’un titre pour annoncer son sujet.
