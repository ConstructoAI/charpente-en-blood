// Une mansarde, d'un bout à l'autre de la page : la choisir, régler ses deux pentes et son bris, l'annuler, la rouvrir et l'envoyer ; la corniche qui
// couvrirait les fenêtres ; ce que le toit ne permet pas ; le plan, la commande, les formules, les murs de pignon, les fiches, le classeur et le DXF ; enfin
// 320, 390 et 412 points de large, en clair et en sombre. Les fichiers restent dans essais/images/ pour qu'on les regarde.
import fs from "node:fs"; import zlib from "node:zlib"; import {ouvrir} from "./commun.mjs";
let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
const motsXlsx=o=>{let r="";for(let i=0;(i=o.indexOf("PK\x03\x04",i,"latin1"))>=0;i+=4){const m=o.readUInt16LE(i+8),n=o.readUInt32LE(i+18),a=i+30+o.readUInt16LE(i+26)+o.readUInt16LE(i+28),b=o.subarray(a,a+n);try{r+=(m?zlib.inflateRawSync(b):b).toString("utf8")}catch{}}return net(r.replace(/<[^>]+>/g," "))};

// ── Une maison de 40 × 28 pi, toit à 6/12 entre deux pignons ──
const A=await ouvrir({port:8491,h:844}),{p,cote}=A,t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),toucher=async s=>{await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await p.waitForTimeout(350)},
 garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 glisser=async(id,v)=>{await p.locator("#"+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},String(v));await p.waitForTimeout(300)},
 chiffres=async n=>{for(const d of n)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap()},saisir=async(pi,po)=>{await p.tap('.case[data-c="pi"]');await chiffres(pi);await p.tap('.case[data-c="po"]');await chiffres(po);await p.tap("#k-fermer");await p.waitForTimeout(350)},
 avis=async()=>{const v=await t("#avis span");if(await p.isVisible("#avis"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});return v},
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:180000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")},
 achat=async()=>(await lignes("#q-achat tr")).join("\n"),ligne=async(n,a)=>(a||await achat()).split("\n").find(l=>l.startsWith(n)),nombre=l=>+/\| ([\d ]+(?:,\d+)?) (?:pi²|pi)/.exec(l)?.[1].replace(/ /g,"").replace(",","."),F=async()=>(await lignes("#q-achat tr")).filter(l=>/^Ferme/.test(l));
p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);const commande0=await achat();
await toucher('#b-pentes [data-x="2"]');
// 28 pi = 336 po : trois dixièmes de la demi-portée font 50,4 po, et le bris s'offre à 4 pi.
dit("les deux pentes se nomment",await t("#r-S label")==="Pente du haut"&&await t("#o-S")==="6/12"&&await t("#r-S2 label")==="Pente du bas"&&await t("#o-S2")==="20/12",`${await t("#r-S")} ; ${await t("#r-S2")}`);
dit("le bris s'offre à 4 pi du mur",await p.isVisible("#m-bris")&&/4 pi$/.test(await t("#b-bris")),await t("#b-bris"));
await glisser("S",5);
dit("où il casse, et le faîte : "+await t("#n-pentes"),/^Chaque versant se brise à 4 pi du mur, à l’horizontale, et à 6 pi 8 po au-dessus des égouts\. Le faîte, au milieu, monte de 10 pi 10 po\. Fermes à confirmer par leur fabricant et son ingénieur\.$/.test(await t("#n-pentes")));
dit("le plan garde la forme, la pente et le bris",JSON.stringify((await garde()).pentes)==='{"f":2,"p":20,"b":48}',JSON.stringify((await garde()).pentes));

