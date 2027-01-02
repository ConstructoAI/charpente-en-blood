// Le découpage des panneaux : où va chaque feuille de 4 × 8 sur les murs, les planchers et le toit, et quels morceaux sortent de quelle feuille. Tout part
// des panneaux que le moteur a posés. La commande s'en sert pour ne jamais compter moins de feuilles de plancher et de toit que le plan n'en demande.
(function(racine){
'use strict';
// Une feuille, en pouces, et le trait de scie.
const LARGE=48,LONG=96,TRAIT=.125,MUR=10,TOIT=9,PLANCHER=18;
const a16=v=>Math.round(v*16)/16,min=Math.min,max=Math.max,abs=Math.abs;
// La boîte d'un nuage de points : [gauche, bas, droite, haut].
const borner=S=>[min(...S.map(q=>q[0])),min(...S.map(q=>q[1])),max(...S.map(q=>q[0])),max(...S.map(q=>q[1]))];
// La taille à couper : une feuille que le jeu des joints rogne d'un cheveu reste une feuille entière.
const taille=(v,plein)=>v>plein-.25?plein:a16(v);

// ── Ce que le moteur a posé ── Une pièce du module fait 58 mots : ses faces (normale, puis distance), sa boîte aux mots 32 à 37, le fil (38), le genre
// (41), la surface (44), le mur (45), sa place dans l'élévation (46, négative au-dessus de la sablière), son rang (53).
function lire(R,E,n,pas=58){const P=[];
 for(let o=0;o<n*pas;o+=pas){const g=E[o+41];if(g!==MUR&&g!==TOIT&&g!==PLANCHER)continue;
  const F=[];for(let i=0;i<8;i++){const a=R[o+i*3],b=R[o+i*3+1],c=R[o+i*3+2];if(a*a+b*b+c*c>.5)F.push([a,b,c,R[o+24+i]])}
  P.push({g,m:E[o+45],r:E[o+53],s:R[o+44],B:[...R.subarray(o+32,o+38)],u:[...R.subarray(o+38,o+41)],haut:R[o+46]<-.5,F})}
 return P}

// ── Les murs ── Un panneau vu de face : départ et arrivée le long du mur, puis son pied et sa tête à chaque bout, du plancher du niveau.
// `A` : direction du mur, son coin gauche, la cote de son plancher et sa longueur.
function surMur(q,{u:[ux,uy],o:[x,y],sol}){let a=-1e9,b=1e9;
 for(const[i,j,k,d]of q.F)if(abs(k)<.01){const c=i*ux+j*uy,v=(d-i*x-j*y)/c;if(c>.5)b=min(b,v);else if(c<-.5)a=max(a,v)}
 const z=s=>{let h=1e9,l=-1e9;for(const[i,j,k,d]of q.F)if(abs(k)>.01){const v=(d-i*(x+ux*s)-j*(y+uy*s))/k;if(k>0)h=min(h,v);else l=max(l,v)}return[l-sol,h-sol]},[pg,tg]=z(a),[pd,td]=z(b);
 return{a,b,pg,pd,tg,td}}

// Les morceaux à couper pour un groupe de panneaux du même rang, exactement comme la commande les compte : des feuilles de 8 pi, puis le reste.
function enFeuilles(g){const b=g.map(q=>q.B).reduce((a,b)=>a.map((v,i)=>i<3?min(v,b[i]):max(v,b[i]))),w=min(LARGE,Math.hypot(b[3]-b[0],b[4]-b[1])),pente=g.length>1?0:2*(b[5]-b[2]-g[0].s/w),L=[];let h=b[5]-b[2];
 for(;h>LONG+.01;h-=LONG)L.push({w,h:LONG,p:0});if(h>=.3)L.push(pente<1?{w,h,p:0}:{w,h,p:min(h,pente)});return L}

// Ce qui manque dans un groupe de panneaux : ce qu'une ouverture enlève à la feuille, en rectangles [départ, arrivée, bas, haut]. `dessus` : le bord du haut
// d'une feuille droite ; sans lui, on ne regarde pas au-dessus du dernier panneau.
function vides(G,z0,dessus){const X=[...new Set(G.flatMap(q=>[q.a,q.b]))].sort((a,b)=>a-b).filter((v,i,l)=>!i||v-l[i-1]>.15),V=[];
 const poser=(a,b,i,j)=>{const v=V.find(v=>abs(v[1]-a)<.2&&abs(v[2]-i)<.1&&abs(v[3]-j)<.1);if(v)v[1]=b;else V.push([a,b,i,j])};
 for(let i=1;i<X.length;i++){const m=(X[i-1]+X[i])/2,C=G.filter(q=>q.a<m&&q.b>m).sort((a,b)=>a.pg-b.pg);let z=z0;
  for(const q of C){const bas=min(q.pg,q.pd);if(bas-z>.3)poser(X[i-1],X[i],z,bas);z=max(z,q.tg,q.td)}
  if(dessus!=null&&dessus-z>.3)poser(X[i-1],X[i],z,dessus)}
 return V}

// Ce qu'une droite « i·x + j·y ≤ d » garde d'un polygone.
const rogner=(P,i,j,d)=>{const S=P.map(p=>i*p[0]+j*p[1]-d),R=[];for(let a=0;a<P.length;a++){const b=(a+1)%P.length;if(S[a]<=0)R.push(P[a]);if(S[a]<0&&S[b]>0||S[a]>0&&S[b]<0){const t=S[a]/(S[a]-S[b]);R.push([P[a][0]+(P[b][0]-P[a][0])*t,P[a][1]+(P[b][1]-P[a][1])*t])}}return R},
 net=P=>P.filter((p,i,l)=>{const q=l[(i+1)%l.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.05});
// Le tour d'une feuille que le moteur a posée en plusieurs panneaux autour d'une ouverture, sous un haut de mur en pente : son pied et sa tête d'un bout à
// l'autre, l'ouverture bouchée. Rend null quand la tête est de niveau : la feuille est un rectangle.
function silhouette(G,z0){const X=[...new Set(G.flatMap(q=>[q.a,q.b]))].sort((a,b)=>a-b).filter((v,i,l)=>!i||v-l[i-1]>.15),B=[],H=[];let pente=false;
 for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i],m=(a+b)/2,z=(q,g,d,s)=>q[g]+(q[d]-q[g])*(s-q.a)/(q.b-q.a),C=G.filter(q=>q.a<m&&q.b>m);if(!C.length)continue;
  const p=C.reduce((p,q)=>z(q,'pg','pd',m)<z(p,'pg','pd',m)?q:p),t=C.reduce((p,q)=>z(q,'tg','td',m)>z(p,'tg','td',m)?q:p);if(abs(p.pg-p.pd)>.1)B.push([a,z(p,'pg','pd',a)],[b,z(p,'pg','pd',b)]);else B.push([a,z0],[b,z0]);H.push([a,z(t,'tg','td',a)],[b,z(t,'tg','td',b)]);if(abs(t.tg-t.td)>.1)pente=true}
 return pente?[...B,...H.reverse()]:null}
// `A.bas` : ce qu'il a dans un garage plus bas que le plancher, de `a` à `b`, et de combien, `d` ; ses feuilles y partent de la dalle.
// Un mur : ses morceaux de gauche à droite, du bas vers le haut. Chacun a sa place sur le mur (`a`, `b`, `bas`, `haut`), et sa forme couchée dans la
// feuille : x le long des 8 pi, y dans la largeur. `w` est sa vraie largeur ; `compte`, celle que la commande lui donne, un peu plus sur un mur oblique.
function mur(Q,A){const C=new Map();for(const q of Q){const v={...q,...surMur(q,A)};if(C.has(q.r))C.get(q.r).push(v);else C.set(q.r,[v])}
 const M=[];
 for(const l of C.values()){const G=[];
  for(const q of l.sort((p,q)=>p.B[2]-q.B[2])){const g=G.at(-1);if(g&&q.B[2]-max(...g.map(p=>p.B[5]))<72)g.push(q);else G.push([q])}
  for(const g of G){const a=min(...g.map(q=>q.a)),b=max(...g.map(q=>q.b)),w=min(LARGE,b-a),z0=min(...g.map(q=>min(q.pg,q.pd))),dalle=(A.bas||[]).find(q=>q.a<(a+b)/2&&q.b>(a+b)/2)?.d||0,K=enFeuilles(g),reste=K.at(-1),V=vides(g,z0),seul=g.length===1?g[0]:null,S=seul?null:silhouette(g,z0);
   // La bande qui ferme la hauteur va en haut ; quand le mur descend couvrir la rive du plancher, elle va en bas.
   if(K.length>1&&!reste.p&&!S&&reste.h<LONG-.01&&z0+dalle<-.5){K.pop();K.unshift(reste)}
   let z=z0;for(const[i,c]of K.entries()){const pied=z;z+=c.h;
    const gauche=seul?max(0,min(c.h,seul.tg-pied)):c.h,droite=seul?max(0,min(c.h,seul.td-pied)):c.h,coupe=S&&lisser(rogner(rogner(S,0,-1,-pied),0,1,pied+c.h).map(([s,z])=>[z-pied,(s-a)*w/(b-a)])),penche=!!coupe&&aire(coupe)<w*c.h-w*.1,biais=c.p>0||penche||gauche<c.h-.06||droite<c.h-.06,
     forme=penche?coupe:biais?net(rogner(rogner([[seul.pg-pied,0],[seul.tg-pied,0],[seul.td-pied,w],[seul.pd-pied,w]],-1,0,0),1,0,c.h)):[[0,0],[c.h,0],[c.h,w],[0,w]];
    M.push({w,compte:c.w,h:c.h,p:c.p,a,b,dalle,bas:pied,haut:pied+c.h,poly:[forme],biais,gd:biais?[gauche,droite]:null,pignon:g.every(q=>q.haut),bande:c.h<LONG-.01&&K.length>1,joint:i<K.length-1?z:null,coin:a<-.2||b>A.L+.2,
     // Au bas d'une porte, un pouce de trop s'arase une fois la bande posée : ce n'est pas une découpe.
     perce:V,vides:V.map(([s,t,i,j])=>({x:max(i,pied)-pied,dx:min(j,pied+c.h)-max(i,pied),y:max(0,s-a),dy:min(w,t-a)-max(0,s-a)})).filter(v=>v.dx>1.6&&v.dy>.3)})}}}
 return M.sort((p,q)=>p.pignon-q.pignon||p.a-q.a||p.bas-q.bas)}
// Les ouvertures d'un mur, d'un seul tenant, d'après ce qui manque à chaque feuille : [départ, arrivée, bas, haut].
function ouvertures(M){const V=[...new Set(M.map(m=>m.perce))].flat().map(v=>[...v]);
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i],b=V[j];if(abs(a[2]-b[2])<.5&&abs(a[3]-b[3])<.5&&a[0]<b[1]+.5&&b[0]<a[1]+.5){V[i]=[min(a[0],b[0]),max(a[1],b[1]),min(a[2],b[2]),max(a[3],b[3])];V.splice(j,1);i=-1;break}}
 return V}

