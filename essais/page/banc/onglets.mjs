// La page ouverte dans deux onglets du même appareil : ce que l'un garde, renomme ou retire ne se perd pas par l'autre. Changé des deux côtés sans qu'ils se
// soient vus, le plan se garde en deux, et la page le dit.  node essais/page/banc/onglets.mjs
import {lancer,verifier,finir,plansDe} from "./hors.mjs";
const deux=async nom=>{const stock=new Map(),A=await lancer(undefined,{stock});A.modele(nom);return[stock,A]},plans=s=>Object.values(plansDe(s).P),noms=s=>plans(s).map(p=>p.nom).sort().join(" ; ");
// Un changement, puis le temps que l'autre onglet l'apprenne.
const regler=async(H,bat)=>{H.P.etat.bat={...H.P.etat.bat,...bat};H.P.calculer();H.P.memoriser();await H.attendre(60)},hors=(s,nom)=>plans(s).find(p=>p.nom===nom)?.plan.bat.hors;
const V=await lancer();V.modele("Garage double");const lien=await V.envoyer();

{const[s,A]=await deux("Bungalow"),B=await lancer(undefined,{stock:s,hash:lien.slice(lien.indexOf("#"))});await B.attendre(300);
 await regler(A,{hors:20});await regler(B,{hors:30});verifier("un plan reçu dans l'onglet 2 reste quand l'onglet 1 change le sien",noms(s)==="Bungalow ; Garage double"&&hors(s,"Bungalow")===20&&hors(s,"Garage double")===30,noms(s));
 A.W.Projets.supprimer(plansDe(s).courant);await A.attendre(60);for(const b of B.$("onglets").children)b.click();await A.attendre(60);verifier("retiré dans l'onglet 1, il ne revient pas parce que l'onglet 2 le montre encore",noms(s)==="Bungalow",noms(s))}

{const[s,A]=await deux("Bungalow"),B=await lancer(undefined,{stock:s});await regler(B,{hors:24});verifier("l'onglet 1 relit ce que l'onglet 2 a changé",A.P.etat.bat.hors===24,A.P.etat.bat.hors);
 B.W.Projets.renommer(plansDe(s).courant,"Chez nous");await B.attendre(60);await regler(A,{hors:26});verifier("le nom donné dans l'un et le changement fait dans l'autre restent tous deux",noms(s)==="Chez nous"&&hors(s,"Chez nous")===26,noms(s));
 A.W.__e.storage=[];B.W.__e.storage=[];await regler(A,{hors:12});await regler(B,{hors:40});verifier("changé des deux côtés, le plan se garde en deux",noms(s)==="Chez nous ; Chez nous (2)"&&hors(s,"Chez nous")===12&&hors(s,"Chez nous (2)")===40,noms(s));
 verifier("et la page le dit",/autre onglet/.test(B.avis())&&/Chez nous \(2\)/.test(B.avis()),B.avis())}

{const[s,A]=await deux("Bungalow"),B=await lancer(undefined,{stock:s});B.$("pr-nouveau").onclick();await B.attendre(60);verifier("« Nouveau plan » dans l'onglet 2 ne vide pas l'onglet 1",!!A.P.etat.forme&&noms(s)==="Bungalow",noms(s));
 const C=await lancer(undefined,{stock:s});verifier("et reste vide quand on rouvre la page",!C.P.etat.forme&&noms(s)==="Bungalow",noms(s))}
finir(import.meta.url);
