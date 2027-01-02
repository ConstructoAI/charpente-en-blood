// Les lucarnes posées sur le toit, à pignon et à un seul versant.  node essais/moteur/lucarnes.mjs [nombre de maisons] [première]
// D'abord deux lucarnes dont chaque longueur est refaite à la main, sur un toit à deux versants et sur un toit à quatre versants, où les quatre côtés
// donnent les mêmes pièces. Puis des lucarnes au hasard, une à trois par maison, sur des maisons de toutes formes, toits bas et étages en retrait compris :
// rien ne passe sous le revêtement du toit, aucune pièce n'en traverse une autre, ni de la lucarne ni de la maison ; chacune en touche une autre, jusqu'au
// toit ; les joues et le petit toit sont symétriques ; l'emprise tient sur un seul pan, à 6 po de ses bords, et une lucarne refusée n'y tient pas ; les
// mesures de c_lucarnes, c_bois et c_achat_bois sont celles des pièces ; la maison reste la même à l'octet près. Enfin des nombres absurdes.
import {M,OPT,maison,finition,sommets} from "./etages.mjs";import {recouvrements} from "./hauteurs.mjs";import {rect,toitsDe,auHasard,batir} from "./niveaux.mjs";import {hasard,maisonAuHasard,contoursDe,TER} from "./terrasse.mjs";import {pathToFileURL} from "node:url";
import {avecGarage} from "./avec-garage.mjs";import {deuxPentes} from "./pentes.mjs";import {grenier} from "./grenier.mjs";import {plafond} from "./ciseaux.mjs";import {PLAT} from "./toit-plat.mjs";
const{x,mettre,F,al}=M,so=al(400000),PREMIER=0xffff0400,PARTIES=4,EP=1.5,racine=(...v)=>Math.sqrt(v.reduce((s,a)=>s+a*a,0)),egal=(a,b,e=.02)=>Math.abs(a-b)<=e;
export const SIGNES={donnees:1,versant:2,seul:4,faite:8,aretier:16,noue:32,rive:64,mur:128,voisine:256,pente:512,terrasse:1024,basse:2048,sansFenetre:4096,toit:8192};
const REEL={4:3.5,6:5.5,8:7.25,10:9.25,12:11.25},PERDUE=1|2|4|512|8192;
// Les seize nombres d'une lucarne, en quatre enregistrements de `options`.
export const LUC=(rang,o={})=>{const d={mur:0,a:120,l:60,r:36,h:48,s:8/12,seul:0,dg:6,fl:30,fh:24,li:6,ch:4,dr:6,e:16,...o},v=[d.mur,d.a,d.l,d.r,d.h,d.s,d.seul,d.dg,d.fl,d.fh,d.li,d.ch,d.dr,d.e,0,0];return[0,1,2,3].flatMap(i=>[524288+16*rang+i,...v.slice(i*4,i*4+4)])};
// Ce que `c_lucarnes` rend, mis en clair.
const NOMS="rang longueur signes batie mur a l r h s seul dg dr S fl fh fg fb linteau chevron faitiere noue lisse e z zSab zFaite plancher joue joueP fond faite noueL egouts rives toit couvert face flanc fenetre pied gradins arriere place0 place1 reste".split(" ");
export function lucarnesDe({contour,pignons,options}){const n=x.c_lucarnes(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),so,90000),v=F(so,n),r=[];for(let i=0;i<n;i+=72){if(v[i+1]!==72)throw new Error("longueur "+v[i+1]);const t=v.slice(i,i+72),deux=(a,k)=>Array.from({length:k},(_,j)=>[t[a+j*2],t[a+j*2+1]]),[g,d,jg,jd,bout,devant]=deux(57,6),q=Object.fromEntries(NOMS.map((k,j)=>[k,t[j]]));
  r.push({...q,contour:deux(47,t[46]),g,d,jg,jd,bout,devant,communs:t[69],empannons:t[70],entraits:t[71],u:q.l?[(d[0]-g[0])/q.l,(d[1]-g[1])/q.l]:[1,0],S:t[13],pente:t[13],refus:Object.keys(SIGNES).filter(k=>t[2]&SIGNES[k])})}return r}
// Un point de la maison, vu de la lucarne : de sa joue gauche vers la droite, vers le faîte, puis au-dessus du toit au droit de sa face.
const local=(t,p)=>{const X=p[0]-t.g[0],Y=p[1]-t.g[1];return[X*t.u[0]+Y*t.u[1],Y*t.u[0]-X*t.u[1],p[2]-t.z]},monde=(t,d,y)=>[t.g[0]+t.u[0]*d-t.u[1]*y,t.g[1]+t.u[1]*d+t.u[0]*y];
const placer=(q,t)=>{const S=sommets(q).map(p=>local(t,p)),b=f=>[0,1,2].map(i=>f(...S.map(p=>p[i]))),lo=b(Math.min),hi=b(Math.max);return{q,g:q.genre.replace("Lucarne",""),part:(q.mur-PREMIER)%PARTIES,S,d0:lo[0],d1:hi[0],y0:lo[1],y1:hi[1],z0:lo[2],z1:hi[2]}};
const faces=q=>q.n.flatMap((n,i)=>q.d[i]<9e5?[[...n,q.d[i]]]:[]),coins=new WeakMap,coinsDe=q=>{let c=coins.get(q);if(!c)coins.set(q,c=sommets(q));return c};
const touche=(a,b,e)=>{for(let k=0;k<3;k++)if(Math.max(a.bas[k],b.bas[k])-Math.min(a.haut[k],b.haut[k])>e)return false;for(const[p,q]of[[a,b],[b,a]])for(const[u,v,w,d]of faces(p))if(Math.min(...coinsDe(q).map(c=>u*c[0]+v*c[1]+w*c[2]-d))>e)return false;return true};
// Ce qui dépasse du versant, à `d` et `y` de la lucarne ; à côté du joint de deux feuilles, quand on y tombe.
const ecart=(t,pres,d,y)=>Math.max(...[[0,0],[.17,.11],[-.13,.19]].map(([a,b])=>auDessus(pres,...monde(t,d+a,y+b),Math.max(t.zFaite,t.z+t.S*y+6))-t.z-t.S*(y+b)));
// Le dessus de la maison au-dessus d'un point. Ce qui commence plus haut que `plafond` ne compte pas : l'avant-toit d'un étage passe par-dessus la lucarne sans la gêner.
function auDessus(pres,X,Y,plafond=1e9){let haut=-1e9;for(const q of pres){if(X<q.bas[0]||X>q.haut[0]||Y<q.bas[1]||Y>q.haut[1])continue;let a=-1e9,b=1e9;for(const[u,v,w,d]of faces(q)){const e=d-u*X-v*Y;if(Math.abs(w)<1e-6){if(e<-1e-4){b=-1e9;break}}else if(w>0)b=Math.min(b,e/w);else a=Math.max(a,e/w)}if(b>=a&&a<plafond)haut=Math.max(haut,b)}return haut}

