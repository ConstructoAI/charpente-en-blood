// Les charges concentrées : leur lecture, leurs mots et leurs semelles, sans navigateur ; puis le plan, la liste, la commande et le PDF.
import fs from "node:fs";import {ouvrir} from "./commun.mjs";
await import("../../page/normes.js");await import("../../page/charges.js");const C=globalThis.Charges,N=globalThis.Normes;
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),json=JSON.stringify;
// Deux charges : une colonne du 2e étage jusqu'à sa semelle, puis le côté d'une porte au-dessus d'une fenêtre de sous-sol.
const v=Float32Array.from([0,0,120,90,0,261,1,7,4,2, 0,3,120,90,0,261,2,773,0,2, 0,3,120,90,0,261,5,-1,0,2, 1,0,60,0,3,0,1,0,2,0, 1,3,60,0,3,0,6,768,0,1]),L=C.lire(v,5);
verifier("deux charges, trois et deux étapes",L.length===2&&L[0].etapes.length===3&&L[1].etapes.length===2,json(L));
verifier("la première va au sol, l'autre s'arrête sur une ouverture",C.gravite(L[0])===0&&C.gravite(L[1])===2&&C.bilan(L)==="1 sans appui"&&C.bilan([L[0]])==="1 suivie jusqu’au sol",C.bilan(L));
verifier("blocs : la colonne traverse deux planchers, la porte un seul",C.blocs(L,1).length===1&&C.blocs(L,0).length===2&&C.blocs(L,3).length===0,[1,0,3].map(k=>C.blocs(L,k).length).join());
verifier("au sous-sol, la colonne d'une poutre se voit déjà : il reste sa semelle",C.reperes(L,3).length===2&&C.reperes(L,3)[0].semelle&&C.reperes(L,3)[1].g===2,json(C.reperes(L,3).map(r=>({...r,C:0}))));
const M={chose:(no,k)=>`le mur ${no}`+(Math.floor(no/256)===k?"":" d’ailleurs"),bout:()=>"gauche",ferme:()=>"FM1",ouverture:()=>"gauche de la porte",appui:()=>"du plancher",semelle:()=>"une semelle de 26 × 26 × 12 po",sol:()=>"le béton"};
verifier("le chemin se dit",C.chemin(L[0],M).join(" > ")==="des blocs debout dans le plancher > quatre poteaux serrés dans le mur 7 d’ailleurs > des blocs debout dans le plancher > la colonne du mur 773 d’ailleurs > une semelle de 26 × 26 × 12 po",C.chemin(L[0],M).join(" > "));
verifier("les plus graves d'abord, les pareilles ensemble",(l=>l[0].g===2&&l[1].n===2)(C.dire([L[0],{...L[0],no:5},L[1]],M)));
// Semelles : 0,4 m² pour un plancher et des poteaux aux 3 m ; 0,75 m² pour deux (9.15.3.4.).
const trois=3000/25.4,q=C.semelle({planchers:1,ecart:trois,solives:168}),d=C.semelle({planchers:2,ecart:trois,solives:168});
verifier("26 po de côté sous un plancher, 36 sous deux",q.c===26&&d.c===36&&q.c*q.c*.00064516>=.4&&d.c*d.c*.00064516>=.75,json([q,d]));
verifier("l'épaisseur couvre ce qui dépasse de la colonne",q.ep>=(q.c-3)/2&&d.ep>=(d.c-3)/2&&q.ep%2===0,json([q,d]));
verifier("hors du tableau : à calculer",C.semelle({planchers:4,ecart:trois})===null&&C.semelle({planchers:1,ecart:trois,solives:200})===null&&C.semelle({planchers:1,ecart:0})===null);
verifier("l'écart le plus grand des deux côtés",C.ecartAux(96,[0,96,220])===124&&C.ecartAux(0,[0,96])===96&&C.ecartAux(5,[5])===0);

