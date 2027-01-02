// Les pièces d'un niveau : ce que ses murs enferment, leur superficie, les faces qui les bordent, l'endroit où écrire leur nom.
// Aucun affichage ici : seulement de la géométrie, pour pouvoir la vérifier à part. Tout est en pouces.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin,H=typeof module!=='undefined'?require('./hauteurs.js'):racine.Hauteurs;
// Entre deux murs, un jeu de deux pouces ou moins n'est pas un passage : il ne réunit pas deux pièces.
const JEU=2;
// Sous quatre pieds carrés, ou dix-huit pouces de large, c'est une gaine : elle compte dans les sommes, mais ne porte pas de nom.
const GAINE=4*144,ETROIT=18;
// Deux hauteurs ou deux abscisses plus proches que cela n'en font qu'une.
const FIN=1e-6;

// ── Couper en trapèzes ──
// Découpe des polygones en tranches horizontales, à chaque sommet et à chaque croisement d'arêtes : dans une tranche, rien ne se croise plus, et ce
// qui se trouve entre deux arêtes est un trapèze. `P` : [{p: points, sens antihoraire, g: groupe}]. `classe(w)` dit ce que vaut un endroit d'après le
// nombre de polygones de chaque groupe qui le couvrent ; 0, rien. Un trapèze : `j` sa tranche, de `y0` à `y1`, de `a0` à `b0` en bas, de `a1` à `b1` en haut.
function trancher(P,classe,n=1){
  const ranger=L=>{const r=[];for(const y of L.sort((a,b)=>a-b))if(!r.length||y-r[r.length-1]>FIN)r.push(y);return r};
  let R=ranger(P.flatMap(o=>o.p.map(q=>q[1])));const au=y=>{let a=0,b=R.length-1;while(a<b){const m=(a+b)>>1;if(R[m]<y-FIN)a=m+1;else b=m}return a};
  // `s` : 1 quand le dedans du polygone est à droite de l'arête, -1 quand il est à gauche. Une arête à plat ne fait que borner les tranches.
  const E=[],plates=[];P.forEach(({p,g},o)=>p.forEach((a,i)=>{const b=p[(i+1)%p.length],j=au(a[1]),k=au(b[1]);if(j===k)plates.push({o,i,g,y:R[j],a:a[0],b:b[0]});else E.push(j>k?{o,i,g,s:1,x:b[0],X:a[0],y:R[k],Y:R[j]}:{o,i,g,s:-1,x:a[0],X:b[0],y:R[j],Y:R[k]})}));
  const en=(e,y)=>y<=e.y?e.x:y>=e.Y?e.X:e.x+(e.X-e.x)*(y-e.y)/(e.Y-e.y),C=[];
  // Seule une arête en biais peut en croiser une autre.
  for(const e of E)if(Math.abs(e.X-e.x)>1e-9)for(const f of E){const lo=Math.max(e.y,f.y),hi=Math.min(e.Y,f.Y);if(hi-lo<=FIN)continue;const d=en(e,lo)-en(f,lo),h=en(e,hi)-en(f,hi);if(d*h<0&&Math.abs(d)>1e-9&&Math.abs(h)>1e-9)C.push(lo+(hi-lo)*d/(d-h))}
  if(C.length)R=ranger([...R,...C.filter(y=>Math.abs(R[au(y)]-y)>FIN)]);
  const T=[],rangs=[];
  for(let j=0;j+1<R.length;j++){const y0=R[j],y1=R[j+1],L=[],w=Array(n).fill(0),r=[];for(const e of E)if(e.y<=y0&&e.Y>=y1)L.push({a:en(e,y0),b:en(e,y1),s:e.s,g:e.g});
    L.sort((p,q)=>p.a+p.b-q.a-q.b);let t=null;
    for(let i=0;i+1<L.length;i++){const p=L[i],q=L[i+1];w[p.g]+=p.s;if(q.a-p.a<1e-7&&q.b-p.b<1e-7)continue;const c=classe(w);if(!c){t=null;continue}
      if(t&&t.c===c&&c<3&&Math.abs(t.b0-p.a)<FIN&&Math.abs(t.b1-p.b)<FIN){t.b0=q.a;t.b1=q.b}else r.push(t={j,y0,y1,a0:p.a,b0:q.a,a1:p.b,b1:q.b,c})}
    rangs.push(r);T.push(...r)}
  return{T,rangs,R,E,plates,en}}
const aireT=t=>(t.b0-t.a0+t.b1-t.a1)/2*(t.y1-t.y0),aireDe=L=>L.reduce((s,t)=>s+aireT(t),0);
// Un polygone quelconque, en trapèzes.
const morceaux=p=>trancher([{p,g:0}],w=>w[0]?1:0).T;

