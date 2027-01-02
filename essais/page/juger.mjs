// Juge une maison toute faite comme un entrepreneur la lirait : rien à corriger, chaque pièce a son nom, sa porte et sa lumière, chaque chambre a sa garde-robe et une fenêtre
// par où sortir, on entre partout sans se cogner. Le même jugement sert dans Chrome (`modeles.mjs`) et sans navigateur (`banc/modeles.mjs`).
//   `lit` : comment on lit la page. `texte(sel)`, et `evaluer(fonction, argument)`, qui rend ce que la fonction rend dans la page.
import {atteintes,lire,passage,placard,releve} from "./lecture.mjs";
export const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\u2060/g,"").replace(/\s+/g," ").trim();
// Le passage le plus étroit, en pouces, mesuré sur une trame d'un pouce : un corridor de 36 po y fait 35 ou plus.
const ETROIT=35;
// Ce qu'on n'atteint pas de la porte d'entrée, et c'est voulu : un local technique qui a sa porte, l'étage d'une rallonge, ouvert sur celui de la maison.
const AILLEURS={"Cabanon de piscine":/^0 Rangement et filtration$/,"Rallonge à deux étages":/^1 /};
// Les immeubles à corridor : combien de logements. Le numéro de chacun est dans le nom de ses pièces.
export const LOGIS={"Huit logements":8,"Douze logements":12,"24 logements":24,"48 logements":48,"65 logements":65};
// Les six premiers ne changent plus : leurs pièces n'ont pas toutes un nom, et leurs chambres sont celles d'avant ces règles.
export const ANCIENS=6;
// À partir de ce rang, un modèle dit toujours dans sa ligne combien il a de chambres.
const DIT=61;
const ETAGE=d=>[["Chambre",6.4,4.9+d],["Salle de bain",15.9,4.9+d],["Chambre 2",25.5,4.9+d],["Garde-robe",3.7,12.9+d],["Corridor",16,12.9+d],["Garde-robe 2",28.3,12.9+d],["Chambre 3",8.2,21.1+d],["Chambre 4",23.8,21.1+d]],
 NOMS={"Bungalow":{0:[["Cuisine et salon",10.2,7.2],["Chambre",23.7,7.2],["Garde-robe",28.5,10.8],["Chambre 2",35.9,7.2],["Garde-robe 2",30.9,3.5],["Salle de bain",23.8,22.7],["Chambre 3",33.6,22.7],["Garde-robe 3",36.6,15.8]]},
  "Deux étages":{0:[["Cuisine et salon",5.5,13],["Entrée",20.8,6.6],["Bureau",28.2,6.6],["Salle d’eau",28.2,16.2],["Buanderie",28.2,22.5]],1:ETAGE(0)},
  "Deux étages et garage":{0:[["Cuisine et salon",5.5,17],["Entrée",20.8,10.6],["Buanderie",28.2,10.6],["Salle d’eau",28.2,20.8],["Garde-manger",28.2,27.1]],1:ETAGE(4)},
  "Chalet à un versant":{0:[["Cuisine et salon",14,6.1],["Chambre",5.6,17.9],["Salle de bain",14,17.9],["Chambre 2",22.4,17.9]]},"Agrandissement":{0:[["Salle familiale",8,7.2]]}};
// Ce que la page écrit en rouge, là où elle le montre : une section cachée garde parfois le texte du plan d'avant.
const rouges=sel=>[...document.querySelectorAll(sel)].filter(e=>!e.closest("[hidden]")).map(e=>e.textContent);
const nombre={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10},NB=`(${Object.keys(nombre).join("|")})`;
// Combien de chambres annonce la ligne d'un modèle de `n` étages : « trois chambres », « un logement de deux chambres par étage », « deux maisons de trois chambres ».
export const annoncees=(s,n)=>{let t=null;const plus=v=>{t=(t||0)+v;return" "},reste=s.replace(new RegExp(`${NB} (?:logements?|maisons?|unités?)(?: jumelées?| en rangée)? d(?:e |’)${NB} chambres?( par étage)?`,"g"),(_,a,b,e)=>plus(nombre[a]*nombre[b]*(e?n:1)));
 for(const[,a]of reste.matchAll(new RegExp(`${NB} chambres?`,"g")))plus(nombre[a]);return t};
