// Les maisons toutes faites, dans Chrome : rangées par genre, chacune se charge d'une touche, ferme, devient un plan enregistré et se modifie.
// Les deux cents plans sont jugés un par un dans `banc/modeles.mjs`, sans navigateur ; ici, le même jugement ne passe que sur une partie d'entre eux.
// `node modeles.mjs 30-39` ouvre ces rangs-là, `node modeles.mjs tous` les ouvre tous.
import {createHash} from "node:crypto"; import {ouvrir} from "./commun.mjs"; import {faireParler} from "./lecture.mjs"; import {ANCIENS,ATTENDU,LOGIS,juger,plat} from "./juger.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d);
// Les six premiers ne changent plus : des plans enregistrés en partent, et d'autres essais en ont les quantités.
// Les deux maisons à étage ont changé deux fois, le 1er janvier 2027 : la porte de la salle de bain, de 28 à 30 po (9.5.5.3.), puis celle de la
// buanderie, de 30 à 32 po (9.5.5.1.). Rien d'autre.
// Le Bungalow, une fois, le même jour : sa trémie fermait le corridor des chambres. L'escalier a reculé de 3 pi, et le mur 1 s'allonge jusqu'au bout de la trémie.
const FIGES=["16088fb7f9","a333b31c5b","9b48b0d2b4","86e245e3a5","8833dcbb1f","8b1aa2766e"];
const args=process.argv.slice(2),seuls=args.filter(a=>a!=="tous").flatMap(a=>{const[d,f=d]=a.split("-").map(Number);return Array.from({length:f-d+1},(_,i)=>d+i)});
const{p,c,cote,fin}=await ouvrir({port:8360,w:390,h:844,url:"/formules.json"});await faireParler(c);await p.goto(new URL("/",p.url()).href);await p.waitForTimeout(900);p.setDefaultTimeout(120000);
const t=async s=>plat(await p.textContent(s)),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),
 deborde=()=>p.evaluate(()=>{const t=document.querySelector(".tiroir");return[document.documentElement,t].some(e=>e.scrollWidth>e.clientWidth)||[...t.querySelectorAll("button,b,small,h3")].some(b=>b.offsetWidth&&getComputedStyle(b).display!=="inline"&&b.scrollWidth>b.clientWidth+1)}),
 tiroir=async()=>{if(await p.isVisible("#pr-modeles .genres"))return;await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);await p.tap("#projet");await p.waitForTimeout(150);await p.tap("#pr-modeles summary");await p.waitForTimeout(150)},
 haut=()=>p.evaluate(()=>document.querySelector(".tiroir").scrollHeight),
 cartes=()=>p.evaluate(()=>[...document.querySelectorAll("#pr-modeles [data-i]")].filter(b=>b.offsetWidth).map(b=>({i:+b.dataset.i,nom:b.querySelector("b").textContent,y:Math.round(b.getBoundingClientRect().top),murs:!!b.querySelector("svg path")?.getAttribute("d")})));

