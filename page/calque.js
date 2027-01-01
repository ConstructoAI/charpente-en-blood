// La photo d'un plan, sous le dessin : n'en garder que les traits, la remettre d'équerre, la caler sur la maison, la retenir sur l'appareil.
// La première partie ne fait que des calculs, pour pouvoir la vérifier à part ; la seconde se sert du navigateur.
(function(racine){
'use strict';
const borne=(v,a,b)=>Math.min(b,Math.max(a,v));

// ── Les traits ──
// Ne garde d'une image que ses traits : rend, pour chaque point, de 0 (papier) à 255 (trait), d'après ce qui tranche sur le papier autour de
// lui. L'ombre de la main, un pli ou un coin jauni disparaissent. `p` : quatre octets par point ; `l` et `h` : ses dimensions. Un plan aux
// traits clairs sur fond foncé donne le même résultat.
function traits(p,l,h){
  const Y=new Uint8Array(l*h);let total=0;
  for(let i=0;i<Y.length;i++){const a=p[i*4+3]/255;total+=Y[i]=255-a*(255-(.3*p[i*4]+.59*p[i*4+1]+.11*p[i*4+2]))}
  if(total/Y.length<105)for(let i=0;i<Y.length;i++)Y[i]=255-Y[i];
  // Le papier de chaque carreau : la clarté que dépassent 15 points sur 100.
  const c=Math.max(8,Math.round(Math.max(l,h)/80)),L=Math.ceil(l/c),H=Math.ceil(h/c),N=new Uint32Array(256);let papier=new Float32Array(L*H);
  for(let gy=0;gy<H;gy++)for(let gx=0;gx<L;gx++){N.fill(0);let n=0;
    for(let y=gy*c;y<Math.min(h,gy*c+c);y++)for(let x=gx*c;x<Math.min(l,gx*c+c);x++){N[Y[y*l+x]]++;n++}
    let reste=n*.15,v=255;while(v>1&&(reste-=N[v])>0)v--;papier[gy*L+gx]=v}
  // Un carreau tout noir, au milieu d'un mur plein, prend le papier de ses voisins ; puis les carreaux se fondent.
  const voisins=max=>{const r=new Float32Array(L*H);for(let y=0;y<H;y++)for(let x=0;x<L;x++){let m=0,s=0,n=0;for(let b=Math.max(0,y-1);b<=Math.min(H-1,y+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(L-1,x+1);a++){const v=papier[b*L+a];m=Math.max(m,v);s+=v;n++}r[y*L+x]=max?m:s/n}papier=r};
  voisins(true);voisins(false);voisins(false);
  const A=new Uint8Array(l*h),u=Float32Array.from({length:l},(_,x)=>borne((x+.5)/c-.5,0,L-1)),B=new Float32Array(L);
  for(let y=0;y<h;y++){const v=borne((y+.5)/c-.5,0,H-1),b=Math.min(Math.max(0,H-2),Math.floor(v)),fy=v-b,d=Math.min(H-1,b+1);for(let i=0;i<L;i++)B[i]=papier[b*L+i]*(1-fy)+papier[d*L+i]*fy;
    for(let x=0;x<l;x++){const a=Math.floor(u[x]),f=u[x]-a,fond=B[a]*(1-f)+B[Math.min(L-1,a+1)]*f,t=1-Y[y*l+x]/Math.max(1,fond);A[y*l+x]=borne((t-.09)/.32,0,1)*255}}
  return A}

// ── D'équerre ──
// Un plan est fait de traits debout et de traits couchés. Sur une photo prise à main levée, ils penchent, et se rapprochent d'un bord à l'autre.
// La pente des traits couchés (`v` : debout) parmi des points : celle où ils s'empilent le mieux ; et la place du plus fort d'entre eux, au
// droit du centre de la photo. Rien quand aucune pente ne se détache.
function pente(P,v,mx,my){
  const n=P.length/2;if(n<400)return null;const a=v?1:0,b=1-a,ma=a?my:mx,N=new Float64Array(8192),
    note=t=>{N.fill(0);for(let i=0;i<n;i++)N[4096+Math.round(P[i*2+b]-(P[i*2+a]-ma)*t)&8191]++;let s=0;for(let i=0;i<8192;i++)s+=N[i]*N[i];return s};
  let m=0,mn=0,total=0,k=0;for(let t=-.16;t<=.1601;t+=.008){const s=note(t);total+=s;k++;if(s>mn){mn=s;m=t}}
  for(const pas of[.002,.0005])for(let c=m,j=-5;j<=5;j++){const s=note(c+j*pas);if(s>mn){mn=s;m=c+j*pas}}
  if(mn<1.35*total/k)return null;note(m);let p=0;for(let i=1;i<8192;i++)if(N[i]>N[p])p=i;return[m,p-4096]}
// Quatre coins, dans la photo, d'un rectangle du plan : en haut à gauche, puis dans le sens des aiguilles d'une montre. Rien si elle est déjà d'équerre.
function equerre(A,l,h){
  let n=0;for(let i=0;i<A.length;i++)if(A[i]>140)n++;if(n<800)return null;
  const saut=Math.max(1,n/90000),H=[[],[]],V=[[],[]];let k=0;
  for(let i=0;i<A.length;i++)if(A[i]>140&&++k>=saut){k-=saut;const x=i%l,y=(i-x)/l;H[y<h/2?0:1].push(x,y);V[x<l/2?0:1].push(x,y)}
  const cx=l/2,cy=h/2,
    // Chaque moitié a sa pente ; faute de traits nets, ou trop près l'une de l'autre, les deux prennent celle de l'ensemble.
    deux=(P,v,t)=>{const T=pente(P[0].concat(P[1]),v,cx,cy);if(!T)return null;const[a,b]=P.map(q=>pente(q,v,cx,cy));return a&&b&&b[1]-a[1]>t*.15?[a,b]:[[T[0],t*.25],[T[0],t*.75]]};
  let th=deux(H,false,h),tv=deux(V,true,l);if(!th&&!tv)return null;th||=[[-tv[0][0],h*.25],[-tv[1][0],h*.75]];tv||=[[-th[0][0],l*.25],[-th[1][0],l*.75]];const[[t0,y0],[t1,y1]]=th,[[u0,x0],[u1,x1]]=tv;
  if(Math.max(...[t0,t1,u0,u1].map(Math.abs))<.0026)return null;
  // Ligne couchée par (cx, y0), de pente t ; ligne debout par (x0, cy), de pente u : leur rencontre.
  const coin=(y,t,x,u)=>{const X=(x+(y-cx*t-cy)*u)/(1-t*u);return[X,y+(X-cx)*t]};
  return[coin(y0,t0,x0,u0),coin(y0,t0,x1,u1),coin(y1,t1,x1,u1),coin(y1,t1,x0,u0)]}
// Étire la photo pour que ces quatre coins forment un rectangle. Rend {A, l, h}.
function etirer(A,l,h,q){
  const[p0,p1,p2,p3]=q,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),W=(d(p0,p1)+d(p3,p2))/2,K=(d(p0,p3)+d(p1,p2))/2;
  // Du carré unité vers la photo, en perspective.
  const dx1=p1[0]-p2[0],dy1=p1[1]-p2[1],dx2=p3[0]-p2[0],dy2=p3[1]-p2[1],sx=p0[0]-p1[0]+p2[0]-p3[0],sy=p0[1]-p1[1]+p2[1]-p3[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,m=(dx1*sy-sx*dy1)/D,
    M=[p1[0]-p0[0]+g*p1[0],p3[0]-p0[0]+m*p3[0],p0[0],p1[1]-p0[1]+g*p1[1],p3[1]-p0[1]+m*p3[1],p0[1],g,m,1],
    // De la photo vers le carré : l'inverse, pour savoir où tombent ses bords.
    I=[M[4]*M[8]-M[5]*M[7],M[2]*M[7]-M[1]*M[8],M[1]*M[5]-M[2]*M[4],M[5]*M[6]-M[3]*M[8],M[0]*M[8]-M[2]*M[6],M[2]*M[3]-M[0]*M[5],M[3]*M[7]-M[4]*M[6],M[1]*M[6]-M[0]*M[7],M[0]*M[4]-M[1]*M[3]],
    vers=([x,y])=>{const w=I[6]*x+I[7]*y+I[8];return[(I[0]*x+I[1]*y+I[2])/w*W,(I[3]*x+I[4]*y+I[5])/w*K]},B=[[0,0],[l,0],[l,h],[0,h]].map(vers),
    x0=Math.min(...B.map(b=>b[0])),y0=Math.min(...B.map(b=>b[1])),L=Math.round(Math.min(l*1.3,Math.max(...B.map(b=>b[0]))-x0)),H=Math.round(Math.min(h*1.3,Math.max(...B.map(b=>b[1]))-y0));
  if(!(L>20&&H>20&&Number.isFinite(x0+y0)))return{A,l,h};
  const R=new Uint8Array(L*H);
  for(let y=0;y<H;y++){const v=(y+.5+y0)/K;for(let x=0;x<L;x++){const u=(x+.5+x0)/W,w=M[6]*u+M[7]*v+1,X=(M[0]*u+M[1]*v+M[2])/w-.5,Y=(M[3]*u+M[4]*v+M[5])/w-.5,a=Math.floor(X),b=Math.floor(Y);
    if(a<0||b<0||a+1>=l||b+1>=h)continue;const f=X-a,e=Y-b,i=b*l+a;R[y*L+x]=(A[i]*(1-f)+A[i+1]*f)*(1-e)+(A[i+l]*(1-f)+A[i+l+1]*f)*e}}
  // `vers` : d'où vient, dans la photo, un point de l'image redressée.
  return{A:R,l:L,h:H,vers:([x,y])=>{const u=(x+x0)/W,v=(y+y0)/K,w=M[6]*u+M[7]*v+1;return[(M[0]*u+M[1]*v+M[2])/w,(M[3]*u+M[4]*v+M[5])/w]}}}
// Une première mesure dégrossit ; les suivantes, sur l'image déjà presque droite, achèvent. Chaque fois, c'est l'original qui est étiré.
function redresser(A,l,h){let q=equerre(A,l,h),r={A,l,h};for(let i=0;q&&i<4;i++){r=etirer(A,l,h,q);if(!r.vers)break;const s=equerre(r.A,r.l,r.h);q=s&&s.map(r.vers)}return r}

// ── La place de la photo ──
// [a, b, c, d, e, f] mène (x, y) à (a·x + c·y + e, b·x + d·y + f).
const passer=([a,b,c,d,e,f],[x,y])=>[a*x+c*y+e,b*x+d*y+f];
const inverse=([a,b,c,d,e,f])=>{const D=a*d-b*c;return[d/D,-b/D,-c/D,a/D,(c*f-d*e)/D,(b*e-a*f)/D]};
// Celle qui mène au mieux les points `de` sur les points `vers`. Deux points donnent l'échelle de chaque axe ; trois ou plus corrigent aussi une
// photo encore un peu de travers. Rien si les points ne suffisent pas.
function caler(de,vers){
  const n=Math.min(de.length,vers.length);if(n<2)return null;
  const moy=(l,k)=>l.slice(0,n).reduce((s,p)=>s+p[k],0)/n,o=[moy(de,0),moy(de,1)],w=[moy(vers,0),moy(vers,1)];let xx=0,xy=0,yy=0;const X=[0,0],Z=[0,0];
  for(let i=0;i<n;i++){const u=de[i][0]-o[0],v=de[i][1]-o[1];xx+=u*u;xy+=u*v;yy+=v*v;for(const k of[0,1]){const q=vers[i][k]-w[k];X[k]+=u*q;Z[k]+=v*q}}
  const D=xx*yy-xy*xy;let m;
  if(n>2&&D>1e-4*xx*yy)m=[0,1].map(k=>[(X[k]*yy-Z[k]*xy)/D,(Z[k]*xx-X[k]*xy)/D]);
  else{if(!(xx>0&&yy>0))return null;m=[[X[0]/xx,0],[0,Z[1]/yy]]}
  const[[a,c],[b,d]]=m;if(!(Math.abs(a*d-b*c)>0))return null;
  return[a,b,c,d,w[0]-a*o[0]-c*o[1],w[1]-b*o[0]-d*o[1]]}
// Deux coins d'une forme faciles à trouver sur une photo, loin l'un de l'autre dans les deux sens : leurs numéros.
function reperes(pts){
  const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),l=Math.max(...X)-Math.min(...X)||1,h=Math.max(...Y)-Math.min(...Y)||1;let r=null,note=0;
  for(let i=0;i<pts.length;i++)for(let j=0;j<pts.length;j++){const v=Math.min(Math.abs(X[i]-X[j])/l,Math.abs(Y[i]-Y[j])/h)+1e-6*(Y[i]<Y[j]);if(v>note){note=v;r=[i,j]}}
  return r}
// Où se trouve un point dans sa forme, en mots : « en bas à gauche ».
function lieu(pts,i){const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),[x,y]=pts[i];return`en ${y<(Math.min(...Y)+Math.max(...Y))/2?'bas':'haut'} à ${x<(Math.min(...X)+Math.max(...X))/2?'gauche':'droite'}`}

// ── Dans le navigateur ──
const COTE=1800,toile=(l,h)=>{const c=document.createElement('canvas');c.width=l;c.height=h;return c};
// Les traits d'une image choisie, dans une toile transparente, de la couleur `teinte`. Une photo prise de travers est redressée.
async function lire(fichier,teinte){
  const u=URL.createObjectURL(fichier);
  try{const i=new Image();i.src=u;await i.decode();if(!(i.naturalWidth>0))throw new Error('vide');
    const k=Math.min(1,COTE/Math.max(i.naturalWidth,i.naturalHeight)),l=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round(i.naturalHeight*k)),c=toile(l,h),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingQuality='high';g.drawImage(i,0,0,l,h);return peindre(redresser(traits(g.getImageData(0,0,l,h).data,l,h),l,h),teinte)}
  finally{URL.revokeObjectURL(u)}}
