// La même page ouverte dans deux onglets, sans compte : rien de ce que l'un enregistre ne se perd par l'autre.
import {ouvrir} from "./commun.mjs"; const {p,c,fin}=await ouvrir({port:8378,faux:false}),adresse=p.url().split("#")[0];
let faux=0;const dit=(quoi,ok,d="")=>{if(!ok)faux++;console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d)},texte=async(q,s)=>(await q.textContent(s)).replace(/[\u00a0\u202f]/g," ");
const gardes=()=>p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem("charpente-projets")).P).map(q=>`${q.nom}, ${q.plan.bat.hors} po, ${q.plan.S}/12`).sort().join(" | "));
// Un modèle se prend dans le tiroir des plans ; un réglage se change à son curseur, comme du doigt.
const modele=async(q,nom)=>{const i=await q.evaluate(n=>Maisons.LISTE.findIndex(m=>m.nom===n),nom);await q.tap("#projet");await q.evaluate(()=>{document.querySelector("#pr-modeles").open=true});await q.waitForSelector(`#pr-modeles [data-i="${i}"]`);await q.locator(`#pr-modeles [data-i="${i}"]`).tap();await q.waitForTimeout(500)},
 regler=(q,id,v)=>q.evaluate(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))},[id,v]),
 attendre=async(q,f,a)=>{try{await q.waitForFunction(f,a,{timeout:20000});return true}catch{return false}},
 deuxieme=async(suite="")=>{const q=await c.newPage();q.on("pageerror",e=>{faux++;console.log("ERREUR",e.stack)});await q.goto(adresse+suite);await q.waitForFunction(()=>document.querySelector("#p-nom").textContent!=="");await q.waitForTimeout(900);return q};
await modele(p,"Bungalow");dit("l'onglet 1 a son plan",/^Bungalow, /.test(await gardes()),await gardes());
// Un plan reçu par lien s'ouvre dans un deuxième onglet.
const lien=await p.evaluate(async()=>{const m=Maisons.LISTE.find(m=>m.nom==="Garage double");return Partage.lien({nom:"Garage double",de:"pvoisin",maj:Date.now()-36e5,plan:Maisons.plan(m)})});
let q=await deuxieme(lien.slice(lien.indexOf("#")));dit("le plan reçu s'ouvre dans l'onglet 2",await attendre(q,()=>/Garage double/.test(document.querySelector("#p-nom").textContent)),await texte(q,"#p-nom"));
await regler(p,"S",9);await p.waitForTimeout(400);dit("un changement dans l'onglet 1 garde les deux plans",/^Bungalow, .*9\/12 \| Garage double, /.test(await gardes()),await gardes());
dit("et l'onglet 1 reste sur le sien",await texte(p,"#p-nom")==="Bungalow",await texte(p,"#p-nom"));
await p.tap("#projet");dit("la liste de l'onglet 1 montre le plan reçu",/Garage double/.test(await texte(p,"#pr-liste")),await texte(p,"#pr-liste"));
// Le même plan dans les deux onglets : chacun voit ce que l'autre a changé.
await q.tap("#projet");await q.locator("#pr-liste li",{hasText:"Bungalow"}).locator(".ouvrir").tap();await q.waitForTimeout(600);dit("l'onglet 2 ouvre le plan changé dans l'autre",/9\/12/.test(await texte(q,"#o-S")),await texte(q,"#o-S"));
if(await p.isVisible("#projets"))await p.tap("#pr-fermer");
await regler(q,"S",5);dit("la pente de l'onglet 2 arrive à l'onglet 1",await attendre(p,()=>/^5\/12/.test(document.querySelector("#o-S").textContent)),await texte(p,"#o-S"));
await p.tap('[data-perte="bois"] [data-x="5"]');await p.waitForTimeout(400);dit("et y reste quand on change autre chose",/^Bungalow, .*5\/12 \| Garage double/.test(await gardes())&&(await gardes()).split("|").length===2,await gardes());
dit("sur les deux écrans",await attendre(q,()=>document.querySelector('[data-perte="bois"] [aria-pressed=true]').dataset.x==="5"));
// Supprimé dans un onglet, un plan ne revient pas par l'autre.
await q.tap("#projet");const li=q.locator("#pr-liste li",{hasText:"Garage double"});await li.locator(".plus").tap();await li.locator('[data-a="efface"]').tap();await li.locator('[data-a="oui"]').tap();await q.waitForTimeout(300);
await regler(p,"S",7);await p.waitForTimeout(400);dit("un plan supprimé dans l'onglet 2 ne revient pas par l'onglet 1",/^Bungalow, .*7\/12$/.test(await gardes()),await gardes());
await q.close();console.log(faux?faux+" faute(s)":"tout est juste");await fin();
