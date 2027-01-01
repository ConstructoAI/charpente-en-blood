// Des terrasses et des galeries au hasard, une à trois par maison, sur des maisons de toutes formes, murs obliques compris.
// node essais/moteur/terrasse.mjs [nombre de maisons] [première]
// Pour chacune : aucune pièce n'en traverse une autre, hors des planches entaillées autour des poteaux du garde-corps ; toute pièce en touche
// une autre, jusqu'au terrain ou à la maison ; toute solive a deux appuis, à la portée permise ; toute poutre aussi, à l'écart permis ; un
// garde-corps ferme chaque bord libre, sans jour de plus de 100 mm ; les marches sont égales ; seuls les pieux, les piliers et la dalle du pied
// entrent dans le terrain ; c_terrasses, c_bois et c_achat_bois disent la même chose que les pièces ; la maison, elle, reste la même à l'octet
// près, et une fois finie elle n'y plante ni perron ni allée. Puis des nombres absurdes : rien ne se bâtit, ou une terrasse de dimensions
// possibles, et le moteur ne s'arrête pas.
import {M,OPT,maison,finition,sommets} from "./etages.mjs";import {recouvrements} from "./hauteurs.mjs";import {auHasard,batir} from "./niveaux.mjs";import {simple} from "./toit-simple.mjs";import {maisonDe} from "./fermes.mjs";import {meublee} from "./interieur.mjs";import {pathToFileURL} from "node:url";
const{x,mettre,F,U,al}=M,so=al(400000),PREMIER=0xffff0300;
export const SIGNES={donnees:1,depasse:2,tropBas:4,sansDebord:8,longDebord:16,lambourde:32,maison:64,toit:128,voisine:256,baie:512,dessous:1024,sansPorte:2048,sansGarde:4096,gardeBas:8192,escalier:16384,marches:32768,giron:65536,volee:131072,etroit:262144,poutre:524288};
// Les vingt-cinq nombres d'une terrasse dans `options`.
export const TER=(i,o={})=>{const d={mur:0,a:60,large:192,prof:120,bas:1.5,hs:7.25,ep:16,portee:120,pf:12,hp:9.25,plis:2,ecart:96,appui:0,seule:0,garde:42,esc:1,place:60,lesc:42,giron:0,n:0,...o},v=[d.mur,d.a,d.large,d.prof,d.bas,d.hs,d.ep,d.portee,d.pf,d.hp,d.plis,d.ecart,d.appui,d.seule,d.garde,d.esc,d.place,d.lesc,d.giron,d.n];
 return[0,1,2,3,4].flatMap(r=>[131072+16*i+r,...v.slice(r*4,r*4+4)])};
// Ce que `c_terrasses` rend, mis en clair. `E` : les éléments, par sorte.
const NOMS=["rang","longueur","signes","batie","mur","ox","oy","ux","uy","a","b","prof","dessus","sol","haut","bas","zb","hauteur","mode","aire","simples","doubles","rangs","jeu","refendue","refendus","planches","appuis","garde","barreaux","jour","poteaux","portee","ecart","debord","attache","pilier","seule"];
export function terrassesDe({contour,pignons,options,baies=[]}){const k=x.c_terrasses(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),so,100000,...mettre(2,baies)),v=F(so,Math.min(k,100000)),r=[];
 for(let i=0;i<k;){const t=[...v.slice(i,i+72)],q=Object.fromEntries(NOMS.map((n,j)=>[n,t[j]])),E={};for(let j=i+72;j<i+t[1];j+=14)(E[v[j]]??=[]).push([...v.slice(j,j+14)]);
  const[cote,place,large,n,r0,g,prof,limons,marches,limon,avance,garde,rampe]=t.slice(51,64);r.push({...q,coins:t.slice(40,48),utile:t.slice(48,50),hgarde:t[50],esc:cote?{cote,place,large,n,r:r0,g,prof,limons,marches,limon,avance,garde,rampe,coins:t.slice(64,72)}:null,E});if(!(t[1]>=72))throw new Error("longueur "+t[1]);i+=t[1]}
 return r}
