// Les fermes de toit à faire fabriquer : leurs modèles, leurs repères, leur profil et ce qui les attache, tirés de la disposition du module.
// Rien ici ne calcule une section, un nombre de plis ni un connecteur : c'est au fabricant et à son ingénieur. Les mesures sont en pouces.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
// Vingt nombres par ferme, dans l'ordre de `c_disposition`.
const NB=20,REGULIERE=0,PIGNON=1,TRONQUEE=2,CROUPE=3,JONCTION=4,EMPANNON=5,FAITIER=6,NOUE=7,DEMI=8;
// Les repères d'un plan de montage de MiTek Canada : FM maîtresse, F ferme (G à la fin pour un pignon), M empannon, AR arêtier de coin, N noue.
const SORTES=[
 {nom:'Ferme',plusieurs:'Fermes',lettre:'F'},{nom:'Ferme de pignon',plusieurs:'Fermes de pignon',lettre:'F'},{nom:'Ferme tronquée',plusieurs:'Fermes tronquées',lettre:'F'},
 {nom:'Ferme maîtresse de croupe',plusieurs:'Fermes maîtresses de croupe',lettre:'FM'},{nom:'Ferme maîtresse de noue',plusieurs:'Fermes maîtresses de noue',lettre:'FM'},
 {nom:'Empannon',plusieurs:'Empannons',lettre:'M'},{nom:'Empannon faîtier',plusieurs:'Empannons faîtiers',lettre:'AR'},
 {nom:'Ferme de noue',plusieurs:'Fermes de noue',lettre:'N'},{nom:'Demi-ferme',plusieurs:'Demi-fermes',lettre:'D'}];
const maitresse=f=>f.sorte===CROUPE||f.sorte===JONCTION;

function lire(v,n){
  const r=[];for(let i=0;i<n;i++){const o=i*NB;r.push({i,toit:v[o],sorte:v[o+1],plis:v[o+2],portee:v[o+3],haut:v[o+4],plat:v[o+5],talon:[v[o+6],v[o+7]],pente:v[o+8],debord:[v[o+9],v[o+10]],a:[v[o+11],v[o+12]],b:[v[o+13],v[o+14]],appui:[v[o+15],v[o+16]],modele:v[o+17],cime:v[o+18],base:v[o+19]})}
  return r}

// Un modèle par forme. Leur ordre : toit principal d'abord, puis du plus grand au plus petit ; un pignon porte le numéro de sa ferme régulière.
function modeles(F,principal=0){
  const par=new Map();for(const f of F){const m=par.get(f.modele);if(m){m.n++;m.fermes.push(f)}else par.set(f.modele,{...f,n:1,fermes:[f]})}
  const rang=[1,2,3,0,0,4,5,6,7],L=[...par.values()].sort((a,b)=>(a.toit!==principal)-(b.toit!==principal)||b.toit-a.toit||rang[a.sorte]-rang[b.sorte]||b.portee-a.portee||b.haut-a.haut);
  const compte={},frere=m=>L.find(o=>o.sorte===REGULIERE&&o.toit===m.toit&&Math.abs(o.portee-m.portee)<.1&&Math.abs(o.pente-m.pente)<1e-4);
  const numero=m=>{const l=SORTES[m.sorte].lettre;return l+(compte[l]=(compte[l]||0)+1)};
  for(const m of L)if(m.sorte!==PIGNON)m.repere=numero(m);
  for(const m of L)if(m.sorte===PIGNON){const o=frere(m);if(o&&!L.some(q=>q!==m&&q.repere===o.repere+'G'))m.repere=o.repere+'G';else m.repere=numero(m)+'G'}
  for(const m of L)for(const f of m.fermes)f.repere=m.repere;
  return L}

// La pente en pouces par pied, comme on la dit : 6/12. Celle d'un empannon faîtier se mesure le long de la diagonale.
const pente=m=>{const v=m.pente*12;return`${Math.abs(v-Math.round(v))<.005?Math.round(v):v.toFixed(2).replace('.',',')}/12`};
// Ce qu'un fabricant veut savoir d'un modèle, en une ligne.
function decrire(m){
  const r=[`${m.sorte===FAITIER?'longueur':'portée'} de ${D.pieds(m.portee)}`,`pente ${pente(m)}`];
  if(m.plat>1)r.push(`dessus plat de ${D.pieds(m.plat)}`);
  r.push(`hauteur de ${m.haut<24?D.pouces(m.haut):D.pieds(m.haut)}`);
  if(m.plis>1)r.push(`${m.plis} plis, à confirmer`);
  return r.join(', ')}

