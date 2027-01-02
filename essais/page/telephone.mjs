// Un téléphone tenu d'une main : la barre du bas mène à chaque partie de la page, dit où l'on est, s'efface quand il le faut et ne couvre rien.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d)),NOMS=["Dessin","Réglages","Murs","Quantités","Fiches"],TITRES=["","#b-reglages h2","#s-murs h2","#s-quantites h2","#t-imprimer"];
// Un L de 40 par 32 pi, toutes ses cotes saisies.
const maison=async(p,cote)=>{await p.tap('[data-n="L"]');for(const c of["40","20","16","12"])await cote(c);await fermer(p)},fermer=async p=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(150)};
// La page qui défile d'elle-même s'est arrêtée : quinze images de suite au même endroit. Des images, et non des millisecondes : un poste chargé en saute.
const calme=p=>p.evaluate(()=>new Promise(fini=>{let a=-1,n=0;const f=()=>{n=scrollY===a?n+1:0;a=scrollY;if(n<15)requestAnimationFrame(f);else fini(a)};requestAnimationFrame(f)}));
const bouton=(p,i)=>p.locator("#barre button").nth(i),vue=p=>p.isVisible("#barre"),ici=p=>p.evaluate(()=>[...document.querySelectorAll("#barre [aria-current]")].map(b=>b.querySelector("span").textContent).join());
// Le titre d'une partie : sous le dessin s'il reste collé, sinon en haut de l'écran, et rien ne le couvre.
const place=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect(),f=Math.max(0,document.querySelector(".fixe").getBoundingClientRect().bottom),t=document.elementFromPoint(b.left+b.width/3,b.top+b.height/2);return{sous:Math.round(b.top-f),vu:t===e||e.contains(t),bout:scrollY+innerHeight>=document.documentElement.scrollHeight-3}},s);

let port=8600;
for(const[w,h,theme]of[[320,568,"dark"],[360,740,"light"],[390,844,"light"],[412,915,"dark"],[768,1024,"light"]]){const{p,cote,fin}=await ouvrir({w,h,theme,port:port++}),n=w+" : ";
 // À 390 points, la page glisse vers sa partie ; aux autres largeurs, elle y saute, comme quand l'appareil demande moins de mouvement : c'est plus vite essayé.
 if(w!==390)await p.emulateMedia({reducedMotion:"reduce"});
 verifier(n+"pas de barre avant le premier dessin",!await vue(p));await maison(p,cote);await p.waitForTimeout(250);
 const r=await p.evaluate(()=>{const b=document.querySelector("#barre").getBoundingClientRect();return{haut:b.top,bas:b.bottom,ecran:innerHeight,large:b.width,B:[...document.querySelectorAll("#barre button")].map(e=>{const k=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e.querySelector("span"));const t=g.getBoundingClientRect();return{mot:e.querySelector("span").textContent,l:k.width,h:k.height,serre:t.left<k.left+4||t.right>k.right-4||t.bottom>k.bottom}})}});
 verifier(n+"la barre est au bas de l’écran, d’un bord à l’autre",Math.abs(r.bas-r.ecran)<1&&Math.abs(r.large-w)<1,r);
 verifier(n+"cinq boutons d’au moins 48 points, leurs mots entiers",r.B.map(b=>b.mot).join()===NOMS.join()&&r.B.every(b=>b.l>=48&&b.h>=48&&!b.serre),r.B);
 verifier(n+"au départ, on est au dessin",await ici(p)==="Dessin",await ici(p));
 for(let i=1;i<5;i++){await bouton(p,i).tap();await calme(p);const t=await place(p,TITRES[i]);verifier(n+`« ${NOMS[i]} » amène sa partie en haut`,t.vu&&(t.sous>=0&&t.sous<=30||i===4&&t.bout),t);verifier(n+`« ${NOMS[i]} » est le bouton allumé`,await ici(p)===NOMS[i],await ici(p))}
 // La fin de la page reste au-dessus de la barre.
 await p.evaluate(()=>scrollTo(0,1e7));await calme(p);const f=await p.evaluate(()=>[document.querySelector(".pied .libre").getBoundingClientRect().bottom,document.querySelector("#barre").getBoundingClientRect().top]);verifier(n+"la barre ne couvre pas la fin de la page",f[0]<=f[1],f);
 await bouton(p,0).tap();verifier(n+"« Dessin » ramène en haut",await calme(p)===0&&await ici(p)==="Dessin"&&await p.evaluate(()=>document.body.dataset.petit==null));
 // En défilant du doigt, le bouton suit.
 if(w===390||w===768){const vus=new Set();for(let y=0,m=await p.evaluate(()=>document.documentElement.scrollHeight);y<m;y+=Math.round(h*.45)){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(45);vus.add(await ici(p))}verifier(n+"en défilant, chaque bouton s’allume à son tour",[...vus].join()===NOMS.join(),[...vus]);}
 // Un avis se pose au-dessus de la barre.
 await p.evaluate(()=>document.querySelector('#b-n [data-x="2"]').click());await p.waitForTimeout(250);const a=await p.evaluate(()=>[document.querySelector("#avis").getBoundingClientRect().bottom,document.querySelector("#barre").getBoundingClientRect().top]);verifier(n+"un avis reste au-dessus de la barre",await p.isVisible("#avis")&&a[0]<=a[1],a);
 verifier(n+"rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth)<=w);
 // Texte grossi du double, comme le font les réglages d'un téléphone.
 await p.evaluate(()=>{document.documentElement.style.webkitTextSizeAdjust="200%"});await p.waitForTimeout(400);verifier(n+"texte grossi du double : rien ne déborde, la barre reste à l’écran",await p.evaluate(w=>document.documentElement.scrollWidth<=w&&innerWidth<=w&&Math.abs(document.querySelector("#barre").getBoundingClientRect().bottom-innerHeight)<1,w),await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));
 if(w<500){await p.locator('#cotes [data-i="1"]').tap();await p.waitForTimeout(250);const k=await p.evaluate(()=>{const s=document.querySelector("#k-touches .suite"),r=document.createRange();r.selectNodeContents(s);const a=r.getBoundingClientRect(),b=s.getBoundingClientRect();return{tient:a.left>=b.left&&a.right<=b.right,haut:Math.round(document.querySelector("#clavier").getBoundingClientRect().top)}});verifier(n+"texte grossi : les mots du clavier tiennent, et le plan se voit au-dessus",k.tient&&k.haut>h*.35,k)}
 await fin()}

