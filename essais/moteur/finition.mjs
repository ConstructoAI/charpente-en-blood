// La maison finie : des pièces valides, posées après la charpente sans rien y changer, et qui la cachent toute.
//   node essais/moteur/finition.mjs [nombre de maisons au hasard] [première]
// Des rayons partent de tout autour : le premier objet touché doit être une pièce finie, la fondation ou la dalle, jamais un panneau ni du bois nu.
import {M,OPT,maison,finition,baiesDe,reunir,sommets} from "./etages.mjs";import {auHasard,batir,rect} from "./niveaux.mjs";import {simple} from "./toit-simple.mjs";import {enMarches} from "./hauteurs.mjs";const{x,T,U,F,al}=M;
export const FINIS=new Set(["Revetement","Bardeau","Faitage","Corniche","Moulure","Cadre","Vitre","Vantail","Store","Perron","Ferrure","Gazon","Gypse","Parquet","Boiserie","Rampe","Plafonnier"]);
const CN=20000,pr=al(T[1]*M.CP),pn=al(T[2]*CN),octets=(p,n)=>Buffer.from(M.x.memory.buffer,p,n).toString("latin1");
// Ce que touche d'abord chaque rayon, parmi des solides convexes.
export function viser(P){const n=P.length,A=new Float64Array(n*32);P.forEach((q,i)=>{for(let j=0;j<8;j++){A[i*32+j*4]=q.n[j][0];A[i*32+j*4+1]=q.n[j][1];A[i*32+j*4+2]=q.n[j][2];A[i*32+j*4+3]=q.d[j]}});
 return(o,d)=>{let t=1e9,k=-1;for(let i=0;i<n;i++){let a=0,b=t;for(let j=0;j<8;j++){const c=i*32+j*4,w=A[c+3];if(w>9e5)continue;const v=A[c]*d[0]+A[c+1]*d[1]+A[c+2]*d[2],r=w-A[c]*o[0]-A[c+1]*o[1]-A[c+2]*o[2];if(Math.abs(v)<1e-9){if(r<0){b=-1;break}continue}const s=r/v;if(v<0){if(s>a)a=s}else if(s<b)b=s;if(a>=b)break}if(a<b&&a>0){t=a;k=i}}return[k,t]}}
// Les trous vus du dehors : des points, et la pièce de charpente qui y paraît.
export function trous(m,f,N=1500,graine=1){let g=graine>>>0;const H=()=>{g=Math.imul(g^(g>>>15),0x2c1b3c6d)+0x9e3779b9>>>0;let h=g;h=Math.imul(h^(h>>>12),0x297a2d39);return((h^(h>>>15))>>>0)/4294967296};
 const L=[...m.P.filter(q=>q.genre!=="Pied"),...f],voir=viser(L),lo=[0,1].map(k=>Math.min(...m.P.map(q=>q.bas[k]))),hi=[0,1].map(k=>Math.max(...m.P.map(q=>q.haut[k]))),sol=m.infos[3],haut=m.infos[2],r=[];
 for(let i=0;i<N;i++){const a=H()*6.28318,e=[.02,.12,.35,.8][i%4]+H()*.1,R=1200,c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2],o=[c[0]+Math.cos(a)*Math.cos(e)*R,c[1]+Math.sin(a)*Math.cos(e)*R,Math.max(sol+2,sol+60+Math.sin(e)*R)],v=[lo[0]+H()*(hi[0]-lo[0]),lo[1]+H()*(hi[1]-lo[1]),sol+1+H()*(haut-sol)],d=v.map((w,k)=>w-o[k]),l=Math.hypot(...d);d.forEach((w,k)=>d[k]=w/l);
  const[k,t]=voir(o,d);if(k<0)continue;const q=L[k],p=o.map((w,k)=>w+d[k]*t);if(p[2]<sol||FINIS.has(q.genre)||q.genre==="Fondation"||q.genre==="Dalle")continue;r.push({q,p:p.map(w=>+w.toFixed(1)),de:o.map(Math.round)})}
 return r}
