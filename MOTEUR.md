# Le moteur : conventions et tableaux

Le moteur bâtit de un à trois niveaux hors sol, un sous-sol de béton et un escalier par niveau. Il compte 23 essais en Blood, dont 13 sur des maisons tirées au hasard. Sur 1 500 maisons d'un seul niveau, il donne exactement les quantités de la version d'avant les étages (`essais/moteur/pareil.mjs`), à une différence voulue près : le revêtement descend maintenant sur la rive du plancher.

## Conventions

- Niveaux : 0 rez-de-chaussée, 1 et 2 étages, 3 sous-sol.
- Numéros portés par les pièces : murs d'un niveau de `256 × niveau` à `256 × niveau + 255`, le contour d'abord, puis les murs intérieurs ; plancher `0xffff0000 + niveau` ; escalier parti d'un niveau `0xffff0100 + niveau` ; lampe de chantier `0xffff0200 + niveau` ; toit `0xffffffff`.
- Étapes du chantier : `7 × niveau + e`, avec e = poutrelles, sous-plancher, lisses, murs, sablières, murs intérieurs, escalier ; puis 28 pour le toit et 29 pour les panneaux.
- Les étages reprennent le contour du rez-de-chaussée. Chacun a ses ouvertures, ses murs intérieurs et sa hauteur de mur.
- Une ouverture garde la hauteur demandée, sauf si son linteau ne tient plus sous la sablière : il s'y arrête, et la page le dit. Au-delà de 8 pi de large, le linteau est une poutre composite (genre `Chevetre`, au numéro du mur), à faire calculer.
- Sur un plancher de bois, le revêtement du rez-de-chaussée descend jusqu'au béton et couvre la rive.
- Les murs porteurs d'un niveau portent les poutrelles du niveau au-dessus. Des appuis « à confirmer » ne s'ajoutent que là où la portée permise est dépassée.

## Tableaux passés au module

| Tableau | Contenu |
|---|---|
| `options`, 20 nombres | poteau du rez-de-chaussée ; entraxe ; pente ; plancher du rez-de-chaussée (0 dalle, 1 ajourées, 2 en I) ; profondeur, entraxe et portée des poutrelles ; corniche aux égouts, aux pignons ; plancher des étages (1, 2) ; nombre de niveaux ; sens des poutrelles des niveaux 0, 1, 2 ; sous-sol (0, 1) ; hauteur, épaisseur du béton ; partie hors du sol ; poteaux du 2e, du 3e niveau |
| `baies`, 5 par ouverture | mur (numéro complet), début, fin, hauteur de l'appui (0 pour une porte), dessous du linteau (0 : à la hauteur d'usage) |
| `cloisons`, 7 par mur intérieur | x0, y0, x1, y1, profondeur des poteaux, 1 si porteur, niveau |
| `escaliers`, 11 par escalier | niveau de départ, x, y, sens (0 est, 1 nord, 2 ouest, 3 sud), forme (0 droit, 1 quart tournant, 2 demi-tour), 1 si la largeur va à gauche, largeur, giron, contremarches et contremarches avant le palier (0 : au calcul), espace entre les volées |
| `infos`, 90 nombres rendus par `c_batir` | largeur, profondeur, faîte, terrain, cote du sous-sol, plus grand débord ; 6 par niveau (plancher, lampe x et y, cœur x, y et dégagement) ; début et fin des 30 étapes |

`c_batir` rend le nombre de pièces, même s'il dépasse la place réservée : il faut alors réserver plus et recommencer, comme le font `calculer()` et l'ouvrier 3D. `c_escalier` rend 46 nombres et `c_enveloppe` 15, décrits dans `exports.blood` et `enveloppe.blood`. `essais/moteur/etages.mjs` contient des appels tout faits.

## Escalier

Contremarche d'au plus 7,874 po, échappée d'au moins 76,78 po, nez de 1 po, marches en 2 × 12, trois limons ou plus. La trémie commence là où l'échappée manque. La page propose des girons de 10 1/4 po ou plus et des largeurs de 34 po ou plus. Ces limites sont celles d'un escalier privé ; la municipalité dit quelle édition du Code s'applique.