// ── Elle s'efface devant ce qui prend le bas de l'écran, et revient après. ──
{const{p,cote,fin}=await ouvrir({w:390,h:844,port:port++});await maison(p,cote);const retour=async quoi=>{await p.waitForTimeout(150);verifier(quoi+" : elle revient",await vue(p))};
 await p.locator('#plan .lettre:has-text("B"), #plan [data-mur="1"] text').first().click({force:true});await p.waitForTimeout(450);if(!await p.isVisible("#clavier"))await p.locator('#cotes [data-i="1"]').tap();await p.waitForTimeout(150);verifier("le clavier d’une cote la remplace",await p.isVisible("#clavier")&&!await vue(p));
 const s=await p.evaluate(()=>{const a=document.querySelector("#avis");a.hidden=false;const r=[a.getBoundingClientRect().bottom,document.querySelector("#clavier").getBoundingClientRect().top];a.hidden=true;return r});verifier("un avis passe alors au-dessus du clavier",s[0]<=s[1],s);await fermer(p);await retour("clavier fermé");
 // Celui d'une mesure prise dans la fiche du mur : il s'ouvre sans remonter au dessin.
 await bouton(p,2).tap();await calme(p);await p.locator("#baies [data-l]").first().tap();await p.waitForTimeout(150);const k=await p.evaluate(()=>document.querySelector("#clavier").getBoundingClientRect().bottom-innerHeight);verifier("le clavier d’une mesure de la fiche aussi, tout entier à l’écran",await p.isVisible("#clavier")&&!await vue(p)&&Math.abs(k)<1,k);await fermer(p);await retour("mesure fermée");
 await bouton(p,0).tap();await calme(p);await p.waitForTimeout(400);const o=await p.evaluate(()=>{for(const e of document.querySelectorAll("#plan [data-baie]")){const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]}});await p.touchscreen.tap(...o);await p.waitForTimeout(300);verifier("la carte d’une ouverture aussi",await p.isVisible("#carte")&&!await vue(p));await p.tap("#o-fini");await retour("carte fermée");
 await bouton(p,4).tap();await calme(p);await p.tap("#i-entete summary");await p.waitForTimeout(120);await p.focus("#i-client");await p.waitForTimeout(120);verifier("un champ de texte aussi",!await vue(p));await p.evaluate(()=>document.activeElement.blur());await retour("champ quitté");
 // La 3D : la barre reste sous l'image, s'efface en plein écran, et ramène au plan.
 await bouton(p,0).tap();await calme(p);await p.tap('[data-o="maison"]');await p.waitForTimeout(600);verifier("en 3D, aucun bouton ne prétend qu’on est au dessin",await vue(p)&&await ici(p)==="",await ici(p));await p.tap('#z-vue [data-z="p"]');await p.waitForTimeout(200);verifier("la 3D en plein écran la cache",!await vue(p));await p.tap('#z-vue [data-z="p"]');await retour("3D réduite");
 await bouton(p,3).tap();await calme(p);const t=await place(p,TITRES[3]);verifier("de la 3D, « Quantités » y mène, et le plan revient",t.vu&&t.sous>=0&&t.sous<=30&&await p.evaluate(()=>document.querySelector("#scene").hidden),t);
 await p.emulateMedia({media:"print"});verifier("rien à l’impression",!await vue(p));await p.emulateMedia({media:"screen"});
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(250);verifier("téléphone couché : pas de barre",!await vue(p));
 await p.setViewportSize({width:960,height:900});await p.waitForTimeout(250);verifier("à 960 points, pas de barre",!await vue(p));verifier("à 960 points, la fin de la page est comme avant",await p.evaluate(()=>getComputedStyle(document.querySelector(".pied .cadre")).paddingBottom)==="30px");
 await fin()}

