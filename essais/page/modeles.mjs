// Les maisons toutes faites : rangées par genre, chacune se charge d'une touche, ferme, se calcule sans faute, devient un plan enregistré et se modifie.
// Chaque plan est aussi lu comme on le marche : on entre partout, rien ne se frappe, chaque chambre a sa porte, sa garde-robe et une fenêtre par où sortir.
// `node modeles.mjs 30-39` ne charge que ces rangs-là.
import {createHash} from "node:crypto"; import {ouvrir} from "./commun.mjs"; import {atteintes,faireParler,lire,passage,placard,releve} from "./lecture.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
// Une attente par modèle, dans l'ordre de la liste : son nom, ce que dit l'en-tête, ses chambres. Un nouveau modèle s'ajoute à la fin.
const ATTENDU=[["Bungalow",/^1 120 pi² par niveau, un étage et sous-sol/,3],["Deux étages",/^832 pi² par niveau, 2 étages et sous-sol/,4],["Deux étages et garage",/^Sous-sol 832, RDC 1 168 et 2e 832 pi²/,4],["Garage double",/^576 pi² au sol/,0],["Chalet à un versant",/^672 pi² au sol/,2],["Agrandissement",/^224 pi² au sol, 44,0 pi de murs/,0],
 ["Petit bungalow",/^864 pi² par niveau, un étage et sous-sol/,2],["Grand bungalow",/^1 344 pi² par niveau, un étage et sous-sol/,3],["Bungalow et garage",/^Sous-sol 1 120 et RDC 1 568 pi²/,3],["Plain-pied sur dalle",/^1 008 pi² au sol, 128,0 pi/,2],["Plain-pied en L",/^2 032 pi² au sol, 208,0 pi/,3],
 ["Maison étroite",/^720 pi² par niveau, 2 étages et sous-sol/,3],["Chambre au-dessus du garage",/^Sous-sol 784, RDC 1 176 et 2e 1 176 pi²/,4],["Quatre versants",/^896 pi² par niveau, 2 étages et sous-sol/,4],["Étage en retrait",/^Sous-sol 1 120, RDC 1 120 et 2e 672 pi²/,3],["Maison de ville",/^720 pi² par niveau, 3 étages,/,3],
 ["Duplex",/^1 008 pi² par niveau, 2 étages et sous-sol/,4],["Moitié de jumelé",/^768 pi² par niveau, 2 étages et sous-sol/,3],["Bigénération",/^Sous-sol 896, RDC 1 456 et 2e 896 pi²/,5],["Chalet à deux versants",/^768 pi² au sol, 112,0 pi/,2],["Chalet à étage partiel",/^RDC 768 et 2e 480 pi²/,3],["Mini-maison",/^432 pi² au sol, 96,0 pi/,1],
 ["Garage simple",/^336 pi² au sol, 76,0 pi/,0],["Garage triple",/^864 pi² au sol, 120,0 pi/,0],["Garage et logement",/^672 pi² par niveau, 2 étages,/,1],["Atelier",/^1 200 pi² au sol, 140,0 pi/,0],["Rallonge à deux étages",/^320 pi² par niveau, 2 étages,/,1],["Solarium",/^192 pi² au sol, 40,0 pi/,0],["Garage contre la maison",/^384 pi² au sol, 56,0 pi/,0],["Remise",/^192 pi² au sol, 56,0 pi/,0],
 ["Garage et atelier",/^864 pi² au sol, 120,0 pi/,0],["Garage haut",/^792 pi² au sol, 124,0 pi/,0],["Écurie",/^1 152 pi² au sol, 136,0 pi/,0],["Cabanon de piscine",/^240 pi² au sol, 64,0 pi/,0],["Rallonge de côté",/^384 pi² au sol, 56,0 pi/,1],["Vestibule d’entrée",/^80 pi² au sol, 26,0 pi/,0],["Garage double et buanderie",/^768 pi² au sol, 88,0 pi/,0],
 ["Bureaux",/^1 008 pi² au sol, 128,0 pi/,0],["Local commercial",/^1 344 pi² au sol, 152,0 pi/,0],["Garage de mécanique",/^1 408 pi² au sol, 152,0 pi/,0],
 ["Camp de chasse",/^640 pi² au sol, 104,0 pi/,0],["Cabane à sucre",/^640 pi² au sol, 104,0 pi/,0],["Garage et rangement",/^528 pi² au sol, 92,0 pi/,0],["Remise à machinerie",/^1 440 pi² au sol, 156,0 pi/,0],["Pavillon de cour",/^624 pi² au sol, 100,0 pi/,1],["Plain-pied sans marche",/^1 232 pi² au sol, 144,0 pi/,2],["Bungalow en T",/^1 272 pi² au sol, 156,0 pi/,3],
 ["Bungalow surélevé",/^1 144 pi² par niveau, un étage et sous-sol/,5],["Bungalow et logement",/^1 232 pi² par niveau, un étage et sous-sol/,5],["Maison de campagne",/^936 pi² par niveau, 2 étages et sous-sol/,3],["Maison sur garage",/^864 pi² par niveau, 3 étages,/,3],
 ["Triplex",/^1 152 pi² par niveau, 3 étages et sous-sol/,9],["Cottage carré",/^676 pi² par niveau, 2 étages et sous-sol/,3],["Quatre logements",/^1 664 pi² par niveau, 2 étages et sous-sol/,8],["Six logements",/^1 664 pi² par niveau, 3 étages et sous-sol/,12],
 ["Huit logements",/^3 596 pi² par niveau, 2 étages,/,16],["Douze logements",/^3 248 pi² par niveau, 3 étages,/,18],["24 logements",/^6 264 pi² par niveau, 3 étages,/,36],
 ["48 logements",/^12 876 pi² par niveau, 3 étages,/,72],["65 logements",/^16 588 pi² par niveau, 3 étages,/,83],["Triplex à toit plat",/^1 152 pi² par niveau, 3 étages et sous-sol/,9]];

