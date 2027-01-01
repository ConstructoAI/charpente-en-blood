// Galeries, terrasses et balcons : ajouter, régler, annuler, déplacer le mur, envoyer par lien.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs"; const verifier=(quoi,ok,...d)=>console.log(ok?"juste ":"ERREUR",quoi,...d);
for(const[w,h,port]of[[390,844,8410],[1280,860,8411]]){console.log("==",w);
const{p,cote,touches,fin}=await ouvrir({w,h,port,faux:false,avant:()=>{window.__envois=[];navigator.share=d=>{window.__envois.push({...d});return Promise.resolve()};navigator.canShare=()=>true}}),
 T=async s=>{const l=typeof s==="string"?p.locator(s).first():s;await(w<900?l.tap():l.click());await p.waitForTimeout(150)},
 plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),ter=async(k=0)=>(await plan()).niveaux[k].terrasses,
 mur=l=>T(p.locator("#lettres button",{hasText:new RegExp("^"+l+"$")})),haut=()=>p.evaluate(()=>scrollTo(0,0)),
 saisir=async(s,pi,po)=>{await T(s);if(w<900)await cote(pi,po);else{for(const c of pi)await p.keyboard.press(c);if(po){await p.keyboard.press(" ");for(const c of po)await p.keyboard.press(c)}await p.keyboard.press("Enter")}await p.waitForTimeout(150)};
