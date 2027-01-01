// Les murs qui ont leur propre hauteur : en angle, en pointe, demi-murs, murs plus hauts.  node essais/moteur/hauteurs.mjs [nombre] [première]
// D'abord la preuve que rien ne change sans hauteur propre, puis des maisons au hasard dont chaque mur a la sienne, puis des cas calculés à la main.
import {M,OPT,ESC,GENRES,maison,conflits,baiesDe,dans} from "./etages.mjs";import {auHasard,rect,batir,toitsDe,enveloppeDe,fermesDe,dispositionDe} from "./niveaux.mjs";import {pathToFileURL} from "node:url";const{x,mettre,F,U,al,sortie}=M;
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

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
const N=+process.argv[2]||300,DE=+process.argv[3]||0;let rates=0;const dire=(...t)=>{rates++;console.log("ÉCART",...t)},pres=(nom,a,b,tol=.01)=>{if(!(Math.abs(a-b)<=tol))dire(nom,a,"au lieu de",b)};

// ── Sans hauteur propre, rien ne change ──
// Chaque nombre rendu par le module, pour une maison et ses options.
const mots=M.T[0]/4;
function empreinte(c,m,options,baies){const r=maison({contour:m.contour,pignons:m.pignons,baies,cloisons:c.cloisons,escaliers:c.escaliers,options}),n=r.n,R=[[...U(M.pp,n*mots)],[...U(x?M.pp:0,0)],r.infos,Object.values(metreDe(n,0,0xffffffff)).flatMap(Object.values),[4,6,8,10,12].flatMap(w=>[0,1,2,3,4].flatMap(p=>achatDe(n,w,p,0,0xffffffff))),poteauxDe(n,0,0xffffffff).flat()];
 const E=enveloppeDe(m.contour,m.pignons,baies,options);R.push(E.niveaux.flat(),E.toits.flat(),toitsDe(m.contour,m.pignons,options).flatMap(t=>t.cotes.flatMap(Object.values)),fermesDe(m.contour,m.pignons,options).flat(),dispositionDe(m.contour,m.pignons,options).flat());return R}
