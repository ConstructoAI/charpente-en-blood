// Le plafond en pente du dernier étage, d'un bout à l'autre de la page : le choisir, le régler, l'annuler, le rouvrir et l'envoyer ; ce que le toit ne
// permet pas ; les pignons montés d'un trait ; le plan des fermes, la commande, l'enveloppe, le Code, les fiches, la coupe, le classeur et le DXF ;
// enfin 320, 390 et 412 points de large, en clair et en sombre. Les fichiers restent dans essais/images/ pour qu'on les regarde.
import fs from "node:fs"; import zlib from "node:zlib"; import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
const outils=p=>{const t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},avis=async()=>{const v=await p.isVisible("#avis")?await t("#avis span"):"";if(v)await p.locator("#avis .fermer").click();return v},
 plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),
 lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 glisser=async(id,v)=>{await p.locator("#"+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},String(v));await p.waitForTimeout(300)},
 // Une distance au clavier de la page, en pieds puis en pouces. Sans pieds, le champ s'ouvre déjà en pouces.
 saisir=async(s,pi,po)=>{await toucher(s);for(const d of pi)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap();if(po){if(pi)await p.tap("[data-k=pipo]");for(const d of po)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap()}await p.tap("#k-touches .suite");await p.waitForTimeout(350)},
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:60000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")};
 return{t,presse,toucher,avis,plan,garde,lignes,glisser,saisir,fichier}};
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
// Le contenu d'un classeur, sans bibliothèque : chaque fichier de l'archive, décomprimé au besoin.
const motsXlsx=o=>{let r="";for(let i=0;(i=o.indexOf("PK\x03\x04",i,"latin1"))>=0;i+=4){const m=o.readUInt16LE(i+8),n=o.readUInt32LE(i+18),a=i+30+o.readUInt16LE(i+26)+o.readUInt16LE(i+28),b=o.subarray(a,a+n);try{r+=(m?zlib.inflateRawSync(b):b).toString("utf8")}catch{}}return net(r.replace(/<[^>]+>/g," "))};

// ── Une maison de 40 × 28 pi, toit à 6/12 entre deux pignons ──
const A=await ouvrir({port:8460,h:844}),{p,cote}=A,{t,presse,toucher,avis,plan,garde,lignes,glisser,saisir,fichier}=outils(p);p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
dit("quatre plafonds offerts, plat au départ",(await p.locator("#b-plafond button").allTextContents()).join()==="Plat,Ciseaux,Cathédrale,Plateau"&&await presse("#b-plafond")==="Plat"&&!await p.isVisible("#d-plafond"));
dit("un plan à plafond plat ne garde rien de neuf",!("plafond"in await garde()));const commande0=(await lignes("#q-achat tr")).join("\n");
await toucher('#b-plafond [data-x="1"]');
// 168 po du nu extérieur au milieu, la pente part à 5 1/2 po : 162 1/2 × 3/12 = 40 5/8 po de plus que les 97 1/8 po de la sablière.
dit("en ciseaux, à la moitié du toit : "+await t("#o-pp"),await t("#o-pp")==="3/12, la moitié du toit"&&await presse("#b-etendue")==="Toute l’aile");
dit("la hauteur libre au milieu : "+await t("#n-plafond"),/^19 fermes sur toute l’aile : au milieu, 11 pi 5 3\/4 po du plancher au dessous des fermes ; aux murs, 8 pi 1 1\/8 po\.$/.test(await t("#n-plafond")));
dit("le plan garde la forme, pas une pente qu'on n'a pas choisie",JSON.stringify((await garde()).plafond)==='{"f":1}',JSON.stringify((await garde()).plafond));
dit("la charnière des pignons est dite : "+await t("#n-charniere"),/^Les pignons B et D s’arrêtent à la hauteur du niveau.*charnière.*d’un trait jusqu’au toit\.$/.test(await t("#n-charniere"))&&await t("#b-charniere")==="Monter les murs B et D d’un trait");

