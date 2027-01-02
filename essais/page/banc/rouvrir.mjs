// Un plan enregistré par une page d'avant, qui le rangeait autrement. L'ouvrir et le regarder ne le change pas : il garde sa date, et un plan reçu reste « reçu ».
// Le premier vrai changement l'enregistre sous sa forme d'aujourd'hui ; annuler et rétablir le suivent.  node essais/page/banc/rouvrir.mjs
import {lancer,verifier,finir,vieillir,plansDe,JOUR} from "./hors.mjs";
// Quatre poutres sur deux niveaux, dont le sous-sol.
const A=await lancer();A.modele("Étage en retrait");const garde=plansDe(A.stock),id=garde.courant,hier=Date.now()-JOUR,neuf=JSON.stringify(garde.P[id].plan);
Object.assign(garde.P[id],{maj:hier,sr:hier,sq:hier,src:"pvoisin",plan:vieillir(garde.P[id].plan)});const vieux=JSON.stringify(garde.P[id].plan);verifier("le plan d'avant n'est pas rangé comme celui d'aujourd'hui",vieux!==neuf);
const B=await lancer(undefined,{stock:{"charpente-projets":JSON.stringify(garde)}}),ici=()=>plansDe(B.stock).P[id],hors=()=>ici().plan.bat.hors,intact=()=>ici().maj===hier&&JSON.stringify(ici().plan)===vieux;
verifier("ouvert, il garde sa date et son texte",intact());verifier("la page le lit sous sa forme d'aujourd'hui",JSON.stringify(B.P.ev("plan_()"))===neuf);
// Regarder chaque niveau, puis l'image, puis revenir au plan.
for(const b of[...B.$("n-plan").children,...[...B.$("onglets").children].reverse()])b.click();verifier("regardé partout, il les garde encore",intact());
const avant=hors();B.P.etat.bat={...B.P.etat.bat,hors:avant+6};B.P.calculer();B.P.memoriser();verifier("un changement l'enregistre et le date",hors()===avant+6&&ici().maj>hier,hors());
const[annuler,retablir]=B.$("z-retour").children;annuler.click();verifier("annuler le ramène, sous sa forme d'aujourd'hui",JSON.stringify(ici().plan)===neuf,hors());retablir.click();verifier("rétablir le remet",hors()===avant+6,hors());
finir(import.meta.url);
