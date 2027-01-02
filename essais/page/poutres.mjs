// Une poutre sur colonnes à la place d'un mur porteur : sa fiche, le plan, les quantités, la commande, les fiches de chantier, les anciens plans.
import {ouvrir,revue} from "./commun.mjs";
import fs from "node:fs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d);
const {p,cote,fin}=await ouvrir({port:8350,w:390,h:844}),t=async s=>(await p.textContent(s)).replace(/\u00a0/g," "),note=()=>t("#po-note"),achat=()=>t("#q-achat"),corps=()=>t("#q-corps"),
 colonnes=()=>p.locator("#plan .colonne").count(),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),
 ou=async(a,o)=>{const b=await p.locator("#plan .sol").boundingBox();return[b.x+a*b.width,b.y+o*b.height]},c=await p.context().newCDPSession(p),
 // Un mur intérieur se trace du doigt.
 tracer=async(a,b)=>{const Q=(x,y)=>[{x,y,id:1}],n=14;await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:Q(...a)});for(let i=1;i<=n;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:Q(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)});await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(650)},
 choisir=async(g,x)=>{await p.tap(`#${g} [data-x="${x}"]`);await p.waitForTimeout(350)},mur=async n=>{await p.locator("#lettres button",{hasText:new RegExp("^"+n+"$")}).first().tap();await p.waitForTimeout(150)};
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
// Un étage au-dessus : son plancher a besoin d'un appui.
await p.tap('#b-n [data-x="2"]');await p.waitForTimeout(400);if(await p.isVisible("#avis"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{});
await p.evaluate(()=>scrollTo(0,0));await p.tap('#n-plan [data-n="0"]');await p.waitForTimeout(200);await p.tap('#outils [data-vue="cloisons"]');await p.waitForTimeout(250);
await tracer(await ou(.03,.5),await ou(.97,.5));verifier("un mur d'un bout à l'autre",(await plan()).niveaux[0].cloisons?.length===1,JSON.stringify((await plan()).niveaux[0].cloisons));
await mur("1");await choisir("cl-role",1);verifier("porteur : aucune colonne",await colonnes()===0);const office=/Appui intérieur/.test(await corps());
await choisir("cl-role",2);verifier("la fiche de la poutre s'ouvre",await p.isVisible("#m-poutre")&&!await p.isVisible("#cl-poteaux")&&!await p.isVisible("#m-ouvertures"));
verifier("poutre d'usage : trois 2 × 10 sur des colonnes d'acier",/^Poutre de trois 2 × 10\. \d colonnes, acier de 3 po, à .* du bout gauche, à l’axe\. Ses bouts entrent dans les murs [A-Z] et [A-Z], sur des poteaux composés\.$/.test(await note()),await note());
{const y=(await plan()).niveaux[0].esc.p[1]*336;verifier("l'escalier proposé longe la poutre, à sa face, sans la toucher",Math.abs(Math.abs(y-168)-20.25)<.3&&!/passe dans l’escalier/.test(await t("#po-alerte")+await t("#q-etat")),y+" "+await t("#q-etat"))}
// 39 pi 1 po entre les deux murs, aux 8 pi au plus : quatre colonnes.
verifier("quatre colonnes sur le plan",await colonnes()===4,String(await colonnes()));
verifier("le plancher ne cherche plus d'appui",!/Appui intérieur/.test(await corps())&&!office,await corps());
verifier("quantités à part",/Poutre et colonnesPoutre de trois 2 × 10.*?140Colonnes, acier de 3 po.*?4\d+/.test((await corps()).replace(/à confirmer/g,"")),(await corps()).slice(0,900));
const A=await achat();verifier("commande : plis, colonnes et attaches",/Poutre et colonnes2 × 10 × \d+ pi/.test(A)&&/Colonne d’acier de 3 po, 87 7\/8 po/.test(A)&&/Attache d’acier galvanisé de 0,91 mm/.test(A),A.slice(A.indexOf("Poutre et"),A.indexOf("Poutre et")+600));
verifier("les poteaux sous ses bouts sont nommés pour ce qu'ils sont",/2 × 6 × \d+ pipoteaux sous une poutre/.test(A)&&!/hauteur propre/.test(A),A.slice(0,500));
// Dix pieds entre colonnes : il en faut trois.
await p.tap("#po-o");await p.waitForTimeout(150);await cote("10");await p.waitForTimeout(300);if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);
verifier("dix pieds au plus : trois colonnes",await colonnes()===3&&/10 pi/.test(await t("#po-o")),await colonnes()+" "+await t("#po-o"));
await choisir("po-m",1);verifier("en LVL, ses hauteurs et ses plis changent",/^Poutre de deux LVL de 1 3\/4 × 11 7\/8 po/.test(await note())&&/LVL 1 3\/4 × 11 7\/8 po/.test(await achat()),await note());
await choisir("po-n",4);await choisir("po-c",1);verifier("une poutre de 7 po demande des colonnes de 6 × 8",/bois 6 × 8/.test(await note())&&/Colonne de bois 6 × 8/.test(await achat()),await note());
await choisir("po-c",2);verifier("colonnes de 2 × 6 cloués : cinq plis sous 7 po",/cinq 2 × 6 cloués/.test(await note())&&/2 × 6 × 8 pi3 colonnes de cinq 2 × 6 cloués/.test(await achat()),await achat().then(a=>a.slice(a.indexOf("Poutre et"),a.indexOf("Poutre et")+500)));
await choisir("po-m",0);await choisir("po-c",0);
// Le plan gardé en mémoire, puis relu.
await p.reload();await p.waitForTimeout(900);await mur("1");verifier("la poutre reste avec le plan",await p.isVisible("#m-poutre")&&/trois 2 × 10/.test(await note()),await note());
// Une poutre plus courte que la pièce a sa colonne au bout libre.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#outils [data-vue="cloisons"]');await p.waitForTimeout(200);await tracer(await ou(.3,.75),await ou(.7,.75));await mur("2");await choisir("cl-role",2);
verifier("libre aux deux bouts : une colonne à chacun",!/entre/.test(await note())&&/colonnes/.test(await note()),await note());await p.screenshot({path:"poutres-1.png"});
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))}
await p.setViewportSize({width:390,height:844});
await p.evaluate(()=>{const i=document.querySelector("#i-images");i.checked=false;i.dispatchEvent(new Event("change",{bubbles:true}));document.querySelector("#f-pdf").click()});await p.waitForTimeout(2500);
const f=await p.evaluate(()=>window.__fichiers.at(-1)?.b);verifier("les fiches se font",!!f);if(f)fs.writeFileSync("poutres.pdf",Buffer.from(f,"base64"));
// Une poutre tracée au travers de l'escalier : la page le dit.
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(700);{const y=1-(await plan()).niveaux[0].esc.p[1];await tracer(await ou(.2,y),await ou(.8,y))}await mur("3");await choisir("cl-role",2);
verifier("une poutre dans l'escalier se voit",/Elle passe dans l’escalier/.test(await t("#po-alerte"))&&/La poutre 3 passe dans l’escalier : arrêtez-la/.test(await t("#q-etat")),await t("#po-alerte")+" | "+await t("#q-etat"));
// Redevenue un mur, elle n'a plus de colonnes.
await mur("1");await choisir("cl-role",1);verifier("redevenue un mur porteur",await p.isVisible("#cl-poteaux")&&!await p.isVisible("#m-poutre"));
// Un modèle, comme un plan d'avant, ne dit pas la largeur de sa poutre : elle vient de ses plis, trois LVL de 1 3/4 po. Chaque modèle la reçoit.
{const large=async nom=>{await p.evaluate(async nom=>{location.hash="plan="+await Partage.emballer({nom,plan:Maisons.plan(Maisons.LISTE.find(m=>m.nom===nom))})},nom);await p.waitForFunction(()=>!location.hash);await p.waitForTimeout(700);
  return(await plan()).niveaux.flatMap(N=>(N?.cloisons||[]).filter(c=>c.p===2).map(c=>[c.pt.m,c.pt.n,c.pt.e]))};
 const a=new Set(revue(1e3)),noms=(await p.evaluate(()=>Maisons.LISTE.map((m,i)=>[i,m.nom,(Maisons.plan(m).niveaux||[]).some(N=>N?.cloisons?.some(c=>c.p===2))]))).filter(([i,,v])=>v&&a.has(i)).map(([,n])=>n),L=[];for(const nom of noms)L.push([nom,await large(nom)]);
 const faux=L.filter(([,l])=>!l.length||l.some(([m,n,e])=>e!==n*(m?1.75:1.5)));verifier(`la poutre de chaque modèle a la largeur de ses plis (${L.length} modèles)`,L.length>10&&!faux.length,JSON.stringify(faux.slice(0,4)))}
await fin();
