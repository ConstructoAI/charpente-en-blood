// Le même lien, touché une deuxième fois après une mise à jour de la page : c'est le plan qu'on a déjà, pas un double ni une « version plus ancienne ».
// Une vraie version suivante, elle, s'annonce toujours, et remplace l'ancienne si on le demande.  node essais/page/banc/meme-lien.mjs
import {lancer,verifier,finir,vieillir,plansDe} from "./hors.mjs";
const nom="Deux étages",noms=H=>Object.values(plansDe(H.stock).P).map(p=>p.nom),seul=H=>noms(H).join()===nom;
// La page mise à jour, sur un appareil dont les plans ont été rangés par celle d'avant ; on y touche le lien.
async function rouvrir(stock,lien){const garde=plansDe(stock);for(const p of Object.values(garde.P))p.plan=vieillir(p.plan);const H=await lancer(undefined,{stock:{"charpente-projets":JSON.stringify(garde)}});await H.recevoir(lien);return H}

const A=await lancer();A.modele(nom);const lien=await A.envoyer();
const B=await lancer(undefined,{hash:lien.slice(lien.indexOf("#"))});await B.attendre(300);verifier("le plan arrive",seul(B)&&/^Plan reçu/.test(B.avis()),B.avis());
const C=await rouvrir(B.stock,lien);verifier("le même lien rouvre le même plan",seul(C),noms(C).join(" ; "));verifier("sans parler d'une autre version",!/version/.test(C.avis()),C.avis());
const D=await rouvrir(A.stock,lien);verifier("chez qui l'a envoyé, pas de double non plus",seul(D),noms(D).join(" ; "));
A.P.etat.bat={...A.P.etat.bat,hors:18};A.P.calculer();A.P.memoriser();await C.recevoir(await A.envoyer());
verifier("la version suivante s'annonce, et l'ancienne est « reçue »",noms(C).length===2&&/version plus ancienne, reçue le/.test(C.avis()),C.avis());
C.$("avis").children[1].click();const reste=Object.values(plansDe(C.stock).P);verifier("« Remplacer l'ancienne » ne garde qu'elle",seul(C)&&reste[0].plan.bat.hors===18,noms(C).join(" ; "));
finir(import.meta.url);