// Les six premiers ne changent plus : des plans enregistrés en partent, et d'autres essais en ont les quantités.
// Les deux maisons à étage ont changé deux fois, le 1er janvier 2027 : la porte de la salle de bain, de 28 à 30 po (9.5.5.3.), puis celle de la
// buanderie, de 30 à 32 po (9.5.5.1.). Rien d'autre.
// Le Bungalow, une fois, le même jour : sa trémie fermait le corridor des chambres. L'escalier a reculé de 3 pi, et le mur 1 s'allonge jusqu'au bout de la trémie.
const FIGES=["16088fb7f9","a333b31c5b","9b48b0d2b4","86e245e3a5","8833dcbb1f","8b1aa2766e"];
// Le passage le plus étroit, en pouces, mesuré sur une trame d'un pouce : un corridor de 36 po y fait 35 ou plus.
const ETROIT=35;
// Ce qu'on n'atteint pas de la porte d'entrée, et c'est voulu : un local technique qui a sa porte, l'étage d'une rallonge, ouvert sur celui de la maison.
const AILLEURS={"Cabanon de piscine":/^0 Rangement et filtration$/,"Rallonge à deux étages":/^1 /};
// Les immeubles à corridor : combien de logements. Le numéro de chacun est dans le nom de ses pièces.
const LOGIS={"Huit logements":8,"Douze logements":12,"24 logements":24,"48 logements":48,"65 logements":65};
// Les pièces des six premiers, quand le modèle ne les nomme pas lui-même : [nom, x, y], en pieds, par niveau.
const ETAGE=d=>[["Chambre",6.4,4.9+d],["Salle de bain",15.9,4.9+d],["Chambre 2",25.5,4.9+d],["Garde-robe",3.7,12.9+d],["Corridor",16,12.9+d],["Garde-robe 2",28.3,12.9+d],["Chambre 3",8.2,21.1+d],["Chambre 4",23.8,21.1+d]],
 NOMS={"Bungalow":{0:[["Cuisine et salon",10.2,7.2],["Chambre",23.7,7.2],["Garde-robe",28.5,10.8],["Chambre 2",35.9,7.2],["Garde-robe 2",30.9,3.5],["Salle de bain",23.8,22.7],["Chambre 3",33.6,22.7],["Garde-robe 3",36.6,15.8]]},
  "Deux étages":{0:[["Cuisine et salon",5.5,13],["Entrée",20.8,6.6],["Bureau",28.2,6.6],["Salle d’eau",28.2,16.2],["Buanderie",28.2,22.5]],1:ETAGE(0)},
  "Deux étages et garage":{0:[["Cuisine et salon",5.5,17],["Entrée",20.8,10.6],["Buanderie",28.2,10.6],["Salle d’eau",28.2,20.8],["Garde-manger",28.2,27.1]],1:ETAGE(4)},
  "Chalet à un versant":{0:[["Cuisine et salon",14,6.1],["Chambre",5.6,17.9],["Salle de bain",14,17.9],["Chambre 2",22.4,17.9]]},"Agrandissement":{0:[["Salle familiale",8,7.2]]}};
