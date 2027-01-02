// Les fermes de toit à faire fabriquer : leurs modèles, leurs repères, leur profil et ce qui les attache, tirés de la disposition du module.
// Rien ici ne calcule une section, un nombre de plis ni un connecteur : c'est au fabricant et à son ingénieur. Les mesures sont en pouces.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
// Vingt nombres par ferme, dans l'ordre de `c_disposition`.
const NB=20,REGULIERE=0,PIGNON=1,TRONQUEE=2,CROUPE=3,JONCTION=4,EMPANNON=5,FAITIER=6,NOUE=7,DEMI=8,CISEAUX=9,CATHEDRALE=10,PLATEAU=11,GRENIER=12;
// Les repères d'un plan de montage de MiTek Canada : FM maîtresse, F ferme (G à la fin pour un pignon), M empannon, AR arêtier de coin, N noue.
const SORTES=[
 {nom:'Ferme',plusieurs:'Fermes',lettre:'F'},{nom:'Ferme de pignon',plusieurs:'Fermes de pignon',lettre:'F'},{nom:'Ferme tronquée',plusieurs:'Fermes tronquées',lettre:'F'},
 {nom:'Ferme maîtresse de croupe',plusieurs:'Fermes maîtresses de croupe',lettre:'FM'},{nom:'Ferme maîtresse de noue',plusieurs:'Fermes maîtresses de noue',lettre:'FM'},
 {nom:'Empannon',plusieurs:'Empannons',lettre:'M'},{nom:'Empannon faîtier',plusieurs:'Empannons faîtiers',lettre:'AR'},
 {nom:'Ferme de noue',plusieurs:'Fermes de noue',lettre:'N'},{nom:'Demi-ferme',plusieurs:'Demi-fermes',lettre:'D'},
 // À plafond en pente : leur entrait suit une ligne brisée au lieu d'être de niveau.
 {nom:'Ferme en ciseaux',plusieurs:'Fermes en ciseaux',lettre:'F'},{nom:'Ferme cathédrale',plusieurs:'Fermes cathédrales',lettre:'F'},{nom:'Ferme à plateau',plusieurs:'Fermes à plateau',lettre:'F'},
 // Son entrait porte le plancher d'une pièce.
 {nom:'Ferme de grenier',plusieurs:'Fermes de grenier',lettre:'F'}];
const maitresse=f=>f.sorte===CROUPE||f.sorte===JONCTION,enPente=f=>f.sorte>=CISEAUX&&f.sorte<=PLATEAU;

function lire(v,n){
  const r=[];for(let i=0;i<n;i++){const o=i*NB;r.push({i,toit:v[o],sorte:v[o+1],plis:v[o+2],portee:v[o+3],haut:v[o+4],plat:v[o+5],talon:[v[o+6],v[o+7]],pente:v[o+8],debord:[v[o+9],v[o+10]],a:[v[o+11],v[o+12]],b:[v[o+13],v[o+14]],appui:[v[o+15],v[o+16]],modele:v[o+17],cime:v[o+18],base:v[o+19]})}
  return r}

// Deux fermes de même sorte et de mêmes mesures à 3/8 po près : le fabricant n'en fait qu'un modèle.
const pareilles=(a,b)=>a.toit===b.toit&&a.sorte===b.sorte&&a.plis===b.plis&&Math.abs(a.pente-b.pente)<1e-3&&[[a.portee,b.portee],[a.haut,b.haut],[a.plat,b.plat],[a.cime,b.cime],[a.base,b.base],...[0,1].flatMap(i=>[[a.talon[i],b.talon[i]],[a.debord[i],b.debord[i]]])].every(([u,v])=>Math.abs(u-v)<.375);