// Ce que chaque pièce doit mesurer, refait à partir des seules mesures demandées. `S`, `s` : les deux pentes ; `m`, `n` : ce qu'un pouce en plan y donne.
export function alaMain(t){
 const{l,h,s,S,dg,dr,e}=t,c=REEL[t.chevron],m=racine(1,s),n=racine(1,S),lisse=y=>S*y+EP*n,tete=h-3,r={},un=(g,v)=>(r[g]??=[]).push(v),demi=(l-EP)/2;
 // Le chevron s'appuie sur la sablière, entaillé du tiers de sa largeur au plus, sur 1 1/2 po au moins ; son dessus passe plus haut que l'arête du mur.
 const appui=Math.max(1.5,Math.min(3.5,c*m/(3*s))),talon=c*m-appui*s;
 // Les joues : un poteau derrière celui de la face, puis aux 16 po du coin, tant qu'il en reste 4 1/2 po.
 const dessous=t.seul?y=>h-appui*s-EP*m+s*y:()=>tete,Y=[3.5];for(let k=1;k<99;k++)if(k*e-.75>=5-.01)Y.push(k*e-.75);for(const y of Y)if(dessous(y)-lisse(y)>=4.5)for(let j=0;j<2;j++)un("poteaux des joues",t.seul?dessous(y+EP)-lisse(y+EP)+(S-s)*EP+s*EP:dessous(y)-lisse(y));
 if(!t.seul){
  // L'ombre d'un chevron entre `a` et `b`, coupée à la hauteur `au` : où ses coins tombent le long de son fil.
  const bas=x=>h+s*(x-appui),haut=x=>h+talon+s*x,coupe=(a,b,au)=>{const L=[[a,bas(a)],[b,bas(b)],[b,haut(b)],[a,haut(a)]],R=[];L.forEach((p,i)=>{const q=L[(i+1)%4];if(p[1]>=au)R.push(p);if(p[1]>au!==q[1]>au){const k=(au-p[1])/(q[1]-p[1]);R.push([p[0]+(q[0]-p[0])*k,au])}});return R.map(p=>(p[0]+s*p[1])/m)},pairs=[],courts=[];
  // Un empannon naît où son dessus touche celui de la planche de noue, sans dépasser l'avant-toit, ou la joue s'il n'y en a pas.
  for(let k=0;k<99;k++){const y=k?k*e-.75:0;if(lisse(y)<h-.007)pairs.push(y);else{const pied=(lisse(y)-h-talon)/s;if((demi-pied)*m<6)break;courts.push((demi+s*haut(demi))/m-Math.min(...coupe(-dg,demi,lisse(y))))}}
  // Près de la noue, le bout d'un chevron s'arrête au toit.
  for(const y of pairs){const au=S*y+(y+EP>(h-EP*n)/S?EP:.02)*n,V=[...(dg>.1?coupe(-dg,0,au):[]),...coupe(0,demi,au)];
   if(dg<=.1||!coupe(-dg,0,au).length)V.push((0+s*Math.max(h,au))/m);for(let j=0;j<2;j++)un("chevrons",(demi+s*haut(demi))/m-Math.min(...V.filter(v=>dg>.1||v>=(s*h)/m-1e-6)))}for(const v of courts)for(let j=0;j<2;j++)un("empannons",v);for(let k=1;k<pairs.length;k++)un("entraits",l);
  if(dr)for(let j=0;j<2;j++)un("chevrons de rive",(demi+dg)*m+c*s);
  // Le faîte : de la rive jusqu'où son dessus touche celui des planches de noue.
  un("faîtière",dr+(h+talon+s*demi-EP*n)/S)}
 else{// Un chevron tous les 16 po, d'un bout à l'autre ; il finit en sifflet sur la pièce du fond.
  const P=[0];for(let c_=e;c_+.75<=l-EP;c_+=e)P.push(c_-.75);if(l-EP-P.at(-1)>e+.01&&l-3-P.at(-1)>=EP)P.push(l-3);P.push(l-EP);const b=(h+talon-EP*n)/(S-s);// Sans avant-toit, son pied est l'entaille, coupée au ras du mur.
  for(const _ of P)un("chevrons",dg>.1?(b+dg)*m+c*s:b*m+talon*s/m);un("pièce du fond",l);if(dr)for(let j=0;j<2;j++)un("chevrons de rive",((h+talon)/(S-s)+dg)*m+c*s)}
 return{r,talon,appui,m,n,demi,lisse,tete}}
const CLASSE={"Chevron":"chevrons","Empannon":"empannons","Entrait":"entraits","Bordure":"chevrons de rive","Faitiere":"faîtière","Arriere":"pièce du fond"};

