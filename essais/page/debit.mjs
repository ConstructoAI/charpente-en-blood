// Le plan de coupe, lu sur sa feuille : chaque planche de la commande y est, chaque pièce des murs une fois et une seule, et rien ne dépasse.
import {ouvrir} from "./commun.mjs"; import zlib from "node:zlib";
await import("../../page/debit.js"); const Debit=globalThis.Debit;
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d??null)),po=t=>{const m=plat(t).match(/^(?:(\d+) pi)?\s*(?:(\d+)?(?:\s*(\d+)\/(\d+))?)?(?: po)?$/);return m?(+m[1]||0)*12+(m[3]&&!m[2]?m[3]/m[4]:(+m[2]||0)+(m[3]?m[3]/m[4]:0)):NaN};

// ── Le partage seul ── Les cas du moteur (`metre.blood`), puis ce qui vaut pour toute liste de pièces.
const de=l=>Debit.debiter(l.map(l=>({l}))),compte=l=>Debit.compter(de(l)).join();
verifier("les cas du moteur",compte([96,96])==="2,0,0,0,0,0"&&compte([96,95])==="0,0,0,0,1,0"&&compte([48,60,30])==="0,0,1,0,0,0"&&compte([204,96])==="1,0,0,0,0,1",[compte([96,96]),compte([96,95]),compte([48,60,30]),compte([204,96])]);
{let g=7,faux=0;const h=()=>(g=(g*16807)%2147483647)/2147483647;for(let t=0;t<200;t++){const l=Array.from({length:1+h()*60|0},()=>Math.round((3+h()*200)*16)/16),P=de(l);if(P.flatMap(p=>p.coupes.map(c=>c.l)).sort((a,b)=>a-b).join()!==[...l].sort((a,b)=>a-b).join())faux++;for(const p of P){const s=p.coupes.reduce((s,c)=>s+c.l,0)+(p.coupes.length-1)/8;if(p.format?s>p.format+.01||p.format>96&&s<=p.format-24:p.coupes.length>1||s<=192)faux++}}
 verifier("deux cents listes au hasard : rien de perdu, et la plus courte planche qui suffit",!faux,faux)}