// ── Ce que deux surfaces ont en commun ──
// `rogner` garde d'un polygone convexe ce qui est à gauche de la droite `p`→`q`.
const rogner=(P,p,q)=>{const r=[],d=v=>(q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0]);P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=d(a),v=d(b);if(u>=0)r.push(a);if(u*v<0){const t=u/(u-v);r.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return r};
const lacet=P=>P.reduce((s,a,i)=>{const b=P[(i+1)%P.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
// L'aire que deux listes de trapèzes ont en commun.
function commun(A,B){let s=0;
  for(const a of A)for(const b of B){const lo=Math.max(a.y0,b.y0),hi=Math.min(a.y1,b.y1);if(hi-lo<1e-9||Math.min(a.a0,a.a1)>=Math.max(b.b0,b.b1)||Math.min(b.a0,b.a1)>=Math.max(a.b0,a.b1))continue;
    const au=(t,g,d,y)=>t[g]+(t[d]-t[g])*(y-t.y0)/(t.y1-t.y0),q=[[au(a,'a0','a1',lo),lo],[au(a,'b0','b1',lo),lo],[au(a,'b0','b1',hi),hi],[au(a,'a0','a1',hi),hi]];
    const r=rogner(rogner(q,[b.a1,b.y1],[b.a0,b.y0]),[b.b0,b.y0],[b.b1,b.y1]);if(r.length>2)s+=lacet(r)}
  return s}
// La boîte qui contient une liste de trapèzes : deux boîtes qui ne se croisent pas n'ont rien en commun.
const etendue=T=>{const b=[1e9,1e9,-1e9,-1e9];for(const t of T){b[0]=Math.min(b[0],t.a0,t.a1);b[1]=Math.min(b[1],t.y0);b[2]=Math.max(b[2],t.b0,t.b1);b[3]=Math.max(b[3],t.y1)}return b},separees=(a,b)=>a[0]>=b[2]||b[0]>=a[2]||a[1]>=b[3]||b[1]>=a[3];
// Un rectangle droit {x0, y0, x1, y1}, comme une trémie, en trapèzes.
const boite=b=>[{y0:b.y0,y1:b.y1,a0:b.x0,a1:b.x0,b0:b.x1,b1:b.x1}];

// La portion d'un segment, de 0 à 1, qui est à gauche de toutes ces droites : [un point, le sens (longueur 1), le jeu].
function entre(x0,y0,x1,y1,L){let d=0,f=1;for(const[o,v,jeu]of L){const g=v[0]*(y0-o[1])-v[1]*(x0-o[0])+jeu,w=v[0]*(y1-y0)-v[1]*(x1-x0);if(Math.abs(w)<1e-12){if(g<0)return null}else if(w>0)d=Math.max(d,-g/w);else f=Math.min(f,-g/w)}return f>d?[d,f]:null}

// ── Trouver les pièces ──
// L'espace libre d'un niveau : le contour repoussé de l'épaisseur de ses murs, moins les murs intérieurs. Une poutre sur colonnes ne sépare rien ; une porte
// ou une ouverture ne réunit pas deux pièces. On écarte d'abord la bande d'un pouce au pied des murs : ce qui reste d'un seul tenant est une pièce, même
// quand deux murs ne se touchent pas tout à fait. La bande revient ensuite à la pièce qu'elle borde ; au bout d'un mur libre, un bouchon l'empêche de filer chez la voisine.
// Rend {aire: le dedans du contour, murs: les trapèzes pris par les murs, avec le rang `z` du leur, perdu: l'aire des fentes sans pièce, pieces}. Une
// pièce : `t` ses trapèzes, `aire`, `faces`.
// Une face : `z` le rang du mur intérieur, ou -1 pour le contour ; `i` le rang du côté du contour (sens antihoraire), ou la face du mur : 0 à droite de
// son sens, 2 à gauche, 1 et 3 ses bouts ; `de` et `a`, le long du mur, depuis son début ; `s` : les deux points. `cache` : un bout de mur en biais, qui se
// taille sur le chantier à l'angle du mur qu'il touche, et ce qu'il couvre de ce mur : rien de cela ne se voit.
function trouver(r,Z,ep){
  const C=D.antihoraire(r),n=C.length,In=D.decaler(C,D.epais(r,ep)),d=JEU/2,P=[{p:In,g:0,z:-1}];
  Z.forEach((z,k)=>{if(z.ok&&!z.poutre)P.push({p:z.coins,g:1,z:k})});const vrais=P.length;
  const gonfler=(x0,y0,u,l,a,b)=>{const q=(s,t)=>[x0+u[0]*s-u[1]*t,y0+u[1]*s+u[0]*t];P.push({p:[q(-d,a-d),q(l+d,a-d),q(l+d,b+d),q(-d,b+d)],g:2})};
  Z.forEach(z=>{if(z.ok&&!z.poutre)gonfler(z.x0,z.y0,z.u,z.L,-z.e/2,z.e/2)});
  Z.forEach(z=>{if(z.ok&&!z.poutre)[[-JEU,0],[z.L,z.L+JEU]].forEach(([a,b],i)=>{if(!z.touche?.[i])P.push({p:[[a,-1],[b,-1],[b,1],[a,1]].map(([s,t])=>[z.x0+z.u[0]*s-z.u[1]*t*z.e/2,z.y0+z.u[1]*s+z.u[0]*t*z.e/2]),g:3})})});
  In.forEach((p,i)=>{const q=In[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>FIN)gonfler(p[0],p[1],[(q[0]-p[0])/l,(q[1]-p[1])/l],l,0,0)});
  const{T,rangs,R,E,plates,en}=trancher(P,w=>w[0]<1?0:w[1]?3:w[2]?w[3]?2.5:2:1,4);
  // Réunir ce qui se touche : d'abord le cœur des pièces, puis la bande, en commençant par les contacts les plus larges.
  T.forEach((t,i)=>{t.i=i});const pere=T.map((_,i)=>i),tete=i=>{while(pere[i]!==i)i=pere[i]=pere[pere[i]];return i},liens=[];
  rangs.forEach((L,j)=>{
    for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1];if(a.c<3&&b.c<3&&Math.abs(a.b0-b.a0)<FIN&&Math.abs(a.b1-b.a1)<FIN)liens.push([Math.hypot(a.b1-a.b0,a.y1-a.y0),a.i,b.i])}
    for(const a of L)if(a.c<3)for(const b of rangs[j+1]||[]){if(b.c===3)continue;const l=Math.min(a.b1,b.b0)-Math.max(a.a1,b.a0);if(l<=FIN)continue;if(a.c===1&&b.c===1)pere[tete(b.i)]=tete(a.i);else liens.push([l,a.i,b.i])}});
  // Un éclat de moins d'un quart de pied carré, dans un angle, n'est pas un cœur : il suit sa voisine.
  const coeur=T.map(()=>0);for(const t of T)if(t.c===1)coeur[tete(t.i)]+=aireT(t);coeur.forEach((a,i)=>{coeur[i]=a>36});
  for(const[,a,b]of liens.sort((a,b)=>b[0]-a[0])){const u=tete(a),v=tete(b);if(u===v||coeur[u]&&coeur[v])continue;pere[v]=u;coeur[u]||=coeur[v]}
  const par=new Map(),murs=[];let perdu=0;
  for(const t of T){if(t.c===3){const y=(t.y0+t.y1)/2,x=(t.a0+t.b0+t.a1+t.b1)/4;t.z=Z.findIndex(z=>{if(!z.ok||z.poutre)return false;const a=x-z.x0,b=y-z.y0,s=a*z.u[0]+b*z.u[1];return s>-FIN&&s<z.L+FIN&&Math.abs(b*z.u[0]-a*z.u[1])<z.e/2+FIN});murs.push(t);continue}const u=tete(t.i);if(!coeur[u]){perdu+=aireT(t);continue}if(!par.has(u))par.set(u,{t:[],aire:0,faces:[]});const p=par.get(u);p.t.push(t);p.aire+=aireT(t);t.p=p}
  // Les faces : ce que chaque mur montre à chaque pièce. Le dedans du contour est à gauche de ses côtés ; un mur intérieur est entouré par sa droite.
  const vues=new Map(),montrer=(e,p,q,t)=>{if(!t.p)return;const k=e.o+'/'+e.i;if(!vues.has(k))vues.set(k,new Map());const m=vues.get(k);if(!m.has(t.p))m.set(t.p,[]);
    const z=P[e.o].z,o=z<0?C[e.i]:[Z[z].x0,Z[z].y0],b=C[(e.i+1)%n],l=z<0?Math.hypot(b[0]-o[0],b[1]-o[1])||1:1,u=z<0?[(b[0]-o[0])/l,(b[1]-o[1])/l]:e.i%2?[-Z[z].u[1],Z[z].u[0]]:Z[z].u,s=v=>(v[0]-o[0])*u[0]+(v[1]-o[1])*u[1];
    m.get(t.p).push(s(p)<=s(q)?[s(p),s(q),p,q]:[s(q),s(p),q,p])};
  // Le contour d'abord : un bout de bord ne se compte qu'une fois, même quand deux murs s'y superposent.
  for(const e of E){if(e.o>=vrais)continue;const gauche=(e.g===0)===(e.s>0),v=gauche?'vg':'vd';for(let j=0;j<rangs.length;j++){if(R[j]<e.y||R[j+1]>e.Y)continue;const x0=en(e,R[j]),x1=en(e,R[j+1]);
    for(const t of rangs[j])if(t.c<3&&!t[v]&&(gauche?Math.abs(t.a0-x0)<FIN&&Math.abs(t.a1-x1)<FIN:Math.abs(t.b0-x0)<FIN&&Math.abs(t.b1-x1)<FIN)){t[v]=1;montrer(e,[x0,R[j]],[x1,R[j+1]],t);break}}}
  for(const e of plates){if(e.o>=vrais)continue;const j=R.indexOf(e.y),haut=(e.g===0)===(e.b>e.a),lo=Math.min(e.a,e.b),hi=Math.max(e.a,e.b),v=haut?'vb':'vh';
    for(const t of(haut?rangs[j]:rangs[j-1])||[]){if(t.c===3)continue;let a=Math.max(lo,haut?t.a0:t.a1);const b=Math.min(hi,haut?t.b0:t.b1),vu=t[v]||[];
      for(const[c,d]of[...vu,[b,b]].sort((p,q)=>p[0]-q[0])){const f=Math.min(b,c);if(f-a>FIN)montrer(e,[a,e.y],[f,e.y],t);a=Math.max(a,d)}
      if(b>lo)t[v]=[...vu,[Math.max(lo,haut?t.a0:t.a1),b]]}}
  const biais=(k,i)=>{if(k<0||!(i%2))return false;const z=Z[k],t=z.touche?.[i===1?1:0];if(!t||t.cloison!=null&&Z[t.cloison].poutre)return false;const v=[t.q[0]-t.p[0],t.q[1]-t.p[1]];return Math.abs(v[0]*z.u[0]+v[1]*z.u[1])>1e-4*Math.hypot(...v)};
  for(const[k,m]of vues){const[o,i]=k.split('/').map(Number);for(const[p,L]of m){let f=null;for(const[de,a,u,v]of L.sort((a,b)=>a[0]-b[0]))if(f&&de-f.a<1e-4){if(a>f.a){f.a=a;f.s=[f.s[0],f.s[1],v[0],v[1]]}}else p.faces.push(f={z:P[o].z,i,de,a,s:[...u,...v],cache:biais(P[o].z,i)})}}
  // Le coin de bois entre un bout d'équerre et le mur en biais qu'il touche : ce qui s'y trouve est couvert.
  Z.forEach((z,k)=>{if(z.ok&&!z.poutre)for(const i of[1,3]){if(!biais(k,i))continue;const s=i===1?1:-1,{p,q,cloison}=z.touche[i===1?1:0],l=Math.hypot(q[0]-p[0],q[1]-p[1]),w=[(q[0]-p[0])/l,(q[1]-p[1])/l],c=cloison==null||w[0]*(z.P[1]-p[1])>w[1]*(z.P[0]-p[0])?1:-1,
      coin=[[z.coins[s>0?1:0],[z.u[1]*s,-z.u[0]*s],1e-3],[z.coins[0],z.u,-FIN],[z.coins[3],[-z.u[0],-z.u[1]],-FIN],[p,[w[0]*c,w[1]*c],1e-3]];
    for(const o of par.values())o.faces=o.faces.flatMap(f=>{const[a,b,c,d]=f.s,t=!f.cache&&f.z!==k&&entre(a,b,c,d,coin);if(!t||(t[1]-t[0])*(f.a-f.de)<1e-4)return[f];
      return[[0,t[0]],[...t,1],[t[1],1]].filter(([u,v])=>v>u).map(([u,v,x])=>({...f,de:f.de+(f.a-f.de)*u,a:f.de+(f.a-f.de)*v,s:[a+(c-a)*u,b+(d-b)*u,a+(c-a)*v,b+(d-b)*v],cache:!!x}))})}});
  return{aire:Math.max(0,lacet(In)),murs,perdu,In,pieces:[...par.values()]}}

// La pièce où tombe un point, s'il y en a une.
const dans=(p,[x,y])=>p.t.some(t=>{if(y<t.y0||y>t.y1)return false;const f=(y-t.y0)/(t.y1-t.y0);return x>=t.a0+(t.a1-t.a0)*f&&x<=t.b0+(t.b1-t.b0)*f}),en=(L,q)=>L.find(p=>dans(p,q))||null;
// Longueur d'un segment prise dans une boîte [x0, y0, x1, y1].
function prise(x0,y0,x1,y1,B){let a=0,b=1;const p=[x0,y0],d=[x1-x0,y1-y0];
  for(const k of[0,1]){if(Math.abs(d[k])<1e-9){if(p[k]<=B[k]||p[k]>=B[k+2])return 0;continue}let u=(B[k]-p[k])/d[k],v=(B[k+2]-p[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}
  return b>a?(b-a)*Math.hypot(...d):0}

// ── Mesures ──
// Le plus grand rectangle qui tient dans la pièce, dans le sens de ses plus longs murs : il donne ses mesures, et son centre est toujours bien à
// l'intérieur, même dans un L. `w` : sa largeur, le long de `u` ; `h` : sa profondeur ; `c` : son centre ; `plein` : il fait toute la pièce.
function rectangle(p){
  if(p.rect)return p.rect;const S=p.faces.length?p.faces.map(f=>f.s):p.t.map(t=>[t.a0,t.y0,t.b1,t.y1]),sens=new Map();
  for(const s of S){const x=s[2]-s[0],y=s[3]-s[1],l=Math.hypot(x,y),g=((Math.round(Math.atan2(y,x)*1800/Math.PI)%900)+900)%900,m=sens.get(g)||{t:0,l:0};m.t+=l;if(l>m.l){m.l=l;m.u=[x/l,y/l]}sens.set(g,m)}
  let{u}=[...sens.values()].reduce((a,b)=>b.t>a.t+.01?b:a);if(Math.abs(u[0])<Math.abs(u[1]))u=[u[1],-u[0]];if(u[0]<0)u=[-u[0],-u[1]];if(Math.abs(u[1])<1e-9)u=[1,0];
  const U=(x,y)=>x*u[0]+y*u[1],V=(x,y)=>y*u[0]-x*u[1],Q=S.map(s=>[U(s[0],s[1]),V(s[0],s[1]),U(s[2],s[3]),V(s[2],s[3])]),biais=Q.filter(q=>Math.abs(q[2]-q[0])>1e-4&&Math.abs(q[3]-q[1])>1e-4),
    rangs=k=>{const L=Q.flatMap(q=>[q[k],q[k+2]]);for(const q of biais)for(let i=1;i<8;i++)L.push(q[k]+(q[k+2]-q[k])*i/8);const r=[];for(const v of L.sort((a,b)=>a-b))if(!r.length||v-r[r.length-1]>1e-4)r.push(v);return r},
    X=rangs(0),Y=rangs(1),libre=X.slice(1).map((x,i)=>Y.slice(1).map((y,j)=>{const a=(X[i]+x)/2,b=(Y[j]+y)/2;return dans(p,[a*u[0]-b*u[1],a*u[1]+b*u[0]])&&!biais.some(q=>prise(...q,[X[i]+1e-4,Y[j]+1e-4,x-1e-4,y-1e-4])>1e-3)}));
  let m={a:-1};
  for(let i=0;i+1<X.length;i++){const ok=Y.slice(1).map(()=>true);for(let k=i;k+1<X.length;k++){let bas=null;for(let j=0;j<=ok.length;j++){if(j<ok.length)ok[j]&&=libre[k][j];if(j<ok.length&&ok[j]){if(bas==null)bas=j;continue}if(bas==null)continue;const a=(X[k+1]-X[i])*(Y[j]-Y[bas]);if(a>m.a+.01)m={a,x0:X[i],x1:X[k+1],y0:Y[bas],y1:Y[j]};bas=null}if(!ok.some(Boolean))break}}
  const a=(m.x0+m.x1)/2,b=(m.y0+m.y1)/2;return p.rect={w:m.x1-m.x0,h:m.y1-m.y0,c:[a*u[0]-b*u[1],a*u[1]+b*u[0]],u,aire:m.a,plein:m.a>p.aire*.985}}
// De combien un point est loin des murs de sa pièce.
const loin=(p,[x,y])=>Math.min(...p.faces.map(({s})=>{const a=s[2]-s[0],b=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*a+(y-s[1])*b)/(a*a+b*b||1)));return Math.hypot(x-s[0]-a*t,y-s[1]-b*t)}));
// Trop petite ou trop étroite pour porter un nom.
const gaine=p=>p.aire<GAINE||(p.etroit??=Math.min(rectangle(p).w,rectangle(p).h)<ETROIT);

