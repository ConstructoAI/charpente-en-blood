// Un toit à deux versants entre deux pignons, dont les pentes ne sont pas pareilles.  node pentes.mjs [nombre] [première]
// Des cas réglés d'avance, recomptés à la main : la place du faîte, la hauteur de chaque pan, les fermes, les panneaux, les pignons et les aires ; ce que
// le toit ne permet pas, et qui ne change alors aucune pièce ; puis des maisons au hasard, avec étages, garage, sous-sol, murs intérieurs et pignons d'un
// trait. Aucune pièce n'en traverse une autre, rien ne dépasse du toit, et hors du toit, tout reste comme sous un toit ordinaire.
import {M,OPT,MUR,maison,finition,sommets,baiesDe} from "./etages.mjs"; import {rect,toitsDe,enveloppeDe,fermesDe,dispositionDe,ADMIS} from "./niveaux.mjs"; import {recouvrements,genresDe,sousToitDe} from "./hauteurs.mjs"; import {aplomb} from "./ciseaux.mjs"; import {avecGarage} from "./avec-garage.mjs"; import {pathToFileURL} from "node:url";
const{x,mettre,F,U,al}=M,tp=al(4*32),ta=M.T[4],pa=al(300*ta),pl=al(4*6);
export const PENTES=655360;
// L'enregistrement qui demande l'autre pente, à la suite des options.
export const deuxPentes=(options,p)=>[...options,PENTES,1,p,0,0];
export function pentesDe(contour,pignons,options){F(tp,32).fill(0);const fait=x.c_pentes(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),tp,32),v=[...F(tp,32)],n=v[12];
 return{fait,raison:v[0],forme:v[1],demande:v[2],cotes:[v[3],v[4]],long:v[5],w:v[6],x:v[7],y:v[8],ux:v[9],uy:v[10],talon:v[11],n,cime:v[13],b:v.slice(14,15+n),h:v.slice(19,20+n),m:v.slice(24,24+n),aires:v.slice(28,28+n)}}
// Les lignes du toit : leurs bouts en plan et leur sorte ; puis leurs longueurs, en pieds.
export function lignesDe(contour,pignons,options,toit){new Uint8Array(x.memory.buffer,pa,300*ta).fill(0);const n=x.c_toiture(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),toit,pa,300,pl,6);
 return{n,longueurs:[...F(pl,6)],lignes:Array.from({length:n},(_,i)=>{const v=F(pa+i*ta,6);return{a:[v[0],v[1],v[2]],b:[v[3],v[4],v[5]],sorte:U(pa+i*ta+24,1)[0]}})}}
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const cle=q=>JSON.stringify([q.n,q.d,q.bas,q.haut,q.genre,q.mur,q.nominal]);
// Ce qui reste de la liste `P` une fois ôté ce qui est aussi dans `Q`, pièce pour pièce.
const reste=(P,Q)=>{const a=new Map;for(const q of Q)a.set(cle(q),(a.get(cle(q))||0)+1);return P.filter(q=>{const c=cle(q),k=a.get(c)||0;if(k)a.set(c,k-1);return!k})};
const DU_TOIT=new Set(["Ferme","PanneauToit","Traverse","Bordure","PanneauMur"]);

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
const N=+process.argv[2]||120,DE=+process.argv[3]||0;let rates=0,fermes=0,points=0;const dire=(...t)=>{rates++;if(rates<25)console.log("ÉCART",...t)},pres=(nom,a,b,tol=.02)=>{if(!(Math.abs(a-b)<=tol))dire(nom,a,"au lieu de",b)};

