# Le moteur : conventions et tableaux

Le moteur bâtit de un à trois niveaux hors sol, un sous-sol de béton et, à chaque niveau, autant d'escaliers qu'on lui en donne, chacun avec sa trémie. Chaque niveau peut avoir son contour : là où l'étage ne couvre pas le niveau du dessous, un toit bas s'appuie contre lui ; là où il n'y a pas de sous-sol, le rez-de-chaussée est sur dalle. Un côté peut être un mur existant.

Le moteur a 45 essais en Blood, dont 29 sur des maisons tirées au hasard, et vingt-deux séries dans Node (`node essais/moteur/tout.mjs`) ; `normes.mjs` vérifie une règle du Code par essai. Sur 1 500 maisons d'un seul niveau, croupes et noues en chevrons, il donne exactement les quantités de la version d'avant les étages (`essais/moteur/pareil.mjs`).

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
- Numéros portés par les pièces : murs d'un niveau de `256 × niveau` à `256 × niveau + 255`, les côtés de son contour d'abord, puis ses murs intérieurs, soit 256 murs au plus, que la page ne laisse pas dépasser ; plancher `0xffff0000 + niveau` ; escalier parti d'un niveau `0xffff0100 + niveau` ; lampe de chantier `0xffff0200 + niveau` ; terrasse `0xffff0300 + rang` ; les quatre parties d'une lucarne, de `0xffff0400 + 4 × rang` à trois de plus ; tous les toits, les fondations et les bâtiments existants `0xffffffff`.
- Étapes du chantier : `7 × niveau + e`, avec e = poutrelles, sous-plancher, lisses, murs, sablières, murs intérieurs, escalier ; puis 28 pour les toits et 29 pour les panneaux. Les terrasses ont l'étape 30 : leurs pièces viennent après toutes les autres, mais se posent pendant les dernières levées, de 0,74 à 0,80, pour paraître dès que la charpente est finie. Les lucarnes ont la même étape et les suivent : leur charpente se pose de 0,76 à 0,80, leurs panneaux avec les derniers, de 0,97 à 1.
- Chaque niveau a ses ouvertures, ses murs intérieurs et sa hauteur de mur. Sans contour propre, il reprend celui du rez-de-chaussée et ses drapeaux.
- Une ouverture garde la hauteur demandée, sauf si son linteau ne tient plus sous la sablière : il s'y arrête, et la page le dit. Au-delà de 8 pi de large, le linteau est une poutre composite (genre `Chevetre`, au numéro du mur), à faire calculer.
- Sur un plancher de bois, le revêtement du rez-de-chaussée descend jusqu'au béton et couvre la rive.
- De chaque côté d'une ouverture : un poteau de huisserie et un poteau de pleine hauteur, soit 3 po. Au-delà de 3 m (118 1/8 po) dans un mur porteur, une deuxième huisserie, soit 4 1/2 po (CNB 2020, 9.23.10.6. 1)). `Mur.jambage` donne cette place, `Mur.appui` celle du linteau.
- Une ouverture qui n'a pas cette place n'est pas bâtie. Il faut donc 6 po entre deux ouvertures, 7 1/2 po si l'une dépasse 3 m, 9 po si les deux la dépassent ; et, au bout d'un mur, l'étendue utile que rendent `c_murs` et `c_utiles`, moins 1 1/2 po de chaque côté pour une ouverture de plus de 3 m.
- Là où un mur arrive entre deux poteaux d'un autre, des blocages à plat, aux 2 pi, tiennent le mur et le gypse : trois dans un mur de 8 pi, quatre dans un mur de 9 pi, pour ne jamais laisser plus de 600 mm de vide (CNB 2020, 9.23.10.5. 2)).
- Les murs porteurs d'un niveau portent les poutrelles du niveau au-dessus. Des appuis « à confirmer » ne s'ajoutent que là où la portée permise est dépassée.
- L'écart entre deux poutrelles voisines ne dépasse jamais l'entraxe, d'axe en axe (CNB 2020, 9.23.15.5.). Au bord d'une trémie, deux jumelées tiennent lieu de la courante dont elles occupent la place, d'un appui à l'autre seulement ; là où l'écart dépasserait l'entraxe, une courante se serre contre elles. Les poutrelles coupées par la trémie reposent sur les mêmes lignes d'appui que les autres.
- Plusieurs trémies dans un plancher : chacune est bordée et coupe les poutrelles comme si elle était seule, sauf près d'une voisine. Avec `w` = 3 1/2 po pour une poutrelle ajourée, 2 1/2 po en I :
  - côte à côte, à moins de quatre poutrelles l'une de l'autre, les deux trémies se partagent celles qui tiennent entre elles : quatre à partir de 4 `w`, trois à partir de 3 `w`, deux à partir de 2 `w`, une seule au milieu à partir de `w`, aucune en deçà ; une poutrelle partagée longe les deux trémies ;
  - l'une après l'autre le long des poutrelles, avec des bords presque alignés, les jumelées de celle qui dépasse servent aussi à l'autre ; à partir d'un écart de `w`, l'autre en garde une à elle ;
  - bout à bout à moins de 7 po, un seul chevêtre double sert aux deux ; à moins de 3 1/2 po, il n'y en a pas.
  L'ordre des escaliers ne change rien. Le moteur bâtit ce qui tient et ne refuse rien : c'est la page qui demande assez de place entre deux trémies, soit une poutrelle contre chaque bord (2 `w`) ou deux chevêtres doubles (7 po).
- Cage le long d'une ligne d'appui : quand l'axe d'un mur porteur, d'une poutre dessinée ou d'un appui à prévoir passe à 6 1/2 po au plus du bord d'une trémie, du côté plein, les poutrelles coupées de ce côté portent sur lui, le dépassent jusqu'au bord de la trémie et y demandent leur appui, comme les autres. L'appui reste continu d'un mur à l'autre. Ce bord n'a pas de chevêtre, mais une solive de rive (genre `Rive`) contre les bouts des poutrelles. `c_metre` la compte avec les autres ; `c_poutrelles` ne la rend pas, et donne la longueur entière des poutrelles, au-delà de l'appui. Rien de cela si l'appui déborde de plus de 1/2 po dans la trémie, s'il passe plus loin, ou s'il ne va pas devant toutes les poutrelles coupées.
- Une poutrelle couchée au-dessus d'un mur, celui du contour ou un mur porteur qui va dans son sens, y porte d'un bout à l'autre : elle ne demande un appui que si sa voisine, sur la même ligne, en a besoin aussi. Deux murs porteurs d'une même ligne, de part et d'autre d'un mur d'équerre de 6 po au plus, se rejoignent par leurs sablières : la poutrelle qui tombe entre les deux y porte, que ce mur soit porteur ou non.
- Ouverture pour les conduits : à mi-portée d'une poutrelle ajourée, deux montants en 2 × 4 à plat encadrent un vide rectangulaire, d'une membrure à l'autre. Il a 24 po de large si rien n'est dit, la limite courante (Cecobois, guide sur les poutrelles ajourées, 2023, 3.4), et la profondeur de la poutrelle moins 3 po de haut. Les diagonales partent de chaque bout, un côté en miroir de l'autre ; s'il n'en tient pas 24 po entre le montant du bout et celui de l'ouverture, la poutrelle reste comme elle était. Pour qu'un conduit droit traverse le plancher, les poutrelles prennent la même ligne, si elle tombe dans le tiers du milieu de leur propre portée, à 1/2 po près. On retient la ligne qui convient au plus grand nombre, au plus près de leur milieu : chaque poutrelle servie vaut 2 au milieu de sa portée, 1 au bord du tiers, selon le carré de l'écart. Devant une cage d'escalier, qui en raccourcit quelques-unes, toutes gardent ainsi la même ligne quand elles le peuvent. Celles qui restent s'entendent entre elles de la même façon, et une poutrelle seule de son espèce garde son propre milieu. La portée va d'un appui à l'autre : une poutrelle qui passe d'un trait sur un mur porteur a son ouverture dans sa plus longue travée, jamais au-dessus du mur. Aucune là où un chevêtre s'accroche, ni dans les poutrelles en I. Ni les quantités ni les charges n'en dépendent. Le code est dans `conduits.blood`.
- Au-dessus d'un sous-sol, un appui à prévoir est une poutre de trois 2 × 10, à confirmer, sur des colonnes aux 8 pi au plus. Chaque bout entre de 3 1/2 po dans une niche du mur de béton, avec 1/2 po d'air au bout et de chaque côté (CNB 2020, 9.23.8.1. 1) et 9.23.2.2. 1)) : le mur y compte quatre solides (genre `Fondation`) au lieu d'un, de même surface. Là où le béton manque (fenêtre, coin, mur oblique, bâtiment existant, bord d'une trémie), le bout repose sur une colonne.
- Les feuilles du sous-plancher se posent en travers des poutrelles et partent du même coin qu'elles, celui du plancher : leurs bouts tombent toujours sur une poutrelle, et se décalent d'un rang à l'autre (CNB 2020, 9.23.15.4.) : de 4 pi, ou de 38,4 po aux 19,2 po.

## Contours, toits et murs existants

- **Drapeaux.** Un par côté : 0 versant, 1 pignon, 2 mur existant, 3 haut d'un toit d'un seul versant. Ceux du dernier niveau valent pour le toit principal. Ceux d'un niveau couvert en partie valent pour le toit bas qui couvre chaque côté.
- **Toit bas.** Il couvre ce que le contour d'un niveau a de plus que celui du niveau au-dessus. Deux murs à moins de 6 po l'un de l'autre sont réputés au même endroit : une bande plus étroite ne reçoit pas de toit. Un étage en retrait sur tout son tour laisse un anneau, qu'une fente invisible ouvre.
- **Contre l'étage.** Le toit s'arrête à 1/2 po de la face du mur, pour laisser passer son panneau. Une ferme ou un chevron s'y colle ; un versant qui y monte reçoit une lambourde (genre `Faitiere`, 2 × 10). Au bout du mur, un côté demandé en pignon devient un mur qui monte jusqu'au toit, garni de poteaux courts, sans débord.
- **Choix impossibles.** Certains pignons ne laissent pas au toit une forme qui se ferme. Le moteur retient alors la plus proche qui se ferme, et `c_toits` dit laquelle.
- **Appuis.** Un mur d'étage qui ne repose ni sur un mur du dessous, ni sur un mur porteur, reçoit une poutre (genre `Poutre`, au numéro du plancher de l'étage), et une colonne sous son coin s'il est libre.
- **Mur existant.** Un solide uni (genre `Fondation`), au dehors du contour, de la fondation jusqu'au haut du toit qui bute contre lui ; il en reste au dessus de la sablière là où un étage ou un avant-toit passe tout près. Ni panneau, ni fondation neuve, ni ouverture proposée, rien au métré.
- **Sous-sol partiel.** Les poutrelles du rez-de-chaussée ne couvrent que le sous-sol. Le reste est une dalle de 9 po (genre `Dalle`, au numéro du plancher du rez-de-chaussée) sur un muret, de la fondation au dessous de la dalle. Le sous-sol doit rester sous le rez-de-chaussée.
- **Recul de la charpente.** L'enregistrement 262145 dit de combien le béton dépasse les poteaux et la rive, au dehors. La dalle, son muret et celle qui côtoie un sous-sol partiel s'avancent d'autant, et la lambourde d'une terrasse s'appuie sur leur face ; le mur existant et le joint avec le sous-sol ne bougent pas, ni un décroché qui y disparaîtrait. Le contour du sous-sol, lui, vient de la page : il est celui du béton, et peut dépasser le rez-de-chaussée de moins de 6 po sans passer pour un niveau plus grand. Lisse d'assise, poutrelles, murs et toit restent les mêmes, pièce pour pièce : la lisse porte seulement sur un peu moins de béton (`dedans_du_beton`, `beton_sous` ; essai `recul.mjs`).
- **Linteaux.** Sans enregistrement, le linteau d'un mur porteur se pose à l'ouverture, avec de petits poteaux jusqu'à la sablière. Avec `[786432, 1, 0, 0, 0]`, il se colle sous la sablière dès qu'il reste 1 1/2 po sous lui : ses huisseries montent jusqu'à lui ; entre elles, une pièce à plat (genre 5, de la largeur des poteaux) fait la tête de l'ouverture, et de petits poteaux, à l'entraxe, la tiennent. L'ouverture elle-même, ses panneaux et sa finition ne changent pas. Un mur dont la sablière est en pente garde ses linteaux à l'ouverture ; une simple cloison aussi, puisqu'elle ne porte rien.
- **Chevrons.** Sans enregistrement, un toit sans ferme a ses chevrons aux 24 po ; ceux d'un seul versant sont des 2 × 10, ceux qui montent contre un mur, des 2 × 8 sur une lambourde de 2 × 10. Avec `[851968, 16, 0, 0, 0]`, ils passent aux 16 po ; un troisième nombre à 10 donne des 2 × 10 à ceux qui montent contre un mur : le toit monte d'autant, et la lambourde, la faîtière, les arêtiers et les noues deviennent des 2 × 12. Un toit qui a des fermes garde ses chevrons aux 24 po, en 2 × 8. La page choisit d'après la portée libre et la neige (`choisirChevrons`).
- **Toit plus simple que les murs.** Le toit principal peut avoir son propre contour, qui contient celui du dernier niveau : les fermes passent alors tout droit par-dessus un renfoncement. Rien n'est ajouté pour les porter : c'est à la page de le signaler.

## Toits en fermes

Un toit se fait tout en fermes préfabriquées, croupes comprises, chaque fois que sa forme s'y prête. C'est une proposition, à l'image d'un plan de montage de fabricant (guide de Cecobois, détail de coin de MiTek) : sections, plis, connecteurs et étriers restent à confirmer par le fabricant et son ingénieur.

