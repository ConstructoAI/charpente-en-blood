// Deux étages et un sous-sol en 3D : levée, extérieur, chaque niveau de l'intérieur, dessus, nuit.
import {ouvrir} from "./commun.mjs"; const [W=390,H=760,theme="light",pre="u"]=process.argv.slice(2);const {p,c,cote,fin}=await ouvrir({w:+W,h:+H,theme,port:8142});let no=0;const photo=async n=>p.screenshot({path:`${pre}${++no}-${n}.png`});
await p.locator('[data-n="Rectangle"]').tap();await p.waitForTimeout(100);await cote("32");await cote("26");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
await p.locator('#b-n [data-x="2"]').tap();await p.waitForTimeout(200);await p.locator('#x-forme [data-x="2"]').tap();await p.waitForTimeout(100);await p.locator('#b-ss [data-x="1"]').tap();await p.waitForTimeout(200);
await p.locator("#voir").tap();const t0=Date.now();await p.waitForTimeout(5000);await photo("levage");console.log(await p.textContent("#stat"),await p.textContent("#o-av"));await p.waitForTimeout(16000);await photo("dehors");console.log(await p.textContent("#stat"),"|",await p.textContent("#posees"));
await p.locator("#r-av").scrollIntoViewIfNeeded();await p.waitForTimeout(200);await photo("reglette");await p.evaluate(()=>scrollTo(0,0));
await p.tap('#vues [data-v="1"]');await p.waitForTimeout(7000);await photo("dedans-ss");for(const k of[0,1]){await p.tap(`#n-vue [data-n="${k}"]`);await p.waitForTimeout(7000);await photo("dedans-"+k)}
await p.tap('#vues [data-v="2"]');await p.waitForTimeout(6000);await photo("dessus");await p.tap('#vues [data-v="0"]');await p.locator('[data-m="nuit"]').tap();await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(8000);await photo("nuit");
console.log("débordement",await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await fin();
