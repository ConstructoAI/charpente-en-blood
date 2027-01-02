// Le grenier aménagé : une pièce dans le toit, sous des fermes dont l'entrait porte un plancher. Ce que le plan en garde, ce que le module en attend et en
// rend, et comment on le dit. Rien ici ne choisit une section, une membrure ni une attache : c'est au fabricant et à son ingénieur. Les mesures sont en
// pouces, la pente du toit en pouces par pied.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
// Les numéros de ses deux murs de bout, celui de l'ouest ou du sud d'abord, et celui de son plancher.
const NUMERO=720896,NB=48,MURS=1024,PLANCHER=0xffff0004,EP=1.5;
// Ce qui se saisit, et ses bornes : la pièce, l'étendue le long du faîte, puis une fenêtre de pignon, sa largeur, sa hauteur et son appui.
const BORNES={large:[48,480],haut:[72,168],de:[0,4800],a:[24,4800]},ENTRAITS=[7.25,9.25,11.25],FENETRE=[[18,96],[18,84],[3,60]];
// Ce que la page essaie pour proposer une fenêtre, et la part de vitre d'une ouverture brute. L'appui à 36 po d'abord : ni garde-corps, ni limiteur.
const LARGEURS=[36,42,48,54,60,66,72,30,24],HAUTEURS=[48,54,60,42,36,30],APPUIS=[36,30,24],VITRE=.6,FENETRE_D_OFFICE=[36,48,36];
const nb=Number.isFinite,seizieme=v=>Math.round(v*16)/16,dans=(v,[a,b])=>nb(v)&&v>=a&&v<=b?seizieme(v):null;

// Ce qu'un plan garde : rien sans grenier. Une mesure absente est d'office ; `de` et `a` absentes : toute l'aile ; `f` : les fenêtres qu'on a choisies, bout
// par bout, 0 pour aucune.
function lire(q){
  if(!q||typeof q!=='object')return null;
  const r={};
  for(const c of['large','haut']){const v=dans(q[c],BORNES[c]);if(v!=null)r[c]=v}
  if(ENTRAITS.includes(q.e))r.e=q.e;
  const de=dans(q.de,BORNES.de),a=dans(q.a,BORNES.a);if(de!=null&&a!=null&&a>de){r.de=de;r.a=a}
  if(Array.isArray(q.f)){const f=[0,1].map(k=>{const v=q.f[k];if(v===0)return 0;const t=Array.isArray(v)&&v.length===3?v.map((x,i)=>dans(x,FENETRE[i])):[null];return t.includes(null)?null:t});if(f.some(v=>v!=null))r.f=f}
  return r}

// Les enregistrements qui le demandent au module, à la suite des options. `f` : la fenêtre de chaque bout, ou rien.
const ouvertures=f=>[0,1].flatMap(k=>f[k]?[NUMERO,3+k,...f[k]]:[]);
const options=(q,f=[])=>q?[NUMERO,1,q.large??0,q.haut??0,q.e??0,...(q.a!=null?[NUMERO,2,q.de,q.a,0]:[]),...ouvertures(f)]:[];

// Ce que rend `c_grenier`. `sol` : la cote du plancher du dernier étage. Ce qui va par bout commence par l'ouest, ou le sud ; `sortes` : 0 un pignon et sa
// ferme, 1 un pignon dont le mur monte d'un trait, 2 un mur dans l'aile.
function resultat(v,sol=0){
  const c=['raison','demande','fermes','plates','large','haut','genou','plat','course','rampant','entrait','arbaletrier','dessous','dessus','portee','long','de','a','dedans'],r=Object.fromEntries(c.map((n,i)=>[n,v[i]])),
    aires=Object.fromEntries(['plancher','piece','genoux','rampants','plafond','bout'].map((n,i)=>[n,v[19+i]]));
  return{...r,sol,fait:!!v[1]&&!v[0],aires,sortes:[v[25],v[26]],murs:[v[27],v[28]],fenetres:[0,1].map(k=>v[29+3*k]>0?[v[29+3*k],v[30+3*k],v[31+3*k]]:null),refusees:[!!v[35],!!v[36]],
    hautMax:v[37],largeMax:v[38],pente:v[39]*12,x:v[40],y:v[41],ux:v[42],uy:v[43],genouA:v[44],platA:v[45],hors:v[46],toit:v[47]*12,
    // Un point du plan, à `u` du départ du plancher le long du faîte, à `b` en travers, de la face extérieure du mur d'égout.
    point:(u,b)=>[v[40]+v[42]*u-v[43]*b,v[41]+v[43]*u+v[42]*b]}}

