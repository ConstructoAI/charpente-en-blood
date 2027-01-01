// Des maisons au hasard dont les étages n'ont pas le contour du rez-de-chaussée : reculs, garages, ailes basses, anneaux, porte-à-faux,
// bâtiments existants, sous-sols partiels.  node essais/moteur/niveaux.mjs [nombre] [première]
// Pour chacune : aucune pièce n'en traverse une autre, hors des entailles admises ; chaque étage repose sur quelque chose ; chaque toit
// bas couvre sa région une seule fois ; les surfaces de c_enveloppe sont celles des contours et la somme des pièces ; hors d'un sous-sol
// partiel, le rez-de-chaussée est sur dalle.
import {M,OPT,MUR,maison,conflits,baiesDe,reunir,dans} from "./etages.mjs";import {pathToFileURL} from "node:url";const{x,mettre,F,U,al}=M;
export const rect=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
// Les coins sans ceux qui n'en sont pas : points confondus, côtés alignés.
const net=q=>{let p=[];for(let i=0;i<q.length;i+=2)p.push([q[i],q[i+1]]);for(let change=true;change;){change=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(Math.hypot(b[0]-c[0],b[1]-c[1])<.01||Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))<.01){p.splice(i,1);change=true;break}}}return p.flat()};
const SORTES=["reculs","garage","aile retirée","anneau","U","porte-à-faux","pan coupé","avancée","bandes étroites"];
// Une maison : le contour du rez-de-chaussée, puis ceux des étages.
export function auHasard(k){const H=hasard(k*7919+13),d=()=>[12,24,36,48,72,96,30.5,17.25][H(8)],a=24*(13+H(8)),b=24*(13+H(6)),sorte=H(9);let bas,haut;
 if(sorte===0){const r=[0,0,0,0].map(()=>H(2)?d():0);bas=rect(0,0,a,b);haut=rect(r[0],r[1],a-r[2],b-r[3])}
 else if(sorte===1){const e=24*(5+H(5)),f=24*(5+H(5)),y=[0,-d(),d(),b-f,b-f+d()][H(5)],y0=Math.min(y,b-48),y1=Math.max(y0+f,y0+96);haut=rect(0,0,a,b);bas=net([0,0,a,0,a,y0,a+e,y0,a+e,y1,a,y1,a,b,0,b])}
 else if(sorte===2){const p=24*(4+H(4)),q=24*(4+H(4));bas=[0,0,a,0,a,b-q,a-p,b-q,a-p,b,0,b];haut=H(2)?rect(0,0,a-p,b):rect(0,0,a,b-q)}
 else if(sorte===3){bas=rect(0,0,a+96,b+96);haut=rect(d(),d(),a+96-d(),b+96-d())}
 else if(sorte===4){const p=24*(4+H(3)),q=24*(4+H(3));bas=[0,0,a+96,0,a+96,b,a+96-p,b,a+96-p,b-q,p,b-q,p,b,0,b];haut=rect(0,H(2)?d():0,a+96,b-q)}
 else if(sorte===5){const e=12+12*H(3);bas=rect(0,0,a,b);haut=rect(H(2)?d():0,0,a,b+e)}
 else if(sorte===6){const p=24*(4+H(3)),q=24*(4+H(3)),e=d();bas=[0,0,a,0,a,b-q,a-p,b,0,b];haut=H(2)?rect(0,0,a-p,b-q):[e,0,a,0,a,b-q,a-p,b,e,b]}
 else if(sorte===7){const c=24*(4+H(4)),g=24*(2+H(4)),w=24*(6+H(3));bas=[0,c,g,c,g,0,g+w,0,g+w,c,a+120,c,a+120,c+b,0,c+b];haut=rect(0,c,a+120,c+b)}
 else{bas=rect(0,0,a,b);haut=rect(H(2)?3:0,H(2)?5.5:0,a,b-(H(2)?4:d()))}
 const niveaux=[bas,haut];if(H(3)===0){const xs=haut.filter((_,i)=>i%2===0),ys=haut.filter((_,i)=>i%2),q=haut.length===8?rect(Math.min(...xs)+(H(2)?d():0),Math.min(...ys)+(H(2)?d():0),Math.max(...xs)-(H(2)?d():0),Math.max(...ys)):haut;niveaux.push(q[2]-q[0]<72||q[5]-q[1]<72?haut:q)}
 const o={niveaux:niveaux.length,sorte:H(3),etages:1+H(2),ss:H(3)===0?1:0,pente:(3+H(10))/12,basse:H(2)?0:(2+H(5))/12,egout:4*H(9),rive:4*H(7),entraxe:[12,16,24][H(3)],prof:[9.5,11.875,14][H(3)],s0:H(2),s1:H(2),s2:H(2),poteau:H(2)?104.625:92.625,p1:92.625};
 // Un sous-sol sur deux, là où l'étage ne dépasse pas, n'est que sous l'étage, ou sous une partie de celui-ci.
 const K=hasard(k*6007+3);if(o.ss&&sorte!==5&&K(2)){const d=()=>K(3)?0:12*(1+K(6)),xs=haut.filter((_,i)=>i%2===0),ys=haut.filter((_,i)=>i%2);const[a0,b0,a1,b1]=[Math.min(...xs)+d(),Math.min(...ys)+d(),Math.max(...xs)-d(),Math.max(...ys)-d()],e=[0,0,3,5,12][K(5)],m=a0+48+12*K(4);
  niveaux[3]=haut.length!==8?haut:e&&a1-m>=36?[a0,b0,m,b0,m,b0+e,a1,b0+e,a1,b1,a0,b1]:rect(a0,b0,a1,b1)}
 // Une maison sur quatre s'adosse à un bâtiment : un côté du rez-de-chaussée, ses voisins s'ils forment un angle rentrant, et les côtés
 // de l'étage qui le longent sur toute leur longueur.
 const existants=[];if(H(4)===0){const n=bas.length/2,i=H(n),B=cotesDe(bas),pris=new Set([i]),tourne=j=>{const a=B[j],b=B[(j+1)%n];return a.u[0]*b.u[1]-a.u[1]*b.u[0]};
  for(let j=i;tourne(j)<0;j=(j+1)%n)pris.add((j+1)%n);for(let j=i;tourne((j+n-1)%n)<0;j=(j+n-1)%n)pris.add((j+n-1)%n);existants.push(...pris);
  let t=0;niveaux.forEach((c,v)=>{if(v)cotesDe(c).forEach((q,j)=>{if([...pris].reduce((s,p)=>s+Math.max(0,commun(q,B[p])),0)>q.l-1)existants.push(t+j)});t+=c.length/2})}
 return{k,sorte:SORTES[sorte],niveaux,o,existants,H}}
