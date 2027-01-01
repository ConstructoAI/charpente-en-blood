// Les charges concentrées, du toit au sol, dans des maisons au hasard : poutres dessinées, fermes maîtresses, grandes ouvertures, étages en
// retrait, poutres d'office ; avec ou sans sous-sol, sur dalle ou sur poutrelles.
//   node essais/moteur/charges.mjs [nombre] [première]
// Chaque charge que la maison fait naître est suivie ; chacune descend d'un niveau à la fois et finit au sol, sur une poutre, sur une
// ouverture, ou se dit sans appui ; ce que l'enregistrement annonce se trouve bien à cet endroit ; sous elle, le plancher est plein et le
// mur a ses poteaux ; rien n'en traverse une autre ; les quantités comptent les blocs. Une poutre dessinée dans un mur du contour, ou une
// colonne dans une ouverture, se dit mal placée.
import {M,MUR,maison,conflits,dans,OPT,baiesDe,charges} from "./etages.mjs";import {auHasard,portique} from "./colonnes.mjs";import {dispositionDe} from "./niveaux.mjs";
const {x,F,al}=M,N=+process.argv[2]||240,PREMIERE=+process.argv[3]||0,f=v=>+v.toFixed(2);
const ORIGINES=["colonne","bout de poutre","ferme maîtresse","jambage","poutre d'office"],RECUS=["rien","poteaux d'un mur","colonne","poutre","fondation","semelle","ouverture"],GRANDE=1800/25.4,PL=0xffff0000,EP_PL=.71875;
// Au-delà de 8 pi, le linteau est une poutre composite, du genre des chevêtres.
const linteau=p=>p.genre==="Linteau"||p.genre==="Chevetre",pc=al(800*40),mt=al(1024);let ratees=0,total=0,maisons=0;const bilan={},fautes={},compter=(quoi)=>bilan[quoi]=(bilan[quoi]||0)+1;
const cote=(c,i)=>{const n=c.length/2,j=(i+1)%n,X=c[i*2],Y=c[i*2+1],dx=c[j*2]-X,dy=c[j*2+1]-Y,l=Math.hypot(dx,dy);return{x:X,y:Y,u:[dx/l,dy/l],l}};
const place=(a,X,Y)=>[(X-a.x)*a.u[0]+(Y-a.y)*a.u[1],-(X-a.x)*a.u[1]+(Y-a.y)*a.u[0]];
for(let k=PREMIERE;k<PREMIERE+N;k++){const c=auHasard(k),H=c.H,o=c.o,n0=c.niveaux[0].length/2,contour=c.niveaux.flat();
 // Une maison sur trois n'a pas de poutre dessinée ; une sur deux est à croupes, pour ses fermes maîtresses.
 if(H(3)===0){c.murs=[];c.poutres=[]}
 const options=OPT(o),croupes=H(2),flags=croupes?Array(contour.length/2).fill(0):maison({contour,options}).pignons;let d=0;const baies=[];
 const contours=c.niveaux.length>1?c.niveaux:Array(o.niveaux).fill(c.niveaux[0]),de=v=>v===3?c.niveaux[0]:contours[v];
 for(const [v,q] of contours.entries()){const g=c.niveaux.length>1?flags.slice(d,d+q.length/2):flags.slice(0,n0);d+=q.length/2;let l=baiesDe(q,[...g],options,v);
  // Un mur sur trois reçoit, au lieu de ses fenêtres, une ouverture large ; porte ou fenêtre.
  for(let i=0;i<q.length/2;i++){const L=cote(q,i).l;if(L<150||H(3))continue;const w=74+2*H(Math.min(62,(L-70)/2|0)),a=30+H(Math.max(1,L-w-60|0)),no=256*v+i;l=l.filter((_,j)=>l[j-j%5]!==no);l.push(no,a,a+w,H(2)?0:24,0)}
  baies.push(...l)}
 // Dans une maison sur six, une poutre de plus, dessinée par mégarde dans un mur du contour.
 if(H(6)===0){const v=o.ss&&H(3)===0?3:H(o.niveaux),t=de(v),i=H(t.length/2),w=cote(t,i);if(w.l>160){const e=v===3?o.epb:MUR,d=e/2+H(3)-1,P=s=>[w.x+w.u[0]*s-w.u[1]*d,w.y+w.u[1]*s+w.u[0]*d],[s0,s1]=H(2)?[e,w.l-e]:[40,w.l-50],no=256*v+t.length/2+c.murs.filter(q=>q[6]===v).length;
  c.murs.push([...P(s0),...P(s1),4.5,2,v]);c.poutres.push({no,v,w:4.5,g:{haut:9.25,ecart:96,fut:H(3)},a:P(s0),b:P(s1),u:w.u,long:s1-s0})}}
 // Un mur porteur sur deux a aussi sa grande ouverture ; une cloison sur deux, sa porte.
 const rang={};for(const q of c.murs){const v=q[6];rang[v]??=de(v).length/2;const no=256*v+rang[v]++,L=Math.hypot(q[2]-q[0],q[3]-q[1]);if(q[5]===1&&L>130&&H(2)){const w=72+H(Math.min(70,L-60|0)),a=20+H(Math.max(1,L-w-40|0));baies.push(no,a,a+w,0,0)}if(q[5]===0&&L>80&&H(2)){const a=16+H(L-70|0);baies.push(no,a,a+32,0,0)}}
 if(o.ss)baies.push(...baiesDe(c.niveaux[0],[...flags.slice(0,n0)],options,3));
 const tout=[...options,...c.poutres.flatMap(q=>portique(q.no,q.g))],h={contour,pignons:flags,baies,cloisons:c.murs.flat(),options:tout},m=maison(h),P=m.P,L=charges(h,pc,800);maisons++;
 const cas=`maison ${k} (forme ${c.forme}, ${o.niveaux} niveau(x)${o.ss?", sous-sol":""}, sorte ${o.sorte})`,dire=(quoi,detail)=>{ratees++;(fautes[quoi]??=[]).push(`${cas} : ${detail}`)};
 if(charges(h,pc,0,true)!==L.length)dire("le nombre ne dépend pas de la place",L.length);
 const z=v=>m.infos[6+v*6],sous=v=>v===3?0:v+1,parNo=Map.groupBy(L,q=>q.no),ici=q=>`n° ${q.no}, ${ORIGINES[q.origine]} ${q.de}, niveau ${q.niveau}, en ${f(q.x)}, ${f(q.y)} : ${RECUS[q.recu]} ${q.par}`;total+=parNo.size;
 // ── Chaque charge attendue est là, une seule fois ──
 const premieres=[...parNo.values()].map(l=>l[0]),trouver=(or,X,Y,jeu,plus=()=>true)=>premieres.filter(q=>q.origine===or&&Math.hypot(q.x-X,q.y-Y)<jeu&&plus(q));
 let attendues=0;
 const murDe=no=>{const v=no>>8,i=no%256,t=de(v),n=t.length/2;if(i<n)return{...cote(t,i),e:v===3?o.epb:MUR,porteur:v!==3,v};const q=c.murs.filter(r=>r[6]===v)[i-n],dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),u=[dx/l,dy/l];return{x:q[0]+u[1]*q[4]/2,y:q[1]-u[0]*q[4]/2,u,l,e:q[4],porteur:q[5]===1,v}};
 // Les murs dont une ouverture bâtie, agrandie de `marge`, contient ce point.
 const ouvertures=(v,X,Y,marge)=>{const r=[];for(let i=0;i<baies.length;i+=5){const [no,a,b]=baies.slice(i,i+3);if(no>>8!==v)continue;const w=murDe(no),[s,t]=place(w,X,Y);if(s>a-marge&&s<b+marge&&t>-marge&&t<w.e+marge&&(v===3&&no%256<n0||P.some(p=>p.mur===no&&linteau(p)&&p.s0<a+1&&p.s1>b-1)))r.push(no)}return r};
 const malPlacees=new Set,genes=new Set;
 for(const q of c.poutres){const C=P.filter(p=>p.mur===q.no&&p.genre!=="Poutre"),b=P.find(p=>p.mur===q.no&&p.genre==="Poutre"),axes=[];if(!b)continue;
  // Dessinée dans un mur du contour, elle n'a qu'une charge, qui dit lequel.
  const dansUnMur=Array.from({length:de(q.v).length/2},(_,i)=>256*q.v+i).filter(no=>{const w=murDe(no);if(Math.abs(q.u[0]*w.u[1]-q.u[1]*w.u[0])>.5)return false;let n=0;for(let i=0;i<200;i++){const s=q.long*(i+.5)/200,[a,t]=place(w,q.a[0]+q.u[0]*s,q.a[1]+q.u[1]*s);if(a>0&&a<w.l&&t>.5-q.w/2&&t<w.e-.5+q.w/2)n++}return q.long*n/200>12});
  if(dansUnMur.length){attendues++;malPlacees.add(q.no);for(const no of dansUnMur)genes.add(no);const l=premieres.filter(r=>r.de===q.no&&r.origine<2);if(l.length!==1||l[0].recu!==6||!dansUnMur.includes(l[0].par)||parNo.get(l[0].no).length>1)dire("une poutre dans un mur du contour se dit mal placée",`poutre ${q.no}, mur ${dansUnMur} : ${l.map(ici).join(" ; ")}`);continue}
  for(const p of C){const X=(p.bas[0]+p.haut[0])/2,Y=(p.bas[1]+p.haut[1])/2,s=(X-q.a[0])*q.u[0]+(Y-q.a[1])*q.u[1];if(!axes.some(a=>Math.abs(a-s)<.1))axes.push(s)}
  for(const s of axes){attendues++;const X=q.a[0]+q.u[0]*s,Y=q.a[1]+q.u[1]*s;const r=trouver(0,X,Y,8,r=>r.de===q.no);if(r.length!==1)dire("chaque colonne est une charge",`poutre ${q.no}, colonne à ${f(s)}`);
   // Dans une ouverture, elle le dit ; ailleurs, non.
   else if(r[0].recu===6&&r[0].niveau===q.v?!ouvertures(q.v,X,Y,11).includes(r[0].par):ouvertures(q.v,X,Y,0).length)dire("une colonne dans une ouverture se dit mal placée",ici(r[0]))}
  const bouts=premieres.filter(r=>r.origine===1&&r.de===q.no);attendues+=bouts.length;
  for(const [s,X,Y] of [[0,...q.a],[q.long,...q.b]])if(!axes.some(a=>Math.abs(a-s)<18)&&!bouts.some(r=>Math.hypot(r.x-X,r.y-Y)<12))dire("chaque bout de poutre est une charge",`poutre ${q.no}, bout à ${f(s)}`);
  for(const r of bouts)if(!(r.recu===1&&r.poteaux>1||r.recu===4))dire("le bout d'une poutre a ses poteaux",ici(r))}
 const DI=dispositionDe(contour,flags,tout);for(const g of DI)if(g[1]===3||g[1]===4)for(const e of [0,1]){if(g[15+e]>=0)continue;attendues++;const X=g[11+2*e],Y=g[12+2*e];if(trouver(2,X,Y,6).length!==1)dire("chaque bout de ferme maîtresse est une charge",`sorte ${g[1]}, bout en ${f(X)}, ${f(Y)} : ${trouver(2,X,Y,6).length}`)}
 for(let i=0;i<baies.length;i+=5){const [no,a,b]=baies.slice(i,i+3);if(b-a<=GRANDE+.01)continue;const w=murDe(no);if(!w.porteur)continue;const j=b-a>118.11?4.5:3;
  // Une ouverture qui ne tient pas avec ses poteaux n'est pas bâtie.
  if(!P.some(p=>p.mur===no&&linteau(p)&&p.s0<a+1&&p.s1>b-1))continue;
  for(const s of [a-j/2,b+j/2]){attendues++;const X=w.x+w.u[0]*s-w.u[1]*w.e/2,Y=w.y+w.u[1]*s+w.u[0]*w.e/2;const r=trouver(3,X,Y,.2,r=>r.de===no);if(r.length!==1)dire("chaque jambage d'une grande ouverture est une charge",`mur ${no}, ouverture de ${f(a)} à ${f(b)}`);else if(r[0].poteaux!==j/1.5)dire("poteaux du jambage",ici(r[0]))}}
 if(premieres.filter(q=>q.origine<4).length!==attendues)dire("aucune charge de trop",`${premieres.filter(q=>q.origine<4).length} pour ${attendues}`);
 for(const p of P)if(p.genre==="Colonne"&&p.mur>=PL&&!L.some(q=>q.origine===4&&Math.hypot(q.x-(p.bas[0]+p.haut[0])/2,q.y-(p.bas[1]+p.haut[1])/2)<.1))dire("chaque colonne d'office est une charge",`en ${f(p.bas[0])}, ${f(p.bas[1])}`);
 // Une poutre d'office ne sort pas de la maison : une poutrelle couchée au-dessus d'un mur n'en demande aucune. Sous un mur en 2 × 4, celle d'un
 // étage en retrait en dépasse d'un demi-pouce de chaque côté.
 for(const p of P)if(p.genre==="Poutre"&&p.mur>=PL&&p.mur<PL+o.niveaux){const q=de(p.mur-PL),jeu=.1+Math.max(0,(4.5-MUR)/2),bord=i=>{const l=q.filter((_,j)=>j%2===i);return[Math.min(...l)-jeu,Math.max(...l)+jeu]};if([0,1].some(i=>p.bas[i]<bord(i)[0]||p.haut[i]>bord(i)[1]))dire("une poutre d'office reste dans la maison",`plancher ${p.mur-PL}, de ${p.bas.slice(0,2).map(f)} à ${p.haut.slice(0,2).map(f)}`)}
 // ── Le chemin, d'un niveau au suivant ──
 const mordus=[];
 for(const l of parNo.values()){compter(ORIGINES[l[0].origine]);const fin=l.at(-1);compter("→ "+RECUS[fin.recu]+(fin.recu?"":`, ${ORIGINES[l[0].origine]}`));
  if(fin.origine<4&&[1,2].includes(fin.recu))dire("la charge va jusqu'au sol",ici(fin));
  for(const [i,q] of l.entries()){if(i&&![1,2].includes(l[i-1].recu))dire("rien ne suit ce qui arrête la charge",ici(q));if(i&&!(q.niveau===l[i-1].niveau||q.niveau===(l[i-1].niveau===0?3:l[i-1].niveau-1)&&l[i-1].niveau!==3))dire("un niveau à la fois",ici(q));
   if(q.planchers<0||q.planchers>o.niveaux-(q.niveau===3?0:q.niveau)||i&&q.planchers<l[i-1].planchers)dire("nombre de planchers",`${ici(q)} : ${q.planchers}`);
   // Ce qu'annonce l'enregistrement, à l'endroit dit : sous le plancher du dessus, ou au sol.
   // Sur un vide sanitaire, une charge s'arrête sous le plancher du rez-de-chaussée sans changer de niveau.
   const vide=!o.ss&&o.sorte>0&&q.niveau===0&&i===l.length-1&&(i?l[i-1].niveau===0:q.origine===0&&q.de>>8===0&&q.recu!==6);
   const u=sous(q.niveau),zt=vide?z(0)-EP_PL-o.prof:u<o.niveaux&&(u>0||o.ss)?z(u)-EP_PL-o.prof:z(q.niveau)+1.5+(q.niveau===0?o.poteau:q.niveau===1?o.p1??o.poteau:o.p2??o.poteau)+3;
   const a=(zz,genres)=>P.some(p=>genres.includes(p.genre)&&dans(p,[q.x,q.y,zz],-.02));
   if(q.recu===1){const w=murDe(q.par),[s,t]=place(w,q.x,q.y),D=P.filter(p=>p.mur===q.par&&(p.genre==="Poteau"||p.genre==="Huisserie")&&p.z0<1.6&&p.s1>s-q.poteaux*.75-1&&p.s0<s+q.poteaux*.75+1);
    if(w.v!==q.niveau||t<-.1||t>w.e+.1)dire("le mur qui reçoit est là",ici(q));
    if(q.origine<4&&!genes.has(q.par)&&(q.poteaux<1||D.length<q.poteaux))dire("la charge a ses poteaux",`${ici(q)} : ${q.poteaux} annoncés, ${D.length} debout`);
    for(let b=0;b<baies.length;b+=5)if(baies[b]===q.par&&s>baies[b+1]&&s<baies[b+2]&&P.some(p=>p.mur===q.par&&linteau(p)&&p.s0<baies[b+1]+1&&p.s1>baies[b+2]-1))dire("pas de poteau dans une ouverture",ici(q))}
   if(q.recu===6&&!malPlacees.has(q.de)&&!ouvertures(q.niveau,q.x,q.y,11).includes(q.par))dire("l'ouverture est là",ici(q));
   if(q.recu===2&&!a(z(q.niveau)+20,["Colonne","Poteau"]))dire("la colonne est là",ici(q));
   if(q.recu===3&&!P.some(p=>p.genre==="Poutre"&&p.bas[2]<zt&&p.haut[2]>zt-6&&q.x>p.bas[0]-3.1&&q.x<p.haut[0]+3.1&&q.y>p.bas[1]-3.1&&q.y<p.haut[1]+3.1))dire("la poutre est là",ici(q));
   if(q.recu===4&&!P.some(p=>(p.genre==="Fondation"||p.genre==="Dalle"&&!o.ss&&!o.sorte)&&q.x>p.bas[0]-2&&q.x<p.haut[0]+2&&q.y>p.bas[1]-2&&q.y<p.haut[1]+2))dire("le béton est là",ici(q));
   if(q.recu===5&&!P.some(p=>p.genre==="Dalle"&&Math.abs(p.haut[2]-z(q.niveau))<.01&&dans(p,[q.x,q.y,z(q.niveau)-1],-6)))dire("la dalle est là",ici(q));
   // Rien ne la reçoit : il ne doit vraiment rien y avoir.
   if(q.recu===0&&(o.ss||!o.sorte||q.niveau)){const v=P.find(p=>["Poteau","Huisserie","Poutre","Colonne","Linteau","Sabliere","Fondation"].includes(p.genre)&&!(q.origine===4&&p.genre==="Poutre"&&p.mur>=PL)&&dans(p,[q.x,q.y,zt-.5],-.02));if(v&&u<o.niveaux&&(u>0||o.ss))dire("rien, vraiment rien",`${ici(q)} mais ${v.genre} ${v.mur}`)}
   // Le plancher traversé, plein sous la charge.
   const traverse=i?q.niveau!==l[i-1].niveau||vide:q.origine===0&&(vide||q.niveau!==q.de>>8)||q.origine===4&&q.recu!==5&&l.length>1;
   if(traverse&&q.recu){const k=vide?0:u;
    // Là où la charge arrive, sans sortir du mur qui la reçoit : au-dessus du béton, le mur de bois n'en couvre qu'une partie.
    const plis=i?[]:P.filter(p=>p.mur===q.de&&p.genre!=="Poutre").map(p=>[(p.bas[0]+p.haut[0])/2,(p.bas[1]+p.haut[1])/2]).filter(c=>Math.hypot(c[0]-q.x,c[1]-q.y)<9),fut=plis.length?[0,1].map(j=>plis.reduce((s,c)=>s+c[j],0)/plis.length):null;let[X,Y]=i?[l[i-1].x,l[i-1].y]:fut??[q.x,q.y];
    const points=[[X,Y]];if(q.par>=0&&(q.recu===1||q.recu===4)){const w=murDe(q.par),[s,t]=place(w,X,Y),m=(Math.max(t-2,0)+Math.min(t+2,w.e))/2;points.push([w.x+w.u[0]*s-w.u[1]*m,w.y+w.u[1]*s+w.u[0]*m])}else if(q.recu!==4)points.push([q.x,q.y]);
    // Le bout d'une poutre sur un mur oblique y prend jusqu'à neuf poteaux.
    const R=Math.max(5.5,3.5+.75*l[0].poteaux),g=P.filter(p=>p.mur===PL+k&&["Bloc","Poutrelle","Chevetre","Rive"].includes(p.genre)&&p.bas[0]<X+R&&p.haut[0]>X-R&&p.bas[1]<Y+R&&p.haut[1]>Y-R),B=g.filter(p=>p.genre==="Bloc");
    const pleins=Math.max(...points.map(([X,Y])=>{let n=0;for(const dx of [-.8,0,.8])for(const dy of [-.8,0,.8])if(g.some(p=>dans({...p,d:p.d.map((v,j)=>v+Math.abs(p.n[j][2])*500)},[X+dx,Y+dy,p.bas[2]],-.06)))n++;return n}));
    compter("plancher traversé");if(!B.length&&pleins<9||pleins<6)dire("le plancher est plein sous la charge",`${ici(q)} : ${pleins} points sur 9, ${B.length} blocs`);mordus.push(...B)}}}
 // ── Les pièces ajoutées ──
 const B=P.filter(p=>p.genre==="Bloc");for(const p of B){const k=p.mur-PL;if(Math.abs(p.haut[2]-(z(k)-EP_PL))>.01||Math.abs(p.bas[2]-(z(k)-EP_PL-o.prof))>.01||Math.abs(p.longueur-o.prof)>.01||![4,6,8].includes(p.nominal)){dire("le bloc va du dessous au sous-plancher",`plancher ${k} : de ${f(p.bas[2])} à ${f(p.haut[2])}`);break}}
 if(new Set(mordus).size!==B.length)dire("aucun bloc sans charge",`${B.length} blocs, ${new Set(mordus).size} sous une charge`);
 x.c_metre(M.pp,m.n,0,0xffffffff,mt,180);const t=[...F(mt,256)];if(t[176]!==B.length||Math.abs(t[177]*12-B.reduce((s,p)=>s+p.longueur,0))>.5)dire("les blocs se comptent",`${t[176]} pour ${B.length}`);if(t.slice(180).some(v=>v))dire("c_metre reste dans sa place","");
 const garnis=new Set(L.filter(q=>q.recu===1).map(q=>q.par)),debout=P.filter(p=>p.genre==="Bloc"||p.genre==="Poteau"&&garnis.has(p.mur)),X=conflits(debout,P,5,.03).filter(([,p])=>!p.paire.some(q=>q.genre==="Pied"||q.genre==="Poutre"&&q.mur>=PL||malPlacees.has(q.mur)));
 if(X.length){const sans=maison({...h,cloisons:c.murs.map(q=>q[5]===2?[...q.slice(0,5),1,q[6]]:q).flat(),options}).P,deux=p=>p.paire.map(q=>q.mur).sort().join(),deja=new Set(conflits(sans,sans,5,.03).map(([,p])=>deux(p))),Y=X.filter(([,p])=>p.paire.some(q=>q.genre==="Bloc")||!deja.has(deux(p)));if(Y.length)dire("rien ne se traverse",`${Y.length} paires, dont ${Y[0][0]} en ${Y[0][1]}`)}
}
for(const [quoi,l] of Object.entries(fautes)){console.log(`ÉCHOUÉ  ${quoi} : ${l.length}`);for(const t of l.slice(0,4))console.log("        "+t)}
console.log(`${ratees?"ÉCHOUÉ":"réussi"}  ${total} charges dans ${maisons} maisons, ${ratees} défauts ; ${Object.entries(bilan).map(([k,v])=>`${k} ${v}`).join(", ")}`);
if(ratees||!total)process.exit(1);
