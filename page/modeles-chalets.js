// Chalets, mini-maisons et pavillons. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc}=M.outils;
M.ajouter('Chalets et petites maisons',[
 {nom:'Chalet de 20 pi',dit:'20 × 24 pi sur dalle, une chambre, entrée de côté, terrasse en façade',cadre:[20,24],v:[20,24,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:8},niveaux:{
   0:{baies:[fen(0,1.6,60,20),porte(0,7.48,60.5),fen(0,13.4,60,20),fen(1,4,48,44),porte(1,13.2),fen(2,3.8,24,54),fen(2,12.9,48),fen(3,4,48),fen(3,16,48)],
      murs:[mur(0,12.15,20,12.15,[['battante',30,6.45,3],['libre',48,14.2]]),mur(10,12.15,10,24,[['coulissante',60,5.68]]),mur(10,17.6,20,17.6,[['battante',30,3.75,1]]),mur(12.35,17.6,12.35,24),
       mur(13.55,12.15,13.55,17.6,[['pliante',36,1.1]])],
      pieces:[['Cuisine et salon',10,6],['Chambre',5,18],['Garde-robe',11.2,21],['Rangement et mécanique',11.8,15],['Entrée',16.6,15],['Salle de bain',16,21.5]],balcons:[[0,0,20,8]]}}},
 {nom:'Chalet carré',dit:'26 × 26 pi sur dalle, toit à quatre versants, deux chambres, terrasse en façade',cadre:[26,26],v:[26,26,0,0],bat:{n:1,ss:0},pig:[0,0,0,0],reglages:{S:7,croupe:96},niveaux:{
   0:{baies:[fen(0,1.2,72,20),porte(0,10.48,60.5),fen(0,18.8,72,20),fen(1,1.8,48),porte(1,7.2),fen(1,18.5,48),fen(2,3.3,48),fen(2,11.75,30,54),fen(2,18.7,48),fen(3,3.5,48),fen(3,17.5,60,44)],
      murs:[mur(0,12.1,10.4958,12.1,[['pliante',36,6.35]],{c:[1,0]}),mur(15.5042,12.1,26,12.1,[['pliante',36,6.56]],{c:[0,1]}),mur(10.35,12.1,10.35,26,[['battante',30,2.52,1]]),mur(15.65,12.1,15.65,26,[['battante',30,2.52,2]]),
       mur(0,14.5,10.35,14.5,[['coulissante',60,.4]]),mur(6.35,12.1,6.35,14.5),mur(15.65,14.5,26,14.5,[['coulissante',60,.45]]),mur(21.85,12.1,21.85,14.5),mur(10.35,17.75,15.65,17.75,[['battante',30,1.9,3]])],
      pieces:[['Cuisine et salon',13,6],['Rangement et mécanique',8.5,13.3],['Garde-robe',3.5,13.3],['Chambre',5,20],['Salle de bain',13,22],['Chambre 2',21,20],['Garde-robe 2',19,13.3],['Vestiaire',24,13.3]],balcons:[[0,4,18,10]]}}},
 {nom:'Chalet familial',dit:'28 × 36 pi sur dalle, trois chambres, entrée de côté et vestiaire, terrasse en façade',cadre:[28,36],v:[28,36,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:7},niveaux:{
   0:{baies:[fen(0,2,72,20),porte(0,10.98,72.5),fen(0,20,72,20),fen(1,5,48,44),porte(1,15.6),fen(1,19.9,30,48),fen(1,28,48),fen(2,2.9,48),fen(2,11.5,60),fen(2,21.1,48),fen(3,4,48),fen(3,16,30,54),fen(3,27,48)],
      murs:[mur(0,14.45,28,14.45,[['libre',36,6.19],['pliante',30,16],['libre',48,22.14]]),mur(0,22.98,28,22.98,[['battante',30,6,3],['battante',30,9.27,1],['battante',30,18.39,1]]),
       mur(6.2,14.45,6.2,22.98,[['battante',30,5,3]]),mur(10.0042,19.155,21.8958,19.155,[['battante',32,.5,0]],{c:[0,0]}),mur(10.15,14.45,10.15,19.155),mur(16.15,14.45,16.15,19.155),mur(19.35,14.45,19.35,19.155),mur(21.75,14.45,21.75,19.155,[['pliante',36,.66]]),
       mur(9.4375,22.98,9.4375,36),mur(18.5625,22.98,18.5625,36),mur(0,25.336,6.3458,25.336,[['coulissante',60,.4]],{c:[1,0]}),mur(6.2,22.98,6.2,25.336),
       mur(12.5542,25.336,18.5625,25.336,[['coulissante',60,.39]],{c:[0,1]}),mur(12.7,22.98,12.7,25.336),mur(21.6542,25.336,28,25.336,[['coulissante',60,.4]],{c:[0,1]}),mur(21.8,22.98,21.8,25.336)],
      pieces:[['Cuisine et salon',14,7],['Salle de bain',3.3,18],['Entrée et corridor',16,21],['Buanderie et mécanique',13,17],['Garde-manger',17.7,17],['Vestiaire',20.5,17],['Chambre',5,30],['Garde-robe',3,24.2],['Chambre 2',14,30],['Garde-robe 2',15.5,24.2],['Chambre 3',23,30],['Garde-robe 3',25,24.2]],balcons:[[0,0,28,10]]}}},
 {nom:'Chalet cathédrale',dit:'28 × 34 pi sur dalle, séjour cathédrale à pignon vitré, cuisine ouverte, deux chambres, entrée derrière',cadre:[28,34],v:[28,34,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:10,plafond:{f:2,p:6,de:0,a:186}},niveaux:{
   0:{hauts:[{t:1},null,null,null],
      baies:[porte(0,3.2,60.5),fen(0,9.2,54,12,{haut:120}),fen(0,14.3,54,12,{haut:120}),porte(0,19.76,60.5),fen(1,5,48),fen(1,18.2,48),fen(1,27.2,36),fen(2,2.8,48),porte(2,13.75),fen(2,21.5,30,54),fen(3,12.5,60,44),fen(3,24.5,48)],
      murs:[mur(14.6542,15.5,28,15.5,[],{c:[0,1]}),mur(14.8,15.5,14.8,34,[['battante',30,5.13,0],['battante',30,9.27,0]]),mur(14.8,24.6,28,24.6),
       mur(0,24,14.8,24,[['battante',32,3.5,3],['libre',36,10.7]]),mur(10.5,24,10.5,34,[['pliante',36,.5],['battante',30,5.0,1]]),mur(0,28.35,10.5,28.35),mur(8.1,24,8.1,28.35),
       mur(17.2,15.5,17.2,20.6458,[['coulissante',48,.45]],{c:[1,0]}),mur(14.8,20.5,17.2,20.5),mur(17.2,27.7542,17.2,34,[['coulissante',48,.9]],{c:[0,1]}),mur(14.8,27.9,17.2,27.9)],
      pieces:[['Cuisine et salon',14,8],['Buanderie et mécanique',4,26],['Vestiaire',9.3,26],['Salle de bain',5,31],['Entrée',12.6,29],['Chambre',22,29],['Garde-robe',16,31],['Chambre 2',22,20],['Garde-robe 2',16,18]],balcons:[[0,0,28,10]]}}},
 {nom:'Chalet à lucarnes',dit:'30 × 28 pi sur dalle, pente de 12/12 et trois lucarnes, deux chambres, galerie en façade',cadre:[30,28],v:[30,28,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:12},niveaux:{
   0:{baies:[porte(0,2.98,72.5),porte(0,13.4),fen(0,21,72),fen(1,4.5,36),fen(1,13,30,54),fen(1,20.5,48),fen(2,3,48),fen(2,13.75,30,54),fen(2,18.2,48,44),fen(2,23.8,48,44),fen(3,7,48),fen(3,18.5,72,20)],
      murs:[mur(12.75,0,12.75,28,[['libre',48,5],['libre',36,14.6]]),mur(17.25,0,17.25,28,[['pliante',30,.4],['battante',30,8.11,2],['battante',30,11.6,0],['battante',30,16.64,0]]),mur(12.75,20.15,17.25,20.15,[['battante',32,.67,1]]),
       mur(17.25,11.5,30,11.5),mur(17.25,16.85,30,16.85),mur(19.65,0,19.65,8.4958,[['coulissante',48,3.5]],{c:[1,0]}),mur(17.25,3.65,19.65,3.65),mur(17.25,8.35,19.65,8.35),mur(19.65,19.9042,19.65,28,[['coulissante',60,1.2]],{c:[0,1]}),mur(17.25,20.05,19.65,20.05)],
      pieces:[['Cuisine et salon',6,8],['Entrée',15,10],['Vestiaire',18.4,2],['Garde-robe',18.4,6],['Chambre',25,6],['Salle de bain',24,14],['Chambre 2',25,22],['Garde-robe 2',18.4,24],['Buanderie et mécanique',15,24]],
      balcons:[[0,0,30,7]],lucarnes:[[0,3.5,5],[0,12.5,5],[0,21.5,5]]}}},
 {nom:'Chalet à mansarde',dit:'26 × 30 pi sur dalle, deux chambres devant, séjour et terrasse derrière, côté lac',cadre:[26,30],v:[26,30,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:6,pentes:{f:2,p:20,b:48}},niveaux:{
   0:{baies:[fen(0,3,60),porte(0,11.4),fen(0,18,60),fen(1,3,36),fen(1,13,30,54),fen(1,20,48,44),fen(2,2,72,20),porte(2,9.98,72.5),fen(2,18,72,20),fen(3,4.5,60),fen(3,14.2,30,54),fen(3,24,36)],
      murs:[mur(0,17.2,26,17.2,[['libre',42,10.75],['battante',32,17.75,0]]),mur(10.75,0,10.75,17.2,[['battante',30,5.95,3],['battante',30,13.44,3]]),mur(15.25,0,15.25,17.2,[['battante',30,5.95,2],['pliante',60,10.2]]),
       mur(0,9.5,10.75,9.5,[['coulissante',60,.6]]),mur(0,11.85,10.75,11.85,[['pliante',30,7.12]]),mur(7,9.5,7,11.85),mur(15.25,9.5,26,9.5,[['coulissante',72,3.2]]),mur(17.6,9.5,17.6,17.2),mur(17.6,11.85,26,11.85)],
      pieces:[['Cuisine et salon',13,23],['Chambre',5,5],['Garde-robe',4,10.7],['Lingerie',9,10.7],['Salle de bain',5,14.5],['Entrée',13,8],['Chambre 2',21,5],['Garde-robe 2',22,10.7],['Vestiaire',16.5,13],['Buanderie et mécanique',22,14.5]],balcons:[[2,3,20,10]]}}},
 {nom:'Chalet à grenier',dit:'24 × 32 pi sur dalle, une chambre, grenier aménagé sous la pente et place prévue pour son escalier',cadre:[24,32],v:[24,32,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:12,grenier:{}},niveaux:{
   0:{baies:[fen(0,2.2,60,20),porte(0,8.98,72.5),fen(0,16.8,60,20),fen(1,5,48,44),porte(1,18.1),fen(2,2.1,36,44),fen(2,8.2,30,54),fen(2,16,60),fen(3,4,48),fen(3,22,48)],
      murs:[mur(0,14.2,24,14.2,[['libre',36,.45],['libre',36,14.57]]),mur(0,17.75,14.8958,17.75,[],{c:[1,0]}),mur(14.75,14.2,14.75,17.75),mur(18.2542,17.75,24,17.75,[['coulissante',48,.74]],{c:[0,1]}),mur(18.4,14.2,18.4,17.75),
       mur(11.45,17.75,11.45,32,[['battante',30,.45,1]]),mur(0,20.15,7.9458,20.15,[['coulissante',60,.9]],{c:[1,0]}),mur(7.8,17.75,7.8,20.15),mur(11.45,21.55,24,21.55,[['battante',30,1.9,1],['battante',32,6.6,1]]),mur(17.3,21.55,17.3,32)],
      pieces:[['Cuisine et salon',12,7],['Escalier du grenier',5,16],['Entrée',16,19.6],['Vestiaire',21,16],['Salle de bain',14,27],['Buanderie et mécanique',20,27],['Chambre',5,26],['Garde-robe',4,19]],balcons:[[0,0,24,8]]}}},
]);
})(globalThis);