// La corniche : 16 po à 20/12 descendent de 26 11/16 po, devant des fenêtres dont le haut est à 12 1/4 po sous la sablière.
dit("la corniche couvrirait les fenêtres : "+await t("#n-corniche"),await p.isVisible("#m-corniche")&&/^À 20\/12, une corniche de 16 po descend de 26 11\/16 po devant le mur : elle couvre le haut des ouvertures des murs A et C\. À 7 po ou moins, elles restent dégagées\.$/.test(await t("#n-corniche")));
await toucher("#b-corniche");dit("un toucher la raccourcit : "+await t("#o-egout"),await t("#o-egout")==="7 po"&&!await p.isVisible("#m-corniche")&&(await garde()).corniche.egout===7);
await p.locator("#avis button",{hasText:"Annuler"}).click();await p.waitForTimeout(350);dit("et s'annule",await t("#o-egout")==="16 po"&&await p.isVisible("#m-corniche"),await t("#o-egout"));await toucher("#b-corniche");await avis();

// Le plan et la commande.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="toit"]');await p.waitForTimeout(400);await p.screenshot({path:"mansarde-plan.png"});
const fleches=async()=>(await p.locator("#plan .dit-pente").allTextContents()).sort().join();dit("une flèche par pan : "+await fleches(),await fleches()==="20/12,20/12,5/12,5/12");
dit("le faîte et les deux bris se tracent",await p.locator("#plan line.toit").count()===3,String(await p.locator("#plan line.toit").count()));
dit("aucun repère ne couvre une pente",await p.evaluate(()=>{const B=s=>[...document.querySelectorAll(s)].map(e=>e.getBoundingClientRect()),R=B("#plan .repere rect");return B("#plan .dit-pente").every(a=>!R.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))}));
dit("la ferme dit ses pentes et son bris : "+(await F())[0],/^Ferme F1, portée de 28 pi ?pentes 20\/12 et 5\/12, bris à 4 pi de chaque bout, corniche de 7 po \| 19/.test((await F())[0]));
// La ferme de pignon est abaissée de 1 1/2 po, mesuré d'équerre à chaque pente : ses deux membrures se croisent donc un peu plus loin du mur.
{const de=1.5*(Math.hypot(1,20/12)-Math.hypot(1,5/12))/(20/12-5/12),l=(await F())[1],v=/bris à 4 pi (?:(\d+) )?(?:(\d+)\/(\d+) )?po de chaque bout/.exec(l);dit(`celle de pignon aussi, à ${de.toFixed(3)} po de plus : `+l,/^Ferme de pignon F1G, portée de 28 pi ?pentes 20\/12 et 5\/12/.test(l)&&!!v&&Math.abs(+(v[1]||0)+(v[2]?v[2]/v[3]:0)-de)<1/30)}
const long=(480+32)/144,k=s=>Math.hypot(1,s/12),bas=2*long*(48+7)*k(20),haut=2*long*120*k(5),b=nombre(await ligne("Bardeaux"));dit(`bardeaux : ${b} pi², ${(bas+haut).toFixed(1)} à la main`,Math.abs(b-bas-haut)<1);
{const l=await ligne("Bardeaux"),q=/20\/12 : ([\d ]+) pi² ; 5\/12 : ([\d ]+) pi²/.exec(l)?.slice(1).map(v=>+v.replace(/ /g,""))||[];dit("l'aire de chaque pente : "+l,Math.abs(q[0]-bas)<1.01&&Math.abs(q[1]-haut)<1.01&&q[0]+q[1]===b,q.join(" + "))}
dit("un solin à chaque bris : "+await ligne("Solin du bris"),Math.abs(nombre(await ligne("Solin du bris"))-2*(480+32)/12)<1);dit("la faîtière ne change pas",nombre(await ligne("Faîtière et arêtiers",await achat()))===nombre(await ligne("Faîtière et arêtiers",commande0)));
// Le larmier et le fascia longent les deux égouts et les quatre pans de chaque rive.
{const voulu=(2*(480+32)+4*((48+7)*k(20)+120*k(5)))/12,l=nombre(await ligne("Larmier")),f=nombre(await ligne("Fascia"));dit(`le larmier et le fascia suivent les pans : ${l} et ${f} pi, ${voulu.toFixed(1)} à la main`,Math.abs(l-voulu)<1.1&&Math.abs(f-voulu)<1.1)}
// Sous une pente de 8/12 et plus, le Code ne demande pas de membrane à l'avant-toit (9.26.5.1. 2)).
dit("pas de membrane d'avant-toit à 20/12",!await ligne("Membrane de l’avant-toit")&&!!await ligne("Membrane de l’avant-toit",commande0),await ligne("Membrane de l’avant-toit"));
// Le revêtement : chaque pignon a 48 × 80 + 240 × 80 + 120 × 50 po² au-dessus de l'égout, au lieu de 336 × 84 / 2.
dit("le revêtement des pignons suit",Math.abs(nombre(await ligne("Revêtement extérieur"))-nombre(await ligne("Revêtement extérieur",commande0))-2*(48*80+240*80+120*50-336*84/2)/144)<1.1,`${nombre(await ligne("Revêtement extérieur"))} au lieu de ${nombre(await ligne("Revêtement extérieur",commande0))}`);

