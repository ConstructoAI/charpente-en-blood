// Un petit téléphone, 320 points de large.
import {ouvrir} from "./commun.mjs"; const {p,fin}=await ouvrir({w:320,h:600,theme:"light",port:8137});
await p.locator('[data-n="T"]').tap();await p.waitForTimeout(150);await p.screenshot({path:"s1.png"});await p.tap("#k-fermer");
const deb=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);console.log("débordement 320",await deb());
await p.evaluate(()=>document.querySelector("#s-quantites").scrollIntoView());await p.waitForTimeout(200);await p.screenshot({path:"s2.png"});
await p.evaluate(()=>scrollTo(0,1e6));await p.waitForTimeout(200);await p.screenshot({path:"s3.png"});console.log("pied :",(await p.textContent(".pied")).replace(/\s+/g," ").trim(),"|",await p.getAttribute(".pied a","href"));
await p.evaluate(()=>scrollTo(0,0));await p.tap('[data-o="maison"]');await p.waitForTimeout(1200);await p.screenshot({path:"s4.png"});console.log("débordement 3D",await deb());await fin();