// Où écrire dans une pièce : au plus près de son cœur, sans toucher ses murs ni les boîtes `pris`. `X` et `Y` mènent du plan au dessin ; `T` : les textes à
// essayer, du plus complet au plus court, [largeur, hauteur] ; `pas` : de combien on se déplace pour trouver une place. Rend {i: lequel, x, y: son centre}, ou rien
// quand aucun ne tient.
function ecrire(p,X,Y,T,pris=[],jeu=3,pas=5){
  const S=p.faces.map(({s})=>[X(s[0]),Y(s[1]),X(s[2]),Y(s[3])]),c=rectangle(p).c,o=[X(c[0]),Y(c[1])],kx=X(1)-X(0),ky=Y(1)-Y(0),xs=S.flatMap(s=>[s[0],s[2]]),ys=S.flatMap(s=>[s[1],s[3]]),B=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  const croise=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],pres=pris.filter(q=>croise(q,B));
  for(let i=0;i<T.length;i++){const[w,h]=T[i],lx=B[2]-B[0]-w-2*jeu,ly=B[3]-B[1]-h-2*jeu;if(lx<0||ly<0)continue;
    const nx=Math.min(24,Math.ceil(lx/pas)),ny=Math.min(24,Math.ceil(ly/pas)),L=[o];for(let a=0;a<=nx;a++)for(let b=0;b<=ny;b++)L.push([B[0]+jeu+w/2+(nx?lx*a/nx:lx/2),B[1]+jeu+h/2+(ny?ly*b/ny:ly/2)]);
    L.forEach(q=>{q.d=Math.hypot(q[0]-o[0],q[1]-o[1])});
    for(const[x,y]of L.sort((a,b)=>a.d-b.d)){const K=[x-w/2-jeu,y-h/2-jeu,x+w/2+jeu,y+h/2+jeu];if(pres.some(q=>croise(K,q))||!dans(p,[(x-X(0))/kx,(y-Y(0))/ky])||S.some(s=>prise(...s,K)>0))continue;return{i,x,y}}}
  return null}