const {p,cote,fin}=await ouvrir({port:8362,w:390,h:844}),t=async s=>(await p.textContent(s)).replace(/\u00a0/g," "),li=async s=>(await p.locator(s+" li").allTextContents()).map(t=>t.replace(/\u00a0/g," "));p.on("pageerror",e=>console.log("ERREUR",e.message));
const c=await p.context().newCDPSession(p),ou=async(a,o)=>{const b=await p.locator("#plan .sol").boundingBox();return[b.x+a*b.width,b.y+o*b.height]},
 tracer=async(a,b)=>{const Q=(x,y)=>[{x,y,id:1}],n=14;await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:Q(...a)});for(let i=1;i<=n;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:Q(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)});await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.waitForTimeout(700)},
 vue=async(k,m)=>{await p.evaluate(()=>scrollTo(0,0));await p.tap(`#n-plan [data-n="${k}"]`);await p.waitForSelector(`#n-plan [data-n="${k}"][aria-pressed=true]`);await p.waitForTimeout(200);await p.tap(`#outils [data-vue="${m}"]`);await p.waitForSelector(`#outils [data-vue="${m}"][aria-pressed=true]`);await p.waitForTimeout(300)},
 reperes=()=>p.evaluate(()=>[...document.querySelectorAll("#plan .charge")].map(g=>{const b=g.querySelector(".prise_").getBoundingClientRect();return{x:b.x+13,y:b.y+13,grave:g.classList.contains("grave"),pied:!!g.querySelector(".pied"),nom:g.getAttribute("aria-label")}}));
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
verifier("une maison sur dalle n'a que les côtés de ses grandes ouvertures",!await p.isVisible("#charges")||(await li("#charges-liste")).every(l=>/^Côté/.test(l)),(await li("#charges-liste")).join(" / "));
await p.tap('#b-ss [data-x="1"]');await p.waitForTimeout(500);if(await p.isVisible("#avis"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{});
let l=await li("#charges-liste");verifier("la poutre du sous-sol : deux bouts dans le béton, des colonnes sur semelles",l.filter(l=>/^Bout de la poutre d’appui.*mur de béton/.test(l)).length===2&&l.some(l=>/^Colonne de la poutre d’appui du plancher du rez-de-chaussée, \d fois : une semelle de \d+ × \d+ × \d+ po\.$/.test(l)),l.join(" / "));
verifier("tout va au sol",/suivies jusqu’au sol$/.test(await t("#charges-titre")),await t("#charges-titre"));
await vue(3,"cloisons");let R=await reperes();const pieds=R.filter(r=>r.pied).length;verifier("au sous-sol, chaque colonne a sa semelle",pieds>=3&&!R.some(r=>r.grave),json(R));
const A=await t("#q-achat");verifier("les semelles sont dans la commande, avec leur béton",new RegExp(`Semelle de colonne, \\d+ × \\d+ × \\d+ po.*?${pieds}`).test(A)&&/Béton des semelles de colonne/.test(A)&&/Semelle des murs/.test(A),A.slice(A.indexOf("Béton du"),A.indexOf("Béton du")+500));
await p.screenshot({path:"charges-1.png"});await p.touchscreen.tap(R.find(r=>r.pied).x,R.find(r=>r.pied).y);await p.waitForTimeout(400);verifier("toucher un repère dit ce que c'est",/^Colonne de la poutre d’appui.* : une semelle de \d+/.test(await t("#stat")),await t("#stat"));
// Un étage de plus, porté par une poutre du rez-de-chaussée : rien dessous, au sous-sol.
await p.evaluate(()=>scrollTo(0,0));await p.tap('#b-n [data-x="2"]');await p.waitForTimeout(500);if(await p.isVisible("#avis"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{});
await vue(0,"cloisons");await tracer(await ou(.03,.3),await ou(.97,.3));await p.locator("#lettres button",{hasText:/^1$/}).first().tap();await p.waitForTimeout(200);await p.tap('#cl-role [data-x="2"]');await p.waitForTimeout(500);
l=await li("#charges-liste");verifier("les colonnes de la poutre n'ont rien dessous",l.some(l=>/^Colonne de la poutre 1 du rez-de-chaussée, \d fois : rien dessous ; il faut un mur porteur, une poutre ou un poteau\.$/.test(l)),l.join(" / "));
verifier("et le Code le dit aussi",(await li("#code-liste")).some(l=>/^Colonne de la poutre 1.*rien dessous/.test(l))&&/à corriger/.test(await t("#code-titre")),await t("#code-titre"));
await vue(3,"cloisons");R=await reperes();verifier("elles sont en rouge au sous-sol",R.filter(r=>r.grave&&/^Colonne de la poutre 1/.test(r.nom)).length>=3,json(R));
const g=R.find(r=>r.grave&&/^Colonne de la poutre 1/.test(r.nom));await p.touchscreen.tap(g.x,g.y);await p.waitForTimeout(400);verifier("toucher l'une d'elles l'explique",/^Colonne de la poutre 1 du rez-de-chaussée : rien dessous/.test(await t("#stat")),await t("#stat"));await p.screenshot({path:"charges-2.png"});
// Un mur porteur au sous-sol, à l'aplomb : les colonnes y descendent, avec des blocs dans le plancher et des poteaux dans le mur.
const ligne=await p.evaluate(()=>{const s=document.querySelector("#plan .sol").getBoundingClientRect(),b=[...document.querySelectorAll("#plan .charge.grave")].map(g=>g.querySelector(".prise_").getBoundingClientRect()).filter(r=>r.x+13>s.x+20&&r.x+13<s.right-20)[0];return(b.y+13-s.y)/s.height});
await tracer(await ou(.03,ligne),await ou(.97,ligne));await p.locator("#lettres button",{hasText:/^1$/}).first().tap();await p.waitForTimeout(200);await p.tap('#cl-role [data-x="1"]');await p.waitForTimeout(500);
l=await li("#charges-liste");verifier("un mur porteur dessous les reçoit",l.some(l=>/^Colonne de la poutre 1 du rez-de-chaussée.* : des blocs debout dans le plancher, puis .*poteaux serrés dans le mur porteur 1 du sous-sol, puis la semelle du mur\.$/.test(l))&&!l.some(l=>/^Colonne de la poutre 1.*rien dessous/.test(l)),l.join(" / "));
await vue(0,"poutrelles");R=await reperes();verifier("les blocs se voient sur le plan des poutrelles",R.filter(r=>/^Colonne de la poutre 1/.test(r.nom)).length>=3,json(R));await p.screenshot({path:"charges-3.png"});
verifier("et se commandent",/blocs debout sous les charges concentrées/.test(await t("#q-achat")));
for(const w of[320,360,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))}await p.setViewportSize({width:390,height:844});
await p.evaluate(()=>document.querySelector("#f-pdf").click());await p.waitForTimeout(3000);const f=await p.evaluate(()=>window.__fichiers.at(-1)?.b);verifier("les fiches se font",!!f);if(f)fs.writeFileSync("charges.pdf",Buffer.from(f,"base64"));
await fin();
