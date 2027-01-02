// Garages, ateliers, remises et bâtiments de ferme, dans les grandeurs qu'on demande le plus. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc}=M.outils;
// Une porte de garage prend 1 1/2 po de plus que sa hauteur : 8 pi demandent un mur de 10 pi.
const HUIT={t:'garage',haut:97.5};
// La tête d'une ouverture sous une porte de 10 pi (mur de 12 pi) et de 12 pi (mur de 14 pi) : les fenêtres hautes s'y alignent.
const DIX={haut:121.5},DOUZE={haut:145.5};
M.ajouter('Garages et dépendances',[
 {nom:'Garage de 12 pi',dit:'12 × 20 pi, murs de 9 pi en 2 × 4, porte de 8 pi',cadre:[12,20],v:[12,20,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],niveaux:{
   0:{H:9,baies:[porte(0,1.875,99,{t:'garage'}),porte(1,2.5),fen(1,12,48,44),fen(3,8,48,44)],pieces:[['Garage',6,10]]}}},
 {nom:'Garage profond',dit:'14 × 28 pi, murs de 9 pi en 2 × 4, porte de 9 pi en façade et de 6 pi vers la cour',cadre:[14,28],v:[14,28,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],niveaux:{
   0:{H:9,baies:[porte(0,2.375,111,{t:'garage'}),porte(1,2.5),fen(1,13,48,44),porte(2,1.5,75,{t:'garage'}),fen(2,9.375,36,44),fen(3,3,48,44)],pieces:[['Garage',7,14]]}}},
 {nom:'Garage de 16 pi',dit:'16 × 24 pi, murs de 9 pi en 2 × 4, porte de 9 pi',cadre:[16,24],v:[16,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],niveaux:{
   0:{H:9,baies:[porte(0,3.375,111,{t:'garage'}),porte(1,2.5),fen(1,14,48,44),fen(2,6,48,44),fen(3,10,48,44)],pieces:[['Garage',8,12]]}}},
 {nom:'Garage de 16 pi profond',dit:'16 × 30 pi, murs de 10 pi, porte de 10 pi sur 8 pi, porte de service vers la cour',cadre:[16,30],v:[16,30,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:5},niveaux:{
   0:{H:10,baies:[porte(0,2.875,123,HUIT),porte(1,2.5),fen(1,16,48,44),porte(2,2),fen(2,8.5,60,44),fen(3,4,48,44),fen(3,16,48,44)],pieces:[['Garage',8,15]]}}},
 {nom:'Garage de 20 pi',dit:'20 × 22 pi, murs de 9 pi en 2 × 4, porte de 10 pi et porte de service en façade',cadre:[20,22],v:[20,22,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],niveaux:{
   0:{H:9,baies:[porte(0,2,123,{t:'garage'}),porte(0,14.75),fen(1,9,48,44),fen(2,3,48,44),fen(2,13,48,44),fen(3,9,48,44)],pieces:[['Garage',10,11]]}}},
 {nom:'Garage de 22 pi',dit:'22 × 24 pi, murs de 9 pi en 2 × 4, porte de 16 pi',cadre:[22,24],v:[22,24,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],reglages:{S:5},niveaux:{
   0:{H:9,baies:[porte(0,2.875,195,{t:'garage'}),porte(1,2.5),fen(1,14,48,44),fen(2,9,48,44),fen(3,10,48,44)],pieces:[['Garage',11,12]]}}},
 {nom:'Garage à deux portes',dit:'24 × 26 pi, murs de 9 pi en 2 × 4, deux portes de 9 pi',cadre:[24,26],v:[24,26,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],niveaux:{
   0:{H:9,baies:[porte(0,1.5,111,{t:'garage'}),porte(0,13.25,111,{t:'garage'}),porte(1,2.5),fen(1,15,48,44),fen(2,4,48,44),fen(2,16,48,44),fen(3,11,48,44)],pieces:[['Garage',12,13]]}}},
 {nom:'Garage double profond',dit:'24 × 32 pi, murs de 10 pi, porte de 16 pi sur 8 pi, porte de 9 pi vers la cour',cadre:[24,32],v:[24,32,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:5},niveaux:{
   0:{H:10,baies:[porte(0,3.875,195,HUIT),porte(1,2.5),fen(1,16,48,44),porte(2,1.75,111,{t:'garage'}),fen(2,15,60,44),fen(3,3,60,44),fen(3,18,48,44)],pieces:[['Garage',12,16]]}}},
 {nom:'Garage de 26 pi',dit:'26 × 28 pi, murs de 9 pi en 2 × 4, porte de 18 pi',cadre:[26,28],v:[26,28,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],reglages:{S:5},niveaux:{
   0:{H:9,baies:[porte(0,3.875,219,{t:'garage'}),fen(1,12,48,44),fen(2,5,48,44),fen(2,17,48,44),fen(3,8,48,44),porte(3,22.25)],pieces:[['Garage',13,14]]}}},
 {nom:'Garage de 28 pi',dit:'28 × 30 pi, murs de 10 pi, deux portes de 10 pi sur 8 pi',cadre:[28,30],v:[28,30,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:4},niveaux:{
   0:{H:10,baies:[porte(0,2,123,HUIT),porte(0,15.75,123,HUIT),porte(1,2.5),fen(1,11,48,44),fen(1,22,48,44),fen(2,3.5,48,44),porte(2,12.375),fen(2,20.5,48,44),fen(3,4,48,44),fen(3,18,48,44)],pieces:[['Garage',14,15]]}}},
 {nom:'Garage carré',dit:'30 × 30 pi, murs de 10 pi, porte de 16 pi sur 8 pi, porte de service et fenêtre en façade',cadre:[30,30],v:[30,30,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:4},niveaux:{
   0:{H:10,baies:[porte(0,2,195,HUIT),porte(0,21),fen(0,25.75,30,44),fen(1,6,48,44),fen(1,20,48,44),fen(2,4,60,44),porte(2,13.375),fen(2,21,60,44),fen(3,6,48,44),fen(3,20,48,44)],pieces:[['Garage',15,15]]}}},
 {nom:'Garage à grenier',dit:'24 × 28 pi, murs de 9 pi, porte de 16 pi ; pièce sous un toit de 12/12, escalier à prévoir au fond',cadre:[24,28],v:[24,28,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:12,grenier:{}},niveaux:{
   0:{H:9,baies:[porte(0,3.875,195,{t:'garage'}),fen(1,8,48,44),porte(1,20),fen(3,6,48,44),fen(3,16,48,44)],pieces:[['Garage',12,14]]}}},
 {nom:'Garage à mansarde',dit:'26 × 30 pi sous un toit à mansarde, murs de 9 pi, deux portes de 9 pi',cadre:[26,30],v:[26,30,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:6,pentes:{f:2,p:20,b:48},corniche:{egout:8,rive:12}},niveaux:{
   0:{H:9,baies:[porte(0,2,111,{t:'garage'}),porte(0,14.75,111,{t:'garage'}),porte(1,2.5),fen(1,16,48,44),fen(2,5,48,44),fen(2,17,48,44),fen(3,13,48,44)],pieces:[['Garage',13,15]]}}},
 {nom:'Garage à quatre versants',dit:'24 × 26 pi, toit à quatre versants, murs de 9 pi en 2 × 4, porte de 16 pi',cadre:[24,26],v:[24,26,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[0,0,0,0],niveaux:{
   0:{H:9,baies:[porte(0,3.875,195,{t:'garage'}),porte(1,6.5),fen(1,14,48,44),fen(2,10,48,44),fen(3,11,48,44)],pieces:[['Garage',12,13]]}}},
 {nom:'Garage à toit plat',dit:'22 × 22 pi sous un toit plat, murs de 10 pi, porte de 16 pi sur 8 pi, parapet de 12 po',cadre:[22,22],v:[22,22,0,0],bat:{n:1,ss:0,chauffe:0},reglages:{plat:{h:12}},niveaux:{
   0:{H:10,baies:[porte(0,2.875,195,HUIT),porte(1,2.5),fen(1,9,72,66),fen(2,4,72,66),fen(2,12,72,66),fen(3,8,72,66)],pieces:[['Garage',11,11]]}}},
 {nom:'Garage quadruple',dit:'48 × 26 pi, murs de 10 pi, quatre portes de 9 pi sur 8 pi',cadre:[48,26],v:[48,26,0,0],bat:{n:1,ss:0,chauffe:0},pig:[0,1,0,1],reglages:{S:4},niveaux:{
   0:{H:10,baies:[porte(0,1.5,111,HUIT),porte(0,13.4167,111,HUIT),porte(0,25.3333,111,HUIT),porte(0,37.25,111,HUIT),porte(1,2.5),fen(1,12,60,44),fen(2,5,60,44),fen(2,14,60,44),porte(2,22.396),fen(2,29,60,44),fen(2,38,60,44),fen(3,10.5,60,44)],pieces:[['Garage',24,13]]}}},
 {nom:'Grand atelier',dit:'32 × 48 pi, murs de 12 pi, deux portes de 12 pi sur 10 pi ; outillage et matériaux fermés au fond',cadre:[32,48],v:[32,48,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:4},niveaux:{
   0:{H:144,baies:[porte(0,2,147,{t:'garage',...DIX}),porte(0,17.75,147,{t:'garage',...DIX}),porte(1,2.5),fen(1,10,60,84,DIX),fen(1,20,60,84,DIX),fen(1,30,60,84,DIX),fen(1,40,48,84,DIX),porte(2,3.875,99,HUIT),fen(2,22,48,84,DIX),fen(3,4,48,84,DIX),porte(3,13),fen(3,19.5,60,84,DIX),fen(3,29.5,60,84,DIX),fen(3,39.5,60,84,DIX)],
      murs:[mur(0,36,32,36,[['battante',36,11.875,3],['double',72,20.25,1]],{e:5.5}),mur(16,36,16,48,[],{e:5.5})],pieces:[['Atelier',16,18],['Outillage',8,42],['Matériaux',24,42]]}}},
 {nom:'Atelier chauffé',dit:'28 × 36 pi sur dalle, murs de 10 pi, porte de 10 pi sur 8 pi ; bureau, toilettes ; accès et issues à vérifier',cadre:[28,36],v:[28,36,0,0],bat:{n:1,ss:0},pig:[1,0,1,0],reglages:{S:5},niveaux:{
   0:{H:10,baies:[porte(0,3.375,123,HUIT),porte(0,18),fen(0,22.5,48,30),fen(1,3.5,48,36),fen(1,23,60,54),porte(2,2),fen(2,8,60,54),fen(2,18,60,54),fen(3,4,60,54),fen(3,15,60,54)],
      murs:[mur(17,0,17,19.1458,[['battante',36,7,2],['battante',36,11.75,0]],{c:[1,0]}),mur(17,11,28,11),mur(16.8542,19,28,19,[['battante',32,7,1]],{c:[0,1]}),mur(23.25,11,23.25,19)],pieces:[['Atelier',8,18],['Bureau',22.5,5.5],['Salle de toilettes',20,15],['Mécanique',25.6,15]]}}},
 {nom:'Hangar',dit:'40 × 60 pi, murs de 14 pi, trois portes de 14 pi sur 12 pi : deux en façade, une derrière',cadre:[40,60],v:[40,60,0,0],bat:{n:1,ss:0,chauffe:0},pig:[1,0,1,0],reglages:{S:4},niveaux:{
   0:{H:168,baies:[porte(0,2,171,{t:'garage',...DOUZE}),porte(0,18.396),porte(0,23.75,171,{t:'garage',...DOUZE}),porte(2,2.5),fen(2,8,60,102,DOUZE),fen(2,16,60,102,DOUZE),porte(2,23.75,171,{t:'garage',...DOUZE})],pieces:[['Hangar',20,30]]}}},
 {nom:'Grange',dit:'48 × 30 pi sous un toit à mansarde, murs de 12 pi ; batterie et tasserie, étable ; règles agricoles à confirmer',cadre:[48,30],v:[48,30,0,0],bat:{n:1,ss:0,chauffe:0},pig:[0,1,0,1],reglages:{S:6,pentes:{f:2,p:20,b:60},corniche:{egout:8,rive:12}},niveaux:{
   0:{H:144,baies:[porte(0,17.875,147,{t:'garage',...DIX}),porte(0,32.25),fen(0,37.5,36,60),fen(0,42.5,36,60),porte(1,8.5,50.5),fen(1,2.5,48,60),fen(1,14.75,48,60),fen(1,23.5,48,60),fen(2,3,48,60),fen(2,10.5,48,60),porte(2,17.875,147,{t:'garage',...DIX}),fen(3,13,48,84,DIX)],
      murs:[mur(31,0,31,30,[['battante',36,16.75,2],['battante',36,21.5,0]],{e:5.5}),mur(31,21,48,21,[['battante',36,12,3]])],pieces:[['Batterie et tasserie',15,15],['Étable',39,10],['Grain et outils',39,25.5]]}}},
 {nom:'Petite remise',dit:'8 × 10 pi, murs de 8 pi en 2 × 4, porte double de 4 pi',cadre:[8,10],v:[8,10,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[1,0,1,0],reglages:{S:8,corniche:{egout:8,rive:8}},niveaux:{
   0:{baies:[porte(0,1.896,50.5),fen(1,3.75,30,48)],pieces:[['Remise',4,5]]}}},
 {nom:'Poulailler',dit:'12 × 10 pi, murs en 2 × 4, un seul versant ; poules, réserve de grain ; règlement municipal à vérifier',cadre:[12,10],v:[12,10,0,0],bat:{n:1,ss:0,chauffe:0,murs:3.5},pig:[3,1,0,1],reglages:{S:3,corniche:{egout:12,rive:8}},niveaux:{
   0:{H:84,baies:[porte(0,.875),fen(0,5.75,60,36),fen(1,2,36,36)],murs:[mur(4.625,0,4.625,10,[['battante',30,5,3]],{haut:{t:1}})],pieces:[['Grain et outils',2.3,5],['Poules',8.3,5]]}}},
]);
})(globalThis);
