// Des maisons toutes faites, pour partir d'un plan complet plutôt que d'une feuille blanche : contour, ouvertures, murs intérieurs, escalier.
// Tout s'écrit en pieds, depuis le coin en bas à gauche du contour, la façade en bas ; `plan()` en fait un plan comme celui qu'on dessine.
(function(racine){
'use strict';
const po=v=>Math.round(v*192)/16;
// Une ouverture du contour : le mur (0 pour A), sa distance du coin gauche vu de dehors et sa largeur brute, puis l'appui, en pouces.
const fen=(m,a,l,bas=36,o)=>({m,a:po(a),l,bas,...o}),porte=(m,a,l=38.5,o)=>({m,a:po(a),l,bas:0,...o});
// Dans un mur de 12 pi, le haut des ouvertures monte avec une porte de garage de 10 pi.
const HAUT={haut:121.5};
// Un mur intérieur de (x0, y0) à (x1, y1) ; `c` : ses bouts collés au mur d'en face ; `p` : 1 porteur, 2 poutre sur colonnes ; `portes` : sorte, largeur, distance du début.
const SORTES={battante:[1,2.5],double:[1,2.5],pliante:[1,1],escamotable:[2,1],coulissante:[1,1],libre:[1,1],guichet:[1,1]};
const mur=(x0,y0,x1,y1,portes=[],o={})=>({x0,y0,x1,y1,portes,...o});
// Un escalier droit qui part de ce niveau : le centre de son emprise, en pieds ; il monte vers l'est (0), le nord (1), l'ouest (2) ou le sud (3).
const esc=(x,y,sens=0,o)=>({sens,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0,p:[x,y],x:null,y:null,...o});
// `pieces` : le nom de chaque pièce et un point qui est dedans. Le garage se reconnaît à sa porte.
// Les pièces d'un étage de 32 × 26 pi, escalier au centre, servent aux deux maisons à étage.
const LISTE=[
 {nom:'Bungalow',dit:'40 × 28 pi, sous-sol, trois chambres',cadre:[40,28],v:[40,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(11.1,15.7292)},
   0:{baies:[fen(0,4,72,24),porte(0,14.8),fen(0,22.2,48),fen(0,33.4,48),fen(1,20.5,48),fen(2,5,60),fen(2,15.3,30,54),fen(2,24,48,44),porte(2,31.5,60.5),fen(3,18.5,48)],
      murs:[mur(6.2125,14,40,14,[['battante',30,14.1875,0],['battante',30,23.8875,0]],{c:[0,1]}),mur(20,17.7,40,17.7,[['battante',28,1,1],['battante',30,9.6,3],['pliante',36,15]],{c:[0,1]}),
       mur(20,17.7,20,28),mur(27.6,17.7,27.6,28),mur(33.6,14,33.6,17.7),mur(20,0,20,14),mur(29.7,0,29.7,14),
       mur(27.3,7.354,27.3,14,[['coulissante',60,.85]],{c:[0,1]}),mur(27.3,7.5,29.7,7.5),mur(32.1,0,32.1,6.746,[['coulissante',60,.8]],{c:[1,0]}),mur(29.7,6.6,32.1,6.6)],
      pieces:[['Cuisine et salon',10.2,7.2],['Chambre',23.7,7.2],['Garde-robe',28.5,10.8],['Chambre 2',35.9,7.2],['Garde-robe 2',30.9,3.5],['Salle de bain',23.8,22.7],['Chambre 3',33.6,22.7],['Garde-robe 3',36.6,15.8]]}}},
 {nom:'Deux étages',dit:'32 × 26 pi, sous-sol, quatre chambres',cadre:[32,26],v:[32,26,0,0],bat:{n:2,ss:1},niveaux:{
   3:{esc:esc(16,14.7292)},
   0:{esc:esc(16,14.7292),
      baies:[fen(0,2.2,60,24),fen(0,8.6,60,24),porte(0,19.2),fen(0,26.3,48),fen(1,14.8,24,54),fen(1,21,36),fen(2,3.5,30,54),fen(2,13,60,44),porte(2,23.5,60.5),fen(3,5,48),fen(3,17,48)],
      murs:[mur(0,13,10.9,13,[],{p:2,c:[1,0],pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(11.1,13,32,13,[['libre',36,10.3]],{c:[0,1],p:1,e:5.5}),
       mur(17,0,17,13,[['libre',72,3]]),mur(24.7,0,24.7,13,[['battante',30,8.4,2]]),mur(10.6,16.46,21.5,16.46,[],{c:[0,0]}),mur(24.7,13,24.7,26,[['battante',28,.5,0],['battante',32,8,0]]),mur(24.7,19.4,32,19.4)],
      pieces:[['Cuisine et salon',5.5,13],['Entrée',20.8,6.6],['Bureau',28.2,6.6],['Salle d’eau',28.2,16.2],['Buanderie',28.2,22.5]]},
   1:{baies:[fen(0,3.5,60),fen(0,14.9,30,54),fen(0,22.5,60),fen(1,19.5,36),fen(2,5.5,60),fen(2,21.5,60),fen(3,5,36)],
      murs:[mur(0,9.4,32,9.4,[['battante',30,7.6,0],['battante',30,14.3,0],['battante',30,20.6,0]]),mur(0,16.46,32,16.46,[['pliante',36,2],['battante',30,7.6,1],['battante',30,20.9,1],['pliante',36,26.6]]),
       mur(7,9.4,7,16.46),mur(25,9.4,25,16.46),mur(12.4,0,12.4,9.4),mur(19.4,0,19.4,9.4),mur(16,16.46,16,26)],
      pieces:[['Chambre',6.4,4.9],['Salle de bain',15.9,4.9],['Chambre 2',25.5,4.9],['Garde-robe',3.7,12.9],['Corridor',16,12.9],['Garde-robe 2',28.3,12.9],['Chambre 3',8.2,21.1],['Chambre 4',23.8,21.1]]}}},
 {nom:'Deux étages et garage',dit:'32 × 26 pi sur sous-sol, garage de 14 × 24 pi sur dalle',cadre:[46,30],d:[0,3,0,1,2,1,2,3],cotes:[32,4,14,24,14,6,32,26],v:[32,4,14,24,14,6,0,0],bat:{n:2,ss:1},niveaux:{
   3:{rec:[null,null,{s:0},{s:5},null,null,null,null],esc:esc(16,18.7292)},
   0:{esc:esc(16,18.7292),
      baies:[fen(0,2.2,60,24),fen(0,8.6,60,24),porte(0,19.2),fen(0,26.3,48),porte(2,2.4,111,{t:'garage'}),fen(3,10,36,48),porte(4,2),fen(6,3.5,30,54),fen(6,13,60,44),porte(6,23.5,60.5),fen(7,5,48),fen(7,17,48)],
      murs:[mur(31.7708,4,31.7708,24,[['battante',34,8.8,0]],{p:1,e:5.5,iso:1}),mur(0,17,10.9,17,[],{p:2,c:[1,0],pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(11.1,17,32,17,[['libre',36,10.3]],{c:[0,1],p:1,e:5.5}),
       mur(17,4,17,17,[['libre',72,3]]),mur(24.7,4,24.7,17,[['battante',32,8.4,2]]),mur(10.6,20.46,21.5,20.46,[],{c:[0,0]}),mur(24.7,17,24.7,30,[['battante',28,.5,0],['battante',30,8,0]]),mur(24.7,24.6,32,24.6)],
      pieces:[['Cuisine et salon',5.5,17],['Entrée',20.8,10.6],['Buanderie',28.2,10.6],['Salle d’eau',28.2,20.8],['Garde-manger',28.2,27.1]]},
   1:{rec:[null,null,{s:0},{s:5},null,null,null,null],baies:[fen(0,3.5,60),fen(0,14.9,30,54),fen(0,22.5,60),fen(6,5.5,60),fen(6,21.5,60),fen(7,5,36)],
      murs:[mur(0,13.4,32,13.4,[['battante',30,7.6,0],['battante',30,14.3,0],['battante',30,20.6,0]]),mur(0,20.46,32,20.46,[['pliante',36,2],['battante',30,7.6,1],['battante',30,20.9,1],['pliante',36,26.6]]),
       mur(7,13.4,7,20.46),mur(25,13.4,25,20.46),mur(12.4,4,12.4,13.4),mur(19.4,4,19.4,13.4),mur(16,20.46,16,30)],
      pieces:[['Chambre',6.4,8.9],['Salle de bain',15.9,8.9],['Chambre 2',25.5,8.9],['Garde-robe',3.7,16.9],['Corridor',16,16.9],['Garde-robe 2',28.3,16.9],['Chambre 3',8.2,25.1],['Chambre 4',23.8,25.1]]}}},
 {nom:'Garage double',dit:'24 × 24 pi, murs de 9 pi, porte de 16 pi',cadre:[24,24],v:[24,24,0,0],bat:{n:1,ss:0,chauffe:0},niveaux:{
   0:{H:9,baies:[porte(0,3.85,195,{t:'garage'}),porte(1,2),fen(1,13,48,44),fen(3,10,48,44)]}}},
 {nom:'Chalet à un versant',dit:'28 × 24 pi, sur dalle, deux chambres',cadre:[28,24],v:[28,24,0,0],bat:{n:1,ss:0},pig:[3,1,0,1],reglages:{S:3},niveaux:{
   0:{baies:[fen(0,3,72,20),fen(0,10.2,72,20),porte(0,18.4,60.5),fen(1,3,48,44),fen(1,15.5,48),fen(2,4,36,48),fen(2,12.5,24,54),fen(2,20.5,36,48),fen(3,4.5,48),porte(3,17.5)],
      murs:[mur(0,12,28,12,[['battante',30,7,1],['battante',28,11.8,1],['battante',30,17.9,1]],{p:1,e:5.5,haut:{t:1}}),mur(10.8,12,10.8,24),mur(17.2,12,17.2,24)],pieces:[['Cuisine et salon',14,6.1],['Chambre',5.6,17.9],['Salle de bain',14,17.9],['Chambre 2',22.4,17.9]]}}},
 {nom:'Agrandissement',dit:'16 × 14 pi, contre la maison existante',cadre:[16,14],v:[16,14,0,0],bat:{n:1,ss:0},reglages:{sol:{t:1,prof:11.875,ep:16,portee:20}},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,2,60),fen(0,9,60),porte(1,4,60.5),fen(3,4.5,60)],pieces:[['Salle familiale',8,7.2]]}}},
];
// Les suivantes se rangent après ces six-là : le rang d'un modèle ne change plus. `pieces` : le nom de chaque pièce, un point qui est dedans, et 1 quand elle n'est pas chauffée ; un garage se reconnaît à sa porte.
// Un petit bâtiment sans chauffage se monte en 2 × 4 ; au-delà de 9 pi de mur, ou chauffé, il reste en 2 × 6.
// Deux maisons de 20 × 36 pi : l'escalier le long du mur de droite, derrière un mur porteur, et leurs pièces de jour ou de nuit.
const SEJOUR20=[mur(15.9,0,15.9,36,[['pliante',36,.5],['libre',36,4.5],['libre',36,18.94],['battante',30,23,0],['pliante',48,29.3]],{p:1,e:5.5}),mur(15.9,4.6,20,4.6),mur(15.9,22.65,20,22.65),mur(15.9,28.8,20,28.8)],
 CHAMBRES20=[mur(0,22.65,20,22.65,[['battante',30,6.5,3],['battante',30,10,1]]),mur(10,22.65,10,36),mur(0,25.15,6.5458,25.15,[['coulissante',60,.5]],{c:[1,0]}),mur(6.4,22.65,6.4,25.15),mur(13.5542,25.15,20,25.15,[['coulissante',60,.5]],{c:[0,1]}),mur(13.7,22.65,13.7,25.15),
  mur(12.7,0,12.7,18.5,[['battante',30,8.9,3],['battante',30,13.8,1]],{c:[1,0]}),mur(0,18.5,12.8458,18.5,[],{c:[1,0]}),mur(6.3,18.5,6.3,22.65,[['pliante',36,.38]]),mur(0,13,12.7,13,[['battante',24,.6,1]]),mur(4.15,13,4.15,18.5),mur(12.7,8.85,20,8.85,[['battante',30,.5,0]])],
 NOMS20=[['Chambre principale',6,6],['Garde-robe',2,16],['Salle de bain',8,16],['Buanderie',3,21],['Corridor',14.5,15],['Bureau',16,4],['Chambre',5,30],['Garde-robe 2',3,23.9],['Chambre 2',15,30],['Garde-robe 3',17,23.9]];
// Le côté des chambres d'un logement du duplex, pareil aux deux étages.
const LOGEMENT28=[mur(14,24.5,28,24.5,[['battante',30,3.5,1]]),mur(18.3,10.75,28,10.75,[['battante',30,.4,2],['coulissante',48,4.2]]),mur(21.75,10.75,21.75,24.5,[['battante',30,3.1,0],['battante',32,10.19,0]]),mur(21.75,13.25,28,13.25),mur(21.75,20.55,28,20.55),mur(16.7,27.2042,16.7,36,[['coulissante',60,1.2]],{c:[0,1]}),mur(14,27.35,16.7,27.35)],
 NOMS28=[['Cuisine et salon',7,18],['Escalier',16,12],['Corridor',20,18],['Chambre principale',23,5],['Garde-robe',24,12],['Salle de bain',24,17],['Buanderie',24,22],['Chambre',22,30],['Garde-robe 2',15.5,32]];
// Une maison de 32 × 28 pi à deux étages, l'escalier au milieu : ses murs du rez-de-chaussée, puis ceux de ses quatre chambres.
const JOUR32=[mur(16,0,16,17.6,[['libre',48,.6]],{c:[1,0],p:1,e:5.5}),mur(16,17.8,16,28,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:132,c:2}}),
  mur(22.6042,17.6,32,17.6,[['battante',32,5.68,0]],{c:[0,1]}),mur(22.75,0,22.75,17.6,[['battante',30,.6,0],['pliante',30,9.9],['battante',30,13.8,0]]),mur(22.75,9.75,32,9.75),mur(22.75,13.7,27.8958,13.7,[],{c:[1,0]}),mur(27.75,13.7,27.75,17.6),mur(25.25,9.75,25.25,13.7)],
 LIEUX32=[['Cuisine et salon',8,8],['Bureau',28,5],['Vestiaire',24,12],['Salle d’eau',25,16],['Buanderie',28,12]],
 NUIT32=[mur(12.4,0,12.4,28,[['battante',30,1.5,1],['battante',30,17,1]]),mur(19.4,0,19.4,28,[['battante',30,1.5,0],['battante',30,17,0]]),mur(12.4,20.75,19.4,20.75,[['battante',30,.6,1]]),
  mur(0,12.6,12.4,12.6,[['coulissante',48,.8]]),mur(0,15.15,12.4,15.15,[['coulissante',48,6.9]]),mur(6.35,12.6,6.35,15.15),mur(19.4,12.6,32,12.6,[['coulissante',48,7.1]]),mur(19.4,15.15,32,15.15,[['coulissante',48,.9]]),mur(25.55,12.6,25.55,15.15)],
 NOMS32=[['Corridor',14.5,10],['Chambre',6,6],['Garde-robe',3.5,13.9],['Chambre 2',6,21],['Garde-robe 2',9.5,13.9],['Chambre 3',26,6],['Garde-robe 3',28.5,13.9],['Chambre principale',26,21],['Garde-robe 4',22.5,13.9],['Salle de bain',16,24]];
