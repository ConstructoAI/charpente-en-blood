// Les fiches et le classeur d'une maison montée en usine, lus comme le contremaître : rien ne se cache, et chaque nombre se recompte autrement.
import {ouvrir} from "./commun.mjs"; import zlib from "node:zlib";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+JSON.stringify(d??null)),po=t=>{const m=plat(t).match(/^(?:(\d+) pi)?\s*(?:(\d+)?(?:\s*(\d+)\/(\d+))? po)?/);return(+m[1]||0)*12+(+m[2]||0)+(m[3]?m[3]/m[4]:0)};
const {p,fin}=await ouvrir({port:8740,w:1280,h:900}),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2")));
const modele=async i=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await p.waitForTimeout(150);await p.click("#pr-modeles summary")}await p.waitForTimeout(200)}await p.click(`#pr-modeles [data-i="${i}"]`);await p.waitForTimeout(900);if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click()};
const regler=async(...L)=>{for(const s of L){await p.locator(s).first().scrollIntoViewIfNeeded();await p.click(s);await p.waitForTimeout(500)}};
const fichier=async id=>{await p.evaluate(i=>{window.__fichiers.length=0;document.querySelector(i).click()},id);for(let k=0;k<300&&!await p.evaluate(()=>window.__fichiers.length);k++)await p.waitForTimeout(100);return Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64")};
// Les pages d'un PDF : chaque texte avec sa place, sa taille et sa graisse.
const pages=b=>[...b.toString("latin1").matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>m[1]).filter(s=>s.includes(" Tj")).map(s=>[...s.matchAll(/BT \/([GN]) ([\d.]+) Tf 1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm <([0-9a-f]*)> Tj/gi)].map(m=>({g:m[1]==="G",t:+m[2],x:+m[3],y:+m[4],s:Buffer.from(m[5],"hex").toString("latin1").replace(/\x92/g,"’").replace(/\x9c/g,"œ").replace(/\xa0/g," ")})));
// Les feuilles d'un classeur : des rangées de textes et de nombres.
const feuilles=x=>{const F={};for(let i=0;(i=x.indexOf("PK\x03\x04",i,"latin1"))>=0;){const m=x.readUInt16LE(i+8),t=x.readUInt32LE(i+18),a=x.readUInt16LE(i+26),b=x.readUInt16LE(i+28),f=x.toString("utf8",i+30,i+30+a),c=x.subarray(i+30+a+b,i+30+a+b+t);F[f]=(m?zlib.inflateRawSync(c):c).toString("utf8");i+=30+a+b+t}
 const clair=s=>plat(s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&")),T=[...F["xl/sharedStrings.xml"].matchAll(/<si><t[^>]*>([\s\S]*?)<\/t><\/si>/g)].map(m=>clair(m[1])),N=[...F["xl/workbook.xml"].matchAll(/<sheet name="([^"]*)"/g)].map(m=>clair(m[1]));
 return Object.fromEntries(N.map((n,i)=>[n,[...F[`xl/worksheets/sheet${i+1}.xml`].matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r=>[...r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(c=>{const v=(c[2]||"").match(/<v>([^<]*)<\/v>/)?.[1];return v==null?"":/t="s"/.test(c[1])?T[v]:+v}))]))};

// ── Deux étages, en usine, murs de 2 × 4 ──
await modele(1);await regler('#b-murs [data-x="3.5"]','#b-usine [data-x="1"]');
const P=pages(await fichier("#f-pdf")),mesure=l=>p.evaluate(l=>l.map(o=>Pdf.largeur(o.s,o.t,o.g)),l);
// Le titre à gauche, la cote à droite, sur la même ligne : ils ne se touchent sur aucune page.
const H=P.map(q=>q.filter(o=>o.y===716).sort((a,b)=>a.x-b.x)),L=await mesure(H.map(h=>h[0])),serres=H.map((h,i)=>h[1]?h[1].x-(h[0].x+L[i]):99);
verifier("aucun titre ne touche sa cote, sur "+P.length+" pages",P.length>30&&serres.every(d=>d>=8),H.filter((_,i)=>serres[i]<8).map(h=>h.map(o=>o.s)));verifier("et les deux se lisent",H.every(h=>h[0].t>=14&&(!h[1]||h[1].t>=7)),H.map(h=>h.map(o=>o.t)));
// ── Une poutre dans un mur ── Le bout de la poutre du rez-de-chaussée entre dans le mur D : aucun joint n'y tient, et la page offre la place voisine.
await p.click('#lettres [data-i="3"]');await p.waitForTimeout(300);await p.locator('#se-joints [data-j="0"]').scrollIntoViewIfNeeded();await p.click('#se-joints [data-j="0"]');for(const c of"13")await p.keyboard.press(c);await p.keyboard.press("Enter");await p.waitForTimeout(500);
const refus=plat(await p.textContent("#avis span")),offre=plat(await p.textContent("#avis .bouton.plein").catch(()=>""));verifier("pas de joint dans la poche d’une poutre",/^Pas de joint à 13 pi : .* et rien dans une ouverture ni contre une poutre\./.test(refus)&&/^Mettre à /.test(offre),[refus,offre]);
await p.click("#avis .bouton.plein");await p.waitForTimeout(500);const pris=(await plan()).niveaux[0].joints?.[3]?.[0];verifier("la place offerte est à 16 po au moins de la poutre",pris<=153.75-16+.1||pris>=158.25+16-.1,pris);verifier("et elle se fait",Math.abs(po(await p.locator('#se-joints [data-j="0"]').evaluate(b=>b.lastChild.textContent))-pris)<.07);await regler("#se-auto");
// À 15 pi, le bois entre dans un camion de 16 pi, mais pas les panneaux, qui descendent devant le plancher.
await regler('#H [data-x="0"]');for(const c of"15")await p.keyboard.press(c);await p.keyboard.press("Enter");await p.waitForTimeout(600);const alerte=plat(await p.textContent("#se-alerte")),hors=plat(await p.textContent("#se-titre"));
verifier("un mur de 15 pi ne passe pas avec ses panneaux, et la page le dit",/plus de 16 pi de haut, panneaux compris\./.test(alerte)&&/, 14 pi 10 1\/2 po de haut$/.test(hors),[alerte,hors]);await regler('#H [data-x="8"]');verifier("à 8 pi, rien à dire",!plat(await p.textContent("#se-alerte")));
// Dans le classeur, une ouverture se mesure du coin du mur, comme sur le plan, pas du bout de sa section.
const X=feuilles(await fichier("#c-excel")),J=(await plan()).niveaux,ouv=X.Ouvertures.flatMap(r=>{const m=String(r[1]).match(/^(?:Section|Mur) ([A-Z])/);return m&&/^rez/i.test(r[0])?[[m[1],po(r[6])]]:[]}),dites=J[0].baies?.map(b=>["ABCDEFGH"[b.m],b.a])||[];
verifier("chaque ouverture du rez-de-chaussée à sa distance du coin",dites.length>3&&dites.every(([m,a])=>ouv.some(o=>o[0]===m&&Math.abs(o[1]-a)<.07)),[dites,ouv]);
// Sections et rang du haut ensemble : les mêmes pieds de sablière et de lisse que les murs montés sur place.
const pieds=(X,quoi)=>X["Liste de coupe"].filter(r=>String(r[3]).startsWith(quoi)).reduce((s,r)=>s+r[4]*r[6],0)/12,rangs=X["Liste de coupe"].filter(r=>/rang du haut/.test(r[3]));
const plans=P.filter(q=>q.some(o=>/^Sections de murs/.test(o.s))).map(q=>q.map(o=>o.s).join(" "));verifier("la fiche dit la longueur à poser sur chaque mur",plans.length===2&&/Murs du contour en 2 × 4 : A, .* ; B, .* ; C, .* ; D, /.test(plans[0])&&/Murs intérieurs en 2 × 4 : \d, \d+ pi/.test(plans[0]),plans[0]?.slice(0,900));
verifier("la longueur d’une section, sans son poids, dans la liste de coupe",X["Liste de coupe"].filter(r=>/^Section/.test(r[1])).every(r=>/^[\d/ ]+(pi|po)( [\d/ ]+po)?$/.test(r[2])),X["Liste de coupe"].find(r=>/^Section/.test(r[1])));
await regler('#b-usine [data-x="0"]');const X0=feuilles(await fichier("#c-excel"));
for(const quoi of["Sablière","Lisse"])verifier(`${quoi} : autant de bois en usine que sur place`,rangs.length>8&&Math.abs(pieds(X,quoi)-pieds(X0,quoi))<.3,[pieds(X,quoi),pieds(X0,quoi)]);
// ── Chalet à un versant ── Les murs de côté montent jusqu'au toit : leurs panneaux du haut, en pente, se pèsent et se mesurent aussi.
await modele(4);await regler('#b-usine [data-x="1"]');const P4=pages(await fichier("#f-pdf")).map(q=>q.map(o=>o.s).join(" ")),X4=feuilles(await fichier("#c-excel")),S4=X4.Sections.filter(r=>/^[A-D]\d?$/.test(r[1])),LB=.0254**3*2.20462,LARGE={4:3.5,6:5.5,8:7.25,10:9.25};
const du=m=>{const haut=c=>po(S4.find(r=>r[1][0]===c)[3]),mes=S4.filter(r=>r[1][0]===m),nom=r=>new RegExp(`^(Section|Mur) ${m}\\d?$`).test(r[1]),bois=X4["Liste de coupe"].filter(r=>nom(r)&&!/rang du haut/.test(r[3])).reduce((s,r)=>s+r[4]*r[6]*1.5*LARGE[r[3].match(/× (\d+)$/)?.[1]||6],0)*450*LB,
  trous=X4.Ouvertures.filter(nom).reduce((s,r)=>s+r[3]*r[4],0),aire=mes.reduce((s,r)=>s+po(r[2]),0)*((haut("A")+haut("C"))/2+6)-trous;return[mes.reduce((s,r)=>s+r[4],0),bois+aire*.4375*650*LB]};
for(const m of["B","D"]){const[dit,calcul]=du(m);verifier(`le mur ${m}, en pente : ${dit} lb, ${Math.round(calcul)} recomptées`,calcul>600&&Math.abs(dit-calcul)<calcul*.05,[dit,calcul])}
const B2=P4.find(q=>/Section B2/.test(q))||"";verifier("la fiche dit où la section commence, et ce que ses panneaux dépassent",/Section 2 de 2 du mur B, à 8 pi du coin gauche\. Les panneaux dépassent le bois de [\d/ ]+ po en haut\./.test(B2),B2.slice(0,700));
const A1=P4.find(q=>/Section A1/.test(q))||"";verifier("la première section d’un mur pris entre deux autres commence à 5 1/2 po du coin",/Section 1 de 2 du mur A, à 5 1\/2 po du coin gauche\. Les panneaux dépassent le bois de 5 15\/16 po à gauche/.test(A1),A1.slice(0,700));
await fin();
