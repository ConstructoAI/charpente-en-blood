// Plusieurs escaliers par étage, donc plusieurs trémies par plancher.
//   node essais/moteur/plusieurs-escaliers.mjs [planchers] [maisons]
//   ORIGINE=autre.wasm node essais/moteur/plusieurs-escaliers.mjs     compare aussi, à l'octet près, les maisons d'un seul escalier par niveau
// Planchers de deux, trois et cinq trémies, éloignées, côte à côte ou bout à bout : rien ne se pénètre, chaque trémie est bordée de ses poutrelles
// jumelées là où il y a la place, chaque chevêtre s'accroche à quelque chose, l'entraxe tient partout, et l'ordre des escaliers ne change rien.
// Puis des maisons entières d'un à trois étages, avec et sans sous-sol : aucune pièce n'en traverse une autre, charpente et finition comprises.
import {M,OPT,ESC,MUR,escalier,solivage,maison,finition,charges,conflits,reunir} from "./etages.mjs";import {charger} from "./moteur.mjs";
const NP=+(process.argv[2]??6000),NM=+(process.argv[3]??90);
let g=11n;const R=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)R(7);
// Ce que la page fait corriger, deux trémies trop proches, se compte à part : là, des poutrelles ou des chevêtres manquent parfois.
const f=v=>+v.toFixed(2),fautes={},vus={},serres={},compter=(q,n=1)=>vus[q]=(vus[q]||0)+n,dire=(quoi,t)=>{const[,q]=/^trop proches : (.*)/.exec(quoi)||[];if(q)serres[q]=(serres[q]||0)+1;else(fautes[quoi]??=[]).push(t)};
const tourne=(t,sens)=>sens?[t.y0,t.y1,t.x0,t.x1]:[t.x0,t.x1,t.y0,t.y1],deca=(r,x,y)=>({x0:r.x0+x,y0:r.y0+y,x1:r.x1+x,y1:r.y1+y});
// Ce que deux rectangles ont de commun, dans chaque sens : négatif s'il y a un jeu entre eux.
const commun=(a,b)=>[Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)],croise=(a,b,e=.05)=>Math.min(...commun(a,b))>e;
// Deux escaliers se gênent : leurs volées ou leurs trémies se recouvrent. `propre` : ou il manque 7 po entre leurs trémies, ou 10 po devant une première
// marche ; la page dit l'un et l'autre.
const seGenent=(A,B,propre)=>croise(A.emprise,B.emprise,.01)||A.trous.some(t=>croise(t,B.emprise,.01)||B.trous.some(u=>propre?Math.min(...commun(t,u).map(v=>-v<7))===1:croise(t,u,.01)))||B.trous.some(u=>croise(u,A.emprise,.01))||
 propre&&[[A,B],[B,A]].some(([a,b])=>{const e={...a.emprise},[c,s]=[["x0",-1],["y0",-1],["x1",1],["y1",1]][a.p.sens];e[c]+=s*10;return croise(e,b.emprise,.01)});
const JEUX=[0,1.5,3,3.5,4.5,5.5,6.5,8,9.5,11,13,15,20];
/** Place `n` escaliers dans un rectangle de `a` sur `b` : le premier au hasard ; les autres contre un voisin, à un jeu tiré de la liste, ou n'importe où.
    `bord` : ce que les murs prennent. Ni les volées ni les trémies ne se recouvrent. `serre` : sur dix, combien se collent à un voisin. `propre` : rien que la
    page ferait corriger. */