// Un modèle par forme. Leur ordre : toit principal d'abord, puis du plus grand au plus petit ; un pignon porte le numéro de sa ferme régulière.
function modeles(F,principal=0){
  // Le modèle le plus nombreux donne ses mesures à ceux qui lui ressemblent.
  const nombre=new Map();for(const f of F)nombre.set(f.modele,(nombre.get(f.modele)||0)+1);
  const types=[...nombre.keys()].sort((a,b)=>nombre.get(b)-nombre.get(a)||a-b),un=new Map(types.map(m=>[m,F.find(f=>f.modele===m)])),vers=new Map(),tete=[];
  for(const m of types){const o=tete.find(q=>pareilles(un.get(q),un.get(m)));if(o==null)tete.push(m);vers.set(m,o??m)}
  for(const f of F)f.modele=vers.get(f.modele);F=[...F].sort((a,b)=>(un.get(b.modele)===b)-(un.get(a.modele)===a));
  const par=new Map();for(const f of F){const m=par.get(f.modele);if(m){m.n++;m.fermes.push(f)}else par.set(f.modele,{...f,n:1,fermes:[f]})}
  const rang=[1,2,3,0,0,4,5,6,7,.5,.5,.5,.5],L=[...par.values()].sort((a,b)=>(a.toit!==principal)-(b.toit!==principal)||b.toit-a.toit||rang[a.sorte]-rang[b.sorte]||b.portee-a.portee||b.haut-a.haut);
  const compte={},frere=m=>L.find(o=>o.sorte===REGULIERE&&o.toit===m.toit&&Math.abs(o.portee-m.portee)<.1&&Math.abs(o.pente-m.pente)<1e-4);
  const numero=m=>{const l=SORTES[m.sorte].lettre;return l+(compte[l]=(compte[l]||0)+1)};
  for(const m of L)if(m.sorte!==PIGNON)m.repere=numero(m);
  for(const m of L)if(m.sorte===PIGNON){const o=frere(m);if(o&&!L.some(q=>q!==m&&q.repere===o.repere+'G'))m.repere=o.repere+'G';else m.repere=numero(m)+'G'}
  for(const m of L)for(const f of m.fermes)f.repere=m.repere;
  return L}

// La pente en pouces par pied, comme on la dit : 6/12. Celle d'un empannon faîtier se mesure le long de la diagonale.
const pente=m=>{const v=m.pente*12;return`${Math.abs(v-Math.round(v))<.005?Math.round(v):v.toFixed(2).replace('.',',')}/12`};
// Le plafond d'une ferme en ciseaux, cathédrale ou à plateau, pour son fabricant : `plafond` {p, debut, fin, monte, portee, ep}, en pouces, la pente
// par pied. La hauteur est celle du dessous de l'entrait au milieu, mesurée de ses appuis.
const ditPlafond=q=>`plafond à ${Math.abs(q.p-Math.round(q.p))<.005?Math.round(q.p):q.p.toFixed(2).replace(/0$/,'').replace('.',',')}/12${q.debut>q.ep+.1?` à partir de ${D.pieds(Math.round(q.debut*16)/16)} du nu extérieur`:''}, milieu à ${D.pieds(Math.round(q.monte*16)/16)} au-dessus des appuis`;
// La pièce d'une ferme de grenier : `grenier` {large, haut, genou, plat, entrait, arbaletrier}, en pouces. Les deux sections ne sont qu'un point de départ.
const nominal=v=>`2 × ${Math.round(v+.6)}`,ditGrenier=q=>`pièce de ${D.pieds(q.large)} de large, ${D.pieds(q.haut)} du plancher au plafond${q.plat>1?`, plat sur ${D.pieds(Math.round(q.plat*16)/16)}`:''}, genoux de ${D.pieds(Math.round(q.genou*16)/16)} ; entrait en ${nominal(q.entrait)} au dessin`;
// Sous un toit à deux pentes, `base` est la pente de l'autre côté du faîte ; sous une mansarde, celle du haut, et `pente` celle du bas. `ditPentes` :
// « pente 6/12 », ou « pentes 6/12 et 4/12 ».
const autrePente=m=>m.sorte<=PIGNON&&m.base>0?m.base:0;
const ditPentes=m=>{const o=autrePente(m);return o?`pentes ${pente(m)} et ${pente({pente:o})}`:`pente ${pente(m)}`};
// Où se brise la membrure d'une mansarde, d'un bout : là où ses deux pentes se rencontrent. Zéro quand la première monte droit au faîte.
const bris=m=>{const o=autrePente(m);return!o||m.talon[0]+m.pente*m.cime-m.haut<1?0:(m.haut-o*m.cime-m.talon[0])/(m.pente-o)};
const ditFaite=(m,bout='d’un bout')=>bris(m)?`bris à ${D.pieds(Math.round(bris(m)*16)/16)} de chaque bout`:`faîte à ${D.pieds(Math.round(m.cime*16)/16)} ${bout}`;
// Ce qu'un fabricant veut savoir d'un modèle, en une ligne.
function decrire(m){
  const r=[`${m.sorte===FAITIER?'longueur':'portée'} de ${D.pieds(m.portee)}`,ditPentes(m)];
  if(autrePente(m))r.push(ditFaite(m));
  if(m.plat>1)r.push(`dessus plat de ${D.pieds(m.plat)}`);
  if(m.plafond)r.push(ditPlafond(m.plafond));
  if(m.grenier)r.push(ditGrenier(m.grenier));
  r.push(`hauteur de ${m.haut<24?D.pouces(m.haut):D.pieds(m.haut)}`);
  if(m.plis>1)r.push(`${m.plis} plis, à confirmer`);
  return r.join(', ')}

