// Les murs qui ont leur propre hauteur : en angle, en pointe, demi-murs, murs plus hauts.  node essais/moteur/hauteurs.mjs [nombre] [première]
// D'abord la preuve que rien ne change sans hauteur propre, puis des maisons au hasard dont chaque mur a la sienne, puis des cas calculés à la main.
import {M,OPT,ESC,LIN,MUR,GENRES,maison,baiesDe,reunir,sommets as sommetsDe} from "./etages.mjs";import {auHasard,rect,batir,toitsDe,enveloppeDe,fermesDe,dispositionDe,ADMIS} from "./niveaux.mjs";import {pathToFileURL} from "node:url";const{x,mettre,F,U,al,sortie}=M;
// Cinq nombres par mur, à la suite des options : numéro, hauteur au départ, à l'arrivée, place et hauteur de la pointe.
export const avec=(options,hauteurs)=>[...options,...hauteurs.flat()];
// Les pièces d'un mur vues de l'extérieur ; `g` et `d` : pied et tête au bout gauche, au bout droit.
const te=al(240000);
export function elevation(n,mur){const k=x.c_elevation(M.pp,n,mur,te,60000),v=F(te,k*9);return Array.from({length:k},(_,i)=>{const q=v.slice(i*9,i*9+9);return{genre:GENRES[q[0]],s0:q[1],s1:q[2],g:[q[3],q[4]],d:[q[7],q[8]],creux:q[5],long:q[6],milieu:(q[1]+q[2])/2}})}
export function poteauxDe(n,de,a){const k=x.c_poteaux(M.pp,n,de,a,te,3000),v=F(te,k*3);return Array.from({length:k},(_,i)=>[v[i*3],v[i*3+1],v[i*3+2]])}
export function achatDe(n,nominal,partie,de,a){x.c_achat(M.pp,n,nominal,partie,de,a,te,6);return[...U(te,6)]}
export function metreDe(n,de,a){x.c_metre(M.pp,n,de,a,te,128);const v=F(te,128);return Object.fromEntries(GENRES.map((g,i)=>[g,{n:v[i*4],pi:v[i*4+1],pmp:v[i*4+2],aire:v[i*4+3]}]))}
export function sousToitDe(contour,pignons,cloisons,options,niveau){const k=x.c_sous_toit(...mettre(0,contour),...mettre(1,pignons,true),...mettre(3,cloisons),...mettre(4,options),niveau,te,4000),v=F(te,k*5);return Array.from({length:k},(_,i)=>[...v.slice(i*5,i*5+5)])}
// La hauteur d'un profil [mur, h0, h1, s, hs] à `s` pouces du départ d'un mur de `L` pouces, et l'aire sous lui.
export const hauteurEn=([,a,b,p,c],L,s)=>p>0?s<=p?a+(c-a)*s/p:c+(b-c)*(s-p)/(L-p):a+(b-a)*s/L;
export const aireDe=([,a,b,p,c],L)=>p>0?((a+c)*p+(c+b)*(L-p))/2:(a+b)/2*L;
// Vrai si le profil laisse partout 3 po de poteau entre la lisse et la sablière double ; sinon le module garde la hauteur du niveau.
export const tient=([,a,b,p,c],L)=>{const sous=(h,k)=>h-3*Math.hypot(1,k)>=4.5,k=p>0?(c-a)/p:(b-a)/L,l=p>0?(b-c)/(L-p):k;return sous(a,k)&&sous(b,l)&&(!(p>0)||sous(c,k)&&sous(c,l))};
// Pousse, dans la moitié des murs d'un niveau, la première ouverture jusqu'au départ ou la dernière jusqu'à l'arrivée de l'étendue utile.
export function auBord(B,contour,pignons,options,niveau,H){const n=contour.length/2;x.c_murs(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),niveau,te,n*3);const l=[...F(te,n*3)];
 for(let i=0;i<n;i++){const d=[];for(let j=0;j<B.length;j+=5)if(B[j]===256*niveau+i)d.push(j);d.sort((a,b)=>B[a+1]-B[b+1]);if(!d.length)continue;const cas=H(4);
  if(cas===1){const j=d[0],e=B[j+1]-l[i*3];if(e>0){B[j+1]-=e;B[j+2]-=e}}if(cas===2){const j=d.at(-1),e=l[i*3+1]-B[j+2];if(e>0){B[j+1]+=e;B[j+2]+=e}}}return B}
// Les paires de pièces qui se pénètrent de plus de `e` pouces. Un calcul exact : les chevrons et les sablières en pente passent entre les mailles
// de `conflits`, qui échantillonne. Une face de l'une sépare deux pièces qui se touchent ; sinon, on cherche les sommets de leur partie commune,
// et son centre doit s'enfoncer dans les deux.
const memoire=f=>{const m=new WeakMap;return q=>{let v=m.get(q);if(!v)m.set(q,v=f(q));return v}},coins=memoire(q=>sommetsDe(q)),faces=memoire(q=>q.n.flatMap((n,i)=>q.d[i]<9e5?[[...n,q.d[i]]]:[]));
function enfonce(a,b,e){const A=faces(a),B=faces(b);for(const[p,q]of[[A,coins(b)],[B,coins(a)]])for(const[x,y,z,d]of p){let m=Infinity;for(const v of q)m=Math.min(m,x*v[0]+y*v[1]+z*v[2]-d);if(m>-e)return 0}
 const P=[...A,...B],c=[0,0,0];let k=0;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],u=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(u[0]**2+u[1]**2+u[2]**2<1e-9)continue;
  for(let l=j+1;l<P.length;l++){const q=P[l],D=u[0]*q[0]+u[1]*q[1]+u[2]*q[2];if(Math.abs(D)<1e-6)continue;const v=[b[1]*q[2]-b[2]*q[1],b[2]*q[0]-b[0]*q[2],b[0]*q[1]-b[1]*q[0]],w=[q[1]*a[2]-q[2]*a[1],q[2]*a[0]-q[0]*a[2],q[0]*a[1]-q[1]*a[0]],s=[0,1,2].map(i=>(a[3]*v[i]+b[3]*w[i]+q[3]*u[i])/D);if(P.every(f=>f[0]*s[0]+f[1]*s[1]+f[2]*s[2]<=f[3]+1e-3)){for(let i=0;i<3;i++)c[i]+=s[i];k++}}}
 if(k<4)return 0;const r=Math.min(...P.map(f=>f[3]-(f[0]*c[0]+f[1]*c[1]+f[2]*c[2])/k));return r>e?r:0}