function peindre({A,l,h},[r,v,b]){const c=toile(l,h),g=c.getContext('2d'),d=g.createImageData(l,h),p=new Uint32Array(d.data.buffer),t=b<<16|v<<8|r;for(let i=0;i<A.length;i++)p[i]=(A[i]<<24|t)>>>0;g.putImageData(d,0,0);return c}
// Un quart de tour vers la droite.
function tourner(c){const r=toile(c.height,c.width),g=r.getContext('2d');g.translate(c.height,0);g.rotate(Math.PI/2);g.drawImage(c,0,0);return r}

// Les photos restent sur l'appareil, sous « plan/niveau ». Quand le navigateur n'en veut pas, elles durent le temps de la visite.
const base=()=>new Promise((ok,non)=>{const r=indexedDB.open('charpente-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>non(r.error)});
const agir=async(mode,f)=>{const b=await base();try{return await new Promise((ok,non)=>{const t=b.transaction('photos',mode),r=f(t.objectStore('photos'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>non(t.error)})}finally{b.close()}};
const reserve={
  async garder(cle,{toile:c,...v}){const image=await new Promise(ok=>c.toBlob(ok,'image/png'));if(image)await agir('readwrite',s=>s.put({...v,image},cle))},
  async lire(cle){const v=await agir('readonly',s=>s.get(cle));if(!v?.image)return null;const u=URL.createObjectURL(v.image);try{const i=new Image();i.src=u;await i.decode();const c=toile(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);const{image,...r}=v;return{...r,toile:c}}finally{URL.revokeObjectURL(u)}},
  cles:()=>agir('readonly',s=>s.getAllKeys()),
  // Les photos d'un plan, niveau par niveau, données aussi à sa copie.
  async copier(de,vers){for(const c of await reserve.cles())if(String(c).startsWith(de+'/')){const v=await agir('readonly',s=>s.get(c));if(v)await agir('readwrite',s=>s.put(v,vers+String(c).slice(de.length)))}},
  oter:cles=>agir('readwrite',s=>{for(const c of cles)s.delete(c)}),
};

racine.Calque={traits,equerre,redresser,passer,inverse,caler,reperes,lieu,lire,tourner,reserve};
})(typeof window!=='undefined'?window:globalThis);
