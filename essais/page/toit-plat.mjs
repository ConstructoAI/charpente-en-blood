// Le toit plat du dernier étage, d'un bout à l'autre de la page : le choisir, le régler, porter sa charpente, l'annuler, le rouvrir et l'envoyer ; la
// commande, le Code, les fiches, la coupe, le classeur et le DXF ; trois étages, un toit bas à côté ; enfin 320, 390 et 412 points de large, en clair et
// en sombre. Les fichiers restent dans essais/images/ pour qu'on les regarde.
import fs from "node:fs"; import zlib from "node:zlib"; import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
// Un avis se referme seul après neuf secondes : sur un poste occupé, il a pu partir entre le toucher et le regard. Son texte, lui, reste.
const outils=p=>{let lu="";const t=async s=>net(await p.textContent(s)),presse=async s=>net(await p.locator(`${s} [aria-pressed="true"]`).textContent()),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},avis=async()=>{const vu=await p.isVisible("#avis"),v=await t("#avis span"),neuf=vu||v!==lu;lu=v;if(vu)await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});return neuf?v:""},
 garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),
 lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:180000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")};
 return{t,presse,toucher,avis,garde,lignes,fichier}};
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
// Le contenu d'un classeur, sans bibliothèque : chaque fichier de l'archive, décomprimé au besoin.
const motsXlsx=o=>{let r="";for(let i=0;(i=o.indexOf("PK\x03\x04",i,"latin1"))>=0;i+=4){const m=o.readUInt16LE(i+8),n=o.readUInt32LE(i+18),a=i+30+o.readUInt16LE(i+26)+o.readUInt16LE(i+28),b=o.subarray(a,a+n);try{r+=(m?zlib.inflateRawSync(b):b).toString("utf8")}catch{}}return net(r.replace(/<[^>]+>/g," "))};

const A=await ouvrir({port:8500,h:844}),{p,cote}=A,{t,presse,toucher,avis,garde,lignes,fichier}=outils(p);p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
const achat=async()=>(await lignes("#q-achat tr")).join("\n"),ligne=async(n,a)=>(a||await achat()).split("\n").find(l=>l.startsWith(n)),
 // Ce que la ligne compte avant la perte, puis avec elle.
 nets=l=>(l||"").split(" | ").slice(1).map(v=>+(/^([\d ]+(?:,\d+)?)/.exec(v)?.[1]||"x").replace(/ /g,"").replace(",",".")),
 vue=async v=>{await p.evaluate(()=>scrollTo(0,0));await p.tap(`#outils [data-vue="${v}"]`);await p.waitForTimeout(350)},
 code=async()=>p.evaluate(()=>[...document.querySelectorAll("#code-liste li")].map(l=>({faux:l.classList.contains("faux"),t:l.textContent.replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim()}))),
 // Une mesure au clavier de la page.
 saisir=async(s,v)=>{await toucher(s);await cote(String(v));if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(350)},
 retour=async n=>{await p.evaluate(()=>scrollTo(0,0));for(let i=0;i<Math.abs(n);i++){await p.tap(`#z-retour [data-r="${n<0?-1:1}"]`);await p.waitForTimeout(350)}},
 modele=async nom=>{await p.evaluate(()=>scrollTo(0,0));if(!await p.isVisible("#pr-modeles .genres")){await p.tap("#projet");await p.waitForTimeout(200);await p.tap("#pr-modeles summary");await p.waitForTimeout(200)}await p.locator("#pr-modeles [data-i]",{has:p.locator("b",{hasText:new RegExp("^"+nom+"$")})}).tap();await p.waitForTimeout(1200);await avis()};

