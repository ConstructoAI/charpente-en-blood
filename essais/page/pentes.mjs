// Un toit dont les deux versants n'ont pas la même pente, d'un bout à l'autre de la page : le choisir, le régler, l'annuler, le rouvrir et l'envoyer ; ce
// que le toit ne permet pas ; le plan, la commande, les formules, les pignons d'un trait, le Code, les fiches, la coupe, le classeur et le DXF ; enfin
// 320, 390 et 412 points de large, en clair et en sombre. Les fichiers restent dans essais/images/ pour qu'on les regarde.
import fs from "node:fs"; import zlib from "node:zlib"; import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
// Un avis se referme seul après neuf secondes : sur un poste occupé, il a pu partir entre le toucher et le regard. Son texte, lui, reste.
const outils=p=>{let lu="";const t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},avis=async()=>{const vu=await p.isVisible("#avis"),v=await t("#avis span"),neuf=vu||v!==lu;lu=v;if(vu)await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});return neuf?v:""},
 garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),
 lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 glisser=async(id,v)=>{await p.locator("#"+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},String(v));await p.waitForTimeout(300)},
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:180000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")};
 return{t,presse,toucher,avis,garde,plan,lignes,glisser,fichier}};
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
// Le contenu d'un classeur, sans bibliothèque : chaque fichier de l'archive, décomprimé au besoin.
const motsXlsx=o=>{let r="";for(let i=0;(i=o.indexOf("PK\x03\x04",i,"latin1"))>=0;i+=4){const m=o.readUInt16LE(i+8),n=o.readUInt32LE(i+18),a=i+30+o.readUInt16LE(i+26)+o.readUInt16LE(i+28),b=o.subarray(a,a+n);try{r+=(m?zlib.inflateRawSync(b):b).toString("utf8")}catch{}}return net(r.replace(/<[^>]+>/g," "))};

// ── Une maison de 40 × 28 pi, toit à 6/12 entre deux pignons ──
const A=await ouvrir({port:8490,h:844}),{p,cote}=A,{t,presse,toucher,avis,garde,plan,lignes,glisser,fichier}=outils(p);p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);
dit("les pentes sont égales au départ",await p.isVisible("#l-pentes")&&await presse("#b-pentes")==="Égales"&&!await p.isVisible("#r-S2")&&!await p.isVisible("#n-pentes")&&await t("#r-S label")==="Pente du toit",await t("#r-S"));
dit("un plan à pentes égales ne garde rien de neuf",!("pentes"in await garde()));const commande0=(await lignes("#q-achat tr")).join("\n"),achat=async()=>(await lignes("#q-achat tr")).join("\n");
await toucher('#b-pentes [data-x="1"]');
// 28 pi = 336 po ; 6/12 et 4/12 : le faîte tombe à 336 × 4 / 10 = 134,4 po du mur A, et monte de 67,2 po.
dit("la seconde pente offerte : "+await t("#o-S2"),await t("#o-S2")==="4/12"&&await t("#r-S label")==="Pente du versant A"&&await t("#r-S2 label")==="Pente du versant C",`${await t("#r-S")} ; ${await t("#r-S2")}`);
dit("où tombe le faîte : "+await t("#n-pentes"),/^Le faîte tombe à 11 pi 2 3\/8 po du mur A et à 16 pi 9 5\/8 po du mur C, au lieu du milieu\. Il monte de 5 pi 7 3\/16 po au-dessus des égouts, qui sont à la même hauteur\. Fermes à confirmer par leur fabricant et son ingénieur\.$/.test(await t("#n-pentes")));
dit("le plan garde la forme et la pente",JSON.stringify((await garde()).pentes)==='{"f":1,"p":4}',JSON.stringify((await garde()).pentes));