// Tout ce qui doit être vrai d'une maison finie. `dire` reçoit les défauts.
export function verifier(nom,a,dire,N=1500,permis=0){const m=maison(a),avant=octets(M.pp,m.n*T[0]),f=finition({...a,pignons:m.pignons},m.n);
 if(octets(M.pp,m.n*T[0])!==avant)dire(nom,"la charpente a changé");
 let defauts=0;for(const q of f){const s=sommets(q),mal=!FINIS.has(q.genre)?"genre":[...q.bas,...q.haut,...q.fil].some(v=>!isFinite(v))||q.n.some((n,j)=>q.d[j]<9e5&&Math.abs(Math.hypot(...n)-1)>1e-3)?"nombres":s.length<4?"vide":s.some(p=>p.some((v,k)=>v<q.bas[k]-.06||v>q.haut[k]+.06))?"boîte":q.depart<.99999||q.pose>1.25001||q.pose<=q.depart?"moment":null;
  if(mal&&defauts++<2)dire(nom,"pièce",mal,q.genre,q.bas.map(v=>v.toFixed(1)).join(),q.haut.map(v=>v.toFixed(1)).join(),q.depart,q.pose)}
 // À la fin de la charpente, l'image est la même avec ou sans la finition.
 const vide=()=>{new Uint8Array(x.memory.buffer,pr,T[1]*(m.n+f.length)).fill(0);new Uint8Array(x.memory.buffer,pn,T[2]*CN).fill(0)};vide();
 const n1=x.c_assembler(M.pp,m.n,1,0,pr,M.CP,pn,CN),p1=octets(pr,n1*T[1]);vide();const n2=x.c_assembler(M.pp,m.n+f.length,1,0,pr,M.CP,pn,CN);if(n1!==n2||p1!==octets(pr,n1*T[1]))dire(nom,"quelque chose paraît avant la fin de la charpente");
 // Un plan tiré au hasard peut laisser du bois à nu là où la charpente elle-même n'est pas fermée : contre un bâtiment existant, sur un
 // rebord trop étroit pour un toit, au bout d'un toit bas plus haut que le mur de l'étage.
 const t=trous(m,f,N);if(t.length>N*permis)dire(nom,"charpente visible :",t.length,"rayons sur",N,...t.slice(0,3).map(t=>`\n   ${t.q.genre}#${t.q.mur} en ${t.p} vu de ${t.de}`));
 return{m,f,t}}
// Vu d'en dessous : hors des murs, un rayon qui monte du sol ne touche que l'habillage. Les points où paraît du bois nu.
const dehors=(c,x,y)=>{let d=1e9,dedans=false;for(let i=0,n=c.length;i<n;i+=2){const ax=c[i],ay=c[i+1],ux=c[(i+2)%n]-ax,uy=c[(i+3)%n]-ay,s=Math.max(0,Math.min(1,((x-ax)*ux+(y-ay)*uy)/(ux*ux+uy*uy)));if((ay>y)!==(ay+uy>y)&&x<ax+ux*(y-ay)/uy)dedans=!dedans;d=Math.min(d,Math.hypot(x-ax-s*ux,y-ay-s*uy))}return dedans?-d:d};
export function dessous(m,f,contour,pas=3){const L=[...m.P,...f].filter(q=>!["Pied","Gazon","Perron"].includes(q.genre)),voir=viser(L),B=f.filter(q=>q.genre==="Bardeau"),r=[],[x0,y0]=[0,1].map(k=>Math.min(...B.map(q=>q.bas[k]))),[x1,y1]=[0,1].map(k=>Math.max(...B.map(q=>q.haut[k])));
 for(let X=x0+.137;X<x1;X+=pas)for(let Y=y0+.211;Y<y1;Y+=pas){if(dehors(contour,X,Y)<1.7)continue;const[k]=voir([X,Y,m.infos[3]],[0,0,1]);if(k>=0&&!FINIS.has(L[k].genre))r.push({q:L[k],p:[X,Y].map(v=>+v.toFixed(1))})}return r}