export function recouvrements(A,e=.03){const C=new Map,out=[];A.forEach((q,i)=>{const faits=new Set;for(let X=Math.floor(q.bas[0]/48);X<=Math.floor(q.haut[0]/48);X++)for(let Y=Math.floor(q.bas[1]/48);Y<=Math.floor(q.haut[1]/48);Y++){const c=X*4096+Y;if(!C.has(c))C.set(c,[]);for(const j of C.get(c)){if(faits.has(j)||j===i)continue;faits.add(j);const r=A[j];if([0,1,2].some(k=>Math.min(q.haut[k],r.haut[k])-Math.max(q.bas[k],r.bas[k])<e))continue;const p=enfonce(q,r,e);if(p)out.push({paire:[r,q],p})}C.get(c).push(i)}});return out}
export const genresDe=t=>t.paire.map(q=>q.genre).sort().join(" ");const dit=t=>t.paire.map(q=>`${q.genre}#${q.mur} [${q.bas.map(v=>v.toFixed(1))} – ${q.haut.map(v=>v.toFixed(1))}]`).sort().join(" × ")+`, de ${t.p.toFixed(2)} po`;
// Le contour d'un toit d'un seul versant au hasard : des parties [largeur, profondeur] toutes sur la même ligne d'égout, et le drapeau de chaque côté.
export function enMarches(H){const m=1+(H(2)?0:1+H(3)),parts=[];for(let i=0;i<m;i++){const l=60+4*H(70),t=96+4*H(70);parts.push([l,i&&Math.abs(t-parts[i-1][1])<24?parts[i-1][1]+36:t])}
 const c=[0,0],marks=[0];let u=0;for(const[l]of parts)u+=l;c.push(u,0);marks.push(1);for(let i=m-1,x1=u;i>=0;i--){c.push(x1,parts[i][1]);marks.push(3);x1-=parts[i][0];c.push(x1,parts[i][1]);marks.push(1)}return{parts,c,marks}}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
const N=+process.argv[2]||300,DE=+process.argv[3]||0;let rates=0;const dire=(...t)=>{rates++;console.log("ÉCART",...t)},pres=(nom,a,b,tol=.01)=>{if(!(Math.abs(a-b)<=tol))dire(nom,a,"au lieu de",b)};

// ── Sans hauteur propre, rien ne change ──
// Chaque nombre rendu par le module, pour une maison et ses options.
const mots=M.T[0]/4;
function empreinte(c,m,options,baies){const r=maison({contour:m.contour,pignons:m.pignons,baies,cloisons:c.cloisons,escaliers:c.escaliers,options}),n=r.n,R=[[...U(M.pp,n*mots)],[...U(x?M.pp:0,0)],r.infos,Object.values(metreDe(n,0,0xffffffff)).flatMap(Object.values),[4,6,8,10,12].flatMap(w=>[0,1,2,3,4].flatMap(p=>achatDe(n,w,p,0,0xffffffff))),poteauxDe(n,0,0xffffffff).flat()];
 const E=enveloppeDe(m.contour,m.pignons,baies,options);R.push(E.niveaux.flat(),E.toits.flat(),toitsDe(m.contour,m.pignons,options).flatMap(t=>t.cotes.flatMap(Object.values)),fermesDe(m.contour,m.pignons,options).flat(),dispositionDe(m.contour,m.pignons,options).flat());return R}
let maisons=0,pieces=0;
for(let k=DE;k<DE+Math.ceil(N/3)&&rates<5;k++){const c=auHasard(k),H=c.H,m=batir(c),xs=c.niveaux[1].filter((_,i)=>i%2===0),ys=c.niveaux[1].filter((_,i)=>i%2),[x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],ym=(y0+y1)/2;
 c.cloisons=H(2)?[x0+MUR,ym,x1-MUR,ym,5.5,1,0,(x0+x1)/2,y0+MUR,(x0+x1)/2,ym-2.75,3.5,0,0]:[];c.escaliers=H(3)===0?ESC({niv:0,x:x0+40,y:y0+40}):[];maisons++;
 const o=m.options,base=empreinte(c,m,o,m.baies);pieces+=base[0].length/mots;
 // Des saisies absurdes, des enregistrements d'une autre sorte, puis la hauteur du niveau elle-même pour chaque mur.
 const murs=c.niveaux.flatMap((q,v)=>q?Array.from({length:q.length/2},(_,i)=>[256*v+i,v===3?96:4.5+(v===1?c.o.p1:c.o.poteau),Math.hypot(q[(i*2+2)%q.length]-q[i*2],q[(i*2+3)%q.length]-q[i*2+1])]):[]);
 const absurdes=murs.flatMap(([no,h,L])=>[[[no,11.9,h,0,0],[no,h,NaN,0,0],[no,h,h,30,5],[no,1e9,h,0,0],[no,h,h,-4,120],[no,60,60,L+10,90],[no,12,500,3,500]][H(7)],[no+120,60,60,0,0],[65536+no,60,80,10,90],[NaN,60,60,0,0],[-1,60,60,0,0]]);
 for(const[nom,h]of[["saisies absurdes",absurdes],["hauteur du niveau",murs.flatMap(([no,h],i)=>[[no,h,h,0,0],[no,h,h,i%2?40:0,h]])]]){const r=empreinte(c,m,avec(o,h),m.baies);for(let i=0;i<base.length;i++)if(r[i].length!==base[i].length||r[i].some((v,j)=>!Object.is(v,base[i][j]))){dire("maison",k,nom,"tableau",i,r[i].length,base[i].length);break}}}
console.log("sans hauteur propre :",maisons,"maisons,",Math.round(pieces),"pièces, chacune comparée deux fois");

