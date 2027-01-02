// Garde la page entière sur l'appareil : au chantier, elle s'ouvre et calcule sans réseau.
// `outils/construire.py` inscrit ici la version et la liste des fichiers.
const VERSION='030ef71344ec',FICHIERS=["./", "affiche.jpg", "barre.js", "calque.js", "charges.js", "charpente.wasm", "comparer.js", "conformite.js", "coupe.js", "debit.js", "dessin.js", "dxf.js", "etirer.js", "fermes.js", "fiches.js", "formules.js", "formules.json", "garage.js", "grenier.js", "hauteurs.js", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-apple-180.png", "icones/icone-masque-512.png", "icones/icone.svg", "implantation.js", "lucarnes.js", "manifest.webmanifest", "modeles-bungalows.js", "modeles-chalets.js", "modeles-commerces.js", "modeles-cottages.js", "modeles-etages.js", "modeles-garages.js", "modeles-logements.js", "modeles-plain-pied.js", "modeles.js", "normes.js", "page.js", "panneaux.js", "partage.js", "pdf.js", "pentes.js", "pieces.js", "plafond.js", "planchers.js", "polices/barlow-condensed-500.woff2", "polices/barlow-condensed-600.woff2", "polices/barlow-condensed-700.woff2", "polices/inter.woff2", "polices/jetbrains-mono.woff2", "poutres.js", "projets.js", "ruban.js", "sections.js", "terrasses.js", "toitplat.js", "unites.js", "visite.js", "xlsx.js"],RESERVE='charpente-'+VERSION;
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