// Le bris, au clavier.
await p.evaluate(()=>{document.querySelector("#l-pentes").scrollIntoView()});await toucher("#b-bris");dit("le clavier dit ce qu'il règle",/^Mansarde, du mur au bris/.test(await t("#k-titre")),await t("#k-titre"));await saisir("5","6");
dit("le bris à 5 pi 6 po",/5 pi 6 po$/.test(await t("#b-bris"))&&/^Chaque versant se brise à 5 pi 6 po du mur, à l’horizontale, et à 9 pi 2 po au-dessus/.test(await t("#n-pentes")),await t("#n-pentes"));
await toucher("#b-bris");await saisir("1","0");{const a=await avis();dit("trop près du mur : "+a,/le bris se place de 2 pi à 12 pi du mur/.test(a)&&/5 pi 6 po$/.test(await t("#b-bris")))}
await p.evaluate(()=>scrollTo(0,0));await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(400);dit("annuler ramène 4 pi",/4 pi$/.test(await t("#b-bris")),await t("#b-bris"));
// Le haut sous 4/12 : ses bardeaux ont leur ligne, ceux du bas gardent la leur, et « Corriger » ne relève que le haut.
await glisser("S",3);{const d=await ligne("Bardeaux, pente de moins de 4/12")||"",r=await ligne("Bardeaux")||"",v=2*long*120*k(3);dit("un haut à 3/12 a sa ligne : "+d,Math.abs(nombre(d)-v)<1&&/9\.26\.8\.1\./.test(d)&&Math.abs(nombre(r)-bas)<1,`${r} ; ${bas.toFixed(1)} et ${v.toFixed(1)} à la main`)}
await p.evaluate(()=>{document.querySelector("#code").open=true});{const c=p.locator("#code-liste [data-corrige]",{hasText:/pente de 4.12/}),n=await c.count();if(n){await c.first().scrollIntoViewIfNeeded();await c.first().click();await p.waitForTimeout(400)}
 const a=await avis(),g=await garde();dit("« Corriger » relève le haut à 4/12 et garde la mansarde : "+a,n===1&&/^Corrigé : pente de 4\/12\./.test(a)&&g.S===4&&JSON.stringify(g.pentes)==='{"f":2,"p":20,"b":48}',JSON.stringify([n,g.S,g.pentes]))}
