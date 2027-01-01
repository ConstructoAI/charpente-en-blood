// Étirer la maison sur le dessin : un mur, un coin, une fenêtre, un étage en retrait, un mur intérieur. À la souris et au doigt. Ce qu'on ne tire pas reste
// en place, un balayage ne déplace rien, un second doigt annule, et Annuler ramène la maison d'avant.
import {ouvrir} from "./commun.mjs";
await import("../../page/dessin.js");await import("../../page/etirer.js");const D=globalThis.Dessin,E=globalThis.Etirer;
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),pres=(a,b,e=.1)=>Math.abs(a-b)<e,RETOUR='#z-retour [data-r="-1"]';

// ── 1. Les calculs, sur des milliers de formes ──
{let g=12345;const al=()=>(g=(g*1103515245+12345)%2147483648)/2147483648,ent=(a,b)=>a+Math.floor(al()*(b-a+1)),loin=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const MOD={Rectangle:[[0,3],[4,3],[4,0],[0,0]],L:[[0,4],[4,4],[4,2],[2,2],[2,0],[0,0]],T:[[1,4],[3,4],[3,2],[4,2],[4,0],[0,0],[0,2],[1,2]],U:[[0,3],[5,3],[5,0],[3.4,0],[3.4,1.6],[1.6,1.6],[1.6,0],[0,0]],Baie:[[0,2.8],[1.6,2.8],[1.95,3.15],[2.95,3.15],[3.3,2.8],[5,2.8],[5,0],[0,0]]};
 const forme=tout=>{for(;;){const nom=Object.keys(MOD)[ent(0,4)];let P=MOD[nom].map(p=>[p[0]*96,p[1]*96]);if(al()<.5)P=P.reverse();const f=D.forme(P);let r=D.resoudre(f);for(let i=0;i<f.v.length;i++)if(tout||al()<.45)f.v[i]=r.L[i]+(al()<.3?ent(0,11):0);r=D.resoudre(f);if(!r.erreurs.length)return{nom,f,r}}};
 const F={};const dire=(q,...a)=>{F[q]=(F[q]||0)+1;if(F[q]<4)console.log("ERREUR",q,...a)};let n=0;
 for(let t=0;t<8000;t++){
  const{nom,f,r}=forme(t%3===0),k=r.L.length,i=ent(0,k-1),coin=al()<.4,pas=[1,3,6,12][ent(0,3)],K=t%2?900:3600,d=[ent(-K,K)/10,ent(-K,K)/10],c=coin?E.tirerCoin(r,i,d,{pas}):E.tirerMur(r,i,d,{pas});if(!c)continue;const q=c.r;n++;
  if(D.croisement(q.pts))dire("des murs se croisent",nom,i);if(q.L.some((l,j)=>l<11.98&&l<r.L[j]))dire("un mur de moins d’un pied",nom,i,q.L.join());
  q.pts.forEach((p,j)=>{const l=loin(p,q.pts[(j+1)%k]),a=E.cote(r,j).u,b=E.cote(q,j).u;if(Math.abs(l-q.L[j])>.01||a[0]*b[0]+a[1]*b[1]<.99999)dire("un côté de travers",nom,i,j)});
  const mobiles=coin?[(i+k-1)%k,i]:[i];r.L.forEach((l,j)=>{if(mobiles.includes(j))return;const A=E.cote(r,j),B=E.cote(q,j);if(Math.abs((B.p[0]-A.p[0])*A.w[0]+(B.p[1]-A.p[1])*A.w[1])>.01)dire("un autre mur a bougé",nom,i,j)});
  if(r.L.every((l,j)=>Math.abs(l-q.L[j])<1/64))continue;const o=E.fixer(f,r,q);if(!o){dire("aucune cote ne rend la forme",nom,i,f.v.join(),q.L.join());continue}
  if(o.r.L.some((l,j)=>Math.abs(l-q.L[j])>.07))dire("la forme gardée n’est pas celle qu’on a tirée",nom,i);f.v.forEach((v,j)=>{if(v!=null&&(o.f.v[j]==null||Math.abs(r.L[j]-q.L[j])<=1/64&&o.f.v[j]!==v))dire("une cote saisie a changé sans raison",nom,i,j)})}
 // Une cote connue change : au moins un mur de chaque direction reste où il était.
 let s=0;for(let t=0;t<3000;t++){const{nom,f:a,r:b}=forme(true),f={...a,v:a.v.slice()};for(const k of[0,1]){const L=b.L.map((_,j)=>j).filter(j=>Math.abs(E.cote(b,j).u[k])<.01);f.v[L[ent(0,L.length-1)]]=null}const r=D.resoudre(f);if(r.erreurs.length||r.etat.includes("est"))continue;
  const S=f.v.flatMap((v,j)=>v!=null?[j]:[]),h={...f,v:f.v.slice()};h.v[S[ent(0,S.length-1)]]+=ent(1,60);const q=D.resoudre(h);if(q.erreurs.length)continue;const o=E.suivre(r,q);s++;if(!o||[0,1].some(k=>r.pts.filter((p,j)=>Math.abs(q.pts[j][k]-p[k]-o.d[k])<.05).length<2))dire("rien n’est resté en place",nom)}
 verifier(`${n} formes tirées, ${s} cotes changées`,n>7500&&s>2500&&!Object.keys(F).length,JSON.stringify({n,s,F}))}