const {p,fin}=await ouvrir({port:8900,w:1280,h:900});
const modele=async i=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}await p.click(`#pr-modeles [data-i="${i}"]`);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer")};
const regler=async(...L)=>{for(const s of L){await p.locator(s).first().scrollIntoViewIfNeeded();await p.click(s);await p.waitForTimeout(500)}};
const fichier=async id=>{await p.evaluate(i=>{window.__fichiers.length=0;document.querySelector(i).click()},id);for(let k=0;k<300&&!await p.evaluate(()=>window.__fichiers.length);k++)await p.waitForTimeout(100);await p.waitForTimeout(80);return{nom:await p.evaluate(()=>window.__fichiers[0].filename),b:Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64"),mot:plat(await p.textContent("#c-etat"))}};
// Les pages d'un PDF : chaque texte avec sa place, sa taille et sa graisse.
const pages=b=>[...b.toString("latin1").matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(s=>[...s.matchAll(/BT \/([GN]) ([\d.]+) Tf 1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm <([0-9a-f]*)> Tj/gi)].map(m=>({g:m[1]==="G",t:+m[2],x:+m[3],y:792-m[4],s:Buffer.from(m[5],"hex").toString("latin1").replace(/\x92/g,"’").replace(/\x9c/g,"œ").replace(/[\xa0]/g," ")})));
// Les feuilles d'un classeur : des rangées de textes et de nombres.
const feuilles=x=>{const F={};for(let i=0;(i=x.indexOf("PK\x03\x04",i,"latin1"))>=0;){const m=x.readUInt16LE(i+8),t=x.readUInt32LE(i+18),a=x.readUInt16LE(i+26),b=x.readUInt16LE(i+28),f=x.toString("utf8",i+30,i+30+a),c=x.subarray(i+30+a+b,i+30+a+b+t);F[f]=(m?zlib.inflateRawSync(c):c).toString("utf8");i+=30+a+b+t}
 const clair=s=>plat(s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&")),T=[...F["xl/sharedStrings.xml"].matchAll(/<si><t[^>]*>([\s\S]*?)<\/t><\/si>/g)].map(m=>clair(m[1])),N=[...F["xl/workbook.xml"].matchAll(/<sheet name="([^"]*)"/g)].map(m=>clair(m[1]));
 return Object.fromEntries(N.map((n,i)=>[n,[...F[`xl/worksheets/sheet${i+1}.xml`].matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r=>[...r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(c=>{const v=(c[2]||"").match(/<v>([^<]*)<\/v>/)?.[1];return v==null?"":/t="s"/.test(c[1])?T[v]:+v}))]))};
// Le plan de coupe, rangée par rangée, tel qu'il est imprimé : le titre du groupe, le nombre de planches, leur format et la longueur de chaque coupe.
function lire(P){
 const R=[];let titre="",bois="";
 for(const q of P)for(const o of q){
  if(o.g&&o.t===13&&/^2 × \d+$/.test(o.s)){bois=o.s;titre=q.find(r=>Math.abs(r.y-o.y)<.1&&r.x>o.x&&r.x<120).s.replace(/ \(suite\)$/,"");continue}
  const n=o.g&&o.x<37&&o.s.match(/^(\d+) planches?$/);if(!n)continue;const ici=q.filter(r=>r.x>100&&r.y>o.y-10&&r.y<o.y+21),f=q.find(r=>r.x<37&&Math.abs(r.y-o.y-10.5)<.1).s.match(/^de (\d+) pi$/)[1],mots=ici.find(r=>/^De gauche à droite : /.test(r.s));
  const l=mots?mots.s.replace(/^.*? : |\.$/g,"").split(" + ").flatMap(t=>{const m=t.match(/^(\d+) × (.*)$/);return Array(m?+m[1]:1).fill(po(m?m[2]:t))}):ici.filter(r=>r.g).sort((a,b)=>a.x-b.x).map(r=>po(r.s));
  R.push({titre,bois,n:+n[1],format:f*12,l})}
 return R}
const somme=L=>{const m=new Map();for(const[c,n]of L)m.set(c,(m.get(c)||0)+n);return m},ecarts=(a,b)=>[...new Set([...a.keys(),...b.keys()])].filter(c=>(a.get(c)||0)!==(b.get(c)||0)).map(c=>[c,a.get(c)||0,b.get(c)||0]);
async function maison(nom,court){
 const avant=plat(await p.textContent("#q-achat")),f=await fichier("#c-decoupe"),P=pages(f.b),R=lire(P),X=feuilles((await fichier("#c-excel")).b),texte=P.flat().map(o=>o.s).join(" "),planches=R.reduce((s,r)=>s+r.n,0);
 verifier(`${nom} : ${planches} planches sur ${P.length} feuilles, et le fichier le dit`,/^Plan de coupe/.test(f.nom)&&planches>20&&R.every(r=>r.l.length&&r.l.every(v=>v>0)),[f.nom,R.filter(r=>!r.l.every(v=>v>0)).slice(0,3)]);
 // La commande par partie, telle que le classeur la donne : mêmes planches, au compte net, sans les plis des poutres ni les poteaux pris un par planche.
 const C=X[Object.keys(X).find(n=>/^(Commande|Par partie)$/.test(n))].filter(r=>/^2 × \d+ × \d+ pi$/.test(r[1])&&!/^Poutre/.test(r[0])&&!/de plus de 16 pi/.test(r[1])&&+r[1].match(/(\d+) pi/)[1]<=16);
 const voulu=somme(C.map(r=>[r[1],r[3]])),eu=somme(R.map(r=>[`${r.bois} × ${r.format/12} pi`,r.n]));verifier(`${nom} : les planches de la commande, ni plus ni moins`,voulu.size>3&&!ecarts(voulu,eu).length,ecarts(voulu,eu));
 // Chaque pièce de la liste de coupe des murs paraît une fois ; les poteaux précoupés n'y sont pas.
 const murs=X["Liste de coupe"].filter(r=>typeof r[4]==="number"&&!/^(Poteau 2|Linteau composite)/.test(r[3])),eus=R.filter(r=>/^murs /.test(r.titre)),cle=(b,l)=>`${b} ${l}`;
 const listes=somme(murs.map(r=>[cle(r[3].match(/2 × \d+/)[0],r[6]),r[4]])),plans=somme(eus.flatMap(r=>r.l.map(l=>[cle(r.bois,l),r.n])));verifier(`${nom} : chaque pièce des murs une fois et une seule (${[...plans.values()].reduce((a,b)=>a+b,0)})`,listes.size>5&&!ecarts(listes,plans).length,ecarts(listes,plans).slice(0,8));
 const serre=R.filter(r=>{const s=r.l.reduce((a,b)=>a+b,0)+(r.l.length-1)/8;return s>r.format+.1||r.format>96&&s<=r.format-24-.1});verifier(`${nom} : chaque planche tient dans son format, et pas dans le plus court`,!serre.length,serre.slice(0,3));
 // Sur la feuille : rien hors des marges, et deux textes ne se touchent pas.
 const L=await p.evaluate(P=>P.map(q=>q.map(o=>Pdf.largeur(o.s,o.t,o.g))),P);let dehors=[],touche=[];
 P.forEach((q,k)=>{const B=q.map((o,i)=>[o.x,o.y-o.t*.72,o.x+L[k][i],o.y+o.t*.2,o.s]);for(const b of B)if(b[0]<35.5||b[2]>577||b[3]>786)dehors.push([k+1,b[4]]);for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const a=B[i],b=B[j];if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>.3&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.6)touche.push([k+1,a[4],b[4]])}});
 verifier(`${nom} : rien ne sort de la feuille ni ne se chevauche`,!dehors.length&&!touche.length,[dehors.slice(0,3),touche.slice(0,3)]);
 const pleine=P.every((q,k)=>k===P.length-1||Math.max(...q.filter(o=>o.y<750).map(o=>o.y))>660);verifier(`${nom} : pas de feuille à moitié vide avant la dernière`,pleine);
 verifier(`${nom} : la commande n’a pas bougé`,plat(await p.textContent("#q-achat"))===avant);
 const g=await fichier("#f-pdf"),F=pages(g.b),titres=F.map(q=>q.find(o=>o.y>75&&o.y<77&&o.g)?.s||""),i=titres.indexOf("Plan de coupe"),der=titres.findLastIndex(t=>/^(Mur|Section) /.test(t));
 verifier(`${nom} : ${court?"dans les fiches, juste après les murs":"à part des fiches, et la page le dit"}`,court?i===der+1&&i>0:i<0&&/^Le plan de coupe, de \d+ feuilles, s’imprime à part\. Le fichier PDF est prêt\.$/.test(g.mot),[i,der,g.mot]);
 return{R,texte,P}}

await modele(0);await maison("Un niveau",true);
// Le même partage faussé : la page le voit, ne donne pas de plan, et les fiches s'en passent en le disant.
await p.evaluate(()=>{window.__vrai=Debit.debiter;Debit.debiter=l=>{const P=window.__vrai(l);return P.length>3?P.slice(1):P};window.__fichiers.length=0;document.querySelector("#c-decoupe").click()});await p.waitForTimeout(400);
verifier("un plan qui ne suit pas la commande ne s’imprime pas",await p.evaluate(()=>!window.__fichiers.length)&&/^Le plan de coupe ne donne pas les mêmes planches que la commande : il ne s’imprime pas\. Servez-vous de la liste de coupe de chaque mur\.$/.test(plat(await p.textContent("#c-etat"))),plat(await p.textContent("#c-etat")));
{const g=await fichier("#f-pdf");verifier("et les fiches le disent",/^Le plan de coupe ne suit pas la commande : il n’y est pas\. Le fichier PDF est prêt\.$/.test(g.mot)&&!pages(g.b).some(q=>q.some(o=>o.s==="Plan de coupe")),g.mot)}
await p.evaluate(()=>{Debit.debiter=window.__vrai});
await modele(1);{const{texte,R}=await maison("Deux niveaux, sous-sol et escaliers",false);verifier("les escaliers y sont, avec leurs limons et leurs marches",R.filter(r=>/^escalier du /.test(r.titre)&&r.bois==="2 × 12").length>3&&/Limon/.test(texte)&&/Marche/.test(texte));verifier("et ce qui n’y est pas se dit",/Comptés à part dans la commande, et absents de ce plan : les poteaux précoupés, les plis des poutres\./.test(texte),texte.slice(-400))}
await modele(3);await regler('#b-usine [data-x="1"]');{const{texte}=await maison("En usine",true);verifier("en usine, chaque pièce nomme sa section, et le rang du haut reste au chantier",/ [A-D]\d( \(\d+\))?/.test(texte)&&/ [A-D] haut/.test(texte)&&/« Haut » : le rang du haut de la sablière, à poser au chantier\./.test(texte.replace(/[\xab]/g,"«").replace(/[\xbb]/g,"»")),texte.slice(0,700))}
await fin();
