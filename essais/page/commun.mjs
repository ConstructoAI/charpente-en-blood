// Ouvre la page de dist/ dans Chrome, à la taille d'un téléphone ou d'un ordinateur. Les images et les PDF vont dans essais/images/.
import {chromium} from "playwright"; import {fileURLToPath} from "node:url";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; 
const ICI=path.dirname(fileURLToPath(import.meta.url)),R=path.join(ICI,"..","..","dist"),IMAGES=path.join(ICI,"..","images");
if(!fs.existsSync(path.join(R,"index.html"))){console.error("dist/ est vide : lancez d'abord  python3 outils/construire.py");process.exit(1)}
fs.mkdirSync(IMAGES,{recursive:true});process.chdir(IMAGES);
const T={".html":"text/html",".js":"text/javascript",".json":"application/json",".wasm":"application/wasm",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".webmanifest":"application/manifest+json",".txt":"text/plain; charset=utf-8"};
// Un faux compte : magasin de documents en mémoire du navigateur, téléchargements interceptés.
export const FAUX=()=>{const K='faux-db',lire=()=>JSON.parse(localStorage.getItem(K)||'{}'),ecr=d=>localStorage.setItem(K,JSON.stringify(d));let ec=[];const avertir=()=>{const d=lire();for(const f of ec)f({metadata:{fromCache:false},docs:Object.entries(d).map(([id,v])=>({id,exists:true,data:()=>v}))})};
 window.__fichiers=[];window.__db={lire,ecr,avertir};
 window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{window.__fichiers.push({filename,b:btoa(Array.from(new Uint8Array(data),c=>String.fromCharCode(c)).join(''))});return{status:'saved'}}}:n==='user'?{id:async()=>'moi'}:n==='db'?{collection:p=>({doc:id=>({set:async v=>{const d=lire();d[id]=v;ecr(d);setTimeout(avertir,30)},delete:async()=>{const d=lire();delete d[id];ecr(d);setTimeout(avertir,30)}}),onSnapshot:(f)=>{ec.push(f);setTimeout(avertir,120);return()=>{}}})}:null}};
// Le navigateur : celui de CHROME_PATH s'il est donné, comme sur un serveur ; sinon Chrome, là où il est installé.
// Les modèles qu'un essai ouvre quand il les passe en revue : les soixante et un premiers, puis un sur cinq. Le banc les juge tous, sans navigateur ;
// `TOUS=1` les ouvre tous ici aussi, à faire une fois avant d'en publier de nouveaux.
export const revue=n=>[...Array(n).keys()].filter(i=>process.env.TOUS==="1"||i<61||!(i%5));
export const lancer=()=>chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:process.env.CANAL==="chromium"?undefined:"chrome"}),args:["--no-sandbox"]});
// Sur un poste occupé, un navigateur met parfois des minutes à se fermer, ou ne se ferme jamais. On l'attend huit secondes ; passé ce temps, on l'arrête
// d'un coup, et rien de lui ne retient plus Node. Playwright, lui, appellerait `taskkill`, qui fait attendre tout l'essai quand le processeur est plein ;
// il s'en abstient quand le navigateur est déjà marqué comme arrêté, ce que fait `kill`. Laissé ouvert, un navigateur garderait sa mémoire.
const liens=()=>process._getActiveHandles();
async function fermer(b,miens){let fait=false;await Promise.race([b.close().catch(()=>{}).then(()=>{fait=true}),new Promise(r=>setTimeout(r,8000))]);if(!fait)for(const l of miens){if(l.pid)try{l.kill("SIGKILL")}catch{}l.unref?.()}}
// Plusieurs essais à la fois, dans plusieurs copies, étouffent un poste : pas plus de PLACES navigateurs ensemble, quatre d'office, les autres attendent leur
// tour. Une place est un petit fichier qui porte le numéro de son essai ; celle d'un essai mort se reprend. Un essai qui en a déjà une n'attend plus.
const PLACES=+(process.env.PLACES??4),CASIER=path.join(os.tmpdir(),"charpente-essais"),vivant=n=>{try{process.kill(n,0);return true}catch(e){return e.code==="EPERM"}};let place=null;
async function prendrePlace(){
 if(place||!PLACES)return;fs.mkdirSync(CASIER,{recursive:true});
 for(let n=0;!place;n++){
  for(let i=0;i<PLACES&&!place;i++){const f=path.join(CASIER,"place-"+i);
   try{const q=+fs.readFileSync(f,"utf8");if(q&&!vivant(q))fs.unlinkSync(f)}catch{}
   try{fs.writeFileSync(f,String(process.pid),{flag:"wx"});place=f}catch{}}
  if(!place){if(n===20)console.error(`essai en attente : ${PLACES} navigateurs d'essai sont déjà ouverts sur ce poste`);await new Promise(r=>setTimeout(r,700+600*Math.random()))}}
 process.on("exit",()=>{try{fs.unlinkSync(place)}catch{}})}
export async function ouvrir({w=390,h=760,theme='light',port=8130,faux=true,dpr=2,url='/',avant,images=false}={}){
 // Deux copies du projet peuvent s'essayer en même temps : DECALE=100 décale les ports de l'une.
 port+=+(process.env.DECALE||0);
 const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split("?")[0]).replace(/\/$/,"/index.html"));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"}).end(d)})}).listen(port);
 await prendrePlace();const avant_=new Set(liens()),b=await lancer(),miens=liens().filter(l=>!avant_.has(l)),m=w<900,c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,colorScheme:theme,hasTouch:m,isMobile:m,timezoneId:"America/Toronto",locale:"fr-CA",permissions:["clipboard-read","clipboard-write"]});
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
 return{p,b,c,touches,cote,voir,fin:async()=>{await fermer(b,miens);srv.close();srv.closeAllConnections?.()}};
}