// ── Ce qu'on choisit vient à l'écran. Au téléphone, la lettre du mur mène à sa fiche, dans la barre et dans le clavier. ──
{const{p,cote,touches,fin}=await ouvrir({w:390,h:844,port:port++});await maison(p,cote);const lettre=()=>p.evaluate(()=>{const e=document.querySelector("#barre i");return e.textContent+(e.classList.contains("bleue")?" bleue":"")}),titre=()=>p.textContent("#m-titre");
 const toucher=async l=>{await p.waitForTimeout(400);const o=await p.evaluate(l=>{const b=[...document.querySelectorAll("#plan .lettre")].find(g=>g.querySelector("text").textContent===l).querySelector("rect").getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]},l);await p.touchscreen.tap(...o);await p.waitForTimeout(250)};
 await toucher("C");const k=await p.evaluate(()=>{const e=document.querySelector("#k-lettre"),b=e.getBoundingClientRect();return{l:b.width,h:b.height,mot:getComputedStyle(e,"::after").content,dit:e.getAttribute("aria-label"),actif:!e.disabled}});verifier("dans le clavier, la lettre du mur est le bouton de sa fiche",await p.isVisible("#clavier")&&k.actif&&k.l>=44&&k.h>=44&&/Fiche/.test(k.mot)&&k.dit==="Fiche du mur C",k);
 await p.tap("#k-fermer");await p.waitForTimeout(150);verifier("le clavier fermé, la barre montre le mur choisi",await lettre()==="C",await lettre());
 await bouton(p,2).tap();await calme(p);let t=await place(p,TITRES[2]);verifier("« Murs » mène à la fiche du mur C",/^Mur C, 16 pi/.test(await titre())&&t.vu&&t.sous>=0&&t.sous<=30,[await titre(),t]);
 await bouton(p,0).tap();await calme(p);await toucher("B");await touches("22");await p.tap("#k-lettre");await calme(p);t=await place(p,TITRES[2]);verifier("du clavier à la fiche, la cote tapée est gardée",!await p.isVisible("#clavier")&&/^Mur B, 22 pi/.test(await titre())&&t.vu&&t.sous>=0&&t.sous<=30&&await ici(p)==="Murs",[await titre(),t,await ici(p)]);
 await bouton(p,0).tap();verifier("« Dessin » ramène au plan entier",await calme(p)===0);
 // Un mur intérieur, tracé du doigt, prête son numéro.
 await p.tap('#outils [data-vue="cloisons"]');await p.waitForTimeout(400);const cdp=await p.context().newCDPSession(p),T=(type,pt)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pt?[{x:pt[0],y:pt[1]}]:[]}),c=await p.evaluate(()=>{const b=document.querySelector("#plan .sol").getBoundingClientRect();return[b.left,b.top,b.width,b.height]}),y=c[1]+c[3]*.62;
 await T("touchStart",[c[0]+4,y]);for(let i=1;i<=12;i++){await T("touchMove",[c[0]+4+(c[2]-8)*i/12,y]);await p.waitForTimeout(16)}await T("touchEnd");await p.waitForTimeout(350);verifier("un mur intérieur neuf prête son numéro, en bleu",await lettre()==="1 bleue",await lettre());
 await bouton(p,2).tap();await calme(p);verifier("et sa fiche est au bout du bouton",/^Mur intérieur 1/.test(await titre())&&(await place(p,TITRES[2])).vu,await titre());
 await fin()}
