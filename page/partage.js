// Envoyer un plan sans serveur : il voyage dans l'adresse, après le #, que le navigateur ne transmet à personne.
// Et garder tous ses plans dans un fichier, pour changer d'appareil ou se prémunir d'une perte.
(function(w){
'use strict';
const MAX=3e6,b64=o=>btoa(Array.from(o,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),de64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
// Passe des octets dans un (dé)compresseur, sans jamais accepter plus de `MAX` octets en sortie.
async function passer(o,flux){const l=new Blob([o]).stream().pipeThrough(flux).getReader(),parts=[];let n=0;for(;;){const{done,value}=await l.read();if(done)break;n+=value.length;if(n>MAX){l.cancel();throw new Error('trop gros')}parts.push(value)}
  const r=new Uint8Array(n);let k=0;for(const p of parts){r.set(p,k);k+=p.length}return r}
const api={
  // `z` : compressé ; `j` : tel quel, pour un navigateur sans compresseur.
  async emballer(d){const o=new TextEncoder().encode(JSON.stringify(d));try{return'z'+b64(await passer(o,new CompressionStream('deflate-raw')))}catch{return'j'+b64(o)}},
  async deballer(t){const o=de64(t.slice(1));return JSON.parse(new TextDecoder().decode(t[0]==='z'?await passer(o,new DecompressionStream('deflate-raw')):o))},
  lien:async d=>location.href.split(/[?#]/)[0]+'#plan='+await api.emballer(d),
  recu:()=>/^#plan=([zj][\w-]+)/.exec(location.hash)?.[1]||null,
  fichier:plans=>new TextEncoder().encode(JSON.stringify({format:'charpente-plans',version:1,date:new Date().toISOString(),plans})),
  async lire(f){if(f.size>2e7)throw new Error('trop gros');const d=JSON.parse(await f.text());if(d?.format!=='charpente-plans'||!Array.isArray(d.plans))throw new Error('format');return d.plans}
};
w.Partage=api;
})(window);