await T('[data-n="Rectangle"]');if(w<900){await cote("36");await cote("24")}else{for(const v of["36","24"]){for(const c of v)await p.keyboard.press(c);await p.keyboard.press("Enter")}}if(await p.isVisible("#clavier"))await T("#k-fermer");
verifier("aucune terrasse au départ",!("terrasses"in(await plan()).niveaux[0])&&!await p.locator("[data-ter]").count());
const avant=await p.evaluate(()=>document.querySelector("#q-liste")?.textContent);
// L'ajout : devant la porte la plus large du mur.
await mur("A");const porte=(await plan()).niveaux[0].baies?.filter(b=>b.m===0&&!b.bas)||[];await T('#ajouts [data-t="terrasse"]');let q=(await ter())[0];
verifier("12 pi sur 10, dans le mur",q.l===144&&q.p===120&&q.a>=0&&q.a+q.l<=432,JSON.stringify(q));verifier("la fiche la montre",/^Terrasse T1, 12 pi × 10 pi$/.test(await p.textContent("#m-titre"))&&await p.isVisible("#m-terrasse")&&!await p.isVisible("#ajouts"));
verifier("aucun reproche",!(await p.textContent("#t-alerte"))&&!(await p.textContent("#t-avis")),await p.textContent("#t-alerte"),await p.textContent("#t-avis"));
console.log(await p.textContent("#t-note"));
// Une porte touchée sur le même mur : la fiche passe de la terrasse au mur.
{const n=(await plan()).niveaux[0].baies?.findIndex(b=>b.m===0&&!b.bas)??-1;if(n>=0){await p.locator(`#plan [data-baie="${n}"]`).first().click({force:true});await p.waitForTimeout(250);verifier("une porte touchée laisse la terrasse",await p.isVisible("#carte")&&/^Mur A/.test(await p.textContent("#m-titre")),await p.textContent("#m-titre"));await p.keyboard.press("Escape");await p.waitForTimeout(150)}await T('#lettres [data-ter="0"]')}
// Les réglages : une valeur choisie s'enregistre, « Auto » s'efface.
await saisir('#t-cotes [data-h="l"]',"16");await saisir('#t-cotes [data-h="p"]',"12");q=(await ter())[0];verifier("16 pi sur 12",q.l===192&&q.p===144,JSON.stringify(q));
await T('#t-g [data-x="42"]');await T('#t-ap [data-x="1"]');await T('#t-esc [data-x="2"]');q=(await ter())[0];verifier("garde-corps de 42 po, béton, escalier à gauche",q.g===42&&q.ap===1&&q.esc===2,JSON.stringify(q));
await T('#t-g [data-x=""]');await T('#t-ap [data-x="0"]');q=(await ter())[0];verifier("« Auto » ne s'enregistre pas",!("g"in q)&&!("ap"in q));
// Une valeur saisie l'emporte : hors du mur, la page le dit et la garde.
await saisir('#t-cotes [data-h="a"]',"30");verifier("au-delà du mur : gardée et signalée",(await ter())[0].a===360&&/dépasse/.test(await p.textContent("#t-avis")),await p.textContent("#t-avis"));await saisir('#t-cotes [data-h="a"]',"12");
verifier("plus de reproche",!(await p.textContent("#t-alerte"))&&!(await p.textContent("#t-avis")),await p.textContent("#t-alerte"),await p.textContent("#t-avis"));
// Annuler, rétablir : deux mesures, puis les trois réglages.
await haut();for(let i=0;i<5;i++)await T('#z-retour [data-r="-1"]');q=(await ter())[0];verifier("annulé jusqu'à l'escalier devant",q.a===144.25&&q.esc===undefined&&q.g===42,JSON.stringify(q));for(let i=0;i<5;i++)await T('#z-retour [data-r="1"]');
q=(await ter())[0];verifier("rétabli",q.esc===2&&q.a===144&&!("g"in q),JSON.stringify(q));
// Le mur s'allonge : la terrasse garde sa distance du coin.
const a=(await ter())[0].a;await p.evaluate(()=>document.querySelector("#cotes").scrollIntoView());await T(p.locator("#cotes button").nth(0));if(w<900)await cote("40");else{for(const c of"40")await p.keyboard.press(c);await p.keyboard.press("Enter")}if(await p.isVisible("#clavier"))await T("#k-fermer");
verifier("mur de 40 pi, la terrasse au même endroit",(await ter())[0].a===a&&(await plan()).forme.v[0]===480,JSON.stringify((await ter())[0]));
// Les quantités, comptées à la main : sur des poutrelles, le plancher est à 21 po du sol. 12 pi sur 10 : dix solives aux 16 po, une lambourde, une rive, deux plis
// de 12 pi, trois pieux aux 8 pi au plus, vingt et un rangs de planches, trois contremarches. Rien d'autre du plan ne bouge.
const corps=()=>p.evaluate(()=>[...document.querySelectorAll("#q-corps tr")].map(r=>[...r.children].map(c=>c.childNodes[0]?.textContent||"").join("|")).join("\n")),achat=()=>p.evaluate(()=>[...document.querySelectorAll("#q-achat tr")].map(r=>[...r.children].map(c=>[...c.childNodes].filter(n=>n.nodeName!=="SMALL").map(n=>n.textContent).join("").replace(/[\u00a0\u202f]/g," ")).join("|")).join("\n"));
await T('#s-t [data-x="1"]');await T('#lettres [data-ter="0"]');await T("#t-retirer");const c0=await corps(),a0=await achat();await mur("A");await T('#ajouts [data-t="terrasse"]');await p.waitForTimeout(200);
{const c=(await corps()).split("\n"),i=c.findIndex(l=>/^Terrasse T1/.test(l)),t=c.slice(i+1),r=n=>t.find(l=>l.startsWith(n))?.split("|").slice(1,3).join(" "),a=await achat();
 verifier("quantités comptées à la main",r("Platelage")==="21 256"&&r("Lambourde et solives")==="11 109"&&r("Plis des poutres")==="2 24"&&r("Pieux vissés")==="3 ",[r("Platelage"),r("Lambourde et solives"),r("Plis des poutres"),r("Pieux vissés")].join(" ; "));
 verifier("à commander",/2 × 10 × 12 pi traité\|2\|3/.test(a)&&/Étrier à solive 2 × 8\|10\|10/.test(a)&&/Pieu vissé\|3\|3/.test(a));
 const sansT=a.split("\n"),d=sansT.findIndex(l=>l.startsWith("Terrasse T1")),f=sansT.findIndex((l,i)=>i>d&&!l.includes("|"));verifier("le reste de la commande ne bouge pas",[...sansT.slice(0,d),...sansT.slice(f)].join("\n")===a0);
 verifier("le reste des quantités ne bouge pas",c.filter((_,j)=>j<i||j>i+c.slice(i).findIndex(l=>l.startsWith("Total"))).join("\n")===c0);}