// Les contours des trois niveaux hors sol, tels que le moteur les lit : sans contour propre, celui du rez-de-chaussée.
export const contoursDe=(contour,o)=>{const n=o.slice(20,24);let d=0;const r=[];for(let k=0;k<3;k++)if(k===0){const s=n[0]||contour.length/2-(n[1]+n[2]+n[3]+(o[25]||0));r[0]=contour.slice(0,s*2);d=s}else if(n[k]){r[k]=contour.slice(d*2,(d+n[k])*2);d+=n[k]}else r[k]=r[0];return r};
const long=(c,i)=>{const n=c.length/2,j=(i+1)%n;return Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1])};
// Une demande raisonnable, contre un mur tiré au hasard : elle peut le dépasser, le couvrir, ou se tenir au milieu.
export function demande(H,murs){const[mur,L]=murs[H(murs.length)],c=H(6),hs=[5.5,7.25,7.25,9.25,11.25][H(5)],large=c===0?L:c===1?L+24*(1+H(4)):Math.max(24,Math.min(24*(2+H(14))+[0,0,6.5][H(3)],c===5?1e9:Math.max(L,24))),a=c===0?0:c===1?-12*H(5):c===2?0:c===3?L-large:Math.round(Math.max(0,L-large)*H(11)/10*4)/4;
 const prof=24*(2+H(7))+[0,0,7.25][H(3)],esc=[0,1,1,2,3][H(5)],lesc=36+6*H(6),bord=esc===1?large:prof;
 return{mur,a,large,prof,bas:[1.5,1.5,1.5,0,7.5,3.25,-.5][H(7)],hs,ep:[12,16,16,24][H(4)],portee:60+12*H(9),pf:[0,0,0,8,12,16,24][H(7)],hp:[7.25,9.25,11.25][H(3)],plis:2+H(2),ecart:48+12*H(8),appui:H(2),seule:H(3)?0:1,garde:[0,36,42,42][H(4)],esc,place:esc?Math.round((esc===1?0:5.5)+(bord-lesc-(esc===1?0:5.5))*H(9)/8*4)/4:0,lesc,giron:[0,0,10.5,11.25,12.5][H(5)],n:H(6)?0:1+H(9)}}

const TOUCHE=.45,PRES=.02;
// Une pièce de bois ou un appui, dans le repère de sa terrasse : le long du mur, vers le dehors, puis en hauteur.
const placer=(q,t)=>{const S=sommets(q).map(p=>[(p[0]-t.ox)*t.ux+(p[1]-t.oy)*t.uy,(p[0]-t.ox)*t.uy-(p[1]-t.oy)*t.ux,p[2]]),b=f=>[0,1,2].map(i=>f(...S.map(p=>p[i]))),lo=b(Math.min),hi=b(Math.max);return{q,g:q.genre,S,s0:lo[0],s1:hi[0],d0:lo[1],d1:hi[1],z0:lo[2],z1:hi[2],m:(lo[0]+hi[0])/2,n:(lo[1]+hi[1])/2}};
const faces=q=>q.n.flatMap((n,i)=>q.d[i]<9e5?[[...n,q.d[i]]]:[]),coins=new WeakMap,coinsDe=q=>{let c=coins.get(q);if(!c)coins.set(q,c=sommets(q));return c};
// Deux solides convexes se touchent si aucune face de l'un ne les sépare de plus de `e`.
const touche=(a,b,e)=>{for(let k=0;k<3;k++)if(Math.max(a.bas[k],b.bas[k])-Math.min(a.haut[k],b.haut[k])>e)return false;for(const[p,q]of[[a,b],[b,a]])for(const[u,v,w,d]of faces(p))if(Math.min(...coinsDe(q).map(c=>u*c[0]+v*c[1]+w*c[2]-d))>e)return false;return true};
const egal=(a,b,e=.02)=>Math.abs(a-b)<=e,pos=(a,b)=>Math.min(a[1],b[1])-Math.max(a[0],b[0]);

