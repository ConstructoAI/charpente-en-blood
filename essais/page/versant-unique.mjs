// Un toit d'un seul versant : le choix « 1 », la pente ramenée et rendue, le mur du haut, la flèche, la commande, le Code, la fiche et le rappel du plan.
import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v)=>{console.log(v?"juste ":"FAUX  ",t);v?bon++:mal++};
const A=await ouvrir({port:8302}),{p,cote}=A;p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
const net=s=>s.replace(/[\u00a0\u202f]/g,' '),t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},avis=async()=>{const v=await p.isVisible("#avis")?await t("#avis span"):"";if(v)await p.locator("#avis .fermer").click();return v},
 code=async()=>net((await p.locator("#code-liste li").allTextContents()).join("\n")),murs=async l=>{await p.locator("#lettres button").nth(l).click();await p.waitForTimeout(150)};
await p.tap('[data-n="Rectangle"]');await cote("24");await cote("12");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
dit("quatre choix de versants",(await p.locator("#b-toit button:visible").allTextContents()).join()==="1,2,3,4");dit("deux versants au départ",await presse("#b-toit")==="2");dit("pente d'usage",await t("#o-S")==="6/12");
await toucher('#b-toit [data-x="1"]');const a=await avis();dit("la pente baisse, et la page le dit : "+a,/6\/12 à 3\/12/.test(a)&&await t("#o-S")==="3/12");dit("un versant retenu",await presse("#b-toit")==="1");dit("il monte vers la façade : "+await t("#n-toit"),/vers le mur A,/.test(await t("#n-toit")));
dit("une flèche de pente sur le plan",await p.locator("#plan .pente").count()===1&&await t("#plan .dit-pente")==="3/12");dit("ni ferme ni vue du toit",await p.locator('#outils [data-vue="toit"]').count()===0);
await murs(0);dit("le mur du haut",await presse("#pignon")==="Haut"&&/monte vers ce mur/.test(await t("#n-pignon")));dit("sa hauteur est celle du toit : "+(await t("#h-cotes")).trim(),/celle du toit/.test(await t("#h-cotes"))&&/11 pi 1 1\/8 po/.test(await t("#h-cotes")));
await murs(1);dit("un mur de rive en angle : "+await t("#h-note"),await presse("#dessus")==="En angle"||/Pente de 3\/12/.test(await t("#h-note")));
await murs(2);dit("le mur du bas garde la hauteur du niveau",await presse("#pignon")==="Versant"&&/celle du niveau/.test(await t("#h-cotes")));
const q=(await p.locator("#q-corps tr").allTextContents()).join("\n");dit("des chevrons de 2 × 10, aucune ferme, aucun faîte",/Chevrons 2 × 10/.test(q)&&!/Fermes/.test(q)&&!/Ligne : faîte/.test(q));
await p.selectOption("#ville","Granby");await p.waitForTimeout(300);dit("12 pi de profondeur : la portée convient",!/Chevrons 2 × 10/.test(await code()));dit("la pente demande une pose pour faible pente",/9\.26\.3\.1/.test(await code()));
await toucher('#b-toit [data-x="1"]');dit("un deuxième toucher tourne la pente",/vers le mur C,/.test(await t("#n-toit")));await toucher('#b-toit [data-x="1"]');dit("un troisième aussi",/vers le mur (B|D),/.test(await t("#n-toit")));
const c=await code();dit("24 pi de profondeur : la portée ne convient plus",/Chevrons 2 × 10 aux 24 po : ils franchissent 15 pi \d+ po avec la neige de Granby, et le toit leur demande 23 pi 1 po/.test(c));
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}));document.querySelector("#f-pdf").click()});await p.waitForFunction(()=>window.__fichiers.length>0,null,{timeout:20000});
const pdf=[...Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64").toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n");dit("une fiche des chevrons",/Plan des chevrons du toit/.test(pdf)&&!/Plan de montage des fermes/.test(pdf));
await p.reload();await p.waitForSelector("#plan .pente");await p.waitForTimeout(600);dit("le plan revient avec son versant",await presse("#b-toit")==="1"&&await t("#o-S")==="3/12");
await toucher('#b-toit [data-x="2"]');await avis();dit("retour à deux versants, avec des fermes",await presse("#b-toit")==="2"&&/Fermes/.test(await t("#q-corps")));
// Depuis la fiche d'un mur.
await murs(0);await toucher('#pignon [data-x="3"]');await avis();dit("le haut choisi depuis le mur A",/vers le mur A,/.test(await t("#n-toit")));await toucher('#pignon [data-x="1"]');dit("du haut au pignon : deux versants ordinaires",await presse("#pignon")==="Pignon"&&await p.locator("#plan .pente").count()===0);
// Un L : le haut en deux morceaux, et des murs de hauteurs différentes.
await p.evaluate(()=>{const b=document.querySelector("#b-redessiner,#redessiner,[data-a='redessiner']");b?.click()});await p.waitForTimeout(400);if(!await p.isVisible('[data-n="L"]'))await p.evaluate(()=>[...document.querySelectorAll("button")].find(b=>/redessiner/i.test(b.textContent))?.click());await p.waitForTimeout(400);
await p.tap('[data-n="L"]');if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await toucher('#b-toit [data-x="1"]');await avis();dit("un L monte vers deux murs : "+await t("#n-toit"),/vers les murs \S et \S,/.test(await t("#n-toit")));dit("sa plus longue portée compte",/demande 39 pi 1 po/.test(await code()));
dit("rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
console.log(`${bon} justes, ${mal} fautes`);await A.fin();if(mal)process.exit(1);
