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
   0:{baies:[porte(0,3.48,60.5),porte(0,13.4),fen(0,21.5,60),fen(1,4.5,36),fen(1,13,30,54),fen(1,20.5,48),fen(2,3,48),fen(2,13.75,30,54),fen(2,18.2,48,44),fen(2,23.8,48,44),fen(3,7,48),fen(3,18.5,72,20)],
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
 {nom:'Chalet sur sous-sol',dit:'30 × 28 pi, sous-sol à demi hors du sol, avec porte vers le lac ; trois chambres, deux salles de bain',cadre:[30,28],v:[30,28,0,0],bat:{n:1,ss:1,hors:44},pig:[0,1,0,1],reglages:{S:6},niveaux:{
   3:{esc:esc(27.9,18.95,1),
      baies:[fen(0,4,46,24,{h:34}),fen(0,13.2,46,24,{h:34}),porte(0,18.2,60.5),fen(1,5,46,24,{h:34}),fen(2,13.9,30),fen(2,22,46,24,{h:34}),fen(3,5,36)],
      murs:[mur(12.15,0,12.15,28,[['battante',30,9.3,3],['battante',30,12.95,1]]),mur(0,13,12.15,13,[],{p:1,e:5.5}),mur(12.15,13,30,13,[],{p:2,pt:{m:1,n:3,h:11.875,o:132,c:2}}),
       mur(0,10.5,8.9958,10.5,[['coulissante',60,1.2]],{c:[1,0]}),mur(8.85,10.5,8.85,13),mur(0,15.5,8.9958,15.5,[['coulissante',60,1.2]],{c:[1,0]}),mur(8.85,13,8.85,15.5),
       mur(12.15,17.25,26.3458,17.25,[['battante',30,1.3,1],['battante',32,8,1]],{c:[1,0]}),mur(17.7,17.25,17.7,28),mur(26.2,17.25,26.2,28)],
      pieces:[['Salle familiale',20,7],['Chambre 2',6,5],['Garde-robe 2',4,11.7],['Chambre 3',6,22],['Garde-robe 3',4,14.3],['Salle de bain 2',15,22],['Buanderie et mécanique',22,22]]},
   0:{sens:1,baies:[fen(0,1.2,48,20),fen(0,6.35,60,20),porte(0,12.48,60.5),fen(0,18.65,60,20),fen(0,24.8,48,20),fen(1,6,48,44),porte(2,5.1),fen(2,13.5,30,54),fen(2,21,60),fen(3,5,48),fen(3,20,48)],
      murs:[mur(0,13,30,13,[['libre',36,13.3],['libre',42,21.4]]),mur(12.55,13,12.55,28,[['battante',30,.4,1]]),mur(18.05,13,18.05,28),mur(12.55,16.95,18.05,16.95,[['battante',30,1.3,1]]),
       mur(0,15.45,9.3458,15.45,[['coulissante',72,1.2]],{c:[1,0]}),mur(9.2,13,9.2,15.45),mur(20.5,13,20.5,28,[['pliante',48,1.2],['pliante',60,8.6]]),mur(18.05,20.9,20.5,20.9),mur(26.2,13,26.2,24.5,[],{c:[1,0]})],
      pieces:[['Cuisine et salon',15,6],['Chambre principale',6,22],['Garde-robe',4,14.3],['Corridor',15,15],['Salle de bain',15,22],['Garde-manger',19.3,17],['Vestiaire',19.3,24],['Entrée',23,20]],balcons:[[0,11.5,18,10,{esc:3}],[2,4,5.5,5,{esc:1}]]}}},
 {nom:'Chalet à deux étages',dit:'24 × 28 pi sur dalle, trois chambres ; séjour et chambre principale à l’étage, balcon en façade',cadre:[24,28],v:[24,28,0,0],bat:{n:2,ss:0},pig:[1,0,1,0],reglages:{S:8,plafond:{f:1,p:4,de:0,a:198}},niveaux:{
   0:{esc:esc(20.53,20.52,1,{forme:2,gauche:0}),
      baies:[fen(0,3.3,60),fen(0,15.7,60),fen(1,4,48),porte(1,13.2),fen(1,19,24,54),fen(2,8.1,30,54),porte(2,19.5),fen(3,11.9,30),fen(3,21,48)],
      murs:[mur(0,12.9,24,12.9,[['battante',30,8.06,2],['battante',30,11.41,0],['libre',30,20.05]],{p:1,e:5.5}),mur(11.55,0,11.55,12.9),mur(0,10.35,8.3458,10.35,[['coulissante',60,1.2]],{c:[1,0]}),mur(8.2,10.35,8.2,12.9),mur(14.7542,10.35,24,10.35,[['coulissante',48,.5]],{c:[0,1]}),mur(14.9,10.35,14.9,12.9),mur(20.1,10.35,20.1,12.9),
       mur(0,16.7,17.5158,16.7,[['battante',30,1,1],['battante',32,7.4,1],['battante',30,12.9,1]],{c:[1,0]}),mur(17.2242,24.76,24,24.76,[],{c:[0,1]}),mur(17.37,16.7,17.37,24.76),mur(11.9,16.7,11.9,28),mur(5.3,16.7,5.3,28)],
      pieces:[['Chambre 2',5,5],['Garde-robe 2',4,11.5],['Chambre 3',18,5],['Garde-robe 3',17,11.5],['Vestiaire',22,11.5],['Entrée et corridor',8,15],['Rangement',3,22],['Buanderie et mécanique',8.5,22],['Salle de bain',14.6,22]]},
   1:{sens:1,baies:[fen(0,2.8,72,20),porte(0,9.48,60.5),fen(0,15.2,72,20),fen(1,4,60),fen(1,11.5,48,44),fen(1,18.5,36,44),fen(2,8.1,30,54),fen(2,16,60),fen(3,2.5,48),fen(3,13,48),fen(3,20,60)],
      murs:[mur(0,16.7,17.5158,16.7,[['battante',30,5.9,1],['battante',30,12.9,1]],{c:[1,0]}),mur(17.2242,24.76,24,24.76,[],{c:[0,1]}),mur(17.37,16.7,17.37,24.76),mur(11.95,16.7,11.95,28),mur(9.5,16.7,9.5,28,[['coulissante',72,2.6]])],
      pieces:[['Cuisine et salon',10,8],['Chambre principale',5,22],['Garde-robe',10.7,24],['Salle de bain 2',14.6,22]],balcons:[[0,0,24,8,{esc:0}]]}}},
 {nom:'Chalet contemporain',dit:'32 × 26 pi sur dalle, toit plat, murs de 9 pi, séjour de toute la profondeur, deux chambres',cadre:[32,26],v:[32,26,0,0],bat:{n:1,ss:0},reglages:{plat:{h:12,sens:0}},niveaux:{
   0:{H:9,sens:0,baies:[fen(0,1.1,48,12,{haut:96}),porte(0,5.6,60.5,{haut:96}),fen(0,11.15,48,12,{haut:96}),fen(0,22.8,60,24,{haut:96}),fen(1,3.5,48),fen(1,12.2,30,60,{haut:96}),fen(1,18.5,48),fen(2,4.2,60,24,{haut:96}),porte(2,17.2),fen(2,24,60,44),fen(3,5,48,44),fen(3,18.3,60,12,{haut:96})],
      murs:[mur(16,0,16,26,[['pliante',36,6.4],['libre',42,10.8],['pliante',48,20.4]],{p:1,e:5.5}),mur(16,10.2,32,10.2,[['battante',30,3.1,2]]),mur(16,15.8,32,15.8,[['battante',30,3.1,3]]),mur(18.95,0,18.95,10.2,[['coulissante',48,.7]]),mur(16,6.15,18.95,6.15),mur(18.95,15.8,18.95,26,[['coulissante',48,.4]]),mur(16,20.6,18.95,20.6),
       mur(22.3,10.2,22.3,15.8,[['battante',30,1.2,0]])],
      pieces:[['Cuisine et salon',8,12],['Garde-robe',17.5,3],['Rangement et mécanique',17.5,8],['Chambre principale',25,5],['Corridor',19,13],['Salle de bain',27,13],['Chambre 2',25,21],['Garde-robe 2',17.5,18],['Vestiaire',17.5,23]],balcons:[[0,0,16,12]]}}},
 {nom:'Chalet en L',dit:'18 × 30 pi et 28 × 16 pi sur dalle, deux chambres face au lac, terrasse dans l’angle',cadre:[46,30],d:[0,1,0,1,2,3],cotes:[18,14,28,16,46,30],v:[18,14,28,16,0,0],bat:{n:1,ss:0},reglages:{S:8},niveaux:{
   0:{baies:[fen(0,1.2,48,12),porte(0,5.98,72.5),fen(0,12.8,48,12),fen(1,1.6,36,12),porte(1,6,60.5),fen(2,1.3,30,54),fen(2,8,60),fen(2,19.5,60),fen(3,3,48),fen(4,17,48,44),porte(4,29.4),fen(4,39,48,44),fen(5,5,60,44),fen(5,15,48,20),fen(5,21,60,20)],
      murs:[mur(17.77,14,17.77,30,[['libre',36,11.6]],{p:1,e:5.5}),mur(9.8542,17,17.77,17,[['libre',36,4.21]],{c:[0,1]}),mur(10,17,10,30),mur(10,23.45,13.9958,23.45,[],{c:[1,0]}),mur(13.85,17,13.85,23.45,[['battante',32,1.6,1]]),mur(12.45,23.45,12.45,30,[['pliante',48,.9]]),
       mur(17.77,25.85,46,25.85,[['battante',30,.9,0],['battante',30,13.2,0],['battante',30,16.45,0],['battante',30,21.5,1]]),mur(23.2,14,23.2,25.85),mur(34.15,14,34.15,25.85),mur(23.2,23.5,30.9958,23.5,[['coulissante',60,1.2]],{c:[1,0]}),mur(30.85,23.5,30.85,25.85),mur(37.6,25.85,37.6,30)],
      pieces:[['Cuisine et salon',9,8],['Buanderie et mécanique',12,20],['Vestiaire',11.2,26],['Entrée',15,27],['Corridor',28,27.8],['Salle de bain',20,20],['Chambre 2',28,19],['Garde-robe 2',27,24.6],['Chambre principale',40,20],['Garde-robe',42,28]],balcons:[[1,0,14,16]]}}},
 {nom:'Chalet et galerie',dit:'28 × 34 pi sur dalle, trois chambres, entrée de côté, galerie sur deux côtés',cadre:[28,34],v:[28,34,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:9},niveaux:{
   0:{baies:[fen(0,2.5,60),fen(0,12,48,20),porte(0,16.68,60.5),fen(0,22.4,48,20),fen(1,3,60,20),fen(1,12,48,44),porte(1,20.45),fen(1,27,48),fen(2,3,60),fen(2,14,30,54),fen(2,21,48),fen(3,4,48),fen(3,15.5,30,54),fen(3,26,48)],
      murs:[mur(10.7,0,10.7,34,[['battante',30,10.95,3],['battante',30,15.1,1],['battante',30,19.5,1]]),mur(0,11.9,7.4958,11.9,[['coulissante',60,.9]],{c:[1,0]}),mur(0,14.3,10.7,14.3),mur(7.35,11.9,7.35,14.3),mur(0,19.7,10.7,19.7),mur(0,22.1,7.4958,22.1,[['coulissante',60,.9]],{c:[1,0]}),mur(7.35,19.7,7.35,22.1),
       mur(10.7,23.95,28,23.95,[['battante',32,.6,1],['battante',30,6.85,1]]),mur(14.6042,20.15,28,20.15,[['pliante',48,6.6]],{c:[0,1]}),mur(14.75,10.8542,14.75,20.15,[],{c:[0,1]}),mur(10.7,11,14.75,11,[['libre',34,.42]]),mur(14.75,17.9,28,17.9,[['pliante',48,.7]]),mur(20.2,17.9,20.2,20.15),
       mur(14.9,23.95,14.9,34),mur(17.25,23.95,17.25,34,[['coulissante',60,3.6]])],
      pieces:[['Cuisine et salon',20,8],['Chambre principale',5,6],['Garde-robe',4,13],['Salle de bain',5,17],['Garde-robe 2',4,21],['Chambre 2',5,28],['Entrée et corridor',18,22],['Garde-manger',17,19],['Vestiaire',24,19],['Buanderie et mécanique',13,29],['Garde-robe 3',16,29],['Chambre 3',22,29]],balcons:[[0,0,36,8],[1,0,24,8]]}}},
 {nom:'Chalet au bord de l’eau',dit:'36 × 26 pi sur dalle, séjour au centre sous un plafond en ciseaux, deux chambres et deux salles de bain',cadre:[36,26],v:[36,26,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:7,plafond:{f:1,p:3.5,de:135,a:297}},niveaux:{
   0:{baies:[fen(0,3.3,60,20),fen(0,11.9,36,12),porte(0,15.48,60.5),fen(0,21.1,36,12),fen(0,27.7,60,20),fen(1,4,48),fen(1,15.6,30,54),porte(2,4.8),fen(2,13,48,44),fen(2,19,48,44),fen(3,2,30,54),fen(3,7.9,30,54),fen(3,18,48)],
      murs:[mur(11.25,0,11.25,26,[['battante',30,10.68,1],['battante',32,19.6,1]]),mur(24.75,0,24.75,26,[['battante',30,10.68,0],['libre',48,19.8]]),mur(0,14.15,11.25,14.15,[['battante',30,7.54,1]]),mur(24.75,14.15,36,14.15,[['battante',30,.4,1]]),
       mur(0,19.55,11.25,19.55),mur(24.75,19.55,36,19.55,[['battante',30,3,0]]),mur(0,11.75,7.8458,11.75,[['coulissante',60,.9]],{c:[1,0]}),mur(7.7,11.75,7.7,14.15),mur(28.1542,11.75,36,11.75,[['coulissante',60,1.4]],{c:[0,1]}),mur(28.3,11.75,28.3,14.15),mur(33.25,19.55,33.25,26,[['pliante',48,.9]])],
      pieces:[['Cuisine et salon',18,12],['Chambre',5,6],['Garde-robe',4,13],['Salle de bain',5,17],['Buanderie et mécanique',5,23],['Chambre 2',31,6],['Garde-robe 2',32,13],['Salle de bain 2',31,17],['Entrée',28,23],['Vestiaire',34.5,23]],balcons:[[0,4,28,12]]}}},
 {nom:'Refuge',dit:'14 × 18 pi sur poutrelles, une seule pièce sous un toit raide de 12/12, petite galerie en façade',cadre:[14,18],v:[14,18,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:12,sol:{t:1,prof:9.5,ep:16,portee:16},corniche:{egout:12,rive:12}},niveaux:{
   0:{baies:[fen(0,1.3,36,24),porte(0,5.4),fen(0,9.7,36,24),fen(1,6,60),fen(2,5,48,44),fen(3,7,60)],pieces:[['Séjour et couchettes',7,9]],balcons:[[0,0,14,6]]}}},
 {nom:'Camp de pêche',dit:'16 × 24 pi sur poutrelles, murs en 2 × 4 ; pièce commune, dortoir, tambour pour les agrès, salle d’eau, galerie',cadre:[16,24],v:[16,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],reglages:{S:6,sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{baies:[fen(0,1.3,48,24),porte(0,6.4),fen(0,10.7,48,24),fen(1,4,60),porte(1,14),fen(1,20,24,54),fen(2,8.5,48),fen(3,4,48),fen(3,15,48)],
      murs:[mur(0,13,16,13,[['battante',30,5.6,3],['battante',30,10.6,0]]),mur(9.75,13,9.75,24),mur(9.75,18.2,16,18.2,[['battante',30,.6,1]])],
      pieces:[['Cuisine et salon',8,6],['Dortoir',5,19],['Tambour',13,15.5],['Salle d’eau',13,21]],balcons:[[0,0,16,8]]}}},
 {nom:'Mini-maison de 24 pi',dit:'24 × 16 pi sur dalle, une chambre, séjour de toute la profondeur, toit de 12/12, terrasse en façade',cadre:[24,16],v:[24,16,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:12,corniche:{egout:12,rive:12}},niveaux:{
   0:{baies:[fen(0,1.2,30,12),porte(0,4.2,60.5),fen(0,9.75,30,12),fen(0,15.9,60),fen(1,3,48),fen(2,6.6,30,54),porte(2,17.4),fen(3,4,48,44),fen(3,10.5,48)],
      murs:[mur(13.15,0,13.15,16,[['battante',30,6,0],['battante',30,9.22,0]]),mur(13.15,9.4,24,9.4,[['battante',30,7.15,1]]),mur(20,9.4,20,16),mur(7.3542,12.7,13.15,12.7,[['pliante',48,.75]],{c:[0,1]}),mur(7.5,12.7,7.5,16)],
      pieces:[['Cuisine et salon',6,8],['Chambre',18,5],['Salle de bain',16,13],['Garde-robe',22,13],['Buanderie et mécanique',10,14.5]],balcons:[[0,0,13.6,8]]}}},
 {nom:'Mini-maison et galerie',dit:'14 × 32 pi sur dalle, une chambre, entrée de côté, galerie sur toute la façade',cadre:[14,32],v:[14,32,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:9},niveaux:{
   0:{baies:[fen(0,1.2,30,12),porte(0,4.48,60.5),fen(0,10.3,30,12),fen(1,4,60,20),porte(1,14.1),fen(1,25,48),fen(2,4.5,60),fen(3,3,48),fen(3,14.6,30,54),fen(3,20.5,60,44)],
      murs:[mur(0,13.56,14,13.56,[['libre',34,9.74]]),mur(0,22.6,14,22.6,[['coulissante',48,.4],['battante',30,9.99,1]]),mur(9.95,13.56,9.95,22.6,[['battante',30,1.4,3],['battante',32,5.49,2]]),mur(0,18.9,9.95,18.9),mur(5.5,18.9,5.5,22.6)],
      pieces:[['Cuisine et salon',7,7],['Entrée',11.8,18],['Salle de bain',5,16],['Garde-robe',3,20.7],['Buanderie et mécanique',8,20.7],['Chambre',7,27]],balcons:[[0,0,14,8]]}}},
 {nom:'Petite maison de 24 pi',dit:'24 × 32 pi sur dalle, une chambre et un bureau, entrée de côté, deux pentes différentes sous un même faîte',cadre:[24,32],v:[24,32,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:4,pentes:{f:1,p:10}},niveaux:{
   0:{baies:[fen(0,1.34,30,12),porte(0,4.34,60.5),fen(0,9.88,30,12),fen(0,15.7,60),fen(1,3,48),fen(1,13.3,30,54),porte(1,17.6),fen(1,25.5,48),fen(2,3,60),fen(2,18.5,30,54),fen(3,9,60,44),fen(3,16.5,48),fen(3,25,60,20)],
      murs:[mur(12.75,0,12.75,32,[['battante',30,8.48,0],['libre',42,17]]),mur(12.75,11.85,24,11.85),mur(15.8042,9.5,24,9.5,[['coulissante',60,1.2]],{c:[0,1]}),mur(15.95,9.5,15.95,11.85),mur(12.75,17.25,24,17.25,[['battante',30,.6,0]]),
       mur(12.75,21.25,24,21.25,[['battante',30,.6,1],['pliante',48,6]]),mur(18.3042,23.6,24,23.6,[],{c:[0,1]}),mur(18.45,21.25,18.45,23.6),mur(0,26.25,12.75,26.25,[['battante',32,3,1],['pliante',30,8.7]]),mur(8.15,26.25,8.15,32)],
      pieces:[['Cuisine et salon',6,12],['Chambre',18,5],['Garde-robe',20,10.7],['Salle de bain',18,14.5],['Entrée',18,19],['Vestiaire',21,22.4],['Bureau',17,28],['Buanderie et mécanique',4,29],['Garde-manger',10.5,29]],balcons:[[0,0,13,8]]}}},
 {nom:'Studio de jardin',dit:'22 × 12 pi sur dalle, un seul versant ; pièce vitrée, salle d’eau et rangement, sans chambre ; règlement à vérifier',cadre:[22,12],v:[22,12,0,0],bat:{n:1,ss:0},pig:[3,1,0,1],reglages:{S:3},niveaux:{
   0:{baies:[fen(0,1,42,12,{haut:96}),porte(0,5.1,60.5,{haut:96}),fen(0,10.75,42,12,{haut:96}),porte(1,1.6),fen(2,2.2,30,54),fen(2,12.2,60,54),fen(3,4,48)],
      murs:[mur(15.05,0,15.05,12,[['battante',30,2.2,0],['battante',30,7.4,0]]),mur(15.05,6.15,22,6.15)],
      pieces:[['Studio',7,6],['Rangement',18,3],['Salle d’eau',18,9]],balcons:[[0,0,15,8]]}}},
 {nom:'Pavillon d’invités',dit:'30 × 18 pi sur dalle, une chambre, entrée au centre, toit à quatre versants ; règlement municipal à vérifier',cadre:[30,18],v:[30,18,0,0],bat:{n:1,ss:0},pig:[0,0,0,0],reglages:{S:7,croupe:48},niveaux:{
   0:{baies:[fen(0,4.6,72,20),porte(0,13.4),fen(0,19.4,72,20),fen(1,3,48),fen(1,13.5,24,54),fen(2,8.7,30,54),fen(2,13.3,48,44),fen(2,21.4,48),fen(3,3,48),fen(3,10.5,48)],
      murs:[mur(12.3,0,12.3,7.2458,[['libre',36,.6]],{c:[1,0]}),mur(17.7,0,17.7,18,[['battante',30,.9,0],['battante',30,12.2,0]]),mur(12.3,7.1,17.7,7.1),mur(12.3,4.75,17.7,4.75,[['pliante',48,.5]]),
       mur(17.7,12,30,12),mur(20.4542,9.6,30,9.6,[['coulissante',72,1.3]],{c:[0,1]}),mur(20.6,9.6,20.6,12),mur(25.3,12,25.3,18,[['battante',32,1.2,0]])],
      pieces:[['Cuisine et salon',6,9],['Entrée',15,2],['Vestiaire',15,6],['Chambre',24,5],['Garde-robe',25,10.8],['Salle de bain',21,15],['Buanderie et mécanique',27.5,15]],balcons:[[0,10.5,9,6]]}}},
]);
})(globalThis);
