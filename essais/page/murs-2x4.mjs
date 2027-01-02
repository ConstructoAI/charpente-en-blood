// Le réglage « Murs extérieurs : 2 × 6 / 2 × 4 » : un garage compté à la main, les points du Code, le plan enregistré, le lien, les fiches, le classeur et
// le DXF. Un plan d'avant ce réglage reste en 2 × 6.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),pres=(a,b,t=.6)=>Math.abs(a-b)<=t;
const {p,fin}=await ouvrir({port:8640,w:390,h:844,avant:`{const q=sessionStorage.getItem("essai");if(q){localStorage.clear();localStorage.setItem("charpente-2",q);sessionStorage.removeItem("essai")}}`});
const rect=(l,h)=>({d:[0,1,2,3],l0:[l,h,l,h],v:[l,h,l,h]}),niveaux=(...l)=>[0,1,2,3].map(k=>({baies:null,cloisons:null,esc:null,sens:null,H:8,...(l[k]||{})}));
const poser=async(forme,niv,bat={},plus={})=>{await p.evaluate(q=>sessionStorage.setItem("essai",q),JSON.stringify({forme,niveaux:niv,bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,...bat},sol:{t:0,prof:11.875,ep:16,portee:20},E:16,S:6,...plus}));await p.reload();await p.waitForTimeout(900)};
const rangs=async s=>(await p.locator(s+" tr").evaluateAll(t=>t.map(r=>[...r.children].map(c=>c.textContent)))).map(r=>r.map(plat)),nombre=t=>parseFloat(t.replace(/ /g,"").replace(",",".")),
 piece=(T,n)=>(T.find(r=>r[0].startsWith(n))||[]).slice(1).map(nombre),article=(C,n)=>C.find(r=>r[0].startsWith(n)),code=async()=>(await p.locator("#code-liste li").allTextContents()).map(plat),mur=()=>p.textContent('#b-murs [aria-pressed=true]'),
 enregistre=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2")).bat.murs),mettre=async e=>{await p.tap(`#b-murs [data-x="${e}"]`);await p.waitForTimeout(250)};
