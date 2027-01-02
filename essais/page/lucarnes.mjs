// Les lucarnes bâties par-dessus le toit : les ajouter, les glisser, les régler, ce qui les refuse et ce qui les ferait tenir, les retirer, annuler, rouvrir, les envoyer
// par lien ; leur commande, recomptée à la main ; leur fiche, le classeur et le DXF. Puis deux et trois étages, avec un toit bas à côté du grand, et les petits écrans.
// node essais/page/lucarnes.mjs [gestes|ordi|pentes|etages|largeurs]   sans rien, tout y passe.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,...d)=>console.log(ok?"juste ":"ERREUR",quoi,...d.map(v=>(typeof v==="string"?v:JSON.stringify(v)??"rien").slice(0,ok?160:900)));
const veut=q=>process.argv.length<3||process.argv.slice(2).includes(q),niv=q=>({baies:[],cloisons:null,esc:null,sens:null,H:8,...q});
// Une maison de 40 × 28 pi sur dalle, un pignon à chaque bout, sous un toit de 10/12. `o[k]` : ce que le niveau k a de plus.
const plan=(n,o={})=>({forme:{a:[0,90,180,270],l0:[480,336,480,336],v:[480,336,480,336]},pig:[0,1,0,1],niveaux:[0,1,2,3].map(k=>niv(o[k])),bat:{n,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,recul:1.125},sol:{t:n>1?1:0,prof:11.875,ep:16,portee:20},perte:{bois:10,panneaux:10,enveloppe:10},E:16,S:10});
const AVANT=()=>{const q=sessionStorage.getItem("essai");if(q){localStorage.clear();localStorage.setItem("charpente-2",q);sessionStorage.removeItem("essai")}window.__envois=[];window.__presse="";navigator.share=d=>{window.__envois.push({...d});return Promise.resolve()};navigator.canShare=()=>true;Object.defineProperty(navigator,"clipboard",{value:{writeText:t=>{window.__presse=t;return Promise.resolve()},readText:()=>Promise.resolve(window.__presse)}})};

// Ce que chaque page de cet essai sait faire.
async function page(o){
 const P=await ouvrir({faux:false,avant:AVANT,...o}),{p,cote}=P,doigt=o.w<900,pause=t=>p.waitForTimeout(t),T=async s=>{const l=typeof s==="string"?p.locator(s).first():s;await(doigt?l.tap():l.click());await pause(170)},
  enregistre=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),texte=async s=>plat(await p.textContent(s)),vu=s=>p.isVisible(s),haut=async()=>{await p.evaluate(()=>scrollTo(0,0));await pause(80)},
  outil=async t=>{await haut();await T(p.locator("#outils button",{hasText:new RegExp("^"+t.replace("+","\\+")+"$")}))};
 const saisir=async(s,pi,po,f)=>{await T(s);if(doigt)await cote(pi,po,f);else{for(const c of pi)await p.keyboard.press(c);if(po){await p.keyboard.press(" ");for(const c of po)await p.keyboard.press(c)}await p.keyboard.press("Enter")}await pause(200)};
 // Le milieu du numéro d'une lucarne, et ce que vaut un pouce à l'écran, d'après la largeur de son toit, débords compris.
 const ou=j=>p.evaluate(j=>{const r=document.querySelector(`#plan .numero.luc[data-luc="${j}"] rect`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},j),
  echelle=(j,large)=>p.evaluate(([j,l])=>document.querySelector(`#plan .lucarne[data-luc="${j}"] .pan`).getBoundingClientRect().width/l,[j,large]);
 let cdp=null;const E=async(type,x,y)=>{if(doigt){cdp??=await p.context().newCDPSession(p);return cdp.send("Input.dispatchTouchEvent",{type:{d:"touchStart",m:"touchMove",l:"touchEnd"}[type],touchPoints:type==="l"?[]:[{x,y}]})}if(type!=="l")await p.mouse.move(x,y);if(type==="d")await p.mouse.down();if(type==="l")await p.mouse.up()};
 // Tirer le numéro de la lucarne `j`, après un bref appui. Rend ce que la page dit pendant le geste.
 const tirer=async(j,dx,dy,{appui=280,pas=10,image}={})=>{const[x,y]=await ou(j);await E("d",x,y);if(doigt&&appui)await pause(appui);for(let i=1;i<=pas;i++){await E("m",x+dx*i/pas,y+dy*i/pas);await pause(18)}await pause(90);const t=await texte("#stat");if(image)await p.screenshot({path:image});await E("l",x+dx,y+dy);await pause(450);return t};
 return{...P,T,pause,enregistre,texte,vu,haut,outil,saisir,ou,echelle,tirer,lucs:async(k=0)=>(await enregistre()).niveaux[k].lucarnes,fermer:async()=>{if(await vu("#avis .fermer"))await T("#avis .fermer")},
  poser:async q=>{await p.evaluate(q=>sessionStorage.setItem("essai",q),JSON.stringify(q));await p.reload();await pause(900)},
  annuler:async(n=1,d=-1)=>{await haut();for(let i=0;i<n;i++)await T(`#z-retour [data-r="${d}"]`)},
  commande:async()=>{await p.evaluate(()=>{window.__presse="";document.querySelector("#c-copier").click()});for(let i=0;i<40&&!await p.evaluate(()=>window.__presse);i++)await pause(50);return(await p.evaluate(()=>window.__presse)).split("\n").map(plat)},
  prendre:async(b,f)=>{const[d]=await Promise.all([p.waitForEvent("download"),p.evaluate(b=>document.querySelector(b).click(),b)]);await d.saveAs(f);return fs.readFileSync(f)},
  code:()=>p.evaluate(()=>[...document.querySelectorAll("#code-liste li")].map(l=>({faux:l.className==="faux",t:l.textContent.replace(/[\u00a0\u202f]/g," ")})).filter(l=>/lucarne/i.test(l.t)))}}
