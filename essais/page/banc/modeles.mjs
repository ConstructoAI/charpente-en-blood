// Les maisons toutes faites, jugées une à une sans navigateur : une seconde ou deux chacune. C'est ici que passent les deux cents ; Chrome n'en ouvre qu'une partie.
//   node essais/page/banc/modeles.mjs                          toutes
//   node essais/page/banc/modeles.mjs "Duplex" 12-20 Garages   celles-là seulement : par nom, par rang, ou par genre
//   node essais/page/banc/modeles.mjs "Duplex" --image dossier   dessine aussi chaque plan, tous ses niveaux, dans dossier/Duplex.png (il faut Chrome)
//   --tout : dit aussi les pièces de chaque niveau, avec leurs mesures
import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";
import {lancer} from "./hors.mjs";import {ATTENDU,juger,plat} from "../juger.mjs";const D=globalThis.Dessin;
const args=process.argv.slice(2),prendre=nom=>{const i=args.indexOf(nom);return i<0?null:args.splice(i,2)[1]},image=prendre("--image"),bavard=args.includes("--tout");if(bavard)args.splice(args.indexOf("--tout"),1);
const H=await lancer(),{W,doc}=H;W.__ev("globalThis.__essai=()=>[bati,epDe,avisTer,pieces]");
const lit={evaluer:async(f,a)=>JSON.parse(JSON.stringify(W.__ev(`(${f})(${a===undefined?"":JSON.stringify(a)})`)??null)),texte:s=>doc.querySelector(s).textContent};
const L=W.Maisons.LISTE,G=W.Maisons.GENRES,genre=new Map(G.flatMap(([g,l])=>l.map(n=>[n,g]))),rangs=new Set();
for(const a of args){const r=a.match(/^(\d+)(?:-(\d+))?$/),g=G.find(([n,,mot])=>n===a||mot===a),i=L.findIndex(m=>m.nom===a);if(i>=0)rangs.add(i);else if(r)for(let k=+r[1];k<=+(r[2]??r[1]);k++)rangs.add(k);else if(g)for(const n of g[1])rangs.add(L.findIndex(m=>m.nom===n));else{console.log(`ERREUR aucun modèle ni genre « ${a} »`);process.exitCode=1}}
let fautes=0,vus=0;const dire=(quoi,d)=>{fautes++;console.log(`ERREUR ${quoi}${d?" | "+d:""}`)},vues=[],t0=performance.now();

// ── La liste ── Un nom, un genre, une ligne qui dit vrai, et pas deux fois le même plan.
{const noms=L.map(m=>m.nom),deux=noms.filter((n,i)=>noms.indexOf(n)!==i);if(deux.length)dire("deux modèles du même nom",deux.join(", "));
 for(const m of L)if(G.filter(([,l])=>l.includes(m.nom)).length!==1)dire(m.nom,"il n'est pas dans un genre, et un seul");for(const[g,l]of G)for(const n of l)if(!noms.includes(n))dire(g,`« ${n} » n'existe pas`);
 const plans=new Map(),separes=new Set([...G.find(([g])=>/logements/.test(g))[1],"Maison de ville","Garage et logement"]);
 for(const m of L){const s=plat(m.dit),f=JSON.stringify([m.cadre,m.d,m.cotes,m.v,m.niveaux,m.bat,m.pig,m.reglages]);if(plans.has(f))dire(m.nom,`le même plan que « ${plans.get(f)} »`);plans.set(f,m.nom);
  if(s.length>120)dire(m.nom,`sa ligne a ${s.length} signes, 120 au plus`);if(m.nom.length>30)dire(m.nom,"son nom a plus de 30 signes");if(/coupe-feu/.test(s)&&!/coupe-feu.* à vérifier/.test(s)||separes.has(m.nom)&&!/coupe-feu.* à vérifier|partie 3 du Code/.test(s))dire(m.nom,"sa ligne ne dit pas que la séparation coupe-feu est à vérifier");}
 // Deux modèles du même genre ne se distinguent pas s'ils disent la même chose : même grandeur, mêmes étages, mêmes pièces.
 const dits=new Map();for(const m of L){const c=genre.get(m.nom)+"|"+plat(m.dit);if(dits.has(c))dire(m.nom,`la même ligne que « ${dits.get(c)} »`);dits.set(c,m.nom)}}

