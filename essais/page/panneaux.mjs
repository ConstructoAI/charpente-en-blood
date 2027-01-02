// Le plan des panneaux : autant de feuilles de mur que la commande, chaque morceau une fois et une seule, dans sa feuille et sans en mordre un autre ; aucune
// ouverture bouchée, aucun trou ailleurs. Ce que disent le PDF, à la suite du plan de coupe du bois, et le classeur Excel. Quand le plan ne suit pas la
// commande, il ne paraît nulle part et la page le dit.
import {ouvrir} from "./commun.mjs"; import zlib from "node:zlib";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d??null).slice(0,900)),somme=(L,f)=>L.reduce((s,o)=>s+f(o),0);
const {p,fin}=await ouvrir({port:8930,w:1280,h:900});
// Les données que la page donne à la feuille, gardées au passage.
await p.evaluate(()=>{const f=Panneaux.dessiner;Panneaux.dessiner=(d,...a)=>{window.__X=d.panneaux;return f(d,...a)}});
const modele=async nom=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}
 await p.evaluate(nom=>document.querySelector(`#pr-modeles [data-i="${Maisons.LISTE.findIndex(m=>m.nom===nom)}"]`).click(),nom);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{})};
// Le mot de la page s’efface après sept secondes : on garde le dernier.
await p.evaluate(()=>{const e=document.querySelector("#c-etat");window.__mot="";new MutationObserver(()=>{if(e.textContent)window.__mot=e.textContent}).observe(e,{childList:true,characterData:true,subtree:true})});
const appuyer=s=>p.evaluate(s=>{window.__mot="";window.__fichiers.length=0;window.__X=null;document.querySelector(s).click()},s),fichier=async s=>{await appuyer(s);for(let k=0;k<300&&!await p.evaluate(()=>window.__fichiers.length);k++)await p.waitForTimeout(100);return{nom:await p.evaluate(()=>window.__fichiers[0].filename),b:Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64")}};
const titre=q=>q.find(o=>o.t>20)?.s||"",les=(P,ou)=>P.filter(q=>/^Panneaux/.test(titre(q))===ou);
const mot=async()=>plat(await p.evaluate(()=>window.__mot)),partie=async x=>{await p.evaluate(x=>document.querySelector(`#q-partie [data-x="${x}"]`).click(),x);await p.waitForTimeout(200)};
// Les pages d'un PDF, texte par texte, et les feuilles d'un classeur, rangée par rangée.
const pages=b=>[...b.toString("latin1").matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(s=>[...s.matchAll(/BT \/([GN]) ([\d.]+) Tf (?:1 0 0 1|0 1 -1 0) (-?[\d.]+) (-?[\d.]+) Tm <([0-9a-f]*)> Tj/gi)].map(m=>({g:m[1]==="G",t:+m[2],x:+m[3],y:792-m[4],s:plat(Buffer.from(m[5],"hex").toString("latin1").replace(/\x92/g,"’").replace(/\x9c/g,"œ"))})));
const feuilles=x=>{const F={};for(let i=0;(i=x.indexOf("PK\x03\x04",i,"latin1"))>=0;){const m=x.readUInt16LE(i+8),t=x.readUInt32LE(i+18),a=x.readUInt16LE(i+26),b=x.readUInt16LE(i+28),f=x.toString("utf8",i+30,i+30+a),c=x.subarray(i+30+a+b,i+30+a+b+t);F[f]=(m?zlib.inflateRawSync(c):c).toString("utf8");i+=30+a+b+t}
 const clair=s=>plat(s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&")),T=[...F["xl/sharedStrings.xml"].matchAll(/<si><t[^>]*>([\s\S]*?)<\/t><\/si>/g)].map(m=>clair(m[1])),N=[...F["xl/workbook.xml"].matchAll(/<sheet name="([^"]*)"/g)].map(m=>clair(m[1]));
 return Object.fromEntries(N.map((n,i)=>[n,[...F[`xl/worksheets/sheet${i+1}.xml`].matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r=>[...r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(c=>{const v=(c[2]||"").match(/<v>([^<]*)<\/v>/)?.[1];return v==null?"":/t="s"/.test(c[1])?T[v]:+v}))]))};
// Le plan, mesuré dans la page : chaque feuille point par point, chaque mur point par point, chaque plancher à sa surface.
const mesurer=()=>p.evaluate(()=>{const X=window.__X,r={};
 const dans=(x,y,P)=>{let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,e]=P[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d},
  bord=(x,y,P)=>Math.min(...P.map(([a,b],i)=>{const[c,e]=P[(i+1)%P.length],l=(c-a)**2+(e-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(e-b))/l));return Math.hypot(x-a-t*(c-a),y-b-t*(e-b))})),coeur=(x,y,m)=>m.some(P=>dans(x,y,P)&&bord(x,y,P)>.1);
 for(const c of["murs","plancher","toit"]){const G=X[c];if(!G)continue;const L=c==="murs"?G.niveaux.flatMap(N=>N.murs.flatMap(w=>w.M)):(G.niveaux||G.versants).flatMap(N=>N.M),M=G.R.flatMap(q=>q.P.map(o=>o.m)),vus=new Set(M);let double=0;
  for(const q of G.R){if(q.P.length<2)continue;let n=0;for(let x=.5;x<96&&!n;x++)for(let y=.5;y<48&&!n;y++)if(q.P.filter(o=>coeur(x,y,o.poly)).length>1)n=1;double+=n}
  r[c]={...G.commande,n:G.R.length,marques:G.T.length,entieres:Panneaux.bilan(G.R).entieres,percees:Panneaux.bilan(G.R).percees,debitees:Panneaux.bilan(G.R).debitees,perdus:L.filter(m=>!vus.has(m)).length+Math.abs(M.length-L.length)+M.length-vus.size,double,dehors:G.R.filter(q=>q.P.some(o=>o.poly.flat().some(([x,y])=>x<-.1||y<-.1||x>96.3||y>48.3))).length,sansMarque:L.filter(m=>!m.no&&(!Panneaux.entiere(m)||m.vides.length)).length}}
 if(X.murs){const mal=[];for(const N of X.murs.niveaux)for(const w of N.murs){const pose=(s,z)=>w.M.filter(m=>{const x=z-m.bas,y=(s-m.a)*m.w/(m.b-m.a);return coeur(x,y,m.poly)&&!m.vides.some(v=>x>v.x&&x<v.x+v.dx&&y>v.y&&y<v.y+v.dy)}).length;
   for(const[a,b,i,j]of w.trous)for(const[s,z]of[[a+3,i+3],[b-3,i+3],[(a+b)/2,(i+j)/2],[a+3,j-3],[b-3,j-3]])if(pose(s,z))mal.push(`${N.nom} ${w.nom} bouché à ${s.toFixed(0)}, ${z.toFixed(0)}`);
   for(let s=5;s<w.L-3;s+=7.3)for(let z=3.1;z<80;z+=9.7){if(w.trous.some(([a,b,i,j])=>s>a-2&&s<b+2&&z>i-2&&z<j+2)||w.M.some(m=>m.poly.some(P=>{const x=z-m.bas,y=(s-m.a)*m.w/(m.b-m.a);return bord(x,y,P)<.3})))continue;const n=pose(s,z);if(n!==1)mal.push(`${N.nom} ${w.nom} : ${n} feuille à ${s.toFixed(0)}, ${z.toFixed(0)}`)}}r.ouvertures=mal}
 if(X.plancher)r.surfaces=X.plancher.niveaux.map(N=>[N.M.reduce((s,m)=>s+m.poly.reduce((s,P)=>s+Panneaux.aire(P),0),0),Panneaux.aire(N.pts)-N.trous.reduce((s,t)=>s+(t.x1-t.x0)*(t.y1-t.y0),0)].map(Math.round));
 return r});
const achat=nom=>p.evaluate(nom=>{const l=[...document.querySelectorAll("#q-achat tr")].find(t=>!t.classList.contains("groupe")&&t.children[0]?.textContent.startsWith(nom));return l?[1,2].map(i=>parseFloat(l.children[i].textContent.replace(/[\s\u00a0\u202f]/g,"").replace(",","."))):null},nom);
async function maison(nom,dire=nom){
 const avant=plat(await p.textContent("#q-achat")),f=await fichier("#c-decoupe"),r=await mesurer(),tout=pages(f.b),P=les(tout,true),bois=les(tout,false),texte=P.flat().map(o=>o.s).join(" "),parts=["murs","plancher","toit"].filter(c=>r[c]);
 console.log(dire,"|",parts.map(c=>`${c} ${r[c].n}, commande ${r[c].n===r[c].t?"pareille":r[c].t}`).join(" ; "),"|",P.length,"pages, après",bois.length,"du bois");
 verifier(`${dire} : un seul document, le bois puis les panneaux, numéroté d’un bout à l’autre`,/^Plan de coupe/.test(f.nom)&&bois.length>0&&tout.slice(0,bois.length).every(q=>/^Plan de coupe/.test(titre(q)))&&tout.every((q,i)=>q.some(o=>o.s===`${i+1} / ${tout.length}`)),[f.nom,tout.map(titre)]);
 if(r.murs)verifier(`${dire} : ${r.murs.n} feuilles de mur, comme la commande`,r.murs.n===r.murs.t&&(await achat("Panneau mural"))?.[1]===r.murs.n,[r.murs,await achat("Panneau mural")]);
 verifier(`${dire} : rien de perdu ni de doublé`,parts.every(c=>!r[c].perdus&&!r[c].double&&!r[c].dehors&&!r[c].sansMarque),r);if(r.murs)verifier(`${dire} : les murs sont couverts, leurs ouvertures sont libres`,!r.ouvertures.length,r.ouvertures.slice(0,8));
 if(r.surfaces)verifier(`${dire} : les planchers sont couverts, l’escalier est libre`,r.surfaces.every(([a,b])=>Math.abs(a-b)<.004*b+40),r.surfaces);
 // Le PDF : un titre par partie, le compte en toutes lettres, le manque en rouge, le pied de page seul au bas.
 for(const[c,t]of[["murs","Panneaux des murs"],["plancher",/^Panneaux (du|des) planchers?$/],["toit","Panneaux du toit"]]){const q=P.find(q=>q.some(o=>o.t>20&&(t.test?t.test(o.s):o.s===t)));if(!r[c]){if(q)verifier(`${dire} : pas de page « ${c} »`,false);continue}const g=q?.find(o=>o.g&&/^\d+ feuilles? de 4 × 8 : /.test(o.s))?.s||"",n=(g.match(/\d+(?= entière| à découper| à débiter)/g)||[]).map(Number);
  verifier(`${dire} : la page « ${c} » dit ${r[c].n} feuilles`,+g.match(/^\d+/)?.[0]===r[c].n&&somme(n,v=>v)===r[c].n,g);const manque=q?.find(o=>/^La commande n’en compte que/.test(o.s))?.s;verifier(`${dire} : « ${c} », ${r[c].t<r[c].n?'ce qui manque à la commande est dit':'la commande suffit'}`,r[c].t<r[c].n?new RegExp(`que ${r[c].t}, .*il en manque ${r[c].n-r[c].t>1?r[c].n-r[c].t:"une"}`).test(manque):!manque,[r[c],manque]);if(c!=="murs")verifier(`${dire} : « ${c} », la commande a au moins les feuilles du plan`,r[c].t>=r[c].n,r[c])}
 verifier(`${dire} : rien dans le pied de page ni hors de la marge`,P.every(q=>q.every(o=>o.x>33&&o.x<580&&(o.y<752||/^(Aide au dessin|Gracieuseté de|\d+ \/ \d+$)/.test(o.s)))),P.flat().filter(o=>o.x<33||o.x>580||o.y>=752).map(o=>o.s).slice(0,9));
 verifier(`${dire} : aucun nombre manqué`,!/NaN|undefined|Infinity|null/.test(texte));
 // Le classeur : les mêmes feuilles, entières, à découper et à débiter.
 const A=feuilles((await fichier("#c-excel")).b).Panneaux||[],ou=A.findIndex(l=>l[1]==="Feuilles à débiter");for(const[c,n]of[["murs","Murs"],["plancher","Plancher"],["toit","Toit"]])if(r[c]){const e=A.find(l=>l[0]===n&&l[1]==="Feuille entière")?.[2]||0,d=somme(A.slice(0,ou).filter(l=>l[0]===n&&/^D\d/.test(l[1])),l=>l[2]),k=somme(A.slice(ou).filter(l=>l[0]===n),l=>l[2]);
  verifier(`${dire} : le classeur a les mêmes feuilles, ${n.toLowerCase()}`,e===r[c].entieres&&k===r[c].debitees&&(c==="plancher"||d===r[c].percees)&&A.slice(0,ou).filter(l=>l[0]===n).length===r[c].marques+(e?1:0),[e,d,k,r[c]])}
 verifier(`${dire} : la commande n’a pas bougé`,plat(await p.textContent("#q-achat"))===avant);return r}

// Une maison simple, un étage avec escalier, des croupes, un plan en L, un toit d'un seul versant, un étage en retrait, de hauts pignons.
for(const nom of["Bungalow","Deux étages","Quatre versants","Plain-pied en L","Chalet à un versant","Étage en retrait","Maison de campagne"]){await modele(nom);await maison(nom)}
// Une partie seulement.
await partie("toit");{const r=await maison("toit seul","Maison de campagne, toit seul");verifier("le toit seul : ni murs ni plancher",!r.murs&&!r.plancher&&r.toit.n>0,r)}
await partie("1");{const r=await maison("2e étage","Maison de campagne, 2e étage");verifier("le 2e étage seul : murs et plancher",!!r.murs&&!!r.plancher&&!r.toit,r)}
await partie("3");{const P=pages((await fichier("#c-decoupe")).b);verifier("le sous-sol seul n’a pas de panneaux, mais son bois a son plan",P.length>0&&!les(P,true).length&&!/panneaux/.test(await mot()),[P.map(titre),await mot()]);const x=feuilles((await fichier("#c-excel")).b);verifier("son classeur n’a pas la feuille des panneaux",!("Panneaux"in x)&&"Plan de coupe"in x&&!/panneaux/.test(await mot()),[Object.keys(x),await mot()])}await partie("tout");

// Un écart avec la commande, provoqué : les panneaux n'y sont pas, la page le dit, et le plan du bois reste.
const absents=/^Le plan des panneaux ne suit pas la commande : il n’y est pas\. Le (fichier PDF|classeur Excel) est prêt\.$/;
await p.evaluate(()=>{const f=Panneaux.ranger;window.__ranger=f;Panneaux.ranger=M=>{const R=f(M);R.compte++;return R}});
{const P=pages((await fichier("#c-decoupe")).b);await p.waitForTimeout(200);verifier("au moindre écart, les panneaux ne s’impriment pas et la page le dit",P.length>0&&!les(P,true).length&&absents.test(await mot()),[P.map(titre),await mot()]);const x=feuilles((await fichier("#c-excel")).b);await p.waitForTimeout(200);verifier("ni feuille dans le classeur, qui le dit aussi",!("Panneaux"in x)&&"Plan de coupe"in x&&absents.test(await mot()),[Object.keys(x),await mot()])}
await p.evaluate(()=>{Panneaux.ranger=window.__ranger});verifier("l’écart passé, le plan revient",les(pages((await fichier("#c-decoupe")).b),true).length>0);

// Le bouton, à trois largeurs, en clair et en sombre.
for(const theme of["light","dark"]){await p.emulateMedia({colorScheme:theme});for(const w of[320,390,1280]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(200);const r=await p.evaluate(()=>{const b=document.querySelector("#c-decoupe"),q=b.getBoundingClientRect();return{page:document.documentElement.scrollWidth<=innerWidth,bouton:!b.hidden&&q.left>=0&&q.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1,haut:Math.round(q.height)}});
 verifier(`rien ne déborde à ${w}, ${theme==="dark"?"en sombre":"en clair"}`,r.page&&r.bouton,r);if(w<400||theme==="dark"){await p.evaluate(()=>document.querySelector("#c-decoupe").scrollIntoView({block:"center"}));await p.screenshot({path:`panneaux-${w}-${theme}.png`})}}}
await fin();
