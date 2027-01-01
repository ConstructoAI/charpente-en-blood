// De grandes maisons, au-delà des 6 000 pièces réservées au départ : tout se calcule, et la mémoire se reprend quand la maison change de taille.
import {ouvrir} from "./commun.mjs";
const{p,fin}=await ouvrir({w:1280,h:820,port:8250}),dire=(t,ok,v="")=>console.log((ok?"juste  ":"ERREUR ")+t+(v!==""?" : "+v:""));
const taper=async t=>{for(const c of t)await p.locator("#k-touches button",{hasText:new RegExp("^"+c+"$")}).click();await p.locator("#k-touches .suite").click()};
const mesures=async()=>{await p.waitForTimeout(400);return p.evaluate(()=>({titre:document.querySelector("#q-titre").textContent,pmp:+document.querySelector("#g-pmp").textContent.replace(/\D/g,""),fermes:+document.querySelector("#g-fermes").textContent.replace(/\D/g,""),etat:document.querySelector("#stat").textContent}))};
const poser=async(a,b)=>{await p.evaluate(()=>document.querySelector("#cotes button").click());await taper(a);await p.evaluate(()=>document.querySelectorAll("#cotes button")[1].click());await taper(b);if(await p.isVisible("#clavier"))await p.click("#k-fermer")};
await p.click('[data-n="Rectangle"]');await p.click("#k-fermer");await poser("60","50");
let m=await mesures();const un=m.pmp;dire("60 × 50 pi, un étage",m.pmp>2000&&m.fermes>25,JSON.stringify(m));
await p.click('#b-n [data-x="3"]');m=await mesures();dire("trois étages",m.pmp>2.5*un,JSON.stringify(m));const trois=m.pmp;
await p.click('#b-ss [data-x="1"]');m=await mesures();dire("avec un sous-sol",m.pmp>=trois,JSON.stringify(m));
await poser("90","70");m=await mesures();dire("90 × 70 pi, trois étages et sous-sol",m.pmp>1.3*trois,JSON.stringify(m));
await p.click("#voir");await p.waitForFunction(()=>/\d+\/\d+/.test(document.querySelector("#stat").textContent)||/rayons/.test(document.querySelector("#stat").textContent),null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(3000);const pieces=await p.textContent("#posees");dire("l'image 3D se calcule",/\d/.test(pieces)&&!/ne peut pas/.test(await p.textContent("#stat")),pieces+" | "+await p.textContent("#stat"));
await p.click('#onglets [data-o="plan"]');await p.click('#b-n [data-x="1"]');m=await mesures();await p.click('#b-n [data-x="3"]');const r=await mesures();dire("un étage, puis trois de nouveau",m.pmp<r.pmp&&r.pmp>1.3*trois,`${m.pmp} puis ${r.pmp}`);
await p.click("#voir");await p.waitForTimeout(4000);dire("l'image revient après le changement",!/ne peut pas/.test(await p.textContent("#stat")),await p.textContent("#stat"));await p.screenshot({path:"grande.png"});
await fin();
