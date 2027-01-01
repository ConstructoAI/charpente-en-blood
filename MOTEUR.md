# Le moteur : conventions et tableaux

Le moteur bâtit de un à trois niveaux hors sol, un sous-sol de béton et un escalier par niveau. Chaque niveau peut avoir son contour : là où l'étage ne couvre pas le niveau du dessous, un toit bas s'appuie contre lui ; là où il n'y a pas de sous-sol, le rez-de-chaussée est sur dalle. Un côté peut être un mur existant.

Le moteur a 30 essais en Blood, dont 19 sur des maisons tirées au hasard, et six séries dans Node (`node essais/moteur/tout.mjs`). Sur 1 500 maisons d'un seul niveau, il donne exactement les quantités de la version d'avant les étages (`essais/moteur/pareil.mjs`), à une différence voulue près : le revêtement descend maintenant sur la rive du plancher.

## Compiler

Le moteur est écrit en Blood 0.0.28. Ce langage est tout jeune et change sans rétrocompatibilité : gardez exactement cette version. Il lui faut Linux ou WSL2, avec Clang 16 ou plus récent et `lld` (Ubuntu 24.04 convient ; sous Windows, WSL2 est le chemin le plus simple).

```sh
sudo apt install clang lld
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28
export PATH="$HOME/.blood/bin:$PATH"

sh outils/compiler.sh moteur     # vérifie et compile moteur/charpente.wasm
cd moteur && blood test          # les essais de géométrie
```

## Conventions

- Niveaux : 0 rez-de-chaussée, 1 et 2 étages, 3 sous-sol.
- Numéros portés par les pièces : murs d'un niveau de `256 × niveau` à `256 × niveau + 255`, les côtés de son contour d'abord, puis ses murs intérieurs ; plancher `0xffff0000 + niveau` ; escalier parti d'un niveau `0xffff0100 + niveau` ; lampe de chantier `0xffff0200 + niveau` ; tous les toits, les fondations et les bâtiments existants `0xffffffff`.
- Étapes du chantier : `7 × niveau + e`, avec e = poutrelles, sous-plancher, lisses, murs, sablières, murs intérieurs, escalier ; puis 28 pour les toits et 29 pour les panneaux.
- Chaque niveau a ses ouvertures, ses murs intérieurs et sa hauteur de mur. Sans contour propre, il reprend celui du rez-de-chaussée et ses drapeaux.
- Une ouverture garde la hauteur demandée, sauf si son linteau ne tient plus sous la sablière : il s'y arrête, et la page le dit. Au-delà de 8 pi de large, le linteau est une poutre composite (genre `Chevetre`, au numéro du mur), à faire calculer.
- Sur un plancher de bois, le revêtement du rez-de-chaussée descend jusqu'au béton et couvre la rive.
- Les murs porteurs d'un niveau portent les poutrelles du niveau au-dessus. Des appuis « à confirmer » ne s'ajoutent que là où la portée permise est dépassée.

## Contours, toits et murs existants

- **Drapeaux.** Un par côté : 0 versant, 1 pignon, 2 mur existant. Ceux du dernier niveau valent pour le toit principal. Ceux d'un niveau couvert en partie valent pour le toit bas qui couvre chaque côté.
- **Toit bas.** Il couvre ce que le contour d'un niveau a de plus que celui du niveau au-dessus. Deux murs à moins de 6 po l'un de l'autre sont réputés au même endroit : une bande plus étroite ne reçoit pas de toit. Un étage en retrait sur tout son tour laisse un anneau, qu'une fente invisible ouvre.
- **Contre l'étage.** Le toit s'arrête à 1/2 po de la face du mur, pour laisser passer son panneau. Une ferme ou un chevron s'y colle ; un versant qui y monte reçoit une lambourde (genre `Faitiere`, 2 × 10). Au bout du mur, un côté demandé en pignon devient un mur qui monte jusqu'au toit, garni de poteaux courts, sans débord.
- **Choix impossibles.** Certains pignons ne laissent pas au toit une forme qui se ferme. Le moteur retient alors la plus proche qui se ferme, et `c_toits` dit laquelle.
- **Appuis.** Un mur d'étage qui ne repose ni sur un mur du dessous, ni sur un mur porteur, reçoit une poutre (genre `Poutre`, au numéro du plancher de l'étage), et une colonne sous son coin s'il est libre.
- **Mur existant.** Un solide uni (genre `Fondation`), au dehors du contour, de la fondation jusqu'au haut du toit qui bute contre lui ; il en reste au dessus de la sablière là où un étage ou un avant-toit passe tout près. Ni panneau, ni fondation neuve, ni ouverture proposée, rien au métré.
- **Sous-sol partiel.** Les poutrelles du rez-de-chaussée ne couvrent que le sous-sol. Le reste est une dalle de 9 po (genre `Dalle`, au numéro du plancher du rez-de-chaussée) sur un muret, de la fondation au dessous de la dalle. Le sous-sol doit rester sous le rez-de-chaussée.
- **Toit plus simple que les murs.** Le toit principal peut avoir son propre contour, qui contient celui du dernier niveau : les fermes passent alors tout droit par-dessus un renfoncement. Rien n'est ajouté pour les porter : c'est à la page de le signaler.