// Le groupe des lucarnes d'une commande, et le reste. Un même article peut y tenir sur deux lignes.
const groupe=C=>{const i=C.findIndex(l=>/^(AJOUTÉ DU PLAN : )?LUCARNES?$/.test(l)),f=i<0?-1:C.findIndex((l,j)=>j>i&&!l);return{G:i<0?[]:C.slice(i+1,f<0?undefined:f),reste:i<0?C.slice(1):[...C.slice(1,i),...C.slice(f)]}},
 combien=(L,r)=>L.filter(l=>r.test(l)).reduce((s,l)=>s+ +l.split(" : ").at(-1).replace(/ (pi²?|feuilles?)$/,"").replace(/ /g,""),0);
const textes=o=>[...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1").replace(/\xa0/g," ").replace(/\x92/g,"’")),
 entites=o=>{const d=o.toString("latin1").split("\r\n"),E=[];for(let i=0;i+1<d.length;i+=2){if(+d[i]===0)E.push({type:d[i+1]});else if(E.length)E.at(-1)[+d[i]]??=d[i+1]}return E},
 cadre=(E,c)=>{const L=E.filter(e=>e.type==="LINE"&&e[8]===c).flatMap(e=>[[+e[10],+e[20]],[+e[11],+e[21]]]);return[0,1].flatMap(k=>[Math.min(...L.map(q=>q[k])),Math.max(...L.map(q=>q[k]))])};

// À la main, pour une lucarne à pignon de largeur `l` et de hauteur `h`, du toit de la maison à sa sablière, dont le toit a la pente du grand, 10/12 : débords de 6 po,
// chevrons de 3 1/2 po. Le dessus de son toit passe à `talon` au-dessus de la sablière ; le faîte rejoint le grand toit à `fond` de la face, et un égout, à `noue`.
const PIGNON=(l,h)=>{const s=10/12,m=Math.hypot(1,s),talon=3.5*m-Math.min(3.5,3.5*m/(3*s))*s,mi=l/2,fond=(h+talon+s*mi)/s,noue=(h+talon-6*s)/s;
 // Chaque versant est un trapèze : il va de l'égout, 6 po au-delà du mur, jusqu'au faîte, et de 6 po devant la face jusqu'à la noue, qui monte en biais.
 const large=mi+6,versant=m*large*((noue+6)+(fond+6))/2;
 return{fond,bardeaux:2*versant/144,depart:2*(noue+6)/12,faite:(fond+6)/12,noues:2*Math.hypot(large,large,large*s)/12,rives:2*m*large/12,gradins:2*h/s*m/12,pied:l/12,
  // Face et joues : un rectangle jusqu'à la sablière et un triangle sous le pignon, moins la fenêtre ; deux triangles rectangles. Ils montent jusque sous les panneaux du toit.
  haut:h+talon,mi,couvert:m*(l*(h+talon)/s+mi*mi)/144}};

for(const[nom,w,h,port,theme]of[["gestes",390,844,8890,"light"],["ordi",1280,860,8891,"dark"]]){if(!veut(nom))continue;console.log("== un étage,",w,theme);
 const Q=await page({w,h,port,theme}),{p,T,pause,enregistre,texte,vu,haut,outil,saisir,echelle,tirer,lucs,fermer,annuler,commande,prendre,code}=Q;
 await Q.poser(plan(1));const c0=await commande();
 verifier("aucune lucarne au départ",!(await enregistre()).niveaux.some(n=>"lucarnes"in n)&&!await p.locator("[data-luc]").count()&&!c0.some(l=>/lucarne/i.test(l)));
 // Le bouton suit le mur : sous un versant, oui ; sous un pignon, non.
 const mur=l=>T(p.locator("#lettres button",{hasText:new RegExp("^"+l+"$")})),bouton='#ajouts [data-t="lucarne"]';await mur("B");const surB=await vu(bouton);await mur("A");verifier("« + Lucarne » sur un mur sous un versant, pas sous un pignon",!surB&&await vu(bouton));
 await outil("Toit");await outil("+ Lucarne");let q=(await lucs())[0];
 verifier("posée au milieu du mur A, 5 pi de large, à 2 pi du mur",q.m===0&&q.a===210&&q.l===60&&q.r===24&&q.h===54&&q.p===1,q);
 verifier("la fiche la montre",await texte("#m-titre")==="Lucarne L1, 5 pi de large"&&await vu("#m-lucarne")&&!await vu("#ajouts"),await texte("#m-titre"));
 verifier("la page dit ce qu'elle est",/par-dessus le toit : sous elle, le revêtement reste entier et le comble n’est pas habité/.test(await texte("#avis")),await texte("#avis"));await fermer();
 verifier("aucun reproche",!await texte("#l-alerte")&&!await texte("#l-avis")&&!await vu("#l-corriger"),await texte("#l-alerte"),await texte("#l-avis"));
 // Glisser : le long du mur, vers le faîte, contre le bout, sur l'autre versant. `a` et `r` suivent le doigt, au pouce rond près et à une attache de repère.
 await haut();const z=await echelle(0,72);let t=await tirer(0,48,1,{image:`lucarne-${w}-glisse.png`}),q1=(await lucs())[0];
 verifier("glissée à droite, de ce que le doigt a fait",Math.abs(q1.a-210-48/z)<12&&q1.r===24&&q1.p===1&&/^L1, mur A : .* du coin gauche, .* de l’autre, à 2 pi du mur\.$/.test(t),t,q1,48/z);
 t=await tirer(0,1,-15);let q2=(await lucs())[0];verifier("vers le faîte : son recul n'est plus celui que la page propose",Math.abs(q2.r-24-15/z)<12&&q2.r>24&&q2.a===q1.a&&!("p"in q2),t,q2);
 // Contre la rive : elle s'arrête, et la page dit pourquoi.
 t=await tirer(0,900/3,0);let q3=(await lucs())[0];verifier("au bout du toit, elle s'arrête",q3.m===0&&q3.a<=480-60&&q3.a>360&&/s’arrête à .* du coin gauche : plus loin, elle touche la rive du pignon\.$/.test(t),t,q3);
 await annuler();verifier("Annuler la ramène d'un geste",JSON.stringify((await lucs())[0])===JSON.stringify(q2),(await lucs())[0]);
 {const y=-(336-2*24-60)*z*.75;t=await tirer(0,4,y);q3=(await lucs())[0];verifier("de l'autre côté du faîte, elle change de mur",q3.m===2&&/^L1, mur C/.test(t)&&/^Lucarne L1/.test(await texte("#m-titre"))&&/Mur C\./.test(await texte("#m-note")),t,q3);await p.screenshot({path:`lucarne-${w}-plan.png`});await annuler()}
 if(w<900){const l0=JSON.stringify(await lucs());await tirer(0,0,-130,{appui:0,pas:6});verifier("un balayage fait défiler la page, la lucarne reste là",JSON.stringify(await lucs())===l0&&await p.evaluate(()=>scrollY)>40,await p.evaluate(()=>scrollY));await haut()}
 await annuler(2);verifier("trois gestes, trois pas",JSON.stringify((await lucs())[0])===JSON.stringify(q),(await lucs())[0]);

 // Le clavier : une valeur saisie reste, et ne change qu'elle.
 await saisir('#l-cotes [data-h="l"]',"6");q=(await lucs())[0];verifier("6 pi de large, et 4 pi 6 po de haut encore proposés",q.l===72&&q.h===54&&q.p===1&&/proposée/.test(await texte('#l-cotes [data-h="h"]')),q);
 await saisir('#l-cotes [data-h="h"]',"4");q=(await lucs())[0];verifier("4 pi de haut : ce n'est plus une proposition",q.h===48&&!("p"in q)&&!/proposée/.test(await texte("#l-cotes")),q,await texte("#l-cotes"));
 // Les trois vues de sa charpente : chacune se dessine, avec ses cotes.
 {const R=[];for(const v of["cote","dessus","face"]){await T(`#l-vue [data-x="${v}"]`);R.push(await p.evaluate(()=>{const s=document.querySelector("#elev");return[s.querySelectorAll("path").length,[...s.querySelectorAll("text")].map(t=>t.textContent).join(" ")]}))}verifier("sa charpente, vue de trois côtés",R.every(([n])=>n>8)&&/6'-0"|6’-0”|6'-0/.test(R[2][1]),R.map(r=>r.join(" : ")))}
 // Un seul versant, sa pente, ses chevrons, son débord, sa fenêtre : « Auto » et ce qui est d'usage ne s'enregistrent pas.
 await T('#l-t [data-x="1"]');q=(await lucs())[0];verifier("un seul versant",q.t===1&&/Un seul versant de 4\/12/.test(await texte("#l-note")),await texte("#l-note"));await T('#l-s [data-g="1"]');verifier("pente de 5/12",(await lucs())[0].s===5&&await texte("#l-pente")==="5/12",(await lucs())[0]);
 await T('#l-s [data-g="0"]');await T('#l-t [data-x="0"]');await T('#l-c [data-x="6"]');await T('#l-d [data-x="0"]');await T('#l-f [data-x="0"]');q=(await lucs())[0];verifier("chevrons 2 × 6, aucun débord, sans fenêtre",q.c===6&&q.d===0&&q.f===0&&!("t"in q)&&!("s"in q)&&/Sans fenêtre/.test(await texte("#l-note"))&&!await vu("#l-fen"),q,await texte("#l-note"));
 await T('#l-c [data-x=""]');await T('#l-d [data-x="6"]');await T('#l-f [data-x=""]');q=(await lucs())[0];verifier("« Auto » ne s'enregistre pas",Object.keys(q).sort().join()==="a,h,l,m,r",q);
 await saisir('#l-fen [data-h="fl"]',"36");q=(await lucs())[0];verifier("une fenêtre de 36 po saisie",q.f?.l===36&&q.f.h>20,q,await texte("#l-fen"));await T('#l-f [data-x=""]');

 // Trop haute : la valeur reste, la page dit pourquoi elle ne tient pas et ce qui la ferait tenir, et rien n'en est commandé.
 await saisir('#l-cotes [data-h="h"]',"9");q=(await lucs())[0];const refus=await texte("#l-alerte");
 verifier("9 pi de haut : gardés et refusés en clair",q.h===108&&/^Elle ne tient pas : elle dépasse le faîte.* Elle n’est ni bâtie ni comptée\.$/.test(refus)&&await vu("#l-corriger button"),q,refus);
 {const C=await commande(),{G}=groupe(C),K=await code();verifier("rien n'en est commandé, et la commande le dit",!G.length&&C.some(l=>/Lucarne L1 : elle ne tient pas/.test(l)),C.filter(l=>/lucarne/i.test(l)));verifier("« Selon le Code » ne la donne pas pour bonne",K.every(l=>l.faux),K)}
 await haut();await p.screenshot({path:`lucarne-${w}-refusee.png`});const offres=await p.evaluate(()=>[...document.querySelectorAll("#l-corriger button")].map(b=>b.textContent));await T("#l-corriger button");verifier("le premier bouton la fait tenir, et rien d'autre ne change",!await texte("#l-alerte")&&(({h,r,l,...o})=>JSON.stringify(o))((await lucs())[0])===(({h,r,l,...o})=>JSON.stringify(o))(q),offres,(await lucs())[0]);await annuler();
 // Hors du mur : même chose.
 await saisir('#l-cotes [data-h="h"]',"4");await saisir('#l-cotes [data-h="a"]',"38");verifier("38 pi du coin : gardés et refusés",(await lucs())[0].a===456&&/rive du pignon/.test(await texte("#l-alerte")),await texte("#l-alerte"));await T("#l-corriger button");verifier("ramenée au plus près",(await lucs())[0].a<=414&&(await lucs())[0].a>360&&!await texte("#l-alerte"),(await lucs())[0]);

 // Retirer, annuler, rouvrir.
 await T("#l-retirer");verifier("retirée, et il n'en reste rien dans le plan",!(await enregistre()).niveaux.some(n=>"lucarnes"in n)&&/Lucarne L1 retirée\./.test(await texte("#avis")),await texte("#avis"));
 verifier("la commande est celle d'avant",JSON.stringify(groupe(await commande()).reste)===JSON.stringify(c0.slice(1)));await T("#avis .bouton");verifier("« Annuler » la remet",(await lucs())?.length===1);

 // ── La commande, recomptée à la main ── Deux lucarnes pareilles de 5 pi sur 4 pi 6 po, à 2 pi du mur A.
 await Q.poser({...plan(1,{0:{lucarnes:[{m:0,a:120,l:60,p:1,r:24,h:54},{m:0,a:300,l:60,p:1,r:24,h:54}]}}),o:"plan"});verifier("rouverte, les deux y sont",(await lucs()).length===2&&await p.locator("#lettres [data-luc]").count()===2,await texte("#lettres"));
 {const C=await commande(),{G,reste}=groupe(C),M=PIGNON(60,54),perte=(v,x)=>Math.ceil(2*v*1.1-1e-6)===x||2*v*1.1===x,lu=r=>combien(G,r),F=(60*M.haut+M.mi*M.mi*10/12-48*38)/144,J=M.haut*M.haut/(2*10/12)/144,
   L=[["bardeaux",/^- Bardeaux/,M.bardeaux],["bande de départ",/^- Bande de départ/,M.depart],["faîtière",/^- Faîtière/,M.faite],["noues",/^- Membrane de noue/,M.noues],["solin à gradins",/^- Solin à gradins/,M.gradins],["solin au pied",/^- Solin au pied/,M.pied],["larmier",/^- Larmier/,M.depart+M.rives],["fascia",/^- Fascia/,M.depart+M.rives]];
  verifier("toit, noues et solins, à la main",L.every(([,r,v])=>perte(v,lu(r))),L.map(([n,r,v])=>`${n} ${lu(r)} (${(2*v*1.1).toFixed(2)})`).join(" ; "));
  // Le revêtement s'arrête sous les panneaux du toit, que la main compte avec lui : 8 % d'écart au plus.
  const rev=2*(F+2*J)*1.1;verifier("revêtement, à la main",lu(/^- Revêtement extérieur/)<=rev&&lu(/^- Revêtement extérieur/)>rev*.9,lu(/^- Revêtement extérieur/),rev);verifier("deux fenêtres de 48 × 38",G.some(l=>/^- Fenêtre \(ouverture brute 48 × 38 po.*\) : 2$/.test(l)),G.filter(l=>/Fen/.test(l)));
  const b=combien(c0,/^- Bardeaux/)-combien(reste,/^- Bardeaux/);verifier("le grand toit a moins de bardeaux, de ce qu'elles couvrent",Math.abs(b-2*M.couvert*1.1)<2.5&&reste.some(l=>/^- Bardeaux \(moins .* sous les lucarnes\)/.test(l)),b,2*M.couvert*1.1);
  const a=c0.slice(1),d=[...a.filter(l=>!reste.includes(l)),...reste.filter(l=>!a.includes(l))].filter(l=>!/^Conformité au Code/.test(l));verifier("et rien d'autre ne change",d.every(l=>/^- (Bardeaux|Membrane sous les bardeaux)/.test(l)),d);
  verifier("leur poids et la neige restent à confirmer",C.some(l=>/^- Attaches des lucarnes au toit .* : à confirmer$/.test(l))&&(await code()).some(l=>!l.faux&&/poids.*neige|neige.*poids/.test(l.t))&&!(await code()).some(l=>l.faux),(await code()).map(l=>l.t))}
 // Par formules : le groupe s'ajoute à la fin, le reste est le même.
 await p.evaluate(()=>document.querySelector('#q-liste [data-x="formules"]').click());await pause(250);{const C=await commande();const{G}=groupe(C);verifier("dans la liste par formules aussi, et ce qui manque n'y vaut pas zéro",combien(G.map(l=>l.replace(/ un$/,"")),/^- Fenêtre/)===2&&G.some(l=>/^- Bardeaux/.test(l))&&G.some(l=>/^- Attaches .* : à confirmer$/.test(l))&&!G.some(l=>/ : 0\b/.test(l)),G)}await p.evaluate(()=>document.querySelector('#q-liste [data-x="plan"]').click());await pause(200);

 // ── Les fiches, le classeur, le DXF ──
 {const o=textes(await prendre("#f-pdf",`lucarnes-${w}.pdf`)),tout=o.join(" | ");verifier("leur fiche : une seule pour deux pareilles, son traçage, sa liste de coupe",o.filter(t=>/^Lucarnes L1 et L2/.test(t)).length>=1&&/Traçage/.test(tout)&&/Liste de coupe, pour une seule/.test(tout)&&/Gracieuseté de Constructo AI/.test(tout),o.filter(t=>/ucarne/.test(t)));
  verifier("la fiche des fermes avertit leur fabricant",/lucarnes? .*fabricant|fabricant.*lucarne/i.test(tout),o.filter(t=>/fabricant/i.test(t)));verifier("ni NaN ni mot vide",!/NaN|undefined|null/.test(tout),tout.match(/.{40}(NaN|undefined|null).{20}/)?.[0]||"");
  const d=entites(await prendre("#c-dxf",`lucarnes-${w}.dxf`)),M=cadre(d,"TOIT-MURS"),L=cadre(d,"TOIT-LUCARNES"),f=PIGNON(60,54).fond,v=[120-6,300+66,24-6,24+f];verifier("DXF : à leur place sur le toit",v.every((x,i)=>Math.abs(x-(L[i]-M[i<2?0:2]))<.1),L.map((x,i)=>x-M[i<2?0:2]),v);
  // Cinq côtés au contour, noues comprises, la face et les deux joues, le faîte : rien de plus.
  {const n=d.filter(e=>e[8]==="TOIT-LUCARNES"&&e.type==="LINE").length;verifier("DXF : neuf traits par lucarne, aucun en double",n===18,n)}
  const x=await prendre("#c-excel",`lucarnes-${w}.xlsx`);verifier("le classeur se fait",x.length>20000&&x.subarray(0,2).toString()==="PK",x.length);
  const c=await prendre("#c-decoupe",`lucarnes-${w}-coupe.pdf`).catch(()=>null);if(c)verifier("le plan de coupe a leurs planches et leurs panneaux",/ucarne/.test(textes(c).join(" ")),textes(c).filter(t=>/ucarne/.test(t)).slice(0,4))}

 // ── Le lien, ouvert ailleurs ── Et un second envoi du même plan.
 {await haut();const L0=await lucs();await T("#projet");await T("#pr-liste .plus");await T('[data-a="envoi"]');await pause(400);const u=w<900?(await p.evaluate(()=>__envois.pop())).url:await p.evaluate(()=>window.__presse);await T("#pr-fermer");
  const A=await page({w:390,h:800,port:port+20,url:"/"+u.slice(u.indexOf("#"))});await A.pause(700);const r=await A.p.evaluate(()=>{const t=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(c=>/plans|projets/.test(c)&&JSON.parse(localStorage.getItem(c))?.P)||"charpente-2"));return t.P?Object.values(t.P).sort((a,b)=>b.maj-a.maj)[0].plan:t});
  verifier("le lien garde les lucarnes",JSON.stringify(r.niveaux[0].lucarnes)===JSON.stringify(L0),r.niveaux.map(n=>n.lucarnes));verifier("et la même commande",JSON.stringify(groupe(await A.commande()).G)===JSON.stringify(groupe(await commande()).G));await A.fin()}

 // « + Une pareille », puis un modèle : il n'en garde rien.
 await T('#lettres [data-luc="1"]');await T("#l-pareille");{const L=await lucs();verifier("une troisième, pareille",L.length===3&&L[2].l===60&&L[2].r===24&&L[2].h===54&&await texte("#m-titre")==="Lucarne L3, 5 pi de large",L[2],await texte("#m-titre"))}
 await haut();await T("#projet");if(!await vu("#pr-modeles .genres"))await T("#pr-modeles summary");await p.evaluate(()=>document.querySelector('#pr-modeles [data-i="0"]').click());await pause(800);verifier("un modèle n'en garde rien",!(await enregistre()).niveaux.some(n=>n.lucarnes)&&!await p.locator("[data-luc]").count());
 await Q.fin()}