// À l'ordinateur, la colonne de droite va d'elle-même à la fiche du mur choisi sur le plan ; si on l'a sous les yeux, rien ne bouge.
{const{p,fin}=await ouvrir({w:1280,h:800,dpr:1,port:port++});await p.click('[data-n="L"]');for(const v of["40","20","16","12"]){await p.keyboard.type(v);await p.keyboard.press("Enter")}await p.keyboard.press("Escape");await p.waitForTimeout(400);
 const y=()=>p.evaluate(()=>scrollY),choisir=async l=>{await p.waitForTimeout(400);const o=await p.evaluate(l=>{const b=[...document.querySelectorAll("#plan .lettre")].find(g=>g.querySelector("text").textContent===l).querySelector("rect").getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]},l);await p.mouse.click(...o);return calme(p)},
  vu=()=>p.evaluate(()=>{const b=document.querySelector("#m-titre").getBoundingClientRect(),c=document.querySelector("#clavier"),bas=c.hidden?innerHeight:c.getBoundingClientRect().top;return b.top>=0&&b.bottom<=bas});
 verifier("ordinateur : la saisie des cotes ne fait pas défiler la colonne",await y()===0,await y());
 await p.click('#cotes [data-i="1"]');await calme(p);verifier("ordinateur : une cote touchée dans la liste non plus",await y()===0,await y());await p.keyboard.press("Escape");
 const a=await choisir("C");verifier("ordinateur : un mur touché sur le plan amène sa fiche",a>0&&/^Mur C/.test(await p.textContent("#m-titre"))&&await vu(),[a,await p.textContent("#m-titre")]);verifier("ordinateur : la lettre du clavier reste une lettre",await p.evaluate(()=>getComputedStyle(document.querySelector("#k-lettre"),"::after").content)==="none");
 await p.keyboard.press("Escape");const b=await choisir("E");verifier("ordinateur : la fiche en vue, rien ne bouge",b===a&&/^Mur E/.test(await p.textContent("#m-titre")),[a,b]);await p.keyboard.press("Escape");
 await p.evaluate(()=>document.querySelector("#ajouts").scrollIntoView({block:"center"}));const d=await y();await choisir("A");verifier("ordinateur : au milieu de la fiche, on y reste",Math.abs(await y()-d)<150&&!await vu(),[d,await y()]);await p.keyboard.press("Escape");
 await p.evaluate(()=>document.querySelector("#q-achat").scrollIntoView());await p.waitForTimeout(150);await choisir("F");verifier("ordinateur : des quantités, on y revient",await vu()&&/^Mur F/.test(await p.textContent("#m-titre")));
 await fin()}

// ── « Tout retirer » : les ouvertures que la page a proposées s'en vont d'un coup, à tous les niveaux ; celles qu'on a posées restent, et « Annuler » ramène le reste. ──
{const{p,cote,fin}=await ouvrir({w:390,h:844,port:port++});await maison(p,cote);const baies=()=>p.evaluate(()=>{const e=JSON.parse(localStorage["charpente-2"]);return[0,1].map(k=>e.niveaux[k].baies)}),dit=async()=>(await p.textContent("#m-proposees p")).replace(/[\u00a0\u202f]/g," ");
 await p.tap('#b-n [data-x="2"]');await p.waitForTimeout(250);if(await p.isVisible("#avis"))await p.tap("#avis .fermer",{timeout:3000}).catch(()=>{});await bouton(p,2).tap();await calme(p);await p.locator("#lettres button").nth(1).tap();await p.tap('#ajouts [data-t="fenetre"]');await p.waitForTimeout(250);
 const avant=await baies(),mien=avant[0].filter(b=>!b.p),n=avant[0].length-mien.length;verifier("la fiche du mur dit combien la page en a proposé, et où",mien.length===1&&n>3&&new RegExp(`proposé \\d+ portes et fenêtres \\(rez-de-chaussée et 2e étage\\)`).test(await dit()),[mien,n,await dit()]);
 await p.tap('#m-proposees [data-x="0"]');await p.waitForTimeout(250);let b=await baies();verifier("retirées d’un coup, sauf celle qu’on a posée",JSON.stringify(b)===JSON.stringify([mien,[]])&&!await p.isVisible("#m-proposees"),b);verifier("et l’avis le dit",/ouvertures proposées sont retirées/.test(await p.textContent("#avis span")));
 await p.tap("#avis .bouton.plein");await p.waitForTimeout(250);verifier("« Annuler » les ramène toutes",JSON.stringify(await baies())===JSON.stringify(avant)&&await p.isVisible("#m-proposees"),await baies());
 await p.tap('#m-proposees [data-x="1"]');await p.waitForTimeout(250);b=await baies();verifier("« Tout garder » les confirme sans les bouger",b.every(l=>l.length&&l.every(o=>!o.p))&&JSON.stringify(b[0].map(o=>[o.m,o.a,o.l]))===JSON.stringify(avant[0].map(o=>[o.m,o.a,o.l]))&&!await p.isVisible("#m-proposees"),b);
 await p.evaluate(()=>document.querySelector("#redessiner").click());await p.waitForTimeout(300);verifier("« Redessiner » : plus de contour, plus de barre",!await vue(p));
 await fin()}