// Tout ce qui doit tenir pour une terrasse bâtie. `T` : ses pièces ; `pres` : les pièces de la maison autour d'elle ; rend la liste des fautes.
export function verifier(t,T,pres){const fautes=[],dire=(...m)=>{if(fautes.length<6)fautes.push(m.map(v=>typeof v==="number"?+v.toFixed(3):v).join(" "))},B=T.map(q=>placer(q,t)),de=g=>B.filter(b=>b.g===g),S=SIGNES,signe=k=>(t.signes&S[k])!==0;
 const solives=de("SoliveTerrasse"),poutres=de("PoutreTerrasse"),poteaux=de("PoteauTerrasse"),lambourdes=de("Lambourde"),appuis=[...de("Pilier"),...de("Pieu").filter(b=>!b.q.nominal)],ep=Math.max(...poutres.map(b=>b.d1))-0;
 // Les lignes de poutre : les plis qui se touchent.
 const lignes=[];for(const b of[...poutres].sort((p,q)=>p.d0-q.d0)){const l=lignes.find(l=>b.d0<l.d1+PRES&&b.d1>l.d0-PRES&&pos([l.s0,l.s1],[b.s0,b.s1])>-.5);if(l){l.d0=Math.min(l.d0,b.d0);l.d1=Math.max(l.d1,b.d1);l.s0=Math.min(l.s0,b.s0);l.s1=Math.max(l.s1,b.s1);l.plis.push(b)}else lignes.push({d0:b.d0,d1:b.d1,s0:b.s0,s1:b.s1,z0:b.z0,z1:b.z1,plis:[b]})}
 // 1. Chaque solive : ses appuis, d'un axe à l'autre ; la face de la lambourde compte pour le premier.
 let portee=0;for(const b of solives){const a=[];for(const l of lambourdes)if(egal(l.d1,b.d0)&&l.s0<=b.s0+PRES&&l.s1>=b.s1-PRES&&pos([l.z0,l.z1],[b.z0,b.z1])>3)a.push(b.d0);
   for(const l of lignes){if(l.s0>b.s0+PRES||l.s1<b.s1-PRES)continue;const axe=(l.d0+l.d1)/2;if(egal(l.z1,b.z0)&&pos([l.d0,l.d1],[b.d0,b.d1])>1.4)a.push(axe);else if(pos([l.z0,l.z1],[b.z0,b.z1])>3&&(egal(l.d1,b.d0)||egal(l.d0,b.d1)))a.push(axe)}
   a.sort((p,q)=>p-q);if(a.length<2){dire("solive sur",a.length,"appui, à",b.m);continue}for(let i=1;i<a.length;i++)portee=Math.max(portee,a[i]-a[i-1]);if(a[0]-b.d0>12)dire("solive en l'air côté maison",a[0]-b.d0)}
 if(!egal(portee,t.portee))dire("plus grande portée",portee,"annoncée",t.portee);if(portee>t.v.portee+PRES)dire("portée",portee,"permise",t.v.portee);
 // L'entraxe, d'une solive à l'autre.
 const axes=[...new Set(solives.map(b=>Math.round(b.m*16)/16))].sort((p,q)=>p-q);for(let i=1;i<axes.length;i++)if(axes[i]-axes[i-1]>t.v.ep+1.6)dire("solives à",axes[i]-axes[i-1],"pour",t.v.ep);
 // 2. Chaque poutre : ses appuis le long d'elle, sous ses deux bouts.
 let ecart=0;for(const l of lignes){const P=(poteaux.length?poteaux:de("Pilier").concat(de("Pieu").filter(b=>!b.q.nominal))).filter(b=>egal(b.z1,l.z0)&&pos([b.d0,b.d1],[l.d0,l.d1])>Math.min(1.4,l.d1-l.d0-.1)&&pos([b.s0,b.s1],[l.s0,l.s1])>1).map(b=>b.m).sort((p,q)=>p-q);
   if(P.length<2){dire("poutre sur",P.length,"appui, de",l.s0,"à",l.s1);continue}for(let i=1;i<P.length;i++)ecart=Math.max(ecart,P[i]-P[i-1]);if(P[0]-l.s0>5.3||l.s1-P.at(-1)>5.3)dire("bout de poutre en l'air",P[0]-l.s0,l.s1-P.at(-1));
   for(const b of l.plis)for(const e of[b.s0,b.s1])if(!egal(e,l.s0)&&!egal(e,l.s1)&&!P.some(p=>egal(p,e)))dire("joint de poutre hors d'un appui, à",e);const plis=[...l.plis].sort((p,q)=>p.d0-q.d0).filter((b,i,a)=>!i||b.d0-a[i-1].d0>.1).length;if(plis!==t.v.plis)dire("plis",plis)}
 if(!egal(ecart,t.ecart))dire("plus grand écart",ecart,"annoncé",t.ecart);if(ecart>t.v.ecart+PRES)dire("écart",ecart,"permis",t.v.ecart);
 for(const b of poteaux){if(b.z1-b.z0<7.9||!egal(b.z0,t.sol+6)||!appuis.some(a=>egal(a.m,b.m)&&egal(a.n,b.n)&&b.z0-a.z1<.3))dire("poteau mal posé",b.z0-t.sol,b.z1-b.z0)}
 if(appuis.length!==t.appuis||poteaux.length&&poteaux.length!==t.appuis)dire("appuis",appuis.length,poteaux.length,t.appuis);
 // 3. Le platelage : des rangs à jeu régulier, chaque joint au milieu d'une solive, d'un bord à l'autre.
 const planches=de("Platelage"),rangs=new Map;for(const b of planches){const k=Math.round(b.d0*16);if(!rangs.has(k))rangs.set(k,[]);rangs.get(k).push(b)}const R=[...rangs.values()].map(l=>l.sort((p,q)=>p.s0-q.s0)).sort((p,q)=>p[0].d0-q[0].d0);
 if(R.length!==t.rangs||planches.length!==t.planches)dire("rangs",R.length,t.rangs,"planches",planches.length,t.planches);if(!egal(R[0][0].d0,2)||R.at(-1)[0].d1<t.prof-.01||R.at(-1)[0].d1>t.prof+1.01)dire("planches de",R[0][0].d0,"à",R.at(-1)[0].d1,"pour",t.prof);
 R.forEach((l,i)=>{if(i){const j=l[0].d0-R[i-1][0].d1;if(j<.124||j>.251)dire("jeu entre planches",j)}if(l[0].d1-l[0].d0<1.9)dire("languette de",l[0].d1-l[0].d0);if(!egal(l[0].s0,R[0][0].s0)||!egal(l.at(-1).s1,R[0].at(-1).s1)||l[0].s0>t.a+.01||l[0].s0<t.a-1.01||l.at(-1).s1<t.b-.01||l.at(-1).s1>t.b+1.01)dire("rang de",l[0].s0,"à",l.at(-1).s1);
   for(let j=1;j<l.length;j++){const s=l[j].s0;if(!egal(s,l[j-1].s1)||!solives.some(b=>egal(b.m,s)))dire("joint de planche hors d'une solive, à",s);if(i&&R[i-1].slice(1).some(b=>egal(b.s0,s)))dire("deux joints alignés, à",s)}for(const b of l){if(b.s1-b.s0>192.01)dire("planche de",b.s1-b.s0);if(solives.filter(j=>j.m>b.s0-1&&j.m<b.s1+1).length<2)dire("planche sur moins de deux solives")}});
 // 4. Le garde-corps : chaque bord de la plate-forme, pouce par pouce, est fermé, sauf devant l'escalier ; aucun jour de plus de 100 mm.
 const G=[...de("PoteauGarde"),...de("Barreau")],esc=t.esc;let jour=0;if(t.hgarde){const e=esc&&{x0:t.v.esc===1?esc.place+t.v.a:esc.place,x1:(t.v.esc===1?esc.place+t.v.a:esc.place)+esc.large},dos=t.seule?2:.4375;
  for(const[nom,a,b,point]of[["gauche",dos,t.prof,v=>[t.a,v]],["devant",t.a,t.b,v=>[v,t.prof]],["droite",dos,t.prof,v=>[t.b,v]]]){
   const u=nom==="devant"?"s":"d",w=nom==="devant"?"d":"s",bord=nom==="gauche"?t.a:nom==="droite"?t.b:t.prof,ouvert=e&&(t.v.esc===1&&nom==="devant"||t.v.esc===2&&nom==="gauche"||t.v.esc===3&&nom==="droite");
   const L=G.filter(q=>(nom==="gauche"?egal(q[w+"1"],bord,2)&&q[w+"0"]<bord-.2:egal(q[w+"0"],bord,2)&&q[w+"1"]>bord+.2)&&q.z1>t.dessus+30&&q[u+"0"]>a-4&&q[u+"1"]<b+4).map(q=>[q[u+"0"],q[u+"1"]]);
   if(ouvert)L.push([e.x0-.01,e.x1+.01]);L.sort((p,q)=>p[0]-q[0]);for(const o of t.murs)for(const r of o(point,a,b))L.push(r);L.sort((p,q)=>p[0]-q[0]);
   let fin=a,bouts=true;for(const r of L){if(r[0]-fin>3.938)dire("garde-corps",nom,": jour de",r[0]-fin,"à",fin);fin=Math.max(fin,r[1])}if(b-fin>3.938)dire("garde-corps",nom,": jour de",b-fin,"à",fin)}
  for(const q of t.E[6]??[]){const H=q[1]!==q[3]?"s":"d",lo=Math.min(q[H==="s"?1:2],q[H==="s"?3:4]),hi=Math.max(q[H==="s"?1:2],q[H==="s"?3:4]),autre=H==="s"?q[2]:q[1],w=H==="s"?"d":"s",l=G.filter(b=>b[w+"0"]<autre+.3&&b[w+"1"]>autre-1.8&&b[w+"0"]>autre-1.9&&b[H+"0"]>lo-PRES&&b[H+"1"]<hi+PRES&&b.z1>t.dessus+t.hgarde-2).sort((p,q)=>p[H+"0"]-q[H+"0"]),P=l.filter(b=>b.g==="PoteauGarde");
   for(let i=1;i<l.length;i++)jour=Math.max(jour,l[i][H+"0"]-l[i-1][H+"1"]);for(let i=1;i<P.length;i++)if(P[i][H+"0"]-P[i-1][H+"0"]>72.01)dire("poteaux de garde-corps à",P[i][H+"0"]-P[i-1][H+"0"])}
  if(jour>3.938)dire("jour de",jour);const lisses=de("LisseGarde").filter(b=>egal(b.z1-b.z0,3.5));for(const b of lisses)if(!(egal(b.z0,t.dessus+2)||egal(b.z1,t.dessus+t.hgarde-1.5)))dire("lisse à",b.z0-t.dessus);for(const b of de("MainCourante").filter(b=>b.q.nominal===6))if(!egal(b.z1,t.dessus+t.hgarde))dire("main courante à",b.z1-t.dessus)}
 else if(de("Barreau").length||de("LisseGarde").length)dire("garde-corps sans demande");
 // 5. L'escalier : des contremarches égales du platelage au terrain, des girons égaux, des limons qui portent chaque marche.
 const marches=de("MarcheTerrasse"),limons=de("LimonTerrasse");if(esc){const n=esc.n,r=esc.r;if(!egal(r*n,t.hauteur))dire("contremarches",n,r,"pour",t.hauteur);if(t.v.n>=1?n!==Math.floor(t.v.n):n>1&&!signe("marches")&&(r<4.92||r>7.876))dire("contremarche",r);if((r<4.921||r>7.875)!==signe("marches"))dire("contremarche hors bornes, sans le dire",r);if((esc.g<10.03||esc.g>13.98)!==signe("giron"))dire("giron",esc.g);
  const bord=t.v.esc===1?b=>[b.d0-t.prof,b.d1-t.prof]:t.v.esc===2?b=>[t.a-b.s1,t.a-b.s0]:b=>[b.s0-t.b,b.s1-t.b],large=t.v.esc===1?b=>[b.s0-t.v.a,b.s1-t.v.a]:b=>[b.d0,b.d1],Z=[...new Set(marches.map(b=>Math.round(b.z1*1000)/1000))].sort((p,q)=>q-p);
  if(n>1){if(Z.length!==n)dire("marches",Z.length,"pour",n,"contremarches");let avant=null;Z.forEach((z,j)=>{if(!egal(z,t.dessus-r*j,.01))dire("marche",j,"à",z-t.dessus);const l=marches.filter(b=>egal(b.z1,z,.005)).map(bord),nez=Math.max(...l.map(v=>v[1])),fond=Math.min(...l.map(v=>v[0]));if(avant!==null&&!egal(nez-avant,esc.g))dire("giron de",nez-avant,"pour",esc.g);if(j&&(!egal(nez-fond,esc.prof)||nez-fond<esc.g-.01||nez-fond>esc.g+1))dire("marche profonde de",nez-fond);avant=nez});
   for(const b of marches){const v=large(b);if(!egal(v[0],esc.place)&&b.q.longueur>191||v[0]<esc.place-PRES||v[1]>esc.place+esc.large+PRES)dire("marche de",v[0],"à",v[1])}
   const P=[...new Set(limons.map(b=>Math.round(large(b)[0]*16)/16))].sort((p,q)=>p-q);if(P.length!==esc.limons||!egal(P[0],esc.place,.07)||!egal(P.at(-1)+1.5,esc.place+esc.large,.07))dire("limons",P.length,esc.limons,P[0],P.at(-1));for(let i=1;i<P.length;i++)if(P[i]-P[i-1]>16.07)dire("limons à",P[i]-P[i-1]);if(esc.large>36&&P.length<3)dire("deux limons pour",esc.large);
   for(const b of marches){const v=bord(b);for(const p of P){if(p<large(b)[0]-.1||p>large(b)[1]-1.3)continue;const sous=limons.filter(l=>egal(large(l)[0],p,.07)&&egal(l.z1,b.z0,.01)&&pos(bord(l),v)>1);if(!sous.length)dire("marche sans limon à",p)}}
   if(!egal(Math.min(...limons.map(b=>b.z0)),t.sol+.12))dire("limon à",Math.min(...limons.map(b=>b.z0))-t.sol,"du terrain");
   if(esc.rampe!==(n>3?1:0))dire("main courante",esc.rampe,"pour",n);const m=de("MainCourante").filter(b=>b.q.nominal===2);if((m.length>0)!==(esc.rampe>0)||m.some(b=>b.q.longueur>96.05))dire("mains courantes",m.length,...m.map(b=>b.q.longueur))}
  else if(marches.length||limons.length)dire("une marche pour une seule contremarche")}else if(marches.length||limons.length)dire("escalier sans demande");
 if(!!esc===signe("escalier")&&t.v.esc)dire("escalier",!!esc,"et son signe",signe("escalier"));
 // 6. Rien dans le terrain que les pieux, les piliers et la dalle du pied.
 const dans=B.filter(b=>!["Pieu","Pilier","DalleAuPied"].includes(b.g)&&b.z0<t.sol-PRES);if((dans.length>0)!==signe("tropBas"))dire(dans.length,"pièces dans le terrain, signe",signe("tropBas"),dans[0]?.g??"");
 // 7. Chaque pièce en touche une autre, de proche en proche jusqu'au terrain ou à la maison.
 const vus=new Set(T.filter(q=>["Pieu","Pilier","DalleAuPied"].includes(q.genre))),file=[...vus];for(const q of T)if(q.genre==="Lambourde"&&pres.some(r=>touche(q,r,TOUCHE))){vus.add(q);file.push(q)}while(file.length){const a=file.pop();for(const q of T)if(!vus.has(q)&&touche(a,q,TOUCHE)){vus.add(q);file.push(q)}}const seules=T.filter(q=>!vus.has(q));if(seules.length)dire(seules.length,"pièces ne tiennent à rien :",seules[0].genre,seules[0].bas.map(v=>v.toFixed(1)).join());
 // 8. Les mesures annoncées sont celles des pièces.
 const E=k=>t.E[k]??[],compte=(k,l)=>{if(E(k).length!==l.length)dire("élément",k,":",E(k).length,"pour",l.length,"pièces");const a=E(k).reduce((s,q)=>s+q[11],0),b=l.reduce((s,q)=>s+q.q.longueur,0);if(Math.abs(a-b)>.05+b*1e-5)dire("élément",k,"long de",a,"pour",b)};
 compte(1,lambourdes);compte(2,de("RiveTerrasse"));compte(3,solives);if(E(4).length!==lignes.length)dire("lignes de poutre",E(4).length,lignes.length);if(E(5).length!==appuis.length)dire("appuis",E(5).length,appuis.length);for(const q of E(5)){if(!appuis.some(b=>egal(b.m,q[1])&&egal(b.n,q[2])&&b.z1<=q[10]+.01&&b.z1>q[10]-.3))dire("appui annoncé à",q[1],q[2]);if(poteaux.length&&!poteaux.some(b=>egal(b.m,q[1])&&egal(b.n,q[2])&&egal(b.z1-b.z0,q[11])))dire("poteau long de",q[11])}
 if(de("Barreau").filter(b=>b.q.longueur<t.hgarde-2).length!==E(6).reduce((s,q)=>s+q[12],0))dire("barreaux annoncés par tronçon");if(de("Barreau").length!==t.barreaux||de("PoteauGarde").length!==t.poteaux)dire("barreaux",de("Barreau").length,t.barreaux,"poteaux",de("PoteauGarde").length,t.poteaux);if(!egal(jour,t.jour)&&t.hgarde)dire("jour",jour,"annoncé",t.jour);
 if(!egal(t.aire,(t.b-t.a)*t.prof,1))dire("surface",t.aire);for(const q of Object.values(t.E).flat())for(const[i,j]of[[1,5],[3,7]])if(!egal(q[j],t.ox+t.ux*q[i]+t.uy*q[i+1],.05)||!egal(q[j+1],t.oy+t.uy*q[i]-t.ux*q[i+1],.05))dire("élément",q[0],"mal placé sur le chantier");
 return fautes}

