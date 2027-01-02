// Plusieurs escaliers par étage : en ajouter, choisir celui qu'on règle, le glisser, le retirer, annuler ; puis tout ce qui en dépend : le plan enregistré et
// rouvert, le lien, les fiches, la commande, l'Excel, le DXF, la visite, et les largeurs de téléphone.  PARTIE=134 n'en refait que trois des quatre parties.
import {ouvrir,FAUX} from "./commun.mjs";import {faireParler,releve} from "./lecture.mjs";
const partie=n=>(process.env.PARTIE||"1234").includes(n);let faux=0,justes=0;const verifier=(quoi,ok,d="")=>{if(ok)justes++;else faux++;if(!ok)console.log("ERREUR",quoi,"|",typeof d==="string"?d:JSON.stringify(d))},net=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const LX=72,LY=40,esc=(x,y,sens=0,o)=>({sens,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0,p:[x/LX,y/LY],x:null,y:null,...o}),niv=o=>({baies:null,cloisons:null,esc:null,sens:null,H:8,...o}),
 plan=(l,bat={})=>({forme:{d:[0,1,2,3],l0:[LX*12,LY*12,LX*12,LY*12],v:[LX*12,LY*12,LX*12,LY*12]},bat:{n:3,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,murs:5.5,usine:0,...bat},sol:{t:1,prof:11.875,ep:16,portee:20,conduit:24},niveaux:[0,1,2,3].map(k=>niv(l[k]))}),
 adresse=(q,nom="Essai")=>"/#plan=j"+Buffer.from(JSON.stringify({nom,de:"essai",maj:5,plan:q})).toString("base64url");
// Un seul navigateur pour tout l'essai ; chaque plan s'ouvre dans un appareil vierge.
const base=await ouvrir({port:9300,w:1280,h:900,dpr:1}),lieu="http://localhost:"+(9300+ +(process.env.DECALE||0));await base.p.close();
const ouvre=async(q,{w=1280,h=900,dpr=1,theme="light",avant,url="/"}={})=>{const m=w<900,c=await base.b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,colorScheme:theme,hasTouch:m,isMobile:m,timezoneId:"America/Toronto",locale:"fr-CA"});
 await c.addInitScript(FAUX);await c.addInitScript(()=>{if(!localStorage.getItem("charpente-entreprise"))localStorage.setItem("charpente-entreprise",'{"images":"0"}')});if(avant)await c.addInitScript(avant);await faireParler(c);
 const p=await c.newPage(),fin=()=>c.close();p.on("pageerror",e=>verifier("aucune erreur de la page",false,e.stack));p.on("crash",()=>{console.log("ERREUR le navigateur a manqué de mémoire");process.exit(1)});await p.goto(lieu+(q?adresse(q):url));await p.waitForTimeout(900);
 const lus=()=>releve(p),garde=async()=>{await p.waitForTimeout(450);return p.evaluate(()=>{const q=JSON.parse(localStorage.getItem("charpente-projets"));return JSON.stringify(q.P[q.courant].plan.niveaux.map(n=>({esc:n.esc,...(n.escs?{escs:n.escs}:{})})))})};
 const t=async s=>net(await p.textContent(s)),niveau=async k=>{await p.click(`#n-plan [data-n="${k}"]`);await p.waitForTimeout(150)},voir=async()=>{await p.click('[data-vue="escalier"]');await p.waitForTimeout(150)},fermer=async()=>{if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer",{timeout:3000}).catch(()=>{})};
 await fermer();return{p,c,fin,lus,garde,t,niveau,voir,fermer}};
// Une image à regarder ensuite : sur un poste chargé, elle peut manquer sans que l'essai échoue.
const photo=(p,path)=>p.screenshot({path}).catch(()=>console.log("image manquée :",path));
const t_=async p=>net(await p.textContent("#c-etat"));
const combien=N=>N.map(n=>n.escs.length).join(),places=n=>n.escs.map(e=>[e.volees[0].o.map(Math.round).join("/"),e.volees.length].join(":"));