// Ce que l'entrait, le sous-plancher et l'arbalétrier prennent sous le toit ; puis la hauteur libre à `b` en travers, et la largeur où elle est d'au moins `h`.
const pris=R=>R.entrait+.71875+(R.arbaletrier-3.5)*Math.hypot(1,R.toit/12);
const libre=(R,b)=>Math.min(R.haut,Math.min(b,R.portee-b)*R.toit/12-pris(R));
const largeurA=(R,h)=>h>R.haut+.001?0:Math.max(0,Math.min(R.large,R.portee-2*(h+pris(R))*12/R.toit));
// L'aire de la pièce où l'on a `h` pouces sous le plafond, en pieds carrés.
const aireA=(R,h)=>largeurA(R,h)*R.dedans/144;

// La hauteur brute qu'il faut pour 2,1 m une fois la pièce finie : gypse et fourrures au plafond, plancher de bois. Puis l'aire où on l'a, et ce qu'on en dit.
const FINIE=2100/25.4,FINIS=2,aireDebout=R=>aireA(R,FINIE+FINIS);
const debout=R=>{const a=aireDebout(R);return a>.5?`Une fois finie, on y a 2,1 m de haut sur ${Math.round(a).toLocaleString('fr-CA')} pi².`:'Une fois finie, on n’y a nulle part 2,1 m de haut.'};

// Vrai si une fenêtre tient dans un mur de bout, avec ses poteaux, son linteau et la sablière : la règle du module.
const admet=(R,[l,h,a])=>l>=12&&h>=12&&a>=2*EP&&l+6*EP<=R.large&&libre(R,(R.portee-l)/2-EP)-a-h-2*EP>=EP*Math.hypot(1,R.toit/12);
// La fenêtre à proposer : la plus petite qui donne `besoin`, en pouces carrés, et par où l'on sort d'un étage haut ; faute de quoi, la plus grande qui tienne.
// `max` : l'appui le plus haut permis ; il ne compte pas quand aucune fenêtre ne peut descendre jusque-là.
function proposer(R,besoin,max){
  let r=null,n=null;const bas=APPUIS.filter(a=>a<=max);
  for(const[i,a]of(bas.length?bas:APPUIS).entries())for(const h of HAUTEURS)for(const l of LARGEURS){const f=[l,h,a],s=l*h;if(!admet(R,f))continue;
    const c=s>=besoin-.5?[0,h>=46&&l>=28?0:1,i,s]:[1,-s,i,0],d=n?c.findIndex((v,j)=>v!==n[j]):0;if(!n||d>=0&&c[d]<n[d]){r=f;n=c}}
  return r}
// Les fenêtres à demander, bout par bout : ce qu'on a choisi, sinon de quoi vitrer 5 % du plancher (9.7.2.3.), partagé entre les pignons. Rien dans un mur de l'aile.
// `cote` : la hauteur de son plancher au-dessus du sol, s'il est à deux étages d'une porte ; la fenêtre qui sert alors de sortie a son appui à 7 m au plus (9.9.9.1. 2)).
function fenetres(q,R,cote=0){
  if(!R.fait)return[null,null];
  const libres=[0,1].filter(k=>R.sortes[k]===0&&q?.f?.[k]==null),choisies=[0,1].map(k=>R.sortes[k]===0&&q?.f?.[k]||null),reste=.05*R.aires.piece*144/VITRE-choisies.reduce((s,f)=>s+(f?f[0]*f[1]:0),0);
  return choisies.map((f,k)=>f||(libres.includes(k)?proposer(R,reste/libres.length,cote?7000/25.4-cote:1e9):null))}