const cote=(c,i)=>{const n=c.length/2,j=(i+1)%n,X=c[i*2],Y=c[i*2+1],dx=c[j*2]-X,dy=c[j*2+1]-Y,l=Math.hypot(dx,dy);return{x:X,y:Y,u:[dx/l,dy/l],l}};
const cotesDe=c=>Array.from({length:c.length/2},(_,i)=>cote(c,i));
const place=(a,X,Y)=>[(X-a.x)*a.u[0]+(Y-a.y)*a.u[1],-(X-a.x)*a.u[1]+(Y-a.y)*a.u[0]];
// Longueur commune de deux côtés de même direction, sur la même ligne.
const commun=(a,b)=>{if(a.u[0]*b.u[0]+a.u[1]*b.u[1]<.9999)return 0;const[s,t]=place(a,b.x,b.y);return Math.abs(t)>.05?0:Math.min(a.l,s+b.l)-Math.max(0,s)};
const aire=c=>{let r=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;r+=c[i*2]*c[j*2+1]-c[j*2]*c[i*2+1]}return r/2};
const dedans=(c,X,Y)=>{let r=false;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,y1=c[i*2+1],y2=c[j*2+1];if((y1>Y)!==(y2>Y)&&X<c[i*2]+(Y-y1)/(y2-y1)*(c[j*2]-c[i*2]))r=!r}return r};
const auBord=(c,X,Y)=>Math.min(...cotesDe(c).map(q=>{const s=Math.min(Math.max((X-q.x)*q.u[0]+(Y-q.y)*q.u[1],0),q.l);return Math.hypot(X-q.x-q.u[0]*s,Y-q.y-q.u[1]*s)}));
// Aire de A hors de B, par bandes horizontales.
const horsDe=(A,B)=>{const ys=[...A,...B].filter((_,i)=>i%2).sort((p,q)=>p-q);let r=0;const bande=(c,y)=>{const l=[];const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,y1=c[i*2+1],y2=c[j*2+1];if((y1>y)!==(y2>y))l.push(c[i*2]+(y-y1)/(y2-y1)*(c[j*2]-c[i*2]))}return l.sort((p,q)=>p-q)};
 for(let k=1;k<ys.length;k++){const h=ys[k]-ys[k-1];if(h<.001)continue;const m=8;for(let t=0;t<m;t++){const y=ys[k-1]+h*(t+.5)/m,a=bande(A,y),b=bande(B,y);for(let i=0;i<a.length;i+=2){let s=a[i+1]-a[i];for(let j=0;j<b.length;j+=2)s-=Math.max(0,Math.min(a[i+1],b[j+1])-Math.max(a[i],b[j]));r+=s*h/m}}}return r};
