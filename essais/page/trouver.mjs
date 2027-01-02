// Trouver un modèle : le texte qu'on tape, les quatre choix, les genres, et ce que la page répond quand rien ne convient. Au téléphone, puis à l'ordinateur.
import {ouvrir} from "./commun.mjs"; import {plat} from "./juger.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+(typeof d==="string"?d:JSON.stringify(d)).slice(0,400));
const{p,fin}=await ouvrir({port:8420,w:390,h:844});p.setDefaultTimeout(60000);
const pause=ms=>p.waitForTimeout(ms),L=await p.evaluate(()=>Maisons.LISTE.map(({nom,dit,cadre,bat})=>({nom,dit,cadre,n:bat.n,ss:!!bat.ss}))),G=await p.evaluate(()=>Maisons.GENRES.map(([,l])=>l)),n=L.length,
 vus=()=>p.evaluate(()=>[...document.querySelectorAll("#pr-modeles [data-i]")].filter(b=>b.offsetWidth).map(b=>+b.dataset.i)),taper=async s=>{await p.fill("#mo-texte",s);await pause(300)},choisir=async(k,v)=>{await p.selectOption(`#mo-choix [data-k="${k}"]`,String(v));await pause(80)},
 dit=async()=>await p.isVisible("#mo-dit")?plat(await p.textContent("#mo-dit")):"",comptes=async()=>(await p.locator("#pr-modeles .genres small").allTextContents()).map(Number),genre=async g=>{await p.tap(`#pr-modeles .genres [data-g="${g}"]`);await pause(80)},
 ouvrirTiroir=async()=>{await p.evaluate(()=>scrollTo(0,0));await pause(100);await p.tap("#projet");await pause(200);if(!await p.isVisible("#pr-modeles .genres"))await p.tap("#pr-modeles summary");await pause(300)},noms=l=>l.map(i=>L[i].nom);

await ouvrirTiroir();verifier("sans rien demander, tous sont là, et la page ne dit rien",(await vus()).length===n&&!await dit()&&!await p.isVisible("#mo-choix")&&!await p.isVisible("#mo-tout"));
verifier("ouvrir les modèles ne fait pas sortir le clavier",await p.evaluate(()=>document.activeElement?.id!=="mo-texte"));
// ── Le texte ──
await taper("24x24");{const V=await vus(),attendus=L.filter(m=>/24 × 24 pi/.test(plat(m.dit))).length;verifier("« 24x24 » trouve tous les 24 × 24 pi, et rien d'autre",V.length===attendus&&V.every(i=>/24 × 24 pi/.test(plat(L[i].dit))),noms(V));verifier("la page dit combien",await dit()===(attendus>1?attendus+" modèles.":"1 modèle."),await dit())
 const C=await comptes();verifier("chaque genre dit combien y répondent",C[0]===V.length&&G.every((l,k)=>C[k+1]===V.filter(i=>l.includes(L[i].nom)).length),C)}
