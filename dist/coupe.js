// La coupe du bâtiment. Chaque pièce est un solide convexe, donné par ses faces : un plan vertical la tranche en un polygone. Rien n'est redessiné
// d'après les réglages, la coupe montre la charpente telle que calculée, avec ses vraies hauteurs.
(function(racine){
'use strict';
const LISTE=32,MINCE=.02,terrasse=g=>g>=50&&g<=66;
// Coupe un polygone convexe par le demi-plan a·s + b·z ≤ c.
function rogner(L,a,b,c){const r=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],u=a*p[0]+b*p[1]-c,v=a*q[0]+b*q[1]-c;if(u<=1e-4)r.push(p);if(u<-1e-4&&v>1e-4||u>1e-4&&v<-1e-4){const t=u/(u-v);r.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return r}
const aire=L=>Math.abs(L.reduce((s,p,i)=>{const q=L[(i+1)%L.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
// Les pièces que tranche le plan passant par `P` et de direction `u` (unitaire, vers la droite de la coupe) ; puis celles des genres `fond`, dans les
// `loin` pouces au-delà, tranchées en leur milieu. `F`, `U` : les mêmes octets lus en nombres et en entiers ; `pas` : grandeur d'une pièce, en mots.
function trancher(F,U,n,pas,P,u,fond=[],loin=0){
  const v=[-u[1],u[0]],coupe=[],dela=[];
  for(let i=0;i<n;i++){const o=i*pas,g=U[o+41];if(g>=LISTE&&!terrasse(g)||g===11)continue;
    const c=[0,1,2].map(k=>(F[o+32+k]+F[o+35+k])/2),h=[0,1,2].map(k=>(F[o+35+k]-F[o+32+k])/2),d=(c[0]-P[0])*v[0]+(c[1]-P[1])*v[1],e=Math.abs(v[0])*h[0]+Math.abs(v[1])*h[1];
    const ici=Math.abs(d)<e-MINCE,la=!ici&&fond.includes(g)&&d>0&&d-e<(g>54&&g<58?100:loin);if(!ici&&!la)continue;
    const O=la?[P[0]+v[0]*d,P[1]+v[1]*d]:P,s=(c[0]-O[0])*u[0]+(c[1]-O[1])*u[1],l=Math.abs(u[0])*h[0]+Math.abs(u[1])*h[1]+1;
    let L=[[s-l,c[2]-h[2]-1],[s+l,c[2]-h[2]-1],[s+l,c[2]+h[2]+1],[s-l,c[2]+h[2]+1]];
    for(let k=0;k<8&&L.length>2;k++){const x=F[o+k*3],y=F[o+k*3+1],z=F[o+k*3+2];if(x||y||z)L=rogner(L,x*u[0]+y*u[1],z,F[o+24+k]-x*O[0]-y*O[1])}
    if(L.length>2&&aire(L)>.08)(ici?coupe:dela).push({g,mur:U[o+45],pts:L,d})}
  // D'une terrasse, on ne montre au-delà du plan que ce qui porte un platelage qu'il tranche.
  const sols=coupe.filter(q=>q.g===58).map(q=>q.pts.map(p=>p[0])).map(s=>[Math.min(...s)-3,Math.max(...s)+3]),sous=q=>!terrasse(q.g)||q.pts.some(p=>sols.some(([a,b])=>p[0]>a&&p[0]<b));
  return{coupe,dela:dela.filter(sous).sort((a,b)=>b.d-a.d)}}
// Où le plan traverse un contour : la distance le long de la coupe et le rang du côté, de gauche à droite.
function traverser(C,P,u){const v=[-u[1],u[0]],r=[];C.forEach((p,i)=>{const q=C[(i+1)%C.length],a=(p[0]-P[0])*v[0]+(p[1]-P[1])*v[1],b=(q[0]-P[0])*v[0]+(q[1]-P[1])*v[1];if(a>0===b>0)return;const t=a/(a-b),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];r.push({s:(x[0]-P[0])*u[0]+(x[1]-P[1])*u[1],i})});return r.sort((a,b)=>a.s-b.s)}

// Une dalle sur le sol, que le module fait épaisse jusqu'au terrain : 4 po de béton, un fond de pierre, et un bord épaissi à chaque bout libre, à confirmer.
function dalles(coupe){const B=q=>{const s=q.pts.map(v=>v[0]),z=q.pts.map(v=>v[1]);return[Math.min(...s),Math.max(...s),Math.min(...z),Math.max(...z)]},E=q=>{if(q.g!==0)return false;const b=B(q);return b[3]-b[2]>5},U=[],bords=[],rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  for(const b of coupe.filter(E).map(B).sort((p,q)=>p[0]-q[0])){const d=U.find(d=>Math.abs(d[3]-b[3])<.5&&b[0]<=d[1]+1);if(d)d[1]=Math.max(d[1],b[1]);else U.push(b)}
  const beton=coupe.filter(q=>q.g===22).map(B),libre=s=>!beton.some(b=>s>b[0]-12&&s<b[1]+12),r=coupe.filter(q=>!E(q));
  for(const[a,b,c,d]of U){const g=libre(a)?a+12:a,h=libre(b)?b-12:b;r.push({g:0,pts:rect(a,b,d-4,d)});
    if(h-g>12)bords.push({fond:1,pts:rect(g,h,c,d-4)});if(g>a)bords.push({g:22,doute:1,pts:[[a,c],[a+12,c],[a+17,d-4],[a,d-4]]});if(h<b)bords.push({g:22,doute:1,pts:[[b-12,c],[b,c],[b,d-4],[b-17,d-4]]})}
  return{coupe:r,bords}}
// Les semelles sous ce que le plan tranche, en rectangles. `beton` {l, ep, e} : celle des murs de béton d'épaisseur `e`, dont le pied est à `pied` ;
// `filantes` [{no, l, ep, e}] : celles des murs porteurs posés sur la dalle, par numéro de mur ; `poteaux` [{s, l, ep}] : celles des colonnes.
function semelles(coupe,{beton,pied,filantes=[],poteaux=[]}){
  const R=[],bornes=L=>{const p=L.flatMap(q=>q.pts);return[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1]))]},
    dalle=s=>{const q=coupe.filter(q=>q.g===0).map(q=>bornes([q])).filter(b=>s>b[0]-.5&&s<b[1]+.5).sort((a,b)=>a[2]-b[2])[0];return q?q[2]:null},
    // Elle déborde autant de chaque côté ; prise de biais, elle paraît plus large, comme son mur ; prise de long, elle le suit.
    sous=(a,b,z,{l,ep,e})=>{const r=(b-a)/e,o=(l-e)/2*(r<2?r:1);R.push({a:a-o,b:b+o,z,ep})};
  if(beton)for(const q of coupe)if(q.g===22){const[a,b,z]=bornes([q]);if(z<pied+1)sous(a,b,z,beton)}
  for(const f of filantes){const L=coupe.filter(q=>q.mur===f.no&&q.g&&q.g!==22);if(!L.length)continue;const[a,b]=bornes(L),z=dalle((a+b)/2);if(z!=null)sous(a,b,z,f)}
  for(const c of poteaux){const z=dalle(c.s);if(z!=null)R.push({a:c.s-c.l/2,b:c.s+c.l/2,z,ep:c.ep})}
  const U=[];for(const r of R.sort((p,q)=>p.a-q.a)){const d=U.find(d=>Math.abs(d.z-r.z)<.5&&Math.abs(d.ep-r.ep)<.1&&r.a<=d.b+.5);if(d)d.b=Math.max(d.b,r.b);else U.push({...r})}
  return U.map(({a,b,z,ep})=>({g:22,pts:[[a,z-ep],[b,z-ep],[b,z],[a,z]]}))}

// ── La fiche ── `C` : {coupe, dela, semelles}, `hauteurs` [{z, nom, fort}] de bas en haut, `sol`, `murs` [{s, nom}], `note`, `compose` [[quoi, texte]…] ;
// `debords` [{b, f, z, sens}] : à chaque bout, de la face du béton à celle des poteaux, à la hauteur de la lisse, et `recul`, cette distance en toutes lettres.
const TEINTES={0:'#c3cbd5',22:'#aeb8c4',9:'#b98d54',10:'#b98d54',18:'#b98d54',17:'#dcb27c',21:'#c98f4e',28:'#c98f4e',29:'#7f8c9b',23:'#e9d6b4',24:'#e9d6b4',25:'#e9d6b4',26:'#b98d54',56:'#9aa6b4',57:'#c3cbd5',58:'#b98d54',65:'#c3cbd5',66:'#9aa6b4'};
function dessiner(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU,ECHELLES,Pdf,D}){
  const C=d.coupe;let y=entete(d,p,C.titre||'Coupe du bâtiment',d.nom===d.resume?'':d.resume);
  // La place de la coupe : ce que laissent ses cotes, sa note et sa composition, dont les lignes sont comptées d'avance.
  const textes=C.compose.map(([q,t])=>[q,couper(t,W-70,8.5)]),place=747-y-(C.debords?.length?66:52)-textes.reduce((s,[,L])=>s+L.length*10+2.4,0);
  const tout=[...C.coupe,...C.semelles||[]].flatMap(q=>q.pts),s0=Math.min(...tout.map(q=>q[0])),s1=Math.max(...tout.map(q=>q[0])),z0=Math.min(...tout.map(q=>q[1])),z1=Math.max(...tout.map(q=>q[1]));
  const G=C.debords?.length?44:30,DR=120,[e,nom]=ECHELLES.find(([pi])=>(s1-s0)/12*pi<=W-DR-G&&(z1-z0)/12*pi<=place)||ECHELLES.at(-1),k=e/12,ox=M+G+(W-DR-G-(s1-s0)*k)/2,oy=y+10+(z1-z0)*k,X=s=>ox+(s-s0)*k,Y=z=>oy-(z-z0)*k,poly=(q,o)=>p.poly([q.pts.map(([s,z])=>[X(s),Y(z)])],o);
  // Le terrain, de chaque côté.
  const au=Y(C.sol),[g,r]=[C.murs[0]?.s??s0,C.murs.at(-1)?.s??s1].map(X),ter=C.coupe.filter(q=>terrasse(q.g)).flatMap(q=>q.pts.map(v=>X(v[0]))),hach=(a,b)=>{p.trait(a,au,b,au,{e:1.1,c:'#6b5a45'});for(let x=a+5;x<b;x+=9)p.trait(x,au,x-5,au+6,{e:.4,c:'#9b8a72'})};hach(Math.max(M,Math.min(g-44,...ter.map(x=>x-12))),g-1);hach(r+1,Math.min(L_-DR+4,Math.max(r+44,...ter.map(x=>x+12))));
  for(const q of C.dela)poly(q,{f:'#f6eedd',c:'#cdbb97',e:.25});
  // Le béton d'abord, puis le bois, puis les panneaux, qui sont minces.
  for(const q of C.semelles||[])poly(q,q.fond?{f:'#f1ece1',c:'#cfc4ae',e:.2}:{f:q.doute?'#e6eaef':'#d6dce4',c:MARINE,e:.35,...(q.doute?{d:[2.5,1.8]}:{})});
  const rang=q=>q.g===0||q.g===22?0:[9,10,18,26].includes(q.g)?2:1;for(const q of C.coupe.slice().sort((a,b)=>rang(a)-rang(b)))poly(q,{f:TEINTES[q.g]||'#e3c79c',c:MARINE,e:rang(q)===2?.2:.35});
  // Les hauteurs, à droite : un trait par niveau et son nom ; entre deux, la distance de l'un à l'autre.
  const xh=L_-DR+14,H=C.hauteurs,yh=H.map(h=>Y(h.z));for(let i=yh.length-2;i>=0;i--)yh[i]=Math.max(yh[i],yh[i+1]+10.5);
  H.forEach((h,i)=>{const a=Y(h.z);p.trait(X(s1)+4,a,xh,a,{e:.35,c:'#8fa3b8',d:[3,2]}).trait(xh,a,xh+9,yh[i],{e:.35,c:'#8fa3b8'}).trait(xh-3,a+3,xh+3,a-3,{e:1,c:MARINE}).texte(xh+12,yh[i]+3,h.nom,{t:8.5,g:!!h.fort,c:h.fort?MARINE:'#000000'});
    if(i){const b=yh[i-1];p.trait(xh,a,xh,Y(H[i-1].z),{e:.6,c:MARINE});if(b-yh[i]>21)p.texte(xh+12,(yh[i]+b)/2+3,D.pieds(Math.round((h.z-H[i-1].z)*16)/16),{t:9,c:GRIS})}});
  // Le recul de la charpente, à la lisse, du côté où aucune terrasse ne le cache.
  const re=(C.debords||[]).find(r=>!ter.some(x=>(x-X(r.b))*r.sens<-1));if(re){const x=X(re.b),y=Y(re.z),d=-re.sens,l=Pdf.largeur(C.recul,7.5);p.trait(x,y,x+d*5,y-7,{e:.5,c:MARINE});if(d>0)p.rect(x+6,y-15,l+3,9,{f:'#ffffff',c:null});p.texte(x+d*7,y-8,C.recul,{t:7.5,a:d>0?'g':'d',c:MARINE})}
  // La hauteur du sol au faîte, à gauche ; sur un bâtiment bas, des mots plus courts, pour ne pas monter dans le titre.
  const xg=Math.max(M+6,X(s0)-G+8),a=Y(C.sol),b=Y(z1),haut=D.pieds(Math.round((z1-C.sol)*16)/16);p.trait(xg,a,xg,b,{e:.6,c:MARINE}).trait(xg-3,a+3,xg+3,a-3,{e:1,c:MARINE}).trait(xg-3,b+3,xg+3,b-3,{e:1,c:MARINE}).texte(xg-4,(a+b)/2,haut+([` du sol au ${C.haut}`,' hors tout'].find(t=>Pdf.largeur(haut+t,9,true)<a-b+18)||''),{t:9,g:true,a:'c',v:true,c:MARINE});
  // La largeur et le nom des murs traversés, sous la coupe ; celle du béton ensuite, quand la charpente est en retrait.
  y=oy+19;const large=(a,b,quoi)=>{const[u,v]=[X(a),X(b)],t=(quoi||'')+D.pieds(b-a),w=Pdf.largeur(t,10,true);p.trait(u,y,v,y,{e:.6,c:MARINE});for(const x of[u,v])p.trait(x-3,y+3,x+3,y-3,{e:1,c:MARINE});p.rect((u+v)/2-w/2-3,y-6,w+6,12,{f:'#ffffff',c:null}).texte((u+v)/2,y+3.5,t,{t:10,g:true,a:'c'});return[u,v]};
  if(C.murs.length>1){const[u,v]=large(C.murs[0].s,C.murs.at(-1).s,C.debords?.length&&'Charpente : ');for(const[x,m]of[[u-15,C.murs[0]],[v+15,C.murs.at(-1)]])p.rect(x-7,y-7,14,14,{f:ORANGE,c:null}).texte(x,y+3.3,m.nom,{t:9,g:true,a:'c'});
    if(C.debords?.length){y+=14;const bout=(m,sens)=>C.debords.find(r=>r.sens===sens&&Math.abs(r.f-m.s)<.1)?.b??m.s;large(bout(C.murs[0],1),bout(C.murs.at(-1),-1),'Béton : ')}}
  y+=21;p.texte(M,y,`${C.note} Échelle de ${nom} po au pied.`,{t:9,c:GRIS});y+=15;
  for(const[q,L]of textes){p.texte(M,y,q,{t:8.5,g:true,c:MARINE});L.forEach((l,i)=>p.texte(M+70,y+i*10,l,{t:8.5}));y+=L.length*10+2.4}}
const api={trancher,traverser,dalles,semelles,dessiner,aire,rogner};
if(typeof module!=='undefined')module.exports=api;else racine.Coupe=api;
})(typeof window!=='undefined'?window:globalThis);
