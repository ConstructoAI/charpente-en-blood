// Le plan en DXF : le fichier se lit, chaque niveau y est à sa place et à sa grandeur, les ouvertures percent les murs, les accents passent.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const {p,fin}=await ouvrir({port:8380,w:1280,h:900});
// Un lecteur de DXF R12, réduit à ce que la page écrit : des paires code et valeur, puis des lignes et des textes.
const lire=t=>{const L=t.split(/\r\n/),P=[];for(let i=0;i+1<L.length;i+=2)P.push([+L[i],L[i+1]]);const E=[],calques=new Map();let e=null,zone="",attend=false;
 for(const[c,v]of P){if(c===0){if(v==="SECTION"){attend=true;e=null;continue}e={type:v};if(zone==="ENTITIES"&&v!=="ENDSEC"&&v!=="EOF")E.push(e);else if(zone==="TABLES"&&v==="LAYER")e.calque=true}
  else if(attend&&c===2){zone=v;attend=false}else if(e){if(e.calque&&c===2)e.nom=v;if(e.calque&&c===62)calques.set(e.nom,+v);e[c]=v}}
 return{P,E,calques,lignes:E.filter(e=>e.type==="LINE").map(e=>({c:e[8],a:[+e[10],+e[20]],b:[+e[11],+e[21]],tirets:e[6]==="TIRETS"})),textes:E.filter(e=>e.type==="TEXT").map(e=>({c:e[8],t:e[1],h:+e[40],p:[+e[10],+e[20]],r:+(e[50]||0)}))}};
