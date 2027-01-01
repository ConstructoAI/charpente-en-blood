// Des maisons toutes faites, pour partir d'un plan complet plutôt que d'une feuille blanche : contour, ouvertures, murs intérieurs, escalier.
// Tout s'écrit en pieds, depuis le coin en bas à gauche du contour, la façade en bas ; `plan()` en fait un plan comme celui qu'on dessine.
(function(racine){
'use strict';
const po=v=>Math.round(v*192)/16;
// Une ouverture du contour : le mur (0 pour A), sa distance du coin gauche vu de dehors et sa largeur brute, puis l'appui, en pouces.
const fen=(m,a,l,bas=36,o)=>({m,a:po(a),l,bas,...o}),porte=(m,a,l=38.5,o)=>({m,a:po(a),l,bas:0,...o});
// Un mur intérieur de (x0, y0) à (x1, y1) ; `c` : ses bouts collés au mur d'en face ; `p` : 1 porteur, 2 poutre sur colonnes ; `portes` : sorte, largeur, distance du début.
const SORTES={battante:[1,2.5],double:[1,2.5],pliante:[1,1],escamotable:[2,1],coulissante:[1,1],libre:[1,1],guichet:[1,1]};
const mur=(x0,y0,x1,y1,portes=[],o={})=>({x0,y0,x1,y1,portes,...o});
// Un escalier droit qui part de ce niveau : le centre de son emprise, en pieds ; il monte vers l'est (0), le nord (1), l'ouest (2) ou le sud (3).
const esc=(x,y,sens=0,o)=>({sens,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0,p:[x,y],x:null,y:null,...o});
// `pieces` : le nom de chaque pièce et un point qui est dedans. Le garage se reconnaît à sa porte.
// Les pièces d'un étage de 32 × 26 pi, escalier au centre, servent aux deux maisons à étage.
const LISTE=[
 {nom:'Bungalow',dit:'40 × 28 pi, sous-sol, trois chambres',cadre:[40,28],v:[40,28,0,0],bat:{n:1,ss:1},niveaux:{
   3:{esc:esc(14.1,15.7292)},
   0:{baies:[fen(0,4,72,24),porte(0,14.8),fen(0,22.2,48),fen(0,33.4,48),fen(1,20.5,48),fen(2,5,60),fen(2,15.3,30,54),fen(2,24,48,44),porte(2,31.5,60.5),fen(3,18.5,48)],
      murs:[mur(8.4,14,40,14,[['battante',30,12,0],['battante',30,21.7,0]],{c:[0,1]}),mur(20,17.7,40,17.7,[['battante',28,1,1],['battante',30,9.6,3],['pliante',36,15]],{c:[0,1]}),
       mur(20,17.7,20,28),mur(27.6,17.7,27.6,28),mur(33.6,14,33.6,17.7),mur(20,0,20,14),mur(29.7,0,29.7,14),
       mur(27.3,7.354,27.3,14,[['coulissante',60,.85]],{c:[0,1]}),mur(27.3,7.5,29.7,7.5),mur(32.1,0,32.1,6.746,[['coulissante',60,.8]],{c:[1,0]}),mur(29.7,6.6,32.1,6.6)],
      pieces:[['Cuisine et salon',10.2,7.2],['Chambre',23.7,7.2],['Garde-robe',28.5,10.8],['Chambre 2',35.9,7.2],['Garde-robe 2',30.9,3.5],['Salle de bain',23.8,22.7],['Chambre 3',33.6,22.7],['Garde-robe 3',36.6,15.8]]}}},
 {nom:'Deux étages',dit:'32 × 26 pi, sous-sol, quatre chambres',cadre:[32,26],v:[32,26,0,0],bat:{n:2,ss:1},niveaux:{
   3:{esc:esc(16,14.7292)},
   0:{esc:esc(16,14.7292),
      baies:[fen(0,2.2,60,24),fen(0,8.6,60,24),porte(0,19.2),fen(0,26.3,48),fen(1,14.8,24,54),fen(1,21,36),fen(2,3.5,30,54),fen(2,13,60,44),porte(2,23.5,60.5),fen(3,5,48),fen(3,17,48)],
      murs:[mur(0,13,10.9,13,[],{p:2,c:[1,0],pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(11.1,13,32,13,[['libre',36,10.3]],{c:[0,1],p:1,e:5.5}),
       mur(17,0,17,13,[['libre',72,3]]),mur(24.7,0,24.7,13,[['battante',30,8.4,2]]),mur(10.6,16.46,21.5,16.46,[],{c:[0,0]}),mur(24.7,13,24.7,26,[['battante',28,.5,0],['battante',30,8,0]]),mur(24.7,19.4,32,19.4)],
      pieces:[['Cuisine et salon',5.5,13],['Entrée',20.8,6.6],['Bureau',28.2,6.6],['Salle d’eau',28.2,16.2],['Buanderie',28.2,22.5]]},
   1:{baies:[fen(0,3.5,60),fen(0,14.9,30,54),fen(0,22.5,60),fen(1,19.5,36),fen(2,5.5,60),fen(2,21.5,60),fen(3,5,36)],
      murs:[mur(0,9.4,32,9.4,[['battante',30,7.6,0],['battante',28,14.3,0],['battante',30,20.6,0]]),mur(0,16.46,32,16.46,[['pliante',36,2],['battante',30,7.6,1],['battante',30,20.9,1],['pliante',36,26.6]]),
       mur(7,9.4,7,16.46),mur(25,9.4,25,16.46),mur(12.4,0,12.4,9.4),mur(19.4,0,19.4,9.4),mur(16,16.46,16,26)],
      pieces:[['Chambre',6.4,4.9],['Salle de bain',15.9,4.9],['Chambre 2',25.5,4.9],['Garde-robe',3.7,12.9],['Corridor',16,12.9],['Garde-robe 2',28.3,12.9],['Chambre 3',8.2,21.1],['Chambre 4',23.8,21.1]]}}},
 {nom:'Deux étages et garage',dit:'32 × 26 pi sur sous-sol, garage de 14 × 24 pi sur dalle',cadre:[46,30],d:[0,3,0,1,2,1,2,3],cotes:[32,4,14,24,14,6,32,26],v:[32,4,14,24,14,6,0,0],bat:{n:2,ss:1},niveaux:{
   3:{rec:[null,null,{s:0},{s:5},null,null,null,null],esc:esc(16,18.7292)},
   0:{esc:esc(16,18.7292),
      baies:[fen(0,2.2,60,24),fen(0,8.6,60,24),porte(0,19.2),fen(0,26.3,48),porte(2,2.4,111,{t:'garage'}),fen(3,10,36,48),porte(4,2),fen(6,3.5,30,54),fen(6,13,60,44),porte(6,23.5,60.5),fen(7,5,48),fen(7,17,48)],
      murs:[mur(31.7708,4,31.7708,24,[['battante',34,8.8,0]],{p:1,e:5.5,iso:1}),mur(0,17,10.9,17,[],{p:2,c:[1,0],pt:{m:1,n:3,h:11.875,o:132,c:2}}),mur(11.1,17,32,17,[['libre',36,10.3]],{c:[0,1],p:1,e:5.5}),
       mur(17,4,17,17,[['libre',72,3]]),mur(24.7,4,24.7,17,[['battante',30,8.4,2]]),mur(10.6,20.46,21.5,20.46,[],{c:[0,0]}),mur(24.7,17,24.7,30,[['battante',28,.5,0],['battante',30,8,0]]),mur(24.7,24.6,32,24.6)],
      pieces:[['Cuisine et salon',5.5,17],['Entrée',20.8,10.6],['Buanderie',28.2,10.6],['Salle d’eau',28.2,20.8],['Garde-manger',28.2,27.1]]},
   1:{rec:[null,null,{s:0},{s:5},null,null,null,null],baies:[fen(0,3.5,60),fen(0,14.9,30,54),fen(0,22.5,60),fen(6,5.5,60),fen(6,21.5,60),fen(7,5,36)],
      murs:[mur(0,13.4,32,13.4,[['battante',30,7.6,0],['battante',28,14.3,0],['battante',30,20.6,0]]),mur(0,20.46,32,20.46,[['pliante',36,2],['battante',30,7.6,1],['battante',30,20.9,1],['pliante',36,26.6]]),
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
// Le plan d'un modèle, prêt à charger par-dessus les réglages d'usage.
function plan(m){
 const[lx,ly]=m.cadre,d=m.d||[0,1,2,3],cotes=m.cotes||[lx,ly,lx,ly],q=m.niveaux;
 return{forme:{d,l0:cotes.map(po),v:m.v.map(v=>v?po(v):null)},pig:m.pig||null,bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,...m.bat},...m.reglages,
  niveaux:[0,1,2,3].map(k=>{const N=q[k]||{};return{baies:N.baies||null,cloisons:N.murs?N.murs.map(z=>({f:[z.x0/lx,z.y0/ly,z.x1/lx,z.y1/ly],g:z.x0===z.x1?90:0,c:z.c||[1,1],e:z.e||3.5,p:z.p||0,...(z.pt?{pt:z.pt}:{}),...(z.haut?{haut:z.haut}:{}),...(z.iso?{iso:1}:{}),
    portes:z.portes.map(([t,n,a,o])=>({t,n,l:n*SORTES[t][0]+SORTES[t][1],a:po(a),...(o!=null?{o}:{})}))})):null,esc:N.esc?{...N.esc,p:[N.esc.p[0]/lx,N.esc.p[1]/ly]}:null,sens:N.sens??null,H:N.H||8,rec:N.rec||null,exi:N.exi||null,pig:N.pig||null,hauts:N.hauts||null,sansEsc:0,...(N.pieces?{pieces:N.pieces.map(([nom,x,y])=>({p:[x/lx,y/ly],nom,froid:0}))}:{})}})}}
const api={LISTE,plan};
if(typeof module!=='undefined')module.exports=api;else racine.Maisons=api;
})(globalThis);