// Un escalier qui dessert plusieurs logements : 16 contremarches, sous les 180 mm, des girons d'au moins 280 mm (9.8.4.1. et 9.8.4.2.), et 900 mm libres
// une fois le gypse posé (9.8.2.1.). En U, il prend 73 po entre les poteaux.
const COMMUN=o=>({forme:2,large:36.5,n:16,giron:11.25,...o});
// Un logement du triplex, pareil aux trois étages : l'escalier commun en U dans son coin, derrière des murs de 2 × 6 ; `p` : le mur du milieu porte le plancher d'au-dessus.
const LOGEMENT36=p=>[mur(16,0,16,36,[['libre',36,.5],['libre',36,12.55],['battante',30,22.65,1],['battante',28,28.6,0]],{p,e:5.5}),mur(25,0,25,14.679,[['battante',34,.42,1]],{c:[1,0],e:5.5}),mur(24.771,14.45,32,14.45,[],{c:[0,1],e:5.5}),
  mur(16,12.4,25,12.4,[['battante',32,.4,0]]),mur(16,4.55,25,4.55,[['pliante',36,5]]),mur(20.6,4.55,20.6,6.996,[],{c:[1,0]}),mur(20.454,6.85,25,6.85,[],{c:[0,1]}),
  mur(19.8,12.4,19.8,36,[['battante',30,6.65,0],['battante',30,12.75,0]]),mur(19.8,24.85,32,24.85),mur(16,28.25,19.8,28.25),mur(0,22.55,16,22.55),
  mur(22.25,12.4,22.25,18.6,[['coulissante',60,.4]],{c:[1,0]}),mur(19.8,18.6,22.396,18.6,[],{c:[1,0]}),mur(22.25,28.55,22.25,36,[['coulissante',60,1]],{c:[0,1]}),mur(19.8,28.55,22.396,28.55,[],{c:[1,0]})],
 NOMS36=[['Cuisine et salon',8,10],['Entrée',20,2.5],['Vestiaire',23,5.7],['Salle de bain et lavage',18,9],['Corridor',18,18],['Chambre',28,18],['Garde-robe',21,15],['Chambre 2',28,30],['Garde-robe 2',21,31],['Chambre principale',8,29],['Garde-robe 3',18,31]],
 JOUR36=[fen(1,15.5,48),fen(1,28,48),fen(2,3.25,54),fen(2,22.25,54),fen(3,5,48),fen(3,16.5,48,44),fen(3,28.5,48)],
 CAGE36=esc(28.28,9.41,1,COMMUN());
// Deux logements par étage, de part et d'autre du même escalier en U : celui de gauche, puis le même vu dans un miroir.
const LOGEMENTS52=p=>[mur(0,16.1,52,16.1,[['libre',36,9.54],['battante',30,14.74,0],['battante',30,33.64,2],['libre',36,38.46]],{p,e:5.5}),
  mur(22.7,0,22.7,16.1,[['battante',34,.42,1]],{e:5.5}),mur(29.3,0,29.3,16.1,[['battante',34,.42,0]],{e:5.5}),mur(26,16.1,26,32,[],{e:5.5}),
  mur(14.45,0,14.45,16.1,[['libre',36,.45],['battante',32,4.65,0]]),mur(14.45,4.55,22.7,4.55,[['pliante',36,4.35]]),mur(18.4,4.55,18.4,6.946,[],{c:[1,0]}),mur(18.254,6.8,22.7,6.8,[],{c:[0,1]}),mur(14.45,10.1,22.7,10.1),
  mur(0,19.75,26,19.75,[['battante',28,2.2,0],['battante',30,8.95,3],['battante',30,13.05,1],['battante',28,21.15,0]]),mur(8.75,16.1,8.75,19.75),mur(20.35,16.1,20.35,19.75),mur(12.85,19.75,12.85,32),
  mur(37.55,0,37.55,16.1,[['libre',36,.45],['battante',32,4.65,1]]),mur(29.3,4.55,37.55,4.55,[['pliante',36,.49]]),mur(33.6,4.55,33.6,6.946,[],{c:[1,0]}),mur(29.3,6.8,33.746,6.8,[],{c:[1,0]}),mur(29.3,10.1,37.55,10.1),
  mur(26,19.75,52,19.75,[['battante',28,1.67,2],['battante',30,9.57,3],['battante',30,13.67,1],['battante',28,20.57,2]]),mur(43.25,16.1,43.25,19.75),mur(31.65,16.1,31.65,19.75),mur(39.15,19.75,39.15,32)],
 NOMS52=[['Entrée',18,2.5],['Vestiaire',20.5,5.7],['Cuisine et salon',7,8],['Buanderie',16,8],['Salle de bain',18,13],['Corridor',14,18],['Chambre',6,26],['Garde-robe',4,18],['Chambre 2',20,26],['Garde-robe 2',23,18],
  ['Entrée 2',34,2.5],['Vestiaire 2',31.5,5.7],['Cuisine et salon 2',45,8],['Buanderie 2',36,8],['Salle de bain 2',34,13],['Corridor 2',38,18],['Chambre 3',46,26],['Garde-robe 3',48,18],['Chambre 4',32,26],['Garde-robe 4',29,18]],
 JOUR52=l=>[...[[0,2],[0,45],[2,4],[2,17],[2,30],[2,43]].map(([m,a])=>fen(m,a+(60-l)/24,l)),fen(0,8.6,48),fen(0,17,36),fen(0,32,36),fen(0,39.4,48),fen(1,5,48,44),fen(1,24,48),fen(3,4,48),fen(3,23,48,44)],
 CAGE52=esc(26,11.03,1,COMMUN());