// ── Où elle est ── Les quatre coins de son plancher, dans le sens antihoraire ; et si ses fermes passent au-dessus d'un point du plan.
const longueur=R=>R.aires.plancher*144/R.large;
const plancher=R=>{const l=longueur(R),a=R.genouA,b=R.portee-a;return[R.point(0,a),R.point(l,a),R.point(l,b),R.point(0,b)]};
function couvre(R,[x,y]){if(!R?.fait)return false;const a=x-R.x,b=y-R.y,u=a*R.ux+b*R.uy,v=b*R.ux-a*R.uy;return u>-3&&u<longueur(R)+3&&v>-1&&v<R.portee+1}
// Vrai si un mur de direction `u` porte ses fermes : il est parallèle au faîte. Celles d'un pignon ne portent pas de plancher.
const porte=(R,p,[ux,uy])=>Math.abs(ux*R.ux+uy*R.uy)>.98&&couvre(R,p);

// Où l'on y marche, pendant la visite à pied : son contour et ses quatre murs, à même le bois ; puis `bas`, de chaque côté, la bande où la tête de qui a les yeux à
// `yeux` du plancher toucherait le rampant fini. Chaque rectangle part de `o`, va sur `l` dans la direction `u`, et s'épaissit de `e` à sa gauche. `z` : son plancher ; `lampe` :
// où pend la lampe de chantier, le soir, au quart de la pièce.
function visite(R,z,yeux){
  const s=R.ux+R.uy>0?R.sortes:[R.sortes[1],R.sortes[0]],n=s.filter(t=>t!==1).length,a=s[0]===1?0:(longueur(R)-R.dedans)/n,b=a+R.dedans,g=R.genouA,d=R.portee-g,u=[R.ux,R.uy],v=[-R.uy,R.ux],moins=([x,y])=>[-x,-y],
    haut=(yeux+7+pris(R)+1.25*Math.hypot(1,R.toit/12))*12/R.toit,e=Math.min(haut,R.portee/2-16)-g,mur=(o,u,l,e)=>({o,u,l,e,portes:[],contour:true});
  return{z,coeur:R.point((a+b)/2,R.portee/2),lampe:[...R.point(a+R.dedans/4,R.portee/2),z+Math.min(82,R.haut-8)],contour:[R.point(a,g),R.point(b,g),R.point(b,d),R.point(a,d)],escs:[],venus:[],
    murs:[mur(R.point(b,g),moins(u),b-a,3.5),mur(R.point(b,d),moins(v),d-g,5.5),mur(R.point(a,d),u,b-a,3.5),mur(R.point(a,g),v,d-g,5.5)],
    bas:e>0?[g,d-e].map(t=>({o:R.point(a,t),u,l:b-a,e})):[]}}

const nombre=v=>Math.abs(v-Math.round(v))<.005?String(Math.round(v)):v.toFixed(2).replace(/0$/,'').replace('.',',');
const long=v=>D.pieds(seizieme(v)),pente=p=>`${nombre(p)}/12`;
// Une mesure ne se coupe pas au bout d'une ligne.
const lier=t=>t.replace(/À (?=\d)/g,'À\u00a0').replace(/(\d) (?=pi|po|m\b|\d+\/)|(pi) (?=\d)/g,'$1$2\u00a0');
const BOUT=[['ouest','est'],['sud','nord']],bouts=R=>BOUT[Math.abs(R.ux)>.7?0:1],bout=R=>bouts(R)[0];
const du=b=>/^[aeo]/.test(b)?`de l’${b}`:`du ${b}`,a_=b=>/^[aeo]/.test(b)?`à l’${b}`:`au ${b}`;

