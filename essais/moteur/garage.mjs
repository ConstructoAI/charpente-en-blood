// Le garage attaché, sa dalle plus basse que le plancher de la maison :  node essais/moteur/garage.mjs [nombre] [première]
// D'abord une maison et son garage comptés à la main. Puis des maisons au hasard, sur dalle, sur poutrelles ou sur sous-sol, le garage devant, derrière ou
// en retrait : sans abaissement, rien ne change, à l'octet près ; avec lui, les murs du garage posent sur sa dalle et finissent à la hauteur des autres,
// ceux de la maison ne bougent pas, et aucune pièce n'en traverse une autre.
import {M,OPT,MUR,maison,finition,baiesDe} from "./etages.mjs";import {rect,ADMIS} from "./niveaux.mjs";import {recouvrements,genresDe,poteauxDe,elevation} from "./hauteurs.mjs";import {SECTIONS,net,avecGarage,aireDalle,limite} from "./avec-garage.mjs";import {pathToFileURL} from "node:url";
const{x,mettre,F,U,al}=M,f=v=>+v.toFixed(3),vus={},fautes={},sg=al(4000);let ratees=0;
const verifier=(quoi,bon,detail)=>{vus[quoi]=(vus[quoi]||0)+1;if(!bon){ratees++;(fautes[quoi]??=[]).push(detail)}};
const octets=n=>Buffer.from(new Uint8Array(x.memory.buffer,M.pp,n*M.T[0])),vider=()=>new Uint8Array(x.memory.buffer,M.pp,M.T[0]*M.CP).fill(0);
const pres=(a,b,e=.02)=>Math.abs(a-b)<e,somme=(l,g)=>l.reduce((s,q)=>s+g(q),0),milieu=q=>[0,1,2].map(i=>(q.bas[i]+q.haut[i])/2);
// Les murs, ou parties de murs, que le moteur descend : [numéro, début, fin, abaissement].
const descendus=m=>{const n=x.c_garage(...mettre(0,m.contour),...mettre(1,m.pignons,true),...mettre(3,m.cloisons||[]),...mettre(4,m.options),sg,1000),v=F(sg,n*4);return Array.from({length:n},(_,i)=>[...v.slice(i*4,i*4+4)].map(f))};
const volume=(l,aire)=>somme(l,q=>(q.haut[2]-q.bas[2])*aire(q)),boite=q=>(q.haut[0]-q.bas[0])*(q.haut[1]-q.bas[1]);
// Ce qu'un recul de la charpente change au bois : rien, que la poutre du sous-sol, qui va d'un mur de béton à l'autre. Le pied de la lampe de chantier, lui,
// cherche sa place entre ces murs.
const cle=q=>[q.genre,q.mur,...q.bas,...q.haut].map(v=>typeof v==="number"?Math.round(v*500)/500:v).join(),bois=P=>P.filter(q=>!["Dalle","Fondation","Pied"].includes(q.genre)&&!(["Poutre","Colonne"].includes(q.genre)&&q.haut[2]<-9));
// Le béton de la maison mord au plus l'épaisseur du panneau posé devant lui, au coin du garage : cela s'entaille au chantier.
const entaille=t=>/PanneauMur/.test(genresDe(t))&&/Dalle|Fondation/.test(genresDe(t))&&t.p<.45;
const ecart=(A,B)=>{const m=new Map();for(const q of A)m.set(cle(q),(m.get(cle(q))||0)+1);for(const q of B)m.set(cle(q),(m.get(cle(q))||0)-1);return[...m].filter(([,n])=>n)};
// Le contour `c`, d'équerre, avancé de `d` pouces de tous ses côtés, et l'aire d'un contour.
const avance=(c,d)=>{const n=c.length/2,p=i=>[c[(i%n)*2],c[(i%n)*2+1]],u=i=>{const[a,b]=[p(i),p(i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]};return Array.from({length:n},(_,i)=>{const a=u((i+n-1)%n),b=u(i),[X,Y]=p(i);return[X+(a[1]+b[1])*d,Y-(a[0]+b[0])*d]}).flat()};
const aireDe=c=>{let s=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;s+=c[i*2]*c[j*2+1]-c[j*2]*c[i*2+1]}return s/2};
// Ce que `c_enveloppe` dit du garage, après les niveaux et les toits : six nombres.
const mesures=m=>{const nt=x.c_enveloppe(...mettre(0,m.contour),...mettre(1,m.pignons,true),...mettre(2,m.baies||[]),...mettre(4,m.options),sg,400);return[...F(sg,400).slice(40+12*nt,46+12*nt)]};
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){

// ── Une maison de 32 × 26 pi et son garage de 14 × 24 pi, 20 po plus bas, comptés à la main ──
// Façades au même nu, sous-sol sous la maison seulement. Le mur mitoyen a sa face du garage à 32 pi.
{const D=20,cas=(d,plus={})=>avecGarage({a:384,b:312,e:168,y0:0,y1:288,d,o:{ss:1,cotes:null,...plus.o},...plus}),A=cas(0),B=cas(D),a=maison(A),b=maison(B),de=(m,no,g)=>m.P.filter(q=>q.mur===no&&q.genre===g);
 // Le contour : façade de 46 pi (0), côté du garage (1), son fond (2), le bout du mur de la maison (3), l'arrière (4), l'autre côté (5) ; puis le mitoyen (6).
 verifier("ce qui descend",JSON.stringify(descendus({...B,pignons:b.pignons}))===JSON.stringify([[0,384,552,20],[1,0,288,20],[2,0,168,20]]),JSON.stringify(descendus({...B,pignons:b.pignons})));
 const bas=(m,no,s0,s1)=>de(m,no,"Lisse").filter(q=>(q.s0+q.s1)/2>s0&&(q.s0+q.s1)/2<s1).map(q=>f(q.bas[2]));
 verifier("la lisse du garage sur sa dalle",[bas(b,0,384,552),bas(b,1,0,288),bas(b,2,0,168)].every(l=>l.length&&l.every(z=>pres(z,-D))),JSON.stringify([bas(b,0,384,552),bas(b,1,0,288),bas(b,2,0,168)]));
 verifier("celle de la maison à son plancher",[bas(b,0,0,384),bas(b,3,0,24),bas(b,4,0,384),bas(b,5,0,312),bas(b,6,0,300)].every(l=>l.length&&l.every(z=>pres(z,0))),JSON.stringify([bas(b,0,0,384),bas(b,3,0,24),bas(b,4,0,384),bas(b,5,0,312),bas(b,6,0,300)]));
 const longs=(m,no,s0,s1)=>[...new Set(de(m,no,"Poteau").filter(q=>q.s0>=s0-.1&&q.s1<=s1+.1).map(q=>f(q.longueur)))].join();
 verifier("poteaux de 112 5/8 po au garage, de 92 5/8 po dans la maison",longs(b,0,384,552)==="112.625"&&longs(b,1,0,288)==="112.625"&&longs(b,2,0,168)==="112.625"&&[0,3,4,5,6].every(no=>longs(b,no,0,no?900:384)==="92.625"),[0,1,2,3,4,5,6].map(no=>longs(b,no,0,900)).join(" ; "));
 // Façade du garage, sans ouverture : de 384 à 552, poteaux aux 16 po, un à chaque bout, et le fond du coin.
 verifier("un poteau à chaque partie, de part et d'autre de la limite",de(b,0,"Poteau").some(q=>pres(q.s1,384))&&de(b,0,"Poteau").some(q=>pres(q.s0,384)),de(b,0,"Poteau").filter(q=>Math.abs(q.s0-384)<20).map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 const haut=de(b,0,"Sabliere"),zh=Math.max(...haut.map(q=>q.haut[2]));
 verifier("le rang du haut de la sablière passe par-dessus la limite",haut.some(q=>pres(q.haut[2],zh)&&q.s0<384-15.9&&q.s1>384+15.9),haut.filter(q=>pres(q.haut[2],zh)).map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 verifier("le rang du bas s'arrête à la limite",haut.filter(q=>q.haut[2]<zh-.1).every(q=>q.s1<384.01||q.s0>383.99),haut.filter(q=>q.haut[2]<zh-.1).map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 // La dalle : 14 × 24 pi sur 9 po, son dessus à 20 po sous le plancher.
 const dalle=b.P.filter(q=>q.genre==="Dalle"&&q.bas[2]>-60);verifier("la dalle du garage",pres(somme(dalle,boite),168*288,1)&&dalle.every(q=>pres(q.haut[2],-D)&&pres(q.bas[2],-D-9)),dalle.map(q=>[...q.bas,...q.haut].map(f).join()).join(" ; "));
 // Terrain à 26 3/32 po sous le plancher : la dalle y est assise, aucun muret ne se voit.
 verifier("rien sous une dalle assise dans le sol",!b.P.some(q=>q.genre==="Fondation"&&q.bas[0]>384),b.P.filter(q=>q.genre==="Fondation"&&q.bas[0]>384).length);
 const c=maison(cas(8)),murets=c.P.filter(q=>q.genre==="Fondation"&&milieu(q)[0]>384);verifier("un muret sous une dalle plus haute que le terrain",murets.length===3&&murets.every(q=>pres(q.haut[2],-17)),murets.map(q=>[...q.bas,...q.haut].map(f).join()).join(" ; "));
 verifier("ni plancher ni dalle de plus dans la maison",["Poutrelle","Rive","SousPlancher","Chevetre","Blocage"].every(g=>b.P.filter(q=>q.genre===g).every(q=>q.haut[0]<384.01)),"");
 verifier("le toit ne bouge pas",JSON.stringify(a.P.filter(q=>["Ferme","PanneauToit","Bordure"].includes(q.genre)).map(q=>[...q.bas,...q.haut].map(f)))===JSON.stringify(b.P.filter(q=>["Ferme","PanneauToit","Bordure"].includes(q.genre)).map(q=>[...q.bas,...q.haut].map(f))),"");
 // Charpente en retrait de 1 1/8 po du béton, qui dépasse aussi le long du garage, comme derrière lui : la dalle fait 14 pi sur 24 pi 2 1/4 po, 338,6 pi².
 {const r={recul:1.125,joint:1.125},C=cas(D,r),c=maison(C),d=c.P.filter(q=>q.genre==="Dalle"&&q.bas[2]>-60),A=somme(d,boite),E=mesures({...C,pignons:c.pignons}),e=ecart(bois(b.P),bois(c.P));
  verifier("avec un recul, la dalle s'avance au dehors, pas dans la maison",pres(A,168*290.25,1)&&pres(aireDalle({a:384,b:312,e:168,y0:0,y1:288,...r}),A,1)&&pres(Math.min(...d.map(q=>q.bas[0])),385.125)&&pres(Math.max(...d.map(q=>q.haut[0])),553.125),d.map(q=>[...q.bas,...q.haut].map(f).join()).join(" ; "));
  verifier("avec un recul, les mesures du garage",pres(E[0],52)&&pres(E[2],336)&&pres(E[5],338.625),E.map(f).join());
  // Le fond du garage arrive à la maison : sa lisse et ses poteaux s'arrêtent au béton, à 1 1/8 po d'elle ; ceux de sa façade aussi. Les sablières passent
  // au-dessus, et le mur du côté ne touche à rien.
  const l=(m,no)=>de(m,no,"Lisse").filter(q=>q.bas[2]<-1).map(q=>[q.bas[0],q.haut[0]].map(f)),[b0,b2,c0,c2]=[l(b,0),l(b,2),l(c,0),l(c,2)];
  verifier("avec un recul, les murs du garage s'arrêtent au béton",pres(Math.min(...b0.flat()),384)&&pres(Math.min(...b2.flat()),384)&&pres(Math.min(...c0.flat()),385.125)&&pres(Math.min(...c2.flat()),385.125)&&e.every(([c])=>/^(Lisse|Poteau|Blocage),[02],/.test(c)),JSON.stringify([c0,c2])+e.filter(([c])=>!/^(Lisse|Poteau|Blocage),[02],/.test(c)).slice(0,3).map(([c,n])=>n+" × "+c).join(" | "))}
 const l=poteauxDe(b.n,0,255).map(q=>q.map(f));verifier("les poteaux du garage s'achètent à part",l.length>0&&l.every(q=>q[1]>0),JSON.stringify(l))}

// ── Au hasard ──
const N=+process.argv[2]||100,DE=+process.argv[3]||0;
for(let k=DE;k<DE+N&&ratees<12;k++){
 const g=avecGarage.auHasard(k),dit=`maison ${k}, ${g.dit}`,sans=avecGarage({...g,d:0}),avec=avecGarage(g);
 // Le même plan, avec le contour de la maison et un abaissement nul : rien ne change, à l'octet près.
 const nu={...sans,contour:sans.contour.slice(0,sans.contour.length-2*sans.n),pignons:undefined,options:sans.options.filter((_,i,o)=>{const g=o.indexOf(327680,28);return i<g||i>g+4})};
 vider();const a=maison(nu),oa=octets(a.n);const pig=a.pignons;vider();const a0=maison({...sans,pignons:[...pig,...Array(sans.n).fill(0)]}),ob=octets(a0.n);verifier("sans abaissement, rien ne change",a.n===a0.n&&oa.equals(ob),`${dit} : ${a.n} et ${a0.n} pièces`);
 const m=maison({...avec,pignons:[...pig,...Array(avec.n).fill(0)]}),d=descendus({...avec,pignons:m.pignons});
 verifier("aucune mesure perdue",!m.P.some(q=>[...q.bas,...q.haut,q.longueur,q.surface].some(v=>!isFinite(v))),dit);
 const D=g.sousSol?0:g.d;verifier("le garage descend, sauf au-dessus d'un sous-sol",D?d.length>0&&d.every(q=>pres(q[3],D)):d.length===0,`${dit} : ${JSON.stringify(d)}`);if(!D)continue;
 const dans=(X,Y)=>X>g.a+.01&&Y>g.y0&&Y<g.y1,enBas=q=>d.some(w=>w[0]===q.mur&&(q.s0+q.s1)/2>w[1]&&(q.s0+q.s1)/2<w[2]),murs=m.P.filter(q=>q.mur<256&&!["PanneauMur"].includes(q.genre)&&q.genre!=="Ferme"&&q.etape<7);
 verifier("chaque lisse sur son sol",murs.filter(q=>q.genre==="Lisse").every(q=>pres(q.bas[2],enBas(q)?-D:0)),`${dit} : ${murs.filter(q=>q.genre==="Lisse"&&!pres(q.bas[2],enBas(q)?-D:0)).slice(0,3).map(q=>`mur ${q.mur} de ${f(q.s0)} à ${f(q.s1)}, ${f(q.bas[2])}`)}`);
 verifier("les lisses du garage sont au-dessus de sa dalle",murs.filter(q=>q.genre==="Lisse").every(q=>dans(...milieu(q))===enBas(q)),`${dit} : ${murs.filter(q=>q.genre==="Lisse"&&dans(...milieu(q))!==enBas(q)).slice(0,3).map(q=>`mur ${q.mur} de ${f(q.s0)} à ${f(q.s1)} ${[...q.bas,...q.haut].map(f)}`)}`);
 // Les murs finissent à la même hauteur qu'avant, et ceux de la maison gardent leurs poteaux.
 const cime=(l,no)=>Math.max(...l.filter(q=>q.mur===no&&q.genre==="Sabliere").map(q=>q.haut[2]));
 for(const no of new Set(murs.filter(q=>q.genre==="Sabliere").map(q=>q.mur)))verifier("le dessus des murs ne bouge pas",pres(cime(m.P,no),cime(a.P,no)),`${dit} : mur ${no}, ${f(cime(m.P,no))} au lieu de ${f(cime(a.P,no))}`);
 verifier("rien du garage sous sa dalle",m.P.every(q=>["Dalle","Fondation"].includes(q.genre)||!dans(...milieu(q))||q.bas[2]>-D-.01),dit);
 const aire=(g.y1-g.y0)*g.e;verifier("sa dalle fait tout le garage",pres(somme(m.P.filter(q=>q.genre==="Dalle"&&dans(...milieu(q))&&q.bas[2]>-D-10),boite),aire,1),dit);
 // Rien ne se traverse, que ce qui se traversait déjà sans abaissement.
 const deja=new Set(recouvrements(a.P).map(genresDe)),neufs=recouvrements(m.P).filter(t=>!ADMIS.has(genresDe(t))&&!deja.has(genresDe(t)));
 verifier("aucune pièce n'en traverse une autre",neufs.length===0,`${dit} : ${neufs.slice(0,3).map(t=>t.paire.map(q=>`${q.genre}#${q.mur} [${q.bas.map(f)} – ${q.haut.map(f)}]`).join(" × ")+`, de ${f(t.p)} po`)}`);
 // La charpente en retrait du béton : le bois ne bouge pas, la dalle s'avance au dehors, et sur une dalle, celles de la maison et du garage font toute l'emprise.
 {const r=[1.125,.5,2,4][k%4],dehors=g.y0>0||g.y1<g.b,z={...g,recul:r,joint:g.o.ss&&!g.partie&&dehors?r:0},Q={...avecGarage(z),pignons:m.pignons},q=maison(Q),t=`${dit}, recul de ${r} po`,e=ecart(bois(m.P),bois(q.P));
  // Quand le béton du sous-sol dépasse aussi le long du garage, les murs qui y arrivent s'arrêtent à lui ; rien d'autre ne bouge, que ce que le recul change
  // déjà sans garage plus bas.
  const nu0=avecGarage({...z,d:0}),e0=new Set(z.o.ss?ecart(bois(a.P),bois(maison({...nu0,pignons:[...pig,...Array(nu0.n).fill(0)]}).P)).map(([c])=>c):[]),bouge=e.filter(([c])=>{const no=+c.split(",")[1];return!e0.has(c)&&!(z.joint&&!/^Sabliere/.test(c)&&d.some(w=>w[0]===no))});verifier("avec un recul, le bois ne bouge pas",!bouge.length,`${t} : ${bouge.slice(0,3).map(([c,n])=>n+" × "+c).join(" | ")}`);
  const s=q.P.filter(q=>q.genre==="Dalle"&&pres(q.haut[2],-D)),A=somme(s,boite);verifier("avec un recul, la dalle s'avance au dehors, pas dans la maison",pres(A,aireDalle(z),1),`${t} : ${f(A)} po² pour ${f(aireDalle(z))}`);
  if(g.partie){const s=somme(q.P.filter(q=>q.genre==="Dalle"&&pres(q.haut[2],0)),boite),v=(g.a-g.partie)*(g.b+2*r);verifier("hors du sous-sol, la dalle de la maison s'arrête au garage",pres(s,v,1),`${t} : ${f(s)} po² pour ${f(v)}`)}
  const E=mesures(Q);verifier("avec un recul, les mesures du garage",pres(E[2]*144,(g.y1-g.y0)*g.e,1)&&pres(E[5]*144,A,1),`${t} : ${E.map(f)}`);
  if(!g.o.sorte){const tout=somme(q.P.filter(q=>q.genre==="Dalle"),boite);verifier("sur dalle, maison et garage font l'emprise du béton",pres(tout,aireDe(avance(avec.rez,r)),1),`${t} : ${f(tout)} po² pour ${f(aireDe(avance(avec.rez,r)))}`)}
  const n=recouvrements(q.P).filter(t=>!ADMIS.has(genresDe(t))&&!deja.has(genresDe(t))&&!entaille(t));verifier("aucune pièce n'en traverse une autre, avec un recul",n.length===0,`${t} : ${n.slice(0,2).map(t=>t.paire.map(q=>`${q.genre}#${q.mur} [${q.bas.map(f)} – ${q.haut.map(f)}]`).join(" × ")+`, de ${f(t.p)} po`)}`)}
 // Un garage se coupe en sections comme le reste ; à la limite, un joint.
 if(k%5===0){const s=maison({...avec,pignons:m.pignons,options:[...avec.options,...SECTIONS(240)]}),n=recouvrements(s.P).filter(t=>!ADMIS.has(genresDe(t))&&!deja.has(genresDe(t)));verifier("aucune pièce n'en traverse une autre, en usine",n.length===0,`${dit} : ${n.slice(0,2).map(t=>t.paire.map(q=>`${q.genre}#${q.mur} [${q.bas.map(f)} – ${q.haut.map(f)}]`).join(" × "))}`)}
}
for(const[q,n]of Object.entries(vus))console.log(`${fautes[q]?"ÉCHOUÉ ":"réussi "} ${q} : ${n-(fautes[q]?.length||0)} sur ${n}`);
for(const[q,l]of Object.entries(fautes))for(const d of l.slice(0,4))console.log("   ",q,":",d);
process.exit(ratees?1:0)}