// ── Un seul escalier : rien ne change dans ce que la page garde ni dans ce qu'elle montre. ──
if(partie(1)){const{p,fin,lus,garde,voir}=await ouvre(plan({0:{esc:esc(36,20)},1:{esc:esc(36,20)}}));await voir();
 verifier("seul, il n'a ni numéro ni rangée de choix",!await p.isVisible("#l-lequel")&&!/\d/.test((await p.textContent("#x-titre")).split(",")[0])&&!await p.locator("#plan .escalier .no").count());
 verifier("seul, le plan ne garde pas de liste",!/escs/.test(await garde()),await garde());
 // ── En ajouter un : il se place loin du premier, sans rien gêner, et se répète à l'étage. ──
 await p.click("#x-plus");await p.waitForTimeout(500);let N=await lus();verifier("ajouté au rez-de-chaussée et à l'étage, au même endroit",combien(N)==="2,2,0"&&places(N[0])[1]===places(N[1])[1],N.map(places));
 verifier("l'avis le dit",/Escalier 2 ajouté au rez-de-chaussée et, au même endroit, au 2e étage/.test(net(await p.textContent("#avis"))),net(await p.textContent("#avis")));
 verifier("rien ne le gêne",N.every(n=>n.escs.every(e=>!e.defauts.length)),N.map(n=>n.escs.map(e=>e.defauts)));{const[a,b]=N[0].escs.map(e=>e.corps[0]);verifier("les deux sont loin l'un de l'autre",Math.hypot((a.x0+a.x1-b.x0-b.x1)/2,(a.y0+a.y1-b.y0-b.y1)/2)>240,[a,b])}
 verifier("chaque étage reçoit deux trémies",N[1].venus.length===2&&N[2].venus.length===2&&!N[0].venus.length);
 // ── Choisir, par le numéro ou sur le plan ; régler l'un laisse l'autre. ──
 verifier("le nouveau est choisi",await p.getAttribute('#x-lequel [data-x="1"]',"aria-pressed")==="true"&&/Escalier 2/.test(await p.textContent("#x-titre")));await p.click('#x-lequel [data-x="0"]');verifier("choisi par son numéro",/Escalier 1,/.test(await p.textContent("#x-titre")));
 const avant=await lus();{const b=await p.locator('#plan [data-esc="1"] .corps').first().boundingBox();await p.mouse.click(b.x+b.width*.7,b.y+b.height/2)}await p.waitForTimeout(150);verifier("choisi en le touchant sur le plan",/Escalier 2,/.test(await p.textContent("#x-titre")));await p.click('#x-forme [data-x="2"]');await p.waitForTimeout(400);N=await lus();
 verifier("sa forme change, à lui seul",N[0].escs[1].volees.length===2&&N[1].escs[1].volees.length===1&&places(N[0])[0]===places(avant[0])[0],N.map(places));
 // ── Le glisser. ──
 const b=await p.locator('#plan [data-esc="1"] .corps').first().boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(x-i*9,y-i*5);await p.mouse.up();await p.waitForTimeout(500);const G=await lus();
 verifier("glissé, lui seul bouge",places(G[0])[1]!==places(N[0])[1]&&places(G[0])[0]===places(N[0])[0]&&places(G[1]).join()===places(N[1]).join(),[N,G].map(l=>l.map(places)));
 // ── Annuler et rétablir, puis retirer. ──
 const annuler=async touche=>{await p.keyboard.press(touche);await p.waitForTimeout(500)};await annuler("Control+z");verifier("annuler le ramène",places((await lus())[0]).join()===places(N[0]).join());await annuler("Control+y");verifier("rétablir le remet",places((await lus())[0]).join()===places(G[0]).join());
 await p.click('#x-lequel [data-x="0"]');await p.click("#x-retirer");await p.waitForTimeout(500);N=await lus();verifier("le premier retiré, le deuxième prend son rang",combien(N)==="1,2,0"&&places(N[0])[0]===places(G[0])[1],N.map(places));
 verifier("l'avis offre de retirer toute la cage",/Retirer partout/.test(await p.textContent("#avis")),net(await p.textContent("#avis")));await p.click("#avis .bouton.plein");await p.waitForTimeout(500);N=await lus();verifier("retirée partout",combien(N)==="1,1,0",combien(N));
 await annuler("Control+z");await annuler("Control+z");verifier("deux fois annuler, tout est revenu",combien(await lus())==="2,2,0",combien(await lus()));
 // ── Au plus six ; un numéro de trop se tait. ──
 for(let i=0;i<5&&await p.isEnabled("#x-plus");i++){await p.click("#x-plus");await p.waitForTimeout(350)}N=await lus();verifier("six au plus",combien(N)==="6,6,0"&&await p.isDisabled("#x-plus"),combien(N));verifier("les quatre derniers tiennent sans se gêner",N[0].escs.every((e,i)=>i===1||!e.defauts.length),N[0].escs.map(e=>e.defauts));
 // ── Rouvrir. ──
 const g=await garde();await p.reload();await p.waitForTimeout(1000);verifier("rouvert pareil",await garde()===g&&combien(await lus())==="6,6,0");await fin()}

