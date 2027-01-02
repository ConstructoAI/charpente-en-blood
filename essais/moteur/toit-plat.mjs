// Le toit plat : sa charpente, son pontage et son parapet, sur des rectangles, des L, des U et des côtés en biais.  node toit-plat.mjs [nombre] [première]
import {M,OPT,maison,conflits,reunir,baiesDe} from "./etages.mjs"; import {verifier} from "./finition.mjs"; import {enveloppeDe,toitsDe,rect,ADMIS} from "./niveaux.mjs"; import {pathToFileURL} from "node:url";
const{x,mettre,F,U,al}=M,so=al(4*60000),nb=al(16),SANS_MUR=4294967295;
// Les deux enregistrements du toit plat : parapet, hauteur et entraxe de la charpente, sens ; puis portée permise et sorte.
export const PLAT=({parapet=24,prof=16,entraxe=24,sens=0,portee=360,sorte=1}={})=>[589824,parapet,prof,entraxe,sens,589825,portee,sorte,0,0];
export function platDe(contour,pignons,cloisons,options){const ok=x.c_toit_plat(...mettre(0,contour),...mettre(1,pignons,true),...mettre(3,cloisons),...mettre(4,options),so,60000,nb,2);if(!ok)return null;const[a,b]=U(nb,2),v=[...F(so,16+(a+b)*3)],t=Array.from({length:a+b},(_,i)=>v.slice(16+i*3,19+i*3));
 const c=["pontage","membrane","couronnement","releve","adosse","dedans","parapet","plaque","dessus","pont","cime","portee","prof","entraxe","sens","permise"];return{...Object.fromEntries(c.map((n,i)=>[n,v[i]])),poutrelles:t.slice(0,a),appuis:t.slice(a)}}
export const FORMES={rectangle:rect(0,0,480,336),L:[0,0,480,0,480,288,240,288,240,480,0,480],U:[0,0,720,0,720,480,480,480,480,240,240,240,240,480,0,480],biais:[0,0,480,0,480,240,384,336,0,336],coin45:[60,0,480,0,480,336,0,336,0,60]};
const aireDe=c=>{let s=0;for(let i=0,n=c.length;i<n;i+=2)s+=c[i]*c[(i+3)%n]-c[(i+2)%n]*c[i+1];return s/2},tourDe=c=>{let s=0;for(let i=0,n=c.length;i<n;i+=2)s+=Math.hypot(c[(i+2)%n]-c[i],c[(i+3)%n]-c[i+1]);return s};
export const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
// Un bâtiment à toit plat au hasard : sa forme, ses niveaux, son parapet, ses murs porteurs, et parfois un côté adossé à un bâtiment.
export function auHasard(k){const H=hasard(k*15485863+11),noms=Object.keys(FORMES),forme=noms[H(noms.length)],contour=FORMES[forme].map(v=>v*[1,1.05,.8][k%3]),sens=H(2),o={niveaux:1+H(3),etages:1+H(2),sorte:H(3),ss:H(4)===0?1:0,entraxe:[16,24][H(2)],poteau:[92.625,104.625][H(2)],s0:H(2),s1:H(2),s2:H(2)};
 const d={parapet:[0,6,12,24,42][H(5)],prof:[9.5,16,24,30][H(4)],entraxe:[16,24,19.2][H(3)],sens,portee:[200,360,600][H(3)],sorte:1+H(2)},X=contour.filter((_,i)=>!(i%2)),Y=contour.filter((_,i)=>i%2),l=Math.max(...X),h=Math.max(...Y);
 // Un mur porteur d'un bout à l'autre, d'équerre aux poutrelles, à chaque niveau.
 const cloisons=[];if(H(2))for(let n=0;n<o.niveaux;n++){const y=h*.45;cloisons.push(5.5,y,l*(forme==="rectangle"?1:.45)-5.5,y,3.5,1,n)}
 return{k,nom:`${k} : ${forme}, ${o.niveaux} étage${o.niveaux>1?"s":""}, parapet ${d.parapet}, charpente ${d.prof} aux ${d.entraxe}`,contour,o,d,cloisons,existants:H(4)===0?[1]:[]}}