- **Croupe.** Une ferme maîtresse tronquée, à deux plis, se pose à un sixième de la portée du mur d'about, arrondi aux 24 po supérieurs, de 48 à 96 po ; l'axe de son premier pli est sur la trame. Derrière elle, des fermes tronquées aux 24 po, puis les fermes régulières. Le plat de chacune est à la hauteur du versant de croupe, à sa face avant.
- **Coin.** Un empannon faîtier en 2 × 8 va du coin à la ferme maîtresse. De chaque mur partent des empannons aux 24 po, mesurés du coin, par paires qui s'y rejoignent ; entre les deux coins, des empannons tous pareils vont du mur d'about à la ferme maîtresse. L'entrait d'un empannon de côté s'arrête au premier empannon du mur d'about.
- **Jonction d'ailes** (L, T, U, croix, avancée). Le toit est le plus haut des toits de ses ailes, qui sont les plus grands rectangles inscrits dans le contour. L'aile de plus grande portée règne et garde ses fermes sur toute sa longueur. Là où le mur lui manque, une ferme maîtresse à deux plis, au profil de la petite aile, franchit l'ouverture d'un coin rentrant à l'autre, juste hors de la grande : les fermes de la grande s'y accrochent. À portées égales, la plus longue règne.
- **Ailes décalées** (garage double qui avance devant la façade, maison en Z). Deux ailes qui ne se touchent que sur une partie de leur largeur gardent chacune ses fermes, et partagent une seule ferme maîtresse, posée au droit de l'ouverture, dans la plus petite des deux : celles de l'autre aile s'accrochent à sa face avant, celles de la sienne à sa face du fond, raccourcies d'autant. D'un bout, elle porte sur un mur d'équerre ; de l'autre, son entrait se prolonge d'au moins 5 1/2 po sur le mur qui est dans son fil. Elle a le profil de la bande qui joint les deux ailes, et des fermes de noue continuent celle-ci sur leurs deux versants.
- **Noues.** Les fermes de la petite aile s'arrêtent à la jonction ; au-delà, des fermes de noue continuent sa trame, de niveau sur le versant de la grande, de plus en plus petites, jusqu'à 16 po de base. Elles ont des montants aux 48 po au plus, et un plat si la croupe de leur aile les tronque. Le moteur vérifie que chacune croise une ferme tous les 24 po. Sur la croupe de la grande aile, elle longe plutôt le plat d'une ferme tronquée, à 1 1/2 po près. Le 2 × 4 continu au pied de chacune, cloué à chaque ferme du dessous, n'est pas dessiné.
- **Avancée courte.** Quand il ne resterait pas un entraxe entre la ferme maîtresse d'une croupe et celle de la jonction, celle-ci fait les deux : elle porte aussi les empannons. Les fermes de la grande aile ne se prolongent pas jusqu'au mur de l'avancée : avec un talon de 3 1/2 po, leur membrure du haut passerait sous la sablière.
- **Trame.** Aux 24 po, mesurée des deux bouts de l'aile. L'entraxe réduit tombe sous le faîte, entre deux fermes régulières. Une aile qui finit dans une plus grande se mesure de son bout libre. À côté d'une ferme maîtresse, l'axe d'une ferme peut être à 25 1/2 po du pli le plus proche ; la portée libre des panneaux reste de 24 po.
- **Appuis.** Toute ferme est posée à même la sablière (talon de 3 1/2 po, mesuré d'équerre à la pente) ou accrochée à une ferme maîtresse, avec un jeu de 1/16 po.
- **Panneaux.** Leurs joints d'about tombent sur une membrure ; deux côtés alignés d'un même toit n'ont qu'un versant, couvert d'un seul trait. Au-dessus d'une ferme maîtresse de croupe, les plats des fermes tronquées les portent en travers : leurs longs bords demandent un blocage, à confirmer.
- **Ce qui garde des chevrons.** Un contour qui n'est pas d'équerre ; un versant qui bute contre un mur (appentis) ; une aile de moins de 53 po de portée ; une avancée trop basse pour sa ferme maîtresse (1 pi de profondeur, pente de 4/12 ou moins) ; deux ailes parallèles qui se chevauchent en partie ; une ferme maîtresse qui tomberait sur un mur de pignon. `c_enveloppe` dit quelle aire reste en chevrons. Un toit est tout l'un ou tout l'autre : aucune croupe en fermes ne côtoie de chevrons.

Un toit à deux pignons, déjà tout en fermes, ne change pas.

## Poutres dessinées

Une poutre sur colonnes est un mur intérieur d'une autre sorte (`porteur` = 2) : même numérotation, même calcul par mur. Toutes ses pièces portent son numéro : la poutre, d'un seul tenant (genre `Poutre`), ses colonnes (genre `Colonne`, ou `Poteau` pour chaque 2 × 6 d'un poteau composé). L'outil dispose ; poutre, colonnes et semelles restent à calculer (CNB 2020, 9.17.1.1.). Le code est dans `poutres.blood`.

- **Sans réglages.** 9 1/4 po de haut, colonnes d'acier aux 8 pi.
- **Hauteur.** Le dessus de la poutre touche les poutrelles du niveau au-dessus. Au dernier niveau, ou là où rien ne passe au-dessus, il est au dessous de la sablière, 3 po plus bas.
- **Bouts.** Un bout qui touche un mur du contour ou un mur porteur y entre jusqu'à l'autre face, sur autant de poteaux qu'il en faut pour sa largeur, entre deux poteaux de pleine hauteur (9.23.8.1.) ; la sablière s'y interrompt. Dans le fil d'un mur porteur, il y entre de 4 1/2 po, sur trois poteaux. Dans le béton, il a sa niche, comme une poutre d'office. Un bout libre a sa colonne, et aussi un bout dont le mur n'a pas la place : ouverture, coin, autre poutre, mur plus bas que son niveau, bâtiment existant. Il s'arrête alors à la face du mur, et se coupe comme elle.
- **Entre les bouts.** Un mur porteur qu'elle croise la porte aussi. Entre deux appuis, les colonnes sont à écarts égaux, aucun plus grand que l'écart permis.
- **Colonnes.** Un poteau de bois n'est jamais plus étroit que la poutre (9.17.4.1.) ; un poteau composé compte au moins quatre 2 × 6.
- **Cloisons.** Une cloison qui passe dessous s'y interrompt ; celle qui la suit est coiffée d'une sablière sous la poutre.
- **Plancher du dessus.** La poutre est un appui, comme un mur porteur : les poutres d'office lui cèdent la place.
- **Mesures.** `c_utiles` rend 0, 0 et la longueur de la poutre : aucune ouverture n'y va.

## Descente des charges

Une charge concentrée descend jusqu'au sol sans trou en chemin, ou l'outil dit où elle s'arrête. Il en suit cinq sortes : la colonne d'une poutre dessinée, le bout d'une telle poutre dans un mur, le bout d'une ferme maîtresse, chaque jambage d'une ouverture de plus de 1,8 m dans un mur porteur, et les poutres que les planchers posent d'office. Le seuil de 1,8 m est le nôtre : le Code n'en donne pas. Aucune charge n'est calculée. Le code est dans `charges.blood`.

`c_charges(contour, pignons, baies, cloisons, escaliers, options, sortie)` reçoit les tableaux de `c_batir`. La taille de `sortie` se donne en nombres, dix par enregistrement. Elle rend le nombre d'enregistrements, même s'il dépasse la place : un par charge et par niveau qui la reçoit, du haut vers le bas, ceux d'une même charge à la suite.

| Rang | Contenu |
|---|---|
| 0 | numéro de la charge, le même à tous ses niveaux |
| 1 | niveau qui la reçoit. Un plancher de poutrelles traversé fait passer au niveau du dessous (3, le sous-sol, sous le rez-de-chaussée) ; sur une dalle, elle est reçue au niveau même |
| 2, 3 | x, y |
| 4 | origine : 0 colonne, 1 bout de poutre dans un mur, 2 bout de ferme maîtresse, 3 jambage, 4 poutre d'office |
| 5 | la poutre (origines 0 et 1) ou le mur (3) d'où elle vient ; -1 pour une ferme ou une poutre d'office (2 et 4) |
| 6 | ce qui la reçoit : 0 rien ; 1 des poteaux dans un mur ; 2 une colonne à l'aplomb ; 3 une poutre, ailleurs qu'à une colonne ; 4 la fondation du contour : mur, muret ou bord de la dalle ; 5 une semelle sous la dalle ; 6 une ouverture, ou le mur du contour où la poutre est dessinée |
| 7 | le mur ou la poutre qui la reçoit ; -1 pour une semelle, une poutre ou une colonne d'office, un muret ou le bord d'une dalle |
| 8 | poteaux debout sous elle dans ce mur, ceux qui s'y trouvaient compris ; 0 sous une poutre d'office : ils restent à prévoir |
| 9 | planchers qu'elle supporte, sans compter le toit |

- **Premier enregistrement.** Pour une colonne, ce qui la reçoit sous son pied. Pour un bout de poutre, une ferme ou un jambage, le mur où la charge entre, à son propre niveau.
- **Suite.** 1 et 2 continuent vers le bas ; 0, 3, 4, 5 et 6 terminent. Au dernier niveau, un mur de bois ou une colonne a donc deux enregistrements : lui, puis la semelle ou le béton dessous. Une charge reçue par une poutre dessinée (3) s'arrête là : les colonnes et les bouts de cette poutre ont leurs propres numéros.
- **Semelles.** Plusieurs charges peuvent finir sur la même : deux charges reçues par une même colonne ont au sol le même x, y. Il faut donc regrouper les « 5 » par x, y, et garder le plus grand nombre de planchers.
- **Poutre mal placée.** Une poutre qui, le long d'un mur du contour, y mord de plus d'un demi-pouce sur plus d'un pied n'a qu'une charge : origine 0, en son milieu, arrêtée en 6 par ce mur. Une colonne qui tombe dans une ouverture, ou sur ses jambages, s'arrête aussi en 6, à son propre niveau. L'image les montre où elles sont dessinées, sans rien ajouter dessous ; c'est à l'entrepreneur de les déplacer. `c_utiles` ne reçoit pas le contour et n'en dit rien.
- **Poutres d'office.** Au sous-sol, une poutre d'office a ses colonnes et ses niches. Aux étages, elle marque seulement la ligne où les poutrelles demandent un appui : sans colonne entre ses bouts, et reçue par 0 quand un bout finit au milieu d'une pièce (jonction d'ailes, bord d'une trémie). Un mur porteur ou une poutre sur colonnes y prend sa place.
- **Planchers.** Un mur ou une poutre porte le plancher qui passe dessus, et ceux que porte un mur porteur ou une poutre à 24 po au plus de son aplomb (CNB 2020, 9.23.9.8. 5)). Chaque plancher traversé en ajoute un. Une ferme n'en porte aucun à son départ.
- **Blocs** (genre `Bloc`, 44, au numéro du plancher, dans l'étape de ses poutrelles). Sous chaque charge qui traverse un plancher, des 2 × 4, 2 × 6 ou 2 × 8 debout, serrés, de la hauteur des poutrelles. Ils couvrent ce qui arrive d'en haut, sans dépasser ce qui le reçoit ; une poutrelle qui passe sous la charge en a au moins un de chaque côté, et celle qui finit sous elle, devant une rive oblique, est prolongée par des 2 × 4. Rien là où rien ne reçoit la charge, ni dans une trémie. `c_metre` les compte aux rangs 176 à 179 si on lui donne 180 nombres au lieu de 128 ; `c_achat`, partie 5, les range dans les longueurs du commerce.
- **Poteaux.** Dans le mur qui la reçoit, des 2 × 6 (ou 2 × 4) s'ajoutent à l'aplomb, serrés contre ceux qui s'y trouvent, pour couvrir la largeur de ce qui arrive ; jamais dans une ouverture. Ils se comptent avec les poteaux du mur.

Une maison sans poutre dessinée, sans ferme maîtresse, sans ouverture de plus de 1,8 m et sans colonne sous un étage en retrait n'a ni bloc ni poteau de plus.
## Hauteur propre d'un mur

Sans saisie, tous les murs d'un niveau ont la même hauteur : le poteau et trois épaisseurs de 2 × (4 1/2 po). Un mur de bois peut avoir la sienne : droite, en angle ou en pointe (`options`, à partir du rang 28). Une valeur saisie l'emporte toujours : le mur est bâti tel quel, même s'il ne va pas avec le toit ou l'étage ; c'est à la page de prévenir. Sans saisie, ou avec la hauteur du niveau elle-même, la maison est la même, pièce pour pièce.

- **Mesure.** Du plancher du niveau au dessus de la sablière double, à la face de référence du mur (retrait 0 de `c_elevation`) : la face extérieure, pour un mur du contour.
- **Saisie écartée.** Mur inexistant, nombre absurde, hauteur de moins de 12 po ou de plus de 600 po, pointe hors du mur, pente qui ne laisserait pas 3 po de poteau. Le mur garde alors la hauteur du niveau. Un enregistrement dont le premier nombre est de 1024 ou plus n'est pas lu : ceux des poutres commencent à 65536.
- **Charpente.** La lisse ne change pas. Les poteaux montent jusqu'à la sablière et sont coupés selon sa pente ; leur longueur va à la pointe la plus haute. La sablière double suit le dessus, ses bouts coupés d'aplomb, ses joints décalés sur les poteaux. À une pointe, deux poteaux dos à dos reçoivent les deux pentes ; près d'un coin ou d'une ouverture, celui qui s'y trouve déjà en tient lieu.
- **Coins.** Là où deux murs n'ont pas la même hauteur, ou si l'un est en pente, leurs sablières ne se croisent pas : chacune s'arrête à son mur. Le plus haut passe devant l'autre ; à un angle rentrant, c'est le plus bas qui ferme le coin.
- **Ouvertures.** Le linteau reste à la hauteur demandée, mais sous le point le plus bas de la sablière qui le coiffe. Une ouverture à qui il resterait moins d'un pied de haut n'est pas faite.
- **Mur plus bas que le niveau.** Un demi-mur, un muret : ses pièces s'arrêtent à son dessus et il ne porte plus rien. `c_poutrelles` et le plancher du dessus ne s'appuient pas sur lui.
- **Poteaux à part.** Ceux dont la longueur n'est pas celle du niveau ne s'achètent pas précoupés : `c_poteaux` les regroupe par longueur, et la partie 4 de `c_achat` les coupe dans les longueurs du commerce.
- **Pignon en pointe.** Quand le mur d'un pignon suit la ligne du toit à un demi-pouce près (`c_sous_toit`), ses poteaux montent d'un trait jusqu'au toit et la ferme de pignon disparaît, des pièces comme de `c_fermes`, de `c_disposition` et du métré. Les traverses de rive passent sur la sablière en pente ; aux deux coins, un bout de 2 × 4 (genre `Bordure`) porte l'avant-toit. Le triangle fait partie du mur : `c_enveloppe` ne le compte plus. Aucune autre ferme ne se pose dans l'épaisseur de ce mur.
- **Mur de pignon ou rampant qui ne suit pas le toit.** La ferme de pignon reste, et traverse le mur s'il dépasse la hauteur du niveau. Des panneaux ferment ce qui reste du dessus du mur, ou de la hauteur du niveau, jusqu'au toit ; `c_enveloppe` en donne l'aire parmi les triangles.

## Murs préfabriqués

Un mur trop long pour le camion se coupe en sections (`sections.blood`), à l'extérieur comme à l'intérieur. Sans demande dans les `options`, rien ne change, à l'octet près.

- **Demande.** `[197632, longueur, 0, 0, 0]` : le moteur coupe lui-même tout mur dont la charpente dépasse cette longueur (48 à 1200 po). `[196608 + numéro du mur, s1, s2, s3, s4]` : les joints saisis d'un mur, à `s` po de son départ, zéro quand il n'y en a plus ; autant d'enregistrements qu'il en faut. Un mur qui en a un, même à zéro partout, ne reçoit que les joints saisis.
- **Joint possible.** À 2 pi au moins des coins et des autres joints, hors des ouvertures et de leurs poteaux, et hors des poteaux d'appui d'une poutre ; là où elle interrompt la sablière, à un entraxe au moins d'elle (CNB 2020, 9.23.11.4. 1)). Un joint saisi qui ne l'est pas n'est pas fait.
- **Joints choisis** (`choisir_joints`). D'abord le moins de sections ; puis des joints à un multiple de 4 pi du départ du mur, où finit une feuille, sinon sur un poteau courant, et en dernier recours contre une ouverture ; à l'écart des charges concentrées et des cloisons qui arrivent ; enfin, des sections de longueurs voisines. Là où une ouverture ne laisse pas le choix, une section dépasse la longueur demandée.
- **Au joint.** La lisse, le rang du bas de la sablière et les panneaux s'arrêtent ; un poteau finit chaque section, et le poteau courant qui tombait là disparaît, ou s'accote à eux. Les feuilles repartent du joint s'il est sur un poteau courant.
- **Dans une section de plus de 16 pi.** La lisse se joint à 8 pi de son départ, le rang du bas de la sablière à 16 pi : au levage, rien d'autre ne tient la section là où les deux s'arrêteraient ensemble. Cela vaut pour tout mur monté en usine, même d'un seul tenant.
- **Rang du haut de la sablière.** Il passe par-dessus les joints et se pose au chantier. Ses propres joints sont à un entraxe au moins de ceux du rang du bas (CNB 2020, 9.23.11.4. 1)).

Les joints faits sont rendus par `c_batir`, à la suite des étapes dans `infos`.

## Garage plus bas que la maison

La dalle d'un garage attaché se coule plus bas que le plancher de la maison (`garage.blood`). Les murs du garage descendent jusqu'à elle et finissent à la hauteur des autres ; le mur mitoyen reste au plancher de la maison ; le toit ne change pas. Sans demande dans les `options`, rien ne change, à l'octet près.

- **Demande.** `[327680, abaissement, 0, n, 0]` : de combien la dalle est plus basse (96 po au plus), la sorte du toit du garage (0 : celui de la maison ; rien d'autre n'est encore fait), puis le nombre de points du contour de la maison sans son garage. Ces `n` points finissent le tableau `contour`, après celui du toit, et `n` drapeaux à zéro finissent `pignons`. Le garage est ce que le contour du rez-de-chaussée a de plus que celui-là : la page le trouve d'après les pièces, et fait passer la limite par la face du mur mitoyen, du côté du garage.
- **Rien de fait** si un sous-sol passe sous le garage : sa dalle n'aurait pas de sol où s'asseoir.
- **Murs.** Un mur du contour qui va de la maison au garage garde son numéro et se bâtit en deux parties. À la limite, chacune finit sur son poteau ; la lisse, le rang du bas de la sablière et les panneaux s'y arrêtent, et le rang du haut passe par-dessus (CNB 2020, 9.23.11.4.). Dans un angle rentrant, le carré du coin revient au mur qui pose dessous. Un mur intérieur est tout d'un bloc, là où est son milieu.
- **Mesures.** Les ouvertures d'un mur du garage se mesurent de sa dalle : une porte de 84 7/8 po y a son linteau plus bas d'autant. Ses poteaux sont plus longs et s'achètent à part (`a_part`). Dans `c_elevation`, ses pièces ont donc des hauteurs négatives.
- **Béton.** La dalle du garage a la même épaisseur que celle d'une maison ; un muret monte du sol jusqu'à elle quand elle est plus haute que lui. Sans sous-sol, la fondation de la maison descend le long du garage jusque sous sa dalle.
- **Ce que la page lit.** `c_garage` rend les murs, ou parties de murs, qui descendent ; `c_enveloppe` ajoute, après les toits, six nombres pour le garage.
- **Charpente en retrait du béton.** Avec l'enregistrement 262145, la dalle du garage s'avance devant ses murs à bâtir, comme le reste de la fondation ; du côté de la maison, ni l'une ni l'autre ne bouge. Un sous-sol dont le mur continue au dehors, droit devant, dépasse aussi le long du garage : sa dalle s'arrête alors à ce béton, la lisse et les poteaux des murs qui y arrivent aussi ; leurs sablières passent au-dessus et gardent leur longueur (`contre_le_beton`, `beton_des_garages` ; essai `garage.mjs`).

## Murs extérieurs en 2 × 4

`options[27]` = 3,5 met en 2 × 4 les murs du contour de tous les niveaux hors sol (`Plan.ep`). Le contour reste à la face extérieure : c'est le dedans qui gagne 2 po par mur. Le sous-sol reste en béton ; les murs intérieurs, les colonnes et le mur d'un bâtiment existant, toujours dessiné à 5 1/2 po, ne changent pas.

- **Lisse d'assise.** De la largeur du mur : un 2 × 4 est le moins que le Code admette (CNB 2020, 9.23.7.1. 1)).
- **Linteaux.** Deux 2 × 10, chacun au ras d'une face du mur : il reste 1/2 po entre eux, à garnir de fourrures (9.23.12.2. 3)), que rien ne compte. En 2 × 6, le vide est de 2 1/2 po.
- **Poutrelles.** Derrière la solive de rive, elles portent sur 2 5/16 po ; le Code en demande 1 1/2 (9.23.9.1. 1)). Un étage en retrait de 7/8 à 6 po sur le mur du dessous en laisse moins : deux murs si proches sont réputés au même endroit, rien ne s'ajoute, et c'est à la page de le dire.
- **Poutres.** Le bout d'une poutre dessinée porte sur 3 1/2 po, soit les 89 mm du Code (9.23.8.1. 1)), sans rien de plus. La poutre qui porte un étage en retrait a 4 1/2 po de large : elle dépasse d'un demi-pouce de chaque côté du mur, et les autres poutres du plancher s'arrêtent à sa face (`porter`).
- **Blocs.** Derrière la rive, un bloc de 3 1/2 po dépasse de 1 1/8 po la face du mur. Il est refendu à 2 3/8 po là où les blocs d'une colonne collée au mur prennent la place.
- **Essais.** `MUR=4 node essais/moteur/<nom>.mjs` refait en 2 × 4 n'importe quelle série, sauf `pareil`. `murs-2x4.mjs` en refait une partie à chaque fois.

