// Le toit plat du dernier étage : ce que le plan en garde, ce que le module en attend et en rend, et comment on le dit. Rien ici ne choisit une section, une
// membrure ni une portée : c'est au fabricant et à son ingénieur. Les mesures sont en pouces ; les longueurs et les aires que rend le module, en pieds.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
const NUMERO=589824,PORTEE=589825,NB=16,AJOUREE=1,EN_I=2;
// Ce qui se saisit, et ses bornes : le parapet, du dessus du pontage au sien (0 : aucun) ; la hauteur de la charpente ; ce qu'elle peut franchir. Le module
// prend ces bornes-là, et pas d'autres. `OFFICE` : ce que la page propose tant qu'on n'a rien choisi.
const BORNES={h:[6,120],prof:[5,60],portee:[96,720]},OFFICE={h:24,prof:16,ep:24,portee:288,t:AJOUREE},ENTRAXES=[12,16,19.2,24];
// La pente qu'un toit plat doit avoir vers ses drains, et ce que l'usage en fait : un pouce sur quatre pieds.
const PENTE=.02,SANS_LIMITE=99999;
const seizieme=v=>Math.round(v*16)/16,nombre=(v,d=0)=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d}).format(v),s_=n=>n>1?'s':'';

// Ce qu'un plan garde : rien pour un toit en pente ; sinon, seulement ce qu'on a choisi.
function lire(q){
  if(!q||typeof q!=='object')return null;const r={};
  for(const c of['h','prof','portee']){const[a,b]=BORNES[c],v=q[c];if(Number.isFinite(v)&&(v>=a&&v<=b||c==='h'&&v===0))r[c]=seizieme(v)}
  if(ENTRAXES.includes(q.ep))r.ep=q.ep;if(q.t===AJOUREE||q.t===EN_I)r.t=q.t;if(q.sens===0||q.sens===1)r.sens=q.sens;
  return r}
const mesure=(q,c)=>q?.[c]??OFFICE[c],propose=(q,c)=>q?.[c]==null;

// Les deux enregistrements qui le demandent au module, à la suite des options. `portee` : sans limite pour comparer les deux sens.
const options=(q,sens=q?.sens??0,portee=mesure(q,'portee'))=>q?[NUMERO,mesure(q,'h'),mesure(q,'prof'),mesure(q,'ep'),sens,PORTEE,portee,mesure(q,'t'),0,0]:[];

// Ce que rend `c_toit_plat` : ses seize mesures, puis les poutrelles et les appuis à prévoir, [place en travers, départ, arrivée]. Les cotes se comptent du
// plancher du dernier étage.
function resultat(v,[a,b]){
  const c=['pontage','membrane','couronnement','releve','adosse','dedans','parapet','plaque','dessus','pont','cime','portee','prof','entraxe','sens','permise'],t=Array.from({length:a+b},(_,i)=>Array.from(v.slice(NB+i*3,NB+i*3+3)));
  return{...Object.fromEntries(c.map((n,i)=>[n,v[i]])),poutrelles:t.slice(0,a).map(q=>[...q,null]),appuis:t.slice(a)}}

// Les options sans lui : ce que seraient les autres toits à sa place. `n` : ce qu'elles ont avant leurs enregistrements.
const sans=(o,n)=>Array.from(o).filter((_,i,L)=>i<n||![NUMERO,PORTEE].includes(L[i-(i-n)%5]));
// Le sens de `a` vaut-il mieux que celui de `b` ? Un sens qui demande au plus la moitié des appuis à ajouter de l'autre l'emporte, surtout s'il n'en demande
// aucun. Sinon, comme pour un plancher, les plus courtes portées, dès qu'elles le sont d'un dixième. À mérite égal, celui du plancher de l'étage, dont
// les murs se suivent d'un niveau à l'autre : `suit` dit si c'est celui de `a`, et rien sur une dalle ; là, le moins d'appuis.
function mieux(a,b,suit){const m=q=>q.appuis.length*q.entraxe,[A,B]=[m(a),m(b)],[p,q]=[a.portee,b.portee];
  return 2*Math.min(A,B)<=Math.max(A,B)&&A!==B?A<B:Math.abs(p-q)>.1*Math.min(p,q)?p<q:suit??(Math.abs(A-B)>1?A<B:p<q-.5)}

// ── Ce qu'on en dit ──
const po=v=>D.pouces(seizieme(v)),long=v=>D.pieds(seizieme(v)),entraxe=q=>`${nombre(mesure(q,'ep'),1)} po`;
// Sa charpente, au singulier et au pluriel : ce que le fabricant appelle une ferme à membrures parallèles, ou une poutrelle en I.
const nom=(q,n=1)=>mesure(q,'t')===EN_I?`Poutrelle${s_(n)} en I`:`Ferme${s_(n)} à membrures parallèles`,
  nomme=(q,n=1)=>`${nom(q,n)} de ${po(mesure(q,'prof'))}`,
  ditParapet=q=>mesure(q,'h')?`parapet de ${po(mesure(q,'h'))} au-dessus du pontage`:'aucun parapet, une bordure de métal';