// ── Des hauteurs au hasard ──
const L_=(c,i)=>{const n=c.length;return Math.hypot(c[(i*2+2)%n]-c[i*2],c[(i*2+3)%n]-c[i*2+1])};let cas=0,profils=0,poteaux=0;
for(let k=DE;k<DE+N&&rates<8;k++){const H=(g=>{g=BigInt(g*104729+7);return n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))}})(k);for(let i=0;i<4;i++)H(3);
 const a=24*(8+H(12)),b=24*(8+H(8)),p=24*(2+H(3)),q=24*(2+H(3)),c=[rect(0,0,a,b),[0,0,a,0,a,b-q,a-p,b-q,a-p,b,0,b],[0,q,p,q,p,0,a+96,0,a+96,q+b,0,q+b],[0,0,a,0,a,b-q,a-p,b,0,b],[0,0,a,0,a+p,b/2,a,b,0,b]][H(5)],n=c.length/2;
 const o=OPT({poteau:[92.625,104.625,116.625][H(3)],entraxe:[12,16,24][H(3)],pente:(3+H(8))/12,sorte:H(3),egout:4*H(6),rive:4*H(6)}),z=Array(n).fill(0),niveau=o[0]+4.5;
 // Un mur intérieur porteur, d'un côté à l'autre, et une cloison qui s'y appuie.
 const xm=a/2-12,ci=H(3)?[xm,(c[1]===0?0:q)+MUR,xm,(c[1]===0?0:q)+b*.5,H(2)?3.5:5.5,H(2),0,MUR,(c[1]===0?0:q)+60,xm-(H(2)?1.75:2.75),(c[1]===0?0:q)+60,3.5,0,0]:[];if(ci.length)ci[9]=xm-ci[4]/2;
 const long=i=>i<n?L_(c,i):Math.hypot(ci[(i-n)*7+2]-ci[(i-n)*7],ci[(i-n)*7+3]-ci[(i-n)*7+1]),nt=n+ci.length/7,h=()=>30+H(140)+[0,.25,.625][H(3)],P={};
 for(let i=0;i<nt;i++){const L=long(i);if(!H(4))continue;const h0=h(),h1=H(2)?h0:h(),v=H(2)?[i,h0,h1,0,0]:[i,h0,h1,14+(L-28)*H(1000)/999,h()];if(tient(v,L))P[i]=v}
 const B=auBord(baiesDe(c,z,o,0),c,z,o,0,H);for(let i=0;i<B.length;i+=5)if(H(3)===0)B[i+4]=70+H(70);
 const opt=avec(o,Object.values(P)),m=maison({contour:c,pignons:z,baies:B,cloisons:ci,options:opt}),ou=`maison ${k}, ${c.join()}, ${Object.values(P).map(v=>v.map(t=>+t.toFixed(3)).join("/")).join(" ")}`;cas++;
 if(m.P.some(q=>[...q.bas,...q.haut,...q.fil,q.longueur,q.surface,q.z0,q.z1].some(v=>!isFinite(v)))){dire("nombre impossible :",ou);continue}
 if(m.P.some(q=>q.haut.some((v,j)=>v-q.bas[j]<.02))){dire("pièce sans épaisseur :",ou);continue}
 // Aucune pièce d'un mur n'en traverse une autre, ni celles d'un autre mur. Les triangles de pignon sont hors élévation : s0 y est négatif.
 const murs=m.P.filter(q=>q.mur<256&&q.etape<28||q.genre==="PanneauMur"&&q.s0>-.9),f=recouvrements(murs);if(f.length){dire("conflits :",ou,"\n   ",f.slice(0,3).map(dit).join("\n    "));continue}
 let bon=true;const faux=(...t)=>{if(bon)dire(...t,":",ou);bon=false};
 for(let i=0;i<nt;i++){const e=elevation(m.n,i),L=long(i),pr=P[i],dedans=i>=n,porteur=!dedans||ci[(i-n)*7+5],plat=!pr||!pr[3]&&pr[1]===pr[2];if(pr)profils++;
  const sab=e.filter(q=>q.genre==="Sabliere"),bas=s=>{let r=1e9;for(const q of sab)if(s>=q.s0-.001&&s<=q.s1+.001)r=Math.min(r,q.g[0]+(q.d[0]-q.g[0])*(s-q.s0)/(q.s1-q.s0));return r},haut=s=>{let r=-1e9;for(const q of sab)if(s>=q.s0-.001&&s<=q.s1+.001)r=Math.max(r,q.g[1]+(q.d[1]-q.g[1])*(s-q.s0)/(q.s1-q.s0));return r};
  const droit=c.length===8||i>=n||(()=>{const u=j=>{const t=(j+n)%n;return[(c[(t*2+2)%c.length]-c[t*2])/L_(c,t),(c[(t*2+3)%c.length]-c[t*2+1])/L_(c,t)]};const[v,w,y]=[u(i-1),u(i),u(i+1)];return Math.abs(v[0]*w[0]+v[1]*w[1])<.01&&Math.abs(w[0]*y[0]+w[1]*y[1])<.01})();
  // Le dessus de la sablière est celui qu'on a demandé, d'un bout à l'autre.
  if(droit)for(const s of[9,L*.23,L*.5,L*.81,L-9])if(Math.abs(haut(s)-(pr?hauteurEn(pr,L,s):niveau))>.02)faux("mur",i,"haut de",haut(s),"à",s);
  // Chaque poteau part de la lisse et touche la sablière.
  const P_=e.filter(q=>q.genre==="Poteau");for(const q of P_){poteaux++;if(Math.abs(q.g[0]-1.5)>.001)faux("pied de poteau",i,q.g[0]);const pointe=pr&&pr[3]>q.s0&&pr[3]<q.s1,v=[q.s0+.01,q.milieu,q.s1-.01].map((s,j)=>Math.abs(bas(s)-(q.g[1]+(q.d[1]-q.g[1])*(s-q.s0)/(q.s1-q.s0))));if(!pointe&&Math.max(...v)>.02)faux("mur",i,"poteau",q.s0,"à",Math.max(...v),"de la sablière");if(Math.abs(q.long-(Math.max(q.g[1],q.d[1])-1.5))>.01&&!pointe)faux("longueur",q.long)}
  // D'axe en axe, jamais plus que l'entraxe, sauf au droit d'une ouverture.
  const axes=P_.filter(q=>q.creux<.01).map(q=>q.milieu).sort((u,v)=>u-v),trous=e.filter(q=>q.genre==="Linteau"||q.genre==="Chevetre");for(let j=1;j<axes.length;j++)if(axes[j]-axes[j-1]>o[1]+.01&&!trous.some(t=>t.s0>=axes[j-1]&&t.s1<=axes[j]))faux("mur",i,"entraxe de",axes[j]-axes[j-1],"à",axes[j]);
  // Les linteaux restent sous la sablière, et chacun garde un pied de jour.
  for(const t of trous)if(t.g[1]>Math.min(bas(t.s0+.01),bas(t.s1-.01))+.01)faux("mur",i,"linteau dans la sablière");
  // Une planche de sablière ne dépasse 16 pi que si sa pente est trop raide pour trouver un poteau.
  for(const q of[...sab,...e.filter(q=>q.genre==="Lisse")])if(q.long>192.01&&Math.abs(q.d[1]-q.g[1])<(q.s1-q.s0)*1.2)faux("mur",i,q.genre,"de",q.long);
  if(!dedans){const A=m.P.filter(q=>q.genre==="PanneauMur"&&q.mur===i&&q.s0>-.9).reduce((s,q)=>s+q.surface,0),pied=o[3]?-(o[4]+.71875+1.5):0;let vides=0;for(let j=0;j<B.length;j+=5)if(B[j]===i){const l=trous.filter(t=>t.s0<B[j+2]-.5&&t.s1>B[j+1]+.5&&t.g[0]>B[j+3]+1);if(l.length)vides+=(B[j+2]-B[j+1])*(Math.min(...l.map(t=>t.g[0]))-B[j+3])}
   const plein=(pr?aireDe(pr,L):L*niveau)-pied*L-vides,cime=pr?Math.max(...pr.slice(1,3),pr[3]&&pr[4]):niveau;
   // Sous un avant-toit en chevrons, le panneau d'un mur à peine plus bas que le niveau s'arrête au dessous de ceux-ci.
   let rase=0;if(pr&&cime<niveau+.02)for(let j=0;j<400;j++)rase+=Math.max(0,hauteurEn(pr,L,L*(j+.5)/400)-niveau+3.94*o[2]+.07)*L/400;if(droit&&(pr||!o[7])&&(A>plein+cime*1.2+14*pied*-1||A<plein-rase-(L/48+4)*.25*(cime-pied)-L*(pr?.35:4)))faux("mur",i,"panneaux",A,"pour",plein)}
  if(plat&&pr&&!dedans&&L>60){const attendu=pr[1]-4.5,a=P_.filter(q=>Math.abs(q.long-attendu)>.01);if(a.length)faux("mur",i,"poteau de",a[0].long,"au lieu de",attendu)}}
 // Les poteaux à part sont exactement ceux qui n'ont pas la longueur du niveau ; l'achat les couvre.
 const A=poteauxDe(m.n,0,256),autres=m.P.filter(q=>q.genre==="Poteau"&&Math.abs(q.longueur-o[0])>.01);if(A.reduce((s,v)=>s+v[2],0)!==autres.length||m.P.filter(q=>q.a_part).length!==autres.length||A.some((v,j)=>j&&v[1]>A[j-1][1]))faux("poteaux à part",A.length);
 const pieds=[4,6].reduce((s,w)=>s+achatDe(m.n,w,4,0,256).reduce((t,v,j)=>t+v*(j<5?8+2*j:1e3),0),0)*12;if(pieds<autres.reduce((s,q)=>s+q.longueur,0)-.1)faux("achat des poteaux",pieds)}