// Tout ce qui doit tenir pour une lucarne bâtie ; `pres` : les pièces de la maison autour d'elle. Rend la liste des fautes.
export function verifier(t,P,pres){const fautes=[],dire=(...m)=>{if(fautes.length<6)fautes.push(m.map(v=>typeof v==="number"?+v.toFixed(3):v).join(" "))},B=P.map(q=>placer(q,t)),de=(g,part)=>B.filter(b=>b.g===g&&(part==null||b.part===part)),{r,talon,m,n,demi,lisse,tete}=alaMain(t),{l,h,s,S,dg,dr,e}=t,reel=b=>b.q.nominal>0;
 // 1. Au-dessus du revêtement du toit, et dans l'emprise annoncée.
 for(const b of B){const bas=Math.min(...b.S.map(p=>p[2]-S*p[1]));if(bas<-.02)dire(b.g,"descend sous le toit de",-bas)}
 const[x0,x1]=t.seul?[-dr,l+dr]:[-dg,l+dg],devant=t.seul?-dg:-dr;for(const b of B)if(b.d0<Math.min(x0,-.4375)-.02||b.d1>Math.max(x1,l+.4375)+.02||b.y0<Math.min(devant,-.4375)-.02||b.y1>t.fond+.02)dire(b.g,"sort de l'emprise :",b.d0,b.d1,b.y0,b.y1);
 // 2. Les longueurs, une par une.
 const vu={};for(const b of B)if(reel(b)){const c=b.g==="Poteau"&&b.part?"poteaux des joues":CLASSE[b.g];if(c)(vu[c]??=[]).push(b)}
 for(const k of new Set([...Object.keys(r),...Object.keys(vu)])){let a=(r[k]??[]).sort((p,q)=>p-q),z=(vu[k]??[]);
   // Une pièce de plus de 16 pi se fait en plusieurs bouts : leur somme, alors.
   if(["faîtière","pièce du fond"].includes(k)){if(z.some(b=>b.q.longueur>192.01))dire(k,"de",Math.max(...z.map(b=>b.q.longueur)));a=[a.reduce((p,q)=>p+q,0)];z=[z.reduce((p,b)=>p+b.q.longueur,0)]}else z=z.map(b=>b.q.longueur).sort((p,q)=>p-q);
   if(a.length!==z.length||a.some((v,i)=>!egal(v,z[i],.03)))dire(k,":",z.map(v=>v.toFixed(2)).join(" "),"au lieu de",a.map(v=>v.toFixed(2)).join(" "))}
 // 3. La face : ses poteaux montent de la lisse à la sablière, aux 16 po au plus d'axe en axe, fenêtre à part ; un à chaque coin.
 {const pleins=de("Poteau",0).sort((a,b)=>a.d0-b.d0),f=t.fl>0;for(const b of pleins)if(!egal(b.q.longueur,tete-lisse(0)))dire("poteau de la face long de",b.q.longueur,"pour",tete-lisse(0));if(!egal(pleins[0].d0,0)||!egal(pleins.at(-1).d1,l))dire("coins de la face",pleins[0].d0,pleins.at(-1).d1);
  for(let i=1;i<pleins.length;i++){const a=pleins[i-1],b=pleins[i];if(b.d0<a.d1-.01)dire("poteaux l'un dans l'autre",a.d0,b.d0);if((b.d0+b.d1-a.d0-a.d1)/2>e+.76&&!(f&&a.d1<=t.fg+.01&&b.d0>=t.fg+t.fl-.01))dire("poteaux de la face à",(b.d0+b.d1-a.d0-a.d1)/2)}
  if(f){const J=de("Jambage"),L=de("Linteau"),[a]=de("Appui"),c=REEL[t.linteau],g=t.fg,d=g+t.fl;if(!egal(g,(l-t.fl)/2)||!egal(t.fb+t.fh,tete-c))dire("fenêtre à",g,t.fb);if(J.length!==2||J.some(b=>!egal(b.q.longueur,tete-c-lisse(0))||!egal(b.z1,tete-c)))dire("huisseries",J.length,J[0]?.q.longueur);if(L.length!==2||L.some(b=>b.d0>g-EP+.01||b.d1<d+EP-.01||!egal(b.z0,tete-c)||!egal(b.z1,tete)))dire("linteau",L.length,L[0]?.d0,L[0]?.d1);if(!a||!egal(a.q.longueur,t.fl)||!egal(a.z1,t.fb))dire("appui",a?.q.longueur);
   // Le trou est libre, et le linteau pose sur ses deux huisseries.
   for(const b of B)if(b.y0<3.4&&b.y1>-1&&b.d0<d-.02&&b.d1>g+.02&&b.z0<t.fb+t.fh-.02&&b.z1>t.fb+.02&&b.y1<4)dire(b.g,"dans la fenêtre",b.d0,b.d1,b.z0,b.z1)}
  else if(de("Linteau").length||de("Jambage").length)dire("un linteau sans fenêtre")}
 // 4. Les chevrons : aux 16 po au plus, le premier au ras de la face ; les deux versants se font face.
 {const c=de("Chevron").filter(reel),k=t.seul?"d":"y",p=[...new Set(c.map(b=>Math.round(b[k+"0"]*16)/16))].sort((a,b)=>a-b);if(!egal(p[0],0,.04))dire("premier chevron à",p[0]);for(let i=1;i<p.length;i++)if(p[i]-p[i-1]>e+.01)dire("chevrons à",p[i]-p[i-1]);if(t.seul&&!egal(p.at(-1),l-EP,.07))dire("dernier chevron à",p.at(-1));if(c.length!==t.communs||de("Empannon").length!==t.empannons||de("Entrait").length!==t.entraits)dire("chevrons annoncés",t.communs,t.empannons,t.entraits)
  for(const b of c){const haut=Math.max(...b.S.map(p=>p[2])),ou=t.seul?b.y1:demi;if(!egal(haut,h+talon+s*ou,.03))dire("dessus du chevron à",haut,"pour",h+talon+s*ou)}}
 // 5. Les joues et le petit toit, d'un côté comme de l'autre.
 const cle=b=>[b.g,b.q.nominal,...[b.y0,b.y1,b.z0,b.z1,b.q.longueur].map(v=>Math.round(v*20))].join(),autre=new Map;
 for(const b of B){if(b.part===0||b.g==="Toit")continue;const milieu=(b.d0+b.d1)/2,k=(milieu<l/2?0:1);if(Math.abs(milieu-l/2)<.05)continue;if(t.seul&&["Chevron","Arriere"].includes(b.g))continue;const c=cle(b)+"|"+Math.round((k?l-b.d1:b.d0)*20);autre.set(c,(autre.get(c)??0)+(k?-1:1))}
 {const boite=b=>{const k=(b.d0+b.d1)/2>l/2;return[b.y0,b.y1,b.z0,b.z1,k?l-b.d1:b.d0,k?l-b.d0:b.d1,b.q.longueur]},G=[],D=[];for(const b of B){if(b.part===0||b.g==="Toit"||Math.abs((b.d0+b.d1)/2-l/2)<.05||t.seul&&["Chevron","Arriere"].includes(b.g))continue;((b.d0+b.d1)/2<l/2?G:D).push([b.g,boite(b)])}
  if(G.length!==D.length)dire("joues",G.length,"pièces d'un côté,",D.length,"de l'autre");for(const[g,v]of G){const i=D.findIndex(([k,w])=>k===g&&w.every((z,j)=>egal(z,v[j],.03)));if(i<0){dire(g,"sans sa pareille de l'autre côté",...v);break}D.splice(i,1)}}
 // 6. Aucune pièce n'en traverse une autre ; chacune en touche une autre, de proche en proche jusqu'au toit.
 for(const o of recouvrements([...P,...pres],.03)){const[g,k]=o.paire.map(q=>P.includes(q));if(g||k)dire(o.paire.map(q=>q.genre).sort().join(" dans "),"de",o.p,"en",...placer(o.paire[g?0:1],t).S[0])}
 const vus=new Set,file=[];for(const q of P)if(pres.some(r=>r.genre==="PanneauToit"&&touche(q,r,.1))){vus.add(q);file.push(q)}while(file.length){const a=file.pop();for(const q of P)if(!vus.has(q)&&touche(a,q,.1)){vus.add(q);file.push(q)}}// Une lisière de moins d'un demi-pouce, au faîte, ne se coupe pas : la page l'écarte, et le jeu entre les feuilles la rattrape.
 const lisiere=q=>{const b=placer(q,t);return b.g==="Toit"&&(t.seul?b.y1-b.y0:b.d1-b.d0)*racine(1,t.s)<.5},seules=P.filter(q=>!vus.has(q)&&!lisiere(q));if(seules.length)dire(seules.length,"pièces ne tiennent à rien :",seules[0].genre,...placer(seules[0],t).S[0]);
 // 7. Les mesures annoncées : pentes, longueurs et surfaces.
 const rencontre=d=>t.seul?(h+talon)/(S-s):(h+talon+s*d)/S,aireDe=c=>Math.abs(c.reduce((a,p,i)=>{const q=c[(i+1)%c.length];return a+p[0]*q[1]-q[0]*p[1]},0))/2,toitA=t.seul?[[-dr,-dg],[l+dr,-dg],[l+dr,rencontre(0)],[-dr,rencontre(0)]]:[[-dg,-dr],[l+dg,-dr],[l+dg,rencontre(-dg)],[l/2,rencontre(l/2)],[-dg,rencontre(-dg)]];
 const pris=t.seul?[[0,0],[l,0],[l,rencontre(0)],[0,rencontre(0)]]:[[0,0],[l,0],[l,rencontre(0)],[l/2,rencontre(l/2)],[0,rencontre(0)]];
 if(!egal(t.toit,aireDe(toitA)*m,1)||!egal(t.couvert,aireDe(pris)*n,1))dire("toit",t.toit,"pour",aireDe(toitA)*m,"; couvert",t.couvert,"pour",aireDe(pris)*n);
 toitA.forEach((p,i)=>{const q=monde(t,...p);if(!egal(q[0],t.contour[i]?.[0],.05)||!egal(q[1],t.contour[i]?.[1],.05))dire("coin",i,"à",...t.contour[i],"au lieu de",...q)});
 if(!t.seul&&!egal(t.noueL,racine(l/2+dg,(l/2+dg)*s/S,(l/2+dg)*s),.05))dire("noue de",t.noueL);if(!egal(t.joue,t.seul?rencontre(0):h/S,.05)||!egal(t.joueP,t.joue*n,.05)||!egal(t.gradins,2*t.joueP,.1)||!egal(t.pied,l)||!egal(t.arriere,t.seul?l+2*dr:0))dire("joue de",t.joue,t.joueP);
 if(!egal(t.egouts,t.seul?l+2*dr:2*(dr+rencontre(-dg)),.1)||!egal(t.rives,2*m*(t.seul?rencontre(0)+dg:l/2+dg),.1))dire("égouts et rives",t.egouts,t.rives);
 const somme=(g,p)=>de(g,p).reduce((a,b)=>a+b.q.surface,0),feuilles=somme("Toit")/144;if(!egal(feuilles*144,t.toit,t.toit*.012+8))dire("panneaux du toit",feuilles*144,"pour",t.toit);if(!egal(somme("Mur",0),t.face,2)||!egal(somme("Mur",1)+somme("Mur",2),2*t.flanc,2))dire("panneaux des murs",somme("Mur",0),somme("Mur",1)+somme("Mur",2),"pour",t.face,2*t.flanc);
 // La face, à la main : le mur, plus le pignon, moins la fenêtre et la place de la planche de faîte.
 {const plein=t.seul?l*(h-appuiDe(t)*s-s*.4375):l*(h+talon)+l*l*s/4,trou=t.fl*t.fh+(t.seul||!dr?0:(EP+.12)*(REEL[t.faitiere]+.06-.375*s)),jeux=.07*(l*(1+m)+Math.ceil(l/48)*(h+talon+l*s/2));if(t.face>plein-trou+1||t.face<plein-trou-jeux-4)dire("face de",t.face,"pour",plein-trou)}
 if(e<=24)for(const f of joints(t,B).fautes)dire("panneau du toit :",f);
 // Une joue se fait par bandes de 4 pi d'un seul tenant : au-delà de 8 pi de haut, c'est la page qui les recoupe.
 for(const b of B)if(["Mur","Toit"].includes(b.g)){const v=b.g==="Toit"?Math.max((b.y1-b.y0)*(t.seul?m:1),0):0;if(b.q.surface>32.3*144&&!(b.g==="Mur"&&b.part&&h>96)||b.g==="Mur"&&b.part&&b.y1-b.y0>48.6||b.g==="Mur"&&!b.part&&(b.d1-b.d0>48.02||b.z1-b.z0>96.02)||b.g==="Toit"&&v>96.1)dire("feuille de",b.q.surface/144,"pi²")}
 return fautes}