await taper("ecurie");const sans=await vus();await taper("ÉCURIE");verifier("accents et majuscules ne comptent pas",sans.length>=1&&(await vus()).join()===sans.join(),noms(sans));
await taper("trois chambres");const mots=await vus();await taper("3 chambres");verifier("« 3 chambres » et « trois chambres » se valent",mots.length>3&&(await vus()).join()===mots.join(),[mots.length,(await vus()).length]);
await taper("3 chambres garage");{const V=await vus();verifier("deux mots à la fois : il faut les deux",V.length>0&&V.length<mots.length&&V.every(i=>mots.includes(i)),noms(V))}
// ── Les choix ──
await p.tap("#mo-tout");await pause(150);verifier("« Tout effacer » les ramène tous",(await vus()).length===n&&await p.inputValue("#mo-texte")===""&&!await dit());
await p.tap("#mo-filtres");await pause(100);verifier("« Filtres » montre les quatre choix",await p.locator("#mo-choix select").count()===4&&await p.isVisible("#mo-choix")&&await p.getAttribute("#mo-filtres","aria-expanded")==="true");
await choisir("etages",2);verifier("deux étages",(await vus()).every(i=>L[i].n===2)&&(await vus()).length===L.filter(m=>m.n===2).length,noms(await vus()));
await choisir("fond",1);await choisir("facade",28);verifier("avec sous-sol, sur 28 pi de façade au plus",(await vus()).length===L.filter(m=>m.n===2&&m.ss&&m.cadre[0]<=28).length&&(await vus()).every(i=>L[i].ss&&L[i].cadre[0]<=28),noms(await vus()));
verifier("« Filtres » dit combien de choix sont faits",plat(await p.textContent("#mo-filtres"))==="Filtres3",await p.textContent("#mo-filtres"));
await p.tap("#mo-filtres");await pause(80);verifier("rangés, les choix restent faits",!await p.isVisible("#mo-choix")&&(await vus()).every(i=>L[i].n===2));
// ── Rien ne convient ──
await p.tap("#mo-tout");await taper("zzz");verifier("rien ne répond : la page le dit",!(await vus()).length&&/^Aucun modèle/.test(await dit())&&plat(await p.textContent("#mo-tout"))==="Tout effacer",await dit());
await taper("43x29");{const V=await vus(),loin=i=>{const[l,q]=L[i].cadre;return Math.min(Math.max(Math.abs(l-43),Math.abs(q-29)),Math.max(Math.abs(l-29),Math.abs(q-43)))};verifier("une grandeur qu'aucun n'a : les plus proches",V.length>0&&V.length<=8&&V.every(i=>loin(i)<=6)&&/^Aucun modèle de 43 × 29 pi : voici les plus proches/.test(await dit()),[await dit(),noms(V)])}
await taper("24x24");{const k=G.findIndex(l=>!l.some(m=>/24 × 24 pi/.test(plat(L.find(q=>q.nom===m).dit))));if(k>=0){await genre(k+1);verifier("rien dans ce genre, mais ailleurs",!(await vus()).length&&/^Rien dans ce genre, mais \d+ ailleurs/.test(await dit()),await dit());await p.tap("#mo-tout");await pause(120);verifier("« Tous les genres » garde ce qu'on cherche",await p.inputValue("#mo-texte")==="24x24"&&(await vus()).length>0&&await p.getAttribute('#pr-modeles .genres [data-g="0"]',"aria-pressed")==="true")}}
// ── Aller et retour ── Un modèle s'ouvre, et la recherche attend telle quelle quand on revient en choisir un autre.
{const V=await vus();await p.tap(`#pr-modeles [data-i="${V[0]}"]`);await pause(900);verifier("le modèle trouvé s'ouvre",plat(await p.textContent("#p-nom"))===L[V[0]].nom);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{});await ouvrirTiroir();verifier("la recherche est restée",await p.inputValue("#mo-texte")==="24x24"&&(await vus()).join()===V.join())}
await p.focus("#mo-texte");await p.keyboard.press("Escape");await pause(250);verifier("« Échap » efface d'abord le texte",await p.inputValue("#mo-texte")===""&&await p.isVisible("#projets")&&(await vus()).length===n);await p.keyboard.press("Escape");await pause(150);verifier("puis ferme",!await p.isVisible("#projets"));
// ── Les largeurs ── Aucun mot coupé, rien ne déborde, en clair et en sombre.
await ouvrirTiroir();if(!await p.isVisible("#mo-choix"))await p.tap("#mo-filtres");await taper("43x29");
const coupes=()=>p.evaluate(()=>{const t=document.querySelector(".tiroir"),c=document.createElement("canvas").getContext("2d"),r=[];for(const e of[document.documentElement,t])if(e.scrollWidth>e.clientWidth)r.push("débordement de "+(e.scrollWidth-e.clientWidth));
 for(const s of t.querySelectorAll("#mo-choix select")){const g=getComputedStyle(s);c.font=`${g.fontWeight} ${g.fontSize} ${g.fontFamily}`;const w=c.measureText(s.options[0].textContent).width,l=s.clientWidth-parseFloat(g.paddingLeft)-parseFloat(g.paddingRight)-20;if(w>l)r.push(s.options[0].textContent+" coupé")}
 {const s=t.querySelector("#mo-texte"),g=getComputedStyle(s);c.font=`${g.fontWeight} ${g.fontSize} ${g.fontFamily}`;if(c.measureText(s.placeholder).width>s.clientWidth-24)r.push("l'exemple est coupé")}
 const b=[...t.querySelectorAll(".chercher > *, #mo-choix > *, .genres > *, .reponse > *")].filter(e=>e.offsetWidth).map(e=>[e.id||e.textContent,e.getBoundingClientRect()]);for(const[i,[m,a]]of b.entries())for(const[q,d]of b.slice(i+1))if(Math.min(a.right,d.right)-Math.max(a.left,d.left)>1&&Math.min(a.bottom,d.bottom)-Math.max(a.top,d.top)>1)r.push(m+" couvre "+q);
 for(const e of t.querySelectorAll("#pr-modeles button,#pr-modeles select,#mo-texte"))if(e.offsetWidth&&e.offsetHeight<44)r.push((e.id||e.textContent)+" : "+e.offsetHeight+" points de haut");return r});
for(const theme of["light","dark"])for(const w of[320,390,412,768,1280]){await p.emulateMedia({colorScheme:theme});await p.setViewportSize({width:w,height:844});await pause(150);const c=await coupes();verifier(`${w} points, ${theme==="dark"?"sombre":"clair"}`,!c.length,c)}
await p.screenshot({path:"trouver.png"});
await fin();
