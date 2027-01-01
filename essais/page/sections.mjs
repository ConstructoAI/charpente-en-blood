// Les murs montés en usine : des sections qui entrent dans le camion, des joints qu'on déplace, et des fiches qui les suivent. Téléphone et ordinateur.
import {ouvrir} from "./commun.mjs"; import zlib from "node:zlib";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),po=t=>{const m=plat(t).match(/^(?:(\d+) pi)?\s*(?:(\d+)?(?:\s*(\d+)\/(\d+))? po)?/);return(+m[1]||0)*12+(+m[2]||0)+(m[3]?m[3]/m[4]:0)};
for(const[w,h,port]of[[390,844,8720],[320,640,8721],[1280,900,8722]]){
 const {p,fin}=await ouvrir({w,h,port,dpr:1}),tel=w<900,T=async s=>{const l=p.locator(s).first();await l.scrollIntoViewIfNeeded();await(tel?l.tap():l.click())},pause=t=>p.waitForTimeout(t),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",`${w} : ${quoi}`,ok?"":"| "+JSON.stringify(d??null));
 const liste=()=>p.$$eval("#se-liste tr",L=>L.map(r=>[...r.children].map(c=>c.textContent.replace(/[\u202f\u00a0]/g," ")))),joints=()=>p.$$eval("#se-joints [data-j]",L=>L.map(b=>b.lastChild.textContent)).then(L=>L.map(po)),texte=s=>p.textContent(s).then(plat),
  plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),mur=async m=>{await T(`#lettres [data-i="${m}"]`);await pause(250);if(await p.isVisible("#clavier"))await T("#k-fermer")},
  taper=async t=>{await pause(120);for(const c of String(t))if(tel)await p.locator("#k-touches button",{hasText:new RegExp("^"+c+"$")}).tap();else await p.keyboard.press(c);if(tel)await p.tap("#k-touches .suite");else await p.keyboard.press("Enter");await pause(400)};
 await p.locator('[data-n="Rectangle"]').first().click();if(await p.isVisible("#clavier"))await T("#k-fermer");await pause(300);
 verifier("sur place, rien ne change",await p.isHidden("#m-sections")&&await p.isHidden("#m-usine")&&!await p.locator("#plan .joint").count());
 await T('#b-usine [data-x="1"]');await pause(600);await mur(0);
 const A=await liste(),J=await joints();verifier("le mur de 40 pi part en sections d’au plus 20 pi",A.length>1&&A.every(l=>po(l[1])<=240)&&A.reduce((s,l)=>s+po(l[1]),0)===480,A);
 verifier("nommées de gauche à droite",A.map(l=>l[0]).join()===A.map((_,i)=>"A"+(i+1)).join(),A);verifier("avec un poids plausible",A.every(l=>{const v=+l.at(-1).replace(/\D/g,"");return v>po(l[1])/12*12&&v<po(l[1])/12*60}),A);
 verifier("chaque joint sur le plan et dans l’élévation",await p.locator("#elev .joint").count()===J.length&&await p.locator("#plan .joint").count()>J.length,J);
 // Un joint déplacé reste où on l'a mis ; les autres ne bougent pas.
 const O=(await plan()).niveaux[0].baies?.filter(b=>b.m===0)||[];
 await T('#se-joints [data-j="0"]');await taper(11);let K=await joints();verifier("un joint se déplace à 11 pi",K[0]===132&&K.length===J.length&&K.slice(1).join()===J.slice(1).join(),K);verifier("et s’enregistre",(await plan()).niveaux[0].joints?.[0]?.[0]===132,(await plan()).niveaux[0].joints);verifier("on peut revenir aux joints automatiques",await p.isVisible("#se-auto"));
 // Dans une ouverture : la page refuse, et offre la place voisine.
 const fen=await p.evaluate(()=>{const r=[...document.querySelectorAll("#elev [data-baie],#elev .ouverture,#elev .prise")].length;return r});await T('#se-joints [data-j="0"]');await taper(6);const avis=await texte("#avis span");verifier("dans une fenêtre, la page refuse et propose mieux",/^Pas de joint à 6 pi/.test(avis)&&(await joints())[0]===132,[avis,fen,O]);
 if(await p.isVisible("#avis .bouton.plein")){const dit=po((await texte("#avis .bouton.plein")).replace("Mettre à ",""));await T("#avis .bouton.plein");await pause(400);verifier("la place offerte est prise",Math.abs((await joints())[0]-dit)<.07,[dit,await joints()])}else verifier("la place offerte est prise",false,avis);
 // Retirer, ajouter, revenir.
 const n=(await joints()).length;await T('#se-joints [data-x="0"]');await pause(400);const L=await liste();verifier("un joint retiré laisse une section trop longue, et la page le dit",(await joints()).length===n-1&&(L.some(l=>po(l[1])>240)?/Transport : A\d a plus de 20 pi de long/.test(await texte("#se-alerte"))&&await p.locator("#se-liste .trop").count()>0:true),[L,await texte("#se-alerte")]);
 await T("#se-plus");await pause(400);verifier("« + Joint » coupe la plus longue",(await joints()).length===n,await liste());
 await T("#se-auto");await pause(400);verifier("les joints automatiques reviennent",(await joints()).join()===J.join()&&!(await plan()).niveaux[0].joints&&await p.isHidden("#se-auto"),await joints());
 // Un camion plus court ; un nombre absurde ne passe pas.
 await T("#b-long");await taper(14);const C=await liste();verifier("des sections d’au plus 14 pi",C.every(l=>po(l[1])<=168)&&C.reduce((s,l)=>s+po(l[1]),0)===480,C);await T("#b-long");await taper(3);verifier("3 pi ne passe pas",/de 8 pi à 60 pi/.test(await texte("#avis span"))&&(await plan()).bat.long===168,await texte("#avis span"));
 // Annuler ramène le camion d'avant ; recharger la page garde tout.
 await p.locator('#z-retour [data-r="-1"]').first().click();await pause(500);verifier("Annuler ramène 20 pi",(await plan()).bat.long===240,(await plan()).bat);
 await T('#se-joints [data-j="0"]');await taper(11);await p.reload();await pause(1200);await mur(0);verifier("la page rechargée garde le joint",(await joints())[0]===132,await joints());
 verifier("rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 // Un mur trop haut pour le camion.
 await T('#H [data-x="0"]');await taper(17);await pause(400);await mur(0);verifier("un mur de 17 pi ne passe pas couché dans 16 pi, et la page le dit",/plus de 16 pi de haut/.test(await texte("#se-alerte")),await texte("#se-alerte"));await T('#H [data-x="8"]');await pause(500);
 // Les fiches : une page de plan, puis une page par section. Le classeur a sa feuille.
 if(!tel){const attendus=+(await texte("#n-usine")).match(/^(\d+) section/)[1];const fichier=async id=>{await p.evaluate(()=>{window.__fichiers.length=0});await p.evaluate(i=>document.querySelector(i).click(),id);for(let i=0;i<300&&!await p.evaluate(()=>window.__fichiers.length);i++)await pause(100);return Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64")};
  const d=(await fichier("#f-pdf")).toString("latin1"),flux=[...d.matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")),mots=s=>[...s.matchAll(/<([0-9a-f]+)> Tj/gi)].map(m=>Buffer.from(m[1],"hex").toString("latin1")),P=flux.map(mots),titre=q=>q.find(t=>/^(Section |Sections de murs|Mur )/.test(t))||"";
  verifier("une page par section, et leur plan",P.filter(q=>/^Section /.test(titre(q))).length===attendus&&P.filter(q=>/^Sections de murs/.test(titre(q))).length===1,[attendus,P.map(titre)]);verifier("rien d’absurde dans les fiches",!/NaN|undefined|null/.test(P.flat().join(" ")));
  const et=(await fichier("#b-etiquettes")).toString("latin1"),F=[...et.matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(mots);verifier("une étiquette par section, dix par feuille",F.length===Math.ceil(attendus/10)&&F.flat().filter(t=>/^\d+ de \d+$/.test(t)).length===attendus,[F.length,F.flat().slice(0,12)]);
  const x=await fichier("#c-excel"),noms=[];for(let i=0;(i=x.indexOf("PK\x03\x04",i,"latin1"))>=0;){const m=x.readUInt16LE(i+8),t=x.readUInt32LE(i+18),a=x.readUInt16LE(i+26),b=x.readUInt16LE(i+28),f=x.toString("utf8",i+30,i+30+a),c=x.subarray(i+30+a+b,i+30+a+b+t);if(f==="xl/workbook.xml")noms.push((m?zlib.inflateRawSync(c):c).toString("utf8"));i+=30+a+b+t}
  verifier("une feuille « Sections » dans le classeur",/name="Sections"/.test(noms.join("")),noms.join("").slice(0,400))}
 await T('#b-usine [data-x="0"]');await pause(500);verifier("revenu sur place, plus aucun joint",!await p.locator("#plan .joint, #elev .joint").count()&&await p.isHidden("#m-sections"));
 await fin()}