// Le rangement des murs, le même que celui de la commande : les plus hauts d'abord, côte à côte dans la largeur, et deux morceaux en pente pareils,
// tête-bêche. Rend des feuilles, et dans chacune ses morceaux à leur place.
function ranger(M){const L=[],biais=new Map(),R=[];
 for(const m of M){if(!m.p){L.push({w:m.compte,h:m.h,c:[m]});continue}const c=[m.compte,m.h,m.p].map(Math.round).join();if(!biais.has(c))biais.set(c,[]);biais.get(c).push(m)}
 for(const l of biais.values())while(l.length){const m=l.pop();if(l.length&&2*m.h-m.p<=LONG)L.push({w:m.compte,h:2*m.h-m.p,c:[m,l.pop()]});else L.push({w:m.compte,h:m.h,c:[m]})}
 for(const o of L.sort((a,b)=>b.h-a.h||b.w-a.w)){let r;
  for(const q of R){r=q.rangs.find(r=>r.w>=o.w&&r.h>=o.h);if(!r&&q.h>=o.h){r={h:o.h,w:48.6,x:LONG-q.h,y:0};q.h-=o.h+TRAIT;q.rangs.push(r)}if(r){q.P.push({...o,x:r.x,y:r.y});break}}
  if(!r){r={h:o.h,w:48.6,x:0,y:0};R.push({h:LONG-o.h-TRAIT,rangs:[r],P:[{...o,x:0,y:0}]})}
  r.w-=o.w+TRAIT;r.y+=o.w+TRAIT}
 // La commande accepte un peu plus de 4 pi dans la largeur. Au coin d'un mur, la feuille couvre aussi la tranche de sa voisine : c'est là qu'on rogne, d'un
 // demi-pouce au plus. Ce qui ne tient toujours pas sort de la feuille, le plus étroit d'abord, et se range ailleurs.
 for(const q of R)for(const o of q.P)o.w=max(...o.c.map(m=>m?.w||0));
 for(const q of R)for(const r of q.rangs){let l=q.P.filter(o=>o.x===r.x);const trop=()=>l.reduce((s,o)=>s+a16(o.w)+TRAIT,-TRAIT)-LARGE,coin=()=>l.find(o=>!o.c[1]&&o.c[0].coin);
  while(l.length>1&&trop()>(coin()?.5:.07)){const o=l.reduce((a,b)=>b.w<a.w?b:a);o.hors=true;l=l.filter(p=>p!==o)}
  const c=coin(),m=c?.c[0];if(m&&l.length>1&&trop()>0){m.w-=trop();m.poly=m.poly.map(p=>p.map(([x,y])=>[x,min(y,m.w)]));c.w=m.w}
  let y=0;for(const o of l){o.y=y;y+=o.w+TRAIT}}
 // Le second d'une paire se tourne d'un demi-tour ; taillé pour l'autre main, il se retourne comme une page.
 const F=R.map(q=>({P:q.P.flatMap(({w,h,c:[m,n],x,y,hors})=>[{m,x,y,hors,poly:m.poly.map(p=>p.map(([i,j])=>[x+i,y+j]))},...(n?[{m:n,x,y,hors,paire:true,poly:n.poly.map(p=>p.map(([i,j])=>[x+h-i,y+((n.gd[0]>n.gd[1])===(m.gd[0]>m.gd[1])?w-j:j)]))}]:[])])}));
 // Une fois rangé, un morceau en biais se mesure à sa vraie forme, pas à la place que la commande lui compte.
 for(const q of F)for(const o of q.P)if(o.m.biais){const m=o.m,S=m.poly.flat(),x0=min(...S.map(p=>p[0])),x1=max(...S.map(p=>p[0])),y0=min(...S.map(p=>p[1])),y1=max(...S.map(p=>p[1])),l=(m.b-m.a)/m.w;if(x0<.1&&y0<.1&&m.h-x1<.1&&m.w-y1<.1)continue;
  m.poly=m.poly.map(p=>p.map(([x,y])=>[x-x0,y-y0]));[m.a,m.b]=[m.a+y0*l,m.a+y1*l];m.bas+=x0;m.h=x1-x0;m.w=y1-y0;m.haut=m.bas+m.h;
  if(m.vides.length){o.x+=x0;o.y+=y0;m.vides=m.vides.map(v=>({...v,x:v.x-x0,y:v.y-y0}))}}
 // La commande emboîte deux morceaux en pente comme deux triangles. Au-dessus d'un mur en pente, leur pied penche aussi et ils se mordraient : on leur cherche
 // une vraie place dans les feuilles entamées et, s'il n'y en a plus, une feuille de plus. `compte` : le nombre de feuilles que la commande y voit.
 const serres=new Set();for(const q of F)q.P.forEach((o,i)=>{if(o.hors)return void serres.add(o);if(!o.paire)return;const a=q.P[i-1],d=mord(a.poly[0],o.poly[0]);if(d>.3)serres.add(o).add(a);else if(d>.01)o.poly=o.poly.map(p=>p.map(([x,y])=>[x+d,y]))});
 if(serres.size){for(const q of F){q.P=q.P.filter(o=>!serres.has(o));q.reste=LARGE*LONG;for(const o of q.P){const Y=o.poly.flat().map(p=>p[1]);o.Y=[...new Set(Y)];o.y0=min(...Y);o.y1=max(...Y);q.reste-=surfaceDe(o.m)}}
  for(const{m}of[...serres].sort((a,b)=>surfaceDe(b.m)-surfaceDe(a.m))){const f=formes(m,true,true);let ici=caser(F,m,f);if(!ici){const q={P:[],reste:LARGE*LONG};F.push(q);ici={q,P:f[0],x:0,y:0}}coucher(ici,m)}}
 const G=F.filter(q=>q.P.length);G.compte=R.length;return G}

// ── Les planchers et le toit ── Un panneau vu d'aplomb, sommet par sommet : ses faces verticales taillent sa boîte.
function enPlan(q){const[x0,y0,,x1,y1]=q.B;let P=[[x0-1,y0-1],[x1+1,y0-1],[x1+1,y1+1],[x0-1,y1+1]];
 for(const[a,b,c,d]of q.F)if(abs(c)<.01)P=rogner(P,a,b,d);
 return net(P)}
const aire=p=>abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
const droit=p=>p.every((a,i)=>{const b=p[(i+1)%p.length];return abs(a[0]-b[0])<.15||abs(a[1]-b[1])<.15});

