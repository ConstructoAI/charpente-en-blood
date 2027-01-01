// L'intérieur de la maison finie : des rayons partent des pièces, à hauteur d'œil, et ne doivent jamais toucher de bois nu ; les portes, la
// trémie et l'escalier restent libres ; et tout ce que vérifie `finition.mjs`.
//   node essais/moteur/interieur.mjs [nombre de maisons au hasard] [première]
import {M,OPT,ESC,MUR,escalier,maison,finition,baiesDe,sommets} from "./etages.mjs";import {enveloppeDe} from "./niveaux.mjs";import {verifier,viser,FINIS} from "./finition.mjs";import {pathToFileURL} from "node:url";
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const ESCALIER=new Set(["Marche","Contremarche","Limon","Palier","CadrePalier"]),PORTES=[0,2,5,6,7,8,9];
// Une maison : un rectangle ou un L, un à trois niveaux, des murs intérieurs percés au hasard, un escalier par plancher. Une fois sur deux,
// certains de ces murs ont leur propre hauteur, de niveau, en angle ou en pointe, et une poutre sur colonnes remplace l'un d'eux. Une fois sur
// trois, le toit est d'un seul versant, et le plafond du dernier niveau en suit la pente.
export function meublee(k){const H=hasard(k*9173+5),a=24*(14+H(10)),b=24*(12+H(7)),L=H(3)===0,contour=L?[0,0,a,0,a,b-96,a-120,b-96,a-120,b,0,b]:[0,0,a,0,a,b,0,b],n=contour.length/2,nb=1+H(3),ss=H(2),haut=k%3===2?L?[1,4][(k>>1)%2]:(k>>1)%4:null;
 const o={niveaux:nb,ss,etages:1+H(2),sorte:1+H(2),prof:[9.5,11.875,14][H(3)],pente:(3+H(8))/12,poteau:H(2)?104.625:92.625,p1:H(2)?104.625:92.625,s0:H(2),s1:H(2),toit:0},options=OPT(o),niveaux=[...Array(nb).keys(),...(ss?[3]:[])];
 const baies=[],sortes=[],cloisons=[],escaliers=[],poutres=[],varie=k%2===1;while(options.length<28)options.push(0);const m0=maison({contour,options,pignons:haut==null?null:contour.slice(0,n).map((_,i)=>i===haut?3:1)});for(const v of niveaux){const l=baiesDe(contour,m0.pignons,options,v);baies.push(...l);sortes.push(...Array(l.length/5).fill(0))}
 const ep=v=>v===3?8:MUR,dans=(v,x,y,e)=>x>=ep(v)+e&&y>=ep(v)+e&&x<=a-ep(v)-e&&y<=b-ep(v)-e&&(!L||x<=a-120-ep(v)-e||y<=b-96-ep(v)-e);
 // Les escaliers d'abord, superposés quand ils le peuvent ; les murs les contournent.
 const pris=[];let commun=null;for(const v of niveaux.filter(v=>v===3||v+1<nb))for(let t=0;t<60;t++){const e=commun&&t===0?{...commun,niv:v}:{niv:v,x:8+H(a-16),y:8+H(b-16),sens:H(4),forme:H(3),gauche:H(2),large:34+H(9),giron:10+.25*H(4),avant:0,jour:2*H(3)},s=escalier(ESC(e),options),q=s.emprise,ok=[[q.x0,q.y0],[q.x1,q.y0],[q.x1,q.y1],[q.x0,q.y1],...s.trous.flatMap(t=>[[t.x0,t.y0],[t.x1,t.y1],[t.x0,t.y1],[t.x1,t.y0]])].every(p=>dans(v,...p,.5)&&dans(v===3?0:v+1,...p,.5));
  if(!ok)continue;commun??=e;escaliers.push(...ESC(e));pris.push({v,s});break}
 const gene=(v,x0,y0,x1,y1)=>pris.some(p=>{const B=[];if(p.v===v)B.push(p.s.emprise,...p.s.trous);if((p.v===3?0:p.v+1)===v)B.push(...p.s.trous);return B.some(q=>x1>q.x0&&x0<q.x1&&y1>q.y0&&y0<q.y1)});
 const rang={};for(const v of niveaux)for(let t=H(5);t>0;t--){const sens=H(2),e=[3.5,5.5][H(2)],c=ep(v)+40+H((sens?a:b)-2*ep(v)-80),fin=sens?(L&&c>a-120-ep(v)-4?b-96-ep(v):b-ep(v)):(L&&c>b-96-ep(v)-4?a-120-ep(v):a-ep(v)),bout=H(3)===0?ep(v)+Math.round((fin-ep(v))*(.4+H(5)/10)):fin,w=sens?[c,ep(v),c,bout]:[ep(v),c,bout,c],g=e/2+.01;
  if(gene(v,Math.min(w[0],w[2])-(sens?g:0),Math.min(w[1],w[3])-(sens?0:g),Math.max(w[0],w[2])+(sens?g:0),Math.max(w[1],w[3])+(sens?0:g)))continue;if(rang[v]?.some(q=>q.sens!==sens||Math.abs(q.c-c)<30))continue;
  const no=n+(rang[v]?.length??0);(rang[v]??=[]).push({sens,c});const l=bout-ep(v);
  if(varie&&H(4)===0){cloisons.push(...w,e,2,v);options.push(65536+no+256*v,[9.25,11.875,14][H(3)],[0,96,144][H(3)],H(3),0);poutres.push({v,w,e});continue}
  cloisons.push(...w,e,H(2),v);if(varie&&H(2)){const h=()=>[42,60,84,o.poteau+4.5,120][H(v===nb-1?5:4)];options.push(no+256*v,h(),h(),...(H(2)?[l*(.3+H(5)/10),h()]:[0,0]))}
  let s=14+H(30);while(s+30<l-14){const sorte=PORTES[H(7)],large=Math.min([30,32,36,48,60][H(5)],l-14-s);if(large<24)break;const g=sorte===5&&H(2);baies.push(no+256*v,s,s+large,g?40:0,g?78:0);sortes.push(sorte);s+=large+30+H(80)}}
 const mur=(v,x,y)=>{for(let c=0;c<cloisons.length;c+=7)if(cloisons[c+6]===v){const[x0,y0,x1,y1,e]=cloisons.slice(c,c+5),l=Math.hypot(x1-x0,y1-y0),u=[(x1-x0)/l,(y1-y0)/l],s=(x-x0)*u[0]+(y-y0)*u[1],d=Math.abs(-(x-x0)*u[1]+(y-y0)*u[0]);if(s>-3&&s<l+3&&d<e/2+2)return true}return false};
 // La profondeur d'un point sous un toit d'un seul versant, mesurée de l'égout.
 const prof=(x,y)=>haut===0?b-y:haut===1?x:haut===3?a-x:y;
 return{k,mur,poutres,haut,prof,nom:`maison meublée ${k}`,a:{contour,pignons:m0.pignons,baies,sortes,cloisons,escaliers,options},niveaux,dans,pris,H,n}}