// ── Les noms ──
// `L` : ce qui est gardé avec le plan, [{p: un point de la pièce, en fractions du cadre, nom, froid}]. Une pièce prend l'entrée dont le point tombe chez elle ;
// s'il y en a deux, la première. `M` : le cadre, en pouces. Rend, pour chaque pièce, le rang de son entrée, ou -1.
const nommer=(L,pieces,M)=>{const r=pieces.map(()=>-1);(L||[]).forEach((e,i)=>{const k=pieces.findIndex(p=>!gaine(p)&&dans(p,[e.p[0]*M[0],e.p[1]*M[1]]));if(k>=0&&r[k]<0)r[k]=i});return r};
// Ce qu'on retient des pièces pour les reconnaître après un changement : leurs trapèzes et leur cœur en fractions du cadre, et l'entrée qui les nommait.
const retenir=(pieces,noms,M)=>pieces.map((p,i)=>({e:noms[i],c:rectangle(p).c.map((v,k)=>v/M[k]),t:p.t.map(t=>({y0:t.y0/M[1],y1:t.y1/M[1],a0:t.a0/M[0],a1:t.a1/M[0],b0:t.b0/M[0],b1:t.b1/M[0]}))}));
// Le contour a changé de cadre : `f(v, k)` donne la nouvelle fraction d'une ancienne, en largeur (k = 0) ou en profondeur (k = 1).
const deplacer=(A,f)=>A.map(a=>({...a,c:a.c.map(f),t:a.t.map(t=>({y0:f(t.y0,1),y1:f(t.y1,1),a0:f(t.a0,0),a1:f(t.a1,0),b0:f(t.b0,0),b1:f(t.b1,0)}))}));
// Un mur ajouté, déplacé ou retiré : chaque nom suit la pièce qui ressemble le plus à la sienne, par la surface qu'elles ont en commun. `A` : les pièces
// d'avant, `pieces` celles de maintenant. Le nom d'une pièce qui n'existe plus reste en réserve, derrière les autres : il revient si son mur revient.
// Rend la même liste `L` quand rien ne change, pour que l'historique n'y voie pas un changement.
function suivre(L,A,pieces,M){
  if(!L?.length)return L;const S=pieces.map(p=>p.t.map(t=>({y0:t.y0/M[1],y1:t.y1/M[1],a0:t.a0/M[0],a1:t.a1/M[0],b0:t.b0/M[0],b1:t.b1/M[0]}))),aires=S.map(aireDe),B=S.map(etendue),F=[],au=q=>[q[0]*M[0],q[1]*M[1]];
  A.forEach((a,i)=>{const aire=aireDe(a.t),b=etendue(a.t),q=au(L[a.e]?.p||a.c);pieces.forEach((p,j)=>{if(separees(b,B[j]))return;const c=commun(a.t,S[j]);if(c>=.3*Math.min(aire,aires[j])&&c>0)F.push({i,j,c,n:c/(aire+aires[j]-c)+(dans(p,q)?.25:0),la:c/aire})})});
  // Une pièce sans nom garde aussi sa place : sans cela, un mur poussé loin donnerait à sa voisine le nom de celle qui rapetisse.
  const pris=new Set(),de=pieces.map(()=>-1),actifs=pieces.map(()=>-1);for(const{i,j}of F.sort((a,b)=>b.n-a.n))if(!pris.has(i)&&de[j]<0){pris.add(i);de[j]=i;actifs[j]=L[A[i].e]?A[i].e:-1}
  // Réunie à une pièce sans nom, une pièce lui donne le sien.
  for(const{i,j,la}of F)if(!pris.has(i)&&actifs[j]<0&&la>.5&&L[A[i].e]){pris.add(i);actifs[j]=A[i].e}
  // Les noms en réserve : une pièce née du changement reprend celui dont le point tombe chez elle.
  const servis=new Set(actifs),reste=[],neufs=[];L.forEach((e,i)=>{if(servis.has(i))return;const j=pieces.findIndex(p=>!gaine(p)&&dans(p,au(e.p)));if(j<0||actifs[j]>=0)reste.push(e);else if(de[j]<0){actifs[j]=i;servis.add(i)}});
  pieces.forEach((p,j)=>{const e=L[actifs[j]];if(!e)return;if(gaine(p)){reste.push(e);return}const q=au(e.p),r=rectangle(p);neufs.push({i:actifs[j],e:dans(p,q)&&loin(p,q)>=Math.min(6,Math.min(r.w,r.h)/4)?e:{...e,p:r.c.map((v,k)=>+(v/M[k]).toFixed(5))}})});
  const l=[...neufs.sort((a,b)=>a.i-b.i).map(o=>o.e),...reste];return l.length===L.length&&l.every((e,i)=>e===L[i])?L:l}
