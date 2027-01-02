// Un étage sur sous-sol : bungalows de toutes les largeurs, avec ou sans garage. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc}=M.outils;
// Une poutre de trois LVL sur colonnes d'acier : elle porte le plancher à mi-portée, et la cage de l'escalier la longe.
const poutre=(x0,y0,x1,y1)=>mur(x0,y0,x1,y1,[],{p:2,pt:{m:1,n:3,h:11.875,o:96,c:2}});
M.ajouter('Un étage',[
 {nom:'Bungalow de 28 pi',dit:'28 × 28 pi, sous-sol, deux chambres',cadre:[28,28],v:[28,28,0,0],bat:{n:1,ss:1},pig:[0,1,0,1],niveaux:{
   3:{esc:esc(5.98,17.02,3,{forme:1,avant:4}),baies:[fen(0,4,36),fen(0,20,36),fen(1,5,36),fen(1,20,36),fen(2,4,36),fen(2,18,36),fen(3,18,36)],murs:[poutre(0,14,28,14)],pieces:[['Sous-sol à aménager',20,7]]},
   0:{sens:1,baies:[fen(0,1.8,84,24),porte(0,10.2),fen(0,19.9,60),fen(1,5,36,44),fen(1,13.3,30,54),fen(2,3.1,60),fen(2,15.5,48,44),porte(2,21.7,60.5),fen(3,4.2,48),fen(3,18.5,60)],
      murs:[mur(14.6,0,14.6,28,[['pliante',30,.4],['libre',48,12.1]]),mur(0,14,11.3,14,[],{c:[1,0]}),mur(14.6,11.95,28,11.95,[['battante',30,.4,0]]),mur(14.6,17.35,28,17.35,[['battante',30,.4,1]]),mur(19.35,11.95,19.35,17.35,[['battante',30,1.2,0]]),
       mur(17.09,0,17.09,8.7,[['coulissante',42,4.05]],{c:[1,0]}),mur(14.6,8.55,17.236,8.55,[],{c:[1,0]}),mur(14.6,3.96,17.09,3.96),mur(17.09,20.75,17.09,28,[['coulissante',60,1]],{c:[0,1]}),mur(14.6,20.9,17.236,20.9,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',7,7],['Vestiaire',15.8,2],['Garde-robe',15.8,6],['Chambre',22,5],['Corridor',17,14.5],['Salle de bain',23.5,14.5],['Chambre 2',22,23],['Garde-robe 2',15.8,24]]}}},
 {nom:'Bungalow carré',dit:'30 × 30 pi, sous-sol, deux chambres, toit à quatre versants',cadre:[30,30],v:[30,30,0,0],bat:{n:1,ss:1},pig:[0,0,0,0],niveaux:{
   3:{esc:esc(15.54,9.28,1),baies:[fen(0,7,36),fen(0,20,36),fen(1,6,36),fen(1,21,36),fen(2,7,36),fen(2,20,36),fen(3,6,36),fen(3,21,36)],murs:[poutre(13.8,0,13.8,30)],pieces:[['Sous-sol à aménager',22,20]]},
   0:{sens:0,baies:[fen(0,6.6,60),porte(0,18.7),fen(0,24.4,48,44),fen(1,4.5,36,44),fen(1,12.5,60),fen(1,21,72,24),fen(2,1.3,54,24),porte(2,8.4,60.5),fen(2,18.4,60),fen(3,4,48),fen(3,15.2,30,54)],
      murs:[mur(13.8,0,13.8,30,[['libre',36,14.85]]),mur(17.2,0,17.2,14.8,[['pliante',30,.4]],{c:[1,0]}),mur(13.8,3.96,17.2,3.96),mur(0,10.75,13.8,10.75,[['battante',30,10,2]]),mur(0,18.85,13.8,18.85,[['coulissante',72,1],['battante',30,10,3]]),
       mur(8.65,10.75,8.65,18.85,[['battante',30,1.4,1]]),mur(0,16.15,8.65,16.15),mur(2.8,0,2.8,10.75,[['coulissante',72,2]])],
      pieces:[['Cuisine et salon',24,20],['Vestiaire',15.6,2.2],['Chambre',8,5],['Garde-robe',1.6,5],['Salle de bain',4.5,13.5],['Corridor',11.2,14],['Garde-robe 2',4.5,17.3],['Chambre principale',7,24]]}}},
 {nom:'Bungalow et bureau',dit:'34 × 28 pi, sous-sol, deux chambres et un bureau près de l’entrée',cadre:[34,28],v:[34,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(13.12,12.06),baies:[fen(0,4,36),fen(0,26,36),fen(1,5,36),fen(1,20,36),fen(2,4,36),fen(2,15.5,36),fen(2,27,36),fen(3,5,36),fen(3,20,36)],murs:[poutre(0,13.79,34,13.79)],pieces:[['Sous-sol à aménager',25,7]]},
   0:{sens:1,baies:[fen(0,3.1,60),fen(0,12.9,48),porte(0,19.7),fen(0,25.2,84,24),fen(1,4.5,60),fen(1,16,48),porte(2,1.5,60.5),fen(2,8.5,48,44),fen(2,16.5,30,54),fen(2,25.8,60),fen(3,3.5,48)],
      murs:[mur(18.9,0,18.9,10.546,[['battante',30,3.05,1]],{c:[1,0]}),mur(18.9,17.204,18.9,28,[],{c:[0,1]}),mur(0,10.4,18.9,10.4,[['pliante',30,.4,0],['battante',30,4.05,0]]),mur(0,17.35,18.9,17.35,[['battante',30,9.8,3],['battante',32,13.64,1]]),
       mur(3.9,10.4,3.9,17.35,[['pliante',30,3.65,0]]),mur(0,13.79,3.9,13.79),mur(8.05,10.4,8.05,13.936,[],{c:[1,0]}),mur(8.05,13.79,18.7,13.79,[],{c:[1,0]}),
       mur(10.85,0,10.85,10.4),mur(13.55,17.35,13.55,28),mur(11.05,20.6,11.05,28,[['coulissante',60,.9]],{c:[0,1]}),mur(10.904,20.75,13.55,20.75,[],{c:[0,1]}),
       mur(21.4,6.7,21.4,10.4,[['pliante',30,.5,0]],{c:[0,0]}),mur(18.9,6.7,21.546,6.7,[],{c:[1,0]}),mur(18.9,10.4,21.546,10.4,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',27,8],['Chambre',5.5,5],['Garde-robe',2,12.2],['Lingerie',2,15.6],['Bureau',14.8,5],['Vestiaire',20.1,8.5],['Chambre principale',5.5,22.5],['Garde-robe 2',12.3,24],['Salle de bain et lavage',16.2,22.5]]}}},
 {nom:'Bungalow profond',dit:'26 × 44 pi, sous-sol, trois chambres devant, pièces de jour sur la cour, pignon en façade',cadre:[26,44],v:[26,44,0,0],bat:{n:1,ss:1},pig:[1,0,1,0],niveaux:{
   3:{esc:esc(21.36,22.95,0,{forme:2}),baies:[fen(0,4,36),fen(0,19,36),fen(1,7,36),fen(1,30,36),fen(1,38,36),fen(2,4,36),fen(2,19,36),fen(3,4,36),fen(3,19,36),fen(3,34,36)],murs:[poutre(10.7,0,10.7,44)],pieces:[['Sous-sol à aménager',7,20]]},
   0:{sens:0,baies:[fen(0,3,60),porte(0,11.27),fen(0,18,60),fen(1,15.4,30,54),fen(1,21.7,30,54),fen(1,28.9,48,44),fen(1,37,48),fen(2,2.6,60,24),porte(2,9,96.5),fen(2,18.4,60,24),fen(3,2.5,48),fen(3,9,60),fen(3,19.5,60)],
      murs:[mur(10.7,0,10.7,28.15,[['battante',30,7.1,3],['battante',30,14.7,3]],{c:[1,0]}),mur(15.05,0,15.05,19.75,[['battante',30,7.1,2],['pliante',30,10.92,1],['battante',32,15.1,0]],{c:[1,0]}),
       mur(0,10.85,10.7,10.85,[['pliante',30,.5,0]]),mur(0,14.5,10.7,14.5,[['coulissante',60,4.4]]),mur(0,28.15,10.846,28.15,[],{c:[1,0]}),mur(4.3,10.85,4.3,14.5),
       mur(15.05,10.85,26,10.85,[['coulissante',72,3.4]]),mur(14.904,19.75,26,19.75,[],{c:[0,1]}),mur(17.55,10.85,17.55,14.646,[],{c:[1,0]}),mur(15.05,14.5,17.55,14.5),mur(17.55,13.35,26,13.35),mur(17.2,26.15,26,26.15,[],{c:[0,1]})],
      pieces:[['Cuisine et salon',12,34],['Chambre',5.5,5],['Chambre 2',20.4,5],['Garde-robe',2.4,12.7],['Garde-robe 2',7.4,12.7],['Vestiaire',16.3,12.7],['Garde-robe 3',21.5,12.1],['Salle de bain et lavage',21,16.5],['Chambre principale',5.5,20]]}}},
 {nom:'Bungalow à quatre versants',dit:'42 × 28 pi, sous-sol, trois chambres, salon fermé, garde-manger',cadre:[42,28],v:[42,28,0,0],bat:{n:1,ss:1},pig:[0,0,0,0],niveaux:{
   3:{esc:esc(9.82,15.74),baies:[fen(0,7,36),fen(0,19,36),fen(0,32,36),fen(1,5,36),fen(1,20,36),fen(2,7,36),fen(2,19,36),fen(2,32,36),fen(3,4,36),fen(3,19,36)],murs:[poutre(0,14,42,14)],pieces:[['Sous-sol à aménager',30,7]]},
   0:{sens:1,baies:[fen(0,6.7,72,24),porte(0,16.5),fen(0,23.45,60),fen(0,36.3,48),fen(1,4,36,44),fen(1,20.5,48),fen(2,7.1,60),fen(2,17,30,54),porte(2,24.5,60.5),fen(2,30.4,60,44),fen(3,4.5,48,44),fen(3,18.5,60)],
      murs:[mur(20.7,0,20.7,28,[['libre',36,13.57]]),mur(15.55,0,15.55,14.146,[['pliante',30,.4,0],['libre',72,5.2]],{c:[1,0]}),mur(13.05,0,13.05,4.106,[],{c:[1,0]}),mur(13.05,3.96,15.55,3.96),mur(0,14,15.55,14),
       mur(0,17.4,15.55,17.4,[['pliante',30,.9,1]],{c:[1,0]}),mur(4.65,14,4.65,17.4),
       mur(20.7,13.75,42,13.75,[['battante',30,7.05,2],['battante',30,10.9,0]]),mur(20.7,17.4,42,17.4,[['battante',32,3.1,1],['battante',30,8.4,1],['coulissante',60,15.1]]),mur(31.2,0,31.2,13.75),
       mur(20.7,11.2,27.496,11.2,[['coulissante',60,.9]],{c:[1,0]}),mur(27.35,11.2,27.35,13.75),mur(34.904,11.2,42,11.2,[['coulissante',60,.9]],{c:[0,1]}),mur(35.05,11.2,35.05,13.75),mur(35.05,13.75,35.05,17.4),
       mur(28.65,17.4,28.65,28)],
      pieces:[['Cuisine et salle à manger',8,22],['Salon',7,7],['Vestiaire',14.3,2.2],['Garde-manger',2.5,15.7],['Corridor',28,15.5],['Chambre',26,5],['Garde-robe',24,12.5],['Chambre 2',36.4,5],['Garde-robe 2',38.3,12.5],['Salle de bain et lavage',24.7,22.5],['Chambre principale',35,22.5],['Garde-robe 3',38.3,15.5]]}}},
 {nom:'Bungalow et suite',dit:'44 × 30 pi, sous-sol, trois chambres, la principale avec sa salle de bain et sa grande garde-robe',cadre:[44,30],v:[44,30,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(34.2,9.36,2),baies:[fen(0,5,36),fen(0,17,36),fen(0,34,36),fen(1,13,36),fen(1,22,36),fen(2,5,36),fen(2,20,36),fen(2,34,36),fen(3,6,36),fen(3,20,36)],murs:[poutre(13.75,0,13.75,30),poutre(28.35,0,28.35,30)],pieces:[['Sous-sol à aménager',20,20]]},
   0:{sens:0,baies:[fen(0,3.25,60),fen(0,15.2,84,24),porte(0,23.6),fen(0,35,48,44),fen(1,2.5,36,44),fen(1,12.4,30,54),fen(1,21,48),fen(2,5,72),porte(2,17.3,60.5),fen(2,25,48,44),fen(2,35.75,60),fen(3,4,36),fen(3,14,30,54),fen(3,22,36)],
      murs:[mur(13.75,0,13.75,30,[['libre',48,12.3]]),mur(28.35,0,28.35,7.846,[['pliante',30,.4,1],['battante',32,4,0]],{c:[1,0]}),mur(28.35,10.87,28.35,30,[['battante',30,7.1,0]],{c:[0,1]}),
       mur(0,12,13.75,12,[['battante',30,10,2]]),mur(0,17.6,13.75,17.6,[['battante',30,10,3]]),mur(8.65,12,8.65,17.6,[['battante',30,1.25,1]]),
       mur(11.2,0,11.2,8.646,[['coulissante',72,1]],{c:[1,0]}),mur(11.2,8.5,13.75,8.5),mur(11.2,20.954,11.2,30,[['coulissante',72,1]],{c:[0,1]}),mur(11.2,21.1,13.75,21.1),
       mur(28.35,7.7,44,7.7,[['battante',32,11.6,2]]),mur(28.35,11.02,44,11.02),mur(39.35,7.7,39.35,11.02),mur(30.85,0,30.85,4.006,[],{c:[1,0]}),mur(28.35,3.86,30.85,3.86),
       mur(28.35,17.4,44,17.4,[['escamotable',30,.7],['escamotable',30,7.5]]),mur(35.15,11.02,35.15,17.4)],
      pieces:[['Cuisine et salon',21,15],['Chambre',5.5,5],['Garde-robe',12.5,4],['Salle de bain',4.5,14.8],['Corridor',11.2,14.8],['Chambre 2',5.5,24],['Garde-robe 2',12.5,25],['Vestiaire',29.6,2],['Buanderie',36,4],['Rangement',41.5,9.4],['Garde-robe 3',32,14],['Salle de bain privée',39.5,14],['Chambre principale',36,23]]}}},
 {nom:'Bungalow de quatre chambres',dit:'52 × 28 pi, sous-sol, quatre chambres, deux salles de bain, pièces de jour d’un trait sur la cour',cadre:[52,28],v:[52,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(34.2,12.2,2),baies:[fen(0,4.5,36),fen(0,17,36),fen(0,32,36),fen(0,44.5,36),fen(1,5,36),fen(1,20,36),fen(2,5,36),fen(2,18,36),fen(2,31,36),fen(2,44,36),fen(3,5,36),fen(3,20,36)],murs:[poutre(0,13.95,52,13.95)],pieces:[['Sous-sol à aménager',20,7]]},
   0:{sens:1,baies:[fen(0,3.4,60),fen(0,13.15,30,54),porte(0,24),fen(0,31.45,60),fen(0,47.4,30,54),fen(1,18,60),fen(2,3.5,60),fen(2,14.5,96,24),porte(2,24.6,72.5),fen(2,34.5,60,44),fen(2,43.6,60),fen(3,5,36)],
      murs:[mur(22.75,0,22.75,10.296,[['pliante',30,.45,0]],{c:[1,0]}),mur(28.55,0,28.55,10.646,[['battante',30,6.6,0]],{c:[1,0]}),mur(39.35,0,39.35,28,[['battante',30,.6,1],['battante',30,14.05,0]]),
       mur(0,13.95,22.896,13.95,[['battante',30,7.9,1]],{c:[1,0]}),mur(0,10.15,22.896,10.15,[['pliante',36,.45,0],['battante',30,7.9,2],['battante',30,13.6,2],['battante',32,18.14,2]],{c:[1,0]}),mur(28.55,10.5,39.35,10.5),mur(28.404,13.95,39.35,13.95,[],{c:[0,1]}),
       mur(8.05,10.15,8.05,13.95,[['pliante',30,.45,0]]),mur(4.65,10.15,4.65,13.95),mur(11.45,13.95,11.45,28),mur(11.45,0,11.45,10.15),mur(17.35,0,17.35,10.15),mur(17.35,4.05,22.75,4.05),
       mur(7.95,13.95,7.95,16.596,[],{c:[1,0]}),mur(0,16.45,7.95,16.45,[['coulissante',72,.7]]),
       mur(39.35,12.05,52,12.05,[['escamotable',30,.42],['battante',30,7.2,2]]),mur(45.6,0,45.6,12.05),mur(39.35,5.45,45.6,5.45)],
      pieces:[['Cuisine et salon',25,20],['Chambre',5.5,5],['Garde-robe',2.5,12],['Lingerie',6.3,12],['Chambre 2',5.5,22],['Garde-robe 2',4,15.2],['Salle de bain',14.4,5],['Buanderie',20,7],['Vestiaire',20,2.2],['Chambre 3',34,5],['Garde-robe 3',42,3],['Chambre principale',45.5,20],['Garde-robe 4',42.4,8.7],['Salle de bain privée',48.6,6]]}}},
 {nom:'Bungalow cathédrale',dit:'36 × 28 pi, sous-sol, deux chambres, plafond cathédrale au-dessus des pièces de jour',cadre:[36,28],v:[36,28,0,0],bat:{n:1,ss:1},pig:[0,1,0,1],reglages:{S:8,plafond:{f:2,de:213,a:432}},niveaux:{
   3:{esc:esc(16,9.28,1),baies:[fen(0,4,36),fen(0,26,36),fen(1,5,36),fen(1,20,36),fen(2,4.5,36),fen(2,25,36),fen(3,5,36),fen(3,20,36)],murs:[poutre(17.75,0,17.75,28)],pieces:[['Sous-sol à aménager',26,20]]},
   0:{sens:0,baies:[fen(0,5.9,60),porte(0,18.9),fen(0,25.5,84,24),fen(1,3.5,48,24),fen(1,11,72,24),fen(1,20.5,48,24),porte(2,3.5,72.5),fen(2,11.8,48,44),fen(2,26,60),fen(3,2.6,48),fen(3,13.7,30,54)],
      murs:[mur(17.75,0,17.75,28,[['pliante',30,.45,0],['libre',36,14.38],['pliante',48,18.2,0],['pliante',36,23.45,0]]),mur(14.35,0,14.35,14.846,[],{c:[1,0]}),mur(14.35,4,17.75,4),
       mur(0,10.35,14.35,10.35,[['battante',30,10.3,2]]),mur(0,18.1,17.75,18.1,[['coulissante',72,1],['battante',30,10.3,3]]),mur(14.35,18.1,14.35,28),mur(14.35,23.35,17.75,23.35),
       mur(8.75,10.35,8.75,18.1,[['battante',30,1.2,1]]),mur(0,15.65,8.75,15.65),mur(2.8,0,2.8,10.35,[['coulissante',72,1.8]])],
      pieces:[['Cuisine et salon',27,14],['Vestiaire',16,2.2],['Chambre',8,5],['Garde-robe',1.6,5],['Salle de bain',4.5,13],['Corridor',11.5,13.5],['Garde-robe 2',4.5,16.9],['Chambre principale',7,23],['Lavage',16,20.5],['Garde-manger',16,25.5]]}}},
 {nom:'Bungalow contemporain',dit:'40 × 30 pi, sous-sol, trois chambres, toit plat, pièces de jour sur toute la profondeur',cadre:[40,30],v:[40,30,0,0],bat:{n:1,ss:1},reglages:{plat:{}},niveaux:{
   3:{esc:esc(18.2,20.77,3),baies:[fen(0,4,36),fen(0,16,36),fen(0,32,36),fen(1,5,36),fen(1,21,36),fen(2,4,36),fen(2,15,36),fen(2,27.5,36),fen(3,5,36),fen(3,21,36)],murs:[poutre(20,0,20,30)],pieces:[['Sous-sol à aménager',8,15]]},
   0:{sens:0,baies:[fen(0,2,96,12),porte(0,12.4),fen(0,22,30,54),fen(0,29,96,24),fen(1,5,36),fen(2,2.4,60),fen(2,12,60),fen(2,27,48,44),porte(2,32.8,72.5),fen(3,2,60,24),fen(3,17,96,12)],
      murs:[mur(20,0,20,30,[['libre',36,11.25]],{p:1,e:5.5}),mur(17.25,0,17.25,4.146,[['pliante',30,.45,1]],{c:[1,0]}),mur(17.25,4,20,4),mur(16.5,15.19,16.5,30,[['pliante',30,11.1,1]],{c:[0,1]}),mur(16.5,25.8,20,25.8),
       mur(20,11.55,40,11.55,[['battante',32,2.4,0],['battante',30,7.6,0],['coulissante',60,13.7]]),mur(20,15.25,40,15.25,[['battante',30,6.5,1],['battante',30,10.2,3]]),mur(33.75,11.55,33.75,15.25),mur(26.5,0,26.5,11.55),
       mur(29.9,15.25,29.9,30),mur(26.5,15.25,26.5,17.846,[],{c:[1,0]}),mur(20,17.7,26.5,17.7,[['coulissante',60,.6]]),mur(33.3,15.25,33.3,17.846,[],{c:[1,0]}),mur(33.3,17.7,40,17.7,[['coulissante',60,.5]])],
      pieces:[['Cuisine et salon',8,12],['Vestiaire',18.5,2.2],['Garde-manger',18.2,27.8],['Corridor',26,13.4],['Salle de bain et lavage',23.3,6],['Chambre principale',33,6],['Garde-robe',37,13.4],['Chambre',25,24],['Garde-robe 2',23,16.5],['Chambre 2',35,24],['Garde-robe 3',36.7,16.5]]}}},
 {nom:'Bungalow à lucarnes',dit:'40 × 28 pi, sous-sol, deux chambres, hall au centre, toit raide, deux lucarnes, galerie en façade',cadre:[40,28],v:[40,28,0,0],bat:{n:1,ss:1},pig:[0,1,0,1],reglages:{S:10},niveaux:{
   3:{esc:esc(20,23.35,1,{forme:2}),baies:[fen(0,1.6,36),fen(0,35.4,36),fen(1,5,36),fen(1,20,36),fen(2,5,36),fen(2,32,36),fen(3,5,36),fen(3,20,36)],murs:[poutre(0,14,40,14)],pieces:[['Sous-sol à aménager',10,7]]},
   0:{sens:1,lucarnes:[[0,6.1,5],[0,28.9,5]],balcons:[[0,5,30,7,{esc:1}]],baies:[fen(0,3.4,42),fen(0,10.3,42),porte(0,18.4),fen(0,26.2,42),fen(0,33.1,42),fen(1,5,36),fen(1,13,30,54),fen(2,4.5,60),fen(2,18.75,30,54),fen(2,24.8,48,44),porte(2,31,60.5),fen(3,2.5,48),fen(3,18.5,60)],
      murs:[mur(16.85,0,16.85,28,[['libre',60,4],['libre',48,14.4]]),mur(23.15,0,23.15,28,[['pliante',30,.45,1],['libre',36,11.15]]),mur(0,14,16.85,14),
       mur(23.15,11.35,40,11.35,[['battante',30,3,0]]),mur(29.95,11.35,29.95,17.35,[['battante',32,.5,0]],{c:[1,0]}),mur(25.65,0,25.65,11.35,[['coulissante',72,4.25]]),mur(23.15,4,25.65,4),
       mur(23.15,15.15,29.95,15.15,[['battante',30,3,1]]),mur(29.804,17.35,40,17.35,[],{c:[0,1]}),mur(25.65,15.15,25.65,23,[['coulissante',72,.7]],{c:[1,0]}),mur(23.15,22.85,25.65,22.85)],
      pieces:[['Cuisine et salle à manger',8,21],['Salon',8,7],['Hall',20,8],['Vestiaire',24.4,2.2],['Garde-robe',24.4,8],['Chambre principale',33,5],['Corridor',26.5,13.3],['Salle de bain et lavage',35,14.3],['Garde-robe 2',24.4,19],['Chambre 2',33,22.5]]}}},
]);
})(globalThis);