// Le tour d'une feuille que le moteur a posée en plusieurs morceaux : les bords qu'ils partagent disparaissent, et ce qui reste se referme.
function tour(L){if(L.length===1)return[lisser(L[0])];const S=[],T=[],loin=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 for(const P of L)P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=loin(a,b),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],d=p=>abs((p[0]-a[0])*u[1]-(p[1]-a[1])*u[0]);let R=[[0,l]];
   for(const Q of L)if(Q!==P)Q.forEach((c,j)=>{const e=Q[(j+1)%Q.length];if(d(c)>.2||d(e)>.2||s(e)>s(c))return;const g=s(e),h=s(c);R=R.flatMap(([m,n])=>h<=m||g>=n?[[m,n]]:[[m,g],[h,n]].filter(r=>r[1]-r[0]>.3))});
   for(const[m,n]of R)S.push([[a[0]+u[0]*m,a[1]+u[1]*m],[a[0]+u[0]*n,a[1]+u[1]*n]])});
 while(S.length){const P=S.shift();for(;;){const i=S.findIndex(s=>loin(s[0],P.at(-1))<.4);if(i<0)break;const b=S.splice(i,1)[0][1];if(loin(b,P[0])<.4)break;P.push(b)}if(P.length>2)T.push(lisser(P))}
 return T}
// Un polygone sans ses points doublés ni ceux qui tombent au milieu d'un bord.
function lisser(P){let L=P.filter((p,i,l)=>{const q=l[(i+1)%l.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.3});
 return L.filter((p,i,l)=>{const a=l.at(i-1),b=l[(i+1)%l.length],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/n>.1})}

// Deux panneaux se touchent quand ils partagent un bout de bord.
const touche=(P,Q)=>P.some((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)return false;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],d=p=>abs((p[0]-a[0])*u[1]-(p[1]-a[1])*u[0]);
 return Q.some((c,j)=>{const e=Q[(j+1)%Q.length];return d(c)<.2&&d(e)<.2&&min(l,max(s(c),s(e)))-max(0,min(s(c),s(e)))>.3})});
// Ce qui reste d'un rectangle [x0, y0, x1, y1], sans les vides [x0, x1, y0, y1] : d'autres rectangles.
const sauf=(B,V)=>V.reduce((L,[a,b,i,j])=>L.flatMap(q=>a>=q[2]||b<=q[0]||i>=q[3]||j<=q[1]?[q]:[[q[0],q[1],a,q[3]],[b,q[1],q[2],q[3]],[max(q[0],a),q[1],min(q[2],b),i],[max(q[0],a),j,min(q[2],b),q[3]]].filter(r=>r[2]-r[0]>.02&&r[3]-r[1]>.02)),[B]);
// Les morceaux d'une surface : `Q`, des panneaux en polygones dans le repère de la surface, x le long des 8 pi. Ceux d'un même rang sont de la même feuille
// et, s'ils se touchent, du même morceau : une trémie qui traverse une feuille en fait deux. Une lisière de moins d'un demi-pouce ne se coupe pas : la
// découpe va jusqu'au bord, et le jeu entre les feuilles rattrape le reste (`minces` : combien).
const MINCE=.5;
function surface(Q){const C=new Map(),M=[];let minces=0;for(const q of Q)if(q.P.length>2){if(!C.has(q.r))C.set(q.r,[]);C.get(q.r).push(q.P)}
 const trous=(l,bas,haut)=>vides(l.map(p=>{const[a,i,b,j]=borner(p);return{a,b,pg:i,pd:i,tg:j,td:j}}),bas,haut);
 for(let l of C.values()){
  if(l.length>1&&l.every(droit)){const B=borner(l.flat()),V=trous(l,B[1],B[3]),colle=(v,bords)=>bords.find(b=>abs(b-v)<MINCE)??v,N=V.map(([a,b,i,j])=>[colle(a,[B[0]]),colle(b,[B[2]]),colle(i,[B[1]]),colle(j,[B[3]])]);
   if(N.some((v,k)=>v.some((x,i)=>abs(x-V[k][i])>.02)))l=sauf(B,N).map(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]])}
  const G=[];for(const P of l){const ici=G.filter(g=>g.some(q=>touche(P,q)));for(const g of ici)G.splice(G.indexOf(g),1);G.push([P,...ici.flat()])}
  for(const g of G){const[x0,y0,x1,y1]=borner(g.flat()),h=x1-x0,w=y1-y0;if(min(h,w)<MINCE){minces++;continue}
   const parts=g.map(p=>p.map(([x,y])=>[x-x0,y-y0])),poly=tour(parts),carre=poly.every(droit);
   // Un morceau taillé en rectangles dit ses vides ; les autres se tracent d'après le dessin.
   M.push({h,w,x0,y0,poly,biais:!carre,gd:null,vides:(carre?trous(parts,0,w):[]).map(([a,b,i,j])=>({x:a,dx:b-a,y:i,dy:j-i})).filter(v=>v.dx>.3&&v.dy>.3)})}}
 M.sort((a,b)=>abs(a.y0-b.y0)>1?a.y0-b.y0:a.x0-b.x0);M.minces=minces;return M}

// Un plancher, vu de dessus. Les feuilles vont en travers des poutrelles : leur fil donne le repère.
function plancher(Q){const[ux,uy]=Q[0].u,P=Q.map(q=>({r:q.r,P:enPlan(q).map(([x,y])=>[x*ux+y*uy,-x*uy+y*ux])}));const M=surface(P),b=[...M.reduce((n,m)=>n.set(Math.round(m.y0*4),(n.get(Math.round(m.y0*4))||0)+(m.w>LARGE-.25)),new Map())].sort((a,b)=>b[1]-a[1])[0][0]/4,rang=y=>{const d=((y-b)%LARGE+LARGE)%LARGE;return min(d,LARGE-d)<.3};
 for(const m of M)m.rive=rang(m.y0)?0:rang(m.y0+m.w)?1:null;return{u:[ux,uy],M}}

// Le toit, versant par versant, à plat : x vers la droite de qui le regarde du dehors, y en montant la pente, en vraie longueur.
function versants(Q){const V=new Map();
 for(const q of Q){const f=q.F.find(f=>f[2]>.1);if(!f)continue;const c=f.slice(0,3).map(v=>v.toFixed(3)).join()+'|'+Math.round(f[3]*2);if(!V.has(c))V.set(c,{f,L:[]});V.get(c).L.push(q)}
 return[...V.values()].map(({f:[a,b,c],L})=>{const n=Math.hypot(a,b)||1,v=[-a/n,-b/n],u=[v[1],-v[0]];return{v,u,c,M:surface(L.map(q=>({r:q.r,P:enPlan(q).map(([x,y])=>[x*u[0]+y*u[1],(x*v[0]+y*v[1])/c])})))}})}

// Ce qu'un polygone ou plusieurs laissent au plus à gauche et au plus à droite, à la hauteur `y`.
function profil(poly,y){let a=1e9,b=-1e9;for(const p of poly)for(let i=0;i<p.length;i++){const[x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];if(min(y0,y1)-.01>y||max(y0,y1)+.01<y)continue;const X=abs(y1-y0)<.02?[x0,x1]:[x0+(x1-x0)*max(0,min(1,(y-y0)/(y1-y0)))];for(const x of X){a=min(a,x);b=max(b,x)}}return[a,b]}
// La première place libre d'un morceau `P` dans une feuille entamée, à la hauteur `y` : la plus à gauche où il ne touche aucun de ceux qui y sont déjà,
// trait de scie compris. Rend null quand il n'y en a pas.
function libre(q,P,y,h,w){const I=[];
 for(const o of q.P){if(y>=o.y1+TRAIT-.01||y+w<=o.y0-TRAIT+.01)continue;const bas=max(y-TRAIT,o.y0),haut=min(y+w+TRAIT,o.y1);let a=1e9,b=-1e9;
  for(const v of[bas,haut,...o.Y,...P.Y.map(v=>v+y)]){if(v<bas-1e-6||v>haut+1e-6)continue;const[c,d]=profil(o.poly,max(o.y0,min(o.y1,v))),[e,f]=profil(P.poly,max(0,min(w,v-y)));a=min(a,c-f);b=max(b,d-e)}
  if(b>a)I.push([a-TRAIT,b+TRAIT])}
 let x=0;for(const[a,b]of I.sort((a,b)=>a[0]-b[0]))if(a<x-1e-6&&b>x+1e-6)x=b;
 return x+h<=LONG+.15?x:null}
// De combien un morceau mord, au plus, celui qui est à sa droite.
const mord=(A,B)=>max(...[...A,...B].map(([,y])=>profil([A],y)[1]-profil([B],y)[0]));
const surfaceDe=m=>m.poly.reduce((s,p)=>s+aire(p),0);
// Les façons de coucher un morceau : tel quel, d'un demi-tour et, `miroir`, retourné.
const formes=(m,tourner,miroir)=>[([x,y])=>[x,y],...(tourner?[([x,y])=>[m.h-x,m.w-y]]:[]),...(miroir?[([x,y])=>[x,m.w-y],([x,y])=>[m.h-x,y]]:[])].map(f=>{const poly=m.poly.map(p=>p.map(f)),S=poly.flat();return{poly,Y:[...new Set(S.map(p=>p[1]))],g:S.reduce((s,p)=>s+p[0],0)/S.length}});
// La première feuille entamée où un morceau tient, et sa place la plus à gauche. Un morceau qui a sa rive (`rive` : 0 en bas, 1 en haut) la garde : au
// plancher, c'est là qu'est sa rainure ou sa languette.
function caser(R,m,F){const s=surfaceDe(m);
 for(const q of R){if(q.reste<s)continue;let ici=null;
  for(const P of F){const Y=m.rive===0?[0]:m.rive===1?[LARGE-m.w]:[...new Set([0,LARGE-m.w,...q.P.flatMap(o=>[o.y1+TRAIT,o.y0-TRAIT-m.w])])].filter(y=>y>-.1&&y+m.w<LARGE+.1).sort((a,b)=>a-b);
   for(const y of Y){const x=libre(q,P,max(0,y),m.h,m.w);if(x!=null&&(!ici||x<ici.x-.01))ici={q,P,x,y:max(0,y)}}}
  if(ici)return ici}
 return null}