// ── Ce qui gêne se dit. ──
if(partie(2)){const{p,fin,lus}=await ouvre(plan({0:{esc:esc(20,20),escs:[esc(20,20.4),esc(50,20),esc(50,23.2)]},1:{esc:esc(36,8)}})),N=await lus(),d=N[0].escs.map(e=>e.defauts.join(" "));
 verifier("l'un dans l'autre",/traverse l’escalier 2/.test(d[0])&&/traverse l’escalier 1/.test(d[1]),d);verifier("deux trémies trop proches",/trop près de celle de l’escalier 4/.test(d[2])&&/7 po/.test(d[2]),d);
 verifier("la commande le répète, numéro compris",/Escalier 3 du rez-de-chaussée à corriger/.test(net(await p.textContent("#q-etat"))),net(await p.textContent("#q-etat")));
 // Un escalier de l'étage part au-dessus du vide d'un autre, venu du dessous.
 await fin();const r=await ouvre(plan({0:{esc:esc(20,10),escs:[esc(50,30)]},1:{esc:esc(20,10),escs:[esc(18,10.2,1)]}})),e=(await r.lus())[1].escs[1].defauts.join(" ");verifier("il part au-dessus d'un vide",/au-dessus du vide de l’escalier 1 du rez-de-chaussée/.test(e),e);await r.fin()}

// ── Tout suit : fiches, commande, Excel, DXF, visite, lien. ──
if(partie(3)){const un=plan({3:{esc:esc(10,20)},0:{esc:esc(10,20)},1:{esc:esc(10,20)}},{ss:1}),deux=plan({3:{esc:esc(10,20),escs:[esc(62,20,2)]},0:{esc:esc(10,20),escs:[esc(62,20,2)]},1:{esc:esc(10,20),escs:[esc(62,20,2)]}},{ss:1});
 const espion=()=>{let V;Object.defineProperty(window,"Visite",{configurable:true,get:()=>V,set:v=>{V={...v,monde:(...a)=>window.__M=v.monde(...a)}}})};
 const lire=async q=>{const r=await ouvre(q,{avant:espion}),{p}=r,lignes=async s=>(await p.locator(s).allTextContents()).map(net);
  const pdf=await p.evaluate(async()=>{const{texte}=Pdf.prototype,T=[];Pdf.prototype.texte=function(x,y,t,o){T.push([String(t).replace(/\u00a0/g," "),o?.t||10]);return texte.call(this,x,y,t,o)};document.querySelector("#f-pdf").click();for(let i=0;i<300&&!window.__fichiers.length;i++)await new Promise(r=>setTimeout(r,50));Pdf.prototype.texte=texte;return T});
  await p.click("#c-dxf");await p.waitForTimeout(500);const dxf=await p.evaluate(()=>{const f=window.__fichiers.at(-1);return[f.filename,atob(f.b)]});
  const achat=await lignes("#q-achat tr"),defauts=(await r.lus()).flatMap(n=>n.escs.flatMap(e=>e.defauts));return{...r,pdf,dxf,achat,defauts}};
 const A=await lire(un),pages=L=>L.filter(([,t])=>t>=20).map(([t])=>t),escDe=L=>{const i=L.findIndex(t=>/^Escaliers?$/.test(t)||/^Escaliers?[A-Z ]/.test(t));return L.slice(i+1,i+4)},B0=A.pdf.map(q=>q[0]).join("\n"),dessins=q=>q.split(/\r\n/).filter((t,i,L)=>/ESCALIER$/.test(t)&&L[i-1].trim()==="8").length;
 const a={pages:pages(A.pdf),achat:A.achat,dxf:dessins(A.dxf[1])};await A.fin();const B=await lire(deux),{p}=B,T=B.pdf.map(q=>q[0]).join("\n"),b=pages(B.pdf);
 verifier("rien à corriger",!B.defauts.length,B.defauts);
 verifier("fiches : une page pour deux escaliers pareils",["sous-sol au rez-de-chaussée","rez-de-chaussée au 2e étage","2e étage au 3e étage"].every(t=>b.includes("Escaliers 1 et 2 du "+t)&&a.pages.includes("Escalier du "+t)),b.filter(t=>/scalier/.test(t)));verifier("aucune page de plus",b.length===a.pages.length,[a.pages.length,b.length]);
 verifier("implantation : chaque trémie et chaque escalier, par son numéro",["Trémie de l’escalier 1 du rez-de-chaussée :","Trémie de l’escalier 2 du rez-de-chaussée :","Escalier 1 vers le 2e étage :","Escalier 2 vers le 2e étage :"].every(t=>T.includes(t)),T.split("\n").filter(t=>/Trémie|vers le/.test(t)));verifier("seul, l'implantation garde ses mots",/Trémie de l’escalier du rez-de-chaussée :/.test(B0)&&/Escalier vers le 2e étage :/.test(B0));
 const nombre=(L,t)=>{const l=L.find(l=>t.test(l));return l&&+(l.match(/(\d+)\D*$/)||[])[1]};verifier("la commande double ses contremarches",nombre(B.achat,/^Contremarche/)>=1.8*nombre(a.achat,/^Contremarche/),[a,B].map(o=>o.achat.filter(l=>/remarche|limon/i.test(l))));
 verifier("DXF : deux escaliers par niveau",dessins(B.dxf[1])===2*a.dxf,[a.dxf,dessins(B.dxf[1])]);
 // L'Excel et le lien.
 const n0=await p.evaluate(()=>window.__fichiers.length);await p.click("#c-excel");await p.waitForTimeout(700);const x=await p.evaluate(()=>window.__fichiers.at(-1).filename);verifier("l'Excel se fait",/\.xlsx$/.test(x)&&await p.evaluate(()=>window.__fichiers.length)===n0+1,x);
 // Le plan de coupe du bois et celui des panneaux ne sortent que si leur compte égale la commande.
 verifier("le plan de coupe suit la commande, dans le classeur",!/n’y est pas/.test(await t_(p)),await t_(p));await p.click("#c-decoupe");await p.waitForFunction(n=>window.__fichiers.length>n,n0+1,{timeout:60000}).catch(()=>{});await p.waitForTimeout(300);
 {const f=await p.evaluate(()=>window.__fichiers.at(-1).filename);verifier("le plan de coupe se fait, panneaux compris",/coupe.*\.pdf$/i.test(f)&&!/n’y est pas/.test(await t_(p)),[f,await t_(p)])}
 const g=await B.garde(),lien=await p.evaluate(async q=>Partage.lien({nom:"Essai",de:"autre",maj:9,plan:q}),{...deux,niveaux:JSON.parse(g).map((n,k)=>({...deux.niveaux[k],...n}))});{const r=await ouvre(null,{url:"/"+lien.slice(lien.indexOf("#"))}),h=await r.garde();verifier("le lien porte tous les escaliers",h===g&&combien(await r.lus())==="2,2,2,0",[g,h]);await r.fin()}
 // La visite : deux escaliers à monter, deux vides à ne pas franchir. Les numéros des poutrelles jumelées suivent.
 await p.click('[data-o="maison"]');await p.waitForTimeout(1500);await p.click('#vues [data-v="1"]');await p.waitForFunction(()=>window.__M,null,{timeout:30000}).catch(()=>{});
 const V=await p.evaluate(()=>window.__M&&[0,1,2].map(k=>{const N=window.__M.niv[k];return[N.escs.length,N.venus.length,N.blocs.filter(b=>b.trou).length]}));verifier("la visite connaît chaque escalier et chaque vide",JSON.stringify(V)===JSON.stringify([[2,2,2],[2,2,2],[0,2,2]]),V);
 if(V){const s=await p.evaluate(()=>{const V=Visite,M=window.__M;return M.niv[0].escs.map(E=>{const v=E.volees[0],m=[v.o[0]+v.e[0]*E.large/2-v.u[0]*26,v.o[1]+v.e[1]*E.large/2-v.u[1]*26],s=V.marcher(M,V.poser(M,0,...m),v.u[0]*190,v.u[1]*190);return[s.k,Math.round(V.pieds(M,s)-M.niv[1].z)]})});verifier("chacun mène à l'étage",s.every(([k,d])=>k===1&&!d),s)}
 await B.fin()}

