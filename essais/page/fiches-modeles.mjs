// Les fiches complètes de deux grands modèles, lues page par page : rien n'entre dans le pied de page, aucun numéro n'en cache un autre, les lettres des murs
// s'écartent des balcons, et la commande d'un balcon dit que son bois est traité.
import {ouvrir} from "./commun.mjs";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d??null).slice(0,900));
const {p,fin}=await ouvrir({port:8750,w:1280,h:900});
const modele=async nom=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}
 await p.evaluate(nom=>document.querySelector(`#pr-modeles [data-i="${Maisons.LISTE.findIndex(m=>m.nom===nom)}"]`).click(),nom);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{})};
const fiches=async()=>{await p.evaluate(()=>{window.__fichiers.length=0;document.querySelector("#f-pdf").click()});for(let k=0;k<300&&!await p.evaluate(()=>window.__fichiers.length);k++)await p.waitForTimeout(100);
 // Chaque page : ses textes, avec leur place, et ses carrés.
 return[...Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64").toString("latin1").matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(s=>({textes:[...s.matchAll(/BT \/([GN]) ([\d.]+) Tf 1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm <([0-9a-f]*)> Tj/gi)].map(m=>({t:+m[2],x:+m[3],y:+m[4],s:plat(Buffer.from(m[5],"hex").toString("latin1").replace(/\x92/g,"’"))})),
  carres:[...s.matchAll(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) re/g)].map(m=>m.slice(1).map(Number)).map(([x,y,w,h])=>[Math.min(x,x+w),Math.min(y,y+h),Math.max(x,x+w),Math.max(y,y+h)]),
  formes:[...s.matchAll(/-?[\d.]+ -?[\d.]+ m(?:\s+-?[\d.]+ -?[\d.]+ l){3,}/g)].map(m=>[...m[0].matchAll(/(-?[\d.]+) (-?[\d.]+) [ml]/g)].map(q=>[+q[1],+q[2]])).map(q=>[0,1].map(i=>Math.min(...q.map(v=>v[i]))).concat([0,1].map(i=>Math.max(...q.map(v=>v[i])))))}))};
const commun=(a,b)=>[Math.min(a[2],b[2])-Math.max(a[0],b[0]),Math.min(a[3],b[3])-Math.max(a[1],b[1])];
const titre=q=>q.textes.reduce((a,b)=>b.t>a.t?b:a).s;
// Le pied de page tient sous 36 points. Un mur de 52 pi, en deux bandes, et sa note sur les feuilles de 4 × 8 y entraient.
const pied=P=>P.flatMap(q=>q.textes.filter(o=>o.y<38&&!/^(Aide au dessin|Gracieuseté de|\d+ \/ \d+$)/.test(o.s)).map(o=>[titre(q),o.s]));

await modele("Quatre logements");const Q=await fiches();verifier(`Quatre logements : rien dans le pied de page, sur ${Q.length} pages`,Q.length>80&&!pied(Q).length,pied(Q));
const A=Q.find(q=>titre(q)==="Mur A du rez-de-chaussée")?.textes.map(o=>o.s).join(" ")||"";verifier("le mur A de 52 pi garde ses deux bandes et toute sa note",/Bande 1 de 2.*Bande 2 de 2.*La commande compte la rangée de plus, en 4 × 8\./.test(A),A.slice(-500));

await modele("Triplex");const T=await fiches();verifier(`Triplex : rien dans le pied de page, sur ${T.length} pages`,T.length>85&&!pied(T).length,pied(T));
// Le numéro d'une colonne se lit hors du carré de sa semelle.
{const q=T.find(q=>titre(q)==="Descente des charges"),S=q.carres.filter(c=>Math.abs(c[2]-c[0]-c[3]+c[1])<.1&&c[2]-c[0]>12&&c[2]-c[0]<40),n=q.textes.filter(o=>o.t===7.5),coupe=n.filter(o=>S.some(c=>o.x<c[2]&&o.x+4.2>c[0]&&o.y+5.4>c[1]&&o.y<c[3]));verifier("le numéro de chaque colonne se lit hors de sa semelle",S.length===4&&n.length===6&&!coupe.length,[S,n,coupe])}
// La commande : tout le bois d'un balcon est traité, et chaque ligne le dit.
const C=T.filter(q=>/^Commande/.test(titre(q))).flatMap(q=>q.textes.sort((a,b)=>b.y-a.y||a.x-b.x).filter(o=>o.x<37).map(o=>o.s)),i=C.findIndex(s=>s==="Balcon T1"),B=C.slice(i).filter(s=>/^(\d|5\/4)[\d/]* × /.test(s));
verifier("la commande des balcons dit « traité » sur chaque pièce de bois",i>0&&B.length>20&&B.every(s=>/ traité( |$)/.test(s))&&!C.slice(0,i).some(s=>/ traité$/.test(s)),B.filter(s=>!/ traité/.test(s)));
verifier("et ce qui n’est pas compté, ce sont les garde-corps des escaliers",C.includes("Mains courantes et garde-corps des escaliers"),C.slice(-6));
// Sur chaque plan coté, les chiffres de tous les murs intérieurs se lisent, et aucune cote ne passe sur le bord d'un balcon.
for(const[nom,balcon]of[["rez-de-chaussée"],["2e étage","T1"],["3e étage","T2"]]){const q=T.find(q=>titre(q)==="Plan coté, "+nom),S=q.carres.filter(c=>Math.abs(c[2]-c[0]-16)<.05&&Math.abs(c[3]-c[1]-16)<.05),N=q.textes.filter(o=>o.t===9.5&&/^\d+$/.test(o.s)),
  caches=N.flatMap((o,i)=>S.slice(i+1).flatMap((c,j)=>{const[x,y]=commun([o.x,o.y,o.x+5.3*o.s.length,o.y+6.8],c);return x>.7&&y>.7?[`${o.s} sous ${N[i+1+j].s}`]:[]}));
 verifier(`${nom} : les numéros des 15 murs intérieurs se lisent tous`,N.length===15&&S.length===15&&!caches.length,[N.length,S.length,caches]);if(!balcon)continue;
 const b=q.textes.find(o=>o.s===balcon),plate=q.formes.filter(f=>b.x>f[0]&&b.x<f[2]&&b.y>f[1]&&b.y<f[3]).sort((f,g)=>(f[2]-f[0])*(f[3]-f[1])-(g[2]-g[0])*(g[3]-g[1]))[0],cotes=q.textes.filter(o=>/^\d+'-\d/.test(o.s)),
  coupees=cotes.filter(o=>{const c=[o.x,o.y-1,o.x+o.s.length*5.2,o.y+8],[x,y]=commun(c,plate);return x>0&&y>0&&!(c[0]>=plate[0]&&c[1]>=plate[1]&&c[2]<=plate[2]&&c[3]<=plate[3])}).map(o=>o.s);verifier(`${nom} : aucune cote sur le bord du balcon ${balcon}`,cotes.length>=4&&plate[2]-plate[0]>20&&!coupees.length,[plate,coupees,cotes])}
await fin();
