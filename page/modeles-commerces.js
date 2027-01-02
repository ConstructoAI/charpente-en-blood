// Petits commerces et agrandissements. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc}=M.outils;
// Un plancher de bois à la hauteur de celui de la maison existante, des poutrelles de 16 pi de portée au plus.
const PLANCHER={t:1,prof:11.875,ep:16,portee:16};
M.ajouter('Petits commerces',[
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
   0:{exi:[null,null,1,null],baies:[fen(0,1.4,72,44),fen(0,8.6,48,44),porte(1,1.6,60.5),fen(3,4.5,48,44)],
      murs:[mur(9.5,7.6,9.5,12,[['battante',28,.4,1]],{c:[0,1]}),mur(9.354,7.6,14,7.6,[],{c:[0,1]})],pieces:[['Cuisine',5,6],['Garde-manger',11.5,10]]}}},
 {nom:'Portique fermé',dit:'12 × 8 pi, sans chauffage, contre la maison existante ; fenêtres sur trois côtés, vestiaire et perron',cadre:[12,8],v:[12,8,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},reglages:{S:8,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[porte(1,2),fen(0,.9,36,24),fen(0,4.5,36,24),fen(0,8.1,36,24),fen(3,4.5,30,24)],balcons:[[1,.8,6,4,{esc:1}]],
      murs:[mur(2.6,3.9,2.6,8,[['coulissante',36,.5]],{c:[0,1]}),mur(0,3.9,2.746,3.9,[],{c:[1,0]})],pieces:[['Portique',7,4],['Vestiaire',1.4,6]]}}},
 {nom:'Véranda',dit:'18 × 12 pi, sans chauffage, un seul versant contre la maison existante ; fenêtres sur trois côtés, terrasse',cadre:[18,12],v:[18,12,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[0,1,0,1],reglages:{S:3,sol:PLANCHER},niveaux:{
   0:{exi:[null,null,1,null],baies:[fen(0,.9,60,20),porte(0,6.48,60.5),fen(0,12.1,60,20),fen(1,1,54,20),fen(1,6.3,54,20),fen(3,1.2,54,20),fen(3,6.5,54,20)],balcons:[[0,2,14,10,{esc:1}]],pieces:[['Véranda',9,6]]}}},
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