// Le plan des fermes et la commande.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="toit"]');await p.waitForTimeout(300);
dit("le plan des fermes : "+await t("#stat"),/21 fermes, dont 19 en ciseaux et 2 de pignon/.test(await t("#stat")),await t("#stat"));await p.screenshot({path:"ciseaux-plan.png"});
const fermes=async()=>(await lignes("#q-achat tr")).filter(l=>/^Ferme/.test(l)),F=await fermes();dit("la commande : "+F.join(" // "),F.length===2&&/^Ferme en ciseaux F1, portée de 28 pi ?pente 6\/12, plafond à 3\/12, milieu à 3 pi 4 5\/8 po au-dessus des appuis, corniche de 16 po, à confirmer par son fabricant \| 19/.test(F[0])&&/^Ferme de pignon F2G/.test(F[1]));
// 469 × 325 po entre les murs ; deux pentes de 162 1/2 po en plan, à 3/12. Puis deux bouts de pignon de 45,8 pi².
const plat_=469*325/144,pente_=plat_*Math.hypot(1,.25),bout_=.5*325*40.625/144,quantite=async n=>{const l=(await lignes("#q-achat tr")).find(l=>l.startsWith(n));return l?+/\| ([\d ]+(?:,\d+)?) pi²/.exec(l)?.[1].replace(/ /g,"").replace(",","."):null},avant=n=>{const l=commande0.split("\n").find(l=>l.startsWith(n));return+/\| ([\d ]+(?:,\d+)?) pi²/.exec(l)[1].replace(/ /g,"").replace(",",".")};
for(const[n,v]of[["Gypse du plafond",pente_],["Isolant du plafond",pente_],["Gypse des murs du contour",avant("Gypse des murs du contour")+2*bout_],["Isolant des murs",avant("Isolant des murs")+2*bout_]]){const q=await quantite(n);dit(`${n} : ${q} pi², ${v.toFixed(1)} à la main`,Math.abs(q-v)<1.1)}
dit("le revêtement, lui, ne change pas",await quantite("Revêtement extérieur")===avant("Revêtement extérieur"));

// Le Code : l'air au-dessus du plafond en pente.
const code=async()=>net((await p.locator("#code-liste li, #code li").allTextContents()).join("\n"));dit("l'entretoit en pente est un point à confirmer",/Entretoit au-dessus du plafond en ciseaux : 6 11\/16 po entre le plafond et le panneau du toit.*9\.19\.1\.1\., 9\.19\.1\.2\. et 9\.19\.1\.3\./.test(await code()),(await code()).match(/Entretoit.{0,300}/)?.[0]||"rien");

// Les pignons montés d'un trait, puis annulés et rétablis.
await toucher("#b-charniere");const a=await avis();dit("les pignons montent : "+a,/Les murs B et D montent d’un trait jusqu’au toit/.test(a)&&!await p.isVisible("#m-charniere"));dit("leurs fermes de pignon disparaissent",(await fermes()).length===1);
dit("le gypse des murs s'arrête toujours au plafond",Math.abs(await quantite("Gypse des murs du contour")-avant("Gypse des murs du contour")-2*bout_)<1.1,await quantite("Gypse des murs du contour"));
await p.evaluate(()=>scrollTo(0,0));await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(350);dit("annuler les redescend",await p.isVisible("#m-charniere")&&(await fermes()).length===2);
await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(350);dit("annuler encore rend le plafond plat, et la commande d'avant",await presse("#b-plafond")==="Plat"&&(await lignes("#q-achat tr")).join("\n")===commande0);
await p.tap('#z-retour [data-r="1"]');await p.waitForTimeout(350);dit("rétablir le ramène",await presse("#b-plafond")==="Ciseaux"&&(await fermes()).length===2);

