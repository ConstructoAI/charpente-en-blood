# Le moteur : conventions et tableaux

Le moteur bâtit de un à trois niveaux hors sol, un sous-sol de béton et un escalier par niveau. Chaque niveau peut avoir son contour : là où l'étage ne couvre pas le niveau du dessous, un toit bas s'appuie contre lui ; là où il n'y a pas de sous-sol, le rez-de-chaussée est sur dalle. Un côté peut être un mur existant.

Le moteur a 35 essais en Blood, dont 21 sur des maisons tirées au hasard, et neuf séries dans Node (`node essais/moteur/tout.mjs`) ; `normes.mjs` vérifie une règle du Code par essai. Sur 1 500 maisons d'un seul niveau, croupes et noues en chevrons, il donne exactement les quantités de la version d'avant les étages (`essais/moteur/pareil.mjs`).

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
- De chaque côté d'une ouverture : un poteau de huisserie et un poteau de pleine hauteur, soit 3 po. Au-delà de 3 m (118 1/8 po) dans un mur porteur, une deuxième huisserie, soit 4 1/2 po (CNB 2020, 9.23.10.6. 1)). `Mur.jambage` donne cette place, `Mur.appui` celle du linteau.
- Une ouverture qui n'a pas cette place n'est pas bâtie. Il faut donc 6 po entre deux ouvertures, 7 1/2 po si l'une dépasse 3 m, 9 po si les deux la dépassent ; et, au bout d'un mur, l'étendue utile que rendent `c_murs` et `c_utiles`, moins 1 1/2 po de chaque côté pour une ouverture de plus de 3 m.
- Là où un mur arrive entre deux poteaux d'un autre, des blocages à plat, aux 2 pi, tiennent le mur et le gypse : trois dans un mur de 8 pi, quatre dans un mur de 9 pi, pour ne jamais laisser plus de 600 mm de vide (CNB 2020, 9.23.10.5. 2)).
- Les murs porteurs d'un niveau portent les poutrelles du niveau au-dessus. Des appuis « à confirmer » ne s'ajoutent que là où la portée permise est dépassée.
- L'écart entre deux poutrelles voisines ne dépasse jamais l'entraxe, d'axe en axe (CNB 2020, 9.23.15.5.). Au bord d'une trémie, deux jumelées tiennent lieu de la courante dont elles occupent la place, d'un appui à l'autre seulement ; là où l'écart dépasserait l'entraxe, une courante se serre contre elles. Les poutrelles coupées par la trémie reposent sur les mêmes lignes d'appui que les autres.
- Au-dessus d'un sous-sol, un appui à prévoir est une poutre de trois 2 × 10, à confirmer, sur des colonnes aux 8 pi au plus. Chaque bout entre de 3 1/2 po dans une niche du mur de béton, avec 1/2 po d'air au bout et de chaque côté (CNB 2020, 9.23.8.1. 1) et 9.23.2.2. 1)) : le mur y compte quatre solides (genre `Fondation`) au lieu d'un, de même surface. Là où le béton manque (fenêtre, coin, mur oblique, bâtiment existant, bord d'une trémie), le bout repose sur une colonne.
- Les feuilles du sous-plancher se posent en travers des poutrelles et partent du même coin qu'elles, celui du plancher : leurs bouts tombent toujours sur une poutrelle, et se décalent d'un rang à l'autre (CNB 2020, 9.23.15.4.) : de 4 pi, ou de 38,4 po aux 19,2 po.

## Contours, toits et murs existants

