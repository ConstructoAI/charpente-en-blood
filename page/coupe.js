// La coupe du bâtiment. Chaque pièce est un solide convexe, donné par ses faces : un plan vertical la tranche en un polygone. Rien n'est redessiné
// d'après les réglages, la coupe montre la charpente telle que calculée, avec ses vraies hauteurs.
(function(racine){
'use strict';
const LISTE=32,MINCE=.02;
// Coupe un polygone convexe par le demi-plan a·s + b·z ≤ c.
function rogner(L,a,b,c){const r=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],u=a*p[0]+b*p[1]-c,v=a*q[0]+b*q[1]-c;if(u<=1e-4)r.push(p);if(u<-1e-4&&v>1e-4||u>1e-4&&v<-1e-4){const t=u/(u-v);r.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return r}
const aire=L=>Math.abs(L.reduce((s,p,i)=>{const q=L[(i+1)%L.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
// Les pièces que tranche le plan passant par `P` et de direction `u` (unitaire, vers la droite de la coupe) ; puis celles des genres `fond`, dans les
// `loin` pouces au-delà, tranchées en leur milieu. `F`, `U` : les mêmes octets lus en nombres et en entiers ; `pas` : grandeur d'une pièce, en mots.
function trancher(F,U,n,pas,P,u,fond=[],loin=0){
  const v=[-u[1],u[0]],coupe=[],dela=[];
  for(let i=0;i<n;i++){const o=i*pas,g=U[o+41];if(g>=LISTE||g===11)continue;
    const c=[0,1,2].map(k=>(F[o+32+k]+F[o+35+k])/2),h=[0,1,2].map(k=>(F[o+35+k]-F[o+32+k])/2),d=(c[0]-P[0])*v[0]+(c[1]-P[1])*v[1],e=Math.abs(v[0])*h[0]+Math.abs(v[1])*h[1];
    const ici=Math.abs(d)<e-MINCE,la=!ici&&fond.includes(g)&&d>0&&d-e<loin;if(!ici&&!la)continue;
    const O=la?[P[0]+v[0]*d,P[1]+v[1]*d]:P,s=(c[0]-O[0])*u[0]+(c[1]-O[1])*u[1],l=Math.abs(u[0])*h[0]+Math.abs(u[1])*h[1]+1;
    let L=[[s-l,c[2]-h[2]-1],[s+l,c[2]-h[2]-1],[s+l,c[2]+h[2]+1],[s-l,c[2]+h[2]+1]];
    for(let k=0;k<8&&L.length>2;k++){const x=F[o+k*3],y=F[o+k*3+1],z=F[o+k*3+2];if(x||y||z)L=rogner(L,x*u[0]+y*u[1],z,F[o+24+k]-x*O[0]-y*O[1])}
    if(L.length>2&&aire(L)>.08)(ici?coupe:dela).push({g,mur:U[o+45],pts:L,d})}
  return{coupe,dela:dela.sort((a,b)=>b.d-a.d)}}
// Où le plan traverse un contour : la distance le long de la coupe et le rang du côté, de gauche à droite.
function traverser(C,P,u){const v=[-u[1],u[0]],r=[];C.forEach((p,i)=>{const q=C[(i+1)%C.length],a=(p[0]-P[0])*v[0]+(p[1]-P[1])*v[1],b=(q[0]-P[0])*v[0]+(q[1]-P[1])*v[1];if(a>0===b>0)return;const t=a/(a-b),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];r.push({s:(x[0]-P[0])*u[0]+(x[1]-P[1])*u[1],i})});return r.sort((a,b)=>a.s-b.s)}

// ── La fiche ── `C` : {coupe, dela}, `hauteurs` [{z, nom, fort}] de bas en haut, `sol`, `murs` [{s, nom}], `note`, `compose` [[quoi, texte]…].
const TEINTES={0:'#c3cbd5',22:'#aeb8c4',9:'#b98d54',10:'#b98d54',18:'#b98d54',17:'#dcb27c',21:'#c98f4e',28:'#c98f4e',29:'#7f8c9b',23:'#e9d6b4',24:'#e9d6b4',25:'#e9d6b4',26:'#b98d54'};
function dessiner(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU,ECHELLES,Pdf,D}){
  const C=d.coupe;let y=entete(d,p,'Coupe du bâtiment',d.nom===d.resume?'':d.resume);
  const tout=C.coupe.flatMap(q=>q.pts),s0=Math.min(...tout.map(q=>q[0])),s1=Math.max(...tout.map(q=>q[0])),z0=Math.min(...tout.map(q=>q[1])),z1=Math.max(...tout.map(q=>q[1]));
  const G=30,DR=120,[e,nom]=ECHELLES.find(([pi])=>(s1-s0)/12*pi<=W-DR-G&&(z1-z0)/12*pi<=452)||ECHELLES.at(-1),k=e/12,ox=M+G+(W-DR-G-(s1-s0)*k)/2,oy=y+14+(z1-z0)*k,X=s=>ox+(s-s0)*k,Y=z=>oy-(z-z0)*k,poly=(q,o)=>p.poly([q.pts.map(([s,z])=>[X(s),Y(z)])],o);
  // Le terrain, de chaque côté.
  const au=Y(C.sol),[g,r]=[C.murs[0]?.s??s0,C.murs.at(-1)?.s??s1].map(X),hach=(a,b)=>{p.trait(a,au,b,au,{e:1.1,c:'#6b5a45'});for(let x=a+5;x<b;x+=9)p.trait(x,au,x-5,au+6,{e:.4,c:'#9b8a72'})};hach(Math.max(M,g-44),g-1);hach(r+1,Math.min(L_-DR+4,r+44));
  for(const q of C.dela)poly(q,{f:'#f6eedd',c:'#cdbb97',e:.25});
  // Le béton d'abord, puis le bois, puis les panneaux, qui sont minces.
  const rang=q=>q.g===0||q.g===22?0:[9,10,18,26].includes(q.g)?2:1;for(const q of C.coupe.slice().sort((a,b)=>rang(a)-rang(b)))poly(q,{f:TEINTES[q.g]||'#e3c79c',c:MARINE,e:rang(q)===2?.2:.35});
  // Les hauteurs, à droite : un trait par niveau et son nom ; entre deux, la distance de l'un à l'autre.
  const xh=L_-DR+14,H=C.hauteurs,yh=H.map(h=>Y(h.z));for(let i=yh.length-2;i>=0;i--)yh[i]=Math.max(yh[i],yh[i+1]+10.5);
  H.forEach((h,i)=>{const a=Y(h.z);p.trait(X(s1)+4,a,xh,a,{e:.35,c:'#8fa3b8',d:[3,2]}).trait(xh,a,xh+9,yh[i],{e:.35,c:'#8fa3b8'}).trait(xh-3,a+3,xh+3,a-3,{e:1,c:MARINE}).texte(xh+12,yh[i]+3,h.nom,{t:8.5,g:!!h.fort,c:h.fort?MARINE:'#000000'});
    if(i){const b=yh[i-1];p.trait(xh,a,xh,Y(H[i-1].z),{e:.6,c:MARINE});if(b-yh[i]>21)p.texte(xh+12,(yh[i]+b)/2+3,D.pieds(Math.round((h.z-H[i-1].z)*16)/16),{t:9,c:GRIS})}});
  // La hauteur du sol au faîte, à gauche.
  const xg=Math.max(M+6,X(s0)-22),a=Y(C.sol),b=Y(z1);p.trait(xg,a,xg,b,{e:.6,c:MARINE}).trait(xg-3,a+3,xg+3,a-3,{e:1,c:MARINE}).trait(xg-3,b+3,xg+3,b-3,{e:1,c:MARINE}).texte(xg-4,(a+b)/2,`${D.pieds(Math.round((z1-C.sol)*16)/16)} du sol au faîte`,{t:9,g:true,a:'c',v:true,c:MARINE});
  // La largeur et le nom des murs traversés, sous la coupe.
  y=oy+20;if(C.murs.length>1){const[u,v]=[X(C.murs[0].s),X(C.murs.at(-1).s)];p.trait(u,y,v,y,{e:.6,c:MARINE});for(const x of[u,v])p.trait(x-3,y+3,x+3,y-3,{e:1,c:MARINE});const t=D.pieds(C.murs.at(-1).s-C.murs[0].s);p.rect((u+v)/2-Pdf.largeur(t,10,true)/2-3,y-6,Pdf.largeur(t,10,true)+6,12,{f:'#ffffff',c:null}).texte((u+v)/2,y+3.5,t,{t:10,g:true,a:'c'});
    for(const[x,m]of[[u-15,C.murs[0]],[v+15,C.murs.at(-1)]])p.rect(x-7,y-7,14,14,{f:ORANGE,c:null}).texte(x,y+3.3,m.nom,{t:9,g:true,a:'c'})}
  y+=23;p.texte(M,y,`${C.note} Échelle de ${nom} po au pied.`,{t:9,c:GRIS});y+=16;
  for(const[q,t]of C.compose){const L=couper(t,W-74,9);p.texte(M,y,q,{t:9,g:true,c:MARINE});L.forEach((l,i)=>p.texte(M+74,y+i*11,l,{t:9}));y+=L.length*11+3}}
const api={trancher,traverser,dessiner,aire,rogner};
if(typeof module!=='undefined')module.exports=api;else racine.Coupe=api;
})(typeof window!=='undefined'?window:globalThis);