## Toit d'un seul versant

Un drapeau 3 demande un toit d'un seul plan, qui monte vers ce côté. Les côtés qui lui font face en sont l'égout, les autres des rives, quel que soit leur propre drapeau ; `c_toits` rend alors 0 à l'égout, 1 aux rives et 3 en haut.

- **Formes.** Les côtés sont tous parallèles ou d'équerre au côté marqué, et les côtés bas tous sur une même ligne. Le haut peut changer de place : un L, un T, un U. Ailleurs, ou si le toit touche à un étage ou à un bâtiment existant, le drapeau compte pour un versant ordinaire : la sorte 3 ne paraît nulle part dans `c_toits`, et c'est à la page de le dire.
- **Murs.** Sans saisie, ils suivent le versant : la hauteur du niveau à l'égout, plus haut de la pente fois la profondeur en face, en angle entre les deux. Une saisie ne change que son mur ; des panneaux ferment ce qui reste jusqu'au toit. Un mur intérieur garde la hauteur du niveau : `c_sous_toit` donne celle qui le mènerait sous les chevrons.
- **Charpente.** Des chevrons 2 × 10 aux 24 po, mesurés du coin de gauche vu de l'égout, entaillés de 3 1/2 po sur la sablière du bas et sur toute la largeur de celle du haut. Au-delà de 4/12, cette dernière entaille descend plus bas que la sablière double : un mur du haut abaissé de son épaisseur fois la pente reçoit le chevron sur 3 1/2 po, comme celui du bas. Sur chaque mur de rive, un chevron refendu suit la sablière en pente. Un débord de rive de 4 po ou plus tient sur des 2 × 4 à plat (`Traverse`), aux 24 po, qui partent du chevron voisin ; une planche de rive (`Bordure`) les ferme. En haut, les chevrons débordent d'eux-mêmes.
- **Panneaux.** Des feuilles couchées en travers des chevrons ; leurs joints tombent sur un chevron et se décalent de 4 pi d'un rang à l'autre.
- **Mesures.** Dans `c_enveloppe`, tout le versant est en chevrons ; le plafond suit la pente ; le bord du haut compte avec les rives ; il n'y a ni triangle, ni faîte. `c_disposition` et `c_fermes` ne rendent rien pour ce toit.
- **À confirmer.** La section des chevrons, leur portée, leurs attaches : au-delà de ce que porte un 2 × 10, il faut un appui entre les deux murs, que le moteur n'ajoute pas.

## Toit plat du dernier étage

Le toit principal peut être plat, quelle que soit la forme de son contour : une charpente à membrures parallèles posée de niveau sur la sablière, un pontage, et un parapet à l'aplomb des murs (`toit_plat.blood`). Les toits bas gardent leurs versants. Sans demande dans les `options`, rien ne change, à l'octet près.

- **Demande.** `[589824, parapet, hauteur, entraxe, sens]` : le parapet du dessus du pontage au sien (0 : aucun ; sinon de 6 à 120 po), la hauteur de la charpente (5 à 60 po), son entraxe (8 à 48 po), et son sens, comme celui d'un plancher. Puis `[589825, portée, sorte, 0, 0]` : ce qu'elle peut franchir (48 po et plus), et 1 pour des membrures parallèles, 2 pour des poutrelles en I ; sans lui, 30 pi et 1. Un nombre absurde fait ignorer l'enregistrement. Les pignons du toit principal ne comptent plus, `c_pignons_possibles` n'en offre aucun, et un plafond en pente est refusé (raison 11).
- **Charpente.** Celle d'un plancher sans trémie (`poser_plancher`) : des poutrelles coupées sur les murs porteurs et les poutres du dernier étage dès qu'elles dépassent la portée permise, une poutre à prévoir là où il n'y a rien, des rives au pourtour. Ses pièces portent le numéro `SANS_MUR` et l'étape 28, comme le reste du toit ; une même poutrelle garde son `rang`. Une poutre dessinée au dernier étage porte un toit, et aucun plancher.
- **Pontage.** Des feuilles de 4 × 8 en travers de la charpente (`PanneauToit`), de niveau, jusqu'au nu des poteaux.
- **Parapet.** Bâti sur le pontage, aussi épais que les murs : une lisse, des poteaux à l'entraxe des murs (`PetitPoteau`), une sablière qui croise les coins, un panneau de chaque côté (`PanneauMur`). Il compte avec le toit, pas avec les murs. Contre un bâtiment existant, il n'y en a pas.
- **Pente.** La charpente et le pontage sont de niveau : les 2 % vers les drains viennent de l'isolant ou de cales, que le moteur ne dessine pas. Les drains non plus.
- **Mesures.** Dans `c_enveloppe`, l'aire est celle du pontage, de niveau ; le « triangle de pignon » est la bande de mur entre la sablière et le dessus du parapet ; ni soffite, ni égout, ni faîte. `c_toiture`, `c_disposition` et `c_fermes` ne rendent rien pour ce toit ; `c_toit_plat` donne le reste.
- **À confirmer.** Hauteur, entraxe, portée, membrures et attaches de la charpente, charge et accumulations de neige, place des drains : c'est au fabricant et à son ingénieur.

## Plafond en pente du dernier étage

Sous un toit à deux versants entre deux pignons, sur un rectangle, l'entrait des fermes peut suivre une ligne brisée au lieu d'être de niveau : en **ciseaux**, il monte de chaque mur jusqu'au milieu ; en **cathédrale**, il reste plat un bout devant chaque mur, puis monte ; à **plateau**, il monte, puis redevient plat. Un réglage vaut pour le toit principal (`plafond.blood`).

