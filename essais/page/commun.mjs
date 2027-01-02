// Ouvre la page de dist/ dans Chrome, à la taille d'un téléphone ou d'un ordinateur. Les images et les PDF vont dans essais/images/.
import {chromium} from "playwright"; import {fileURLToPath} from "node:url";
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const ICI=path.dirname(fileURLToPath(import.meta.url)),R=path.join(ICI,"..","..","dist"),IMAGES=path.join(ICI,"..","images");
if(!fs.existsSync(path.join(R,"index.html"))){console.error("dist/ est vide : lancez d'abord  python3 outils/construire.py");process.exit(1)}
fs.mkdirSync(IMAGES,{recursive:true});process.chdir(IMAGES);
const T={".html":"text/html",".js":"text/javascript",".json":"application/json",".wasm":"application/wasm",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json",".txt":"text/plain; charset=utf-8"};
// Un faux compte : magasin de documents en mémoire du navigateur, téléchargements interceptés.
export const FAUX=()=>{const K='faux-db',lire=()=>JSON.parse(localStorage.getItem(K)||'{}'),ecr=d=>localStorage.setItem(K,JSON.stringify(d));let ec=[];const avertir=()=>{const d=lire();for(const f of ec)f({metadata:{fromCache:false},docs:Object.entries(d).map(([id,v])=>({id,exists:true,data:()=>v}))})};
 window.__fichiers=[];window.__db={lire,ecr,avertir};
 window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{window.__fichiers.push({filename,b:btoa(Array.from(new Uint8Array(data),c=>String.fromCharCode(c)).join(''))});return{status:'saved'}}}:n==='user'?{id:async()=>'moi'}:n==='db'?{collection:p=>({doc:id=>({set:async v=>{const d=lire();d[id]=v;ecr(d);setTimeout(avertir,30)},delete:async()=>{const d=lire();delete d[id];ecr(d);setTimeout(avertir,30)}}),onSnapshot:(f)=>{ec.push(f);setTimeout(avertir,120);return()=>{}}})}:null}};
// Le navigateur : celui de CHROME_PATH s'il est donné, comme sur un serveur ; sinon Chrome, là où il est installé.
export const lancer=()=>chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:process.env.CANAL==="chromium"?undefined:"chrome"}),args:["--no-sandbox"]});
// Sur un poste occupé, un navigateur met parfois des minutes à se fermer, ou ne se ferme jamais. On l'attend quinze secondes ; passé ce temps, ce qui le
// relie à l'essai ne retient plus Node, qui s'arrête quand l'essai a fini et emporte ce navigateur.
const liens=()=>process._getActiveHandles();
async function fermer(b,miens){let fait=false;await Promise.race([b.close().catch(()=>{}).then(()=>{fait=true}),new Promise(r=>setTimeout(r,15000))]);if(!fait)for(const l of miens)l.unref?.()}
export async function ouvrir({w=390,h=760,theme='light',port=8130,faux=true,dpr=2,url='/',avant,images=false}={}){
 // Deux copies du projet peuvent s'essayer en même temps : DECALE=100 décale les ports de l'une.
 port+=+(process.env.DECALE||0);
 const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split("?")[0]).replace(/\/$/,"/index.html"));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"}).end(d)})}).listen(port);
 const avant_=new Set(liens()),b=await lancer(),miens=liens().filter(l=>!avant_.has(l)),m=w<900,c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,colorScheme:theme,hasTouch:m,isMobile:m,timezoneId:"America/Toronto",locale:"fr-CA",permissions:["clipboard-read","clipboard-write"]});
 // Un poste très occupé met parfois plus de trente secondes à répondre : un essai n'échoue pas pour cela.
 c.setDefaultTimeout(120000);c.setDefaultNavigationTimeout(120000);
 // SOBRE=1 : un seul ouvrier pour l'image 3D, au lieu d'un par cœur. Plusieurs essais passent alors à la fois sans s'étouffer.
 if(process.env.SOBRE)await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'hardwareConcurrency',{get:()=>2}));
 if(faux)await c.addInitScript(FAUX);if(avant)await c.addInitScript(avant);
 // Sans la couverture en images, qui demande plusieurs secondes de 3D, les fiches se font tout de suite. `images` la garde.
 if(!images)await c.addInitScript(()=>{try{if(!localStorage.getItem('charpente-entreprise'))localStorage.setItem('charpente-entreprise','{"images":"0"}')}catch{}});
 const p=await c.newPage(); p.on("console",m=>{if(!/404/.test(m.text()))console.log("console",m.type(),m.text())}); p.on("pageerror",e=>console.log("ERREUR",e.stack));
 await p.goto(`http://localhost:${port}${url}`); await p.waitForTimeout(900);
 const touches=async t=>{for(const d of t)await p.locator("#k-touches button",{hasText:new RegExp("^"+d+"$")}).tap()};
 const cote=async(pi,po,f)=>{await touches(pi);if(po){await p.tap("[data-k=pipo]");await touches(po)}if(f)await p.tap(`#k-fractions [data-f="${f}"]`);await p.tap("#k-touches .suite")};
 // Un étage ou un sous-sol vient d'être ajouté : l'avis mène à son escalier.
 const voir=async()=>{await p.waitForTimeout(150);await p.locator("#avis .bouton.plein").click();await p.waitForTimeout(250)};
 return{p,b,c,touches,cote,voir,fin:async()=>{await fermer(b,miens);srv.close()}};
}
