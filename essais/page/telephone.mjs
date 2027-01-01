// Un téléphone tenu d'une main : la barre du bas mène à chaque partie de la page, dit où l'on est, s'efface quand il le faut et ne couvre rien.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d)),NOMS=["Dessin","Réglages","Murs","Quantités","Fiches"],TITRES=["","#b-reglages h2","#s-murs h2","#s-quantites h2","#t-imprimer"];
// Un L de 40 par 32 pi, toutes ses cotes saisies.
const maison=async(p,cote)=>{await p.tap('[data-n="L"]');for(const c of["40","20","16","12"])await cote(c);await fermer(p)},fermer=async p=>{if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(150)};
// La page qui défile d'elle-même s'est arrêtée.
const calme=async p=>{let a=-1,n=0;for(let i=0;i<80&&n<4;i++){await p.waitForTimeout(60);const y=await p.evaluate(()=>scrollY);n=y===a?n+1:0;a=y}return a};
const bouton=(p,i)=>p.locator("#barre button").nth(i),vue=p=>p.isVisible("#barre"),ici=p=>p.evaluate(()=>[...document.querySelectorAll("#barre [aria-current]")].map(b=>b.querySelector("span").textContent).join());
// Le titre d'une partie : sous le dessin s'il reste collé, sinon en haut de l'écran, et rien ne le couvre.
const place=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect(),f=Math.max(0,document.querySelector(".fixe").getBoundingClientRect().bottom),t=document.elementFromPoint(b.left+b.width/3,b.top+b.height/2);return{sous:Math.round(b.top-f),vu:t===e||e.contains(t),bout:scrollY+innerHeight>=document.documentElement.scrollHeight-3}},s);

let port=8600;
for(const[w,h,theme]of[[320,568,"dark"],[360,740,"light"],[390,844,"light"],[412,915,"dark"],[768,1024,"light"]]){const{p,cote,fin}=await ouvrir({w,h,theme,port:port++}),n=w+" : ";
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
 const vus=new Set();for(let y=0,m=await p.evaluate(()=>document.documentElement.scrollHeight);y<m;y+=Math.round(h*.45)){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(45);vus.add(await ici(p))}verifier(n+"en défilant, chaque bouton s’allume à son tour",[...vus].join()===NOMS.join(),[...vus]);
 // Un avis se pose au-dessus de la barre.
 await p.evaluate(()=>document.querySelector('#b-n [data-x="2"]').click());await p.waitForTimeout(250);const a=await p.evaluate(()=>[document.querySelector("#avis").getBoundingClientRect().bottom,document.querySelector("#barre").getBoundingClientRect().top]);verifier(n+"un avis reste au-dessus de la barre",await p.isVisible("#avis")&&a[0]<=a[1],a);
 verifier(n+"rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth)<=w);
 // Texte grossi du double, comme le font les réglages d'un téléphone.
 await p.evaluate(()=>{document.documentElement.style.webkitTextSizeAdjust="200%"});await p.waitForTimeout(400);verifier(n+"texte grossi du double : rien ne déborde, la barre reste à l’écran",await p.evaluate(w=>document.documentElement.scrollWidth<=w&&innerWidth<=w&&Math.abs(document.querySelector("#barre").getBoundingClientRect().bottom-innerHeight)<1,w),await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));
 await fin()}

// ── Elle s'efface devant ce qui prend le bas de l'écran, et revient après. ──
{const{p,cote,fin}=await ouvrir({w:390,h:844,port:port++});await maison(p,cote);const retour=async quoi=>{await p.waitForTimeout(150);verifier(quoi+" : elle revient",await vue(p))};
 await p.locator('#plan .lettre:has-text("B"), #plan [data-mur="1"] text').first().click({force:true});await p.waitForTimeout(450);if(!await p.isVisible("#clavier"))await p.locator('#cotes [data-i="1"]').tap();await p.waitForTimeout(150);verifier("le clavier d’une cote la remplace",await p.isVisible("#clavier")&&!await vue(p));await fermer(p);await retour("clavier fermé");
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
