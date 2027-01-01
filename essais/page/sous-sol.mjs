// Un sous-sol plus petit que la maison : le garage reste sur dalle. Poutrelles, béton, fenêtres, Code, formules et fiches doivent suivre.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const {p,cote,touches,fin}=await ouvrir({port:8370,w:390,h:844}),t=async s=>plat(await p.textContent(s)),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),tous=async s=>(await p.locator(s).allTextContents()).map(plat);
const fermer=async()=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(80)},haut=async()=>{await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120)},avis=async()=>{if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap()};
const niv=async k=>{await haut();await p.tap(`#n-plan [data-n="${k}"]`);await p.waitForTimeout(150)},vue=async v=>{await haut();await p.tap(`#outils [data-vue="${v}"]`);await p.waitForTimeout(150)},lettre=async m=>{await haut();await p.locator(`#plan g[data-mur="${m}"]`).tap();await p.waitForTimeout(150)};
const ligne=async re=>(await tous("#q-achat tr")).filter(l=>re.test(l)),nombre=(l,i=0)=>+(l.match(/\d[\d ]*(?:,\d+)?(?= (?:pi|m³)|$)/g)||[])[i]?.replace(/ /g,"").replace(",",".");
// Une maison de 24 × 32 pi, et son garage de 16 × 20 pi à droite, derrière le mur B.
await p.tap('[data-n="L"]');for(const c of["40","20","16","12"])await cote(c);await fermer();await p.tap('#b-ss [data-x="1"]');await p.waitForTimeout(350);await avis();
await niv(3);verifier("le sous-sol dit qu’on peut en retirer le garage",/Le garage n’en a pas \?/.test(await t("#etat")),await t("#etat"));const plein=await ligne(/^Béton de la dalle/);
await lettre(1);verifier("le clavier vise la place du mur",/^Sous-sol, mur B : écart avec le RDC/.test(await t("#k-titre")),await t("#k-titre"));verifier("un sous-sol ne dépasse pas la maison",await p.locator('#k-recul [data-s="-1"]').count()===0&&await p.isVisible('#k-recul [data-s="1"]'));
await p.screenshot({path:"sous-sol-1.png"});await p.tap('#k-recul [data-l="3"]');await p.waitForTimeout(350);await avis();await fermer();
verifier("les deux aires",await t("#stat")==="Sous-sol 768 et RDC 1 088 pi².",await t("#stat"));verifier("quatre murs, B sur la ligne de D",/^A24 pi 2 1\/4 poaligné B32 pi 2 1\/4 poen retrait de 16 pi, sur D E24 pi 2 1\/4 poaligné F32 pi 2 1\/4 poaligné$/.test((await tous("#cotes li")).join(" ")),(await tous("#cotes li")).join(" "));
verifier("le reste est annoncé sur dalle",/qui est sur dalle hors de lui/.test(await t("#etat")),await t("#etat"));verifier("l’escalier sert encore",!/Escalier/.test(await t("#q-etat")),await t("#q-etat"));await p.screenshot({path:"sous-sol-2.png"});
// Les poutrelles du rez-de-chaussée ne couvrent que le sous-sol ; la dalle le dit.
await niv(0);await vue("poutrelles");const pl=+(await t("#stat")).match(/plus longue : (\d+) pi/)[1];verifier("les poutrelles s’arrêtent au sous-sol",pl<=24,await t("#stat"));verifier("« Dalle sur le sol » au plan",/^Dalle/.test((await tous("#plan .dit-dalle")).join()),(await tous("#plan .dit-dalle")).join());await p.screenshot({path:"sous-sol-3.png"});
// Ce qui s'achète : 320 pi² de dalle, 52 pi de mur de fondation autour du garage, un plancher de 768 pi².
const beton=await ligne(/^Béton de la dalle/);verifier("une dalle au sous-sol, une autre au garage",plein.length===1&&beton.length===2&&beton.some(l=>/sur 323 pi²/.test(l)&&/3,0 m³/.test(l)),beton.join(" | "));
const muret=(await ligne(/^Mur de fondation et sa semelle/)).join();verifier("52 pi de mur de fondation, à confirmer",/à l’abri du gel ; hauteur, épaisseur et armature à confirmer/.test(muret)&&/52 pi/.test(muret),muret);
const joint=(await ligne(/^Joint de mousse/)).join();verifier("112 pi de lisse d’assise",/112 pi/.test(joint),joint);const sp=(await ligne(/^Sous-plancher/)).join(),feuilles=+sp.match(/(\d+) ?\d+$/)?.[1]||+sp.match(/8.*?(\d+)/)?.[1];verifier("le sous-plancher ne couvre pas le garage",/\b2[3-5]\b/.test(sp),sp);
verifier("remblai rappelé",(await ligne(/^Excavation, remblai compacté/)).length===1);verifier("la dalle est au tableau des pièces",(await tous("#q-corps tr")).some(l=>/^Dalle de 4 po323 pi²/.test(l)),"");
verifier("le Code parle du remblai contre B",(await tous("#code-liste li")).some(l=>/^Mur de béton B, le long de la dalle/.test(l)),(await tous("#code-liste li")).join(" | "));
// Aucune fenêtre proposée sous la dalle ; celle qu'on y met est refusée, en clair.
await p.evaluate(()=>document.querySelector("#q-garder button")?.scrollIntoView());await p.tap("#q-garder button");await p.waitForTimeout(250);const B=(await plan()).niveaux[3].baies;verifier("aucune fenêtre sous la dalle",B.length>0&&B.every(b=>b.m!==1||b.a>=239),JSON.stringify(B));
await p.reload();await p.waitForTimeout(1200);
verifier("gardé après rechargement",/Sous-sol 768/.test(await t("#stat"))||(await plan()).niveaux[3].rec?.[1]?.s===3,JSON.stringify((await plan()).niveaux[3].rec));await niv(3);await p.locator("#lettres button",{hasText:/^B$/}).tap();await p.waitForTimeout(150);
await p.tap('#ajouts [data-t="fenetre"]');await p.waitForTimeout(200);const posee=(await plan()).niveaux[3].baies.at(-1);verifier("une fenêtre de plus se pose au jour",posee.m===1&&posee.a>=239&&!/enterré/.test((await tous("#baies .baie")).join()),JSON.stringify(posee));
await p.locator("#baies [data-p]").last().tap();await p.waitForTimeout(150);await cote("4");await fermer();await p.waitForTimeout(150);verifier("une fenêtre enterrée est refusée",/enterré sous la dalle/.test((await tous("#baies .baie")).join()),(await tous("#baies .baie")).join());
// Les formules de métré ont leur dalle et leur plancher, chacun de sa grandeur.
await p.tap('#q-liste [data-x="formules"]');await p.waitForTimeout(250);verifier("la dalle du garage est dans les formules",(await tous("#q-achat tr.groupe")).some(l=>/Dalle du rez-de-chaussée/.test(l)),(await tous("#q-achat tr.groupe")).join(" | "));await p.tap('#q-liste [data-x="plan"]');
// Les fiches : la dalle est nommée au plan de pose.
await p.tap("#f-pdf");await p.waitForTimeout(900);const txt=plat(await p.evaluate(()=>{const f=window.__fichiers.at(-1);return f?[...atob(f.b).matchAll(/<([0-9A-F]+)> ?Tj/gi)].map(m=>m[1].replace(/../g,h=>String.fromCharCode(parseInt(h,16)))).join(" "):""}));verifier("le plan de pose nomme la dalle",/Dalle sur le sol/.test(txt)&&/En tirets, le mur du sous-sol/.test(txt),txt.slice(0,200));
// Une cote en retrait, puis « Aligné » : le sous-sol reprend toute la maison.
await haut();await niv(3);await lettre(1);await p.tap('#k-recul [data-s="0"]');await p.waitForTimeout(350);await avis();await fermer();verifier("aligné, il reprend toute la maison",/^1 088 pi² par niveau/.test(await t("#stat")),await t("#stat"));verifier("plus de dalle hors du sous-sol",(await ligne(/^Mur de fondation et sa semelle/)).length===0);
await haut();await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(250);verifier("annulé : 768 pi²",/^Sous-sol 768/.test(await t("#stat")),await t("#stat"));
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))}
await fin();
