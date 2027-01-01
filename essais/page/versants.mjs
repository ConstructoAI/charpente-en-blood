// Le nombre de versants du toit, d'un seul choix, et les toits à ailes tout en fermes.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d);
const {p,cote,fin}=await ouvrir({port:8340,w:390,h:844}),t=async s=>(await p.textContent(s)).replace(/\u00a0/g," "),achat=()=>t("#q-achat"),fermer=async()=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer")},
 versants=async v=>{await p.tap(`#b-toit [data-x="${v}"]`);await p.waitForTimeout(350)},choisi=()=>p.evaluate(()=>document.querySelector('#b-toit [aria-pressed="true"]')?.dataset.x||""),
 // Les murs surmontés d'un pignon, d'après leur fiche.
 pignons=async()=>{const r=[];for(const l of await p.locator("#lettres button:not(.interieur)").allTextContents()){await p.locator("#lettres button",{hasText:new RegExp("^"+l.trim()+"$")}).first().tap();await p.waitForTimeout(80);if(await p.isVisible("#m-toit")&&await p.getAttribute('#pignon [data-x="1"]',"aria-pressed")==="true")r.push(l.trim())}return r.join("")},
 // La part de la commande qui touche au toit.
 toit=async()=>{const A=await achat(),i=A.indexOf("Ferme");return A.slice(i,i+1500)};
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");await fermer();
verifier("au départ, deux versants",await choisi()==="2"&&/Ferme de pignon/.test(await achat()),await choisi());
const deux=await pignons();verifier("un pignon à chaque bout",deux.length===2,deux);
await versants(3);const a=await pignons(),A3=await achat();verifier("3 : un pignon, une croupe",await choisi()==="3"&&a.length===1&&/maîtresse de croupe/.test(A3)&&/Ferme de pignon/.test(A3),a+" "+await choisi());
await versants(3);const b=await pignons();verifier("3 encore : la croupe change de bout",await choisi()==="3"&&b.length===1&&b!==a,a+b);
await versants(4);const A4=await achat();verifier("4 : des croupes partout",await choisi()==="4"&&(await pignons())===""&&!/Ferme de pignon/.test(A4)&&/maîtresse de croupe/.test(A4),await choisi());
verifier("la page dit que la disposition est proposée",/Son ingénieur la confirme/.test(await t("#d-croupe")));
await p.reload();await p.waitForTimeout(900);verifier("le choix reste avec le plan",await choisi()==="4",await choisi());
await versants(2);verifier("retour aux deux pignons",await pignons()===deux&&await choisi()==="2");
// Un mur changé à la main : le choix le montre.
await p.locator("#lettres button",{hasText:new RegExp("^"+deux[0]+"$")}).first().tap();await p.waitForTimeout(150);await p.tap('#pignon [data-x="0"]');await p.waitForTimeout(300);
verifier("changer un mur à la main se voit dans le choix",await choisi()==="3",await choisi());
// Les ailes : ferme maîtresse et fermes de noue, sans un seul chevron, sauf ceux des rives.
for(const n of["L","T"]){
 await p.tap("#redessiner");await p.waitForTimeout(300);await p.tap(`[data-n="${n}"]`);await p.waitForTimeout(200);await fermer();await p.waitForTimeout(400);
 verifier(`en ${n} : ferme maîtresse et fermes de noue`,/maîtresse de noue/.test(await achat())&&/noue/i.test(await toit()),await toit());
 verifier(`en ${n} : plus un chevron`,!/Chevrons 2 × 8|Arêtiers 2|Noues 2/.test(await t("#q-corps")),await t("#q-corps"));
 await versants(4);verifier(`en ${n}, tout en croupes`,/maîtresse de croupe/.test(await achat())&&/noue/i.test(await toit())&&!/Chevrons 2 × 8|Arêtiers 2|Noues 2/.test(await t("#q-corps")),await toit());await versants(2)}
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))}
await fin();