const long=l=>Math.hypot(l.a[0]-l.b[0],l.a[1]-l.b[1]),cadre=L=>{const X=L.flatMap(l=>[l.a[0],l.b[0]]),Y=L.flatMap(l=>[l.a[1],l.b[1]]);return[Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y),Math.min(...X),Math.min(...Y)]},pres=(a,b,t=.02)=>Math.abs(a-b)<t;
const dxf=async()=>{await p.click("#c-dxf");await p.waitForTimeout(500);const f=await p.evaluate(()=>window.__fichiers.at(-1));return{nom:f.filename,brut:Buffer.from(f.b,"base64"),...lire(Buffer.from(f.b,"base64").toString("latin1"))}};
const modele=async i=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}await p.click(`#pr-modeles [data-i="${i}"]`);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{})};
// Une maison de 32 × 26 pi sur sous-sol, son garage de 14 × 24 pi sur dalle, un étage.
await modele(2);const f=await dxf();fs.writeFileSync("plan.dxf",f.brut);verifier("le nom du fichier",f.nom==="Plan - Deux étages et garage.dxf",f.nom);
verifier("les sections y sont, dans l'ordre",f.P.filter(([c,v],i)=>c===2&&f.P[i-1]?.[1]==="SECTION").map(q=>q[1]).join()==="HEADER,TABLES,ENTITIES"&&f.P.at(-1)[1]==="EOF"&&f.P[2][1]==="$ACADVER"&&f.P[3][1]==="AC1009",f.P.slice(0,5).join(" "));
verifier("aucune valeur perdue",!/NaN|undefined|null|Infinity/.test(f.brut.toString("latin1"))&&f.P.every(([c])=>Number.isInteger(c)));verifier("chaque calque est déclaré",f.E.every(e=>f.calques.has(e[8]))&&[...f.calques.keys()].every(c=>/^[A-Z0-9-]{1,31}$/.test(c)),[...f.calques.keys()].join());
const murs=n=>f.lignes.filter(l=>l.c===n+"-MURS"),RDC=cadre(murs("RDC")),SS=cadre(murs("SS")),ET=cadre(murs("2E"));
verifier("le rez-de-chaussée fait 46 × 30 pi, garage compris",pres(RDC[0],552)&&pres(RDC[1],360),RDC.join());verifier("l'étage, 32 × 26 pi ; le béton du sous-sol, 1 1/8 po de plus de chaque côté",[[ET,0],[SS,2.25]].every(([c,d])=>pres(c[0],384+d)&&pres(c[1],312+d)),[SS,ET].join(" | "));verifier("les niveaux sont côte à côte",SS[2]+SS[0]<RDC[2]&&RDC[2]+RDC[0]<ET[2],[SS[2],RDC[2],ET[2]].join());
// La face extérieure du mur A, moins ses ouvertures : 60, 60, 38 1/2 et 48 po sur 384.
const A=murs("RDC").filter(l=>pres(l.a[1],RDC[3]+48)&&pres(l.b[1],RDC[3]+48)).reduce((s,l)=>s+long(l),0);verifier("les ouvertures percent le mur A",pres(A,384-60-60-38.5-48,.1),A);
verifier("la porte de garage est en tirets",f.lignes.some(l=>l.c==="RDC-OUVERTURES"&&l.tirets&&pres(long(l),111)));verifier("chaque ouverture porte sa mesure",f.textes.some(t=>t.t==="Porte de garage 111 x 82 1/2"||/^Porte de garage 111 x /.test(t.t))&&f.textes.filter(t=>/^Fen.tre /.test(t.t)).length>=12,f.textes.filter(t=>/OUVERTURES/.test(t.c)).map(t=>t.t).join(" | "));
verifier("les murs porteurs ont leur calque",f.calques.has("RDC-PORTEURS")&&f.calques.has("RDC-CLOISONS")&&f.calques.has("RDC-POUTRES"));verifier("les cotes au dehors, lisibles",["A : 32 pi","C : 14 pi","D : 24 pi"].every(q=>f.textes.some(t=>t.c==="RDC-COTES"&&t.t===q))&&f.textes.every(t=>t.r>-90&&t.r<=90.02),f.textes.filter(t=>t.c==="RDC-COTES").map(t=>t.t).join());
verifier("les accents et les signes",f.textes.some(t=>t.t==="Rez-de-chaussée")&&f.textes.some(t=>/832 pi² hors tout/.test(t.t))&&f.textes.some(t=>/Gracieuseté de Constructo AI/.test(t.t)),f.textes.filter(t=>t.c==="TITRES").map(t=>t.t).join(" | "));
// Le toit : ses fermes, chacune sous son repère, et les poutrelles de chaque plancher.
const fermes=f.lignes.filter(l=>/^TOIT-(FERMES|MAITRESSES)$/.test(l.c)),nf=+plat(await p.textContent("#g-fermes")).replace(/ /g,"");verifier("toutes les fermes y sont",nf>10&&fermes.length===nf,fermes.length+" "+nf);verifier("chacune a son repère",f.textes.filter(t=>/^TOIT-(FERMES|MAITRESSES)$/.test(t.c)).length===nf);
await p.evaluate(()=>scrollTo(0,0));await p.click('#n-plan [data-n="0"]');await p.click('#outils [data-vue="poutrelles"]');await p.waitForTimeout(200);const np=+plat(await p.textContent("#stat")).match(/^(\d+) poutrelles/)[1];verifier("les poutrelles du rez-de-chaussée",f.lignes.filter(l=>l.c==="RDC-POUTRELLES").length>=np,f.lignes.filter(l=>l.c==="RDC-POUTRELLES").length+" "+np);
// Un mur existant est marqué, et rien n'y est percé.
await modele(5);const g=await dxf();verifier("le mur existant est en tirets",g.lignes.filter(l=>l.c==="RDC-EXISTANT"&&l.tirets).length===1&&g.textes.some(t=>t.t==="Mur existant"));
// Toutes les maisons s'exportent.
for(const i of[0,1,3,4]){await modele(i);const h=await dxf();verifier(h.nom.replace(/^Plan - |\.dxf$/g,"")+" : "+h.lignes.length+" lignes",h.lignes.length>40&&!/NaN|undefined/.test(h.brut.toString("latin1")))}
await fin();