## Tableaux passés au module

| Tableau | Contenu |
|---|---|
| `contour`, 2 par côté | x, y du départ de chaque côté, dans le sens antihoraire. Les contours propres se suivent dans l'ordre : niveaux 0, 1, 2, 3, puis toit principal |
| `pignons`, 1 par côté | le drapeau de chaque côté, dans la même disposition |
| `options`, 20 ou 28 nombres | poteau du rez-de-chaussée ; entraxe ; pente ; plancher du rez-de-chaussée (0 dalle, 1 ajourées, 2 en I) ; profondeur, entraxe et portée des poutrelles ; corniche aux égouts, aux pignons ; plancher des étages (1, 2) ; nombre de niveaux ; sens des poutrelles des niveaux 0, 1, 2 ; sous-sol (0, 1) ; hauteur, épaisseur du béton ; partie hors du sol ; poteaux du 2e, du 3e niveau |
| `options`, 20 à 27 | `[20..23]` nombre de côtés du contour des niveaux 0 à 3 (0 : celui du rez-de-chaussée ; `[20]` = 0 : tout ce que les autres ne prennent pas) ; `[24]` pente des toits bas (0 : celle du toit principal) ; `[25]` nombre de côtés du contour du toit principal (0 : celui du dernier niveau) ; `[26]` et `[27]` réservés, à 0 |
| `baies`, 5 par ouverture | mur (numéro complet), début, fin, hauteur de l'appui (0 pour une porte), dessous du linteau (0 : à la hauteur d'usage) |
| `cloisons`, 7 par mur intérieur | x0, y0, x1, y1, profondeur des poteaux, 1 si porteur, niveau |
| `escaliers`, 11 par escalier | niveau de départ, x, y, sens (0 est, 1 nord, 2 ouest, 3 sud), forme (0 droit, 1 quart tournant, 2 demi-tour), 1 si la largeur va à gauche, largeur, giron, contremarches et contremarches avant le palier (0 : au calcul), espace entre les volées |

Deux sortes de fonctions reçoivent un contour :

- celles de toute la maison, qui veulent tous les contours bout à bout : `c_proposer_pignons`, `c_pignons_possibles`, `c_batir`, `c_toits`, `c_toiture`, `c_fermes`, `c_enveloppe` ;
- celles d'un seul niveau, qui veulent le sien, et ignorent `[20..27]` : `c_proposer_baies`, `c_murs`, `c_poutrelles`.

Au-dessus d'un sous-sol partiel, `c_poutrelles` veut pour le rez-de-chaussée le contour du sous-sol. Pour n'avoir aucune fenêtre dans un mur de sous-sol enterré sous la dalle voisine, passer le drapeau 2 à ce côté, dans l'appel de `c_proposer_baies` seulement.

Blood vérifie les tableaux à l'entrée, même ceux qu'une fonction ne fait que remplir. Celui des pièces de `c_batir` et celui des lignes de `c_toiture` contiennent des choix parmi une liste (genre, sorte) : il faut les réserver à ces fonctions, à zéro au départ. Un tableau déjà rempli de nombres par une autre fonction arrête le module, et un module arrêté est à recharger.

Deux coins qui se suivent ne doivent pas être confondus : un côté de longueur nulle donne des pièces sans dimensions.

## Ce que rendent les fonctions