// ── Un toit à deux pentes ── 6/12 au-dessus du mur A, 9/12 au-dessus du mur C. Chaque lucarne suit la pente de son versant, et la page dit ce que le module bâtit.
if(veut("pentes")){console.log("== deux pentes");const Q=await page({w:390,h:844,port:8920}),{p,T,texte,lucs,outil,fermer,haut,tirer,echelle,prendre,code}=Q;await Q.poser({...plan(1),S:6,pentes:{f:1,p:9}});
 const mur=l=>T(p.locator("#lettres button",{hasText:new RegExp("^"+l+"$")})),pente=async()=>/(?:Toit à pignon|Un seul versant) de ([\d,]+)\/12/.exec(await texte("#l-note"))?.[1],fenetre=async()=>/Ouverture brute de (\d+) po sur (\d+) po/.exec(await texte("#l-note"))?.slice(1).map(Number)||[];
 await mur("A");await outil("Toit");await outil("+ Lucarne");await fermer();verifier("sur le versant de 6/12, un pignon de 6/12",(await lucs())[0].m===0&&await pente()==="6",await texte("#l-note"));
 const z=await echelle(0,72);let t=await tirer(0,0,-(336-2*24-60)*z*.8);let q=(await lucs())[0];verifier("glissée sur l'autre versant, elle prend ses 9/12",q.m===2&&await pente()==="9"&&!("s"in q)&&!await texte("#l-alerte"),t,q,await texte("#l-note"));await haut();await p.screenshot({path:"lucarne-deux-pentes.png"});
 // La fenêtre dite est celle que le module bâtit : sous la sablière double et le linteau de deux 2 × 6, au-dessus de la lisse et de l'appui.
 {const[l,h]=await fenetre(),place=q.h-3-5.5-1.5-(9/12*3.5+1.5*Math.hypot(1,9/12));verifier("sa fenêtre a la hauteur que laisse un toit de 9/12",l===48&&h===Math.floor(place/2)*2,[l,h],place)}
 // D'un seul versant, aussi haute et au ras du mur, elle dépasserait le faîte : la page le dit, et son premier bouton la fait tenir.
 await T('#l-t [data-x="1"]');const trop=await texte("#l-alerte");await T("#l-corriger button");verifier("à un versant : le tiers de 12 au plus",/dépasse le faîte/.test(trop)&&await pente()==="4"&&!await texte("#l-alerte"),trop,(await lucs())[0],await texte("#l-note"));await T('#l-t [data-x="0"]');
 await mur("A");await outil("+ Lucarne");verifier("une autre sur le mur A : 6/12",(await lucs())[1].m===0&&await pente()==="6",(await lucs())[1],await texte("#l-note"));
 {const x=textes(await prendre("#f-pdf","lucarnes-deux-pentes.pdf")).join(" | ");verifier("deux fiches, chacune avec sa pente",/Lucarne L1 \|/.test(x)&&/Lucarne L2 \|/.test(x)&&/Chevrons 2 × 4 : coupes d’aplomb à 9\/12/.test(x)&&/Chevrons 2 × 4 : coupes d’aplomb à 6\/12/.test(x)&&/pied à 9\/12/.test(x)&&/pied à 6\/12/.test(x),x.match(/Chevrons 2 × \d : coupes[^|]{0,40}|Poteaux : pied à [^|]{0,20}/g));const K=await code();verifier("et rien à corriger",!K.some(l=>l.faux),K)}
 await Q.fin()}