// Le plan et la commande.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="toit"]');await p.waitForTimeout(400);await p.screenshot({path:"pentes-plan.png"});
const fleches=async()=>(await p.locator("#plan .dit-pente").allTextContents()).sort().join();dit("une flèche par versant, chacune avec sa pente : "+await fleches(),await fleches()==="4/12,6/12");
const couvertes=()=>p.evaluate(()=>{const B=s=>[...document.querySelectorAll(s)].map(e=>e.getBoundingClientRect()),R=B("#plan .repere rect");return B("#plan .dit-pente").filter(a=>R.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)).length});dit("aucun repère ne couvre une pente",await couvertes()===0);
const nombre=l=>+/\| ([\d ]+(?:,\d+)?) (?:pi²|pi)/.exec(l)?.[1].replace(/ /g,"").replace(",","."),ligne=async(n,a)=>(a||await achat()).split("\n").find(l=>l.startsWith(n)),F=async()=>(await lignes("#q-achat tr")).filter(l=>/^Ferme/.test(l));
dit("la ferme dit ses deux pentes et son faîte : "+(await F())[0],/^Ferme F1, portée de 28 pi ?pentes 6\/12 et 4\/12, faîte à 11 pi 2 3\/8 po d’un bout, corniche de 16 po \| 19/.test((await F())[0]));dit("celle de pignon aussi : "+(await F())[1],/^Ferme de pignon F1G, portée de 28 pi ?pentes 6\/12 et 4\/12/.test((await F())[1]));
// Les deux versants, avant-toits compris, sur 40 pi et deux rives de 16 po.
const long=(480+32)/144,k=s=>Math.hypot(1,s/12),x=134.4,voulu=long*((x+16)*k(6)+(336-x+16)*k(4)),b=nombre(await ligne("Bardeaux"));dit(`bardeaux : ${b} pi², ${voulu.toFixed(1)} à la main`,Math.abs(b-voulu)<1);
{const l=await ligne("Bardeaux"),q=/6\/12 : ([\d ]+) pi² ; 4\/12 : ([\d ]+) pi²/.exec(l)?.slice(1).map(v=>+v.replace(/ /g,""))||[];dit("l'aire de chaque pente : "+l,Math.abs(q[0]-long*(x+16)*k(6))<1.01&&Math.abs(q[1]-long*(336-x+16)*k(4))<1.01&&q[0]+q[1]===b,q.join(" + "))}
const pente0=long*(336+32)*k(6);dit("avant, deux versants à 6/12",Math.abs(nombre(await ligne("Bardeaux",commande0))-pente0)<1);
// Le revêtement : le triangle de chaque pignon a la même base, et 67,2 po de haut au lieu de 84.
dit("le revêtement des pignons suit",Math.abs(nombre(await ligne("Revêtement extérieur"))-nombre(await ligne("Revêtement extérieur",commande0))-2*336*(67.2-84)/2/144)<1.1,`${nombre(await ligne("Revêtement extérieur"))} au lieu de ${nombre(await ligne("Revêtement extérieur",commande0))}`);
dit("le gypse, lui, ne change pas",await ligne("Gypse du plafond")===await ligne("Gypse du plafond",commande0)&&!!await ligne("Gypse du plafond"));
// L'avant-toit : sa membrane se mesure le long de chaque pente ; à 8/12 et plus, le Code n'en demande pas.
dit("la membrane de l'avant-toit dit ses deux largeurs : "+await ligne("Membrane de l’avant-toit"),/sous la bande de départ, sur \d+ pi[^|]* et \d+ pi[^|]*de pente au moins/.test(await ligne("Membrane de l’avant-toit")));
await glisser("S",9);dit("à 9/12, un seul versant la demande : "+await ligne("Membrane de l’avant-toit"),/sur \d+ pi[^|e]*de pente au moins/.test(await ligne("Membrane de l’avant-toit")));await glisser("S",6);
// Un versant sous 4/12 : ses bardeaux ont leur ligne, à confirmer ; les autres se commandent en paquets.
await glisser("S2",3);{const x=336*3/9,doux=long*(336-x+16)*k(3),raide=long*(x+16)*k(6);dit("un versant à 3/12 a sa ligne : "+await ligne("Bardeaux, pente de moins de 4/12"),Math.abs(nombre(await ligne("Bardeaux, pente de moins de 4/12"))-doux)<1&&/trois épaisseurs au moins \(9\.26\.8\.1\.\)/.test(await ligne("Bardeaux, pente de moins de 4/12")));dit("l'autre garde la sienne",Math.abs(nombre(await ligne("Bardeaux"))-raide)<1,`${await ligne("Bardeaux")} ; ${raide.toFixed(1)}`)}
const code=async()=>net((await p.locator("#code-liste li, #code li").allTextContents()).join("\n"));
dit("le Code juge les deux pentes",/Pente de 6\/12/.test(await code())&&/3\/12/.test(await code())&&/9\.26\.3\.1/.test(await code()),(await code()).match(/.{60}9\.26\.3\.1.{60}/)?.[0]);
// « Corriger » relève la pente de ce versant, et elle seule.
await p.evaluate(()=>{document.querySelector("#code").open=true});{const c=p.locator("#code-liste [data-corrige]",{hasText:/pente de 4.12/});dit("« Corriger » est offert pour ce versant",await c.count()===1);if(await c.count()){await c.first().scrollIntoViewIfNeeded();await c.first().click();await p.waitForTimeout(400);const a=await avis();dit("il relève ce versant à 4/12, et lui seul : "+a,(await garde()).pentes.p===4&&(await garde()).S===6&&/^Corrigé : pente de 4\/12\./.test(a))}}
await glisser("S2",4);

