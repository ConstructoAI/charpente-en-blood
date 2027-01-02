// Les pentes d'un toit à deux versants entre deux pignons, quand elles ne sont pas pareilles : ce que le plan en garde, ce que le module en attend et
// en rend, et comment on le dit. Rien ici ne choisit une membrure, une portée ni une attache : c'est au fabricant des fermes et à son ingénieur. Les
// mesures sont en pouces, les pentes en pouces par pied.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
const DEUX=1,NUMERO=655360,NB=32;
const FORMES=['égales','deux pentes'];
// Ce qui se règle : la pente de l'autre versant.
const BORNES=[3,12];
const nb=Number.isFinite,seizieme=v=>Math.round(v*16)/16;

// Ce qu'un plan garde : rien quand les deux versants ont la même pente ; sinon la forme, et la pente du second.
function lire(q){if(!q||typeof q!=='object'||q.f!==DEUX||!nb(q.p))return null;return{f:DEUX,p:Math.min(BORNES[1],Math.max(BORNES[0],Math.round(q.p)))}}
// La pente offerte au second versant quand on choisit cette forme : les deux tiers de l'autre, ou plus raide si elle est déjà au plus doux.
const offerte=S=>{const p=Math.max(BORNES[0],Math.round(S*2/3));return p===S?S+3:p};
// L'enregistrement qui la demande au module, à la suite des options.
const options=q=>q?[NUMERO,q.f,q.p/12,0,0]:[];

// Ce que rend `c_pentes`. `cotes` : le rang, dans le contour du dernier étage, de l'égout d'où le profil part et de celui d'en face. `b` et `h` : où il
// casse, en travers depuis le premier, et sa hauteur au-dessus de l'égout ; `m` : la pente de chaque pan, négative passé le faîte.
function resultat(v){
  const n=v[12],R={raison:v[0],forme:v[1],demande:v[2],cotes:[v[3],v[4]],long:v[5],portee:v[6],x:v[7],y:v[8],ux:v[9],uy:v[10],talon:v[11],cime:v[13],
    b:v.slice(14,15+n),h:v.slice(19,20+n),m:v.slice(24,24+n),aires:v.slice(28,28+n)};
  // Un point du plan, à `u` le long du faîte et à `b` en travers.
  return{...R,point:(u,b)=>[R.x+R.ux*u-R.uy*b,R.y+R.uy*u+R.ux*b]}}

const nombre=v=>Math.abs(v-Math.round(v))<.005?String(Math.round(v)):v.toFixed(2).replace(/0$/,'').replace('.',',');
const ditPente=p=>`${nombre(p)}/12`;
const long=v=>D.pieds(seizieme(v));
const arrondie=p=>Math.round(p*100)/100;

// Les pans d'un toit, chacun avec sa pente, son aire et ce qui lui revient des lignes du toit, en pieds. `T` : le toit tel que la page le connaît, avec
// ses mesures, et `profil`, le sien quand ses pentes diffèrent ; un toit ordinaire n'a qu'un pan, qui fait tout le toit.
function pans(T){
  const[faite,aretiers,noues,egouts,rives]=T.mesures,R=T.profil;
  if(!R)return[{pente:T.pente,aire:T.aire,faite,aretiers,noues,egouts,rives}];
  const n=R.m.length,tout=R.aires.reduce((s,a)=>s+a,0);
  return R.m.map((m,k)=>({pente:arrondie(Math.abs(m)*12),aire:T.aire*R.aires[k]/tout,cote:R.cotes[k<R.cime?0:1],faite:k===R.cime-1?faite:0,aretiers:0,noues:0,egouts:k===0||k===n-1?egouts/2:0,rives:rives*R.aires[k]/tout}))}
// Ses pentes, chacune une fois, dans l'ordre de ses pans ; puis comment on les dit : « pente 6/12 », « pentes 6/12 et 4/12 », avec « de » au besoin.
const pentes=P=>[...new Set(P.map(p=>p.pente))];
const liste=l=>l.length>1?`${l.slice(0,-1).join(', ')} et ${l.at(-1)}`:l[0];
const phrase=(P,de='')=>{const l=pentes(P).map(ditPente);return`pente${l.length>1?'s':''} ${de}${liste(l)}`};
// Ce que mesurent, en pieds, les deux pentes d'un pignon large de `l` pieds, sans l'avant-toit.
const rampants=(T,l)=>T.profil?T.profil.m.reduce((s,m,k)=>s+(T.profil.b[k+1]-T.profil.b[k])*Math.hypot(1,m),0)/12:l*Math.hypot(1,T.pente/12);