// L'entrait d'une ferme : de niveau, ou en ligne brisée sous un plafond en pente, ses morceaux joints dans la bissectrice de chaque pli.
function entrait(m){
  const q=m.plafond,w=m.portee,e=m.grenier?.entrait??3.5;if(!q)return[[0,0],[w,0],[w,e],[0,e]];
  const k=q.p/12,c=e*Math.hypot(1,k),d=(c-e)/k,plat=q.fin<w/2-.1,entier=L=>[...L,...L.slice(0,plat?undefined:-1).reverse().map(([a,b])=>[w-a,b])];
  return[...entier([[0,0],[q.debut,0],[plat?q.fin:w/2,q.monte]]),...entier([[0,e],[q.debut-d,e],plat?[q.fin-d,q.monte+e]:[w/2,q.monte+c]]).reverse()]}

// Le dessous d'une membrure de 2 × 4 qui suit la ligne `L` : d'aplomb à ses bouts, dans la bissectrice à chaque changement de pente.
function dessousDe(L){const s=L.slice(1).map((p,i)=>(p[1]-L[i][1])/(p[0]-L[i][0])),e=p=>3.5*Math.hypot(1,p);
  return L.map(([a,b],i)=>{const g=s[i-1],d=s[i];if(g==null||d==null||Math.abs(g-d)<1e-4)return[a,b-e(g??d)];const x=(e(g)-e(d))/(g-d);return[a+x,b+g*x-e(g)]})}
// Les membrures d'une ferme de grenier que son contour ne dit pas : les arbalétriers, plus larges que le talon, les poteaux des genoux, le faux entrait et le poinçon ; puis la pièce.
function chambre(m){
  const q=m.grenier,w=m.portee,s=m.pente,k=Math.hypot(1,s),sous=x=>m.talon[0]-q.arbaletrier*k+s*x,e=q.entrait,sol=e+.71875,bk=(w-q.large)/2,bas=sol+q.haut,haut=bas+5.5,x0=(e-sous(0))/s,a=(bas-sous(0))/s,b=(haut-sous(0))/s,miroir=L=>L.map(([x,y])=>[w-x,y]).reverse(),
    demi=[[[e/s,e],[x0,e],[w/2,sous(w/2)],[w/2,m.haut],[e/s,m.talon[0]+e]],[[bk-3.5,e],[bk,e],[bk,sous(bk)],[bk-3.5,sous(bk-3.5)]]],t=Math.max(bk,a),u=Math.max(bk,b);
  return{membrures:[...demi,...demi.map(miroir),[[t,bas],[w-t,bas],...(u>t?[[w-u,haut],[u,haut]]:[[w-t,haut],[t,haut]])],...(sous(w/2)>haut+4?[[[w/2-1.75,haut],[w/2+1.75,haut],[w/2+1.75,sous(w/2-1.75)],[w/2-1.75,sous(w/2-1.75)]]]:[])],
    piece:[[bk,sol],[w-bk,sol],[w-bk,sol+q.genou],[w-t,bas],[t,bas],[bk,sol+q.genou]]}}

