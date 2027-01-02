// Le plan de coupe, lu sur sa feuille : chaque planche de la commande y est, chaque pièce des murs et des terrasses une fois et une seule, et rien ne
// dépasse. Le classeur dit la même chose, rangée par rangée.
import {ouvrir} from "./commun.mjs"; import zlib from "node:zlib";
await import("../../page/debit.js"); const Debit=globalThis.Debit;
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d??null)),po=t=>{const m=plat(t).match(/^(?:(\d+) pi)?\s*(?:(\d+)?(?:\s*(\d+)\/(\d+))?)?(?: po)?$/);return m?(+m[1]||0)*12+(m[3]&&!m[2]?m[3]/m[4]:(+m[2]||0)+(m[3]?m[3]/m[4]:0)):NaN};

// ── Le partage seul ── Les cas du moteur (`metre.blood`), puis ce qui vaut pour toute liste de pièces.
const de=(l,max)=>Debit.debiter(l.map(l=>({l})),max),compte=(l,max)=>Debit.compter(de(l,max)).join();
verifier("les cas du moteur",compte([96,96])==="2,0,0,0,0,0"&&compte([96,95])==="0,0,0,0,1,0"&&compte([48,60,30])==="0,0,1,0,0,0"&&compte([204,96])==="1,0,0,0,0,1",[compte([96,96]),compte([96,95]),compte([48,60,30]),compte([204,96])]);
verifier("un 2 × 2 ne se vend pas plus long que 8 pi",compte([42,42,42],96)==="2,0,0,0,0,0"&&compte([120,42],96)==="1,0,0,0,0,1",[compte([42,42,42],96),compte([120,42],96)]);
{let g=7,faux=0;const h=()=>(g=(g*16807)%2147483647)/2147483647;for(let t=0;t<200;t++){const l=Array.from({length:1+h()*60|0},()=>Math.round((3+h()*200)*16)/16),P=de(l);if(P.flatMap(p=>p.coupes.map(c=>c.l)).sort((a,b)=>a-b).join()!==[...l].sort((a,b)=>a-b).join())faux++;for(const p of P){const s=p.coupes.reduce((s,c)=>s+c.l,0)+(p.coupes.length-1)/8;if(p.format?s>p.format+.01||p.format>96&&s<=p.format-24:p.coupes.length>1||s<=192)faux++}}
 verifier("deux cents listes au hasard : rien de perdu, et la plus courte planche qui suffit",!faux,faux)}