// ── La recherche ── Chacun se trouve par son nom et par ses grandeurs, et un choix ne montre que ce qui y répond.
if(!args.length){const{trouver}=W.Maisons,rang=new Map(L.map((m,i)=>[m.nom,i])),vus=q=>[...trouver(q).rangs];
 for(const m of L){const i=rang.get(m.nom),s=plat(m.dit),d=s.match(/(\d+) × (\d+) pi/);if(!vus({texte:m.nom}).includes(i))dire(m.nom,"son nom ne le trouve pas");if(!d||!vus({texte:`${d[1]}x${d[2]}`}).includes(i)||!vus({texte:`${d[2]} par ${d[1]}`}).includes(i))dire(m.nom,"ses dimensions ne le trouvent pas")}
 for(const[q,bon]of[[{etages:2},m=>m.bat.n===2],[{etages:3},m=>m.bat.n===3],[{facade:28},m=>m.cadre[0]<=28],[{fond:1},m=>m.bat.ss],[{fond:2},m=>!m.bat.ss],[{texte:"toit plat"},m=>m.reglages?.plat],[{texte:"mansarde"},m=>m.reglages?.pentes?.f===2||/mansarde/i.test(m.nom+m.dit)],[{texte:"jumelé"},m=>/jumelé/i.test(m.nom+m.dit)],
  [{texte:"3 chambres",etages:2,fond:1},m=>m.bat.n===2&&m.bat.ss&&(/trois chambres/.test(plat(m.dit))||Object.values(m.niveaux).flatMap(N=>N.pieces||[]).filter(([n])=>/^Chambre/.test(n)).length===3)]]){const r=vus(q),faux=r.filter(i=>!bon(L[i])),sans=L.filter((m,i)=>bon(m)&&!r.includes(i));if(faux.length||sans.length&&!q.texte?.startsWith("3"))dire("la recherche "+JSON.stringify(q),`de trop : ${faux.map(i=>L[i].nom).join(", ")||"rien"} ; manquent : ${sans.map(m=>m.nom).join(", ")||"rien"}`)}
 for(const[a,b]of[["24x30","24 × 30 pi"],["ÉCURIE","ecurie"],["trois chambres","3 chambres"],["garages","garage"],["12 logements","douze logements"],["maison en L","maison en forme de L"],["maison intergénérationnelle","maison bigénération"]])if(vus({texte:a}).join()!==vus({texte:b}).join())dire("la recherche",`« ${a} » et « ${b} » ne trouvent pas la même chose`);
 const p=trouver({texte:"25x31"});if(!p.proches&&!p.rangs.some(i=>/25 × 31/.test(plat(L[i].dit))))dire("la recherche","une grandeur qu'aucun n'a ne propose pas les plus proches");if(vus({texte:"zzz"}).length||vus({}).length!==L.length)dire("la recherche","rien ne devrait trouver « zzz », et rien ne devrait manquer sans demande")}

// ── Chaque modèle ──
for(const[i,m]of L.entries()){if(rangs.size&&!rangs.has(i))continue;if(!rangs.size&&m.grand&&process.env.SANS_GRANDS)continue;vus++;const t=performance.now();let r;
 // Un grand immeuble s'ouvre un instant après le toucher, le temps que le bouton le dise.
 try{H.modele(m.nom);for(let n=0;n<400&&W.Projets.courant?.nom!==m.nom;n++)await H.attendre(25);r=await juger(lit,i,ATTENDU[i]?.[2]);if(ATTENDU[i]&&!(ATTENDU[i][0]===m.nom&&ATTENDU[i][1].test(r.stat)))r.fautes.push(r.F.corriger.at(-1)??""),r.F.corriger.push("sa grandeur a changé : "+r.stat)}catch(e){dire(m.nom,e.stack.split("\n").slice(0,3).join(" "));continue}
 const s=((performance.now()-t)/1000).toFixed(1);if(r.fautes.length){fautes++;console.log(`ERREUR ${i} ${m.nom}, ${genre.get(m.nom)} (${s} s)`);for(const[k,l]of Object.entries(r.F))for(const f of l)console.log(`   ${k} : ${f}`)}
 else console.log(`juste  ${i} ${m.nom} : ${r.aire} pi², ${r.niveaux} niveau${r.niveaux>1?"x":""}, ${r.chambres} chambre${r.chambres>1?"s":""} (${s} s)`);
 if(bavard)for(const v of r.V){console.log(`   niveau ${v.k} : ${v.aire} pi²`);for(const q of v.A.filter(q=>q.aire>3))console.log(`      ${q.nom||"(sans nom)"} : ${q.libre.map(x=>x.toFixed(1)).join(" × ")} pi, ${q.aire.toFixed(0)} pi², ${q.portes.length} porte${q.portes.length>1?"s":""}, ${q.fen.length} fenêtre${q.fen.length>1?"s":""}`)}
 if(image)vues.push({nom:m.nom,dit:m.dit,svg:r.R.map((N,i)=>tracer(N,r.V[i],m.niveaux[N.k]?.pieces||[]))})}
console.log(`${vus} modèles sur ${L.length}, ${fautes} en faute, ${Math.round((performance.now()-t0)/1000)} s`);

