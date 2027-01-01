// Un parcours complet au doigt : contour en biais, angle, murs intérieurs, poutrelles, fiches PDF, 3D, reprise.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs"; const {p,c,cote,fin,touches}=await ouvrir({w:+process.argv[2]||390,h:+process.argv[3]||760,theme:process.argv[4]||"light",port:8131});
const cdp=await c.newCDPSession(p);let no=0;const T=process.argv[5]||"r",photo=async n=>p.screenshot({path:`${T}${++no}-${n}.png`});
async function doigt(a){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:a[0][0],y:a[0][1]}]});for(const q of a.slice(1))await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:q[0],y:q[1]}]});await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(150)}
let g=3;const r=()=>{g=(g*16807)%2147483647;return g/2147483647-.5},ligne=(P,f)=>{const o=[];for(let i=0;i+1<P.length+(f?1:0);i++){const a=P[i],b=P[(i+1)%P.length];for(let k=0;k<14;k++)o.push([a[0]+(b[0]-a[0])*k/14+r()*4,a[1]+(b[1]-a[1])*k/14+r()*4])}if(!f)o.push(P[P.length-1]);return o};
const cotes=async()=>(await p.locator("#cotes li").allTextContents()).join(" | ");
// 1. Un rectangle au coin coupé, tracé d'un seul trait.
const bx=await p.locator("#plan").boundingBox(),W=bx.width,H=bx.height,S=[[.15,.12],[.62,.12],[.86,.38],[.86,.8],[.15,.8]].map(([a,o])=>[bx.x+a*W,bx.y+o*H]);await doigt(ligne(S,true));
console.log("coin coupé:",await cotes(),"|",await p.textContent("#stat"));await photo("coin");
await p.locator('#plan [data-mur="1"]').last().tap();await p.waitForTimeout(100);console.log("angles visibles",await p.isVisible("#k-angles"),await p.textContent("#k-degres"));await p.tap('#k-angles [data-a="30"]');await p.waitForTimeout(100);console.log("à 30°:",await cotes());await photo("angle");await p.tap('#k-angles [data-a="45"]');await p.tap("#k-fermer");
// 2. Cotes : A 20 pi, C 16 pi, D 30 pi, E 26 pi ; B se déduit.
await p.locator("#cotes button").nth(0).tap();await cote("24");await cote("10");console.log("après A et B:",await cotes(),"|",await p.textContent("#etat"));if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
// 3. Murs intérieurs.
await p.tap('[data-vue="cloisons"]');console.log("stat:",await p.textContent("#stat"));
const B=async()=>{const e=await p.locator("#plan .mur").boundingBox();return e},b=await B(),P=(a,o)=>[b.x+a*b.width,b.y+o*b.height];
await doigt(ligne([P(.03,.55),P(.97,.55)]));await doigt(ligne([P(.4,.56),P(.4,.97)]));await doigt(ligne([P(.55,.03),P(.55,.53)]));console.log("murs intérieurs:",await p.textContent("#stat"),"|",await p.textContent("#m-titre"));await photo("cloisons");
// Distance saisie, porteur, porte.
await p.locator("#cl-cotes button").first().tap();console.log("titre:",await p.textContent("#k-titre"),"| avant",await p.textContent("#k-pi"),await p.textContent("#k-po"),await p.textContent("#k-fr"));await cote("12","4",4);console.log("cotes 3:",await p.textContent("#cl-cotes"));await p.evaluate(()=>scrollTo(0,0));await photo("distance");
await p.locator("#lettres button.interieur").first().tap();await p.tap('#cl-role [data-x="1"]');await p.tap('#ajouts [data-t="battante"]');await p.waitForTimeout(100);await p.tap("#o-fini");console.log(await p.textContent("#m-titre"),"|",await p.textContent("#baies"),"|",(await p.locator("#coupe tr").allTextContents()).slice(0,4).join(" / "));await p.locator("#s-murs").screenshot({path:T+"-fiche.png"});
// 4. Poutrelles.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#s-t [data-x="1"]');await p.waitForTimeout(150);console.log("stat:",await p.textContent("#stat"));await p.evaluate(()=>scrollTo(0,0));await photo("poutrelles");await p.locator("#b-reglages").screenshot({path:T+"-reglages.png"});
console.log(await p.evaluate(()=>[...document.querySelectorAll("#q-achat tr")].slice(0,34).map(t=>t.textContent).join(" · ")));
await p.tap("#f-pdf");await p.waitForTimeout(400);const F=await p.evaluate(()=>window.__fichiers);fs.writeFileSync(T+"-fiches.pdf",Buffer.from(F[0].b,"base64"));
// 5. 3D.
await p.tap("#voir");await p.waitForTimeout(2200);await photo("levage");await p.waitForTimeout(14000);await photo("maison");await p.tap('#vues [data-v="1"]');await p.waitForTimeout(6000);await photo("dedans");console.log(await p.textContent("#posees"),"|",await p.textContent("#stat"),"| débordement",await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
const avant=await cotes();await p.reload();await p.waitForTimeout(1000);console.log("rechargé:",avant===await cotes(),await p.evaluate(()=>document.querySelectorAll("#lettres .interieur").length));await fin();