const appuiDe=t=>Math.max(1.5,Math.min(3.5,REEL[t.chevron]*racine(1,t.s)/(3*t.s)));

// Les joints des feuilles de son toit : chacun sur un chevron, à 3/4 po près, qui le porte d'un bout à l'autre. Un morceau a trois chevrons sous lui, sauf le reste,
// contre la noue, tenu sur ses trois côtés. `k` : la mesure le long d'un rang, vers le fond pour un pignon, d'une joue à l'autre pour un seul versant ; `v` : d'un rang à l'autre.
export function joints(t,B){const k=t.seul?0:1,v=1-k,pas=48/racine(1,t.s),debut=-t.dr,fin=t.seul?t.l+t.dr:t.fond,fautes=[],restes=[],L=[];
 const axes=new Map;for(const b of B)if(["Chevron","Empannon"].includes(b.g)){const P=b.S.map(p=>p[k]),c=(Math.min(...P)+Math.max(...P))/2,cle=Math.round(c*4);(axes.get(cle)??axes.set(cle,{c,l:[]}).get(cle)).l.push([Math.min(...b.S.map(p=>p[v])),Math.max(...b.S.map(p=>p[v]))])}
 const A=[...axes.values()];
 for(const b of B)if(b.g==="Toit"){const K=b.S.map(p=>p[k]),bouts=[Math.min(...K),Math.max(...K)],cote=!t.seul&&(b.d0+b.d1)/2>t.l/2?1:0,bord=bouts.map(u=>{const V=b.S.filter(p=>Math.abs(p[k]-u)<.02).map(p=>p[v]);return[Math.min(...V),Math.max(...V)]}),
   // Le bout taillé le long de la noue finit en pointe : ce n'est pas un joint.
   libre=[bouts[0]<debut+.3,bouts[1]>fin-.3||!t.seul&&bord[1][1]-bord[1][0]<.3],V=b.S.map(p=>p[v]),rang=cote*100+Math.round(((cote?t.l-Math.max(...V):Math.min(...V))+t.dg)/pas);
  bouts.forEach((u,i)=>{if(libre[i])return;const a=A.filter(a=>Math.abs(a.c-u)<=.75).flatMap(a=>a.l).sort((p,q)=>p[0]-q[0]);if(!a.length)return void fautes.push(`joint à ${u.toFixed(2)}, loin d'un chevron`);
   // D'un bout à l'autre : de la planche de noue, où naît l'empannon, jusqu'à la planche de faîte ; d'un seul versant, jusqu'où les chevrons finissent en sifflet.
   const noue=EP*racine(1,t.S)/t.s+.3,[bas,haut]=t.seul?[.3,EP*racine(1,t.S)/(t.S-t.s)+.3]:cote?[1,noue]:[noue,1];let ici=bord[i][0]+bas;for(const[p,q]of a)if(p<=ici+.1)ici=Math.max(ici,q);if(ici<bord[i][1]-haut)fautes.push(`joint à ${u.toFixed(2)}, porté jusqu'à ${ici.toFixed(1)} sur ${bord[i][1].toFixed(1)}`);if(i)L.push([rang,u])});
  const reste=!t.seul&&!libre[0]&&libre[1],sous=A.filter(a=>a.c>=bouts[0]-.8&&a.c<=bouts[1]+.8).length;if(reste)restes.push(bouts[1]-bouts[0]);else if(!(libre[0]&&libre[1])&&sous<3)fautes.push(`un morceau de ${(bouts[1]-bouts[0]).toFixed(1)} po sur ${sous} chevrons`);if(bouts[1]-bouts[0]>96.01)fautes.push("une feuille de "+(bouts[1]-bouts[0]).toFixed(2))}
 // `suivis` : ceux qui tombent au droit d'un joint du rang d'avant.
 return{fautes,n:L.length,restes,suivis:L.filter(([r,u])=>L.some(([q,w])=>q===r-1&&Math.abs(w-u)<1)).length}}

// L'emprise, et 6 po de chaque côté, devant et derrière, sur le revêtement de la maison : rien si tout y est dans le plan du versant, sans rien qui dépasse. Les 6 po se
// mesurent d'équerre : en biais d'un coin, il y en a moins, et le module n'en demande pas plus. De côté, on part de 6 po derrière son bord de devant : au coin d'un
// angle rentrant, le module ne regarde la noue qu'au droit de la lucarne, et l'avant-toit peut s'en approcher davantage.
function surUnPan(t,pres,marge){const s=t.seul,r=s?[-t.dr,t.l+t.dr,-t.dg]:[-t.dg,t.l+t.dg,-t.dr],{talon}=alaMain(t),fin=d=>s?(t.h+talon)/(t.S-t.s):(t.h+talon+t.s*Math.min(d,t.l-d))/t.S,egout=t.egoutMaison;
 for(let i=0;i<=16;i++){const d=r[0]-marge+(r[1]-r[0]+2*marge)*i/16,fond=fin(Math.min(Math.max(d,r[0]),r[1]))+marge,de=Math.max(r[2]-marge,-t.r-egout+.3);for(let j=0;j<=12;j++){const y=de+(fond-de)*j/12;if((d<r[0]||d>r[1])&&(y<r[2]+6.1||y>fond-marge))continue;const z=ecart(t,pres,d,y);if(Math.abs(z)>.05)return[d,y,z]}}return null}