// ── Le choix ──
verifier("la feuille vide les propose",/Modèles/.test(await t("#outils")));verifier("aucun petit plan ne se dessine avant qu'on ouvre",!await p.locator("#pr-modeles svg").count());
await p.tap('[data-a="modeles"]');await p.waitForTimeout(250);
const M=await p.evaluate(()=>({G:Maisons.GENRES,L:Maisons.LISTE.map(({nom,grand,logis})=>({nom,grand,logis}))})),n=M.L.length,h0=await haut(),tot=(await cartes()).map(k=>k.murs),ranges=M.G.flatMap(([,l])=>l);
verifier("à l'ouverture, seuls les petits plans proches sont dessinés",tot.slice(0,4).every(Boolean)&&tot.filter(Boolean).length<n/2,tot.filter(Boolean).length);
for(let y=0;y<h0;y+=500){await p.evaluate(y=>document.querySelector(".tiroir").scrollTo(0,y),y);await p.waitForTimeout(60)}const L=await cartes();await p.evaluate(()=>document.querySelector(".tiroir").scrollTo(0,0));
verifier(n+" modèles, chacun à son rang et avec son petit plan",n>=ATTENDU.length&&ATTENDU.every(([nom],i)=>M.L[i].nom===nom)&&L.length===n&&L.every(k=>k.murs&&k.nom===M.L[k.i].nom)&&new Set(L.map(k=>k.i)).size===n,L.length);verifier("rien ne saute pendant qu'ils se dessinent",await haut()===h0,h0+" puis "+await haut());
verifier("chaque genre dit combien il en a",(await p.locator("#pr-modeles .genres button").allTextContents()).join()===[["Tous",M.L],...M.G].map(([g,l,mot=g])=>mot+l.length).join());
verifier("chacun est dans un genre, et un seul",ranges.length===n&&M.L.every(m=>ranges.filter(r=>r===m.nom).length===1),ranges.length);
verifier("deux par rangée sur un téléphone",L[0].y===L[1].y&&L[2].y>L[0].y&&L[2].y===L[3].y,JSON.stringify(L.slice(0,4)));
for(const[k,[genre,noms]]of M.G.entries()){await p.locator(`#pr-modeles .genres [data-g="${k+1}"]`).tap();await p.waitForTimeout(40);const V=(await cartes()).map(c=>c.nom);verifier(`« ${genre} » ne montre que les siens`,V.join()===noms.join()&&await p.getAttribute(`#pr-modeles .genres [data-g="${k+1}"]`,"aria-pressed")==="true"&&await p.locator('#pr-modeles .genres [aria-pressed="true"]').count()===1,V.join())}
await p.locator('#pr-modeles .genres [data-g="0"]').tap();verifier("« Tous » les ramène tous",(await cartes()).length===n);
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,!await deborde())}await p.setViewportSize({width:390,height:844});
await p.screenshot({path:"modeles-1.png"});

// ── Ceux qu'on ouvre ── Les six premiers, le premier et le dernier de chaque genre, un de chaque sorte de toit, et deux immeubles.
const ouverts=seuls.length?seuls:args.includes("tous")?M.L.map((_,i)=>i):await p.evaluate(a=>{const L=Maisons.LISTE,rang=n=>L.findIndex(m=>m.nom===n),de=f=>L.findIndex((m,i)=>i>=a&&f(m.reglages||{},m)),r=new Set([...Array(a).keys(),...Maisons.GENRES.flatMap(([,l])=>[rang(l[0]),rang(l.at(-1))])]);
 for(const f of[R=>R.plat,R=>R.pentes?.f===1,R=>R.pentes?.f===2,R=>R.plafond?.f===1,R=>R.plafond?.f===2,R=>R.grenier,(R,m)=>Object.values(m.niveaux).some(N=>N.lucarnes?.length),(R,m)=>m.bat.dg,(R,m)=>m.pig?.every(v=>!v)])r.add(de(f));r.add(rang("24 logements"));r.delete(-1);return[...r].sort((p,q)=>p-q)},ANCIENS);