// ── Une maison de 40 × 28 pi, un étage, aucun mur intérieur ──
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);
const commande0=await achat(),PENTE=["#r-S","#r-egout","#r-rive","#l-pentes","#l-plafond"],vus=async L=>(await Promise.all(L.map(s=>p.isVisible(s)))).filter(Boolean).length;
dit("au départ, deux versants, et rien d'un toit plat",await presse("#b-toit")==="2"&&!await p.isVisible("#d-plat")&&!("plat"in await garde())&&await vus(PENTE)===5);
await toucher('#b-toit [data-x="0"]');await avis();
dit("« Plat » se choisit, et ce qui règle une pente s'efface",await presse("#b-toit")==="Plat"&&await p.isVisible("#d-plat")&&await vus([...PENTE,"#l-grenier","#n-toit"])===0,`${await presse("#b-toit")} ; ${await vus(PENTE)} réglages de pente encore là`);
dit("le plan ne garde que le choix : tout le reste est proposé",JSON.stringify((await garde()).plat)==="{}"&&/proposé$|proposé/.test(await t("#b-parapet"))&&/proposée/.test(await t("#b-tprof")),JSON.stringify((await garde()).plat)+" ; "+await t("#b-parapet"));
dit("la page décrit la charpente : "+await t("#n-plat"),/^\d+ fermes à membrures parallèles aux 24 po, la plus longue de \d+ pi/.test(await t("#n-plat")));
{const l=await t("#n-plat-reste");dit("et dit ce qui reste à prévoir",[/Pente de 2 % au moins \(1 : 50\) vers les drains \(9\.26\.3\.1\.\).*ni l’isolant en pente, ni les cales ne sont comptés/,/Drains et trop-pleins : à placer avec le plombier/,/Neige : elle s’accumule contre le parapet/,/Membrane, relevés et solins : à commander à part, chez le couvreur/,/à confirmer par le fabricant/].every(r=>r.test(l)),l)}

// La commande, à la main : 1 120 pi² de pontage, 136 pi de tour ; en dedans des poteaux du parapet, de 5 1/2 po, 469 × 325 po.
{const a=await achat();dit("plus rien d'un toit en pente",!/Bardeaux|Faîtière|Soffite|^Ferme [FGP]|Membrane de l’avant-toit|Étrier à ferme|corniche/m.test(a),a.match(/.*(Bardeaux|Faîtière|Soffite|Membrane de l’avant-toit|corniche).*/)?.[0]);
 const pontage=nets(await ligne("Pontage du toit plat",a));dit("pontage : 35 feuilles, et la perte ou les chutes du plan de coupe",pontage[0]===35&&pontage.at(-1)>=39,await ligne("Pontage du toit plat",a));
 const m=await ligne("Membrane du toit plat",a);dit("membrane : 1 058 pi², à commander à part",Math.abs(nets(m)[0]-469*325/144)<1&&/à commander à part, chez le couvreur/.test(m),m);
 const r=await ligne("Relevé de la membrane",a);dit("son relevé : 132 pi",Math.abs(nets(r)[0]-2*(469+325)/12)<1,r);const c=await ligne("Couronnement du parapet",a);dit("le couronnement : 136 pi",nets(c)[0]===136,c);
 dit("la pente, les drains et la ventilation restent « à confirmer »",/Isolant en pente ou cales[^\n]*à confirmer/.test(a)&&/Drains du toit plat, trop-pleins[^\n]*à confirmer/.test(a),a.match(/.*Drains.*/)?.[0])}
{const C=await code(),T=C.filter(c=>/[Tt]oit plat|parapet|drain/.test(c.t));dit(`le Code : ${T.length} points sur le toit plat, aucun à corriger`,T.length>=5&&!C.some(c=>c.faux),C.filter(c=>c.faux).map(c=>c.t).join(" ; ")||T.map(c=>c.t.slice(0,60)).join(" ; "));dit("avec leurs articles",["9.26.3.1","9.26.18.1","9.19.1"].every(a=>T.some(c=>c.t.includes(a))),T.map(c=>c.t.match(/9\.\d+\.\d+\.\d+/)?.[0]).join())}