// « Chambre » est prise ? Alors « Chambre 2 ». `pris` : les noms des autres pièces.
const racineDe=nom=>nom.replace(/ \d+$/,''),libre=(nom,pris)=>{const s=new Set(pris);if(!s.has(nom))return nom;let i=2;while(s.has(nom+' '+i))i++;return nom+' '+i};

// ── Ce que chaque pièce demande ──
// `N` : un niveau de la page, avec son contour `r`, ses murs intérieurs `Z`, ses ouvertures `baies` et `portes`, les `profils` de ses murs, la longueur `long(i)`
// de ses côtés et ceux qui existent déjà. `h` : la hauteur de ses murs.
const nu=(N,i)=>!!N.existants[N.c.noms[i]],contourDe=N=>D.antihoraire(N.r);
// L'aire d'un mur entre deux points de sa longueur, sous son profil quand il a sa propre hauteur.
function aireMur(N,h,z,i,de,a){const m=z<0?i:N.Z[z].i,p=N.profils[m],L=z<0?N.long(i):N.Z[z].L;if(a-de<FIN)return 0;
  // Dans un garage plus bas, le mur descend jusqu'à sa dalle.
  const bas=(N.bas?.[m]||[]).reduce((s,q)=>s+Math.max(0,Math.min(a,q.b)-Math.max(de,q.a))*q.d,0);if(!p)return(a-de)*h+bas;
  const v=s=>H.en(p,L,Math.max(0,Math.min(L,s))),B=[de,...[0,p.s,L].filter(s=>s>de&&s<a).sort((a,b)=>a-b),a];let t=0;for(let k=0;k+1<B.length;k++)t+=(v(B[k])+v(B[k+1]))/2*(B[k+1]-B[k]);return t+bas}
