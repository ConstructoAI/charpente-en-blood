// Annuler et rétablir : chaque geste se défait, dans l'ordre, et se refait.
import {ouvrir} from "./commun.mjs"; const {p,cote,fin}=await ouvrir({port:8190}); const verifier=(quoi,ok)=>console.log(ok?"juste ":"ERREUR",quoi);
const cotes=async()=>(await p.locator("#cotes li b").allTextContents()).join(" "),presse=s=>p.getAttribute(s,"aria-pressed");
verifier("rien à annuler au départ",!await p.isVisible("#z-retour"));
await p.tap('[data-n="Rectangle"]');await cote("32");await cote("24");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(700);const c1=await cotes();
verifier("bouton visible",await p.isVisible("#z-retour"));await p.tap('#b-n [data-x="2"]');await p.waitForTimeout(700);await p.tap('#E [data-x="24"]');await p.waitForTimeout(700);
verifier("deux étages, 24 po",await presse('#b-n [data-x="2"]')==="true"&&await presse('#E [data-x="24"]')==="true");
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:"annuler.png"});
await p.tap('#z-retour [data-r="-1"]');verifier("l'entraxe revient à 16",await presse('#E [data-x="16"]')==="true"&&await presse('#b-n [data-x="2"]')==="true");
await p.tap('#z-retour [data-r="-1"]');verifier("un seul étage, mêmes cotes",await presse('#b-n [data-x="1"]')==="true"&&await cotes()===c1);
await p.tap('#z-retour [data-r="1"]');await p.tap('#z-retour [data-r="1"]');verifier("rétabli",await presse('#b-n [data-x="2"]')==="true"&&await presse('#E [data-x="24"]')==="true"&&await p.isDisabled('#z-retour [data-r="1"]'));
await p.keyboard.press("Control+z");verifier("Ctrl+Z",await presse('#E [data-x="16"]')==="true");await p.keyboard.press("Control+y");verifier("Ctrl+Y",await presse('#E [data-x="24"]')==="true");
// Redessiner par erreur se défait aussi.
await p.evaluate(()=>document.querySelector("#redessiner").scrollIntoView());await p.tap("#redessiner");await p.waitForTimeout(200);verifier("contour effacé",await p.isVisible("#invite"));await p.tap('#z-retour [data-r="-1"]');verifier("contour revenu",await cotes()===c1);
await p.reload();await p.waitForTimeout(900);verifier("gardé après rechargement",await cotes()===c1&&!await p.isVisible("#z-retour"));await fin();