// Les dimensions données dans la ligne du modèle : la superficie du rez-de-chaussée, sans celles d'un étage.
export const pieds=s=>[...s.matchAll(/(étage de )?(\d+) × (\d+) pi/g)].filter(m=>!m[1]).reduce((a,m)=>a+m[2]*m[3],0);
// Ce qui ne va pas dans le modèle `i`, déjà ouvert dans la page : une phrase par faute, rangées par sujet. `chambres` : ce qu'on attend, si on le sait d'ailleurs.
export async function juger(lit,i,chambres){
 const m=await lit.evaluer(i=>{const{nom,dit,cadre,bat,grand,niveaux}=Maisons.LISTE[i];return{nom,dit,cadre,logis:Maisons.LISTE[i].logis||0,grand:!!grand,n:bat.n,chauffe:bat.chauffe??1,niveaux:Object.fromEntries(Object.entries(niveaux).map(([k,N])=>[k,N.pieces||null]))}},i),{nom}=m,dit=plat(m.dit),neuf=i>=ANCIENS,
  F={corriger:[],refus:[],charges:[],escalier:[],partie9:[],plan:[],terrasses:[],entrepreneur:[],passage:[],entree:[],murs:[]},logis=LOGIS[nom]||m.logis,N=await lit.evaluer(()=>__essai()[0].ordre.map(k=>({k,esc:!!__essai()[0].niv[k].esc})));
 const q=plat(await lit.texte("#q-etat")),R1=(await lit.evaluer(rouges,"#baies .hors, #code-liste li.faux")).map(plat),R2=(await lit.evaluer(rouges,"#charges-liste li.faux")).map(plat),s=plat(await lit.texte("#stat"));
 if(/corriger|trop|sans mur|n’a pas|ne tient|ne ferme/.test(q))F.corriger.push(q);F.corriger.push(...R1);F.charges.push(...R2);if(N.some(n=>n.esc)&&/Escalier/.test(q))F.escalier.push(q);
 // Ce que le modèle demande et que le module ne bâtit pas : un toit, un plafond, une lucarne ou une terrasse refusés ne se voient pas toujours sur le plan.
 F.refus.push(...await lit.evaluer(()=>{const[b]=__essai(),p=Projets.courant.plan,r=[];if(p.plat&&!(b.plat?.pontage>0))r.push("toit plat");if(p.pentes&&b.pentes?.forme!==p.pentes.f)r.push(p.pentes.f===2?"mansarde":"deux pentes");if(p.plafond&&b.plafond?.forme!==p.plafond.f)r.push("plafond en pente");if(p.grenier&&!(b.grenier?.fermes>0))r.push("grenier");for(const k of b.ordre)for(const L of b.niv[k].Lu||[])if(!L.batie)r.push(`lucarne ${L.no}, niveau ${k}`);for(const T of b.ter)if(!T.batie)r.push(`terrasse ${T.no}, niveau ${T.k}`);return r.map(q=>"refusé : "+q)}));
 if(m.grand!==/Au-delà de 600 m² par étage, la partie 9 du Code ne s’applique pas : il faut un architecte et un ingénieur/.test(s))F.partie9.push(s);
 // Son plan, marché pièce par pièce. Une chambre neuve reçoit un rectangle de 9 × 10 pi, à deux ou trois pouces près.
 const R=await releve({evaluate:lit.evaluer}),V=R.map(N=>lire(N,m.niveaux[N.k]||NOMS[nom]?.[N.k]||[])),dits=V.flatMap(v=>v.fautes.map(f=>`niveau ${v.k}, ${f}`)),P=V.flatMap(v=>v.A.filter(r=>r.aire>3).map(r=>({...r,r,k:v.k}))),
  dire=(quoi,ok)=>{if(!ok)dits.push(quoi)},est=(r,s)=>s.test(r.nom),mesures=r=>`${r.nom} ${r.libre.map(v=>v.toFixed(1)).join(" × ")} pi`,aire=V.find(v=>!v.k).aire;
 dire(`${pieds(dit)} pi² annoncés, ${aire} au rez-de-chaussée`,Math.abs(pieds(dit)-aire)<1);
 for(const v of V){const S=P.filter(r=>r.k===v.k),X=S.map(r=>r.nom).filter(Boolean);dire(`niveau ${v.k}, un nom sert deux fois`,new Set(X).size===X.length);for(const r of S){if(!r.nom)dire(`niveau ${v.k}, une pièce de ${r.aire.toFixed(0)} pi² sans nom`,!neuf&&v.k===3||r.garage);dire(`« ${r.nom} » est trop long`,r.nom.length<=28);dire(`${mesures(r)} n'a pas de porte`,r.portes.length||r.part||r.arrive||r.existant)}
  // De la lumière à chaque étage où l'on vit : 5 % de verre, soit 8 % d'ouverture brute. Le garage n'en demande pas ; au sous-sol d'une maison, chaque chambre a la sienne ; un logement au sous-sol en veut pour toutes ses pièces.
  const jour=(Q,a,quoi)=>{const w=Q.flatMap(r=>r.fen).reduce((s,f)=>s+f.l*f.h/144,0);dire(`niveau ${v.k}, ${(w/a*100).toFixed(1)} % de fenêtres${quoi}`,w>.08*a)},somme=Q=>Q.reduce((s,r)=>s+r.aire,0),commun=S.filter(r=>logis&&!/\d{3}/.test(r.nom)),H=S.filter(r=>!r.garage&&!est(r,/mécanique|^Palier/));
  if(v.k===3&&!S.some(r=>est(r,/^Cuisine/)))for(const r of S.filter(r=>est(r,/^Chambre/)))jour([r],r.aire," dans « "+r.nom+" »");
  else if(S.some(r=>est(r,/^(Cuisine|Salle familiale|Chambre|Bureau)/)))v.k===3?jour(H,somme(H)," au logement"):jour(S.filter(r=>!r.garage),v.aire-somme(S.filter(r=>r.garage||commun.includes(r))),"")}
 const ch=P.filter(r=>est(r,/^Chambre/)),annonce=logis?null:annoncees(dit,m.n);
 if(chambres!=null)dire(`${ch.length} chambres, ${chambres} attendues`,ch.length===chambres);
 if(annonce!=null)dire(`${annonce} chambre(s) annoncée(s), ${ch.length} au plan`,annonce===ch.length);else if(i>=DIT&&ch.length&&!logis)dits.push(`${ch.length} chambre(s) au plan, et sa ligne n'en dit rien`);
 for(const r of P.filter(r=>est(r,/^(Chambre|Dortoir)/))){dire(`${mesures(r)}, ${r.aire.toFixed(0)} pi² : trop petite`,neuf?r.libre[0]>=8.75&&r.libre[1]>=10:r.aire>=100);dire(r.nom+" : pas de porte de 30 po",r.portes.some(d=>d.t==="battante"&&d.n>=30&&d.autre?.portes&&!placard(d.autre)));
  // Une fenêtre qui coulisse n'ouvre que de moitié : il faut 0,35 m² (542 po²) et 380 mm (15 po) de jour.
  dire(r.nom+" : pas de fenêtre par où sortir",r.fen.some(f=>f.l/2-3>=15&&(f.l/2-3)*(f.h-6)>=542));if(neuf&&est(r,/^Chambre/))dire(r.nom+" : pas de garde-robe",r.portes.some(d=>/^Garde-robe/.test(d.autre?.nom)))}
 for(const r of P.filter(r=>est(r,/^Salle de bain/)))dire(mesures(r)+" : trop petite",r.libre[0]>=4.9&&r.aire>=38);
 // Les portes qui demandent plus que l'usage (9.5.5.1. à 9.5.5.3.) : 32 po à une buanderie, à la mécanique et à des toilettes publiques ; et d'un corridor de 860 mm ou plus, 30 po à une salle d'eau au moins.
 if(neuf)for(const r of P){const eau=d=>/^Salle (de bain|d’eau)/.test(d.autre.nom),L=r.portes.filter(d=>["battante","pliante","double"].includes(d.t)&&d.autre?.portes);
  if(est(r,/mécanique|buanderie|lavage|^Salle de toilettes/i))for(const d of L)dire(`« ${r.nom} » : une porte de ${d.n} po, il en faut 32`,d.n>=32||placard(d.autre)||eau(d));
  if(est(r,/^(Corridor|Palier|Entrée|Vestibule)/)&&r.libre[0]*304.8>=850){const l=L.filter(eau);dire(`« ${r.nom} » : pas de porte de 30 po vers une salle d'eau`,!l.length||l.some(d=>d.n>=30))}}
 const existant=P.some(r=>r.existant);
 if(ch.length){dire("pas de salle de bain",P.some(r=>est(r,/^Salle de bain/)));if(!V[0].A.some(r=>r.existant))dire("pas de cuisine",P.some(r=>est(r,/^Cuisine/)));if(neuf&&!N.some(n=>n.k===3&&n.esc)&&!existant)dire("ni sous-sol, ni place pour la mécanique",P.some(r=>est(r,logis?/mécanique|lavage/i:/mécanique|rangement/i)))}
 // Dans un immeuble, chaque logement a toutes ses pièces, une seule porte d'entrée, sur le corridor, et rien ne mène chez le voisin.
 if(logis){const no=r=>r?.nom?.match(/\d{3}/)?.[0],G=new Map();for(const r of P)if(no(r))(G.get(no(r))||G.set(no(r),[]).get(no(r))).push(r);dire(`${G.size} logements, ${logis} attendus`,G.size===logis);
  for(const[n,Q]of G){const manque=[/^Salon/,/^Cuisine/,/^Salle de bain/,/^Chambre/,/^Vestiaire/,/lavage/i].filter(s=>!Q.some(r=>est(r,s)));dire(`logement ${n}, il manque ${manque.join(" ")}`,!manque.length);
   const d=Q.flatMap(r=>r.portes.filter(q=>q.autre!=="dehors"&&no(q.autre)!==n));dire(`logement ${n}, ${d.length} portes vers ${d.map(q=>q.autre?.nom).join(", ")}`,d.length===1&&/^Corridor commun/.test(d[0].autre?.nom)&&d[0].n>=34)}}
 // Ses terrasses et ses balcons : ce qui s'écrirait en rouge sur les fiches, comme deux balcons qui se croisent.
 F.terrasses.push(...(await lit.evaluer(()=>{const[b,,avis]=__essai();return b.ter.flatMap(T=>avis(T).filter(a=>a.g===2).map(a=>`${T.nom} ${T.no} : ${a.t}`))})).map(plat));
 // Dans un bâtiment chauffé, un garage se sépare du reste par un mur isolé et une porte de 34 po. Un atelier ouvert sur le garage en fait partie ; une pièce nommée où donne une grande porte n'en est pas un.
 if(m.chauffe)for(const r of P.filter(r=>r.garage&&/^(Garage|$)/.test(r.nom)))for(const d of r.portes)if(d.autre!=="dehors"&&!/^Garage/.test(d.autre?.nom))dire(`du garage à « ${d.autre?.nom} », ni mur isolé ni porte pleine`,d.iso&&d.t==="battante"&&d.n>=34);
 F.plan=dits;
 // Ce que la page en retient : chaque pièce a son nom ; dans un bâtiment chauffé, seul un garage ne l'est pas, et les murs sont en 2 × 6.
 const[T,murs]=await lit.evaluer(()=>{const[b,ep]=__essai();return[b.ordre.flatMap(k=>b.niv[k].P.pieces.filter(p=>!p.gaine).map(p=>({nom:p.nom,froid:p.froid}))),ep(0)]});
 if(neuf){const sans=T.filter(x=>!x.nom).length,f=T.filter(x=>x.froid&&!/^Garage/.test(x.nom)).map(x=>x.nom);if(sans)F.entrepreneur.push(sans+" pièces sans nom dans la page");if(f.length)F.entrepreneur.push("non chauffé : "+f.join(", "));if(m.chauffe&&murs!==5.5)F.entrepreneur.push("chauffé, avec des murs de 2 × 4")}
 const e=passage(V),vu=atteintes(V,2),E=atteintes(V,32,1),L=P.filter(r=>!E.has(r.r)&&!AILLEURS[nom]?.test(r.k+" "+r.nom));
 if(e.w<ETROIT)F.passage.push(`${e.w.toFixed(1)} po avant ${e.ou.map(r=>r.nom||r.aire.toFixed(0)+" pi²").join(", ")}`);{const z=P.filter(r=>!vu.has(r.r));if(z.length)F.passage.push("jamais atteintes : "+z.map(r=>r.nom||"?").join(", "))}
 if(L.length)F.entree.push("de la porte d'entrée, pas 32 po de passage jusqu'à "+L.map(r=>`niveau ${r.k}, ${r.nom||r.aire.toFixed(0)+" pi²"}`).join(" ; "));
 // Chaque mur intérieur a la longueur écrite dans le modèle, à l'épaisseur des murs où il finit près, et aucun ne finit dans une porte.
 const voulus=await lit.evaluer(i=>{const m=Maisons.LISTE[i];return Maisons.plan(m).niveaux.map(k=>(k.cloisons||[]).map(c=>Math.hypot((c.f[2]-c.f[0])*m.cadre[0],(c.f[3]-c.f[1])*m.cadre[1])*12))},i);
 if(neuf)for(const N of R)voulus[N.k].forEach((v,j)=>{const z=N.murs.find(z=>z.k===j),l=z?.ok?z.L:NaN;if(!(Math.abs(l-v)<(N.k===3?16.6:11.6)))F.murs.push(`niveau ${N.k}, mur ${j+1} : ${z?(z.L/12).toFixed(1)+" pi":"absent"}, prévu ${(v/12).toFixed(1)} pi`)});
 return{nom,dit,F,R,V,P,T,murs,voulus,chambres:ch.length,aire,stat:s,niveaux:N.length,fautes:Object.values(F).flat()}}
