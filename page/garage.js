// Le garage attaché dont la dalle est plus basse que le plancher de la maison : où passe la limite entre les deux.
// Aucun affichage ici : seulement de la géométrie, pour pouvoir la vérifier à part. Tout est en pouces.
(function(racine){
'use strict';
const Pieces=typeof module!=='undefined'?require('./pieces.js'):racine.Pieces;
// L'usage est de 18 à 24 po, trois marches environ. Le reste se saisit quand même, dans ces bornes. Un bout de mur plus court que `BOUT` suit son voisin.
const MIN=1,MAX=48,USAGE=[18,24],BOUT=6,FIN=1e-6;
const lire=v=>Number.isFinite(v)&&v>=MIN?Math.min(MAX,Math.round(v*16)/16):0;
// Au seizième, ce qui n'en est qu'à un cheveu : un mur placé en fractions du dessin.
const net=v=>{const r=Math.round(v*16)/16;return Math.abs(r-v)<.01?r:v};
const aire=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;

// Les pièces d'un niveau qui sont au garage : celles qu'une porte de garage ou leur nom désigne, et les petits espaces qui ne touchent qu'à elles.
function pieces(P){const g=new Set(P.pieces.filter(p=>p.garage)),voisins=p=>P.pieces.filter(o=>o!==p&&o.faces.some(f=>f.z>=0&&p.faces.some(v=>v.z===f.z)));
  for(const p of P.pieces)if(p.gaine&&!g.has(p)){const v=voisins(p).filter(o=>!o.gaine);if(v.length&&v.every(o=>g.has(o)))g.add(p)}
  return g}

// Ce que ces pièces occupent, en trapèzes, avec les murs qui ne bordent qu'elles et l'épaisseur de ceux du contour `C`. Le mur mitoyen reste à la maison :
// la limite est sa face du côté du garage. À un angle rentrant, le carré du coin va à celui des deux murs qui y passe.
function region(P,C,g){
  const f=p=>g.has(p),T=[...g].flatMap(p=>p.t),au=new Map();
  for(const p of P.pieces)for(const v of p.faces)if(v.z>=0){if(!au.has(v.z))au.set(v.z,new Set());au.get(v.z).add(p)}
  T.push(...P.murs.filter(t=>au.has(t.z)&&[...au.get(t.z)].every(f)));
  C.forEach((p,i)=>{const q=C[(i+1)%C.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],s=v=>(v[0]-p[0])*u[0]+(v[1]-p[1])*u[1],A=P.In[i],B=P.In[(i+1)%C.length],e=(A[1]-p[1])*u[0]-(A[0]-p[0])*u[1];
    if(e<FIN)return;const deb=s(A),fin=s(B),m=(x,t)=>[p[0]+u[0]*x-u[1]*t,p[1]+u[1]*x+u[0]*t],L=[];let t=null;
    for(const v of P.pieces.flatMap(o=>o.faces.filter(v=>v.z<0&&v.i===i).map(v=>({de:v.de,a:v.a,o}))).sort((a,b)=>a.de-b.de)){if(!f(v.o)){t=null;continue}if(t)t.a=v.a;else L.push(t={de:v.de,a:v.a})}
    for(const v of L){const x=v.de<=deb+.01,y=v.a>=fin-.01,a=v.de<BOUT?0:Math.min(v.de,l),b=v.a>l-BOUT?l:Math.max(v.a,0);
      T.push(...Pieces.morceaux([m(x?0:a,0),m(y?l:b,0),m(y?fin:b,e),m(x?deb:a,e)].filter((p,j,Q)=>{const q=Q[(j+1)%4];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4})))}});
  return T}

// Ce qui reste du contour `C` hors des trapèzes `T` : une boucle par morceau, dans le sens antihoraire, sans points en ligne.
function reste(C,T){
  const{rangs,R}=Pieces.trancher([{p:C,g:0},...T.map(t=>({p:[[t.a0,t.y0],[t.b0,t.y0],[t.b1,t.y1],[t.a1,t.y1]].filter((p,j,Q)=>{const q=Q[(j+1)%4];return Math.hypot(p[0]-q[0],p[1]-q[1])>FIN}),g:1}))],w=>w[0]>0&&!w[1]?1:0,2),B=[];
  // Le bord : les côtés des tranches, puis, d'une tranche à l'autre, ce que l'une a et que l'autre n'a pas.
  for(const r of rangs)for(const t of r){B.push([[t.a1,t.y1],[t.a0,t.y0]],[[t.b0,t.y0],[t.b1,t.y1]])}
  for(let j=0;j<=rangs.length;j++){const haut=(rangs[j]||[]).map(t=>[t.a0,t.b0]),bas=(rangs[j-1]||[]).map(t=>[t.a1,t.b1]),X=[...new Set([...haut,...bas].flat())].sort((a,b)=>a-b),dans=(L,x)=>L.some(([a,b])=>x>a&&x<b);
    for(let i=0;i+1<X.length;i++){if(X[i+1]-X[i]<1e-5)continue;const x=(X[i]+X[i+1])/2,h=dans(haut,x),b=dans(bas,x);if(h!==b)B.push(h?[[X[i],R[j]],[X[i+1],R[j]]]:[[X[i+1],R[j]],[X[i],R[j]]])}}
  // Bout à bout : de chaque point, le bord qui tourne le plus à droite, pour que deux morceaux qui se touchent par un coin restent deux.
  const libres=B.filter(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])>1e-5),pres=(p,q)=>Math.abs(p[0]-q[0])<1e-3&&Math.abs(p[1]-q[1])<1e-3,boucles=[];
  while(libres.length){const b=libres.pop(),L=[b[0]];let[p,q]=b;
    for(let n=0;n<4000&&!pres(q,L[0]);n++){const S=libres.map((e,i)=>({e,i})).filter(({e})=>pres(e[0],q));if(!S.length)break;const v=Math.atan2(q[1]-p[1],q[0]-p[0]),tour=({e})=>{const a=Math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0])-v;return Math.atan2(Math.sin(a),Math.cos(a))},c=S.sort((a,b)=>tour(a)-tour(b))[0];libres.splice(c.i,1);L.push(q);p=c.e[0];q=c.e[1]}
    boucles.push(droit(L))}
  return boucles.filter(L=>L.length>2&&Math.abs(aire(L))>1)}