// Le contour d'un profil, `x` le long de la ferme et `y` depuis le dessous de l'entrait : le dessus des membrures, puis l'entrait.
function profil(m){
  const c=3.5*Math.hypot(1,m.pente),P=[[0,m.talon[0]]];
  if(m.sorte===EMPANNON||m.sorte===FAITIER||m.sorte===DEMI)P.push([m.portee,m.talon[1]]);
  else{P.push([m.cime,m.haut]);if(m.plat>.5)P.push([m.cime+m.plat,m.haut]);P.push([m.portee,m.talon[1]])}
  const bout=(p,q,d)=>d>.5?[p[0]+(p[0]<q[0]?-d:d),p[1]-Math.abs((q[1]-p[1])/(q[0]-p[0]))*d]:null,g=bout(P[0],P[1],m.debord[0]),d=bout(P[P.length-1],P[P.length-2],m.debord[1]);
  return{dessus:[...(g?[g]:[]),...P,...(d?[d]:[])],epais:c,entrait:[[0,0],[m.portee,0]],droite:m.talon[1]>m.talon[0]+6&&P.length===2}}

// Ce qui attache les fermes : un étrier par bout porté, et le 2 × 4 continu au pied de chaque ferme de noue.
function attaches(F){
  const r={empannon:0,ferme:0,faitier:0,lien:0};
  for(const f of F){for(const a of f.appui)if(a>=0)r[f.sorte===FAITIER?'faitier':f.sorte===EMPANNON?'empannon':'ferme']+=1;if(f.sorte===NOUE)r.lien+=f.portee}
  return r}

// Les fermes de même modèle qui se suivent ne reçoivent qu'une étiquette : F2 (5).
function suites(F){
  const r=[],pris=new Set();
  for(const f of F){if(pris.has(f.i))continue;pris.add(f.i);const l=[f],u=[f.b[0]-f.a[0],f.b[1]-f.a[1]],n=Math.hypot(...u)||1,m=[-u[1]/n,u[0]/n];
    for(let suite=true;suite;){suite=false;const k=l[l.length-1];
      for(const o of F){if(pris.has(o.i)||o.modele!==f.modele)continue;const w=[o.b[0]-o.a[0],o.b[1]-o.a[1]],q=Math.hypot(...w)||1,s=Math.abs(u[0]*w[1]-u[1]*w[0])/n/q<.01,c=p=>[(p.a[0]+p.b[0])/2,(p.a[1]+p.b[1])/2],d=[c(o)[0]-c(k)[0],c(o)[1]-c(k)[1]];
        if(s&&Math.abs(Math.abs(d[0]*m[0]+d[1]*m[1])-24)<24.1&&Math.abs(d[0]*u[0]+d[1]*u[1])/n<3){l.push(o);pris.add(o.i);suite=true;break}}}
    r.push({repere:f.repere,sorte:f.sorte,n:l.length,fermes:l,milieu:l[(l.length-1)>>1]})}
  return r}

// Place une étiquette par suite, sans qu'elles se touchent. `P` passe d'un point du plan à l'écran ; `taille` donne la largeur et la hauteur d'un
// texte ; `pris`, les rectangles déjà occupés ; `dehors`, de combien sortir des murs, en pouces. Les petits empannons se nomment au dehors, près du coin.
function etiqueter(S,P,taille,pris=[],dehors=30){
  const r=[],boites=pris.map(b=>[...b]),touche=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  const ordre=[...S].sort((a,b)=>b.n-a.n||b.milieu.portee-a.milieu.portee);
  for(const s of ordre){const f=s.milieu,t=s.repere+(s.n>1?` (${s.n})`:''),[w,h]=taille(t),petite=s.sorte===EMPANNON&&s.n<4||s.sorte===FAITIER,l=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1])||1,en=v=>[f.a[0]+(f.b[0]-f.a[0])*v,f.a[1]+(f.b[1]-f.a[1])*v];
    const ou=(petite?[-dehors/l,-(dehors+14)/l,-(dehors+28)/l,.5]:s.sorte===EMPANNON?[.5,.4,.6]:[.3,.7,.22,.78,.4,.6,.5,.14,.86]).concat([.5]);let choix=null;
    for(const v of ou){const[x,y]=P(en(v)),b=[x-w/2-1,y-h/2-1,x+w/2+1,y+h/2+1];if(!choix)choix={x,y,b};if(!boites.some(o=>touche(o,b))){choix={x,y,b,libre:true};break}}
    boites.push(choix.b);r.push({...s,texte:t,x:choix.x,y:choix.y,w,h,serre:!choix.libre})}
  return r}

const api={NB,SORTES,REGULIERE,PIGNON,TRONQUEE,CROUPE,JONCTION,EMPANNON,FAITIER,NOUE,DEMI,maitresse,lire,modeles,pente,decrire,profil,attaches,suites,etiqueter};
if(typeof module!=='undefined')module.exports=api;else racine.Fermes=api;
})(typeof window!=='undefined'?window:globalThis);