const coucher=({q,P,x,y},m)=>{q.reste-=surfaceDe(m);q.P.push({m,x,y,y0:y,y1:y+m.w,Y:P.Y.map(v=>v+y),poly:P.poly.map(p=>p.map(([i,j])=>[x+i,y+j]))})};
// Le rangement des planchers et du toit : les plus grands d'abord, chacun dans la première feuille où il tient, les petits dans les chutes des grands. Le
// fil reste toujours dans le même sens. `tourner` : un demi-tour est permis. De quelques façons de s'y prendre, on garde celle qui prend le moins de
// feuilles ; `assez` : la première qui n'en prend pas plus que ce nombre suffit.
function aligner(M,{tourner=true,assez=0}={}){
 const L=M.map(m=>({m,s:surfaceDe(m),F:formes(m,tourner&&m.biais)})),
  essai=(ordre,vers)=>{const R=[];
   for(const{m,F}of[...L].sort(ordre)){let ici=caser(R,m,F);
    // Le premier d'une feuille y va tel quel ou, `vers`, son biais tourné vers la place libre.
    if(!ici){const q={P:[],reste:LARGE*LONG};R.push(q);ici={q,P:vers?F.reduce((a,b)=>b.g<a.g-.1?b:a):F[0],x:0,y:m.rive===1?max(0,LARGE-m.w):0}}
    coucher(ici,m)}
   return R},
  ordres=[(a,b)=>b.s-a.s,(a,b)=>abs(b.m.w-a.m.w)>.1?b.m.w-a.m.w:b.m.h-a.m.h,(a,b)=>b.m.h*b.m.w-a.m.h*a.m.w||b.s-a.s,(a,b)=>b.m.h-a.m.h||b.s-a.s],mini=Math.ceil(L.reduce((s,o)=>s+o.s,0)/(LARGE*LONG));
 let mieux=null;for(const vers of tourner?[1,0]:[0])for(const o of ordres){if(mieux?.length<=max(mini,assez))break;const R=essai(o,vers);if(!mieux||R.length<mieux.length)mieux=R}
 return(mieux||[]).map(q=>({P:q.P}))}
// Le nombre de feuilles de ce rangement, sans le refaire tant que les morceaux sont les mêmes : d'un calcul à l'autre, un plancher ou un toit change peu.
// Au plus `assez`, ou le plus petit trouvé.
const comptes=new Map();
function compter(M,{tourner=true,assez=0}={}){if(!M.length)return 0;const c=+tourner+M.map(m=>(m.rive??'')+':'+m.poly.flat(2).map(v=>Math.round(v*32)).join()).join(';');let r=comptes.get(c);
 if(!r||r.n>assez&&!r.sur){const n=aligner(M,{tourner,assez}).length;r={n,sur:n>assez}}
 comptes.delete(c);comptes.set(c,r);if(comptes.size>16)comptes.delete(comptes.keys().next().value);return r.n}

// ── Les marques ── Une feuille entière n'en porte pas. Les morceaux pareils ont la même, dans l'ordre où on les rencontre : P, S ou T pour un morceau à
// couper, D pour une feuille entière à découper autour d'une ouverture. `miroir` : taillé pour l'autre main, c'est encore le même morceau, retourné.
const entiere=m=>m.w>LARGE-.25&&m.h>LONG-.25&&!m.biais;
// Deux morceaux pareils, à un dixième de pouce près : même boîte, mêmes sommets, mêmes vides ; tournés d'un demi-tour ou, `miroir`, retournés.
const pres=(a,b)=>abs(a-b)<.1,pareils=(m,n,miroir)=>{const w=taille(m.w,LARGE),h=taille(m.h,LONG);if(!pres(w,taille(n.w,LARGE))||!pres(h,taille(n.h,LONG))||m.biais!==n.biais||m.vides.length!==n.vides.length||!m.vides.every((v,i)=>{const u=n.vides[i];return pres(v.x,u.x)&&pres(v.dx,u.dx)&&pres(v.y,u.y)&&pres(v.dy,u.dy)}))return false;if(!m.biais)return true;
 const S=m=>m.poly.flat().map(([x,y])=>[x*h/m.h,y*w/m.w]),A=S(m),B=S(n);return A.length===B.length&&[q=>q,([x,y])=>[h-x,w-y],...(miroir?[([x,y])=>[x,w-y],([x,y])=>[h-x,y]]:[])].some(f=>A.every(a=>{const[x,y]=f(a);return B.some(b=>pres(x,b[0])&&pres(y,b[1]))}))};
function marquer(M,lettre,{miroir=false}={}){const T=[],n={};
 for(const m of M){m.large=taille(m.w,LARGE);m.long=taille(m.h,LONG);m.no=null;if(entiere(m)&&!m.vides.length)continue;
  const D=entiere(m),L=D?'D':lettre;let o=T.find(o=>o.D===D&&pareils(o.m,m,miroir));if(!o)T.push(o={no:L+(n[L]=(n[L]||0)+1),D,m,M:[]});m.no=o.no;m.large=o.m.large;m.long=o.m.long;o.M.push(m)}
 return T}
// Les feuilles à débiter, les pareilles ensemble. Une feuille entière, découpée ou non pour une ouverture, n'y est pas.
function motifs(R){const T=new Map();for(const q of R){if(q.P.length===1&&entiere(q.P[0].m))continue;const c=q.P.map(o=>[o.m.no||'-',Math.round(o.x),Math.round(o.y)].join()).sort().join(' ');if(!T.has(c))T.set(c,{n:0,P:q.P});T.get(c).n++}return[...T.values()]}
const bilan=R=>{const seules=R.filter(q=>q.P.length===1&&entiere(q.P[0].m)),pose=R.reduce((s,q)=>s+q.P.reduce((s,o)=>s+o.poly.reduce((s,p)=>s+aire(p),0)-o.m.vides.reduce((s,v)=>s+v.dx*v.dy,0),0),0);
 return{n:R.length,entieres:seules.filter(q=>!q.P[0].m.no).length,percees:seules.filter(q=>q.P[0].m.no).length,debitees:R.length-seules.length,chute:R.length?max(0,1-pose/(R.length*LARGE*LONG)):0}};