// Les formules de métré comptent pan par pan.
await p.evaluate(()=>document.querySelector("#q-liste").lastElementChild.click());await p.waitForTimeout(500);{const L=(await lignes("#q-achat tr")).join("\n");dit("les formules ont toutes un nombre",!/NaN|undefined|Infinity/.test(L)&&L.length>200);fs.writeFileSync("pentes-formules.txt",L)}await p.evaluate(()=>document.querySelector("#q-liste").firstElementChild.click());await p.waitForTimeout(300);

// ── Annuler, rétablir, revenir ──
const avant=await achat();await p.evaluate(()=>scrollTo(0,0));let pas=0;while(await presse("#b-pentes")!=="Égales"&&pas++<14){await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(350)}dit(`annuler ${pas} fois rend les pentes égales, et la commande d'avant`,await achat()===commande0&&!("pentes"in await garde()));
for(let i=0;i<pas;i++){await p.tap('#z-retour [data-r="1"]');await p.waitForTimeout(350)}dit("rétablir les ramène",await achat()===avant&&await presse("#b-pentes")==="Deux pentes");
await glisser("S2",5);await toucher('#b-pentes [data-x="0"]');dit("« Égales » : le toit ordinaire",await achat()===commande0);await toucher('#b-pentes [data-x="1"]');dit("et la pente qu'on avait choisie revient",await t("#o-S2")==="5/12");
// La pente du toit change de versant comme on la règle : la réglette du haut reste celle du mur A.
await glisser("S2",9);dit("9/12 au versant C : "+await t("#n-pentes"),/^Le faîte tombe à 16 pi 9 5\/8 po du mur A et à 11 pi 2 3\/8 po du mur C/.test(await t("#n-pentes")),await t("#n-pentes"));await glisser("S2",4);

// ── Ce que le toit ne permet pas ── La page dit pourquoi, et le toit garde la même pente partout.
await glisser("S2",6);dit("deux pentes pareilles : "+await t("#n-pentes"),/^Les deux versants sont à 6\/12 : c’est le toit ordinaire, avec le faîte au milieu\.$/.test(await t("#n-pentes"))&&await p.isVisible("#r-S2")&&await p.locator("#n-pentes.faux").count()===0&&await achat()===commande0);await glisser("S2",4);
await toucher('#b-toit [data-x="4"]');await avis();dit("sous des croupes : "+await t("#n-pentes"),/^Deux pentes impossibles ici : le toit garde 6\/12 partout\. .*a une croupe\. Mettez ses deux bouts en pignon\.$/.test(await t("#n-pentes"))&&await p.locator("#n-pentes.faux").count()===1&&!await p.isVisible("#r-S2")&&await t("#r-S label")==="Pente du toit");dit("le choix reste écrit dans le plan",(await garde()).pentes.p===4);
await toucher('#b-toit [data-x="1"]');await avis();dit("sous un seul versant : "+await t("#n-pentes"),/Ce toit n’a qu’un versant : choisissez 2 versants\.$/.test(await t("#n-pentes")));
await toucher('#b-toit [data-x="2"]');await avis();await glisser("S",6);dit("deux versants : tout revient",/^Le faîte tombe à 11 pi 2 3\/8 po/.test(await t("#n-pentes")),await t("#n-pentes"));
// Avec un plafond en pente : il reste plat, et sa note dit quoi faire.
await toucher('#b-plafond [data-x="1"]');await avis();dit("un plafond en ciseaux veut deux pentes pareilles : "+await t("#n-plafond"),/impossible ici, il reste plat.*Il faut deux versants d’une seule et même pente/.test(await t("#n-plafond"))&&(await F()).every(l=>!/ciseaux/.test(l)));await toucher('#b-plafond [data-x="0"]');