function placer(n,a,b,bord,o,niv,serre,propre=false){const l=[];
 for(let t=0;t<400&&l.length<n;t++){const v=l.length&&R(10)<serre?l[R(l.length)]:null,
   p=v&&R(2)?{...v.p,sens:R(3)?v.p.sens:R(4),gauche:R(2)}:{sens:R(4),forme:R(3),gauche:R(2),large:34+R(9),giron:10+.25*R(6),avant:R(4)?0:R(12),jour:2*R(3)},E=escalier(ESC({...p,niv,x:0,y:0}),o),q=E.emprise,T=E.trous;
  let x,y;if(v){const axe=R(2),apres=R(2),jeu=JEUX[R(JEUX.length)],u=v.trous[R(v.trous.length)],w=T[R(T.length)],c=axe?["y0","y1"]:["x0","x1"],d=axe?["x0","x1"]:["y0","y1"];
    // Collé selon un axe ; selon l'autre, aligné une fois sur deux, sinon un peu décalé.
    const s=apres?u[c[1]]+jeu-w[c[0]]:u[c[0]]-jeu-w[c[1]],z=u[d[0]]-w[d[0]]+(R(2)?0:(R(2)?1:-1)*[.5,1.5,3,4,6,9,20,48][R(8)]);[x,y]=axe?[z,s]:[s,z]}
   else{x=bord-q.x0+R(Math.max(1,Math.floor((a-2*bord-(q.x1-q.x0))*4)))/4;y=bord-q.y0+R(Math.max(1,Math.floor((b-2*bord-(q.y1-q.y0))*4)))/4}
  const e=deca(q,x,y),tr=T.map(t=>deca(t,x,y));if(e.x0<bord||e.y0<bord||e.x1>a-bord||e.y1>b-bord)continue;
  if(l.some(r=>seGenent({p,emprise:e,trous:tr},r,propre)))continue;
  l.push({p,x,y,emprise:e,trous:tr,no:l.length})}
 return l}
// À un autre niveau, la hauteur à franchir change, et la longueur avec elle : les escaliers d'une cage continue s'y recouvrent-ils ?
function libres(l,niv,o,a,b,bord){const L=l.map(s=>escalier(ESC({...s.p,niv,x:s.x,y:s.y}),o));return L.every((E,i)=>E.emprise.x0>=bord-.01&&E.emprise.y0>=bord-.01&&E.emprise.x1<=a-bord+.01&&E.emprise.y1<=b-bord+.01&&!L.slice(i+1).some((F,j)=>seGenent({...E,p:l[i].p},{...F,p:l[i+1+j].p},true)))}
const nombres=(l,niv)=>l.flatMap(s=>ESC({...s.p,niv,x:s.x,y:s.y}));