console.log("hauteurs au hasard :",cas,"maisons,",profils,"murs à hauteur propre,",poteaux,"poteaux");

// ── Sous des toits au hasard ──
// Chaque mur suit le toit, reste plus bas que lui ou garde la hauteur du niveau : rien ne se traverse, et le mur reste fermé jusqu'au toit.
{let cas=0,garnis=0,abaisses=0,profils=0;const fautes=P=>recouvrements(P,.04).filter(t=>!ADMIS.has(genresDe(t)));
for(let k=DE;k<DE+Math.ceil(N/2)&&rates<8;k++){const c=auHasard(k),H=c.H,r=reunir(c.niveaux),n=r.contour.length/2,pig=H(3)?undefined:Array.from({length:n},(_,i)=>c.existants.includes(i)?2:H(3)===0?1:0),m1=batir(c,pig),o=m1.options,B=[...m1.baies];let rang=0;c.niveaux.forEach((q,v)=>{if(!q)return;const f=q.length/2;if(v<3)auBord(B,q,m1.pignons.slice(rang,rang+f),o,v,H);rang+=f});
 const m0={...maison({contour:r.contour,pignons:m1.pignons,baies:B,options:o}),baies:B};if(fautes(m0.P).length)continue;cas++;
 // Chaque côté d'un toit, avec le mur qu'il coiffe s'il a le même numéro et la même longueur.
 const T=toitsDe(r.contour,m0.pignons,o),L=(v,i)=>L_(c.niveaux[v],i),P=[],suit=new Set,entre=new Set;for(let v=0;v<c.o.niveaux;v++){const l=sousToitDe(r.contour,m0.pignons,[],o,v),niveau=4.5+(v===1?c.o.p1:c.o.poteau);if(l.length!==c.niveaux[v].length/2||l.some((q,i)=>q[0]!==256*v+i)){dire("maison",k,"sous le toit",l.length);continue}
  l.forEach((q,i)=>{const long=L(v,i),plat=q.slice(1).every((t,j)=>j===2||j===3&&!q[3]||Math.abs(t-niveau)<.01);if(q.some(t=>!isFinite(t))||!tient(q,long)){dire("maison",k,"profil sous le toit",q.join());return}if(!plat)profils++;
   const x=H(5);if(x===0)return;const bas=x===1?0:x===2?H(60)/4:x===3?H(160)/3:-1,d=q.slice();
   if(bas<0){const h=Math.min(q[1],q[2],q[3]?q[4]:1e9)-H(40);d[1]=h;d[2]=Math.max(h-H(30),30);d[3]=d[4]=0}else for(const j of q[3]?[1,2,4]:[1,2])d[j]-=bas;
   if(!tient(d,long))return;const colle=bas>=0&&bas<=.5&&!plat;if(colle)suit.add(q[0]);else if(bas)abaisses++;if(bas&&!colle&&Math.max(d[1],d[2],d[3]?d[4]:0)>niveau)entre.add(q[0]);P.push(d)})}
 const opt=avec(o,P),m=maison({contour:r.contour,pignons:m0.pignons,baies:m0.baies,options:opt}),ou=`maison ${k} ${c.sorte} ${P.map(v=>v.map(t=>+t.toFixed(2)).join("/")).join(" ")}`;
 if(m.P.some(q=>[...q.bas,...q.haut,...q.fil,q.longueur,q.surface,q.z0,q.z1].some(v=>!isFinite(v))||q.haut.some((v,j)=>v-q.bas[j]<.02))){dire("pièce impossible :",ou);continue}
 // Un mur plus haut que le niveau mais qui ne suit pas le toit rencontre sa ferme de pignon, qu'il ne remplace pas : la page prévient.
 const f=fautes(m.P).filter(t=>!(t.paire.some(q=>entre.has(q.mur))&&t.paire.some(q=>q.genre==="Ferme")));if(f.length){dire(f.length,"conflits :",ou,"\n   ",f.slice(0,3).map(dit).join("\n    "));continue}
 // Un mur de pignon qui suit le toit remplace sa ferme, et elle seule.
 const D0=dispositionDe(r.contour,m0.pignons,o),D=dispositionDe(r.contour,m0.pignons,opt),E0=enveloppeDe(r.contour,m0.pignons,m0.baies,o),E=enveloppeDe(r.contour,m0.pignons,m0.baies,opt),F=fermesDe(r.contour,m0.pignons,opt);
 T.forEach((t,i)=>{const pente=i<T.length-1&&c.o.basse?c.o.basse:c.o.pente,niveau=4.5+(t.niveau===1?c.o.p1:c.o.poteau),pignons=t.cotes.filter(q=>q.sorte===1&&q.de<1000&&D0.some(f=>f[0]===i&&f[1]===1&&Math.hypot(f[11]-q.x,f[12]-q.y)<2)),g=pignons.filter(q=>suit.has(256*t.niveau+q.de));garnis+=g.length;
  pres(`maison ${k}, fermes de pignon du toit ${i}`,D.filter(f=>f[0]===i&&f[1]===1).length,pignons.length-g.length,0);
  // Ce qui reste au-dessus d'un mur de pignon, de la hauteur du niveau ou du dessus du mur jusqu'au toit, compté en mille tranches.
  let perdu=0;for(const q of pignons){const v=P.find(p=>p[0]===256*t.niveau+q.de);if(!v)continue;const long=L(t.niveau,q.de);perdu+=long*long/4*pente;if(!suit.has(v[0]))for(let j=0;j<1000;j++){const s=long*(j+.5)/1000;perdu-=Math.max(0,niveau+pente*Math.min(s,long-s)-Math.max(niveau,hauteurEn(v,long,s)))*long/1000}}
  if(!t.cotes.some(q=>q.sorte===1&&!pignons.includes(q)))pres(`maison ${k}, triangles du toit ${i}`,E.toits[i][3],E0.toits[i][3]-perdu/144,.05);
  for(const j of[1,2,4,5,6,7,8,9,10])pres(`maison ${k}, toit ${i}, mesure ${j}`,E.toits[i][j],E0.toits[i][j],0)});
 pres(`maison ${k}, fermes posées`,new Set(m.P.filter(q=>q.genre==="Ferme").map(q=>q.rang)).size,D.length,0);pres(`maison ${k}, fermes ordinaires`,F.length,D.filter(f=>f[1]<2).length,0);
 // Un mur qui monte partout au moins à la hauteur du niveau reste fermé jusqu'au toit : la même surface de panneaux, aux joints près.
 for(const v of P){const niv=v[0]>>8,long=L(niv,v[0]%256),h=4.5+(niv===1?c.o.p1:c.o.poteau);if(v[1]<h-.01||v[2]<h-.01||v[3]&&v[4]<h-.01)continue;const A=m=>m.P.filter(q=>q.genre==="PanneauMur"&&q.mur===v[0]).reduce((s,q)=>s+q.surface,0)/144,a=A(m0),b=A(m);if(Math.abs(a-b)>.01*a+1)dire("maison",k,"mur",v.map(t=>+t.toFixed(2)).join("/"),"panneaux",b.toFixed(2),"au lieu de",a.toFixed(2))}}
console.log("sous des toits au hasard :",cas,"maisons,",profils,"murs qui montent au toit,",garnis,"pignons sans ferme,",abaisses,"murs plus bas que le toit")}