- **Drapeaux.** Un par côté : 0 versant, 1 pignon, 2 mur existant. Ceux du dernier niveau valent pour le toit principal. Ceux d'un niveau couvert en partie valent pour le toit bas qui couvre chaque côté.
- **Toit bas.** Il couvre ce que le contour d'un niveau a de plus que celui du niveau au-dessus. Deux murs à moins de 6 po l'un de l'autre sont réputés au même endroit : une bande plus étroite ne reçoit pas de toit. Un étage en retrait sur tout son tour laisse un anneau, qu'une fente invisible ouvre.
- **Contre l'étage.** Le toit s'arrête à 1/2 po de la face du mur, pour laisser passer son panneau. Une ferme ou un chevron s'y colle ; un versant qui y monte reçoit une lambourde (genre `Faitiere`, 2 × 10). Au bout du mur, un côté demandé en pignon devient un mur qui monte jusqu'au toit, garni de poteaux courts, sans débord.
- **Choix impossibles.** Certains pignons ne laissent pas au toit une forme qui se ferme. Le moteur retient alors la plus proche qui se ferme, et `c_toits` dit laquelle.
- **Appuis.** Un mur d'étage qui ne repose ni sur un mur du dessous, ni sur un mur porteur, reçoit une poutre (genre `Poutre`, au numéro du plancher de l'étage), et une colonne sous son coin s'il est libre.
- **Mur existant.** Un solide uni (genre `Fondation`), au dehors du contour, de la fondation jusqu'au haut du toit qui bute contre lui ; il en reste au dessus de la sablière là où un étage ou un avant-toit passe tout près. Ni panneau, ni fondation neuve, ni ouverture proposée, rien au métré.
- **Sous-sol partiel.** Les poutrelles du rez-de-chaussée ne couvrent que le sous-sol. Le reste est une dalle de 9 po (genre `Dalle`, au numéro du plancher du rez-de-chaussée) sur un muret, de la fondation au dessous de la dalle. Le sous-sol doit rester sous le rez-de-chaussée.
- **Toit plus simple que les murs.** Le toit principal peut avoir son propre contour, qui contient celui du dernier niveau : les fermes passent alors tout droit par-dessus un renfoncement. Rien n'est ajouté pour les porter : c'est à la page de le signaler.

## Toits en fermes

Un toit se fait tout en fermes préfabriquées, croupes comprises, chaque fois que sa forme s'y prête. C'est une proposition, à l'image d'un plan de montage de fabricant (guide de Cecobois, détail de coin de MiTek) : sections, plis, connecteurs et étriers restent à confirmer par le fabricant et son ingénieur.

