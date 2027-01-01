// Les murs préfabriqués : ce que devient un mur coupé en sections. Le moteur choisit les joints ; ici, chaque section reçoit son nom, ses pièces, ses
// ouvertures, sa hauteur et son poids. Rien que des calculs, pour pouvoir les vérifier à part.
(function(racine){
'use strict';
// Ce qui entre dans le camion, en pouces, tant qu'on n'a rien dit d'autre : 20 pi de long, 16 pi de haut.
const LONG=240,HAUT=192,BORNES={long:[96,720],haut:[96,240]};
// Une pièce vue de face : [genre, départ, arrivée, pied, tête, creux, longueur de coupe, pied et tête au bout droit].
const LISSE=1,LINTEAU=5,SABLIERE=7,COMPOSITE=28,EP=1.5;
const en=(q,s,i,j)=>q[i]+(q[j]-q[i])*(q[2]-q[1]>.01?(s-q[1])/(q[2]-q[1]):0),milieu=q=>(q[1]+q[2])/2;
// Le rang du haut de la sablière : ce qui repose sur une autre sablière. Il passe par-dessus les joints, et se pose une fois les sections debout.
function dessus(pieces){const S=pieces.filter(q=>q[0]===SABLIERE);return new Set(S.filter(q=>{const m=milieu(q);return S.some(p=>p!==q&&p[1]<=m+.01&&p[2]>=m-.01&&Math.abs(en(p,m,4,8)-en(q,m,3,7))<.35)}))}
// Un pignon en poteaux : ce qui repose sur le rang du haut. Il se monte au chantier une fois ce rang posé, et ne part donc avec aucune section.
function pignon(pieces,H=dessus(pieces)){const h=[...H];return new Set(pieces.filter(q=>{const m=milieu(q);return!H.has(q)&&h.some(s=>s[1]<=m&&s[2]>=m&&Math.min(q[3],q[7])>en(s,m,4,8)-.1)}))}
// Le nom d'une section : A1, A2 pour un mur du contour, 3a, 3b pour un mur intérieur ; un mur d'un seul tenant garde le sien.
const nommer=(nom,interieur,i,n)=>n<2?nom:interieur?nom+(i<26?String.fromCharCode(97+i):'z'+(i-24)):nom+(i+1);

// ── Le poids ── Épinette-pin-sapin sec, 450 kg/m³ ; poutre composite, 660 kg/m³ ; panneau OSB de 7/16 po, 650 kg/m³. En livres.
const LB=.0254**3*2.20462,BOIS=450*LB,LVL=660*LB,OSB=650*LB*.4375;
// `w` : la largeur réelle des poteaux, 3,5 ou 5,5 po. Un linteau de chant est un 2 × 10.
function poidsDe(q,w){const g=q[0],l=q[6];return g===COMPOSITE?LVL*3.5*(q[4]-q[3])*l:BOIS*EP*(g===LINTEAU&&q[4]-q[3]>5?9.25:g===16?3.5:w)*l}
// Arrondi vers le haut, pour choisir de quoi lever : aux 5 lb, puis aux 10 lb à partir de 200.
const arrondi=p=>{const k=p<200?5:10;return Math.ceil(p/k-.001)*k};

// Un mur et ses joints. `pieces` : celles de son élévation ; `panneaux` : [départ, arrivée, surface en po², pied, tête] ; `ouvertures` : {a, l, …}. Les sections vont de
// gauche à droite, vues comme le mur ; leurs pièces et leurs ouvertures se mesurent de leur bout gauche, et `coin` garde la place d'une ouverture sur le mur. `haute` : les pièces du rang du haut ;
// `pignon` : celles qui reposent dessus.
function decouper({nom,interieur=false,pieces,panneaux=[],joints=[],ouvertures=[],large=5.5}){
  const H=dessus(pieces),G=pignon(pieces,H),P=pieces.filter(q=>!H.has(q)&&!G.has(q));if(!P.length)return{sections:[],haute:[],pignon:[]};
  const g=Math.min(...P.map(q=>q[1])),d=Math.max(...P.map(q=>q[2])),B=[g,...[...joints].sort((a,b)=>a-b).filter(s=>s>g+1&&s<d-1),d],n=B.length-1;
  const sections=B.slice(1).map((a,i)=>{const de=B[i],ici=s=>(i===0||s>=de)&&(i===n-1||s<a),l=P.filter(q=>ici(milieu(q))).map(q=>{const r=Array.from(q);r[1]-=de;r[2]-=de;return r}),
    osb=panneaux.filter(o=>ici((o[0]+o[1])/2)),pied=Math.min(0,...l.map(q=>Math.min(q[3],q[7]))),tete=Math.max(...l.flatMap(q=>[q[4],q[8]]));
    return{nom:nommer(nom,interieur,i,n),i,n,de,a,long:a-de,haut:tete-pied,pieces:l,ouvertures:ouvertures.filter(o=>ici(o.a+o.l/2)).map(o=>({...o,coin:o.a,a:o.a-de})),
      poids:arrondi(l.reduce((s,q)=>s+poidsDe(q,large),0)+osb.reduce((s,o)=>s+OSB*o[2],0)),
      // Ce dont les panneaux dépassent le bois, à gauche, à droite, au bas et en haut : ils couvrent le bout du mur voisin et le bord du plancher.
      deborde:osb.length?[de-Math.min(...osb.map(o=>o[0])),Math.max(...osb.map(o=>o[1]))-a,pied-Math.min(...osb.map(o=>o[3]??pied)),Math.max(...osb.map(o=>o[4]??tete))-tete].map(v=>Math.max(0,v)):[0,0,0,0]}});
  return{sections,haute:[...H],pignon:[...G]}}

// ── Les joints ──
// Ce qu'une ouverture prend de chaque côté : ses poteaux de huisserie et son poteau extérieur ; un de plus au-delà de 3 m, dans un mur porteur.
const jambage=(l,porteur)=>porteur&&l>118.11?3*EP:2*EP;
// Là où une poutre entre dans un mur, ses poteaux d'appui s'arrêtent sous elle : aucun joint n'y tient. Quand elle interrompt la sablière, il s'en tient
// à un entraxe (9.23.11.4. 1)). Rend les bouts de mur défendus, [de, à].
function poches(pieces,entraxe=16){
  const S=pieces.filter(q=>q[0]===SABLIERE),l=[];
  for(const q of pieces){if(q[0]!==2||q[3]>2)continue;const m=milieu(q),sur=S.filter(p=>p[1]<=m&&p[2]>=m),coupee=!sur.length;if(!coupee&&Math.min(...sur.map(p=>en(p,m,3,7)))-en(q,m,4,8)<1)continue;
    const loin=coupee?entraxe:EP,a=Math.min(q[1],coupee?Math.max(-1e9,...S.map(p=>p[2]).filter(v=>v<=m)):1e9)-loin,b=Math.max(q[2],coupee?Math.min(1e9,...S.map(p=>p[1]).filter(v=>v>=m)):-1e9)+loin,u=l.find(o=>a<o[1]&&b>o[0]);if(u){u[0]=Math.min(u[0],a);u[1]=Math.max(u[1],b)}else l.push([a,b])}
  return l}
// Vrai si l'on peut couper à `s` un mur de `L` pouces, dont la charpente va de `g` à `d` : à 2 pi des bouts, hors des ouvertures et de leurs poteaux, et
// loin des poutres qui y entrent.
const possible=(s,{g,d,L,ouvertures=[],porteur=true,poches=[]})=>!poches.some(([a,b])=>s>a+.01&&s<b-.01)&&s>=Math.max(g,0)+24-.01&&s<=Math.min(d,L)-24+.01&&!ouvertures.some(o=>s+EP>o.a-jambage(o.l,porteur)+.01&&s-EP<o.a+o.l+jambage(o.l,porteur)-.01);
// Où un joint se cale quand on le tire : les poteaux courants, le bord des ouvertures et des poutres. Les autres joints gardent leurs 2 pi.
function places(mur,entraxe,autres=[]){const l=[];for(let s=entraxe;s<mur.d;s+=entraxe)l.push(s);for(const o of mur.ouvertures||[]){const j=jambage(o.l,mur.porteur??true)+EP;l.push(o.a-j,o.a+o.l+j)}for(const[a,b]of mur.poches||[])l.push(a,b);return[...new Set(l)].filter(s=>possible(s,mur)&&autres.every(a=>Math.abs(a-s)>=24-.01)).sort((a,b)=>a-b)}
const proche=(l,s)=>l.length?l.reduce((m,v)=>Math.abs(v-s)<Math.abs(m-s)?v:m):null;
// Ce qui ne va pas dans une section : trop longue, trop haute pour le camion, ou trop haute une fois comptés les panneaux qui dépassent le bois.
const defauts=(s,{long=LONG,haut=HAUT}={})=>[...(s.long>long+.05?['long']:[]),...(s.haut>haut+.05?['haut']:s.haut+(s.deborde?.[2]||0)+(s.deborde?.[3]||0)>haut+.05?['panneaux']:[])];

const api={LONG,HAUT,BORNES,dessus,pignon,nommer,poidsDe,arrondi,decouper,jambage,poches,possible,places,proche,defauts};
if(typeof module!=='undefined')module.exports=api;else racine.Sections=api;
})(typeof window!=='undefined'?window:globalThis);