// Glisser la terrasse le long de son mur : au doigt après un bref appui, à la souris tout de suite. Elle s'arrête au coin, et Annuler la ramène.
{await haut();if(await p.isVisible("#clavier"))await T("#k-fermer");await T('#outils [data-vue="contour"]');await p.waitForTimeout(500);const a0=(await ter())[0].a,cdp=await p.context().newCDPSession(p),B=await p.locator("#plan .terrasse .plate").first().boundingBox(),x=B.x+B.width*.25,y=B.y+B.height*.6,
  E=(type,x,y)=>w<900?cdp.send("Input.dispatchTouchEvent",{type:{d:"touchStart",m:"touchMove",l:"touchEnd"}[type],touchPoints:type==="l"?[]:[{x,y}]}):type==="d"?p.mouse.move(x,y).then(()=>p.mouse.down()):type==="m"?p.mouse.move(x,y):p.mouse.up(),
  tirer=async dx=>{await E("d",x,y);if(w<900)await p.waitForTimeout(260);for(let i=1;i<=10;i++){await E("m",x+dx*i/10,y+2);await p.waitForTimeout(20)}await p.waitForTimeout(60);const t=(await p.textContent("#stat")).replace(/\u00a0/g," ");await E("l",x+dx,y);await p.waitForTimeout(350);return t};
 const t=await tirer(-30),a1=(await ter())[0].a;verifier("glissée vers la gauche",a1<a0-12&&/^Terrasse T1 : .* du coin gauche, .* de l’autre\.$/.test(t)&&Object.keys((await ter())[0]).join()==="m,a,l,p",t,a0,a1);
 await tirer(-600);verifier("elle s'arrête au coin",(await ter())[0].a===0,(await ter())[0].a);for(let i=0;i<2;i++)await T('#z-retour [data-r="-1"]');verifier("et Annuler la ramène",(await ter())[0].a===a0,(await ter())[0].a)}
