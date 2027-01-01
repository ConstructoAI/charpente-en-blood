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

// Ce que rend `c_plafond`. `sol` : la cote du plancher du dernier étage ; `murs` : les pignons sous la partie haute qui s'arrêtent à la hauteur du
// niveau, par leur rang dans le contour.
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
    10:`Aucune ferme ne tombe entre ces deux distances : l’aile a ${long(R.long)} de long.`}[R.raison]||'Ce toit ne le permet pas.';
  return`Plafond ${FORMES[q.f]} impossible ici, il reste plat. ${dit}`}

// Ce que donne le plafond, en une ligne : sa pente, sa hauteur au milieu, ses fermes et son étendue.
const bout=R=>Math.abs(R.ux)>.7?'ouest':'sud';
const tout=R=>R.cloisons===0;
// Une mesure ne se coupe pas au bout d'une ligne.
const lier=t=>t.replace(/(\d) (?=pi|po|\d+\/)|(pi) (?=\d)/g,'$1$2\u00a0');
const etendue=R=>tout(R)?'sur toute l’aile':R.de<.05?`jusqu’à ${long(R.a)} du bout ${bout(R)}`:`de ${long(R.de)} à ${long(R.a)} du bout ${bout(R)}`;
const titre=R=>`Plafond ${FORMES[R.forme]} à ${ditPente(R.pente)} sous un toit à ${ditPente(R.toit)}`;
const hauteurs=R=>`au milieu, ${long(R.milieu-R.sol)} du plancher au dessous des fermes ; aux murs, ${long(R.plat-R.sol)}`;
function decrire(R){return`${R.fermes} ferme${R.fermes>1?'s':''} ${etendue(R)} : ${hauteurs(R)}.`}
// La cloison d'aplomb qui ferme la partie haute là où le plafond redevient plat.
const aire=R=>`${nombre(Math.round(R.bout*10)/10)} pi²`;
const separation=R=>R.cloisons?`Là où il redevient plat, ${R.cloisons>1?'deux cloisons':'une cloison'} d’aplomb de ${aire(R)}${R.cloisons>1?' chacune':''} ${R.cloisons>1?'ferment':'ferme'} la partie haute ; gypse, pare-vapeur et isolant sont comptés.`:'';
// L'aire d'aplomb à isoler et à finir au-dessus des plafonds plats et des murs de pignon, en pieds carrés.
const aplomb=R=>R.bout*(R.cloisons+R.charnieres);

const api={CISEAUX,CATHEDRALE,PLATEAU,NUMERO,NB,FORMES,BORNES,OFFICE,lire,pente,mesure,options,resultat,ditPente,refus,titre,hauteurs,decrire,separation,aire,aplomb,etendue,bout,long,lier};
if(typeof module!=='undefined')module.exports=api;else racine.Plafond=api;
})(typeof window!=='undefined'?window:globalThis);
