// Sur un téléphone, le dessin se réduit quand on descend dans les réglages : rien ne saute, les murs restent touchables, et on revient où l'on était.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d);
const {p,fin}=await ouvrir({w:390,h:760,theme:process.argv[2]||"light",port:8471});const pause=ms=>p.waitForTimeout(ms);
const mesures=()=>p.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),f=r(".fixe"),l=r("#p-plan");return{y:scrollY,bloc:f.height,vu:f.bottom,plan:l.height,haut:l.top,page:document.documentElement.scrollHeight,petit:document.body.dataset.petit!=null,bouton:!document.querySelector("#t-plan").hidden}});
const aller=async y=>{await p.evaluate(y=>scrollTo(0,y),y);await pause(260);return mesures()};
await p.evaluate(()=>scrollTo(0,0));await p.click('[data-a="modeles"]');await pause(200);await p.click('#pr-modeles [data-i="1"]');await pause(900);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});
const a=await aller(0);verifier("en haut, le dessin est entier",a.plan>380&&!a.petit&&!a.bouton,JSON.stringify(a));await p.screenshot({path:"repli-0.png"});
const b=await aller(130);await p.screenshot({path:"repli-1.png"});verifier("à mi-chemin, il a commencé à se resserrer",b.plan<a.plan&&b.plan>220,JSON.stringify(b));
const c=await aller(700);await p.screenshot({path:"repli-2.png"});
verifier("plus bas, il tient dans le quart de l’écran",c.petit&&c.plan<=230&&c.vu<290,JSON.stringify(c));verifier("la page garde la même longueur",Math.abs(c.page-a.page)<2&&Math.abs(c.bloc-a.bloc)<1,`${a.page} ${c.page}`);
verifier("les lettres des murs restent dans le cadre",await p.evaluate(()=>{const c=document.querySelector("#plan").getBoundingClientRect();return[...document.querySelectorAll("#plan .lettre")].every(g=>{const b=g.getBoundingClientRect();return b.left>=c.left&&b.right<=c.right+.5&&b.top>=c.top-.5&&b.bottom<=c.bottom+.5})}));
// Un mur touché dans le petit dessin ouvre sa cote, et l'on revient au même endroit une fois la cote posée.
{const q=await p.locator('#plan g[data-mur="1"] rect').boundingBox();await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await pause(200);const o=await mesures();verifier("toucher une lettre ouvre sa cote",await p.isVisible("#clavier")&&o.y===0&&!o.petit,JSON.stringify(o));await p.screenshot({path:"repli-3.png"});await p.tap("#k-fermer");await pause(260);const r=await mesures();verifier("fermer la cote ramène où l’on était",r.y===700&&r.petit,JSON.stringify(r))}
// Le bouton rend au dessin sa grandeur sans bouger la page, puis le réduit.
await p.tap("#t-plan");await pause(260);{const g=await mesures();await p.screenshot({path:"repli-4.png"});verifier("agrandi sur place",g.y===700&&g.plan===a.plan&&!g.petit&&g.haut>=0,JSON.stringify(g))}
await p.tap("#t-plan");await pause(260);{const g=await mesures();verifier("réduit de nouveau",g.petit&&g.y===700,JSON.stringify(g))}
// Chaque vue du plan, réduite.
await p.evaluate(()=>scrollTo(0,0));await pause(250);for(const v of["cloisons","poutrelles","escalier","toit"]){if(!await p.locator(`#outils [data-vue="${v}"]`).count())continue;await p.tap(`#outils [data-vue="${v}"]`);await pause(200);await aller(600);await p.screenshot({path:`repli-${v}.png`});const m=await mesures();verifier(`vue ${v}, réduite`,m.petit,JSON.stringify(m));await aller(0)}
// La vue 3D n'est pas touchée.
await p.tap('[data-o="maison"]');await pause(500);{const s=await p.evaluate(()=>{scrollTo(0,200);return new Promise(r=>setTimeout(()=>{const b=document.querySelector("#scene").getBoundingClientRect();r([b.top,b.height])},250))});verifier("la 3D reste entière en haut de l’écran",s[0]>=0&&s[1]>380,s.join())}
await fin();