// ── Des planchers ──
for(let k=0;k<NP;k++){
 const a=24*(20+R(20)),b=24*(16+R(12)),sens=R(2),sorte=1+R(2),ep=[12,16,19.2,24][R(4)],o=OPT({prof:[9.5,11.875,14,16][R(4)],ep,portee:[144,192,240,288][R(4)],etages:sorte,niveaux:2,s1:sens,poteau:R(2)?104.625:92.625}),n=+process.env.COMBIEN||[2,2,2,3,3,5][R(6)],l=placer(n,a,b,MUR,o,0,7);
 if(l.length<Math.min(2,n))continue;compter("planchers");compter("trémies",l.reduce((s,e)=>s+e.trous.length,0));
 const contour=[0,0,a,0,a,b,0,b],mur=R(3)?[]:sens?[MUR,24*Math.round(b/48),a-MUR,24*Math.round(b/48),5.5,1,0]:[24*Math.round(a/48),MUR,24*Math.round(a/48),b-MUR,5.5,1,0];
 // Un mur porteur ne traverse pas un escalier : il serait alors percé, ce que la page signale.
 const cl=mur.length&&l.some(e=>croise(e.emprise,{x0:Math.min(mur[0],mur[2])-3,x1:Math.max(mur[0],mur[2])+3,y0:Math.min(mur[1],mur[3])-3,y1:Math.max(mur[1],mur[3])+3}))?[]:mur;
 const S=solivage(contour,cl,nombres(l,0),o,1),demi=sorte===1?1.75:1.25,w=2*demi,T=l.flatMap(e=>e.trous.map(t=>({v:tourne(t,sens),de:e.no}))),proche=T.some(({v:t,de},i)=>T.slice(i+1).some(({v:q,de:d})=>d!==de&&Math.max(q[0]-t[1],t[0]-q[1])<7-.05&&Math.max(q[2]-t[3],t[2]-q[3])<2*w-.05)),H=S.chevetres.map(([x0,y0,x1,y1])=>tourne({x0,y0,x1,y1},sens)),P=S.poutrelles,long=sens?b:a,large=sens?a:b;
 const cas=`cas ${k} (${a} × ${b}, sens ${sens}, sorte ${sorte}, aux ${ep}, portée ${o[6]}${cl.length?", mur porteur":""}) trémies ${T.map(t=>t.de+":"+t.v.map(f).join("/")).join("  ")}`;
 compter(proche?"planchers aux trémies trop proches":"planchers à bâtir");
 // Rien à la même place : poutrelles, chevêtres, trémies.
 for(let i=0;i<P.length;i++){const p=P[i];
  for(let j=i+1;j<P.length;j++){const r=P[j];if(Math.abs(p[0]-r[0])<w-.03&&Math.min(p[2],r[2])-Math.max(p[1],r[1])>=.1){dire("deux poutrelles à la même place",`${p.map(f)} × ${r.map(f)} | ${cas}`);break}}
  for(const c of H)if(Math.min(p[2],c[1])-Math.max(p[1],c[0])>.1&&Math.min(p[0]+demi,c[3])-Math.max(p[0]-demi,c[2])>.06)dire(proche?"trop proches : une poutrelle dans un chevêtre":"une poutrelle dans un chevêtre",`${p.map(f)} × ${c.map(f)} | ${cas}`);
  for(const{v:t}of T)if(Math.min(p[2],t[1])-Math.max(p[1],t[0])>.1&&Math.min(p[0]+demi,t[3])-Math.max(p[0]-demi,t[2])>.06)dire(proche?"trop proches : une poutrelle dans une trémie":"une poutrelle dans une trémie",`${p.map(f)} × ${t.map(f)} | ${cas}`)}
 H.forEach((c,i)=>{H.forEach((d,j)=>{if(j>i&&Math.min(c[1],d[1])-Math.max(c[0],d[0])>.06&&Math.min(c[3],d[3])-Math.max(c[2],d[2])>.06)dire(proche?"trop proches : deux chevêtres à la même place":"deux chevêtres à la même place",`${c.map(f)} × ${d.map(f)} | ${cas}`)});for(const{v:t}of T)if(Math.min(c[1],t[1])-Math.max(c[0],t[0])>.06&&Math.min(c[3],t[3])-Math.max(c[2],t[2])>.06)dire("un chevêtre dans une trémie",`${c.map(f)} × ${t.map(f)} | ${cas}`)});
 // De chaque côté d'une trémie, au droit de chaque point de sa longueur : deux poutrelles où il y a la place, une là où il n'y en a que pour une.
 for(const{v:t}of T)for(const[bord,s]of[[t[2],-1],[t[3],1]]){let manque=0,total=0;
  for(let u=t[0]+10;u<t[1]-10;u+=6){
   // La place libre : jusqu'à la solive de rive du mur, à la trémie ou au chevêtre voisin.
   // Une trémie de la même travée compte aussi, plus loin le long des poutrelles : les jumelées des deux vont d'un appui à l'autre.
   let place=s<0?bord-MUR:large-MUR-bord;for(const[q,loin]of[...T.map(t=>[t.v,long]),...H.map(c=>[c,.5])])if(u>q[0]-loin&&u<q[1]+loin&&(s<0?q[3]<bord+.5&&q[3]>bord-place:q[2]>bord-.5&&q[2]<bord+place))place=Math.min(place,Math.max(0,s<0?bord-q[3]:q[2]-bord));
   // Une autre trémie du même côté, un peu en avant de celle-ci, lui prête ses jumelées : la place se compte depuis elle.
   place-=Math.max(0,...T.map(({v:q})=>s<0?bord-q[2]:q[3]-bord).filter(a=>a<w));
   const voulu=place>=2*w+.05?2:place>=w+.02?1:0;if(!voulu)continue;const n=P.filter(p=>u>p[1]-.2&&u<p[2]+.2&&(p[0]-bord)*s>demi-.1&&(p[0]-bord)*s<demi+Math.max(2*w,3)+w+.2).length;total++;if(n<voulu)manque++}
  compter("côtés de trémie");if(manque>total*.1+.5)dire(proche?"trop proches : un côté de trémie sans ses poutrelles jumelées":"un côté de trémie sans ses poutrelles jumelées",`bord ${f(bord)} côté ${s}, ${manque} points sur ${total} | ${cas}`)}
 // Un chevêtre finit contre une poutrelle, un autre chevêtre ou un mur ; ailleurs, il ne tient à rien. Deux trémies trop proches ne le permettent pas. Le
 // long d'une ligne d'appui, à moins de 4 po d'elle, c'est elle qui porte le chevêtre : les jumelées s'y arrêtent, avec un seul escalier aussi.
 for(const c of H)for(const[bout,s]of[[c[2],-1],[c[3],1]]){if(s<0?bout<MUR+w+1:bout>large-MUR-w-1)continue;
  const m=(c[0]+c[1])/2,tient=P.some(p=>p[1]<m+4&&p[2]>m-4&&Math.abs((p[0]-bout)*s-demi)<.12)||H.some(d=>d!==c&&Math.min(c[1],d[1])-Math.max(c[0],d[0])>1&&Math.abs((s<0?d[3]:d[2])-bout)<.12);compter("bouts de chevêtre");
  // Au coin des deux trémies d'un même escalier en L ou en U, le chevêtre finit contre le bord de l'autre : c'est elle qui le porte.
  const coin=T.some(({v:t,de},i)=>T.some((q,j)=>j!==i&&q.de===de)&&(Math.abs(t[2]-bout)<w+.1||Math.abs(t[3]-bout)<w+.1)&&c[0]<t[1]+.1&&c[1]>t[0]-.1);
  if(!tient&&!coin)dire(proche?"trop proches : un chevêtre qui ne s'accroche à rien":"un chevêtre qui ne s'accroche à rien",`${c.map(f)} bout ${f(bout)} | ${cas}`)}
 // L'entraxe, hors des trémies et de leurs chevêtres.
 let suite=0;for(let u=3;u<long-2;u+=4){const L=[0,...P.filter(p=>u>p[1]-.1&&u<p[2]+.1).map(p=>p[0]).sort((p,q)=>p-q),large],i=L.findIndex((p,i)=>i&&p-L[i-1]>ep+.02&&!T.some(({v:t})=>u>t[0]-3.6&&u<t[1]+3.6&&p>t[2]-.1&&L[i-1]<t[3]+.1));suite=i<0?0:suite+1;
  if(suite===4){dire(proche?"trop proches : l'entraxe dépassé":"l'entraxe dépassé",`${f(L[i]-L[i-1])} jusqu'à ${u}, entre ${f(L[i-1])} et ${f(L[i])} | ${cas}`);break}}
 // L'ordre des escaliers ne change rien.
 const A=solivage(contour,cl,nombres([...l].reverse(),0),o,1),clef=S=>[...S.poutrelles,...S.chevetres].map(v=>v.map(x=>x.toFixed(2)).join()).sort().join(" ");if(clef(A)!==clef(S))dire(proche?"trop proches : l'ordre des escaliers change le plancher":"l'ordre des escaliers change le plancher",cas)}