export function verifierPlat(c,dire){const options=[...OPT(c.o),...PLAT(c.d)],m0=maison({contour:c.contour,existants:c.existants,cloisons:c.cloisons,options}),baies=Array.from({length:c.o.niveaux||1},(_,k)=>baiesDe(c.contour,m0.pignons,options,k)).flat(),a={contour:c.contour,pignons:m0.pignons,baies,cloisons:c.cloisons,options},m=maison(a),R=platDe(c.contour,m.pignons,c.cloisons,options),E=enveloppeDe(c.contour,m.pignons,baies,options),T=toitsDe(c.contour,m.pignons,options);
 if(!R){dire(c.nom,"pas de toit plat");return m}
 // Une poutre à prévoir croise un mur porteur parallèle aux poutrelles, comme sous un plancher : la sablière de ce mur, ou un de ses poteaux.
 const croise=([a,b])=>{const q=a.genre==="Poutre"?b:b.genre==="Poutre"?a:null;return!!q&&["Sabliere","Poteau"].includes(q.genre)&&q.mur<1024&&(q.mur&255)>=c.contour.length/2};
 const f=conflits(m.P,m.P,4,.04).filter(([,p])=>!ADMIS.has(p.paire.map(q=>q.genre).sort().join(" "))&&!croise(p.paire));if(f.length)dire(c.nom,"conflits",f.length,...f.slice(0,4).map(([t,p])=>"\n     "+t+" @"+p.join()));
 if(m.P.some(q=>[...q.bas,...q.haut,q.longueur,q.surface].some(v=>!isFinite(v))))dire(c.nom,"pièce sans dimensions");
 const base=m.P.filter(q=>q.genre==="PanneauToit"),pont=base.length?Math.max(...base.map(q=>q.haut[2])):NaN,z=pont-R.pont,pres=(a,b,e,t)=>{if(!(Math.abs(a-b)<=e))dire(c.nom,t,a,"au lieu de",b)};
 pres(base.reduce((s,q)=>s+q.surface,0)/aireDe(c.contour),.997,.003,"part du toit que couvre le pontage, aux joints près");pres(R.pontage,aireDe(c.contour)/144,.05,"aire annoncée");pres(R.pont-R.plaque,c.d.prof+.625,.01,"hauteur du pontage");pres(R.cime-R.pont,c.d.parapet,.01,"parapet annoncé");
 const nus=c.contour.length/2-c.existants.length,haut=Math.max(...m.P.filter(q=>q.genre!=="Fondation"&&q.genre!=="Bloc").map(q=>q.haut[2]));pres(haut,z+(c.d.parapet?R.cime:R.pont),.02,"dessus du toit");
 if(m.P.some(q=>["Ferme","Chevron","Faitiere","Bordure"].includes(q.genre)))dire(c.nom,"des fermes ou des chevrons restent");
 // Le parapet : une lisse et une sablière sur chaque côté libre, des poteaux à l'entraxe au plus, un panneau de chaque côté.
 const P=m.P.filter(q=>q.mur===SANS_MUR&&q.bas[2]>=z+R.pont-.01),g=n=>P.filter(q=>q.genre===n);
 if(c.d.parapet){const lisses=g("Lisse"),sab=g("Sabliere"),pot=g("PetitPoteau"),pan=g("PanneauMur");if(!lisses.length||!sab.length||!pan.length||!pot.length)dire(c.nom,"parapet incomplet",lisses.length,sab.length,pot.length,pan.length);
  if(pot.some(q=>Math.abs(q.longueur-(c.d.parapet-3))>.01))dire(c.nom,"poteaux du parapet",pot[0].longueur);
  // Dehors, tout le pourtour libre ; dedans, le même, moins l'épaisseur du mur aux coins.
  const libre=R.couronnement*12,s=pan.reduce((s,q)=>s+q.surface,0)/c.d.parapet;if(s<1.88*libre||s>2.02*libre)dire(c.nom,"panneaux du parapet",s.toFixed(1),"pour",libre.toFixed(1));
 }else if(P.some(q=>q.genre!=="PanneauToit"))dire(c.nom,"des pièces au-dessus d'un toit sans parapet",P.find(q=>q.genre!=="PanneauToit").genre);
 // La charpente annoncée est celle qu'on bâtit : autant de poutrelles, et aucune plus longue que la portée permise.
 const rangs=new Set(m.P.filter(q=>q.mur===SANS_MUR&&q.genre==="Poutrelle").map(q=>q.rang)).size;pres(rangs,R.poutrelles.length,0,"poutrelles");if(R.portee>c.d.portee+.01)dire(c.nom,"portée",R.portee,"au-delà de",c.d.portee);
 // L'enveloppe : aire de niveau, ni soffite, ni égout, ni faîte, et le tour du toit compté au revêtement.
 const t=E.toits.at(-1),nom=["niveau","aire","soffite","pignons","plafond","faites","aretiers","noues","egouts","rives","solins","chevrons"],e=Object.fromEntries(nom.map((n,i)=>[n,t[i]]));pres(e.aire,R.pontage,.05,"aire du toit");for(const n of["soffite","faites","aretiers","noues","egouts","rives","chevrons"])pres(e[n],0,.001,n);pres(e.solins,R.adosse,.01,"solins");pres(e.pignons,R.couronnement*(R.cime-R.plaque)/12,.1,"tour du toit");pres(e.plafond,E.niveaux[(c.o.niveaux||1)-1][3],.01,"plafond");
 if(T.at(-1).cotes.some((q,i)=>q.sorte!==(c.existants.includes(i)?2:4)))dire(c.nom,"bords du toit",T.at(-1).cotes.map(q=>q.sorte).join());
 pres(tourDe(c.contour)/12,R.couronnement+R.adosse,.02,"pourtour");if(nus<1)dire(c.nom,"aucun côté libre");return Object.assign(m,{a,R})}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){let rates=0,pieces=0,n=0;const dire=(...v)=>{rates++;if(rates<14)console.log(...v)};
 for(const[nom,contour]of Object.entries(FORMES))for(const d of[{},{parapet:0},{parapet:12,sens:1}]){pieces+=verifierPlat({nom:`${nom} ${JSON.stringify(d)}`,contour,o:{},d:{parapet:24,prof:16,entraxe:24,sens:0,portee:360,sorte:1,...d},cloisons:[],existants:[]},dire).n;n++}
 const N=+process.argv[2]||60,de=+process.argv[3]||0;for(let k=de;k<de+N;k++){const c=auHasard(k);pieces+=verifierPlat(c,dire).n;n++}
 // La maison finie : rien de la charpente ne paraît du dehors.
 for(const[nom,contour]of Object.entries(FORMES))for(const parapet of[24,0]){const options=[...OPT({niveaux:2}),...PLAT({parapet})];verifier(`fini, ${nom}, parapet ${parapet}`,{contour,options,baies:baiesDe(contour,Array(contour.length/2).fill(0),options,0)},dire,800);n++}
 console.log(`toits plats ${n}, pièces ${pieces}, ratés ${rates}`);if(rates)process.exit(1)}
