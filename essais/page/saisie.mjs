// Écrire une cote au clavier de l'ordinateur, comme sur un plan ; Échap annule ; un champ de texte garde ses chiffres. Puis ce qui en découle :
// une ouverture trop large glisse ou se dit refusée partout, une question sans réponse reste à confirmer, et l'envoi nomme son fichier.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d));
{const {p,fin}=await ouvrir({w:1280,h:900,dpr:1,port:8700,faux:false});const lire=()=>p.evaluate(()=>["k-pi","k-po","k-fr"].map(i=>document.getElementById(i).textContent).join(" ").replace(/\s+/g," "));
 const taper=async t=>{for(const c of t)await p.keyboard.press(c===" "?"Space":c)},vider=async()=>{await p.keyboard.press("Escape");await p.click("#cotes li:first-child button")},cotes=()=>p.locator("#cotes li").allTextContents(),page=()=>p.locator("body").innerText();
 await p.click('[data-n="Rectangle"]');
 for(const[t,v]of[["12'6","12 6 0/16"],["12-6","12 6 0/16"],["12 6","12 6 0/16"],["1'6","1 6 0/16"],["12 pi 6 po","12 6 0/16"],["12'6 1/2","12 6 1/2"],["12'-6 3/16\"","12 6 3/16"],["12'1/2","12 0 1/2"],["12,5","12 6 0/16"],["12.25","12 3 0/16"],["12'6.5","12 6 1/2"],["40","40 0 0/16"]]){await vider();await taper(t);const r=await lire();verifier(`« ${t} » se lit ${v}`,r===v,r)}
 // Corriger la fraction, puis la cote.
 await vider();await taper("12'6 3/4");await p.keyboard.press("Backspace");verifier("effacer retire la fraction d’abord",await lire()==="12 6 0/16",await lire());await p.keyboard.press("Backspace");verifier("puis les pouces",await lire()==="12 0 0/16",await lire());
 // Entrée pose la cote ; Échap laisse celle d'avant.
 await vider();await taper("32");await p.keyboard.press("Enter");await p.waitForTimeout(150);const a=await cotes();verifier("Entrée pose 32 pi",/32 pi/.test(a[0]),a);
 await vider();await taper("19'6");await p.keyboard.press("Escape");await p.waitForTimeout(150);const b=await cotes();verifier("Échap laisse 32 pi, et ferme",/32 pi/.test(b[0])&&!(await p.isVisible("#clavier")),b);
 // Dans un champ de texte, rien ne va au clavier des cotes.
 await p.click("#cotes li:first-child button");const avant=await lire();await p.evaluate(()=>{document.querySelector("#i-entete").open=true});await p.locator(".champs input").first().click();await p.keyboard.type("12 rue du Pin-Gris");verifier("l’adresse s’écrit au complet",await p.locator(".champs input").first().inputValue()==="12 rue du Pin-Gris"&&await lire()===avant,[await p.locator(".champs input").first().inputValue(),await lire()]);
 if(await p.isVisible("#clavier"))await p.click("#k-fermer");
 // Une mesure d'ouverture se donne en pouces ; les pieds y sont compris aussi.
 const baie=async(sel,t)=>{await p.locator(sel).first().click();await taper(t);const r=await lire();await p.keyboard.press("Enter");await p.waitForTimeout(150);return r};
 await p.locator("#lettres button").nth(1).click();for(let n=await p.locator("#baies [data-x]").count();n>0;n--)await p.locator("#baies [data-x]").first().click();await p.click('#ajouts [data-t="fenetre"]');await p.waitForTimeout(100);
 for(const[t,v]of[["42","42 po"],["3'6","42 po"],["3-0","36 po"],["41 1/2","41 1/2 po"],["42,25","42 1/4 po"]]){await baie("#baies [data-l]",t);const r=await p.locator("#baies [data-l]").first().textContent();verifier(`une fenêtre de « ${t} » a ${v}`,r.replace(/ /g," ").includes(v),r)}
 await p.locator("#baies [data-x]").first().click();
 // Une porte de garage élargie glisse s'il le faut ; quand elle ne tient plus du tout, tout le monde le dit.
 await p.click('#ajouts [data-t="garage"]');await p.waitForTimeout(100);const ou=()=>p.locator("#baies [data-p]").first().textContent(),L=await p.evaluate(()=>document.querySelector("#cotes li:nth-child(2)").textContent);
 await baie("#baies [data-p]","3");await baie("#baies [data-l]","14'0");verifier("élargie, elle garde son bord gauche tant qu’elle tient",/gauche3 pi/.test((await ou()).replace(/ /g," ")),[await ou(),L]);
 await p.click("#q-liste [data-x=plan]").catch(()=>{});
 const large=/(\d+) pi/.exec(L);await baie("#baies [data-l]",`${+large[1]-3}'0`);const t1=await p.locator("#avis").innerText().catch(()=>"");verifier("plus large encore, elle glisse et la page le dit",/ne tenait plus à sa place/.test(t1)&&!/pas comptée/.test(await p.locator("#baies .baie").first().textContent()),[t1,await ou(),await p.locator("#baies .baie").first().textContent()]);
 await baie("#baies [data-l]",`${+large[1]+2}'0`);verifier("trop large pour le mur, elle est refusée",/pas comptée/.test(await p.locator("#baies .baie").first().textContent()),await p.locator("#baies .baie").first().textContent());
 await p.evaluate(()=>{window.__copie="";navigator.clipboard.writeText=async t=>{window.__copie=t}});await p.click("#c-copier");const c=await p.evaluate(()=>window.__copie);verifier("la commande la nomme",/ne tient pas à sa place et n’est pas comptée : porte de garage de \d+ pi, mur B/.test(c),c.slice(0,600));
 await fin();}
