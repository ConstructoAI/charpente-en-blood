// Appels commodes au moteur : réglages, escalier, maison entière, recherche de pièces qui se traversent.
import {charger,sommets,GENRES,dossier} from "./moteur.mjs"; export {sommets,GENRES};
export const M=charger(dossier("moteur"));const{x,mettre,F,U,al,sortie}=M;
// Les murs du contour : des 2 × 6, ou des 2 × 4 quand on lance un essai avec `MUR=4`. Tout ce qui est vrai des uns doit l'être des autres.
export const MUR=process.env.MUR==="4"?3.5:5.5;
// Les linteaux des murs porteurs : à l'ouverture, ou collés sous la sablière quand on lance un essai avec `LINTEAUX=1`.
export const LIN=process.env.LINTEAUX==="1"?[786432,1,0,0,0]:[];
export const OPT=(o={})=>{const d={poteau:92.625,entraxe:16,pente:.5,sorte:1,prof:11.875,ep:16,portee:240,egout:16,rive:16,etages:1,niveaux:1,s0:0,s1:0,s2:0,ss:0,beton:96,epb:8,hors:12,...o};return[d.poteau,d.entraxe,d.pente,d.sorte,d.prof,d.ep,d.portee,d.egout,d.rive,d.etages,d.niveaux,d.s0,d.s1,d.s2,d.ss,d.beton,d.epb,d.hors,d.p1??d.poteau,d.p2??d.poteau,...(d.cotes??[0,0,0,0]),d.basse??0,d.toit??0,d.recul??0,d.mur??(MUR===3.5?MUR:0),...LIN]};
export const ESC=(o={})=>{const d={niv:0,x:100,y:100,sens:0,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0,...o};return[d.niv,d.x,d.y,d.sens,d.forme,d.gauche,d.large,d.giron,d.n,d.avant,d.jour]};
const pi=al(400),pr=al(8192);
export function escalier(e,o){x.c_escalier(...mettre(5,e),...mettre(4,o),pr,46);const v=[...F(pr,46)],R=i=>({x0:v[i],y0:v[i+1],x1:v[i+2],y1:v[i+3]});return{h:v[0],n:v[1],r:v[2],giron:v[3],large:v[4],nv:v[5],zp:v[6],limons:v[7],mini:v[8],emprise:R(9),palier:R(13),trous:Array.from({length:v[17]},(_,i)=>R(18+i*4)),volees:Array.from({length:v[5]},(_,i)=>{const k=26+i*10;return{o:[v[k],v[k+1]],u:[v[k+2],v[k+3]],e:[v[k+4],v[k+5]],base:v[k+6],n:v[k+7],limon:v[k+8]}})}}
// La charpente d'un plancher, telle que la page la dessine : poutrelles et appuis (place en travers, départ, arrivée), puis chevêtres.
const so=al(400000),nb=al(16);
export function solivage(contour,cloisons,escaliers,o,niv){x.c_poutrelles(...mettre(0,contour),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,o),niv,so,90000,nb,3);const[a,b,c]=U(nb,3),v=F(so,(a+b)*3+c*4),t=Array.from({length:a+b},(_,i)=>[v[i*3],v[i*3+1],v[i*3+2]]);return{poutrelles:t.slice(0,a),appuis:t.slice(a),chevetres:Array.from({length:c},(_,i)=>[...v.slice((a+b)*3+i*4,(a+b)*3+i*4+4)])}}
// Les contours des niveaux mis bout à bout, comme le module les attend, et le nombre de côtés de chacun. Un niveau sans contour propre vaut null.
export const reunir=(niveaux,toit=null)=>({contour:[...niveaux,toit].flatMap(c=>c??[]),cotes:[0,1,2,3].map(k=>(niveaux[k]??[]).length/2),toit:(toit??[]).length/2});
// `pignons` : un drapeau par côté de tous les contours ; sans eux, ceux d'usage. `existants` : les côtés adossés à un bâtiment.
export function maison({contour,pignons,existants=[],baies=[],cloisons=[],escaliers=[],options}){
 const c=mettre(0,contour),n=contour.length/2,g=mettre(1,pignons||Array.from({length:n},(_,i)=>existants.includes(i)?2:0),true);if(!pignons)x.c_proposer_pignons(...c,...g,...mettre(4,options));const pg=[...U(...g)];
 const k=x.c_batir(...c,...g,...mettre(2,baies),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,options),M.pp,M.CP,pi,90),P=[];for(let i=0;i<Math.min(k,M.CP);i++)P.push(M.piece(i));return{n:k,P,infos:[...F(pi,90)],pignons:pg}}
