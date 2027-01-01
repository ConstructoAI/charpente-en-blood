// La descente des charges concentrées : où chacune naît, ce qui la reçoit à chaque niveau, et où elle finit. Le module suit leur chemin ; ici, des nombres
// et des mots seulement, en pouces. Aucune charge n'est calculée : ce qui sort des tableaux du Code se dit « à faire calculer ».
(function(racine){
'use strict';
const Normes=typeof module!=='undefined'?require('./normes.js'):racine.Normes;
// D'où vient une charge, puis ce qui la reçoit.
const COLONNE=0,BOUT=1,FERME=2,JAMBAGE=3,OFFICE=4,RIEN=0,POTEAUX=1,APLOMB=2,POUTRE=3,FONDATION=4,SEMELLE=5,OUVERTURE=6,NB=10;
const NOMBRES=['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix'],nombre=n=>NOMBRES[n]||String(n);

// Les enregistrements du module, dix nombres chacun : une charge par numéro, avec ses étapes du haut vers le bas.
function lire(v,n){const r=[];
  for(let i=0;i<n;i++){const[no,k,x,y,origine,de,recu,par,poteaux,planchers]=v.slice(i*NB,(i+1)*NB),e={k,x,y,recu,par,poteaux,planchers};
    if(r.at(-1)?.no===no)r.at(-1).etapes.push(e);else r.push({no,origine,de,etapes:[e]})}
  return r}
const fin=c=>c.etapes.at(-1);
// 2 : rien ne la porte jusqu'au sol ; 1 : elle tombe sur une poutre, entre ses appuis, ou son appui reste à tracer ; 0 : elle descend jusqu'au sol.
const grave=(c,e)=>e.recu===OUVERTURE||e.recu===RIEN&&c.origine!==OFFICE?2:e.recu===POUTRE||e.recu===RIEN?1:0,gravite=c=>grave(c,fin(c));
// Le niveau d'où la charge arrive à l'étape `i` : celui de sa poutre, pour la première étape d'une colonne.
const avant=(c,i)=>i?c.etapes[i-1].k:c.origine===COLONNE?Math.floor(c.de/256):c.etapes[0].k;
// Les charges qui traversent le plancher du niveau `k` : on y met des blocs debout, de la hauteur des poutrelles.
const blocs=(L,k)=>L.flatMap(c=>c.etapes.flatMap((e,i)=>avant(c,i)===k&&e.k!==k&&e.recu!==RIEN?[{c,x:e.x,y:e.y}]:[]));
// Ce qui se marque sur le plan d'un niveau, un seul repère par endroit : des poteaux dans un mur, une semelle sous la dalle, ou un manque. Une colonne
// s'y voit déjà avec sa poutre.
function reperes(L,k){const r=[];
  for(const c of L)for(const e of c.etapes){if(e.k!==k||e.recu===APLOMB)continue;
    const d=r.find(q=>Math.hypot(q.x-e.x,q.y-e.y)<6),g=grave(c,e);
    if(!d)r.push({x:e.x,y:e.y,g,semelle:e.recu===SEMELLE,C:[c]});else{d.g=Math.max(d.g,g);d.semelle||=e.recu===SEMELLE;if(!d.C.includes(c))d.C.push(c)}}
  return r}

// La semelle carrée d'un poteau, sur un sol ordinaire : son côté, au multiple de 2 po, et son épaisseur, au moins égale à ce qui dépasse de la colonne
// (9.15.3.4., 9.15.3.7. et 9.15.3.8.). `ecart` : la plus grande distance d'axe en axe jusqu'à l'appui voisin. null quand elle se calcule.
function semelle({planchers,ecart,solives=0,fut=3}){
  const a=ecart>0?Normes.semelle({planchers,ecart,solives}):0;if(!a)return null;
  const c=Math.ceil(Math.sqrt(a)/.0254/2-.001)*2;return{c,ep:Math.max(4,Math.ceil((c-fut)/4-.001)*2)}}
// La plus grande distance d'une colonne à l'appui voisin, le long de sa ligne. `S` : les appuis, mesurés le long de la poutre.
function ecartAux(s,S){const g=Math.max(-1e9,...S.filter(v=>v<s-1)),d=Math.min(1e9,...S.filter(v=>v>s+1));return Math.max(g>-1e8?s-g:0,d<1e8?d-s:0)}
// Les semelles isolées d'un plan, une par endroit. `voisins(c, e)` rend la place de la colonne et celles des appuis de sa poutre ; `solives(c, e)`, la longueur
// de solives qu'elle supporte. Un mur porteur a plutôt sa semelle filante : on ne la donne pas ici.
function semelles(L,voisins,solives){const r=[];
  for(const c of L){const e=fin(c);if(e.recu!==SEMELLE||c.etapes.at(-2)?.recu===POTEAUX)continue;
    const V=voisins(c,e),ecart=V?ecartAux(V[0],V[1]):0,l=solives(c,e),d=r.find(q=>Math.hypot(q.x-e.x,q.y-e.y)<6);
    if(d){d.C.push(c);d.planchers=Math.max(d.planchers,e.planchers);d.ecart=Math.max(d.ecart,ecart);d.solives=Math.max(d.solives,l)}else r.push({x:e.x,y:e.y,k:e.k,C:[c],planchers:e.planchers,ecart,solives:l})}
  return r.map(q=>({...q,...semelle(q)}))}

// Les mots. `M` nomme ce qui est au plan : `chose(no, k)`, « le mur porteur 4 », « la poutre 6 » ou « le mur de béton A », suivi de son niveau s'il n'est pas
// `k` ; `bout(no, x, y)`, « gauche » ; `ferme(x, y, k)`, le repère ; `ouverture(no, x, y)`, « gauche de l’ouverture de 7 pi » ; `appui(k)`, « du plancher du
// rez-de-chaussée » ; `semelle(e)`, ses mesures, ou rien ; `sol(k)`, ce qui porte les murs quand aucun numéro ne le dit.
const du=t=>t.replace(/^le /,'du ').replace(/^la /,'de la ');
function origine(c,M,k){const e=c.etapes[0];
  if(c.origine===COLONNE)return`Colonne ${du(M.chose(c.de,k))}`;if(c.origine===BOUT)return`Bout ${M.bout(c.de,e.x,e.y)} ${du(M.chose(c.de,k))}`;
  if(c.origine===FERME)return`Bout de la ferme maîtresse ${M.ferme(e.x,e.y,e.k)}`.trim();if(c.origine===JAMBAGE)return`Côté ${M.ouverture(c.de,e.x,e.y)} ${du(M.chose(c.de,k))}`;
  return`${e.recu===SEMELLE?'Colonne':'Bout'} de la poutre d’appui ${M.appui(e.k)}`}
// `k` : le niveau dont on parle déjà, qu'il est inutile de répéter.
function recu(c,i,M,k){const e=c.etapes[i],p=e.poteaux;
  if(e.recu===POTEAUX)return`${p>1?`${nombre(p)} poteaux serrés`:'des poteaux à prévoir'} dans ${M.chose(e.par,k)}`;
  if(e.recu===APLOMB)return e.par>=0?`la colonne ${du(M.chose(e.par,k))}`:'la colonne du dessous';
  if(e.recu===POUTRE)return`${e.par>=0?M.chose(e.par,k):'la poutre du dessous'}, entre deux appuis ; à faire calculer`;
  if(e.recu===FONDATION)return e.par>=0?M.chose(e.par,k):M.sol(e.k);
  if(e.recu===SEMELLE)return c.etapes[i-1]?.recu===POTEAUX?'la semelle du mur':M.semelle(e)||'une semelle à faire calculer';
  // Une poutre dessinée dans un mur du contour, ou une de ses colonnes dans une ouverture.
  if(e.recu===OUVERTURE&&c.origine===COLONNE&&e.k===Math.floor(c.de/256))return`dans ${M.chose(e.par,k)}, ou dans une de ses ouvertures ; déplacez la poutre`;
  if(e.recu===OUVERTURE)return`le dessus d’une ouverture ${du(M.chose(e.par,k))} ; déplacez l’ouverture, ou faites calculer son linteau`;
  return c.origine===OFFICE?'rien encore ; il faut dessous un mur porteur ou une poutre sur colonnes':'rien dessous ; il faut un mur porteur, une poutre ou un poteau'}
// Le chemin d'une charge, en mots : ce qui la reçoit, du haut vers le bas, et les blocs de chaque plancher qu'elle traverse.
const chemin=(c,M)=>c.etapes.flatMap((e,i)=>{const k=avant(c,i);return[...(k!==e.k&&e.recu!==RIEN?['des blocs debout dans le plancher']:[]),recu(c,i,M,k)]});
// Toutes les charges, celles qui ont la même origine et le même chemin sur une seule ligne, les plus graves d'abord.
function dire(L,M){const r=new Map();
  for(const c of L){const de=origine(c,M),vers=chemin(c,M),cle=de+'|'+vers.join('|'),q=r.get(cle);if(q){q.n++;q.C.push(c)}else r.set(cle,{de,vers,g:gravite(c),n:1,C:[c]})}
  return[...r.values()].sort((a,b)=>b.g-a.g)}
// Ce qui la reçoit sur le plan d'un niveau : les mots d'un repère touché.
const ici=(c,k,M)=>c.etapes.flatMap((e,i)=>e.k===k&&e.recu!==APLOMB?[recu(c,i,M,k)]:[]).join(', puis ');
const bilan=L=>{const n=g=>L.filter(c=>gravite(c)===g).length,a=n(2),b=n(1);return!L.length?'':a||b?[a&&`${a} sans appui`,b&&`${b} à confirmer`].filter(Boolean).join(', '):`${L.length} suivie${L.length>1?'s':''} jusqu’au sol`};

const api={NB,COLONNE,BOUT,FERME,JAMBAGE,OFFICE,RIEN,POTEAUX,APLOMB,POUTRE,FONDATION,SEMELLE,OUVERTURE,lire,fin,gravite,blocs,reperes,semelle,semelles,ecartAux,origine,chemin,dire,ici,bilan};
if(typeof module!=='undefined')module.exports=api;else racine.Charges=api;
})(typeof window!=='undefined'?window:globalThis);