// ── La feuille ── Où va chaque morceau, puis de quelle feuille il sort. `d.panneaux` : {murs, plancher, pontage, toit}, chacun avec ses surfaces, ses feuilles
// rangées `R`, ses marques `T` et le compte `commande` ; `perte`, celle des panneaux ; `formules`, quand la commande suit les formules de métré.
const BOIS='#f7ecd6',TAILLE='#ecc68f',TRAITS='#8a5524',BORD='#b4cbe2',RESTE='#e6ebf1',s_=n=>n>1?'s':'',BAS=746;
const dedans=([x,y],P)=>{let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,e]=P[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d};
function dessiner(d,p,{entete,couper,M,W,GRIS,MARINE,ROUGE,ECHELLES,Pdf,D}){
 const X=d.panneaux||{},lier=t=>t.replace(/ /g,'\u00a0'),po=v=>lier(D.pouces(a16(v))),nu=v=>po(v).replace(/\u00a0po$/,''),sur=(a,b)=>lier(`${nu(a)} × ${po(b)}`),pi=v=>D.pieds(a16(v)),larg=Pdf.largeur,mots=L=>L.length>1?L.slice(0,-1).join(', ')+' et '+L.at(-1):L[0]||'';
 let y=0,titre='',sous='';
 const ouvrir=(t,s)=>{titre=t;sous=s;y=entete(d,p,t,s)+2},place=h=>{if(y+h>BAS){y=entete(d,p,titre+' (suite)',sous)+2;return true}},
  ecrire=(t,o={})=>{const{t:z,g}={t:9,c:GRIS,...o};for(const q of couper(t,W,z,g)){place(z*1.35);p.texte(M,y+z*.9,q,{t:z,c:GRIS,...o});y+=z*1.35}},
  section=(t,h)=>{y+=10;if(!place(h+22)&&y>120)p.trait(M,y-3,M+W,y-3,{e:.4,c:BORD});p.texte(M,y+11,t,{t:13,g:true,c:MARINE});y+=20};
 // Des dessins côte à côte, puis rang par rang : [largeur, hauteur, dessin(x, y), légende]. Ceux d'un même rang s'alignent en haut ou, `pied`, en bas ;
 // leur légende, haute de tant, vient dessous.
 const rangs=(L,ecart)=>{const R=[];for(const o of L){const r=R.at(-1);if(r&&r.w+ecart+o[0]<=W+.1){r.w+=ecart+o[0];r.h=max(r.h,o[1]);r.b=max(r.b,o[3]||0);r.L.push(o)}else R.push({w:o[0],h:o[1],b:o[3]||0,L:[o]})}return R},
  etaler=(L,ecart=18,saut=12,pied=false)=>{for(const r of rangs(L,ecart)){place(r.h+r.b);let x=M;for(const o of r.L){o[2](x,pied?y+r.h-o[1]:y);x+=o[0]+ecart}y+=r.h+r.b+saut}},
  hauteur=(L,ecart=18,saut=12)=>rangs(L,ecart).reduce((s,r)=>s+r.h+r.b+saut,0),
  // La plus grande échelle où tout tient sur la page ; sinon la plus grande qui tient en largeur, pas plus de 3/32.
  echelleDe=(large,essai,place,plus=13.5)=>ECHELLES.find(([k])=>k<=plus&&large*k/12<=W&&essai(k/12)<=place)||ECHELLES.find(([k])=>k<=6.75&&large*k/12<=W)||ECHELLES.at(-1),
  sous_=texte=>BAS-y-6-couper(texte,W,9).length*12.15;

 // Une marque dans la plus grande des places libres d'un morceau droit, à l'endroit ou debout ; `ecrireMarque` en centre une. Faux si aucune ne la reçoit.
 const ecrireMarque=(no,x,y,t,v)=>{p.texte(v?x+t*.36:x,v?y:y+t*.36,no,{t,g:true,a:'c',c:ROUGE,v});return true},
  marque=(no,places,t0=9.5)=>{for(const t of[t0,8.5,7.5,7]){const w=larg(no,t,true)+1.6,h=t*.72+(t>8?2:1.4),aise=b=>min(b[2]-b[0],2*w)*min(b[3]-b[1],3*h),L=[...places].sort((a,b)=>aise(b)-aise(a)),l=L.find(b=>b[2]-b[0]>=w&&b[3]-b[1]>=h),v=l||L.find(b=>b[3]-b[1]>=w&&b[2]-b[0]>=h);
    if(v)return ecrireMarque(no,(v[0]+v[2])/2,(v[1]+v[3])/2,t,!l)}return false},
  // Dans un morceau en biais, la place la plus proche de son milieu où la marque tient tout entière.
  centre=P=>{const[a,x,y]=P.reduce((s,a,i)=>{const b=P[(i+1)%P.length],k=a[0]*b[1]-b[0]*a[1];return[s[0]+k,s[1]+(a[0]+b[0])*k,s[2]+(a[1]+b[1])*k]},[0,0,0]);return[x/3/a,y/3/a]},
  loger=(P,w,h,T=[])=>{const[a,b,c,d]=borner(P),[gx,gy]=centre(P);let m=null;for(let x=a+w/2;x<=c-w/2+.1;x+=1.5)for(let y=b+h/2;y<=d-h/2+.1;y+=1.5){const e=Math.hypot(x-gx,y-gy);if((!m||e<m.e)&&!P.some(q=>abs(q[0]-x)<w/2&&abs(q[1]-y)<h/2)&&!T.some(b=>b[0]<x+w/2&&b[2]>x-w/2&&b[1]<y+h/2&&b[3]>y-h/2)&&[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]].every(([i,j])=>dedans([x+i*w/2,y+j*h/2],P)))m={x,y,e}}return m},
  marqueBiais=(no,P,t0=9.5,T=[])=>{for(const t of[t0,8.5,7.5,7]){const w=larg(no,t,true)+2,h=t*.72+(t>8?2:1.4),l=loger(P,w,h,T),v=l||loger(P,h,w,T);if(v)return ecrireMarque(no,v.x,v.y,t,!l)}return false},
  // Un trop petit morceau porte sa marque au bout d'un trait, là où il n'y a rien : hors de tous les morceaux, de `boites` et du bord du dessin.
  renvoyer=(no,[x,y],formes,boites,cadre)=>{const t=8.5,w=larg(no,t,true)+2,h=t*.72+2;for(const r of[9,14,20,28,38])for(const k of[0,8,1,7,9,15,2,6,10,14,3,5,11,13,4,12]){const u=Math.cos(k*Math.PI/8),v=Math.sin(k*Math.PI/8),X=x+u*(r+w/2),Y=y+v*(r+h/2),B=[X-w/2,Y-h/2,X+w/2,Y+h/2];
    if(B[0]<cadre[0]||B[1]<cadre[1]||B[2]>cadre[2]||B[3]>cadre[3]||boites.some(b=>b[0]<B[2]&&b[2]>B[0]&&b[1]<B[3]&&b[3]>B[1]))continue;if([0,.5,1].some(i=>[0,.5,1].some(j=>formes.some(P=>dedans([B[0]+w*i,B[1]+h*j],P)))))continue;
    boites.push(B);p.trait(x,y,X-u*w/2,Y-v*h/2,{e:.5,c:ROUGE});return ecrireMarque(no,X,Y,t,false)}return false},
  // Autour des vides d'une feuille percée : ce qui reste à gauche, à droite, dessous et dessus.
  autour=(B,V)=>V.reduce((L,v)=>L.flatMap(q=>v[0]>=q[2]||v[2]<=q[0]||v[1]>=q[3]||v[3]<=q[1]?[q]:[[q[0],q[1],v[0],q[3]],[v[2],q[1],q[2],q[3]],[q[0],q[1],q[2],v[1]],[q[0],v[3],q[2],q[3]]].filter(r=>r[2]-r[0]>1&&r[3]-r[1]>1)),[B]),
  grand=L=>L.reduce((a,b)=>aire(a)>aire(b)?a:b),
  // Les morceaux d'une surface, puis leurs marques. `G(m)` met un point du morceau `m` sur la page ; `vides(m)` : ses trous, sur la page. Rend ceux dont
  // la marque n'a trouvé aucune place.
  poser=(L,G)=>{for(const m of L)p.poly(m.poly.map(P=>P.map(G(m))),{f:m.no&&m.no[0]!=='D'?TAILLE:BOIS,c:TRAITS,e:.5})},
  nommer=(L,G,vides,cadre,t=9.5)=>{const formes=L.flatMap(m=>m.poly.map(P=>P.map(G(m)))),boites=[],muets=[];
   for(const m of L)if(m.no){const P=grand(m.poly).map(G(m));if(m.biais?marqueBiais(m.no,P,t,vides(m)):marque(m.no,autour(borner([G(m)([0,0]),G(m)([m.h,m.w])]),vides(m)),t))continue;
     const[i,j,k,l]=borner(P);if(!m.biais&&(m.bande||max(k-i,l-j)>4*min(k-i,l-j))||!renvoyer(m.no,centre(P),formes,boites,cadre))muets.push(m)}
   return muets},
  rangNo=c=>+c.slice(1),sansPlace=(l,ou)=>{const G=new Map();for(const[c,m]of new Map(l.map(m=>[m.no,m]))){const k=ou(m);G.set(k,[...(G.get(k)||[]),c])}if(G.size)ecrire(`Trop petits pour porter leur marque\u00a0: ${[...G].map(([k,L])=>`${k}, ${mots(L.sort((a,b)=>rangNo(a)-rangNo(b)))}`).join('\u00a0; ')}.`)};

 const lisieres=L=>{const n=L.reduce((s,o)=>s+(o.M.minces||0),0);if(n)ecrire(n>1?`${n} lisières de moins de 1/2 po ne sont pas comptées : le jeu entre les feuilles les rattrape.`:'Une lisière de moins de 1/2 po n’est pas comptée : le jeu entre les feuilles la rattrape.')};

 // Le début de chaque partie : combien de feuilles, et ce qu'en dit la commande.
 const compter=(G,mot)=>{const b=bilan(G.R),c=G.commande,n=b.n,L=[b.entieres&&`${b.entieres} entière${s_(b.entieres)}`,b.percees&&`${b.percees} à découper ${mot}`,b.debitees&&`${b.debitees} à débiter`].filter(Boolean);
   const perte=G.mur?'':X.perte?`, perte de ${X.perte}\u00a0% comprise`:', sans aucune perte',chute=` Chutes${b.percees?', ouvertures comprises':''} : ${Math.round(b.chute*100)}\u00a0% du bois des feuilles.`;
   ecrire(`${n} feuille${s_(n)} de 4 × 8 : ${mots(L)}.`,{t:10.5,g:true,c:'#000000'});
   if(!X.formules&&!G.pareil&&c.t<n)ecrire(`La commande n’en compte que ${c.t}${perte} : ${n-c.t>1?`il en manque ${n-c.t}`:'il en manque une'} pour suivre ce plan.`,{t:10,g:true,c:ROUGE});
   ecrire((X.formules?'Les formules de métré comptent autrement : leurs quantités ne se comparent pas à celles-ci.':G.pareil?'C’est le compte de la commande'+(c.t>c.n?`, qui en ajoute ${c.t-c.n} en réserve.`:'.'):c.t>=n?`La commande en compte ${c.t}${perte}.`:'')+chute)};

 // ── Le plan de coupe d'une partie ── Chaque façon de débiter une feuille, couchée, et combien de fois la refaire. `sens` : 1 quand la largeur monte.
 const coupe=(G_,sens)=>{const G=G_,K=motifs(G.R),z=(W-36)/3/LONG,P=G.T.filter(t=>!t.D),droits=P.filter(t=>!t.m.biais&&(!t.m.vides.length||G.mur)),biais=G.T.filter(t=>t.m.biais||!G.mur&&t.m.vides.length),perces=G.mur?G.T.filter(t=>t.m.vides.length).sort((a,b)=>b.D-a.D):[];
  if(K.length){section('Plan de coupe',LARGE*z+44);ecrire(`Chaque feuille est vue couchée, sa face ${G.dessus||'du dehors'} vers vous. En gris, la chute. Trait de scie de 1/8 po entre les morceaux.`+(G.fendue?' Une feuille fendue sur sa longueur ne sert qu’une fois : l’autre moitié n’a plus la bonne rive.':''));y+=6;
   etaler(K.map(k=>{const l=[...k.P.reduce((m,o)=>m.set(o.m.no,(m.get(o.m.no)||0)+1),new Map())].map(([c,n])=>n>1?`${n} ${c}`:c).join(', ');
    return[LONG*z,LARGE*z+14,(a,c)=>{const G=([x,y])=>[a+min(x,LONG)*z,c+13+(sens?LARGE-min(y,LARGE):min(y,LARGE))*z],n=`${k.n} feuille${s_(k.n)}`;p.texte(a,c+9,n,{t:9.5,g:true});const w=larg(n,9.5,true)+6,t=couper(l,LONG*z-w,8.5)[0];p.texte(a+w,c+9,t===l?l:`${k.P.length} morceaux`,{t:8.5,c:GRIS});
      p.rect(a,c+13,LONG*z,LARGE*z,{f:RESTE,c:GRIS,e:.7});for(const o of k.P){p.poly(o.poly.map(P=>P.map(G)),{f:TAILLE,c:TRAITS,e:.5});if(G_.mur)for(const v of o.m.vides){const b=borner([G([o.x+v.x,o.y+v.y]),G([o.x+v.x+v.dx,o.y+v.y+v.dy])]);p.rect(b[0],b[1],b[2]-b[0],b[3]-b[1],{f:BOIS,c:TRAITS,e:.5,d:[2,2]})}}
      // La marque, et sa taille à côté quand elle y tient : sous elle, ou debout à sa suite dans une bande étroite.
      for(const o of k.P){const P=grand(o.poly).map(G),B=borner(P),m=o.m,cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2,t=m.long===LONG?nu(m.large):m.large===LARGE?nu(m.long):`${nu(m.long)} × ${nu(m.large)}`,tl=larg(t,7.5),nl=larg(m.no,9.5,true);
       if(m.biais)marqueBiais(m.no,P,9.5,m.vides.map(v=>borner([G([o.x+v.x,o.y+v.y]),G([o.x+v.x+v.dx,o.y+v.y+v.dy])])));else if(m.vides.length)marque(m.no,autour(B,m.vides.map(v=>borner([G([o.x+v.x,o.y+v.y]),G([o.x+v.x+v.dx,o.y+v.y+v.dy])]))));
       else if(B[2]-B[0]>=max(tl,nl)+3&&B[3]-B[1]>=21)p.texte(cx,cy+.5,m.no,{t:9.5,g:true,a:'c',c:ROUGE}).texte(cx,cy+9,t,{t:7.5,a:'c'});
       else if(B[2]-B[0]>=tl+nl+8&&B[3]-B[1]>=8.5)p.texte(cx-(tl+nl+5)/2,cy+3.2,m.no,{t:9.5,g:true,c:ROUGE}).texte(cx+(nl+5-tl)/2,cy+3,t,{t:7.5});
       else if(B[3]-B[1]>=tl+nl+8&&B[2]-B[0]>=8.5)p.texte(cx+3.2,cy+(tl+nl+5)/2,m.no,{t:9.5,g:true,c:ROUGE,v:true}).texte(cx+3,cy+(tl+nl+5)/2-nl-5,t,{t:7.5,v:true});
       else marque(m.no,[B])}}]}),18,10)}
  // Les morceaux droits, d'une ligne chacun : leur taille, où ils vont et combien.
  if(droits.length){const n=G.mur?2:3,w=(W-18*(n-1))/n,h=Math.ceil(droits.length/n);section('Morceaux à couper',min(h,6)*13+4);const pas=[13,12,11].find(s=>h*s<=BAS-y)||13;let reste=droits;
   while(reste.length){const tient=max(1,min(Math.ceil(reste.length/n),Math.floor((BAS-y)/pas))),ici=reste.slice(0,tient*n);reste=reste.slice(tient*n);
    ici.forEach((t,i)=>{const x=M+Math.floor(i/tient)*(w+18),q=y+(i%tient)*pas,a=sur(t.m.long,t.m.large),ou=t.ou||'';p.trait(x,q,x+w,q,{e:.4,c:BORD}).texte(x,q+9.5,t.no,{t:9.5,g:true,c:ROUGE}).texte(x+28,q+9.5,a,{t:9}).texte(x+w,q+9.5,String(t.M.length),{t:9.5,g:true,a:'d'});if(ou&&larg(a,9)+larg(ou,8)+70<w)p.texte(x+w-26,q+9.5,ou,{t:8,a:'d',c:GRIS})});y+=tient*pas+4;if(reste.length)place(200)}}
  // Les morceaux en biais, et les feuilles de plancher à découper : chaque sommet, du bout gauche et du bord du bas.
  if(biais.length){section(biais.every(t=>t.m.biais)?'Morceaux en biais, cotés':biais.some(t=>t.m.biais)?'Biais et découpes, cotés':'Découpes, cotées',104);ecrire('La taille est celle du rectangle en tirets. Les autres mesures se prennent, en pouces, du bout gauche et du bord du bas de ce rectangle.');y+=5;
   const details=z=>biais.map(t=>{const m=t.m,H=m.w*z,u=sens?v=>v:v=>m.w-v,S=m.poly.map(P=>P.map(([x,y])=>[x,u(y)])),C=coter(m,S).map(c=>({...c,t:nu(c.v),l:larg(nu(c.v),7.5)})),cote=b=>C.filter(c=>c.bord===b),marge=b=>max(2,...cote(b).map(c=>c.l+4)),g=marge('g'),dims=sur(m.long,m.large),fois=`${t.M.length} fois`,w=max(g+m.h*z+marge('d'),larg(t.no,9.5,true)+larg(dims,8.5)+larg(fois,8.5,true)+14),haut=cote('h').length?24:16;
    return[w,H+haut+(cote('b').length?10:2),(a,c)=>{const X=x=>a+g+x*z,Y=v=>c+haut+(m.w-v)*z;
     p.texte(a,c+9,t.no,{t:9.5,g:true,c:ROUGE}).texte(a+larg(t.no,9.5,true)+5,c+9,dims,{t:8.5,c:GRIS}).texte(a+w,c+9,fois,{t:8.5,g:true,a:'d'}).rect(X(0),Y(m.w),m.h*z,H,{c:BORD,e:.5,d:[2,2]});p.poly(S.map(P=>P.map(([x,v])=>[X(x),Y(v)])),{f:TAILLE,c:TRAITS,e:.7});const trous=m.vides.map(v=>borner([[X(v.x),Y(u(v.y))],[X(v.x+v.dx),Y(u(v.y+v.dy))]]));if(G.mur)for(const b of trous)p.rect(b[0],b[1],b[2]-b[0],b[3]-b[1],{f:BOIS,c:TRAITS,e:.5,d:[2,2]});
     for(const q of C)if(q.de)p.trait(X(q.de[0]),Y(q.de[1]),q.bord==='g'?X(0):q.bord==='d'?X(m.h):X(q.de[0]),q.bord==='b'?Y(0):q.bord==='h'?Y(m.w):Y(q.de[1]),{e:.35,c:GRIS,d:[1.5,1.5]});
     // Deux nombres voisins se poussent ; aucun ne sort de la place du dessin.
     for(const b of['b','h']){const L=cote(b).sort((a,b)=>a.v-b.v);let fin=a-3;for(const q of L){q.x=max(fin+3,min(a+w-q.l,X(q.v)-q.l/2));fin=q.x+q.l}fin=a+w+3;for(const q of L.reverse()){q.x=min(q.x,fin-3-q.l);fin=q.x}for(const q of L)p.texte(q.x,b==='b'?Y(0)+8:Y(m.w)-3,q.t,{t:7.5})}
     for(const b of['g','d']){let fin=1e9;for(const q of cote(b).sort((a,b)=>a.v-b.v)){const v=min(Y(q.v)+2.6,fin-8);fin=v;p.texte(b==='g'?X(0)-3:X(m.h)+3,v,q.t,{t:7.5,a:b==='g'?'d':'g'})}}
     if(m.biais)marqueBiais(t.no,grand(S).map(([x,v])=>[X(x),Y(v)]),9.5,trous);else marque(t.no,autour([X(0),Y(m.w),X(m.h),Y(0)],trous))}]}),z=[1.15,1.05,.95,.85].find(z=>hauteur(details(z),16,10)-10<=BAS-y)||1.15;
   etaler(details(z),16,10)}
  // Les feuilles à découper autour d'une ouverture : où couper, du bord gauche et du bas de la feuille debout.
  if(perces.length){const L=perces.flatMap(t=>t.m.vides.map((v,i)=>({t,v,i}))),n=2,w=(W-22)/2;section('Découpes autour des ouvertures',min(Math.ceil(L.length/2),5)*12+34);ecrire('Feuille debout, vue du dehors, en pouces. On peut aussi poser la feuille entière et la découper sur place, au ras des poteaux.');y+=4;const pas=[12,11.2,10.4].find(s=>Math.ceil(L.length/n)*s+14<=BAS-y)||12;let reste=L;
   while(reste.length){const tient=max(1,min(Math.ceil(reste.length/n),Math.floor((BAS-y-14)/pas))),ici=reste.slice(0,tient*n);reste=reste.slice(tient*n);
    for(let c=0;c<Math.ceil(ici.length/tient);c++){const x=M+c*(w+22);for(const[t,b,a]of[['Largeur × hauteur',28,'g'],['Du bord gauche',176,'d'],['Du bas',214,'d'],['Fois',w,'d']])p.texte(x+b,y+8,t,{t:7.5,c:GRIS,a})}y+=12;
    ici.forEach(({t,v,i},j)=>{const x=M+Math.floor(j/tient)*(w+22),q=y+(j%tient)*pas;p.trait(x,q,x+w,q,{e:.35,c:BORD});if(!i)p.texte(x,q+9,t.no,{t:9,g:true,c:ROUGE}).texte(x+w,q+9,String(t.M.length),{t:9,g:true,a:'d'});
     p.texte(x+28,q+9,`${nu(v.dy)} × ${nu(v.dx)}`,{t:9}).texte(x+176,q+9,nu(v.y),{t:9,a:'d'}).texte(x+214,q+9,nu(v.x),{t:9,a:'d'})});y+=tient*pas+6;if(reste.length)place(200)}}
 };

 // ── Les murs, vus du dehors ──
 // Ce qu'un mur demande : ses feuilles entières, celles à découper, puis ses morceaux.
 const direMur=w=>{const n=new Map();for(const m of w.M)n.set(m.no,(n.get(m.no)||0)+1);const D=[...n.keys()].filter(c=>c?.[0]==='D').sort((a,b)=>rangNo(a)-rangNo(b)),e=n.get(null)||0,nd=D.reduce((s,c)=>s+n.get(c),0),P=new Map(w.M.filter(m=>m.no&&m.no[0]!=='D').map(m=>[m.no,m]).sort((a,b)=>rangNo(a[0])-rangNo(b[0]))),suite=D.length>2&&D.every((c,i)=>!i||+c.slice(1)===+D[i-1].slice(1)+1);
   return[e&&`${e} feuille${s_(e)} entière${s_(e)}`,nd&&`${nd}${e?'':` feuille${s_(nd)}`} à découper\u00a0: ${suite?`${D[0]} à ${D.at(-1)}`:D.join(', ')}`,...[...P].filter(([,m])=>!m.biais).map(([c,m])=>`${n.get(c)}\u00a0${c} de ${sur(m.long,m.large)}${m.vides.length?', à découper':''}`),mots([...P].filter(([,m])=>m.biais).map(([c])=>`${n.get(c)}\u00a0${c}`))].filter(Boolean).join('\u00a0; ')+([...P].some(([,m])=>m.biais)?' en biais.':'.')},
  dessinMur=(w,z)=>{const s0=min(0,...w.M.map(m=>m.a)),s1=max(w.L,...w.M.map(m=>m.b)),b0=min(...w.M.map(m=>m.bas)),b1=max(...w.M.map(m=>m.bas+max(...m.poly.flat().map(q=>q[0])))),h=(b1-b0)*z,l=max((s1-s0)*z,150),T=couper(direMur(w),l,8);
   return[l,h+17,(x0,y0)=>{const X=s=>x0+(s-s0)*z,Y=v=>y0+16+(b1-v)*z,G=m=>([i,j])=>[X(m.a+j*(m.b-m.a)/m.w),Y(m.bas+i)],t='Mur '+w.nom;p.texte(x0,y0+10,t,{t:11,g:true}).texte(x0+larg(t,11,true)+6,y0+10,pi(w.L),{t:9,c:GRIS});
    poser(w.M,G);const V=w.trous||ouvertures(w.M);for(const[a,b,i,j]of V)p.rect(X(a),Y(j),(b-a)*z,(j-i)*z,{f:'#ffffff',c:MARINE,e:.7});
    w.muets=nommer(w.M,G,()=>V.map(([a,b,i,j])=>[X(a),Y(j),X(b),Y(i)]),[max(M,x0-16),y0+13,min(M+W,x0+l+16),y0+h+20],z>.7?9.5:8.5);
    for(const s of w.joints||[])p.trait(X(s),Y(max(...w.M.filter(m=>!m.pignon&&m.a<s+1&&m.b>s-1).map(m=>m.haut)))-3,X(s),Y(b0)+2,{c:MARINE,e:1.3,d:[4,2.5]});
    T.forEach((t,i)=>p.texte(x0,y0+27+h+i*10,t,{t:8,c:GRIS}))},4+T.length*10]};
 if(X.murs){const G=X.murs,tous=G.niveaux.flatMap(N=>N.murs),seul=G.niveaux.length<2;
  ouvrir('Panneaux des murs',G.nom);compter(G,'autour d’une ouverture');
  const dire=echelle=>`Vus du dehors, à l’échelle de ${echelle} po = 1 pi, feuilles debout, posées à partir du coin gauche. Sans marque, une feuille entière ; P, un morceau à couper ; D, une feuille entière à découper.${tous.some(w=>w.joints?.length)?` En tirets, les joints des sections montées en usine${tous.some(w=>w.joints?.some(s=>w.M.some(m=>!m.pignon&&m.a<s-.5&&m.b>s+.5)))?' : une feuille qui en passe un tient à la section qui la porte le plus, et chevauche l’autre':', où les feuilles s’arrêtent'}.`:''}`,
   [pieds,echelle]=echelleDe(max(...tous.map(w=>w.L+2)),z=>max(...G.niveaux.map(N=>hauteur(N.murs.map(w=>dessinMur(w,z)),20,8))),sous_(dire('3/32'))-(seul?0:17)),z=pieds/12;
  ecrire(dire(echelle));y+=6;
  for(const[i,N]of G.niveaux.entries()){const L=N.murs.map(w=>dessinMur(w,z));if(!seul){const h=hauteur(L,20,8)+18;if(i&&y+h>BAS&&h<BAS-110)place(1e3);else place(L[0][1]+18);p.texte(M,y+10,N.nom,{t:12,g:true,c:MARINE});y+=17}
   etaler(L,20,8,true);const muets=N.murs.flatMap(w=>w.muets||[]);sansPlace(muets,m=>m.pignon?'au pignon':m.bande?m.bas+m.dalle<-.5?'dans la bande du bas':'dans la bande du haut':'ailleurs');
   // Un joint couché ailleurs que sur une lisse ou une sablière ne tient à rien entre les poteaux. Les murs qui ont les mêmes se disent ensemble.
   const Z=new Map();for(const w of N.murs)for(const[sol,z]of[['du plancher',w.couches],['de la dalle du garage',w.auGarage]]){const l=[...new Set((z||[]).map(a16))].sort((a,b)=>a-b),c=sol+l.join();if(l.length)Z.set(c,{l,sol,n:[...(Z.get(c)?.n||[]),w.nom]})}
   for(const{l,sol,n}of Z.values()){const q=l.length>1;ecrire(`Mur${s_(n.length)} ${mots(n)} : ${q?'les joints couchés entre les feuilles tombent':'le joint couché entre les feuilles et leur bande tombe'} à ${mots(l.map(z=>z<24?po(z):lier(pi(z))))} ${sol}, entre les poteaux. Prévoir des entremises pour ${q?'les':'le'} clouer, ou des feuilles plus longues.`,{c:'#000000'})}if(muets.length||Z.size)y+=6}
  coupe(G,0)}

 // ── Les planchers, vus de dessus ──
 const dessinPlan=(N,z)=>{const[ux,uy]=N.u,[x0,y0,x1,y1]=borner(N.pts);
  return[(x1-x0)*z+28,(y1-y0)*z+44,(a,b)=>{const X=x=>a+14+(x-x0)*z,Y=y=>b+29+(y1-y)*z,G=m=>([i,j])=>{const s=m.x0+i,t=m.y0+j;return[X(s*ux-t*uy),Y(s*uy+t*ux)]};p.texte(a,b+10,N.nom,{t:11,g:true});
   poser(N.M,G);p.poly([N.pts.map(q=>[X(q[0]),Y(q[1])])],{c:MARINE,e:1.2});
   for(const t of N.trous||[])p.rect(X(t.x0),Y(t.y1),(t.x1-t.x0)*z,(t.y1-t.y0)*z,{f:'#eef4fb',c:MARINE,e:.8}).trait(X(t.x0),Y(t.y0),X(t.x1),Y(t.y1),{c:GRIS,e:.4}).trait(X(t.x0),Y(t.y1),X(t.x1),Y(t.y0),{c:GRIS,e:.4});
   N.muets=nommer(N.M,G,m=>m.vides.map(v=>borner([G(m)([v.x,v.y]),G(m)([v.x+v.dx,v.y+v.dy])])),[a-4,b+14,a+32+(x1-x0)*z,b+46+(y1-y0)*z]);for(const c of N.cotes||[])p.texte(X(c.p[0])+c.n[0]*9,Y(c.p[1])-c.n[1]*9+3,c.nom,{t:9,a:'c',g:true,c:GRIS})}]};
 for(const G of[X.plancher,X.pontage])if(G){ouvrir(G.toit?'Pontage du toit plat':G.niveaux.length>1?'Panneaux des planchers':'Panneaux du plancher',G.nom);compter(G,'autour de l’escalier');if(G.parapet)ecrire(G.parapet);
  const dire=echelle=>G.toit?`Vu de dessus, à l’échelle de ${echelle} po = 1 pi, feuilles en travers de la charpente, un rang sur deux décalé. Sans marque, une feuille entière ; ${G.lettre}, un morceau à couper.`:`Vus de dessus, à l’échelle de ${echelle} po = 1 pi, feuilles en travers des poutrelles, rainure et languette, un rang sur deux décalé. Sans marque, une feuille entière ; S, un morceau à couper ; D, une feuille entière à découper. Selon la marque, une feuille à rainure et languette couvre 47 1/2 ou 48 po : mesurez la dernière rangée sur place avant de la couper.${G.niveaux.some(N=>N.dalle)?' En blanc, ce qui est sur dalle.':''}`,
   [pieds,echelle]=echelleDe(max(...G.niveaux.map(N=>{const[a,,b]=borner(N.pts);return b-a+40})),z=>hauteur(G.niveaux.map(N=>dessinPlan(N,z)),18,6)-6,sous_(dire('3/32')));
  ecrire(dire(echelle));y+=6;
  etaler(G.niveaux.map(N=>dessinPlan(N,pieds/12)),18,6);sansPlace(G.niveaux.flatMap(N=>N.muets),m=>m.vides.length||m.no[0]==='D'?'autour de l’escalier':G.toit?'au bord du toit':'au bord du plancher');lisieres(G.niveaux);G.fendue=!G.toit&&G.T.some(t=>t.m.large<LARGE);coupe(G,1)}

 // ── Le toit, versant par versant, à plat ── Une face `debout` a ses feuilles debout : les 8 pi vont vers le haut.
 const dessinVersant=(V,z)=>{const lieu=m=>([i,j])=>V.debout?[m.y0+j,m.x0+i]:[m.x0+i,m.y0+j],[x0,y0,x1,y1]=borner(V.M.flatMap(m=>m.poly.flat().map(lieu(m)))),t=`${pi(x1-x0)} × ${pi(y1-y0)}`,l=larg(V.nom,11,true);
  return[max((x1-x0)*z,l+6+larg(t,9)),(y1-y0)*z+17,(a,b)=>{const G=m=>q=>{const[u,v]=lieu(m)(q);return[a+(u-x0)*z,b+16+(y1-v)*z]};p.texte(a,b+10,V.nom,{t:11,g:true}).texte(a+l+6,b+10,t,{t:9,c:GRIS});poser(V.M,G);V.muets=nommer(V.M,G,m=>V.debout?m.vides.map(v=>borner([G(m)([v.x,v.y]),G(m)([v.x+v.dx,v.y+v.dy])])):[],[max(M,a-16),b+13,min(M+W,a+(x1-x0)*z+18),b+24+(y1-y0)*z])}]};
 if(X.toit){const G=X.toit;ouvrir('Panneaux du toit',G.nom);compter(G,'');
  const dire=echelle=>`Chaque versant à plat, vu du dehors, le bas de la pente en bas, à l’échelle de ${echelle} po = 1 pi. Feuilles en travers des fermes, un rang sur deux décalé. Sans marque, une feuille entière ; T, un morceau à couper.`,
   [pieds,echelle]=echelleDe(max(...G.versants.map(V=>{const[a,,b]=borner(V.M.flatMap(m=>[[m.x0,0],[m.x0+m.h,0]]));return b-a})),z=>hauteur(G.versants.map(V=>dessinVersant(V,z)))-12,sous_(dire('3/32')));
  ecrire(dire(echelle));y+=6;etaler(G.versants.map(V=>dessinVersant(V,pieds/12)));sansPlace(G.versants.flatMap(V=>V.muets.map(m=>({...m,haut:m.y0>max(...V.M.map(n=>n.y0))-.5&&(V.bris?'au bris':'au faîte')}))),m=>m.haut||'au bord du versant');lisieres(G.versants);coupe(G,1)}

 // ── Les lucarnes ── Leurs faces et leurs joues, puis leurs versants : deux panneaux, donc deux partages, à la suite l'un de l'autre.
 for(const[i,G]of(X.lucarnes||[]).entries()){const murs=G.versants[0].debout;
  if(i)section(murs?'Faces et joues':'Versants des lucarnes',190);else ouvrir(G.versants.length>1&&new Set(G.versants.map(V=>V.nom.split(',')[0])).size>1?'Panneaux des lucarnes':'Panneaux de la lucarne',X.lucarnes.map(G=>G.nom).join(' et '));
  if(X.lucarnes.length>1)ecrire(G.nom+(murs?' : face et joues':' : toit')+'.',{t:10.5,g:true,c:MARINE});compter(G,'autour de la fenêtre');
  const dire=echelle=>murs?`À plat, vues du dehors, à l’échelle de ${echelle} po = 1 pi, feuilles debout. Une joue se coupe à partir du devant, où elle couvre la tranche de la face. Sans marque, une feuille entière ; M, un morceau à couper ; D, une feuille entière à découper.`:
    `À plat, vus du dehors, le bas de la pente en bas, à l’échelle de ${echelle} po = 1 pi, feuilles en travers des chevrons. Sans marque, une feuille entière ; V, un morceau à couper.`,
   boite=V=>borner(V.M.flatMap(m=>[V.debout?[m.y0,0]:[m.x0,0],V.debout?[m.y0+m.w,0]:[m.x0+m.h,0]])),[pieds,echelle]=echelleDe(max(...G.versants.map(V=>{const[a,,b]=boite(V);return b-a})),z=>hauteur(G.versants.map(V=>dessinVersant(V,z)))-12,min(sous_(dire('3/32')),340),18);
  ecrire(dire(echelle));y+=6;etaler(G.versants.map(V=>dessinVersant(V,pieds/12)),18,12,true);sansPlace(G.versants.flatMap(V=>V.muets.map(m=>({...m,ou:V.nom}))),m=>m.ou);lisieres(G.versants);coupe(G,1)}
}
// Les cotes d'un morceau : chaque sommet, du bout gauche au bord le plus proche, et du bord du bas s'il n'est sur aucun des deux. Les coins se passent de cote. `de` : un sommet au
// milieu de la feuille, à relier à son bord.
function coter(m,S){const C=[],h=m.h,w=m.w,loin=(v,l)=>!l.some(u=>abs(u-v)<.3),P=S.flat(),bord=([,y])=>y<.3?'b':y>w-.3?'h':'',mettre=(b,v,de)=>{if(loin(v,C.filter(c=>c.bord===b).map(c=>c.v)))C.push({bord:b,v,de})};
 for(const q of P)if(bord(q)&&q[0]>.3&&q[0]<h-.3)mettre(bord(q),q[0]);
 for(const q of P)if(!bord(q)&&(q[0]<.3||q[0]>h-.3))mettre(q[0]<.3?'g':'d',q[1]);
 for(const q of P)if(!bord(q)&&q[0]>.3&&q[0]<h-.3){if(loin(q[0],C.filter(c=>'bh'.includes(c.bord)).map(c=>c.v)))mettre(q[1]<w/2?'b':'h',q[0],q);if(loin(q[1],C.filter(c=>'gd'.includes(c.bord)).map(c=>c.v)))mettre(q[0]<h/2?'g':'d',q[1],q)}
 return C}

const api={dessiner,LARGE,LONG,TRAIT,MUR,TOIT,PLANCHER,taille,lire,surMur,vides,mur,ranger,enPlan,aire,surface,tour,plancher,versants,aligner,compter,ouvertures,entiere,marquer,motifs,bilan};
if(typeof module!=='undefined')module.exports=api;else racine.Panneaux=api;
})(typeof window!=='undefined'?window:globalThis);