// Les charges concentrées et leur chemin, pour la même maison : un objet par enregistrement de `c_charges`. `p` : un tampon de `place` enregistrements ;
// avec `seul`, leur nombre seulement.
export function charges({contour,pignons,baies=[],cloisons=[],escaliers=[],options},p,place,seul){const n=x.c_charges(...mettre(0,contour),...mettre(1,pignons,true),...mettre(2,baies),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,options),p,place*10);if(seul)return n;const v=F(p,Math.min(n,place)*10);
 return Array.from({length:Math.min(n,place)},(_,i)=>{const [no,niveau,X,Y,origine,de,recu,par,poteaux,planchers]=v.slice(i*10,i*10+10);return{no,niveau,x:X,y:Y,origine,de,recu,par,poteaux,planchers}})}
// La maison finie, pour l'image : ses pièces, écrites dans M.pp à la suite des `n` de la charpente. À appeler juste après `maison`, avec les mêmes tableaux.
export function finition({contour,pignons,baies=[],sortes=[],cloisons=[],escaliers=[],options,choix=[]},n){
 const k=x.c_finir(M.pp,n,...mettre(0,contour),...mettre(1,pignons,true),...mettre(2,baies),...mettre(6,sortes,true),...mettre(4,options),...mettre(7,choix,true),M.pp+n*M.T[0],M.CP-n,...mettre(3,cloisons),...mettre(5,escaliers)),P=[];for(let i=0;i<Math.min(k,M.CP-n);i++)P.push(M.piece(n+i));return P}
export function baiesDe(contour,pignons,options,niv){const n=x.c_proposer_baies(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),niv,sortie,1600),v=F(sortie,n*4),r=[];for(let i=0;i<n;i++)r.push(v[i*4]+256*niv,v[i*4+1],v[i*4+2],v[i*4+3],0);return r}
export const dans=(q,p,e)=>q.d.every((d,i)=>d>9e5||q.n[i][0]*p[0]+q.n[i][1]*p[1]+q.n[i][2]*p[2]<=d-e);
// Paires de pièces qui partagent un même volume, trouvées par échantillonnage. Des casiers de 4 pi évitent de comparer des pièces éloignées.
export function conflits(A,B,N=5,e=.03){const vus=new Map,C=new Map,cases=q=>{const l=[];for(let i=Math.floor(q.bas[0]/48);i<=Math.floor(q.haut[0]/48);i++)for(let j=Math.floor(q.bas[1]/48);j<=Math.floor(q.haut[1]/48);j++)l.push(i*4096+j);return l};
 for(const r of B)for(const c of cases(r)){if(!C.has(c))C.set(c,[]);C.get(c).push(r)}
 for(const q of A){const faits=new Set([q]);for(const c of cases(q))for(const r of C.get(c)??[]){if(faits.has(r))continue;faits.add(r);let hors=false;for(let k=0;k<3;k++)if(Math.min(q.haut[k],r.haut[k])-Math.max(q.bas[k],r.bas[k])<.05)hors=true;if(hors)continue;
  const lo=[0,1,2].map(k=>Math.max(q.bas[k],r.bas[k])),hi=[0,1,2].map(k=>Math.min(q.haut[k],r.haut[k]));
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let l=0;l<N;l++){const p=[lo[0]+(hi[0]-lo[0])*(i+.5)/N,lo[1]+(hi[1]-lo[1])*(j+.5)/N,lo[2]+(hi[2]-lo[2])*(l+.5)/N];if(dans(q,p,e)&&dans(r,p,e)){const d=t=>`${t.genre}#${t.mur} [${t.bas.map(v=>v.toFixed(1))} – ${t.haut.map(v=>v.toFixed(1))}]`;const c=[d(q),d(r)].sort().join(" × ");if(!vus.has(c))vus.set(c,Object.assign(p.map(v=>+v.toFixed(2)),{paire:[q,r]}))}}}}return[...vus]}