// ── L'étendue, la pente et ce qui est refusé ──
await toucher('#b-etendue [data-x="1"]');dit("une partie, du bout ouest à la moitié : "+await t("#n-plafond"),/^10 fermes jusqu’à 21 pi 11 1\/4 po du bout ouest : .* Là où il redevient plat, une cloison d’aplomb de 45,8 pi² ferme la partie haute/.test(await t("#n-plafond"))&&await t("#b-pa")==="à20 pi");
await saisir("#b-pa","26");await saisir("#b-pde","8");dit("de 8 à 26 pi : "+await t("#n-plafond"),/^10 fermes de 6 pi 3\/4 po à 27 pi 11 1\/4 po du bout ouest : .* deux cloisons d’aplomb de 45,8 pi² chacune ferment/.test(await t("#n-plafond"))&&!await p.isVisible("#m-charniere"));
dit("les fermes plates restent des fermes ordinaires",(await fermes()).join("\n").match(/^Ferme (en ciseaux F1|F2|de pignon F2G), portée/gm)?.length===3,(await fermes()).join(" // "));
dit("les cloisons d'aplomb sont dites à la commande",(await lignes("#q-achat tr")).some(l=>/^Cloisons d’aplomb au bout du plafond en pente.*ossature à confirmer.*\| 92 pi²/.test(l)),(await lignes("#q-achat tr")).find(l=>/aplomb/.test(l)));
await saisir("#b-pa","6");const r1=await avis();dit("finir avant de commencer ne se peut pas : "+r1,/Rien n’a changé : le plafond doit finir plus loin/.test(r1)&&(await garde()).plafond.a===312);
await glisser("pp",4.5);dit("une pente choisie : "+await t("#o-pp"),await t("#o-pp")==="4,5/12"&&(await garde()).plafond.p===4.5);dit("la réglette s'arrête sous la pente du toit",await p.getAttribute("#pp","max")==="5.5");
await glisser("S",4);dit("le toit baissé à 4/12 : "+await t("#n-plafond"),/^Plafond en ciseaux impossible ici, il reste plat\. À 4,5\/12, il serait aussi raide que le toit, à 4\/12 : donnez-lui au plus 3,5\/12\.$/.test(await t("#n-plafond"))&&(await garde()).plafond.p===4.5&&(await fermes()).every(l=>!/ciseaux/.test(l)));
dit("le refus est en rouge, sans rien corriger",await p.locator("#n-plafond.faux").count()===1&&!await p.isVisible("#m-charniere"));await glisser("S",6);dit("le toit relevé, il revient",/^10 fermes/.test(await t("#n-plafond")));
await toucher('#b-toit [data-x="4"]');await avis();dit("sous des croupes : "+await t("#n-plafond"),/impossible ici.*a une croupe\. Mettez ses deux bouts en pignon\./.test(await t("#n-plafond")));
await toucher('#b-toit [data-x="1"]');await avis();dit("sous un seul versant : "+await t("#n-plafond"),/le plafond suit déjà la pente, sous les chevrons/.test(await t("#n-plafond")));
await toucher('#b-toit [data-x="2"]');await avis();await glisser("S",6);await glisser("pp",3);dit("deux versants : tout revient",/^10 fermes/.test(await t("#n-plafond")),await t("#n-plafond"));

// ── Le plan rouvert, puis envoyé ──
await p.reload();await p.waitForSelector("#plan .mur");await p.waitForTimeout(700);dit("rouvert, le plafond est le même",await presse("#b-plafond")==="Ciseaux"&&await presse("#b-etendue")==="Une partie"&&/^10 fermes de 6 pi 3\/4 po/.test(await t("#n-plafond")),await t("#n-plafond"));
const lien=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return Partage.lien({nom:"Maison en ciseaux",plan:o.P[o.courant].plan})});
// Un autre appareil : même navigateur, rien en mémoire.
{const c=await A.b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"fr-CA",timezoneId:"America/Toronto"}),B={p:await c.newPage()},q=outils(B.p);B.p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));await B.p.goto(lien);await B.p.waitForSelector("#plan .mur");await B.p.waitForTimeout(700);dit("reçu par un lien, il est pareil",await q.presse("#b-plafond")==="Ciseaux"&&await q.t("#n-plafond")===await t("#n-plafond"),await q.t("#n-plafond"));
 // Un lien abîmé n'entre pas tel quel.
 const mauvais=await B.p.evaluate(()=>Promise.all([{f:9},{f:1,p:"x",de:-5,a:1e9},{f:3,p:99,cote:1,montee:"<b>"}].map(async plafond=>Partage.lien({nom:"x",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},plafond}}))));const lus=[];
 for(const u of mauvais){await B.p.goto(u);await B.p.reload();await B.p.waitForTimeout(900);lus.push(JSON.stringify((await q.plan()).plafond??null))}dit("un lien abîmé est assaini : "+lus.join(" ; "),lus.join()==='null,{"f":1},{"f":3}');await c.close()}