await glisser("S",5);
// Plus raide que 21/12, trop douce, et pareille.
await glisser("S2",24);dit("24/12 : à confirmer par le fabricant des bardeaux",/À plus de 21\/12, la pose des bardeaux est à confirmer par leur fabricant/.test(await t("#n-pentes"))&&/à plus de 21\/12, pose à confirmer par le fabricant des bardeaux/.test(await ligne("Bardeaux")),await t("#n-pentes"));
await glisser("S2",8);await glisser("S",10);dit("un bas plus doux que le haut : "+await t("#n-pentes"),/^Mansarde impossible ici : le toit garde 10\/12 partout\. La pente du bas doit être plus raide que celle du haut, qui est à 10\/12\.$/.test(await t("#n-pentes"))&&await p.isVisible("#r-S2")&&await p.isVisible("#m-bris"));
await glisser("S",8);dit("pareilles : "+await t("#n-pentes"),/^Le bas et le haut sont à 8\/12 : c’est le toit ordinaire, sans bris\.$/.test(await t("#n-pentes")));await glisser("S2",20);await glisser("S",5);
// D'une forme à l'autre.
await toucher('#b-pentes [data-x="1"]');dit("deux pentes : la réglette reprend ses bornes",await p.evaluate(()=>document.querySelector("#S2").max)==="12"&&await t("#r-S label")==="Pente du versant A"&&!await p.isVisible("#m-bris"),await t("#r-S2"));
await toucher('#b-pentes [data-x="0"]');dit("égales : rien de la mansarde ne reste",!("pentes"in await garde())&&!await p.isVisible("#r-S2")&&!await p.isVisible("#m-bris")&&!await ligne("Solin du bris"));
await toucher('#b-pentes [data-x="2"]');dit("la mansarde revient telle qu'on l'avait laissée",JSON.stringify((await garde()).pentes)==='{"f":2,"p":20,"b":48}',JSON.stringify((await garde()).pentes));

// Les murs de pignon, et le plafond.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="contour"]');await p.waitForTimeout(300);await p.locator("#lettres button",{hasText:/^B$/}).first().click();await p.waitForTimeout(400);
dit("un mur de pignon s'arrête à la hauteur du niveau : "+await t("#h-suivre"),!await p.isVisible("#h-toit")&&/^Sous une mansarde, ce mur s’arrête à la hauteur du niveau : la ferme de pignon, posée dessus, ferme le reste\.$/.test(await t("#h-suivre")));
await toucher('#dessus [data-x="2"]');dit("un pignon saisi en pointe est signalé",/^Sous une mansarde, la ferme de pignon pose à la hauteur du niveau/.test(await t("#h-alerte")),await t("#h-alerte"));await toucher("#h-niveau");
await toucher('#b-plafond [data-x="1"]');dit("un plafond en ciseaux se refuse : "+await t("#n-plafond"),/Il faut deux versants d’une seule et même pente/.test(await t("#n-plafond")));await toucher('#b-plafond [data-x="0"]');
// Les formules : leur barème s'arrête à 12/12.
await p.evaluate(()=>document.querySelector("#q-liste").lastElementChild.click());await p.waitForTimeout(600);{const f=await achat(),l=f.split("\n").find(l=>/^3\.13\.01/.test(l))||"",n=+(/^Bardeaux[^|]*\| un \| ([\d ]+)/m.exec(f)?.[1].replace(/ /g,"")||0);fs.writeFileSync("mansarde-formules.txt",f);
 dit("les formules comptent le bas à son aire réelle : "+l,/20\/12 compté à son aire réelle/.test(l)&&!/NaN|undefined|Infinity/.test(f));dit(`des paquets de bardeaux pour toute l'aire : ${n}`,n>=(bas+haut)/35&&n<=(bas+haut)/22)}
await p.evaluate(()=>document.querySelector("#q-liste").firstElementChild.click());await p.waitForTimeout(400);