// Étendue d'un solide sur la verticale d'un point.
const verticale=(q,X,Y)=>{let a=-1e9,b=1e9;for(let i=0;i<8;i++){if(q.d[i]>9e5)continue;const[n0,n1,n2]=q.n[i],r=q.d[i]-n0*X-n1*Y;if(Math.abs(n2)<1e-6){if(r<0)return null}else if(n2>0)b=Math.min(b,r/n2);else a=Math.max(a,r/n2)}return b-a>.05?[a,b]:null};
const so=al(40000),sd=al(160000);
export function toitsDe(contour,pignons,options){const n=x.c_toits(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),so,8000),v=F(so,8000),r=[];let i=0;for(let k=0;k<n;k++){const m=v[i+1],t={niveau:v[i],cotes:[]};i+=4;for(let j=0;j<m;j++,i+=4)t.cotes.push({x:v[i],y:v[i+1],de:v[i+2],sorte:v[i+3]});t.contour=t.cotes.flatMap(q=>[q.x,q.y]);r.push(t)}return r}
export function enveloppeDe(contour,pignons,baies,options){const n=x.c_enveloppe(...mettre(0,contour),...mettre(1,pignons,true),...mettre(2,baies),...mettre(4,options),so,600),v=[...F(so,600)];return{niveaux:[0,1,2,3].map(k=>v.slice(k*10,k*10+10)),toits:Array.from({length:n},(_,i)=>v.slice(40+i*12,52+i*12))}}
// Les fermes de la maison, vingt nombres chacune : voir MOTEUR.md.
export function dispositionDe(contour,pignons,options){const n=x.c_disposition(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),sd,40000),v=F(sd,n*20);return Array.from({length:n},(_,i)=>[...v.slice(i*20,i*20+20)])}
export function fermesDe(contour,pignons,options){const n=x.c_fermes(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),so,10000),v=F(so,n*7);return Array.from({length:n},(_,i)=>[...v.slice(i*7,i*7+7)])}
// Bâtit une maison décrite par les contours de ses niveaux, avec les ouvertures d'usage de chacun.
export function batir(c,pignons){const r=reunir(c.niveaux,c.toit),options=OPT({...c.o,cotes:r.cotes,toit:r.toit}),m0=maison({contour:r.contour,existants:c.existants??[],pignons,options});let d=0;const baies=[];c.niveaux.forEach((n,k)=>{if(!n)return;const f=n.length/2,g=[...m0.pignons.slice(d,d+f)];
  // Sous la dalle voisine, un mur de sous-sol est enterré : pas de fenêtre.
  if(k===3)cotesDe(n).forEach((q,i)=>{if(cotesDe(c.niveaux[0]).reduce((s,p)=>s+Math.max(0,commun(q,p)),0)<q.l-1)g[i]=2});baies.push(...baiesDe(n,g,options,k));d+=f});
 return{...maison({contour:r.contour,pignons:m0.pignons,baies,options}),contour:r.contour,options,baies}}