// Le débord du toit, passé un mur de pignon, ne porte pas de lucarne : elle reste à 6 po de ce mur, en dedans.
function passeUnPignon(t,toits){const k=t.mur>>8,s=t.seul?t.dr:t.dg,dans=(c,[X,Y])=>{let r=false;for(let i=0,n=c.length/2;i<n;i++){const j=(i+1)%n,y1=c[i*2+1],y2=c[j*2+1];if((y1>Y)!==(y2>Y)&&X<c[i*2]+(Y-y1)/(y2-y1)*(c[j*2]-c[i*2]))r=!r}return r};
 return t.refus.includes("rive")&&[-s-6.1,t.l+s+6.1].some(d=>[.5,t.fond/2,t.fond].some(y=>!toits.some(q=>q.niveau===k&&dans(q.contour,monde(t,d,Math.max(y,.5-t.r))))))}

// Une maison et ses lucarnes : bâtit les deux, compare, et rend les lucarnes avec leurs fautes.
export function examiner(a,demandes,plus=[]){let toits;const fautes=[],b0={...a,options:[...a.options,...plus],existants:[]},m0=maison(b0),n0=m0.n,avant=Buffer.from(Buffer.from(x.memory.buffer,M.pp,n0*M.T[0])),infos=m0.infos.join(),t0=al(8192);x.c_metre(M.pp,n0,0,0xffffffff,t0,180);const q0=[...F(t0,180)].join();
 const b={...b0,options:[...b0.options,...demandes.flatMap((d,i)=>LUC(i,d))]},m=maison(b),luc=lucarnesDe({...b,pignons:m.pignons}),T=m.P.filter(q=>q.mur>=PREMIER&&q.mur<PREMIER+64);
 if(!Buffer.from(x.memory.buffer,M.pp,n0*M.T[0]).equals(avant))fautes.push("la maison a changé");if(T.length!==m.n-n0||T.length&&m.P.indexOf(T[0])!==n0)fautes.push("les pièces des lucarnes ne suivent pas celles de la maison");x.c_metre(M.pp,m.n,0,0xffffffff,t0,180);if([...F(t0,180)].join()!==q0)fautes.push("le relevé de la charpente a changé");x.blood_free(t0,8192);
 if(luc.length!==demandes.length)fautes.push(`${luc.length} lucarnes pour ${demandes.length} demandes`);if(!T.length&&m.infos.join()!==infos)fautes.push("les étapes ont changé sans lucarne");
 T.forEach(q=>{if(q.etape!==30||!(q.depart>=.7599&&q.pose>=q.depart&&q.pose<=1.0001))fautes.length<9&&fautes.push("moment de pose "+[q.etape,q.rang,q.depart,q.pose].join())});
 const par=luc.map(t=>T.filter(q=>Math.floor((q.mur-PREMIER)/PARTIES)===t.rang));
 luc.forEach((t,i)=>{t.v=demandes[i];t.egoutMaison=a.options[7];if(!t.batie){if(par[i].length||!t.refus.filter(k=>k!=="sansFenetre").length)fautes.push(`lucarne ${i} non bâtie, mais ${par[i].length} pièces, refus : ${t.refus}`)}else if(t.refus.some(k=>k!=="sansFenetre"))fautes.push("bâtie, mais refusée : "+t.refus);
  if(t.signes&PERDUE)return;
  const g=[...t.contour].map(p=>p),lo=[0,1].map(k=>Math.min(...g.map(p=>p[k]))-12),hi=[0,1].map(k=>Math.max(...g.map(p=>p[k]))+12),pres=m0.P.filter(q=>[0,1].every(k=>q.bas[k]<hi[k]&&q.haut[k]>lo[k])&&q.haut[2]>t.z-30);
  if(t.batie){for(const f of verifier(t,par[i],pres.filter(q=>q.haut[2]>t.z-8)))fautes.push(`lucarne ${i} : ${f}`);const f=surUnPan(t,pres,5.9);if(f)fautes.push(`lucarne ${i} bâtie hors de son versant, en ${f.map(v=>v.toFixed(2))}`);if(t.a<t.place0-.07||t.a>t.place1+.07)fautes.push(`lucarne ${i} bâtie à ${t.a}, hors de ${t.place0} à ${t.place1}`)}
  else if(!t.refus.some(k=>["mur","voisine","terrasse","basse"].includes(k))&&!surUnPan(t,pres,6.1)&&!passeUnPignon(t,toits??=toitsDe(a.contour,m.pignons,a.options)))fautes.push(`lucarne ${i} refusée sans raison : ${t.refus}`)});
 // Aucune pièce d'une lucarne dans une autre.
 for(const o of recouvrements(T,.03)){const[p,q]=o.paire.map(q=>Math.floor((q.mur-PREMIER)/PARTIES));if(p!==q){fautes.push("deux lucarnes l'une dans l'autre");break}}
 // Le relevé du bois et sa commande.
 if(T.length){const k=x.c_bois(M.pp,m.n,PREMIER,PREMIER+64,so,20000),W=Array.from({length:k},(_,i)=>[...F(so+i*20,5)]),compte=T.filter(q=>q.nominal>0);if(W.reduce((s,w)=>s+w[4],0)!==compte.length||Math.abs(W.reduce((s,w)=>s+w[3]*w[4],0)-compte.reduce((s,q)=>s+q.longueur,0))>compte.length/16)fautes.push("c_bois ne compte pas toutes les pièces");
  const ka=x.c_achat_bois(M.pp,m.n,PREMIER,PREMIER+64,so,2000),A=Array.from({length:ka},(_,i)=>[...F(so+i*40,10)]),achete=A.reduce((s,w)=>s+w.slice(4,9).reduce((u,v,i)=>u+v*(8+2*i),0),0),besoin=A.reduce((s,w)=>s+w[2],0),longues=compte.filter(q=>q.longueur>192.01);
  // Une pièce de plus de 16 pi, le chevron d'un long versant par exemple, se compte à part : elle ne se coupe dans aucune de ces longueurs.
  if(Math.abs(besoin*12-W.reduce((s,w)=>s+w[3]*w[4],0))>W.reduce((s,w)=>s+w[4],0)/16+.1||A.reduce((s,w)=>s+w[9],0)!==longues.length||achete<besoin-longues.reduce((s,q)=>s+q.longueur,0)/12-.01)fautes.push("c_achat_bois ne suit pas le relevé : "+[achete,besoin,longues.length,...A.map(w=>w[9])].join(" "))}
 // La maison finie : rien de la lucarne sous le revêtement du toit, et rien ne bouche sa fenêtre.
 if(T.length){const f=finition({...b,pignons:m.pignons},m.n),f0=finition({...b0,pignons:m.pignons},maison(b0).n);if(f.length<=f0.length)fautes.push("la maison finie n'a rien de plus");
  // Ce que la maison avait déjà n'est pas de la lucarne : le revêtement d'un pignon voisin, par exemple.
  const cle=q=>[q.genre,...[...q.bas,...q.haut].map(v=>Math.round(v*50))].join(),avant=new Map;for(const q of f0)avant.set(cle(q),(avant.get(cle(q))??0)+1);const neuves=f.filter(q=>{const c=cle(q),n=avant.get(c);if(n)avant.set(c,n-1);return!n});
  for(const t of luc){if(!t.batie)continue;const lo=[0,1].map(k=>Math.min(...t.contour.map(p=>p[k]))+3),hi=[0,1].map(k=>Math.max(...t.contour.map(p=>p[k]))-3),mien=neuves.filter(q=>["Bardeau","Faitage","Corniche","Revetement","Moulure","Ferrure","Cadre","Vitre","Vantail","Store"].includes(q.genre)&&q.haut[2]>t.z+4).map(q=>placer(q,t)).filter(b=>b.d0>-t.dg-9&&b.d1<t.l+t.dg+9&&b.y0>-t.dr-9&&b.y1<t.fond+9&&b.z1>6);
   for(const b of mien)if(Math.min(...b.S.map(p=>p[2]-t.S*p[1]))<-.02&&!["Bardeau","Faitage"].includes(b.g)){fautes.push(`${b.g} de la lucarne finie sous le toit`);break}if(t.fl&&!mien.some(b=>b.g==="Vitre"&&b.d0>t.fg-.1&&b.d1<t.fg+t.fl+.1))fautes.push("pas de vitre dans la lucarne finie");if(!lo||!hi)break}}
 return{fautes,luc,m,T,par,b}}

