// Annuler et rétablir : chaque geste se défait, dans l'ordre, et se refait.
import {ouvrir} from "./commun.mjs"; const {p,cote,fin}=await ouvrir({port:8190}); const verifier=(quoi,ok)=>console.log(ok?"juste ":"ERREUR",quoi);
const cotes=async()=>(await p.locator("#cotes li b").allTextContents()).join(" "),presse=s=>p.getAttribute(s,"aria-pressed");
verifier("rien à annuler au départ",!await p.isVisible("#z-retour"));
await p.tap('[data-n="Rectangle"]');await cote("32");await cote("24");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");const c1=await cotes();
verifier("bouton visible",await p.isVisible("#z-retour"));await p.tap('#b-n [data-x="2"]');await p.tap('#E [data-x="24"]');
verifier("deux étages, 24 po",await presse('#b-n [data-x="2"]')==="true"&&await presse('#E [data-x="24"]')==="true");
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:"annuler.png"});
await p.tap('#z-retour [data-r="-1"]');verifier("l'entraxe revient à 16",await presse('#E [data-x="16"]')==="true"&&await presse('#b-n [data-x="2"]')==="true");
await p.tap('#z-retour [data-r="-1"]');verifier("un seul étage, mêmes cotes",await presse('#b-n [data-x="1"]')==="true"&&await cotes()===c1);
await p.tap('#z-retour [data-r="1"]');await p.tap('#z-retour [data-r="1"]');verifier("rétabli",await presse('#b-n [data-x="2"]')==="true"&&await presse('#E [data-x="24"]')==="true"&&await p.isDisabled('#z-retour [data-r="1"]'));
await p.keyboard.press("Control+z");verifier("Ctrl+Z",await presse('#E [data-x="16"]')==="true");await p.keyboard.press("Control+y");verifier("Ctrl+Y",await presse('#E [data-x="24"]')==="true");
// Une valeur tapée, puis un geste ailleurs sans presser « Suite » : deux annulations. Des touches rapides sur un même bouton : une seule.
await p.locator("#cotes button").nth(0).tap();await p.locator("#k-touches button",{hasText:/^3$/}).tap();await p.locator("#k-touches button",{hasText:/^6$/}).tap();await p.tap("#k-fermer");const c2=await cotes();await p.tap('#E [data-x="12"]');
await p.tap('#z-retour [data-r="-1"]');verifier("l'entraxe seul se défait",await cotes()===c2&&c2!==c1&&await presse('#E [data-x="24"]')==="true");await p.tap('#z-retour [data-r="-1"]');verifier("puis la cote",await cotes()===c1);
// Une ouverture glissée lentement, avec une pause : un seul geste.
const baie=async()=>(await p.locator("#baies .baie [data-p]").allTextContents()).join();await p.locator("#lettres button").nth(0).tap();await p.waitForTimeout(200);const b0=await baie(),q=await p.locator("#elev g[data-b] rect").first().boundingBox(),cd=await p.context().newCDPSession(p),T=(type,x,y)=>cd.send("Input.dispatchTouchEvent",{type,touchPoints:x==null?[]:[{x,y}]}),y=q.y+q.height/2,x0=q.x+q.width/2;
await T("touchStart",x0,y);for(let i=1;i<=6;i++)await T("touchMove",x0+i*3,y);await p.waitForTimeout(750);for(let i=7;i<=12;i++)await T("touchMove",x0+i*3,y);await T("touchEnd");await p.waitForTimeout(450);const b1=await baie();await p.tap('#z-retour [data-r="-1"]');verifier("glisser avec une pause : une annulation",b1!==b0&&await baie()===b0);
// Redessiner par erreur se défait aussi.
await p.evaluate(()=>document.querySelector("#redessiner").scrollIntoView());await p.tap("#redessiner");await p.waitForTimeout(200);verifier("contour effacé",await p.isVisible("#invite"));await p.tap('#z-retour [data-r="-1"]');verifier("contour revenu",await cotes()===c1);
await p.reload();await p.waitForTimeout(900);verifier("gardé après rechargement",await cotes()===c1&&!await p.isVisible("#z-retour"));await fin();