// ── Les documents ──
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}))});
const pdf=await fichier("#f-pdf",".pdf");fs.writeFileSync("ciseaux.pdf",pdf);const m=motsPdf(pdf);
dit("la fiche du fabricant : deux pentes, hauteur libre, étendue",/Plafond en ciseaux à 3\/12 sous un toit à 6\/12, de 6 pi 3\/4 po à 27 pi 11 1\/4 po du bout ouest\. Hauteur libre : au milieu, 11 pi 5 3\/4 po du plancher au dessous des fermes ; aux murs, 8 pi 1 1\/8 po, soit 3 pi 4 5\/8 po de plus que les appuis\./.test(m),m.match(/Plafond en ciseaux.{0,300}/)?.[0]);
dit("le modèle dit son plafond",/Plafond à 3\/12, milieu à 3 pi 4 5\/8 po au-dessus des appuis/.test(m));dit("la coupe cote le plafond au milieu",/Plafond, au milieu/.test(m)&&/Elle passe dans une ferme en ciseaux/.test(m));dit("elle dit la pente du plafond",/plafond en ciseaux à 3\/12, panneau de 5\/8 po/.test(m));
dit("le Code, dans la fiche de conformité",/Entretoit au-dessus du plafond en ciseaux/.test(m));dit("aucun nombre absurde",!/NaN|undefined|Infinity/.test(m));
const xl=motsXlsx(await fichier("#c-excel",".xlsx"));dit("le classeur : la ferme et sa note",/Ferme en ciseaux F1, portée de 28 pi/.test(xl)&&/plafond à 3\/12, milieu à 3 pi 4 5\/8 po/.test(xl)&&!/NaN|undefined/.test(xl));
const dx=net((await fichier("#c-dxf",".dxf")).toString("latin1"));dit("le DXF : le plafond sous le titre du toit",/Plafond en ciseaux .{1,6} 3\/12 sous un toit/.test(dx)&&!/NaN|undefined/.test(dx),dx.match(/Plafond.{0,80}/)?.[0]);
// Avec les formules de métré, le plafond suit aussi la pente.
await p.evaluate(()=>document.querySelector("#q-liste").lastElementChild.click());await p.waitForTimeout(400);dit("les formules ajoutent la ferme en ciseaux du plan",(await lignes("#q-achat tr")).some(l=>/^Ferme en ciseaux F1/.test(l)));await p.evaluate(()=>document.querySelector("#q-liste").firstElementChild.click());

// ── Un mur intérieur mené sous le plafond ──
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="cloisons"]');await p.waitForTimeout(250);{const c=await p.context().newCDPSession(p),B=await p.locator("#plan .sol").boundingBox(),X=B.x+B.width*.42,Q=s=>[{x:X,y:B.y+B.height*(.97-.47*s),id:1}];
 await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:Q(0)});for(let i=1;i<=14;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:Q(i/14)});await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(700)}
await p.locator("#lettres button",{hasText:/^1$/}).first().click();await p.waitForTimeout(250);dit("il garde la hauteur du niveau, et la page dit quoi faire : "+await t("#h-suivre"),/celle du niveau/.test(await t("#h-cotes"))&&/jusqu’au dessous du plafond en pente : 11 pi \d+/.test(await t("#h-suivre")));
await toucher("#h-toit");dit("« Suivre le toit » le mène sous le plafond : "+await t("#h-cotes"),/8 pi 1 1\/8 po/.test(await t("#h-cotes"))&&/11 pi/.test(await t("#h-cotes"))&&/Pente de 3\/12/.test(await t("#h-note")),await t("#h-note"));dit("sans rien qui dépasse",await t("#h-alerte")==="",await t("#h-alerte"));