// ── Une maison, vérifiée d'un bout à l'autre ── `p` : la pente demandée pour le second versant ; celui dont le mur vient en premier garde la sienne.
function verifier(nom,{contour,pignons,baies=[],cloisons=[],escaliers=[],options},p,{fini=false,toit=null}={}){
  const avec=deuxPentes(options,p),plat=maison({contour,pignons,baies,cloisons,escaliers,options}),pg=plat.pignons,m=maison({contour,pignons:pg,baies,cloisons,escaliers,options:avec}),V=pentesDe(contour,pg,avec),s=options[2],egout=options[7],rive=options[8];
  if(!V.fait){dire(nom,"refusé, raison",V.raison);return null}
  // À la main : le faîte tombe là où les deux versants se rencontrent.
  const T=toitsDe(contour,pg,avec).at(-1),it=toitsDe(contour,pg,avec).length-1,[c0,c1]=V.cotes,premier=c0<c1,[s0,s1]=premier?[s,p]:[p,s],W=V.w,xf=W*s1/(s0+s1),hf=s0*xf;
  pres(nom+" : faîte, en travers",V.b[1],xf,.01);pres(nom+" : faîte, hauteur",V.h[1],hf,.01);pres(nom+" : pente de départ",V.m[0],s0,1e-5);pres(nom+" : pente d'arrivée",V.m[1],-s1,1e-5);
  pres(nom+" : talon",V.talon,3.5*Math.max(Math.hypot(1,s0),Math.hypot(1,s1)),.01);
  const u=[V.ux,V.uy],b=[-V.uy,V.ux],ici=(X,Y)=>[(X-V.x)*u[0]+(Y-V.y)*u[1],(X-V.x)*b[0]+(Y-V.y)*b[1]],au=(l,t)=>[V.x+u[0]*l+b[0]*t,V.y+u[1]*l+b[1]*t],haut=(t,e=0)=>Math.min(s0*t-e*Math.hypot(1,s0),s1*(W-t)-e*Math.hypot(1,s1));
  // Tout solide est fini et convexe.
  for(const q of m.P)if([...q.bas,...q.haut,...q.d,...q.n.flat(),q.longueur,q.surface].some(v=>!isFinite(v))||sommets(q).length<6){dire(nom,"pièce sans dimensions",q.genre);return null}
  // Hors du toit, aucune pièce ne change, sauf le haut des panneaux des murs d'égout, qui s'arrêtent sous la pente de leur versant. `zt` : la sablière,
  // d'après les entraits, seules pièces de 3 1/2 po de haut aussi longues que la portée.
  const zt=Math.max(...m.P.filter(q=>q.genre==="Ferme"&&Math.abs(q.haut[2]-q.bas[2]-3.5)<.02&&Math.max(q.haut[0]-q.bas[0],q.haut[1]-q.bas[1])>W-.1).map(q=>q.bas[2])),neuves=reste(m.P,plat.P),otees=reste(plat.P,m.P),etrange=[...neuves,...otees].find(q=>!DU_TOIT.has(q.genre)||q.genre==="PanneauMur"&&q.haut[2]<zt-2);if(etrange)dire(nom,"autre pièce changée",etrange.genre,etrange.bas.map(v=>v.toFixed(1)).join());
  // Les fermes gardent leurs places, et la disposition dit leurs deux pentes.
  const bouts=f=>[[f[3],f[4]],[f[5],f[6]]].map(p=>p.map(v=>v.toFixed(1)).join()).sort().join(" "),L=fermesDe(contour,pg,avec).filter(f=>f[2]===it),L0=fermesDe(contour,pg,options).filter(f=>f[2]===it);if(L.map(bouts).sort().join("|")!==L0.map(bouts).sort().join("|"))dire(nom,"place des fermes",L.length,L0.length);
  const D=dispositionDe(contour,pg,avec).filter(d=>d[0]===it);if(D.length!==L.length)dire(nom,"disposition",D.length,L.length);if(new Set(D.map(d=>d[17])).size!==new Set(D.map(d=>d[1])).size)dire(nom,"modèles",new Set(D.map(d=>d[17])).size);
  for(const d of D){const e=d[1]===1&&rive>0?1.5:0,k=Math.hypot(1,s0),j=Math.hypot(1,s1),y=xf+e*(k-j)/(s0+s1);pres(nom+" : ferme, pente de départ",d[8],s0,1e-5);pres(nom+" : ferme, pente d'arrivée",d[19],s1,1e-5);pres(nom+" : ferme, pointe",d[18],y,.02);pres(nom+" : ferme, hauteur",d[4],V.talon+haut(y,e),.02);pres(nom+" : ferme, talons",d[6]+d[7],2*V.talon-e*(k+j),.02)}
  // Chaque ferme, mesurée d'aplomb : le dessous de son entrait sur la sablière, son dessus sous le panneau, avant-toits compris.
  const parRang=new Map;for(const q of m.P)if(q.genre==="Ferme"){const[l,t]=ici((q.bas[0]+q.haut[0])/2,(q.bas[1]+q.haut[1])/2);if(l<-1||l>V.long+1||t<-egout-1||t>W+egout+1||q.haut[2]<zt+V.talon-egout*Math.max(s0,s1)-6)continue;if(!parRang.has(q.rang))parRang.set(q.rang,[]);parRang.get(q.rang).push(q)}
  const base=zt+V.talon;
  for(const[r,G]of parRang){const ls=G.map(q=>ici((q.bas[0]+q.haut[0])/2,(q.bas[1]+q.haut[1])/2)[0]),l=ls.reduce((a,v)=>a+v,0)/ls.length,pignon=l<1||l>V.long-1,e=pignon&&rive>0?1.5:0;fermes++;
    for(const t of[-egout+.4,-egout/2,.3,MUR/2,MUR+6,W*.2,xf-1,xf,xf+1,W*.5,W*.7,W*.9,W-MUR/2,W-.4,W+egout/2,W+egout-.4]){if((t<=0||t>=W)&&egout<3||t>-1.2&&t<0||t>W&&t<W+1.2)continue;const[X,Y]=au(l,t);let lo=1e9,hi=-1e9;for(const q of G){const h=aplomb(q,X,Y);if(h){lo=Math.min(lo,h[0]);hi=Math.max(hi,h[1])}}points++;
      pres(`${nom} : ferme ${r}, dessus à ${t.toFixed(1)}`,hi,base+haut(t,e),.02);if(t>0&&t<W)pres(`${nom} : ferme ${r}, dessous à ${t.toFixed(1)}`,lo,zt,.01)}}
  if(parRang.size!==D.length)dire(nom,"fermes posées",parRang.size,"au lieu de",D.length);
  // Ses panneaux : au-dessus de chaque point du toit, un seul, posé sur les fermes ; leur surface est celle de l'enveloppe.
  const R=m.P.filter(q=>q.genre==="PanneauToit"&&q.haut[2]>base-egout*Math.max(s0,s1)-1&&ici(...q.bas)[0]>-rive-1&&ici(...q.bas)[0]<V.long+rive+1);
  for(let i=0;i<14;i++)for(let j=0;j<14;j++){const l=-rive+.4+(V.long+2*rive-.8)*(i+.37)/14,t=-egout+.4+(W+2*egout-.8)*(j+.41)/14;if(Math.abs(t-xf)<1.5)continue;const[X,Y]=au(l,t),vus=[.13,-.17,.29].map(d=>R.map(q=>aplomb(q,X+d,Y+d*.6)).filter(h=>h&&h[1]>base+haut(t)-4&&h[0]<base+haut(t)+4)).sort((a,b)=>b.length-a.length)[0];points++;
    if(vus.length!==1)dire(nom,`panneaux à ${l.toFixed(0)}, ${t.toFixed(0)} : ${vus.length}`);else if(Math.abs(vus[0][0]-(base+haut(t)))>.4)dire(nom,`panneau à ${l.toFixed(0)}, ${t.toFixed(0)}`,vus[0][0],"au lieu de",base+haut(t))}
  const k0=Math.hypot(1,s0),k1=Math.hypot(1,s1),E=enveloppeDe(contour,pg,baies,avec).toits.at(-1),E0=enveloppeDe(contour,pg,baies,options).toits.at(-1),aire=[(xf+egout)*k0,(W-xf+egout)*k1].map(v=>v*(V.long+2*rive)/144),surface=R.reduce((t,q)=>t+q.surface,0)/144;
  pres(nom+" : aire d'un pan",V.aires[0],aire[0],.05);pres(nom+" : aire de l'autre",V.aires[1],aire[1],.05);pres(nom+" : aire du toit",E[1],aire[0]+aire[1],.1);pres(nom+" : panneaux",surface,E[1],.012*E[1]);
  pres(nom+" : plafond",E[4],E0[4],.01);pres(nom+" : triangles des pignons",E[3]-E0[3],2*(W*hf/2-W*W*s/4)/144,.1);
  // Les lignes : un faîte d'un bout à l'autre, à sa place ; les égouts ne changent pas ; les rives suivent les deux pentes.
  const C=lignesDe(contour,pg,avec,it),C0=lignesDe(contour,pg,options,it);pres(nom+" : faîte",C.longueurs[0],C0.longueurs[0],.01);pres(nom+" : égouts",C.longueurs[3],C0.longueurs[3],.01);pres(nom+" : rives",C.longueurs[4],2*((xf+egout)*k0+(W-xf+egout)*k1)/12,.05);if(C.longueurs[1]+C.longueurs[2]!==0)dire(nom,"arêtier ou noue",C.longueurs.join());
  const f=C.lignes.filter(l=>l.sorte===0);if(f.length!==1)dire(nom,"lignes de faîte",f.length);else for(const q of[f[0].a,f[0].b])pres(nom+" : faîte en plan",ici(q[0],q[1])[1],xf,.02);
  // Le panneau de chaque pignon monte jusqu'au toit, sans trou ni double.
  const Y=m.P.filter(q=>q.genre==="PanneauMur"&&q.haut[2]>zt+.5);for(const bout of[0,V.long]){if(pg.filter((v,i)=>v===2).length)break;for(let j=1;j<12;j++)for(const h of[.2,.55,.9]){const t=W*(j+.13)/12,z=zt+.3+(base+haut(t,rive>0?1.5:0)-zt-.3)*h;if(z>base+haut(t,1.5)-1||z<zt+1)continue;const[X,Z]=au(bout+(bout?.2:-.2),t);let n=0;for(const q of Y)if(q.d.every((d,i)=>d>9e5||q.n[i][0]*X+q.n[i][1]*Z+q.n[i][2]*z<=d+1e-4))n++;points++;if(n!==1){const proche=Math.abs((t/48)%1)<.01||Math.abs((t/48)%1)>.99;if(!proche)dire(nom,`panneau du pignon à ${t.toFixed(0)}, ${z.toFixed(0)} : ${n}`)}}}
  // Rien ne se traverse, et les membrures d'une même ferme non plus. Le toit ordinaire peut déjà avoir ses contacts admis.
  const se=recouvrements(m.P,.04).filter(t=>{const g=genresDe(t);return g==="Ferme Ferme"||!ADMIS.has(g)}),deja=new Set(recouvrements(plat.P,.04).map(genresDe)),graves=se.filter(t=>genresDe(t)==="Ferme Ferme"||!deja.has(genresDe(t)));if(graves.length)dire(nom,"se traversent",graves.length,graves.slice(0,3).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "));
  if(fini){const G=finition({contour,pignons:pg,baies,cloisons,escaliers,options:avec},m.n),H=G.filter(q=>q.genre==="Bardeau");if(G.some(q=>[...q.bas,...q.haut].some(v=>!isFinite(v)))){dire(nom,"finition sans dimensions");return null}
    for(let i=1;i<9;i++)for(let j=1;j<9;j++){const l=V.long*i/9+.3,t=W*j/9+.2;if(Math.abs(t-xf)<8)continue;const[X,Z]=au(l,t),z=base+haut(t),n=H.map(q=>aplomb(q,X,Z)).filter(h=>h&&h[1]>z&&h[0]<z+6);points++;if(!n.length)dire(nom,`sans bardeaux à ${l.toFixed(0)}, ${t.toFixed(0)}`);else if(n.some(h=>h[0]<z+.3))dire(nom,`bardeaux dans le panneau à ${l.toFixed(0)}, ${t.toFixed(0)}`,Math.min(...n.map(h=>h[0]))-z)}}
  return{V,m,plat,pg,avec,T}}

// ── Des cas réglés ──
for(const[S,Q]of[[6,4],[4,6],[12,3],[3,12],[8,5],[5,4],[10,12],[7,3]])for(const pi of[16,24,28,36]){if(Math.min(pi*12*Q/(S+Q),pi*12*S/(S+Q))<24)continue;const o=OPT({pente:S/12,sorte:0});
  verifier(`${S}/12 et ${Q}/12 sur ${pi} pi`,{contour:rect(0,0,36*12,pi*12),pignons:[0,1,0,1],options:o},Q/12,{fini:pi===28});
  if(pi===24){verifier(`nord-sud, ${S}/12 et ${Q}/12`,{contour:rect(0,0,pi*12,36*12),pignons:[1,0,1,0],options:o},Q/12,{fini:true});verifier(`sans avant-toit, ${S}/12 et ${Q}/12`,{contour:rect(0,0,36*12,pi*12),pignons:[0,1,0,1],options:OPT({pente:S/12,sorte:0,egout:0,rive:0})},Q/12)}}
// À la main : 24 pi de portée, 6/12 et 4/12. Le premier versant monte du mur du bas : 288 × 4 / 10 = 115,2 po, et le faîte est à 57,6 po.
{const V=pentesDe(rect(0,0,480,288),[0,1,0,1],deuxPentes(OPT({pente:.5,sorte:0}),4/12));pres("faîte à la main",V.b[1],115.2,.001);pres("sa hauteur",V.h[1],57.6,.001);pres("le premier mur",V.cotes[0],0,0);pres("celui d'en face",V.cotes[1],2,0)}

// ── Ce que le toit ne permet pas ── La raison est dite, et pas une pièce ne change.
{const o=OPT({pente:.5,sorte:0}),r=rect(0,0,480,288),el=[0,0,480,0,480,288,288,288,288,480,0,480];
 for(const[nom,contour,pignons,options,p,raison]of[["un seul versant",r,[0,1,3,1],o,1/3,1],["croupes",r,[0,0,0,0],o,1/3,2],["un pignon, une croupe",r,[0,1,0,0],o,1/3,2],["noue",el,[0,1,0,1,0,0],o,1/3,0],["pareilles",r,[0,1,0,1],o,.5,7],["trop différentes",rect(0,0,480,144),[0,1,0,1],OPT({pente:1,sorte:0}),.1,8],["bâtiment existant",r,[0,2,0,1],o,1/3,6]]){
  const avec=deuxPentes(options,p),V=pentesDe(contour,pignons,avec),m=maison({contour,pignons,options:avec}),plat=maison({contour,pignons,options});if(V.fait)dire(nom,"bâti");if(raison?V.raison!==raison:![3,4,5].includes(V.raison))dire(nom,"raison",V.raison,"au lieu de",raison||"3, 4 ou 5");if(V.demande!==1)dire(nom,"forme demandée",V.demande);if(reste(m.P,plat.P).length||reste(plat.P,m.P).length)dire(nom,"des pièces ont changé");if(raison>=7&&!(V.w>0&&V.cotes[0]!==V.cotes[1]))dire(nom,"les deux murs ne sont pas dits")}
 // Sans l'enregistrement, ou avec un nombre absurde, rien.
 for(const suite of[[],[PENTES,0,.5,0,0],[PENTES,1,0,0,0],[PENTES,1,9,0,0],[PENTES,7,.5,0,0]]){const m=maison({contour:r,pignons:[0,1,0,1],options:[...o,...suite]}),plat=maison({contour:r,pignons:[0,1,0,1],options:o});if(JSON.stringify(m.P.map(cle))!==JSON.stringify(plat.P.map(cle)))dire("rien demandé",suite.join(),"des pièces ont changé")}
 // Un plafond en pente veut deux versants pareils : il se dit refusé, raison 11, et les fermes sont celles des deux pentes.
 {const t=al(4*28),avec=[...deuxPentes(o,1/3),393216,1,.25,0,0],fait=x.c_plafond(...mettre(0,r),...mettre(1,[0,1,0,1],true),...mettre(4,avec),t,28);if(fait||F(t,1)[0]!==11)dire("plafond en pente sous deux pentes",fait,F(t,1)[0]);const a=maison({contour:r,pignons:[0,1,0,1],options:avec}),b=maison({contour:r,pignons:[0,1,0,1],options:deuxPentes(o,1/3)});if(reste(a.P,b.P).length)dire("le plafond refusé change des pièces")}}

// ── Les pignons d'un trait ── Le mur monte jusque sous le toit, à la place de la ferme de pignon, avec sa pointe sous le faîte.
for(const[S,Q]of[[6,4],[4,8],[12,5]])for(const[c,pg,g]of[[rect(0,0,480,336),[0,1,0,1],[1,3]],[rect(0,0,336,480),[1,0,1,0],[0,2]]]){const nu=deuxPentes(OPT({pente:S/12,sorte:0}),Q/12),V=pentesDe(c,pg,nu),H=sousToitDe(c,pg,[],nu,0),nom=`pignons d'un trait, ${S}/12 et ${Q}/12`;
  for(const i of g){const h=H.find(q=>q[0]===i);if(!h){dire(nom,"sans profil",i);continue}const[,a,b,p,t]=h,q=[c[i*2],c[i*2+1]],s=(q[0]-V.x)*-V.uy+(q[1]-V.y)*V.ux<V.w/2?V.b[1]:V.w-V.b[1],k=[V.m[0],-V.m[1]].map(m=>Math.hypot(1,m)),de=s===V.b[1],e=1.5,y=V.b[1]+e*(k[0]-k[1])/(V.m[0]-V.m[1]);pres(nom+" : pointe",p,de?y:V.w-y,.05);pres(nom+" : montée",t-a,(de?V.m[0]:-V.m[1])*p,.05);pres(nom+" : descente",t-b,(de?-V.m[1]:V.m[0])*(V.w-p),.05)}
  const oo=[...nu,...g.flatMap(i=>H.find(q=>q[0]===i)??[])],m=maison({contour:c,pignons:pg,options:oo}),base=maison({contour:c,pignons:pg,options:nu});if(m.P.some(q=>[...q.bas,...q.haut,q.longueur].some(v=>!isFinite(v))))dire(nom,"pièce sans dimensions");if(fermesDe(c,pg,oo).some(f=>f[1]===1))dire(nom,"ferme de pignon gardée");
  const deja=new Set(recouvrements(base.P,.05).map(genresDe)),f=recouvrements(m.P,.05).filter(t=>{const g=genresDe(t);return g==="Ferme Ferme"||!ADMIS.has(g)&&!deja.has(g)});if(f.length)dire(nom,"se traversent",f.length,f.slice(0,3).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "))}

// ── Le garage sous son propre toit, plus bas ── Le toit principal seul prend les deux pentes ; celui du garage garde les siennes.
for(const[y0,y1]of[[0,264],[24,288]]){const A=avecGarage({a:384,b:336,e:216,y0,y1,d:20,o:{niveaux:2,pente:.5},etage:rect(0,0,384,336)}),nu=maison(A),n0=A.rez.length/2,pignons=nu.pignons.map((v,i)=>i>=n0&&i<n0+4?[0,1,0,1][i-n0]:v),nom=`garage sous son toit, à ${y0} po`,m=maison({...A,pignons,options:deuxPentes(A.options,1/3)}),plat=maison({...A,pignons}),V=pentesDe(A.contour,pignons,deuxPentes(A.options,1/3));if(!V.fait){dire(nom,"refusé, raison",V.raison);continue}
  const neuves=reste(m.P,plat.P);if(neuves.some(q=>!DU_TOIT.has(q.genre)||q.bas[0]>385+16))dire(nom,"autre pièce changée",neuves.find(q=>!DU_TOIT.has(q.genre)||q.bas[0]>401)?.genre)}

// ── Au hasard ──
let faits=0,refus=0;const raisons={};
for(let k=DE;k<DE+N&&rates<12;k++){const H=hasard(k*77773+11),S=3+H(10),Q=3+H(10),w=12*(14+H(27)),l=12*(18+H(34)),ns=H(2)===1,c=ns?rect(0,0,w,l):rect(0,0,l,w),etages=1+H(3),egout=4*H(8),rive=4*H(6),haut=H(2)?104.625:92.625;
 const o=OPT({pente:S/12,niveaux:etages,sorte:H(3),etages:1+H(2),ss:H(4)===0?1:0,egout,rive,entraxe:[12,16,24][H(3)],poteau:haut,p1:haut,p2:haut,s0:H(2),s1:H(2)}),pg=ns?[1,0,1,0]:[0,1,0,1],avec=deuxPentes(o,Q/12),V=pentesDe(c,pg,avec),nom=`maison ${k} (${S}/12 et ${Q}/12, ${w/12} sur ${l/12} pi${ns?", nord-sud":""}, égout ${egout}, rive ${rive}, ${etages} niveau${etages>1?"x":""})`;
 if(!V.fait){refus++;raisons[V.raison]=(raisons[V.raison]||0)+1;const x=w*(Q/12)/((S+Q)/12);if(V.raison===7?S!==Q:V.raison!==8||Math.min(x,w-x)>24)dire(nom,"refusé, raison",V.raison);continue}faits++;
 const dernier=etages-1,t=(u,b)=>ns?[w-b,u]:[u,b],C=[];{const u=36+H(Math.max(1,l-90)),A=t(u,MUR),B=t(u,w-MUR);C.push([...A,...B,3.5,0,dernier])}
 const baies=H(2)?[...Array(etages).keys()].flatMap(n=>baiesDe(c,pg,o,n)):[];verifier(nom,{contour:c,pignons:pg,baies,cloisons:C.flat(),options:o},Q/12,{fini:k%5===0});
 // Ses pignons menés jusqu'en haut.
 if(H(2)){const T=sousToitDe(c,pg,C.flat(),avec,dernier).filter(h=>h[0]<4&&pg[h[0]]),oo=[...avec,...T.map(h=>[h[0]+256*dernier,...h.slice(1)]).flat()],m=maison({contour:c,pignons:pg,baies,cloisons:C.flat(),options:oo}),base=maison({contour:c,pignons:pg,baies,cloisons:C.flat(),options:avec}),deja=new Set(recouvrements(base.P,.05).map(genresDe)),f=recouvrements(m.P,.05).filter(t=>{const g=genresDe(t);return g==="Ferme Ferme"||!ADMIS.has(g)&&!deja.has(g)});if(f.length)dire(nom,"pignons d'un trait",f.length,f.slice(0,3).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "))}}
console.log(`   ${rates?"ÉCHOUÉ":"réussi"}  ${fermes} fermes à deux pentes, ${points} points mesurés ; au hasard : ${faits} maisons, ${refus} refusées (${Object.entries(raisons).map(([r,n])=>`raison ${r} : ${n}`).join(", ")}) ; ${rates} écart${rates>1?"s":""}`);if(rates)process.exit(1)}