- **Demande.** `[393216, forme, pente, de, à]` : 1 ciseaux, 2 cathédrale, 3 plateau ; la pente en pouces par pouce, 2 au plus ; l'étendue le long du faîte, mesurée de la face extérieure du mur de l'ouest, ou du sud (`à` ≤ `de` : toute l'aile). Puis, pour une cathédrale ou un plateau, `[393216, 0, côté, montée, 0]` : ce qui reste plat devant chaque mur, depuis sa face intérieure, et la montée du plateau. Un nombre absurde fait ignorer l'enregistrement. Sans demande, aucune pièce ne change.
- **Ligne de l'entrait.** Son dessous est à la hauteur du niveau jusqu'à la face intérieure du mur, plus le plat de côté, puis monte à la pente demandée jusqu'au milieu, ou jusqu'au plateau. Les appuis, les talons, les arbalétriers et les débords sont ceux de la ferme plate : seuls l'entrait et les âmes changent. Un entrait qui plie se joint dans la bissectrice. Les âmes : un poteau à chaque pli et au milieu, des panneaux de 8 pi au plus, des diagonales qui montent vers le milieu. C'est un dessin : sections, membrures, pente minimale et attaches sont au fabricant et à son ingénieur.
- **Étendue.** Les fermes régulières dont l'axe tombe entre les deux distances suivent le plafond en pente ; les autres restent plates, et la ferme de pignon garde son entrait de niveau sur son mur. Le plafond en pente va de la face d'une ferme plate à celle de l'autre, ou jusqu'au mur du bout. Là où il s'arrête devant une ferme plate, une cloison d'aplomb ferme la partie haute : le moteur en donne l'aire, sans y ajouter de bois.
- **Refus.** `c_plafond` en donne la raison, et la maison est alors celle du plafond plat, au bit près : 1 toit d'un seul versant ; 2 croupe ; 3 noue ; 4 les deux ; 5 pas un rectangle entre deux bouts d'équerre ; 6 le toit a son propre contour ; 7 la pente n'est pas d'au moins 1/2 po par pied plus faible que celle du toit (sauf pour un plateau) ; 8 il resterait moins de 8 po entre l'entrait et l'arbalétrier au plus haut ; 9 le plat de côté ou le plateau ne laissent pas de place à la pente, ou le plateau monte de moins de 1 po ; 10 aucune ferme ne tombe dans l'étendue ; 11 le toit est plat.
- **Murs.** Un mur de pignon arrêté à la hauteur du niveau fait une charnière sous la partie haute : `c_plafond` en donne le numéro. `c_sous_toit` mène ce mur d'un trait jusqu'au toit, comme sous tout pignon. Pour un mur intérieur, elle donne le profil qui touche le dessous du plafond en pente, s'il est le long du faîte ou en travers, tout entier dans l'étendue, et s'il ne lui faut pas plus de deux pentes ; ailleurs, la hauteur du niveau.
- **Mesures.** Dans `c_enveloppe`, le plafond est compté selon sa pente ; les cloisons d'aplomb et le haut des murs de pignon sont à part, dans `c_plafond`.
- **Avec un garage plus bas.** Sous le même toit, ni les fermes, ni le panneau, ni l'aire du plafond ne changent. À l'image, chaque logis reçoit sa part : ses pans suivent son propre contour, et la cloison d'aplomb tombe du côté haut de la limite, dans le logis où elle est, jamais deux fois. Un mur mitoyen qui s'arrête à la hauteur du niveau laisse la partie haute ouverte au-dessus de lui ; la page le dit.

## Deux pentes, et mansarde

Sous un toit à deux versants entre deux pignons, sur un rectangle, les pentes peuvent différer (`pentes.blood`). Un réglage vaut pour le toit principal ; un toit bas garde les siens.

Sous **deux pentes**, chaque versant a la sienne. Le faîte n'est plus au milieu : les deux égouts restant à la même hauteur, il tombe à `portée × s2 ÷ (s1 + s2)` du premier mur. Sous une **mansarde**, les deux versants sont pareils, et chacun se brise : une pente raide du mur au bris, puis celle des options jusqu'au faîte, qui reste au milieu.

- **Demande.** `[655360, 1, pente, 0, 0]` : deux pentes, celle du second versant, en pouces par pouce, de 0,08 à 4. Des deux murs d'égout, le premier dans l'ordre du contour garde la pente des options ; le second prend celle-ci. `[655360, 2, pente, bris, 0]` : une mansarde, la pente du bas de ses deux versants, et la distance de la face extérieure du mur au bris, à l'horizontale, en pouces. Un nombre absurde fait ignorer l'enregistrement. Sans demande, aucune pièce ne change.
- **Profil.** Tout se lit sur une ligne brisée, en travers du faîte : `Comble`, dans `Toit`, donne où elle casse, à quelle hauteur, et la pente de chaque pan. Deux pans qui se suivent se joignent dans leur bissectrice : le dessous des membrures ne tombe donc pas à l'aplomb du dessus. Les deux talons ont la même hauteur, celle du versant le plus raide.
- **Fermes.** Elles gardent leurs places et leur nombre, et se lisent toutes depuis le même égout. Entrait de niveau, un arbalétrier par pan, un poinçon sous le faîte, des montants aux 8 pi au plus, des diagonales qui montent vers lui. C'est un dessin : membrures, portée et attaches sont au fabricant et à son ingénieur.
- **Refus.** `c_pentes` en donne la raison, et la maison est alors celle du toit ordinaire, au bit près : 1 toit d'un seul versant ; 2 croupe ; 3 noue ; 4 les deux ; 5 pas un rectangle entre deux pignons ; 6 contre un bâtiment existant ; 7 les deux pentes sont pareilles ; 8 le faîte tomberait à moins de 2 pi d'un mur ; 9 un toit plat ; 10 le bas d'une mansarde n'est pas plus raide que son haut ; 11 son bris tomberait à moins de 2 pi du mur ou du faîte. Sous ces deux formes, `c_plafond` refuse un plafond en pente, raison 11 ; sous un toit plat, raison 12.
- **Murs.** Sous deux pentes, `c_sous_toit` mène un pignon d'un trait jusqu'à ce toit, sa pointe sous le faîte, comme ailleurs. Le dessus d'un mur n'a qu'une pointe : sous une mansarde, il y redonne la hauteur du niveau, et la ferme de pignon ferme le reste.
- **Mesures.** `c_enveloppe` donne l'aire des deux versants ensemble, selon leurs pentes ; `c_pentes`, celle de chaque pan. Chaque bris est une ligne de `c_toiture`, de sorte 3 ; ses longueurs ne la comptent pas : il est aussi long que le faîte. Les rives suivent toutes les pentes ; le `t0` et le `t1` d'une de ses lignes restent une hauteur divisée par la pente des options.

## Une pièce dans le toit

Sous le même genre de toit, les fermes peuvent laisser libre une pièce : deux **genoux**, deux rampants et un plafond plat (`grenier.blood`). Leur entrait, plus haut, porte un plancher. Un réglage vaut pour le toit principal.

- **Demande.** `[720896, 1, largeur, hauteur, entrait]` : la pièce d'un genou à l'autre ; la hauteur du plafond, du sous-plancher au dessous du bois ; la largeur du 2 × N de l'entrait. `[720896, 2, de, à, arbalétrier]` : l'étendue le long du faîte, comptée de la face extérieure du mur de l'ouest, ou du sud (`à` ≤ `de` : toute l'aile), puis la largeur du 2 × N de l'arbalétrier. `[720896, 3, largeur, hauteur, appui]` : une fenêtre au milieu du pignon de l'ouest, ou du sud ; `[720896, 4, …]` : de l'autre. Le premier enregistrement demande la pièce ; les autres sont facultatifs. Une mesure nulle est d'office : entrait de 9 1/4 po, arbalétrier de 7 1/4 po ; la première hauteur qui tienne parmi 8 pi, 7 1/2 pi et 7 pi 1 po, qui laisse 2,1 m une fois la pièce finie ; la plus grande largeur qui garde un genou de 4 pi, ou de 3 1/2 pi, 3 pi, 2 1/2 pi s'il resterait moins de 8 pi de large ; 16 pi de large au plus.
- **Fermes.** Mêmes versants, mêmes appuis, même talon et mêmes débords que la ferme plate. Un entrait, deux arbalétriers plus larges coupés de niveau sur lui, un poteau derrière chaque genou, un faux entrait de 5 1/2 po au plafond, un poinçon, une diagonale là où un panneau serait trop long. C'est un dessin : sections, membrures, attaches et charges du plancher sont au fabricant et à son ingénieur.
- **Étendue.** Les fermes régulières dont l'axe tombe entre les deux distances sont des fermes de grenier ; les autres restent plates. La pièce va jusqu'au pignon s'il n'y a plus de ferme plate devant lui ; sinon elle finit à la face de sa dernière ferme.
- **Plancher et murs de bout.** Des feuilles de 4 × 8 en travers des fermes, leurs bouts sur elles ; un blocage de toute la hauteur de l'entrait sous chaque genou, d'une ferme à l'autre ; contre un pignon, une solive sur le mur. Un mur de bout non porteur, épais comme les murs du contour, ferme chaque bout : lisse, poteaux à l'entraxe coupés sous les rampants, sablière d'un rang. Contre un pignon qui monte d'un trait jusqu'au toit, il n'y en a pas. Les genoux sont les poteaux des fermes. Ces pièces portent les numéros 1024 (mur de l'ouest, ou du sud), 1025 (l'autre) et `0xffff0004` (plancher) ; leurs rangs suivent ceux des fermes, à l'étape du toit.
- **Fenêtres.** Percées au milieu d'un pignon qui a sa ferme : dans le panneau, dans la ferme de pignon, dont les montants se coupent autour d'un cadre, et dans le mur de bout. Celle qui ne laisse pas la place de son linteau sous la sablière, ou dont le pignon monte d'un trait, n'est pas bâtie ; `c_grenier` le dit, bout par bout.
- **Refus.** `c_grenier` en donne la raison, et la maison est alors celle des fermes plates, au bit près : 1 à 6 comme `c_plafond` ; 7 le toit ne laisse pas 7 pi 1 po sous le plafond (la pente qu'il faudrait, par demi-douzièmes jusqu'à 24/12, est au rang 39) ; 8 la hauteur demandée est trop grande ; 9 la largeur est trop grande, ou de moins de 4 pi ; 10 moins de deux fermes dans l'étendue, ou moins de 6 pi entre les murs de bout ; 11 des fermes demandées aussi par un plafond en pente, qui les garde ; 12 les deux versants n'ont pas la même pente ; 13 le toit est plat.
- **Mesures.** `c_enveloppe` ne change pas : le plafond du dernier étage reste plat sous la pièce. Les surfaces de la pièce sont dans `c_grenier`.
- **Maison finie.** `c_finir` y pose ce qu'il pose aux étages : gypse des genoux, des rampants, du plafond et des bouts, plancher, plinthes et plafonniers, la pièce étant lue comme un plafond à plateau qui part de la hauteur des genoux. Le gypse est à 1 1/4 po sous le bois, d'équerre. La fenêtre d'un pignon se pose dans sa ferme, et son ébrasement traverse le mur de bout.

## Terrasses et galeries

Une plate-forme de bois traité, le long d'un côté du contour d'un niveau hors sol : galerie, terrasse ou balcon, seize au plus. L'outil dispose ; sections, attaches et profondeur des appuis restent à confirmer, et aucune charge n'est calculée. Le code est dans `terrasse.blood` : un seul calcul sert aux pièces de `c_batir` et aux mesures de `c_terrasses`. Sans terrasse, tout ce que rend le moteur reste le même, à l'octet près ; avec elles, les pièces de la maison ne changent pas.

Le premier nombre d'un enregistrement est `131072 + 16 × rang + r`, avec r de 0 à 4 ; les quatre autres sont `v[4r]` à `v[4r + 3]`.

| v | Contenu |
|---|---|
| 0 | numéro complet du mur du contour |
| 1, 2 | début le long du mur, depuis le départ du côté (peut être négatif) ; largeur |
| 3 | profondeur, de la face extérieure des poteaux du mur au bord des solives |
| 4 | dessus du platelage, sous le dessus du plancher du niveau (1 1/2 d'usage ; 0 ou négatif permis) |
| 5, 6, 7 | solives : hauteur réelle, entraxe, portée permise d'un appui à l'autre |
| 8 | porte-à-faux voulu au-delà de la dernière poutre (0 : la poutre est au bord) |
| 9, 10, 11 | poutre : hauteur réelle, nombre de plis, écart permis entre les appuis, d'axe en axe |
| 12 | appuis : 0 pieux vissés, 1 piliers de béton de 10 po |
| 13 | 0 lambourde, 1 autoportante |
| 14 | hauteur du garde-corps (0 : aucun) |
| 15 | escalier : 0 aucun, 1 devant, 2 du côté du départ du mur, 3 de l'autre côté |
| 16, 17 | place et largeur de l'escalier. Devant, la place se mesure du début demandé (`v[1]`) ; sur un côté, de la face des poteaux du mur vers le dehors |
| 18, 19 | giron ; nombre de contremarches (0 : au calcul) |

- **Données absurdes.** Mur inexistant, ou qui est un bâtiment existant ; moins de 2 pi de large ou de profond ; moins d'un pied devant son mur ; nombre hors de toute mesure ; porte-à-faux qui ne laisse pas de place à la poutre : la terrasse n'est pas bâtie, et le signe 1 le dit. Un escalier impossible (signe 16384) n'empêche pas la terrasse.
- **Côté maison.** La lambourde se colle au panneau du mur. Elle peut dépasser le bout du mur de 16 po ; au-delà, un bout de poutre sur deux appuis la remplace. Autoportante, la terrasse laisse 2 po au revêtement, et sa première ligne de poutre est à 12 po du mur. Dans un angle rentrant, la charpente s'arrête à 2 po du mur voisin.
- **Solives.** L'entraxe se mesure du départ ; la dernière travée n'est jamais plus large. Les solives d'extrémité et la rive sont doublées là où un garde-corps s'y boulonne. Le nombre de lignes de poutre vient de la portée permise, à portées égales. Entretoises au droit des poutres, et aux 2 100 mm au plus (CNB 2020, 9.23.9.4. 4), écrit pour un plancher).
- **Poutres.** S'il y a 14 po ou plus entre la poutre et le terrain, elle est sur des poteaux 6 × 6 dont le pied est à 6 po du terrain (9.23.2.3. 2)) ; à 2 po ou plus, elle se pose sur la tête de ses appuis ; plus bas, elle remonte dans le plan des solives, qui s'y accrochent, et le porte-à-faux demandé tombe (signe 8). Les appuis sont à écarts égaux ; les joints d'un pli tombent sur un appui et changent d'appui d'un pli à l'autre. Une poutre au bord recule de ce qu'il faut pour que son poteau n'en sorte pas et que les solives y aient 38 mm d'appui (9.23.9.1. 1)).
- **Platelage.** Des 5/4 × 6 à 2 po du mur, avec un jeu de 1/8 à 1/4 po ; si aucun jeu ne tombe juste, la première planche, ou les deux premières, est refendue. Il déborde de 1 po, sauf le long d'un mur voisin ou d'une autre terrasse. Les joints tombent sur une solive et changent de solive d'un rang à l'autre.
- **Garde-corps.** Sur tout bord à plus de 5 1/2 po d'un mur et à plus de 3 7/8 po d'une terrasse voisine, de niveau ou plus haute. Poteaux 4 × 4 boulonnés à la face de la rive, aux 6 pi au plus, entre lesquels les planches sont entaillées ; lisses 2 × 4, main courante 2 × 6 à plat, barreaux 2 × 2 à 3 7/8 po de jour au plus (9.8.8.5. 1)) ; le dessus de la lisse basse est à 140 mm du platelage (9.8.8.6.).
- **Escalier.** Contremarches de 7 1/2 po au plus et giron de 10 1/2 po, sauf s'ils sont saisis ; une planche d'arrivée de niveau avec le platelage. Limons 2 × 12 aux 16 po au plus, trois au moins au-delà de 3 pi ; marches de deux planches ; dalle de 4 po au pied. Un garde-corps de chaque côté si la terrasse en a un et si la dénivellation passe 600 mm (9.8.8.1. 1)), de la même hauteur au-dessus du nez des marches ; au-delà de trois contremarches, une main courante 2 × 2 à 35 po, sur des supports (9.8.7.1. 3), 9.8.7.4. 2)). Une seule contremarche n'a ni limon ni marche.
- **Terrain.** Plat, à `infos[3]`. Seuls les pieux, les piliers et la dalle y entrent ; ce qu'une terrasse trop basse y met d'autre est bâti tel quel, et signalé. Sous terre, l'image montre un pied de long : la profondeur des appuis, hors gel, n'est donnée nulle part.
- **Ce qui la gêne.** Rien n'est corrigé : deux terrasses qui se croisent, un poteau dans le toit d'un garage, une plate-forme devant une fenêtre restent tels que demandés, et leurs signes le disent.

