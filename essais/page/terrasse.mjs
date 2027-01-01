// Galeries, terrasses et balcons : ajouter, régler, annuler, déplacer le mur, envoyer par lien.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs"; const verifier=(quoi,ok,...d)=>console.log(ok?"juste ":"ERREUR",quoi,...d);
for(const[w,h,port]of[[390,844,8410],[1280,860,8411]]){console.log("==",w);
const{p,cote,touches,fin}=await ouvrir({w,h,port,faux:false,avant:()=>{window.__envois=[];navigator.share=d=>{window.__envois.push({...d});return Promise.resolve()};navigator.canShare=()=>true}}),
 T=async s=>{const l=typeof s==="string"?p.locator(s).first():s;await(w<900?l.tap():l.click());await p.waitForTimeout(150)},
 plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),ter=async(k=0)=>(await plan()).niveaux[k].terrasses,
 mur=l=>T(p.locator("#lettres button",{hasText:new RegExp("^"+l+"$")})),haut=()=>p.evaluate(()=>scrollTo(0,0)),
 saisir=async(s,pi,po)=>{await T(s);if(w<900)await cote(pi,po);else{for(const c of pi)await p.keyboard.press(c);if(po){await p.keyboard.press(" ");for(const c of po)await p.keyboard.press(c)}await p.keyboard.press("Enter")}await p.waitForTimeout(150)};