// La pente à donner au toit pour que la pièce y tienne, au douzième : celle de la réglette.
const voulue=R=>Math.ceil(R.pente-.01);
// Ce qui empêche le grenier demandé, et ce qu'on peut y faire. `q` : la demande ; `S` : la pente du toit ; `brise` : ce toit est une mansarde.
function refus(R,q,S,brise){
  const plus=R.pente?` À ${pente(voulue(R))}, il y tiendrait.`:'';
  const dit={
    1:'Il faut un toit à deux versants : sous un seul, il n’y a pas de ferme où loger une pièce.',
    2:'Il faut deux versants entre deux pignons, et ce toit a une croupe. Mettez ses deux bouts en pignon.',
    3:'Il faut deux versants entre deux pignons, et ce toit a une noue, là où deux ailes se rencontrent.',
    4:'Il faut deux versants entre deux pignons, et ce toit a des croupes et une noue.',
    5:'Il faut une aile rectangulaire, à deux versants entre deux pignons.',
    6:'Le toit passe tout droit par-dessus un renfoncement des murs : ses fermes ne suivent plus le contour de l’étage.',
    7:`À ${pente(S)} sur ${long(R.portee)}, il resterait ${R.hautMax>12?`${long(Math.floor(R.hautMax))} de haut`:'trop peu de hauteur'} au milieu, et il en faut 7 pi 1 po, soit 2,1 m une fois la pièce finie.${plus||' Même plus raide, ce toit est trop étroit.'}`,
    8:`Ce toit laisse au plus ${long(Math.floor(R.hautMax*2)/2)} sous le plafond.${plus}`,
    9:(q?.large??0)>R.largeMax?`Ce toit laisse au plus ${long(R.largeMax)} de large, avec des genoux de 1 pi.`:'Il faut au moins 4 pi de large.',
    10:`Il faut au moins deux fermes, et 6 pi entre les deux murs de bout : l’aile a ${long(R.long)} de long.`,
    11:'Le plafond en pente demande les mêmes fermes : donnez à chacun sa partie de l’aile.',
    12:brise?'L’outil ne loge pas encore de pièce sous une mansarde. Pour l’avoir, choisissez « Égales » sous « Pentes des versants » ; pour une mansarde habitée, demandez ses fermes au fabricant.':'Il faut deux versants de même pente, et l’un de ceux-ci est plus raide que l’autre. Pour l’avoir, choisissez « Égales » sous « Pentes des versants ».',
    13:'Ce toit est plat : il ne reste pas de place pour une pièce entre ses solives et lui.'}[R.raison]||'Ce toit ne le permet pas.';
  return`Grenier aménagé impossible ici${R.raison>10?'':', les fermes restent ordinaires'}. ${dit}`}

// Une lucarne se bâtit par-dessus le toit : elle ne s'ouvre pas sur le grenier. On le dit quand on la pose, sur sa fiche, sous les réglages du grenier et au
// fabricant des fermes. `N` : les numéros de celles qui sont au-dessus de lui.
const LUCARNE={pose:'Lucarne posée par-dessus le toit : elle ne s’ouvre pas sur le grenier et ne l’éclaire pas. Glissez-la, ou touchez ses mesures.',
  fiche:'Elle se bâtit par-dessus le toit, qui reste entier sous elle : elle ne s’ouvre pas sur le grenier, ne l’éclaire pas et n’y sert pas de sortie. Ne coupez aucune ferme pour l’ouvrir : une lucarne ouverte se conçoit avec le fabricant, avant la fabrication.',
  fermes:'Les lucarnes sont posées par-dessus le toit : aucune ne s’ouvre sur le grenier, et aucune ferme ne se coupe pour elles.'};
const ditLucarnes=N=>!N.length?'':N.length>1?`Lucarnes ${N.slice(0,-1).join(', ')} et ${N.at(-1)} : posées par-dessus le toit, elles ne s’ouvrent pas sur le grenier, ne l’éclairent pas et n’y servent pas de sortie.`:`Lucarne ${N[0]} : posée par-dessus le toit, elle ne s’ouvre pas sur le grenier, ne l’éclaire pas et n’y sert pas de sortie.`;
// Un autre toit, ou un plafond en pente, vient d'ôter son grenier au plan. `ou` : « sous un toit plat », par exemple.
const perdu=ou=>`Pas de grenier ${ou} : il sort du plan et de la commande. Ses mesures sont gardées.`;

const tout=R=>R.plates===0;
const etendue=R=>tout(R)?'sur toute l’aile':R.de<2?`jusqu’à ${long(R.a)} du bout ${bout(R)}`:`de ${long(R.de)} à ${long(R.a)} du bout ${bout(R)}`;
// Ce que donne le grenier, en une ou deux phrases.
const titre=R=>`Grenier aménagé de ${long(R.large)} sur ${long(R.dedans)}`;
const hauteurs=R=>`${long(R.haut)} sous le plafond${R.plat>1?`, plat sur ${long(R.plat)}`:''} ; genoux de ${long(R.genou)}`;
const decrire=R=>`${R.fermes} ferme${R.fermes>1?'s':''} de grenier ${etendue(R)} : une pièce de ${long(R.large)} sur ${long(R.dedans)}, ${hauteurs(R)}.`;
const ditFenetre=f=>f?`${nombre(f[0])} × ${nombre(f[1])} po`:'aucune';
// Ce qu'il advient de la fenêtre de chaque bout, s'il y a lieu de le dire. `f` : ce qu'on a demandé.
const ditBouts=(R,q)=>[0,1].map(k=>{const b=bouts(R)[k];
  return R.sortes[k]===2?null:R.sortes[k]===1?`Le pignon ${du(b)} monte d’un trait jusqu’au toit : sa fenêtre ne se dessine pas encore, à confirmer.`:R.refusees[k]?`La fenêtre ${du(b)}, de ${ditFenetre(q?.f?.[k])}, ne laisse pas la place de son linteau : elle n’est pas dessinée.`:!R.fenetres[k]&&q?.f?.[k]!==0?`Aucune fenêtre ne tient ${a_(b)}.`:null}).filter(Boolean);

