// Un petit téléphone, 320 points de large.
import {ouvrir} from "./commun.mjs"; const {p,fin}=await ouvrir({w:320,h:600,theme:"light",port:8137});
await p.locator('[data-n="T"]').tap();await p.waitForTimeout(150);await p.screenshot({path:"s1.png"});await p.tap("#k-fermer");
const deb=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);console.log("débordement 320",await deb());
await p.evaluate(()=>document.querySelector("#s-quantites").scrollIntoView());await p.waitForTimeout(200);await p.screenshot({path:"s2.png"});
await p.evaluate(()=>scrollTo(0,1e6));await p.waitForTimeout(200);await p.screenshot({path:"s3.png"});console.log("pied :",(await p.textContent(".pied")).replace(/\s+/g," ").trim(),"|",await p.getAttribute(".pied a","href"));
await p.evaluate(()=>scrollTo(0,0));await p.tap('[data-o="maison"]');await p.waitForTimeout(1200);await p.screenshot({path:"s4.png"});console.log("débordement 3D",await deb());await fin();
// Une fenêtre minuscule, le temps qu'elle change de grandeur : le plan rapetisse, son échelle ne devient jamais négative.
{const A=await ouvrir({w:1280,h:900,port:8137}),f=[];A.p.on("console",m=>{if(m.type()==="error"&&!/404/.test(m.text()))f.push(m.text())});
 await A.p.evaluate(async()=>{location.hash="plan="+await Partage.emballer({nom:"Essai",plan:Maisons.plan(Maisons.LISTE.find(m=>m.nom==="Deux étages"))})});await A.p.waitForFunction(()=>!location.hash);await A.p.waitForTimeout(700);
 for(const[width,height]of[[1000,120],[700,90],[390,110],[200,60],[1280,900]]){await A.p.setViewportSize({width,height});await A.p.waitForTimeout(300)}
 console.log(f.length?`ERREUR fenêtre minuscule : ${f[0]}`:"juste  une fenêtre minuscule se dessine sans erreur");if(f.length)process.exitCode=1;await A.fin()}
