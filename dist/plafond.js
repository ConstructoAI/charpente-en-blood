// Le plafond en pente du dernier étage : fermes en ciseaux, cathédrales ou à plateau. Ce que le plan en garde, ce que le module en attend et en
// rend, et comment on le dit. Rien ici ne choisit une section, une membrure ni une attache : c'est au fabricant et à son ingénieur. Les mesures
// sont en pouces, la pente en pouces par pied.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
const CISEAUX=1,CATHEDRALE=2,PLATEAU=3,NUMERO=393216,NB=28;
const FORMES=['plat','en ciseaux','cathédrale','à plateau'];
// Ce qui se saisit, et ses bornes : l'étendue, le long du faîte ; ce qui reste plat devant chaque mur ; la montée d'un plateau.
const BORNES={de:[0,4800],a:[24,4800],cote:[12,240],montee:[3,96]},OFFICE={cote:36,montee:12};
const nb=Number.isFinite,seizieme=v=>Math.round(v*16)/16;

// Ce qu'un plan garde : rien pour un plafond plat. `p` absente : la moitié de la pente du toit ; `de` et `a` absentes : toute l'aile.
function lire(q){
  if(!q||typeof q!=='object'||![CISEAUX,CATHEDRALE,PLATEAU].includes(q.f))return null;
  const dans=(v,[a,b])=>nb(v)&&v>=a&&v<=b?seizieme(v):null,r={f:q.f},p=nb(q.p)?Math.round(q.p*2)/2:null;
  if(p!=null&&p>=.5&&p<=12)r.p=p;
  const de=dans(q.de,BORNES.de),a=dans(q.a,BORNES.a);if(de!=null&&a!=null&&a>de){r.de=de;r.a=a}
  for(const c of['cote','montee']){const v=dans(q[c],BORNES[c]);if(v!=null)r[c]=v}
  return r}

// La pente retenue, en pouces par pied : celle qu'on a saisie, sinon la moitié de celle du toit.
const pente=(q,S)=>q.p??Math.max(.5,Math.round(S)/2);
const mesure=(q,c)=>q[c]??OFFICE[c];
// Les enregistrements qui le demandent au module, à la suite des options.
const options=(q,S)=>q?[NUMERO,q.f,pente(q,S)/12,q.de??0,q.a??0,...(q.f===CISEAUX?[]:[NUMERO,0,mesure(q,'cote'),q.f===PLATEAU?mesure(q,'montee'):0,0])]:[];

// Ce que rend `c_plafond`, ses hauteurs comptées du plancher du dernier étage. `sol` : la cote de ce plancher, pour la coupe ; `murs` : les
// pignons sous la partie haute qui s'arrêtent à la hauteur du niveau, par leur rang dans le contour.
function resultat(v,sol=0){
  const c=['raison','forme','pente','de','a','long','portee','debut','fin','plat','milieu','haut','fermes','plates','plan','aire','cloisons','bout','charnieres','x','y','ux','uy','etendue'],r=Object.fromEntries(c.map((n,i)=>[n,v[i]]));
  return{...r,sol,pente:v[2]*12,murs:[v[24],v[25]].filter(m=>m>=0&&m<1000),demande:v[26],toit:v[27]*12,
    // Un point du plan, à `u` le long de l'égout depuis le départ de la partie haute, à `b` en travers.
    point:(u,b)=>[v[19]+v[21]*u-v[22]*b,v[20]+v[22]*u+v[21]*b]}}