`c_terrasses` rend, pour chaque rang présent dans `options`, 72 nombres, puis 14 par élément ; les 72 premiers seulement si la terrasse n'est pas bâtie, et alors les rangs 0, 1, 2 et 4 seuls comptent. Tout est en pouces ; x et y sont ceux du contour, et les altitudes partent du plancher du rez-de-chaussée. `s` se mesure le long du mur depuis le départ du côté, `d` vers le dehors depuis la face extérieure des poteaux.

| Rang | Contenu |
|---|---|
| 0, 1 | rang de la terrasse ; longueur du bloc : le suivant commence là |
| 2, 3, 4 | signes ; 1 si elle est bâtie ; numéro du mur |
| 5 à 8 | x, y du départ du côté ; direction du mur, ux, uy. Un point (s, d) est en x + ux × s + uy × d, y + uy × s - ux × d |
| 9, 10, 11 | début et fin réels le long du mur ; profondeur |
| 12 à 16 | altitudes : dessus du platelage, terrain, dessus et dessous des solives, dessous des poutres |
| 17 | hauteur du platelage au-dessus du terrain |
| 18 | poutres : 0 sur des poteaux, 1 sur la tête des appuis, 2 dans le plan des solives |
| 19 | superficie, en pouces carrés |
| 20, 21 | étriers simples ; étriers pour une solive double |
| 22, 23 | rangs de planches ; jeu entre eux |
| 24, 25, 26 | largeur du premier rang s'il est refendu (0 : entier) ; rangs refendus ; planches |
| 27 | appuis |
| 28 à 31 | garde-corps de la plate-forme : longueur ; puis, escalier compris, barreaux ; plus grand jour de la plate-forme ; poteaux, escalier compris |
| 32, 33, 34 | plus grande portée des solives ; plus grand écart entre deux appuis ; porte-à-faux |
| 35 | la lambourde touche : 1 la rive du plancher, 2 du béton, 3 autre chose ; 0 pour une terrasse autoportante |
| 36, 37 | 1 pour des piliers de béton ; 1 si elle est autoportante |
| 38, 39 | dalle au pied de l'escalier : le long du bord, puis vers le dehors ; 0, 0 sans elle |
| 40 à 47 | x, y des quatre coins de la charpente : départ et fin côté maison, fin et départ côté vide |
| 48, 49 | étendue où l'escalier peut se placer, mesurée comme `v[16]` ; 0, 0 sans escalier demandé |
| 50 | hauteur du garde-corps |
| 51, 52, 53 | escalier : son bord (0 : aucun, ou impossible), sa place, sa largeur |
| 54 à 57 | contremarches ; hauteur de chacune ; giron ; profondeur d'une marche |
| 58 à 61 | limons ; marches ; longueur d'une planche de limon ; distance du bord au nez de la dernière marche |
| 62, 63 | 1 si l'escalier a ses garde-corps ; 1 s'il a sa main courante |
| 64 à 71 | x, y de ses quatre coins : les deux du haut, puis les deux du bas |

Un élément : sorte, s0, d0, s1, d1, x0, y0, x1, y1 (ses deux bouts, dans l'axe), altitude du bas, altitude du haut, longueur, n, m.

| Sorte | Un enregistrement par | n, m |
|---|---|---|
| 1 | longueur de lambourde | 0, 0 |
| 2 | longueur de rive, pli par pli | 0, 0 |
| 3 | solive, pli par pli et bout à bout | 1 pour une solive d'extrémité ; 0 |
| 4 | ligne de poutre | plis ; appuis |
| 5 | appui : altitudes du terrain et de sa tête ; longueur du poteau 6 × 6 qu'il porte, ou 0 | rang de sa ligne de poutre ; hauteur de sa tête au-dessus du terrain |
| 6 | tronçon de garde-corps de la plate-forme ; un poteau d'escalier seul est un tronçon de 3 1/2 po | barreaux ; poteaux |
| 7 | rang d'entretoises | 0, 0 |
| 8 | nez d'une marche | son rang, 0 pour la planche d'arrivée ; 0 |

Les signes s'additionnent :

| Signe | Sens |
|---|---|
| 1 | données absurdes : la terrasse n'est pas bâtie |
| 2 | dépasse un bout du mur |
| 4 | trop basse : une solive ou une poutre entre dans le terrain |
| 8 | porte-à-faux impossible : la poutre est dans le plan des solives |
| 16 | porte-à-faux de plus du quart de la portée : à calculer |
| 32 | lambourde mal prise : moins de 5 po de haut contre la rive du plancher ou le béton |
| 64, 128, 256 | croise la maison ou un bâtiment existant ; un toit ; une autre terrasse |
| 512 | sa charpente passe devant une porte ou une fenêtre |
| 1024 | une fenêtre du sous-sol est dessous |
| 2048 | aucune porte de son niveau n'y donne |
| 4096, 8192 | garde-corps exigé et absent : platelage à plus de 600 mm du terrain (9.8.8.1. 1)) ; garde-corps trop bas : moins de 42 po, ou de 36 po si le platelage est à 1 800 mm au plus (9.8.8.3.) |
| 16384 | escalier demandé, mais pas bâti : hors de son bord, contre un mur, ou nombres absurdes |
| 32768, 65536 | contremarches hors de 125 à 200 mm ; giron hors de 255 à 355 mm (tableaux 9.8.4.1. et 9.8.4.2.) |
| 131072 | volée de plus de 3,7 m de haut : il faut un palier (9.8.3.3. 1)) |
| 262144 | escalier de moins de 860 mm de large (9.8.2.1. 4)) |
| 524288 | poutre moins haute que les solives qui s'y accrochent |

512, 1024 et 2048 demandent `baies`, le tableau de `c_batir` ; sans lui, ils ne sortent pas.

| Genre | Pièce | `nominal` |
|---|---|---|
| 50, 51, 52, 53 | `Lambourde`, `SoliveTerrasse`, `RiveTerrasse`, `EntretoiseTerrasse` | largeur du 2 × |
| 54 | `PoutreTerrasse` : un pli | largeur du 2 × |
| 55 | `PoteauTerrasse`, 6 × 6 | 6 |
| 56 | `Pieu` : le fût, puis sa plaque | 3 ; 0 |
| 57 | `Pilier` de béton | 10 |
| 58 | `Platelage`, 5/4 × 6 | 6 |
| 59, 60 | `PoteauGarde` 4 × 4, `LisseGarde` 2 × 4 | 4 |
| 61 | `MainCourante` : 2 × 6 à plat sur la plate-forme ; 2 × 2 dans l'escalier | 6 ; 2 |
| 62 | `Barreau` 2 × 2 | 2 |
| 63 | `LimonTerrasse` : une planche 2 × 12, puis les dents taillées dans la même | 12 ; 0 |
| 64 | `MarcheTerrasse` | 6, 8 ou 10 |
| 65 | `DalleAuPied` | 4 |
| 66 | `Quincaillerie` : supports de la main courante | 0 |

Une pièce dont `nominal` est 0 ne compte pas : `c_bois` et `c_achat_bois` la passent, comme `c_metre`, `c_achat` et `c_poteaux` passent toutes celles des terrasses. Un pieu, un pilier et une dalle sont dans `c_bois`, pas dans la commande de bois.

## Lucarnes

Trois murs bas dressés sur le revêtement du toit, un petit toit à pignon ou d'un seul versant, une fenêtre : seize au plus, chacune sur un seul versant, au-dessus d'un mur du contour. Rien n'est découpé dessous : les fermes et les panneaux de la maison restent où ils sont. Le code est dans `lucarne.blood` : un seul calcul sert aux pièces de `c_batir`, à la maison finie et aux mesures de `c_lucarnes`. Sans lucarne, tout ce que rend le moteur reste le même, à l'octet près ; avec elles, les pièces de la maison ne changent pas. L'outil dispose : sections, attaches, poids et neige qui s'amasse autour restent à confirmer, et aucune charge n'est calculée.

Le premier nombre d'un enregistrement est `524288 + 16 × rang + r`, avec r de 0 à 3 ; les quatre autres sont `v[4r]` à `v[4r + 3]`.

| v | Contenu |
|---|---|
| 0 | numéro complet du mur du contour |
| 1, 2 | début le long du mur, depuis le départ du côté (peut être négatif) ; largeur, hors tout des poteaux, de 24 à 480 |
| 3 | recul, à l'horizontale, de la face extérieure des poteaux du mur à celle des poteaux de la lucarne |
| 4 | hauteur de sa face, du revêtement du toit au dessus des sablières, de 12 à 240 |
| 5, 6 | pente de son toit, en pouces par pouce, de 0,05 à 2 ; 0 à pignon, 1 d'un seul versant |
| 7 | débord à ses égouts, à l'horizontale, 36 au plus |
| 8, 9 | ouverture brute de sa fenêtre : largeur, hauteur (0 : aucune) |
| 10, 11 | largeur nominale des linteaux, des chevrons |
| 12 | débord en rive, 36 au plus ; moins de 4 : aucun |
| 13 | entraxe des poteaux et des chevrons, de 8 à 32 |
| 14, 15 | 0 |

- **Versant.** Celui dont l'égout suit le mur, au plus près du milieu de la lucarne. Sa pente est la sienne, sous deux pentes aussi. Un toit d'un seul versant, un toit plat et une mansarde n'en portent pas.
- **Place.** Débords compris, elle reste à 6 po du faîte, des arêtiers, des noues, des rives de pignon, des murs et de ses voisines, mesurés à l'horizontale et d'équerre. De deux lucarnes trop proches, la seconde cède. Au coin d'un angle rentrant, la noue n'est regardée qu'au droit de la lucarne : une face presque au ras du mur peut s'en approcher à moins de 6 po. Sur un toit bas, elle peut passer sous l'avant-toit de l'étage, jamais y entrer. Rien n'est corrigé : celle qui ne tient pas n'est pas bâtie, et ses signes disent pourquoi.
- **Face.** Une lisse en travers, à plat sur le toit (un 2 × 6 passé 5 1/2 po par pied, pour porter toute la coupe en biais des poteaux) ; des poteaux 2 × 4 à l'entraxe, mesuré de son coin gauche vu du dehors ; une sablière double. La fenêtre est au milieu, sa tête sous la sablière et deux linteaux, entre deux huisseries et deux poteaux de pleine hauteur ; tout près du coin, le poteau du coin en tient lieu.
- **Joues.** Une lisse le long de la pente, des poteaux coupés en biais tant qu'il leur reste 4 1/2 po, une sablière double de niveau qui finit en sifflet sur la lisse ; sous un seul versant, une sablière simple qui suit les chevrons.
- **Toit à pignon.** Des chevrons opposés deux à deux sur une planche de faîte, entaillés sur les sablières ; un entrait cloué devant chaque paire, sauf la première, que la sablière de la face retient ; une planche de noue de chaque côté, à plat sur le toit ; les chevrons raccourcis qui s'y appuient ; des poteaux dans le pignon ; des chevrons de rive portés par la planche de faîte et par le panneau.
- **Un seul versant.** Des chevrons de la face jusqu'à un 2 × 8 à plat sur le toit, où ils finissent en sifflet. Il faut que sa pente soit plus faible que celle du toit d'au moins 1/2 po par pied.
- **Longueurs.** Une lisse, une sablière ou une planche de plus de 16 pi se fait en bouts joints sur un poteau ; un chevron, ou la sablière en pente d'une joue, reste d'un seul morceau, que `c_achat_bois` compte avec les pièces plus longues.
- **Panneaux.** 7/16 po aux murs, feuilles debout de 4 pi à partir du coin gauche de la face et du devant des joues ; 5/8 po au toit, en travers des chevrons. Chaque joint tombe sur un chevron : à un débord, la première feuille est donc coupée, et d'un rang à l'autre les joints se décalent. Un morceau a au moins trois chevrons sous lui ; contre la noue, le reste peut n'avoir qu'une demi-portée, cloué sur ses trois côtés. Une joue se fait par bandes de 4 pi d'un seul tenant, même passé 8 pi de haut : la page les recoupe dans ses feuilles.
- **Maison finie.** `c_finir` y pose bardeaux, faîtage, corniches, revêtement, moulures, solins et fenêtre, aux rideaux tirés : elle ne donne sur aucune pièce.

`c_lucarnes` rend 72 nombres pour chaque rang présent dans `options`, bâtie ou non. Avec l'un des signes 1, 2, 4, 512 ou 8192, elle n'a ni place ni mesures : les rangs 0 à 4 et 13 comptent seuls. Tout est en pouces ; x et y sont ceux du contour, et les altitudes partent du plancher du rez-de-chaussée.