// Un fichier à la fois : ce que la page remet, en octets.
const fichier=async b=>{await p.evaluate(()=>{window.__fichiers.length=0});await p.evaluate(b=>document.querySelector(b).click(),b);for(let i=0;i<100&&!await p.evaluate(()=>window.__fichiers.length);i++)await p.waitForTimeout(100);const f=await p.evaluate(()=>window.__fichiers[0]);return Buffer.from(f.b,"base64")};
const pdf=o=>[...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n").replace(/\u00a0/g," ").replace(/\u00d7/g,"×");

// ── Un garage de 24 pi sur 24 : une porte de 39 po, une porte de garage de 111 po, une fenêtre de 36 po ── Le plan ne dit rien de ses murs : ils sont en 2 × 6.
const garage=[rect(288,288),niveaux({baies:[{m:0,a:33,l:39,bas:0},{m:0,a:120,l:111,bas:0,t:"garage"},{m:1,a:126,l:36,bas:44}]}),{chauffe:0},{pig:[1,0,1,0]}];
await poser(...garage);verifier("un plan d'avant ce réglage reste en 2 × 6",await mur()==="2 × 6",await mur());
// À la main. Lisse : le tour, moins quatre épaisseurs de mur et moins les deux portes. Sablière : deux fois le tour, moins quatre épaisseurs. Poteaux : 80 sans
// ouverture ; la porte en retire 3 et en ajoute 2, celle du garage 7 et 2, la fenêtre 3 et 2 : il en reste 73. Un pied de 2 × 4 fait 2/3 de pied-planche.
const alamain=ep=>{const pmp=ep===3.5?2/3:1,lisse=(1152-4*ep-39-111)/12,sab=2*(1152-4*ep)/12,pot=73*92.625/12;return{lisse:[lisse,lisse*pmp],sab:[sab,sab*pmp],pot:[73,pot,pot*pmp]}};
const compter=async(ep,nom)=>{const T=await rangs("#q-corps"),C=await rangs("#q-achat"),v=alamain(ep),l=piece(T,"Lisse basse"),s=piece(T,"Sablière double"),q=piece(T,"Poteaux");
 verifier(`${nom} : titre du tableau`,T[0][0]===`Murs du contour, en ${nom}`,T[0][0]);verifier(`${nom} : lisse, sablière et poteaux comme à la main`,pres(l[1],v.lisse[0])&&pres(l[2],v.lisse[1])&&pres(s[1],v.sab[0])&&pres(s[2],v.sab[1])&&q[0]===v.pot[0]&&pres(q[1],v.pot[1])&&pres(q[2],v.pot[2]),JSON.stringify([l,s,q,v]));
 verifier(`${nom} : six huisseries, trois petits poteaux, quatre plis de 2 × 10`,piece(T,"Poteaux de huisserie")[0]===6&&piece(T,"Petits poteaux")[0]===3&&piece(T,"Linteaux")[0]===4);
 const i=C.findIndex(r=>r[0]==="Murs du contour"),j=C.findIndex((r,n)=>n>i&&r.length===1),L=C.slice(i+1,j).map(r=>r[0]);verifier(`${nom} : la commande des murs`,nombre(article(C,`${nom} précoupé, 92 5/8 po`)?.[1]||"")===73&&!L.some(n=>n.startsWith(nom==="2 × 4"?"2 × 6":"2 × 4")),L.join(" | "));return{T,C}};
const six=await compter(5.5,"2 × 6");verifier("2 × 6 : pas un mot des fourrures",!article(six.C,"Fourrures de 1/2 po"));
await mettre(3.5);verifier("le réglage est pris et enregistré",await mur()==="2 × 4"&&await enregistre()===3.5,String(await enregistre()));
const quatre=await compter(3.5,"2 × 4");verifier("2 × 4 : les fourrures des linteaux sont dites",/à confirmer/.test(article(quatre.C,"Fourrures de 1/2 po")?.join(" ")||""));
// Le reste ne bouge pas : toit, panneaux, revêtement, dalle.
const meme=(n)=>JSON.stringify(article(six.C,n))===JSON.stringify(article(quatre.C,n));verifier("toit, panneaux, dalle et revêtement ne changent pas",["Ferme F1","Ferme de pignon","Panneau mural","Panneau de toit","Béton de la dalle","Revêtement extérieur","Pare-air","Porte de garage"].every(meme));
verifier("garage non chauffé : rien à dire des 2 × 4",!(await code()).some(t=>/2 × 4/.test(t)),(await code()).join(" | "));
await p.evaluate(()=>{document.querySelector("#b-murs").scrollIntoView({block:"end"});scrollBy(0,120)});await p.screenshot({path:"murs-2x4-reglage.png"});
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await p.setViewportSize({width:390,height:844});

// ── Les documents ──
{const t=pdf(await fichier("#f-pdf"));verifier("les fiches : les murs en 2 × 4, et aucun poteau de 2 × 6",/en 2 × 4, poteaux aux 16 po/.test(t)&&/Poteau 2 × 4/.test(t)&&/Sablière 2 × 4/.test(t)&&!/(Poteau|Lisse basse|Sablière|huisserie|fenêtre|poteau) 2 × 6|en 2 × 6/.test(t),t.match(/.{0,40}2 × 6.{0,40}/)?.[0]);
 const x=(await fichier("#c-excel")).toString("utf8").replace(/\u00a0/g," ");verifier("le classeur : du 2 × 4 précoupé, pas de 2 × 6",x.includes("2 × 4 précoupé, 92 5/8 po")&&x.includes("Poteau 2 × 4")&&!/2 × 6 précoupé|(Poteau|Lisse basse|Sablière) 2 × 6/.test(x));
 const L=(await fichier("#c-dxf")).toString("latin1").split(/\r\n/),V=[];for(let i=0;i+1<L.length;i+=2)if(+L[i]===0)V.push({type:L[i+1]});else if(V.length)V.at(-1)[+L[i]]=L[i+1];
 const Y=[...new Set(V.filter(e=>e.type==="LINE"&&e[8]==="RDC-MURS"&&Math.abs(e[20]-e[21])<.01&&Math.abs(e[10]-e[11])>30).map(e=>Math.round(e[20]*100)/100))].sort((a,b)=>a-b);verifier("le DXF : des murs de 3 1/2 po",Y.length===4&&pres(Y[1]-Y[0],3.5,.02)&&pres(Y[3]-Y[2],3.5,.02),Y.join())}

// ── Chauffé : 3 1/2 po d'isolant ne suffisent pas à un logement ──
await p.tap('#b-chauffe [data-x="1"]');await p.waitForTimeout(250);{const C=await rangs("#q-achat"),Q=await code(),gypse=((1152-8*3.5)*97.125-39*84.875-111*84.875-36*40.875)/144;
 verifier("l'isolant est celui d'un 2 × 4, avec un isolant continu à confirmer",!!article(C,"Isolant des murs, 2 × 4")&&/à confirmer/.test(article(C,"Isolant continu des murs extérieurs")?.[0]||""),C.map(r=>r[0]).filter(t=>/Isolant/.test(t)).join(" | "));
 verifier("le gypse suit les murs plus minces",pres(nombre(article(C,"Gypse des murs du contour")[1]),gypse,1.5),article(C,"Gypse des murs du contour")[1]+" "+gypse.toFixed(1));verifier("le Code le dit, et dit qui en est exempt",Q.some(t=>/bâtiment chauffé : une natte de 3 1\/2 po donne R-12 ou R-14/.test(t)&&/exempts/.test(t)&&/9\.36\.2\.6/.test(t)),Q.join(" | "));
 // Les formules sont écrites pour des 2 × 6 : le bois change de nom, le compte reste, et la ligne le dit.
 const formules=async()=>{await p.tap('#q-liste [data-x="formules"]');await p.waitForTimeout(250);const F=await rangs("#q-achat");await p.tap('#q-liste [data-x="plan"]');await p.waitForTimeout(150);return F},F=await formules(),pot=F.filter(r=>/^2 × 4 × 93 1\/4 po \(poteau/.test(r[0]));await mettre(5.5);const G=await formules(),pot6=G.filter(r=>/^2 × 6 × 93 1\/4 po \(poteau/.test(r[0]));await mettre(3.5);
 verifier("formules : même compte, en 2 × 4, à confirmer",pot.length===1&&pot6.length===1&&/formule écrite pour des murs en 2 × 6, à confirmer/.test(pot[0][0])&&!/à confirmer/.test(pot6[0][0])&&pot[0].at(-1)===pot6[0].at(-1),JSON.stringify([pot,pot6]));
 verifier("formules : la laine aussi est à confirmer",F.some(r=>/^Laine.*formule écrite pour des murs en 2 × 6/.test(r[0]))&&!G.some(r=>/formule écrite pour/.test(r[0])))}

// ── Le plan se rouvre, se partage, s'annule ──
await p.reload();await p.waitForTimeout(900);verifier("rouvert : toujours en 2 × 4",await mur()==="2 × 4"&&piece(await rangs("#q-corps"),"Poteaux")[0]===73);
const lien=murs=>p.evaluate(async murs=>{const q=JSON.parse(localStorage.getItem("charpente-2"));return"plan="+await Partage.emballer({nom:"Envoi "+murs,plan:{...q,bat:{...q.bat,murs}}})},murs),ouvrirLien=async l=>{await p.evaluate(l=>{location.hash=l},l);await p.waitForFunction(()=>!location.hash,null,{timeout:15000});await p.waitForTimeout(400)};
const bon=await lien(3.5),absurde=await lien(4.25);await mettre(5.5);await ouvrirLien(bon);verifier("reçu par un lien : en 2 × 4",await mur()==="2 × 4"&&plat(await p.textContent("#p-nom")).startsWith("Envoi 3.5"),await mur());await ouvrirLien(absurde);verifier("une épaisseur absurde redevient 5 1/2 po",await mur()==="2 × 6"&&await enregistre()===5.5,String(await enregistre()));
await mettre(3.5);await p.evaluate(()=>scrollTo(0,0));if(await p.isVisible("#avis .fermer"))await p.tap("#avis .fermer",{timeout:3000}).catch(()=>{});await p.tap('#z-retour [data-r="-1"]');await p.waitForTimeout(200);verifier("le changement s'annule",await mur()==="2 × 6",await mur());

// ── Ce que des 2 × 4 ne peuvent pas porter ──
await poser(rect(432,336),niveaux(null,{rec:[2,0,0,0]}),{n:2,murs:3.5},{E:24,sol:{t:1,prof:11.875,ep:16,portee:16}});let Q=await code();
verifier("sous un étage, des 2 × 4 aux 24 po sont trop espacés",Q.some(t=>/rez-de-chaussée : sous un étage, les poteaux de 2 × 4 vont aux 16 po au plus.*passez en 2 × 6/.test(t)&&/9\.23\.10\.1/.test(t)),Q.join(" | "));
verifier("un étage en retrait de 2 po ne laisse que 5/16 po aux poutrelles",Q.some(t=>/Mur A du 2e étage, en retrait de 2 po : sur le mur en 2 × 4 du dessous, il reste 5\/16 po aux poutrelles/.test(t)&&/9\.23\.9\.1/.test(t)),Q.join(" | "));
await mettre(5.5);Q=await code();verifier("en 2 × 6, ni l'un ni l'autre, comme avant",!Q.some(t=>/2 × 4|en retrait de/.test(t)),Q.join(" | "));
await poser(rect(432,336),niveaux(),{n:3,murs:3.5},{E:24});Q=await code();verifier("sous deux étages, aux 24 po, le 2 × 6 ne suffirait pas non plus",Q.some(t=>/rez-de-chaussée : sous deux étages, les poteaux de 2 × 4 vont aux 12 po.* Rapprochez-les\. /.test(t)),Q.join(" | "));await p.tap('#E [data-x="12"]');await p.waitForTimeout(200);verifier("aux 12 po, c'est réglé",!(await code()).some(t=>/vont aux/.test(t)));
await fin();