// Une demande raisonnable sur un mur tiré au hasard ; une fois sur quatre, trop grande ou mal placée.
export function demande(H,murs,pente){const[mur,L]=murs[H(murs.length)],seul=H(5)<2?1:0,l=30+6*H(19),h=H(4)?24+3*H(13):60+12*H(6),p=Math.max(1,Math.round(pente*12)),s=(seul?1+H(Math.max(1,p-(H(6)?2:0))):H(3)?p:3+H(16))/12,ch=[4,4,6,8][H(4)];
 return{mur,a:H(8)?Math.round(H(Math.max(1,Math.floor(L-l)))*16)/16+[0,0,.0625,.5][H(4)]:-24+H(Math.floor(L)+48),l,r:[0,12,24,36,48,72][H(6)],h,s,seul,dg:[0,6,6,8,12][H(5)],fl:H(6)?Math.max(12,Math.min(l-12,12+6*H(12))):0,fh:12+2*H(13),li:[6,6,8,10][H(4)],ch,dr:[0,6,6,8,12][H(5)]}}

// ── Choisies pour tenir ── Posée au hasard, une lucarne tient rarement. Ici, sur des toits où la place est comptée, on cherche d'abord où elle tient ; une fois sur
// cinq, elle reste où le hasard l'a mise. Une maison par famille : murs libres de tous les étages, ceux du toit le plus bas d'abord.
const FAMILLES=[
 ["toit à noues",H=>{const A=24*(18+H(10)),B=24*(12+H(5)),p=24*(8+H(4)),q=24*(6+H(6)),m=24*(1+H(Math.max(1,(A-p)/24-2))),w=Math.min(p,A/2-36),c=[[0,0,A,0,A,B,p,B,p,B+q,0,B+q],[0,0,A,0,A,B,m+p,B,m+p,B+q,m,B+q,m,B,0,B],[0,0,A,0,A,B+q,A-w,B+q,A-w,B,w,B,w,B+q,0,B+q],[0,0,m,0,m,-q,m+p,-q,m+p,0,A,0,A,B,0,B]][H(4)],n=1+H(2);
  return{contour:c,pignons:c.filter((_,i)=>i%2===0).map(()=>H(3)?0:1),options:OPT({niveaux:n,etages:1+H(2),sorte:H(3),pente:(5+H(8))/12,egout:4*H(7),rive:4*H(6),entraxe:[16,24][H(2)]})}}],
 ["garage plus bas",(H,k)=>avecGarage(avecGarage.auHasard(k))],
 ["étage en retrait",(H,k)=>{let c;for(let i=0;;i++){c=auHasard(k*40+i);if(!["garage","porte-à-faux"].includes(c.sorte)||i>20)break}const m=batir(c);return{contour:m.contour,pignons:m.pignons,baies:m.baies,options:m.options}}],
 ["deux pentes",H=>{const S=(5+H(8))/12,Q=(4+H(9))/12,ns=H(2);return{contour:rect(0,0,...(ns?[24*(12+H(5)),24*(18+H(6))]:[24*(18+H(6)),24*(12+H(5))])),pignons:ns?[1,0,1,0]:[0,1,0,1],options:deuxPentes(OPT({niveaux:1+H(3),pente:S,sorte:H(3),egout:4*H(7),rive:4*H(6)}),Q),pentes:[S,Q]}}],
 ["grenier",H=>({contour:rect(0,0,24*(18+H(6)),24*(12+H(5))),pignons:[0,1,0,1],options:grenier(OPT({niveaux:1+H(3),pente:(9+H(4))/12,sorte:H(3),egout:4*H(7),rive:4*H(6)}),{})})],
 ["plafond en pente",H=>{const S=(7+H(6))/12;return{contour:rect(0,0,24*(18+H(6)),24*(12+H(5))),pignons:[0,1,0,1],options:plafond(OPT({niveaux:1+H(3),pente:S,sorte:H(3),egout:4*H(7),rive:4*H(6)}),{forme:1+H(3),p:S/2,cote:0,montee:24})}}]];
export function maisonChoisie(k){const f=k%FAMILLES.length,H=hasard(k*92821+17),a={baies:[],cloisons:[],escaliers:[],...FAMILLES[f][1](H,k)};a.pignons=maison(a).pignons;
 const C=contoursDe(a.contour,a.options),n=a.options.slice(20,24),murs=[];let d=0;for(let v=0;v<Math.min(a.options[10],3);v++){const c=C[v],base=v&&n[v]?d:0;for(let i=0;i<c.length/2;i++){const l=Math.hypot(c[(i*2+2)%c.length]-c[i*2],c[(i*2+3)%c.length]-c[i*2+1]);if(a.pignons[base+i]!==2&&l>=36)murs.push([256*v+i,l])}if(v===0)d=c.length/2;else if(n[v])d+=n[v]}
 // Le toit le plus bas a d'ordinaire le moins de place : deux fois sur trois, on commence par lui.
 const bas=murs.filter(([m])=>m<256&&a.options[10]>1);return{H,a,murs,bas,nom:FAMILLES[f][0]}}
