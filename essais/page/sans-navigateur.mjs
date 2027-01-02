// Ce que deviennent les plans gardés, sans navigateur : le compte à deux appareils, un plan d'une page d'avant, le même lien touché deux fois, deux onglets
// ouverts ; puis les ouvertures que la page propose, loin des charges. Moins d'une minute, sans Chrome et sans attendre son tour. DIST=un/autre/dist essaie une autre page assemblée, par exemple celle en ligne.  node essais/page/sans-navigateur.mjs [nom…]
import {finir} from "./banc/hors.mjs";
const t=performance.now(),noms=process.argv.slice(2);
for(const nom of noms.length?noms:["compte","rouvrir","meme-lien","onglets","proposees"])await import(`./banc/${nom}.mjs`);
// Sur un poste occupé, l'attente passe le calcul de loin : les deux se disent.
const{user,system}=process.cpuUsage();console.log(`${Math.round((performance.now()-t)/1000)} s, dont ${Math.round((user+system)/1e6)} s de calcul`);finir();
