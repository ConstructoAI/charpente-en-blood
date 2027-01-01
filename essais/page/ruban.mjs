// Le ruban : deux points du plan, et la vraie distance de l'un à l'autre, accrochée aux coins, aux ouvertures et aux faces des murs. Téléphone et ordinateur.
import {ouvrir} from "./commun.mjs";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
for(const[w,h,port]of[[390,844,8740],[320,640,8741],[1280,900,8742]]){
 const {p,fin}=await ouvrir({w,h,port,dpr:1}),tel=w<900,pause=t=>p.waitForTimeout(t),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",`${w} : ${quoi}`,ok?"":"| "+JSON.stringify(d??null)),etat=()=>p.textContent("#stat").then(plat);
 if(tel)verifier("le calcul de l’accrochage",await p.evaluate(()=>{const f=[[[0,0],[100,0]],[[100,0],[100,50]]],a=(q,o)=>Ruban.accrocher(q,{points:[[0,0],[100,0],[100,50]],lignes:f,r:5,...o}),pres=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])<1e-6;
  return pres(a([3,3]).p,[0,0])&&pres(a([40,4]).p,[40,0])&&a([40,20]).sorte==="libre"&&pres(a([97,27],{depuis:[10,25]}).p,[100,25])&&pres(a([60,26],{depuis:[10,25]}).p,[60,25])&&a([60,45],{depuis:[10,25]}).sorte==="libre"}));
 await p.locator('[data-n="Rectangle"]').first().click();if(await p.isVisible("#clavier"))await p.click("#k-fermer");await pause(300);await p.evaluate(()=>scrollTo(0,0));
 // Les quatre coins du contour, en points de l'écran : les points blancs qu'on étire.
 const B=await p.evaluate(()=>{const b=document.querySelector("#plan").getBoundingClientRect(),C=[...document.querySelectorAll("#plan .coin")].map(c=>[b.x+ +c.getAttribute("cx"),b.y+ +c.getAttribute("cy")]);return{x0:Math.min(...C.map(c=>c[0])),x1:Math.max(...C.map(c=>c[0])),y0:Math.min(...C.map(c=>c[1])),y1:Math.max(...C.map(c=>c[1])),n:C.length}}),cx=(B.x0+B.x1)/2,z=(B.x1-B.x0)/480;
 const toucher=async(x,y)=>{if(tel)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await pause(120)},glisser=async(a,b)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,{steps:4});await p.mouse.move(...b,{steps:4});await p.mouse.up();await pause(120)};
 const regle='#z-plan [data-z="r"]';await(tel?p.tap(regle):p.click(regle));verifier("le bouton s’allume et la page dit quoi faire",await p.getAttribute(regle,"aria-pressed")==="true"&&/^Touchez deux points/.test(await etat()),await etat());
 await toucher(B.x0-3,B.y1+3);verifier("un premier point",/^Touchez le second point/.test(await etat()),await etat());await toucher(B.x1+3,B.y1+3);verifier("de coin à coin, 40 pi",/^40 pi entre les deux points/.test(await etat()),await etat());
 // D'une face intérieure à l'autre : 40 pi moins deux murs de 5 1/2 po. On vise la face, un peu de travers.
 const y=B.y0+(B.y1-B.y0)*.22,e=5.5*z;await glisser([B.x0+e+4,y],[B.x1-e-4,y+2]);const t=await etat();verifier("entre deux murs, à leur vraie épaisseur",/^(39 pi 1 po|39 pi 6 1\/2 po|40 pi) entre/.test(t),t);
 if(!tel){await glisser([B.x0+e+1,y],[B.x1-e-1,y+1]);verifier("39 pi 1 po d’une face à l’autre",/^39 pi 1 po entre/.test(await etat()),await etat())}
 verifier("la mesure se lit sur le plan",await p.locator("#plan .metre text").count()===1&&await p.locator("#plan .metre line").count()===3);
 await p.click('#z-plan [data-z="+"]');await pause(300);verifier("elle suit le zoom",await p.locator("#plan .metre text").count()===1&&/entre les deux points/.test(await etat()),await etat());await p.click('#z-plan [data-z="0"]');await pause(300);
 const avant=await p.evaluate(()=>localStorage.getItem("charpente-2"));await glisser([cx,B.y1],[cx,B.y1-40]);verifier("le ruban ne déplace rien",avant===await p.evaluate(()=>localStorage.getItem("charpente-2"))&&await p.isHidden("#clavier"));
 await(tel?p.tap(regle):p.click(regle));await pause(200);verifier("éteint, plus de trace",!await p.locator("#plan .metre").count()&&await p.getAttribute(regle,"aria-pressed")==="false"&&!/points/.test(await etat()),await etat());
 await pause(400);await toucher(B.x1,y);await pause(300);verifier("et le plan se touche de nouveau",await p.isVisible("#clavier")||await p.isVisible("#carte"));
 if(!tel){await p.keyboard.press("Escape");await pause(200);await p.click(regle);await p.keyboard.press("Escape");await pause(150);verifier("Échap le range",await p.getAttribute(regle,"aria-pressed")==="false")}
 if(tel&&await p.isVisible("#k-fermer"))await p.tap("#k-fermer");verifier("rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await fin()}