// ── Des toits d'un seul versant au hasard ──
// Le contour de `enMarches`, tourné d'un angle quelconque.
{const tourner=(c,a,X=0,Y=0)=>c.flatMap((_,i)=>i%2?[]:[X+c[i]*Math.cos(a)-c[i+1]*Math.sin(a),Y+c[i]*Math.sin(a)+c[i+1]*Math.cos(a)]),fautes=(P,pente)=>recouvrements(P).filter(t=>{const g=genresDe(t);return g!=="Chevron Sabliere"&&!(pente>4/12&&/^(Blocage Chevron|Chevron (Poteau|PetitPoteau|Linteau|Chevetre))$/.test(g))});let cas=0,chevrons=0,refuses=0,abaisses=0;
for(let k=DE;k<DE+Math.ceil(N/2)&&rates<8;k++){const H=(g=>{g=BigInt(g*15485863+11);return n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))}})(k);for(let i=0;i<4;i++)H(3);
 const{parts,c:c0,marks}=enMarches(H);
 // Les côtés entre deux parties sont des rives ; un seul des hauts porte parfois le drapeau.
 const z0=marks.slice(0,c0.length/2);if(H(2)){let vu=false;z0.forEach((v,i)=>{if(v===3){if(vu)z0[i]=H(2);vu=true}})}for(let i=0;i<z0.length;i++)if(z0[i]===1&&H(3)===0)z0[i]=0;
 const angle=[0,Math.PI/2,Math.PI,-Math.PI/2,.3+H(50)/50][H(5)],droit=c=>c.map(v=>Math.abs(v-Math.round(v*8)/8)<1e-6?Math.round(v*8)/8:v),c=droit(tourner(c0,angle,300,300)),niveaux=1+H(2),pente=(1+H(12))/12,rive=4*H(8),egout=4*H(7);
 const o=OPT({niveaux,sorte:H(3),etages:1,pente,egout,rive,poteau:[92.625,104.625][H(2)],entraxe:[12,16,24][H(3)]}),niveau=4.5+(niveaux===2?o[18]:o[0]),v=niveaux-1,B=auBord(baiesDe(c,z0,o,v),c,z0,o,v,H),m0=maison({contour:c,pignons:z0,options:o,baies:B}),ou=`versant ${k}, ${c.map(t=>+t.toFixed(3)).join()} | ${z0.join()} | ${niveaux} niveaux, pente ${+(pente*12).toFixed(2)}/12, égout ${egout}, rive ${rive}`;cas++;
 const T=toitsDe(c,z0,o),t=T.at(-1),attendu=marks.slice(0,c0.length/2);if(t.cotes.map(q=>q.sorte).join()!==attendu.join()){dire("sortes",t.cotes.map(q=>q.sorte).join(),ou);continue}
 if(m0.P.some(q=>[...q.bas,...q.haut,...q.fil,q.longueur,q.surface].some(w=>!isFinite(w))||q.haut.some((w,j)=>w-q.bas[j]<.02))){dire("pièce impossible :",ou);continue}
 const f=fautes(m0.P.filter(q=>q.etape>=28||q.mur>>8===v),pente);if(f.length){dire(f.length,"conflits :",ou,"\n   ",f.slice(0,3).map(dit).join("\n    "));continue}
 // Les murs suivent le versant : la hauteur du niveau à l'égout, plus haut de la pente fois la profondeur ailleurs.
 const prof=i=>c0[i*2+1],nc=c0.length/2,ss=sousToitDe(c,z0,[],o,v);ss.forEach((q,i)=>{const a=niveau+pente*prof(i),b=niveau+pente*prof((i+1)%nc);if(Math.abs(q[1]-a)>.02||Math.abs(q[2]-b)>.02||q[3])dire("sous le versant",q.join(),"au lieu de",a,b,ou);
  const L=L_(c,i),e=elevation(m0.n,256*v+i).filter(q=>q.genre==="Sabliere");for(const s of[L*.3,L*.5,L*.7]){let h=-1e9;for(const q of e)if(s>=q.s0-.001&&s<=q.s1+.001)h=Math.max(h,q.g[1]+(q.d[1]-q.g[1])*(s-q.s0)/(q.s1-q.s0));if(Math.abs(h-(a+(b-a)*s/L))>.02)dire("haut du mur",i,h,"au lieu de",a+(b-a)*s/L,ou)}});
 // Le toit : ni ferme, ni faîte ; ses chevrons aux 24 po, ses panneaux d'un seul tenant sur toute son étendue.
 const E=enveloppeDe(c,z0,B,o).toits.at(-1),biais=Math.hypot(1,pente),r=rive<4?0:rive,bords=[...new Set(c0.filter((_,i)=>i%2===0).flatMap(x=>[x-r,x+r]))].sort((a,b)=>a-b);let plan=0;for(let i=1;i<bords.length;i++){const x=(bords[i]+bords[i-1])/2;let h=-1,x0=0;for(const[l,t]of parts){if(x>x0-r&&x<x0+l+r)h=Math.max(h,t+r);x0+=l}if(h>0)plan+=(bords[i]-bords[i-1])*(h+egout)}
 pres("aire du versant, "+ou,E[1],plan*biais/144,.05);pres("aire en chevrons, "+ou,E[11],plan*biais/144,.05);pres("triangles, "+ou,E[3],0,.01);if(E[5]||E[6]||E[7])dire("lignes du toit",ou);if(fermesDe(c,z0,o).length||m0.P.some(q=>q.genre==="Ferme"))dire("des fermes",ou);
 const A=m0.P.filter(q=>q.genre==="PanneauToit").reduce((s,q)=>s+q.surface,0)/144;if(Math.abs(A-E[1])>.012*E[1]+1)dire("panneaux du toit",A,"au lieu de",E[1],ou);
 // Ramenés à leur place le long de l'égout, les chevrons qui passent à mi-hauteur de chaque partie sont à 24 po au plus.
 const C=m0.P.filter(q=>q.genre==="Chevron"),ex=Math.cos(angle),ey=Math.sin(angle),S=C.map(q=>{const p=sommetsDe(q).map(([x,y])=>[(x-300)*ex+(y-300)*ey,-(x-300)*ey+(y-300)*ex]);return[(Math.min(...p.map(t=>t[0]))+Math.max(...p.map(t=>t[0])))/2,Math.min(...p.map(t=>t[1])),Math.max(...p.map(t=>t[1]))]});chevrons+=C.length;
 let x0=0;for(const[l,t]of parts){for(const y of[t*.05,t*.5,t-2]){const s=S.filter(q=>q[1]<y&&q[2]>y&&q[0]>x0-.1&&q[0]<x0+l+.1).map(q=>q[0]).sort((a,b)=>a-b),bord=[x0,x0+l];for(let i=1;i<s.length;i++)if(s[i]-s[i-1]>24.02)dire("chevrons à",s[i]-s[i-1],"po, à",y,ou);if(!s.length||s[0]-bord[0]>24.8||bord[1]-s.at(-1)>24.8)dire("premier ou dernier chevron",s[0],s.at(-1),ou)}x0+=l}
 // Des murs abaissés, et un mur intérieur qui monte juste sous les chevrons : rien ne se traverse, et la maison reste fermée jusqu'au toit.
 {const j=H(parts.length),de=parts.slice(0,j).reduce((s,q)=>s+q[0],0),[l,t]=parts[j],long_=H(2),e=H(2)?3.5:5.5,a=24+H(l-47),b=24+H(t-47),[xa,ya,xb,yb]=tourner(long_?[de+a,MUR,de+a,t-MUR]:[de+MUR,b,de+l-MUR,b],angle,300,300),ci=[xa,ya,xb,yb,e,H(2),v],S=sousToitDe(c,z0,ci,o,v),P=[S.at(-1)];
  for(let i=0;i<nc;i++){const q=S[i].slice(),x=H(3),d=H(120)/4;if(!x)continue;if(x===1){q[1]-=d;q[2]-=d}else q[1]=q[2]=Math.min(q[1],q[2])-d;if(tient(q,L_(c,i))){P.push(q);abaisses++}}
  const opt=avec(o,P),m=maison({contour:c,pignons:z0,options:opt,baies:B,cloisons:ci}),f=recouvrements(m.P.filter(q=>q.etape>=28||q.mur>>8===v)).filter(t=>{const g=genresDe(t),q=t.paire.find(q=>q.genre!=="Chevron");return!(/^(Blocage Chevron|Chevron (Sabliere|Poteau|PetitPoteau|Linteau|Chevetre))$/.test(g)&&q.mur%256<nc&&(g==="Chevron Sabliere"||pente>4/12))});
  if(f.length)dire(f.length,"conflits, murs abaissés :",ou,P.map(v=>v.map(t=>+t.toFixed(2)).join("/")).join(" "),ci.map(t=>+t.toFixed(3)).join(),"\n   ",f.slice(0,3).map(dit).join("\n    "));
  const dessous=elevation(m.n,256*v+nc).filter(q=>q.genre==="Sabliere");if(!dessous.length||Math.abs(Math.max(...dessous.map(q=>Math.max(q.g[1],q.d[1])))-Math.max(P[0][1],P[0][2]))>.02)dire("mur intérieur sous les chevrons",P[0].join(),ou);
  for(const q of P.slice(1)){if(q[1]<niveau-.01||q[2]<niveau-.01)continue;const A=m=>m.P.filter(p=>p.genre==="PanneauMur"&&p.mur===q[0]).reduce((s,p)=>s+p.surface,0)/144,a=A(m0),b=A(m);// À un coin où les hauteurs diffèrent, le panneau qui couvrait la tranche de l'autre s'arrête à son mur : 7/16 po à chaque bout.
   if(Math.abs(a-b)>.01*a+1+Math.max(...S[q[0]%256].slice(1,3))*.875/144)dire("panneaux du mur abaissé",q.join("/"),b,"au lieu de",a,ou)}}
 // Un drapeau impossible ne change rien : deux hauts opposés, un côté en biais, un côté bas ailleurs que sur la ligne.
 if(k%4===0){const essais=[[c,z0.map((v,i)=>i===0?3:v)],[tourner(c0.map((v,i)=>i===1?v-30:v),angle,300,300),z0],[tourner([0,0,120,0,120,60,240,60,240,300,0,300],angle),[0,1,0,1,3,1]]];for(const[d,z]of essais){const zero=z.map(v=>v===3?0:v),a=maison({contour:d,pignons:z,options:o}),b=maison({contour:d,pignons:zero,options:o});refuses++;if(a.n!==b.n||a.P.some((q,i)=>q.bas.some((v,j)=>v!==b.P[i].bas[j])||q.haut.some((v,j)=>v!==b.P[i].haut[j])))dire("drapeau refusé, mais la maison change :",d.join(),z.join());if(toitsDe(d,z,o).at(-1).cotes.some(q=>q.sorte===3))dire("drapeau refusé, mais rendu :",z.join())}}}
