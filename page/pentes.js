// Les pentes d'un toit à deux versants entre deux pignons, quand elles ne sont pas toutes pareilles : une par versant, ou deux dans chacun, de part et
// d'autre du bris d'une mansarde. Ce que le plan en garde, ce que le module en attend et en rend, et comment on le dit. Rien ici ne choisit une membrure,
// une portée ni une attache : c'est au fabricant des fermes et à son ingénieur. Les mesures sont en pouces, les pentes en pouces par pied.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
const DEUX=1,MANSARDE=2,NUMERO=655360,NB=32;
const FORMES=['égales','deux pentes','mansarde'];
// Ce qui se règle : la pente de l'autre versant, ou celle du bas d'une mansarde, dont le haut garde la pente du toit ; puis la distance du mur au bris,
// à l'horizontale. Le module refuse un bris à moins de `PRES` du mur ou du faîte.
const BORNES={1:[3,12],2:[8,24],b:[24,240]},PRES=24;
// Plus raide que cela, les fabricants de bardeaux demandent une autre pose. Le Code, lui, ne fixe aucun maximum (tableau 9.26.3.1.).
const RAIDE=21;
const nb=Number.isFinite,seizieme=v=>Math.round(v*16)/16;

// Ce qu'un plan garde : rien quand toutes les pentes sont pareilles ; sinon la forme, la pente du second versant ou du bas de la mansarde, et son bris.
const borner=(v,[a,b])=>Math.min(b,Math.max(a,v));
function lire(q){if(!q||typeof q!=='object'||q.f!==DEUX&&q.f!==MANSARDE||!nb(q.p))return null;const p=borner(Math.round(q.p),BORNES[q.f]);
  return q.f===DEUX?{f:DEUX,p}:nb(q.b)?{f:MANSARDE,p,b:seizieme(borner(q.b,BORNES.b))}:null}
// La pente offerte au second versant quand on choisit cette forme : les deux tiers de l'autre, ou plus raide si elle est déjà au plus doux.
const offerte=S=>{const p=Math.max(BORNES[DEUX][0],Math.round(S*2/3));return p===S?S+3:p};
// La mansarde offerte sous une portée de `w` : 20/12 en bas, et un bris aux trois dixièmes de la demi-portée, au demi-pied près.
const mansarde=w=>({f:MANSARDE,p:20,b:borner(Math.round(w*.15/6)*6,BORNES.b)});
// Jusqu'où le bris peut aller.
const loin=w=>Math.min(BORNES.b[1],Math.floor(w/2-PRES));
// L'enregistrement qui la demande au module, à la suite des options.
const options=q=>q?[NUMERO,q.f,q.p/12,q.b||0,0]:[];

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
// Les bris d'une mansarde, en pieds : un par versant, aussi longs que le faîte.
const estMansarde=R=>R?.forme===MANSARDE,bris=T=>estMansarde(T.profil)?2*T.mesures[0]:0;
// Ses pentes, chacune une fois, dans l'ordre de ses pans ; puis comment on les dit : « pente 6/12 », « pentes 6/12 et 4/12 », avec « de » au besoin.
const pentes=P=>[...new Set(P.map(p=>p.pente))];
const liste=l=>l.length>1?`${l.slice(0,-1).join(', ')} et ${l.at(-1)}`:l[0];
const phrase=(P,de='')=>{const l=pentes(P).map(ditPente);return`pente${l.length>1?'s':''} ${de}${liste(l)}`};
// Ce que mesurent, en pieds, les deux pentes d'un pignon large de `l` pieds, sans l'avant-toit.
const rampants=(T,l)=>T.profil?T.profil.m.reduce((s,m,k)=>s+(T.profil.b[k+1]-T.profil.b[k])*Math.hypot(1,m),0)/12:l*Math.hypot(1,T.pente/12);