// Un bout de mur du contour, jusqu'où il se finit. `haut`, sous un plafond en pente : `aplomb(s)`, ce qui monte de la hauteur du niveau au plafond au-dessus du bout `s`, que le mur
// s'arrête à cette hauteur ou qu'il file jusqu'au toit ; `pente(T)`, ce que la pente ajoute au plafond de ces trapèzes. En pouces carrés.
const jusquau=(N,h,i,de,a,s,haut)=>{const t=aireMur(N,h,-1,i,de,a);return haut?Math.min(t,aireMur({...N,profils:[]},h,-1,i,de,a))+haut.aplomb(s):t};
// Les ouvertures d'un mur, entre deux points : leur aire, et la largeur de celles qui partent du plancher.
function percees(N,z,i,de,a){let s=0,l=0;for(const b of z<0?N.baies:N.portes){if(b.hors||(z<0?b.i!==i:b.c!==z))continue;const w=Math.min(a,b.a+b.l)-Math.max(de,b.a);if(w>0){s+=w*(b.tete-b.bas);if(!b.bas)l+=w}}return{s,l}}
// Les portes et les fenêtres du contour qui donnent dans une pièce ; une pièce où l'on entre par une porte de garage ; les pièces de part et d'autre d'une porte intérieure.
const devant=(f,b)=>Math.min(f.a,b.a+b.l)-Math.max(f.de,b.a)>b.l/2,dehors=(p,N)=>N.baies.filter(b=>!b.hors&&p.faces.some(f=>f.z<0&&f.i===b.i&&devant(f,b))),
 // Une porte de garage à cheval sur la limite d'un garage plus bas ne se compte pas, mais dit encore que la pièce en est un.
 garage=(p,N)=>N.baies.some(b=>b.t==='garage'&&(!b.hors||b.limite)&&p.faces.some(f=>f.z<0&&f.i===b.i&&devant(f,b))),
 deChaque=(P,b)=>[0,2].map(i=>P.pieces.find(p=>p.faces.some(f=>f.z===b.c&&f.i===i&&devant(f,b)))||null);
// D'une face à l'autre, en pieds carrés et en pieds : plancher et plafond sans les trémies, murs sans les ouvertures, plinthes sans ce qui part du plancher.
// Un mur existant n'a rien à recevoir. `trous` : les trémies de son plancher ; `vides` : celles de son plafond ; `haut` : voir `jusquau`.
function mesurer(p,N,h,trous=[],vides=[],haut=null){
  const ote=L=>L.reduce((s,b)=>s+commun(p.t,boite(b)),0),r={plancher:(p.aire-ote(trous))/144,plafond:(p.aire-ote(vides)+(haut?haut.pente(p.t):0))/144,murs:0,plinthes:0};
  for(const f of p.faces){if(f.cache||f.z<0&&nu(N,f.i))continue;const l=f.a-f.de;
    // Un bout de mur a la hauteur que son mur a là.
    if(f.z>=0&&f.i%2){const z=N.Z[f.z],q=N.profils[z.i];r.murs+=l*((q?H.en(q,z.L,f.i===1?z.L:0):h)+(N.bas?.[z.i]?.[0].d||0));r.plinthes+=l;continue}
    const o=percees(N,f.z,f.i,f.de,f.a);r.murs+=(f.z<0?jusquau(N,h,f.i,f.de,f.a,f.s,haut):aireMur(N,h,f.z,f.i,f.de,f.a))-o.s;r.plinthes+=l-o.l}
  r.murs/=144;r.plinthes/=12;return r}

// ── Une pièce non chauffée ──
// Ce qu'un mur montre à chaque pièce : [{de, a, p}].
const vus=(P,z,i)=>P.pieces.flatMap(p=>p.faces.filter(f=>f.z===z&&f.i===i&&!f.cache).map(f=>({de:f.de,a:f.a,p}))).sort((a,b)=>a.de-b.de);
// Le long d'un mur de longueur `L`, les bouts qui reviennent aux pièces que `f` retient. Un coin suit la pièce qui le touche ; ce que cache le bout d'un autre mur
// ne revient à elles que s'il est entre deux d'entre elles : sinon, il reste au logement. `de` et `a` vont jusqu'aux coins du dehors, `d0` et `a0` jusqu'à ceux du
// dedans, `deb` et `fin`.
function bouts(V,L,f,deb=0,fin=L){const r=[];V.forEach((v,i)=>{if(!f(v.p))return;if(i&&f(V[i-1].p)){const q=r[r.length-1];q.a=q.a0=v.a}else r.push({de:i?v.de:0,a:v.a,d0:i?v.de:deb,a0:v.a});if(i===V.length-1){const q=r[r.length-1];q.a=L;q.a0=fin}});return r}
// Un côté du contour : son début, son sens, sa longueur, l'épaisseur de son mur, et où tombent ses coins du dedans.
function cote(C,In,i){const n=C.length,p=C[i],q=C[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],s=v=>(v[0]-p[0])*u[0]+(v[1]-p[1])*u[1];return{p,u,l,e:(In[i][1]-p[1])*u[0]-(In[i][0]-p[0])*u[1],deb:s(In[i]),fin:s(In[(i+1)%n])}}
// Une face toute cachée par un mur qui s'y adosse montre ce qui vient après lui, à un pied au plus. `o` : son début ; `u`, son sens ; `v`, où elle regarde.
function derriere(P,o,u,v,L){const r=[],n=Math.ceil(L/6)||1;for(let i=0;i<n;i++){const s=(i+.5)*L/n;let p=null;for(let d=.25;d<12&&!p;d+=.75)p=en(P.pieces,[o[0]+u[0]*s+v[0]*d,o[1]+u[1]*s+v[1]*d]);
  if(p){const t=r[r.length-1];if(t?.p===p)t.a=(i+1)*L/n;else r.push({de:i*L/n,a:(i+1)*L/n,p})}}return r}