console.log("toits d'un seul versant :",cas,"maisons,",chevrons,"chevrons,",abaisses,"murs abaissés,",refuses,"contours refusés")}

// ── Des cas calculés à la main ──
const R0=rect(0,0,240,288),sol=OPT({sorte:0,rive:0});
{// Un mur de 20 pi qui monte de 8 pi à 12 pi : pente de 0,2, donc 1,0198 po en pente par pouce, et 3,0594 po de sablières à la verticale.
 const m=maison({contour:R0,pignons:[0,0,0,0],options:avec(sol,[[0,96,144,0,0],[1,144,144,0,0],[2,144,96,0,0],[3,96,96,0,0]])}),e=elevation(m.n,0),c=e.filter(q=>q.genre==="Poteau"&&q.creux<.01&&q.s0>2&&q.s1<238);
 pres("poteaux courants",c.length,14,0);c.forEach((q,i)=>pres(`poteau ${i+1}`,q.long,94.7906+3.2*i,.002));pres("premier poteau",e.find(q=>q.genre==="Poteau"&&q.s0===0).long,91.7406,.002);pres("dernier poteau",e.find(q=>q.genre==="Poteau"&&q.s1===240).long,139.4406,.002);
 pres("sablières",e.filter(q=>q.genre==="Sabliere").reduce((s,q)=>s+q.long,0),2*244.7529+4*.3,.01);
 const A=m.P.filter(q=>q.genre==="PanneauMur"&&q.mur===0).reduce((s,q)=>s+q.surface,0)/144;if(A>200.2||A<198.5)dire("aire du mur en angle",A,"au lieu de 200 pi², moins les joints");
 // Les murs de niveau de 8 pi et de 12 pi butent contre lui : 288 po moins leurs deux épaisseurs de sablière, sans croisement.
 for(const[i,h]of[[3,96],[1,144]])for(const q of elevation(m.n,i).filter(q=>q.genre==="Sabliere"))if(q.s0<MUR-.01||q.s1>288.01-MUR||q.g[1]>h+.001)dire("croisement au mur",i,q.s0,q.s1);
 const t=poteauxDe(m.n,0,1);pres("poteaux à part du mur en angle",t.reduce((s,v)=>s+v[2],0),18,0);pres("le plus long",t[0][1],139.4375,.001)}
{// Un demi-mur intérieur de 42 po, sur 10 pi : neuf poteaux de 37 1/2 po, ses deux sablières de 39 à 42 po.
 const m=maison({contour:R0,pignons:[0,0,0,0],cloisons:[60,144,180,144,3.5,0,0],options:avec(sol,[[4,42,42,0,0]])}),e=elevation(m.n,4),c=e.filter(q=>q.genre==="Poteau");pres("demi-mur, poteaux",c.length,9,0);c.forEach(q=>pres("demi-mur, longueur",q.long,37.5,.001));
 pres("demi-mur, dessus",Math.max(...e.map(q=>q.g[1])),42,.001);pres("demi-mur, sablière",e.filter(q=>q.genre==="Sabliere").reduce((s,q)=>s+q.long,0),240,.01);
 // Neuf poteaux de 37 1/2 po : cinq par 2 × 4 de 16 pi (187,5 po et quatre traits de scie), les quatre derniers dans un 14 pi.
 const a=achatDe(m.n,4,4,0,256);if(a.join()!=="0,0,0,1,1,0")dire("demi-mur, achat",a.join());if(poteauxDe(m.n,0,256).flat().join()!=="4,37.5,9")dire("demi-mur, poteaux à part",poteauxDe(m.n,0,256).join())}
{// Un garage de 24 × 24 pi dont le mur de façade a 10 pi et les autres la hauteur du niveau : il passe devant ses voisins, qui butent contre lui.
 const c=rect(0,0,288,288),m=maison({contour:c,pignons:[0,0,0,0],baies:[0,36,252,0,0],options:avec(OPT({sorte:0,rive:0}),[[0,120,120,0,0]])}),e=elevation(m.n,0);
 pres("garage, poteau",e.find(q=>q.genre==="Poteau").long,115.5,.001);const l=e.find(q=>q.genre==="Chevetre");// Collé sous la sablière, il laisse sous lui une pièce à plat de 1 1/2 po, et de petits poteaux entre les deux.
 const pied=LIN.length?117-9.25:84.875;pres("garage, dessous du linteau",l.g[0],pied,.001);pres("garage, petits poteaux",e.find(q=>q.genre==="PetitPoteau").long,LIN.length?pied-84.875-1.5:117-pied-9.25,.001);
 for(const q of e.filter(q=>q.genre==="Sabliere"))if(q.s0<-.01||q.s1>288.01)dire("garage, sablière",q.s0,q.s1);for(const q of elevation(m.n,1).filter(q=>q.genre==="Sabliere"))if(q.s0<MUR-.01)dire("garage, sablière voisine",q.s0);
 // À l'autre bout, les deux murs ont la hauteur du niveau : le croisement reste.
 if(!elevation(m.n,1).some(q=>q.genre==="Sabliere"&&q.s1>287.9))dire("garage : le croisement du fond manque")}
{// Une pointe entre deux poteaux courants, puis sur l'un d'eux : toujours deux poteaux dos à dos, et l'entraxe tient.
 for(const s of[120,126,128,127.2,136.4]){const m=maison({contour:R0,pignons:[0,0,0,0],options:avec(sol,[[0,97.125,97.125,s,150]])}),P=elevation(m.n,0).filter(q=>q.genre==="Poteau"&&q.creux<.01);if(!P.some(q=>Math.abs(q.s1-s)<.001)||!P.some(q=>Math.abs(q.s0-s)<.001))dire("pointe à",s,"sans poteau double");
  const a=P.map(q=>q.milieu).sort((u,v)=>u-v);for(let i=1;i<a.length;i++)if(a[i]-a[i-1]>16.01)dire("pointe à",s,"entraxe",a[i]-a[i-1])}}
{// Un toit d'un seul versant de 24 × 32 pi à 3/12, débords de 16 po : 6 pi de montée, des chevrons de 320 po en plan.
 const c=rect(0,0,384,288),z=[0,1,3,1],o=OPT({sorte:0,pente:.25,egout:16,rive:16}),m=maison({contour:c,pignons:z,options:o}),s=sousToitDe(c,z,[192,5.5,192,282.5,3.5,0,0,5.5,144,188,144,3.5,0,0],o,0),k=Math.hypot(1,.25);
 const voulus=[[97.125,97.125],[97.125,169.125],[169.125,169.125],[169.125,97.125],[97.125+.25*2,97.125+.25*279],[97.125+.25*138.75,97.125+.25*138.75]];voulus.forEach((v,i)=>{pres(`versant, mur ${i}, départ`,s[i][1],v[0],.002);pres(`versant, mur ${i}, arrivée`,s[i][2],v[1],.002)});
 const C=m.P.filter(q=>q.genre==="Chevron"),e=(9.25*k-.875-1.5*k)*.25/k;pres("versant, chevrons",C.length,17,0);pres("versant, chevrons courants",C.filter(q=>Math.abs(q.longueur-(320*k+9.25*.25))<.01).length,15,0);pres("versant, chevrons des rives",C.filter(q=>Math.abs(q.longueur-(320*k+e))<.01).length,2,0);
 pres("versant, traverses",m.P.filter(q=>q.genre==="Traverse").length,30,0);pres("versant, bordures",m.P.filter(q=>q.genre==="Bordure").reduce((s,q)=>s+q.longueur,0),640*k,.02);
 pres("versant, poteau du haut",Math.max(...elevation(m.n,2).filter(q=>q.genre==="Poteau").map(q=>q.long)),164.625,.001);
 const E=enveloppeDe(c,z,[],o).toits[0];[[1,416*320*k/144],[2,(16*384+(416*320-288*384-16*384)*k)/144],[3,0],[4,(384-2*MUR)*(288-2*MUR)*k/144],[5,0],[6,0],[7,0],[8,416/12],[9,(640*k+416)/12],[10,0],[11,416*320*k/144]].forEach(([i,v])=>pres(`versant, mesure ${i}`,E[i],v,.01))}
{// Le même toit au-dessus d'un renfoncement de 10 × 3 pi à l'égout, puis en haut : les murs en retrait montent juste sous les chevrons.
 for(const[nom,d,voulus]of[["à l'égout",[120,0,120,36,240,36,240,0],[[97.125,97.125],[96.25,105.25],[105.25,105.25],[105.25,96.25],[97.125,97.125]]],["en haut",[264,288,264,240,120,240,120,288],[[169.125,169.125],[168.25,156.25],[155.375,155.375].map(h=>h+.25*(3.5-MUR)),[156.25,168.25],[169.125,169.125]]]])for(const rive of[16,0]){
  const bas=nom!=="en haut",c=bas?[0,0,...d,384,0,384,288,0,288]:[0,0,384,0,384,288,...d,0,288],o=OPT({sorte:0,pente:.25,rive,cotes:[8,0,0,0],toit:4}),C=[...c,0,0,384,0,384,288,0,288],z=[0,0,0,0,0,0,0,0,0,1,3,1],s=sousToitDe(C,z,[],o,0).slice(bas?0:2,bas?5:7);
  voulus.forEach((v,i)=>{pres(`renfoncement ${nom}, mur ${i}, départ`,s[i][1],v[0],.002);pres(`renfoncement ${nom}, mur ${i}, arrivée`,s[i][2],v[1],.002)});
  const f=recouvrements(maison({contour:C,pignons:z,options:o}).P).filter(t=>genresDe(t)!=="Chevron Sabliere");if(f.length)dire("renfoncement",nom,"rive",rive,f.slice(0,3).map(dit).join("\n    "))}}
console.log(rates?`${rates} écarts`:"réussi : aucun écart");process.exit(rates?1:0)}