const {p,fin}=await ouvrir({port:8900,w:1280,h:900}),p_=p;
const modele=async(i,p=p_)=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}await p.click(`#pr-modeles [data-i="${i}"]`);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer",{timeout:3000}).catch(()=>{})};
const regler=async(...L)=>{for(const s of L){await p.locator(s).first().scrollIntoViewIfNeeded();await p.click(s);await p.waitForTimeout(500)}};
const fichier=async id=>{await p.evaluate(i=>{window.__fichiers.length=0;document.querySelector(i).click()},id);for(let k=0;k<300&&!await p.evaluate(()=>window.__fichiers.length);k++)await p.waitForTimeout(100);await p.waitForTimeout(80);return{nom:await p.evaluate(()=>window.__fichiers[0].filename),b:Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64"),mot:plat(await p.textContent("#c-etat"))}};
// Les pages d'un PDF : chaque texte avec sa place, sa taille et sa graisse.
const pages=b=>[...b.toString("latin1").matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(s=>[...s.matchAll(/BT \/([GN]) ([\d.]+) Tf 1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm <([0-9a-f]*)> Tj/gi)].map(m=>({g:m[1]==="G",t:+m[2],x:+m[3],y:792-m[4],s:Buffer.from(m[5],"hex").toString("latin1").replace(/\x92/g,"’").replace(/\x9c/g,"œ").replace(/[\xa0]/g," ")})));
// Les feuilles d'un classeur : des rangées de textes et de nombres.
const feuilles=x=>{const F={};for(let i=0;(i=x.indexOf("PK\x03\x04",i,"latin1"))>=0;){const m=x.readUInt16LE(i+8),t=x.readUInt32LE(i+18),a=x.readUInt16LE(i+26),b=x.readUInt16LE(i+28),f=x.toString("utf8",i+30,i+30+a),c=x.subarray(i+30+a+b,i+30+a+b+t);F[f]=(m?zlib.inflateRawSync(c):c).toString("utf8");i+=30+a+b+t}
 const clair=s=>plat(s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&")),T=[...F["xl/sharedStrings.xml"].matchAll(/<si><t[^>]*>([\s\S]*?)<\/t><\/si>/g)].map(m=>clair(m[1])),N=[...F["xl/workbook.xml"].matchAll(/<sheet name="([^"]*)"/g)].map(m=>clair(m[1]));
 return Object.fromEntries(N.map((n,i)=>[n,[...F[`xl/worksheets/sheet${i+1}.xml`].matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r=>[...r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(c=>{const v=(c[2]||"").match(/<v>([^<]*)<\/v>/)?.[1];return v==null?"":/t="s"/.test(c[1])?T[v]:+v}))]))};
// Les panneaux suivent dans le même document : ils ont leur essai, `panneaux.mjs`.
const titre=q=>q.find(o=>o.y>75&&o.y<77&&o.g)?.s||"",duBois=P=>P.filter(q=>!/^Panneaux/.test(titre(q)));
const longueurs=t=>t.split(" + ").flatMap(t=>{const m=t.match(/^(\d+) × (.*)$/);return Array(m?+m[1]:1).fill(po(m?m[2]:t))});
// Le plan de coupe, rangée par rangée, tel qu'il est imprimé : le titre du groupe, le nombre de planches, leur format et la longueur de chaque coupe.
function lire(P){
 const R=[];let titre="",bois="";
 for(const q of P)for(const o of q){
  if(o.g&&o.t===13&&/^(\d|5\/4) × \d+$|^Planche composite/.test(o.s)){bois=o.s;titre=q.find(r=>Math.abs(r.y-o.y)<.1&&r.x>o.x&&r.x<260&&!r.g).s.replace(/ \(suite\)$/,"");continue}
  const n=o.g&&o.x<37&&o.s.match(/^(\d+) planches?$/);if(!n)continue;const bas=Math.min(...q.filter(r=>r.x<37&&r.g&&r.y>o.y+1).map(r=>r.y),750),ici=q.filter(r=>r.x>100&&r.y>o.y-10&&r.y<o.y+13),f=q.find(r=>r.x<37&&Math.abs(r.y-o.y-10.5)<.1).s.match(/^de (\d+) pi$/)[1],dit=q.filter(r=>r.t===7.5&&Math.abs(r.x-106)<.1&&r.y>o.y+11&&r.y<bas-2).map(r=>r.s).join(" "),mots=dit.match(/^De gauche à droite : (.*?)\.( Pièces : |$)/)?.[1];
  // Une coupe sans nom dessous a le sien dans la phrase.
  const noms=ici.filter(r=>r.t===7&&r.y>o.y+5).length;
  const l=mots?longueurs(mots):ici.filter(r=>r.g).sort((a,b)=>a.x-b.x).map(r=>po(r.s));
  R.push({titre,bois,n:+n[1],format:f*12,l,muet:noms<l.length&&!/Pièces(, de gauche à droite)? : ./.test(dit)})}
 return R}
const somme=L=>{const m=new Map();for(const[c,n]of L)m.set(c,(m.get(c)||0)+n);return m},ecarts=(a,b)=>[...new Set([...a.keys(),...b.keys()])].filter(c=>(a.get(c)||0)!==(b.get(c)||0)).map(c=>[c,a.get(c)||0,b.get(c)||0]);
// Ce que la commande contient et qui n'est pas du bois à débiter. Tout le reste est dans le plan, ou se dit absent : un article neuf de la commande se fait voir ici.
const AUTRES=/^(Béton|Semelle|Boulon|Pare-|Isolant|Gypse|Bardeaux|Bande|Faîtière|Membrane|Solin|Larmier|Fascia|Soffite|Revêtement|Panneau|Sous-plancher|Plancher du palier|Fenêtre|Porte|Ouverture|Ferme|Empannon|Étrier|Attache|Joint|Lisse posée|Appui|Mur de fondation|Bord épaissi|Colonne d’|Linteau (de béton )?au-dessus)/;
async function maison(nom,court){
 const avant=plat(await p.textContent("#q-achat")),f=await fichier("#c-decoupe"),P=duBois(pages(f.b)),R=lire(P),X=feuilles((await fichier("#c-excel")).b),texte=P.flat().map(o=>o.s).join(" "),planches=R.reduce((s,r)=>s+r.n,0);
 verifier(`${nom} : ${planches} planches sur ${P.length} feuilles, et le fichier le dit`,/^Plan de coupe/.test(f.nom)&&planches>20&&R.every(r=>r.l.length&&r.l.every(v=>v>0)),[f.nom,R.filter(r=>!r.l.every(v=>v>0)).slice(0,3)]);verifier(`${nom} : chaque coupe dit ce qu’elle est`,!R.some(r=>r.muet),R.filter(r=>r.muet).slice(0,3));
 // La commande par partie, telle que le classeur la donne : mêmes planches, au compte net, sans les plis des poutres ni les poteaux pris un par planche.
 const C=X[Object.keys(X).find(n=>/^(Commande|Par partie)$/.test(n))].filter(r=>/^((\d|5\/4) × \d+|Planche composite de 5 1\/2 po) × \d+ pi( traité)?$/.test(r[1])&&!/^Poutre/.test(r[0])&&+r[1].match(/(\d+) pi/)[1]<=16);
 const voulu=somme(C.map(r=>[r[1],r[3]])),eu=somme(R.map(r=>[`${r.bois} × ${r.format/12} pi${/^traité/.test(r.titre)?" traité":""}`,r.n]));verifier(`${nom} : les planches de la commande, ni plus ni moins`,voulu.size>3&&!ecarts(voulu,eu).length,ecarts(voulu,eu));
 const absents=texte.match(/absents de ce plan : (.*?)\.(?= |$)/)?.[1]||"",reste=X[Object.keys(X).find(n=>/^(Commande|Par partie)$/.test(n))].filter(r=>typeof r[3]==="number"&&!/^(Terrasse|Balcon) T/.test(r[0])&&!C.includes(r)&&!AUTRES.test(r[1])).map(r=>[r[1],/^Poutre/.test(r[0])&&!/^Colonne/.test(r[1])?/^(une|\d+) colonnes? de /.test(r[2])?"colonnes de bois":"plis des poutres":/^2 × \d+ (× (18|2\d) pi|de plus de)/.test(r[1])?`de ${r[1].match(/^2 × \d+/)[0]} de plus de 16 pi`:(r[1].match(/précoupé|continu|^[A-ZÀ-Ý][a-zà-ÿ]+/)||[r[1]])[0].toLowerCase()]),dits=absents+(texte.match(/Hors de ce plan, à confirmer : .*? de plus de 16 pi/g)||[]).join();
 verifier(`${nom} : tout autre bois de la commande se dit absent`,(reste.length>1||court==null)&&reste.every(([,mot])=>dits.includes(mot)),[dits,reste.filter(([,mot])=>!dits.includes(mot)),reste.length]);
 // Chaque pièce de la liste de coupe des murs paraît une fois ; les poteaux précoupés n'y sont pas.
 const murs=X["Liste de coupe"].filter(r=>typeof r[4]==="number"&&!/^(Terrasse|Balcon) T/.test(r[1])&&!/^(Poteau 2|Linteau composite)/.test(r[3])),eus=R.filter(r=>/^murs /.test(r.titre)),cle=(b,l)=>`${b} ${l}`;
 const listes=somme(murs.map(r=>[cle(r[3].match(/2 × \d+/)[0],r[6]),r[4]])),plans=somme(eus.flatMap(r=>r.l.map(l=>[cle(r.bois,l),r.n])));if(murs.length)verifier(`${nom} : chaque pièce des murs une fois et une seule (${[...plans.values()].reduce((a,b)=>a+b,0)})`,listes.size>5&&!ecarts(listes,plans).length,ecarts(listes,plans).slice(0,8));
 // Celles des terrasses aussi, par section et par longueur, quel que soit leur nom.
 const bois=X["Liste de coupe"].filter(r=>typeof r[4]==="number"&&/^(Terrasse|Balcon) T/.test(r[1])&&/ × /.test(r[3])),ld=somme(bois.map(r=>[cle(r[3].match(/(\d|5\/4) × \d+$/)[0],r[6]),r[4]])),pd=somme(R.filter(r=>/(terrasse|balcon) T/.test(r.titre)).flatMap(r=>r.l.map(l=>[cle(r.bois,l),r.n])));
 if(bois.length)verifier(`${nom} : chaque pièce des terrasses une fois et une seule (${[...pd.values()].reduce((a,b)=>a+b,0)})`,ld.size>2&&!ecarts(ld,pd).length,ecarts(ld,pd).slice(0,8));
 // La feuille du classeur : les mêmes rangées, dans le même ordre, et autant de noms que de coupes.
 const E=X["Plan de coupe"].filter(r=>/^\d+ pi$/.test(r[3])),dit=(b,t,n,f,l)=>[b,t,n,f,...l].join("|"),a=R.map(r=>dit(r.bois,r.titre,r.n,r.format/12,r.l)),b=E.map(r=>dit(r[0],r[1],r[2],parseInt(r[3]),longueurs(r[4])));
 verifier(`${nom} : le classeur donne les mêmes ${b.length} rangées`,b.length>3&&a.join("\n")===b.join("\n")&&E.every(r=>r[5]&&r[5].split(" + ").length===r[4].split(" + ").length&&typeof r[6]==="number")&&X["Plan de coupe"].some(r=>r[0]==="Total"&&r[2]===planches),[a.filter((l,i)=>l!==b[i]).slice(0,3),b.filter((l,i)=>l!==a[i]).slice(0,3),E.filter(r=>!r[5]||r[5].split(" + ").length!==r[4].split(" + ").length).slice(0,2)]);
 const serre=R.filter(r=>{const s=r.l.reduce((a,b)=>a+b,0)+(r.l.length-1)/8;return s>r.format+.1||r.format>96&&s<=r.format-24-.1});verifier(`${nom} : chaque planche tient dans son format, et pas dans le plus court`,!serre.length,serre.slice(0,3));
 // Sur la feuille : rien hors des marges, et deux textes ne se touchent pas.
 const L=await p.evaluate(P=>P.map(q=>q.map(o=>Pdf.largeur(o.s,o.t,o.g))),P);let dehors=[],touche=[];
 P.forEach((q,k)=>{const B=q.map((o,i)=>[o.x,o.y-o.t*.72,o.x+L[k][i],o.y+o.t*.2,o.s]);for(const b of B)if(b[0]<35.5||b[2]>577||b[3]>786)dehors.push([k+1,b[4]]);for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const a=B[i],b=B[j];if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>.3&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.6)touche.push([k+1,a[4],b[4]])}});
 verifier(`${nom} : rien ne sort de la feuille ni ne se chevauche`,!dehors.length&&!touche.length,[dehors.slice(0,3),touche.slice(0,3)]);
 const pleine=P.every((q,k)=>k===P.length-1||Math.max(...q.filter(o=>o.y<750).map(o=>o.y))>660);verifier(`${nom} : pas de feuille à moitié vide avant la dernière`,pleine);
 verifier(`${nom} : la commande n’a pas bougé`,plat(await p.textContent("#q-achat"))===avant);
 const g=await fichier("#f-pdf"),F=pages(g.b),titres=F.map(q=>q.find(o=>o.y>75&&o.y<77&&o.g)?.s||""),i=titres.findIndex(t=>/^Plan de coupe/.test(t)),der=titres.findLastIndex(t=>/^(Mur|Section|Terrasse) /.test(t));
 if(court!=null)verifier(`${nom} : ${court?"dans les fiches, juste après les murs et les terrasses":"à part des fiches, et la page le dit"}`,court?i===der+1&&i>0:i<0&&/^Le plan de coupe, de \d+ feuilles, s’imprime à part\. Le fichier PDF est prêt\.$/.test(g.mot),[i,der,g.mot]);
 return{R,texte,P}}

await modele(0);await maison("Un niveau",true);
// Le même partage faussé : la page le voit, ne donne pas de plan, et les fiches s'en passent en le disant.
await p.evaluate(()=>{window.__vrai=Debit.debiter;Debit.debiter=l=>{const P=window.__vrai(l);return P.length>3?P.slice(1):P}});
{const g=await fichier("#c-decoupe"),P=pages(g.b);verifier("un plan qui ne suit pas la commande ne s’imprime pas : il ne reste que les panneaux, et la page le dit",P.length>0&&!duBois(P).length&&/^Le plan de coupe du bois ne suit pas la commande : il n’y est pas\. Le fichier PDF est prêt\.$/.test(g.mot),[P.map(titre),g.mot])}
// Ni l'un ni l'autre : pas de fichier du tout.
await p.evaluate(()=>{window.__ranger=Panneaux.ranger;Panneaux.ranger=M=>{const R=window.__ranger(M);R.compte++;return R};window.__fichiers.length=0;document.querySelector("#c-decoupe").click()});await p.waitForTimeout(600);
verifier("sans l’un ni l’autre, rien ne s’imprime",await p.evaluate(()=>!window.__fichiers.length)&&/^Le plan des panneaux ne suit pas la commande : il n’y est pas\. Le plan de coupe ne donne pas les mêmes planches que la commande : il ne s’imprime pas\. Servez-vous de la liste de coupe de chaque mur\.$/.test(plat(await p.textContent("#c-etat"))),plat(await p.textContent("#c-etat")));await p.evaluate(()=>{Panneaux.ranger=window.__ranger});
{const g=await fichier("#f-pdf");verifier("et les fiches le disent",/^Le plan de coupe du bois ne suit pas la commande : il n’y est pas\. Le fichier PDF est prêt\.$/.test(g.mot)&&!pages(g.b).some(q=>q.some(o=>o.s==="Plan de coupe")),g.mot)}
{const x=await fichier("#c-excel");verifier("le classeur aussi",/^Le plan de coupe du bois ne suit pas la commande : il n’y est pas\. Le classeur Excel est prêt\.$/.test(x.mot)&&!("Plan de coupe"in feuilles(x.b)),x.mot)}
await p.evaluate(()=>{Debit.debiter=window.__vrai});
// Une terrasse de plus : son bois traité suit celui de la maison ; choisie seule, elle a son propre plan, sans un mot des murs.
const terrasse=async()=>{await p.evaluate(()=>{document.querySelector("#lettres").scrollIntoView();[...document.querySelectorAll("#lettres button")].find(b=>b.textContent.trim()==="B").click()});await p.waitForTimeout(300);await regler('#ajouts [data-t="terrasse"]')};await terrasse();
{const{R}=await maison("Avec une terrasse",false),t=R.filter(r=>/^traité, terrasse T1$/.test(r.titre));verifier("la terrasse suit la maison, platelage et garde-corps compris",t.length>5&&R.slice(-t.length).every(r=>t.includes(r))&&["2 × 2","4 × 4","5/4 × 6"].every(b=>t.some(r=>r.bois===b))&&t.filter(r=>r.bois==="2 × 2").every(r=>r.format===96),[...new Set(t.map(r=>r.bois))]);
 await regler('#q-partie [data-x="terrasse"]');const s=await maison("La terrasse seule",null);verifier("son plan ne parle pas des murs",s.R.length===t.length&&!/une lettre au contour/.test(s.texte)&&/^Plan de coupe, terrasse$/.test(s.P[0].find(o=>o.y>75&&o.y<77&&o.g).s),[s.R.length,t.length,s.texte.slice(0,400)]);await regler('#q-partie [data-x="tout"]')}
// Les panneaux suivent le bois, dans le même document et sous la même numérotation ; les fiches de chantier, elles, n'ont que le bois.
{const P=pages((await fichier("#c-decoupe")).b),n=duBois(P).length;verifier("les panneaux suivent le bois dans le même document",n>0&&n<P.length&&P.slice(0,n).every(q=>/^Plan de coupe/.test(titre(q)))&&P.every((q,i)=>q.some(o=>o.s===`${i+1} / ${P.length}`)),P.map(titre));verifier("les fiches de chantier n’ont pas les panneaux",!pages((await fichier("#f-pdf")).b).some(q=>/^Panneaux/.test(titre(q))))}
await modele(1);{const{texte,R}=await maison("Deux niveaux, sous-sol et escaliers",false);verifier("les escaliers y sont, avec leurs limons et leurs marches",R.filter(r=>/^escalier du /.test(r.titre)&&r.bois==="2 × 12").length>3&&/Limon/.test(texte)&&/Marche/.test(texte));verifier("et ce qui n’y est pas se dit en une phrase",/Comptés à part dans la commande, et absents de ce plan : les plis des poutres, .*les poteaux précoupés, .* et les fourrures 1 × 3\./.test(texte),texte.slice(-700))}
await modele(3);await regler('#b-usine [data-x="1"]');{const{texte}=await maison("En usine",true);verifier("en usine, chaque pièce nomme sa section, et le rang du haut reste au chantier",/ [A-D]\d( \(\d+\))?/.test(texte)&&/ [A-D] haut/.test(texte)&&/« Haut » : le rang du haut de la sablière, à poser au chantier\./.test(texte.replace(/[\xab]/g,"«").replace(/[\xbb]/g,"»")),texte.slice(0,700));await terrasse();await maison("En usine, avec une terrasse",true)}
await fin();
// ── Le bouton ── À sa place à côté de la commande, entier, sans élargir la page, en clair et en sombre.
for(const[w,h,port]of[[320,640,8901],[390,844,8902],[1280,900,8903]]){const{p,fin}=await ouvrir({port,w,h});await modele(0,p);
 for(const theme of["light","dark"]){await p.emulateMedia({colorScheme:theme});await p.evaluate(()=>document.querySelector("#c-decoupe").scrollIntoView({block:"center"}));await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const b=document.querySelector("#c-decoupe"),a=document.querySelector("#c-pdf").getBoundingClientRect(),q=b.getBoundingClientRect(),s=getComputedStyle(b),t=document.createRange();t.selectNodeContents(b);const m=t.getBoundingClientRect(),autres=[...b.parentNode.children].filter(e=>e!==b&&!e.hidden).map(e=>e.getBoundingClientRect());
   return{page:document.documentElement.scrollWidth-innerWidth,vu:q.width>90&&q.left>=0&&q.right<=innerWidth,haut:Math.abs(q.height-a.height)<1,texte:m.left>=q.left&&m.right<=q.right&&m.bottom<=q.bottom+1,couvre:autres.some(o=>Math.min(o.right,q.right)-Math.max(o.left,q.left)>1&&Math.min(o.bottom,q.bottom)-Math.max(o.top,q.top)>1),c:[s.color,s.backgroundColor]}});
  verifier(`${w} points, ${theme==="dark"?"sombre":"clair"} : le bouton est entier et rien ne déborde`,r.page<=0&&r.vu&&r.haut&&r.texte&&!r.couvre&&r.c[0]!==r.c[1],r);if(process.env.IMAGES)await p.screenshot({path:`${process.env.IMAGES}/bouton-${w}-${theme}.png`})}
 await fin()}