const faceMur=(P,z,k,c)=>{const V=vus(P,k,c),g=c?1:-1,v=[-z.u[1]*g,z.u[0]*g];return V.length?V:derriere(P,[z.x0+v[0]*z.e/2,z.y0+v[1]*z.e/2],z.u,v,z.L)},
 faceCote=(P,C,i)=>{const V=vus(P,-1,i);if(V.length)return V;const{p,u,l,e}=cote(C,P.In,i),v=[-u[1],u[0]];return derriere(P,[p[0]+v[0]*e,p[1]+v[1]*e],u,v,l)};
// Les bouts d'un mur intérieur qui ont une de ces pièces d'un côté, et une autre de l'autre. De deux murs adossés, seul compte celui qui borde la pièce ; adossé au
// contour, un mur ne sépare rien.
function separer(P,z,k,f){const L=z.L,V=[0,2].map(c=>faceMur(P,z,k,c)),A=V.map(v=>bouts(v,L,f)),B=[...new Set([0,L,...A.flat().flatMap(q=>[q.de,q.a])])].sort((a,b)=>a-b),dans=(q,x)=>q.some(o=>x>o.de&&x<o.a),r=[];
  for(let i=0;i+1<B.length;i++){const m=(B[i]+B[i+1])/2,d=dans(A[0],m);if(B[i+1]-B[i]<=FIN||d===dans(A[1],m)||!V[+d].length||!vus(P,k,d?0:2).length)continue;
    const t=r[r.length-1];if(t?.a===B[i])t.a=B[i+1];else r.push({de:B[i],a:B[i+1]})}return r}
// Ce que ces pièces occupent, en trapèzes. `dedans` : elles, et les murs intérieurs qui ne bordent qu'elles ; `tout` : avec l'épaisseur des murs du contour.
function zone(P,N,f){
  const C=contourDe(N);if(!P.pieces.some(f))return{dedans:[],tout:[]};if(P.pieces.every(f))return{dedans:morceaux(P.In),tout:morceaux(C)};
  const seuls=N.Z.map((_,k)=>{const q=P.pieces.filter(p=>p.faces.some(v=>v.z===k));return q.length>0&&q.every(f)}),dedans=[...P.pieces.filter(f).flatMap(p=>p.t),...P.murs.filter(t=>seuls[t.z])],bandes=[];
  C.forEach((_,i)=>{const{p,u,l,e,deb,fin}=cote(C,P.In,i),m=(s,t)=>[p[0]+u[0]*s-u[1]*t,p[1]+u[1]*s+u[0]*t];
    if(e>FIN)for(const b of bouts(faceCote(P,C,i),l,f,deb,fin))bandes.push(...morceaux([m(b.de,0),m(b.a,0),m(b.a0,e),m(b.d0,e)]))});
  return{dedans,tout:[...dedans,...bandes]}}
// Ce qu'un pourtour a de longueur au-dessus de ces trapèzes, suivi un pouce en dedans. Un côté existant n'a pas de rive.
function rives(N,T){const C=contourDe(N);return C.reduce((s,p,i)=>{if(nu(N,i))return s;const q=C[(i+1)%C.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],a=[p[0]-u[1],p[1]+u[0]],L=[];
  for(const t of T){const c=entre(...a,a[0]+u[0]*l,a[1]+u[1]*l,[[[t.a0,t.y0],[1,0],0],[[t.b1,t.y1],[-1,0],0],[[t.a1,t.y1],[t.a0-t.a1,t.y0-t.y1],0],[[t.b0,t.y0],[t.b1-t.b0,t.y1-t.y0],0]]);if(c)L.push(c.map(v=>v*l))}
  let x=0;for(const[d,f]of L.sort((a,b)=>a[0]-b[0])){if(f<=x)continue;s+=f-Math.max(x,d);x=f}return s},0)}
// Un plancher entre deux niveaux. `sol` : celui dont le contour le borde ; `bas` et `haut` : {N, P}, ou rien ; `trous` : ses trémies. `rive` : ce que son pourtour a de
// longueur contre une pièce non chauffée ; `aire` : ce qui s'isole, là où il n'y a de la chaleur que d'un côté. En pieds et en pieds carrés.
const froide=p=>!!p.froid,autour=N=>morceaux(contourDe(N));
function plancher(sol,bas,haut,trous=[]){
  const A=bas?zone(bas.P,bas.N,froide).tout:[],B=haut?zone(haut.P,haut.N,froide).tout:[],r={rive:0,aire:0};if(!A.length&&!B.length)return r;r.rive=rives(sol,[...A,...B])/12;if(!bas||!haut)return r;
  r.aire=(commun(A,autour(haut.N))+commun(B,autour(bas.N))-2*commun(A,B)-trous.reduce((s,t)=>{const c=[(t.x0+t.x1)/2,(t.y0+t.y1)/2];return dans({t:A},c)!==dans({t:B},c)?s+(t.x1-t.x0)*(t.y1-t.y0):s},0))/144;return r}