await T('[data-n="Rectangle"]');if(w<900){await cote("36");await cote("24")}else{for(const v of["36","24"]){for(const c of v)await p.keyboard.press(c);await p.keyboard.press("Enter")}}if(await p.isVisible("#clavier"))await T("#k-fermer");
verifier("aucune terrasse au départ",!("terrasses"in(await plan()).niveaux[0])&&!await p.locator("[data-ter]").count());
const avant=await p.evaluate(()=>document.querySelector("#q-liste")?.textContent);
// L'ajout : devant la porte la plus large du mur.
await mur("A");const porte=(await plan()).niveaux[0].baies?.filter(b=>b.m===0&&!b.bas)||[];await T('#ajouts [data-t="terrasse"]');let q=(await ter())[0];
verifier("12 pi sur 10, dans le mur",q.l===144&&q.p===120&&q.a>=0&&q.a+q.l<=432,JSON.stringify(q));verifier("la fiche la montre",/^Terrasse T1, 12 pi × 10 pi$/.test(await p.textContent("#m-titre"))&&await p.isVisible("#m-terrasse")&&!await p.isVisible("#ajouts"));
verifier("aucun reproche",!(await p.textContent("#t-alerte"))&&!(await p.textContent("#t-avis")),await p.textContent("#t-alerte"),await p.textContent("#t-avis"));
console.log(await p.textContent("#t-note"));
// Les réglages : une valeur choisie s'enregistre, « Auto » s'efface.
await saisir('#t-cotes [data-h="l"]',"16");await saisir('#t-cotes [data-h="p"]',"12");q=(await ter())[0];verifier("16 pi sur 12",q.l===192&&q.p===144,JSON.stringify(q));
await T('#t-g [data-x="42"]');await T('#t-ap [data-x="1"]');await T('#t-esc [data-x="2"]');q=(await ter())[0];verifier("garde-corps de 42 po, béton, escalier à gauche",q.g===42&&q.ap===1&&q.esc===2,JSON.stringify(q));
await T('#t-g [data-x=""]');await T('#t-ap [data-x="0"]');q=(await ter())[0];verifier("« Auto » ne s'enregistre pas",!("g"in q)&&!("ap"in q));
// Une valeur saisie l'emporte : hors du mur, la page le dit et la garde.
await saisir('#t-cotes [data-h="a"]',"30");verifier("au-delà du mur : gardée et signalée",(await ter())[0].a===360&&/dépasse/.test(await p.textContent("#t-avis")),await p.textContent("#t-avis"));await saisir('#t-cotes [data-h="a"]',"12");
verifier("plus de reproche",!(await p.textContent("#t-alerte"))&&!(await p.textContent("#t-avis")),await p.textContent("#t-alerte"),await p.textContent("#t-avis"));
// Annuler, rétablir : deux mesures, puis les trois réglages.
await haut();for(let i=0;i<5;i++)await T('#z-retour [data-r="-1"]');q=(await ter())[0];verifier("annulé jusqu'à l'escalier devant",q.a===144.25&&q.esc===undefined&&q.g===42,JSON.stringify(q));for(let i=0;i<5;i++)await T('#z-retour [data-r="1"]');
q=(await ter())[0];verifier("rétabli",q.esc===2&&q.a===144&&!("g"in q),JSON.stringify(q));
// Le mur s'allonge : la terrasse garde sa distance du coin.
const a=(await ter())[0].a;await p.evaluate(()=>document.querySelector("#cotes").scrollIntoView());await T(p.locator("#cotes button").nth(0));if(w<900)await cote("40");else{for(const c of"40")await p.keyboard.press(c);await p.keyboard.press("Enter")}if(await p.isVisible("#clavier"))await T("#k-fermer");
verifier("mur de 40 pi, la terrasse au même endroit",(await ter())[0].a===a&&(await plan()).forme.v[0]===480,JSON.stringify((await ter())[0]));
// Les quantités, comptées à la main : sur des poutrelles, le plancher est à 21 po du sol. 12 pi sur 10 : dix solives aux 16 po, une lambourde, une rive, deux plis
// de 12 pi, trois pieux aux 8 pi au plus, vingt et un rangs de planches, trois contremarches. Rien d'autre du plan ne bouge.
const corps=()=>p.evaluate(()=>[...document.querySelectorAll("#q-corps tr")].map(r=>[...r.children].map(c=>c.childNodes[0]?.textContent||"").join("|")).join("\n")),achat=()=>p.evaluate(()=>[...document.querySelectorAll("#q-achat tr")].map(r=>[...r.children].map(c=>[...c.childNodes].filter(n=>n.nodeName!=="SMALL").map(n=>n.textContent).join("").replace(/[\u00a0\u202f]/g," ")).join("|")).join("\n"));
await T('#s-t [data-x="1"]');await T('#lettres [data-ter="0"]');await T("#t-retirer");const c0=await corps(),a0=await achat();await mur("A");await T('#ajouts [data-t="terrasse"]');await p.waitForTimeout(200);
{const c=(await corps()).split("\n"),i=c.findIndex(l=>/^Terrasse T1/.test(l)),t=c.slice(i+1),r=n=>t.find(l=>l.startsWith(n))?.split("|").slice(1,3).join(" "),a=await achat();
 verifier("quantités comptées à la main",r("Platelage")==="21 256"&&r("Lambourde et solives")==="11 109"&&r("Plis des poutres")==="2 24"&&r("Pieux vissés")==="3 ",[r("Platelage"),r("Lambourde et solives"),r("Plis des poutres"),r("Pieux vissés")].join(" ; "));
 verifier("à commander",/2 × 10 × 12 pi\|2\|3/.test(a)&&/Étrier à solive 2 × 8\|10\|10/.test(a)&&/Pieu vissé\|3\|3/.test(a));
 const sansT=a.split("\n"),d=sansT.findIndex(l=>l.startsWith("Terrasse T1")),f=sansT.findIndex((l,i)=>i>d&&!l.includes("|"));verifier("le reste de la commande ne bouge pas",[...sansT.slice(0,d),...sansT.slice(f)].join("\n")===a0);
 verifier("le reste des quantités ne bouge pas",c.filter((_,j)=>j<i||j>i+c.slice(i).findIndex(l=>l.startsWith("Total"))).join("\n")===c0);}
