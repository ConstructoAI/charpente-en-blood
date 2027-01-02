// Lit un plan comme on le marche : ses pièces, leurs portes et leurs fenêtres, la largeur du passage d'une porte à l'autre, les portes qui se frappent.
// Tout se voit sur une trame d'un pouce. Les murs et l'escalier viennent de la page, le débattement des portes, de page/dessin.js.
await import("../../page/dessin.js"); const D=globalThis.Dessin;
// La page garde son bâtiment pour elle : on lui fait dire ce qu'elle a calculé, en ajoutant une ligne à page.js au passage.
export const faireParler=c=>c.route("**/page.js",async r=>{const q=await r.fetch(),t=await q.text(),i=t.lastIndexOf("})();");await r.fulfill({response:q,body:t.slice(0,i)+";globalThis.__essai=()=>[bati,epDe,avisTer,pieces];\n"+t.slice(i)})});
export const releve=p=>p.evaluate(()=>{const[b,ep]=__essai(),pts=N=>Array.from({length:N.n},(_,i)=>[N.contour[i*2],N.contour[i*2+1]]),esc=e=>e&&{corps:e.corps,trous:e.trous,volees:e.volees,large:e.large,giron:e.giron,defauts:e.defauts||[]};
 return b.ordre.map(k=>{const N=b.niv[k];return{k,pts:pts(N),ep:ep(k),nus:N.c.noms.map(l=>+!!N.existants[l]),aire:N.aire,esc:esc(N.esc),venu:esc(N.venu),escs:N.departs.map(esc),venus:N.venus.map(esc),
  murs:N.Z.map(z=>({ok:z.ok,k:z.k,i:z.i,x0:z.x0,y0:z.y0,e:z.e,L:z.L,u:z.u,m:z.m,poutre:!!z.poutre,coins:z.coins,conflit:z.conflit||0,iso:z.src?.iso||0,colonnes:(z.colonnes||[]).map(c=>c.s)})),
  portes:N.portes.map(({c,i,t,a,l,n,o,hors})=>({c,i,t,a,l,n,o,hors})),baies:N.baies.map(({i,m,a,l,bas,tete,t,hors})=>({i,m,a,l,bas,tete,t,hors}))}})});
