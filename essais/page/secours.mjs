// La page sans ouvriers, sans WebAssembly, puis sans mémoire locale : elle doit rester utile et le dire.
import {ouvrir} from "./commun.mjs"; let port=8126;
for(const [nom,avant] of [["ouvriers",()=>{delete window.Worker;window.Worker=undefined}],["wasm",()=>{WebAssembly.compile=()=>Promise.reject(new Error("refusé"))}],["stockage",()=>{Object.defineProperty(window,"localStorage",{get(){throw new Error("interdit")}})}]]){
 const {p,fin}=await ouvrir({avant,faux:false,port:port++});
 if(nom!=="wasm"){await p.tap('[data-n="L"]');await p.tap("#k-fermer");await p.tap('#onglets [data-o=maison]');await p.waitForTimeout(8000)}
 await p.screenshot({path:`secours-${nom}.png`});console.log("sans",nom,"|",await p.textContent("#stat"),"|",await p.textContent("#posees"));await fin()}