// Rouverte, envoyée par un lien, et un lien abîmé.
const note=await t("#n-pentes");await p.reload();await p.waitForTimeout(1200);dit("rouverte, elle est la même",await presse("#b-pentes")==="Mansarde"&&await t("#n-pentes")===note,await t("#n-pentes"));
{const lien=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return Partage.lien({nom:"Maison à mansarde",plan:o.P[o.courant].plan})}),c=await A.b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"fr-CA",timezoneId:"America/Toronto"}),q=await c.newPage();q.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
 const ouvre=async u=>{await q.goto("about:blank");await q.goto(u);await q.waitForFunction(()=>/Plan reçu/.test(document.querySelector("#avis")?.textContent));await q.waitForTimeout(500)};await ouvre(lien);dit("reçue par un lien, elle est pareille",net(await q.textContent("#n-pentes"))===note,net(await q.textContent("#n-pentes")));
 const lus=[];for(const pentes of[{f:2,p:99,b:5},{f:2,p:20},{f:2,p:20,b:999}]){await ouvre(await q.evaluate(pentes=>Partage.lien({nom:"x",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},pentes}}),pentes));lus.push(await q.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return JSON.stringify(o.P[o.courant].plan.pentes??null)}))}
 dit("un lien abîmé est assaini : "+lus.join(" ; "),lus.join()==='{"f":2,"p":24,"b":24},null,{"f":2,"p":20,"b":240}');dit("et un bris impossible se dit",/^Mansarde impossible ici : .*Le bris doit tomber à 2 pi au moins du mur et du faîte : placez-le de 2 pi à 12 pi du mur\.$/.test(net(await q.textContent("#n-pentes"))),net(await q.textContent("#n-pentes")));await c.close()}

// ── Les documents ──
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}))});
const pdf=await fichier("#f-pdf",".pdf");fs.writeFileSync("mansarde.pdf",pdf);const m=motsPdf(pdf);
dit("le plan de montage dit tout au fabricant",/Mansarde : 20\/12 en bas, 5\/12 en haut\. Le bris est à 4 pi de la face extérieure des murs A et C, à l’horizontale, et à 6 pi 8 po au-dessus de l’égout\./.test(m.replace(/\s+/g," ")),m.match(/Mansarde.{0,200}/)?.[0]);
dit("le modèle dit ses pentes et son bris",/Pentes 20\/12 et 5\/12/.test(m)&&/Bris à 4 pi de chaque bout/.test(m));dit("la coupe aussi",/pentes de 20\/12 et 5\/12, bris à 4 pi des murs A et C, panneau/.test(m),m.match(/pentes de.{0,70}/g)?.join(" ; "));dit("aucun nombre absurde",!/NaN|undefined|Infinity/.test(m));
const x=motsXlsx(await fichier("#c-excel",".xlsx"));dit("le classeur dit le bris",/bris à 4 pi de chaque bout/.test(x)&&/Solin du bris/.test(x)&&!/NaN|undefined/.test(x));
const d=(await fichier("#c-dxf",".dxf")).toString("latin1");dit("le DXF : le faîte et les deux bris",(d.match(/TOIT-LIGNES/g)||[]).length>=3&&!/NaN|undefined/.test(d),String((d.match(/TOIT-LIGNES/g)||[]).length));