// ── Les pignons d'un trait ── « Suivre le toit » mène le mur sous le toit, sa pointe sous le faîte.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="contour"]');await p.waitForTimeout(300);await p.locator("#lettres button",{hasText:/^B$/}).first().click();await p.waitForTimeout(300);
if(await p.isVisible("#h-toit")){await toucher("#h-toit");await avis();dit("« Suivre le toit » : "+await t("#h-cotes"),/5 pi|pi/.test(await t("#h-cotes")),await t("#h-note"));dit("sans rien qui dépasse",await t("#h-alerte")==="",await t("#h-alerte"));await p.screenshot({path:"pentes-mur.png"});dit("il ne reste qu'une ferme de pignon",/\| 1( |$)/.test((await F()).find(l=>/pignon/.test(l))||""),(await F()).join(" // "));
 await p.evaluate(()=>scrollTo(0,0));await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(350)}else dit("« Suivre le toit » est offert au pignon",false);

// ── Le plan rouvert, puis envoyé ──
const note=await t("#n-pentes");await p.reload();await p.waitForSelector("#plan .mur");await p.waitForTimeout(700);dit("rouvert, le toit est le même",await presse("#b-pentes")==="Deux pentes"&&await t("#n-pentes")===note,await t("#n-pentes"));
const lien=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return Partage.lien({nom:"Maison à deux pentes",plan:o.P[o.courant].plan})});
// Un autre appareil : même navigateur, rien en mémoire.
{const c=await A.b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"fr-CA",timezoneId:"America/Toronto"}),B={p:await c.newPage()},q=outils(B.p);B.p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));await B.p.goto(lien);await B.p.waitForSelector("#plan .mur");await B.p.waitForTimeout(700);dit("reçu par un lien, il est pareil",await q.presse("#b-pentes")==="Deux pentes"&&await q.t("#n-pentes")===note,await q.t("#n-pentes"));
 // Un lien abîmé n'entre pas tel quel.
 const mauvais=await B.p.evaluate(()=>Promise.all([{f:9,p:4},{f:1,p:"x"},{f:1,p:99},{f:1}].map(async pentes=>Partage.lien({nom:"x",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},pentes}}))));const lus=[];
 for(const u of mauvais){await B.p.goto("about:blank");await B.p.goto(u);await B.p.waitForFunction(()=>/Plan reçu/.test(document.querySelector("#avis")?.textContent));await B.p.waitForTimeout(500);lus.push(JSON.stringify((await q.garde()).pentes??null))}dit("un lien abîmé est assaini : "+lus.join(" ; "),lus.join()==='null,null,{"f":1,"p":12},null');await c.close()}

// ── Les documents ──
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}))});
const pdf=await fichier("#f-pdf",".pdf");fs.writeFileSync("pentes.pdf",pdf);const m=motsPdf(pdf);
dit("la fiche du fabricant : ses deux pentes et son faîte",/Deux pentes : 6\/12 au-dessus du mur A, 4\/12 au-dessus du mur C\. Le faîte est à 11 pi 2 3\/8 po du mur A, à l’horizontale et de la face extérieure\./.test(m),m.match(/Deux pentes.{0,300}/)?.[0]);
dit("le modèle dit ses deux pentes",/Pentes 6\/12 et 4\/12/.test(m),m.match(/Pentes? \d.{0,60}/g)?.slice(0,4).join(" ; "));dit("la coupe aussi",/de pentes? de 6\/12 et 4\/12|pentes de 6\/12 et 4\/12/.test(m),m.match(/pentes? de.{0,50}/g)?.slice(0,4).join(" ; "));dit("et où tombe le faîte",/faîte à 11 pi 2 3\/8 po du mur A, panneau/.test(m)&&/Faîte à 11 pi 2 3\/8 po du bout gauche/.test(m),m.match(/[Ff]aîte à.{0,50}/g)?.join(" ; "));dit("aucun nombre absurde",!/NaN|undefined|Infinity/.test(m));
const xl=motsXlsx(await fichier("#c-excel",".xlsx"));dit("le classeur : la ferme et ses deux pentes",/Ferme F1, portée de 28 pi/.test(xl)&&/pentes 6\/12 et 4\/12/.test(xl)&&!/NaN|undefined/.test(xl));
const dx=net((await fichier("#c-dxf",".dxf")).toString("latin1"));dit("le DXF : les deux pentes sous le titre du toit",/Pente 6\/12 et 4\/12/.test(dx)&&!/NaN|undefined/.test(dx),dx.match(/Pente.{0,40}/)?.[0]);