// Les ouvertures proposées : les garder, ou les retirer toutes d'un coup, avec retour.
{const {p,fin}=await ouvrir({w:1280,h:900,dpr:1,port:8702,faux:false});await p.click('[data-n="Rectangle"]');await p.keyboard.press("Escape");const n=()=>p.evaluate(()=>document.querySelectorAll("#plan [data-baie]").length);
 await p.locator("#lettres button").nth(1).click();const combien=async()=>{let s=0;for(let i=0;i<4;i++){await p.locator("#lettres button").nth(i).click();s+=await p.locator("#baies [data-x]").count()}return s},a=await combien();
 await p.locator("#lettres button").nth(1).click();await p.click('#ajouts [data-t="porte"]');await p.waitForTimeout(100);await p.click('#q-garder [data-x="0"]');await p.waitForTimeout(150);const b=await combien();verifier("retirées toutes, sauf celle qu’on a posée",a>1&&b===1,[a,b]);
 await p.locator("#avis .bouton.plein").click();await p.waitForTimeout(200);verifier("« Annuler » les ramène",await combien()===a+1,[await combien(),a]);await fin();}
// Les formules : ce qui dépend d'une question ouverte reste à confirmer, puis suit la réponse.
{const {p,fin}=await ouvrir({w:1280,h:900,dpr:1,port:8701,faux:false});await p.click('[data-n="Rectangle"]');await p.keyboard.press("Escape");await p.click('#q-liste [data-x="formules"]');await p.waitForTimeout(200);
 const l=async t=>(await p.locator("#q-achat tr",{hasText:t}).first().textContent())||"",absent=async t=>await p.locator("#q-achat tr",{hasText:t}).count()===0;
 const a=await l("Clous à Canexel"),b=await l("Trappe au grenier");verifier("clous à Canexel à confirmer",/à confirmer/.test(a)&&/si la réponse est oui/.test(a),a);verifier("trappe à confirmer",/à confirmer/.test(b),b);
 await p.click('#q-canexel [data-x="0"]');await p.click('#q-trappes [data-x="2"]');await p.waitForTimeout(100);verifier("sans Canexel, pas de clous",await absent("Clous à Canexel"));verifier("deux trappes",/2$/.test((await l("Trappe au grenier")).trim()),await l("Trappe au grenier"));
 await p.click('#q-canexel [data-x="1"]');await p.waitForTimeout(100);const d=await l("Clous à Canexel");verifier("avec Canexel, les clous",/10.000/.test(d)&&!/confirmer/.test(d),d);await fin();}