// La pente du haut d'une mansarde.
const haute=R=>arrondie(Math.abs(R.m[R.cime])*12);
// Les deux versants, chacun avec la lettre du mur d'où il monte, sa pente et sa largeur à plat, de ce mur au faîte.
function versants(R,lettres){const f=R.b[R.cime];return[0,1].map(i=>({mur:lettres(R.cotes[i]),pente:arrondie(Math.abs(R.m[i?R.m.length-1:0])*12),large:i?R.portee-f:f}))}
// Où tombe le faîte, et de combien il monte ; sous une mansarde, où chaque versant se brise.
function decrire(R,lettres){const[a,b]=versants(R,lettres);if(estMansarde(R))return`Chaque versant se brise à ${long(R.b[1])} du mur, à l’horizontale, et à ${long(R.h[1])} au-dessus des égouts. Le faîte, au milieu, monte de ${long(R.h[R.cime])}.`;return`Le faîte tombe à ${long(a.large)} du mur ${a.mur} et à ${long(b.large)} du mur ${b.mur}, au lieu du milieu. Il monte de ${long(R.h[R.cime])} au-dessus des égouts, qui sont à la même hauteur.`}
const ou=(R,lettres)=>{const[a,b]=versants(R,lettres);return estMansarde(R)?`bris à ${long(R.b[1])} des murs ${a.mur} et ${b.mur}`:`faîte à ${long(a.large)} du mur ${a.mur}`};
// L'aire de chaque pente, quand un même article en couvre plusieurs : « 6/12 : 622 pi² ; 4/12 : 934 pi², sans la perte ». Rien pour un toit ordinaire. La dernière
// prend le reste de l'arrondi, pour que leur somme soit celle qu'on lit à côté.
function parPente(toits,garde,nf){if(!toits.some(T=>T.profil))return;const P=toits.flatMap(T=>T.pans).filter(garde),L=pentes(P),A=L.map(p=>P.reduce((s,q)=>q.pente===p?s+q.aire:s,0)),r=A.map(Math.round);
  if(L.length<2)return;r.push(Math.round(A.reduce((s,a)=>s+a,0))-r.slice(0,-1).reduce((s,a)=>s+a,0));r.splice(-2,1);return L.map((p,k)=>`${ditPente(p)} : ${nf(r[k])} pi²`).join(' ; ')+', sans la perte'}
// Ce que le fabricant des fermes doit savoir de ce toit.
function note(R,lettres){const[a,b]=versants(R,lettres);if(estMansarde(R))return`Mansarde : ${ditPente(a.pente)} en bas, ${ditPente(haute(R))} en haut. Le bris est à ${long(R.b[1])} de la face extérieure des murs ${a.mur} et ${b.mur}, à l’horizontale, et à ${long(R.h[1])} au-dessus de l’égout. Entrait de niveau. Membrures, hauteur du talon, attaches, et livraison en un ou deux morceaux : à confirmer par le fabricant et son ingénieur.`;return`Deux pentes : ${ditPente(a.pente)} au-dessus du mur ${a.mur}, ${ditPente(b.pente)} au-dessus du mur ${b.mur}. Le faîte est à ${long(a.large)} du mur ${a.mur}, à l’horizontale et de la face extérieure. Entrait de niveau ; mêmes appuis et même dessus au droit des deux murs d’égout. Membrures, hauteur du talon et attaches : à confirmer par le fabricant et son ingénieur.`}
// Sur le plan de coupe des panneaux, chaque versant a deux plans : celui du bas porte le nom de son mur, celui du haut le reprend, et chacun dit de quel
// côté du bris il est. `V` : les plans, avec leur direction de montée ; `noms` : ce que la page a trouvé pour chacun ; `T` : le toit à mansarde.
function nommer(V,noms,T){V.forEach(({v},i)=>{const bas=noms[i];if(bas.T!==T||bas.bris)return;const j=V.findIndex((q,k)=>!noms[k].nom&&q.v[0]*v[0]+q.v[1]*v[1]>.99);if(j<0)return;noms[j]={nom:`${bas.nom}, au-dessus du bris`,T};bas.nom+=', sous le bris';bas.bris=1})}
// Une flèche par pan, pour le plan : de son point haut à son point bas, avec sa pente.
// Sur une maison étroite, les mots de deux pans voisins se toucheraient : `cadres` donne la place d'une flèche à l'écran, ses mots puis son trait, et chacune
// glisse alors le long du faîte jusqu'à une place libre, hors de `dehors` (les lettres et les cotes des murs), ou à défaut là où elle couvre le moins.
function fleches(R,cadres,dehors=[]){if(!R?.forme)return[];const mots=[...dehors],traits=[],couvre=(a,L)=>L.reduce((t,b)=>t+Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),0);
  return R.m.map((m,k)=>{const[a,b]=[R.b[k],R.b[k+1]],en=u=>{const au=v=>R.point(R.long*u,a+(b-a)*v);return{de:au(k<R.cime?.72:.28),a:au(k<R.cime?.3:.7),pente:ditPente(arrondie(Math.abs(m)*12))}};if(!cadres)return en(.3);
    let F,C,moins=Infinity;for(const u of[.3,.2,.4,.1,.5,.6,.7,.8]){const f=en(u),[d,t]=cadres(f),c=couvre(d,mots)+couvre(d,traits)+couvre(t,mots);if(!F||c<moins){moins=c;F=f;C=[d,t]}if(!c)break}mots.push(C[0]);traits.push(C[1]);return F})}