// Ce qu'il y a de la plus basse membrure au dessus du parapet, à l'aplomb du mur.
const decrire=(q,R)=>`${nombre(R.poutrelles.length)} ${nom(q,2).replace(/^./,c=>c.toLowerCase())} aux ${entraxe(q)}, la plus longue de ${long(R.portee)}. Du plancher du dernier étage : ${long(R.plaque)} au dessous de la charpente, ${long(R.pont)} au dessus du pontage${R.parapet?`, ${long(R.cime)} au dessus du parapet`:''}.`;
const compter=(q,R)=>`${nombre(R.poutrelles.length)} ${nom(q,2).replace(/^./,c=>c.toLowerCase())} de ${po(R.prof)}, aux ${entraxe(q)}. La plus longue : ${long(R.portee)}.`;
const resumer=q=>`Toit plat : ${nomme(q,2).replace(/^./,c=>c.toLowerCase())} aux ${entraxe(q)}, ${ditParapet(q)}.`,
  composer=q=>`${nomme(q,2)} aux ${entraxe(q)}, membrures à titre d’exemple, pontage de 5/8 po et membrane. Charpente de niveau : 2 % de pente au moins vers les drains, par un isolant en pente ou des cales. ${mesure(q,'h')?`Parapet de ${po(mesure(q,'h'))}, membrane relevée au dedans, couronnement de métal`:'Aucun parapet : une bordure de métal'}.`;
// Ce que la commande ne peut pas compter, et ce qu'elle dit de l'isolant.
const RESTE=[['Isolant en pente ou cales, sous la membrane du toit plat','2 % au moins vers les drains (9.26.3.1.) ; épaisseur selon leur place'],['Drains du toit plat, trop-pleins et descentes','nombre, place et grandeur à confirmer avec le plombier (9.26.18.1.)'],['Ventilation du toit plat','si l’isolant est sous le pontage : 1/150 de la surface isolée (9.19.1.2.)']],
  NOTE_ISOLANT='sur le pontage ou sous lui, entre les membrures : place et épaisseur à confirmer, comme celles du pare-vapeur, du côté chaud';
const NOTE_PENTE='La charpente est de niveau : la pente vers les drains, de 2 % au moins (1 : 50), se fait avec un isolant en pente ou des cales (9.26.3.1.).';
// Ce que le plan ne fait pas, dit sous les réglages.
const aPrevoir=q=>['Pente de 2 % au moins (1 : 50) vers les drains (9.26.3.1.) : la charpente est de niveau, et ni l’isolant en pente, ni les cales ne sont comptés.','Drains et trop-pleins : à placer avec le plombier.',...(mesure(q,'h')?['Neige : elle s’accumule contre le parapet. À remettre au fabricant, avec sa hauteur.']:[]),
  'Membrane, relevés et solins : à commander à part, chez le couvreur. La commande en donne les mesures.','Hauteur, entraxe, portée, membrures et attaches : à confirmer par le fabricant de la charpente et son ingénieur.'];
// Ce que le plan garde sans le bâtir, tant que le toit est plat : des lucarnes, une pièce dans le toit, deux pentes ou une mansarde, un plafond en pente.
function attente({lucarnes=0,grenier,pentes,plafond}){
  const L=[...(lucarnes?[lucarnes>1?`les ${lucarnes} lucarnes`:'la lucarne']:[]),...(grenier?['la pièce dans le toit']:[]),...(pentes?[pentes.f>1?'la mansarde':'les deux pentes']:[]),...(plafond?['le plafond en pente']:[])],n=L.length>1||/^les/.test(L[0]),p=n?'les':(L[0]||'').slice(0,2);
  return L.length?`Sous un toit plat, ${L.length>1?L.slice(0,-1).join(', ')+' et '+L.at(-1):L[0]} ne se ${n?'bâtissent':'bâtit'} pas et ne se ${n?'comptent':'compte'} pas. Le plan ${p} garde, et un toit en pente ${p} ramène.`:''}
// Ce que la pente demande d'épaisseur, sur la distance qui sépare un drain du bord le plus loin.
const monte=d=>d*PENTE;

// Une feuille de 5/8 po couchée à la hauteur `z` est de son pontage ; celles d'un toit bas montent avec lui. `haut`, `bas` : les bords de sa boîte.
const auPontage=(haut,bas,z)=>Math.abs(haut-z)<.1&&haut-bas<.75;

// ── Les panneaux du parapet ── Deux faces, en bandes de sa hauteur tirées de feuilles de 4 × 8 : le trait de scie se perd dans le jeu sous le couronnement. Un
// parapet plus haut qu'une feuille n'est large se couvre de feuilles debout. `l` : la longueur des deux faces, en pieds. Rend le nombre de feuilles et ce qu'on en tire.
function feuilles(l,h){
  if(!(l>.05)||!h)return{n:0,bandes:0};const bandes=Math.floor(48.02/h);
  return bandes?{n:Math.ceil(l/8/bandes-.001),bandes}:{n:Math.ceil(l/4-.001)*Math.ceil(h/96-.001),bandes:0}}
const ditBandes=({bandes},h)=>bandes>1?`${bandes} bandes de ${po(h)} par feuille`:bandes?'une bande par feuille, le reste à réemployer':'posées debout';

const api={NUMERO,PORTEE,NB,AJOUREE,EN_I,BORNES,OFFICE,ENTRAXES,PENTE,SANS_LIMITE,lire,mesure,propose,options,resultat,sans,mieux,compter,po,long,entraxe,nom,nomme,ditParapet,decrire,resumer,composer,RESTE,NOTE_ISOLANT,NOTE_PENTE,aPrevoir,attente,monte,auPontage,feuilles,ditBandes};
if(typeof module!=='undefined')module.exports=api;else racine.ToitPlat=api;
})(typeof window!=='undefined'?window:globalThis);
