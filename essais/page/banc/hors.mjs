// La page entière dans Node, sans navigateur : son vrai HTML, ses vrais scripts et son vrai module, devant un document tenu à la main (document.mjs).
// Ce banc sert à ce qui se calcule et à ce qui s'enregistre : plans gardés, compte, liens, commande, fiches, DXF, Excel. Une page s'y ouvre en une seconde ou
// deux. Il ne voit ni mise en page, ni couleur, ni geste du doigt, ni image 3D : cela s'essaie dans Chrome, avec commun.mjs. Et il est plus indulgent qu'un vrai
// navigateur : ce qui échoue ici est cassé, ce qui passe ici reste à ouvrir une fois dans Chrome.
//
//   const H=await lancer();                       la page de dist/, sans aucun plan gardé
//   H.modele("Bungalow");                         une maison toute faite, touchée dans la liste des plans
//   H.P.etat.S=9;H.P.calculer();H.P.memoriser();  tout ce que page.js déclare se lit, se change et s'appelle par H.P
//   H.P.ev("commande()");                         n'importe quel code, comme s'il était écrit dans page.js
import fs from "node:fs";import vm from "node:vm";import path from "node:path";import zlib from "node:zlib";import {fileURLToPath} from "node:url";
import {creerDocument,Element,texteVu} from "./document.mjs";
// La page assemblée qu'on essaie : celle du projet, ou celle du dossier que nomme la variable DIST.
export const DIST=path.resolve(process.env.DIST||path.join(path.dirname(fileURLToPath(import.meta.url)),"..","..","..","dist"));

// ── Ce qu'un navigateur offre à la page ──
const octets=o=>typeof o==="string"?Buffer.from(o):o instanceof Fichier?o.octets:ArrayBuffer.isView(o)?Buffer.from(o.buffer,o.byteOffset,o.byteLength):Buffer.from(o);
// Les flux de Node attendent parfois sans raison quand le poste est chargé : ici, un fichier se lit, se presse et se déploie d'un seul coup.
const flux=o=>({pipeThrough:f=>flux(f.passer(o)),getReader(){let lu=false;return{read:async()=>lu?{done:true}:(lu=true,{done:false,value:new Uint8Array(o)}),cancel(){}}}});
class Fichier{constructor(parts=[],{type=""}={}){this.octets=Buffer.concat(parts.map(octets));this.size=this.octets.length;this.type=type}stream(){return flux(this.octets)}async arrayBuffer(){return new Uint8Array(this.octets).buffer}async text(){return this.octets.toString("utf8")}}
class Presse{passer(o){return zlib.deflateRawSync(o)}}class Deploie{passer(o){return zlib.inflateRawSync(o)}}
class Muet{observe(){}unobserve(){}disconnect(){}}class Evenement{constructor(type,o){Object.assign(this,{type},o)}}
// Un même fichier ne se lit, ne se compile et ne s'analyse qu'une fois, même si l'essai ouvre vingt pages.
const gardes=new Map(),garder=(cle,f)=>{if(!gardes.has(cle))gardes.set(cle,f());return gardes.get(cle)},lire=f=>garder(f,()=>new Uint8Array(fs.readFileSync(f)).buffer),texte=f=>Buffer.from(lire(f)).toString("utf8");
const Calcul=Object.create(WebAssembly,{compile:{value:o=>garder(o,()=>WebAssembly.compile(o))}});
// Ce que la page garde sur l'appareil. Deux pages ouvertes avec la même `Map` sont deux onglets : ce que l'une écrit, l'autre en est prévenue.
const onglets=new WeakMap();
function stockage(stock,W){
 const autres=onglets.get(stock)||new Set();onglets.set(stock,autres.add(W));
 const ecrire=(key,newValue)=>{const oldValue=stock.get(key)??null;if(newValue===null)stock.delete(key);else stock.set(key,newValue);
  if(newValue!==oldValue)for(const o of autres)if(o!==W)setTimeout(()=>{for(const f of o.__e.storage||[])f({type:"storage",key,oldValue,newValue,storageArea:o.localStorage})})};
 return{getItem:k=>stock.get(k)??null,setItem:(k,v)=>ecrire(k,String(v)),removeItem:k=>ecrire(k,null),clear:()=>[...stock.keys()].forEach(k=>ecrire(k,null))}}

