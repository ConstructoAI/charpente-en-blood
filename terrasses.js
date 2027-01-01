// Les terrasses, galeries et balcons de bois traité : ce qu'un plan en garde, ce que la page propose pour le reste, et les nombres échangés avec le
// module. En pouces. Un point d'une terrasse se donne par `s`, le long du mur depuis son coin gauche vu du dehors, et `d`, du mur vers le dehors.
(function(racine){
'use strict';
const nb=Number.isFinite,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),MAX=16,PREMIERE=0xffff0300;
const SOLIVES=[[5.5,'2 × 6'],[7.25,'2 × 8'],[9.25,'2 × 10'],[11.25,'2 × 12']],nomSolive=h=>SOLIVES.find(s=>Math.abs(s[0]-h)<.01)?.[1]||'2 × ?';
// Ce qui se saisit. `m` : la lettre du mur, au rez-de-chaussée ; `a` : du coin gauche ; `l` et `p` : largeur et profondeur. Le reste ne s'enregistre que si on l'a
// choisi : `bas`, du plancher au platelage ; `esc`, l'escalier (0 aucun, 1 devant, 2 à gauche, 3 à droite), `le` sa largeur, `pe` sa place ; `g`, le garde-corps
// (0 aucun) ; `s`, la hauteur des solives, `e` leur entraxe ; `o`, l'écart des appuis ; `ap`, des piliers de béton ; `au`, autoportante ; `pl`, platelage composite.
const BORNES={a:[-480,4000],l:[24,1440],p:[24,480],bas:[0,120],le:[20,480],pe:[0,1440],o:[36,240]},CHOIX={esc:[0,1,2,3],g:[0,36,42],s:SOLIVES.map(s=>s[0]),e:[12,16,24],ap:[1],au:[1],pl:[1]};
function lire(q){
  if(!Number.isInteger(q?.m)||q.m<0||![q.a,q.l,q.p].every(nb))return null;const r={m:q.m};
  for(const c in BORNES)if(nb(q[c]))r[c]=borne(q[c],...BORNES[c]);for(const c in CHOIX)if(CHOIX[c].includes(q[c]))r[c]=q[c];return r}
// Une mesure tapée au clavier. Hors des bornes, rien ne change : rend alors faux.
function saisir(q,c,v){const[a,b]=BORNES[c];if(!(v>=a&&v<=b))return false;q[c]=v;return true}

// Les cinq enregistrements d'une terrasse dans les réglages du module ; `mur` : le numéro complet de son mur.
const nombres=(rang,mur,v)=>{const l=[mur,v.a,v.l,v.p,v.bas,v.hs,v.ep,v.portee,v.pf,v.hp,v.plis,v.ecart,v.appui,v.seule,v.garde,v.esc,v.place,v.large,0,0];return[0,1,2,3,4].flatMap(r=>[131072+16*rang+r,...l.slice(r*4,r*4+4)])};
// Ce que le module rend : soixante-douze nombres par terrasse, puis quatorze par élément, rangés par sorte dans `E`.
const NOMS='rang longueur signes batie mur ox oy ux uy a b prof dessus sol haut bas zb hauteur mode aire simples doubles rangs jeu refendue refendus planches appuis garde barreaux jour poteaux portee ecart debord attache pilier seule dalle fond'.split(' '),
 ESC='cote place large n r g prof limons marches limon avance garde rampe'.split(' ');
const LAMBOURDE=1,RIVE=2,SOLIVE=3,POUTRE=4,APPUI=5,GARDE=6,ENTRETOISE=7,NEZ=8;
function lireModule(v){
  const r=[];for(let i=0;i+72<=v.length&&v[i+1]>=72;i+=v[i+1]){const t=v.subarray(i,i+v[i+1]),q=Object.fromEntries(NOMS.map((n,j)=>[n,t[j]])),E={};
    for(let j=72;j+14<=t.length;j+=14){const[sorte,s0,d0,s1,d1,x0,y0,x1,y1,z0,z1,longueur,n,m]=t.subarray(j,j+14);(E[sorte]||=[]).push({s0,d0,s1,d1,x0,y0,x1,y1,z0,z1,longueur,n,m})}
    const deux=(a,n)=>Array.from({length:n},(_,j)=>[t[a+j*2],t[a+j*2+1]]);
    r.push({...q,E,coins:deux(40,4),utile:[t[48],t[49]],hgarde:t[50],esc:t[51]?{...Object.fromEntries(ESC.map((n,j)=>[n,t[51+j]])),coins:deux(64,4)}:null})}
  return r}
const S={donnees:1,depasse:2,bas:4,sansDebord:8,longDebord:16,lambourde:32,maison:64,toit:128,voisine:256,baie:512,dessous:1024,sansPorte:2048,sansGarde:4096,gardeBas:8192,escalier:16384,marches:32768,giron:65536,volee:131072,etroit:262144,poutre:524288};

// Un garde-corps est exigé à plus de 600 mm du sol (9.8.8.1. 1)) ; 900 mm de haut suffisent jusqu'à 1 800 mm du sol (9.8.8.3.).
const EXIGE=600/25.4,MOYEN=1800/25.4,gardeDe=h=>h<=EXIGE?0:h<=MOYEN?36:42;
// Tous les nombres d'une terrasse : ce qui est saisi et, pour le reste, ce que la page propose. `essai(v)` rend ce que le module en ferait ; `portee(h, e)`, la portée
// que le Code permet à des solives de cette hauteur ; `etage` : elle est à un étage.
// Les solives : des 2 × 8 ou des 2 × 10 d'une seule portée ; au-delà, une ligne de poutre de plus. Près du sol, la poutre passe dans le plan des solives, puis
// les solives descendent à 2 × 6.
function regler(q,{essai,portee,etage}){
  const e=q.e||16,bout=Math.min(12,Math.floor(q.p/5)),h=q.s||(portee(7.25,e)>=q.p-bout?7.25:9.25),v={a:q.a,l:q.l,p:q.p,bas:q.bas??1.5,ep:e,ecart:q.o||96,appui:q.ap?1:0,seule:q.au?1:0,garde:0,esc:0,place:0,large:q.le||42},
   essais=[[h,bout,9.25],...(q.s?[h]:[h,7.25,5.5]).filter((w,i,l)=>l.indexOf(w)===i).map(w=>[w,0,w])];let r;
  for(const[hs,pf,hp]of essais){const p=borne(portee(hs,e),24,480),n=Math.max(1,Math.ceil((q.p-pf)/p-1e-4)),porte=n>1?(q.p-pf)/n:(q.p-pf)/2+pf;Object.assign(v,{hs,pf,hp,portee:p,plis:porte*v.ecart>6912?3:2});r=essai(v);if(!r?.batie||!(r.signes&(S.bas|S.sansDebord)))break}
  if(!r?.batie)return v;
  v.garde=q.g??gardeDe(r.hauteur);v.esc=q.esc??(!etage&&r.hauteur>8.01?1:0);
  // L'escalier se met au milieu de la place libre de son bord, à moins d'une place saisie.
  if(v.esc){v.place=q.pe??0;if(q.pe==null){const[a,b]=essai(v).utile;v.place=Math.max(a,Math.round(((a+b-v.large)/2)*2)/2)}}
  return v}

// Ce que les signes du module veulent dire. `g` : 2, à corriger ; 1, à vérifier. `po`, `pi` : écrire une mesure ; `etage` : elle est à un étage.
function avis(T,{po,pi}){
  const r=[],o=k=>(T.signes&S[k])!==0,dire=(g,t,a='')=>r.push({g,t,a}),nom=T.nom==='Balcon'?'Ce balcon':'Cette terrasse',E=T.nom==='Balcon'?'il':'elle',e=T.nom==='Balcon'?'':'e';
  if(T.perdue){dire(2,`${nom} est sur un mur ${T.perdue==='existant'?'existant':'qui n’existe plus à ce niveau'} : ${E} n’est ni bâti${e} ni compté${e}.`);return r}
  if(!T.batie){dire(2,`${nom} ne se bâtit pas avec ces mesures : ${E} n’est pas compté${e}.`);return r}
  if(o('maison'))dire(2,`${nom} croise un mur de la maison ou le bâtiment existant.`);
  if(o('toit'))dire(2,`${nom} passe dans un toit.`);
  if(o('voisine'))dire(2,`${nom} en croise un${e} autre.`);
  if(o('bas'))dire(2,'Trop près du sol : ses solives ou sa poutre y entrent. Montez le platelage, ou prenez des solives moins hautes.');
  if(o('baie'))dire(2,'Sa charpente passe devant une porte ou une fenêtre : baissez le platelage, ou changez-la de place.');
  if(o('dessous'))dire(1,'Une fenêtre du sous-sol se trouve dessous : elle y perd son jour, et sa sortie de secours.');
  if(o('sansPorte'))dire(1,'Aucune porte de ce niveau n’y donne.');
  if(o('depasse'))dire(1,`${nom} dépasse un bout de son mur.`);
  if(o('sansGarde'))dire(2,`Le platelage est à ${pi(T.hauteur)} du sol : au-delà de 600 mm, il faut un garde-corps.`,'9.8.8.1.');
  if(o('gardeBas'))dire(2,'Garde-corps trop bas : 42 po (1 070 mm), ou 36 po (900 mm) pour un seul logement si le platelage est à 1 800 mm du sol au plus.','9.8.8.3.');
  if(o('escalier'))dire(2,'L’escalier ne tient pas à cet endroit : il n’est ni bâti ni compté. Changez-le de bord, de place ou de largeur.');
  if(o('marches')&&T.esc)dire(1,T.esc.n>1?`Ses contremarches font ${po(T.esc.r)} : le Code demande de 125 à 200 mm.`:`Une seule contremarche de ${po(T.esc.r)}.`,'9.8.4.1.');
  if(o('volee'))dire(2,'Son escalier monte plus de 3,7 m d’une volée : il lui faut un palier, que ce plan ne dessine pas.','9.8.3.3.');
  if(o('etroit'))dire(2,'Un escalier extérieur a au moins 860 mm (34 po) de large.','9.8.2.1.');
  if(o('lambourde')&&!T.seule)dire(2,'La lambourde n’a pas 5 po de rive de plancher ou de béton derrière elle : changez la hauteur du platelage, ou choisissez « Autoportante ».');
  return r}

const api={MAX,PREMIERE,SOLIVES,nomSolive,BORNES,lire,saisir,nombres,lireModule,SIGNES:S,EXIGE,gardeDe,regler,avis,LAMBOURDE,RIVE,SOLIVE,POUTRE,APPUI,GARDE,ENTRETOISE,NEZ};
if(typeof module!=='undefined')module.exports=api;else racine.Terrasses=api;
})(typeof window!=='undefined'?window:globalThis);
