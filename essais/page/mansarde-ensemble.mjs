// Une mansarde et les autres toits : ajouter une lucarne, un grenier aménagé ou un toit plat quand elle est choisie, et l'inverse. Ce qui ne va pas ensemble
// se dit en clair, ne se commande pas, et revient tel quel quand on change d'avis.
import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
const A=await ouvrir({port:8492,h:844}),{p,cote}=A,t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},
 garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 glisser=async(id,v)=>{await p.locator("#"+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},String(v));await p.waitForTimeout(300)},
 chiffres=async n=>{for(const d of n)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap()},saisir=async(pi,po)=>{await p.tap('.case[data-c="pi"]');await chiffres(pi);await p.tap('.case[data-c="po"]');await chiffres(po);await p.tap("#k-fermer");await p.waitForTimeout(350)},
 avis=async()=>{const v=await t("#avis span");if(await p.isVisible("#avis"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});return v},
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:180000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")},
 achat=async()=>(await lignes("#q-achat tr")).join("\n"),ligne=async(n,a)=>(a||await achat()).split("\n").find(l=>l.startsWith(n)),nombre=l=>+/\| ([\d ]+(?:,\d+)?) (?:pi²|pi)/.exec(l)?.[1].replace(/ /g,"").replace(",","."),F=async()=>(await lignes("#q-achat tr")).filter(l=>/^Ferme/.test(l));
p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
const pente=v=>toucher(`#b-pentes [data-x="${v}"]`),outil=async n=>{await p.evaluate(()=>scrollTo(0,0));await p.locator("#outils button",{hasText:new RegExp("^"+n.replace("+","\\+")+"$")}).first().tap();await p.waitForTimeout(450)},
 lucs=async()=>(await garde()).niveaux[0].lucarnes||[],toits=async()=>(await achat()).split("\n").filter(l=>/^(Ferme|Bardeaux|Solin|Faîtière|Larmier|Lucarne|Joue)/.test(l)).join("\n"),absurde=m=>m.match(/NaN|undefined|Infinity|null po/)?.[0];
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);
await pente(2);await glisser("S",5);const seule=await toits();
// 1. Ajouter une lucarne sous une mansarde.
await outil("Toit");await outil("+ Lucarne");{const a=await avis();dit("« + Lucarne » sous une mansarde dit pourquoi : "+a,/mansarde|change de pente/.test(a)&&!/plus de place/.test(a),a);dit("et n'en laisse aucune dans le plan",!(await lucs()).length,JSON.stringify(await lucs()));dit("la commande ne bouge pas",await toits()===seule)}
// 2. Le grenier aménagé sous une mansarde.
await toucher('#b-grenier [data-x="1"]');{const n=await t("#n-grenier");dit("le grenier sous une mansarde se refuse avec une vraie raison : "+n,/impossible/.test(n)&&!/plus raide que l’autre/.test(n),n);dit("les fermes restent celles de la mansarde",await toits()===seule,await toits())}await toucher('#b-grenier [data-x="0"]');
// 3. Une lucarne posée sur un toit ordinaire, puis la mansarde, puis le retour.
await pente(0);await glisser("S",8);await outil("Toit");await outil("+ Lucarne");{const a=await avis(),L=await lucs();dit("sur un toit de 8/12, elle se pose",L.length===1&&await p.locator("#plan .lucarne").count()===1&&!await p.locator("#plan .lucarne.refusee").count(),a+" "+JSON.stringify(L))}const avec=await achat();
await pente(2);await p.waitForTimeout(300);{dit("sous la mansarde, elle est refusée sur le plan",await p.locator("#plan .lucarne.refusee").count()===1||!await p.locator("#plan .lucarne").count());const d=(await p.textContent("#l-alerte")+" "+await p.textContent("#notes").catch(()=>"")).replace(/\s+/g," ");dit("la page dit pourquoi : "+net(d).slice(0,160),/ne pose pas de lucarne .*change de pente/.test(net(d)),net(d).slice(0,300));const l=await achat();dit("et rien d'elle ne se commande",!/[Ll]ucarne/.test(l),l.split("\n").filter(q=>/ucarne/.test(q)).join(" ; "));
 const m=motsPdf(await fichier("#f-pdf",".pdf"));dit("les fiches le disent aussi, sans nombre absurde",/Lucarne L1 : l’outil ne pose pas de lucarne/.test(m)&&!absurde(m),absurde(m)||"")}
await pente(0);await p.waitForTimeout(300);dit("pentes égales, elle revient telle qu'elle était",await achat()===avec&&(await lucs()).length===1);
await p.evaluate(()=>scrollTo(0,0));await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(300);await outil("Toit");dit("annuler ramène la mansarde et sa lucarne refusée",(await garde()).pentes?.f===2&&(await lucs()).length===1,JSON.stringify([(await garde()).pentes,await lucs()]));
// 4. Le toit plat, et le retour à deux versants.
await pente(0);await pente(2);const mans=await toits();await toucher('#b-toit [data-x="0"]');{const l=await toits();dit("sous un toit plat, la mansarde s'efface : ni bris, ni bardeaux",!await p.isVisible("#l-pentes")&&!await p.isVisible("#m-bris")&&!/Solin du bris|Bardeaux|Faîtière/.test(l),l);const m=motsPdf(await fichier("#f-pdf",".pdf"));dit("ses fiches n'en parlent pas",!/[Mm]ansarde|[Bb]ris /.test(m)&&!absurde(m),(m.match(/.{40}([Mm]ansarde|[Bb]ris ).{40}/)||[""])[0]+" "+(absurde(m)||""))}
await toucher('#b-toit [data-x="2"]');dit("deux versants : la mansarde revient, avec sa commande",await toits()===mans&&await p.isVisible("#m-bris"),`${await toits()}\n--- attendu\n${mans}`);
// 5. La conformité.
{const c=net(await p.textContent("#code"));dit("le Code n'a rien d'absurde",!absurde(c),absurde(c)||"")}
console.log(`${bon} justes, ${mal} faux`);await A.fin();if(mal)process.exit(1);