| Fonction | Résultat |
|---|---|
| `c_proposer_pignons(contour, pignons, options)` | remplit `pignons` sur place avec les pignons d'usage ; les côtés marqués 2 ne changent pas |
| `c_pignons_possibles(contour, pignons, options, possibles)` | 1 pour chaque côté qui peut devenir un pignon |
| `c_batir(contour, pignons, baies, cloisons, escaliers, options, pieces, infos)` | les pièces, et `infos` ; rend leur nombre, même s'il dépasse la place réservée : il faut alors réserver plus et recommencer |
| `infos`, 90 nombres | largeur, profondeur, faîte, terrain, cote du sous-sol, plus grand débord ; 6 par niveau (plancher, lampe x et y, cœur x, y et dégagement) ; début et fin des 30 étapes |
| `c_toits(contour, pignons, options, sortie)` | rend le nombre de toits, les bas d'abord, le principal en dernier. Pour chacun : niveau, nombre de côtés, 0, 0 ; puis par côté : x, y, numéro, sorte |
| `c_toiture(contour, pignons, options, toit, sortie, longueurs)` | les lignes d'un toit, le nombre en retour ; `longueurs` : faîtes, arêtiers, noues, égouts, rives, solins, en pieds |
| `c_fermes(contour, pignons, options, sortie)` | 7 nombres par ferme : portée, 1 si pignon, numéro du toit, puis x0, y0, x1, y1, à la face extérieure des appuis |
| `c_enveloppe(contour, pignons, baies, options, sortie)` | rend le nombre de toits. 10 nombres pour chacun des 4 niveaux, puis 12 par toit, à partir de 40 |
| … par niveau | pourtours extérieur et intérieur (pi) ; aire hors tout, aire entre les murs, ouvertures, béton d'une face (pi²) ; béton des murs (pi³) ; aire en porte-à-faux au-delà du niveau du dessous (pi²) ; pourtours extérieur et intérieur des murs à bâtir (pi) |
| … par toit | niveau ; aire en pente avec ses avant-toits, soffite, triangles de pignon et murs rampants, plafond entre les murs (pi²) ; faîtes, arêtiers, noues, égouts, rives, solins (pi) ; 0 |
| `c_escalier(escalier, options, sortie)` | 46 nombres, décrits dans `exports.blood` |

Dans `c_toits`, le numéro d'un côté est son rang dans le contour de son niveau, ou dans celui du toit principal s'il a le sien ; `1000 + n` désigne le mur `n` de l'étage. La sorte est 0 pour un versant, 1 pour un pignon ou un mur rampant réellement retenu, 2 contre un mur. Un côté qui devrait buter contre un mur (numéro de 1000 et plus, ou drapeau 2) et dont la sorte est 0 signale un toit que le moteur n'a pas su adosser : il l'a fait en croupes, qui traversent l'étage, et la page doit le dire.

Les pièces d'une dalle de rez-de-chaussée et celles d'un plancher portent le même numéro : `c_metre` les distingue par genre. `essais/moteur/etages.mjs` contient des appels tout faits, et `essais/moteur/niveaux.mjs` la lecture de `c_toits`, `c_fermes` et `c_enveloppe`.

## Limites

- Un toit bas assez raide pour dépasser le haut du mur de l'étage rencontre le toit du dessus : ni refus, ni message.
- Un étage très découpé peut laisser un toit bas impossible à adosser : environ 1 sur 1 000 dans des plans tirés au hasard.
- Dans un décroché plus court que l'épaisseur du mur, les pièces des deux coins se chevauchent.
- Un mur intérieur non porteur qui passe sous une poutre n'est pas entaillé.
- Un chevron posé juste au-dessus du mur de retour d'un renfoncement entame le coin du panneau de ce mur ; un chevron à forte pente est entaillé plus bas que la sablière double.
- Les parties en chevrons, les poutres et les colonnes sont schématiques : leurs sections sont à faire calculer.

## Escalier

Contremarche d'au plus 7,874 po, échappée d'au moins 76,78 po, nez de 1 po, marches en 2 × 12, trois limons ou plus. La trémie commence là où l'échappée manque. La page propose des girons de 10 1/4 po ou plus et des largeurs de 34 po ou plus. Ces limites sont celles d'un escalier privé ; la municipalité dit quelle édition du Code s'applique.
