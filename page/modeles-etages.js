// Deux et trois étages de formes moins simples : maisons étroites, étages en retrait, garages attachés, toits plats ou à plusieurs pentes. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc}=M.outils;
M.ajouter('Deux étages et plus',[
 // 16 pi : les poutrelles vont d'un mur de côté à l'autre, et l'escalier longe celui de droite. En haut, trois chambres l'une derrière l'autre, le long d'un corridor droit.
 {nom:'Maison de 16 pi',dit:'16 × 44 pi, sous-sol, deux étages, trois chambres, bureau à l’avant',cadre:[16,44],v:[16,44,0,0],bat:{n:2,ss:1},reglages:{S:8,sol:{t:1,prof:11.875,ep:16,portee:16}},niveaux:{
   3:{sens:0,esc:esc(13.92,18.683,1),baies:[fen(0,2.9,36),fen(1,5,36),fen(1,32,36),fen(2,2.2,36),fen(3,9,36),fen(3,31,36)],
      murs:[mur(12.19,13.1,12.19,24.267,[],{c:[0,0],p:1,e:5.5})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(14.042,18.683,1),
      baies:[fen(0,1.85,60,24),porte(0,9.2),fen(1,31,48),fen(2,1.2,60,24),porte(2,7.8,72.5),fen(3,14,48),fen(3,24,48,44)],
      murs:[mur(0,9.88,16,9.88,[['libre',36,8.1]]),mur(8.35,0,8.35,9.88,[['battante',30,6.04,3]]),mur(11.94,4.604,11.94,9.88,[['battante',30,.6,0]],{c:[0,1]}),mur(11.94,4.75,16,4.75),mur(13.25,0,13.25,4.75,[['pliante',30,.95]]),
       mur(12.19,13.1,12.19,24.267,[],{c:[0,0],p:1,e:5.5})],
      pieces:[['Bureau',4.3,5.5],['Entrée',10.5,4],['Vestiaire',14.4,2.6],['Salle d’eau',13.8,7.5],['Cuisine et salon',6,27]]},
   1:{sens:0,baies:[fen(0,1.85,60),fen(0,9.3,36),fen(1,18,36),fen(2,3.7,36),fen(2,8.3,60),fen(3,4.5,36),fen(3,17.5,48),fen(3,25.5,30,54),fen(3,35,48)],
      murs:[mur(0,13.95,16,13.95,[['battante',30,9.15,2]]),mur(0,32.45,16,32.45,[['battante',30,9.15,3]]),mur(9.37,13.95,9.37,32.45,[['battante',30,.5,1],['battante',30,12.9,3]]),
       mur(0,19.55,9.37,19.55),mur(0,30.05,9.37,30.05,[['coulissante',60,.6]]),
       mur(13.05,6.404,13.05,13.95,[['coulissante',48,.5]],{c:[0,1]}),mur(13.05,6.55,16,6.55),mur(13.05,32.45,13.05,39.646,[['coulissante',48,2.35]],{c:[1,0]}),mur(13.05,39.5,16,39.5),
       mur(12.69,27.304,12.69,32.45,[['pliante',48,.5]],{c:[0,1]}),mur(12.69,27.45,16,27.45)],
      pieces:[['Chambre principale',6,7],['Garde-robe',14.4,10],['Corridor',11,22],['Salle de bain',4.5,17.8],['Chambre 2',4.5,25],['Garde-robe 2',4.5,31.2],['Lavage',14.2,30],['Chambre 3',6,38],['Garde-robe 3',14.4,36]]}}},
 // 18 pi : l'escalier en U sépare la cuisine, sur la rue, du séjour, sur la cour. En haut, la salle de bain et la buanderie se groupent autour de lui.
 {nom:'Maison de 18 pi',dit:'18 × 40 pi, sous-sol, deux étages, trois chambres, cuisine à l’avant, toit à quatre versants',cadre:[18,40],v:[18,40,0,0],bat:{n:2,ss:1},pig:[0,0,0,0],reglages:{sol:{t:1,prof:11.875,ep:16,portee:18}},niveaux:{
   3:{sens:0,esc:esc(13.364,17.12,0,{forme:2,gauche:0}),baies:[fen(0,2.5,36),fen(0,12,36),fen(1,8,36),fen(1,28,36),fen(2,2.5,36),fen(3,5,36),fen(3,28,36)],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:0,esc:esc(13.479,17.12,0,{forme:2,gauche:0}),
      baies:[porte(0,1.4),fen(0,7,48,44),fen(0,12.7,48,44),fen(1,6,36,44),fen(1,28,60),fen(2,2,60,24),porte(2,9,72.5),fen(3,8,60),fen(3,21.6,24,54)],
      murs:[mur(0,13.95,6.196,13.95,[],{c:[1,0]}),mur(9.3,13.95,18,13.95,[],{c:[0,1]}),mur(6.05,0,6.05,13.95,[['libre',48,.6],['battante',30,9,1]]),mur(0,5.75,6.05,5.75,[['pliante',48,.6]]),mur(0,8,6.05,8),
       mur(6.05,13.95,6.05,20.436,[['battante',30,2.2,1]],{c:[1,0]}),mur(0,20.29,6.05,20.29),mur(9.3,20.29,18,20.29,[],{c:[0,1]})],
      pieces:[['Entrée',3,3],['Vestiaire',3,6.9],['Garde-manger',3,11],['Salle d’eau',3,17],['Cuisine et salon',9,30]]},
   1:{sens:0,baies:[fen(0,1.5,36),fen(0,7,48),fen(0,12.7,48),fen(1,7,48),fen(1,15.7,36),fen(1,23,48),fen(2,3.4,60),fen(2,10.2,48),fen(3,4.5,36),fen(3,23.3,24),fen(3,29,30,54)],
      murs:[mur(0,13.95,18,13.95,[['battante',30,2.4,0],['battante',30,6.1,0]]),mur(6,0,6,13.95,[['battante',30,1,1]]),mur(0,5.3,6,5.3),
       mur(0,29.45,18,29.45,[['battante',30,.38,1]]),mur(3.85,17.134,3.85,29.45,[['battante',30,3.6,0]],{c:[0,1]}),mur(3.85,17.28,9.386,17.28,[['pliante',48,.65]],{c:[1,0]}),mur(3.85,20.29,18,20.29),mur(9.24,17.28,9.24,20.29),
       mur(3.85,23.75,6.496,23.75,[],{c:[1,0]}),mur(6.35,23.75,6.35,29.45,[['coulissante',48,.7]]),mur(15.05,29.45,15.05,36.146,[['coulissante',60,.6]],{c:[1,0]}),mur(15.05,36,18,36)],
      pieces:[['Garde-robe',3,2.8],['Salle de bain',3,9],['Chambre principale',12,7],['Corridor',2,20],['Lavage',6.5,18.8],['Chambre 2',12,25],['Garde-robe 2',5.2,26.5],['Chambre 3',8,35],['Garde-robe 3',16.3,33]]}}},
 // 22 pi : on entre par le côté, entre le salon sur la rue et la cuisine sur la cour ; l'escalier part du hall, entre deux murs porteurs.
 {nom:'Maison de 22 pi',dit:'22 × 36 pi, sous-sol, entrée de côté, deux étages, trois chambres, deux salles de bain',cadre:[22,36],v:[22,36,0,0],bat:{n:2,ss:1},reglages:{S:7},niveaux:{
   3:{sens:1,esc:esc(9.483,15.43,2),baies:[fen(0,3.5,36),fen(0,14.8,36),fen(1,5,36),fen(1,26,36),fen(2,4.5,36),fen(3,7,36),fen(3,27,36)],
      murs:[mur(0,13.7,15.296,13.7,[],{c:[1,0],p:1,e:5.5}),mur(0,17.16,15.296,17.16,[],{c:[1,0],p:1,e:5.5}),mur(15.5,17.16,22,17.16,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:96,c:2}})],pieces:[['Sous-sol à aménager',6,6]]},
   0:{sens:1,esc:esc(9.483,15.43,2),
      baies:[fen(0,2.4,72,24),fen(0,13.6,72,24),porte(1,17.75),fen(1,5,48),fen(1,26.5,36,44),fen(2,3.5,48,44),porte(2,11.96,72.5),fen(3,5,60),fen(3,27,48)],
      murs:[mur(0,13.7,15.296,13.7,[],{c:[1,0],p:1,e:5.5}),mur(0,17.16,15.296,17.16,[['libre',36,.38]],{c:[1,0],p:1,e:5.5}),mur(15.5,17.16,22,17.16,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:132,c:2}}),
       mur(0,21.45,22,21.45,[['libre',36,.6],['libre',48,15.44]]),mur(9.6,17.16,9.6,21.45),mur(15.15,17.16,15.15,21.45,[['battante',30,.6,1]]),
       mur(15.15,12.454,15.15,13.7,[],{c:[0,1]}),mur(15.15,12.6,22,12.6,[['libre',36,.6]]),mur(19.25,12.6,19.25,16.926,[['pliante',36,.5]],{c:[1,0]}),mur(19.25,16.78,22,16.78)],
      pieces:[['Salon',10,7],['Entrée',17,19],['Vestiaire',20.4,14.7],['Salle d’eau',12.4,19.3],['Arrière-cuisine',6.5,19.3],['Cuisine et salle à manger',10,29]]},
   1:{sens:1,baies:[fen(0,2.9,60),fen(0,14.1,60),fen(1,5,36),fen(1,16,24,54),fen(1,21.8,30,54),fen(2,3.5,30,54),fen(2,13.1,60),fen(3,6,48),fen(3,18,36),fen(3,28,36)],
      murs:[mur(0,13.78,22,13.78,[['battante',30,.38,0],['battante',30,13.94,2]]),mur(0,20.2,22,20.2,[['battante',30,.38,1],['pliante',36,8.3],['battante',30,12.9,1]]),mur(17.35,13.78,17.35,20.2,[['battante',32,2.85,2]]),
       mur(10.5,0,10.5,13.78),mur(4,11.204,4,13.78,[],{c:[0,1]}),mur(4,11.35,10.5,11.35,[['coulissante',60,.6]]),mur(17.45,11.204,17.45,13.78,[],{c:[0,1]}),mur(17.45,11.35,22,11.35,[['coulissante',36,.43]]),
       mur(12.55,20.2,12.55,36,[['battante',30,5.95,0],['battante',30,10.4,0]]),mur(12.55,25.75,22,25.75),mur(12.55,30.15,22,30.15),mur(8.05,20.2,8.05,22.646,[],{c:[1,0]}),mur(8.05,22.5,12.55,22.5)],
      pieces:[['Chambre 2',5,6],['Garde-robe',7.2,12.5],['Chambre 3',15,6],['Garde-robe 2',19.7,12.5],['Corridor',8,18.5],['Buanderie',19.5,17],['Lingerie',10.3,21.4],['Salle de bain',17,23],['Garde-robe 3',17,28],['Salle de bain 2',17,33],['Chambre principale',6,28]]}}},
 // 24 pi : le garage occupe l'avant du rez-de-chaussée. Un seul corridor va de l'entrée au séjour, entre la porte du garage et l'escalier.
 {nom:'Maison étroite et garage',dit:'24 × 42 pi et avancée de 14 × 2 pi, garage intérieur, sous-sol, deux étages, quatre chambres',cadre:[24,44],d:[0,1,0,1,2,3],cotes:[14,2,10,42,24,44],v:[14,2,10,42,0,0],bat:{n:2,ss:1,dg:12},pig:[1,0,0,0,0,0],niveaux:{
   3:{sens:0,rec:[302.4,7.75,null,null,null,null],esc:esc(20.427,12.783,3,{forme:2,gauche:0}),baies:[fen(2,1.8,36),fen(3,28,36),fen(4,2.9,36),fen(4,18,36),fen(5,7,36)],
      murs:[mur(13.771,26.2,13.771,44,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:96,c:2}}),mur(17.198,8.404,17.198,25.66,[['libre',36,8.55]],{c:[0,0],p:1,e:5.5})],pieces:[['Sous-sol à aménager',18,35]]},
   0:{sens:0,esc:esc(20.542,12.783,3,{forme:2,gauche:0}),
      baies:[porte(0,2.4,111,{t:'garage'}),porte(2,1.2),fen(2,6,36,44),fen(3,19.9,24,54),fen(3,28,48,44),fen(4,2.5,60),porte(4,14.96,72.5),fen(5,5.3,48),fen(5,11,60),fen(5,30,48,44)],
      murs:[mur(13.771,2,13.771,25.66,[['battante',34,14.5,1]],{c:[1,0],p:1,e:5.5,iso:1}),mur(0,25.43,13.771,25.43,[],{p:1,e:5.5,iso:1}),
       mur(17.281,8.404,17.281,25.66,[['libre',36,8.55],['battante',30,12.6,0]],{c:[0,0],p:1}),mur(17.281,8.55,24,8.55),mur(19.45,2,19.45,8.55,[['libre',36,1.4]]),mur(17.281,20.25,24,20.25),mur(17.281,25.51,24,25.51),
       mur(13.771,25.86,13.771,44,[],{p:2,c:[0,1],pt:{m:1,n:3,h:11.875,o:132,c:2}})],
      pieces:[['Garage',7,12,1],['Vestiaire',21.5,6.4],['Palier',20.5,18.5],['Salle d’eau',20.5,23.3],['Cuisine et salon',7,35]]},
   1:{sens:0,baies:[fen(0,2.5,48),fen(0,7.6,48),fen(2,3.5,48,54),fen(3,9,48),fen(3,19.8,30,54),fen(3,25.5,24,54),fen(3,34.5,36),fen(4,2.2,60),fen(4,16.8,60),fen(5,5.5,36),fen(5,19.5,60),fen(5,33,48)],
      murs:[mur(13,0,13,16.996,[['battante',30,4.9,2],['battante',30,9.6,0]],{c:[1,0]}),mur(13,8.55,24,8.55),mur(17.281,8.55,17.281,16.996,[],{c:[1,0]}),mur(13,16.85,17.281,16.85),mur(0,15.65,13,15.65,[['battante',30,9.3,2]]),
       mur(9.6,15.65,9.6,44,[['battante',30,1.2,1],['battante',30,16,1],['coulissante',72,20.2]]),mur(9.6,34.85,14.546,34.85,[],{c:[1,0]}),mur(13,20.104,13,34.85,[['battante',30,.7,0],['battante',32,7.2,0],['battante',30,11.48,0]],{c:[0,1]}),
       mur(0,27.2,9.6,27.2,[['coulissante',60,2]]),mur(0,29.55,9.6,29.55),mur(13,20.25,24,20.25),mur(13,25.85,24,25.85),mur(13,31.4,24,31.4),mur(12,34.85,12,44),mur(14.4,34.85,14.4,44,[['coulissante',72,1]])],
      pieces:[['Chambre principale',6,7],['Salle de bain 2',18,4.5],['Garde-robe',15,12.5],['Corridor',11.3,25],['Chambre 2',5,21],['Garde-robe 2',5,28.3],['Salle de bain',18.5,23],['Buanderie',18.5,28.5],['Chambre 3',5,38],['Garde-robe 3',10.8,40],['Chambre 4',19,38],['Garde-robe 4',13.2,40]]}}},
]);
})(globalThis);