// ── Des maisons ──
const pc=M.al(2000*40);
for(let k=0;k<NM;k++){
 const ss=R(2),niveaux=ss?1+R(3):2+R(2),sens=[R(2),R(2),R(2)],a=24*(20+R(16)),b=24*(16+R(10)),sorte=1+R(2),o=OPT({niveaux,ss,sorte:ss||R(2)?sorte:0,etages:sorte,prof:[9.5,11.875,14,16][R(4)],ep:[12,16,19.2,24][R(4)],portee:[168,216,264][R(3)],s0:sens[0],s1:sens[1],s2:sens[2],epb:8}),n=[2,3,5][k%3],etages=[...(ss?[3]:[]),...Array(niveaux).keys()],departs=etages.slice(0,-1);
 // Des cages continues : la même place à chaque étage, ce que la page propose ; une fois sur trois, chaque étage a les siennes.
 const memes=R(3),esc=[],par=[];let base=null;for(const q of departs){const l=base&&memes?base:placer(n,a,b,ss?10:MUR,o,q,5,true);base||=l;if(l.length<2||!libres(l,q,o,a,b,ss?10:MUR))break;par.push(l.map(s=>nombres([s],q)));esc.push(...nombres(l,q))}if(par.length<departs.length)continue;
 compter("maisons");compter("escaliers",esc.length/11);
 const h={contour:[0,0,a,0,a,b,0,b],escaliers:esc,options:o},m=maison(h);h.pignons=m.pignons;const cas=`maison ${k} (${a} × ${b}, ${niveaux} étage${niveaux>1?"s":""}${ss?" et sous-sol":""}, ${n} escaliers, sens ${sens.join("")}, sorte ${sorte}, aux ${o[5]}) : ${Array.from({length:esc.length/11},(_,i)=>esc.slice(i*11,i*11+6).map(f).join("/")).join("  ")}`;
 const E=m.P.filter(q=>q.mur>=0xffff0100&&q.mur<0xffff0200),F=m.P.filter(q=>q.mur>=0xffff0000&&q.mur<0xffff0004),charpente=m.P.filter(q=>q.genre!=="Pied"),de=(p,...l)=>p.paire.some(q=>l.includes(q.genre)),mord=([p,q])=>Math.min(...[0,1,2].map(i=>Math.min(p.haut[i],q.haut[i])-Math.max(p.bas[i],q.bas[i])));
 if(E.length<esc.length/11*20)dire("il manque des escaliers",`${E.length} pièces | ${cas}`);
 // Ce qui arrive aussi avec un seul escalier par niveau est une limite d'avant : une poutre d'office logée dans le béton, qui mord de 1 po dans la lisse
 // d'assise, une de ses colonnes au milieu d'un escalier (la page le dit), une rampe contre la marche d'un étage décalé.
 // Deux chocs sont le même quand la même place est prise deux fois : une poutre coupée ailleurs par une autre trémie n'a plus la même longueur.
 const cle=([p,q])=>[p.genre,q.genre].sort().join()+[0,1,2].map(i=>[Math.max(p.bas[i],q.bas[i]),Math.min(p.haut[i],q.haut[i])].map(v=>v.toFixed(1)).join("…")).join(),
  seules=refaire=>{const r=new Set;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const h1={...h,escaliers:par.flatMap((l,q)=>l[q%2?j:i]||[])};delete h1.pignons;for(const[,c]of refaire(h1))r.add(cle(c.paire))}return r},escalier_=q=>q.mur>=0xffff0100&&q.mur<0xffff0200,appui=q=>q.mur>=0xffff0000&&q.mur<0xffff0004;
 let c=conflits([...E,...F],charpente,5,.03).filter(([,p])=>!(de(p,"Assise")&&de(p,"Poutre"))&&!(de(p,"Colonne")&&p.paire.some(escalier_)));
 if(c.length){const r=seules(h1=>{const P=maison(h1).P;return conflits([...P.filter(escalier_),...P.filter(appui)],P.filter(q=>q.genre!=="Pied"),5,.03)});c=c.filter(([,q])=>!r.has(cle(q.paire)))}
 // Deux poutres d'office parallèles, à moins de 4 1/2 po l'une de l'autre : des poutrelles coupées entre deux cages n'atteignent pas la ligne des autres. La
 // ligne d'appui est à confirmer de toute façon ; on les compte à part.
 const cote=c.filter(([,q])=>q.paire.every(r=>r.genre==="Poutre")&&mord(q.paire)<1);if(cote.length){serres["deux poutres d'office côte à côte"]=(serres["deux poutres d'office côte à côte"]||0)+1;c=c.filter(q=>!cote.includes(q))}
 if(c.length)dire("deux pièces au même endroit",`${c.length} : ${c[0][0]} en ${c[0][1]} | ${cas}`);
 // Aucune charge d'une poutre d'office ne reste en l'air au sous-sol, aucune colonne ne tombe dans une trémie.
 const L=charges(h,pc,2000);for(const q of L)if(q.origine===4&&q.niveau===3&&![1,2,3,4,5].includes(q.recu))dire("une charge perdue au sous-sol",`${f(q.x)},${f(q.y)} : ${q.recu} | ${cas}`);
 for(let i=0;i<esc.length;i+=11){const t=escalier(esc.slice(i,i+11),o).trous;for(const q of m.P)if(q.genre==="Colonne"&&q.mur===0xffff0000+(esc[i]===3?0:esc[i]+1)){const x=(q.bas[0]+q.haut[0])/2,y=(q.bas[1]+q.haut[1])/2;if(t.some(t=>x>t.x0+.1&&x<t.x1-.1&&y>t.y0+.1&&y<t.y1-.1))dire("une colonne dans une trémie",`${f(x)},${f(y)} | ${cas}`)}}
 // La finition : ni garde-corps ni gypse dans un autre escalier.
 if(k%3===0){const G=finition(h,m.n).filter(q=>q.genre==="Rampe"||q.genre==="Parquet"),r_=(G,E)=>conflits(G.filter(q=>q.genre==="Rampe"),E,4,.05).filter(([,p])=>mord(p.paire)>.6);let r=r_(G,E);compter("finitions");
  if(r.length){const s=seules(h1=>{const m=maison(h1);h1.pignons=m.pignons;return r_(finition(h1,m.n),m.P.filter(escalier_))});r=r.filter(([,q])=>!s.has(cle(q.paire)))}
  if(r.length)dire("un garde-corps traverse un escalier",`${r.length} : ${r[0][0]} en ${r[0][1]} | ${cas}`)}}

