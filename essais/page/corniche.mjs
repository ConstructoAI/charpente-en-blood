// La corniche aux égouts et aux pignons : quantités et images.
import {ouvrir} from "./commun.mjs"; const {p,fin}=await ouvrir({w:412,h:800,theme:"light",port:8161});p.on("pageerror",e=>console.log("ERREUR",e.message));
await p.locator('[data-n="L"]').tap();await p.waitForTimeout(150);await p.tap("#k-fermer");await p.screenshot({path:"k1.png"});
const lire=async()=>p.evaluate(()=>[...document.querySelectorAll("#q-corps tr")].map(t=>[...t.children].map(c=>c.textContent).join(" ")).filter(t=>/rive|Faîte|Égouts|Fermes|Toit, 5/i.test(t)).concat([...document.querySelectorAll("#q-achat tr")].map(t=>[...t.children].map(c=>c.textContent).join(" ")).filter(t=>/Ferme|2 × 4 ×|Soffite|Larmier|Bardeaux|Bande/.test(t))));
console.log("16/16",await lire());
const regler=async(id,v)=>p.evaluate(([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},[id,v]);
await regler("rive",0);await p.waitForTimeout(100);console.log("16/0",await lire());await regler("rive",16);await regler("egout",24);await p.waitForTimeout(100);console.log("24/16",await lire(),await p.textContent("#o-egout"),await p.textContent("#o-rive"));
await p.evaluate(()=>document.querySelector("#r-egout").scrollIntoView({block:"center"}));await p.waitForTimeout(150);await p.screenshot({path:"k2.png"});await regler("egout",16);
await p.evaluate(()=>scrollTo(0,0));await p.tap('[data-o="maison"]');await regler("av",80);await p.waitForTimeout(9000);await p.screenshot({path:"k3.png"});await regler("av",100);await p.waitForTimeout(7000);await p.screenshot({path:"k4.png"});
await p.evaluate(()=>{});console.log("erreurs console finies");await fin();