// ── Deux et trois étages, un toit bas à côté du grand ── Le 2e étage s'arrête à 16 pi du mur B : le rez-de-chaussée garde là son propre toit. Puis le 3e s'arrête encore 16 pi
// plus loin : trois toits, l'un plus haut que l'autre.
if(veut("etages")){const rec=[null,192,null,null];let port=8930;for(const[n,o,toits]of[[2,{1:{rec}},[0,1]],[3,{1:{rec}},[0,2]],[3,{1:{rec},2:{rec}},[0,1,2]]]){console.log(`== ${n} étages, ${toits.length} toits`);
 const Q=await page({w:390,h:844,port:port++}),{p,T,texte,lucs,outil,fermer,commande,prendre,code,haut,tirer}=Q,der=n-1,N=["rez-de-chaussée","2e étage","3e étage"],offre=()=>p.locator("#outils button",{hasText:"+ Lucarne"}).count(),compte=async()=>(await Q.enregistre()).niveaux.slice(0,n).map(v=>v.lucarnes?.length||0);await Q.poser(plan(n,o));const c0=await commande();
 for(const k of[...Array(n).keys()]){await haut();await T(`#n-plan [data-n="${k}"]`);if(!toits.includes(k)){verifier(`${N[k]} : pas de toit, pas de lucarne`,!await offre());continue}
  if(!await offre())await outil("Toit");await outil("+ Lucarne");await fermer();const q=(await lucs(k))?.[0],L=480-192*[0,1,toits.length-1][k],no=toits.indexOf(k)+1;
  // Le mur A du niveau : `L` ; son toit à lui commence après l'étage qu'il porte, à droite des 16 pi reculés.
  verifier(`${N[k]} : elle trouve sa place d'elle-même`,q?.m===0&&!await texte("#l-alerte")&&await texte("#m-titre")===`Lucarne L${no}, 5 pi de large`&&(k===der?q.a===(L-60)/2:q.a>=L-192&&q.a<=L-60),q,await texte("#m-titre"),await texte("#l-alerte"));await haut();await p.screenshot({path:`lucarne-${n}-etages-${toits.length}-toits-${k}.png`});
  // Glissée vers le mur de l'étage : elle s'arrête avant de le toucher.
  if(!k){const t=await tirer(0,-150,0),a=(await lucs(0))[0];verifier("vers le mur de l'étage, elle s'arrête",/plus loin : elle touche un mur ou l’avant-toit de l’étage\.$|s’arrête à .* : plus loin, elle touche un mur ou l’avant-toit de l’étage\.$/.test(t)&&a.m===0&&a.a>288&&a.a<q.a,t,a)}}
 {const C=await commande(),{G,reste}=groupe(C),a=c0.slice(1),d=[...a.filter(l=>!reste.includes(l)),...reste.filter(l=>!a.includes(l))].filter(l=>!/^Conformité au Code/.test(l));verifier("elles sont commandées ensemble",combien(G,/^- Fenêtre/)===toits.length,G.filter(l=>/Fen/.test(l)));verifier("et rien d'autre ne change que les bardeaux",d.every(l=>/^- (Bardeaux|Membrane sous les bardeaux)/.test(l)),d);const K=await code();verifier("rien à corriger",!K.some(l=>l.faux),K)}
 {const t=textes(await prendre("#f-pdf",`lucarnes-${n}-etages-${toits.length}.pdf`)).join(" | "),nos=toits.map((_,i)=>"L"+(i+1)),[bas,grand]=[0,der].map(k=>`mur A, ${N[k]}`),pareilles=`Lucarnes L1 et ${nos.at(-1)}`;
  // Celle du toit du milieu est plus petite, faute de place : elle a sa propre fiche.
  verifier("une fiche pour deux pareilles, avec leurs deux niveaux",t.includes(pareilles)&&t.includes(`5 pi de large, ${bas} ; ${grand}`)&&(toits.length<3||t.includes("| Lucarne L2 |")&&t.includes(`5 pi de large, mur A, ${N[1]} |`)),t.match(/[^|]*de large, mur[^|]*/g));
  const d=entites(await prendre("#c-dxf",`lucarnes-${n}-etages-${toits.length}.dxf`));verifier("et le DXF les a toutes",d.filter(e=>e[8]==="TOIT-LUCARNES"&&e.type==="TEXT").map(e=>e[1]).sort().join("|")===nos.map(l=>`Lucarne ${l}, 5 pi`).join("|"),d.filter(e=>e[8]==="TOIT-LUCARNES").map(e=>e[1]||e.type))}
 // Un étage de moins : le grand toit descend, et sa lucarne le suit ; puis on revient.
 if(n>2&&toits.length<3){await p.evaluate(()=>document.querySelector('#b-n [data-x="2"]').click());await Q.pause(500);verifier("un étage de moins : la lucarne du grand toit descend avec lui",(await Q.enregistre()).niveaux.map(v=>v.lucarnes?.length||0).join()==="1,1,0,0",await compte());await Q.annuler();verifier("et Annuler la remonte",(await compte()).join()==="1,0,1",await compte())}
 // Le lien : chaque niveau garde les siennes.
 {await haut();const L=(await Q.enregistre()).niveaux.map(v=>v.lucarnes);await T("#projet");await T("#pr-liste .plus");await T('[data-a="envoi"]');await Q.pause(400);const u=(await p.evaluate(()=>__envois.pop())).url;await T("#pr-fermer");const A=await page({w:390,h:800,port:port+20,url:"/"+u.slice(u.indexOf("#"))});await A.pause(700);
  const C=await A.commande();verifier("ouvert ailleurs par un lien : la même commande",JSON.stringify(C.slice(1))===JSON.stringify((await commande()).slice(1))&&L.filter(Boolean).length===toits.length,C.length);await A.fin()}
 await Q.fin()}}

