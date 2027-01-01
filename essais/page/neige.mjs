// Une municipalité absente du tableau du Code : on entre son nom et ses deux charges de neige, et tout s'en sert ; il en manque une, la page garde la plus sévère et le dit.
import {ouvrir} from "./commun.mjs";
const plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
for(const[w,h,port,theme]of[[390,844,8750,"light"],[320,640,8751,"dark"],[412,915,8752,"light"],[1280,900,8753,"light"]]){
 const {p,fin}=await ouvrir({w,h,port,dpr:1,avant:`{const q=sessionStorage.getItem("essai");if(q){localStorage.clear();localStorage.setItem("charpente-2",q);sessionStorage.removeItem("essai")}}`}),pause=t=>p.waitForTimeout(t),verifier=(quoi,ok,d)=>console.log(ok?"juste ":"ERREUR",`${w} : ${quoi}`,ok?"":"| "+JSON.stringify(d??null)),neige=()=>p.textContent("#code-neige").then(plat);
 await p.emulateMedia({colorScheme:theme});await p.locator('[data-n="Rectangle"]').first().click();if(await p.isVisible("#clavier"))await p.click("#k-fermer");await pause(200);
 verifier("sans municipalité, rien à saisir",!(await p.isVisible("#m-neige"))&&/^Sans municipalité/.test(await neige()));
 await p.selectOption("#ville","*");await pause(200);verifier("deux charges à saisir",await p.isVisible("#m-neige")&&/^En attendant les deux charges/.test(await neige()),await neige());
 verifier("sa zone sismique reste à demander",/zone sismique (est )?à demander/.test(plat(await p.textContent("#code-liste"))));
 const ecrire=async(i,t)=>{await p.fill(i,t);await p.press(i,"Tab");await pause(150)};
 await ecrire("#n-ville","Repentigny");await ecrire("#n-ss","2,6");verifier("une seule des deux ne suffit pas",/^En attendant/.test(await neige()),await neige());
 await ecrire("#n-sr","0.4");verifier("les deux servent",await neige()==="Neige à Repentigny, charges saisies : Ss 2,6 kPa, Sr 0,4 kPa. Soit 1,8 kPa sur le toit, avant les accumulations.",await neige());
 await ecrire("#n-ss","250");verifier("une valeur hors des bornes se dit et ne sert pas",/^En attendant/.test(await neige())&&/^Ss se donne en kPa, de 1 à 12/.test(plat(await p.textContent("#n-neige")))&&await p.inputValue("#n-ss")==="250"&&await p.getAttribute("#n-ss","aria-invalid")==="true",[await neige(),await p.textContent("#n-neige"),await p.inputValue("#n-ss")]);
 await ecrire("#n-ss","3,25 kPa");verifier("des centièmes et l'unité passent",/Ss 3,25 kPa, Sr 0,4 kPa\. Soit 2,2 kPa/.test(await neige())&&await p.inputValue("#n-ss")==="3,25",[await neige(),await p.inputValue("#n-ss")]);
 // Rien ne déborde, et les réglages restent alignés à droite.
 const R=await p.evaluate(()=>[...document.querySelectorAll("#m-neige input")].map(i=>Math.round(i.getBoundingClientRect().right)).concat(Math.round(document.querySelector("#ville").getBoundingClientRect().right)));verifier("les réglages sont alignés",R.every(r=>Math.abs(r-R[0])<=1),R);verifier("rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>document.querySelector("#ville").scrollIntoView({block:"center"}));await pause(150);await p.screenshot({path:`neige-${w}.png`});
 await p.reload();await pause(900);verifier("gardées avec le plan",await p.inputValue("#ville")==="*"&&await p.inputValue("#n-ville")==="Repentigny"&&await p.inputValue("#n-ss")==="3,25"&&/Repentigny/.test(await neige()),await neige());
 if(w===1280){const g=await p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2")));verifier("dans le plan enregistré",g.ville==="*"&&g.neige?.Ss===3.25&&g.neige.nom==="Repentigny",g.neige);
  await Promise.all([p.waitForEvent("load"),p.evaluate(()=>{const g=JSON.parse(localStorage.getItem("charpente-2"));g.neige={nom:5,Ss:"beaucoup",Sr:-4};sessionStorage.setItem("essai",JSON.stringify(g));location.reload()})]);await pause(900);verifier("un plan abîmé s'ouvre quand même",/^En attendant/.test(await neige())&&await p.inputValue("#n-ss")==="",await neige())}
 await p.selectOption("#ville","Montréal");await pause(200);verifier("une municipalité du tableau les range",!(await p.isVisible("#m-neige"))&&/^Neige à Montréal : Ss 2,6 kPa, Sr 0,4 kPa\./.test(await neige()),await neige());
 await fin()}