// ── Porter la charpente ── D'un mur à l'autre, 28 pi passent les 24 pi permis : la vue « Toit » montre où il faut un appui, et l'offre.
const orange=()=>p.locator("#plan .appui").count();await vue("toit");dit("la ligne orange montre où il faut un appui",await orange()===1&&/la ligne orange du plan/.test(await t("#n-plat")),`${await orange()} ligne(s)`);await p.screenshot({path:"toit-plat-plan.png"});
await toucher('#outils [data-a="porter"][data-n="mur"]');{const a=await avis(),q=(await garde()).niveaux[0].cloisons||[];dit("« + Mur porteur » le pose au dernier étage : "+a,/^Mur porteur 1 ajouté/.test(a)&&q.length===1&&q[0].p===1&&q[0].e===5.5)}
await vue("toit");dit("il porte : plus de ligne orange",await orange()===0&&!/ligne orange/.test(await t("#n-plat")),`${await orange()} ligne(s)`);await retour(-1);await vue("toit");dit("annuler le retire, et la ligne revient",await orange()===1&&!(await garde()).niveaux[0].cloisons?.length);
await toucher('#outils [data-a="porter"][data-n="poutre"]');{const a=await avis(),q=(await garde()).niveaux[0].cloisons||[];dit("« + Poutre » aussi : "+a,/^Poutre 1 ajoutée/.test(a)&&q[0]?.p===2&&!!q[0].pt)}await vue("toit");dit("la poutre porte : plus de ligne orange",await orange()===0);
await retour(-1);

// ── Les réglages ──
await saisir("#b-parapet",0);{const a=await achat();dit("parapet 0 : aucun, et une bordure de métal à la place",/aucun/.test(await t("#b-parapet"))&&/^Bordure de métal au bord du toit plat/m.test(a)&&!/^(Relevé de la membrane|Panneau de parapet|Couronnement)/m.test(a)&&(await garde()).plat.h===0,await t("#b-parapet"));dit("et la neige contre le parapet ne se dit plus",!/Neige/.test(await t("#n-plat-reste")))}
await saisir("#b-parapet",3);dit("un parapet de 3 po se refuse, et rien ne change",(await garde()).plat.h===0&&/^Rien n’a changé : un parapet a de 6 à 120 po de haut, ou 0 pour aucun\.$/.test(await avis()));
await saisir("#b-parapet",36);{const a=await achat();dit("36 po : "+await ligne("Panneau de parapet",a),(await garde()).plat.h===36&&/36 po/.test(await t("#b-parapet"))&&!/proposé/.test(await t("#b-parapet"))&&/une bande par feuille/.test(await ligne("Panneau de parapet",a)||""))}
const nombre=async()=>+/^(\d+)/.exec(await t("#n-plat"))[1],n24=await nombre();await toucher('#b-tep [data-x="16"]');dit(`aux 16 po, plus de fermes : ${await nombre()} au lieu de ${n24}`,await nombre()>n24*1.3);
await toucher('#b-tt [data-x="2"]');dit("en I : "+await t("#n-plat"),/^\d+ poutrelles en I aux 16 po/.test(await t("#n-plat"))&&/Poutrelles? en I/.test(await achat()));await toucher('#b-tt [data-x="1"]');
await p.locator("#platp").evaluate(e=>{e.value="30";e.dispatchEvent(new Event("input",{bubbles:true}))});await p.waitForTimeout(400);await vue("toit");dit("une portée permise de 30 pi : plus besoin d'appui",await orange()===0&&(await garde()).plat.portee===360,await t("#n-plat"));
{const s=await presse("#b-tsens"),x=+await p.getAttribute('#b-tsens [aria-pressed="true"]',"data-x");await toucher(`#b-tsens [data-x="${1-x}"]`);dit(`la charpente tourne : parallèle au mur ${await presse("#b-tsens")}, au lieu de ${s}`,await presse("#b-tsens")!==s&&(await garde()).plat.sens===1-x)}

