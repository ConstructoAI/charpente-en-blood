// Des poutres dessinées sur des colonnes, dans des maisons au hasard : de mur à mur, à bout libre, dans le fil d'un mur porteur qu'on ouvre,
// contre un mur d'équerre, contre une autre poutre, de biais ; au-dessus d'une cloison ou dans son axe ; à tous les niveaux.
//   node essais/moteur/colonnes.mjs [nombre] [première]
// Pour chacune : la poutre touche les poutrelles ; chaque bout porte sur 89 mm de bois ou de béton, ou sur une colonne ; l'écart permis est
// respecté ; les colonnes vont du plancher à la poutre ; rien n'en traverse une autre ; les murs qu'aucune poutre ne touche ne changent pas.
import {M,MUR,maison,conflits,dans,OPT,ESC,baiesDe,sommets} from "./etages.mjs";import {pathToFileURL} from "node:url";
const {x,mettre,F,al}=M,N=+process.argv[2]||240,PREMIERE=+process.argv[3]||0,f=v=>+v.toFixed(2);
const rect=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];
const hasard=graine=>{let g=BigInt(graine)*7919n+29n;const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const cote=(c,i)=>{const n=c.length/2,j=(i+1)%n,X=c[i*2],Y=c[i*2+1],dx=c[j*2]-X,dy=c[j*2+1]-Y,l=Math.hypot(dx,dy);return{i,x:X,y:Y,u:[dx/l,dy/l],l}};
const cotesDe=c=>Array.from({length:c.length/2},(_,i)=>cote(c,i)),place=(a,X,Y)=>[(X-a.x)*a.u[0]+(Y-a.y)*a.u[1],-(X-a.x)*a.u[1]+(Y-a.y)*a.u[0]];
// D'un point de la maison vers le dehors : la distance à la face intérieure du premier mur, d'épaisseur `e`, loin de ses coins.
const jusquAuMur=(c,X,Y,d,e)=>{let r=null;for(const a of cotesDe(c)){const v=-d[0]*a.u[1]+d[1]*a.u[0];if(v>-.5)continue;const t=(e-place(a,X,Y)[1])/v;if(t<0)continue;const s=place(a,X+d[0]*t,Y+d[1]*t)[0];if(s<-.1||s>a.l+.1)continue;if(!r||t<r.t)r={t,i:a.i,s,l:a.l}}return r};
// Les enregistrements des poutres, à la suite des 28 options.
export const portique=(no,g)=>[65536+no,g.haut,g.ecart,g.fut,0];
const LARGEURS=[4.5,6,7.5,3.5,5.25,7],HAUTS=[9.25,11.25,9.5,11.875,14,16,18],ECARTS=[96,72,120,48,0],FUTS=["Acier","Bois","Compose"];

// Une maison et ses poutres. Chaque poutre garde ses deux bouts, sa largeur et ses réglages.
export function auHasard(k){const H=hasard(k),a=24*(15+H(8)),b=24*(14+H(6)),forme=H(5),p=24*(4+H(3)),q=24*(4+H(3));
 const bas=[rect(0,0,a,b),[0,0,a,0,a,b-q,a-p,b-q,a-p,b,0,b],[0,0,a,0,a,b-q,a-p,b,0,b],rect(0,0,a,b),[0,0,a,0,a+p*.5,b*.5,a,b,0,b]][forme],n=1+H(3),ss=H(2),epb=[8,10][H(2)];
 const o={niveaux:n,ss,epb,beton:[90,96,108][H(3)],sorte:ss||H(2)?1+H(2):0,etages:1+H(2),poteau:[92.625,104.625][H(2)],p1:[92.625,104.625][H(2)],entraxe:[12,16,24][H(3)],ep:[12,16,19.2,24][H(4)],prof:[9.5,11.875,14][H(3)],portee:144+24*H(5),s0:H(2),s1:H(2),s2:H(2),pente:.5};
 // Une maison sur six a un étage en retrait.
 const niveaux=[bas];if(n>1&&forme===3&&H(2)){const r=()=>[0,36,72,96][H(4)],h=rect(r(),r(),a-r(),b-r());niveaux[1]=h;if(n>2)niveaux[2]=h;o.cotes=[4,4,n>2?4:0,0]}
 const niv=[...Array(n).keys(),...(ss?[3]:[])],murs=[],poutres=[];
 for(const v of niv){if(H(3)===0)continue;const c=v===3?bas:niveaux[v]??niveaux[1]??bas,e=v===3?epb:MUR,base=c.length/2,l=[];
  // Sous des poutrelles est-ouest, une poutre utile va du sud au nord.
  const sens=v===3?o.s0:v+1<n?o["s"+(v+1)]:H(2),u=sens?[1,0]:[0,1],w=LARGEURS[H(6)],g={haut:HAUTS[H(7)],ecart:ECARTS[H(5)],fut:H(3)};if(v===3||o.poteau<100)g.haut=Math.min(g.haut,14);
  const xs=c.filter((_,i)=>i%2===0),ys=c.filter((_,i)=>i%2),[x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
  const X=x0+(x1-x0)*(.3+.05*H(9))+.5*H(5),Y=y0+(y1-y0)*(.3+.05*H(9))+.25*H(5);
  // De biais, une fois sur six.
  const d=H(6)?u:(t=>[Math.cos(t),Math.sin(t)])((sens?0:Math.PI/2)+(H(2)?1:-1)*(.1+.05*H(6)));
  const A=jusquAuMur(c,X,Y,[-d[0],-d[1]],e),B=jusquAuMur(c,X,Y,d,e);if(!A||!B||A.t+B.t<150)continue;
  const P=t=>[X+d[0]*t,Y+d[1]*t],mur=(a,b,prof,sorte,g)=>{const no=256*v+base+l.length;l.push([...P(a),...P(b),prof,sorte,v]);if(g)poutres.push({no,v,w:prof,g,a:P(a),b:P(b),u:d,long:b-a,bouts:[a,b]});return no};
  const sorte=H(7),large=A.t+B.t,m0=-A.t,m1=B.t,droite=d===u;
  if(sorte===0)mur(m0,m1,w,2,g);
  else if(sorte===1)mur(m0,m0+large*(.45+.05*H(6)),w,2,g);
  else if(sorte===2)mur(m0+30+H(20),m1-30-H(20),w,2,g);
  // Dans le fil d'un mur porteur : on l'ouvre au milieu, ou d'un côté seulement.
  else if(sorte===3){const e=[3.5,5.5][H(2)],s=m0+large*(.2+.04*H(5)),t=m1-large*(.2+.04*H(5)),deux=H(2);mur(m0,s,e,1);mur(s,deux?t:m1,w,2,g);if(deux)mur(t,m1,e,1)}
  // Contre un mur porteur d'équerre, qui va d'un mur à l'autre.
  else if(sorte===4&&droite){const e=[3.5,5.5][H(2)],t=m1-large*(.25+.05*H(4)),n=[-d[1],d[0]],Q=P(t),G=jusquAuMur(c,Q[0],Q[1],[-n[0],-n[1]],v===3?epb:MUR),D=jusquAuMur(c,Q[0],Q[1],n,v===3?epb:MUR);if(!G||!D)continue;l.push([Q[0]-n[0]*G.t,Q[1]-n[1]*G.t,Q[0]+n[0]*D.t,Q[1]+n[1]*D.t,e,1,v]);mur(m0,t-e/2,w,2,g);if(H(2))mur(t+e/2,m1,w,2,{...g,haut:HAUTS[H(4)]})}
  // Une seconde poutre s'arrête contre la première.
  else if(sorte===5&&droite){mur(m0,m1,w,2,g);const t=m0+large*(.35+.05*H(6)),n=[-d[1],d[0]],Q=P(t),D=jusquAuMur(c,Q[0],Q[1],n,e),w2=LARGEURS[H(6)];if(!D||D.t<60)continue;const no=256*v+base+l.length,g2={...g,fut:H(3)},A2=[Q[0]+n[0]*w/2,Q[1]+n[1]*w/2],L=H(2)?D.t:D.t*.7,B2=[Q[0]+n[0]*L,Q[1]+n[1]*L];l.push([...A2,...B2,w2,2,v]);poutres.push({no,v,w:w2,g:g2,a:A2,b:B2,u:n,long:L-w/2})}
  else mur(m0,m1,w,2,g);
  // Une cloison sous la poutre, en travers ou dans son axe. Sa hauteur libre est celle d'une poutre ordinaire.
  const q=poutres.at(-1);if(droite&&sorte<3&&H(3)===0){const t=(q.bouts[0]+q.bouts[1])/2+H(30),n=[-d[1],d[0]],Q=P(t),G=jusquAuMur(c,Q[0],Q[1],[-n[0],-n[1]],e),D=jusquAuMur(c,Q[0],Q[1],n,e);if(G&&D)l.push([Q[0]-n[0]*G.t,Q[1]-n[1]*G.t,Q[0]+n[0]*D.t,Q[1]+n[1]*D.t,3.5,0,v])}
  else if(droite&&sorte<3&&H(4)===0)l.push([...P(q.bouts[0]+.5*(q.bouts[1]-q.bouts[0])-40),...P(q.bouts[0]+.5*(q.bouts[1]-q.bouts[0])+50),3.5,0,v]);
  murs.push(...l)}
 return{k,forme,o,niveaux,murs,poutres,H}}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
let ratees=0,poutres=0;const bilan={},fautes={};
for(let k=PREMIERE;k<PREMIERE+N;k++){const c=auHasard(k);if(!c.poutres.length)continue;
 const contour=c.niveaux.flat(),o=c.o,options=OPT(o),n0=c.niveaux[0].length/2,pourPignons=maison({contour,options}).pignons;let d=0;const baies=[];
 for(const [v,q] of (c.niveaux.length>1?c.niveaux:Array(o.niveaux).fill(c.niveaux[0])).entries()){const g=c.niveaux.length>1?pourPignons.slice(d,d+q.length/2):pourPignons.slice(0,n0);d+=q.length/2;baies.push(...baiesDe(q,[...g],options,v))}
 if(o.ss)baies.push(...baiesDe(c.niveaux[0],[...pourPignons.slice(0,n0)],options,3));
 const tout=[...options,...c.poutres.flatMap(q=>portique(q.no,q.g))],h={contour,pignons:pourPignons,baies,cloisons:c.murs.flat()},m=maison({...h,options:tout}),P=m.P;
 const cas=`maison ${k} (forme ${c.forme}, ${o.niveaux} niveau(x)${o.ss?", sous-sol":""})`,dire=(quoi,detail)=>{ratees++;(fautes[quoi]??=[]).push(`${cas} : ${detail}`)};
 const z=v=>m.infos[6+v*6],poteau=v=>v===3?o.beton-4-3:v===0?o.poteau:v===1?(o.p1??o.poteau):(o.p2??o.poteau);
 const touches=new Set;
 for(const q of c.poutres){poutres++;const B=P.filter(p=>p.mur===q.no&&p.genre==="Poutre"),K=P.filter(p=>p.mur===q.no&&p.genre!=="Poutre"),ici=`poutre ${q.no} (${q.w} × ${q.g.haut}, ${FUTS[q.g.fut]}, aux ${q.g.ecart}, de ${q.a.map(f)} à ${q.b.map(f)})`;
  if(B.length!==1){dire("une seule pièce",`${ici} : ${B.length} pièces`);continue}
  const b=B[0],en=(s,t)=>[q.a[0]+q.u[0]*s-q.u[1]*t,q.a[1]+q.u[1]*s+q.u[0]*t],le=p=>(p[0]-q.a[0])*q.u[0]+(p[1]-q.a[1])*q.u[1],tr=p=>-(p[0]-q.a[0])*q.u[1]+(p[1]-q.a[1])*q.u[0];
  const S=sommets(b),s0=Math.min(...S.map(le)),s1=Math.max(...S.map(le)),bas=b.bas[2],haut=b.haut[2];
  if(Math.abs(haut-bas-q.g.haut)>.01)dire("hauteur de la poutre",`${ici} : ${f(haut-bas)} po`);
  if(Math.max(...S.map(tr))-Math.min(...S.map(tr))>q.w+.01||Math.abs(b.longueur-(s1-s0))>.05)dire("taille de la poutre",`${ici} : longueur ${f(b.longueur)} pour ${f(s1-s0)}`);
  // Sous un plancher, son dessus touche le dessous des poutrelles ; ailleurs, le dessous de la sablière.
  const suivant=q.v===3?0:q.v+1,J=P.filter(p=>p.genre==="Poutrelle"&&p.nominal===1&&p.mur===0xffff0000+suivant&&p.haut[0]>b.bas[0]&&p.bas[0]<b.haut[0]&&p.haut[1]>b.bas[1]&&p.bas[1]<b.haut[1]);
  const croisees=J.filter(p=>[...Array(120).keys()].some(i=>dans({...p,d:p.d.map((v,j)=>v+Math.abs(p.n[j][2])*500)},[...en(s0+(s1-s0)*(i+.5)/120,(i%3-1)*.35*q.w),bas],0)));
  if(croisees.length){bilan["sous des poutrelles"]=(bilan["sous des poutrelles"]||0)+1;for(const p of croisees)if(Math.abs(p.bas[2]-haut)>.01){dire("la poutre touche les poutrelles",`${ici} : dessus à ${f(haut)}, poutrelle à ${f(p.bas[2])}`);break}}
  else{const attendu=z(q.v)+1.5+poteau(q.v);if(Math.abs(haut-attendu)>.01&&Math.abs(haut-attendu-3)>.01)dire("la poutre touche la sablière",`${ici} : dessus à ${f(haut)}, sablière à ${f(attendu)}`)}
  // Les colonnes, du plancher à la poutre, sous elle.
  const axes=[];for(const p of K){const C=[(p.bas[0]+p.haut[0])/2,(p.bas[1]+p.haut[1])/2],s=le(C),t=tr(C);if(Math.abs(p.bas[2]-z(q.v))>.01||Math.abs(p.haut[2]-bas)>.01)dire("la colonne va du plancher à la poutre",`${ici} : colonne de ${f(p.bas[2])} à ${f(p.haut[2])}`);
   if(Math.abs(t)>q.w/2+2.5||s<s0+1.5||s>s1-1.5)dire("la colonne est sous la poutre",`${ici} : colonne en ${f(s)}, ${f(t)}`);if(!axes.some(a=>Math.abs(a-s)<.1))axes.push(s)}
  axes.sort((p,r)=>p-r);if(q.g.fut===2&&K.length){const n=K.length/axes.length;if(n!==Math.max(4,Math.ceil(q.w/1.5-.01)))dire("plis du poteau composé",`${ici} : ${n}`)}
  // Chaque bout : du bois ou du béton sur 89 mm, ou une colonne au plus à un pied et demi.
  const appuis=[...axes];for(const [bout,sens,l] of [[s0,1,0],[s1,-1,q.long]]){
   const face=b.n.map((n,i)=>[n,b.d[i],n[0]*q.u[0]+n[1]*q.u[1]]).filter(([,d,v])=>d<9e5&&v*sens<-.5)[0],du=t=>{const A=en(0,t);return(face[1]-face[0][0]*A[0]-face[0][1]*A[1])/face[2]};
   const porte=[.2,1.7,3.4].every(t=>[-.45,0,.45].every(r=>{const w=r*Math.min(q.w,3.4),X=en(du(w)+sens*t,w);return P.some(p=>(p.genre==="Poteau"||p.genre==="Fondation")&&p.mur!==q.no&&dans(p,[X[0],X[1],bas-.3],0)&&!dans(p,[X[0],X[1],bas+.3],0))}));
   const colonne=axes.some(a=>Math.abs(a-bout)<18);bilan[porte?"bout dans un mur":"bout sur une colonne"]=(bilan[porte?"bout dans un mur":"bout sur une colonne"]||0)+1;
   if(!porte&&!colonne)dire("chaque bout a son appui",`${ici} : bout à ${f(bout)}`);if(porte)appuis.push(l)}
  // Un mur porteur croisé la porte aussi.
  for(const p of P)if(p.genre==="Poteau"&&p.mur!==q.no&&p.mur>>8===q.v&&Math.abs(p.haut[2]-bas)<.01){const C=[(p.bas[0]+p.haut[0])/2,(p.bas[1]+p.haut[1])/2];if(Math.abs(tr(C))<q.w/2+1&&le(C)>6&&le(C)<q.long-6)appuis.push(le(C))}
  appuis.sort((p,r)=>p-r);const ecart=Math.max(...appuis.slice(1).map((a,i)=>a-appuis[i]),0);if(q.g.ecart&&ecart>q.g.ecart+.1)dire("écart entre les appuis",`${ici} : ${f(ecart)} po`);
  // Aucune autre poutre ne longe la poutre dessinée à moins d'un pied.
  for(const p of P)if(p.genre==="Poutre"&&p!==b&&Math.abs(p.haut[2]-haut)<1){const l=sommets(p),a=Math.min(...l.map(le)),c=Math.max(...l.map(le)),t0=Math.min(...l.map(tr)),t1=Math.max(...l.map(tr));if(t1-t0<9&&Math.min(c,s1)-Math.max(a,s0)>12&&Math.max(t0,-t1,0)<12)dire("pas deux poutres côte à côte",`${ici} : une autre la longe`)}
  // Les quantités : une poutre, de sa longueur, et ses colonnes.
  const l=al(600);x.c_metre(M.pp,m.n,q.no,q.no+1,l,128);const t=F(l,128);if(t[84]!==1||Math.abs(t[85]*12-b.longueur)>.05||t[116]!==(q.g.fut===2?0:axes.length))dire("quantités",`${ici} : ${t[84]} poutre, ${f(t[85])} pi, ${t[116]} colonnes`)}
 // Rien n'en traverse une autre : tout ce qu'une poutre a changé, contre le reste. La lisse d'assise se creuse d'un pouce autour d'une poutre
 // logée dans un mur de béton de 8 po.
 const sans=maison({...h,cloisons:c.murs.map(q=>q[5]===2?[...q.slice(0,5),1,q[6]]:q).flat(),options}).P,cle=q=>[q.genre,q.mur,...q.bas,...q.haut].join(),avant=new Set(sans.map(cle)),neuves=P.filter(q=>!avant.has(cle(q))&&q.genre!=="PanneauMur"&&q.genre!=="Pied");
 // Une poutre d'office traverse depuis toujours le haut des murs intérieurs qu'elle croise.
 const q0=q=>q.genre==="Poutre"&&q.mur>=0xffff0000;
 const admis=([a,b])=>{const g=[a.genre,b.genre].sort().join();return q0(a)||q0(b)||g==="Assise,Poutre"&&Math.min(a.haut[2],b.haut[2])-Math.max(a.bas[2],b.bas[2])<1.6||a.genre==="Pied"||b.genre==="Pied"};
 let X=conflits(neuves,P,5,.03).filter(([,p])=>!admis(p.paire)&&!(avant.has(cle(p.paire[0]))&&avant.has(cle(p.paire[1]))));
 // Deux murs de biais qui se mordaient déjà au même coin, sans la poutre, ne sont pas de son fait.
 if(X.length){const deux=p=>p.paire.map(q=>q.mur).sort().join(),deja=new Set(conflits(sans,sans,5,.03).map(([,p])=>deux(p))),a_elle=q=>c.poutres.some(p=>p.no===q.mur);X=X.filter(([,p])=>p.paire.some(a_elle)||!deja.has(deux(p)))}
 // Une poutre dessinée dans le fil d'un mur du contour s'y superpose : c'est une erreur de dessin, que la page signale.
 if(X.length){const contourDe=v=>v===3?c.niveaux[0]:c.niveaux[v]??c.niveaux[1]??c.niveaux[0],dedansLe=(q,no)=>{const t=contourDe(q.v),i=no-256*q.v;if(i<0||i>=t.length/2)return false;const w=cote(t,i),d=place(w,...q.a)[1];return Math.abs(q.u[0]*w.u[1]-q.u[1]*w.u[0])<.02&&d>-q.w/2&&d<MUR+q.w/2};X=X.filter(([,p])=>!c.poutres.some(q=>{const [a,b]=p.paire.map(r=>r.mur);return a===q.no&&dedansLe(q,b)||b===q.no&&dedansLe(q,a)}))}
 if(X.length)dire("rien ne se traverse",`${X.length} paires, dont ${X[0][0]} en ${X[0][1]}`);
}
for(const [quoi,l] of Object.entries(fautes)){console.log(`ÉCHOUÉ  ${quoi} : ${l.length}`);for(const t of l.slice(0,4))console.log("        "+t)}
console.log(`${ratees?"ÉCHOUÉ":"réussi"}  ${poutres} poutres sur colonnes dans ${N} maisons, ${ratees} défauts ; ${Object.entries(bilan).map(([k,v])=>`${k} ${v}`).join(", ")}`);
if(ratees||!poutres)process.exit(1);
}