// Le plan de coupe des panneaux : quatre plans, nommés de part et d'autre du bris ; l'aire de chaque pente, et la commande en compte au moins autant.
await p.evaluate(()=>{const f=Panneaux.dessiner;Panneaux.dessiner=(d,...a)=>{window.__X=d.panneaux;return f(d,...a)}});
{const pdf=await fichier("#c-decoupe",".pdf"),mots=motsPdf(pdf),G=await p.evaluate(()=>{const G=window.__X?.toit;return G&&{plans:G.versants.map(V=>[V.nom,V.M.reduce((s,m)=>s+m.poly.reduce((s,q)=>s+Panneaux.aire(q),0),0)/144]),n:G.R.length,t:G.commande.t}}),L=G?.plans||[];fs.writeFileSync("mansarde-panneaux.txt",mots);fs.writeFileSync("mansarde-panneaux.pdf",pdf);
 dit("le plan des panneaux nomme les quatre plans : "+L.map(l=>l[0]).join(" ; "),L.map(l=>l[0]).join("|")===["A","C"].flatMap(m=>[`Versant du mur ${m}, au-dessus du bris`,`Versant du mur ${m}, sous le bris`]).join("|")&&L.every(l=>mots.includes(l[0])));
 dit("chacun a son aire",L.every(([nom,a])=>{const v=(/sous le bris/.test(nom)?bas:haut)/2;return Math.abs(a-v)<.015*v}),L.map(l=>l[1].toFixed(1)).join(", ")+` ; ${(haut/2).toFixed(1)} en haut et ${(bas/2).toFixed(1)} en bas attendus`);
 dit(`la commande suffit au plan des panneaux : ${G?.n} feuilles, ${G?.t} commandées`,!!G&&G.n<=G.t&&G.n*32>=bas+haut&&G.t===+(/\| ([\d ]+)$/.exec(await ligne("Panneau de toit"))?.[1].replace(/ /g,"")),JSON.stringify([G?.n,G?.t,await ligne("Panneau de toit")]))}
// Le Code : rien à corriger, et les deux pentes conviennent à des bardeaux.
{const c=net(await p.textContent("#code"));dit("conformité : rien à corriger, et chaque pente est jugée : "+net(await p.textContent("#code-titre")),!/à corriger/.test(net(await p.textContent("#code-titre")))&&/Pente de 20\/12/.test(c)&&/Pente de 5\/12/.test(c),c.match(/Pente de.{0,60}/g)?.join(" ; "))}

// ── Un et trois étages ── La coupe pose le même toit au-dessus du dernier plancher : d'une forme à l'autre, le faîte monte d'autant, et la commande du toit
// ne change pas. La corniche se juge aux fenêtres du dernier étage.
{const haut=t=>{const m=/(\d+) pi(?: (\d+(?: \d+\/\d+)?|\d+\/\d+) po)? du sol au faîte/.exec(t);return m?12*m[1]+(m[2]||"").split(" ").filter(Boolean).reduce((s,v)=>s+(v.includes("/")?v.split("/")[0]/v.split("/")[1]:+v),0):NaN},R={};
 for(const n of[1,3])for(const[nom,S,pentes]of[["égales",5,null],["mansarde",5,{f:2,p:20,b:48}]]){
  await p.goto("about:blank");await p.goto("http://localhost:"+(8491+ +(process.env.DECALE||0))+"/");await p.waitForTimeout(600);
  const u=await p.evaluate(([n,S,pentes])=>Partage.lien({nom:"Étages",plan:{forme:{d:[0,1,2,3],l0:[480,336,480,336],v:[480,336,null,null]},pig:[0,1,0,1],S,pentes,corniche:{egout:16,rive:16},bat:{n,ss:0,et:1}}}),[n,S,pentes]);
  await p.goto("about:blank");await p.goto(u);await p.waitForFunction(()=>/Plan reçu/.test(document.querySelector("#avis")?.textContent));await p.waitForTimeout(600);
  const m=motsPdf(await fichier("#f-pdf",".pdf")),l=await achat();R[nom+n]={h:haut(m),toit:l.split("\n").filter(q=>/^(Ferme|Bardeaux|Solin|Faîtière|Larmier)/.test(q)).join("\n"),note:await t("#n-pentes"),corniche:await p.isVisible("#m-corniche")?await t("#n-corniche"):""};
  if(/NaN|undefined|Infinity/.test(m+l))dit(`${nom}, ${n} étage(s) : aucun nombre absurde`,false)}
 // 336 po à 5/12 montent de 70 po ; la mansarde, de 130. Les talons ajoutent la différence d'aplomb des membrures.
 const talon=v=>3.5*Math.hypot(1,v/12),voulu=130-70+talon(20)-talon(5);
 for(const n of[1,3]){const e=R["mansarde"+n].h-R["égales"+n].h;dit(`${n} étage${n>1?"s":""} : le faîte à ${R["mansarde"+n].h} po du sol, ${e.toFixed(1)} plus haut qu'à 5/12 partout`,Math.abs(e-voulu)<.6,`${voulu.toFixed(1)} attendus`)}
 dit("le même toit au troisième qu'au premier",R.mansarde1.toit===R.mansarde3.toit&&R.mansarde1.note===R.mansarde3.note&&/Solin du bris/.test(R.mansarde3.toit)&&R.mansarde3.h-R.mansarde1.h>190,R.mansarde3.toit);
 dit("la corniche se juge aux fenêtres du dernier étage",R.mansarde3.corniche===R.mansarde1.corniche&&/des murs A et C/.test(R.mansarde3.corniche)&&!R["égales3"].corniche,R.mansarde3.corniche)}