const seuls=process.argv.slice(2).flatMap(a=>{const[d,f=d]=a.split("-").map(Number);return Array.from({length:f-d+1},(_,i)=>d+i)});
const{p,c,cote,fin}=await ouvrir({port:8360,w:390,h:844,url:"/formules.json"});await faireParler(c);await p.goto(new URL("/",p.url()).href);await p.waitForTimeout(900);p.setDefaultTimeout(120000);
const t=async s=>plat(await p.textContent(s)),plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),
 deborde=()=>p.evaluate(()=>{const t=document.querySelector(".tiroir");return[document.documentElement,t].some(e=>e.scrollWidth>e.clientWidth)||[...t.querySelectorAll("button,b,small,h3")].some(b=>b.offsetWidth&&getComputedStyle(b).display!=="inline"&&b.scrollWidth>b.clientWidth+1)}),
 tiroir=async()=>{if(await p.isVisible("#pr-modeles .genres"))return;await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120);await p.tap("#projet");await p.waitForTimeout(150);await p.tap("#pr-modeles summary");await p.waitForTimeout(150)},
 haut=()=>p.evaluate(()=>document.querySelector(".tiroir").scrollHeight),
 cartes=()=>p.evaluate(()=>[...document.querySelectorAll("#pr-modeles [data-i]")].filter(b=>b.offsetWidth).map(b=>({i:+b.dataset.i,nom:b.querySelector("b").textContent,y:Math.round(b.getBoundingClientRect().top),murs:!!b.querySelector("svg path")?.getAttribute("d")})));

// ── Le choix ──
verifier("la feuille vide les propose",/Modèles/.test(await t("#outils")));verifier("aucun petit plan ne se dessine avant qu'on ouvre",!await p.locator("#pr-modeles svg").count());
await p.tap('[data-a="modeles"]');await p.waitForTimeout(250);
const M=await p.evaluate(()=>({G:Maisons.GENRES,L:Maisons.LISTE.map(({nom,dit,cadre,bat,grand})=>({nom,dit,cadre,grand,n:bat.n,chauffe:bat.chauffe??1}))})),n=M.L.length,h0=await haut(),tot=(await cartes()).map(k=>k.murs),ranges=M.G.flatMap(([,l])=>l);
verifier("à l'ouverture, seuls les petits plans proches sont dessinés",tot.slice(0,4).every(Boolean)&&tot.filter(Boolean).length<n/2,tot.filter(Boolean).length);
for(let y=0;y<h0;y+=500){await p.evaluate(y=>document.querySelector(".tiroir").scrollTo(0,y),y);await p.waitForTimeout(60)}const L=await cartes();await p.evaluate(()=>document.querySelector(".tiroir").scrollTo(0,0));
verifier(n+" modèles, chacun à son rang et avec son petit plan",n===ATTENDU.length&&L.length===n&&L.every(k=>k.murs&&k.nom===ATTENDU[k.i][0])&&new Set(L.map(k=>k.i)).size===n,L.length);verifier("rien ne saute pendant qu'ils se dessinent",await haut()===h0,h0+" puis "+await haut());
verifier("chaque genre dit combien il en a",(await p.locator("#pr-modeles .genres button").allTextContents()).join()===[["Tous",M.L],...M.G].map(([g,l,mot=g])=>mot+l.length).join());
verifier("chacun est dans un genre, et un seul",ranges.length===n&&M.L.every(m=>ranges.filter(r=>r===m.nom).length===1),ranges.length);
verifier("deux par rangée sur un téléphone",L[0].y===L[1].y&&L[2].y>L[0].y&&L[2].y===L[3].y,JSON.stringify(L.slice(0,4)));
for(const[k,[genre,noms]]of M.G.entries()){await p.locator(`#pr-modeles .genres [data-g="${k+1}"]`).tap();await p.waitForTimeout(40);const V=(await cartes()).map(c=>c.nom);verifier(`« ${genre} » ne montre que les siens`,V.join()===noms.join()&&await p.getAttribute(`#pr-modeles .genres [data-g="${k+1}"]`,"aria-pressed")==="true"&&await p.locator('#pr-modeles .genres [aria-pressed="true"]').count()===1,V.join())}
await p.locator('#pr-modeles .genres [data-g="0"]').tap();verifier("« Tous » les ramène tous",(await cartes()).length===n);
for(const w of[320,390,412]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(120);verifier("rien ne déborde à "+w,!await deborde())}await p.setViewportSize({width:390,height:844});
await p.screenshot({path:"modeles-1.png"});
// Ce que leur ligne annonce : les dimensions donnent la superficie du rez-de-chaussée, et la séparation à vérifier se dit dès qu'un mur ou un plancher sépare deux logements. Passé 600 m² par étage, c'est la partie 3 du Code qui se dit.
const pieds=s=>[...s.matchAll(/(étage de )?(\d+) × (\d+) pi/g)].filter(m=>!m[1]).reduce((a,m)=>a+m[2]*m[3],0),separes=new Set([...M.G.find(([g])=>/logements/.test(g))[1],"Maison de ville","Garage et logement"]);
for(const m of M.L){const s=plat(m.dit);if((s.length>120)||separes.has(m.nom)!==/coupe-feu.* à vérifier|partie 3 du Code/.test(s))verifier(m.nom+" : sa ligne dit ce qu'il faut",false,s)}