// Le contour d'un profil, `x` le long de la ferme et `y` depuis ses appuis : le dessus des membrures, puis l'entrait, en polygone fermé. L'entrait d'un
// empannon de coin dépasse sa membrure du haut, qui s'arrête à l'empannon faîtier : il continue jusqu'à la ferme maîtresse.
function profil(m){
  const c=3.5*Math.hypot(1,m.pente),P=[[0,m.talon[0]]];
  if(m.sorte===EMPANNON||m.sorte===FAITIER||m.sorte===DEMI)P.push([m.cime>1?Math.min(m.cime,m.portee):m.portee,m.talon[1]]);
  else{const d=bris(m),h=m.talon[0]+m.pente*d;if(d)P.push([d,h]);P.push([m.cime,m.haut]);if(m.plat>.5)P.push([m.cime+m.plat,m.haut]);if(d)P.push([m.portee-d,h]);P.push([m.portee,m.talon[1]])}
  const bout=(p,q,d)=>d>.5?[p[0]+(p[0]<q[0]?-d:d),p[1]-Math.abs((q[1]-p[1])/(q[0]-p[0]))*d]:null,g=bout(P[0],P[1],m.debord[0]),d=bout(P[P.length-1],P[P.length-2],m.debord[1]);
  const dessus=[...(g?[g]:[]),...P,...(d?[d]:[])];
  // Le dessous des membrures du haut. Entre deux pentes, elles se joignent dans la bissectrice : la pointe du dessous n'est plus à l'aplomb du faîte.
  const dessous=autrePente(m)?dessousDe(dessus):dessus.map(([a,b])=>[a,b-c]);
  return{dessus,dessous,epais:c,entrait:entrait(m),...(m.grenier?{chambre:chambre(m)}:{}),droite:m.talon[1]>m.talon[0]+6&&P.length===2}}