// Ce que les pièces non chauffées d'un niveau changent à son enveloppe. `P` : ses pièces, qui disent `froid` et `garage` ; `h` : la hauteur des murs ; `ep` : leur épaisseur ;
// `toits` : ceux que ce niveau porte ; `vides` : les trémies de son plafond ; `ss` : c'est le sous-sol ; `sous` : le sous-sol ou le plancher, quand le reste du niveau est sur dalle ;
// `sur` : le plancher d'un grenier aménagé, en trapèzes ; `grenier` est ce qu'il a au-dessus de ces pièces. `logis` : la maison sans son garage plus bas, qui a sa propre dalle : `creux` en est la part. `bas` : le niveau sur lequel il repose ; `haut` : voir `jusquau`, le plafond de `toits` est alors compté à plat. En pieds et en pieds carrés : `murs` du contour et leurs `vides`, `long` et `dedans` leur longueur au dehors et au dedans ;
// `comble`, le plafond sous le toit ; `dalle`, et `seche` celle qui garde son pare-vapeur, hors d'un garage ; `dehors`, en porte-à-faux ; `cloisons`, les murs intérieurs à
// isoler, par épaisseur, et `separe` leur longueur. `gypse` : la part des garages, mesurée comme celle du niveau.
function froidure({N,P,h,ep=5.5,toits=[],vides=[],ss,sous,logis,bas,haut,sur}){
  const g=p=>froide(p)&&!!p.garage,C=contourDe(N),F=zone(P,N,froide),G=zone(P,N,g),somme=(T,q)=>commun(T,q)/144,
    r={murs:0,vides:0,long:0,dedans:0,comble:0,dalle:0,seche:0,dehors:0,cloisons:{4:0,6:0},separe:0,gypse:{murs:0,cloisons:0,plafond:0,long:0,faces:0,comble:0}},y=r.gypse;
  if(!F.tout.length)return r;
  C.forEach((_,i)=>{if(nu(N,i))return;const{p,u,deb,fin}=cote(C,P.In,i),L=N.long(i),V=faceCote(P,C,i),aire=b=>jusquau(N,h,i,b.de,b.a,[b.de,b.a].flatMap(s=>[p[0]+u[0]*s,p[1]+u[1]*s]),haut);
    for(const b of bouts(V,L,froide,deb,fin)){r.murs+=aire(b)/144;r.vides+=percees(N,-1,i,b.de,b.a).s/144;r.long+=(b.a-b.de)/12;r.dedans+=(b.a0-b.d0)/12}
    for(const b of bouts(V,L,g,deb,fin)){y.murs+=(aire(b)+((b.a0-b.d0)-(b.a-b.de))*h-percees(N,-1,i,b.de,b.a).s)/144;y.long+=(b.a0-b.d0)/12}});
  N.Z.forEach((z,k)=>{if(!z.ok||z.poutre)return;
    // Un mur déjà dit isolé est compté en entier ailleurs, sauf au sous-sol.
    if(!z.src?.iso||ss)for(const b of separer(P,z,k,froide)){r.cloisons[z.e===3.5?4:6]+=(aireMur(N,h,k,0,b.de,b.a)-percees(N,k,0,b.de,b.a).s)/144;r.separe+=(b.a-b.de)/12}
    for(const c of[0,2])for(const b of bouts(faceMur(P,z,k,c),z.L,g)){y.cloisons+=(aireMur(N,h,k,0,b.de,b.a)-percees(N,k,0,b.de,b.a).s)/144;y.faces+=(b.a-b.de)/12}});
  for(const T of toits){const q=morceaux(D.decaler(T.pts,T.sortes.map(s=>s===2?0:ep))),a=aireDe(q)/144;if(a>0){r.comble+=T.plafond*somme(F.dedans,q)/a;y.comble+=T.plafond*somme(G.dedans,q)/a}}
  const S=ss?F.dedans:F.tout,Sg=ss?G.dedans:G.tout,hors=q=>{const C=q?autour(q):[],d=aireDe(S)/144-somme(S,C);return{dalle:d,seche:d-(aireDe(Sg)/144-somme(Sg,C))}};Object.assign(r,hors(sous));if(logis)r.creux=hors(logis);
  if(bas)r.dehors=aireDe(F.tout)/144-somme(F.tout,autour(bas));
  y.plafond=aireDe(G.dedans)/144-vides.reduce((s,t)=>s+somme(G.dedans,boite(t)),0);
  if(sur)r.grenier=somme(F.tout,sur);
  if(haut){const g=haut.pente(G.dedans)/144;r.comble+=haut.pente(F.dedans)/144;y.comble+=g;y.plafond+=g}
  return r}
// Donne à chaque pièce ce qu'on en sait. `e` : son entrée dans `L`, s'il y en a une ; `nom` ; `froid` ; `garage` : on y entre par une porte de garage, ou elle en porte le nom ;
// `gaine` : trop petite pour être nommée. Une gaine n'est pas chauffée quand aucune de ses voisines ne l'est.
function habiller(P,L,N,M){const noms=nommer(L,P.pieces,M);
  P.pieces.forEach((p,i)=>{const e=L?.[noms[i]];p.e=e||null;p.gaine=gaine(p);p.nom=e?.nom||'';p.garage=garage(p,N)||/^garage\b/i.test(p.nom);p.froid=e?.froid?1:0});
  for(const p of P.pieces)if(p.gaine){const q=P.pieces.filter(o=>o!==p&&!o.gaine&&o.faces.some(f=>f.z>=0&&p.faces.some(v=>v.z===f.z)));p.froid=q.length&&q.every(froide)?1:0;p.garage=p.froid&&q.every(o=>o.garage)}
  return noms}

const api={trouver,trancher,morceaux,boite,commun,aireDe,dans,en,prise,rectangle,loin,gaine,ecrire,nommer,retenir,deplacer,suivre,racineDe,libre,dehors,deChaque,garage,mesurer,habiller,plancher,froidure,JEU};
if(typeof module!=='undefined')module.exports=api;else racine.Pieces=api;
})(typeof window!=='undefined'?window:globalThis);