- **Croupe.** Une ferme maîtresse tronquée, à deux plis, se pose à un sixième de la portée du mur d'about, arrondi aux 24 po supérieurs, de 48 à 96 po ; l'axe de son premier pli est sur la trame. Derrière elle, des fermes tronquées aux 24 po, puis les fermes régulières. Le plat de chacune est à la hauteur du versant de croupe, à sa face avant.
- **Coin.** Un empannon faîtier en 2 × 8 va du coin à la ferme maîtresse. De chaque mur partent des empannons aux 24 po, mesurés du coin, par paires qui s'y rejoignent ; entre les deux coins, des empannons tous pareils vont du mur d'about à la ferme maîtresse. L'entrait d'un empannon de côté s'arrête au premier empannon du mur d'about.
- **Jonction d'ailes** (L, T, U, croix, avancée). Le toit est le plus haut des toits de ses ailes, qui sont les plus grands rectangles inscrits dans le contour. L'aile de plus grande portée règne et garde ses fermes sur toute sa longueur. Là où le mur lui manque, une ferme maîtresse à deux plis, au profil de la petite aile, franchit l'ouverture d'un coin rentrant à l'autre, juste hors de la grande : les fermes de la grande s'y accrochent. À portées égales, la plus longue règne.
- **Noues.** Les fermes de la petite aile s'arrêtent à la jonction ; au-delà, des fermes de noue continuent sa trame, de niveau sur le versant de la grande, de plus en plus petites, jusqu'à 16 po de base. Elles ont des montants aux 48 po au plus, et un plat si la croupe de leur aile les tronque. Le moteur vérifie que chacune croise une ferme tous les 24 po. Sur la croupe de la grande aile, elle longe plutôt le plat d'une ferme tronquée, à 1 1/2 po près. Le 2 × 4 continu au pied de chacune, cloué à chaque ferme du dessous, n'est pas dessiné.
- **Avancée courte.** Quand il ne resterait pas un entraxe entre la ferme maîtresse d'une croupe et celle de la jonction, celle-ci fait les deux : elle porte aussi les empannons. Les fermes de la grande aile ne se prolongent pas jusqu'au mur de l'avancée : avec un talon de 3 1/2 po, leur membrure du haut passerait sous la sablière.
- **Trame.** Aux 24 po, mesurée des deux bouts de l'aile. L'entraxe réduit tombe sous le faîte, entre deux fermes régulières. Une aile qui finit dans une plus grande se mesure de son bout libre. À côté d'une ferme maîtresse, l'axe d'une ferme peut être à 25 1/2 po du pli le plus proche ; la portée libre des panneaux reste de 24 po.
- **Appuis.** Toute ferme est posée à même la sablière (talon de 3 1/2 po, mesuré d'équerre à la pente) ou accrochée à une ferme maîtresse, avec un jeu de 1/16 po.
- **Panneaux.** Leurs joints d'about tombent sur une membrure ; deux côtés alignés d'un même toit n'ont qu'un versant, couvert d'un seul trait. Au-dessus d'une ferme maîtresse de croupe, les plats des fermes tronquées les portent en travers : leurs longs bords demandent un blocage, à confirmer.
- **Ce qui garde des chevrons.** Un contour qui n'est pas d'équerre ; un versant qui bute contre un mur (appentis) ; une aile de moins de 53 po de portée ; une avancée trop basse pour sa ferme maîtresse (1 pi de profondeur, pente de 4/12 ou moins) ; deux ailes qui ne se recouvrent qu'à moitié, comme dans un Z. `c_enveloppe` dit quelle aire reste en chevrons. Un toit est tout l'un ou tout l'autre : aucune croupe en fermes ne côtoie de chevrons.

Un toit à deux pignons, déjà tout en fermes, ne change pas.

## Tableaux passés au module

| Tableau | Contenu |
|---|---|
| `contour`, 2 par côté | x, y du départ de chaque côté, dans le sens antihoraire. Les contours propres se suivent dans l'ordre : niveaux 0, 1, 2, 3, puis toit principal |
| `pignons`, 1 par côté | le drapeau de chaque côté, dans la même disposition |
| `options`, 20 ou 28 nombres | poteau du rez-de-chaussée ; entraxe ; pente ; plancher du rez-de-chaussée (0 dalle, 1 ajourées, 2 en I) ; profondeur, entraxe et portée des poutrelles ; corniche aux égouts, aux pignons ; plancher des étages (1, 2) ; nombre de niveaux ; sens des poutrelles des niveaux 0, 1, 2 ; sous-sol (0, 1) ; hauteur, épaisseur du béton ; partie hors du sol ; poteaux du 2e, du 3e niveau |
| `options`, 20 à 27 | `[20..23]` nombre de côtés du contour des niveaux 0 à 3 (0 : celui du rez-de-chaussée ; `[20]` = 0 : tout ce que les autres ne prennent pas) ; `[24]` pente des toits bas (0 : celle du toit principal) ; `[25]` nombre de côtés du contour du toit principal (0 : celui du dernier niveau) ; `[26]` recul des fermes maîtresses de croupe, en pouces (0 : au calcul ; négatif : croupes et noues en chevrons) ; `[27]` réservé, à 0 |
| `baies`, 5 par ouverture | mur (numéro complet), début, fin, hauteur de l'appui (0 pour une porte), dessous du linteau (0 : à la hauteur d'usage) |
| `cloisons`, 7 par mur intérieur | x0, y0, x1, y1, profondeur des poteaux, 1 si porteur, niveau |
| `escaliers`, 11 par escalier | niveau de départ, x, y, sens (0 est, 1 nord, 2 ouest, 3 sud), forme (0 droit, 1 quart tournant, 2 demi-tour), 1 si la largeur va à gauche, largeur, giron, contremarches et contremarches avant le palier (0 : au calcul), espace entre les volées |

Deux sortes de fonctions reçoivent un contour :