// Les fiches et le classeur de la terrasse seule. Chaque appui : au ruban, des deux coins du mur, sur le même point.
{await p.evaluate(()=>document.querySelector('#q-partie [data-x="terrasse"]').click());await p.waitForTimeout(200);const prendre=async(b,f)=>{const[d]=await Promise.all([p.waitForEvent("download",{timeout:20000}),p.evaluate(b=>document.querySelector(b).click(),b)]);await d.saveAs(f);return fs.readFileSync(f)};
 const o=await prendre("#f-pdf",`terrasse-${w}.pdf`),x=await prendre("#c-excel",`terrasse-${w}.xlsx`),t=[...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1").replace(/\xa0/g," ")),
  po=s=>{const m=/^(\d+)'-(?:(\d+)(?: (\d+)\/(\d+))?|(\d+)\/(\d+))"$/.exec(s);return m?m[1]*12+(+m[2]||0)+(m[3]?m[3]/m[4]:0)+(m[5]?m[5]/m[6]:0):NaN},
  i=t.indexOf("N°".normalize())>=0?t.indexOf("N°"):t.indexOf("N\xb0"),R=[];for(let j=i;j<t.length&&R.length<3;j++)if(/^[123]$/.test(t[j])&&!Number.isNaN(po(t[j+1])))R.push(t.slice(j+1,j+5).map(po));
 const L=(await plan()).forme.v[0]??480;verifier("trois appuis, au ruban depuis les deux coins",R.length===3&&R.every(([s,d,g,r])=>Math.abs(Math.hypot(s,d)-g)<.07&&Math.abs(Math.hypot(L-s,d)-r)<.07),JSON.stringify(R));
 verifier("la fiche a ses titres",["Terrasse T1","Coupe d\x92équerre au mur","Liste de coupe","3 pieux vissés"].every(q=>t.some(s=>s.startsWith(q))));verifier("la commande de la terrasse",t.some(s=>s==="Commande, terrasse"));verifier("classeur",x.length>4000);
 await p.evaluate(()=>document.querySelector('#q-partie [data-x="tout"]').click());await p.waitForTimeout(150);
 // Le plan en DXF : le contour de la terrasse contre le mur, et ses trois appuis à la place que dit la fiche.
 const d=(await prendre("#c-dxf",`terrasse-${w}.dxf`)).toString("latin1").split("\r\n"),E=[];let e=null;for(let i=0;i+1<d.length;i+=2){if(+d[i]===0)E.push(e={type:d[i+1]});else if(e)e[+d[i]]=d[i+1]}
 const de=c=>E.filter(e=>e.type==="LINE"&&e[8]===c).flatMap(e=>[[+e[10],+e[20]],[+e[11],+e[21]]]),b=l=>[0,1].flatMap(k=>[Math.min(...l.map(q=>q[k])),Math.max(...l.map(q=>q[k]))]),M=b(de("RDC-MURS")),A=de("RDC-TERRASSE-APPUIS"),n=E.filter(e=>e.type==="TEXT"&&e[8]==="RDC-TERRASSE-APPUIS").map(e=>e[1]);
 const milieux=[0,1,2].map(i=>{const q=b(A.slice(i*32,i*32+32));return[(q[0]+q[1])/2-M[0],M[2]-(q[2]+q[3])/2]});verifier("DXF : trois appuis à leur place",n.join()==="1,2,3"&&milieux.every(([s,d],i)=>Math.abs(s-R[i][0])<.07&&Math.abs(d-R[i][1])<.07),JSON.stringify(milieux));
 const t_=b(de("RDC-TERRASSE"));verifier("DXF : 12 pi de large, contre le mur",Math.abs(t_[1]-t_[0]-144)<3&&Math.abs(t_[3]-M[2]+7/16)<.05&&t_[2]<M[2]-119,t_.join())}
// « Selon le Code » : rien à corriger sur cette terrasse ; son bois et ses pieux sont à confirmer, et la neige change la portée de ses solives.
const code=()=>p.evaluate(()=>[...document.querySelectorAll("#code-liste li")].map(l=>({faux:l.className==="faux",t:l.textContent.replace(/[\u00a0\u202f]/g," ")})).filter(l=>/^(Terrasse|Balcon|Porte)/.test(l.t)));
{const c=await code();verifier("à confirmer : le bois incisé, les pieux sous le gel",c.length===2&&c.every(l=>!l.faux)&&/incisé.*9\.23\.4\.2\./.test(c[0].t)&&/ses appuis vont sous le gel.*9\.12\.2\.2\./.test(c[1].t),c.map(l=>l.t).join(" | "));
 await mur("A");await T('#lettres [data-ter="0"]');await T('#t-s [data-x="5.5"]');const s=(await code()).filter(l=>l.faux),note=await p.textContent("#t-note");verifier("des solives 2 × 6 choisies : une poutre de plus, et rien à corriger",(await ter())[0].s===5.5&&!s.length&&/2 × 6/.test(note),note);await T('#t-s [data-x=""]');
 const ville=await p.inputValue("#ville");await p.selectOption("#ville","Harrington Harbour");await p.waitForTimeout(200);verifier("3,3 kPa de neige : solives à faire calculer",(await code()).some(l=>/Harrington Harbour, 3,3 kPa, dépasse.*9\.4\.2\.3\. 1\)/.test(l.t)),(await code()).map(l=>l.t).join(" | "));await p.selectOption("#ville",ville);await p.waitForTimeout(200);
 await T('#t-au [data-x="1"]');const l=await code();verifier("autoportante et basse : dispensée du gel si elle ne touche pas à la maison",l.some(q=>/autoportante, basse et sans toit.*9\.12\.2\.2\./.test(q.t)),l.map(q=>q.t).join(" | "));await T('#t-au [data-x="0"]')}
// Les formules de métré n'ont pas d'article pour elle : elle s'ajoute à la fin, et rien d'autre ne bouge.
{await p.evaluate(()=>document.querySelector('#q-liste [data-x="formules"]').click());await p.waitForTimeout(200);const avec=(await achat()).split("\n");await T("#t-retirer");const sans=(await achat()).split("\n");await T(p.locator("#avis .bouton").first());const i=avec.findIndex(l=>/terrasse T1/i.test(l));
 verifier("formules : tout le reste identique",i>0&&sans.length>10&&avec.slice(0,i).join("\n")===sans.slice(0,i).join("\n")&&!sans.some(l=>/terrasse/i.test(l))&&avec.slice(i).some(l=>/Pieu vissé/.test(l)),avec[i]);await p.evaluate(()=>document.querySelector('#q-liste [data-x="plan"]').click());await p.waitForTimeout(150)}
// Un balcon à l'étage.
await T('#b-n [data-x="2"]');if(await p.isVisible("#avis .fermer"))await T("#avis .fermer");await haut();await T('#n-plan [data-n="1"]');await mur("C");verifier("« + Balcon » à l'étage",(await p.textContent('#ajouts [data-t="terrasse"]'))==="+ Balcon");
// Une porte d'étage qui n'ouvre sur rien se signale ; le balcon posé devant la règle.
await T('#ajouts [data-t="patio"]');verifier("porte d'étage sans balcon",(await code()).some(l=>/^Porte du 2e étage, mur C.*9\.8\.8\.1\. 3\)/.test(l.t)),(await code()).map(l=>l.t).join(" | "));await mur("C");await T('#ajouts [data-t="terrasse"]');verifier("avec un balcon, plus rien",!(await code()).some(l=>/^Porte/.test(l.t)),(await code()).map(l=>l.t).join(" | "));
const B=(await ter(1))?.[0];verifier("balcon de 8 pi sur 5",B?.l===96&&B?.p===60&&/^Balcon T2/.test(await p.textContent("#m-titre")),await p.textContent("#m-titre"));
// Un mur reculé de 25 pi emporte le balcon : la page le dit, et « Annuler » le ramène.
await p.evaluate(()=>document.querySelectorAll("#cotes button")[1].click());await p.waitForTimeout(150);await saisir('#k-recul [data-s="1"]',"25");if(await p.isVisible("#clavier"))await T("#k-fermer");{const a=(await p.textContent("#avis span")).replace(/\u00a0/g," ");verifier("un balcon perdu se dit",!(await ter(1))&&/un balcon étai.* retirés?\. « Annuler »/i.test(a),a)}
await haut();await T('#z-retour [data-r="-1"]');verifier("et Annuler le ramène",JSON.stringify((await ter(1))?.[0])===JSON.stringify(B),JSON.stringify(await ter(1)));
await haut();await p.screenshot({path:`terrasse-${w}-etage.png`});await T('#n-plan [data-n="0"]');await p.screenshot({path:`terrasse-${w}-plan.png`});
// Le lien, ouvert ailleurs.
await haut();await T("#projet");await T("#pr-liste .plus");await T('[data-a="envoi"]');await p.waitForTimeout(300);const envoi=w<900?await p.evaluate(()=>__envois.pop()):{url:await p.evaluate(()=>navigator.clipboard.readText())},t0=await ter(0),t1=await ter(1);
await T("#pr-fermer");const L=await ouvrir({w:390,h:800,port:port+20,faux:false,url:"/"+envoi.url.slice(envoi.url.indexOf("#"))});await L.p.waitForTimeout(500);const r=await L.p.evaluate(()=>{const t=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(c=>/plans|projets/.test(c)&&JSON.parse(localStorage.getItem(c))?.P)||"charpente-2"));return t.P?Object.values(t.P).sort((a,b)=>b.maj-a.maj)[0].plan:t});
verifier("le lien garde les terrasses",JSON.stringify(r.niveaux[0].terrasses)===JSON.stringify(t0)&&JSON.stringify(r.niveaux[1].terrasses)===JSON.stringify(t1),JSON.stringify([r.niveaux.map(n=>n.terrasses),t0,t1]));await L.fin();
// Retirer, puis tout annuler.
await haut();await T('#n-plan [data-n="0"]');await T('#lettres [data-ter="0"]');await T("#t-retirer");verifier("retirée",!("terrasses"in(await plan()).niveaux[0]));await T(p.locator("#avis .bouton").first());verifier("et remise",(await ter())?.[0]?.l===144);
// En 3D : la terrasse est dans l'image nette, et elle en sort avec le plan. Une fois suffit, l'image est longue à faire. On compare des carrés
// de 8 points : le grain d'une image affinée plus ou moins longtemps ne compte pas.
if(w<900){const vue=async()=>{await haut();await T('[data-o="maison"]');await p.waitForFunction(()=>document.querySelector("#scene").hasAttribute("data-net"),null,{timeout:120000});await p.waitForTimeout(400);return p.evaluate(()=>{const c=document.querySelector("#fin"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;const r=[];for(let y=0;y+8<=c.height;y+=8)for(let x=0;x+8<=c.width;x+=8){let n=0;for(let j=0;j<64;j++)n+=d[((y+(j>>3))*c.width+x+(j&7))*4+1];r.push(n>>6)}return r})},autres=(a,b)=>a.length!==b.length?1e9:a.filter((v,i)=>Math.abs(v-b[i])>12).length;
 const avec=await vue();await p.screenshot({path:"terrasse-3d.png"});const encore=await vue();await haut();await T('[data-o="plan"]');for(const k of[1,0]){await T(`#n-plan [data-n="${k}"]`);await T('#lettres [data-ter="0"]');await T("#t-retirer")}const sans=await vue();verifier("la 3D montre la terrasse",autres(avec,sans)>100&&autres(avec,encore)*20<autres(avec,sans),avec.length,autres(avec,encore),autres(avec,sans));await haut();await T('[data-o="plan"]')}
// Un modèle la remplace, et en reçoit une à son tour, au-dessus d'un sous-sol.
await haut();await T("#projet");if(!await p.isVisible("#pr-modeles .genres"))await T("#pr-modeles summary");await p.evaluate(()=>document.querySelector('#pr-modeles [data-i="0"]').click());await p.waitForTimeout(700);verifier("un modèle n'en garde rien",!(await plan()).niveaux.some(n=>n.terrasses)&&!await p.locator("[data-ter]").count());
await mur("A");await T('#ajouts [data-t="terrasse"]');verifier("et en reçoit une",(await ter())?.length===1&&/^Terrasse T1/.test(await p.textContent("#m-titre")),await p.textContent("#t-alerte"),await p.textContent("#t-avis"));
await fin()}
