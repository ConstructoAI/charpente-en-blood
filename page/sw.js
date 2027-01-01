// Garde la page entière sur l'appareil : au chantier, elle s'ouvre et calcule sans réseau.
// `outils/construire.py` inscrit ici la version et la liste des fichiers.
const VERSION='__VERSION__',FICHIERS=['__FICHIERS__'],RESERVE='charpente-'+VERSION;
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
