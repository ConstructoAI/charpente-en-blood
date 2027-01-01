// La forme d'un mur se change sans redessiner : retrait, saillie, renfoncement, avancée, et leur retrait. Un petit décroché perdu au tracé est signalé.
import {ouvrir} from "./commun.mjs"; const {p,cote,touches,fin}=await ouvrir({port:8197}); const verifier=(quoi,ok)=>console.log(ok?"juste ":"ERREUR",quoi),cotes=()=>p.locator("#cotes li").allTextContents().then(t=>t.join(" | ")),stat=()=>p.textContent("#stat"),etat=()=>p.textContent("#etat");
const mur=async n=>{await p.locator("#lettres button").nth(n).tap();await p.waitForTimeout(80)},baies=()=>p.locator("#baies .baie").allTextContents().then(t=>t.map(s=>s.replace(/×largeur.*/,"")).join()),fermer=async()=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer")};
await p.tap('[data-n="Rectangle"]');await cote("40");await cote("28");await fermer();await p.tap('#s-t [data-x="0"]');await p.tap("#q-garder button");
await mur(0);const b0=await p.evaluate(()=>document.querySelectorAll("#baies .baie").length);await p.evaluate(()=>document.querySelector("#m-forme").scrollIntoView({block:"center"}));await p.screenshot({path:"formes-1.png"});verifier("« Retirer » caché sur un mur droit",!await p.isVisible('#formes [data-f="lisser"]'));
// Un retrait de 4 pi dans la façade : la profondeur d'abord, puis le premier bout de mur ; le reste se déduit.
await p.tap('#formes [data-f="retrait"]');await p.waitForTimeout(150);verifier("le clavier vise la profondeur",await p.textContent("#k-lettre")==="B");await cote("4");await fermer();console.log(await cotes());
verifier("six murs, le coin recule de 4 pi",/^A20 pi.*\| B4 pisaisie.*\| D24 pidéduite/.test(await cotes()));await p.locator("#cotes button").nth(0).tap();await cote("24");await fermer();console.log(await cotes(),"|",await stat());
verifier("24 et 16 pi",/^A24 pisaisie \| B4 pisaisie \| C16 pidéduite/.test(await cotes()));verifier("aire de 1 056 pi²",/^1\D056 pi²/.test(await stat()));
await mur(0);const a=await p.evaluate(()=>document.querySelectorAll("#baies .baie").length);await mur(2);const c=await p.evaluate(()=>document.querySelectorAll("#baies .baie").length);console.log("ouvertures :",b0,"→",a,"+",c);verifier("aucune ouverture perdue",a+c===b0);
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:"formes-2.png"});
// Retirer le décroché : le mur retrouve ses 40 pi.
await mur(1);await p.tap('#formes [data-f="lisser"]');await p.waitForTimeout(150);await fermer();console.log(await cotes());verifier("retour au rectangle",/^A40 pi.*\| B28 pi.*\| C40 pi.*\| D28 pi/.test(await cotes())&&(await p.locator("#cotes li").count())===4);verifier("le contour ferme",/ferme/.test(await etat()));
// Une avancée au milieu, 8 pi de large sur 2 pi, avec annuler.
await mur(0);await p.tap('#formes [data-f="avancee"]');await p.waitForTimeout(150);await touches("2");await p.tap("#k-touches .suite");await p.waitForTimeout(80);await fermer();verifier("huit murs",(await p.locator("#cotes li").count())===8);console.log(await cotes(),"|",await stat());
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:"formes-3.png"});// Un geste à la fois : le clic fait ici rend la main quand le plan est remis, même sur un poste chargé.
for(let i=0;i<6&&(await p.locator("#cotes li").count())>4;i++)await p.evaluate(()=>document.querySelector('#z-retour [data-r="-1"]').click());verifier("annulée",(await p.locator("#cotes li").count())===4);
// Un décroché de 2 pi tracé sur 44 pi : trop petit pour le doigt, il est annoncé. Le tracé passe au-dessus des trois rangées de boutons du dessin vide.
await p.tap("#redessiner");await p.waitForTimeout(150);const q=await p.locator("#plan").boundingBox(),S=[[.1,.55],[.5,.55],[.5,.515],[.9,.515],[.9,.05],[.1,.05]].map(([x,y])=>[q.x+x*q.width,q.y+y*q.height]),cdp=await p.context().newCDPSession(p),T=(type,pt)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pt?[{x:pt[0],y:pt[1]}]:[]});
await T("touchStart",S[0]);for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length];for(let k=1;k<=12;k++)await T("touchMove",[a[0]+(b[0]-a[0])*k/12,a[1]+(b[1]-a[1])*k/12])}await T("touchEnd");await p.waitForTimeout(250);
console.log("murs :",await p.locator("#cotes li").count(),"| avis :",await p.textContent("#avis span"));verifier("le décroché perdu est annoncé",(await p.locator("#cotes li").count())>4||/petit décroché/.test(await p.textContent("#avis span")));
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);verifier("rien ne déborde à "+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
await fin();
