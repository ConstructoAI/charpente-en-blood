// Les maisons toutes faites : chacune se charge d'une touche, ferme, se calcule sans faute de plan, devient un plan enregistré et se modifie.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const {p,cote,fin}=await ouvrir({port:8360,w:390,h:844}),t=async s=>plat(await p.textContent(s)),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),
 deborde=()=>p.evaluate(()=>{const t=document.querySelector(".tiroir");return[document.documentElement,t].some(e=>e.scrollWidth>e.clientWidth)||[...t.querySelectorAll("button")].some(b=>b.scrollWidth>b.clientWidth+1)});
verifier("la feuille vide les propose",/Modèles/.test(await t("#outils")));
await p.tap('[data-a="modeles"]');await p.waitForTimeout(250);const n=await p.locator("#pr-modeles button").count();verifier("six maisons, chacune avec son petit plan",n===6&&await p.locator("#pr-modeles svg .m").count()===6,n);
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,!await deborde())}await p.setViewportSize({width:390,height:844});
await p.screenshot({path:"modeles-1.png"});
const attendu=[/^1 120 pi² par niveau, un étage et sous-sol/,/^832 pi² par niveau, 2 étages et sous-sol/,/^Sous-sol 832, RDC 1 168 et 2e 832 pi²/,/^576 pi² au sol/,/^672 pi² au sol/,/^224 pi² au sol, 44,0 pi de murs/];
for(let i=0;i<n;i++){if(!await p.isVisible("#pr-modeles button")){await p.tap("#projet");await p.waitForTimeout(150);await p.tap("#pr-modeles summary");await p.waitForTimeout(150)}
 const nom=await p.locator(`#pr-modeles [data-i="${i}"] b`).textContent();await p.tap(`#pr-modeles [data-i="${i}"]`);await p.waitForTimeout(700);
 const q=await t("#q-etat"),N=(await plan()).niveaux,rouges=await p.locator("#baies .hors, #code-liste li.faux").count();
 verifier(nom+" : sa grandeur",attendu[i].test(await t("#stat")),await t("#stat"));verifier(nom+" : rien à corriger",!/corriger|trop|sans mur|n’a pas|ne tient|ne ferme/.test(q)&&!rouges,q+" "+rouges);verifier(nom+" : c'est un plan de plus",await t("#p-nom")===nom,await t("#p-nom"));
 // Aucune porte ni fenêtre du modèle n'est refusée, et l'escalier tient.
 const g=await p.locator("#charges-liste li.faux").count();verifier(nom+" : ses charges descendent",g===0,g);
 if(N.some(k=>k.esc))verifier(nom+" : son escalier sert",!/Escalier/.test(q),q);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap();
 // Chaque mur intérieur a la longueur écrite dans le modèle, à l'épaisseur des murs où il finit près, et aucun ne finit dans une porte.
 const voulus=await p.evaluate(i=>{const m=Maisons.LISTE[i];return Maisons.plan(m).niveaux.map(k=>(k.cloisons||[]).map(c=>Math.hypot((c.f[2]-c.f[0])*m.cadre[0],(c.f[3]-c.f[1])*m.cadre[1])*12))},i),travers=[];
 for(const[k,l]of voulus.entries()){if(!l.length)continue;if(await p.isVisible(`#n-plan [data-n="${k}"]`)){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(100);await p.tap(`#n-plan [data-n="${k}"]`);await p.waitForTimeout(150)}
  for(let j=0;j<l.length;j++){await p.locator("#lettres button",{hasText:new RegExp("^"+(j+1)+"$")}).tap();await p.waitForTimeout(40);const titre=await t("#m-titre"),a=await t("#cl-alerte"),c=titre.match(/, (?:(\d+) pi)? ?(?:(\d+))? ?(?:(\d+)\/(\d+))? ?(?:po)?$/),L=c?(+c[1]||0)*12+(+c[2]||0)+(c[3]?c[3]/c[4]:0):NaN;if(a||!(Math.abs(L-l[j])<11.6))travers.push(`niveau ${k}, mur ${j+1} : ${titre}, prévu ${(l[j]/12).toFixed(1)} pi ${a}`)}}
 verifier(nom+" : ses murs intérieurs sont où il les met",!travers.length,travers.join(" | "))}
// Un modèle se change comme un plan qu'on a dessiné : une cote, et le reste suit.
await p.tap("#projet");await p.waitForTimeout(150);await p.tap("#pr-modeles summary");await p.tap('#pr-modeles [data-i="0"]');await p.waitForTimeout(700);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap();
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(600);await p.locator('#plan g[data-mur="0"]').tap();await p.waitForTimeout(250);await cote("44");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);verifier("44 pi au lieu de 40 : tout suit",/^1 232 pi² par niveau/.test(await t("#stat"))&&(await plan()).niveaux[0].cloisons.length===11,await t("#stat"));
// Repris deux fois sans y toucher, il ne se copie pas ; changé, l'autre reste.
await p.tap("#projet");await p.waitForTimeout(200);const noms=await p.locator("#pr-liste b").allTextContents();verifier("six plans au total",noms.length>=6&&new Set(noms).size===noms.length,noms.join());
await fin();