let maisons=0,pieces=0;
for(let k=DE;k<DE+Math.ceil(N/3)&&rates<5;k++){const c=auHasard(k),H=c.H,m=batir(c),xs=c.niveaux[1].filter((_,i)=>i%2===0),ys=c.niveaux[1].filter((_,i)=>i%2),[x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],ym=(y0+y1)/2;
 c.cloisons=H(2)?[x0+5.5,ym,x1-5.5,ym,5.5,1,0,(x0+x1)/2,y0+5.5,(x0+x1)/2,ym-2.75,3.5,0,0]:[];c.escaliers=H(3)===0?ESC({niv:0,x:x0+40,y:y0+40}):[];maisons++;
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
 const xm=a/2-12,ci=H(3)?[xm,(c[1]===0?0:q)+5.5,xm,(c[1]===0?0:q)+b*.5,H(2)?3.5:5.5,H(2),0,5.5,(c[1]===0?0:q)+60,xm-(H(2)?1.75:2.75),(c[1]===0?0:q)+60,3.5,0,0]:[];if(ci.length)ci[9]=xm-ci[4]/2;
 const long=i=>i<n?L_(c,i):Math.hypot(ci[(i-n)*7+2]-ci[(i-n)*7],ci[(i-n)*7+3]-ci[(i-n)*7+1]),nt=n+ci.length/7,h=()=>30+H(140)+[0,.25,.625][H(3)],P={};
 for(let i=0;i<nt;i++){const L=long(i);if(!H(4))continue;const h0=h(),h1=H(2)?h0:h(),v=H(2)?[i,h0,h1,0,0]:[i,h0,h1,14+(L-28)*H(1000)/999,h()];if(tient(v,L))P[i]=v}
 const B=baiesDe(c,z,o,0);for(let i=0;i<B.length;i+=5)if(H(3)===0)B[i+4]=70+H(70);
 const opt=avec(o,Object.values(P)),m=maison({contour:c,pignons:z,baies:B,cloisons:ci,options:opt}),ou=`maison ${k}, ${c.join()}, ${Object.values(P).map(v=>v.map(t=>+t.toFixed(3)).join("/")).join(" ")}`;cas++;
 if(m.P.some(q=>[...q.bas,...q.haut,...q.fil,q.longueur,q.surface,q.z0,q.z1].some(v=>!isFinite(v)))){dire("nombre impossible :",ou);continue}
 if(m.P.some(q=>q.haut.some((v,j)=>v-q.bas[j]<.02))){dire("pièce sans épaisseur :",ou);continue}
 // Aucune pièce d'un mur n'en traverse une autre, ni celles d'un autre mur. Les triangles de pignon sont hors élévation : s0 y est négatif.
 const murs=m.P.filter(q=>q.mur<256&&q.etape<28||q.genre==="PanneauMur"&&q.s0>-.9),f=conflits(murs,murs,5,.03);if(f.length){dire("conflits :",ou,"\n   ",f.slice(0,3).map(t=>t[0]).join("\n    "));continue}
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
  if(!dedans){const A=m.P.filter(q=>q.genre==="PanneauMur"&&q.mur===i&&q.s0>-.9).reduce((s,q)=>s+q.surface,0),pied=o[3]?-(o[4]+.71875+1.5):0;let vides=0;for(let j=0;j<B.length;j+=5)if(B[j]===i){const l=trous.find(t=>t.s0<B[j+1]&&t.s1>B[j+2]);if(l)vides+=(B[j+2]-B[j+1])*(l.g[0]-B[j+3])}
   const plein=(pr?aireDe(pr,L):L*niveau)-pied*L-vides,cime=pr?Math.max(...pr.filter((v,j)=>j!==3)):niveau;if(droit&&(pr||!o[7])&&(A>plein+cime*1.2+14*pied*-1||A<plein-(L/48+4)*.25*(cime-pied)-L*(pr?.35:4)))faux("mur",i,"panneaux",A,"pour",plein)}
  if(plat&&pr&&!dedans&&L>60){const attendu=pr[1]-4.5,a=P_.filter(q=>Math.abs(q.long-attendu)>.01);if(a.length)faux("mur",i,"poteau de",a[0].long,"au lieu de",attendu)}}
 // Les poteaux à part sont exactement ceux qui n'ont pas la longueur du niveau ; l'achat les couvre.
 const A=poteauxDe(m.n,0,256),autres=m.P.filter(q=>q.genre==="Poteau"&&Math.abs(q.longueur-o[0])>.01);if(A.reduce((s,v)=>s+v[2],0)!==autres.length||A.some((v,j)=>j&&v[1]>A[j-1][1]))faux("poteaux à part",A.length);
 const pieds=[4,6].reduce((s,w)=>s+achatDe(m.n,w,4,0,256).reduce((t,v,j)=>t+v*(j<5?8+2*j:1e3),0),0)*12;if(pieds<autres.reduce((s,q)=>s+q.longueur,0)-.1)faux("achat des poteaux",pieds)}
console.log("hauteurs au hasard :",cas,"maisons,",profils,"murs à hauteur propre,",poteaux,"poteaux");