const dansP=(P,x,y)=>{let r=false;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];if((a[1]>y)!==(b[1]>y)&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))r=!r}return r};
// Le carré de la distance de chaque case à la plus proche case nulle, ligne par ligne puis colonne par colonne.
const loin=(f,n)=>{const d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1);let k=0;z[0]=-1e20;z[1]=1e20;for(let q=1;q<n;q++){let s;do{const r=v[k];s=(f[q]+q*q-f[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+f[v[k]]}return d};
// Un placard ne se traverse pas : sa porte ne compte pas dans le passage de la pièce où elle donne. Son nom le dit, ou ses portes, toutes pliantes ou coulissantes.
// Un rangement qui a sa porte sur le dehors n'en est pas un.
export const placard=r=>/^(Garde-robe|Garde-manger|Vestiaire|Lingerie|Rangement)( \d+)?( [A-Z])?$/.test(r.nom)&&!r.portes.some(q=>q.autre==="dehors")||r.portes.length>0&&r.portes.every(q=>q.t==="pliante"||q.t==="coulissante");
// `noms` : [nom, x, y] en pieds, un point dans chaque pièce. Rend les pièces et ce qui cloche.
export function lire(N,noms=[]){
 const P=N.pts,n=P.length,ep=i=>N.nus[i]?0:N.ep,In=D.decaler(P,P.map((_,i)=>ep(i))),x0=Math.min(...P.map(p=>p[0]))-1.28,y0=Math.min(...P.map(p=>p[1]))-1.28,W=Math.ceil(Math.max(...P.map(p=>p[0]))-x0)+2,H=Math.ceil(Math.max(...P.map(p=>p[1]))-y0)+2,fautes=[],
  g=new Int16Array(W*H).fill(-1),C=(x,y)=>Math.floor(x-x0)+Math.floor(y-y0)*W,en=(x,y)=>Math.max(0,g[C(x,y)]??0),dans=(Q,f)=>{const X=Q.map(c=>c[0]),Y=Q.map(c=>c[1]);for(let q=Math.max(0,Math.floor(Math.min(...Y)-y0));q<=Math.min(H-1,Math.ceil(Math.max(...Y)-y0));q++)for(let p=Math.max(0,Math.floor(Math.min(...X)-x0));p<=Math.min(W-1,Math.ceil(Math.max(...X)-x0));p++)if(dansP(Q,x0+p+.5,y0+q+.5))f(p+q*W)};
 // Ce qui est libre entre les murs, tache par tache : autant de pièces. Une poutre sur colonnes ne sépare rien.
 dans(In,i=>g[i]=0);for(const z of N.murs)if(z.ok&&!z.poutre)dans(z.coins,i=>g[i]=-1);
 const A=[];for(let s=0;s<W*H;s++)if(g[s]===0){const r={id:A.length+1,nom:"",aire:0,portes:[],fen:[],acces:[]},pile=[s];let a=1e9,b=-1,c=1e9,d=-1;g[s]=r.id;while(pile.length){const i=pile.pop(),x=i%W,y=(i-x)/W;r.aire++;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);for(const j of[i-1,i+1,i-W,i+W])if(g[j]===0){g[j]=r.id;pile.push(j)}}r.aire/=144;r.b=[a,c,b,d];A.push(r);
  // Son plus grand rectangle libre : ses mesures utiles, en pieds.
  const h=new Int32Array(W+1);let m=[0,0,0];for(let q=c;q<=d;q++){for(let p=a;p<=b;p++)h[p]=g[p+q*W]===r.id?h[p]+1:0;const l=[];for(let p=a;p<=b+1;p++){const v=p<=b?h[p]:0;let t=p;while(l.length&&l.at(-1)[1]>=v){const[u,k]=l.pop();t=u;if((p-t)*k>m[0])m=[(p-t)*k,p-t,k]}l.push([t,v])}}r.libre=[m[1],m[2]].sort((a,b)=>a-b).map(v=>v/12)}
 const piece=(x,y)=>A[en(x,y)-1];
 for(const[nom,x,y]of noms){const r=piece(x*12,y*12);if(!r)fautes.push(`« ${nom} » tombe dans un mur`);else if(r.nom)fautes.push(`« ${r.nom} » et « ${nom} » sont la même pièce`);else r.nom=nom}
 for(const z of N.murs){if(!z.ok)fautes.push(`le mur ${z.k+1} ne tient pas`);if(z.conflit)fautes.push(`le mur ${z.k+1} finit dans une ouverture`)}
 // Un niveau a parfois plusieurs escaliers.
 const montent=N.escs||[N.esc].filter(Boolean),arrivent=N.venus||[N.venu].filter(Boolean);
 // On ne marche ni dans les marches, ni dans la trémie, ni à travers une colonne.
 const bloc=new Uint8Array(W*H),plein=(a,b,c,d)=>dans([[a,b],[c,b],[c,d],[a,d]],i=>bloc[i]=1);
 for(const r of[...montent.flatMap(e=>e.corps),...arrivent.flatMap(e=>e.trous)])plein(r.x0,r.y0,r.x1,r.y1);for(const z of N.murs)if(z.ok&&z.poutre)for(const s of z.colonnes){const x=z.x0+z.u[0]*s,y=z.y0+z.u[1]*s;plein(x-2.75,y-2.75,x+2.75,y+2.75)}
 // L'axe d'un mur : son départ, son sens, sa normale ; `s` le long du mur et `t` en travers donnent un point du plan.
 const axe=i=>{const z=N.murs.find(z=>i>=n&&z.i===i);if(z)return{o:[z.x0,z.y0],u:z.u,m:z.m,e:z.e,z};const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{o:a,u,m:[-u[1],u[0]],e:ep(i)}},au=(w,s,t)=>[w.o[0]+w.u[0]*s+w.m[0]*t,w.o[1]+w.u[1]*s+w.m[1]*t],vantaux=[];
 const battre=(q,sorte,o)=>{const S=D.vantaux(sorte,q.l,q.w.z?q.w.e:0,o).map(s=>s.p.map(([s,t])=>au(q.w,q.a+s,q.w.z?t:t+q.w.e))),L=sorte==="battante"?[[S[0][0],...S[1]]]:sorte==="double"?[[S[0][0],...S[1]],[S[2][0],...S[3]]]:S,v={q,s:new Set(),mur:0,bloc:0};for(const Q of L)dans(Q,i=>{v.s.add(i);if(g[i]<1)v.mur++;else if(bloc[i])v.bloc++});return v};
 for(const b of N.portes){const w=axe(b.i),c=b.a+b.l/2,q={...b,w,ou:`la porte du mur ${w.z.k+1} à ${(b.a/12).toFixed(1)} pi`},d=[1,-1].map(s=>piece(...au(w,c,s*(w.e/2+3))));if(b.hors)fautes.push(q.ou+" est refusée");
  d.forEach((r,i)=>{if(!r)return;const s=i?-1:1;if([b.a+2,b.a+b.l-2].some(v=>piece(...au(w,v,s*(w.e/2+2)))!==r))fautes.push(q.ou+" : un mur arrive devant");r.portes.push({...q,b,autre:d[1-i]||null,iso:w.z.iso,face:au(w,c,s*w.e/2),vers:[w.m[0]*s,w.m[1]*s]})});
  if(["battante","double","pliante"].includes(b.t))vantaux.push(battre(q,b.t,b.o))}
 for(const[rang,b]of N.baies.entries()){const w=axe(b.i),c=b.a+b.l/2,r=piece(...au(w,c,w.e+3)),porte=!(b.bas>0),q={...b,w,rang,ou:`${porte?"la porte":"la fenêtre"} du mur ${D.lettre(b.m)} à ${(b.a/12).toFixed(1)} pi`};if(b.hors)fautes.push(q.ou+" est refusée");
  if(!r||[b.a+1,b.a+b.l-1].some(v=>piece(...au(w,v,w.e+2))!==r)){fautes.push(q.ou+" : un mur arrive devant");continue}
  if(!porte||b.l>60&&b.t!=="garage")r.fen.push({l:b.l,h:b.tete-b.bas});if(b.t==="garage")r.garage=1;if(porte)r.portes.push({...q,t:b.t||"dehors",n:b.l-2.5,autre:"dehors",face:au(w,c,w.e),vers:w.m});
  // Une porte d'entrée prend ses pentures du côté qui gêne le moins.
  if(porte&&b.l<=60)vantaux.push({choix:[1,3].map(o=>battre(q,"battante",o))})}
 const gene=(a,b)=>{let n=0;for(const i of a.s)if(b.s.has(i))n++;return n},V=vantaux.filter(v=>!v.choix);for(const v of vantaux)if(v.choix)V.push(v.choix.map(c=>[c.mur+c.bloc+V.reduce((s,f)=>s+gene(c,f),0),c]).sort((a,b)=>a[0]-b[0])[0][1]);
 V.forEach((v,i)=>{if(v.mur>4)fautes.push(`${v.q.ou} frappe un mur (${v.mur} po²)`);if(v.bloc>4)fautes.push(`${v.q.ou} frappe l'escalier ou une colonne (${v.bloc} po²)`);for(const f of V.slice(i+1)){const c=gene(v,f);if(c>4)fautes.push(`${v.q.ou} et ${f.q.ou} se frappent (${c} po²)`)}});
 montent.forEach((e,i)=>{if(e.defauts.length)fautes.push(`l'escalier${montent.length>1?" "+(i+1):""} : `+e.defauts.join(" "))});
 // Où chaque escalier part, et où il arrive : le premier d'un niveau mène au premier palier du niveau du dessus, le deuxième au deuxième.
 const bout=(e,bas)=>{const v=bas?e.volees[0]:e.volees.at(-1),s=bas?0:(v.n-1)*e.giron+.75,f=[0,1].map(i=>v.o[i]+v.u[i]*(s+(bas?-.5:1.5))+v.e[i]*e.large/2),n=v.u.map(c=>bas?-c:c);return{r:piece(f[0]+n[0]*4,f[1]+n[1]*4),face:f,vers:n}};
 for(const[e,bas,esc]of[...montent.map((e,i)=>[e,1,i]),...arrivent.map((e,i)=>[e,0,i])]){const b={...bout(e,bas),part:bas,esc};if(!b.r)fautes.push("l'escalier "+(bas?"part":"arrive")+" dans un mur");else{b.r.acces.push(b);b.r[bas?"part":"arrive"]=1}}
 // Une pièce qui longe le mur existant s'ouvre de ce côté : le passage reste à percer.
 N.nus.forEach((v,i)=>{if(!v)return;const a=P[i],b=P[(i+1)%n],w=axe(i);for(let s=6;s<Math.hypot(b[0]-a[0],b[1]-a[1])-6;s+=6){const r=piece(...au(w,s,3));if(r)r.existant=1}});
 // De chaque endroit, la distance au plus proche obstacle : une personne qui fait ce rayon y passe.
 const d2=new Float64Array(W*H);for(let i=0;i<W*H;i++)d2[i]=g[i]<1||bloc[i]?0:1e12;for(let p=0;p<W;p++){const d=loin(Float64Array.from({length:H},(_,q)=>d2[p+q*W]),H);for(let q=0;q<H;q++)d2[p+q*W]=d[q]}for(let q=0;q<H;q++)d2.set(loin(d2.slice(q*W,q*W+W),W),q*W);
 // Ce qu'on relie, dans une pièce, sans passer à moins de `w` pouces : chaque groupe d'accès est à part des autres. On n'entre par une porte de garage que si c'est la seule.
 const vu=new Int32Array(W*H);let k=0;
 for(const r of A){r.acces.push(...r.portes.filter(q=>q.t!=="guichet"&&(q.t!=="garage"||r.portes.length===1)&&!(q.autre?.portes&&placard(q.autre))));
  r.groupes=w=>{const ray=w/2,avant=k,ok=i=>g[i]===r.id&&Math.sqrt(d2[i])-.5>=ray-.05,G=[];for(let q=r.b[1];q<=r.b[3];q++)for(let p=r.b[0];p<=r.b[2];p++){const s=p+q*W;if(vu[s]>avant||!ok(s))continue;const pile=[s];vu[s]=++k;while(pile.length){const i=pile.pop();for(const j of[i-1,i+1,i-W,i+W])if(vu[j]<=avant&&ok(j)){vu[j]=k;pile.push(j)}}}
   for(const c of r.acces){const[x,y]=c.face,u=c.vers,m=ray+6;for(let b=y-m;b<=y+m;b++)for(let a=x-m;a<=x+m;a++){const i=C(a,b);if(vu[i]>avant&&Math.hypot(a-x,b-y)<=m&&(a-x)*u[0]+(b-y)*u[1]>ray*.55)(G[vu[i]-avant]??=new Set()).add(c)}}return G.filter(Boolean)}}
 return{k:N.k,A,fautes,aire:N.aire}}
// Les pièces où l'on arrive depuis dehors, d'une porte à l'autre et par les escaliers, sans passer à moins de `w` pouces. D'un balcon, on n'entre pas.
// `entree` : par la porte d'entrée seulement, la première du rez-de-chaussée, s'il y en a une.
export function atteintes(L,w,entree){const sortes=entree?L.filter(n=>!n.k).flatMap(n=>n.A.flatMap(r=>r.portes.map(q=>({q,r})))).filter(({q})=>q.autre==="dehors"&&q.t==="dehors"&&q.l<=60).sort((a,b)=>a.q.rang-b.q.rang):[],nu=r=>(r.nom||"").replace(/ (\d+|[A-Z])$/,""),un=sortes[0],
  // Un bâtiment de plusieurs unités a une entrée pour chacune : on part aussi des pièces du même nom, numérotées ou marquées d'une lettre (« Local 2 », « Entrée B »).
  E=un&&[un.q,...sortes.filter(({r})=>r!==un.r&&r.nom&&nu(r)===nu(un.r)).map(({q})=>q)],G=new Map(),de=r=>G.get(r)||G.set(r,r.groupes(w)).get(r),vu=new Set(),pile=[],lie=new Set(),va=(r,ok)=>{if(!r)return;for(const s of de(r))if(!lie.has(s)&&[...s].some(ok)){lie.add(s);vu.add(r);pile.push([r,s])}},ordre=[...L].sort((a,b)=>(a.k+1)%4-(b.k+1)%4);
 for(const n of L)for(const r of n.A){if(r.existant&&!E){vu.add(r);va(r,()=>1)}va(r,c=>c.autre==="dehors"&&(E?E.includes(c):n.k===0||n.k===3))}
 while(pile.length){const[r,s]=pile.pop(),i=ordre.findIndex(n=>n.A.includes(r));for(const c of s)if(c.b)va(c.autre,q=>q.b===c.b);else if(!c.autre){const suite=q=>!q.autre&&!q.b&&q.part!==c.part&&q.esc===c.esc;va(ordre[i+(c.part?1:-1)]?.A.find(a=>a.acces.some(suite)),suite)}}
 for(const n of L)for(const r of n.A)if(placard(r)&&r.portes.some(q=>vu.has(q.autre)))vu.add(r);
 return vu}
// Le passage le plus étroit de la maison : le plus large qui mène encore partout, et les pièces qu'on perd au-delà.
export function passage(L){const P=L.flatMap(n=>n.A.filter(r=>r.aire>3&&!placard(r))),manque=w=>{const v=atteintes(L,w);return P.filter(r=>!v.has(r))};let a=2,b=60,m=manque(a);if(m.length)return{w:0,ou:m};m=manque(b);if(!m.length)return{w:b,ou:[]};while(b-a>.25){const c=(a+b)/2,q=manque(c);if(q.length){b=c;m=q}else a=c}return{w:a,ou:m}}
