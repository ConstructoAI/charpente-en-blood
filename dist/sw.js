// Garde la page entière sur l'appareil : au chantier, elle s'ouvre et calcule sans réseau.
// `outils/construire.py` inscrit ici la version et la liste des fichiers.
const VERSION='4dd75cad485e',FICHIERS=["./", "affiche.jpg", "blood/arbre.txt", "blood/charpente_tests.txt", "blood/cloisons.txt", "blood/contour.txt", "blood/enveloppe.txt", "blood/escalier.txt", "blood/exports.txt", "blood/index.json", "blood/maison.txt", "blood/metre.txt", "blood/murs.txt", "blood/pieces.txt", "blood/plancher.txt", "blood/rendu.txt", "blood/soleil.txt", "blood/sous_sol.txt", "blood/squelette.txt", "blood/toit.txt", "blood/vecteurs.txt", "charpente.wasm", "dessin.js", "fiches.js", "formules.js", "formules.json", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-apple-180.png", "icones/icone-masque-512.png", "icones/icone.svg", "manifest.webmanifest", "page.js", "partage.js", "pdf.js", "polices/barlow-condensed-500.woff2", "polices/barlow-condensed-600.woff2", "polices/barlow-condensed-700.woff2", "polices/inter.woff2", "polices/jetbrains-mono.woff2", "projets.js", "xlsx.js"],RESERVE='charpente-'+VERSION;
self.addEventListener('install',e=>e.waitUntil(caches.open(RESERVE).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'}))))));
// D'autres outils de Constructo AI vivent à la même adresse : on ne touche qu'aux réserves de celui-ci.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(c=>c.startsWith('charpente-')&&c!==RESERVE).map(c=>caches.delete(c)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='remplacer')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(caches.open(RESERVE).then(async c=>{
    const r=await c.match(q.mode==='navigate'?'./':q,{ignoreSearch:true});if(r)return r;
    const n=await fetch(q);if(n.ok)c.put(q,n.clone()).catch(()=>{});return n;
  }));
});
