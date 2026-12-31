// Maison en L de deux étages avec sous-sol : quantités par partie, commande, formules et fiches PDF.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs"; const [W=390,H=760,theme="light"]=process.argv.slice(2);const {p,c,cote,fin}=await ouvrir({w:+W,h:+H,theme,port:8143});
await p.locator('[data-n="L"]').tap();await cote("36");await cote("18");await cote("16");await cote("14","6",8);if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
await p.locator('#b-n [data-x="2"]').tap();await p.waitForTimeout(200);await p.locator('#x-forme [data-x="2"]').tap();await p.waitForTimeout(100);await p.locator('#b-ss [data-x="1"]').tap();await p.waitForTimeout(200);await p.locator('#x-forme [data-x="1"]').tap();await p.waitForTimeout(100);
console.log(await p.textContent("#stat"),"|",await p.textContent("#x-alerte"));
const lignes=async s=>(await p.locator(s+" tr").evaluateAll(t=>t.map(r=>[...r.children].map(c=>c.textContent).join(" | ")))).join("\n");
for(const x of["tout","3","0","1","toit"]){await p.locator(`#q-partie [data-x="${x}"]`).tap();await p.waitForTimeout(100);console.log("\n=====",x,"|",await p.textContent("#q-titre"),"|",await p.textContent("#q-commande"),"|",(await p.locator(".gros b").allTextContents()).join(" / "));console.log(await lignes("#q-achat"))}
await p.locator('#q-partie [data-x="tout"]').tap();await p.tap("#f-pdf");await p.waitForTimeout(800);await p.locator('#i-partie [data-x="3"]').tap();await p.tap("#f-pdf");await p.waitForTimeout(500);await p.tap("#c-pdf");await p.waitForTimeout(500);
await p.locator('#q-liste [data-x="formules"]').tap();await p.waitForTimeout(150);console.log("\n===== formules\n"+await lignes("#q-achat"));console.log(await p.textContent("#q-source"),"|",await p.textContent("#q-questions"));
const F=await p.evaluate(()=>window.__fichiers);F.forEach((f,i)=>{fs.writeFileSync(`etages-${i}.pdf`,Buffer.from(f.b,"base64"));console.log(f.filename,Math.round(f.b.length*.75))});
console.log("débordement",await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await fin();