const nombre=v=>Math.abs(v-Math.round(v))<.005?String(Math.round(v)):v.toFixed(2).replace(/0$/,'').replace('.',',');
const ditPente=p=>`${nombre(p)}/12`;
const long=v=>D.pieds(seizieme(v));
// Ce qui empêche le plafond demandé, et ce qu'on peut y faire. `S` : la pente du toit ; `q` : la demande.
function refus(R,q,S){
  const dit={
    1:'Sous un toit d’un seul versant, le plafond suit déjà la pente, sous les chevrons.',
    2:'Il faut deux versants entre deux pignons, et ce toit a une croupe. Mettez ses deux bouts en pignon.',
    3:'Il faut deux versants entre deux pignons, et ce toit a une noue, là où deux ailes se rencontrent.',
    4:'Il faut deux versants entre deux pignons, et ce toit a des croupes et une noue.',
    5:'Il faut une aile rectangulaire, à deux versants entre deux pignons.',
    6:'Le toit passe tout droit par-dessus un renfoncement des murs : son plafond ne suit plus le contour de l’étage.',
    7:`À ${ditPente(pente(q,S))}, il serait aussi raide que le toit, à ${ditPente(S)} : donnez-lui au plus ${ditPente(S-.5)}.`,
    8:q.f===PLATEAU?'Le plateau toucherait le toit : il monte trop, ou commence trop près du mur.':'Il ne resterait pas 8 po entre les membrures au milieu des fermes : la portée est trop courte, ou les deux pentes se ressemblent trop.',
    9:q.f===PLATEAU?'Le plateau n’a pas la place de redevenir plat avant le milieu : montez-le moins, ou plus raide, ou réduisez la partie plate.':'La partie plate devant les murs prend toute la portée : réduisez-la.',
    11:'Il faut deux versants d’une seule et même pente : mettez « Pentes des versants » à « Égales », ou gardez ce plafond plat.',
    10:`Aucune ferme ne tombe entre ces deux distances : l’aile a ${long(R.long)} de long.`}[R.raison]||'Ce toit ne le permet pas.';
  return`Plafond ${FORMES[q.f]} impossible ici, il reste plat. ${dit}`}

// Ce que donne le plafond, en une ligne : sa pente, sa hauteur au milieu, ses fermes et son étendue.
const bout=R=>Math.abs(R.ux)>.7?'ouest':'sud';
const tout=R=>R.cloisons===0;
// Une mesure ne se coupe pas au bout d'une ligne.
const lier=t=>t.replace(/(\d) (?=pi|po|\d+\/)|(pi) (?=\d)/g,'$1$2\u00a0');
const etendue=R=>tout(R)?'sur toute l’aile':R.de<.05?`jusqu’à ${long(R.a)} du bout ${bout(R)}`:`de ${long(R.de)} à ${long(R.a)} du bout ${bout(R)}`;
const titre=R=>`Plafond ${FORMES[R.forme]} à ${ditPente(R.pente)} sous un toit à ${ditPente(R.toit)}`;
const hauteurs=R=>`au milieu, ${long(R.milieu)} du plancher au dessous des fermes ; aux murs, ${long(R.plat)}`;
function decrire(R){return`${R.fermes} ferme${R.fermes>1?'s':''} ${etendue(R)} : ${hauteurs(R)}.`}
// La cloison d'aplomb qui ferme la partie haute là où le plafond redevient plat.
const aire=R=>`${nombre(Math.round(R.bout*10)/10)} pi²`;
const separation=R=>R.cloisons?`Là où il redevient plat, ${R.cloisons>1?'deux cloisons':'une cloison'} d’aplomb de ${aire(R)}${R.cloisons>1?' chacune':''} ${R.cloisons>1?'ferment':'ferme'} la partie haute ; gypse, pare-vapeur et isolant sont comptés.`:'';
// L'aire d'aplomb à isoler et à finir au-dessus des plafonds plats et des murs de pignon, en pieds carrés.
const aplomb=R=>R.bout*(R.cloisons+R.charnieres);