// Sous un toit d'un seul versant, le plafond du dernier niveau suit les chevrons, 1 1/4 po plus bas, sur l'aire que donne c_enveloppe ; un mur qui n'y
// monte pas s'arrête à la hauteur du niveau, et l'on voit par-dessus.
const aire=P=>{const l=[...P].sort((p,q)=>p[0]-q[0]||p[1]-q[1]),moitie=l=>{const r=[];for(const p of l){while(r.length>1&&(r.at(-1)[0]-r.at(-2)[0])*(p[1]-r.at(-2)[1])-(r.at(-1)[1]-r.at(-2)[1])*(p[0]-r.at(-2)[0])<=1e-6)r.pop();r.push(p)}return r.slice(0,-1)},c=[...moitie(l),...moitie(l.reverse())];return Math.abs(c.reduce((s,p,i)=>{const q=c[(i+1)%c.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2};
export function plafond(h,v,dire){if(h.haut==null)return 0;const{m,f}=v,{a}=h,o=a.options,k=Math.max(...h.niveaux.filter(k=>k<3)),sol=m.infos[6+6*k],niveau=4.5+o[[0,18,19][k]],p=o[2],B=Math.hypot(1,p),voulu=(x,y)=>niveau+p*(h.prof(x,y)-3.5)-1.25*B;
 const P=f.flatMap(q=>{const j=q.genre==="Gypse"?q.n.findIndex((n,j)=>q.d[j]<9e5&&Math.abs(n[2]+1/B)<1e-4):-1;return j<0||q.bas[2]<sol+12?[]:[{q,j}]});let tout=0;
 for(const{q,j}of P){tout+=aire(sommets(q).map(s=>[s[0],s[1]]));const x=(q.bas[0]+q.haut[0])/2,y=(q.bas[1]+q.haut[1])/2,z=(q.d[j]-q.n[j][0]*x-q.n[j][1]*y)/q.n[j][2]-sol;if(Math.abs(z-voulu(x,y))>.15)dire(h.nom,"plafond à",z.toFixed(2),"au lieu de",voulu(x,y).toFixed(2))}
 const E=enveloppeDe(a.contour,a.pignons,a.baies,o).toits.at(-1)[4],A=tout*B/144;if(!(A>E*.99&&A<E*1.03))dire(h.nom,"plafond de",A.toFixed(1),"pi² au lieu de",E.toFixed(1));
 const voir=viser(f),n=h.n;let rang=0;for(let c=0;c<a.cloisons.length;c+=7){const w=a.cloisons.slice(c,c+7);if(w[6]!==k)continue;const no=n+rang+++256*k;let propre=w[5]===2;for(let i=28;i<o.length;i+=5)if(o[i]===no||o[i]===65536+no)propre=true;if(propre)continue;
  const l=Math.hypot(w[2]-w[0],w[3]-w[1]),u=[(w[2]-w[0])/l,(w[3]-w[1])/l];for(const t of[.2,.5,.8]){const x=w[0]+u[0]*l*t,y=w[1]+u[1]*l*t;if(voulu(x,y)<niveau+10)continue;const[q,d]=voir([x,y,sol+niveau+4],[-u[1],u[0],0]);if(q>=0&&d<w[4]/2+1.5)dire(h.nom,"mur",no,"plus haut que le niveau :",f[q].genre)}}
 return P.length}
export function visiter(h,v,dire){const{m,f}=v,{H}=h,L=[...m.P.filter(q=>q.genre!=="Pied"),...f],voir=viser(L);let defauts=0,points=0;const mal=(...w)=>{if(defauts++<3)dire(h.nom,...w)};
 const montre=(q,p)=>`${q.genre}#${q.mur} en ${p.map(w=>w.toFixed(1))}`;
 for(const k of h.niveaux){const sol=m.infos[6+6*k];for(let i=0;i<40;i++){const x=10+H(Math.round(Math.max(...h.a.contour.filter((_,i)=>i%2===0)))-20),y=10+H(Math.round(Math.max(...h.a.contour.filter((_,i)=>i%2)))-20);if(!h.dans(k,x,y,12)||h.mur(k,x,y))continue;const o=[x+.37,y+.41,sol+60];
  // Le point est-il libre ? Sinon, il est dans un vantail ou un meuble.
  if(L.some(q=>q.d.every((d,j)=>d>9e5||q.n[j][0]*o[0]+q.n[j][1]*o[1]+q.n[j][2]*o[2]<=d+.1)))continue;points++;
  for(let j=0;j<30;j++){const a=H(6283)/1000,z=(H(1600)-800)/1000,d=[Math.cos(a)*Math.cos(z),Math.sin(a)*Math.cos(z),Math.sin(z)],[q,t]=voir(o,d);if(q<0){mal("un rayon s'échappe de",o.map(w=>w.toFixed(0)).join(),"vers",d.map(w=>w.toFixed(2)).join());continue}if(!FINIS.has(L[q].genre)&&!ESCALIER.has(L[q].genre))mal("bois nu :",montre(L[q],o.map((w,i)=>w+d[i]*t)),"vu de",o.map(w=>w.toFixed(0)).join(),"niveau",k)}}}
 // Les passages.
 const B=h.a.baies,C=h.a.contour,n=h.n;for(let i=0;i<B.length;i+=5){const no=B[i]&255,k=B[i]>>8;if(no<n)continue;const s=h.a.sortes[i/5];if([7,8,9].includes(s))continue;let j=-1,r=no-n;for(let c=0;c<h.a.cloisons.length;c+=7)if(h.a.cloisons[c+6]===k&&r--===0)j=c;const w=h.a.cloisons.slice(j,j+7),l=Math.hypot(w[2]-w[0],w[3]-w[1]),u=[(w[2]-w[0])/l,(w[3]-w[1])/l],e=[-u[1],u[0]],sol=m.infos[6+6*k];
  const lin=m.P.filter(q=>q.mur===B[i]&&(q.genre==="Linteau"||q.genre==="Chevetre")&&q.s0<B[i+1]+1&&q.s1>B[i+2]-1);if(!lin.length)continue;const tete=Math.min(...lin.map(q=>q.z0));
  for(const f1 of[.14,.5,.86])for(const z of B[i+3]>1?[B[i+3]+4,tete-4]:[6,40,74]){if(z>tete-3)continue;const c=B[i+1]+(B[i+2]-B[i+1])*f1,o=[w[0]+u[0]*c-e[0]*(w[4]/2+.9),w[1]+u[1]*c-e[1]*(w[4]/2+.9),sol+z],[q,t]=voir(o,[...e,0]);if(q>=0&&t<w[4]+1.8&&FINIS.has(L[q].genre))mal("passage bouché par",montre(L[q],o),"sorte",s,"de",B[i+1],"à",B[i+2])}}
 // La trémie, dans l'épaisseur du plancher, et la montée.
 for(const{v:k,s}of h.pris){const sol=m.infos[6+6*k],haut=m.infos[6+6*(k===3?0:k+1)];for(const t of s.trous)for(const[g,d]of[[.1,.1],[.5,.5],[.9,.9],[.1,.9],[.9,.1]]){const o=[t.x0+2+(t.x1-t.x0-4)*g,t.y0+2+(t.y1-t.y0-4)*d,haut+30],[q,z]=voir(o,[0,0,-1]);if(q>=0&&FINIS.has(L[q].genre)&&L[q].genre!=="Rampe"&&z>28&&z<50)mal("trémie bouchée par",montre(L[q],[...o.slice(0,2),haut+30-z]),"escalier du niveau",k)}
  for(const v of s.volees)for(let i=0;i<v.n-1;i++){const c=(i+.5)*s.giron,o=[v.o[0]+v.u[0]*c+v.e[0]*s.large/2,v.o[1]+v.u[1]*c+v.e[1]*s.large/2,sol+(v.base+i+1)*s.r+.5],[q,t]=voir(o,[0,0,1]);if(q>=0&&t<75)mal("échappée prise par",montre(L[q],o),"à",t.toFixed(0))}}
 return{defauts,points}}// La lampe d'une pièce haute de plus de 12 1/2 pi ou en pente porte dans son motif ce qu'elle a de libre sous elle, en demi-pieds : elle éclaire
// jusqu'au plancher, et plus haut qu'elle sous une pente. Ailleurs, le motif ne dit que si la pièce est sans fenêtre.
export function lampes(nom,{m,f},niveaux,dire){let n=0;for(const q of f){if(q.genre!=="Plafonnier")continue;const sol=Math.max(...niveaux.map(k=>m.infos[6+6*k]).filter(z=>z<q.bas[2])),e=(q.haut[2]-q.bas[2]-3.05)/2,h=(q.haut[2]+q.bas[2])/2+1.475-sol,libre=(q.nominal>>9&127)*6,voulu=h-9-2*e;n++;
 if(e>.02||h>150?libre<voulu-.01||libre>voulu+6.01:libre)dire(nom,"lampe à",h.toFixed(1),"po, biais",e.toFixed(2),": libre de",libre,"au lieu de",voulu.toFixed(1))}return n}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){const N=+process.argv[2]||40,de=+process.argv[3]||0;let rates=0,pieces=0,points=0,max=0,versants=0,feux=0;const dire=(...v)=>{if(rates++<14)console.log(...v)};
 for(let k=de;k<de+N;k++){const h=meublee(k),v=verifier(h.nom,h.a,dire,300,.005),r=visiter(h,v,dire);versants+=plafond(h,v,dire)>0;feux+=lampes(h.nom,v,h.niveaux,dire);pieces+=v.f.length;max=Math.max(max,v.f.length);points+=r.points}
 for(const pi of[8,12,13,16,24]){const contour=[0,0,480,0,480,336,0,336],v=verifier(`murs de ${pi} pi`,{contour,pignons:[1,0,1,0],baies:[],sortes:[],cloisons:[],escaliers:[],options:OPT({poteau:pi*12-3.375}),choix:[]},dire,300,.005);feux+=lampes(`murs de ${pi} pi`,v,[0],dire)}
 console.log(rates?`intérieur : ${rates} défauts`:`intérieur : ${N} maisons, ${pieces} pièces finies, au plus ${max} ; ${points} points de vue, rien de nu et rien de bouché ; ${versants} plafonds en pente, ${feux} lampes`);process.exit(rates?1:0)}