// ── Les dessins ── Une image par modèle, tous ses niveaux côte à côte.
if(image){fs.mkdirSync(image,{recursive:true});const{chromium}=await import("playwright"),b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--no-sandbox"]}),p=await b.newPage({viewport:{width:2000,height:700}});
 for(const v of vues){await p.setContent(`<!doctype html><html lang="fr"><body style="margin:12px;background:#fff;font-family:sans-serif;display:inline-block"><h1 style="font-size:20px;margin:0 0 8px">${v.nom} <small style="font-weight:400">${v.dit}</small></h1><div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-end;max-width:1960px">${v.svg.join("")}</div></body></html>`);
  const f=path.join(image,v.nom.replace(/[\\/:*?"<>|]/g,"-")+".png");await p.locator("body").screenshot({path:f});console.log("dessin : "+f)}
 await b.close()}
// Un niveau vu de dessus, le nord en haut : murs, portes et leur débattement, fenêtres, escaliers (en bleu, il monte ; en gris, il arrive), et chaque pièce avec ses mesures libres.
function tracer(N,v,noms){
 const X=N.pts.map(p=>p[0]),Y=N.pts.map(p=>p[1]),x0=Math.min(...X),y1=Math.max(...Y),w=Math.max(...X)-x0,h=y1-Math.min(...Y),e=Math.min(1.7,560/Math.max(w,h)),x=a=>((a-x0)*e+30).toFixed(1),y=b=>((y1-b)*e+30).toFixed(1),poly=(Q,s)=>`<polygon points="${Q.map(q=>x(q[0])+","+y(q[1])).join(" ")}" ${s}/>`,n=N.pts.length,t=[];
 const axe=i=>{const z=N.murs.find(z=>i>=n&&z.i===i);if(z)return{o:[z.x0,z.y0],u:z.u,m:z.m,e:z.e,z};const a=N.pts[i],b=N.pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{o:a,u,m:[-u[1],u[0]],e:N.ep}},au=(q,s,d)=>[q.o[0]+q.u[0]*s+q.m[0]*d,q.o[1]+q.u[1]*s+q.m[1]*d];
 const In=D.decaler(N.pts,N.pts.map(()=>N.ep));t.push(poly(N.pts,'fill="#333"'),poly(In,'fill="#fff"'));
 for(const z of N.murs)if(z.ok)t.push(poly(z.coins,z.poutre?'fill="none" stroke="#c60" stroke-dasharray="6 4"':'fill="#555"'));
 for(const s of N.venus)for(const r of s?.trous||[])t.push(poly([[r.x0,r.y0],[r.x1,r.y0],[r.x1,r.y1],[r.x0,r.y1]],'fill="#ddd" stroke="#888"'));for(const s of N.escs)for(const r of s?.corps||[])t.push(poly([[r.x0,r.y0],[r.x1,r.y0],[r.x1,r.y1],[r.x0,r.y1]],'fill="#bcdcff" stroke="#36c"'));
 for(const b of N.portes){const q=axe(b.i),f=q.e/2;t.push(poly([au(q,b.a,-f),au(q,b.a+b.l,-f),au(q,b.a+b.l,f),au(q,b.a,f)],b.hors?'fill="red"':'fill="#fff" stroke="#b60" stroke-width=".8"'));for(const s of D.vantaux(b.t,b.l,q.e,b.o))t.push(`<polyline points="${s.p.map(([c,d])=>au(q,b.a+c,d)).map(c=>x(c[0])+","+y(c[1])).join(" ")}" fill="none" stroke="#b60" stroke-width=".8"/>`)}
 for(const b of N.baies){const q=axe(b.i);t.push(poly([au(q,b.a,0),au(q,b.a+b.l,0),au(q,b.a+b.l,q.e),au(q,b.a,q.e)],`fill="${b.hors?"red":b.t==="garage"?"#9a7":b.bas>0?"#6cf":"#fb6"}"`))}
 // Le nom au point que donne le modèle ; dessous, le plus grand rectangle libre et la superficie.
 for(const r of v.A){if(r.aire<=3)continue;const o=noms.find(q=>q[0]===r.nom),c=o?[o[1]*12,o[2]*12]:[(r.b[0]+r.b[2])/2+x0,(r.b[1]+r.b[3])/2+Math.min(...Y)];t.push(`<text x="${x(c[0])}" y="${y(c[1])}" text-anchor="middle" font-size="11" fill="#06c">${r.nom||"(sans nom)"}<tspan x="${x(c[0])}" dy="12" font-size="10" fill="#333">${r.libre.map(a=>a.toFixed(1)).join(" × ")}</tspan></text>`)}
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${(w*e+60).toFixed(0)}" height="${(h*e+60).toFixed(0)}"><text x="30" y="18" font-size="13" font-weight="700">${["Rez-de-chaussée","2e étage","3e étage","Sous-sol"][N.k]}, ${(w/12).toFixed(1)} × ${(h/12).toFixed(1)} pi</text>${t.join("")}</svg>`}
process.exit(fautes?1:0);
