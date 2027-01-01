// Portes et ouvertures des murs intérieurs : pose d'un toucher, carte, sens, distances, glissement du doigt, commande, anciens plans.
import {ouvrir} from "./commun.mjs"; let port=8230;
// Un numéro en argument ne lance que cette partie.
const seule=+process.argv[2]||0,partie=n=>!seule||seule===n;
const dire=(t,ok,v="")=>console.log((ok?"juste  ":"ERREUR ")+t+(v!==""?" : "+v:""));
async function session(w,h,theme="light",avant){
 const s=await ouvrir({w,h,theme,port:port++,avant}),{p}=s,doigt=w<900,T=l=>doigt?l.tap():l.click(),c=await p.context().newCDPSession(p);
 const suivre=async(a,b,pendant,n=16)=>{if(doigt){const P=(x,y)=>[{x,y,id:1}];await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:P(...a)});for(let i=1;i<=n;i++){await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:P(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)});if(pendant){await p.waitForTimeout(30);await pendant(i/n)}}await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}
  else{await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=n;i++){await p.mouse.move(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);if(pendant){await p.waitForTimeout(30);await pendant(i/n)}}await p.mouse.up()}
  // Chrome ignore un toucher qui suit de trop près un glissement.
  await p.waitForTimeout(450)};
 const ou=async(a,o)=>{const b=await p.locator("#plan .sol").boundingBox();return[b.x+a*b.width,b.y+o*b.height]},toucher=async q=>{if(doigt)await p.touchscreen.tap(...q);else await p.mouse.click(...q);await p.waitForTimeout(180)};
 const plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),portes=async m=>(await plan()).niveaux[0].cloisons[m].portes||[];
 const maison=async()=>{await T(p.locator('[data-n="Rectangle"]'));await p.waitForTimeout(150);for(const t of["4","8"])await T(p.locator("#k-touches button",{hasText:new RegExp("^"+t+"$")}));await T(p.locator("#k-touches .suite"));for(const t of["3","0"])await T(p.locator("#k-touches button",{hasText:new RegExp("^"+t+"$")}));await T(p.locator("#k-touches .suite"));if(await p.isVisible("#clavier"))await T(p.locator("#k-fermer"));await T(p.locator('#outils [data-vue="cloisons"]'));await p.waitForTimeout(120)};
 const taper=async(pi,po,fr)=>{for(const t of pi)await T(p.locator("#k-touches button",{hasText:new RegExp("^"+t+"$")}));if(po!=null){if(pi.length)await T(p.locator('#k-touches [data-k="pipo"]'));for(const t of po)await T(p.locator("#k-touches button",{hasText:new RegExp("^"+t+"$")}))}if(fr)await T(p.locator(`#k-fractions [data-f="${fr}"]`));await T(p.locator("#k-touches .suite"));await p.waitForTimeout(160)};
 return{...s,T,suivre,ou,toucher,plan,portes,maison,taper}}