- celles de toute la maison, qui veulent tous les contours bout à bout : `c_proposer_pignons`, `c_pignons_possibles`, `c_batir`, `c_toits`, `c_toiture`, `c_disposition`, `c_fermes`, `c_enveloppe` ;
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
| `c_disposition(contour, pignons, options, sortie)` | toutes les fermes, toit par toit, 20 nombres chacune (voir plus bas) ; rend leur nombre, même s'il dépasse la place |
| `c_fermes(contour, pignons, options, sortie)` | les fermes régulières et de pignon seulement ; 7 nombres par ferme : portée, 1 si pignon, numéro du toit, puis x0, y0, x1, y1, à la face extérieure des appuis |
| `c_enveloppe(contour, pignons, baies, options, sortie)` | rend le nombre de toits. 10 nombres pour chacun des 4 niveaux, puis 12 par toit, à partir de 40 |
| … par niveau | pourtours extérieur et intérieur (pi) ; aire hors tout, aire entre les murs, ouvertures, béton d'une face (pi²) ; béton des murs (pi³) ; aire en porte-à-faux au-delà du niveau du dessous (pi²) ; pourtours extérieur et intérieur des murs à bâtir (pi) |
| … par toit | niveau ; aire en pente avec ses avant-toits, soffite, triangles de pignon et murs rampants, plafond entre les murs (pi²) ; faîtes, arêtiers, noues, égouts, rives, solins (pi) ; aire en pente dont la charpente est en chevrons (pi²), 0 quand tout est en fermes |
| `c_escalier(escalier, options, sortie)` | 46 nombres, décrits dans `exports.blood` |

Une ferme de `c_disposition`, en pouces :