function droit(L){let P=L.slice();for(let change=true;change&&P.length>2;){change=false;for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(Math.hypot(c[0]-b[0],c[1]-b[1])<.01||Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))<.005*Math.max(l,1)){P.splice(i,1);change=true;break}}}return P}

// La maison sans son garage. `P` : les pièces du rez-de-chaussée, qui disent `garage` et `gaine` ; `C` : son contour, dans le sens antihoraire. Rend {maison} ou, quand
// il n'y a rien à baisser, {non} qui dit pourquoi : « aucun » garage, « seul » quand rien d'autre ne l'accompagne. `autour` : les pièces que le garage coupe de la
// maison ; elles restent à la hauteur de sa dalle.
function separer(P,C){
  const g=pieces(P);if(!g.size)return{non:'aucun'};if(P.pieces.every(p=>g.has(p)||p.gaine))return{non:'seul'};
  const B=reste(C,region(P,C,g)).filter(L=>aire(L)>0).sort((a,b)=>aire(b)-aire(a));if(!B.length||B[0].length>200)return{non:'seul'};
  const maison=B[0].map(p=>p.map(net)),dedans=(Q,[x,y])=>{let r=false;Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length];if(a[1]>y!==b[1]>y&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))r=!r});return r};
  return{maison,garages:[...g],autour:P.pieces.filter(p=>!g.has(p)&&!p.gaine&&!dedans(maison,Pieces.rectangle(p).c))}}

// Les bouts d'un mur de longueur `L`, de gauche à droite : ceux du garage, `P`, et ce qui reste à la maison. `bas` : de combien chacun pose plus bas que le plancher.
function bouts(P,L){if(!P?.length)return[{a:0,b:L,bas:0}];const r=[];let s=0;for(const q of P){if(q.a>s+.01)r.push({a:s,b:q.a,bas:0});r.push({a:q.a,b:q.b,bas:q.d});s=q.b}if(L>s+.01)r.push({a:s,b:L,bas:0});return r}
// Les mêmes, avec ce qu'une ouverture y a de place, de `g` à `d` : `plage`, celle du mur entier. À la limite, chaque côté garde ses poteaux.
const POTEAUX=4.5,places=(P,L,[g,d])=>bouts(P,L).map((q,j,B)=>({...q,g:j?q.a+POTEAUX:g,d:j<B.length-1?q.b-POTEAUX:d}));
// Ce que le garage ajoute à l'aire d'un mur, entre deux points de sa longueur.
const enPlus=(P,de,a)=>(P||[]).reduce((s,q)=>s+Math.max(0,Math.min(a,q.b)-Math.max(de,q.a))*q.d,0);