// ── Cathédrale et plateau ──
await toucher('#b-etendue [data-x="0"]');await toucher('#b-plafond [data-x="2"]');dit("cathédrale, 3 pi plats devant chaque mur : "+await t("#n-plafond"),await t("#b-cote")==="plat devant chaque mur3 pi"&&!await p.isVisible("#b-montee")&&/^19 fermes sur toute l’aile : au milieu, 10 pi 8 3\/4 po/.test(await t("#n-plafond")));
dit("sa ferme a son nom",(await fermes()).some(l=>/^Ferme cathédrale F1, .*plafond à 3\/12 à partir de 3 pi 5 1\/2 po du nu extérieur/.test(l)),(await fermes())[0]);
await toucher('#b-plafond [data-x="3"]');await glisser("pp",6);dit("plateau de 12 po : "+await t("#n-plafond"),/^19 fermes sur toute l’aile : au milieu, 9 pi 1 1\/8 po/.test(await t("#n-plafond"))&&await p.getAttribute("#pp","max")==="12");await saisir("#b-montee","","18");dit("monté à 18 po : "+await t("#n-plafond"),/au milieu, 9 pi 7 1\/8 po/.test(await t("#n-plafond")),await t("#b-montee"));
dit("sa ferme a son nom",(await fermes()).some(l=>/^Ferme à plateau F1, /.test(l)));const pdf2=await fichier("#f-pdf",".pdf");fs.writeFileSync("plateau.pdf",pdf2);dit("sa fiche aussi",/Plafond à plateau à 6\/12 sous un toit à 6\/12/.test(motsPdf(pdf2)),motsPdf(pdf2).match(/Plafond à plateau.{0,120}/)?.[0]);
dit("le modèle dit tout, sur deux lignes",/Plafond à 6\/12 à partir de 3 pi 5 1\/2 po du nu extérieur, milieu à 1 pi 6 po au-dessus des appuis/.test(motsPdf(pdf2)),motsPdf(pdf2).match(/Plafond à 6\/12 à partir.{0,120}/)?.[0]);
// La pente d'un plateau serait trop raide pour des ciseaux.
await toucher('#b-plafond [data-x="1"]');const a3=await avis();dit("des ciseaux après un plateau : "+a3,/^La pente du plafond passe de 6\/12 à 3\/12 : sous cette forme, elle reste plus faible que celle du toit\.$/.test(a3)&&!("p"in(await garde()).plafond)&&/^19 fermes sur toute l’aile : au milieu, 11 pi 5 3\/4 po/.test(await t("#n-plafond")),await t("#n-plafond"));

// ── Les largeurs de téléphone ──
for(const w of[320,360,390,412])for(const theme of["light","dark"]){await p.setViewportSize({width:w,height:800});await p.emulateMedia({colorScheme:theme});await p.waitForTimeout(250);
 for(const f of[1,2,3]){await toucher(`#b-plafond [data-x="${f}"]`);await toucher('#b-etendue [data-x="1"]');
  const e=await p.evaluate(()=>{const o=[];for(const b of document.querySelectorAll("#l-plafond button,#d-plafond button,#d-plafond output,#d-plafond .note,#d-plafond small")){if(!b.offsetWidth)continue;const g=document.createRange();g.selectNodeContents(b);const r=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(b.scrollWidth>b.clientWidth+1||r.left<k.left-.5||r.right>k.right+.5)o.push(b.textContent)}
   // Les choix finissent à la même droite que ceux des autres rangées.
   const d=e=>Math.round(e.getBoundingClientRect().right),D=[...document.querySelectorAll("#b-toit,#b-plafond,#b-etendue")].filter(e=>e.offsetWidth).map(d);return{o,large:document.documentElement.scrollWidth-innerWidth,D}});
  dit(`${w} points, ${theme==="dark"?"sombre":"clair"}, ${["","ciseaux","cathédrale","plateau"][f]} : rien ne déborde`,!e.o.length&&e.large<=0&&new Set(e.D).size===1,JSON.stringify(e))}
 await toucher('#b-plafond [data-x="1"]');await p.locator("#l-plafond").evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-300));await p.waitForTimeout(200);await p.screenshot({path:`ciseaux-${w}-${theme}.png`})}
// Sur un poste occupé, un navigateur met des minutes à se fermer : on ne l'attend pas plus de huit secondes.
await Promise.race([A.fin(),new Promise(r=>setTimeout(r,8000))]);
console.log(`${bon} justes, ${mal} faux`);process.exit(mal?1:0);