// ── Les largeurs ──
for(const th of["light","dark"]){await p.emulateMedia({colorScheme:th});for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(250);await p.locator("#l-pentes").scrollIntoViewIfNeeded();await p.waitForTimeout(150);
 dit(`${w} points, ${th==="light"?"clair":"sombre"} : rien ne déborde`,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth&&[...document.querySelectorAll("#b-pentes button,#b-bris,#r-S label,#r-S2 label,#n-pentes")].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&e.scrollWidth<=e.clientWidth+1})));if(w!==412||th==="dark")await p.screenshot({path:`mansarde-${w}-${th}.png`})}}

// ── Les mots du plan ── Quatre pentes, les repères des fermes et les lettres des murs : sur un téléphone étroit, rien ne s'écrit par-dessus le reste.
const chocs=()=>p.evaluate(()=>{const B=(s,n)=>[...document.querySelectorAll("#plan "+s)].map(e=>({n:n||e.textContent,b:e.getBoundingClientRect()})),R=B(".repere rect","un repère"),D=B(".dit-pente"),F=B("path.pente","une flèche"),M=B("g[data-mur] rect","une lettre"),L=[],
 voir=(P,Q,meme)=>P.forEach((a,i)=>Q.forEach((b,j)=>{if(meme&&j<=i)return;const x=Math.min(a.b.right,b.b.right)-Math.max(a.b.left,b.b.left),y=Math.min(a.b.bottom,b.b.bottom)-Math.max(a.b.top,b.b.top);if(x>1&&y>1)L.push(`${a.n} sur ${b.n}`)}));
 voir(R,D);voir(R,F);voir(D,D,true);voir(M,D);voir(M,F);return{n:D.length,f:R.length,L}});
for(const[a,b]of[["40","28"],["60","16"],["16","60"]]){
 await p.emulateMedia({colorScheme:"light"});await p.evaluate(()=>localStorage.clear());await p.goto(p.url().split("#")[0]);await p.waitForSelector('[data-n="Rectangle"]');await p.waitForTimeout(900);
 await p.tap('[data-n="Rectangle"]');await cote(a);await cote(b);if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);await toucher('#b-pentes [data-x="2"]');await glisser("S",10);
 await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="toit"]');const V=[];
 for(const w of[320,390,412])for(const th of["light","dark"]){await p.emulateMedia({colorScheme:th});await p.setViewportSize({width:w,height:844});await p.waitForTimeout(300);const r=await chocs();if(r.n!==4||r.f!==3)V.push(`${w} : ${r.n} pentes, ${r.f} repères`);V.push(...r.L.map(l=>`${w} : ${l}`))}
 dit(`${a} × ${b} pi : quatre pentes et trois repères se lisent à 320, 390 et 412 points, en clair et en sombre`,!V.length,V.join(" ; "));await p.setViewportSize({width:320,height:844});await p.waitForTimeout(250);await p.locator("#plan").screenshot({path:`mansarde-mots-${a}x${b}.png`})}
console.log(`${bon} justes, ${mal} faux`);await A.fin();if(mal)process.exit(1);