// Les fiches et le classeur de la terrasse seule. Chaque appui : au ruban, des deux coins du mur, sur le même point.
{await p.evaluate(()=>document.querySelector('#q-partie [data-x="terrasse"]').click());await p.waitForTimeout(200);const prendre=async(b,f)=>{const[d]=await Promise.all([p.waitForEvent("download",{timeout:20000}),p.evaluate(b=>document.querySelector(b).click(),b)]);await d.saveAs(f);return fs.readFileSync(f)};
 const o=await prendre("#f-pdf",`terrasse-${w}.pdf`),x=await prendre("#c-excel",`terrasse-${w}.xlsx`),t=[...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1").replace(/\xa0/g," ")),
  po=s=>{const m=/^(\d+)'-(?:(\d+)(?: (\d+)\/(\d+))?|(\d+)\/(\d+))"$/.exec(s);return m?m[1]*12+(+m[2]||0)+(m[3]?m[3]/m[4]:0)+(m[5]?m[5]/m[6]:0):NaN},
  i=t.indexOf("N°".normalize())>=0?t.indexOf("N°"):t.indexOf("N\xb0"),R=[];for(let j=i;j<t.length&&R.length<3;j++)if(/^[123]$/.test(t[j])&&!Number.isNaN(po(t[j+1])))R.push(t.slice(j+1,j+5).map(po));
 const L=(await plan()).forme.v[0]??480;verifier("trois appuis, au ruban depuis les deux coins",R.length===3&&R.every(([s,d,g,r])=>Math.abs(Math.hypot(s,d)-g)<.07&&Math.abs(Math.hypot(L-s,d)-r)<.07),JSON.stringify(R));
 verifier("la fiche a ses titres",["Terrasse T1","Coupe d\x92équerre au mur","Liste de coupe","3 pieux vissés"].every(q=>t.some(s=>s.startsWith(q))));verifier("la commande de la terrasse",t.some(s=>s==="Commande, terrasse"));verifier("classeur",x.length>4000);
 await p.evaluate(()=>document.querySelector('#q-partie [data-x="tout"]').click());await p.waitForTimeout(150)}
// Un balcon à l'étage.
await T('#b-n [data-x="2"]');if(await p.isVisible("#avis .fermer"))await T("#avis .fermer");await haut();await T('#n-plan [data-n="1"]');await mur("C");verifier("« + Balcon » à l'étage",(await p.textContent('#ajouts [data-t="terrasse"]'))==="+ Balcon");await T('#ajouts [data-t="terrasse"]');
const B=(await ter(1))?.[0];verifier("balcon de 8 pi sur 5",B?.l===96&&B?.p===60&&/^Balcon T2/.test(await p.textContent("#m-titre")),await p.textContent("#m-titre"));
await haut();await p.screenshot({path:`terrasse-${w}-etage.png`});await T('#n-plan [data-n="0"]');await p.screenshot({path:`terrasse-${w}-plan.png`});
// Le lien, ouvert ailleurs.
await haut();await T("#projet");await T("#pr-liste .plus");await T('[data-a="envoi"]');await p.waitForTimeout(300);const envoi=w<900?await p.evaluate(()=>__envois.pop()):{url:await p.evaluate(()=>navigator.clipboard.readText())},t0=await ter(0),t1=await ter(1);
await T("#pr-fermer");const L=await ouvrir({w:390,h:800,port:port+20,faux:false,url:"/"+envoi.url.slice(envoi.url.indexOf("#"))});await L.p.waitForTimeout(500);const r=await L.p.evaluate(()=>{const t=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(c=>/plans|projets/.test(c)&&JSON.parse(localStorage.getItem(c))?.P)||"charpente-2"));return t.P?Object.values(t.P).sort((a,b)=>b.maj-a.maj)[0].plan:t});
verifier("le lien garde les terrasses",JSON.stringify(r.niveaux[0].terrasses)===JSON.stringify(t0)&&JSON.stringify(r.niveaux[1].terrasses)===JSON.stringify(t1),JSON.stringify([r.niveaux.map(n=>n.terrasses),t0,t1]));await L.fin();
// Retirer, puis tout annuler.
await haut();await T('#n-plan [data-n="0"]');await T('#lettres [data-ter="0"]');await T("#t-retirer");verifier("retirée",!("terrasses"in(await plan()).niveaux[0]));await T(p.locator("#avis .bouton").first());verifier("et remise",(await ter())?.[0]?.l===144);
await fin()}