// ── Annuler, rétablir, revenir ──
const plein=await achat();let pas=0;while(await presse("#b-toit")==="Plat"&&pas++<20)await retour(-1);dit(`annuler ${pas} fois rend les deux versants, et la commande d'avant`,await achat()===commande0&&!("plat"in await garde()));
await retour(pas);dit("rétablir ramène le toit plat",await presse("#b-toit")==="Plat"&&await achat()===plein);
const reglages=JSON.stringify((await garde()).plat);await toucher('#b-toit [data-x="2"]');await avis();dit("« 2 » : le toit ordinaire, à l'identique",await achat()===commande0&&await vus(PENTE)===5);await toucher('#b-toit [data-x="0"]');await avis();dit("« Plat » : ce qu'on avait réglé revient",JSON.stringify((await garde()).plat)===reglages,JSON.stringify((await garde()).plat)+" au lieu de "+reglages);
// Un plafond en pente et deux pentes attendent sous le toit plat, et reviennent avec les versants.
await toucher('#b-toit [data-x="2"]');await avis();await toucher('#b-pentes [data-x="1"]');const deux=await achat();await toucher('#b-toit [data-x="0"]');await avis();dit("sous un toit plat, deux pentes ne changent rien",await achat()===plein&&!await p.isVisible("#l-pentes")&&!await p.isVisible("#n-pentes")&&!!(await garde()).pentes);
dit("et la page dit qu'elles attendent : "+await t("#n-toit"),await p.isVisible("#n-toit")&&await t("#n-toit")==="Sous un toit plat, les deux pentes ne se bâtissent pas et ne se comptent pas. Le plan les garde, et un toit en pente les ramène.");
await toucher('#b-toit [data-x="2"]');await avis();dit("et elles reviennent",await achat()===deux&&await presse("#b-pentes")==="Deux pentes");await toucher('#b-pentes [data-x="0"]');await toucher('#b-toit [data-x="0"]');await avis();

// Une lucarne attend de même : hors du compte sous un toit plat, où rien n'offre d'en poser une, et de retour avec les versants.
await toucher('#b-toit [data-x="2"]');await avis();await vue("toit");{const poser=p.locator('#outils [data-a="lucarne"]');if(await poser.count()){await poser.tap();await p.waitForTimeout(600);await avis();const avec=await achat(),L=async()=>JSON.stringify((await garde()).niveaux[0].lucarnes||null),une=await L();
 await toucher('#b-toit [data-x="0"]');await avis();await vue("toit");dit("une lucarne posée attend aussi : "+await t("#n-toit"),une!=="null"&&/^Sous un toit plat, la lucarne ne se bâtit pas/.test(await t("#n-toit"))&&await L()===une&&await achat()===plein&&!await poser.count(),`${une}, puis ${await L()} ; ${await poser.count()} bouton`);
 await toucher('#b-toit [data-x="2"]');await avis();dit("et revient",await L()===une&&await achat()===avec&&!/toit plat/.test(await t("#n-toit")));await retour(-3)}}await toucher('#b-toit [data-x="0"]');await avis();

// ── Le plan rouvert, puis envoyé ──
const note=await t("#n-plat");await p.reload();await p.waitForSelector("#plan .mur");await p.waitForTimeout(700);dit("rouvert, le toit est le même",await presse("#b-toit")==="Plat"&&await t("#n-plat")===note&&await achat()===plein,await t("#n-plat"));
const lien=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return Partage.lien({nom:"Maison à toit plat",plan:o.P[o.courant].plan})});
// Un autre appareil : même navigateur, rien en mémoire.
{const c=await A.b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"fr-CA",timezoneId:"America/Toronto"}),B={p:await c.newPage()},q=outils(B.p);B.p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));await B.p.goto(lien);await B.p.waitForSelector("#plan .mur");await B.p.waitForTimeout(700);dit("reçu par un lien, il est pareil",await q.presse("#b-toit")==="Plat"&&await q.t("#n-plat")===note,await q.t("#n-plat"));
 // Un lien abîmé n'entre pas tel quel : ce qui ne se peut pas est oublié, et la page le propose.
 const mauvais=await B.p.evaluate(()=>Promise.all([7,{h:3,prof:16},{h:"x",ep:17,t:9,sens:4},{h:36,portee:99999}].map(async plat=>Partage.lien({nom:"x",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},plat}}))));const lus=[];
 for(const u of mauvais){await B.p.goto("about:blank");await B.p.goto(u);await B.p.waitForFunction(()=>/Plan reçu/.test(document.querySelector("#avis")?.textContent));await B.p.waitForTimeout(500);lus.push(JSON.stringify((await q.garde()).plat??null))}dit("un lien abîmé est assaini : "+lus.join(" ; "),lus.join()==='null,{"prof":16},{},{"h":36}');await c.close()}

