// Galeries, terrasses et balcons : ajouter, régler, annuler, déplacer le mur, envoyer par lien.
import {ouvrir} from "./commun.mjs"; const verifier=(quoi,ok,...d)=>console.log(ok?"juste ":"ERREUR",quoi,...d);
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
// Un balcon à l'étage.
await T('#b-n [data-x="2"]');if(await p.isVisible("#avis .fermer"))await T("#avis .fermer");await haut();await T('#n-plan [data-n="1"]');await mur("C");verifier("« + Balcon » à l'étage",(await p.textContent('#ajouts [data-t="terrasse"]'))==="+ Balcon");await T('#ajouts [data-t="terrasse"]');
const B=(await ter(1))?.[0];verifier("balcon de 8 pi sur 5",B?.l===96&&B?.p===60&&/^Balcon T2/.test(await p.textContent("#m-titre")),await p.textContent("#m-titre"));
await haut();await p.screenshot({path:`terrasse-${w}-etage.png`});await T('#n-plan [data-n="0"]');await p.screenshot({path:`terrasse-${w}-plan.png`});
// Le lien, ouvert ailleurs.
await haut();await T("#projet");await T("#pr-liste .plus");await T('[data-a="envoi"]');await p.waitForTimeout(300);const envoi=w<900?await p.evaluate(()=>__envois.pop()):{url:await p.evaluate(()=>navigator.clipboard.readText())},t0=await ter(0),t1=await ter(1);
await T("#pr-fermer");const L=await ouvrir({w:390,h:800,port:port+20,faux:false,url:"/"+envoi.url.slice(envoi.url.indexOf("#"))});await L.p.waitForTimeout(500);const r=await L.p.evaluate(()=>{const t=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(c=>/plans|projets/.test(c)&&JSON.parse(localStorage.getItem(c))?.P)||"charpente-2"));return t.P?Object.values(t.P).sort((a,b)=>b.maj-a.maj)[0].plan:t});
verifier("le lien garde les terrasses",JSON.stringify(r.niveaux[0].terrasses)===JSON.stringify(t0)&&JSON.stringify(r.niveaux[1].terrasses)===JSON.stringify(t1),JSON.stringify([r.niveaux.map(n=>n.terrasses),t0,t1]));await L.fin();
// Retirer, puis tout annuler.
await haut();await T('#n-plan [data-n="0"]');await T('#lettres [data-ter="0"]');await T("#t-retirer");verifier("retirée",!("terrasses"in(await plan()).niveaux[0]));await T(p.locator("#avis .bouton").first());verifier("et remise",(await ter())?.[0]?.esc===2);
await fin()}
