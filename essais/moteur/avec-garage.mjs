// Une maison rectangulaire et son garage contre son côté est, pour les essais : les tableaux que le moteur attend.
import {OPT,MUR} from "./etages.mjs";
// Les coins sans ceux qui n'en sont pas : points confondus, côtés alignés.
export const net=q=>{let p=[];for(let i=0;i<q.length;i+=2)p.push([q[i],q[i+1]]);for(let change=true;change;){change=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(Math.hypot(b[0]-c[0],b[1]-c[1])<.01||Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))<.01){p.splice(i,1);change=true;break}}}return p.flat()};
export const SECTIONS=l=>[197632,l,0,0,0];
// `a` × `b` : la maison ; `e` : la largeur du garage ; `y0`, `y1` : d'où à où il va le long d'elle ; `d` : de combien sa dalle est plus basse ; `o` : les réglages ;
// `murs` : d'autres murs intérieurs, `[x0, y0, x1, y1]` ; `etage` : le contour du 2e étage ; `sousSol` : vrai si le sous-sol passe aussi sous le garage ;
// `partie` : jusqu'où va un sous-sol qui ne couvre que l'ouest de la maison.
// `recul` : de combien la charpente est en retrait du béton ; `joint` : de combien le béton du sous-sol dépasse aussi du côté du garage.
export function avecGarage({a,b,e,y0,y1,d=0,o={},murs=[],baies=[],etage=null,sousSol=false,partie=0,recul=0,joint=0}){
 const rez=net([0,0,a,0,a,y0,a+e,y0,a+e,y1,a,y1,a,b,0,b]),seule=[0,0,a,0,a,b,0,b],r=recul,s=partie||a+joint,ss=o.ss&&!sousSol?[-r,-r,s,-r,s,b+r,-r,b+r]:null,niveaux=[rez,etage,null,ss],cotes=[0,1,2,3].map(k=>(niveaux[k]??[]).length/2);
 // Le mur mitoyen : sa face du garage suit la limite. Il bute contre ce qui ferme le garage, ou contre la façade de la maison.
 const m=[a-MUR/2,(y0>0?y0:0)+MUR,a-MUR/2,(y1<b?y1:b)-MUR],cloisons=[m,...murs].flatMap(q=>[...q,MUR,0,0]);
 return{contour:[...niveaux.flatMap(c=>c??[]),...seule],n:4,cloisons,baies,options:[...OPT({...o,cotes}),327680,d,0,4,0,...(recul?[262145,recul,0,0,0]:[])],rez,mitoyen:rez.length/2}}
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
avecGarage.auHasard=k=>{const H=hasard(k*9973+77),a=24*(13+H(8)),b=24*(13+H(6)),e=24*(6+H(6)),l=24*(7+H(6)),d=[18,20,24,7.5,12,15.25,30][H(7)],lieu=H(6),r=[12,24,36,48,17.25,30.5][H(6)],
  y0=[0,r,-r,b-l,b-l+r,0][lieu],y1=lieu===5?b:y0+l,sol=H(3),sousSol=sol===2&&H(5)===0,etages=H(3)===0?2:1,
  o={ss:sol===2?1:0,sorte:sol===0?0:1+H(2),etages:1+H(2),niveaux:etages,pente:(3+H(8))/12,basse:0,egout:4*H(7),rive:4*H(6),entraxe:[12,16,24][H(3)],prof:[9.5,11.875,14][H(3)],s0:H(2),s1:H(2),poteau:H(3)===0?104.625:92.625,p1:92.625,hors:[8,12,20][H(3)]};
 // Un mur dans la maison, un autre dans le garage, d'un bord à l'autre ; puis des ouvertures, chacune d'un seul côté de la limite.
 const murs=[],E=MUR;if(H(2))murs.push([a/2,E,a/2,b-E]);if(H(3)===0)murs.push([a,(y0+y1)/2,a+e-E,(y0+y1)/2]);
 return{k,a,b,e,y0,y1,d,o,murs,sousSol,partie:sol===2&&!sousSol&&k%4===1?a/2:0,etage:etages>1&&H(2)?[0,0,a,0,a,b,0,b]:null,dit:`${a/12} × ${b/12} pi, garage de ${e/12} × ${(y1-y0)/12} pi à ${y0} po, ${d} po plus bas, ${["sur dalle","sur poutrelles",sousSol?"sur sous-sol, garage compris":k%4===1?"sur sous-sol, la moitié":"sur sous-sol"][sol]}, ${etages} étage${etages>1?"s":""}`}};
export const limite=g=>g.a;
// L'aire de la dalle du garage, à la main : le rectangle avancé du recul sur ses trois faces, ce qui dépasse devant ou derrière la maison avancé aussi de son
// côté, moins ce que le béton du sous-sol en prend.
export const aireDalle=({a,b,e,y0,y1,recul:r=0,joint=0})=>(e+r)*(y1-y0+2*r)+r*Math.max(0,-y0)+r*Math.max(0,y1-b)-joint*(Math.min(y1,b)-Math.max(y0,0)+2*r);