// ── Les téléphones : rien ne déborde, les numéros se touchent, clair et sombre. ──
for(const[w,theme]of partie(4)?[[320,"light"],[390,"dark"],[412,"light"]]:[]){const{p,c,fin,voir,t}=await ouvre(plan({0:{esc:esc(10,20),escs:[esc(62,20,2),esc(36,8),esc(36,32),esc(24,20),esc(48,20)]},1:{esc:esc(10,20),escs:[esc(62,20,2)]}}),{w,h:780,theme,dpr:2});
 await voir();await p.evaluate(()=>document.querySelector("#b-escalier").scrollIntoView());await p.waitForTimeout(200);const r=await p.evaluate(()=>{const B=[...document.querySelectorAll("#x-lequel button")].map(b=>b.getBoundingClientRect()),L=[...document.querySelectorAll("#x-reglages .ligne")].filter(e=>e.offsetParent).map(e=>e.lastElementChild.getBoundingClientRect());
  return{deborde:document.documentElement.scrollWidth-innerWidth,n:B.length,haut:Math.min(...B.map(b=>b.height)),large:Math.min(...B.map(b=>b.width)),droite:[...new Set(L.map(l=>Math.round(l.right)))]}});
 verifier(`à ${w} points : rien ne déborde, six numéros, rangées alignées`,r.deborde<=0&&r.n===6&&r.haut>=40&&r.large>=24&&r.droite.length===1,r);await photo(p,`plusieurs-escaliers-${w}.png`);
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);await photo(p,`plusieurs-escaliers-plan-${w}.png`);await fin()}
console.log(`${faux?"ERREUR":"réussi"}  plusieurs escaliers : ${justes} justes, ${faux} fausses`);process.exit(faux?1:0);