// ── Les petits écrans ── La fiche, le clavier et le plan, en clair et en sombre : rien ne déborde, aucun mot n'est coupé.
if(veut("largeurs")){let port=8940;for(const[w,h]of[[320,600],[360,740],[390,844],[412,860]])for(const theme of["light","dark"]){if(w===360&&theme==="dark")continue;
 const Q=await page({w,h,port:port++,theme}),{p,T,outil,fermer,haut,texte}=Q;await Q.poser(plan(2,{0:{lucarnes:[{m:0,a:372,l:60,p:1,r:24,h:54}]},1:{rec:[null,192,null,null],lucarnes:[{m:0,a:60,l:60,p:1,r:24,h:54},{m:0,a:156,l:72,r:24,h:108}]}}));
 await T('#n-plan [data-n="1"]');await outil("Toit");
 const debords=()=>p.evaluate(()=>{const o=[],W=document.documentElement;if(W.scrollWidth>innerWidth)o.push("la page déborde de "+(W.scrollWidth-innerWidth));
  for(const c of document.querySelectorAll("#m-lucarne .choix,#m-lucarne .distances,#m-lucarne .moments,#outils .choix,#outils .bouton,#lettres")){if(!c.offsetWidth)continue;const q=c.getBoundingClientRect();if(q.right>innerWidth+.5||q.left<-.5)o.push("hors cadre : "+(c.id||c.className)+" « "+c.textContent.slice(0,30)+" »");
   for(const b of c.matches("button")?[c]:c.querySelectorAll("button")){const g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(t.width&&(t.left<k.left+.5||t.right>k.right-.5))o.push("serré : « "+b.textContent+" »")}}
  // Les rangées de réglages d'une même fiche s'alignent à droite.
  const d=[...document.querySelectorAll("#m-lucarne .ligne>.choix")].filter(c=>c.offsetWidth).map(c=>Math.round(c.getBoundingClientRect().right));if(new Set(d).size>1)o.push("rangées mal alignées : "+d);return o});
 // Sur le plan, aucune étiquette n'en couvre une autre : lettres et cotes des murs, numéros et mesures des lucarnes, repères des fermes.
 const couverts=()=>p.evaluate(()=>{const o=[],L=[];for(const t of document.querySelectorAll("#plan text")){const q=t.previousElementSibling,r=(q?.tagName==="rect"?q:t).getBoundingClientRect();if(r.width)L.push({t:t.textContent,r,g:t.parentNode})}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].r,b=L[j].r,x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>2&&y>2&&L[i].g!==L[j].g)o.push(`« ${L[i].t} » et « ${L[j].t} » : ${Math.round(x)} × ${Math.round(y)}`)}return o});
 const R=[];for(const j of[0,1]){await T(`#lettres [data-luc="${j}"]`);R.push(...(await debords()).map(t=>`L${j+2} ${t}`));await p.evaluate(()=>document.querySelector("#s-murs").scrollIntoView());await Q.pause(150);await p.screenshot({path:`lucarne-${w}-${theme}-fiche${j}.png`,fullPage:false});
  if(!j){await p.evaluate(()=>document.querySelector("#l-note").scrollIntoView({block:"end"}));await Q.pause(150);await p.screenshot({path:`lucarne-${w}-${theme}-bas.png`})}
  await haut();await p.screenshot({path:`lucarne-${w}-${theme}-plan${j}.png`});R.push(...(await couverts()).map(t=>`plan L${j+2} ${t}`))}
 await T('#l-cotes [data-h="a"]');R.push(...(await debords()).map(t=>"clavier "+t));await p.screenshot({path:`lucarne-${w}-${theme}-clavier.png`});if(await p.isVisible("#k-fermer"))await T("#k-fermer");
 // Tout ce qui s'écrit sur le plan y tient, et deux mots ne se couvrent pas.
 const S=await p.evaluate(()=>{const s=document.querySelector("#plan").getBoundingClientRect(),L=[...document.querySelectorAll("#plan text")].map(t=>({t:t.textContent,r:t.getBoundingClientRect()})).filter(q=>q.r.width),o=[];for(const q of L)if(q.r.left<s.left-1||q.r.right>s.right+1||q.r.top<s.top-1||q.r.bottom>s.bottom+1)o.push("coupé : "+q.t);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].r,b=L[j].r,x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>3&&y>5)o.push(`« ${L[i].t} » sur « ${L[j].t} »`)}return o});
 verifier(`${w} points, ${theme}`,!R.length&&!S.length,R,S);await Q.fin()}}