// ── Des cas calculés à la main ──
const R0=rect(0,0,240,288),sol=OPT({sorte:0,rive:0});
{// Un mur de 20 pi qui monte de 8 pi à 12 pi : pente de 0,2, donc 1,0198 po en pente par pouce, et 3,0594 po de sablières à la verticale.
 const m=maison({contour:R0,pignons:[0,0,0,0],options:avec(sol,[[0,96,144,0,0],[1,144,144,0,0],[2,144,96,0,0],[3,96,96,0,0]])}),e=elevation(m.n,0),c=e.filter(q=>q.genre==="Poteau"&&q.creux<.01&&q.s0>2&&q.s1<238);
 pres("poteaux courants",c.length,14,0);c.forEach((q,i)=>pres(`poteau ${i+1}`,q.long,94.7906+3.2*i,.002));pres("premier poteau",e.find(q=>q.genre==="Poteau"&&q.s0===0).long,91.7406,.002);pres("dernier poteau",e.find(q=>q.genre==="Poteau"&&q.s1===240).long,139.4406,.002);
 pres("sablières",e.filter(q=>q.genre==="Sabliere").reduce((s,q)=>s+q.long,0),2*244.7529+4*.3,.01);
 const A=m.P.filter(q=>q.genre==="PanneauMur"&&q.mur===0).reduce((s,q)=>s+q.surface,0)/144;if(A>200.2||A<198.5)dire("aire du mur en angle",A,"au lieu de 200 pi², moins les joints");
 // Les murs de niveau de 8 pi et de 12 pi butent contre lui : 288 - 11 = 277 po de sablière, sans croisement.
 for(const[i,h]of[[3,96],[1,144]])for(const q of elevation(m.n,i).filter(q=>q.genre==="Sabliere"))if(q.s0<5.49||q.s1>282.51||q.g[1]>h+.001)dire("croisement au mur",i,q.s0,q.s1);
 const t=poteauxDe(m.n,0,1);pres("poteaux à part du mur en angle",t.reduce((s,v)=>s+v[2],0),18,0);pres("le plus long",t[0][1],139.4375,.001)}
{// Un demi-mur intérieur de 42 po, sur 10 pi : neuf poteaux de 37 1/2 po, ses deux sablières de 39 à 42 po.
 const m=maison({contour:R0,pignons:[0,0,0,0],cloisons:[60,144,180,144,3.5,0,0],options:avec(sol,[[4,42,42,0,0]])}),e=elevation(m.n,4),c=e.filter(q=>q.genre==="Poteau");pres("demi-mur, poteaux",c.length,9,0);c.forEach(q=>pres("demi-mur, longueur",q.long,37.5,.001));
 pres("demi-mur, dessus",Math.max(...e.map(q=>q.g[1])),42,.001);pres("demi-mur, sablière",e.filter(q=>q.genre==="Sabliere").reduce((s,q)=>s+q.long,0),240,.01);
 // Neuf poteaux de 37 1/2 po : cinq par 2 × 4 de 16 pi (187,5 po et quatre traits de scie), les quatre derniers dans un 14 pi.
 const a=achatDe(m.n,4,4,0,256);if(a.join()!=="0,0,0,1,1,0")dire("demi-mur, achat",a.join());if(poteauxDe(m.n,0,256).flat().join()!=="4,37.5,9")dire("demi-mur, poteaux à part",poteauxDe(m.n,0,256).join())}
{// Un garage de 24 × 24 pi dont le mur de façade a 10 pi et les autres la hauteur du niveau : il passe devant ses voisins, qui butent contre lui.
 const c=rect(0,0,288,288),m=maison({contour:c,pignons:[0,0,0,0],baies:[0,36,252,0,0],options:avec(OPT({sorte:0,rive:0}),[[0,120,120,0,0]])}),e=elevation(m.n,0);
 pres("garage, poteau",e.find(q=>q.genre==="Poteau").long,115.5,.001);const l=e.find(q=>q.genre==="Chevetre");pres("garage, dessous du linteau",l.g[0],84.875,.001);pres("garage, petits poteaux",e.find(q=>q.genre==="PetitPoteau").long,117-84.875-9.25,.001);
 for(const q of e.filter(q=>q.genre==="Sabliere"))if(q.s0<-.01||q.s1>288.01)dire("garage, sablière",q.s0,q.s1);for(const q of elevation(m.n,1).filter(q=>q.genre==="Sabliere"))if(q.s0<5.49)dire("garage, sablière voisine",q.s0);
 // À l'autre bout, les deux murs ont la hauteur du niveau : le croisement reste.
 if(!elevation(m.n,1).some(q=>q.genre==="Sabliere"&&q.s1>287.9))dire("garage : le croisement du fond manque")}
{// Une pointe entre deux poteaux courants, puis sur l'un d'eux : toujours deux poteaux dos à dos, et l'entraxe tient.
 for(const s of[120,126,128,127.2,136.4]){const m=maison({contour:R0,pignons:[0,0,0,0],options:avec(sol,[[0,97.125,97.125,s,150]])}),P=elevation(m.n,0).filter(q=>q.genre==="Poteau"&&q.creux<.01);if(!P.some(q=>Math.abs(q.s1-s)<.001)||!P.some(q=>Math.abs(q.s0-s)<.001))dire("pointe à",s,"sans poteau double");
  const a=P.map(q=>q.milieu).sort((u,v)=>u-v);for(let i=1;i<a.length;i++)if(a[i]-a[i-1]>16.01)dire("pointe à",s,"entraxe",a[i]-a[i-1])}}
console.log(rates?`${rates} écarts`:"réussi : aucun écart");process.exit(rates?1:0)}
