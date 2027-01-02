// Deux appareils, un compte. L'ordinateur a changé le plan hier ; le téléphone en garde la copie d'avant-hier. Ouvrir la page sur le téléphone, sans rien
// toucher, doit y amener les changements de l'ordinateur, que le compte réponde avant ou après le premier calcul.  node essais/page/banc/compte.mjs
import {lancer,verifier,finir,vieillir,copie,plansDe,JOUR} from "./hors.mjs";
const avantHier=Date.now()-2*JOUR,hier=Date.now()-JOUR;
// Un compte en mémoire : les plans qu'il garde, ceux qu'on y écrit, et sa réponse après `delai` millisecondes.
function compte(plans,delai){
 const docs=new Map(Object.entries(plans)),ecrits=[];let prevenir=()=>{};const photo=()=>({metadata:{fromCache:false},docs:[...docs].map(([id,d])=>({id,data:()=>copie(d)}))});
 const doc=id=>({set:async d=>{docs.set(id,copie(d));ecrits.push(d.nom);prevenir(photo())},delete:async()=>{docs.delete(id);prevenir(photo())}});
 return{docs,ecrits,claude:{use:async quoi=>({user:{id:async()=>"moi"},db:{collection:()=>({doc,onSnapshot:f=>{prevenir=f;setTimeout(()=>f(photo()),delai)}})}})[quoi]??null}}}
async function essai(nom,delai,reseau){
 const A=await lancer();A.modele(nom);const garde=plansDe(A.stock),id=garde.courant,tel=garde.P[id];Object.assign(tel,{maj:avantHier,sync:avantHier,plan:vieillir(tel.plan)});
 A.P.etat.bat={...A.P.etat.bat,hors:18};A.P.calculer();A.P.memoriser();const{sync,...ordi}=plansDe(A.stock).P[id];ordi.maj=hier;
 const dit=`${nom}, le compte répond ${reseau>delai?"avant":"après"} le premier calcul`,C=compte({[id]:ordi},delai),B=await lancer(undefined,{stock:{"charpente-projets":JSON.stringify(garde)},claude:C.claude,reseau});
 // La page attend 1,4 seconde avant d'écrire au compte.
 await B.attendre(Math.max(0,delai-reseau)+2200);
 verifier(`${dit} : le téléphone montre le plan de l'ordinateur`,B.P.etat.bat.hors===18,B.P.etat.bat.hors);
 verifier(`${dit} : le compte le garde, et rien ne s'y écrit`,C.docs.get(id).plan.bat.hors===18&&!C.ecrits.length,C.ecrits.join());
 // Et l'inverse : ce qu'on change ensuite au téléphone part au compte.
 B.P.etat.bat={...B.P.etat.bat,hors:24};B.P.calculer();B.P.memoriser();await B.attendre(2200);verifier(`${dit} : un changement fait au téléphone part au compte`,C.docs.get(id).plan.bat.hors===24&&C.ecrits.length===1,C.ecrits.length)}
// Avant le premier calcul, puis après ; le deuxième plan, rangé à l'ancienne, ne doit pas passer pour changé.
await Promise.all([essai("Bungalow",0,600),essai("Deux étages",400,0)]);
finir(import.meta.url);