// Les deux versants, chacun avec la lettre du mur d'où il monte, sa pente et sa largeur à plat, de ce mur au faîte.
function versants(R,lettres){const f=R.b[R.cime];return[0,1].map(i=>({mur:lettres(R.cotes[i]),pente:arrondie(Math.abs(R.m[i?R.m.length-1:0])*12),large:i?R.portee-f:f}))}
// Où tombe le faîte, et de combien il monte.
function decrire(R,lettres){const[a,b]=versants(R,lettres);return`Le faîte tombe à ${long(a.large)} du mur ${a.mur} et à ${long(b.large)} du mur ${b.mur}, au lieu du milieu. Il monte de ${long(R.h[R.cime])} au-dessus des égouts, qui sont à la même hauteur.`}
const ou=(R,lettres)=>{const[a]=versants(R,lettres);return`faîte à ${long(a.large)} du mur ${a.mur}`};
// L'aire de chaque pente, quand un même article en couvre plusieurs : « 6/12 : 622 pi² ; 4/12 : 934 pi², sans la perte ». Rien pour un toit ordinaire. La dernière
// prend le reste de l'arrondi, pour que leur somme soit celle qu'on lit à côté.
function parPente(toits,garde,nf){if(!toits.some(T=>T.profil))return;const P=toits.flatMap(T=>T.pans).filter(garde),L=pentes(P),A=L.map(p=>P.reduce((s,q)=>q.pente===p?s+q.aire:s,0)),r=A.map(Math.round);
  if(L.length<2)return;r.push(Math.round(A.reduce((s,a)=>s+a,0))-r.slice(0,-1).reduce((s,a)=>s+a,0));r.splice(-2,1);return L.map((p,k)=>`${ditPente(p)} : ${nf(r[k])} pi²`).join(' ; ')+', sans la perte'}
// Ce que le fabricant des fermes doit savoir de ce toit.
function note(R,lettres){const[a,b]=versants(R,lettres);return`Deux pentes : ${ditPente(a.pente)} au-dessus du mur ${a.mur}, ${ditPente(b.pente)} au-dessus du mur ${b.mur}. Le faîte est à ${long(a.large)} du mur ${a.mur}, à l’horizontale et de la face extérieure. Entrait de niveau ; mêmes appuis et même dessus au droit des deux murs d’égout. Membrures, hauteur du talon et attaches : à confirmer par le fabricant et son ingénieur.`}
// Une flèche par versant, pour le plan : de son point haut à son point bas, avec sa pente. `ou` : où la mettre le long du faîte, de 0 à 1.
function fleches(R,ou=.3){if(!R?.forme)return[];const u=R.long*ou,f=R.b[R.cime];return[[f*.72,f*.3,R.m[0]],[f+(R.portee-f)*.28,f+(R.portee-f)*.7,R.m[R.m.length-1]]].map(([de,a,m])=>({de:R.point(u,de),a:R.point(u,a),pente:ditPente(arrondie(Math.abs(m)*12))}))}

// Ce qui empêche la forme demandée, et ce qu'on peut y faire. Le toit garde alors la même pente partout.
function refus(R,q,S){
  const dit={
    1:'Ce toit n’a qu’un versant : choisissez 2 versants.',
    2:'Il faut deux versants entre deux pignons, et ce toit a une croupe. Mettez ses deux bouts en pignon.',
    3:'Il faut deux versants entre deux pignons, et ce toit a une noue, là où deux ailes se rencontrent.',
    4:'Il faut deux versants entre deux pignons, et ce toit a des croupes et une noue.',
    5:'Il faut une aile rectangulaire, à deux versants entre deux pignons.',
    6:'Ce toit s’appuie contre un bâtiment existant.',
    7:`Les deux versants sont à ${ditPente(S)} : c’est le toit ordinaire, avec le faîte au milieu.`,
    8:'Le faîte tomberait à moins de 2 pi d’un mur : rapprochez les deux pentes l’une de l’autre.',
    9:'ce toit est plat. Choisissez 2 versants.'}[R.raison]||'Ce toit ne le permet pas.';
  return R.raison===7?dit:`Deux pentes impossibles ici : ${R.raison===9?'':`le toit garde ${ditPente(S)} partout. `}${dit}`}

const api={DEUX,NUMERO,NB,FORMES,BORNES,lire,offerte,options,resultat,pans,pentes,ditPente,phrase,rampants,versants,decrire,ou,parPente,note,fleches,refus};
if(typeof module!=='undefined')module.exports=api;else racine.Pentes=api;
})(typeof window!=='undefined'?window:globalThis);