// Les bouts de bord qu'un mur ou une plate-forme voisine protège déjà, à un quart de pouce près.
const protege=(traits,pres)=>(point,a,b)=>{const l=[];let d=null;for(let v=a;v<=b+1e-6;v+=.25){const[s,w]=point(v),ok=traits.some(([x0,y0,x1,y1])=>{const u=x1-x0,k=y1-y0,t=Math.min(Math.max(((s-x0)*u+(w-y0)*k)/(u*u+k*k),0),1);return Math.hypot(s-x0-u*t,w-y0-k*t)<=pres});if(ok){d??=v}else if(d!==null){l.push([d,v-.25]);d=null}}if(d!==null)l.push([d,b]);return l};

// Une maison et ses terrasses : bâtit les deux, compare, et rend les terrasses avec leurs fautes.
export function examiner(a,demandes){const fautes=[],n0=maison({...a,existants:[]}).n,avant=Buffer.from(Buffer.from(x.memory.buffer,M.pp,n0*M.T[0])),t0=al(8192);x.c_metre(M.pp,n0,0,0xffffffff,t0,180);const q0=[...F(t0,180)].join();
 const b={...a,options:[...a.options,...demandes.flatMap((d,i)=>TER(i,d))]},m=maison({...b,existants:[]}),ter=terrassesDe({...b,pignons:m.pignons}),T=m.P.slice(n0),pas=m.P.findIndex(q=>q.mur>=PREMIER&&q.mur<0xffffffff);
 if(!Buffer.from(x.memory.buffer,M.pp,n0*M.T[0]).equals(avant))fautes.push("la maison a changé");if(T.length&&pas!==n0||T.some(q=>q.mur<PREMIER||q.mur>=PREMIER+16))fautes.push("les pièces des terrasses ne suivent pas celles de la maison");x.c_metre(M.pp,m.n,0,0xffffffff,t0,180);if([...F(t0,180)].join()!==q0)fautes.push("le relevé de la charpente a changé");x.blood_free(t0,8192);
 if(ter.length!==demandes.length)fautes.push(`${ter.length} terrasses pour ${demandes.length} demandes`);T.forEach((q,i)=>{if(q.etape!==30||q.rang!==i||!(q.depart>=.739&&q.pose>q.depart&&q.pose<=.8001))fautes.length<9&&fautes.push("moment de pose "+[q.etape,q.rang,q.depart,q.pose].join())});
 const C=contoursDe(a.contour,a.options),par=ter.map(t=>T.filter(q=>q.mur===PREMIER+t.rang));
 ter.forEach((t,i)=>{t.v=demandes[t.rang];t.S=Object.keys(SIGNES).filter(k=>t.signes&SIGNES[k]);if(!t.batie){if(par[i].length||!t.S.includes("donnees"))fautes.push("terrasse non bâtie, mais "+par[i].length+" pièces");return}if(t.S.includes("donnees"))fautes.push("bâtie, mais signalée absurde");
  const P=par[i],bo=f=>[0,1,2].map(k=>P.reduce((s,q)=>Math[f](s,q[f==="min"?"bas":"haut"][k]),f==="min"?1e9:-1e9)),lo=bo("min"),hi=bo("max"),pres=m.P.slice(0,n0).filter(q=>[0,1,2].every(k=>q.bas[k]<hi[k]+1&&q.haut[k]>lo[k]-1));
  const c=C[t.mur>>8],nc=c.length/2,local=(X,Y)=>[(X-t.ox)*t.ux+(Y-t.oy)*t.uy,(X-t.ox)*t.uy-(Y-t.oy)*t.ux],n=a.options.slice(20,24),base=(t.mur>>8)&&n[t.mur>>8]?C[0].length/2+(t.mur>>8>1?n[1]:0):0;
  // Un bâtiment existant a cinq pouces et demi d'épaisseur, dehors.
  const murs=Array.from({length:nc},(_,j)=>{const[X,Y,Z,W]=[c[j*2],c[j*2+1],c[(j+1)%nc*2],c[(j+1)%nc*2+1]],l=Math.hypot(Z-X,W-Y),e=5.5*(W-Y)/l,f=-5.5*(Z-X)/l,q=[[X,Y],[Z,W],[Z+e,W+f],[X+e,Y+f]].map(p=>local(...p));return Array.from({length:a.pignons[base+j]===2?4:1},(_,i)=>[...q[i],...q[(i+1)%4]])}).flat();
  const voisines=ter.filter(o=>o!==t&&o.batie&&o.dessus>t.dessus-7.9&&o.zb<t.dessus+37).map(o=>[0,1,2,3].map(j=>[...local(o.coins[j*2],o.coins[j*2+1]),...local(o.coins[(j+1)%4*2],o.coins[(j+1)%4*2+1])])).flat();t.murs=[protege(murs,5.51+.25),protege(voisines,4.13)];
  const L=long(c,t.mur%256);if((t.v.a<-.05||t.v.a+t.v.large>L+.05)!==t.S.includes("depasse"))fautes.push("dépasse le mur : "+t.S);
  for(const f of verifier(t,P,pres))fautes.push(`terrasse ${t.rang} : ${f}`);
  for(const o of recouvrements([...P,...pres],.03)){const[g,h]=o.paire.map(q=>q.mur===PREMIER+t.rang);if(!g&&!h)continue;const e=o.paire.map(q=>q.genre).sort().join(" ");if(g&&h?e!=="Platelage PoteauGarde":!t.S.includes("maison")&&!t.S.includes("toit"))fautes.push(`terrasse ${t.rang} : ${e}, de ${o.p.toFixed(2)} po, en ${o.paire[0].bas.map(v=>v.toFixed(1))}`)}});
 // Deux terrasses qui se mordent le disent toutes les deux.
 for(let i=0;i<ter.length;i++)for(let j=i+1;j<ter.length;j++){if(!ter[i].batie||!ter[j].batie)continue;const l=recouvrements([...par[i],...par[j]],.11).filter(o=>new Set(o.paire.map(q=>q.mur)).size===2);if(l.length&&!(ter[i].S.includes("voisine")&&ter[j].S.includes("voisine")))fautes.push("deux terrasses se mordent sans le dire : "+l[0].paire.map(q=>q.genre).join(" "))}
 // La maison finie : ni perron, ni allée, ni rien d'autre n'entre dans une terrasse que rien ne gêne, hors du revêtement et des moulures derrière sa
 // lambourde, d'un seuil ou d'une moulure contre une planche ou un poteau, et du gazon au pied de ce qui touche le terrain.
 const pg=m.pignons,f=T.length?finition({...b,pignons:pg},m.n):[],bo=[0,1,2].map(k=>T.reduce((s,q)=>[Math.min(s[0],q.bas[k]),Math.max(s[1],q.haut[k])],[1e9,-1e9])),mien=new Set(T);for(const o of recouvrements([...T,...f.filter(q=>[0,1,2].every(k=>q.bas[k]<bo[k][1]&&q.haut[k]>bo[k][0]))],.05)){
  const[g,h]=o.paire.map(q=>mien.has(q));if(g===h)continue;const[q,w]=g?o.paire:[...o.paire].reverse(),S=ter[q.mur-PREMIER].S;if(["maison","toit","baie"].some(s=>S.includes(s))||w.genre==="Gazon"&&q.bas[2]<w.haut[2]||["Lambourde","RiveTerrasse","PoutreTerrasse"].includes(q.genre)&&["Revetement","Moulure","Ferrure"].includes(w.genre)&&o.p<.8||["Moulure","Ferrure"].includes(w.genre)&&o.p<.6||w.genre==="Revetement"&&o.p<.2)continue;
  fautes.push(`terrasse ${q.mur-PREMIER} : ${w.genre} de la maison finie dans ${q.genre}, de ${o.p.toFixed(2)} po`);break}
 // Sans les ouvertures, `c_terrasses` dit la même chose, sauf des portes et des fenêtres.
 const nues=terrassesDe({...b,pignons:pg,baies:[]}),muet=t=>JSON.stringify({...t,signes:t.signes&~(SIGNES.baie|SIGNES.dessous|SIGNES.sansPorte),v:0,S:0,murs:0});if(ter.some((t,i)=>muet(t)!==muet(nues[i])||nues[i].signes&(SIGNES.baie|SIGNES.dessous|SIGNES.sansPorte)))fautes.push("c_terrasses change sans les ouvertures");
 // Le relevé du bois et sa commande.
 const k=x.c_bois(M.pp,m.n,0,0xffffffff,so,20000),W=Array.from({length:k},(_,i)=>[...F(so+i*20,5)]),compte=T.filter(q=>q.nominal>0);if(W.reduce((s,w)=>s+w[4],0)!==compte.length||Math.abs(W.reduce((s,w)=>s+w[3]*w[4],0)-compte.reduce((s,q)=>s+q.longueur,0))>compte.length/16)fautes.push("c_bois ne compte pas toutes les pièces");
 const ka=x.c_achat_bois(M.pp,m.n,0,0xffffffff,so,2000),A=Array.from({length:ka},(_,i)=>[...F(so+i*40,10)]),bois=W.filter(w=>w[1]>0),achete=A.reduce((s,w)=>s+w.slice(4,9).reduce((u,v,i)=>u+v*(8+2*i),0),0),besoin=A.reduce((s,w)=>s+w[2],0);if(Math.abs(besoin*12-bois.reduce((s,w)=>s+w[3]*w[4],0))>bois.reduce((s,w)=>s+w[4],0)/16+.1||A.some(w=>w[0]===2&&w[1]===2&&w.slice(5,10).some(v=>v))||A.every(w=>!w[9])&&achete<besoin-.01)fautes.push("c_achat_bois ne suit pas le relevé");
 return{fautes,ter,m,T,b,W,A,f}}