// Les deux bandes en pente, vues de dessus, et ce que la pente ajoute à l'aire qu'elles couvrent.
const bandes=R=>R.forme?[[R.debut,R.fin],[R.portee-R.fin,R.portee-R.debut]].map(([a,b])=>[R.point(0,a),R.point(R.etendue,a),R.point(R.etendue,b),R.point(0,b)]):[];
const surplus=R=>R.forme?Math.hypot(1,R.pente/12)-1:0;
// Au-dessus d'un bout de mur, d'un point du plan à un autre : l'aire d'aplomb entre la hauteur du niveau et le plafond en pente, en pouces carrés. Rien hors de la partie haute.
function auMur(R,[x0,y0,x1,y1]){if(!R.forme)return 0;
  const au=(x,y)=>[(x-R.x)*R.ux+(y-R.y)*R.uy,(y-R.y)*R.ux-(x-R.x)*R.uy],[u0,b0]=au(x0,y0),[u1,b1]=au(x1,y1),u=(u0+u1)/2;if(u<-.5||u>R.etendue+.5)return 0;
  // Le plafond casse à quatre endroits au plus : entre deux cassures, un trapèze.
  const monte=b=>Math.max(0,Math.min(b,R.portee-b,R.fin)-R.debut)*R.pente/12,T=[0,...[R.debut,R.fin,R.portee-R.fin,R.portee-R.debut].map(b=>(b-b0)/(b1-b0)).filter(t=>t>0&&t<1).sort((p,q)=>p-q),1];
  return T.slice(1).reduce((s,t,i)=>s+(t-T[i])*(monte(b0+(b1-b0)*T[i])+monte(b0+(b1-b0)*t))/2,0)*Math.hypot(x1-x0,y1-y0)}

// Ce qu'il ajoute aux mesures d'une pièce : `pente(T)`, au plafond que couvrent des trapèzes, et `aplomb(s)`, au-dessus d'un bout de mur. `morceaux` et `commun` : ceux des pièces.
function dessous(R,{morceaux,commun}){if(!R.forme)return null;const B=bandes(R).map(b=>morceaux(b)),q=surplus(R);return{pente:T=>B.reduce((s,b)=>s+commun(T,b),0)*q,aplomb:s=>auMur(R,s)}}

// La distance d'un point du plan au bout d'où l'étendue se mesure, l'ouest ou le sud, le long du faîte.
const auLong=(R,x,y)=>{const s=(Math.abs(R.ux)>.7?R.ux:R.uy)>0?1:-1;return(s>0?R.de:R.a)+s*((x-R.x)*R.ux+(y-R.y)*R.uy)};
// L'étendue qui couvre la maison sans son garage, sous le même toit : la plus longue partie de l'aile qu'aucun garage n'occupe. `F` : la place des fermes, dans l'ordre ; `G` : ce que
// chaque garage prend, entre ses murs ; `l` : la longueur de l'aile. Les fermes plates voisines ferment la partie haute : elles tombent dans le mur mitoyen, ou du côté de la maison.
function sansGarage(F,G,l){let d=0;const libres=[];for(const[a,b]of[...G].sort((p,q)=>p[0]-q[0]).concat([[l,l]])){if(a>d)libres.push([d,a]);d=Math.max(d,b)}
  const[g,h]=libres.sort((p,q)=>q[1]-q[0]-p[1]+p[0])[0]||[0,0],L=F.filter((u,i)=>u>=g&&u<=h&&(!g||F[i-1]>=g-.75)&&(h>=l||F[i+1]<=h+.75));
  return L.length&&L.length<F.length?{de:g?Math.floor(L[0]+.01):0,a:h>=l?Math.ceil(l):Math.ceil(L.at(-1)-.01)}:null}

const api={CISEAUX,CATHEDRALE,PLATEAU,NUMERO,NB,FORMES,BORNES,OFFICE,lire,pente,mesure,options,resultat,ditPente,refus,titre,hauteurs,decrire,separation,aire,aplomb,etendue,bout,long,lier,dessous,auLong,sansGarage};
if(typeof module!=='undefined')module.exports=api;else racine.Plafond=api;
})(typeof window!=='undefined'?window:globalThis);
