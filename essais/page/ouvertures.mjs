// Largeur, hauteur et appui des ouvertures ; porte de garage ; porte au sous-sol ; ce que la page en dit et en commande.
import {ouvrir} from "./commun.mjs"; const {p,cote,fin}=await ouvrir({port:8195}); const verifier=(quoi,ok)=>console.log(ok?"juste ":"ERREUR",quoi),txt=s=>p.locator(s).allTextContents().then(t=>t.join(" | "));
const saisir=async(sel,chiffres)=>{await p.locator(sel).first().tap();for(const c of String(chiffres))await p.locator("#k-touches button",{hasText:new RegExp("^"+c+"$")}).tap();await p.tap("#k-touches .suite");await p.waitForTimeout(120)};
const ouverture=nom=>p.locator("#baies .baie",{hasText:nom}).first().textContent();
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.evaluate(()=>document.querySelector("#s-murs").scrollIntoView());
await p.locator("#lettres button").nth(0).tap();console.log("façade :",await txt("#baies .baie"));await p.locator("#baies").screenshot({path:"ouvertures-1.png"});
// La hauteur d'une fenêtre : le linteau reste, l'appui descend. Puis l'appui : la hauteur reste.
const f0=await ouverture("Fenêtre");await saisir("#baies [data-h]",60);const f1=await ouverture("Fenêtre");verifier("hauteur 60, appui 24 7/8",/60 po/.test(f1)&&/24 7\/8 po/.test(f1));
await saisir("#baies [data-s]",20);const f2=await ouverture("Fenêtre");verifier("appui 20, hauteur gardée",/60 po/.test(f2)&&/appui, du plancher20 po/.test(f2));
// Trois chiffres en pouces.
await saisir("#baies [data-l]",144);verifier("largeur de 144 po",/144 po/.test(await txt("#baies .baie")));await p.locator("#baies [data-x]").first().tap();await p.waitForTimeout(100);
// Une porte de garage, dans un mur de 8 pi, puis de 9 pi.
await p.locator("#lettres button").nth(1).tap();for(let n=await p.locator("#baies [data-x]").count();n>0;n--)await p.locator("#baies [data-x]").first().tap();await p.tap('#ajouts [data-t="garage"]');await p.waitForTimeout(100);let g=await ouverture("Porte de garage");console.log(g);verifier("9 pi et son jeu",/111 po/.test(g)&&/84 7\/8 po/.test(g));verifier("linteau à calculer",/à faire calculer/.test(g));
await saisir("#baies [data-h]",96);g=await ouverture("Porte de garage");console.log(g);verifier("hauteur impossible signalée",/Il n’y a pas la place de monter à 96 po/.test(g));await p.locator("#s-murs").screenshot({path:"ouvertures-2.png"});
await p.tap('#H [data-x="9"]');await p.waitForTimeout(150);g=await ouverture("Porte de garage");verifier("dans un mur de 9 pi, 96 po",/96 po/.test(g)&&!/pas la place/.test(g));await p.tap('#H [data-x="8"]');
console.log("coupe :",(await txt("#coupe tr")).slice(0,400));verifier("linteau composite à la coupe",/Linteau composite/.test(await txt("#coupe tr")));
console.log("commande :",(await p.locator("#q-achat tr",{hasText:/garage|composite/}).allTextContents()).join(" | "));
// Au sous-sol : une porte et une fenêtre plus haute.
await p.tap('#b-ss [data-x="1"]');await p.waitForTimeout(200);await p.locator('#n-plan [data-n="3"]').tap();await p.waitForTimeout(100);await p.locator("#lettres button").nth(0).tap();
await p.tap('#ajouts [data-t="porte"]');await p.waitForTimeout(100);const s=await txt("#baies .baie");console.log("sous-sol :",s);verifier("porte au sous-sol",/Porte/.test(s)&&/82 1\/2 po/.test(s)&&/cage extérieure/.test(s));
await saisir('#baies .baie:has-text("Fenêtre") [data-h]',36);verifier("fenêtre de 36 po de haut",/36 po/.test(await ouverture("Fenêtre")));await p.locator("#s-murs").screenshot({path:"ouvertures-3.png"});
console.log("commande :",(await p.locator("#q-achat tr",{hasText:/Fenêtre de sous-sol|Porte|béton/}).allTextContents()).join(" | "));
await p.reload();await p.waitForTimeout(900);await p.locator("#lettres button").nth(0).tap();verifier("gardé après rechargement",/36 po/.test(await txt("#baies .baie")));
for(const w of[320,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.locator("#s-murs").screenshot({path:`ouvertures-${w}.png`})}
await fin();