// ── Ce qu'il faut dire d'un garage plus bas ── `d` : de combien ; `sol` : la hauteur du terrain, du plancher de la maison ; `marches` : si l'on y passe ;
// `autour`, `coupes` : les noms des pièces qu'il enferme, les numéros des murs intérieurs que sa limite traverse ; `escalier` : il part du garage ; `dit` écrit
// une mesure, et `liste` une suite. Rend [gravité, texte, article] : 2 pour ce qui est à changer, 1 pour ce qui reste à confirmer.
const CONTREMARCHE=200/25.4,DEGAGE=200/25.4,contremarches=d=>Math.ceil(d/CONTREMARCHE-.001);
function constats({d,sol,marches,autour=[],coupes=[],escalier,dit,liste}){
  const r=[],hors=-d-sol,n=contremarches(d),s=l=>l.length>1?'s':'';
  if(hors<-.01)r.push([2,`Garage : sa dalle serait à ${dit(-hors)} sous le terrain. Montez-la, ou sortez la fondation davantage du sol.`,'hors des tableaux']);
  else if(hors<DEGAGE-.05)r.push([1,`Garage : sa dalle est à ${dit(hors)} au-dessus du terrain, et un revêtement sensible à l’eau, comme le bois, se tient à 7 7/8 po (200 mm) du sol. Un muret de béton sous ces murs, ou un terrain plus bas : à confirmer.`,'9.27.2.4. 1)']);
  if(marches)r.push([1,`Du garage à la maison, il y a ${dit(d)} à monter : ${n>1?`${n} contremarches`:'une contremarche'} au moins, de 7 7/8 po (200 mm) au plus. ${n>1?'Ces marches ne sont':'Cette marche n’est'} pas au plan : à confirmer.`,'9.8.4.1.']);
  if(escalier)r.push([2,`L’escalier part du garage, dont la dalle est plus basse de ${dit(d)} : ses contremarches sont comptées du plancher de la maison. Déplacez-le, ou faites-le recalculer.`,'9.8.4.1.']);
  if(coupes.length)r.push([2,`Mur${s(coupes)} intérieur${s(coupes)} ${liste(coupes)} : ${coupes.length>1?'chacun va':'il va'} de la maison au garage, d’un plancher à l’autre. Arrêtez-le à la limite, et tracez l’autre bout à part.`,'hors des tableaux']);
  if(autour.length)r.push([1,`${liste(autour)} : le garage ${autour.length>1?'les sépare':'la sépare'} de la maison, et ${autour.length>1?'elles restent':'elle reste'} à la hauteur de sa dalle.`,'hors des tableaux']);
  return r}

// Le nom de chaque côté de la maison seule `Q`, pris au côté du contour `C` dont il suit la ligne ; rien pour ceux qui longent le garage.
const nommer=(Q,C,noms)=>Q.map((p,i)=>{const q=Q[(i+1)%Q.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
  const j=C.findIndex((a,j)=>{const b=C[(j+1)%C.length],s=v=>(v[0]-p[0])*u[0]+(v[1]-p[1])*u[1],d=v=>Math.abs((v[0]-p[0])*u[1]-(v[1]-p[1])*u[0]);return d(a)<.05&&d(b)<.05&&s(b)>s(a)&&Math.min(s(b),l)-Math.max(s(a),0)>.5});return j<0?null:noms[j]});

const api={nommer,constats,contremarches,lire,separer,pieces,region,reste,aire,bouts,places,enPlus,POTEAUX,MIN,MAX,USAGE,BOUT};
if(typeof module!=='undefined')module.exports=api;else racine.Garage=api;
})(typeof window!=='undefined'?window:globalThis);
