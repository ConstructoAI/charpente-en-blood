// Lance tous les essais de la page, l'un après l'autre.  node essais/page/tout.mjs [nom…]
import {spawnSync} from "node:child_process"; import path from "node:path"; import {fileURLToPath} from "node:url";
const ICI=path.dirname(fileURLToPath(import.meta.url)),noms=process.argv.slice(2),L=noms.length?noms:["complet","etages","escalier","quantites","ancien-plan","largeurs","zoom","rangees","plans","annuler","partage","ouvertures","formes","commande","hors-ligne","iphone","impression","formules","corniche","petit-ecran","bureau","grande","secours"];let rates=0;
for(const n of L){const r=spawnSync(process.execPath,[path.join(ICI,n+".mjs")],{encoding:"utf8",timeout:600000}),t=(r.stdout||"")+(r.stderr||""),ok=r.status===0&&!/ERREUR|SERRÉ|HORS CADRE/.test(t);if(!ok)rates++;console.log((ok?"réussi  ":"ÉCHOUÉ  ")+n);if(!ok||noms.length)console.log(t.slice(0,noms.length?20000:3000))}
console.log(rates?`${rates} essai(s) en échec`:"tous les essais ont réussi");process.exit(rates?1:0);