// Entailles et croisements que le moteur a toujours admis : un chevron sur sa sablière (et un peu plus bas à forte pente), une poutre logée
// dans la fondation ou au ras de sa lisse, deux fermes en croix, l'échelle d'un pignon au bout d'un faîte de moins de 24 po, le pied de la lampe de chantier.
export const ADMIS=new Set(["Chevron Sabliere","Aretier Sabliere","Noue Sabliere","Aretier Poteau","Noue Poteau","Aretier PanneauMur","Noue PanneauMur","Aretier Ferme","Chevron Ferme","Chevron Faitiere","Chevron Chevron","Faitiere Faitiere","Ferme Ferme","Fondation Poutre","Colonne Fondation","Chevron Poteau","Chevron Linteau","Aretier Traverse","PanneauToit Traverse","Colonne Pied","Assise Poutre"]);
const MONTE=new Set(["PanneauMur","PetitPoteau"]),TOIT=new Set(["Ferme","Chevron","Aretier","Noue","Faitiere","PanneauToit","Traverse","Bordure"]);
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
 const N=+process.argv[2]||400,de=+process.argv[3]||0;let cas=0,rates=0,hauts=0,pieces=0,toits=0,partiels=0;const ecarts={panneaux:0,murs:0},par={};
 for(let k=de;k<de+N&&rates<8;k++){const c=auHasard(k),H=c.H,dire=(...t)=>{rates++;console.log("maison",k,c.sorte+(c.existants.length?" adossée":""),...t)};
  // Une fois sur trois, des pignons au hasard plutôt que ceux d'usage.
  let pig;if(H(3)===0){const n=reunir(c.niveaux).contour.length/2;pig=Array.from({length:n},(_,i)=>c.existants.includes(i)?2:H(3)===0?1:0)}
  const m=batir(c,pig),o=m.options,r=reunir(c.niveaux),T=toitsDe(r.contour,m.pignons,o),E=enveloppeDe(r.contour,m.pignons,m.baies,o);cas++;pieces+=m.n;toits+=T.length;
  const cotes=k=>m.infos[6+6*k],zt=k=>1.5+(k===0?c.o.poteau:c.o.p1)+3,prof=c.o.prof+.71875,nv=c.o.niveaux,existe=(v,i)=>{let d=0;for(let j=0;j<v;j++)d+=(c.niveaux[j]?.length??0)/2;return m.pignons[d+i]===2};
  if(m.P.some(q=>[...q.bas,...q.haut,q.longueur,q.surface].some(v=>!isFinite(v)))){dire("pièce sans dimensions");continue}
  if(T.length!==E.toits.length||T.at(-1).niveau!==nv-1){dire("toits",T.length,E.toits.length);continue}
  // À quel toit une pièce appartient : le plus haut dont elle surplombe le contour.
  const large=(t,q)=>{const X=(q.bas[0]+q.haut[0])/2,Y=(q.bas[1]+q.haut[1])/2;return dedans(t.contour,X,Y)||auBord(t.contour,X,Y)<c.o.egout+c.o.rive+6};
  const pente=i=>i<T.length-1&&c.o.basse?c.o.basse:c.o.pente,zToit=i=>cotes(T[i].niveau)+zt(T[i].niveau);
  const duToit=q=>{for(let i=T.length-1;i>=0;i--)if(large(T[i],q)&&(q.bas[2]+q.haut[2])/2>zToit(i)-(c.o.egout+4)*pente(i)-10)return i;return -1};
  const cime=T.map((t,i)=>zToit(i));for(const q of m.P)if(TOIT.has(q.genre)){const i=duToit(q);if(i>=0)cime[i]=Math.max(cime[i],q.haut[2])}
  // Le triangle qui ferme un toit bas porte le numéro de son mur.
  for(const q of m.P)if(q.genre==="PanneauMur"&&q.mur<1024&&q.mur>>8<nv-1)T.forEach((t,i)=>{if(t.niveau===q.mur>>8)cime[i]=Math.max(cime[i],q.haut[2])});
  // Un toit bas qui dépasse le mur de l'étage rencontre le toit du haut : la page le signale, on ne juge pas ses croisements.
  const haut=T.some((t,i)=>i<T.length-1&&cime[i]>cotes(t.niveau+1)+zt(t.niveau+1)-(Math.max(c.o.egout,c.o.rive)+8)*c.o.pente-10);if(haut)hauts++;
  const niveauDe=q=>q.mur<1024?q.mur>>8:q.mur>=0xffff0000&&q.mur<0xffff0300?q.mur&255:-1;
  // Dans un décroché du sous-sol plus court que son épaisseur, le béton se coule d'un seul tenant et les lisses d'assise se touchent.
  const cran=c.niveaux[3]&&cotesDe(c.niveaux[3]).some(q=>q.l<8),duSol=q=>q.genre==="Fondation"?q.mur>>8===3:q.genre==="Assise"&&q.mur===0xffff0000;
  const fautes=[];for(const[t,p]of conflits(m.P,m.P,4,.04)){const[q,s]=p.paire,g=[q.genre,s.genre].sort().join(" ");par[g]=(par[g]??0)+1;
   if(cran&&q.genre===s.genre&&duSol(q)&&duSol(s))continue;
   const a=TOIT.has(q.genre)?duToit(q):-1,b=TOIT.has(s.genre)?duToit(s):-1,memes=a>=0&&b>=0?a===b:a>=0?niveauDe(s)===T[a].niveau:b>=0?niveauDe(q)===T[b].niveau:true;
   if(!(ADMIS.has(g)&&(memes||haut))&&!(haut&&(a>=0||MONTE.has(q.genre))&&(b>=0||MONTE.has(s.genre))))fautes.push(t+" @"+p.join())}
  if(fautes.length){dire("conflits",fautes.length,fautes.slice(0,3).join("\n     "));continue}
  // Les niveaux : pourtours, aires, ouvertures, porte-à-faux.
  let bon=true;const pres=(nom,a,b,tol)=>{if(Math.abs(a-b)>tol&&bon){bon=false;dire(nom,a.toFixed(3),"au lieu de",b.toFixed(3))}};
  c.niveaux.forEach((n,v)=>{const e=E.niveaux[v],q=cotesDe(n),neuf=q.filter((_,i)=>!existe(v,i));pres(`pourtour du niveau ${v}`,e[0],q.reduce((s,t)=>s+t.l,0)/12,.01);pres(`murs à bâtir du niveau ${v}`,e[8],neuf.reduce((s,t)=>s+t.l,0)/12,.01);pres(`aire du niveau ${v}`,e[2],aire(n)/144,.02);
   if(v===3)return;
   if(v){const trop=horsDe(n,c.niveaux[v-1])/144;pres(`porte-à-faux du niveau ${v}`,e[7],trop,.02+e[0]*.5*(trop<e[0]*.5?1:0))}
   let vides=0;for(let i=0;i<m.baies.length;i+=5)if(m.baies[i]>>8===v)vides+=(m.baies[i+2]-m.baies[i+1])*(84.875-m.baies[i+3])/144;pres(`ouvertures du niveau ${v}`,e[4],vides,.01);
   // Ce que les toits bas couvrent, et ce que l'étage couvre : tout le niveau, à une bande étroite près.
   if(v<nv-1){const nu=T.filter(t=>t.niveau===v).reduce((s,t)=>s+aire(t.contour),0)/144,voulu=horsDe(n,c.niveaux[v+1])/144;if(nu>voulu+e[0]*.5+.02||nu<voulu-e[0]*.5-.02)pres(`régions du niveau ${v}`,nu,voulu,0)}});
  // Le rez-de-chaussée : des poutrelles au-dessus du sous-sol, une dalle ailleurs.
  const sol=g=>m.P.reduce((s,q)=>s+(q.genre===g&&q.mur===0xffff0000?q.surface:0),0)/144,ss=c.niveaux[3];
  if(ss){partiels++;const d=sol("Dalle"),e=sol("SousPlancher"),voulue=horsDe(c.niveaux[0],ss)/144,reste=aire(c.niveaux[0])/144-d;
   // À moins de 6 po d'un mur, le plancher va jusqu'à lui.
   if(d>voulue+.05||d<voulue-E.niveaux[3][0]*.5-.05)pres("dalle du rez-de-chaussée",d,voulue,0);if(e>reste*1.001||e<reste*.975)pres("sous-plancher du rez-de-chaussée",e,reste,0)}
  if(!bon)continue;
  // Chaque toit couvre sa région une fois, et ses panneaux font la surface annoncée.
  const P=m.P.filter(q=>q.genre==="PanneauToit"),L=T.map(()=>[]);for(const q of P){const i=duToit(q);if(i>=0)L[i].push(q)}
  T.forEach((t,i)=>{const xs=t.cotes.map(q=>q.x),ys=t.cotes.map(q=>q.y);let vus=0,nus=0,doubles=0;for(let j=0;j<4000&&vus<(nus?400:60);j++){const X=Math.min(...xs)+(Math.max(...xs)-Math.min(...xs))*(H(10000)+.5)/1e4,Y=Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*(H(10000)+.5)/1e4;if(!dedans(t.contour,X,Y)||auBord(t.contour,X,Y)<1)continue;vus++;
    const feuilles=(X,Y)=>(haut?P:L[i]).filter(q=>X>q.bas[0]-.1&&X<q.haut[0]+.1&&Y>q.bas[1]-.1&&Y<q.haut[1]+.1&&verticale(q,X,Y)).length,n=feuilles(X,Y);if(!n)nus++;
    // Le long d'un arêtier, deux feuilles se touchent sur l'épaisseur de leur coupe : ce n'est pas un doublon.
    if(n>1&&[[.5,0],[-.5,0],[0,.5],[0,-.5]].every(([u,v])=>feuilles(X+u,Y+v)>1))doubles++}
   if(nus>vus*.025||doubles&&!haut){if(bon)dire("toit",i,"sur",vus,"points :",nus,"à nu,",doubles,"couverts deux fois");bon=false}
   if(!haut){const s=L[i].reduce((s,q)=>s+q.surface,0)/144,e=E.toits[i][1],f=Math.abs(s-e)/e;ecarts.panneaux=Math.max(ecarts.panneaux,f);if(f>.04&&Math.abs(s-e)>12)pres(`panneaux du toit ${i}`,s,e,0)}});
  if(!bon)continue;
  // Les fermes comptées sont celles qui sont posées, et leurs bouts tombent sur le contour de leur toit.
  const FE=fermesDe(r.contour,m.pignons,o),DI=dispositionDe(r.contour,m.pignons,o),posees=new Set(m.P.filter(q=>q.genre==="Ferme").map(q=>q.rang)).size;if(DI.length!==posees)dire("fermes",DI.length,"posées",posees);
  if(FE.length!==DI.filter(f=>f[1]<2).length)dire("fermes ordinaires",FE.length,"sur",DI.length);
  for(const f of FE){const t=T[f[2]];if(Math.abs(Math.hypot(f[5]-f[3],f[6]-f[4])-f[0])>.05||auBord(t.contour,f[3],f[4])>1||auBord(t.contour,f[5],f[6])>1){dire("ferme hors de son toit",f.map(v=>+v.toFixed(2)).join());break}}
  // Sous chaque mur d'étage : un mur, une poutre ou un bâtiment existant, sauf au-delà du niveau du dessous.
  for(let v=1;v<nv;v++){const dessus=cotes(v)-prof,A=m.P.filter(q=>q.haut[2]>dessus-.2&&q.haut[2]<dessus+.2&&(q.genre==="Sabliere"&&q.mur>>8===v-1||q.genre==="Poutre"&&q.mur===0xffff0000+v));let vides=0,vus=0,ou;
   cotesDe(c.niveaux[v]).forEach((q,i)=>{if(existe(v,i))return;for(let s=9;s<q.l-9;s+=12){const X=q.x+q.u[0]*s-q.u[1]*MUR/2,Y=q.y+q.u[1]*s+q.u[0]*MUR/2;if(!dedans(c.niveaux[v-1],X,Y))continue;if(cotesDe(c.niveaux[v-1]).some((t,j)=>existe(v-1,j)&&auBord([t.x,t.y,t.x+t.u[0]*t.l,t.y+t.u[1]*t.l],X,Y)<9))continue;vus++;
     if(!A.some(t=>X>t.bas[0]-6&&X<t.haut[0]+6&&Y>t.bas[1]-6&&Y<t.haut[1]+6)){vides++;ou=[X,Y]}}});if(vides){dire("mur de l'étage",v,"sans appui :",vides,"points sur",vus,ou.map(t=>t.toFixed(1)).join());break}}
 }
 console.log("maisons",cas,"pièces",pieces,"toits",toits,"sous-sols partiels",partiels,"ratées",rates,"toits bas plus hauts que le mur de l'étage",hauts,"plus grand écart des panneaux",(ecarts.panneaux*100).toFixed(1)+" %");if(process.env.DETAIL)console.log(par);
 if(rates)process.exit(1)}