LISTE.push(
 {nom:'Petit bungalow',dit:'36 × 24 pi, sous-sol, deux chambres',cadre:[36,24],v:[36,24,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(9.25,13.7292),pieces:[['Sous-sol à aménager',6,6]]},
   0:{baies:[fen(0,4.5,72,24),porte(0,15.4),fen(0,26.5,60),fen(1,4,48),fen(1,16,48),fen(2,3,48),fen(2,13.6,30,54),fen(2,20.6,48,44),porte(2,27.4,60.5),fen(3,15.5,48)],
      murs:[mur(3.7,12,14.7,12,[],{c:[0,0]}),mur(19.854,12,36,12,[['battante',30,3.1,2]],{c:[0,1]}),mur(20,0,20,12,[['coulissante',48,.5]]),mur(22.6,0,22.6,12,[['coulissante',60,5.7]]),mur(20,5.6,22.6,5.6),
       mur(26.2,12,26.2,24,[['battante',30,.4,0],['coulissante',72,4.4]]),mur(17.854,15.6,26.2,15.6,[['battante',30,.65,1]],{c:[0,1]}),mur(18,15.6,18,24),mur(23.65,15.6,23.65,24)],
      pieces:[['Cuisine et salon',8,6],['Vestiaire',21.3,3],['Chambre',29,6],['Garde-robe',21.3,9],['Chambre 2',31,18],['Garde-robe 2',25,20],['Salle de bain',21,20]]}}},
 {nom:'Grand bungalow',dit:'48 × 28 pi, sous-sol, trois chambres, bureau, deux salles de bain',cadre:[48,28],v:[48,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(22.983,15.7292),pieces:[['Sous-sol à aménager',6,6]]},
   0:{baies:[fen(0,3.2,60),porte(0,15.6),fen(0,20.8,72,24),fen(0,28.4,48,24),fen(0,39.5,60),fen(1,3.5,48),fen(1,11.7,30,54),fen(1,20,48),fen(2,3.5,60),fen(2,14.8,36,44),fen(2,20,48,44),porte(2,26.4,60.5),fen(2,39,60),fen(3,4,48),fen(3,14.3,30,54)],
      murs:[mur(14,0,14,28,[['pliante',36,.6],['battante',30,5.7,3],['battante',30,16.2,3]]),mur(34,0,34,28,[['libre',48,10.5]]),mur(18.1,14,28.5,14,[],{c:[0,0]}),
       mur(0,9.8,14,9.8),mur(0,16,14,16,[['battante',30,4.9,2],['battante',28,8.6,0]]),mur(8.6,9.8,8.6,16),mur(11.6,0,11.6,4.6,[],{c:[1,0]}),mur(11.454,4.6,14,4.6,[],{c:[0,1]}),
       mur(34,10.2,48,10.2,[['battante',30,.4,0]]),mur(34,15.8,48,15.8,[['battante',30,.4,1]]),mur(39.3,10.2,39.3,15.8,[['battante',30,.4,0]]),
       mur(36.5,0,36.5,6.4,[['coulissante',60,.4]],{c:[1,0]}),mur(34,6.4,36.646,6.4,[],{c:[1,0]}),mur(36.5,21.2,36.5,28,[['coulissante',60,.7]],{c:[0,1]}),mur(34,21.2,36.646,21.2,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',24,7],['Bureau',6,5],['Vestiaire',12.8,2.5],['Salle de bain',4,13],['Garde-robe',11,13],['Chambre principale',7,22],['Corridor',36.5,13],['Salle de bain 2',43,13],['Chambre',42,5],['Garde-robe 2',35.3,3],['Chambre 2',42,22],['Garde-robe 3',35.3,24]]}}},
 {nom:'Bungalow et garage',dit:'40 × 28 pi sur sous-sol, trois chambres, garage de 16 × 28 pi sur dalle',cadre:[56,28],v:[56,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{rec:[null,192,null,null],esc:esc(28.9,15.7292,2),pieces:[['Sous-sol à aménager',6,6]]},
   0:{baies:[fen(0,2.6,48),fen(0,12.8,48),porte(0,21.2),fen(0,25.4,72,24),porte(0,43.4,111,{t:'garage'}),fen(1,6,48,44),fen(1,18,48,44),porte(2,1.6),fen(2,18,48,44),fen(2,23.6,48,44),porte(2,29.4,60.5),fen(2,38.6,30,54),fen(2,48.5,60),fen(3,4.5,48),fen(3,18.5,36,48)],
      murs:[mur(39.7708,0,39.7708,28,[['battante',34,20,0]],{e:5.5,iso:1}),mur(23.4,14,34.5,14,[],{c:[0,0]}),
       mur(0,14,20.146,14,[['battante',30,6.3,2],['battante',30,9.7,0]],{c:[1,0]}),mur(0,17.6,20.146,17.6,[['battante',28,2,1],['battante',30,8.5,3],['battante',30,12.1,1]],{c:[1,0]}),mur(6.2,14,6.2,17.6),mur(12.2,17.6,12.2,28),mur(20,17.6,20,28),
       mur(9.9,0,9.9,14),mur(20,0,20,14),mur(0,11.4,6.3458,11.4,[['coulissante',60,.4]],{c:[1,0]}),mur(6.2,11.4,6.2,14),mur(13.4,11.4,20,11.4,[['coulissante',60,.8]],{c:[0,1]}),mur(13.55,11.4,13.55,14)],
      pieces:[['Garage',48,10,1],['Cuisine et salon',30,7],['Chambre',5,6],['Garde-robe',3,12.7],['Chambre 2',15,6],['Garde-robe 2',17,12.7],['Chambre principale',6,23],['Garde-robe 3',3,15.8],['Salle de bain',16,23]]}}},
 {nom:'Plain-pied sur dalle',dit:'36 × 28 pi, sans sous-sol, deux chambres',cadre:[36,28],v:[36,28,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,3,72,24),fen(0,10.2,36),porte(0,14.2),fen(0,26.5,60),fen(1,3,48),fen(1,12,30,54),fen(1,20.5,48),fen(2,4,60),fen(2,15.6,24,54),porte(2,18.2),fen(2,22.8,48,44),porte(2,29.6,60.5),fen(3,18,48)],
      murs:[mur(21,0,21,28,[['libre',48,10.5]]),mur(21,10.4,36,10.4,[['battante',30,.4,0]]),mur(21,16.25,36,16.25,[['battante',30,.4,1]]),mur(26.05,10.4,26.05,16.25,[['battante',30,.4,0]]),
       mur(23.5,0,23.5,6.6,[['coulissante',60,.5]],{c:[1,0]}),mur(21,6.6,23.646,6.6,[],{c:[1,0]}),mur(23.5,21.4,23.5,28,[['coulissante',60,.5]],{c:[0,1]}),mur(21,21.4,23.646,21.4,[],{c:[1,0]}),
       mur(18.6,0,18.6,4.9,[['pliante',36,.6]],{c:[1,0]}),mur(18.454,4.9,21,4.9,[],{c:[0,1]}),mur(13.854,17.5,21,17.5,[['battante',32,3.3,1]],{c:[0,1]}),mur(14,17.5,14,28)],
      pieces:[['Cuisine et salon',8,7],['Vestiaire',19.8,2],['Salle mécanique',17,23],['Corridor',23,13],['Salle de bain',31,13],['Chambre',30,5],['Garde-robe',22.2,3],['Chambre 2',30,22],['Garde-robe 2',22.2,25]]}}},
 {nom:'Plain-pied en L',dit:'52 × 28 pi sur dalle, trois chambres, bureau, garage double de 24 × 24 pi',cadre:[52,52],d:[0,3,0,1,0,1,2,3],cotes:[24,24,24,24,4,28,52,28],v:[24,24,24,24,4,28,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,2.6,48),fen(0,12.6,48),porte(0,19.8),porte(2,3.9,195,{t:'garage'}),fen(3,10,48,44),fen(5,3.5,48),fen(5,14,60),fen(5,21,60,24),fen(6,3,72,24),porte(6,11,60.5),fen(6,18.5,48,44),fen(6,24,48,44),fen(6,34.8,30,54),fen(6,44.5,60),fen(7,4.5,48),fen(7,18.5,36,48)],
      murs:[mur(24,24.2292,48,24.2292,[['battante',34,5,1]],{p:1,e:5.5,iso:1}),mur(19.5,24,19.5,52,[['libre',36,13.5]]),
       mur(0,37.65,19.5,37.65,[['battante',30,6.3,2],['battante',30,9.75,0]]),mur(0,41.25,19.5,41.25,[['battante',28,2,1],['battante',30,8.6,3],['battante',30,12.2,1]]),mur(6.2,37.65,6.2,41.25),mur(12.2,41.25,12.2,52),mur(9.9,24,9.9,37.65),
       mur(0,35.05,6.3458,35.05,[['coulissante',60,.4]],{c:[1,0]}),mur(6.2,35.05,6.2,37.65),mur(13.4042,35.05,19.5,35.05,[['coulissante',48,.95]],{c:[0,1]}),mur(13.55,35.05,13.55,37.65),
       mur(26.2042,34,52,34,[['battante',28,9.9,0],['battante',30,15.1,0]],{c:[0,1]}),mur(26.35,24,26.35,34,[['coulissante',48,.5],['battante',32,5.8,0]]),mur(28.8,24,28.8,29.6,[],{c:[1,0]}),mur(26.35,29.6,28.9458,29.6,[],{c:[1,0]}),
       mur(35.15,24,35.15,34,[['battante',30,.6,0]]),mur(40.95,24,40.95,34),mur(35.15,29.2,40.95,29.2)],
      pieces:[['Garage',36,10,1],['Cuisine et salon',45,43],['Vestiaire',27.5,26],['Buanderie et mécanique',32,30],['Salle d’eau',38,26.5],['Garde-manger',38,31],['Bureau',46,29],['Corridor',13,39.5],['Chambre',5,30],['Garde-robe',3,36.4],['Chambre 2',15,30],['Garde-robe 2',17,36.4],['Chambre principale',6,47],['Garde-robe 3',3,39.5],['Salle de bain',16,47]]}}},
 {nom:'Maison étroite',dit:'20 × 36 pi, sous-sol, deux étages, trois chambres et un bureau',cadre:[20,36],v:[20,36,0,0],bat:{n:2,ss:1},reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   3:{esc:esc(17.63,13.785,1),murs:[mur(15.9,0,15.9,36,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{esc:esc(17.796,13.785,1,{large:40}),baies:[fen(0,2.4,60,24),porte(0,11.6),fen(1,29,24,54),fen(2,5.3,60,44),porte(2,13.5,60.5),fen(3,4.5,48),fen(3,17,48),fen(3,25.5,48)],murs:SEJOUR20,
      pieces:[['Cuisine et salon',7,16],['Vestiaire',18,2.5],['Escalier',17.8,13],['Salle d’eau',18,25],['Garde-manger',18,32]]},
   1:{baies:[fen(0,3.5,60),fen(0,14,48),fen(1,29,36),fen(2,2.7,60),fen(2,12.3,60),fen(3,2.5,36),fen(3,30,36)],murs:CHAMBRES20,pieces:NOMS20}}},
 {nom:'Chambre au-dessus du garage',dit:'28 × 28 pi sur sous-sol, garage de 14 × 28 pi sous la chambre principale, quatre chambres',cadre:[42,28],v:[42,28,0,0],bat:{n:2,ss:1},niveaux:{
   3:{rec:[null,168,null,null],esc:esc(15.73,11.585,1),pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(15.73,11.585,1),
      baies:[fen(0,4,60,24),porte(0,14.7),fen(0,24.3,24,54),porte(0,30.4,111,{t:'garage'}),fen(1,12,48,44),porte(2,2),fen(2,16,48,44),porte(2,21.8,60.5),fen(2,32.5,60,44),fen(3,3.5,48),fen(3,17,48)],
      murs:[mur(27.7708,0,27.7708,28,[['battante',34,6.3,0]],{p:1,e:5.5,iso:1}),mur(14,0,14,17.6,[['libre',48,.6]],{c:[1,0],p:1,e:5.5}),mur(14,17.8,14,28,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:132,c:2}}),
       mur(20.8542,17.45,27.8,17.45,[['battante',28,2,2]],{c:[0,1]}),mur(21,0,21,17.45,[['pliante',36,.6],['battante',30,9.3,0]]),mur(21,13.45,27.8,13.45),mur(23.4,0,23.4,6.5958,[],{c:[1,0]}),mur(21,4.75,23.4,4.75),mur(23.4,6.45,27.8,6.45,[['battante',30,.5,0]])],
      pieces:[['Garage',35,12,1],['Cuisine et salon',7,8],['Vestiaire',22.2,2.5],['Salle d’eau',25.5,3],['Vestibule',24,11],['Garde-manger',24,15.5]]},
   1:{sens:0,baies:[fen(0,4,60),fen(0,16,36),fen(0,23,30,54),fen(0,32,60),fen(1,6,48),fen(1,21,48),fen(2,4,36),fen(2,14.5,30,54),fen(2,22.5,30,54),fen(2,32.5,60),fen(3,4,36),fen(3,19,36)],
      murs:[mur(14,0,14,28,[['battante',30,1.5,1],['battante',30,17,1]]),mur(0,12.75,14,12.75,[['coulissante',60,.5]]),mur(0,15.3,14,15.3,[['coulissante',60,7.4]]),mur(7.05,12.75,7.05,15.3),
       mur(21,0,21,17.1958,[],{c:[1,0]}),mur(20.8542,17.05,42,17.05,[['battante',30,7.8,0]],{c:[0,1]}),mur(14,20.85,32.4458,20.85,[['battante',30,1,1],['battante',32,9.1,1]],{c:[1,0]}),mur(32.3,17.05,32.3,20.85,[['battante',30,.4,0]]),mur(32.3,20.85,32.3,28,[['coulissante',60,.6]]),
       mur(27.8542,0,27.8542,17.05,[['battante',30,2,3],['battante',28,10.5,1]]),mur(21,8.75,27.8542,8.75),mur(22.45,20.85,22.45,28),mur(29.75,20.85,29.75,28)],
      pieces:[['Corridor',19,10],['Chambre',7,6],['Garde-robe',3.5,14],['Chambre 2',7,21],['Garde-robe 2',10.5,14],['Chambre principale',35,8],['Salle de bain',24,4],['Garde-robe 3',24,13],['Salle de bain 2',18,24],['Buanderie',26,24],['Chambre 3',37,22],['Garde-robe 4',31,24]]}}},
 {nom:'Quatre versants',dit:'32 × 28 pi, sous-sol, deux étages, quatre chambres, toit sans pignon',cadre:[32,28],v:[32,28,0,0],bat:{n:2,ss:1},pig:[0,0,0,0],niveaux:{
   3:{esc:esc(17.73,11.585,1),pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(17.73,11.585,1),murs:JOUR32,pieces:LIEUX32,
      baies:[fen(0,1.3,48,24),fen(0,7,60,24),porte(0,16.8),fen(0,27,48),fen(1,4,48),fen(1,19,48,44),fen(2,1.3,48,44),porte(2,7.4,60.5),fen(2,18.5,60,24),fen(2,26.7,48),fen(3,4,60),fen(3,18,48)]},
   1:{sens:0,murs:NUIT32,pieces:NOMS32,
      baies:[fen(0,7,54),fen(0,14.5,36),fen(0,20.5,54),fen(1,5,36),fen(1,20,36),fen(2,7,54),fen(2,14.8,30,54),fen(2,20.5,54),fen(3,5,36),fen(3,20,36)]}}},
 {nom:'Étage en retrait',dit:'40 × 28 pi sur sous-sol, étage de 24 × 28 pi, chambre principale au rez-de-chaussée',cadre:[40,28],v:[40,28,0,0],bat:{n:2,ss:1},niveaux:{
   3:{esc:esc(13.73,11.585,1),murs:[mur(12,0,12,28,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}}),mur(24,0,24,28,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(13.73,11.585,1),
      baies:[fen(0,3.5,60),porte(0,13.2),fen(0,26.5,60,24),fen(0,33,60,24),fen(1,5,60),fen(1,17,60),fen(2,3,60,24),porte(2,9.5,60.5),fen(2,18,48,44),fen(2,31,60),fen(3,3.5,36),fen(3,14.5,30,54)],
      murs:[mur(12,0,12,28,[['battante',30,1,1],['battante',30,17.2,1]],{p:1,e:5.5}),mur(24,0,24,6.3,[],{p:2,c:[1,0],pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(24,6.5,24,17.7,[],{c:[0,0],p:1,e:5.5}),mur(24,17.9,24,28,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:132,c:2}}),
       mur(0,9.65,12,9.65),mur(0,15.45,12,15.45,[['battante',30,3.5,0],['battante',24,8.6,0]]),mur(8.65,9.65,8.65,15.45),
       mur(19.0042,6.65,24,6.65,[['pliante',36,.9]],{c:[0,1]}),mur(19.0042,17.55,24,17.55,[['battante',28,1,0]],{c:[0,1]}),mur(19.15,6.65,19.15,17.55,[['battante',30,3,0]]),mur(19.15,9.05,24,9.05),mur(19.15,14.35,24,14.35)],
      pieces:[['Cuisine et salon',32,14],['Bureau',6,5],['Salle de bain',4,12.5],['Garde-robe',10,12.5],['Chambre principale',6,21],['Vestiaire',21.5,8],['Salle d’eau',21.5,12],['Garde-manger',21.5,16]]},
   1:{sens:0,rec:[null,192,null,null],baies:[fen(0,3.5,60),fen(0,15,60),fen(2,6,30,54),fen(2,15.5,60),fen(3,4,36),fen(3,20,36)],
      murs:[mur(12,0,12,28,[['battante',30,1.5,1],['battante',30,17,1]]),mur(12,20.45,24,20.45,[['battante',30,.6,1],['battante',32,8.09,1]]),mur(19.7,20.45,19.7,28),
       mur(0,12.6,12,12.6,[['coulissante',48,.7]]),mur(0,15.15,12,15.15,[['coulissante',48,6.6]]),mur(6.1,12.6,6.1,15.15)],
      pieces:[['Salle familiale',19,8],['Chambre',6,6],['Garde-robe',3,13.9],['Chambre 2',6,22],['Garde-robe 2',9,13.9],['Salle de bain',16,24],['Buanderie',22,24]]}}},
 {nom:'Maison de ville',dit:'20 × 36 pi sur dalle, trois étages, trois chambres ; murs mitoyens coupe-feu à vérifier',cadre:[20,36],v:[20,36,0,0],bat:{n:3,ss:0},reglages:{sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{esc:esc(17.796,13.785,1,{large:40}),baies:[fen(0,1.2,48,24),fen(0,6.3,48,24),porte(0,11.6),fen(2,1.2,24,54),porte(2,6.5),fen(2,12.85,54,24)],
      murs:[mur(15.9,0,15.9,36,[['pliante',36,.5],['libre',36,4.5],['battante',28,20.2,0],['pliante',48,27.5]],{p:1,e:5.5}),mur(15.9,4.6,20,4.6),mur(15.9,19.7,20,19.7),mur(15.9,24.05,20,24.05),
       mur(0,24.05,15.9,24.05,[['libre',36,11.5]]),mur(11.2,0,11.2,24.05,[['battante',30,6.3,1],['battante',30,11.8,1],['battante',32,18,1]]),mur(0,10.55,11.2,10.55),mur(2.7542,16.35,11.2,16.35,[],{c:[0,1]}),mur(2.9,10.55,2.9,16.35)],
      pieces:[['Corridor',13.7,12],['Vestiaire',18,2.5],['Escalier',17.8,13],['Bureau',6,5],['Salle de bain',7,13],['Salle mécanique',6,20],['Rangement',18,22],['Salle familiale',7,30],['Rangement 2',18,30]]},
   1:{esc:esc(17.796,13.785,1,{large:40}),baies:[fen(0,2,60),fen(0,9,60),fen(2,5.3,60,44),fen(2,13,60)],murs:SEJOUR20,
      pieces:[['Cuisine et salon',7,16],['Rangement',18,2.5],['Escalier',17.8,13],['Salle d’eau',18,25],['Garde-manger',18,32]]},
   2:{baies:[fen(0,3.5,60),fen(0,14,48),fen(2,2.7,60),fen(2,12.3,60)],murs:CHAMBRES20,pieces:NOMS20}}},
 {nom:'Duplex',dit:'28 × 36 pi, sous-sol, un logement de deux chambres par étage ; séparation coupe-feu et issues à vérifier',cadre:[28,36],v:[28,36,0,0],bat:{n:2,ss:1},niveaux:{
   3:{esc:esc(16.15,11.585,1,{large:46}),pieces:[['Sous-sol commun',6,6]]},
   0:{sens:0,esc:esc(16.15,11.585,1,{large:46}),
      baies:[fen(0,4,60,24),porte(0,14.6),fen(0,20.5,60),fen(1,4,36),fen(1,15.5,30,54),fen(1,27,48),fen(2,4,60),fen(2,15.5,48,44),porte(2,21.5,60.5),fen(3,9,48),fen(3,24,60)],
      murs:[mur(14,0,14,36,[['battante',34,.5,1],['battante',32,16.85,1],['libre',36,20.5]],{p:1,e:5.5}),mur(18.3,0,18.3,20.7458,[],{c:[1,0]}),mur(14,20.6,18.3,20.6),...LOGEMENT28],pieces:[...NOMS28,['Entrée commune',16,3]].filter(q=>q[0]!=='Escalier')},
   1:{sens:0,baies:[fen(0,4,60),fen(0,14.7,36),fen(0,20.5,60),fen(1,4,36),fen(1,15.5,30,54),fen(1,27,48),fen(2,4,60),fen(2,15.5,48,44),fen(2,22,60),fen(3,9,48),fen(3,24,60)],
      murs:[mur(14,0,14,36,[['libre',48,.8],['battante',32,16.85,1],['libre',36,20.5]]),mur(18.3,0,18.3,20.7458,[],{c:[1,0]}),mur(14,20.6,18.3,20.6),mur(14,6.85,18.3,6.85),...LOGEMENT28],pieces:[...NOMS28,['Coin bureau',16,3]]}}},
 {nom:'Moitié de jumelé',dit:'24 × 32 pi, sous-sol, deux étages, trois chambres ; mur mitoyen coupe-feu à vérifier',cadre:[24,32],v:[24,32,0,0],bat:{n:2,ss:1},reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   3:{esc:esc(17.63,13.185,1),baies:[fen(0,4.5,36),fen(0,17.5,36),fen(1,5,36),fen(1,24,36),fen(2,3.5,36),fen(2,16.5,36)],murs:[mur(15.9,0,15.9,32,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{esc:esc(17.63,13.185,1),
      baies:[fen(0,2,60,24),fen(0,8.4,60,24),porte(0,17.2),fen(1,10,24,54),fen(1,24.5,48),fen(2,2,48),fen(2,10.5,48,44),porte(2,17.5,60.5)],
      murs:[mur(15.9,0,15.9,32,[['libre',48,.8],['libre',36,18.25]],{p:1,e:5.5}),mur(15.9,22.2,24,22.2,[['battante',30,1.2,1]]),mur(21.25,0,21.25,4.8958,[['pliante',36,.6]],{c:[1,0]}),mur(21.25,4.75,24,4.75),
       mur(19.3,7.7042,19.3,18.9958,[],{c:[0,0]}),mur(19.3,7.85,24,7.85,[['battante',30,.6,1]]),mur(19.3,18.85,24,18.85,[['battante',32,.5,0]]),mur(19.3,13.35,24,13.35)],
      pieces:[['Cuisine et salon',7,16],['Entrée',18,4],['Vestiaire',22.5,2.5],['Salle d’eau',21.5,10.5],['Buanderie',21.5,16],['Bureau',20,27]]},
   1:{baies:[fen(0,3.5,60),fen(0,12.7,30,54),fen(0,17.8,36,54),fen(1,24.5,48),fen(2,4,60),fen(2,15.2,60)],
      murs:[mur(12.4,0,12.4,32,[['battante',30,8.6,1],['battante',30,17.9,1]]),mur(12.4,22,24,22,[['battante',30,.5,1],['battante',28,7.9,0]]),mur(0,14.55,12.4,14.55,[['coulissante',48,.8]]),mur(0,17.1,12.4,17.1,[['coulissante',48,6.9]]),mur(6.35,14.55,6.35,17.1),
       mur(15.75,0,15.75,8.6458,[['battante',30,2.6,0]],{c:[1,0]}),mur(15.75,8.5,24,8.5,[['battante',30,4.4,1]]),mur(19.3,8.5,19.3,22),mur(19.3,13.75,24,13.75)],
      pieces:[['Corridor',14,15],['Chambre',6,7],['Garde-robe',3,15.8],['Chambre principale',6,24],['Garde-robe 2',9.5,15.8],['Chambre 2',18,27],['Garde-robe 3',21.5,18],['Salle de bain',20,4],['Lingerie',21.5,11]]}}},
 {nom:'Bigénération',dit:'32 × 28 pi, sous-sol, deux étages ; logement d’appoint de 20 × 28 pi sur dalle, séparation coupe-feu à vérifier',cadre:[52,28],v:[52,28,0,0],bat:{n:2,ss:1},niveaux:{
   3:{rec:[null,240,null,null],esc:esc(17.73,11.585,1),pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(17.73,11.585,1),
      baies:[fen(0,2,60,24),fen(0,8.6,60,24),porte(0,16.8),fen(0,25,48),porte(0,32.4),fen(0,44.3,60),fen(1,5,48),fen(1,17.5,60),fen(2,1.5,60,44),porte(2,8.5,60.5),fen(2,23,60,24),fen(2,30,48,44),porte(2,38,60.5),fen(2,45,60,44),fen(3,4,60),fen(3,18,48)],
      murs:[mur(31.7708,0,31.7708,28,[['battante',34,18,0]],{p:1,e:5.5}),...JOUR32,
       mur(36.2,0,36.2,14.3458,[['pliante',36,.4],['battante',32,5.2,0]],{c:[1,0]}),mur(36.2,14.2,52,14.2,[['battante',30,6.3,2]]),mur(42,0,42,14.2,[['pliante',36,.4]]),mur(36.2,4.5,42,4.5),mur(38.9,0,38.9,4.5)],
      pieces:[...LIEUX32,['Vestiaire 2',37.5,2],['Garde-robe',40.5,2],['Salle de bain et lavage',39,9],['Chambre',47,7],['Cuisine et salon 2',42,20]]},
   1:{sens:0,rec:[null,240,null,null],murs:NUIT32,pieces:NOMS32,
      baies:[fen(0,3.5,60),fen(0,14.5,36),fen(0,23,60),fen(2,4,60),fen(2,14.8,30,54),fen(2,23,60),fen(3,5,36),fen(3,20,36)]}}},
 {nom:'Chalet à deux versants',dit:'24 × 32 pi, sur dalle, deux chambres, salle mécanique',cadre:[24,32],v:[24,32,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,2,72,20),porte(0,9.45,60.5),fen(0,16,72,20),fen(1,2.2,48),porte(1,7.6),fen(1,25,48),fen(2,3.6,60),fen(2,15.4,60),fen(3,3,48),fen(3,14.9,30,54),fen(3,20.6,48,44),fen(3,26.2,48)],
      murs:[mur(0,21.25,24,21.25,[['coulissante',60,1],['battante',30,8.44,3],['battante',30,11.93,1],['coulissante',60,16.9]]),mur(12,21.25,12,32),
       mur(0,13.1,8.6458,13.1,[],{c:[1,0]}),mur(8.5,13.1,8.5,21.25,[['battante',30,.5,1]]),mur(0,18.7,8.5,18.7),
       mur(15.3542,13.1,24,13.1,[['pliante',36,4.7]],{c:[0,1]}),mur(15.5,13.1,15.5,21.25,[['battante',32,.5,0]]),mur(15.5,18.7,24,18.7),mur(19.5,13.1,19.5,15.7458,[],{c:[1,0]}),mur(19.5,15.6,24,15.6)],
      pieces:[['Cuisine et salon',12,6],['Salle de bain',4,16],['Garde-robe',4,20],['Vestiaire',22,14.4],['Buanderie et mécanique',17,17],['Garde-robe 2',20,20],['Chambre',6,27],['Chambre 2',18,27]]}}},
 {nom:'Chalet à étage partiel',dit:'24 × 32 pi sur dalle, étage de 24 × 20 pi, trois chambres',cadre:[24,32],v:[24,32,0,0],bat:{n:2,ss:0},pig:[1,0,1,0],niveaux:{
   0:{pig:[1,0,0,0],esc:esc(21.9,18.3,1),
      baies:[fen(0,1.6,72,20),porte(0,8.8,60.5),fen(0,14.8,48,20),fen(1,3.4,36),porte(1,7.4),fen(1,27,36),fen(2,2.5,36,44),fen(2,16.2,60),fen(3,3.5,48),fen(3,13,48,44),fen(3,23.5,60)],
      murs:[mur(0,12,24,12,[],{p:2,pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(15.9,12.2,15.9,32,[['battante',30,8,1]],{p:1,e:5.5}),mur(10.5,19.0542,10.5,32,[['battante',28,9.05,1]],{c:[0,1]}),mur(0,21.25,10.5,21.25,[['battante',30,6.3,3]]),
       mur(10.5,19.2,15.9,19.2),mur(10.5,27.55,15.9,27.55),mur(15.9,24.75,24,24.75,[['battante',32,.6,1]]),mur(19.45,0,19.45,2.8958,[],{c:[1,0]}),mur(19.45,2.75,24,2.75,[['pliante',36,.4]])],
      pieces:[['Cuisine et salon',12,6],['Chambre',5,27],['Garde-robe',13,30],['Salle de bain',13,23],['Buanderie et mécanique',20,28],['Vestiaire',21.5,1.5]]},
   1:{rec:[144,null,null,null],sens:0,baies:[fen(0,1.5,36,44),fen(0,19.5,36,44),fen(2,2.5,30,54),fen(2,15,60),fen(3,3,36),fen(3,12.6,60)],
      murs:[mur(16.35,12,16.35,32,[['battante',30,.4,1],['battante',30,10.1,1]]),mur(0,22,16.35,22),mur(13.9042,16.25,16.35,16.25,[],{c:[0,1]}),mur(14.05,16.25,14.05,22,[['coulissante',48,.5]]),mur(13.9042,25.95,16.35,25.95,[],{c:[0,1]}),mur(14.05,25.95,14.05,32,[['coulissante',48,.6]]),mur(16.35,27.2,24,27.2,[['battante',30,.6,1]])],
      pieces:[['Chambre',7,17],['Garde-robe',15,19],['Chambre 2',7,27],['Garde-robe 2',15,29],['Corridor',18,15],['Salle d’eau',20,30]]}}},
 {nom:'Mini-maison',dit:'36 × 12 pi, sur dalle, une chambre',cadre:[36,12],v:[36,12,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,2.5,60),fen(0,13.5,36,48),porte(0,20.9),fen(0,26.5,72,24),porte(1,3.4,60.5),fen(2,2.4,48,44),fen(2,8.4,36,44),fen(2,19.9,30,54),fen(3,3.5,48)],
      murs:[mur(10.05,0,10.05,12,[['battante',30,.4,1],['coulissante',60,4.6]]),mur(10.05,3.85,20.9,3.85,[['battante',30,3.5,1]],{c:[1,0]}),mur(20.75,3.85,20.75,12,[['pliante',60,1.4]]),mur(12.45,3.85,12.45,12),mur(18.05,3.85,18.05,12)],
      pieces:[['Cuisine et salon',28,6],['Chambre',5,6],['Garde-robe',11.2,8],['Salle de bain',15,8],['Buanderie et mécanique',19.4,8]]}}},
 {nom:'Garage simple',dit:'14 × 24 pi, murs de 8 pi en 2 × 4, porte de 9 pi',cadre:[14,24],v:[14,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{baies:[porte(0,2.4,111,{t:'garage'}),porte(1,3),fen(1,13,48,44),fen(3,10,48,44)]}}},
 {nom:'Garage triple',dit:'36 × 24 pi, murs de 9 pi en 2 × 4, portes de 16 et de 9 pi',cadre:[36,24],v:[36,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{H:9,baies:[porte(0,3.5,195,{t:'garage'}),porte(0,23.25,111,{t:'garage'}),porte(1,2),fen(1,13,48,44),fen(2,7,48,44),fen(2,25,48,44),fen(3,10,48,44)]}}},
 {nom:'Garage et logement',dit:'24 × 28 pi sur dalle, logement d’une chambre à l’étage ; séparation coupe-feu à vérifier',cadre:[24,28],v:[24,28,0,0],bat:{n:2,ss:0},reglages:{sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{esc:esc(17.796,9.385,1,{large:40}),baies:[porte(0,3.5,111,{t:'garage'}),porte(0,16.3),fen(1,18.7,54),porte(2,1.6),fen(2,13,48,44),fen(3,11,48,44)],
      murs:[mur(15.9,0,15.9,28,[['battante',34,.4,1],['battante',36,18,1]],{p:1,e:5.5,iso:1}),mur(19.75,0,19.75,15.4458,[],{c:[1,0],iso:1}),mur(15.9,15.3,19.75,15.3,[],{iso:1}),mur(19.75,15.3,24,15.3,[['battante',32,.385,0]])],
      pieces:[['Entrée du logement',17.6,2],['Rangement',21.5,7],['Atelier',20,22]]},
   1:{sens:0,baies:[fen(0,3,60),fen(0,16.7,30,54),fen(1,5,36),fen(1,19,60),fen(2,2.5,60),fen(2,13,48,44),fen(3,3,60),fen(3,18,48)],
      murs:[mur(0,14.9,15.9,14.9,[['battante',30,6.4,2],['battante',30,11.2,0]],{c:[1,0]}),mur(15.9,4.5542,15.9,15.0458,[],{c:[0,0]}),mur(15.9,4.7,24,4.7),mur(10.45,0,10.45,14.9,[['battante',28,1.5,0]]),mur(10.45,6.35,15.9,6.35),mur(19.75,4.7,19.75,15.0458,[],{c:[1,0]}),mur(19.75,14.9,24,14.9,[['battante',32,.385,0]])],
      pieces:[['Cuisine et salon',12,21],['Chambre',5,7],['Garde-robe',13,3],['Salle de bain',13,10],['Buanderie et rangement',21.5,7]]}}},
 {nom:'Atelier',dit:'30 × 40 pi, murs de 12 pi, porte de 12 pi sur 10 pi',cadre:[30,40],v:[30,40,0,0],bat:{n:1,ss:0},niveaux:{
   0:{H:144,baies:[porte(0,4,147,{t:'garage',...HAUT}),porte(0,22.5),fen(1,8,48,84,HAUT),fen(1,26,48,84,HAUT),fen(2,13,48,84,HAUT),porte(2,3),fen(3,10,48,84,HAUT),fen(3,26,48,84,HAUT)],pieces:[['Atelier',15,20]]}}},
 {nom:'Rallonge à deux étages',dit:'16 × 20 pi, contre la maison existante ; salle familiale, chambre et salle de bain à l’étage',cadre:[16,20],v:[16,20,0,0],bat:{n:2,ss:0},reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{exi:[null,null,1,null],sens:0,baies:[fen(0,1.8,60,24),fen(0,9.2,60,24),porte(1,5,60.5),fen(1,13,48),fen(3,4,48),fen(3,12,48)],pieces:[['Salle familiale',8,10]]},
   1:{sens:0,baies:[fen(0,2,60),fen(0,9,60),fen(1,5,36),fen(3,3,30,54),fen(3,12,36)],
      murs:[mur(0,12.45,7.15,12.45,[],{c:[1,0]}),mur(7,12.3042,7,20,[['battante',30,2,1]],{c:[0,1]}),mur(10.65,12.45,16,12.45,[],{c:[0,1]}),mur(10.8,12.3042,10.8,20,[['battante',28,2,0]],{c:[0,1]})],
      pieces:[['Chambre principale',8,6],['Salle de bain',3.5,16],['Garde-robe',13.5,16]]}}},
 {nom:'Solarium',dit:'16 × 12 pi, un seul versant contre la maison existante',cadre:[16,12],v:[16,12,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:3},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,1.2,48,24),fen(0,5.9,48,24),fen(0,10.6,48,24),fen(1,1.2,48,24),porte(1,6,60.5),fen(3,1.2,48,24),fen(3,6.6,48,24)],pieces:[['Solarium',8,6]]}}},
 {nom:'Garage contre la maison',dit:'16 × 24 pi sur dalle, murs en 2 × 4, porte de 9 pi, contre la maison existante',cadre:[16,24],v:[16,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[0,1,0,0],niveaux:{
   0:{exi:[null,null,null,1],baies:[porte(0,3.4,111,{t:'garage'}),fen(1,8,48,44),porte(2,2.5),fen(2,9,48,44)]}}},
 {nom:'Remise',dit:'12 × 16 pi, murs de 8 pi en 2 × 4, porte de garage de 6 pi et porte de côté',cadre:[12,16],v:[12,16,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{baies:[porte(0,2.9,75,{t:'garage'}),porte(1,9.5),fen(1,3,36,44),fen(3,6.5,36,44)],pieces:[['Remise',6,8]]}}},
 {nom:'Garage et atelier',dit:'24 × 36 pi, murs de 9 pi en 2 × 4, porte de 16 pi ; atelier fermé de 12 pi au fond',cadre:[24,36],v:[24,36,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{H:9,baies:[porte(0,3.85,195,{t:'garage'}),porte(1,2),fen(1,12,48,44),fen(1,28,48,44),porte(2,2),fen(2,9,60,44),fen(3,3,48,44),fen(3,17,48,44)],
      murs:[mur(0,24,24,24,[['battante',36,10.5,1]])],pieces:[['Atelier',12,30]]}}},
 {nom:'Garage haut',dit:'18 × 44 pi, murs de 16 pi, porte de 12 pi sur 14 pi, pour un véhicule récréatif',cadre:[18,44],v:[18,44,0,0],bat:{n:1,ss:0,chauffe:0},niveaux:{
   0:{H:192,baies:[porte(0,2.875,147,{t:'garage',haut:169.5}),porte(1,3),fen(1,12,48,126,{haut:169.5}),fen(1,28,48,126,{haut:169.5}),porte(2,7.4),fen(3,12,48,126,{haut:169.5}),fen(3,28,48,126,{haut:169.5})]}}},
 {nom:'Écurie',dit:'32 × 36 pi, murs de 10 pi ; quatre stalles, sellerie, allée de 12 pi ; règles agricoles à confirmer',cadre:[32,36],v:[32,36,0,0],bat:{n:1,ss:0,chauffe:0},niveaux:{
   0:{H:10,baies:[porte(0,11.375,111,{t:'garage',haut:97.5}),fen(1,4,48,60,{haut:96}),fen(1,16,48,60,{haut:96}),porte(1,26),fen(1,31,36,60,{haut:96}),porte(2,11.375,111,{t:'garage',haut:97.5}),fen(3,4,48,60,{haut:96}),fen(3,16,48,60,{haut:96}),fen(3,28,48,60,{haut:96})],
      murs:[mur(10,0,10,36,[['double',48,3.6,0],['double',48,15.6,0],['battante',36,28,1]]),mur(22,0,22,36,[['double',48,3.6,1],['double',48,15.6,1],['battante',36,28,0]]),mur(0,12,10,12),mur(0,24,10,24),mur(22,12,32,12),mur(22,24,32,24)],
      pieces:[['Allée',16,18],['Stalle',5,6],['Stalle 2',5,18],['Stalle 3',27,6],['Stalle 4',27,18],['Sellerie',5,30],['Foin et grain',27,30]]}}},
 {nom:'Cabanon de piscine',dit:'20 × 12 pi, murs de 8 pi en 2 × 4 ; rangement et filtration, cabine, salle d’eau',cadre:[20,12],v:[20,12,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{baies:[fen(0,2.6,48,44),porte(0,10.1),fen(1,4.75,30,54),fen(2,2,30,54),fen(2,13,48,44),porte(3,2.9,75,{t:'garage'})],
      murs:[mur(9,0,9,12),mur(14.4,0,14.4,12,[['battante',30,6.5,0]])],
      pieces:[['Rangement et filtration',4.5,6],['Cabine',11.7,6],['Salle d’eau',17,6]]}}},
 {nom:'Rallonge de côté',dit:'16 × 24 pi, contre la maison existante ; chambre, garde-robe et salle de bain',cadre:[16,24],v:[16,24,0,0],bat:{n:1,ss:0},pig:[0,1,0,0],reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{exi:[null,null,null,1],sens:0,baies:[fen(0,2,60),fen(0,9,60),fen(1,5.5,60),fen(2,7.3,30,54),fen(2,12.4,30,54)],
      murs:[mur(0,15.05,16,15.05,[['battante',30,.6,0],['battante',28,11.9,1]]),mur(4.15,15.05,4.15,24,[['battante',30,2.5,0]]),mur(10.75,15.05,10.75,24)],
      pieces:[['Chambre principale',8,7],['Corridor',2,19],['Salle de bain',7.5,20],['Garde-robe',13,20]]}}},
 {nom:'Vestibule d’entrée',dit:'10 × 8 pi, contre la maison existante ; porte d’entrée et garde-robe',cadre:[10,8],v:[10,8,0,0],bat:{n:1,ss:0},pig:[1,0,0,0],reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{exi:[null,null,1,null],baies:[porte(0,4.2),fen(1,2.4,36)],murs:[mur(2.9,0,2.9,8,[['coulissante',60,1]])],pieces:[['Vestibule',6,4],['Garde-robe',1.6,4]]}}},
 {nom:'Garage double et buanderie',dit:'32 × 24 pi sur dalle, contre la maison existante ; porte de 16 pi, vestibule et buanderie',cadre:[32,24],v:[32,24,0,0],bat:{n:1,ss:0},pig:[0,1,0,0],niveaux:{
   0:{H:9,exi:[null,null,null,1],baies:[porte(0,1.6),porte(0,11.75,195,{t:'garage'}),fen(1,9,48,44),porte(2,2),fen(2,13,48,44),fen(2,25,60,44)],
      murs:[mur(8,0,8,24,[['battante',34,6,0]],{e:5.5,iso:1}),mur(0,11.5,8,11.5,[['battante',32,.6,1]]),mur(5.45,0,5.45,5.3458,[['coulissante',48,.42]],{c:[1,0]}),mur(5.45,5.2,8,5.2)],
      pieces:[['Garage',20,12,1],['Vestibule',3,8],['Vestiaire',6.6,3],['Buanderie',4,18]]}}},
 {nom:'Bureaux',dit:'36 × 28 pi sur dalle ; réception, trois bureaux, salle de réunion ; accès sans obstacles et issues à vérifier',cadre:[36,28],v:[36,28,0,0],bat:{n:1,ss:0},niveaux:{
   0:{H:9,baies:[fen(0,1.2,36,24),porte(0,5.5),fen(0,9.9,36,24),fen(0,16.5,60),fen(0,28.5,60),fen(1,5,48),porte(1,13.6),fen(1,21,48),fen(2,2.5,60),fen(2,14,60),porte(2,23.4),fen(2,31,24,54),fen(3,11,48),fen(3,18,60)],
      murs:[mur(0,17.35,36,17.35,[['battante',36,3.5,3],['battante',36,8.04,1],['battante',36,20.65,3],['battante',36,25.05,1]]),mur(14,0,14,13.196,[],{c:[1,0]}),mur(13.854,13.05,36,13.05,[['battante',36,7,2],['battante',36,11.35,0]],{c:[0,1]}),
       mur(25,0,25,13.05),mur(25,17.35,25,28),mur(14,17.35,14,28),mur(7.75,17.35,7.75,28)],
      pieces:[['Réception',7,8],['Bureau',19,6],['Bureau 2',30,6],['Salle de réunion',19,23],['Bureau 3',30,23],['Salle de toilettes',4,23],['Salle mécanique',11,23]]}}},
 {nom:'Local commercial',dit:'28 × 48 pi sur dalle, murs de 10 pi ; vitrine, arrière-boutique ; accès sans obstacles et issues à vérifier',cadre:[28,48],v:[28,48,0,0],bat:{n:1,ss:0},niveaux:{
   0:{H:10,baies:[fen(0,1.8,96,20,{haut:96}),porte(0,12.4),fen(0,18.2,96,20,{haut:96}),fen(1,6,72,44),fen(1,18,72,44),fen(1,41,48),porte(2,9.32),porte(2,16.75,75,{t:'garage'}),fen(3,6,48,54),fen(3,24,72,44),fen(3,36,72,44)],
      murs:[mur(0,31,28,31,[['libre',40,14.91]]),mur(15.1,31,15.1,48,[['battante',36,3,1]]),mur(19.05,31,19.05,48,[['battante',36,1.2,0],['battante',36,7.75,0]]),mur(19.05,38.15,28,38.15)],
      pieces:[['Salle de vente',14,15],['Corridor',17,40],['Arrière-boutique',7,40],['Salle de toilettes',23,34.5],['Bureau',23,43]]}}},
 {nom:'Garage de mécanique',dit:'44 × 32 pi sur dalle, murs de 12 pi, deux portes de 12 pi ; réception, bureau ; accès et issues à vérifier',cadre:[44,32],v:[44,32,0,0],bat:{n:1,ss:0},niveaux:{
   0:{H:144,baies:[porte(0,1.9,147,{t:'garage',...HAUT}),porte(0,17.7,147,{t:'garage',...HAUT}),porte(0,33.2),fen(0,37.6,60,30),fen(1,3.5,48),fen(1,23,60),porte(2,8.3),fen(2,20,48,84,HAUT),porte(2,28.5),fen(2,34,48,84,HAUT),fen(3,6,48,84,HAUT),fen(3,18,48,84,HAUT)],
      murs:[mur(32,0,32,32,[['battante',36,5.6,1],['battante',36,24.04,1]],{e:5.5,iso:1}),mur(32,11.5,44,11.5,[['libre',36,.5]]),mur(36.1,11.5,36.1,32,[['battante',36,.8,0],['battante',36,8.35,0]]),mur(36.1,19.15,44,19.15)],
      pieces:[['Réception',38,6],['Corridor',34,20],['Salle de toilettes',40,15],['Bureau',40,25]]}}},
 {nom:'Camp de chasse',dit:'20 × 32 pi sur dalle ; pièce commune, dortoir, salle d’eau, tambour et remise à bois',cadre:[20,32],v:[20,32,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[porte(0,3.4),fen(0,11.5,48,44),porte(1,1.6),fen(1,7.6,60),porte(1,15.5),fen(1,23.2,24,54),fen(2,7,60),fen(2,13.5,60),fen(3,12.6,60),fen(3,19,60)],
      murs:[mur(0,6.2,20,6.2,[['battante',32,.9,1]]),mur(7.9,0,7.9,6.2,[['battante',32,1.5,0]]),mur(0,21.3,20,21.3,[['battante',30,1,1],['battante',30,15.1,1]]),mur(13.7,21.3,13.7,32,[['battante',30,6.5,0]]),mur(13.7,27.2,20,27.2)],
      pieces:[['Tambour',4,3],['Remise à bois',14,3],['Cuisine et salon',10,14],['Dortoir',6,27],['Salle d’eau',17,24],['Rangement',17,29.5]]}}},
 {nom:'Cabane à sucre',dit:'32 × 20 pi sur dalle, murs de 9 pi en 2 × 4 ; bouilloire, embouteillage, rangement, remise à bois',cadre:[32,20],v:[32,20,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},niveaux:{
   0:{H:9,baies:[porte(0,12.5),fen(0,17,48),fen(0,24.5,60),fen(1,4,48),porte(1,11),fen(2,2,48),fen(2,13,60),porte(3,5.4,111,{t:'garage'})],
      murs:[mur(10,0,10,20,[['battante',36,12,0]]),mur(22,0,22,20,[['battante',30,4,0],['battante',30,12,0]]),mur(22,10,32,10)],
      pieces:[['Remise à bois',5,10],['Bouilloire',16,10],['Embouteillage',27,5],['Rangement',27,15]]}}},
 {nom:'Garage et rangement',dit:'22 × 24 pi sous un seul versant ; garage de 13 pi et rangement de 9 pi',cadre:[22,24],v:[22,24,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,3],reglages:{S:3},niveaux:{
   0:{baies:[porte(0,2,111,{t:'garage'}),fen(1,5,36,44),porte(1,16),fen(2,13.5,48,44),porte(3,18.6)],murs:[mur(13,0,13,24,[['battante',36,10,0]],{p:1,e:5.5,haut:{t:1}})],pieces:[['Rangement',18,12]]}}},
 {nom:'Remise à machinerie',dit:'48 × 30 pi, murs de 14 pi, trois portes de 12 pi ; deux places pour la machinerie et un atelier fermé',cadre:[48,30],v:[48,30,0,0],bat:{n:1,ss:0,chauffe:0},niveaux:{
   0:{H:168,baies:[porte(0,1.875,147,{t:'garage',haut:145.5}),porte(0,17.875,147,{t:'garage',haut:145.5}),porte(0,33.875,147,{t:'garage',haut:145.5}),porte(1,3),fen(1,12,60,48),fen(1,21,60,48),fen(2,5.5,60,48),porte(2,22),fen(2,37.5,48,102,{haut:145.5}),porte(3,23.5),fen(3,9,48,102,{haut:145.5})],
      murs:[mur(32,0,32,30,[['battante',36,13,0]])],pieces:[['Atelier',40,15]]}}},
 {nom:'Pavillon de cour',dit:'24 × 26 pi sur dalle, logement d’appoint d’une chambre ; règlement municipal à vérifier',cadre:[24,26],v:[24,26,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,2,72,24),porte(0,10.2),fen(0,16.5,60),fen(1,5,48,44),fen(1,15.2,24,54),porte(2,2.8),fen(2,7.4,24,54),fen(2,15.6,60),fen(3,4.5,60),fen(3,15.5,60)],
      murs:[mur(0,13.2,24,13.2,[['libre',36,11.95]]),mur(12,13.2,12,26,[['battante',30,.55,1]]),mur(9.55,17.3,9.55,26,[['coulissante',72,1.2]],{c:[0,1]}),mur(9.404,17.3,12,17.3,[],{c:[0,1]}),
       mur(12,19.7,24,19.7,[['battante',32,.4,1]]),mur(15.9,13.2,15.9,19.7,[['battante',32,1.6,0]])],
      pieces:[['Cuisine et salon',8,6],['Chambre',5,20],['Garde-robe',10.8,22],['Corridor',14,16.5],['Salle de bain',20,16.5],['Buanderie et mécanique',18,23]]}}},
 {nom:'Plain-pied sans marche',mots:'personne âgée, aînés, retraite, mobilité réduite, fauteuil roulant, accessible',dit:'44 × 28 pi sur dalle basse, toit à quatre versants, deux chambres, portes de 36 po, corridor de 48 po',cadre:[44,28],v:[44,28,0,0],bat:{n:1,ss:0,hors:6},pig:[0,0,0,0],niveaux:{
   0:{baies:[fen(0,1.2,48,24),fen(0,7,48,24),porte(0,14.6),fen(0,24,36,44),fen(0,33.2,48),fen(0,39,48),fen(1,3.5,48),fen(1,16,60),fen(2,1,48),porte(2,25.5,60.5),fen(2,32.8,48,44),fen(3,4,48),fen(3,16.5,60)],
      murs:[mur(22,0,22,28,[['libre',48,11.77],['battante',30,24,0]]),mur(22,12,44,12,[['battante',36,2.7,0],['battante',36,8.55,0]]),mur(34.2,12,34.2,28,[['battante',36,.6,0],['coulissante',72,6.5]]),mur(22,16.5,34.2,16.5,[['battante',36,3.9,1]]),
       mur(30,0,30,12),mur(32.5,0,32.5,6.9,[['coulissante',60,.5]],{c:[1,0]}),mur(30,6.9,32.646,6.9,[],{c:[1,0]}),mur(31.7,16.5,31.7,28),mur(22,23.9,31.7,23.9),
       mur(19.5,0,19.5,5.5,[['coulissante',48,.4]],{c:[1,0]}),mur(19.354,5.5,22,5.5,[],{c:[0,1]})],
      pieces:[['Cuisine et salon',10,14],['Vestiaire',20.8,3],['Buanderie et mécanique',26,5],['Chambre',38,5],['Garde-robe',31.3,3],['Corridor',28,14.2],['Salle de bain',27,20],['Garde-manger',27,26],['Chambre principale',39,20],['Garde-robe 2',33,22]]}}},
 {nom:'Bungalow en T',dit:'44 × 26 pi, avancée de 16 × 8 pi, sur dalle, trois chambres, deux salles de bain',cadre:[44,34],d:[0,3,0,1,0,1,2,3],cotes:[14,8,16,8,14,26,44,26],v:[14,8,16,8,14,26,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,3,60),fen(1,2,48,24),fen(2,1.6,72,24),fen(2,8.2,72,24),fen(3,2,48,24),porte(4,1.6),fen(4,8.5,36,44),fen(5,9,30,54),fen(5,16.5,48),fen(6,3.5,60),fen(6,15.5,48,44),porte(6,21,60.5),fen(6,34.5,60),fen(7,2.5,48),fen(7,11.5,30,54),fen(7,19,48)],
      murs:[mur(14.23,8,14.23,34,[['libre',48,10.5]]),mur(29.77,8,29.77,34,[['libre',36,.4],['battante',30,13.5,0]]),
       mur(0,18.1,14.23,18.1,[['battante',30,10,0]]),mur(0,23.9,14.23,23.9,[['battante',30,10,1]]),mur(9.7,18.1,9.7,23.9,[['battante',30,1.4,1]]),
       mur(11.6,8,11.6,14.5,[['coulissante',60,.4]],{c:[1,0]}),mur(11.454,14.5,14.23,14.5,[],{c:[0,1]}),mur(11.6,27.5,11.6,34,[['coulissante',60,.4]],{c:[0,1]}),mur(11.454,27.5,14.23,27.5,[],{c:[0,1]}),
       mur(29.77,15.1,44,15.1),mur(36,8,36,15.1,[['battante',32,.5,0]]),mur(29.77,12.7,36,12.7,[['coulissante',48,.9]]),mur(29.77,21.1,44,21.1,[['battante',28,1,0],['battante',30,8,0]]),mur(36.25,15.1,36.25,21.1)],
      pieces:[['Cuisine et salon',22,16],['Chambre',5,13],['Garde-robe',12.9,11],['Salle de bain',5,21],['Corridor',12,21],['Chambre 2',5,29],['Garde-robe 2',12.9,31],['Entrée',33,10.5],['Vestiaire',33,13.9],['Buanderie et mécanique',40,12],['Garde-robe 3',33,18],['Salle de bain 2',40,18],['Chambre principale',37,28]]}}},
 {nom:'Bungalow surélevé',dit:'44 × 26 pi, sous-sol à demi hors du sol ; trois chambres en haut, deux chambres et salle familiale au sous-sol',cadre:[44,26],v:[44,26,0,0],bat:{n:1,ss:1,hors:44},niveaux:{
   3:{esc:esc(11.6,14.7292,2),
      baies:[fen(0,4.25,40,24,{h:34}),fen(0,14.25,40,24,{h:34}),fen(0,25,46,24,{h:34}),fen(1,4.5,46,24,{h:34}),fen(1,19.25,30),fen(2,8,36),fen(2,28,36),fen(3,16,46,24,{h:34})],
      murs:[mur(0,13,44,13,[['libre',48,16.9],['battante',30,26.5,0],['battante',30,33.9,2]],{p:1,e:5.5}),
        mur(5.86,13,5.86,16.65,[],{c:[1,0]}),mur(5.714,16.5,37.896,16.5,[['battante',32,12,1],['battante',30,17.9,1],['battante',32,25.4,1]],{c:[0,0]}),mur(37.75,13,37.75,16.5),
        mur(21.5,16.5,21.5,26),mur(28.6,16.5,28.6,26),mur(22.3,0,22.3,13),mur(31.65,0,31.65,13,[['coulissante',60,.5]]),mur(34.15,0,34.15,13,[['coulissante',60,6.2]]),mur(31.65,6.5,34.15,6.5)],
      pieces:[['Salle familiale',10,6],['Chambre',27,6],['Garde-robe',33,3],['Garde-robe 2',33,10],['Chambre 2',39,6],['Corridor',25,15],['Rangement',10,21],['Salle de bain',25,21],['Buanderie et mécanique',36,21]]},
   0:{baies:[fen(0,2.4,72),fen(0,9.2,48),porte(0,14.4),fen(0,23.5,60),fen(0,36.5,60),fen(1,4,48),fen(1,18.5,48),fen(2,3.5,60),fen(2,15.5,30,54),fen(2,26,48,44),porte(2,33.5,60.5),fen(3,4,48),fen(3,16.5,60)],
      murs:[mur(5.9,13,17.3,13,[],{c:[0,0]}),mur(21,0,21,26,[['libre',36,11.2],['battante',30,21.4,0]]),mur(21,11.4,44,11.4,[['battante',30,6.6,0],['battante',30,12.75,0]]),mur(21,15,37.1458,15,[['battante',30,2.5,1],['battante',30,11.3,1]],{c:[1,0]}),mur(37,11.4,37,15),
        mur(31.1,0,31.1,11.4,[['coulissante',48,.5]]),mur(33.5,0,33.5,11.4,[['coulissante',48,5.9]]),mur(31.1,5.7,33.5,5.7),
        mur(29.1,15,29.1,26),mur(31.5,18.6,31.5,26,[['coulissante',60,.8]],{c:[0,1]}),mur(29.1,18.6,31.6458,18.6,[],{c:[1,0]}),mur(21,20.9,29.1,20.9),
        mur(18.5,0,18.5,5.5,[['coulissante',48,.4]],{c:[1,0]}),mur(18.354,5.5,21,5.5,[],{c:[0,1]})],
      pieces:[['Cuisine et salon',10,6],['Vestiaire',19.8,3],['Chambre',26,5],['Garde-robe',32.3,3],['Garde-robe 2',32.3,9],['Chambre 2',39,5],['Corridor',26,13.2],['Salle de bain',25,18],['Garde-manger',25,23],['Chambre principale',38,20],['Garde-robe 3',30.3,22]]}}},
 {nom:'Bungalow et logement',dit:'44 × 28 pi, trois chambres ; au sous-sol, logement de deux chambres ; séparation coupe-feu et issues à vérifier',cadre:[44,28],v:[44,28,0,0],bat:{n:1,ss:1,hors:44},niveaux:{
   3:{esc:esc(10.185,15.7292,2),
      baies:[fen(0,3.5,46,24,{h:34}),fen(0,12,46,24,{h:34}),fen(0,20.5,46,24,{h:34}),fen(0,35.5,46,24,{h:34}),fen(1,5,46,24,{h:34}),fen(1,20.5,46,24,{h:34}),fen(2,7,46,24,{h:34}),fen(2,19.8,36),fen(2,33,36),fen(3,19.2,46,24,{h:34})],
      murs:[mur(0,14,44,14,[['libre',48,20.35],['battante',30,32.35,0]],{p:1,e:5.5}),mur(20,14,20,28,[['battante',34,.42,0]]),mur(4.25,17.5,15.946,17.5,[],{c:[0,0],e:5.5}),mur(4.4,14,4.4,17.5),
        mur(15.654,19,20,19,[['battante',32,.65,1]],{c:[0,1]}),mur(20,18.4,36.146,18.4,[['battante',30,1,1],['battante',30,8.6,1]],{c:[1,0]}),mur(15.8,17.5,15.8,19),mur(36,14,36,18.4),
        mur(25.3,18.4,25.3,28),mur(27.85,18.4,27.85,28,[['coulissante',72,1]]),mur(30,0,30,14,[['coulissante',48,8.1]]),mur(32.55,0,32.55,14,[['coulissante',72,.6]]),mur(30,8.2,32.55,8.2)],
      pieces:[['Palier',17.9,16],['Rangement et mécanique',10,23],['Cuisine et salon',12,7],['Vestiaire',31.3,11],['Corridor',26,16],['Salle de bain',22.5,23],['Chambre',38,7],['Garde-robe',31.3,4],['Chambre 2',35,23],['Garde-robe 2',26.6,23]]},
   0:{baies:[fen(0,2.4,72),fen(0,9.2,48),porte(0,14.4),fen(0,23.5,60),fen(0,36.5,60),fen(1,4,48),fen(1,19,48),fen(2,4,60),fen(2,17.5,36,44),fen(2,28,48,44),porte(2,34.9,60.5),fen(3,3,48,44),porte(3,10.1),fen(3,18.5,60)],
      murs:[mur(21,0,21,28,[['libre',36,12],['battante',32,21.65,0]]),mur(21,12.2,44,12.2,[['battante',30,6.6,0],['battante',30,12.75,0]]),mur(21,15.8,37.1458,15.8,[['battante',30,2.5,1],['battante',30,11.5,1]],{c:[1,0]}),mur(37,12.2,37,15.8),
        mur(31.1,0,31.1,12.2,[['coulissante',48,.5]]),mur(33.5,0,33.5,12.2,[['coulissante',48,6.3]]),mur(31.1,6.1,33.5,6.1),
        mur(29.1,15.8,29.1,28),mur(31.5,19.6,31.5,28,[['coulissante',72,.6]],{c:[0,1]}),mur(29.1,19.6,31.6458,19.6,[],{c:[1,0]}),mur(21,21.5,29.1,21.5),
        mur(18.5,0,18.5,5.5,[['coulissante',48,.4]],{c:[1,0]}),mur(18.354,5.5,21,5.5,[],{c:[0,1]}),
        mur(0,14,16.279,14,[],{c:[1,0],e:5.5}),mur(4.454,17.5,16.279,17.5,[],{c:[0,0],e:5.5}),mur(16.05,14,16.05,17.5,[],{e:5.5}),mur(0,19.1,4.746,19.1,[['battante',32,.42,1]],{c:[1,0]}),mur(4.6,17.5,4.6,19.1)],
      pieces:[['Cuisine et salon',10,6],['Entrée commune',2.5,16.5],['Vestiaire',19.8,3],['Chambre',26,5],['Garde-robe',32.3,3],['Garde-robe 2',32.3,9],['Chambre 2',39,5],['Corridor',26,14],['Salle de bain',25,18.5],['Buanderie',25,25],['Chambre principale',38,22],['Garde-robe 3',30.3,24]]}}},
 {nom:'Maison de campagne',dit:'36 × 26 pi, sous-sol, deux étages, toit raide de 12/12 ; hall au centre, trois chambres, deux salles de bain',cadre:[36,26],v:[36,26,0,0],bat:{n:2,ss:1},reglages:{S:12,sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   3:{esc:esc(20.271,14.285,1),murs:[mur(14,0,14,26,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}}),mur(22,0,22,26,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(20.271,14.285,1),
      baies:[fen(0,2,48),fen(0,8,48),porte(0,15.9),fen(0,24,48),fen(0,30,48),fen(1,4,60),fen(1,19,48,44),porte(2,1.9,60.5),fen(2,8.5,48,44),porte(2,17.8),fen(2,24,24,54),fen(2,29.5,48),fen(3,3.5,48),fen(3,17,60)],
      murs:[mur(14,0,14,26,[['libre',48,4.5],['battante',30,16.6,1],['battante',32,21.2,1]],{p:1,e:5.5}),mur(22,0,22,26,[['libre',48,20.45]],{p:1,e:5.5}),
        mur(0,16,14,16,[['battante',30,2,1]]),mur(8.6,16,8.6,26),mur(8.6,21.1,14,21.1),mur(19.6,0,19.6,5.45,[['coulissante',48,.38]],{c:[1,0]}),mur(19.454,5.45,22,5.45,[],{c:[0,1]})],
      pieces:[['Salon',7,8],['Bureau',4,21],['Salle d’eau',11,18],['Buanderie',11,23.5],['Entrée',16.5,10],['Vestiaire',20.8,3],['Cuisine et salle à manger',29,13]]},
   1:{sens:0,
      baies:[fen(0,2,48),fen(0,8,48),fen(0,16,48),fen(0,24,48),fen(0,30,48),fen(1,4,48),fen(1,18,48),fen(2,2,48),fen(2,8,48),fen(2,16,48),fen(2,24.5,30,54),fen(3,18,48)],
      murs:[mur(14.083,0,14.083,26,[['battante',30,8.6,1],['battante',30,19.15,1]]),mur(21.917,0,21.917,26,[['battante',30,4.75,0],['battante',30,20.15,0]]),
        mur(0,12.5,14.083,12.5,[['battante',28,.6,1],['battante',30,9,1]]),mur(0,18.55,14.083,18.55),mur(5.35,12.5,5.35,18.55),mur(4.65,18.55,4.65,26,[['battante',30,2,1]]),
        mur(21.917,11.7,36,11.7,[['coulissante',60,.8]]),mur(21.917,14.3,36,14.3,[['coulissante',60,7.8]]),mur(29,11.7,29,14.3)],
      pieces:[['Corridor',16.5,10],['Chambre principale',7,6],['Garde-robe',3,15.5],['Salle de bain 2',9,15.5],['Salle de bain',9,22],['Lingerie',2.5,22],['Chambre 2',29,6],['Garde-robe 2',25,13],['Chambre 3',29,20],['Garde-robe 3',32,13]]}}},
 {nom:'Maison sur garage',dit:'24 × 36 pi sur dalle, trois étages : garage en bas, pièces de jour au milieu, trois chambres en haut',cadre:[24,36],v:[24,36,0,0],bat:{n:3,ss:0},reglages:{sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{esc:esc(17.63,12.185,1),
      baies:[porte(0,3.4,111,{t:'garage'}),porte(0,17),fen(1,9,36),fen(1,24,24,54),porte(2,3.8),fen(2,14.75,54,44),fen(3,14,48,44),fen(3,24,48,44)],
      murs:[mur(15.9,0,15.9,36,[['battante',34,18.5,1],['battante',32,29,1]],{p:1,e:5.5,iso:1}),mur(0,27,15.9,27,[],{e:5.5,iso:1}),
        mur(21.4,0,21.4,4.35,[['coulissante',36,.4]],{c:[1,0]}),mur(21.254,4.35,24,4.35,[],{c:[0,1]}),
        mur(19.404,28.55,24,28.55,[],{c:[0,1]}),mur(19.55,22.25,19.55,28.55,[['battante',30,1,0]],{c:[0,1]}),mur(19.404,22.25,24,22.25,[],{c:[0,1]})],
      pieces:[['Entrée',18,3],['Vestiaire',22.4,3],['Salle d’eau',21.7,25],['Buanderie et mécanique',8,31]]},
   1:{esc:esc(17.63,12.185,1),
      baies:[fen(0,2.2,60),fen(0,8.8,60),fen(0,18,48),fen(1,10,36),fen(1,23,24,54),fen(1,29.5,36),fen(2,2,48),fen(2,11,48,44),fen(2,16.4,60),fen(3,7,60),fen(3,25,60)],
      murs:[mur(15.9,0,15.9,36,[['libre',48,1],['libre',48,17.1],['battante',30,28,0]],{p:1,e:5.5}),mur(15.9,21.9,24,21.9,[['battante',30,3.4,1]]),mur(15.9,27.45,24,27.45)],
      pieces:[['Cuisine et salon',7,16],['Corridor',21,12],['Salle d’eau',20,25],['Bureau',20,31]]},
   2:{baies:[fen(0,2.5,60),fen(0,9,60),fen(0,18.5,30,54),fen(1,10,36),fen(1,28,48),fen(2,4,60),fen(2,15.5,60),fen(3,4,48),fen(3,18,30,54),fen(3,27,48)],
      murs:[mur(15.9,0,15.9,20.9,[['battante',30,17.25,1]],{c:[1,0]}),mur(0,20.75,16.046,20.75,[],{c:[1,0]}),mur(0,24.5,24,24.5,[['battante',30,6.7,1],['battante',30,13.5,1]]),
        mur(10.7,24.5,10.7,36,[['coulissante',48,.7]]),mur(13.1,24.5,13.1,36,[['coulissante',48,6.1]]),mur(10.7,30,13.1,30),
        mur(0,13.05,12.3,13.05,[['battante',30,3,1]],{c:[1,0]}),mur(12.15,13.05,12.15,20.75,[['battante',28,2,1]]),mur(8.25,13.05,8.25,20.75),mur(15.9,6.45,24,6.45,[['battante',30,3.6,0]])],
      pieces:[['Chambre principale',7,6],['Salle de bain 2',4,17],['Garde-robe',10,17],['Corridor',21,12],['Salle de bain',20,3],['Chambre 2',5,30],['Garde-robe 2',12,27],['Chambre 3',19,30],['Garde-robe 3',12,33]]}}},
 {nom:'Triplex',dit:'32 × 36 pi, sous-sol, un logement de trois chambres par étage, balcons ; séparation coupe-feu et issues à vérifier',cadre:[32,36],v:[32,36,0,0],bat:{n:3,ss:1},reglages:{sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   3:{esc:CAGE36,baies:[fen(0,3,36),fen(0,18.5,36),fen(1,18,36),fen(1,29,36),fen(2,5,36),fen(2,22,36),fen(3,5,36),fen(3,16,36),fen(3,28,36)],murs:[mur(16,0,16,36,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol commun',6,6]]},
   0:{sens:0,esc:CAGE36,
      baies:[fen(0,2.25,54),fen(0,9.75,54),fen(0,19,36),porte(0,26.9),...JOUR36,porte(3,22.8)],murs:LOGEMENT36(1),pieces:[...NOMS36,['Entrée commune',28,2]]},
   1:{sens:0,esc:CAGE36,
      baies:[fen(0,2.25,54),fen(0,9.75,54),fen(0,19,36),fen(0,27,36),...JOUR36,porte(3,22.8)],balcons:[[3,20.9,6,5]],murs:LOGEMENT36(1),pieces:[...NOMS36,['Palier',28,2]]},
   2:{sens:0,
      baies:[fen(0,2.25,54),fen(0,9.75,54),fen(0,19,36),fen(0,27,36),...JOUR36,porte(3,22.8)],balcons:[[3,19.9,8,5]],murs:LOGEMENT36(0),pieces:[...NOMS36,['Palier',28,2]]}}},
 {nom:'Cottage carré',dit:'26 × 26 pi, sous-sol, deux étages, trois chambres et un bureau, toit bas à quatre versants',cadre:[26,26],v:[26,26,0,0],bat:{n:2,ss:1},pig:[0,0,0,0],reglages:{S:4,croupe:96},niveaux:{
   3:{esc:esc(21.265,16.24,0,{forme:2}),baies:[fen(0,2,36),fen(0,20,36),fen(1,5,36),fen(2,2,36),fen(2,20,36),fen(3,4,36),fen(3,18,36)],murs:[mur(0,13,26,13,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:1,esc:esc(21.265,16.24,0,{forme:2}),
      baies:[fen(0,2.2,60,24),fen(0,9.5,60,24),porte(0,18.6),fen(1,7.2,48),fen(1,21,36,48),fen(2,9.6,48,44),porte(2,18.6,60.5),fen(3,3,60,44),fen(3,17,60)],
      murs:[mur(0,13,26,13,[['libre',48,2.6],['libre',48,9.6]],{p:1,e:5.5}),mur(17.25,0,17.25,13,[['libre',42,.9],['battante',30,6.1,0]]),mur(17.25,5.9,26,5.9),mur(23.2,0,23.2,5.9,[['coulissante',48,.5]]),
        mur(17.1042,19.4,26,19.4,[],{c:[0,1]}),mur(17.25,19.4,17.25,26,[['battante',32,.6,0]])],
      pieces:[['Salon',8,6],['Entrée',20,3],['Vestiaire',24.5,3],['Bureau',21,9],['Cuisine et salle à manger',8,20],['Salle d’eau et lavage',21,22]]},
   1:{sens:1,
      baies:[fen(0,3,48),fen(0,19,60),fen(1,4,48),fen(1,21,36,48),fen(2,18.5,60),fen(3,3,48),fen(3,18,48)],
      murs:[mur(0,13,26,13,[['battante',30,7.1,0],['battante',30,13.2,0]]),mur(10.55,0,10.55,13,[['coulissante',60,.6]]),mur(13.05,0,13.05,13,[['coulissante',60,6.5]]),mur(10.55,6.7,13.05,6.7),
        mur(0,16.6,12.8958,16.6,[['battante',28,1.5,1]],{c:[1,0]}),mur(7.25,13,7.25,16.6),mur(12.75,16.6,12.75,26,[['battante',30,1,1]]),
        mur(17.1042,19.4,26,19.4,[],{c:[0,1]}),mur(17.25,19.4,17.25,26,[['battante',30,.5,0]]),mur(12.75,23.1,17.25,23.1,[['pliante',36,.65]])],
      pieces:[['Chambre',5,6],['Garde-robe',11.8,3],['Garde-robe 2',11.8,10],['Chambre 2',19,6],['Corridor',15,18],['Chambre principale',6,21],['Garde-robe 3',4,14.8],['Lingerie',15,24.5],['Salle de bain',21,22]]}}},
 {nom:'Quatre logements',dit:'52 × 32 pi, sous-sol, deux logements de deux chambres par étage ; séparation coupe-feu et issues à vérifier',cadre:[52,32],v:[52,32,0,0],bat:{n:2,ss:1},reglages:{sol:{t:1,prof:11.875,ep:16,portee:17}},niveaux:{
   3:{esc:CAGE52,baies:[fen(0,4,36),fen(0,15,36),fen(0,34,36),fen(0,45,36),fen(1,6,36),fen(1,23,36),fen(2,6,36),fen(2,18,36),fen(2,31,36),fen(2,43,36),fen(3,6,36),fen(3,23,36)],murs:[mur(0,16.1,52,16.1,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol commun',6,6]]},
   0:{sens:1,esc:CAGE52,baies:[porte(0,24.4),porte(1,10.9),porte(3,17.9),...JOUR52(60)],murs:LOGEMENTS52(1),pieces:[['Entrée commune',26,2],...NOMS52]},
   1:{sens:1,baies:[fen(0,24.5,36),...JOUR52(60)],murs:LOGEMENTS52(0),pieces:[['Palier',26,2],...NOMS52]}}},
 {nom:'Six logements',dit:'52 × 32 pi, sous-sol, trois étages, deux logements de deux chambres par étage, balcons ; coupe-feu et issues à vérifier',cadre:[52,32],v:[52,32,0,0],bat:{n:3,ss:1},reglages:{sol:{t:1,prof:11.875,ep:16,portee:17}},niveaux:{
   3:{esc:CAGE52,baies:[fen(0,4,36),fen(0,15,36),fen(0,34,36),fen(0,45,36),fen(1,6,36),fen(1,23,36),fen(2,6,36),fen(2,18,36),fen(2,31,36),fen(2,43,36),fen(3,6,36),fen(3,23,36)],murs:[mur(0,16.1,52,16.1,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol commun',6,6]]},
   0:{sens:1,esc:CAGE52,baies:[porte(0,24.4),porte(1,10.9),porte(3,17.9),...JOUR52(54)],murs:LOGEMENTS52(1),pieces:[['Entrée commune',26,2],...NOMS52]},
   1:{sens:1,esc:CAGE52,baies:[fen(0,24.5,36),porte(1,10.9),porte(3,17.9),...JOUR52(54)],balcons:[[1,10,6,5],[3,16,6,5]],murs:LOGEMENTS52(1),pieces:[['Palier',26,2],...NOMS52]},
   2:{sens:1,baies:[fen(0,24.5,36),porte(1,10.9),porte(3,17.9),...JOUR52(54)],balcons:[[1,9,8,5],[3,15,8,5]],murs:LOGEMENTS52(0),pieces:[['Palier',26,2],...NOMS52]}}},
);
// ── Immeubles à corridor ──
// Un logement se dessine une seule fois, sa façade en bas et le corridor en haut, à 26 pi ; une rangée en aligne autant qu'on veut, et celle d'en face est
// le même dessin, retourné. Ici, une porte se donne par l'endroit où elle commence sur le plan, non par sa distance au bout du mur.
const PROF=26,CORRIDOR=6,GROS={e:5.5},large=(t,n)=>(n*SORTES[t][0]+SORTES[t][1])/12,demi=e=>e/24,
 // Un mur couché à la hauteur `v`, ou debout à l'endroit `u`, d'un bout à l'autre ; un coin : le premier dépasse l'autre de sa demi-épaisseur.
 H=(v,a,b,portes=[],o={})=>mur(a,v,b,v,portes,o),V=(u,a,b,portes=[],o={})=>mur(u,a,u,b,portes,o),coin=demi(3.5),
 // Une garde-robe au fond d'une chambre, du mur debout `a` jusqu'à son côté `u` ; sa façade est à `v`, son fond à `fond`.
 garde=(u,a,v,fond,porte)=>[V(u,v-coin,fond,[],{c:[0,1]}),a<u?H(v,a,u+coin,[porte],{c:[1,0]}):H(v,u-coin,a,[porte],{c:[0,1]})],
 // Le vestiaire, dans le coin de l'entrée, adossé au mur de la cuisine `a`.
 vestiaire=(u,a)=>[V(u,21.7-coin,PROF,[['pliante',36,22.25,a<u?0:1]],{c:[0,1]}),a<u?H(21.7,a,u+coin,[],{c:[1,0]}):H(21.7,u-coin,a,[],{c:[0,1]})],
 // Un logement d'une chambre, `l` de façade : le salon et la cuisine d'un côté, la chambre et l'eau de l'autre.
 UNE=(l=23.25)=>({l,no:1,salon:6.1,portes:()=>[['battante',34,12.35,2]],murs:p=>[H(13.4,0,l,[['libre',48,.95],['libre',48,6.3],['battante',30,12.75,0]],{p,...GROS}),V(12.2,0,13.4),...garde(16,l,11,13.4,['coulissante',60,17]),
   V(9.35,17.55,PROF,[],{c:[0,1]}),V(15.95,17.55-coin,PROF,[],{c:[0,1]}),H(17.55,15.95-coin,l,[['battante',32,16.55,1]],{c:[0,1]}),V(19.6,13.4,17.55,[['battante',32,14.05,1]]),...vestiaire(11.65,9.35)],
  noms:()=>[['Salon',6,6.5],['Cuisine',4.5,20],['Vestiaire',10.5,24],['Chambre',17.5,5],['Garde-robe',19.5,12.2],['Salle de bain',19.5,22],['Lavage',21.3,15.5]],jour:()=>[[15.2,60]],bout:[[4.5,48],[19,48]]}),
 // Un logement de deux chambres.
 DEUX=(l=30)=>({l,no:1,salon:5.6,portes:()=>[['battante',34,14.05,2]],murs:p=>[H(13.4,0,l,[['libre',48,.95],['libre',48,6.2],['battante',30,17.3,2],['battante',30,21.1,0]],{p,...GROS}),V(11.18,0,13.4),V(20.55,0,13.4),
   ...garde(16.75,11.18,11,13.4,['coulissante',48,11.9]),...garde(24.35,l,11,13.4,['coulissante',48,25.1]),
   V(11.18,17.55,PROF,[],{c:[0,1]}),V(17.7,17.55-coin,PROF,[],{c:[0,1]}),V(24.4,13.4,PROF,[['battante',32,14.05,0]]),H(17.55,17.7-coin,24.4,[['battante',32,18.35,1]],{c:[0,1]}),...vestiaire(13.5,11.18)],
  noms:()=>[['Salon',5.6,6.5],['Cuisine',5.6,20],['Vestiaire',12.3,24],['Chambre A',16,5],['Garde-robe A',14,12.2],['Chambre B',25,5],['Garde-robe B',27,12.2],['Salle de bain',21,22],['Rangement et lavage',27,20]],jour:()=>[[13.4,60],[22.7,60]],bout:[[4.5,48],[19,48]]}),
 // Un logement de deux chambres au bout du bâtiment : la cage d'escalier y prend la place du rangement. `cage` : le centre de l'escalier, et vers où il monte.
 COIN=()=>({l:31.5,no:1,salon:25.8,cage:[3.565,17,3],portes:()=>[['battante',36,3.05,2],['battante',34,14.4,0]],murs:p=>[H(11.95,0,6.9+demi(5.5),[],{p,...GROS,c:[1,0]}),V(6.9,11.95,PROF,[],GROS),
   H(13.4,6.9,31.5,[['battante',30,7.55,2],['battante',30,11.4,0],['libre',48,21],['libre',48,26.3]],{p,...GROS}),V(10.85,0,13.4),V(20.15,0,13.4),
   ...garde(6.9,0,9.6,11.95,['coulissante',60,1]),...garde(14.65,20.15,11,13.4,['coulissante',48,15.3]),V(13.8,17.55-coin,PROF,[],{c:[0,1]}),H(17.55,6.9,13.8+coin,[['battante',32,10.2,3]],{c:[1,0]}),
   V(20.32,17.55,PROF,[],{c:[0,1]}),...vestiaire(18,20.32)],
  noms:()=>[['Salon',26,6.5],['Cuisine',26,20],['Vestiaire',19.2,24],['Chambre A',15.5,5],['Garde-robe A',17.5,12.2],['Chambre B',5.5,5],['Garde-robe B',3.5,10.6],['Salle de bain et lavage',10.4,22]],jour:()=>[[13,60],[3.1,60]],bout:[[3,48]]}),
 // Le même logement d'une chambre, plus simple : la salle de bain et le lavage n'y font qu'une pièce.
 SIMPLE=(l=23.5)=>({...UNE(l),murs:p=>[H(13.4,0,l,[['libre',48,.95],['libre',48,6.3],['battante',30,12.75,0]],{p,...GROS}),V(12.2,0,13.4),...garde(16,l,11,13.4,['coulissante',60,17]),
   V(9.35,17.55,PROF,[],{c:[0,1]}),V(15.95,13.4,PROF,[['battante',32,14.05,0]]),...vestiaire(11.65,9.35)],
  noms:()=>[['Salon',6,6.5],['Cuisine',4.5,20],['Vestiaire',10.5,24],['Chambre',17.5,5],['Garde-robe',19.5,12.2],['Salle de bain et lavage',19.7,20]],jour:()=>[[15.05,66]]}),
 // L'entrée du bâtiment, avec l'escalier du milieu sur la façade. Aux étages, un passage mène du corridor à la cage.
 HALL=()=>({l:13,cage:[3.45,9.43,1],portes:k=>[k?['libre',48,8]:['battante',36,8.35,0]],
  murs:(p,k)=>[V(6.9,0,PROF,[['battante',36,.9,3],['battante',34,17.5,1]],{p,...GROS}),H(14.47,0,6.9,[],{p,...GROS}),H(13.4,6.9,13,[['libre',48,7.9]],{p,...GROS})],
  noms:k=>[[k?'Passage':'Entrée principale',10,7],[k?'Passage 2':'Hall d’entrée',10,20],[k?'Rangement commun':'Mécanique et électricité',3.5,23]],jour:k=>k?[[1.7,36],[8,48]]:[[.7,38.5,1],[8.35,38.5,1]]}),
 // Une salle commune, à la place d'un logement du rez-de-chaussée.
 SALLE=l=>({l,portes:()=>[['battante',36,12,0]],murs:p=>[H(13.4,0,l,[['libre',48,2],['libre',48,9.5],['libre',48,17]],{p,...GROS}),V(7.5,17.55-coin,PROF,[],{c:[0,1]}),H(17.55,0,7.5+coin,[['battante',34,3.5,1]],{c:[1,0]})],
  noms:()=>[['Salle commune',11,6.5],['Accueil',14,20],['Salle de toilettes',3.5,22]],jour:()=>[[2,66],[9,66],[16,66]]}),
 miroir=M=>({de:M});
// Un immeuble de `n` étages : ses logements du côté sud, d'ouest en est, et du côté nord, d'est en ouest. Un `rez` remplace un logement au rez-de-chaussée ;
// `refends` : les murs entre les logements portent eux aussi, et la poutrelle qui tombe dessus n'a pas besoin d'autre appui. `grand` : il faut un moment pour l'ouvrir.
function immeuble({nom,dit,n,sud,nord=sud,balcons,refends,grand}){
 const D=2*PROF+CORRIDOR,rangs=[sud,nord].map(r=>{let x=0;return r.map(M=>{const q={M:M.de||M,mx:!!M.de,x};x+=q.M.l;return q})}),L=rangs[0].reduce((s,q)=>s+q.M.l,0);
 const etage=k=>{const p=k<n-1?1:0,murs=[],baies=[],pieces=[['Corridor commun',L/2,D/2]],cages=[],terrasses=[];
  for(const nord of[0,1]){const Q=rangs[nord].map(q=>!k&&q.M.rez?{...q,M:q.M.rez}:q),
    // D'un point du logement à un point du bâtiment ; côté nord, tout fait demi-tour. Puis un tronçon, le plus petit bout d'abord.
    X=(q,u)=>{const x=q.x+(q.mx?q.M.l-u:u);return nord?L-x:x},Y=v=>nord?D-v:v,de=(f,a,b)=>[f(a),f(b)].sort((i,j)=>i-j),
    place=(q,z)=>{const couche=z.y0===z.y1,[x0,x1]=de(u=>X(q,u),z.x0,z.x1),[y0,y1]=de(Y,z.y0,z.y1),h=q.mx!==!!nord,tourne=couche?h:!!nord,flanc=couche?!!nord:h;
     return{...z,x0,y0,x1,y1,...(tourne&&z.c?{c:[z.c[1],z.c[0]]}:{}),portes:z.portes.map(([t,l,s,...o])=>[t,l,de(couche?u=>X(q,u):Y,s,s+large(t,l))[0],...o.map(o=>o^(flanc?1:0)^(tourne?2:0))])}},
    // Une ouverture de la façade, de `l` pouces, qui commence en `u`.
    percer=(q,u,l,sorte)=>{const[x]=de(u=>X(q,u),u,u+l/12);baies.push(sorte(nord?2:0,nord?L-x-l/12:x,l))},bord=nord?D-PROF:PROF;
   // Le mur du corridor, d'un seul tenant tant qu'il a huit portes au plus, puis les murs entre les logements : tout le reste s'y appuie.
   const C=[];for(const q of Q){const P=place(q,H(PROF,0,q.M.l,q.M.portes(k))).portes,d=C.at(-1);if(d&&d.P.length+P.length<9){d.P.push(...P);d.b=q.x+q.M.l}else C.push({a:q.x,b:q.x+q.M.l,P})}
   for(const{a,b,P}of C){const[x0,x1]=nord?[L-b,L-a]:[a,b];murs.push(mur(x0,bord,x1,bord,P.sort((i,j)=>i[2]-j[2]),{p,...GROS,c:[x0?0:1,x1<L?0:1]}))}
   for(const q of Q.slice(1)){const x=nord?L-q.x:q.x;murs.push(mur(x,nord?bord:0,x,nord?D:bord,[],{p:refends&&p,...GROS}))}
   Q.forEach((q,i)=>{const M=q.M,vus=Q.filter(q=>q.M.no),no=100*(k+1)+1+2*(nord?vus.length-1-vus.indexOf(q):vus.indexOf(q))+nord,ouest=!!nord===!!i,aubout=(v,l,sorte)=>{const[y]=de(Y,v,v+l/12);baies.push(sorte(ouest?3:1,ouest?D-y-l/12:y,l))};
    for(const z of M.murs(p,k))murs.push(place(q,z));
    for(const[nom,u,v]of M.noms(k))pieces.push([M.no?nom.replace(/( [AB])?$/,(_,s)=>` ${no}${s||''}`):nom,X(q,u),Y(v)]);
    for(const[u,l,porte_]of M.jour(k))percer(q,u,l,porte_?porte:fen);
    // Le salon : une porte-patio et son balcon aux étages, de 8 pi en haut et plus étroit dessous : ses deux poteaux passent à côté. Sans balcon, deux fenêtres.
    if(M.salon){const patio=balcons&&k,b=10+2*(k-n);if(patio)terrasses.push([nord?2:0,(nord?L-X(q,M.salon):X(q,M.salon))-b/2,b,5]);
     if(balcons)percer(q,M.salon-(patio?60.5:72)/24,patio?60.5:72,patio?porte:fen);else for(const u of[-4.5,.5])percer(q,M.salon+u,48,fen)}
    if(M.bout&&(!i||i===Q.length-1))for(const[v,l]of M.bout)aubout(v,l,fen);
    if(M.cage){const[u,v,sens]=M.cage;cages.push(esc(X(q,u),Y(v),nord?(sens+2)%4:sens,COMMUN()));pieces.push([(k?'Palier ':'Escalier ')+cages.length,X(q,u),Y(sens===3?v+7:v-7)]);
     // L'escalier du bout sort par le côté du bâtiment.
     if(M.bout)aubout(22.1,k?36:38.5,k?fen:porte)}})}
  for(const m of[1,3])baies.push(k?fen(m,D/2-1.5,36):porte(m,D/2-1.6));
  // Les portes se comptent du bout du mur : la face où il s'arrête, parmi celles des murs posés avant lui.
  murs.forEach((z,i)=>{const couche=z.y0===z.y1,[a,b,w]=couche?[z.x0,z.x1,z.y0]:[z.y0,z.y1,z.x0];let f=demi(11);
   for(const m of murs.slice(0,i)){const[c,d,e]=couche?[m.x0,m.y0,m.y1]:[m.y0,m.x0,m.x1];if((m.y0===m.y1)!==couche&&c<(a+b)/2&&w>d-.3&&w<e+.3)f=Math.max(f,c+demi(m.e||3.5))}
   const s=z.c&&!z.c[0]?Math.max(a,f):f;z.portes=z.portes.map(([t,l,d,...o])=>[t,l,d-s,...o])});
  return{sens:1,...(p?{esc:cages[0],escs:cages.slice(1)}:{}),baies,murs,pieces,...(terrasses.length?{balcons:terrasses}:{})}};
 return{nom,dit,...(grand?{grand}:{}),cadre:[L,D],v:[L,D,0,0],pig:[0,1,0,1],bat:{n,ss:0},reglages:{S:4,sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:Object.fromEntries(Array.from({length:n},(_,k)=>[k,etage(k)]))};
}
const GRAND=' ; pour compter le bois : passé 600 m² par étage, partie 3 du Code, architecte et ingénieur';
LISTE.push(
 immeuble({nom:'Huit logements',dit:'62 × 58 pi, deux étages, corridor, deux escaliers, logements de 4 1/2 pièces ; coupe-feu et issues à vérifier',n:2,balcons:1,sud:[COIN(),miroir(DEUX(30.5))]}),
 immeuble({nom:'Douze logements',dit:'56 × 58 pi, trois étages, corridor, deux escaliers, logements de 3 1/2 et 4 1/2 pièces ; coupe-feu et issues à vérifier',n:3,balcons:1,sud:[COIN(),miroir(UNE(24.5))]}),
 immeuble({nom:'24 logements',dit:'108 × 58 pi, trois étages, corridor, deux escaliers, logements de 3 1/2 et 4 1/2 pièces ; coupe-feu et issues à vérifier',n:3,balcons:1,sud:[COIN(),UNE(),miroir(UNE()),miroir(DEUX())]}),
 immeuble({nom:'48 logements',dit:'222 × 58 pi, trois étages'+GRAND,n:3,grand:1,refends:1,sud:[COIN(),SIMPLE(),miroir(SIMPLE()),DEUX(),HALL(),SIMPLE(),miroir(SIMPLE()),SIMPLE(),miroir(DEUX())],
  nord:[COIN(),SIMPLE(),miroir(SIMPLE()),DEUX(),miroir(DEUX()),SIMPLE(),DEUX(),miroir(DEUX())]}),
 immeuble({nom:'65 logements',dit:'286 × 58 pi, trois étages'+GRAND,n:3,grand:1,refends:1,
  sud:[COIN(),SIMPLE(),miroir(SIMPLE()),SIMPLE(),miroir(SIMPLE()),{...SIMPLE(),rez:SALLE(23.5)},HALL(),SIMPLE(),miroir(SIMPLE()),SIMPLE(),miroir(SIMPLE()),miroir(DEUX())],
  nord:[COIN(),SIMPLE(),miroir(SIMPLE()),DEUX(),miroir(DEUX()),SIMPLE(),miroir(SIMPLE()),SIMPLE(),miroir(SIMPLE()),SIMPLE(),miroir(DEUX())]}),
);
// Le triplex, sous un toit plat : au dernier étage, son mur du milieu porte alors la charpente du toit.
{const T=LISTE.find(m=>m.nom==='Triplex');LISTE.push({...T,nom:'Triplex à toit plat',dit:'32 × 36 pi, sous-sol, un logement de trois chambres par étage, balcons, toit plat ; coupe-feu et issues à vérifier',
 reglages:{...T.reglages,plat:{}},niveaux:{...T.niveaux,2:{...T.niveaux[2],murs:LOGEMENT36(1)}}})}
// Le plan d'un modèle, prêt à charger par-dessus les réglages d'usage. Un niveau a un escalier, `esc`, et au plus cinq de plus, `escs`.
function plan(m){
 const[lx,ly]=m.cadre,d=m.d||[0,1,2,3],cotes=m.cotes||[lx,ly,lx,ly],q=m.niveaux;
 return{forme:{d,l0:cotes.map(po),v:m.v.map(v=>v?po(v):null)},pig:m.pig||null,bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,recul:1.125,lin:1,...m.bat},...m.reglages,
  niveaux:[0,1,2,3].map(k=>{const N=q[k]||{};return{baies:N.baies||null,cloisons:N.murs?N.murs.map(z=>({f:[z.x0/lx,z.y0/ly,z.x1/lx,z.y1/ly],g:z.x0===z.x1?90:0,c:z.c||[1,1],e:z.e||3.5,p:z.p||0,...(z.pt?{pt:z.pt}:{}),...(z.haut?{haut:z.haut}:{}),...(z.iso?{iso:1}:{}),
    portes:z.portes.map(([t,n,a,o])=>({t,n,l:n*SORTES[t][0]+SORTES[t][1],a:po(a),...(o!=null?{o}:{})}))})):null,esc:N.esc?{...N.esc,p:[N.esc.p[0]/lx,N.esc.p[1]/ly]}:null,...(N.escs?.length?{escs:N.escs.map(e=>({...e,p:[e.p[0]/lx,e.p[1]/ly]}))}:{}),sens:N.sens??null,H:N.H||8,rec:N.rec||null,exi:N.exi||null,pig:N.pig||null,hauts:N.hauts||null,sansEsc:0,...(N.pieces?{pieces:N.pieces.map(([nom,x,y,froid=0])=>({p:[x/lx,y/ly],nom,froid}))}:{}),...(N.balcons?{terrasses:N.balcons.map(([m,a,l,p,o])=>({m,a:po(a),l:po(l),p:po(p),...o}))}:{}),...(N.lucarnes?{lucarnes:N.lucarnes.map(([m,a,l,o])=>({m,a:po(a),l:po(l),p:1,...o}))}:{})}})}}
const api={LISTE,plan};
// Par genre ; le dernier mot est celui du bouton. Un modèle de plus s'ajoute dans le fichier de son genre, `modeles-….js`, par `ajouter` ; il va au bout de
// `LISTE`, et le rang des autres ne change pas.
api.GENRES=[['Un étage',['Petit bungalow','Plain-pied sur dalle','Bungalow','Grand bungalow','Bungalow et garage','Bungalow surélevé','Plain-pied sans marche','Bungalow en T','Plain-pied en L']],
 ['Deux étages et plus',['Maison étroite','Maison de ville','Maison sur garage','Deux étages','Cottage carré','Quatre versants','Maison de campagne','Étage en retrait','Deux étages et garage','Chambre au-dessus du garage'],'À étages'],
 ['Plusieurs logements',['Bungalow et logement','Moitié de jumelé','Duplex','Triplex','Triplex à toit plat','Quatre logements','Six logements','Huit logements','Douze logements','24 logements','48 logements','65 logements','Bigénération'],'Logements'],
 ['Chalets et petites maisons',['Mini-maison','Pavillon de cour','Camp de chasse','Chalet à un versant','Chalet à deux versants','Chalet à étage partiel'],'Chalets'],
 ['Garages et dépendances',['Remise','Cabanon de piscine','Garage simple','Garage et rangement','Garage double','Garage triple','Garage et atelier','Garage haut','Garage et logement','Atelier','Remise à machinerie','Écurie','Cabane à sucre'],'Garages'],
 ['Petits commerces',['Bureaux','Local commercial','Garage de mécanique'],'Commerces'],
 ['Agrandissements',['Vestibule d’entrée','Solarium','Agrandissement','Rallonge de côté','Rallonge à deux étages','Garage contre la maison','Garage double et buanderie']]];
// Ce qu'il faut pour en écrire d'autres, ailleurs.
api.outils={po,fen,porte,HAUT,SORTES,mur,esc,large,demi,GROS,COMMUN,LOGEMENT36,LOGEMENTS52,COIN,UNE,DEUX,SIMPLE,HALL,SALLE,miroir,immeuble};
// Dans son genre, chacun se range du plus petit au plus grand : la superficie du rez-de-chaussée, comptée le long du contour, par le nombre d'étages.
const aire=m=>{if(!m.d)return m.cadre[0]*m.cadre[1]*m.bat.n;let x=0,y=0,s=0;m.d.forEach((d,i)=>{const X=x+[1,0,-1,0][d]*m.cotes[i],Y=y+[0,1,0,-1][d]*m.cotes[i];s+=x*Y-X*y;x=X;y=Y});return Math.abs(s)/2*m.bat.n},
 ranger=l=>{const a=new Map(l.map(n=>[n,aire(LISTE.find(m=>m.nom===n))]));l.sort((p,q)=>a.get(p)-a.get(q))};
api.ajouter=(genre,L)=>{const l=api.GENRES.find(([g])=>g===genre)[1];for(const m of L){LISTE.push(m);l.push(m.nom)}ranger(l)};for(const[,l]of api.GENRES)ranger(l);
// ── Trouver un modèle ──
// Ce qu'on tape et ce que dit un modèle se comparent sans accents, au singulier et les nombres en chiffres : « 3 chambres » et « trois chambres », « 24x30 »
// et « 24 × 30 pi » se valent.
const CHIFFRES={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,onze:11,douze:12},COMPTE=/^(chambre|etage|logement|porte|versant|pente|piece|maison|salle)$/,
 VIDES=new Set('a,au,aux,avec,ce,d,dans,de,des,du,en,et,l,la,le,les,ou,par,pi,pied,po,pour,sans,sur,x'.split(',')),
 mots=t=>{const s=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/½/g,' 1/2').replace(/sans sous[- ]sol/g,'dalle').replace(/sans garage/g,'').replace(/\b(?:en|forme de|en forme de) ([ltu])\b/g,' forme$1 ').replace(/(\d+(?:[.,]\d+)?) *(?:'|’|pieds?|pi)? *(?:x|×|\*|par|sur) *(\d+(?:[.,]\d+)?)/g,(_,a,b)=>` ${+a.replace(',','.')}×${+b.replace(',','.')} `),
   l=(s.match(/[a-z0-9×/.]+/g)||[]).map(m=>CHIFFRES[m]?`${CHIFFRES[m]}`:/^[a-z]{4,}[sx]$/.test(m)?m.slice(0,-1):m.replace(/\.$/,'')).filter(Boolean),r=[];
  // Un nombre et ce qu'il compte vont ensemble : « 3 chambres » ne doit pas trouver « 3 logements d'une chambre ».
  for(let i=0;i<l.length;i++)if(/^\d+$/.test(l[i])&&COMPTE.test(l[i+1]||''))r.push(`${l[i]} ${l[++i]}`);else if(!VIDES.has(l[i])&&!(l[i]==='1'&&!/\b1\b/.test(s)))r.push(l[i]);return r},
 // Des mots de chantier qui veulent dire la même chose.
 PAREILS={cabanon:'remise',shed:'remise',shop:'atelier',condo:'logement',townhouse:'rangee',grandparent:'bigeneration',intergeneration:'bigeneration',intergenerationnel:'bigeneration',intergenerationnelle:'bigeneration'},
 // Ce que les lignes ne disent pas toujours : leur genre en quelques mots, et ce qui se lit dans le plan lui-même.
 AUTREMENT={'Un étage':'maison bungalow plain-pied','Deux étages et plus':'maison cottage à étages','Plusieurs logements':'immeuble appartement plex','Chalets et petites maisons':'chalet petite maison','Garages et dépendances':'dépendance bâtiment','Petits commerces':'commerce commercial local','Agrandissements':'agrandissement rallonge annexe'};
// Ce qui distingue un modèle : ses étages, ses chambres (celles d'un logement, quand il y en a plusieurs), sa façade en pieds, son sous-sol, et les mots qui le trouvent.
function traits(m,genre){const R=m.reglages||{},N=Object.values(m.niveaux),haut=[1,2].some(k=>m.niveaux[k]?.rec),P=N.flatMap(n=>n.pieces||[]),f=R.plafond?.f,p=R.pentes?.f,
  par=[...m.dit.matchAll(new RegExp(`(${Object.keys(CHIFFRES).join('|')}) chambres?`,'g'))].map(([,n])=>CHIFFRES[n]),ch=genre==='Plusieurs logements'?[...new Set(par)]:[P.filter(([n])=>/^Chambre/.test(n)).length],
  plus=[`${m.bat.n} étages`,m.bat.ss?'sous-sol':'dalle',R.plat&&'toit plat',p===2&&'mansarde',p===1&&'deux pentes',f===1&&'ciseaux',f===2&&'cathédrale',f===3&&'plateau',R.grenier&&'grenier aménagé',N.some(n=>n.lucarnes?.length)&&'lucarnes',
   N.some(n=>n.balcons?.length)&&'terrasse galerie balcon',haut&&'étage en retrait',m.d?.length===6&&'en L',/^(Jumelé|Moitié|Bigénération|Bungalow|Logement attenant)/.test(m.nom)&&'maison',m.mots,m.pig&&!R.plat&&m.pig.every(v=>!v)&&'quatre versants',m.pig?.includes(3)&&'un versant',P.some(([n])=>/^Garage(?!-)/.test(n))&&'garage',...ch.map(n=>`${n} chambres`)];
  return{etages:m.bat.n,chambres:ch,facade:m.cadre[0],ss:m.bat.ss?1:0,cadre:m.cadre,mots:mots([m.nom,m.dit,AUTREMENT[genre],...plus.filter(Boolean)].join(' ; '))}}
const LUS=new Map(),lus=()=>{if(LUS.size!==LISTE.length){const rang=new Map(LISTE.map((m,i)=>[m.nom,i]));LUS.clear();for(const[g,l]of api.GENRES)for(const n of l)LUS.set(rang.get(n),traits(LISTE[rang.get(n)],g))}return LUS};
// Les rangs des modèles qui répondent à tout : `texte`, et quatre choix, 0 pour indifférent. `chambres` : 4 veut dire quatre et plus ; `facade` : au plus, en pieds ;
// `fond` : 1 sur sous-sol, 2 sur dalle. Quand aucun n'a la grandeur demandée, `proches` la dit, et les rangs sont ceux des huit plus près, à 6 pi au plus.
api.trouver=({texte='',etages=0,chambres=0,facade=0,fond=0}={})=>{
 const Q=mots(texte),cote=q=>q.includes('×')?q.split('×').map(Number):null,a=(t,q)=>{const c=cote(q);if(c)return t.mots.includes(q)||t.mots.includes(`${c[1]}×${c[0]}`);if(/^[\d.]+$/.test(q))return t.mots.some(m=>m.split(/[ ×]/).includes(q));if(PAREILS[q]&&a(t,PAREILS[q]))return true;return q.includes(' ')?t.mots.includes(q):t.mots.some(m=>m.includes(q)&&(q.length>3||m.startsWith(q)||m.includes(' '+q)))},
  bon=t=>(!etages||t.etages===etages)&&(!chambres||t.chambres.some(n=>chambres>3?n>3:n===chambres))&&(!facade||t.facade<=facade)&&(!fond||t.ss===2-fond),T=[...lus()].filter(([,t])=>bon(t)),rangs=T.filter(([,t])=>Q.every(q=>a(t,q))).map(([i])=>i);
 const c=Q.map(cote).find(Boolean);if(rangs.length||!c)return{rangs,proches:null};
 const loin=({cadre:[l,p]})=>Math.min(Math.max(Math.abs(l-c[0]),Math.abs(p-c[1])),Math.max(Math.abs(l-c[1]),Math.abs(p-c[0]))),pres=T.filter(([,t])=>Q.every(q=>cote(q)||a(t,q))&&loin(t)<=6).sort((p,q)=>loin(p[1])-loin(q[1])).slice(0,8).map(([i])=>i);
 return{rangs:pres,proches:pres.length?c.join(' × '):null}};
if(typeof module!=='undefined')module.exports=api;else racine.Maisons=api;
})(globalThis);