// Ce qui attache les fermes : un étrier par bout que porte une ferme maîtresse, et le 2 × 4 continu au pied de chaque ferme de noue. La membrure
// d'un empannon de coin se cloue à l'empannon faîtier ; son entrait, quand il continue jusqu'à la ferme maîtresse, y veut son étrier.
function attaches(F){
  const r={empannon:0,ferme:0,faitier:0,lien:0};
  const g=new Map(F.map(f=>[f.i,f])),touche=(m,p)=>{const u=[m.b[0]-m.a[0],m.b[1]-m.a[1]],l=Math.hypot(...u)||1;return Math.abs((p[0]-m.a[0])*u[1]-(p[1]-m.a[1])*u[0])/l<m.plis*.75+.5};
  const portee=(f,a,e)=>{const o=g.get(a);return!!o&&(maitresse(o)||f.sorte===EMPANNON&&o.sorte===FAITIER&&o.appui.some(k=>g.has(k)&&maitresse(g.get(k))&&touche(g.get(k),e?f.b:f.a)))};
  for(const f of F){for(const[e,a]of f.appui.entries())if(a>=0&&portee(f,a,e))r[f.sorte===FAITIER?'faitier':f.sorte===EMPANNON?'empannon':'ferme']+=1;if(f.sorte===NOUE)r.lien+=f.portee}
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

// Où marquer les fermes sur la sablière de chaque mur, à leur axe, depuis le mur voisin : « 2 pi, 4 pi 3/4 po, puis aux 24 po de 6 pi à 34 pi ».
// `cotes` : les côtés du toit, chacun de `p` à `q`, avec son nom. Les murs qui se marquent pareil depuis le même mur vont ensemble.
function marques(F,cotes){
  const r=[],n=cotes.length;
  cotes.forEach((c,i)=>{const l=Math.hypot(c.q[0]-c.p[0],c.q[1]-c.p[1])||1,u=[(c.q[0]-c.p[0])/l,(c.q[1]-c.p[1])/l],envers=u[0]<-.01||Math.abs(u[0])<=.01&&u[1]<0,s=[];
    for(const f of F){const w=[f.b[0]-f.a[0],f.b[1]-f.a[1]];if(f.sorte===FAITIER||Math.abs(w[0]*u[1]-w[1]*u[0])<.05*Math.hypot(...w))continue;[f.a,f.b].forEach((p,e)=>{if(f.appui[e]!==-1)return;const w=[p[0]-c.p[0],p[1]-c.p[1]],t=w[0]*u[0]+w[1]*u[1];if(Math.abs(w[0]*u[1]-w[1]*u[0])<1.1&&t>-.1&&t<l+.1)s.push(Math.round((envers?l-t:t)*16)/16)})}
    if(!s.length)return;const v=[...new Set(s)].sort((a,b)=>a-b),de=cotes[envers?(i+1)%n:(i+n-1)%n].nom,cle=v.join()+de,o=r.find(o=>o.cle===cle);if(o)o.murs.push(c.nom);else r.push({cle,murs:[c.nom],de,v})});
  for(const o of r){const t=[];for(let i=0;i<o.v.length;){let j=i;while(j+1<o.v.length&&Math.abs(o.v[j+1]-o.v[j]-24)<.04)j++;if(j-i>=2){t.push(`aux 24 po de ${D.pieds(o.v[i])} à ${D.pieds(o.v[j])}`);i=j+1}else t.push(D.pieds(o.v[i++]))}o.texte=t.join(', ')}
  return r}

// Place une étiquette par suite, sans qu'elles se touchent. `P` passe d'un point du plan à l'écran ; `taille` donne la largeur et la hauteur d'un
// texte ; `pris`, les rectangles déjà occupés ; `dehors`, l'espace libre le long des murs, à l'écran. Les petits empannons se nomment au dehors,
// près du coin, sur une deuxième ou une troisième colonne quand la première est prise. Les autres vont sur la ferme du milieu ; si tout y est pris, sur la
// plus proche de la même suite où il reste de la place, et à défaut là où elles couvrent le moins.
function etiqueter(S,P,taille,pris=[],dehors=4){
  const r=[],boites=pris.map(b=>[...b]),couvre=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  const ordre=[...S].sort((a,b)=>b.n-a.n||b.milieu.portee-a.milieu.portee);
  for(const s of ordre){const f=s.milieu,t=s.repere+(s.n>1?` (${s.n})`:''),[w,h]=taille(t),petite=s.sorte===EMPANNON&&s.n<4||s.sorte===FAITIER,en=(f,v)=>P([f.a[0]+(f.b[0]-f.a[0])*v,f.a[1]+(f.b[1]-f.a[1])*v]),A=P(f.a),B=P(f.b),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,e=(Math.abs(B[0]-A[0])*w+Math.abs(B[1]-A[1])*h)/l,hors=k=>-(dehors+e/2+k*(e+3))/l;
    const ou=(petite?[hors(0),hors(1),hors(2),hors(3),.5]:s.sorte===EMPANNON?[.5,.4,.6]:[.3,.7,.22,.78,.4,.6,.5,.14,.86]).concat([.5]),[mx,my]=en(f,.5),loin=o=>{const[x,y]=en(o,.5);return Math.hypot(x-mx,y-my)},
     voisines=petite||s.sorte===EMPANNON?[]:s.fermes.filter(o=>o!==f).sort((a,b)=>loin(a)-loin(b));let choix=null,moins=Infinity;
    for(const o of[f,...voisines]){for(const v of ou){const[x,y]=en(o,v),b=[x-w/2-1,y-h/2-1,x+w/2+1,y+h/2+1],c=boites.reduce((t,q)=>t+couvre(q,b),0);if(!choix||c<moins){moins=c;choix={x,y,b,libre:!c}}if(!c)break}if(!moins)break}
    boites.push(choix.b);r.push({...s,texte:t,x:choix.x,y:choix.y,w,h,serre:!choix.libre})}
  return r}

const api={NB,SORTES,REGULIERE,PIGNON,TRONQUEE,CROUPE,JONCTION,EMPANNON,FAITIER,NOUE,DEMI,CISEAUX,CATHEDRALE,PLATEAU,GRENIER,maitresse,enPente,ditPlafond,ditGrenier,lire,modeles,pente,ditPentes,ditFaite,autrePente,bris,decrire,profil,attaches,suites,marques,etiqueter};
if(typeof module!=='undefined')module.exports=api;else racine.Fermes=api;
})(typeof window!=='undefined'?window:globalThis);
