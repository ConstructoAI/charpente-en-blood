// Un toit principal plus simple que les murs : les fermes passent tout droit par-dessus les renfoncements.  node toit-simple.mjs [nombre] [première]
// Pour chaque maison au hasard : le toit a bien le contour demandé, ses fermes y tombent, ses panneaux font la surface annoncée, le plafond est
// celui des murs, et aucune pièce n'en traverse une autre.
import {conflits,reunir} from "./etages.mjs"; import {batir,toitsDe,enveloppeDe,fermesDe,dispositionDe,rect,ADMIS} from "./niveaux.mjs"; import {pathToFileURL} from "node:url";
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
// Un rectangle ou un L dont certains côtés ont un renfoncement de 1 à 6 pi ; parfois un étage plus bas avec son garage.
export function simple(k){const H=hasard(k*104729+7),a=24*(14+H(8)),b=24*(12+H(5)),L=H(3)===0,p=24*(5+H(3)),q=24*(4+H(3)),garage=H(3)===0,toit=L?[0,0,a,0,a,b,a-p,b,a-p,b+q,0,b+q]:rect(0,0,a,b),murs=[],n=toit.length/2;
 for(let i=0;i<n;i++){const j=(i+1)%n,X=toit[i*2],Y=toit[i*2+1],dx=toit[j*2]-X,dy=toit[j*2+1]-Y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,e=[12,24,30.5,48,72][H(5)],w=48+12*H(8),libre=l-w-192,tire=H(4),ou=H(1000);murs.push(X,Y);
  if(libre>=0&&tire<2&&!(garage&&i===1)){const s=96+12*(ou%(Math.floor(libre/12)+1)),x=(s,e)=>murs.push(X+ux*s-uy*e,Y+uy*s+ux*e);x(s,0);x(s,e);x(s+w,e);x(s+w,0)}}
 const o={niveaux:1,sorte:H(3),etages:1+H(2),ss:H(4)===0?1:0,pente:(3+H(8))/12,basse:3/12,egout:4*H(8),rive:4*H(6),entraxe:[12,16,24][H(3)],prof:[9.5,11.875,14][H(3)],s0:H(2),s1:H(2),s2:H(2),poteau:H(2)?104.625:92.625,p1:92.625},niveaux=[murs];
 if(garage){const g=24*(5+H(4)),f=24*(8+H(3));o.niveaux=2;niveaux.unshift([0,0,a+g,0,a+g,f,a,f,a,b,...(L?[a-p,b,a-p,b+q,0,b+q]:[0,b])])}
 return{k,niveaux,toit,o,existants:[]}}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
 const N=+process.argv[2]||200,de=+process.argv[3]||0;let rates=0,simples=0,pieces=0;
 for(let k=de;k<de+N&&rates<6;k++){const c=simple(k),m=batir(c),r=reunir(c.niveaux,c.toit),T=toitsDe(r.contour,m.pignons,m.options),E=enveloppeDe(r.contour,m.pignons,m.baies,m.options),F=fermesDe(r.contour,m.pignons,m.options),t=T.at(-1),haut=c.niveaux.length-1,dire=(...v)=>{rates++;console.log("maison",k,...v)};pieces+=m.n;
  if(c.niveaux[haut].length!==c.toit.length)simples++;
  if(m.P.some(q=>[...q.bas,...q.haut,q.longueur,q.surface].some(v=>!isFinite(v)))){dire("pièce sans dimensions");continue}
  if(t.niveau!==haut||t.cotes.length!==c.toit.length/2||t.cotes.some((q,i)=>q.de!==i||Math.abs(q.x-c.toit[i*2])>.01||Math.abs(q.y-c.toit[i*2+1])>.01)){dire("contour du toit",t.contour.join());continue}
  // Un chevron qui tombe au ras d'un mur de retour entame le coin de son panneau, là où il est taillé pour s'asseoir sur la sablière.
  const bord=(X,Y)=>Math.min(...c.toit.filter((_,i)=>i%2===0).map((x0,i)=>{const n=c.toit.length/2,j=(i+1)%n,y0=c.toit[i*2+1],dx=c.toit[j*2]-x0,dy=c.toit[j*2+1]-y0,l=Math.hypot(dx,dy),s=Math.min(Math.max(((X-x0)*dx+(Y-y0)*dy)/l,0),l);return Math.hypot(X-x0-dx/l*s,Y-y0-dy/l*s)}));
  const f=conflits(m.P,m.P,4,.04).filter(([,p])=>{const g=p.paire.map(q=>q.genre).sort().join(" ");return!(ADMIS.has(g)||g==="Chevron PanneauMur"&&bord(p[0],p[1])<6)});
  if(f.length){dire("conflits",f.length,f.slice(0,3).map(([t,p])=>t+" @"+p.join()).join("\n     "));continue}
  const surface=m.P.reduce((s,q)=>s+(q.genre==="PanneauToit"?q.surface:0),0)/144,voulue=E.toits.reduce((s,e)=>s+e[1],0);if(Math.abs(surface-voulue)>.02*voulue){dire("panneaux",surface.toFixed(1),"au lieu de",voulue.toFixed(1));continue}
  if(Math.abs(E.toits.at(-1)[4]-E.niveaux[haut][3])>.05){dire("plafond",E.toits.at(-1)[4],"au lieu de",E.niveaux[haut][3]);continue}
  const posees=new Set(m.P.filter(q=>q.genre==="Ferme").map(q=>q.rang)).size;const D=dispositionDe(r.contour,m.pignons,m.options);if(posees!==D.length){dire("fermes",D.length,"posées",posees);continue}
  // Sur un rectangle, toutes les fermes franchissent la maison d'un égout à l'autre.
  if(c.toit.length===8){const l=Math.min(c.toit[2],c.toit[5]),g=F.filter(q=>q[2]===T.length-1);if(!g.length||g.some(q=>Math.abs(q[0]-l)>.05))dire("portées",[...new Set(g.map(q=>q[0]))].join(),"au lieu de",l)}}
 console.log("maisons",N,"dont",simples,"à toit simplifié, pièces",pieces,"ratées",rates);if(rates)process.exit(1)}
