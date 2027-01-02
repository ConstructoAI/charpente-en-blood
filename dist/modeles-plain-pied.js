// Un étage sur dalle : plain-pied droits, en L, en T ou en U, avec ou sans garage. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur}=M.outils;
M.ajouter('Un étage',[
 // L'entrée au centre, sous le pignon ; une chambre de chaque côté, la pièce de séjour derrière, côté cour.
 {nom:'Plain-pied de 30 pi',dit:'30 × 28 pi sur dalle, deux chambres, pignon en façade, séjour côté cour',cadre:[30,28],v:[30,28,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],niveaux:{
   0:{baies:[fen(0,3.75,60),porte(0,13.417),fen(0,21.25,60),fen(1,6,36,44),fen(1,18.5,48),fen(2,3,72,24),porte(2,11.5,60.5),fen(2,24.167,30,54),fen(3,8.917,24,54),fen(3,20.5,36,44)],
      murs:[mur(12.8542,0,12.8542,11.75,[],{c:[1,0]}),mur(0,11.6042,12.8542,11.6042,[['battante',30,0.667,0],['battante',30,9.167,2]]),mur(0,15.3958,9,15.3958,[['battante',30,5.167,3]],{c:[1,0]}),
       mur(5.1042,11.6042,5.1042,15.3958),mur(8.8542,15.3958,8.8542,28,[['battante',32,8.75,3]]),mur(0,20.8542,8.8542,20.8542),mur(17.1458,0,17.1458,10.7083,[['pliante',36,0.958,1]],{c:[1,0]}),
       mur(19.5208,0,19.5208,14.4167,[['coulissante',48,5.25],['battante',30,10.625,2]],{c:[1,0]}),mur(17.1458,4.9375,19.5208,4.9375),mur(17.1458,10.5625,19.5208,10.5625),mur(19.5208,14.2708,30,14.2708)],
      pieces:[['Cuisine et salon',20,20],['Chambre principale',6.5,6],['Garde-robe',2.7,13.4],['Salle de bain',4.5,18],['Buanderie et mécanique',4.6,24],['Vestiaire',18.3,2.7],['Garde-robe 2',18.3,7.5],['Chambre 2',24.7,7]]}}},
 // Séjour devant, cuisine et coin-repas derrière ; buanderie à l'entrée de côté ; les trois chambres le long d'un corridor.
 {nom:'Plain-pied familial',dit:'44 × 30 pi sur dalle, trois chambres, salle d’eau, buanderie avec entrée de côté',cadre:[44,30],v:[44,30,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,4.833,72,24),porte(0,16.708),fen(0,26.375,54),fen(0,36.417,54),fen(1,4,36,44),fen(1,22.167,48),fen(2,4.708,60),fen(2,16,30,54),porte(2,21.167,60.5),fen(2,28.667,48,44),fen(2,38.417,30,54),porte(3,3.417),
       fen(3,12.083,24,54),fen(3,20,48)],
      murs:[mur(23.6042,0,23.6042,30,[['libre',36,13.042]]),mur(23.6042,13.1458,44,13.1458,[['battante',30,6.667,2],['battante',30,10.417,0]]),
       mur(23.6042,16.9375,44,16.9375,[['battante',30,0.375,1],['battante',30,6.667,1],['battante',30,15.417,3]]),mur(33.6458,0,33.6458,13.1458),mur(23.6042,10.7708,30.0417,10.7708,[['coulissante',60,0.458]],{c:[1,0]}),
       mur(29.8958,10.7708,29.8958,13.1458),mur(37.25,10.7708,44,10.7708,[['coulissante',60,0.75]],{c:[0,1]}),mur(37.3958,10.7708,37.3958,13.1458),mur(37.3542,13.1458,37.3542,16.9375),mur(29.8958,16.9375,29.8958,30),
       mur(21.2292,0,21.2292,6.25,[['pliante',48,0.708,1]],{c:[1,0]}),mur(21.2292,6.1042,23.6042,6.1042),mur(15.4792,0,15.4792,5.5,[],{c:[1,0]}),
       mur(8.4792,14.1667,8.4792,30,[['battante',30,0.667,1],['battante',32,5.958,3]],{c:[0,1]}),mur(0,14.3125,8.4792,14.3125),mur(0,19.6042,8.4792,19.6042)],
      pieces:[['Cuisine et salon',12.5,10.833],['Vestiaire',22.417,3.167],['Chambre 2',28.583,5.5],['Garde-robe 2',26.667,11.917],['Chambre 3',38.667,5.5],['Garde-robe 3',40.5,11.917],['Corridor',29.167,15],
       ['Salle de bain',26.75,21.667],['Chambre principale',36.75,23.333],['Garde-robe',40.5,15],['Salle d’eau',4.333,16.917],['Buanderie et mécanique',4.333,25.833]]}}},
 // Pour un terrain étroit : deux chambres en avant, la chambre principale au fond, et les pièces de jour tout le long du côté droit.
 {nom:'Plain-pied profond',dit:'28 × 48 pi sur dalle, pignon en façade, trois chambres, deux salles de bain',cadre:[28,48],v:[28,48,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],niveaux:{
   0:{baies:[fen(0,3.083,54),fen(0,13.083,54),porte(0,23.583),fen(1,19.833,48),fen(1,28.333,60),fen(1,39.667,48),fen(2,18.833,60),fen(2,8.833,48),porte(2,1.208,72.5),fen(3,41,36,44),fen(3,27.5,24,54),fen(3,21.833,24,54),
       fen(3,16.083,24,54),fen(3,3.917,48)],
      murs:[mur(20.3125,0,20.3125,16.9167,[['libre',36,12.875]],{c:[1,0]}),mur(0,12.9792,20.3125,12.9792,[['battante',30,6.625,2],['battante',30,10.375,0]]),mur(10.3125,0,10.3125,12.9792),
       mur(0,10.6042,6.7083,10.6042,[['coulissante',60,0.458]],{c:[1,0]}),mur(6.5625,10.6042,6.5625,12.9792),mur(13.9167,10.6042,20.3125,10.6042,[['coulissante',60,0.75]],{c:[0,1]}),mur(14.0625,10.6042,14.0625,12.9792),
       mur(22.6875,0,22.6875,5.75,[['pliante',48,0.458,0]],{c:[1,0]}),mur(20.3125,5.6042,22.6875,5.6042),mur(0,16.7708,20.3125,16.7708,[['battante',30,5.208,3],['battante',32,9.208,3]]),
       mur(5.0208,12.9792,5.0208,16.7708,[['battante',28,0.5,1]]),mur(13.3125,16.7708,13.3125,48,[['battante',32,7.875,3],['battante',30,11.792,1]]),mur(0,22.2292,13.3125,22.2292),mur(8.8958,16.7708,8.8958,22.2292),
       mur(0,28.1875,13.3125,28.1875),mur(9.5208,28.1875,9.5208,36.1667,[['battante',30,1.208,1]],{c:[1,0]}),mur(0,33.6458,9.5208,33.6458),mur(0,36.0208,9.5208,36.0208,[['coulissante',72,1.417]])],
      pieces:[['Cuisine et salon',20.417,35],['Vestiaire',21.5,2.917],['Chambre 2',5.333,5.5],['Garde-robe 2',3.5,11.75],['Chambre 3',15.333,5.5],['Garde-robe 3',17.167,11.75],['Corridor',12.5,15],['Lingerie',2.667,15],
       ['Salle de bain',4.583,20],['Mécanique',11.083,19.5],['Buanderie',5,25.167],['Salle de bain 2',5,30.917],['Garde-robe',5,34.833],['Chambre principale',7.083,41.667]]}}},
 // Le garage au bout du même rectangle ; entre lui et la cuisine, une bande de service : entrée, salle d'eau, buanderie.
 {nom:'Garage sous le même toit',dit:'36 × 28 pi sur dalle, deux chambres, garage double de 20 × 28 pi, buanderie entre les deux',cadre:[56,28],v:[56,28,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,4.417,54),fen(0,17.917,72,24),porte(0,29.167),porte(0,37.625,195,{t:'garage'}),fen(1,8,48,44),porte(1,22.583),fen(2,8.167,48,44),porte(2,23.917),fen(2,31.167,48,44),porte(2,36.833,60.5),fen(2,47.667,60),
       fen(3,4.5,48),fen(3,14.167,24,54),fen(3,21.5,36,44)],
      murs:[mur(35.7708,0,35.7708,28,[['battante',34,19.208,1]],{e:5.5,iso:1}),mur(13.6042,0,13.6042,28,[['libre',48,10.333]]),mur(0,10.1042,13.6042,10.1042,[['battante',30,9.917,2]]),
       mur(0,15.5625,13.6042,15.5625,[['battante',30,9.917,3]]),mur(9.1875,10.1042,9.1875,15.5625,[['battante',30,1.208,1]]),mur(11.2292,0,11.2292,6.7083,[['coulissante',60,0.458]],{c:[1,0]}),mur(11.2292,6.5625,13.6042,6.5625),
       mur(11.2292,18.875,11.2292,28,[['coulissante',72,1.417]],{c:[0,1]}),mur(11.2292,19.0208,13.6042,19.0208),mur(28.1875,0,28.1875,5.5,[],{c:[1,0]}),mur(28.1875,10.125,28.1875,28,[['battante',32,6.083,0]],{c:[0,1]}),
       mur(28.1875,10.2708,35.7708,10.2708,[['battante',30,0.375,1]]),mur(28.1875,15.6875,35.7708,15.6875),mur(33.3125,0,33.3125,6.4167,[['pliante',48,0.792,1]],{c:[1,0]}),mur(33.3125,6.2708,35.7708,6.2708)],
      pieces:[['Garage',45.833,12.5,1],['Cuisine et salon',20.833,12.5],['Vestiaire',34.5,3.167],['Salle d’eau',32,13],['Buanderie et mécanique',32,21.833],['Corridor',11.333,12.833],['Salle de bain',4.667,12.833],
       ['Chambre 2',5.667,5],['Garde-robe 2',12.417,3.333],['Chambre principale',5.667,21.833],['Garde-robe',12.417,23.333]]}}},
 // Le garage en avant, à gauche, une marche plus bas ; vestiaire, salle d'eau et buanderie le séparent de la maison ; pièces de jour côté cour.
 {nom:'Plain-pied et garage double',dit:'40 × 28 pi sur dalle, trois chambres, garage double de 24 × 26 pi, dalle plus basse de 5 po',cadre:[64,34],d:[0,1,0,1,2,3,2,3],cotes:[24,6,40,28,40,8,24,26],v:[24,6,40,28,40,8,0,0],bat:{n:1,ss:0,dg:5},niveaux:{
   0:{baies:[porte(0,3.875,195,{t:'garage'}),porte(2,9.625),fen(2,16.833,54),fen(2,30.75,54),fen(3,2.667,36,44),fen(3,12,24,54),fen(3,19.833,48),fen(4,2.917,60),fen(4,15,72,24),porte(4,22.5,60.5),fen(4,35.333,36,44),
       porte(7,5.917),fen(7,12.333,48,44)],
      murs:[mur(24.2292,6,24.2292,26,[['battante',34,10.083,0]],{e:5.5,p:1,iso:1}),mur(50.3542,6,50.3542,34,[['coulissante',48,0.375],['libre',42,10.583]]),
       mur(32.2292,6,32.2292,24.375,[['pliante',36,0.458,0],['battante',30,5.458,1]],{c:[1,0]}),mur(24.2292,10.6042,32.2292,10.6042),mur(24.2292,15.8958,32.2292,15.8958),
       mur(24.2292,24.2292,32.2292,24.2292,[['battante',32,4.375,2]]),mur(38.1875,6,38.1875,16.875,[['battante',30,7.042,2]],{c:[1,0]}),mur(38.1875,16.7292,50.3542,16.7292),
       mur(47.9792,6,47.9792,16.7292,[['coulissante',48,5.583]]),mur(47.9792,11.3958,50.3542,11.3958),mur(50.3542,16.1042,64,16.1042,[['battante',30,0.375,0]]),mur(50.3542,21.5625,64,21.5625,[['battante',30,0.375,1]]),
       mur(54.7708,16.1042,54.7708,21.5625,[['battante',30,1.208,0]]),mur(52.7292,24.875,52.7292,34,[['coulissante',72,1.458]],{c:[0,1]}),mur(50.3542,25.0208,52.7292,25.0208)],
      pieces:[['Garage',11.667,16.667,1],['Cuisine et salon',39.167,25],['Vestiaire',28.333,8.333],['Salle d’eau',28.333,13.167],['Buanderie et mécanique',28.333,20],['Chambre 3',42.917,10.833],['Garde-robe 3',49.167,13.833],
       ['Chambre 2',57.5,10.833],['Garde-robe 2',49.167,8.5],['Corridor',52.5,18.833],['Salle de bain',59.167,18.833],['Chambre principale',58.333,28.333],['Garde-robe',51.5,29.167]]}}},
 // La chambre principale dans une aile, une chambre d'enfant dans l'autre ; entre les deux, le séjour ouvre sur une cour et sa terrasse.
 {nom:'Plain-pied en U',dit:'50 × 24 pi sur dalle, ailes de 16 × 12 pi et de 14 × 12 pi autour d’une terrasse, trois chambres, deux salles de bain',cadre:[50,36],d:[0,1,2,3,2,1,2,3],cotes:[50,36,14,12,20,12,16,36],v:[50,36,14,12,20,12,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,4.917,30,44),porte(0,11.5),fen(0,22.833,72,44),fen(0,39.917,60),fen(1,3.667,36,44),fen(1,16.333,24,54),fen(1,27.167,48),fen(2,4.5,60),fen(3,3,48),porte(4,12.458,60.5),fen(4,2.167,72,18),porte(5,4.5,60.5),
       fen(6,5,72),fen(7,4.833,48),fen(7,19.167,24,54)],
      murs:[mur(15.6875,0,15.6875,5.3333,[],{c:[1,0]}),mur(15.6875,11.1667,15.6875,24,[],{c:[0,1]}),mur(0,11.3125,15.6875,11.3125,[['battante',30,12,3]]),mur(8.0625,0,8.0625,11.3125,[['battante',32,7.458,3]]),
       mur(10.4375,0,10.4375,5.9167,[['pliante',48,0.542,0]],{c:[1,0]}),mur(8.0625,5.7708,10.4375,5.7708),mur(11.9375,11.3125,11.9375,21.4167,[['battante',30,3.5,1]],{c:[1,0]}),
       mur(0,21.2708,11.9375,21.2708,[['battante',30,3.125,2]]),mur(6.8125,11.3125,6.8125,21.2708),mur(36.3125,0,36.3125,24,[['libre',48,14.875]]),
       mur(36.3125,12.1042,50,12.1042,[['battante',30,0.375,0],['coulissante',72,5.375]]),mur(36.3125,22.6458,50,22.6458,[['battante',30,0.375,1],['coulissante',72,5.375]]),
       mur(40.0625,12.1042,40.0625,22.6458,[['battante',30,3.75,0]]),mur(40.0625,14.4792,50,14.4792),mur(40.0625,20.2708,50,20.2708)],
      pieces:[['Cuisine et salon',25.833,12.5],['Buanderie et mécanique',4.167,6.667],['Vestiaire',9.25,2.917],['Salle de bain 2',3.5,16.25],['Garde-robe',9.333,16.25],['Chambre principale',8,28.333],['Corridor',38.167,17.333],
       ['Salle de bain',45,17.333],['Chambre 3',43,6.25],['Garde-robe 3',45,13.25],['Garde-robe 2',45,21.417],['Chambre 2',43,29.167]],balcons:[[4,0.1,19.8,11]]}}},
 // Deux corps en équerre : les pièces de jour dans l'un, les chambres dans l'autre, et leur corridor le long de la cour.
 {nom:'Plain-pied en équerre',dit:'48 × 24 pi et aile de 18 × 22 pi sur dalle, trois chambres, deux salles de bain, terrasse dans l’angle',cadre:[48,46],d:[0,1,2,3,2,3],cotes:[48,46,18,22,30,24],v:[48,46,18,22,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,3.083,30,54),fen(0,12.667,72,44),porte(0,25.667),fen(0,37.917,60),fen(1,3.667,36,44),fen(1,19.167,48),fen(1,36.833,48),fen(2,6,72),porte(3,6.833,60.5),fen(3,15.25,60,24),porte(4,5.292,60.5),
       fen(4,17.833,72,24),fen(5,4.833,60)],
      murs:[mur(30.3125,0,30.3125,24,[['pliante',48,0.958,1],['libre',48,7.292]]),mur(30,32.1458,48,32.1458,[['battante',30,0.375,3],['battante',30,9.042,1],['battante',28,13.458,3]]),
       mur(34.1042,0,34.1042,32.1458,[['battante',30,6.917,2],['battante',30,11.542,0],['battante',30,16.125,0]]),mur(30.3125,6.6042,34.1042,6.6042),mur(34.1042,10.6042,48,10.6042,[['battante',28,9.792,1]]),
       mur(34.1042,16.0625,48,16.0625),mur(42.9792,10.6042,42.9792,16.0625),mur(34.1042,26.3542,48,26.3542),mur(36.4792,19.6667,36.4792,26.3542,[['coulissante',60,0.875]],{c:[0,1]}),mur(34.1042,19.8125,36.4792,19.8125),
       mur(42.7292,26.3542,42.7292,32.1458),mur(0,9.9792,8.4583,9.9792,[['battante',32,4.458,2]],{c:[1,0]}),mur(8.3125,0,8.3125,9.9792),mur(24.1458,0,24.1458,6,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',16.667,15],['Buanderie et mécanique',4.167,5.167],['Vestiaire',32.167,3.333],['Corridor',32.25,21.667],['Chambre 2',40.833,5],['Garde-robe 2',45.417,13.333],['Salle de bain',38.583,13.333],
       ['Chambre 3',42.083,21.25],['Garde-robe 3',35.333,23.083],['Salle de bain 2',38.5,29.25],['Garde-robe',45.25,29.25],['Chambre principale',39.167,39.167]],balcons:[[4,0.1,16,14]]}}},
 // Un toit plat sur un mur porteur continu : les pièces de service, le bureau et l'entrée en avant ; le séjour et la chambre principale sur la cour.
 {nom:'Plain-pied contemporain',dit:'42 × 32 pi sur dalle, toit plat, deux chambres et un bureau, deux salles de bain',cadre:[42,32],v:[42,32,0,0],bat:{n:1,ss:0},reglages:{plat:{}},niveaux:{
   0:{baies:[fen(0,1.917,48,54),fen(0,9.583,72,24),porte(0,19.083),fen(0,27.875,24,54),fen(0,34.167,60,30),fen(1,4,36,44),fen(1,16.208,24,54),fen(1,23.333,60,30),fen(2,5.583,72,24),fen(2,18.583,72,12),porte(2,26.333,60.5),
       fen(2,33.167,60),fen(3,4,72,44),porte(3,20.417)],
      murs:[mur(0,14.3958,42,14.3958,[['battante',32,3.667,2],['libre',60,17.708],['battante',32,25.125,1]],{p:1}),mur(7.5208,0,7.5208,14.3958),mur(17.6458,0,17.6458,14.3958,[['battante',32,6.583,3],['battante',30,10.625,3]]),
       mur(7.5208,10.4375,17.6458,10.4375),mur(23.625,10.6042,42,10.6042,[['battante',30,3.042,0],['battante',30,8.5,0],['coulissante',60,12.208]],{c:[0,1]}),
       mur(23.7708,0,23.7708,10.6042,[['coulissante',48,0.458],['pliante',36,6.125,1]]),mur(26.1458,0,26.1458,10.6042),mur(23.7708,5.6042,26.1458,5.6042),mur(31.6042,0,31.6042,10.6042),mur(35.1042,10.6042,35.1042,14.3958),
       mur(25.1875,14.3958,25.1875,32),mur(28.8125,14.3958,28.8125,20.1667,[['battante',28,1.417,0]],{c:[1,0]}),mur(28.8125,20.0208,42,20.0208,[['battante',30,4.458,0]]),mur(32.8958,14.3958,32.8958,20.0208)],
      pieces:[['Cuisine et salon',12.5,23.333],['Buanderie et mécanique',3.917,5.833],['Bureau',12.583,5.5],['Rangement',12.583,12.417],['Entrée',20.667,8.333],['Vestiaire',24.917,3],['Lingerie',24.917,8.083],
       ['Salle de bain',28.833,5.833],['Chambre 2',36.667,5.5],['Garde-robe 2',38.333,12.5],['Garde-robe',30.833,17.167],['Salle de bain 2',37.5,17.167],['Chambre principale',33.333,25.833]]}}},
 // Le séjour au milieu, de la façade à la cour, sous un plafond en ciseaux ; une chambre de chaque côté, sous un plafond plat. Ses deux murs touchent la dernière ferme plate de chaque bord (à 12 et à 26 pi) : aucune chambre n'a de bout de plafond en pente.
 {nom:'Plain-pied en ciseaux',dit:'36 × 28 pi sur dalle, séjour au centre sous un plafond en ciseaux, deux chambres, deux salles de bain',cadre:[36,28],v:[36,28,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{plafond:{f:1,de:145,a:311}},niveaux:{
   0:{baies:[fen(0,3.75,60,44),fen(0,13.5,48,24),porte(0,18.917),fen(0,28.208,60),fen(1,4,36,44),fen(1,16.25,24,54),porte(1,23),fen(2,3.792,36,44),fen(2,11.25,30,12),porte(2,14.458,60.5),fen(2,20.25,30,12),fen(2,27.25,60),
       fen(3,4.167,48,44),fen(3,16.458,24,54)],
      murs:[mur(12.2292,7.6667,12.2292,28,[['battante',30,8.5,3]],{c:[0,1]}),mur(0,7.8125,12.2292,7.8125),mur(0,13.2708,12.2292,13.2708,[['battante',30,8.542,2]]),
       mur(0,15.6458,8.625,15.6458,[['coulissante',72,0.917]],{c:[1,0]}),mur(8.4792,13.2708,8.4792,15.6458),mur(25.7708,0,25.7708,28,[['libre',48,13.542]]),
       mur(25.7708,10.6042,36,10.6042,[['battante',30,0.375,0],['coulissante',48,4.75]]),mur(25.7708,21.4792,36,21.4792,[['battante',32,0.375,1]]),mur(29.6875,10.6042,29.6875,21.4792,[['battante',30,2.75,0]]),
       mur(29.6875,12.9792,36,12.9792),mur(23.3958,0,23.3958,5.75,[['pliante',48,0.458,1]],{c:[1,0]}),mur(23.3958,5.6042,25.7708,5.6042)],
      pieces:[['Cuisine et salon',18.333,15.833],['Vestiaire',24.583,3],['Chambre principale',6.25,21.833],['Garde-robe',4.333,14.417],['Salle de bain 2',5,10.5],['Chambre 2',30.667,5.5],['Garde-robe 2',32.667,11.75],
       ['Passage',27.667,16.667],['Salle de bain',32.667,17.25],['Buanderie et mécanique',30.667,24.583]]}}},
 // Trois bandes : le jour en façade, l'eau et le rangement au centre, les trois chambres derrière.
 {nom:'Plain-pied carré',dit:'36 × 36 pi sur dalle, toit à quatre versants, trois chambres à l’arrière, deux salles de bain',cadre:[36,36],v:[36,36,0,0],bat:{n:1,ss:0},pig:[0,0,0,0],niveaux:{
   0:{baies:[fen(0,1.833,36,44),fen(0,6.833,60,30),porte(0,16.417),fen(0,24.167,60,30),fen(0,31.167,36,44),fen(1,4.5,72,24),porte(1,18.833),fen(1,27.667,48),fen(2,1.333,48),fen(2,14.5,60),fen(2,30.667,48),fen(3,4.333,48),
       fen(3,14,24,54),porte(3,22.833,60.5)],
      murs:[mur(0,14.4792,36,14.4792,[['battante',32,4.5,1],['coulissante',60,9.417],['libre',40,16.292]]),
       mur(0,23.7292,36,23.7292,[['battante',30,4.667,2],['battante',30,8.292,1],['battante',30,14.292,1],['battante',30,26.208,1]]),mur(8.3542,14.4792,8.3542,23.7292),mur(0,18.2708,8.3542,18.2708),
       mur(16.4792,14.4792,16.4792,20.0833,[],{c:[1,0]}),mur(8.3542,19.9375,16.4792,19.9375,[['pliante',48,1.875,1]]),mur(8.3542,16.8542,16.4792,16.8542),mur(20.4375,14.4792,20.4375,20.0833,[],{c:[1,0]}),
       mur(29.7708,14.4792,29.7708,23.7292,[['battante',32,5.708,2]]),mur(20.4375,19.9375,29.7708,19.9375,[['battante',30,0.375,0]]),mur(11.8542,23.7292,11.8542,36,[['coulissante',60,0.5],['coulissante',60,6.083]]),
       mur(14.2292,23.7292,14.2292,36),mur(23.7708,23.7292,23.7708,36,[['coulissante',60,0.375]]),mur(26.1458,23.7292,26.1458,36,[['coulissante',60,6.208]]),mur(23.7708,29.6875,26.1458,29.6875),
       mur(20.8542,0,20.8542,5.75,[['pliante',48,0.458,1]],{c:[1,0]}),mur(23.2292,0,23.2292,5.75,[],{c:[1,0]}),mur(20.8542,5.6042,23.2292,5.6042)],
      pieces:[['Cuisine et salon',18,7.5],['Mécanique',4.333,16.333],['Salle de bain 2',4.333,21],['Vestiaire',22,3],['Garde-manger',12.417,15.667],['Lingerie',12.417,18.417],['Corridor',18.5,21.833],['Salle de bain',25,17.167],
       ['Buanderie',32.75,19.167],['Chambre principale',6.083,29.667],['Garde-robe',13,29.667],['Chambre 2',19,29.667],['Garde-robe 2',24.917,26.75],['Chambre 3',30.917,29.667],['Garde-robe 3',24.917,32.75]]}}},
 // La suite des parents occupe un bout de la maison, avec sa salle de bain et sa porte-patio ; deux chambres à l'autre bout.
 {nom:'Plain-pied et suite',dit:'50 × 30 pi sur dalle, trois chambres, dont la principale avec sa salle de bain et sa porte-patio',cadre:[50,30],v:[50,30,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,5.417,36,44),porte(0,15.083),fen(0,26.5,72,44),fen(0,40.75,60),fen(1,3.583,36,44),fen(1,14,24,54),fen(1,22.917,48),fen(2,4.292,60),fen(2,14.833,48,24),porte(2,21.417,60.5),fen(2,29,60,24),porte(2,42.333,60.5),
       fen(3,4.5,60),fen(3,17.167,30,54),porte(3,24.333)],
      murs:[mur(13.4792,0,13.4792,30,[['battante',32,4,3],['battante',32,15.417,3]]),mur(0,7.8542,13.4792,7.8542),mur(0,15.3542,13.4792,15.3542,[['battante',30,5.125,2],['battante',30,9.333,0]]),
       mur(8.8125,7.8542,8.8125,15.3542),mur(19.8125,0,19.8125,10.75,[['coulissante',48,0.458]],{c:[1,0]}),mur(22.1875,0,22.1875,10.75,[['pliante',48,5.625,0]],{c:[1,0]}),mur(19.8125,5.6042,22.1875,5.6042),
       mur(19.8125,10.6042,22.1875,10.6042),mur(36.7708,0,36.7708,30,[['libre',48,12.5]]),mur(36.7708,9.8542,50,9.8542,[['battante',30,0.417,0],['coulissante',72,5.167]]),
       mur(36.7708,20.1458,50,20.1458,[['battante',30,0.417,1],['coulissante',72,5.167]]),mur(40.5625,9.8542,40.5625,20.1458,[['battante',30,3.667,0]]),mur(40.5625,12.2292,50,12.2292),mur(40.5625,17.7708,50,17.7708)],
      pieces:[['Cuisine et salon',26.667,20.833],['Buanderie et mécanique',6.667,4.167],['Salle de bain 2',4.583,11.583],['Garde-robe',11.167,11.583],['Chambre principale',6.917,22.5],['Vestiaire',21,3],
       ['Garde-manger',21,8.083],['Corridor',38.667,15],['Chambre 2',43.167,5],['Garde-robe 2',45,11],['Salle de bain',45,15],['Garde-robe 3',45,18.917],['Chambre 3',43.167,25]],balcons:[[2,21,27,10]]}}},
 // Quatre chambres de part et d'autre d'un corridor ; la buanderie et la salle d'eau font le lien avec les pièces de jour.
 {nom:'Plain-pied de quatre chambres',dit:'58 × 30 pi sur dalle, quatre chambres, deux salles de bain, salle d’eau, buanderie avec porte sur la cour',cadre:[58,30],v:[58,30,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[fen(0,3.083,60),fen(0,13.625,60),fen(0,26.542,60),porte(0,37.75),fen(0,47.083,72,24),fen(1,6.667,60,24),fen(1,21.667,60),porte(2,3.833,60.5),fen(2,15,60,44),porte(2,24.917),fen(2,35.208,24,54),fen(2,41,24,54),
       fen(2,48.333,72),fen(3,5,48),fen(3,22,48)],
      murs:[mur(34.3125,0,34.3125,30,[['libre',36,11.5]]),mur(0,11.6042,34.3125,11.6042,[['coulissante',60,0.75],['battante',30,7.167,2],['battante',30,10.917,0],['battante',30,23.833,0]]),mur(10.8542,0,10.8542,11.6042),
       mur(21.3958,0,21.3958,11.6042,[['coulissante',48,6.333]]),mur(23.7708,0,23.7708,11.6042,[['coulissante',48,0.667]]),mur(21.3958,6.0208,23.7708,6.0208),
       mur(0,15.3958,34.3125,15.3958,[['battante',30,7.375,1],['battante',30,18.958,1],['battante',32,24.75,1],['battante',30,29.792,3]]),mur(7.1875,11.6042,7.1875,15.3958),
       mur(13.1042,15.3958,13.1042,30,[['battante',30,1.333,0],['battante',30,6.083,0]]),mur(18.8958,15.3958,18.8958,30),mur(13.1042,21.1042,18.8958,21.1042),mur(24.6875,15.3958,24.6875,30),
       mur(28.8542,15.3958,28.8542,21,[],{c:[1,0]}),mur(28.8542,20.8542,34.3125,20.8542),mur(36.6875,0,36.6875,5.75,[['pliante',48,0.458,0]],{c:[1,0]}),mur(34.3125,5.6042,36.6875,5.6042),mur(42.4792,0,42.4792,5.5,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',46.667,16.667],['Vestiaire',35.5,3],['Chambre 2',5.583,5.5],['Garde-robe 2',3.75,13.5],['Chambre 3',16.083,5.5],['Garde-robe 3',22.583,8.833],['Chambre 4',29,5.5],['Garde-robe 4',22.583,3.167],
       ['Corridor',20.833,13.5],['Chambre principale',6.667,22.5],['Garde-robe',16,18.333],['Salle de bain 2',16,25.417],['Salle de bain',21.75,22.5],['Buanderie et mécanique',29.5,25],['Salle d’eau',31.583,18.083]]}}},
 // Le versant arrière descend en pente douce sur un solarium, pris dans le rectangle de la maison.
 {nom:'Plain-pied à deux pentes',dit:'40 × 28 pi sur dalle, deux chambres, toit à pentes 8/12 et 4/12, solarium sous le long versant',cadre:[40,28],v:[40,28,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:8,pentes:{f:1,p:4}},niveaux:{
   0:{baies:[porte(0,16.083),fen(0,3.708,60),fen(0,23.333,72,24),fen(0,34.333,36,44),porte(1,2.583),fen(1,10.667,60),fen(1,20.167,60,24),porte(2,1.333,60.5),fen(2,8.333,60,24),fen(2,18,60,44),fen(2,30.167,60),fen(3,3.333,48),
       fen(3,14.5,24,54),fen(3,21.5,36,44)],
      murs:[mur(14.4792,0,14.4792,28,[['pliante',36,0.542,0],['libre',48,10]]),mur(0,9.7708,14.4792,9.7708,[['battante',30,8.417,0]]),mur(12.1042,0,12.1042,9.7708,[['coulissante',48,4.708]]),mur(12.1042,4.7292,14.4792,4.7292),
       mur(0,15.2292,14.4792,15.2292,[['battante',30,10.792,3]]),mur(8.3542,9.7708,8.3542,15.2292,[['battante',30,1.208,1]]),mur(0,17.6042,10.875,17.6042,[['coulissante',72,2]],{c:[1,0]}),mur(10.7292,15.2292,10.7292,17.6042),
       mur(31.9375,0,31.9375,9.0417,[['battante',32,5.042,2]],{c:[1,0]}),mur(31.9375,8.8958,40,8.8958),mur(20.8125,0,20.8125,5.5,[],{c:[1,0]}),mur(24.6875,17.5417,24.6875,28,[],{c:[0,1]}),
       mur(24.6875,17.6875,40,17.6875,[['double',60,4.75,3]])],
      pieces:[['Cuisine et salon',24.167,10],['Vestiaire',13.25,2.667],['Chambre 2',6.167,5],['Garde-robe 2',13.25,7.417],['Passage',11.417,12.5],['Salle de bain',4.333,12.5],['Chambre principale',7.333,22.667],
       ['Garde-robe',5.5,16.417],['Buanderie et mécanique',35.833,4.5],['Solarium',32.167,22.667]]}}},
 // Un corridor mène des pièces de jour à l'atelier ; la salle de bain et la buanderie séparent les chambres du bruit.
 {nom:'Plain-pied et atelier',dit:'40 × 28 pi sur dalle, deux chambres, atelier chauffé de 20 × 28 pi au bout du corridor',cadre:[60,28],v:[60,28,0,0],bat:{n:1,ss:0},niveaux:{
   0:{baies:[porte(0,43.917),porte(0,2.083),porte(0,8.542,111,{t:'garage'}),fen(0,22.042,24,54),fen(0,31.875,60),fen(0,51.667,72,24),fen(1,5,60,24),fen(1,18,60),porte(2,4.167,60.5),fen(2,11.833,60,44),fen(2,23.125,60),
       fen(2,35.958,24,54),fen(2,47.5,60,44),fen(3,18,60,44),fen(3,5,60,44)],
      murs:[mur(20.2292,0,20.2292,28,[['battante',34,11.333,1]],{e:5.5,iso:1}),mur(40.6458,0,40.6458,28,[['libre',36,11.333]]),mur(20.2292,11.3958,40.6458,11.3958,[['battante',32,4.292,2],['battante',30,8.208,0]]),
       mur(20.2292,15.2292,40.6458,15.2292,[['battante',32,4.292,3],['battante',30,8.208,1]]),mur(25.7708,0,25.7708,7.625,[],{c:[1,0]}),mur(28.1458,0,28.1458,11.3958,[['coulissante',72,0.417]]),
       mur(25.7708,7.4792,28.1458,7.4792),mur(25.7708,20.25,25.7708,28,[],{c:[0,1]}),mur(28.1458,15.2292,28.1458,28,[['coulissante',72,5.625]]),mur(25.7708,20.3958,28.1458,20.3958),
       mur(43.0208,0,43.0208,5.75,[['pliante',48,0.458,0]],{c:[1,0]}),mur(40.6458,5.6042,43.0208,5.6042)],
      pieces:[['Atelier',10,14],['Cuisine et salon',50,13.333],['Vestiaire',41.833,3],['Chambre 2',34.333,5.5],['Garde-robe 2',26.917,4],['Salle de bain',23,5.833],['Corridor',30,13.333],['Buanderie et mécanique',23,21.667],
       ['Garde-robe',26.917,24.167],['Chambre principale',34.333,21.667]]}}},
]);
})(globalThis);