// Ce qu'un grenier demande et que le plan ne règle pas. `dort` : un logement, où l'on pourrait y dormir.
const aRegler=dort=>`À régler avec le fabricant des fermes et votre entrepreneur, car ce plan ne le fait pas : l’escalier qui y monte et sa trémie, entre des fermes conçues pour elle ; les charges d’un plancher habité ; l’isolant des genoux et des rampants, avec 2 1/2 po d’air au-dessus de lui${dort?' ; si l’on y dort, une fenêtre par où sortir et un avertisseur de fumée':''}.`;
// La même chose pour la fiche du fabricant, avec ce que le dessin a supposé.
const notes=R=>[`${titre(R)}, ${etendue(R)} : ${hauteurs(R)}. L’entrait porte un plancher habité, entre les genoux : surcharge, membrures, hauteur du talon, appuis et attaches au fabricant et à son ingénieur. Le dessin suppose un entrait de ${D.pouces(R.entrait)} et des arbalétriers de ${D.pouces(R.arbaletrier)}.`,
  ...(R.fenetres.some(Boolean)?[`Ferme${R.fenetres.every(Boolean)?'s':''} de pignon : ${R.fenetres.flatMap((f,k)=>f?[`laissez-y ${a_(bouts(R)[k])} la place d’une fenêtre de ${ditFenetre(f)}, l’appui à ${D.pouces(f[2])} du plancher du grenier`]:[]).join(' ; ')}.`]:[]),
  'Accès : aucun escalier n’est dessiné. Sa trémie coupe des entraits : elle se place entre des fermes conçues pour elle, avant la fabrication.',
  `Isolant des rampants : ${D.pouces(Math.max(0,R.arbaletrier-2.5))} entre les arbalétriers, une fois gardés les 2 1/2 po d’air au-dessus de lui (9.19.1.3.). Pour en mettre plus, demandez des arbalétriers plus hauts, ou ajoutez un isolant dessous.`];
// Ses mesures comme pièce, d'une face de mur à l'autre : plancher, plafond et murs en pieds carrés, plinthes en pieds.
const mesures=R=>{const S=surfaces(R);return{plancher:S.piece,plafond:S.rampants+S.plafond,murs:S.genoux+S.bouts+S.traits,plinthes:2*(R.large+R.dedans)/12}};

// Ce que la pièce demande de finir et d'isoler, en pieds carrés, ses fenêtres ôtées. `murs` : ses genoux et ses murs de bout ; un pignon d'un trait est à l'étage.
function surfaces(R){if(!R?.fait)return null;const A=R.aires,f=R.fenetres.reduce((s,f)=>s+(f?f[0]*f[1]/144:0),0),n=R.sortes.filter(t=>t!==1).length;
  return{plancher:A.plancher,piece:A.piece,genoux:A.genoux,rampants:A.rampants,plafond:A.plafond,bouts:n*A.bout-f,traits:(2-n)*A.bout,fenetres:f}}

const api={NUMERO,NB,MURS,PLANCHER,BORNES,ENTRAITS,FENETRE,FENETRE_D_OFFICE,lire,options,ouvertures,voulue,resultat,libre,largeurA,aireA,aireDebout,debout,admet,fenetres,longueur,plancher,couvre,porte,visite,refus,LUCARNE,ditLucarnes,perdu,titre,hauteurs,decrire,etendue,bout,bouts,du,a_,ditFenetre,ditBouts,aRegler,notes,mesures,surfaces,long,pente,lier};
if(typeof module!=='undefined')module.exports=api;else racine.Grenier=api;
})(typeof window!=='undefined'?window:globalThis);