// 1. Sur un téléphone : trois murs, puis tout ce qu'on fait d'une porte.
if(partie(1)){const s=await session(390,760),{p,T,suivre,ou,toucher,portes,maison,taper}=s;await maison();
 dire("sans mur intérieur, rien à poser",!(await p.textContent("#outils")).includes("+ Porte"));
 await suivre(await ou(.02,.55),await ou(.98,.55));await suivre(await ou(.4,.58),await ou(.4,.97));await suivre(await ou(.6,.03),await ou(.6,.52));
 dire("trois murs, et les boutons pour y poser une porte",(await p.textContent("#outils")).includes("+ Porte+ Ouverture"),await p.textContent("#stat"));
 // Une fenêtre proposée laisse la place au mur intérieur qui arrive sur son mur.
 {const L=p.locator("#lettres button"),r=[];for(let i=4;i<await L.count();i++){await L.nth(i).tap();await p.waitForTimeout(80);r.push(await p.isVisible("#cl-alerte"))}dire("aucun mur intérieur n'arrive dans une fenêtre proposée",r.length===3&&!r.some(Boolean));await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150)}
 await T(p.locator('#outils [data-n="battante"]'));await toucher(await ou(.8,.85));
 dire("à côté d'un mur, rien ne se pose et la page le dit",/directement sur son trait/.test(await p.textContent("#stat")));
 await toucher(await ou(.2,.55));let q=await portes(0);
 dire("la porte arrive sous le doigt",q.length===1&&Math.abs(q[0].a+q[0].l/2-(.2*576-5.5))<3,JSON.stringify(q));
 dire("la carte s'ouvre",await p.isVisible("#carte"),await p.textContent("#o-titre"));
 const note=async()=>(await p.textContent("#o-note")).replace(/\u00a0/g," "),main0=await note();dire("la main est dite, avec sa règle",/^Main (gauche|droite) : dos aux pentures, ouvre à (gauche|droite)\.$/.test(main0),main0);
 // Dos aux pentures : le côté du vantail se vérifie sur le dessin lui-même.
 const dessin=()=>p.evaluate(()=>{const g=document.querySelector("#plan .porte.elue"),n=t=>g.querySelector(t).getAttribute("d").match(/-?[\d.]+/g).map(Number),v=n(".vantail"),a=n(".balaye");return{pivot:[v[0],v[1]],bout:[v[2],v[3]],battement:a.slice(-2)}});
 const mainVue=async()=>{const{pivot:o,bout:b,battement:f}=await dessin(),u=[f[0]-o[0],f[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return u[0]*v[1]-u[1]*v[0]>0?"droite":"gauche"};
 let accord=(await note()).includes("Main "+await mainVue());for(const o of["1","2","1"]){const av=await note();await T(p.locator(`#o-sens [data-o="${o}"]`));await p.waitForTimeout(80);accord&&=(await note())!==av&&(await note()).includes("Main "+await mainVue())}
 dire("les quatre sens : la main dite est celle du dessin",accord);
 // Largeur, sorte, jeu saisi.
 await T(p.locator('#o-large [data-n="32"]'));dire("32 po : ouverture brute de 34 1/2",(await p.textContent("#o-cotes")).includes("34 1/2 po"));
 await T(p.locator('#o-cotes [data-champ="l"]'));dire("le clavier dit ce qu'il mesure",/^Porte du mur 1, largeur brute$/.test(await p.textContent("#k-titre")),await p.textContent("#k-titre"));await taper("","34");
 dire("retour à la carte après la saisie",await p.isVisible("#carte")&&!await p.isVisible("#clavier"));q=await portes(0);dire("la largeur saisie l'emporte, la porte reste de 32 po",q[0].l===34&&q[0].n===32,JSON.stringify(q[0]));
 await T(p.locator('#o-large [data-n="30"]'));q=await portes(0);dire("le jeu saisi suit la porte de 30 po",q[0].l===32&&q[0].n===30);
 for(const[t,l,h]of[["double",62.5,"82 1/2"],["escamotable",61,"84 1/2"],["pliante",31,"82 1/2"],["coulissante",61,"82 1/2"],["libre",61,"82 1/2"],["guichet",61,"40 1/2"],["battante",32.5,"82 1/2"]]){await T(p.locator(`#o-sorte [data-t="${t}"]`));q=await portes(0);const c=await p.textContent("#o-cotes");dire("sorte "+t,q[0].t===t&&q[0].l===l&&c.includes(h)&&(t==="guichet"?q[0].bas===42:q[0].bas==null),`${q[0].l} × ${h}`)}
 // Distances des deux côtés.
 await T(p.locator('#plan [data-champ="a"]'));dire("une distance du plan s'ouvre au clavier",/distance jusqu’au mur D/.test(await p.textContent("#k-titre")),await p.textContent("#k-titre"));await taper("3","6");q=await portes(0);dire("3 pi 6 po du mur D",q[0].a===42&&q[0].z==null);
 await T(p.locator('#plan [data-champ="z"]'));dire("l'autre côté nomme l'autre mur",/jusqu’au mur B/.test(await p.textContent("#k-titre")));await taper("2");q=await portes(0);dire("2 pi du mur B",q[0].z===24,JSON.stringify(q[0]));
 // La maison s'allonge : la porte garde ses 2 pi du mur B.
 const L0=q[0].a;await T(p.locator("#o-fini"));await p.evaluate(()=>document.querySelector("#cotes button").click());await taper("5"+"2");if(await p.isVisible("#clavier"))await T(p.locator("#k-fermer"));
 await p.evaluate(()=>document.querySelector('#outils [data-vue="cloisons"]').click());await p.waitForTimeout(120);const g=await p.evaluate(()=>[...document.querySelectorAll("#lettres .interieur")][0].click()??document.querySelector("#baies").textContent);
 dire("maison de 52 pi : la porte suit le mur B",g.includes("du bout gauche"+((L0+48)/12|0)+" pi"),g);
 // Une deuxième porte ne chevauche pas la première ; un glissement s'arrête à 6 po d'elle.
 await p.evaluate(()=>scrollTo(0,0));await T(p.locator('#outils [data-n="battante"]'));const P1=await p.locator('#plan [data-porte="0"][data-c="0"] .prise').boundingBox();await toucher([P1.x+P1.width/2-6,P1.y+P1.height/2]);q=await portes(0);
 const a0=q[0].z!=null?613-q[0].z-q[0].l:q[0].a,a1=q[1].z!=null?613-q[1].z-q[1].l:q[1].a;dire("deux portes au même endroit : la seconde se range à côté",q.length===2&&Math.abs(a1-a0)>=q[0].l+5.9,`${a0} et ${a1}`);
 // Le plan se redessine à chaque geste : on relit la boîte tant qu'il n'est pas prêt.
 await T(p.locator("#o-fini"));const boite=async()=>{for(let i=0;;i++){const b=await p.locator('#plan [data-porte="1"][data-c="0"] .prise').boundingBox();if(b||i>20)return b;await p.waitForTimeout(25)}},b0=await boite(),de=[b0.x+b0.width/2,b0.y+b0.height/2];let suivi=true,saut=0;
 await suivre(de,[de[0]-140,de[1]+30],async f=>{const b=await boite();if(f>.2)suivi&&=Math.abs(b.x+b.width/2-(de[0]-140*f))<4;saut=Math.max(saut,await p.evaluate(()=>scrollY))});
 dire("la porte suit le doigt, la page ne défile pas",suivi&&saut===0);dire("glisser n'ouvre pas la carte, mais montre les distances",!await p.isVisible("#carte")&&await p.locator('#plan [data-champ]').count()===2);
 q=await portes(0);const r=q[1].z??q[1].a;dire("la place tombe au pouce, du bout le plus proche",Math.abs(r-Math.round(r))<1e-6,JSON.stringify(q[1]));
 // Annuler, puis rétablir.
 const avant=JSON.stringify(q);await p.evaluate(()=>document.querySelector('.retour button').click());await p.waitForTimeout(150);dire("annuler remet la porte",JSON.stringify(await portes(0))!==avant);await p.evaluate(()=>document.querySelectorAll('.retour button')[1].click());await p.waitForTimeout(150);dire("rétablir aussi",JSON.stringify(await portes(0))===avant);
 // Mur debout, ouverture sans porte, puis la commande.
 await p.evaluate(()=>{document.querySelector('#outils [data-vue="cloisons"]').click();scrollTo(0,0)});await T(p.locator('#outils [data-n="libre"]'));const m3=await p.locator('#plan line.prise[data-cl="2"]').boundingBox();await toucher([m3.x+m3.width/2,m3.y+m3.height*.3]);dire("une ouverture sans porte dans le mur 3",(await portes(2))[0]?.t==="libre",await note());await T(p.locator("#o-fini"));
 await T(p.locator('#outils [data-n="battante"]'));const m2=await p.locator('#plan line.prise[data-cl="1"]').boundingBox();await toucher([m2.x+m2.width/2,m2.y+m2.height*.75]);await T(p.locator('#o-sorte [data-t="escamotable"]'));await p.screenshot({path:"portes-390.png"});await T(p.locator("#o-fini"));await p.screenshot({path:"portes-390-plan.png"});
 const com=await p.evaluate(()=>[...document.querySelectorAll("#q-achat tr")].map(t=>t.textContent.replace(/\u00a0/g," ")).filter(t=>/intérieure|escamot|sans porte|Passe/.test(t)));
 dire("la commande compte les portes par sorte",com.length===2&&/^Porte intérieure de 30 po.*2 à main|1 à main droite et 1 à main gauche/.test(com[0])&&/^Porte escamotable de 30 po.*fabricant/.test(com[1]),com.join(" | "));
 await T(p.locator("#f-pdf"));await p.waitForTimeout(600);dire("les fiches se font avec les portes",await p.evaluate(()=>window.__fichiers.length===1&&atob(window.__fichiers[0].b).startsWith("%PDF")));
 await p.evaluate(()=>{const f=window.__fichiers[0];window.__pdf=f.b});const{writeFileSync}=await import("node:fs");writeFileSync("portes-fiches.pdf",Buffer.from(await p.evaluate(()=>window.__pdf),"base64"));
 await s.fin()}

// 2. Un mur trop court, et une porte qui ne tient plus quand son mur raccourcit.
if(partie(2)){const s=await session(412,860,"dark"),{p,T,suivre,ou,toucher,portes,maison,taper}=s;await maison();await suivre(await ou(.5,.02),await ou(.5,.98));
 await p.evaluate(()=>document.querySelector('#cl-role [data-x="1"]').click());await T(p.locator('#outils [data-n="battante"]'));await toucher(await ou(.5,.5));await T(p.locator('#o-sens [data-o="0"]'));const q=await portes(0),L=360-11;dire("centrer met la porte au milieu de son mur",Math.abs((q[0].z??q[0].a)-(L-32.5)/2)<.02,JSON.stringify(q[0]));
 await T(p.locator('#o-large [data-n="36"]'));const r=await portes(0);dire("une porte centrée le reste quand on l'élargit",Math.abs((r[0].z??r[0].a)-(L-38.5)/2)<.02);await p.screenshot({path:"portes-412-sombre.png"});await T(p.locator("#o-fini"));
 await suivre(await ou(.52,.1),await ou(.6,.1));const n=(await s.plan()).niveaux[0].cloisons.length;if(n===2){await p.evaluate(()=>document.querySelector('#cl-cotes [data-champ="l"]').click());await taper("1","8");await T(p.locator('#outils [data-n="battante"]'));const m=await p.locator('#plan line.prise[data-cl="1"]').boundingBox();await toucher([m.x+m.width/2,m.y+m.height/2]);dire("un mur trop court le dit",/trop court pour une porte de 24 po/.test(await p.textContent("#stat")),await p.textContent("#stat"))}else dire("le petit mur est tracé",false,n);
 await s.fin()}

// 3. Un plan d'avant : sa porte n'a ni sorte ni sens. Elle se dessine, et la commande demande son sens.
if(partie(3)){const s=await session(360,740);await s.maison();await s.suivre(await s.ou(.02,.5),await s.ou(.98,.5));const d=await s.plan();d.niveaux[0].cloisons[0].portes=[{a:60,l:32.5},{a:200,l:33,haut:84}];const texte=JSON.stringify(d);await s.fin();
 const o=await ouvrir({w:360,h:740,port:port++,avant:`if(!localStorage.getItem("charpente-2"))localStorage.setItem("charpente-2",${JSON.stringify(texte)})`}),{p}=o;await p.waitForTimeout(300);
 const com=await p.evaluate(()=>[...document.querySelectorAll("#q-achat tr")].map(t=>t.textContent.replace(/\u00a0/g," ")).filter(t=>/intérieure/.test(t)));dire("ancien plan : sens et grandeur à confirmer",com.length===2&&com.every(t=>/sens à confirmer/.test(t))&&/de 30 po/.test(com[0])&&/grandeur de la porte à confirmer/.test(com[1])&&/33 × 84/.test(com[1].replace(/\u00a0/g," ")),com.join(" | "));
 dire("ses portes se voient sur le plan",await p.locator("#plan .porte .vantail").count()===2);await o.fin()}

// 4. Petits et grands écrans : la carte tient, rien n'est coupé ni trop petit pour le doigt.
if(partie(4))for(const[w,h,theme]of[[320,568,"light"],[390,664,"dark"],[412,860,"light"],[844,390,"light"],[1280,820,"dark"]]){const s=await session(w,h,theme),{p,T,suivre,ou,toucher,portes}=s;await s.maison();await suivre(await ou(.02,.5),await ou(.98,.5));if(!(await p.textContent("#outils")).includes("+ Porte")){dire(`${w} × ${h} : le mur intérieur est tracé`,false,await p.textContent("#stat"));await p.screenshot({path:`portes-${w}-sans.png`});await s.fin();continue}await T(p.locator('#outils [data-n="battante"]'));const q0=await ou(.3,.5);await toucher(q0);if(!await p.isVisible("#carte")){dire(`${w} × ${h} : la carte s'ouvre`,false,`touché ${q0.map(Math.round)} | ${await p.textContent("#stat")} | ${await p.evaluate(()=>[...document.querySelectorAll("#outils [data-a=pose]")].map(b=>b.getAttribute("aria-pressed")).join())} | ${JSON.stringify(await p.evaluate(()=>{const e=document.querySelector("#plan .sol").getBoundingClientRect();return[e.x,e.y,e.width,e.height].map(Math.round)}))}`);await p.screenshot({path:`portes-${w}-sans.png`});await s.fin();continue}
 const vu=await p.evaluate(()=>{const c=document.querySelector("#carte"),r=c.getBoundingClientRect(),o=[],W=document.documentElement.clientWidth;if(r.right>W+1||r.left<-1)o.push("carte hors de l'écran");for(const b of c.querySelectorAll("button")){const g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(t.left<k.left-.5||t.right>k.right+.5||t.bottom>k.bottom+.5)o.push("coupé « "+b.textContent+" »");if(k.height<38||k.width<38)o.push(`petit « ${b.textContent} » ${Math.round(k.width)}×${Math.round(k.height)}`);if(k.right>W+1)o.push("dehors « "+b.textContent+" »")}return{o,carte:Math.round(r.height),plan:document.querySelector("#p-plan").offsetHeight,large:document.documentElement.scrollWidth-W,porte:!!document.querySelector("#plan .porte.elue")}});
 dire(`${w} × ${h} : la carte tient`,!vu.o.length&&vu.large===0&&vu.porte&&vu.plan>=140,JSON.stringify(vu));
 const vis=await p.evaluate(()=>{const b=document.querySelector("#plan .porte.elue .vantail").getBoundingClientRect(),c=document.querySelector("#p-plan").getBoundingClientRect();return b.left>c.left&&b.right<c.right&&b.top>c.top&&b.bottom<Math.min(c.bottom,innerHeight)});dire(`${w} × ${h} : la porte reste en vue`,vis);
 const av=JSON.stringify(await portes(0)),z=await p.locator('#plan .porte.elue .prise').boundingBox();await suivre([z.x+z.width/2,z.y+z.height/2],[z.x+z.width/2+50,z.y+z.height/2]);dire(`${w} × ${h} : elle se glisse, carte ouverte`,JSON.stringify(await portes(0))!==av&&await p.isVisible("#carte"));
 await p.screenshot({path:`portes-${w}.png`});await p.keyboard.press("Escape");dire(`${w} × ${h} : Échap ferme la carte`,!await p.isVisible("#carte"));await s.fin()}