// Un avis se referme seul après quelques secondes : il a pu partir entre le regard et le toucher.
const refermer=async()=>{if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{})},lit={evaluer:(f,a)=>p.evaluate(f,a),texte:s=>p.textContent(s)};
for(const i of ouverts){await tiroir();const{nom,grand,logis}=M.L[i],neuf=i>=ANCIENS,immeuble=LOGIS[nom]||logis,depart=Date.now();await p.tap(`#pr-modeles [data-i="${i}"]`);
 // Un immeuble : ce qu'il compte de pièces, et le temps qu'il met à s'ouvrir, toucher compris.
 if(immeuble){await p.waitForFunction(n=>document.getElementById("p-nom").textContent.replace(/\s+/g," ").trim()===n,nom);console.log(`       ${nom} : ${await p.evaluate(()=>__essai()[3])} pièces, ouvert en ${((Date.now()-depart)/1000).toFixed(1)} s`)}await p.waitForTimeout(700);
 verifier(nom+" : c'est un plan de plus",await t("#p-nom")===nom,await t("#p-nom"));await refermer();
 const r=await juger(lit,i,ATTENDU[i]?.[2]);verifier(nom+" : rien à redire, ni du Code, ni du plan",!r.fautes.length,r.fautes.join(" | "));if(ATTENDU[i])verifier(nom+" : sa grandeur",ATTENDU[i][1].test(r.stat),r.stat);
 if(!neuf){const h=await p.evaluate(i=>{const m=Maisons.plan(Maisons.LISTE[i]),{recul,lin,...bat}=m.bat;return JSON.stringify([m.forme,m.pig,bat,m.S??null,m.sol??null,m.niveaux.map(k=>[k.baies,k.cloisons,k.esc,k.sens,k.H,k.rec,k.exi,k.pig,k.hauts,k.sansEsc])])},i),f=createHash("sha1").update(h).digest("hex").slice(0,10);verifier(nom+" : pas un seizième n'a bougé, sauf le béton, qui dépasse de 1 1/8 po, et les linteaux, en haut",f===FIGES[i]&&(await plan()).bat.recul===1.125&&(await plan()).bat.lin===1,f)}
 // Au téléphone, un étage de plus de 40 murs ne montre que les numéros qui ont leur place. Celui du mur choisi est toujours là, et les autres viennent quand on s'approche.
 if(immeuble){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);const numeros=()=>p.evaluate(()=>[...document.querySelectorAll("#plan g.numero[data-cl]")].map(g=>{const r=g.querySelector("rect");return[+g.dataset.cl,+r.getAttribute("x"),+r.getAttribute("y")]})),
   separes_=L=>L.every(([,x,y],i)=>L.every(([,u,v],j)=>i===j||Math.max(Math.abs(x-u),Math.abs(y-v))>=22)),C0=(await plan()).niveaux[0].cloisons,murs=C0.length,A=await numeros(),cache=C0.findIndex((_,k)=>!A.some(q=>q[0]===k));
  verifier(nom+" : ses numéros de murs se lisent, sans se couvrir",A.length>=(grand?12:20)&&A.length<murs&&separes_(A),`${A.length} sur ${murs}`);
  await p.locator("#lettres button",{hasText:new RegExp("^"+(cache+1)+"$")}).tap();await p.waitForTimeout(150);const B=await numeros();verifier(nom+" : le mur choisi montre toujours le sien",B.some(q=>q[0]===cache)&&separes_(B),`mur ${cache+1}`);
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);let C=[];for(let i=0;i<11&&C.length<murs*.98;i++){await p.tap('#z-plan [data-z="+"]');await p.waitForTimeout(80);if(i>4)C=await numeros()}verifier(nom+" : de près, ils reviennent",C.length>=murs*.98,`${C.length} sur ${murs}`);
  // Au plus près, l'écran peut tomber au milieu d'une grande pièce, sans un numéro : ce sont les murs et les noms des pièces qui disent que le bâtiment y est encore.
  {const n=await p.evaluate(()=>{const b=document.querySelector("#plan").getBoundingClientRect();return[...document.querySelectorAll("#plan line.cloison, #plan text.nom, #plan g.numero")].filter(e=>{const r=e.getBoundingClientRect();return r.width+r.height>1&&r.right>b.left&&r.left<b.right&&r.bottom>b.top&&r.top<b.bottom}).length});verifier(nom+" : et le bâtiment est toujours à l'écran",n>=2,`${n} murs, noms ou numéros en vue`)}await p.tap('#z-plan [data-z="0"]')}}
if(seuls.length){await fin();process.exit()}

// ── Et après ──
// Le genre choisi reste choisi : on compare deux garages sans tout redérouler.
await tiroir();await p.locator('#pr-modeles .genres [data-g="5"]').tap();await p.tap('#pr-modeles [data-i="22"]');await p.waitForTimeout(500);await tiroir();verifier("le genre choisi reste choisi",(await cartes()).map(c=>c.nom).join()===M.G[4][1].join());await p.locator('#pr-modeles .genres [data-g="0"]').tap();
// Un modèle se change comme un plan qu'on a dessiné : une cote, et le reste suit.
await p.tap('#pr-modeles [data-i="0"]');await p.waitForTimeout(700);await refermer();
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(600);await p.locator('#plan g[data-mur="0"]').tap();await p.waitForTimeout(250);await cote("44");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);verifier("44 pi au lieu de 40 : tout suit",/^1 232 pi² par niveau/.test(await t("#stat"))&&(await plan()).niveaux[0].cloisons.length===11,await t("#stat"));
// Repris deux fois sans y toucher, il ne se copie pas ; changé, l'autre reste.
await p.tap("#projet");await p.waitForTimeout(200);const noms=await p.locator("#pr-liste b").allTextContents();verifier("un plan par modèle ouvert, au moins",noms.length>=ouverts.length&&new Set(noms).size===noms.length,noms.length+" : "+noms.join());
await fin();