// ── Chaque modèle ──
const FROIDS=new Set(["Bungalow et garage","Plain-pied en L","Chambre au-dessus du garage","Garage double et buanderie"]),LEGERS=new Set(["Garage simple","Garage triple","Garage contre la maison","Remise","Garage et atelier","Cabanon de piscine","Cabane à sucre"]);
const nombre={un:1,une:1,deux:2,trois:3,quatre:4};
// Un avis se referme seul après quelques secondes : il a pu partir entre le regard et le toucher.
const refermer=async()=>{if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").tap({timeout:3000}).catch(()=>{})};
for(let i=0;i<n;i++){if(seuls.length&&!seuls.includes(i))continue;await tiroir();const[nom,tete,chambres]=ATTENDU[i],neuf=i>=FIGES.length,depart=Date.now();await p.tap(`#pr-modeles [data-i="${i}"]`);
 // Un immeuble : ce qu'il compte de pièces, et le temps qu'il met à s'ouvrir, toucher compris.
 if(LOGIS[nom]){await p.waitForFunction(n=>document.getElementById("p-nom").textContent.replace(/\s+/g," ").trim()===n,nom);console.log(`       ${nom} : ${await p.evaluate(()=>__essai()[3])} pièces, ouvert en ${((Date.now()-depart)/1000).toFixed(1)} s`)}await p.waitForTimeout(700);
 const q=await t("#q-etat"),N=(await plan()).niveaux,rouges=await p.locator("#baies .hors, #code-liste li.faux").count();
 verifier(nom+" : sa grandeur",tete.test(await t("#stat")),await t("#stat"));verifier(nom+" : rien à corriger",!/corriger|trop|sans mur|n’a pas|ne tient|ne ferme/.test(q)&&!rouges,q+" "+rouges);verifier(nom+" : c'est un plan de plus",await t("#p-nom")===nom,await t("#p-nom"));
 {const s=(await t("#stat")).replace(/\u2060/g,""),hors=/Au-delà de 600 m² par étage, la partie 9 du Code ne s’applique pas : il faut un architecte et un ingénieur/.test(s);if(M.L[i].grand||hors)verifier(nom+" : sous le plan, la page dit que la partie 9 ne s'applique pas",M.L[i].grand&&hors,s)}
 // Aucune porte ni fenêtre du modèle n'est refusée, et l'escalier tient.
 const g=await p.locator("#charges-liste li.faux").count();verifier(nom+" : ses charges descendent",g===0,g);
 if(N.some(k=>k.esc))verifier(nom+" : son escalier sert",!/Escalier/.test(q),q);await refermer();
 if(!neuf){const h=await p.evaluate(i=>{const m=Maisons.plan(Maisons.LISTE[i]),{recul,lin,...bat}=m.bat;return JSON.stringify([m.forme,m.pig,bat,m.S??null,m.sol??null,m.niveaux.map(k=>[k.baies,k.cloisons,k.esc,k.sens,k.H,k.rec,k.exi,k.pig,k.hauts,k.sansEsc])])},i),f=createHash("sha1").update(h).digest("hex").slice(0,10);verifier(nom+" : pas un seizième n'a bougé, sauf le béton, qui dépasse de 1 1/8 po, et les linteaux, en haut",f===FIGES[i]&&(await plan()).bat.recul===1.125&&(await plan()).bat.lin===1,f)}
 // Son plan, marché pièce par pièce. Une chambre neuve reçoit un rectangle de 9 × 10 pi, à deux ou trois pouces près.
 const noms=await p.evaluate(i=>Maisons.LISTE[i].niveaux&&Object.fromEntries(Object.entries(Maisons.LISTE[i].niveaux).map(([k,N])=>[k,N.pieces||null])),i),R=await releve(p),V=R.map(N=>lire(N,noms[N.k]||NOMS[nom]?.[N.k]||[])),dits=V.flatMap(v=>v.fautes.map(f=>`niveau ${v.k}, ${f}`)),P=V.flatMap(v=>v.A.filter(r=>r.aire>3).map(r=>({...r,r,k:v.k}))),
  dire=(quoi,ok)=>{if(!ok)dits.push(quoi)},est=(r,s)=>s.test(r.nom),mesures=r=>`${r.nom} ${r.libre.map(v=>v.toFixed(1)).join(" × ")} pi`,aire=V.find(v=>!v.k).aire,dit=plat(M.L[i].dit);
 dire(`${pieds(dit)} pi² annoncés, ${aire} au rez-de-chaussée`,Math.abs(pieds(dit)-aire)<1);
 for(const v of V){const S=P.filter(r=>r.k===v.k),X=S.map(r=>r.nom).filter(Boolean);dire(`niveau ${v.k}, un nom sert deux fois`,new Set(X).size===X.length);for(const r of S){if(!r.nom)dire(`niveau ${v.k}, une pièce de ${r.aire.toFixed(0)} pi² sans nom`,!neuf&&v.k===3||r.garage);dire(`« ${r.nom} » est trop long`,r.nom.length<=28);dire(`${mesures(r)} n'a pas de porte`,r.portes.length||r.part||r.arrive||r.existant)}
  // De la lumière à chaque étage où l'on vit : 5 % de verre, soit 8 % d'ouverture brute. Le garage n'en demande pas ; au sous-sol d'une maison, chaque chambre a la sienne ; un logement au sous-sol en veut pour toutes ses pièces.
  const jour=(Q,a,quoi)=>{const w=Q.flatMap(r=>r.fen).reduce((s,f)=>s+f.l*f.h/144,0);dire(`niveau ${v.k}, ${(w/a*100).toFixed(1)} % de fenêtres${quoi}`,w>.08*a)},somme=Q=>Q.reduce((s,r)=>s+r.aire,0),commun=S.filter(r=>LOGIS[nom]&&!/\d{3}/.test(r.nom)),H=S.filter(r=>!r.garage&&!est(r,/mécanique|^Palier/));
  if(v.k===3&&!S.some(r=>est(r,/^Cuisine/)))for(const r of S.filter(r=>est(r,/^Chambre/)))jour([r],r.aire," dans « "+r.nom+" »");
  else if(S.some(r=>est(r,/^(Cuisine|Salle familiale|Chambre|Bureau)/)))v.k===3?jour(H,somme(H)," au logement"):jour(S.filter(r=>!r.garage),v.aire-somme(S.filter(r=>r.garage||commun.includes(r))),"")}
 const ch=P.filter(r=>est(r,/^Chambre/)),annonce=[...dit.matchAll(/(une|deux|trois|quatre) chambres?/g)].map(m=>m[1]);dire(`${ch.length} chambres, ${chambres} attendues`,ch.length===chambres);if(annonce.length&&!LOGIS[nom])dire(`« ${annonce.join(" et ")} » chambre(s) annoncée(s), ${ch.length} au plan`,annonce.reduce((s,a)=>s+nombre[a],0)*(/chambres? par étage/.test(dit)?M.L[i].n*nombre[dit.match(/(un|deux) logements? de/)[1]]:1)===ch.length);
 for(const r of P.filter(r=>est(r,/^(Chambre|Dortoir)/))){dire(`${mesures(r)}, ${r.aire.toFixed(0)} pi² : trop petite`,neuf?r.libre[0]>=8.75&&r.libre[1]>=10:r.aire>=100);dire(r.nom+" : pas de porte de 30 po",r.portes.some(d=>d.t==="battante"&&d.n>=30&&d.autre?.portes&&!placard(d.autre)));
  // Une fenêtre qui coulisse n'ouvre que de moitié : il faut 0,35 m² (542 po²) et 380 mm (15 po) de jour.
  dire(r.nom+" : pas de fenêtre par où sortir",r.fen.some(f=>f.l/2-3>=15&&(f.l/2-3)*(f.h-6)>=542));if(neuf&&est(r,/^Chambre/))dire(r.nom+" : pas de garde-robe",r.portes.some(d=>/^Garde-robe/.test(d.autre?.nom)))}
 for(const r of P.filter(r=>est(r,/^Salle de bain/)))dire(mesures(r)+" : trop petite",r.libre[0]>=4.9&&r.aire>=38);
 // Les portes qui demandent plus que l'usage (9.5.5.1. à 9.5.5.3.) : 32 po à une buanderie, à la mécanique et à des toilettes publiques ; et d'un corridor de 860 mm ou plus, 30 po à une salle d'eau au moins.
 if(neuf)for(const r of P){const eau=d=>/^Salle (de bain|d’eau)/.test(d.autre.nom),L=r.portes.filter(d=>["battante","pliante","double"].includes(d.t)&&d.autre?.portes);
  if(est(r,/mécanique|buanderie|lavage|^Salle de toilettes/i))for(const d of L)dire(`« ${r.nom} » : une porte de ${d.n} po, il en faut 32`,d.n>=32||placard(d.autre)||eau(d));
  if(est(r,/^(Corridor|Palier|Entrée|Vestibule)/)&&r.libre[0]*304.8>=850){const l=L.filter(eau);dire(`« ${r.nom} » : pas de porte de 30 po vers une salle d'eau`,!l.length||l.some(d=>d.n>=30))}}
 if(chambres){dire("pas de salle de bain",P.some(r=>est(r,/^Salle de bain/)));if(!V[0].A.some(r=>r.existant))dire("pas de cuisine",P.some(r=>est(r,/^Cuisine/)));if(neuf&&!N.some((k,j)=>j===3&&k.esc)&&!P.some(r=>r.existant))dire("ni sous-sol, ni place pour la mécanique",P.some(r=>est(r,LOGIS[nom]?/mécanique|lavage/i:/mécanique|rangement/i)))}
 // Dans un immeuble, chaque logement a toutes ses pièces, une seule porte d'entrée, sur le corridor, et rien ne mène chez le voisin.
 if(LOGIS[nom]){const no=r=>r?.nom?.match(/\d{3}/)?.[0],G=new Map();for(const r of P)if(no(r))(G.get(no(r))||G.set(no(r),[]).get(no(r))).push(r);dire(`${G.size} logements, ${LOGIS[nom]} attendus`,G.size===LOGIS[nom]);
  for(const[n,Q]of G){const manque=[/^Salon/,/^Cuisine/,/^Salle de bain/,/^Chambre/,/^Vestiaire/,/lavage/i].filter(s=>!Q.some(r=>est(r,s)));dire(`logement ${n}, il manque ${manque.join(" ")}`,!manque.length);
   const d=Q.flatMap(r=>r.portes.filter(q=>q.autre!=="dehors"&&no(q.autre)!==n));dire(`logement ${n}, ${d.length} portes vers ${d.map(q=>q.autre?.nom).join(", ")}`,d.length===1&&/^Corridor commun/.test(d[0].autre?.nom)&&d[0].n>=34)}}
 // Ses terrasses et ses balcons : ce qui s'écrirait en rouge sur les fiches, comme deux balcons qui se croisent.
 {const T=await p.evaluate(()=>{const[b,,avis]=__essai();return b.ter.flatMap(T=>avis(T).filter(a=>a.g===2).map(a=>`${T.nom} ${T.no} : ${a.t}`))});verifier(nom+" : rien à redire de ses terrasses et balcons",!T.length,T.map(plat).join(" | "))}
 // Au téléphone, un étage de plus de 40 murs ne montre que les numéros qui ont leur place. Celui du mur choisi est toujours là, et les autres viennent quand on s'approche.
 if(LOGIS[nom]){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);const numeros=()=>p.evaluate(()=>[...document.querySelectorAll("#plan g.numero[data-cl]")].map(g=>{const r=g.querySelector("rect");return[+g.dataset.cl,+r.getAttribute("x"),+r.getAttribute("y")]})),
   separes_=L=>L.every(([,x,y],i)=>L.every(([,u,v],j)=>i===j||Math.max(Math.abs(x-u),Math.abs(y-v))>=22)),murs=N[0].cloisons.length,A=await numeros(),cache=N[0].cloisons.findIndex((_,k)=>!A.some(q=>q[0]===k));
  verifier(nom+" : ses numéros de murs se lisent, sans se couvrir",A.length>=(M.L[i].grand?12:20)&&A.length<murs&&separes_(A),`${A.length} sur ${murs}`);
  await p.locator("#lettres button",{hasText:new RegExp("^"+(cache+1)+"$")}).tap();await p.waitForTimeout(150);const B=await numeros();verifier(nom+" : le mur choisi montre toujours le sien",B.some(q=>q[0]===cache)&&separes_(B),`mur ${cache+1}`);
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);let C=[];for(let i=0;i<11&&C.length<murs*.98;i++){await p.tap('#z-plan [data-z="+"]');await p.waitForTimeout(80);if(i>4)C=await numeros()}verifier(nom+" : de près, ils reviennent",C.length>=murs*.98,`${C.length} sur ${murs}`);
  // Au plus près, l'écran peut tomber au milieu d'une grande pièce, sans un numéro : ce sont les murs et les noms des pièces qui disent que le bâtiment y est encore.
  {const n=await p.evaluate(()=>{const b=document.querySelector("#plan").getBoundingClientRect();return[...document.querySelectorAll("#plan line.cloison, #plan text.nom, #plan g.numero")].filter(e=>{const r=e.getBoundingClientRect();return r.width+r.height>1&&r.right>b.left&&r.left<b.right&&r.bottom>b.top&&r.top<b.bottom}).length});verifier(nom+" : et le bâtiment est toujours à l'écran",n>=2,`${n} murs, noms ou numéros en vue`)}await p.tap('#z-plan [data-z="0"]')}
 // Dans un bâtiment chauffé, un garage se sépare du reste par un mur isolé et une porte de 34 po. Un atelier ouvert sur le garage en fait partie ; une pièce nommée où donne une grande porte n'en est pas un.
 if(M.L[i].chauffe)for(const r of P.filter(r=>r.garage&&/^(Garage|$)/.test(r.nom)))for(const d of r.portes)if(d.autre!=="dehors"&&!/^Garage/.test(d.autre?.nom))dire(`du garage à « ${d.autre?.nom} », ni mur isolé ni porte pleine`,d.iso&&d.t==="battante"&&d.n>=34);
 verifier(nom+" : son plan se vit",!dits.length,dits.join(" | "));
 // Ce que la page en retient : chaque pièce a son nom ; un garage à côté de la maison n'est pas chauffé, et lui seul ; une dépendance sans chauffage, aux murs de 9 pi ou moins, est en 2 × 4.
 if(neuf){const[T,murs]=await p.evaluate(()=>{const[b,ep]=__essai();return[b.ordre.flatMap(k=>b.niv[k].P.pieces.filter(p=>!p.gaine).map(p=>({nom:p.nom,froid:p.froid}))),ep(0)]}),f=T.filter(x=>x.froid).map(x=>x.nom).join(),s=T.filter(x=>!x.nom).length;
  verifier(nom+" : ses pièces et ses murs sont ceux d'un entrepreneur",!s&&f===(FROIDS.has(nom)?"Garage":"")&&murs===(LEGERS.has(nom)?3.5:5.5),`${s} sans nom ; non chauffé : ${f||"rien"} ; murs de ${murs} po`)}
 const e=passage(V),vu=atteintes(V,2);verifier(nom+" : on passe partout",e.w>=ETROIT&&P.every(r=>vu.has(r.r)),`${e.w.toFixed(1)} po avant ${e.ou.map(r=>r.nom||r.aire.toFixed(0)+" pi²").join(", ")} ; jamais atteintes : ${P.filter(r=>!vu.has(r.r)).map(r=>r.nom||"?").join(", ")}`);
 {const E=atteintes(V,32,1),L=P.filter(r=>!E.has(r.r)&&!AILLEURS[nom]?.test(r.k+" "+r.nom));verifier(nom+" : de la porte d'entrée, 32 po de passage jusqu'à chaque pièce",!L.length,L.map(r=>`niveau ${r.k}, ${r.nom||r.aire.toFixed(0)+" pi²"}`).join(" ; "))}
 // Chaque mur intérieur a la longueur écrite dans le modèle, à l'épaisseur des murs où il finit près, et aucun ne finit dans une porte. Pour les six premiers, on le lit dans la page, mur par mur.
 const voulus=await p.evaluate(i=>{const m=Maisons.LISTE[i];return Maisons.plan(m).niveaux.map(k=>(k.cloisons||[]).map(c=>Math.hypot((c.f[2]-c.f[0])*m.cadre[0],(c.f[3]-c.f[1])*m.cadre[1])*12))},i),travers=[],juge=(k,j,L,quoi)=>{if(!(Math.abs(L-voulus[k][j])<(k===3?16.6:11.6)))travers.push(`niveau ${k}, mur ${j+1} : ${quoi}, prévu ${(voulus[k][j]/12).toFixed(1)} pi`)};
 if(neuf)for(const N of R){voulus[N.k].forEach((_,j)=>{const z=N.murs.find(z=>z.k===j);juge(N.k,j,z?.ok?z.L:NaN,z?`${(z.L/12).toFixed(1)} pi`:"absent")})}
 else for(const[k,l]of voulus.entries()){if(!l.length)continue;await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);if(await p.isVisible(`#n-plan [data-n="${k}"]`)){await p.tap(`#n-plan [data-n="${k}"]`);await p.waitForTimeout(150)}
  for(let j=0;j<l.length;j++){await p.locator("#lettres button",{hasText:new RegExp("^"+(j+1)+"$")}).tap();await p.waitForTimeout(40);const titre=await t("#m-titre"),a=await t("#cl-alerte"),c=titre.match(/, (?:(\d+) pi)? ?(?:(\d+))? ?(?:(\d+)\/(\d+))? ?(?:po)?$/);juge(k,j,c&&!a?(+c[1]||0)*12+(+c[2]||0)+(c[3]?c[3]/c[4]:0):NaN,titre+" "+a)}}
 verifier(nom+" : ses murs intérieurs sont où il les met",!travers.length,travers.join(" | "))}