// ── Les documents ──
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}))});
const pdf=await fichier("#f-pdf",".pdf");fs.writeFileSync("toit-plat.pdf",pdf);const m=motsPdf(pdf);
dit("la fiche du fabricant",/Charpente du toit plat/.test(m)&&/membrures parallèles/.test(m)&&/neige/i.test(m),m.match(/Charpente du toit plat.{0,300}/)?.[0]);dit("la coupe : le pontage et le dessus du parapet",/Dessus du pontage/.test(m)&&/Dessus du parapet/.test(m)&&!/[Ff]aîte/.test(m.match(/Coupe du bâtiment.{0,900}/)?.[0]||""));dit("aucun nombre absurde",!/NaN|undefined|Infinity/.test(m));
{const c=motsPdf(await fichier("#c-decoupe",".pdf"));dit("le plan de coupe : le pontage, et les panneaux du parapet à part",/Pontage du toit plat/.test(c)&&/Panneaux du parapet, à part : \d+ feuilles de 7\/16 po/.test(c)&&!/NaN|undefined|Infinity/.test(c),c.match(/.{0,40}(arapet|ontage).{0,80}/g)?.slice(0,6).join(" ; "))}
const xl=motsXlsx(await fichier("#c-excel",".xlsx"));dit("le classeur : pontage, membrane et couronnement",/Pontage du toit plat/.test(xl)&&/Membrane du toit plat/.test(xl)&&/Couronnement du parapet/.test(xl)&&!/NaN|undefined/.test(xl));
const dx=net((await fichier("#c-dxf",".dxf")).toString("latin1"));dit("le DXF : ses calques",["TOIT-POUTRELLES","TOIT-PARAPET"].every(c=>dx.includes(c))&&!/NaN|undefined/.test(dx));

// ── Trois étages sur sous-sol, puis un toit bas à côté ──
await modele("Triplex à toit plat");dit("le triplex est plat, et rien n'est à corriger",await presse("#b-toit")==="Plat"&&!(await code()).some(c=>c.faux)&&!/ligne orange/.test(await t("#n-plat")),(await code()).filter(c=>c.faux).map(c=>c.t).join(" ; ")+await t("#n-plat"));
{const a=await achat();dit("ses 1 152 pi² de pontage font 36 feuilles",nets(await ligne("Pontage du toit plat",a))[0]===36,await ligne("Pontage du toit plat",a))}
await modele("Deux étages et garage");await toucher('#b-toit [data-x="0"]');await avis();{const a=await achat();dit("le toit du garage garde sa pente, ses fermes et ses bardeaux",/^Bardeaux/m.test(a)&&/^Ferme [^\n]*toit bas/m.test(a)&&/^Membrane du toit plat/m.test(a)&&await p.isVisible("#r-Sb"),a.match(/^(Bardeaux|Ferme).*/m)?.[0]);
 dit("la page le dit",/Un toit bas garde sa pente et ses corniches\./.test(await t("#n-plat")),await t("#n-plat"));dit("rien à corriger",!(await code()).some(c=>c.faux),(await code()).filter(c=>c.faux).map(c=>c.t).join(" ; "));
 const m=motsPdf(await fichier("#c-decoupe",".pdf"));dit("ses panneaux : le pontage, puis les versants du garage",/Pontage du toit plat/.test(m)&&/Versant/.test(m)&&!/NaN|undefined|Infinity/.test(m),m.match(/.{0,40}(Versant|toit).{0,60}/g)?.slice(0,8).join(" ; "));dit("et ses fiches n'ont aucun nombre absurde",!/NaN|undefined|Infinity/.test(motsPdf(await fichier("#f-pdf",".pdf"))))}