// ── Un seul escalier par niveau : le même moteur qu'avant ──
if(process.env.ORIGINE){const A=charger(process.env.ORIGINE),pa=A.al(400),pb=M.al(400);let ecarts=0;const N=400;
 for(let k=0;k<N;k++){const ss=R(2),niveaux=ss?1+R(3):2+R(2),a=24*(14+R(14)),b=24*(12+R(10)),L=R(3)===0,contour=L?[0,0,a,0,a,b-72,a-120,b-72,a-120,b,0,b]:[0,0,a,0,a,b,0,b],o=OPT({niveaux,ss,sorte:R(3),etages:1+R(2),prof:[9.5,11.875,14,16][R(4)],ep:[12,16,19.2,24][R(4)],portee:120+24*R(7),s0:R(2),s1:R(2),s2:R(2)}),etages=[...(ss?[3]:[]),...Array(niveaux).keys()],esc=etages.slice(0,-1).flatMap(q=>ESC({niv:q,x:20+R(a-60),y:20+R(b-60),sens:R(4),forme:R(3),gauche:R(2),large:34+R(9),giron:10+.25*R(6),avant:R(12),jour:2*R(3)})),cl=R(2)?[MUR,b/2,a-130,b/2,5.5,1,0]:[];
  const lancer=(Z,i)=>{const P=[Z.mettre(0,contour),Z.mettre(1,Array(contour.length/2).fill(0),true),Z.mettre(2,[]),Z.mettre(3,cl),Z.mettre(5,esc),Z.mettre(4,o)].flat();new Uint8Array(Z.x.memory.buffer,Z.pp,Z.T[0]*Z.CP).fill(0);const n=Z.x.c_batir(...P,Z.pp,Z.CP,i,90),c=P.slice(0,4),f=Z.x.c_finir(Z.pp,n,...P.slice(0,6),...Z.mettre(6,[],true),...P.slice(10,12),...Z.mettre(7,[],true),Z.pp+n*Z.T[0],Z.CP-n,...P.slice(6,10));return Buffer.from(Z.x.memory.buffer,Z.pp,(n+f)*Z.T[0])};
  const u=Buffer.from(lancer(A,pa)),v=lancer(M,pb);if(!u.equals(v)){ecarts++;if(ecarts<4)dire("un seul escalier : les pièces changent",`cas ${k}, ${u.length/A.T[0]} et ${v.length/M.T[0]} pièces`)}}
 compter("maisons comparées à l'origine",N)}

let rates=0;for(const[quoi,l]of Object.entries(fautes)){rates+=l.length;console.log(`ÉCHOUÉ  ${quoi} : ${l.length}`);for(const t of l.slice(0,+process.env.VOIR||2))console.log("        "+t.slice(0,900))}
if(Object.keys(serres).length)console.log(`à part, trémies que la page fait éloigner et appuis à confirmer : ${Object.entries(serres).map(([k,v])=>`${k} ${v}`).join(", ")}`);
console.log(`${rates?"ÉCHOUÉ":"réussi"}  plusieurs escaliers : ${Object.entries(vus).map(([k,v])=>`${k} ${v}`).join(", ")} ; ${rates} défauts`);
process.exit(rates?1:0);