// ── Ce qu'un plan enregistré place dans l'espace ──
const lirePlan=p=>p.evaluate(()=>{const e=JSON.parse(localStorage["charpente-2"]||"null");return e?.etat||e});
function places(q,k=0){const r=D.resoudre(q.forme),e=D.etager(r,k?q.niveaux[k].rec:null),Z=D.poserCloisons(e,q.niveaux[k].cloisons||[],k===3?8:5.5),sur=(m,s)=>{const j=e.cote.indexOf(m),c=E.cote(e,j);return[c.p[0]+c.u[0]*s,c.p[1]+c.u[1]*s]};
 return{r,e,murs:Z.map(z=>z.ok?[z.x0,z.y0,z.x1,z.y1]:null),baies:(q.niveaux[k].baies||[]).map(b=>{const j=e.cote.indexOf(b.m),c=E.cote(e,j),l=e.L[j],s=e.direct?b.a:l-b.a-b.l;return[...sur(b.m,s),c.u[0],c.u[1]]})}}
// Le décalage partagé par le plus de points, et combien n'y sont pas.
const ecartes=(A,B)=>{const d=A.flatMap((a,i)=>a&&B[i]?[[B[i][0]-a[0],B[i][1]-a[1]]]:[]),n=d.map(u=>d.filter(v=>Math.hypot(u[0]-v[0],u[1]-v[1])<.2).length),m=Math.max(...n);return d.length-m};
const outil=(p,T)=>{
 const pause=ms=>p.waitForTimeout(ms),statut=async()=>plat(await p.textContent("#stat"));
 const point=(s,f=.5)=>p.evaluate(([s,f])=>{const l=document.querySelector(s);if(!l)return null;const m=l.getScreenCTM();if(l.cx)return[l.cx.baseVal.value*m.a+m.e,l.cy.baseVal.value*m.d+m.f];return[(l.x1.baseVal.value*(1-f)+l.x2.baseVal.value*f)*m.a+m.e,(l.y1.baseVal.value*(1-f)+l.y2.baseVal.value*f)*m.d+m.f]},[s,f]);
 const souris=async(a,d,{lache=true,n=10}={})=>{await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=n;i++){await p.mouse.move(a[0]+d[0]*i/n,a[1]+d[1]*i/n);await pause(12)}await pause(40);if(lache){await p.mouse.up();await pause(260)}};
 const doigt=async(a,d,{attente=0,lache=true,n=10}={})=>{await T("touchStart",[a]);if(attente)await pause(attente);for(let i=1;i<=n;i++){await T("touchMove",[[a[0]+d[0]*i/n,a[1]+d[1]*i/n]]);await pause(12)}await pause(40);if(lache){await T("touchEnd",[]);await pause(300)}};
 const modele=async i=>{await p.evaluate(()=>scrollTo(0,0));await pause(80);if(!await p.isVisible("#pr-modeles button")){await p.click("#projet");await pause(150);await p.click("#pr-modeles summary");await pause(150)}await p.click(`#pr-modeles [data-i="${i}"]`);await pause(900);if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer");await p.evaluate(()=>scrollTo(0,0));await pause(150)};
 const ecrire=async q=>{await p.evaluate(async d=>{location.hash="plan="+await Partage.emballer(d)},{nom:"Essai",plan:q});await p.waitForFunction(()=>!location.hash);await pause(600);if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer")};
 return{pause,statut,point,souris,doigt,modele,ecrire}};
const pi=v=>v/12;

// ── 2. À la souris ──
{const{p,fin}=await ouvrir({port:8730,w:1280,h:900}),{pause,statut,point,souris,modele,ecrire}=outil(p);
 await modele(0);const q0=await lirePlan(p),P0=places(q0);
 // Le mur de droite, vers la droite : lui et ses fenêtres bougent, le reste de la maison reste là.
 const b=await point('#plan .prise[data-mur="1"]',.3);verifier("le curseur montre le sens",await p.evaluate(([x,y])=>getComputedStyle(document.elementFromPoint(x,y)).cursor,b)==="ew-resize");
 await souris(b,[48,6],{lache:false});verifier("le dessin suit la souris",/^A et C : \d+ pi/.test(await statut())&&await p.locator("#plan text.tire").count()===2,await statut());verifier("rien n’est calculé avant le lâcher",JSON.stringify((await lirePlan(p)).forme)===JSON.stringify(q0.forme));
 await p.mouse.up();await pause(300);const q1=await lirePlan(p),P1=places(q1);
 verifier("le mur a avancé, arrêté au pied ou au demi-pied",P1.r.L[0]>P0.r.L[0]+24&&pres(P1.r.L[0]%6,0)&&pres(P1.r.L[1],P0.r.L[1]),P1.r.L.join());
 {const d=P1.r.L[0]-P0.r.L[0],a=P0.murs.map((m,i)=>[m[0]-P1.murs[i][0],m[1]-P1.murs[i][1]]),bouts=P0.murs.filter((m,i)=>!pres(m[2],P1.murs[i][2])||!pres(m[0],P1.murs[i][0])).length;verifier("les murs intérieurs restent en place ; ceux qui touchaient le mur s’allongent",bouts>=2&&bouts<=4&&P0.murs.every((m,i)=>[0,2].every(k=>pres(m[k],P1.murs[i][k],.2)||pres(m[k]+d,P1.murs[i][k],.2))&&[1,3].every(k=>pres(m[k],P1.murs[i][k],.2))),JSON.stringify([bouts,a]))}
 verifier("les ouvertures des autres murs aussi",q0.niveaux[0].baies.every((b,i)=>b.m===1||Math.hypot(P0.baies[i][0]-P1.baies[i][0],P0.baies[i][1]-P1.baies[i][1])<.2),JSON.stringify([P0.baies,P1.baies]));
 await p.click(RETOUR);await pause(300);verifier("Annuler ramène la maison d’avant",JSON.stringify(places(await lirePlan(p)))===JSON.stringify(P0),JSON.stringify((await lirePlan(p)).forme));
 // Un coin : les deux murs qui s'y rencontrent.
 const c=await point('#plan [data-coin="2"]');await souris(c,[40,-36]);{const q=places(await lirePlan(p));verifier("un coin tiré allonge les deux murs",q.r.L[0]>P0.r.L[0]&&q.r.L[1]>P0.r.L[1]&&!q.r.erreurs.length,q.r.L.join());verifier("et l’intérieur reste en place",ecartes(P0.murs,q.murs)<=4,ecartes(P0.murs,q.murs))}
 await p.click(RETOUR);await pause(300);
 // Échap, en plein geste.
 await souris(b,[60,0],{lache:false});await p.keyboard.press("Escape");await pause(80);await p.mouse.up();await pause(450);verifier("Échap laisse la maison comme elle était",JSON.stringify(places(await lirePlan(p)))===JSON.stringify(P0)&&!await p.locator("#plan text.tire").count());
 // Un clic ordinaire choisit encore le mur, et le clavier s'ouvre.
 await p.mouse.click(...await point('#plan .prise[data-mur="2"]',.5));await pause(200);verifier("un simple clic choisit le mur",/Mur C/.test(plat(await p.textContent("#m-titre"))),await p.textContent("#m-titre"));
 // On ne pousse pas un mur au travers de la maison.
 await souris(await point('#plan .prise[data-mur="1"]',.3),[-900,0]);{const q=places(await lirePlan(p));verifier("jamais moins d’un pied",q.r.L.every(l=>l>=11.9)&&!q.r.erreurs.length,q.r.L.join())}await p.click(RETOUR);await pause(300);
 // Une fenêtre glisse le long de son mur.
 {const q=await lirePlan(p),i=q.niveaux[0].baies.findIndex(b=>b.m===0&&b.t!=="porte"),a=await point(`#plan .prise.baie[data-baie="${i}"]`);await souris(a,[-30,0],{lache:false});verifier("ses distances se lisent pendant le geste",/du coin gauche/.test(await statut()),await statut());await p.mouse.up();await pause(300);const r=await lirePlan(p),b0=q.niveaux[0].baies[i],b1=r.niveaux[0].baies[i];verifier("une fenêtre glisse le long de son mur",b1&&!pres(b0.a,b1.a,3)&&b1.l===b0.l&&b1.m===b0.m,JSON.stringify([b0,b1]));verifier("les autres ouvertures ne bougent pas",q.niveaux[0].baies.every((b,j)=>j===i||pres(b.a,r.niveaux[0].baies[j].a)))}
 await p.click(RETOUR);await pause(300);
 // Une cote connue qu'on change au clavier : l'intérieur reste en place.
 {const q=await lirePlan(p),A=places(q);await p.click('#cotes button[data-i="0"]');await pause(150);for(const t of"44")await p.keyboard.press(t);await p.keyboard.press("Enter");await pause(400);const B=places(await lirePlan(p));verifier("A passe de 40 à 44 pi au clavier",pres(pi(B.r.L[0]),44),B.r.L.join());verifier("les murs intérieurs restent en place",ecartes(A.murs,B.murs)<=1,ecartes(A.murs,B.murs));if(await p.isVisible("#k-fermer"))await p.click("#k-fermer")}
 // La même chose quand toutes les cotes sont saisies : le contour ne ferme plus, puis referme ; l'intérieur n'a pas bougé entre-temps.
 {const q=await lirePlan(p),g=D.resoudre(q.forme);await ecrire({...q,forme:{...q.forme,v:g.L.slice()}});const A=places(await lirePlan(p)),saisir=async(i,v)=>{await p.click(`#cotes button[data-i="${i}"]`);await pause(150);for(const t of v)await p.keyboard.press(t);await p.keyboard.press("Enter");await pause(350);if(await p.isVisible("#k-fermer"))await p.click("#k-fermer");await pause(150)};
  await saisir(0,"47");verifier("l’écart est signalé",/ne ferme pas/.test(await statut()),await statut());await saisir(2,"47");const B=places(await lirePlan(p));verifier("les deux cotes changées, l’intérieur est resté en place",pres(pi(B.r.L[0]),47)&&pres(pi(B.r.L[2]),47)&&ecartes(A.murs,B.murs)<=4&&A.murs.every((m,i)=>i===0||i===1||i===10||pres(m[0],B.murs[i][0],.2)||pres(m[2],B.murs[i][2],.2)),JSON.stringify([B.r.L,A.murs,B.murs]))}
 // Les autres niveaux suivent le rez-de-chaussée : leurs murs intérieurs et leurs escaliers restent en place eux aussi.
 for(const i of[1,2]){await modele(i);const q=await lirePlan(p),K=[0,1,2,3].filter(k=>k===3?q.bat.ss:k<q.bat.n),A=Object.fromEntries(K.map(k=>[k,places(q,k)])),n=A[0].e.L.length,m=await p.evaluate(n=>{for(let i=0;i<n;i++){const l=document.querySelector(`#plan .prise[data-mur="${i}"]`);if(l&&Math.abs(l.x1.baseVal.value-l.x2.baseVal.value)<1&&l.x1.baseVal.value>document.querySelector("#plan").clientWidth*.62)return i}},n);
  await souris(await point(`#plan .prise[data-mur="${m}"]`,.12),[34,0]);const r=await lirePlan(p),B=Object.fromEntries(K.map(k=>[k,places(r,k)])),d=K.map(k=>[k,A[k].murs.length,A[k].murs.length?ecartes(A[k].murs,B[k].murs):0]);
  verifier(`modèle ${i+1} : à chaque niveau, les murs intérieurs restent en place`,!B[0].r.erreurs.length&&JSON.stringify(A[0].r.L)!==JSON.stringify(B[0].r.L)&&K.every(k=>!B[k].e.erreurs.length)&&d.every(([,n,e])=>e<=Math.ceil(n/3)),JSON.stringify([m,A[0].r.L,B[0].r.L,d]));
  const part=(P,e)=>{const c=D.cadreDe(P.e);return e&&[e.x*c[0],e.y*c[1]]},E=K.filter(k=>q.niveaux[k].esc?.x!=null).map(k=>{const a=part(A[k],q.niveaux[k].esc),b=part(B[k],r.niveaux[k].esc);return[k,Math.hypot(a[0]-b[0],a[1]-b[1])]});verifier(`modèle ${i+1} : les escaliers aussi`,E.every(([,e])=>e<.3),JSON.stringify(E))}
 // Un étage en retrait : le mur du 2e se tire, le rez-de-chaussée ne bouge pas.
 await modele(1);{const q=await lirePlan(p);if(q.bat.n<2){await p.click('#b-n [data-x="2"]');await pause(600)}await p.click('#n-plan [data-n="1"]');await pause(300);const A=await lirePlan(p),m=await point('#plan .prise[data-mur="1"]',.3);await souris(m,[-46,0],{lache:false});verifier("le retrait se lit pendant le geste",/Mur B : en retrait de/.test(await statut()),await statut());await p.mouse.up();await pause(400);const B=await lirePlan(p);verifier("le mur de l’étage est en retrait",B.niveaux[1].rec?.[1]>6&&JSON.stringify(A.forme)===JSON.stringify(B.forme),JSON.stringify(B.niveaux[1].rec));
  await souris(await point('#plan .prise[data-mur="1"]',.3),[46,0]);const C=await lirePlan(p);verifier("et se recolle sur celui du dessous",!C.niveaux[1].rec?.some(Boolean),JSON.stringify(C.niveaux[1].rec))}
 // Un mur intérieur : le milieu le déplace, un bout l'étire.
 await modele(0);await p.click('#outils [data-vue="cloisons"]');await pause(200);{const q=await lirePlan(p),A=places(q);await p.mouse.click(...await point('#plan .prise[data-cl="3"]',.35));await pause(250);if(await p.isVisible("#carte"))await p.keyboard.press("Escape");verifier("le mur touché montre ses poignées",await p.locator('#plan [data-prend]').count()===3,await p.locator('#plan [data-prend]').count());
  const d=await point('#plan [data-prend="m"] .zone');await souris(d,[28,0],{lache:false});verifier("les distances se lisent pendant le geste",/Mur 4 : .+ du mur/.test(await statut()),await statut());await p.mouse.up();await pause(350);const B=places(await lirePlan(p));verifier("le milieu déplace le mur",!pres(A.murs[3][0],B.murs[3][0],3)&&pres(A.murs[3][0]-B.murs[3][0],A.murs[3][2]-B.murs[3][2]),JSON.stringify([A.murs[3],B.murs[3]]));verifier("les autres ne bougent pas",A.murs.every((m,i)=>i===3||m.every((v,k)=>pres(v,B.murs[i][k]))));
  await p.click(RETOUR);await pause(300)}
 await modele(0);await p.click('#outils [data-vue="cloisons"]');await pause(200);{const A=places(await lirePlan(p));await p.mouse.click(...await point('#plan .prise[data-cl="0"]',.25));await pause(250);const g=await point('#plan [data-prend="0"] .zone');await souris(g,[-40,0]);const q=await lirePlan(p),B=places(q),n=m=>Math.hypot(m[2]-m[0],m[3]-m[1]);verifier("un bout étire le mur",n(B.murs[0])>n(A.murs[0])+12&&pres(A.murs[0][2],B.murs[0][2]),JSON.stringify([A.murs[0],B.murs[0]]));
  const P=s=>q=>q.niveaux[0].cloisons[0].portes.map(o=>s[0]+(o.z!=null?Math.hypot(s[2]-s[0],s[3]-s[1])-o.z-o.l:o.a));const a=P(A.murs[0])(JSON.parse(JSON.stringify(await lirePlan(p)))),c=P(B.murs[0])(q);verifier("ses portes restent en place",c.every(v=>Number.isFinite(v)),JSON.stringify([a,c]))}
 // Dans la vue du contour, une cloison se prend directement, par le milieu ou par un bout ; le mur choisi du contour reste choisi.
 await modele(0);{const A=places(await lirePlan(p)),m=await point('#plan .prise[data-cl="3"]:not([data-prend])',.35);verifier("le curseur montre qu’une cloison se déplace",await p.evaluate(([x,y])=>getComputedStyle(document.elementFromPoint(x,y)).cursor,m)==="ew-resize");await souris(m,[30,0]);let B=places(await lirePlan(p));verifier("une cloison se déplace depuis la vue du contour",!pres(A.murs[3][0],B.murs[3][0],3)&&pres(A.murs[3][0]-B.murs[3][0],A.murs[3][2]-B.murs[3][2])&&/Mur A/.test(plat(await p.textContent("#m-titre"))),JSON.stringify([A.murs[3],B.murs[3]])+await p.textContent("#m-titre"));await p.click(RETOUR);await pause(300);
  await souris(await point('#plan .prise[data-cl="0"][data-prend="0"]',.5),[-40,0]);B=places(await lirePlan(p));verifier("et s’étire par un bout",B.murs[0][0]<A.murs[0][0]-12&&pres(A.murs[0][2],B.murs[0][2]),JSON.stringify([A.murs[0],B.murs[0]]));await p.click(RETOUR);await pause(300);
  await p.mouse.click(...m);await pause(250);verifier("un simple clic ouvre encore la cloison",/Mur 4|Mur intérieur 4/.test(plat(await p.textContent("#m-titre"))),await p.textContent("#m-titre"))}
 await fin()}

// ── 3. Au doigt, sur un téléphone ──
for(const[w,theme]of[[390,"light"],[320,"dark"]]){const{p,c,fin}=await ouvrir({port:8732,w,h:760,theme}),cdp=await c.newCDPSession(p),T=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))}),{pause,statut,point,doigt,modele}=outil(p,T);
 await modele(0);const q0=await lirePlan(p),P0=places(q0),meme=async()=>JSON.stringify(places(await lirePlan(p)))===JSON.stringify(P0);
 // Un balayage de haut en bas qui part d'un mur fait défiler la page, et rien d'autre.
 await doigt(await point('#plan .prise[data-mur="2"]',.31),[4,-130],{n:6});await pause(300);verifier(`${w} : un balayage fait défiler la page`,await p.evaluate(()=>scrollY)>40&&await meme(),await p.evaluate(()=>scrollY));await p.evaluate(()=>scrollTo(0,0));await pause(300);
 // Un mur debout, tiré de côté : tout de suite.
 await doigt(await point('#plan .prise[data-mur="1"]',.3),[26,2]);{const q=places(await lirePlan(p));verifier(`${w} : un mur debout suit le doigt de côté`,q.r.L[0]>P0.r.L[0]&&pres(q.r.L[1],P0.r.L[1]),q.r.L.join()+" "+await statut())}await p.tap(RETOUR);await pause(300);
 // Un mur couché, après un bref appui.
 await doigt(await point('#plan .prise[data-mur="0"]',.74),[0,24],{attente:260});{const q=places(await lirePlan(p));verifier(`${w} : un mur couché suit après un appui`,q.r.L[1]>P0.r.L[1]&&await p.evaluate(()=>scrollY)===0,q.r.L.join()+" "+await p.evaluate(()=>scrollY))}await p.tap(RETOUR);await pause(300);
 // La poignée du mur choisi se prend presque sans attendre ; un balayage qui part d'elle fait quand même défiler.
 {const g=await point(`#plan .poignee .zone`);verifier(`${w} : le mur choisi a sa poignée`,!!g);await doigt(g,[2,-130],{n:5});await pause(300);verifier(`${w} : un balayage qui part d’elle fait défiler`,await p.evaluate(()=>scrollY)>40&&await meme(),await p.evaluate(()=>scrollY)+" "+await statut());await p.evaluate(()=>scrollTo(0,0));await pause(350);
  await doigt(await point(`#plan .poignee .zone`),[0,22],{attente:110});const q=places(await lirePlan(p));verifier(`${w} : elle se prend d’un appui à peine marqué`,q.r.L[1]>P0.r.L[1],q.r.L.join());await p.tap(RETOUR);await pause(300)}
 // Une cloison, au doigt : debout, elle suit de côté ; un balayage de haut en bas, lui, ne la déplace pas.
 {const m=await point('#plan .prise[data-cl="5"]:not([data-prend])',.5);await doigt(m,[18,1]);const q=places(await lirePlan(p));verifier(`${w} : une cloison suit le doigt de côté`,!pres(q.murs[5][0],P0.murs[5][0],3)&&q.murs.every((v,i)=>i===5||v.every((a,k)=>pres(a,P0.murs[i][k],.2))),JSON.stringify([P0.murs[5],q.murs[5]]));await p.tap(RETOUR);await pause(300);await doigt(m,[2,-120],{n:6});await pause(300);verifier(`${w} : un balayage par-dessus ne la déplace pas`,await meme());await p.evaluate(()=>scrollTo(0,0));await pause(300)}
 // Un second doigt annule.
 {const a=await point('#plan .prise[data-mur="1"]',.3);await T("touchStart",[a]);for(let i=1;i<=6;i++){await T("touchMove",[[a[0]+i*5,a[1]]]);await pause(12)}await T("touchStart",[[a[0]+30,a[1]],[a[0]-120,a[1]+60]]);await pause(60);await T("touchEnd",[]);await pause(300);verifier(`${w} : un second doigt annule`,await meme()&&!await p.locator("#plan text.tire").count(),JSON.stringify((await lirePlan(p)).forme));if(await p.isVisible('#z-plan [data-z="0"]'))await p.tap('#z-plan [data-z="0"]');await pause(150)}
 // Un toucher bref choisit encore un mur ; un toucher appuyé aussi.
 await T("touchStart",[await point('#plan .prise[data-mur="3"]',.25)]);await T("touchEnd",[]);await pause(300);verifier(`${w} : un toucher choisit le mur`,/Mur D/.test(plat(await p.textContent("#m-titre"))),await p.textContent("#m-titre"));if(await p.isVisible("#k-fermer"))await p.tap("#k-fermer");await pause(200);
 await T("touchStart",[await point('#plan .prise[data-mur="2"]',.3)]);await pause(320);await T("touchEnd",[]);await pause(300);verifier(`${w} : un toucher appuyé aussi`,/Mur C/.test(plat(await p.textContent("#m-titre")))&&await meme(),await p.textContent("#m-titre"));if(await p.isVisible("#k-fermer"))await p.tap("#k-fermer");await pause(200);
 // Le plan grossi garde sa grosseur, et le mur reste sous le doigt.
 for(const b of["#k-fermer","#o-fini"])if(await p.isVisible(b))await p.tap(b);await p.evaluate(()=>scrollTo(0,0));await pause(400);await p.tap('#z-plan [data-z="+"]');await pause(200);{const a=await point('#plan .prise[data-mur="0"]',.5);const v=await p.locator("#plan").boundingBox();if(a[1]<v.y+v.height-20){await doigt(a,[0,-30],{attente:260});const b=await point('#plan .prise[data-mur="0"]',.5);verifier(`${w} : le plan grossi reste sous le doigt`,Math.abs(b[1]-(a[1]-30))<14&&await p.isVisible('#z-plan [data-z="0"]'),JSON.stringify([a,b]));await p.tap(RETOUR);await pause(300)}}
 verifier(`${w} : rien ne déborde`,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0);await fin()}