// Sous une pente raide, la corniche descend devant le mur et peut couvrir le haut des ouvertures. `cotes` : pour chacun des deux égouts, la hauteur de son
// mur et celle du haut de sa plus haute ouverture, zéro s'il n'en a pas. Rend ce qui est couvert, et la plus large corniche qui dégage tout.
function corniche(R,egout,cotes){if(!R?.forme)return null;
  const L=[0,1].map(i=>{const p=Math.abs(R.m[i?R.m.length-1:0]),{haut,tete}=cotes[i],z=haut+R.talon-3.5*Math.hypot(1,p);return{i,pente:arrondie(p*12),chute:egout*p,large:Math.max(0,Math.floor((z-tete)/p+1e-6)),couvre:tete>0&&z-egout*p<tete-.05}}).filter(c=>c.couvre);
  return L.length?{cotes:L.map(c=>c.i),large:Math.min(...L.map(c=>c.large)),pente:Math.max(...L.map(c=>c.pente)),chute:Math.max(...L.map(c=>c.chute))}:null}

// Ce qui empêche la forme demandée, et ce qu'on peut y faire. Le toit garde alors la même pente partout.
function refus(R,q,S){
  const dit={
    1:'Ce toit n’a qu’un versant : choisissez 2 versants.',
    2:'Il faut deux versants entre deux pignons, et ce toit a une croupe. Mettez ses deux bouts en pignon.',
    3:'Il faut deux versants entre deux pignons, et ce toit a une noue, là où deux ailes se rencontrent.',
    4:'Il faut deux versants entre deux pignons, et ce toit a des croupes et une noue.',
    5:'Il faut une aile rectangulaire, à deux versants entre deux pignons.',
    6:'Ce toit s’appuie contre un bâtiment existant.',
    7:q?.f===MANSARDE?`Le bas et le haut sont à ${ditPente(S)} : c’est le toit ordinaire, sans bris.`:`Les deux versants sont à ${ditPente(S)} : c’est le toit ordinaire, avec le faîte au milieu.`,
    8:'Le faîte tomberait à moins de 2 pi d’un mur : rapprochez les deux pentes l’une de l’autre.',
    9:'ce toit est plat. Choisissez 2 versants.',
    10:`La pente du bas doit être plus raide que celle du haut, qui est à ${ditPente(S)}.`,
    11:R.portee>0&&loin(R.portee)<PRES?`Le bris doit tomber à 2 pi au moins du mur et du faîte, et ce toit est trop étroit : il en faut ${D.pieds(4*PRES)} de large.`:`Le bris doit tomber à 2 pi au moins du mur et du faîte${R.portee>0?` : placez-le de ${D.pieds(PRES)} à ${D.pieds(loin(R.portee))} du mur`:''}.`}[R.raison]||'Ce toit ne le permet pas.';
  return R.raison===7?dit:`${q?.f===MANSARDE?'Mansarde impossible':'Deux pentes impossibles'} ici : ${R.raison===9?'':`le toit garde ${ditPente(S)} partout. `}${dit}`}

const api={DEUX,MANSARDE,NUMERO,NB,FORMES,BORNES,PRES,RAIDE,lire,offerte,mansarde,loin,options,resultat,estMansarde,bris,corniche,pans,pentes,ditPente,phrase,rampants,versants,decrire,ou,parPente,note,nommer,fleches,refus};
if(typeof module!=='undefined')module.exports=api;else racine.Pentes=api;
})(typeof window!=='undefined'?window:globalThis);