| Rang | Contenu |
|---|---|
| 0, 1 | rang de la lucarne ; longueur du bloc, 72 : la suivante commence là |
| 2, 3, 4 | signes ; 1 si elle est bâtie ; numéro du mur |
| 5 à 12 | début le long du mur ; largeur ; recul ; hauteur ; pente ; 1 si d'un seul versant ; débords à l'égout, en rive |
| 13 | pente du versant qui la porte |
| 14 à 17 | fenêtre : largeur, hauteur, distance du coin gauche, hauteur de l'appui au-dessus du toit ; des zéros si elle n'y est pas |
| 18 à 22 | largeurs nominales : linteaux ; chevrons ; planche de faîte (0 d'un seul versant) ; planches de noue, ou pièce du fond ; lisse de la face |
| 23 | entraxe |
| 24 à 27 | altitudes : revêtement du toit au droit de la face ; dessus des sablières ; plus haut point des chevrons ; plancher du niveau |
| 28, 29 | longueur d'une joue, à l'horizontale, puis le long de la pente |
| 30 | de la face à sa pointe du fond, à l'horizontale |
| 31, 32 | longueurs du faîte et d'une noue ; 0, 0 d'un seul versant |
| 33, 34 | longueurs de ses égouts, de ses rives, en tout |
| 35, 36 | aire de son toit, dans sa pente ; aire qu'elle couvre du toit de la maison, dans la sienne |
| 37, 38, 39 | aire des panneaux de sa face, fenêtre déduite ; d'une joue ; de sa fenêtre |
| 40, 41, 42 | solin au pied de la face ; solin à gradins des deux joues ; ligne où le toit de la maison reprend derrière un seul versant (0 à pignon) |
| 43, 44 | étendue des départs où elle tiendrait avec ces mesures, sans compter ses voisines, les terrasses ni un étage ; 0, -1 s'il n'y en a pas |
| 45 | ce qu'il reste derrière elle, à l'horizontale ; négatif, ce qui dépasse |
| 46 | coins de son emprise, débords compris : 5 à pignon, 4 d'un seul versant |
| 47 à 56 | x, y de ces coins, à partir du coin gauche du devant, dans le sens antihoraire |
| 57 à 68 | x, y des deux coins de la face, des deux bouts des joues, de la pointe du fond, du milieu du bord de devant |
| 69, 70, 71 | chevrons ; chevrons raccourcis ; entraits |

Les signes s'additionnent ; tous empêchent de la bâtir, sauf 4096 :

| Signe | Sens |
|---|---|
| 1 | données absurdes, ou mur inexistant |
| 2 | aucun versant ne descend vers ce mur, ou il est à un bâtiment existant |
| 4 | toit d'un seul versant |
| 8, 16, 32, 64 | trop près du faîte ; d'un arêtier ; d'une noue ; de la rive d'un pignon |
| 128 | trop près d'un mur, ou dans l'avant-toit de l'étage |
| 256 | trop près d'une autre lucarne, de rang plus petit |
| 512 | un seul versant, trop peu différent de celui du toit |
| 1024 | croise une terrasse |
| 2048 | trop basse pour qu'on y cloue un poteau, ou un bout de lisse derrière la face |
| 4096 | la fenêtre n'entre pas dans la face : la lucarne est bâtie sans elle |
| 8192 | toit plat, ou mansarde |

Le numéro d'une pièce est `0xffff0400 + 4 × rang + partie` : 0 la face, 1 la joue de gauche, 2 celle de droite, 3 le toit. `s0`, `s1`, `z0`, `z1` la situent dans sa partie : pour la face, le long d'elle, puis en hauteur au-dessus du toit ; pour une joue, à l'horizontale depuis la face, puis en hauteur ; pour le toit, le long de la face, puis vers le faîte.

| Genre | Pièce | `nominal` |
|---|---|---|
| 67 | `LisseLucarne`, à plat sur le toit | 4 ou 6 |
| 68, 69, 70 | `PoteauLucarne`, `JambageLucarne`, `PetitPoteauLucarne` (sous l'appui et dans le pignon) | 4 |
| 71, 72, 73 | `LinteauLucarne` ; `AppuiLucarne` ; `SabliereLucarne` | largeur du 2 × ; 4 ; 4 |
| 74 | `FaitiereLucarne` | largeur du 2 × |
| 75, 76 | `ChevronLucarne`, dont le bout qui déborde est une pièce à part, de `nominal` 0 : il sort de la même planche ; `EmpannonLucarne`, chevron raccourci | largeur du 2 × |
| 77, 78 | `NoueLucarne` ; `ArriereLucarne`, la pièce du fond d'un seul versant | largeur du 2 × |
| 79, 80 | `EntraitLucarne` ; `BordureLucarne`, chevron de rive | 4 ; largeur du 2 × |
| 81, 82 | `MurLucarne`, `ToitLucarne` : panneaux, que `surface` mesure | 0 |

C'est du bois ordinaire, mais `c_metre`, `c_achat` et `c_poteaux` le passent : `c_bois` et `c_achat_bois` le donnent à part, lucarne par lucarne ou partie par partie, selon les numéros demandés.

## Tableaux passés au module

| Tableau | Contenu |
|---|---|
| `contour`, 2 par côté | x, y du départ de chaque côté, dans le sens antihoraire. Les contours propres se suivent dans l'ordre : niveaux 0, 1, 2, 3, puis toit principal |
| `pignons`, 1 par côté | le drapeau de chaque côté, dans la même disposition |
| `options`, 20 ou 28 nombres | poteau du rez-de-chaussée ; entraxe ; pente ; plancher du rez-de-chaussée (0 dalle, 1 ajourées, 2 en I) ; profondeur, entraxe et portée des poutrelles ; corniche aux égouts, aux pignons ; plancher des étages (1, 2) ; nombre de niveaux ; sens des poutrelles des niveaux 0, 1, 2 ; sous-sol (0, 1) ; hauteur, épaisseur du béton ; partie hors du sol ; poteaux du 2e, du 3e niveau |
| `options`, 20 à 27 | `[20..23]` nombre de côtés du contour des niveaux 0 à 3 (0 : celui du rez-de-chaussée ; `[20]` = 0 : tout ce que les autres ne prennent pas) ; `[24]` pente des toits bas (0 : celle du toit principal) ; `[25]` nombre de côtés du contour du toit principal (0 : celui du dernier niveau) ; `[26]` recul des fermes maîtresses de croupe, en pouces (0 : au calcul ; négatif : croupes et noues en chevrons) ; `[27]` épaisseur des murs du contour hors sol : 3,5 pour des 2 × 4, 0 ou tout autre nombre pour des 2 × 6 |
| `options`, à partir de 28 | cinq nombres par mur à hauteur propre : numéro complet du mur, hauteur au départ, à l'arrivée, place de la pointe (0 : il n'y en a pas), hauteur de la pointe. Le départ est celui du côté dans le contour, ou celui du mur intérieur. La dernière saisie valable d'un mur l'emporte |
| `baies`, 5 par ouverture | mur (numéro complet), début, fin, hauteur de l'appui (0 pour une porte), dessous du linteau (0 : à la hauteur d'usage) |
| `options`, à partir de 28 | des enregistrements de cinq nombres, dans n'importe quel ordre, selon leur premier : un numéro de mur, pour sa hauteur propre (`hauteurs.blood`) ; 65536 + numéro de mur, pour une poutre dessinée : hauteur de la poutre ; écart permis entre deux colonnes, d'axe en axe (0 : des colonnes aux bouts seulement) ; colonne (0 tube d'acier de 3 po, 1 bois de 5 1/2 po, 2 des 2 × 6 assemblés) ; 0 ; 196608 + numéro de mur, pour ses joints saisis, et 197632, pour la longueur des sections (voir « Murs préfabriqués »). Ou 262144, pour l'ouverture centrale des poutrelles ajourées : sa largeur (0 : aucune ; 6 à 48 po, sinon 24), puis trois 0. Sans cet enregistrement, 24 po. Ou 262145, pour le recul de la charpente : plus de 0 et moins de 6 po, puis trois 0. Sans cet enregistrement, aucun |
| `options`, pour un garage plus bas | `327680`, abaissement, 0, nombre de points du contour de la maison sans lui, 0 : voir « Garage plus bas que la maison ». Ce contour finit le tableau `contour`, et autant de zéros finissent `pignons` |
| `options`, pour les terrasses | cinq enregistrements par terrasse, de premier nombre 131072 + 16 × rang + r : voir « Terrasses et galeries » |
| `options`, pour les lucarnes | quatre enregistrements par lucarne, de premier nombre 524288 + 16 × rang + r : voir « Lucarnes » |
| `options`, pour un plafond en pente | un ou deux enregistrements de premier nombre 393216 : voir « Plafond en pente du dernier étage » |
| `options`, pour deux pentes ou une mansarde | un enregistrement de premier nombre 655360 : voir « Deux pentes, et mansarde » |
| `options`, pour un toit plat | deux enregistrements, 589824 et 589825 : voir « Toit plat du dernier étage » |
| `options`, pour une pièce dans le toit | un à quatre enregistrements de premier nombre 720896 : voir « Une pièce dans le toit » |
| `cloisons`, 7 par mur intérieur | x0, y0, x1, y1, dans l'axe ; profondeur des poteaux, ou largeur de la poutre ; 0 cloison, 1 mur porteur, 2 poutre sur colonnes ; niveau |
| `escaliers`, 11 par escalier, autant qu'on veut par niveau et dans n'importe quel ordre | niveau de départ, x, y, sens (0 est, 1 nord, 2 ouest, 3 sud), forme (0 droit, 1 quart tournant, 2 demi-tour), 1 si la largeur va à gauche, largeur, giron, contremarches et contremarches avant le palier (0 : au calcul), espace entre les volées |

Deux sortes de fonctions reçoivent un contour :

- celles de toute la maison, qui veulent tous les contours bout à bout : `c_proposer_pignons`, `c_pignons_possibles`, `c_batir`, `c_charges`, `c_toits`, `c_toiture`, `c_disposition`, `c_fermes`, `c_enveloppe`, `c_plafond`, `c_pentes`, `c_toit_plat`, `c_grenier`, `c_terrasses`, `c_lucarnes` ;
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
| `infos`, 90 ou 97 nombres, ou plus | largeur, profondeur, faîte, terrain, cote du sous-sol, plus grand débord ; 6 par niveau (plancher, lampe x et y, cœur x, y et dégagement) ; début et fin des 30 étapes. Avec 97 places : début et fin de la pose des terrasses, leur boîte (x0, y0, x1, y1) et leur dessus, des zéros sans terrasse. `c_vue` la garde dans le cadre ; avec 90 places, c'est le débord qui grandit. Au-delà de 97, si le tableau a la place : nombre de joints des murs préfabriqués, puis mur et place de chacun |
| `c_toits(contour, pignons, options, sortie)` | rend le nombre de toits, les bas d'abord, le principal en dernier. Pour chacun : niveau, nombre de côtés, 0, 0 ; puis par côté : x, y, numéro, sorte |
| `c_toiture(contour, pignons, options, toit, sortie, longueurs)` | les lignes d'un toit, le nombre en retour ; `longueurs` : faîtes, arêtiers, noues, égouts, rives, solins, en pieds |
| `c_disposition(contour, pignons, options, sortie)` | toutes les fermes, toit par toit, 20 nombres chacune (voir plus bas) ; rend leur nombre, même s'il dépasse la place |
| `c_fermes(contour, pignons, options, sortie)` | les fermes régulières et de pignon seulement ; 7 nombres par ferme : portée, 1 si pignon, 2 si elle suit un plafond en pente ou 3 pour une ferme de grenier, numéro du toit, puis x0, y0, x1, y1, à la face extérieure des appuis |
| `c_plafond(contour, pignons, options, sortie)` | 28 nombres sur le plafond en pente (voir plus bas) ; rend 1 s'il est bâti, 0 sinon |
| `c_pentes(contour, pignons, options, sortie)` | 32 nombres sur le profil du toit principal (voir plus bas) ; rend 1 si ses pentes diffèrent, 0 sinon |
| `c_toit_plat(contour, pignons, cloisons, options, sortie, nombres)` | seize nombres sur le toit plat (voir plus bas), puis ses poutrelles et les appuis à prévoir, trois nombres chacun, comme `c_poutrelles` ; `nombres` : combien de chaque. Rend 0 si le toit principal n'est pas plat |
| `c_grenier(contour, pignons, options, sortie)` | 48 nombres sur la pièce du toit (voir plus bas) ; rend 1 si elle est bâtie, 0 sinon |
| `c_enveloppe(contour, pignons, baies, options, sortie)` | rend le nombre de toits. 10 nombres pour chacun des 4 niveaux, puis 12 par toit, à partir de 40 |
| … par niveau | pourtours extérieur et intérieur (pi) ; aire hors tout, aire entre les murs, ouvertures, béton d'une face (pi²) ; béton des murs (pi³) ; aire en porte-à-faux au-delà du niveau du dessous (pi²) ; pourtours extérieur et intérieur des murs à bâtir (pi) |
| … pour un garage plus bas | après les toits, six nombres : pourtours extérieur et intérieur de ses murs à bâtir (pi) ; aire au nu de ses murs, aire entre eux (pi²) ; longueur de sa limite avec la maison (pi) ; aire de sa dalle telle que coulée, recul de la charpente compris (pi²) |
| `c_garage(contour, pignons, cloisons, options, sortie)` | quatre nombres par mur du rez-de-chaussée, ou partie de mur, qui pose sur la dalle d'un garage plus bas : numéro, début, fin, abaissement. Rend leur nombre, même s'il dépasse la place |
| … par toit | niveau ; aire en pente avec ses avant-toits, soffite, triangles de pignon et murs rampants, plafond entre les murs, selon sa pente sous des fermes en ciseaux, cathédrales ou à plateau (pi²) ; faîtes, arêtiers, noues, égouts, rives, solins (pi) ; aire en pente dont la charpente est en chevrons (pi²), 0 quand tout est en fermes |
| `c_sous_toit(contour, pignons, cloisons, options, niveau, sortie)` | cinq nombres par mur du niveau, le contour puis l'intérieur, disposés comme les hauteurs des `options` : le profil qui monte juste sous la charpente du toit. Mur de pignon : le dessus de la ferme de pignon, abaissée sous les traverses de rive. Bout d'appentis : le dessous du chevron. Toit d'un seul versant : le profil que le mur prend de lui-même ; pour un mur intérieur, comme sous un appentis, celui qui touche le dessous des chevrons. Mur intérieur sous un plafond en pente : celui qui touche les entraits. Ailleurs, la hauteur du niveau. Rend le nombre de murs |
| `c_elevation(pieces, mur, sortie)` | les pièces d'un mur vu de l'extérieur, neuf nombres chacune : genre, place au bout gauche et au bout droit, pied et tête au bout gauche, retrait, longueur de coupe, pied et tête au bout droit. Avec le numéro d'une terrasse, ses pièces vues de devant ; le retrait est alors leur distance au mur |
| `c_poteaux(pieces, de, a, sortie)` | les poteaux à part des murs de `de` à `a` exclu, trois nombres par groupe : largeur nominale, longueur, nombre ; du plus long au plus court |
| `c_achat(pieces, nominal, partie, de, a, sortie)` | les 2 × `nominal` à acheter en 8, 10, 12, 14 et 16 pi, puis le nombre de pièces trop longues. Parties : 0 murs, 1 toit, 2 lisse d'assise, 3 escalier, 4 poteaux à part |
| `c_terrasses(contour, pignons, options, sortie, baies)` | les terrasses que `c_batir` bâtit, et ce qui les gêne (voir plus haut) ; rend combien de nombres il faut, même s'ils dépassent la place |
| `c_lucarnes(contour, pignons, options, sortie)` | les lucarnes demandées, bâties ou non, et ce qui empêche les autres de tenir (voir plus haut) ; rend combien de nombres il faut, même s'ils dépassent la place |
| `c_bois(pieces, de, a, sortie)` | le bois et les appuis des terrasses, ou le bois des lucarnes, cinq nombres par groupe de pièces pareilles : genre, épaisseur et largeur nominales (1,25 pour un 5/4 ; 0 et le diamètre pour un pieu ou un pilier ; 0 et l'épaisseur pour une dalle), longueur de coupe au seizième, nombre. Par genre, puis des plus longues aux plus courtes |
| `c_achat_bois(pieces, de, a, sortie)` | ce bois dans les longueurs du commerce, dix nombres par section : épaisseur et largeur nominales, pieds linéaires, PMP, pièces de 8, 10, 12, 14 et 16 pi, pièces plus longues. Les 2 × 2 se prennent en 8 pi |
| `c_poutrelles(contour, cloisons, escaliers, options, niveau, sortie, nombres)` | le plancher d'un niveau : les poutrelles, puis les appuis à prévoir, trois nombres chacun (place en travers, départ, arrivée) ; les chevêtres, quatre nombres chacun. `nombres` reçoit combien il y en a. S'il a quatre places : ensuite, pour chaque poutrelle, le milieu de son ouverture pour les conduits, mesuré comme son départ, ou -1 |
| `c_escalier(escalier, options, sortie)` | 46 nombres, décrits dans `exports.blood` |

Une ferme de `c_disposition`, en pouces :

| Rang | Contenu |
|---|---|
| 0 | numéro du toit dans `c_toits` |
| 1 | sorte : 0 régulière, 1 de pignon, 2 tronquée, 3 maîtresse de croupe, 4 maîtresse de jonction, 5 empannon, 6 empannon faîtier, 7 ferme de noue, 9 en ciseaux, 10 cathédrale, 11 à plateau, 12 de grenier (8 est à la page, pour ses demi-fermes) |
| 2 | plis : 2 pour une ferme maîtresse, 1 ailleurs |
| 3 | portée le long de la ferme, entre les faces extérieures des appuis ; pour un empannon, longueur de l'entrait ; pour une maîtresse entre deux ailes décalées, entrait prolongé compris |
| 4 | hauteur hors tout, du dessous de l'entrait au plus haut point |
| 5 | longueur du plat, 0 s'il n'y en a pas |
| 6, 7 | hauteur au talon, au départ et à l'arrivée ; pour un empannon, l'arrivée est sa pleine hauteur. Un bout accroché à la face du fond d'une maîtresse a un talon plus haut ; un entrait prolongé, 3 1/2 po |
| 8 | pente le long de la ferme, en pouces par pouce (divisée par √2 pour l'empannon faîtier) ; sous deux pentes, celle du départ ; sous une mansarde, celle du bas |
| 9, 10 | débord au départ et à l'arrivée, le long de la ferme |
| 11 à 14 | x0, y0, x1, y1, dans l'axe de la ferme, tous plis compris |
| 15, 16 | appui au départ et à l'arrivée : -1 un mur ; -2 le versant d'autres fermes ; 0 et plus, le rang, dans ce tableau, de la ferme qui porte ce bout |
| 17 | modèle : le même nombre pour deux fermes identiques, miroir compris, dans toute la maison |
| 18 | distance du départ au début du plat, ou au faîte ; pour un empannon, longueur de la membrure du haut |
| 19 | hauteur du dessous de la ferme au-dessus de la sablière, pour une ferme de noue ; pente du plafond, en pouces par pouce, pour les sortes 9 à 11 ; largeur de la pièce pour la sorte 12 ; pour les sortes 0 et 1, celle de l'autre côté du faîte sous deux pentes, et celle du haut sous une mansarde ; 0 sinon |

Le porteur d'un empannon de coin est l'empannon faîtier (sorte 6), auquel se cloue sa membrure du haut, coupée à 45° ; s'il vient du mur d'about, son entrait continue jusqu'à la ferme maîtresse : sa portée est alors plus longue que sa membrure du haut. Une ferme porteuse vient toujours avant celles qu'elle porte. La ferme régulière qui tombe au bout du faîte a sa pointe rasée de 3/4 po d'avancée à la pose : elle garde le modèle des autres. Un pignon sous un débord est abaissé de l'épaisseur des traverses de rive : sa hauteur et ses talons en tiennent compte.

Au métré, chaque ferme compte pour une unité, empannons compris, et une ferme à deux plis pour une seule. Les fermes de `c_batir` portent le genre `Ferme` ; les membrures d'une même ferme ont le même `rang`.

Ce que rend `c_pentes`, en pouces et en pieds carrés. Une distance « en travers » part de la face extérieure du premier mur d'égout :

| Rang | Contenu |
|---|---|
| 0, 1, 2 | raison du refus, 0 s'il n'y en a pas ; forme bâtie, 0 si le toit reste ordinaire ; forme demandée |
| 3, 4 | rang, dans le contour de son niveau, du mur d'égout d'où part le profil, et de celui d'en face. Avec eux et jusqu'au rang 10, des zéros quand la portée n'est pas connue ; ils sont donnés aussi pour les refus 7, 8, 10 et 11 |
| 5, 6 | longueur de ce mur ; portée des fermes |
| 7 à 10 | x, y de son départ ; sa direction |
| 11 | hauteur de l'égout au-dessus de la sablière, à l'aplomb du mur |
| 12, 13 | nombre de pans ; combien avant le faîte |
| 14 à 18 | où chaque pan commence, en travers ; le dernier nombre est la portée |
| 19 à 23 | la hauteur du toit à ces endroits, au-dessus de l'égout |
| 24 à 27 | la pente de chaque pan, en pouces par pouce, négative passé le faîte |
| 28 à 31 | l'aire de chaque pan, avant-toits compris |

Ce que rend `c_plafond`, en pouces et en pieds carrés :

| Rang | Contenu |
|---|---|
| 0, 1 | raison du refus, 0 s'il n'y en a pas ; forme bâtie, 0 si le plafond reste plat |
| 2 | pente du plafond, en pouces par pouce |
| 3, 4 | étendue réelle, depuis le bout de l'ouest, ou du sud |
| 5, 6 | longueur de l'aile ; portée hors tout |
| 7, 8 | en travers, de la face extérieure du mur : où la pente commence, où elle finit |
| 9, 10 | hauteur d'un plafond plat ; hauteur du dessous de l'entrait au milieu, comptées du plancher du dernier étage |
| 11 | hauteur de la ferme au milieu, entre le dessous de son entrait et sa pointe |
| 12, 13 | fermes en pente ; fermes régulières restées plates |
| 14, 15 | entre les murs, aire de l'étendue en plan, puis aire du plafond selon sa pente |
| 16, 17 | cloisons d'aplomb (0 à 2) ; aire d'une de ces cloisons, ou de ce qui dépasse un mur de pignon |
| 18 | murs de pignon arrêtés à la hauteur du niveau sous la partie haute |
| 19 à 22 | un coin de l'étendue, sur la face de l'égout (x, y), et la direction du faîte (ux, uy) : l'intérieur est vers (-uy, ux) |
| 23 | longueur de l'étendue |
| 24, 25 | rang de ces murs de pignon dans le contour du niveau, -1 s'il n'y en a pas |
| 26, 27 | forme demandée ; pente du toit |

Ce que rend `c_toit_plat` avant ses poutrelles, en pieds, en pieds carrés, et en pouces à partir du rang 6. Les cotes se comptent du plancher du dernier étage :

| Rang | Contenu |
|---|---|
| 0, 1 | aire du pontage ; aire de niveau de la membrane, entre les parapets |
| 2, 3 | longueur du couronnement, au nu des poteaux ; longueur du relevé, au pied du parapet |
| 4 | longueur de ce qui bute contre un mur existant |
| 5 | aire entre les murs du dernier étage, sous la charpente |
| 6 | parapet, du dessus du pontage au sien |
| 7, 8, 9, 10 | dessus de la sablière ; dessus de la charpente ; dessus du pontage ; dessus du parapet |
| 11 | la plus longue poutrelle |
| 12, 13, 14, 15 | hauteur, entraxe, sens et portée permise de la charpente |

Dans `c_toits`, le numéro d'un côté est son rang dans le contour de son niveau, ou dans celui du toit principal s'il a le sien ; `1000 + n` désigne le mur `n` de l'étage. La sorte est 0 pour un versant, 1 pour un pignon ou un mur rampant réellement retenu, 2 contre un mur, 3 pour le haut d'un toit d'un seul versant, 4 pour le bord d'un toit plat. Un côté qui devrait buter contre un mur (numéro de 1000 et plus, ou drapeau 2) et dont la sorte est 0 signale un toit que le moteur n'a pas su adosser : il l'a fait en croupes, qui traversent l'étage, et la page doit le dire.

Ce que rend `c_grenier`, en pouces et en pieds carrés. Ce qui va par bout commence par l'ouest, ou le sud :

| Rang | Contenu |
|---|---|
| 0, 1 | raison du refus, 0 s'il n'y en a pas ; 1 si la pièce est demandée |
| 2, 3 | fermes de grenier ; fermes régulières restées plates |
| 4, 5 | largeur de la pièce ; hauteur de son plafond, du sous-plancher au dessous du bois |
| 6, 7 | hauteur des genoux ; largeur du plafond plat |
| 8, 9 | ce que couvre un rampant en plan ; sa longueur dans la pente |
| 10, 11 | hauteur de l'entrait ; hauteur de l'arbalétrier, d'équerre |
| 12, 13 | dessous des fermes ; dessus du sous-plancher de la pièce, comptés du plancher du niveau |
| 14, 15 | portée hors tout ; longueur de l'aile |
| 16, 17 | départ et fin du plancher, depuis le bout de l'ouest, ou du sud |
| 18 | longueur de la pièce entre ses deux bouts |
| 19 à 24 | aires : plancher ; pièce, entre ses murs ; les deux genoux ; les deux rampants ; plafond plat ; un mur de bout, fenêtre comprise |
| 25, 26 | sorte de chaque bout : 0 pignon avec sa ferme, 1 pignon d'un trait, 2 mur dans l'aile |
| 27, 28 | rang du mur de ce pignon dans le contour du niveau, -1 dans l'aile |
| 29 à 34 | fenêtre bâtie à chaque bout : largeur, hauteur, appui |
| 35, 36 | 1 si la fenêtre demandée à ce bout n'y tient pas |
| 37, 38 | la plus grande hauteur de plafond ; la plus grande largeur, à cette hauteur d'entrait |
| 39 | faute de place, la pente qu'il faudrait, en pouces par pouce ; 0 s'il n'y en a pas |
| 40 à 43 | un coin du plancher, ramené sur la face de l'égout (x, y), et la direction du faîte (ux, uy) : l'intérieur est vers (-uy, ux) |
| 44, 45 | en travers, de la face extérieure du mur : la face du genou ; là où le plafond devient plat |
| 46, 47 | hauteur hors tout de la ferme ; pente du toit |

Dans `c_toits`, le numéro d'un côté est son rang dans le contour de son niveau, ou dans celui du toit principal s'il a le sien ; `1000 + n` désigne le mur `n` de l'étage. La sorte est 0 pour un versant, 1 pour un pignon ou un mur rampant réellement retenu, 2 contre un mur, 3 pour le haut d'un toit d'un seul versant. Un côté qui devrait buter contre un mur (numéro de 1000 et plus, ou drapeau 2) et dont la sorte est 0 signale un toit que le moteur n'a pas su adosser : il l'a fait en croupes, qui traversent l'étage, et la page doit le dire.

Les pièces d'une dalle de rez-de-chaussée et celles d'un plancher portent le même numéro : `c_metre` les distingue par genre. `essais/moteur/etages.mjs` contient des appels tout faits, `essais/moteur/niveaux.mjs` la lecture de `c_toits`, `c_fermes` et `c_enveloppe`, et `essais/moteur/fermes.mjs` celle de `c_disposition`.

## L'image

Chaque point est suivi de l'œil vers la lumière. Les lignes sont réparties par groupes de huit entre les bandes, une par ouvrier (`c_lignes`).

| Fonction | Rôle |
|---|---|
| `c_vue(vue, …)` | prépare la caméra, le soleil et la saison |
| `c_planter(decor, herbier)` | prépare une fois pour toutes ce qui entoure la maison : environ un quart de seconde |
| `c_eclairer(vue, noeuds, prismes, soin, decor)` | repeint le ciel si le soleil a bougé, puis mesure la lumière douce de chaque pièce, avec `soin` tirages ; à refaire quand la date, l'heure, la maison, l'avancement ou la lampe change, mais pas quand on tourne. Une dizaine de millisecondes pour un `soin` de 4 |
| `c_tisser(tuile)` | remplit seulement la tuile de bruit bleu, 64 × 64 nombres : pour l'ouvrier qui ne fait que filtrer |
| `c_rendre(vue, decor, herbier, noeuds, prismes, n, de, a, somme, empreintes)` | ajoute l'échantillon `n` aux lignes `[de, a)` de la bande. `n` = 0 est l'aperçu : les empreintes peuvent alors être vides |
| `c_developper(somme, n, rgba)` | développe une bande telle quelle : l'aperçu, ou l'image si le filtre manque |
| `c_emballer(somme, empreintes, n, paquets)` | prépare une bande pour le filtre |
| `c_travail(vue)` | taille du tampon de travail du filtre, en nombres |
| `c_filtrer(vue, tuile, n, paquets, travail, rgba)` | retire le grain de l'image entière et la développe |

| Tampon | Par point | Contenu |
|---|---|---|
| `decor` | environ 370 ko en tout (`c_tailles`, 7e place, en nombres) | la tuile de bruit bleu d'abord, puis un relief de 256 × 256 et ses réductions, la table du ciel, et la lumière des pièces |
| `herbier` | environ 1,6 Mo en tout (`c_tailles`, 8e place, en nombres) | les silhouettes de neuf arbres et leurs réductions |
| `somme` | 12 octets | somme des couleurs, à zéro au départ |
| `empreintes` | 32 octets (`c_tailles`, 6e place) | lumière douce, son grain, distance, couleur propre, normale ; à zéro au départ |
| `paquets` | 20 octets | les mêmes, en moyenne et serrés ; toutes les bandes dans l'ordre des lignes pour `c_filtrer`, qui les modifie |
| `travail` | environ 3 Mo en tout | quelques dizaines de lignes, et l'image réduite du halo |

- **Le filtre.** Il ne lisse que la lumière douce, c'est-à-dire le ciel en partie masqué et les rebonds, divisée par la couleur de la matière. Le fil du bois, les ombres du soleil et le ciel n'y passent pas. Deux points ne se mêlent que s'ils sont sur le même plan et que leur écart de clarté s'explique par le grain. Plus il y a d'échantillons, moins il agit : l'image tend vers le calcul exact.
- **Les paliers.** La page filtre à 1, 2, 4, 8… échantillons, jusqu'à 128. Chaque ouvrier envoie ses paquets à un ouvrier de plus, par un canal direct. Si celui-ci manque, chaque ouvrier développe ses lignes avec `c_developper`.
- **La vue.** `oeil` est à l'octet 16 et `gain` à l'octet 124 : la page les modifie après `c_vue` pendant une visite à pied, et `lampe`, à l'octet 88, quand la visite est au grenier, qui n'est pas un des quatre niveaux. `fini`, à l'octet 136, vaut 0 pendant le chantier ; mis à 1, il fait pousser l'herbe jusqu'aux murs. `chez`, à l'octet 140, appartient au moteur : `c_rendre` y note si l'œil est dans une maison finie, et une vitre le retourne. Tout nouveau champ de `Vue` va à la fin.
- **Les pièces** (`abris`). La maison est coupée en 8 colonnes sur 8, et chacune en étages ; la lumière qui y monte et celle qui y descend sont mesurées d'avance. L'aperçu s'en contente, et prend ainsi les tons de l'image affinée ; celle-ci la lit là où son premier rebond s'arrête. Dans une maison achevée, la mesure est reprise jusqu'à quatre fois, chacune partant de la précédente : entre des murs pâles, la lumière se renvoie longtemps. Là, un rayon de chaque point vise aussi une fenêtre, choisie selon ce qu'elle promet : le jour y entre en dégradés, presque sans grain. Une colonne qui tombe dehors, dans un mur ou dans une trémie se pousse un peu ; plancher et plafond sont mesurés à leur hauteur ; et le dedans n'emprunte rien au plein air, ni les façades aux pièces.
- **Le ciel** (`ciel`). La lumière du soleil traverse l'air, les poussières et l'ozone ; la table garde ce qui en arrive pour chaque direction, et la couleur du soleil, de l'ombre et de la pose en découle. Les nuages sont dessinés par-dessus.
- **La forêt** (`arbres`, `paysage`). Les arbres se tiennent sur des cercles autour d'une clairière, toujours tournés vers l'œil ; leur silhouette garde l'orientation des branches, pour les éclairer. Derrière eux viennent la mer des cimes et trois rangs de collines. Dans un aperçu, tout cela est calculé un point sur deux dans chaque sens.
- **Le terrain** (`terrain`). Terre battue, entrée de gravier, herbe et neige sortent du même relief, lu à la finesse qui convient à la distance : rien ne scintille quand on tourne. Ses petits motifs sont tordus par les grands : répétés à perte de vue, ils dessineraient une grille.

## La maison finie

`c_finir(pieces, contour, pignons, baies, sortes, options, choix, sortie, cloisons, escaliers)` écrit une seconde liste de pièces, pour l'image seulement : bardeaux, corniches, revêtement, fenêtres, portes et perrons ; et au-dedans, gypse, plafonds, planchers, boiseries, portes, garde-corps et plafonniers. Elle part des pièces que `c_batir` vient d'écrire et reçoit les mêmes tableaux ; `cloisons` et `escaliers` viennent en dernier, après `sortie`. Elle rend le nombre de pièces, même s'il dépasse la place réservée ; `sortie` est à zéro au départ, ou ne contient que des pièces.

- **Où la mettre.** À la suite des pièces de charpente, dans le tampon des ouvriers seulement : `c_finir(pp, n, …, pp + n × taille, place − n)`, puis `c_assembler(pp, n + finies, …)`. `c_total`, `c_posees`, `c_metre` et `c_achat` ne reçoivent que les `n` premières.
- **Moments.** Ils suivent ceux du chantier : toit de 1,00 à 1,06, ouvertures jusqu'à 1,11, revêtement jusqu'à 1,17, moulures jusqu'à 1,20, corniches jusqu'à 1,23, abords jusqu'à 1,25 ; au-dedans, gypse de 1,06 à 1,15, boiseries, planchers et portes jusqu'à 1,22. À 1,00 et avant, rien ne paraît : l'image est la même, au bit près, avec ou sans cette liste.
- **Genres.** De 32 à 43, puis de 45 à 49 (44 est le bloc de transfert de la charpente ; à partir de 50, ce sont les terrasses, et à partir de 67, les lucarnes) : `Revetement`, `Bardeau`, `Faitage`, `Corniche`, `Moulure`, `Cadre`, `Vitre`, `Vantail`, `Store`, `Perron`, `Ferrure`, `Gazon`, `Gypse`, `Parquet`, `Boiserie`, `Rampe`, `Plafonnier`. `nominal` porte la couleur (8 bits), le motif (8 bits) et le numéro du lot.
- **Terrasses.** Une porte du rez-de-chaussée qui donne sur une terrasse n'a ni palier, ni marches, ni allée ; celles des autres portes s'arrêtent si elles devaient en traverser une. Le revêtement reste derrière la lambourde.
- **Vitres.** Elles laissent passer le soleil et la lampe. Un rayon de l'œil y perd sa part de reflet, puis continue derrière, où la charpente paraît peinte. `Vue.allumee` vaut alors 2 ou 3 : la pièce est éclairée le soir, ou reste sombre.
- **Terrain.** Un gazon couvre la terre du chantier. Le rendu le traite comme le terrain : mêmes herbes, même neige, sans la terre.
- **Maison achevée.** Dès que le gazon est posé, le pied de la lampe de chantier disparaît et chaque pièce a ses plafonniers, allumés le soir et au sous-sol ; ceux d'une pièce sans fenêtre le sont aussi le jour : leur motif est impair. Le reste du motif, en demi-pieds, dit ce qu'une lampe a de libre sous elle dans une pièce de plus de 12 1/2 pi ou sous un plafond en pente, et zéro ailleurs : elle y éclaire plus fort, jusqu'au plancher, et plus haut qu'elle sous une pente. La nuit, la lune éclaire les murs du dehors.
- **Pose dans les pièces.** Les murs ferment le jour : dedans, la page met `Vue.gain` à 12, à tous les niveaux et à toute heure ; dehors, à 1 ; entre les deux, elle passe de l'un à l'autre en une seconde environ. Dès que la finition commence, le moteur lit ce nombre comme celui d'une pièce fermée. L'œil s'y habitue alors (`s_habituer`) : la pose et le blanc suivent la lumière mesurée dans la pièce où il se trouve, de jour comme de nuit et au sous-sol, sans effacer tout à fait l'écart entre une pièce claire et une pièce sombre ; le dehors vu par les fenêtres garde sa clarté. Les lampes se règlent sur cette pose, même quand l'œil est dehors : leur lumière ne change pas quand il entre. Avant la finition, le gain sert tel quel.
- **Au-dedans.** Le dessus d'un mur vient de ses sablières : un mur plus bas que le plafond, ou en pente, reçoit son gypse jusque-là, puis une tablette. Sous un toit d'un seul versant, le plafond du dernier niveau se pose sous les chevrons et suit leur pente : les murs du contour montent jusqu'à lui, et un mur intérieur qui garde la hauteur du niveau s'y arrête, ouvert au-dessus. Sous des fermes en ciseaux, cathédrales ou à plateau, le gypse suit l'entrait, chaque pan dans son plan ; une cloison de gypse ferme la partie haute là où le plafond redevient plat, et le gypse d'un mur de pignon monte jusqu'à lui. La tête d'une ouverture vient de son linteau ; sans linteau, l'ouverture n'a pas été faite, et rien n'y est posé. Une porte battante est ouverte d'équerre, du côté où elle ne touche ni mur, ni escalier, ni trémie. Un garage rectangulaire, à l'épaisseur d'un mur près, a un plancher de béton. Le dessous d'un palier est fermé. Une poutre sur colonnes n'est pas un mur : elle reçoit une retombée de gypse qui monte jusqu'au plafond, ses colonnes une gaine blanche, et aucun plafonnier n'est posé dessous. Son numéro compte dans celui des murs.
- **D'où viennent les formes.** Chaque panneau de toit donne son bardeau ; ses bords libres, là où il n'y a ni autre panneau ni mur, donnent les fascias et les soffites. Au bord haut d'un toit d'un seul versant, le soffite suit la pente, sous les chevrons, du mur jusqu'au fascia ; celui-ci reste d'aplomb, comme ailleurs, et couvre le bout des chevrons même sans débord. Chaque panneau mural donne son revêtement. Rien d'autre ne dépend de la façon dont le toit est charpenté.

| Tableau | Contenu |
|---|---|
| `sortes`, 1 par ouverture du contour, ou vide | 0 selon les proportions ; 1 fenêtre ; 2 porte ; 3 porte-patio ; 4 porte de garage ; 5 ouverte, rien n'y est posé (baie vers un ajout ou un bâtiment voisin). Selon les proportions : un appui de plus de 1/2 po fait une fenêtre ; sinon, une porte jusqu'à 60 po de large, une porte-patio jusqu'à 96 po, une porte de garage au-delà |
| `sortes`, 1 par ouverture d'un mur intérieur | 0 : porte battante jusqu'à 39 po de large, passage au-delà ; 2 battante ; 5 passage ou guichet, sans porte ; 6 double ; 7 coulissante ; 8 pliante ; 9 escamotable (la poche est la moitié de l'ouverture). S'y ajoute 16 × (1 + `o`) quand le sens est connu : `o` vaut 1 si la porte s'ouvre à gauche du mur, vu de son départ, plus 2 si ses pentures, ou sa poche, sont vers son arrivée. Sans lui, les pentures vont au bout de mur le plus proche, et le vantail du côté le plus dégagé |
| `choix[0]`, revêtement | 0 blanc, 1 gris pâle, 2 gris charbon, 3 beige, 4 bleu-gris, 5 bois |
| `choix[1]`, pose | 0 clin horizontal, 1 planches verticales à couvre-joints |
| `choix[2]`, bardeaux | 0 noir, 1 gris, 2 brun |
| `choix[3]`, cadres, moulures et corniches | 0 blanc, 1 noir |
| `choix[4]`, bas des murs, jusqu'à 33 po du plancher du rez-de-chaussée | 0 comme le reste, 1 pierre, 2 brique |
| `choix[5]`, planchers | 0 chêne clair, 1 noyer, 2 chêne gris |

`choix` peut être vide ou incomplet : ce qui manque, ou ce qui dépasse, prend la valeur d'usage, soit clin blanc, bardeaux noirs, cadres noirs et chêne clair.

## Limites

- Un toit bas assez raide pour dépasser le haut du mur de l'étage rencontre le toit du dessus : ni refus, ni message.
- Un étage très découpé peut laisser un toit bas impossible à adosser : environ 1 sur 1 000 dans des plans tirés au hasard.
- Dans un décroché plus court que l'épaisseur du mur, les pièces des deux coins se chevauchent.
- Un mur intérieur non porteur qui passe sous une poutre d'office n'est pas entaillé.
- Une poutre dessinée dans un mur du contour s'y superpose à l'image ; `c_charges` la dit mal placée. Deux poutres dessinées qui se croisent se traversent. Une porte trop haute sous une poutre profonde n'est pas signalée par le moteur, ni une poutre posée au-dessus d'une ouverture.
- Deux charges à 2 ou 3 po l'une de l'autre se disputent la place de leurs blocs, devant un mur oblique ou au bout d'une poutre : le plancher reste en partie creux sous l'une d'elles (environ 1 charge sur 30 000 avec des murs en 2 × 6, 1 sur 12 000 en 2 × 4).
- Une poutre d'office finit d'équerre : contre un mur oblique du contour, son coin mord d'environ 1/2 po dans la sablière ou dans un poteau.
- Au-dessus d'un sous-sol partiel, la dalle du reste de la maison, un garage d'ordinaire, est à la hauteur du plancher tant que la page ne demande pas un garage plus bas.
- Un garage plus bas a le toit de la maison : pas de toit à lui, plus bas. Ses marches vers la maison ne sont pas bâties. Un mur intérieur qui traverse la limite suit son milieu, d'un seul tenant.
- Dans un mur de béton de 8 po, le bout d'une poutre, dessinée ou d'office, mord de 1 po dans la lisse d'assise, qui s'entaille au chantier : la lisse reste d'un seul morceau.
- Une ligne d'appui qui passe entre 6 1/2 et 15 1/2 po d'une trémie ne sert pas aux poutrelles que celle-ci coupe : si leur portée l'exige, elles en demandent une autre (environ 1 plancher à escalier sur 100).
- Le long d'une ligne d'appui, le nez d'une marche peut entamer une colonne de moins d'un pouce (environ 1 cage sur 200). Une colonne de poutre d'office ne s'écarte pas d'un escalier : elle peut tomber dedans, et la page le dit.
- Deux escaliers du même niveau qui se recouvrent, ou dont les trémies laissent entre elles moins de place qu'il n'en faut, se bâtissent quand même : des pièces y manquent ou ne s'accrochent à rien. La page le signale.
- Un chevron posé juste au-dessus du mur de retour d'un renfoncement entame le coin du panneau de ce mur ; un chevron à forte pente est entaillé plus bas que la sablière double.
- Un plafond en pente veut un toit à deux versants entre deux bouts d'équerre, sur un rectangle : ni croupe, ni noue, ni appentis. Une cathédrale est toujours symétrique, le côté plat est le même devant les deux murs, et un seul réglage vaut pour tout le toit. L'étendue s'arrondit aux fermes. Les cloisons d'aplomb se comptent sans leur charpente.
- Une terrasse ne tourne pas le coin d'un seul tenant, et n'a pas de toit. Son escalier est droit et descend toujours jusqu'au terrain, jamais sur une autre terrasse. Une porte ou une fenêtre qu'elle cache reste où elle est. Les boulons de la lambourde, les vis et les ancrages ne sont pas comptés.
- Une lucarne se pose par-dessus le toit : elle n'ouvre pas le comble, et les fermes ne savent rien d'elle. Elle tient sur un seul versant, sa face parallèle au mur, sa fenêtre au milieu.
- La maison finie n'a ni gouttières, ni cheminée, ni garde-corps au bord de ses planchers en retrait, et ses pièces n'ont ni meubles ni armoires. Un rebord de moins de 6 po entre deux étages y montre le dessus du mur du bas. Un mur du contour plus bas que son niveau y laisse un vide au-dessus de lui, comme dans la charpente. La visite à pied traverse les portes extérieures, fermées, et les vantaux ouverts.
- Les parties en chevrons, les poutres et les colonnes sont schématiques : leurs sections sont à faire calculer.

## Escalier

Contremarche d'au plus 7,874 po, échappée d'au moins 76,78 po, nez de 1 po, marches en 2 × 12, trois limons ou plus. La trémie commence là où l'échappée manque. La page propose des girons de 10 1/4 po ou plus et des largeurs de 34 po ou plus. Ces limites sont celles d'un escalier privé ; la municipalité dit quelle édition du Code s'applique.