function choisir(H,{a,murs,bas},pris){const voir=d=>lucarnesDe({...a,options:[...a.options,...[...pris,d].flatMap((d,i)=>LUC(i,d))]}).at(-1);let d,t;
 for(let i=0;i<60;i++){d=demande(H,bas.length&&H(3)?bas:murs,a.pentes?a.pentes[H(2)]:a.options[2]);t=voir(d);if(t.batie||!i&&!H(5))return d;
  if(!(t.signes&PERDUE)&&t.place1>t.place0+1){const e={...d,a:t.place0+.1+H(9)/8*(t.place1-t.place0-.2)};if(voir(e).batie)return e}}
 return d}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
 const N=+(process.argv[2]??90),K=+(process.argv[3]??0);let rates=0;const juste=(nom,ok,...plus)=>{if(!ok){rates++;console.log("FAUX",nom,...plus)}};
 // ── À la main ── Un toit de 8/12 sur une maison de 40 × 28 pi. Une lucarne de 5 pi, sa face à 3 pi du mur et haute de 4 pi.
 const pres=(nom,v,w,e=.02)=>juste(nom,Math.abs(v-w)<=e,v,"au lieu de",w),base=(o={})=>OPT({pente:8/12,egout:16,rive:12,...o}),C=rect(0,0,480,336),deux=[0,1,0,1],quatre=[0,0,0,0];
 for(const[forme,pignons]of[["deux versants",deux],["quatre versants",quatre]]){
  const r=examiner({contour:C,pignons,options:base()},[{a:210}]),[t]=r.luc,B=r.T.map(q=>placer(q,t)),long=(g,p)=>B.filter(b=>b.g===g&&b.q.nominal&&(p==null||b.part===p)).map(b=>+b.q.longueur.toFixed(2)).sort((a,b)=>b-a).join(" ");juste(forme,!r.fautes.length&&t.batie,r.fautes.slice(0,4).join(" ; "),t.refus.join());
  // √(1 + (8/12)²) = 1,2019. Joue : 48 ÷ 8/12 = 72 po. Chevron : (29 1/4 + 6) × 1,2019 + 3 1/2 × 8/12 = 44,70 po. Poteau de la face : 48 − 3 − 1 1/2 × 1,2019 = 43,20 po.
  pres(forme+", joue",t.joue,72);juste(forme+", chevrons",long("Chevron")===Array(10).fill(44.7).join(" "),long("Chevron"));juste(forme+", poteaux de la face",long("Poteau",0)===Array(5).fill(43.2).join(" "),long("Poteau",0));
  // Poteaux d'une joue, au droit de 3 1/2, 15 1/4, 31 1/4 et 47 1/4 po : 43,20 moins 8/12 de chacun. Le suivant n'aurait que 1 po : il n'y est pas.
  juste(forme+", poteaux d'une joue",long("Poteau",1)==="40.86 33.03 22.36 11.7"&&long("Poteau",2)===long("Poteau",1),long("Poteau",1));juste(forme+", empannons",long("Empannon")==="28.25 28.25 9.02 9.02",long("Empannon"));
  pres(forme+", noue",t.noueL,36*Math.sqrt(1+1+4/9));pres(forme+", hauteur du toit à la face",ecart(t,r.m.P.filter(q=>q.genre==="PanneauToit"),30,0),0,.03)}
 {// Sur un toit à quatre versants, la même lucarne sur chaque côté donne les mêmes pièces.
  const listes=[0,1,2,3].map(mur=>{const r=examiner({contour:rect(0,0,600,600),pignons:quatre,options:base()},[{mur,a:270,h:36,fh:14}]);juste("côté "+mur,!r.fautes.length&&r.luc[0].batie,r.fautes.slice(0,3).join(" ; "),r.luc[0].refus.join());return r.T.map(q=>[q.genre,q.nominal,q.longueur.toFixed(1),(q.surface/10).toFixed(0)].join()).sort().join("|")});juste("quatre côtés pareils",new Set(listes).size===1)}
 {// Un seul versant de 3/12 sur un toit de 8/12, large de 8 pi et haut de 3 pi 6 po, en 2 × 6.
  const r=examiner({contour:C,pignons:deux,options:base()},[{a:180,l:96,r:24,h:42,s:.25,seul:1,ch:6,li:8,fl:60,fh:20}]),[t]=r.luc,long=g=>r.T.filter(q=>q.genre===g&&q.nominal).map(q=>+q.longueur.toFixed(2));juste("un seul versant",!r.fautes.length&&t.batie,r.fautes.slice(0,4).join(" ; "));
  // Le dessus du chevron part à 42 + 5 1/2 × 1,0308 − 3 1/2 × 3/12 = 46,79 po du toit ; il le rejoint à 46,79 ÷ (8/12 − 3/12) = 112,3 po.
  pres("un seul versant, profondeur",t.fond,(42+5.5*Math.hypot(1,.25)-.875)/(8/12-3/12));juste("un seul versant, chevrons",long("ChevronLucarne").length===7&&long("ChevronLucarne").every(v=>Math.abs(v-118.86)<.02),long("ChevronLucarne").join(" "))}
 // ── Les joints des panneaux du toit ── Tous les débords et tous les entraxes : aucun joint entre deux chevrons, et jamais l'un au-dessus de l'autre quand les chevrons sont
 // aux 16 po, comme dans la page.
 {const H=hasard(2027),c={};let n=0,suivis=0,court=99,mal=0;
  for(let i=0;i<480;i++){const e=[12,16,19.2,24][i%4],dr=[0,6,8,12][(i>>2)%4],dg=[0,6,8,12][H(4)],seul=(i>>4)%2,S_=[6,8,10,12][H(4)]/12,l=36+6*H(seul?19:13),d={mur:0,a:120-l/2,l,r:12,h:30+6*H(6),s:seul?(1+H(Math.min(4,S_*12-3)))/12:H(3)?S_:(4+H(12))/12,seul,dg,dr,fl:0,fh:0,li:6,ch:[4,6,8][H(3)],e};
   const a={contour:rect(0,0,240,480),pignons:[0,1,0,1],options:[...OPT({pente:S_,egout:16,rive:12}),...LUC(0,d)]},m=maison(a),[t]=lucarnesDe({...a,pignons:m.pignons});if(!t.batie)continue;
   const J=joints(t,m.P.filter(q=>q.mur>=PREMIER&&q.mur<PREMIER+PARTIES).map(q=>placer(q,t))),x=c[e]??={baties:0,joints:0};x.baties++;x.joints+=J.n;n+=J.n;if(e===16)suivis+=J.suivis;for(const r of J.restes)court=Math.min(court,r/e);if(J.fautes.length&&mal++<4)juste("joints, entraxe "+e+", débord "+dr,false,J.fautes.slice(0,3).join(" ; "),JSON.stringify(d))}
  juste("joints des panneaux",!mal&&n>300&&!suivis,mal,"lucarnes en faute,",suivis,"joints l'un sur l'autre");juste("reste contre la noue",court>.49,court);console.log("joints des panneaux du toit : "+Object.entries(c).map(([e,x])=>`${x.joints} sur ${x.baties} lucarnes aux ${e} po`).join(", ")+` ; le plus court reste, ${court.toFixed(2)} portée`)}
 // ── Ce qui se refuse ── Chaque cas, tout juste trop loin, puis ramené où il tient.
 {const un=(pignons,o,contour=C,opt={},plus=[])=>examiner({contour,pignons,options:base(opt)},[o],plus),cas=[["faîte",deux,{h:120},"faite"],["arêtier",quatre,{a:60},"aretier"],["rive",deux,{a:2},"rive"],["pente",deux,{seul:1,s:8/12},"pente"],["versant",deux,{mur:1},"versant"]];
  for(const[nom,p,o,k]of cas){const r=un(p,o);juste(nom,!r.fautes.length&&!r.luc[0].batie&&r.luc[0].refus.includes(k),r.luc[0].refus.join(),r.fautes.slice(0,3).join(" ; "))}
  // Un toit de 12/12 : la face de 12 po n'y laisse pas 4 1/2 po de poteau ; celle de 14 po, oui.
  for(const[h,ok]of[[12,0],[14,1]]){const r=un(deux,{h,fl:0,s:1},C,{pente:1});juste("face de "+h+" po",!r.fautes.length&&r.luc[0].batie===ok&&(ok||r.luc[0].refus.join()==="basse"),r.luc[0].refus.join(),r.fautes.slice(0,3).join(" ; "))}
  // Une maison en L : la noue.
  const L=[0,0,480,0,480,240,240,240,240,480,0,480],q=un([0,1,0,0,1,0],{mur:2,a:190,l:48,h:30,fh:12,r:12},L);juste("noue",!q.luc[0].batie&&q.luc[0].refus.includes("noue"),q.luc[0].refus.join());const ok=un([0,1,0,0,1,0],{mur:2,a:40,l:48,h:30,fh:12,r:12},L);juste("aile d'un L",ok.luc[0].batie&&!ok.fautes.length,ok.luc[0].refus.join(),ok.fautes.slice(0,3).join(" ; "));
  // Une fenêtre trop large : la lucarne se bâtit sans elle, et le dit.
  const f=un(deux,{fl:57});juste("fenêtre trop large",f.luc[0].batie&&f.luc[0].refus.join()==="sansFenetre"&&!f.fautes.length&&!f.luc[0].fl,f.luc[0].refus.join(),f.fautes.slice(0,2).join(" ; "));
  // Deux voisines : la seconde cède ; à 6 po l'une de l'autre, avant-toits compris, les deux tiennent.
  const v=examiner({contour:C,pignons:deux,options:base()},[{a:100},{a:170}]),w=examiner({contour:C,pignons:deux,options:base()},[{a:100},{a:178.01}]);juste("voisines",v.luc[0].batie&&!v.luc[1].batie&&v.luc[1].refus.join()==="voisine"&&!v.fautes.length,v.luc[1].refus.join(),v.fautes.join(" ; "));juste("voisines à 6 po",w.luc[1].batie&&!w.fautes.length,w.luc[1].refus.join(),w.fautes.slice(0,3).join(" ; "));
  // Un toit d'un seul versant n'en reçoit pas.
  const s=un([1,3,1,0].map(v=>v),{mur:3},C);juste("toit d'un seul versant",!s.luc[0].batie&&(s.luc[0].refus.includes("seul")||s.luc[0].refus.includes("versant")),s.luc[0].refus.join());
  // Un toit plat non plus : il le dit, et rien d'autre n'y change.
  const p=un(quatre,{a:200},C,{},PLAT());juste("toit plat",!p.luc[0].batie&&p.luc[0].refus.join()==="toit"&&!p.fautes.length,p.luc[0].refus.join(),p.fautes.slice(0,3).join(" ; "));
  // Une terrasse à l'étage, devant elle : elle ne s'y mêle pas.
  for(const[c,p]of[[C,deux]]){const r=un(p,{a:0+120,r:0},c,{etages:2,niveaux:2},TER(0,{mur:256,a:96,large:144,prof:96,garde:42,esc:0}));juste("terrasse à l'étage",!r.fautes.length,r.fautes.slice(0,3).join(" ; "))}
  // La plage annoncée : elle tient à ses deux bouts, et plus au seizième suivant.
  const t=un(deux,{a:200}).luc[0];for(const[a,ok]of[[t.place0,1],[t.place1,1],[t.place0-.07,0],[t.place1+.07,0]])juste("départ "+a,un(deux,{a}).luc[0].batie===ok)}
 // ── Au hasard ──
 const tot={maisons:0,demandes:0,baties:0,seules:0,pieces:0},signes={};
 for(let k=K;k<K+N&&rates<8;k++){const{H,a,murs}=maisonAuHasard(k);if(!murs.length)continue;const D=Array.from({length:1+H(3)},()=>demande(H,murs,a.options[2]));let r;try{r=examiner(a,D)}catch(e){rates++;console.log("maison",k,"arrêt :",e.message,JSON.stringify(D));continue}
  tot.maisons++;tot.demandes+=D.length;tot.pieces+=r.T.length;for(const t of r.luc){for(const s of t.refus)signes[s]=(signes[s]??0)+1;if(t.batie){tot.baties++;tot.seules+=t.seul}}
  if(r.fautes.length){rates++;console.log("maison",k,r.fautes.length,"fautes\n   "+r.fautes.slice(0,5).join("\n   ")+"\n   "+JSON.stringify(D.map((d,i)=>({...d,refus:r.luc[i]?.refus.join()}))))}}
 // ── Choisies pour tenir ── Chaque famille en bâtit, et pas une seule fois.
 const par={};for(let k=K;k<K+N&&rates<8;k++){const c=maisonChoisie(k);if(!c.murs.length)continue;const D=[];for(let n=1+c.H(3);n--;)D.push(choisir(c.H,c,D));let r;try{r=examiner(c.a,D)}catch(e){rates++;console.log(c.nom,k,"arrêt :",e.message,JSON.stringify(D));continue}
  const q=par[c.nom]??={maisons:0,demandes:0,baties:0,bas:0,seules:0};q.maisons++;q.demandes+=D.length;for(const t of r.luc){for(const s of t.refus)signes[s]=(signes[s]??0)+1;if(t.batie){q.baties++;q.seules+=t.seul;if(t.mur<256&&c.a.options[10]>1)q.bas++}}
  if(r.fautes.length){rates++;console.log(c.nom,k,r.fautes.length,"fautes\n   "+r.fautes.slice(0,5).join("\n   ")+"\n   "+JSON.stringify(D.map((d,i)=>({...d,refus:r.luc[i]?.refus.join()}))))}}
 for(const[nom,q]of Object.entries(par)){console.log(`${nom} : ${q.maisons} maisons, ${q.demandes} demandées, ${q.baties} bâties, dont ${q.seules} à un seul versant et ${q.bas} sur un toit bas`);if(N>=60&&K===0)juste(nom+", trop peu de bâties",q.baties>=q.maisons/2)}
 // Des nombres absurdes : rien ne se bâtit, ou une lucarne de dimensions possibles, mais jamais d'arrêt.
 const H=hasard(77),fou=()=>[NaN,Infinity,-Infinity,1e30,-1e30,0,-1,1e-9,.5,3,255,256,1000,1e6][H(14)];let faux=0,finies=0;for(let k=0;k<N*3&&rates<8;k++){const o=LUC(H(16),H(2)?{seul:1,s:.25,l:96}:{});for(let j=0;j<1+H(6);j++)o[1+H(4)+5*H(4)]=fou();const options=[...base({sorte:H(3)}),...o];let m,t;try{m=maison({contour:C,pignons:H(2)?deux:quatre,options});[t]=lucarnesDe({contour:C,pignons:m.pignons,options});finition({contour:C,pignons:m.pignons,options},m.n)}catch(e){rates++;console.log("arrêt sur",o.join(),e.message);break}
  faux++;const T=m.P.filter(q=>q.mur>=PREMIER&&q.mur<PREMIER+64);finies+=t.batie;if(T.some(q=>[...q.bas,...q.haut,q.longueur].some(v=>!Number.isFinite(v)||Math.abs(v)>6000))||!t.batie&&T.length){rates++;console.log("pièces démesurées pour",o.join())}}
 console.log(`${tot.maisons} maisons, ${tot.demandes} lucarnes demandées, ${tot.baties} bâties, dont ${tot.seules} à un seul versant ; ${tot.pieces} pièces`);console.log("refus :",Object.entries(signes).map(v=>v.join(" ")).join(", "));console.log(`${faux} demandes absurdes, ${finies} bâties ; ${rates} en faute`);process.exit(rates?1:0)}
