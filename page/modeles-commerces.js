// Petits commerces et agrandissements. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc,HAUT,COMMUN}=M.outils;
// Un plancher de bois à la hauteur de celui de la maison existante, des poutrelles de 16 pi de portée au plus.
const PLANCHER={t:1,prof:11.875,ep:16,portee:16};
M.ajouter('Petits commerces',[
 {nom:'Kiosque de vente',dit:'16 × 20 pi sur dalle, quatre versants ; grande ouverture, réserve ; accès sans obstacles et issues à vérifier',cadre:[16,20],v:[16,20,0,0],bat:{n:1,ss:0},pig:[0,0,0,0],reglages:{corniche:{egout:24}},niveaux:{
   0:{H:9,baies:[porte(0,11.4),porte(0,1,99,{t:'garage'}),fen(1,5,72),porte(2,10.3),fen(2,2.5,30,54),fen(3,9,72)],
      murs:[mur(0,12,16,12,[['battante',36,2.2,1],['battante',36,9.6,1]]),mur(8,12,8,20)],
      pieces:[['Aire de vente',8,6],['Réserve',4,16],['Salle de toilettes',12,16]]}}},
 {nom:'Boutique',dit:'24 × 36 pi sur dalle, toit plat ; vitrines, cabines d’essayage, réserve ; accès sans obstacles et issues à vérifier',cadre:[24,36],v:[24,36,0,0],bat:{n:1,ss:0},reglages:{plat:{h:36}},niveaux:{
   0:{H:10,baies:[porte(0,10.4),fen(0,1.2,96,20,{haut:96}),fen(0,14.8,96,20,{haut:96}),fen(1,5,48,66,{haut:96}),fen(1,13,48,66,{haut:96}),fen(1,29,48),fen(2,2.5,48),porte(2,17.8),fen(3,19,48,66,{haut:96}),fen(3,27,48,66,{haut:96})],
      murs:[mur(0,21,24,21,[['libre',36,.83],['libre',36,5.87],['libre',42,10.45]]),mur(0,26.5,24,26.5,[['battante',36,10.45,1]]),mur(5.35,21,5.35,26.5),mur(10.4,21,10.4,26.5),mur(15,21,15,26.5,[['battante',36,.9,0]]),mur(14.35,26.5,14.35,36,[['battante',36,5,0]])],
      pieces:[['Salle de vente',12,10],['Cabine',2.8,23.7],['Cabine 2',7.9,23.7],['Passage',12.7,23.7],['Salle de toilettes',19,23.7],['Arrière-boutique',7,31],['Bureau',19,31]]}}},
 {nom:'Salon de coiffure',dit:'26 × 38 pi sur dalle ; six postes, lavabos, esthétique, buanderie ; accès sans obstacles et issues à vérifier',cadre:[26,38],v:[26,38,0,0],bat:{n:1,ss:0},niveaux:{
   0:{H:9,baies:[porte(0,7.2),fen(0,1.2,60,20),fen(0,11,30,20),fen(0,17.3,60,44),fen(1,3,48,44),fen(1,11.5,48,60),fen(1,18.5,48,60),fen(1,26,36,60),fen(2,6,36,44),porte(2,11.25),fen(2,19,48),fen(3,8.5,48,60),fen(3,15.5,48,60),fen(3,22.5,48,60)],
      murs:[mur(0,10,26,10,[['libre',96,2.6]]),mur(14,0,14,10,[['battante',36,5.6,0]]),mur(0,24.4,26,24.4,[['libre',84,1.6],['libre',42,10.9]]),mur(10.9,24.4,10.9,38,[['battante',36,7.5,1]]),mur(15.4,24.4,15.4,38,[['battante',36,1,0],['battante',36,7.5,0]]),
       mur(0,31,10.9,31),mur(15.4,30.6,26,30.6),mur(21.4,30.6,21.4,38,[['battante',36,1,0]])],
      pieces:[['Réception',7,5],['Salle d’esthétique',20,5],['Aire de coiffure',13,17],['Lavabos',5,27.5],['Salle du personnel',5,34],['Corridor',13.1,31],['Salle de toilettes',20,27.5],['Buanderie et mécanique',18.4,34],['Rangement',23.5,34]]}}},
 {nom:'Bureau de chantier',dit:'32 × 24 pi sur dalle, un seul versant ; deux bureaux, salle des plans ; accès sans obstacles et issues à vérifier',cadre:[32,24],v:[32,24,0,0],bat:{n:1,ss:0},pig:[3,1,0,1],reglages:{S:3},niveaux:{
   0:{baies:[porte(0,14.4),fen(0,2.9,60),fen(0,11.35,30,24),fen(0,18.15,30,24),fen(0,24.1,60),fen(1,3.5,48),porte(2,1.75,75),fen(2,9,36,54),porte(2,13.6),fen(2,21.5,72),fen(3,3.6,60),fen(3,16.5,48)],
      murs:[mur(0,12,32,12,[['battante',36,10.7,1],['libre',42,14.7]],{p:1,e:5.5,haut:{t:1}}),mur(10.9,0,10.9,12,[['battante',36,7.2,1]]),mur(21.1,0,21.1,12,[['battante',36,7.2,0]]),
       mur(14.7,12,14.7,24),mur(19,12,19,24,[['battante',36,1,0],['battante',36,7.1,0]]),mur(19,17.9,32,17.9,[['battante',36,8.6,0]]),mur(26.7,12,26.7,17.9)],
      pieces:[['Réception',16,6],['Bureau',5.5,6],['Bureau 2',26.5,6],['Salle des plans',7.5,18],['Corridor',16.8,18],['Salle de toilettes',23,15],['Salle mécanique',29,15],['Rangement d’outils',25,21]]}}},
 {nom:'Bureaux sur deux étages',dit:'32 × 40 pi sur dalle, quatre versants ; six bureaux, aire ouverte ; accès sans obstacles et issues à vérifier',cadre:[32,40],v:[32,40,0,0],bat:{n:2,ss:0},pig:[0,0,0,0],reglages:{sol:{t:0,prof:14,ep:16,portee:16}},niveaux:{
   0:{H:9,esc:esc(26.27,36.5,0,COMMUN({n:18})),baies:[porte(0,13),fen(0,3.8,60),fen(0,18.5,60,24),fen(0,25.4,60,24),fen(1,1.8,36),fen(1,8.5,60),fen(1,24.5,60),porte(2,11.1),fen(3,1.5,36,54),fen(3,11.5,60),fen(3,22,60),fen(3,35.2,36)],
      murs:[mur(12.1,0,12.1,40,[['battante',36,6.5,3],['battante',36,10.5,1],['battante',36,20.5,1],['battante',36,32,1]],{p:1,e:5.5}),mur(17.1,0,17.1,40,[['libre',72,4.5],['battante',36,15.9,0],['battante',36,21.8,0],['battante',36,33.5,0]],{p:1,e:5.5}),
       mur(0,10.5,12.1,10.5),mur(0,20.5,12.1,20.5),mur(0,32,12.1,32),mur(17.1,15.9,32,15.9,[['libre',48,9.6]]),mur(17.1,21.7,32,21.7),mur(25,15.9,25,21.7),mur(17.1,33.31,32,33.31)],
      pieces:[['Hall',14.6,20],['Réception',24,8],['Vestiaire',28,19],['Salle de toilettes',21,19],['Salle de pause',24,27],['Escalier',19,36.5],['Bureau',6,5],['Bureau 2',6,15],['Salle de réunion',6,26],['Salle mécanique',6,36]]},
   1:{H:9,baies:[fen(0,3.8,60),fen(0,13.3,30),fen(0,18.5,60),fen(0,25.4,60),fen(1,1.8,36),fen(1,8.5,60),fen(1,24.5,60),fen(2,16.2,30),fen(3,1.5,36,54),fen(3,11.5,60),fen(3,22,60),fen(3,35.2,36)],
      murs:[mur(12.1,0,12.1,40,[['battante',36,6.5,3],['battante',36,10.5,1],['battante',36,20.5,1],['battante',36,32,1]],{p:1,e:5.5}),mur(17.1,0,17.1,40,[['libre',72,4.5],['battante',36,15.9,0],['battante',36,21.8,0],['battante',36,33.5,0]],{p:1,e:5.5}),
       mur(0,10.5,12.1,10.5),mur(0,20.5,12.1,20.5),mur(0,32,12.1,32),mur(17.1,15.9,32,15.9,[['battante',36,9.6,1]]),mur(17.1,21.7,32,21.7),mur(25,15.9,25,21.7),mur(17.1,33.31,32,33.31)],
      pieces:[['Corridor',14.6,20],['Aire de travail',24,8],['Fournitures',28,19],['Salle de toilettes',21,19],['Bureau 6',24,27],['Escalier',19,36.5],['Bureau 3',6,5],['Bureau 4',6,15],['Bureau 5',6,26],['Archives',6,36]]}}},
 {nom:'Magasin',dit:'40 × 60 pi sur dalle, murs de 12 pi ; vitrines, sas, réserve, bureau ; accès sans obstacles et issues à vérifier',cadre:[40,60],v:[40,60,0,0],bat:{n:1,ss:0},reglages:{S:4},niveaux:{
   0:{H:144,baies:[porte(0,18.23,42.5),fen(0,3.5,96,20,HAUT),fen(0,15.5,24,12),fen(0,22.5,24,12),fen(0,28.5,96,20,HAUT),fen(1,5,72,84,HAUT),fen(1,16,72,84,HAUT),fen(1,27,72,84,HAUT),fen(2,3,48),porte(2,10.5),porte(2,20.25,99,{t:'garage'}),fen(3,11.5,48),fen(3,27,72,84,HAUT),fen(3,38,72,84,HAUT),fen(3,49,72,84,HAUT)],
      murs:[mur(0,42,40,42,[['double',72,11,1],['battante',36,25.6,1]]),mur(25.5,42,25.5,60,[['battante',36,12,1]]),mur(30.3,42,30.3,60,[['battante',36,1,0],['battante',36,6.6,0],['battante',36,12.4,0]]),mur(9.7,42,9.7,60,[['battante',36,1.2,1],['battante',36,10,1]]),
       mur(30.3,47.7,40,47.7),mur(30.3,53.4,40,53.4),mur(0,51,9.7,51),mur(15,0,15,8.1458,[],{c:[1,0]}),mur(25,0,25,8.1458,[],{c:[1,0]}),mur(15,8,25,8,[['double',72,1.75,0]])],
      pieces:[['Sas',20,4],['Aire de vente',20,25],['Réserve',17,50],['Salle du personnel',5,46],['Salle mécanique',5,55],['Corridor',28,50],['Salle de toilettes',35,45],['Salle de toilettes 2',35,50.5],['Bureau',35,56.5]]}}},
 {nom:'Deux locaux',dit:'48 × 40 pi sur dalle, toit plat ; deux locaux ; accès sans obstacles, séparation coupe-feu et issues à vérifier',cadre:[48,40],v:[48,40,0,0],bat:{n:1,ss:0},reglages:{plat:{h:36}},niveaux:{
   0:{H:10,baies:[porte(0,10.5),fen(0,1.4,96,20,{haut:96}),fen(0,14.9,96,20,{haut:96}),fen(0,25.1,96,20,{haut:96}),porte(0,34.3),fen(0,38.6,96,20,{haut:96}),fen(1,6,72,66,{haut:96}),fen(1,17,72,66,{haut:96}),porte(2,3),fen(2,9,48),fen(2,35,48),porte(2,41.8),fen(3,17,72,66,{haut:96}),fen(3,28,72,66,{haut:96})],
      murs:[mur(24,0,24,40,[],{p:1,e:5.5}),mur(0,28.6,24,28.6,[['battante',36,11.6,1],['battante',36,17.2,1]]),mur(24,28.6,48,28.6,[['battante',36,2.9,3],['battante',36,8.5,3]]),mur(16.1,28.6,16.1,40,[['battante',36,6.6,0]]),mur(31.9,28.6,31.9,40,[['battante',36,6.6,1]]),
       mur(16.1,34.3,24,34.3),mur(24,34.3,31.9,34.3)],
      pieces:[['Local',12,14],['Réserve',8,34],['Salle de toilettes',20,31.5],['Salle mécanique',20,37],['Local 2',36,14],['Réserve 2',40,34],['Salle de toilettes 2',28,31.5],['Salle mécanique 2',28,37]]}}},
 {nom:'Entrepôt',dit:'40 × 60 pi sur dalle, murs de 16 pi, deux portes de 12 pi ; bureau ; accès sans obstacles et issues à vérifier',cadre:[40,60],v:[40,60,0,0],bat:{n:1,ss:0},reglages:{S:4},niveaux:{
   0:{H:192,baies:[porte(0,1.4),fen(0,6.2,60),porte(0,13.1,147,{t:'garage',haut:169.5}),porte(0,26.6,147,{t:'garage',haut:169.5}),fen(1,8,72,132,{haut:169.5}),fen(1,21,72,132,{haut:169.5}),porte(1,31),fen(1,38,72,132,{haut:169.5}),fen(1,49,72,132,{haut:169.5}),porte(2,18.4),
       fen(3,5,72,132,{haut:169.5}),fen(3,16,72,132,{haut:169.5}),fen(3,35,60),fen(3,53,48)],
      murs:[mur(12.2,0,12.2,33.2,[['battante',36,7.5,1],['battante',36,12.9,1],['battante',36,19.5,1],['battante',36,28.4,1]],{c:[1,0],haut:{g:108}}),mur(0,33.2,12.3458,33.2,[],{c:[1,0],haut:{g:108}}),
       mur(0,12.45,12.2,12.45,[['battante',36,.5,1]],{haut:{g:108}}),mur(0,18.25,12.2,18.25,[],{haut:{g:108}}),mur(0,27.2,12.2,27.2,[],{haut:{g:108}}),mur(4.85,12.45,4.85,18.25,[],{haut:{g:108}})],
      pieces:[['Entreposage',26,35],['Bureau',6,6],['Rangement',3,15.5],['Salle de toilettes',9,15.5],['Salle de pause',6,23],['Salle mécanique',6,30]]}}},
 {nom:'Ébénisterie',dit:'50 × 40 pi sur dalle, murs de 12 pi ; atelier, assemblage, finition ; accès sans obstacles et issues à vérifier',cadre:[50,40],v:[50,40,0,0],bat:{n:1,ss:0},reglages:{S:5},niveaux:{
   0:{H:144,baies:[porte(0,5.6),fen(0,1.1,48,24),fen(0,11.7,60),fen(0,20.4,60),fen(0,27.6,60),fen(0,39.6,60),porte(1,1.3,99,{t:'garage'}),porte(1,11),porte(1,22.5,123,{t:'garage',...HAUT}),fen(2,3.5,48,84,HAUT),fen(2,14.5,72,72,HAUT),porte(2,21.2),fen(2,25.5,72,72,HAUT),fen(2,33,72,72,HAUT),porte(2,44),fen(3,16,72,72,HAUT),fen(3,33,48)],
      murs:[mur(0,16,50,16,[['battante',36,2.6,1],['double',72,23,1]]),mur(18.45,0,18.45,16),mur(34.65,0,34.65,16,[['double',72,5,0]]),mur(37,16,37,40,[['double',72,8.4,1]]),mur(0,9.75,18.45,9.75,[['battante',36,4.5,1]]),
       mur(9.95,0,9.95,9.75,[['battante',36,5.4,0]]),mur(10.45,9.75,10.45,16,[['battante',36,1,0]]),mur(9.05,30.2,9.05,40,[['battante',36,1.4,1]],{c:[0,1]}),mur(0,30.2,9.1958,30.2,[],{c:[1,0]})],
      pieces:[['Réception',5,5],['Bureau',14,5],['Corridor',5,13],['Salle de toilettes',14,13],['Salle d’assemblage',26,8],['Salle de finition',42,8],['Atelier des machines',22,28],['Réserve de bois',43,28],['Salle mécanique',5,35]]}}},
 {nom:'Commerce et logement',dit:'28 × 40 pi sur dalle, toit plat ; commerce, deux chambres à l’étage ; séparation coupe-feu et issues à vérifier',cadre:[28,40],v:[28,40,0,0],bat:{n:2,ss:0},reglages:{plat:{h:24},sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{H:10,esc:esc(25.3854,11.66,1,{large:51,n:18}),baies:[porte(0,13.2),fen(0,2.2,96,20,{haut:96}),fen(0,17.3,60,20,{haut:96}),porte(0,23.75),porte(2,1),fen(2,17.5,36,54),porte(2,21.8),fen(3,18,72,66,{haut:96}),fen(3,28,72,66,{haut:96})],
      murs:[mur(23,0,23,40,[['battante',36,.5,1],['battante',36,19.6,0],['battante',36,28.6,1],['battante',36,35.2,1]],{p:1,e:5.5}),mur(0,28.2,23,28.2,[['battante',36,5,1]]),mur(12,0,12,28.2,[],{p:2,pt:{m:1,n:3,h:11.875,o:132,c:2}}),
       mur(12,28.2,12,40,[['battante',36,1,1]],{p:1,e:5.5}),mur(12,33.95,23,33.95),mur(15.45,28.2,15.45,33.95),mur(23,19.2,28,19.2)],
      pieces:[['Salle de vente',6,14],['Escalier',25.4,2.5],['Corridor',25.4,30],['Réserve',6,34],['Entretien',13.6,31],['Salle de toilettes',19,31],['Salle mécanique',18,37]]},
   1:{baies:[fen(0,2,60,24),porte(0,9.5,60.5),fen(0,17,60,24),fen(1,20.2,30,54),fen(2,7.5,60),fen(2,19,60),fen(3,6,48),fen(3,19.5,30,54),fen(3,31,60)],balcons:[[0,6,14,5]],
      murs:[mur(23,0,23,40,[['battante',30,2.4,1],['libre',36,19.6],['battante',30,30.2,0]],{p:1,e:5.5}),mur(0,16.75,23,16.75,[['pliante',36,9.42],['libre',36,18.74]]),mur(0,23.65,23,23.65,[['battante',30,9.1,1],['battante',30,13.2,1]]),
       mur(9.25,16.75,9.25,23.65,[['battante',30,3.37,1]]),mur(18.6,16.75,18.6,19.6,[],{c:[1,0]}),mur(9.25,19.6,18.7458,19.6,[['coulissante',42,4.9]],{c:[1,0]}),mur(13.6,16.75,13.6,19.6),
       mur(13,23.65,13,40),mur(8.45,23.65,8.45,26.3,[],{c:[1,0]}),mur(0,26.3,8.5958,26.3,[['coulissante',72,.9]],{c:[1,0]}),mur(23,8.1,28,8.1),mur(23,23.65,28,23.65,[['battante',32,.7,1]]),mur(23,29.55,28,29.55)],
      pieces:[['Cuisine et salon',12,8],['Rangement',25.4,2],['Escalier',25.4,21],['Corridor',15,21.5],['Salle de bain',4.5,20],['Garde-manger',11.5,18],['Vestiaire',16,18],['Chambre principale',6,33],['Garde-robe',4,25],['Chambre 2',18,32],['Buanderie',25.4,26.5],['Garde-robe 2',25.4,35]]}}},
]);
M.ajouter('Agrandissements',[
 {nom:'Salle familiale',dit:'20 × 16 pi, contre la maison existante ; plafond en ciseaux, rangement, porte-patio et terrasse',cadre:[20,16],v:[20,16,0,0],bat:{n:1,ss:0},reglages:{plafond:{f:1},sol:{...PLANCHER,portee:20}},niveaux:{
   0:{exi:[null,null,1,null],hauts:[{t:1},null,null,null],baies:[fen(0,1.5,48,24),fen(0,7,72,24),fen(0,14.5,48,24),porte(1,5,60.5),fen(3,8.2,60)],balcons:[[1,2,12,10,{esc:2}]],
      murs:[mur(2.75,9.85,2.75,16,[['coulissante',60,.55]],{c:[0,1]}),mur(0,9.85,2.896,9.85,[],{c:[1,0]})],pieces:[['Salle familiale',11,8],['Rangement',1.6,13]]}}},
 {nom:'Suite des maîtres',dit:'20 × 20 pi, contre la maison existante ; une chambre, garde-robe et salle de bain, toit en croupe',cadre:[20,20],v:[20,20,0,0],bat:{n:1,ss:0},pig:[0,0,0,0],reglages:{sol:{...PLANCHER,portee:20}},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,2.5,60),fen(0,12.5,60),fen(1,6.3,48),fen(1,14.5,36,48),fen(3,9.7,48)],
      murs:[mur(0,12,20,12,[['battante',30,3.9,1],['battante',30,7.88,0]]),mur(7.6,12,7.6,20),mur(11.8,12,11.8,20,[['battante',30,2.6,0]])],
      pieces:[['Chambre principale',10,6],['Corridor',9.7,16],['Garde-robe',4,16],['Salle de bain',15.6,16]]}}},
 {nom:'Cuisine agrandie',dit:'14 × 12 pi, un seul versant contre la maison existante ; coin repas, garde-manger et porte-patio',cadre:[14,12],v:[14,12,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:4,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,1.4,72,44),fen(0,8.6,48,44),porte(1,1.6,60.5),fen(3,4.5,48,44)],balcons:[[1,.4,8,6,{esc:1}]],
      murs:[mur(9.5,7.6,9.5,12,[['battante',28,.4,1]],{c:[0,1]}),mur(9.354,7.6,14,7.6,[],{c:[0,1]})],pieces:[['Cuisine',5,6],['Garde-manger',11.5,10]]}}},
 {nom:'Portique fermé',dit:'12 × 8 pi, sans chauffage, contre la maison existante ; fenêtres sur trois côtés, vestiaire et perron',cadre:[12,8],v:[12,8,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},reglages:{S:8,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[porte(1,2),fen(0,.9,36,24),fen(0,4.5,36,24),fen(0,8.1,36,24),fen(3,4.5,30,24)],balcons:[[1,.8,6,4,{esc:1}]],
      murs:[mur(2.6,3.9,2.6,8,[['coulissante',36,.5]],{c:[0,1]}),mur(0,3.9,2.746,3.9,[],{c:[1,0]})],pieces:[['Portique',7,4],['Vestiaire',1.4,6]]}}},
 {nom:'Véranda',dit:'22 × 12 pi, sans chauffage, un seul versant contre la maison existante ; remise de jardin, terrasse',cadre:[22,12],v:[22,12,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[0,1,0,1],reglages:{S:3,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,.9,54,20),porte(0,6,60.5),fen(0,11.6,54,20),fen(0,18.2,30,48),porte(1,4.4),fen(3,1.2,54,20),fen(3,6.5,54,20)],balcons:[[0,1.5,14,10,{esc:1}],[1,3.4,5,4,{esc:1}]],
      murs:[mur(16.6,0,16.6,12,[['battante',32,7.6,0]])],pieces:[['Véranda',8,6],['Remise',19,6]]}}},
 {nom:'Rallonge sur sous-sol',dit:'20 × 16 pi, sous-sol, contre la maison existante ; deux chambres en haut, salle familiale et salle de bain en bas',cadre:[20,16],v:[20,16,0,0],bat:{n:1,ss:1,hors:24},reglages:{sol:PLANCHER},niveaux:{
   3:{exi:[null,null,1,null],baies:[fen(0,3,46,24,{h:20}),fen(0,13.2,46,24,{h:20}),fen(1,3,46,24,{h:20}),fen(3,1.5,30,24,{h:20}),fen(3,9,46,24,{h:20})],
      murs:[mur(0,10.55,20,10.55,[['libre',48,8.3]]),mur(8.5,10.55,8.5,16,[['battante',30,1.2,1]]),mur(13.5,10.55,13.5,16,[['battante',32,1.1,0]])],
      pieces:[['Salle familiale',10,5],['Salle de bain',4.5,13],['Corridor',11,13],['Rangement',16.5,13]]},
   0:{exi:[null,null,1,null],baies:[fen(0,2.65,60),fen(0,12.35,60),fen(1,4,48),fen(3,8,48)],
      murs:[mur(0,12.2,20,12.2,[['coulissante',60,.5],['battante',30,6.5,2],['battante',30,9.84,0],['coulissante',60,13.55]]),mur(6.75,12.2,6.75,16),mur(13.25,12.2,13.25,16),mur(10,0,10,12.2)],
      pieces:[['Chambre',5,6],['Chambre 2',15,6],['Garde-robe',3.5,14.2],['Garde-robe 2',16.5,14.2],['Corridor',10,14.2]]}}},
 {nom:'Rallonge à toit plat',dit:'16 × 16 pi, contre la maison existante ; salle à manger vitrée sur la cour, salle d’eau, vestibule arrière',cadre:[16,16],v:[16,16,0,0],bat:{n:1,ss:0},reglages:{plat:{h:12},sol:PLANCHER},niveaux:{
   0:{H:9,exi:[null,null,1,null],baies:[porte(1,11.5),fen(0,.9,30,12),porte(0,4,96),fen(0,12.6,30,12),fen(1,3,60,24),fen(3,1.5,24,60),fen(3,8,60,24)],balcons:[[0,2,12,8,{esc:1}],[1,10.6,5,4,{esc:2}]],
      murs:[mur(0,10.7,5.796,10.7,[],{c:[1,0]}),mur(5.65,10.7,5.65,16,[['battante',30,.6,1]]),mur(10.204,10.7,16,10.7,[],{c:[0,1]}),mur(10.35,10.7,10.35,16,[['battante',32,.6,0]])],
      pieces:[['Salle à manger',8,5],['Salle d’eau',3,13.5],['Vestibule',13,13.5]]}}},
 {nom:'Bureau à la maison',dit:'12 × 16 pi, contre la maison existante ; bureau, salle d’attente, salle d’eau, entrée des clients',cadre:[12,16],v:[12,16,0,0],bat:{n:1,ss:0},pig:[0,0,0,1],reglages:{sol:PLANCHER},niveaux:{
   0:{exi:[null,1,null,null],baies:[porte(0,1.2),fen(0,7.9,36,44),fen(2,1.5,60),fen(3,2,60),fen(3,11,36)],balcons:[[0,0,6,4,{esc:1}]],
      murs:[mur(0,6,12,6,[['battante',36,1,1]]),mur(7,0,7,6,[['battante',30,1.3,0]])],
      pieces:[['Salle d’attente',3.6,3],['Salle d’eau',9.5,3],['Bureau',6,11]]}}},
 {nom:'Salle de lavage',dit:'14 × 10 pi, un seul versant contre la maison existante ; vestibule arrière, vestiaire, galerie',cadre:[14,10],v:[14,10,0,0],bat:{n:1,ss:0},pig:[0,1,0,1],reglages:{S:4,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[porte(0,1),fen(0,9,48,44),fen(1,3.5,36,44),fen(3,5.5,24,48)],balcons:[[0,0,8,5,{esc:1}]],
      murs:[mur(5.5,0,5.5,10,[['coulissante',48,.8],['battante',32,6.05,0]]),mur(5.5,6.2,8.1458,6.2,[],{c:[1,0]}),mur(8,0,8,6.2)],
      pieces:[['Vestibule',2.8,5],['Vestiaire',6.7,3],['Salle de lavage',11,5]]}}},
 {nom:'Garage et chambre',dit:'16 × 24 pi sur dalle, deux étages, contre la maison existante ; garage, une chambre et sa salle de bain en haut',cadre:[16,24],v:[16,24,0,0],bat:{n:2,ss:0},pig:[0,0,0,1],reglages:{sol:{t:0,prof:11.875,ep:16,portee:16}},niveaux:{
   0:{H:9,exi:[null,1,null,null],baies:[porte(0,2.4,111,{t:'garage'}),fen(2,6,48,44),fen(3,5,48,44),fen(3,15,48,44)],pieces:[['Garage',8,12,1]]},
   1:{exi:[null,1,null,null],baies:[fen(0,1.8,60),fen(0,9.2,60),fen(2,1,36,44),fen(2,11.3,36,44),fen(3,15,48)],
      murs:[mur(0,13.3,16,13.3,[['battante',30,1.2,1],['battante',30,7.3,1],['battante',30,11.6,2]]),mur(7.2,13.3,7.2,24),mur(11.7,13.3,11.7,24),mur(11.7,17.8,16,17.8,[['battante',32,.6,1]])],
      pieces:[['Chambre principale',8,6],['Salle de bain',4,19],['Garde-robe',9.5,19],['Corridor',14,15.5],['Buanderie',14,21]]}}},
 {nom:'Logement attenant',dit:'24 × 30 pi, contre la maison existante ; logement d’une chambre ; séparation coupe-feu et issues à vérifier',cadre:[24,30],v:[24,30,0,0],bat:{n:1,ss:0},pig:[0,1,0,0],reglages:{sol:PLANCHER},niveaux:{
   0:{exi:[null,null,null,1],baies:[porte(0,1.2),fen(0,8,72,24),fen(0,16,72,24),fen(1,4,60,24),fen(1,11,36,44),fen(1,20,60),fen(2,3.4,60),fen(2,18.3,36,54)],balcons:[[0,0,7,6,{esc:1}]],
      murs:[mur(0,15.6,24,15.6,[['libre',42,8.5]]),mur(8.15,15.6,8.15,30,[['battante',34,1,1],['battante',34,6.1,3]]),mur(0,21.15,8.15,21.15),mur(12.45,15.6,12.45,30,[['battante',34,5.2,0],['battante',28,10,2]]),mur(8.15,25.15,12.45,25.15),
       mur(0,8.95,5.8958,8.95,[],{c:[1,0]}),mur(5.75,0,5.75,8.95,[['libre',42,.9]]),mur(0,6.45,5.75,6.45,[['coulissante',48,.8]])],
      pieces:[['Entrée',2.8,3],['Vestiaire',2.8,7.7],['Cuisine et salon',14,8],['Corridor',10.3,19],['Buanderie et mécanique',4,18.5],['Salle de bain',4,25],['Chambre',18,23],['Garde-robe',10.3,27]]}}},
]);
})(globalThis);