export const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
// Une maison parmi quatre familles, avec ses murs libres hors du sol.
export function maisonAuHasard(k){const H=hasard(k*65537+91),f=k%4;let a;if(f===3){const h=meublee(k);a=h.a}else{const c=[auHasard,simple,maisonDe][f](k),m=batir(c,c.pig);a={contour:m.contour,pignons:m.pignons,baies:m.baies,options:m.options}}
 a={cloisons:[],escaliers:[],...a,pignons:[...a.pignons]};const C=contoursDe(a.contour,a.options),murs=[],n=a.options.slice(20,24);let d=0;for(let v=0;v<Math.min(a.options[10],3);v++){const c=C[v],base=v===0?0:n[v]?d:0;for(let i=0;i<c.length/2;i++)if(a.pignons[base+i]!==2&&long(c,i)>=36)murs.push([256*v+i,long(c,i)]);if(v===0)d=c.length/2;else if(n[v])d+=n[v]}return{H,a,murs}}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
 const N=+(process.argv[2]??160),K=+(process.argv[3]??0),tot={maisons:0,demandes:0,baties:0,pieces:0,modes:[0,0,0],cotes:[0,0,0,0]},signes={};let rates=0;
 for(let k=K;k<K+N&&rates<8;k++){const{H,a,murs}=maisonAuHasard(k);if(!murs.length)continue;const D=Array.from({length:1+H(3)},()=>demande(H,murs));let r;try{r=examiner(a,D)}catch(e){rates++;console.log("maison",k,"arrêt :",e.message,JSON.stringify(D));continue}
  tot.maisons++;tot.demandes+=D.length;tot.pieces+=r.T.length;for(const t of r.ter){for(const s of t.S)signes[s]=(signes[s]??0)+1;if(!t.batie)continue;tot.baties++;tot.modes[t.mode]++;tot.cotes[t.esc?.cote??0]++}
  if(r.fautes.length){rates++;console.log("maison",k,r.fautes.length,"fautes\n   "+r.fautes.slice(0,5).join("\n   ")+"\n   "+JSON.stringify(D.map((d,i)=>({...d,S:r.ter[i]?.S.join()}))))}}
 // Des nombres absurdes : pas de terrasse, ou une terrasse finie, mais jamais d'arrêt ni de pièce démesurée.
 const H=hasard(77),c=[0,0,480,0,480,336,0,336],fou=()=>[NaN,Infinity,-Infinity,1e30,-1e30,0,-1,1e-9,.5,3,255,256,1000,1e6][H(14)];let faux=0,finies=0;for(let k=0;k<N*3&&rates<8;k++){const o=TER(H(16),{});for(let j=0;j<1+H(6);j++)o[1+H(4)+5*H(5)]=fou();const options=[...OPT({sorte:H(3)}),...o];let m;try{m=maison({contour:c,options})}catch(e){rates++;console.log("arrêt sur",o.join(),e.message);break}
  faux++;const t=terrassesDe({contour:c,pignons:m.pignons,options})[0],T=m.P.filter(q=>q.mur>=PREMIER&&q.mur<0xffffffff);finies+=t.batie;if(T.some(q=>[...q.bas,...q.haut,q.longueur].some(v=>!Number.isFinite(v)||Math.abs(v)>6000))||!t.batie&&T.length){rates++;console.log("pièces démesurées pour",o.join())}}
 console.log(`${tot.maisons} maisons, ${tot.demandes} terrasses demandées, ${tot.baties} bâties (${tot.modes.join(", ")} sur poteaux, sur appuis, dans le plan ; escaliers ${tot.cotes.join(", ")}), ${tot.pieces} pièces`);console.log("signes",Object.entries(signes).map(v=>v.join(" ")).join(", "));console.log(`${faux} demandes absurdes, ${finies} bâties ; ${rates} maisons en faute`);process.exit(rates?1:0)}
