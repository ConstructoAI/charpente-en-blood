// Les hauteurs de mur : celle d'un niveau, au choix ou saisie, puis celle d'un seul mur, droit, en angle ou en pointe.
import fs from "node:fs";import vm from "node:vm";import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),pres=(a,b,e=.01)=>Math.abs(a-b)<e;
// Les profils seuls.
const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../../page/hauteurs.js",import.meta.url),"utf8"),c);const H=c.Hauteurs,angle={g:96,d:144,s:0,c:0},pointe={g:96,d:96,s:120,c:156};
verifier("à mi-chemin d'un mur en angle, et au sommet d'un mur en pointe",pres(H.en(angle,240,120),120)&&pres(H.en(pointe,240,120),156)&&pres(H.en(pointe,240,180),126));
verifier("le plus bas et le plus haut au-dessus d'une ouverture",(b=>pres(b[0],108)&&pres(b[1],156))(H.bornes(pointe,240,24,150))&&(b=>pres(b[0],104)&&pres(b[1],112))(H.bornes(angle,240,40,80)));
verifier("aires",pres(H.aire(angle,240),120*240)&&pres(H.aire(pointe,240),(96+156)/2*240));verifier("pentes",pres(H.pentes(angle,240)[0],2.4)&&H.pentes(pointe,240).every(p=>pres(p,6)));
verifier("écart entre deux profils",(e=>pres(e[0],60)&&pres(e[1],0))(H.ecart(H.droit(96),pointe,240))&&(e=>pres(e[0],0)&&pres(e[1],12))(H.ecart(H.droit(108),H.droit(96),240)));
verifier("ce qu'un plan enregistre",H.lire(null)===null&&H.lire({g:"x"})===null&&H.lire({g:5}).g===H.MIN&&H.lire({t:3}).t===1&&H.lire({g:96,d:120,c:150}).c===undefined&&H.resoudre({t:1},240,97,pointe).c===156&&H.resoudre({t:1},240,97).g===97&&H.resoudre({g:96,d:96,s:300,c:120},240,97).s===0);
// La hauteur d'un niveau, dans la page.
const {p,cote,fin}=await ouvrir({port:8310,w:390,h:844}),t=async s=>(await p.textContent(s)).replace(/\u00a0/g," "),achat=()=>t("#q-achat"),fermer=async()=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer")},chiffres=async n=>{for(const d of n)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap()},
 saisir=async(pi,po)=>{await p.tap('.case[data-c="pi"]');await chiffres(pi);await p.tap('.case[data-c="po"]');await chiffres(po);await p.tap("#k-fermer");await p.waitForTimeout(250)};
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");await fermer();
verifier("8 pi : poteaux précoupés",/2 × 6 précoupé, 92 5\/8 po/.test(await achat()));await p.tap('#H [data-x="10"]');await p.waitForTimeout(200);verifier("10 pi : poteaux précoupés",/2 × 6 précoupé, 116 5\/8 po/.test(await achat()));
verifier("à 10 pi, rien à redire",!/poteaux de/.test(await t("#code-liste")),await t("#code-liste"));
await p.tap('#H [data-x="0"]');await p.waitForTimeout(150);verifier("« Autre » ouvre le clavier",/Hauteur des murs/.test(await t("#k-titre")),await t("#k-titre"));await saisir("11","4");
verifier("11 pi 4 po : affiché, compté, vérifié",/11 pi 4 po/.test(await t("#v-H"))&&/2 × 6, poteaux de 131 1\/2 po/.test(await achat())&&/à couper dans du 12 pi/.test(await achat())&&/poteaux de 10 pi 11 1\/2 po.*9\.23\.10\.1\./.test(await t("#code-liste")),await t("#code-liste"));
await p.tap("#m-H button");await p.waitForTimeout(150);await saisir("18","0");verifier("18 pi : plus long que le bois du commerce",/bois d’ingénierie, section à confirmer/.test(await achat()),(await achat()).slice(0,300));
await p.tap("#m-H button");await p.waitForTimeout(150);await saisir("9","6");for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))}
await p.setViewportSize({width:390,height:844});await p.reload();await p.waitForTimeout(900);verifier("gardée avec le plan",/9 pi 6 po/.test(await t("#v-H")),await t("#v-H"));await p.tap('#H [data-x="8"]');await p.waitForTimeout(200);verifier("retour à 8 pi",await p.isHidden("#m-H")&&/92 5\/8 po/.test(await achat()));
await fin();