if(import.meta.url===(await import("node:url")).pathToFileURL(process.argv[1]??"").href){
 const N=+process.argv[2]||40,de=+process.argv[3]||0;let rates=0,pieces=0,maisons=0;const dire=(...v)=>{if(rates++<12)console.log(...v)};
 const fixes={bungalow:[[rect(0,0,480,336)],{niveaux:1}],croupes:[[rect(0,0,432,336)],{niveaux:2,ss:1},[0,0,0,0]],L:[[[0,0,480,0,480,216,300,216,300,408,0,408]],{niveaux:2,pente:8/12}],retrait:[[rect(0,0,480,384),rect(96,72,480,384)],{niveaux:2,basse:.25}]};
 for(const[nom,[niveaux,o,pignons]]of Object.entries(fixes)){const r=reunir(niveaux),options=OPT({...o,cotes:r.cotes.map((n,k)=>k?n:0)}),a={contour:r.contour,pignons,options};const m=maison(a);a.pignons=m.pignons;a.baies=niveaux.length>1?[]:[0,1,...(o.ss?[3]:[])].filter(k=>k===3||k<o.niveaux).flatMap(k=>baiesDe(r.contour,m.pignons,options,k));
  const v=verifier(nom,a,dire,4000);maisons++;pieces+=v.f.length;if(v.f.length>1500)dire(nom,"trop de pièces :",v.f.length)}
 for(let k=de;k<de+N;k++)for(const c of[auHasard(k),simple(k)]){const m=batir(c);const a={contour:reunir(c.niveaux,c.toit??null).contour,pignons:m.pignons,existants:c.existants,baies:m.baies,options:m.options},v=verifier(`${c.toit?"toit simple":"niveaux"} ${k}`,a,dire,1500,c.existants.length?.01:.003);maisons++;pieces+=v.f.length}
 // Un toit d'un seul versant : au bord haut, le soffite suit le dessous des chevrons, 0,35 po plus bas, du fascia jusqu'au mur. Le mur du bas a 97,125 po
 // et un chevron y pose 3,5 po. D'en dessous, aucun bois nu, avec ou sans débord, même dans le creux d'un L.
 const sous=(nom,v,c)=>{const d=dessous(v.m,v.f,c);if(d.length)dire(nom,"vu d'en dessous :",d.length,"points de bois nu, dont",d[0].q.genre,"en",d[0].p.join())},L=[0,0,384,0,384,288,192,288,192,192,0,192];
 for(const[nom,c,pignons,pente,egout,rive,hauts]of[["versant 3/12",rect(0,0,384,288),[0,1,3,1],3/12,16,16,[288]],["versant 6/12",rect(0,0,384,288),[0,1,3,1],6/12,16,16,[288]],["versant 12/12",rect(0,0,384,288),[0,1,3,1],1,0,24,[288]],["versant en L",L,[0,1,3,1,3,1],3/12,16,16,[288,192]],["versant en L 6/12",L,[0,1,3,1,3,1],6/12,24,8,[288,192]],["versant sans débord",rect(0,0,384,288),[0,1,3,1],3/12,0,0,[288]],["versant en L sans débord",L,[0,1,3,1,3,1],6/12,0,0,[288,192]]]){
  const options=OPT({pente,egout,rive}),a={contour:c,pignons,options,baies:baiesDe(c,pignons,options,0)},v=verifier(nom,a,dire,4000);maisons++;pieces+=v.f.length;sous(nom,v,c);
  for(const t of hauts){const l=v.f.filter(q=>q.genre==="Corniche"&&q.haut[0]-q.bas[0]>100&&q.bas[1]<t-.9&&q.haut[1]>t+rive+.5&&q.haut[1]<t+rive+2.2);if(l.length!==1){dire(nom,l.length,"corniches au bord haut, à",t);continue}
   const S=sommets(l[0]);for(const y of[l[0].bas[1],l[0].haut[1]]){const z=Math.min(...S.filter(p=>Math.abs(p[1]-y)<.02).map(p=>p[2])),voulu=97.125+pente*(y-3.5)-.35;if(!(Math.abs(z-voulu)<.05))dire(nom,"soffite à",z,"au lieu de",voulu,"en y",y)}}}
 for(let k=de;k<de+N;k++){const H=(g=>{g=BigInt(g*15485863+11);return n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))}})(k);for(let i=0;i<4;i++)H(3);const{c,marks}=enMarches(H),niveaux=1+H(2),options=OPT({niveaux,sorte:H(3),etages:1,pente:(1+H(12))/12,egout:4*H(7),rive:4*H(8),poteau:[92.625,104.625][H(2)]}),a={contour:c,pignons:marks,options,baies:(niveaux>1?[0,1]:[0]).flatMap(n=>baiesDe(c,marks,options,n))},nom=`versant ${k}, ${c.join()}, ${niveaux} niveaux, pente ${Math.round(options[2]*12)}/12, égout ${options[7]}, rive ${options[8]}`,v=verifier(nom,a,dire,1500,.003);maisons++;pieces+=v.f.length;sous(nom,v,c)}
 console.log(rates?`finition : ${rates} défauts`:`finition : ${maisons} maisons, ${pieces} pièces finies, rien ne dépasse et rien ne manque`);process.exit(rates?1:0)}