// ── Une maison déjà cloisonnée ── Le mur du corridor porte la charpente du toit : aucun mur de plus à côté de lui, et un seul « Annuler » défait tout.
{const roles=async k=>((await garde()).niveaux[k].cloisons||[]).map(c=>c.p||0).join(""),niveau=async k=>{await p.evaluate(()=>scrollTo(0,0));await p.tap(`#n-plan [data-n="${k}"]`);await p.waitForTimeout(350)},fautes=async()=>(await code()).filter(c=>c.faux).map(c=>c.t).join(" ; ");
 await modele("Deux étages");await toucher('#b-toit [data-x="0"]');await avis();await niveau(1);await vue("toit");const avant=await roles(1);dit("« Deux étages » au toit plat : il faut un appui",await orange()===1&&!/1/.test(avant),`${await orange()} ligne(s) ; rôles ${avant}`);
 await toucher('#outils [data-a="porter"][data-n="mur"]');{const a=await avis(),apres=await roles(1);dit("« + Mur porteur » : "+a,a==="Le mur 2 du 2e étage devient porteur."&&apres===avant[0]+"1"+avant.slice(2),`rôles ${avant}, puis ${apres}`)}
 await vue("toit");dit("plus de ligne orange, rien à corriger",await orange()===0&&!await fautes(),`${await orange()} ligne(s) ; ${await fautes()}`);await retour(-1);dit("un seul « Annuler » le rend comme avant",await roles(1)===avant,await roles(1));
 // Au plancher du 2e étage, le même bouton : le mur du rez-de-chaussée, redevenu cloison, porte de nouveau.
 await niveau(0);await vue("cloisons");const bas=await roles(0);await p.locator("#lettres button",{hasText:/^2$/}).tap();await p.waitForTimeout(300);await toucher('#cl-role [data-x="0"]');await niveau(1);await vue("poutrelles");dit("au plancher aussi : sans son mur porteur, la ligne orange paraît",await orange()===1,`${await orange()} ligne(s) ; rôles ${bas}, puis ${await roles(0)}`);
 await toucher('#outils [data-a="porter"][data-n="mur"]');{const a=await avis();dit("« + Mur porteur » : "+a,a==="Le mur 2 du rez-de-chaussée devient porteur."&&await roles(0)===bas,`rôles ${await roles(0)} au lieu de ${bas}`)}await niveau(1);await vue("poutrelles");dit("et le plancher porte",await orange()===0,`${await orange()} ligne(s)`)}

// ── Les largeurs de téléphone ──
for(const w of[320,360,390,412])for(const theme of["light","dark"]){await p.setViewportSize({width:w,height:800});await p.emulateMedia({colorScheme:theme});await p.waitForTimeout(300);
 const e=await p.evaluate(()=>{const o=[];for(const b of document.querySelectorAll("#d-plat button,#d-plat span,#d-plat small,#d-plat label,#d-plat output,#n-plat,#n-plat-reste li,#b-toit button")){if(!b.offsetWidth)continue;const g=document.createRange();g.selectNodeContents(b);const r=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(b.scrollWidth>b.clientWidth+1&&getComputedStyle(b).display!=="inline"||r.left<k.left-.5||r.right>k.right+.5)o.push(b.textContent)}
  // Les choix finissent à la même droite que ceux des autres rangées.
  const d=e=>Math.round(e.getBoundingClientRect().right),D=[...document.querySelectorAll("#b-tt,#b-tep,#b-tsens")].filter(e=>e.offsetWidth).map(d);return{o,large:document.documentElement.scrollWidth-innerWidth,D}});
 dit(`${w} points, ${theme==="dark"?"sombre":"clair"} : rien ne déborde`,!e.o.length&&e.large<=0&&new Set(e.D).size===1,JSON.stringify(e));
 await p.locator("#d-plat").evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-120));await p.waitForTimeout(200);await p.screenshot({path:`toit-plat-${w}-${theme}.png`})}
// Sur un poste occupé, un navigateur met des minutes à se fermer : on ne l'attend pas plus de huit secondes.
await Promise.race([A.fin(),new Promise(r=>setTimeout(r,8000))]);
console.log(`${bon} justes, ${mal} faux`);process.exit(mal?1:0);