// ── La page ──
// `dossier` : celui de la page assemblée. `hash` : la suite de l'adresse, comme celle d'un lien reçu. `stock` : ce que l'appareil garde déjà ; une `Map` reste
// liée à la page et se partage entre onglets. `claude` : le compte, quand on en simule un. `wasm` : un autre dossier pour le module. `reseau` : ce que
// met chaque fichier à venir, en millisecondes.
export async function lancer(dossier=DIST,{hash="",stock={},claude=null,wasm,reseau=0}={}){
 if(!fs.existsSync(path.join(dossier,"index.html")))throw new Error(`${dossier} est vide : lancez d'abord  python3 outils/construire.py`);
 const doc=creerDocument(texte(path.join(dossier,"index.html"))),garde=stock instanceof Map?stock:new Map(Object.entries(stock)),fichiers=[],presse=[];
 const loc={search:"",hash,pathname:"/",protocol:"http:",host:"localhost",origin:"http://localhost",get href(){return"http://localhost/"+loc.hash},reload(){}};
 const W={document:doc,location:loc,console:{log(){},info(){},warn(){},error:console.error},__e:{},innerWidth:1280,innerHeight:900,devicePixelRatio:1,scrollX:0,scrollY:0,
  addEventListener(t,f){(W.__e[t]||=[]).push(f)},removeEventListener(t,f){W.__e[t]=(W.__e[t]||[]).filter(g=>g!==f)},dispatchEvent(){},scrollTo(){},scrollBy(){},alert(){},
  history:{replaceState(_,__,u){loc.hash=/#.*/.exec(u)?.[0]||""},pushState(){}},
  navigator:{language:"fr-CA",userAgent:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0",platform:"Win32",maxTouchPoints:0,hardwareConcurrency:1,clipboard:{writeText:async t=>{presse.push(t)}}},
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),getComputedStyle:()=>new Proxy({},{get:(_,k)=>k==="getPropertyValue"?()=>"":""}),
  // La boucle de l'image ne tourne pas : sans ouvrier, la page montre son image d'attente, et tout le reste marche.
  requestAnimationFrame:f=>f.name==="battre"?0:setTimeout(()=>f(performance.now()),0),cancelAnimationFrame:clearTimeout,Worker:class{constructor(){throw new Error("pas d'ouvrier dans le banc")}},
  setTimeout,clearTimeout,setInterval,clearInterval,queueMicrotask,structuredClone,performance,crypto,TextEncoder,TextDecoder,btoa,atob,Blob:Fichier,CompressionStream:Presse,DecompressionStream:Deploie,WebAssembly:Calcul,
  ResizeObserver:Muet,IntersectionObserver:Muet,MutationObserver:Muet,Event:Evenement,CustomEvent:Evenement,KeyboardEvent:Evenement,PointerEvent:Evenement,Image:class extends Element{constructor(){super("img",doc)}},Option:class extends Element{constructor(t,v=t){super("option",doc);this.textContent=t;this.setAttribute("value",v)}},
  URL:class extends URL{static createObjectURL(blob){fichiers.push({blob});return"blob:banc"}static revokeObjectURL(){}},
  fetch:async u=>{if(reseau)await new Promise(r=>setTimeout(r,reseau));const nom=String(u).split("?")[0],f=path.join(wasm&&nom.endsWith(".wasm")?wasm:dossier,nom);return{ok:true,arrayBuffer:async()=>lire(f),text:async()=>texte(f),json:async()=>JSON.parse(texte(f))}}};
 W.window=W.self=W.top=W.globalThis=W;W.localStorage=stockage(garde,W);if(claude)W.claude=claude;
 const monde=vm.createContext(W);
 for(const e of doc.querySelectorAll("script[src]")){const f=path.join(dossier,e.src);
  // Ce que page.js déclare reste enfermé dans sa fonction : juste avant qu'elle finisse, on y laisse de quoi l'interroger.
  garder(f+" analysé",()=>{let s=texte(f);if(e.src==="page.js"){const fin=s.lastIndexOf("})();");s=s.slice(0,fin)+"window.__ev=c=>eval(c);\n"+s.slice(fin)}return new vm.Script(s,{filename:e.src})}).runInContext(monde)}
 const ev=c=>W.__ev(c),P=new Proxy({},{get:(_,nom)=>{if(nom==="ev")return ev;if(typeof nom!=="string")return;try{return ev(nom)}catch{}},set:(_,nom,v)=>{W.__valeur=v;ev(nom+"=window.__valeur");return true}});
 // Prête quand la maison est calculée, ou quand la page sans plan a fini de s'ouvrir.
 const attendre=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<1200&&!P.bati&&!(P.x&&P.tenu!=null);i++)await attendre(25);if(!P.x)throw new Error("la page ne s'ouvre pas");
 const $=id=>doc.getElementById(id),lisible=t=>t.replace(/[\u202f\u00a0]/g," ");
 return{W,P,doc,$,stock:garde,fichiers,presse,loc,attendre,
  // Le texte qu'on voit, dans la page ou dans un de ses éléments.
  vu:e=>lisible(texteVu(e||doc.body)).replace(/[ \t]+/g," ").replace(/ ?\n[\n ]*/g,"\n").trim(),
  avis:()=>$("avis").hidden?"":lisible($("avis").firstElementChild.textContent),
  modele(nom){const d=$("pr-modeles");d.open=true;d.ontoggle();const b=d.querySelectorAll("button").find(b=>b.querySelector("b")?.textContent===nom);if(!b)throw new Error(`aucun modèle « ${nom} »`);b.click()},
  // Envoie le plan ouvert comme le bouton « Envoyer » ; rend le lien.
  async envoyer(){const n=presse.length;await P.envoyer(W.Projets.courant.id);if(presse.length===n)throw new Error("rien n'est parti : "+$("pr-etat").textContent);return/http\S+/.exec(presse.at(-1))[0]},
  // Touche un lien dans une page déjà ouverte, et attend que le plan soit reçu.
  async recevoir(lien){$("avis").hidden=true;loc.hash=lien.slice(lien.indexOf("#"));for(const f of W.__e.hashchange||[])f();for(let i=0;i<400&&$("avis").hidden;i++)await attendre(25)}}}

// ── Les plans gardés ──
export const JOUR=864e5,copie=o=>JSON.parse(JSON.stringify(o)),plansDe=stock=>JSON.parse((stock instanceof Map?stock.get("charpente-projets"):stock["charpente-projets"])||'{"P":{}}');
// Le même plan, tel que le rangeait une page d'avant : la largeur d'une poutre, que la page déduit de ses plis, n'y était pas.
export const vieillir=plan=>{const p=copie(plan);for(const n of p.niveaux)for(const c of n.cloisons||[])if(c.pt)delete c.pt.e;return p};

// ── Dire ce qui est juste ──
let fautes=0;
export const verifier=(quoi,ok,dit)=>{if(!ok)fautes++;console.log(ok?"juste ":"ERREUR",quoi+(ok||dit===undefined?"":` : ${dit}`));return ok};
process.on("unhandledRejection",e=>verifier("une promesse a échoué",false,e?.stack||e));
// Lancé seul, un essai s'arrête ici : les minuteries de ses pages le feraient durer. Lancé avec d'autres, il leur laisse la place.
export const finir=adresse=>{if(!adresse||path.resolve(process.argv[1])===fileURLToPath(adresse))process.exit(fautes?1:0)};