// ── Un et trois étages ── La coupe pose le même toit au-dessus du dernier plancher : sous deux pentes, le faîte est plus bas de 16,8 po que sous 6/12
// partout, au rez-de-chaussée comme au troisième, et ni la note, ni les fermes, ni les bardeaux ne changent.
{const haut=t=>{const m=/(\d+) pi(?: (\d+(?: \d+\/\d+)?|\d+\/\d+) po)? du sol au faîte/.exec(t);return m?12*m[1]+(m[2]||"").split(" ").filter(Boolean).reduce((s,v)=>s+(v.includes("/")?v.split("/")[0]/v.split("/")[1]:+v),0):NaN},R={};
 for(const n of[1,3])for(const[nom,pentes]of[["égales",null],["deux",{f:1,p:4}]]){
  const u=await p.evaluate(([n,pentes])=>Partage.lien({nom:"Étages",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},pig:[0,1,0,1],S:6,pentes,corniche:{egout:16,rive:16},bat:{n,ss:0,et:1}}}),[n,pentes]);
  await p.goto("about:blank");await p.goto(u);await p.waitForFunction(()=>/Plan reçu/.test(document.querySelector("#avis")?.textContent));await p.waitForTimeout(600);
  const m=motsPdf(await fichier("#f-pdf",".pdf")),l=await lignes("#q-achat tr");R[nom+n]={h:haut(m),toit:l.filter(q=>/^(Ferme|Bardeaux|Faîtière|Larmier)/.test(q)).join("\n"),note:await t("#n-pentes")};if(/NaN|undefined|Infinity/.test(m+l))dit(`${nom}, ${n} étage(s) : aucun nombre absurde`,false)}
 for(const n of[1,3]){const e=R["égales"+n].h-R["deux"+n].h;dit(`${n} étage${n>1?"s":""} : le faîte à ${R["deux"+n].h} po du sol, ${e.toFixed(1)} plus bas`,Math.abs(e-(84-336*(.5*4/12)/(.5+4/12)))<.6,`${R["égales"+n].h} sous 6/12 partout`)}
 dit("à trois étages, le même toit qu'à un",R.deux1.toit===R.deux3.toit&&R.deux1.note===R.deux3.note&&/Ferme/.test(R.deux3.toit)&&R.deux3.h-R.deux1.h>190,`${R.deux3.note} // ${R.deux3.toit}`)}

// ── Les largeurs de téléphone ──
for(const w of[320,360,390,412])for(const theme of["light","dark"]){await p.setViewportSize({width:w,height:800});await p.emulateMedia({colorScheme:theme});await p.waitForTimeout(300);
 const e=await p.evaluate(()=>{const o=[];for(const b of document.querySelectorAll("#l-pentes button,#l-pentes span,#r-S label,#r-S2 label,#n-pentes")){if(!b.offsetWidth)continue;const g=document.createRange();g.selectNodeContents(b);const r=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(b.scrollWidth>b.clientWidth+1&&getComputedStyle(b).display!=="inline"||r.left<k.left-.5||r.right>k.right+.5)o.push(b.textContent)}
  // Les choix finissent à la même droite que ceux des autres rangées.
  const d=e=>Math.round(e.getBoundingClientRect().right),D=[...document.querySelectorAll("#b-toit,#b-pentes,#b-plafond")].filter(e=>e.offsetWidth).map(d);return{o,large:document.documentElement.scrollWidth-innerWidth,D}});
 dit(`${w} points, ${theme==="dark"?"sombre":"clair"} : rien ne déborde`,!e.o.length&&e.large<=0&&new Set(e.D).size===1,JSON.stringify(e));
 await p.locator("#l-pentes").evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-300));await p.waitForTimeout(200);await p.screenshot({path:`pentes-${w}-${theme}.png`})}
// Sur un poste occupé, un navigateur met des minutes à se fermer : on ne l'attend pas plus de huit secondes.
await Promise.race([A.fin(),new Promise(r=>setTimeout(r,8000))]);
console.log(`${bon} justes, ${mal} faux`);process.exit(mal?1:0);