| Rang | Contenu |
|---|---|
| 0 | numéro du toit dans `c_toits` |
| 1 | sorte : 0 régulière, 1 de pignon, 2 tronquée, 3 maîtresse de croupe, 4 maîtresse de jonction, 5 empannon, 6 empannon faîtier, 7 ferme de noue |
| 2 | plis : 2 pour une ferme maîtresse, 1 ailleurs |
| 3 | portée le long de la ferme, entre les faces extérieures des appuis ; pour un empannon, longueur de l'entrait |
| 4 | hauteur hors tout, du dessous de l'entrait au plus haut point |
| 5 | longueur du plat, 0 s'il n'y en a pas |
| 6, 7 | hauteur au talon, au départ et à l'arrivée ; pour un empannon, l'arrivée est sa pleine hauteur |
| 8 | pente le long de la ferme, en pouces par pouce (divisée par √2 pour l'empannon faîtier) |
| 9, 10 | débord au départ et à l'arrivée, le long de la ferme |
| 11 à 14 | x0, y0, x1, y1, dans l'axe de la ferme, tous plis compris |
| 15, 16 | appui au départ et à l'arrivée : -1 un mur ; -2 le versant d'autres fermes ; 0 et plus, le rang, dans ce tableau, de la ferme qui porte ce bout |
| 17 | modèle : le même nombre pour deux fermes identiques, miroir compris, dans toute la maison |
| 18 | distance du départ au début du plat, ou au faîte ; pour un empannon, longueur de la membrure du haut |
| 19 | hauteur du dessous de la ferme au-dessus de la sablière, pour une ferme de noue ; 0 sinon |

Le porteur d'un empannon de coin est l'empannon faîtier (sorte 6), auquel se cloue sa membrure du haut, coupée à 45° ; s'il vient du mur d'about, son entrait continue jusqu'à la ferme maîtresse : sa portée est alors plus longue que sa membrure du haut. Une ferme porteuse vient toujours avant celles qu'elle porte. La ferme régulière qui tombe au bout du faîte a sa pointe rasée de 3/4 po d'avancée à la pose : elle garde le modèle des autres. Un pignon sous un débord est abaissé de l'épaisseur des traverses de rive : sa hauteur et ses talons en tiennent compte.

Au métré, chaque ferme compte pour une unité, empannons compris, et une ferme à deux plis pour une seule. Les fermes de `c_batir` portent le genre `Ferme` ; les membrures d'une même ferme ont le même `rang`.

Dans `c_toits`, le numéro d'un côté est son rang dans le contour de son niveau, ou dans celui du toit principal s'il a le sien ; `1000 + n` désigne le mur `n` de l'étage. La sorte est 0 pour un versant, 1 pour un pignon ou un mur rampant réellement retenu, 2 contre un mur. Un côté qui devrait buter contre un mur (numéro de 1000 et plus, ou drapeau 2) et dont la sorte est 0 signale un toit que le moteur n'a pas su adosser : il l'a fait en croupes, qui traversent l'étage, et la page doit le dire.

Les pièces d'une dalle de rez-de-chaussée et celles d'un plancher portent le même numéro : `c_metre` les distingue par genre. `essais/moteur/etages.mjs` contient des appels tout faits, `essais/moteur/niveaux.mjs` la lecture de `c_toits`, `c_fermes` et `c_enveloppe`, et `essais/moteur/fermes.mjs` celle de `c_disposition`.

## L'image

Chaque point est suivi de l'œil vers la lumière. Les lignes sont réparties par groupes de huit entre les bandes, une par ouvrier (`c_lignes`).

| Fonction | Rôle |
|---|---|
| `c_vue(vue, …)` | prépare la caméra, le soleil et la saison |
| `c_tisser(tuile)` | remplit une fois pour toutes la tuile de bruit bleu, 64 × 64 nombres |
| `c_rendre(vue, tuile, noeuds, prismes, n, de, a, somme, empreintes)` | ajoute l'échantillon `n` aux lignes `[de, a)` de la bande. `n` = 0 est l'aperçu : la tuile et les empreintes peuvent alors être vides |
| `c_developper(somme, n, rgba)` | développe une bande telle quelle : l'aperçu, ou l'image si le filtre manque |
| `c_emballer(somme, empreintes, n, paquets)` | prépare une bande pour le filtre |
| `c_travail(vue)` | taille du tampon de travail du filtre, en nombres |
| `c_filtrer(vue, tuile, n, paquets, travail, rgba)` | retire le grain de l'image entière et la développe |

| Tampon | Par point | Contenu |
|---|---|---|
| `somme` | 12 octets | somme des couleurs, à zéro au départ |
| `empreintes` | 32 octets (`c_tailles`, 6e place) | lumière douce, son grain, distance, couleur propre, normale ; à zéro au départ |
| `paquets` | 20 octets | les mêmes, en moyenne et serrés ; toutes les bandes dans l'ordre des lignes pour `c_filtrer`, qui les modifie |
| `travail` | environ 3 Mo en tout | quelques dizaines de lignes, et l'image réduite du halo |

- **Le filtre.** Il ne lisse que la lumière douce, c'est-à-dire le ciel en partie masqué et les rebonds, divisée par la couleur de la matière. Le fil du bois, les ombres du soleil et le ciel n'y passent pas. Deux points ne se mêlent que s'ils sont sur le même plan et que leur écart de clarté s'explique par le grain. Plus il y a d'échantillons, moins il agit : l'image tend vers le calcul exact.
- **Les paliers.** La page filtre à 1, 2, 4, 8… échantillons, jusqu'à 128. Chaque ouvrier envoie ses paquets à un ouvrier de plus, par un canal direct. Si celui-ci manque, chaque ouvrier développe ses lignes avec `c_developper`.
- **La vue.** `oeil` est à l'octet 16 et `gain` à l'octet 124 : la page les modifie après `c_vue` pendant une visite à pied. Tout nouveau champ de `Vue` va à la fin.

## La maison finie

`c_finir(pieces, contour, pignons, baies, sortes, options, choix, sortie)` écrit une seconde liste de pièces, pour l'image seulement : bardeaux, corniches, revêtement, fenêtres, portes, perrons. Elle part des pièces que `c_batir` vient d'écrire et reçoit les mêmes tableaux. Elle rend le nombre de pièces, même s'il dépasse la place réservée ; `sortie` est à zéro au départ, ou ne contient que des pièces.

- **Où la mettre.** À la suite des pièces de charpente, dans le tampon des ouvriers seulement : `c_finir(pp, n, …, pp + n × taille, place − n)`, puis `c_assembler(pp, n + finies, …)`. `c_total`, `c_posees`, `c_metre` et `c_achat` ne reçoivent que les `n` premières.
- **Moments.** Ils suivent ceux du chantier : toit de 1,00 à 1,06, ouvertures jusqu'à 1,11, revêtement jusqu'à 1,17, moulures jusqu'à 1,20, corniches jusqu'à 1,23, abords jusqu'à 1,25. À 1,00 et avant, rien ne paraît : l'image est la même, au bit près, avec ou sans cette liste.
- **Genres.** De 32 à 43, à la suite des autres : `Revetement`, `Bardeau`, `Faitage`, `Corniche`, `Moulure`, `Cadre`, `Vitre`, `Vantail`, `Store`, `Perron`, `Ferrure`, `Gazon`. `nominal` porte la couleur (8 bits), le motif (8 bits) et le numéro du lot.
- **Vitres.** Elles laissent passer le soleil et la lampe. Un rayon de l'œil y perd sa part de reflet, puis continue derrière, où la charpente paraît peinte. `Vue.allumee` vaut alors 2 ou 3 : la pièce est éclairée le soir, ou reste sombre.
- **Terrain.** Un gazon couvre la terre du chantier. Le rendu le traite comme le terrain : mêmes herbes, même neige, sans la terre.
- **D'où viennent les formes.** Chaque panneau de toit donne son bardeau ; ses bords libres, là où il n'y a ni autre panneau ni mur, donnent les fascias et les soffites. Chaque panneau mural donne son revêtement. Rien ne dépend donc de la façon dont le toit est charpenté.

| Tableau | Contenu |
|---|---|
| `sortes`, 1 par ouverture, ou vide | 0 selon les proportions ; 1 fenêtre ; 2 porte ; 3 porte-patio ; 4 porte de garage ; 5 ouverte, rien n'y est posé (baie vers un ajout ou un bâtiment voisin). Selon les proportions : un appui de plus de 1/2 po fait une fenêtre ; sinon, une porte jusqu'à 60 po de large, une porte-patio jusqu'à 96 po, une porte de garage au-delà |
| `choix[0]`, revêtement | 0 blanc, 1 gris pâle, 2 gris charbon, 3 beige, 4 bleu-gris, 5 bois |
| `choix[1]`, pose | 0 clin horizontal, 1 planches verticales à couvre-joints |
| `choix[2]`, bardeaux | 0 noir, 1 gris, 2 brun |
| `choix[3]`, cadres, moulures et corniches | 0 blanc, 1 noir |
| `choix[4]`, bas des murs, jusqu'à 33 po du plancher du rez-de-chaussée | 0 comme le reste, 1 pierre, 2 brique |

`choix` peut être vide ou incomplet : ce qui manque, ou ce qui dépasse, prend la valeur d'usage, soit clin blanc, bardeaux noirs et cadres noirs.

## Limites

- Un toit bas assez raide pour dépasser le haut du mur de l'étage rencontre le toit du dessus : ni refus, ni message.
- Un étage très découpé peut laisser un toit bas impossible à adosser : environ 1 sur 1 000 dans des plans tirés au hasard.
- Dans un décroché plus court que l'épaisseur du mur, les pièces des deux coins se chevauchent.
- Un mur intérieur non porteur qui passe sous une poutre n'est pas entaillé.
- Dans un mur de béton de 8 po, le bout de la poutre mord de 1 po dans la lisse d'assise, qui s'entaille au chantier : la lisse reste d'un seul morceau.
- Une ligne d'appui à moins d'un pied d'une trémie ne sert pas aux poutrelles que celle-ci coupe : si leur portée l'exige, elles en demandent une autre (environ 1 plancher à escalier sur 100).
- Un chevron posé juste au-dessus du mur de retour d'un renfoncement entame le coin du panneau de ce mur ; un chevron à forte pente est entaillé plus bas que la sablière double.
- La maison finie n'a ni gouttières, ni garde-corps, ni cheminée. Un rebord de moins de 6 po entre deux étages y montre le dessus du mur du bas.
- Les parties en chevrons, les poutres et les colonnes sont schématiques : leurs sections sont à faire calculer.

## Escalier

Contremarche d'au plus 7,874 po, échappée d'au moins 76,78 po, nez de 1 po, marches en 2 × 12, trois limons ou plus. La trémie commence là où l'échappée manque. La page propose des girons de 10 1/4 po ou plus et des largeurs de 34 po ou plus. Ces limites sont celles d'un escalier privé ; la municipalité dit quelle édition du Code s'applique.