if(seuls.length){await fin();process.exit()}

// ── Et après ──
// Le genre choisi reste choisi : on compare deux garages sans tout redérouler.
await tiroir();await p.locator('#pr-modeles .genres [data-g="5"]').tap();await p.tap('#pr-modeles [data-i="22"]');await p.waitForTimeout(500);await tiroir();verifier("le genre choisi reste choisi",(await cartes()).map(c=>c.nom).join()===M.G[4][1].join());await p.locator('#pr-modeles .genres [data-g="0"]').tap();
// Un modèle se change comme un plan qu'on a dessiné : une cote, et le reste suit.
await p.tap('#pr-modeles [data-i="0"]');await p.waitForTimeout(700);await refermer();
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(600);await p.locator('#plan g[data-mur="0"]').tap();await p.waitForTimeout(250);await cote("44");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");await p.waitForTimeout(300);verifier("44 pi au lieu de 40 : tout suit",/^1 232 pi² par niveau/.test(await t("#stat"))&&(await plan()).niveaux[0].cloisons.length===11,await t("#stat"));
// Repris deux fois sans y toucher, il ne se copie pas ; changé, l'autre reste.
await p.tap("#projet");await p.waitForTimeout(200);const noms=await p.locator("#pr-liste b").allTextContents();verifier("un plan par modèle, au moins",noms.length>=n&&new Set(noms).size===noms.length,noms.length+" : "+noms.join());
await fin();
