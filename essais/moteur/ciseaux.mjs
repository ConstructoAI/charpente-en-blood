// Les plafonds en pente du dernier étage : fermes en ciseaux, cathédrales et à plateau.  node ciseaux.mjs [nombre] [première]
// Des cas réglés d'avance, mesurés et recomptés à la main ; ce que le toit ne permet pas ; puis des maisons au hasard, avec étages, sous-sol,
// murs intérieurs menés sous le plafond et pignons d'un trait. Aucune pièce n'en traverse une autre, et le dessous de chaque entrait est mesuré.
import {M,OPT,MUR,maison,finition,sommets} from "./etages.mjs"; import {rect,toitsDe,enveloppeDe,fermesDe,dispositionDe,batir,ADMIS} from "./niveaux.mjs"; import {recouvrements,genresDe,sousToitDe} from "./hauteurs.mjs"; import {pathToFileURL} from "node:url";
const{x,mettre,F,al}=M,tp=al(4*28);
export const PLAFOND=393216,CISEAUX=1,CATHEDRALE=2,PLATEAU=3;
// Les deux enregistrements qui règlent le plafond, à la suite des options.
export const plafond=(options,{forme=1,p,de=0,a=0,cote=0,montee=0})=>[...options,PLAFOND,forme,p,de,a,...(forme>1?[PLAFOND,0,cote,montee,0]:[])];
const CHAMPS=["raison","forme","p","de","a","long","w","f0","f1","plat","milieu","haut","nombre","plates","plan","aire","cloisons","bout","charnieres","x","y","ux","uy","etendue","mur0","mur1","demande","s"];
export function plafondDe(contour,pignons,options){const fait=x.c_plafond(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),tp,28),v=F(tp,28);return{fait,...Object.fromEntries(CHAMPS.map((c,i)=>[c,v[i]]))}}
// Ce que traverse une droite d'aplomb dans un solide : ses deux hauteurs, ou rien.
export function aplomb(q,X,Y){let lo=-1e9,hi=1e9;for(let i=0;i<8;i++){if(q.d[i]>9e5)continue;const[a,b,c]=q.n[i],r=q.d[i]-a*X-b*Y;if(Math.abs(c)<1e-6){if(r<0)return null}else if(c>0)hi=Math.min(hi,r/c);else lo=Math.max(lo,r/c)}return hi>lo+1e-4?[lo,hi]:null}
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
// La montée du plafond à `b` de la face extérieure d'un mur d'égout, recalculée ici.
const monteeEn=(V,b)=>V.p*(Math.min(Math.max(Math.min(b,V.w-b),V.f0),V.f1)-V.f0);
// Les fermes de l'aile, de son bout à l'autre : leur place, et si elles suivent le plafond en pente. Puis l'étendue de celui-ci : d'une ferme plate
// à l'autre, ou jusqu'au bout de l'aile. `depart` : la distance de ce bout au point (x, y) que rend le module.
function rangees(V,L){const depart=V.ux+V.uy>0?V.de:V.long-V.a,places=L.filter(f=>f[1]!==1).map(f=>({u:(f[3]-V.x)*V.ux+(f[4]-V.y)*V.uy+depart,k:f[1]})).sort((p,q)=>p.u-q.u),hauts=places.filter(p=>p.k===2).map(p=>p.u),avant=places.filter(p=>p.k!==2&&p.u<hauts[0]).at(-1),apres=places.find(p=>p.k!==2&&p.u>hauts.at(-1));
 return{depart,hauts,avant,apres,u0:avant?avant.u+.75:0,u1:apres?apres.u-.75:V.long}}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
const N=+process.argv[2]||120,DE=+process.argv[3]||0;let rates=0,fermes=0,mesures=0;const dire=(...t)=>{rates++;if(rates<25)console.log("ÉCART",...t)},pres=(nom,a,b,tol=.02)=>{if(!(Math.abs(a-b)<=tol))dire(nom,a,"au lieu de",b)};
const cle=q=>JSON.stringify([q.n,q.d,q.bas,q.haut,q.genre,q.mur,q.nominal]);

// ── Une maison et son plafond, vérifiés d'un bout à l'autre ──
function verifier(nom,{contour,pignons,baies=[],cloisons=[],escaliers=[],options},reglage,{fini=false}={}){
  const avec=plafond(options,reglage),plat=maison({contour,pignons,baies,cloisons,escaliers,options}),m=maison({contour,pignons:plat.pignons,baies,cloisons,escaliers,options:avec}),pg=plat.pignons,V=plafondDe(contour,pg,avec);
  if(!V.fait){dire(nom,"refusé, raison",V.raison);return null}
  // Tout solide est fini et convexe.
  for(const q of m.P){if([...q.bas,...q.haut,...q.d,...q.n.flat(),q.longueur].some(v=>!isFinite(v))){dire(nom,"pièce sans dimensions",q.genre);return null}if(q.genre==="Ferme"){const S=sommets(q);if(S.length<6)dire(nom,"solide dégénéré",S.length)}}
  // Hors des fermes en pente, aucune pièce ne change.
  const T=toitsDe(contour,pg,avec).at(-1),D=dispositionDe(contour,pg,avec),L=fermesDe(contour,pg,avec),L0=fermesDe(contour,pg,options),i0=T?toitsDe(contour,pg,avec).length-1:0,dernier=L.filter(f=>f[2]===i0);
  if(L.length!==L0.length)dire(nom,"nombre de fermes",L.length,L0.length);
  const enPente=new Set(dernier.filter(f=>f[1]===2).map(f=>f.slice(3).map(v=>v.toFixed(2)).join()));
  pres(nom+" : fermes en pente",enPente.size,V.nombre,0);pres(nom+" : dans la disposition",D.filter(d=>d[1]===8+reglage.forme&&Math.abs(d[19]-reglage.p)<1e-5).length,V.nombre,0);
  const a=new Map;for(const q of plat.P)a.set(cle(q),(a.get(cle(q))||0)+1);const neuves=[];for(const q of m.P){const c=cle(q),k=a.get(c)||0;if(k)a.set(c,k-1);else neuves.push(q)}
  if(neuves.some(q=>q.genre!=="Ferme"))dire(nom,"autre pièce changée",neuves.find(q=>q.genre!=="Ferme").genre);if(new Set(neuves.map(q=>q.rang)).size!==V.nombre)dire(nom,"fermes changées",new Set(neuves.map(q=>q.rang)).size,"au lieu de",V.nombre);
  // Chaque ferme : mêmes appuis, mêmes arbalétriers, et le dessous de son entrait là où le calcul à la main le met.
  const u=[V.ux,V.uy],b=[-V.uy,V.ux],rangs=[...new Set(neuves.map(q=>q.rang))];
  for(const r of rangs){const G=m.P.filter(q=>q.genre==="Ferme"&&q.rang===r),G0=plat.P.filter(q=>q.genre==="Ferme"&&q.rang===r),c=[0,1].map(k=>(Math.min(...G.map(q=>q.bas[k]))+Math.max(...G.map(q=>q.haut[k])))/2),s=(c[0]-V.x)*u[0]+(c[1]-V.y)*u[1];fermes++;
    const dessous=(G,t)=>{let z=1e9;const X=V.x+u[0]*s+b[0]*t,Y=V.y+u[1]*s+b[1]*t;for(const q of G){const h=aplomb(q,X,Y);if(h)z=Math.min(z,h[0])}return z},dessus=(G,t)=>{let z=-1e9;const X=V.x+u[0]*s+b[0]*t,Y=V.y+u[1]*s+b[1]*t;for(const q of G){const h=aplomb(q,X,Y);if(h)z=Math.max(z,h[1])}return z};
    const base=dessous(G0,V.w*.4);
    for(const t of[.3,1,MUR/2,MUR-.2,MUR+6,V.w*.2,V.w*.35,V.w*.5-.3,V.w*.5+.3,V.w*.7,V.w*.9,V.w-MUR-3,V.w-MUR/2,V.w-.4,V.f0+1,V.f1-1,V.w-V.f1+1]){mesures++;pres(`${nom} : ferme ${r}, dessous de l'entrait à ${t.toFixed(1)}`,dessous(G,t),base+monteeEn(V,t),.03);pres(`${nom} : ferme ${r}, dessus à ${t.toFixed(1)}`,dessus(G,t),dessus(G0,t),.01)}}
  // Rien ne se traverse, et les membrures d'une même ferme non plus. La maison plate peut déjà avoir ses contacts admis.
  const f=recouvrements(m.P,.04).filter(t=>{const g=genresDe(t);return g==="Ferme Ferme"?t.paire.some(q=>rangs.includes(q.rang)):!ADMIS.has(g)&&g.includes("Ferme")});if(f.length)dire(nom,"se traversent",f.length,f.slice(0,2).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "));
  // Le gypse et l'isolant : l'aire du plafond, refaite à la main.
  const E=enveloppeDe(contour,pg,baies,avec).toits.at(-1)[4],E0=enveloppeDe(contour,pg,baies,options).toits.at(-1)[4],R=rangees(V,dernier),{avant,apres,u0,u1}=R;
  pres(nom+" : étendue",V.etendue,u1-u0,.03);const le=Math.min(u1,V.long-MUR)-Math.max(u0,MUR),k=Math.hypot(1,V.p),plan=le*(V.w-2*MUR)/144,vrai=le*(2*(V.f0-MUR)+2*(V.f1-V.f0)*k+V.w-2*V.f1)/144;
  pres(nom+" : aire en plan",V.plan,plan,.05);pres(nom+" : aire en pente",V.aire,vrai,.05);pres(nom+" : plafond total",E,E0-plan+vrai,.06);
  pres(nom+" : cloisons d'aplomb",V.cloisons,(avant?1:0)+(apres?1:0),0);const H=V.p*(V.f1-V.f0);pres(nom+" : aire d'une cloison",V.bout,H*(V.w-V.f0-V.f1)/144,.02);pres(nom+" : milieu",V.milieu-V.plat,H,.01);
  if(fini){const G=finition({contour,pignons:pg,baies,cloisons,escaliers,options:avec},m.n);finie(nom,G,V,m,R)}
  return{V,m,plat,pg,avec}}
// Le gypse du plafond, mesuré d'aplomb en beaucoup de points : 1 1/4 po sous l'entrait.
function finie(nom,G,V,m,{depart,hauts,u0,u1}){if(G.some(q=>[...q.bas,...q.haut].some(v=>!isFinite(v)))){dire(nom,"pièce de finition sans dimensions");return}
  const Y=G.filter(q=>q.genre==="Gypse"),F_=m.P.filter(q=>q.genre==="Ferme"),u=[V.ux,V.uy],b=[-V.uy,V.ux],ici=(s,t)=>[V.x+u[0]*(s-depart)+b[0]*t,V.y+u[1]*(s-depart)+b[1]*t];let vus=0;
  // La hauteur d'un plafond plat : le dessous de l'entrait sur son appui.
  const base=F_.reduce((z,q)=>{const h=aplomb(q,...ici(hauts[0],MUR/2));return h?Math.min(z,h[0]):z},1e9);
  for(let i=1;i<12;i++)for(let j=1;j<12;j++){const s=MUR+2+(V.long-2*MUR-4)*i/12+.13,t=MUR+2+(V.w-2*MUR-4)*j/12+.17;if(Math.abs(s-u0)<1.5||Math.abs(s-u1)<1.5)continue;let z=1e9;for(const q of Y){const h=aplomb(q,...ici(s,t));if(h&&h[0]>base-30)z=Math.min(z,h[0])}
    const voulu=base-1.25+(s>u0&&s<u1?monteeEn(V,t):0);vus++;if(z>1e8||Math.abs(z-voulu)>.06)dire(nom,`gypse à ${s.toFixed(0)}, ${t.toFixed(0)} : ${z.toFixed(2)} au lieu de ${voulu.toFixed(2)}`)}
  return vus}

// ── Des cas réglés ──
// Pentes de 4/12 à 12/12, portées de 16 à 40 pi, plafond à la moitié du toit, puis aussi raide qu'il se peut.
for(const S of[4,5,6,8,10,12])for(const pi of[16,20,24,28,32,40]){const c=rect(0,0,36*12,pi*12),base={contour:c,pignons:[0,1,0,1],options:OPT({pente:S/12,sorte:0})};
  verifier(`${S}/12 sur ${pi} pi, ${S/2}/12`,base,{forme:1,p:S/24},{fini:pi===28});if(pi>=24&&S>4)verifier(`${S}/12 sur ${pi} pi, ${S-2}/12`,base,{forme:1,p:(S-2)/12});
  // Une étendue partielle, puis le même plafond sous un faîte nord-sud, et sur une maison dont l'égout va à l'envers.
  const r=verifier(`${S}/12 sur ${pi} pi, de 8 à 22 pi`,base,{forme:1,p:S/24,de:96,a:264},{fini:pi===24});if(r){if(r.V.de>96.1||r.V.de<70||r.V.a<263.9||r.V.a>290)dire("étendue",r.V.de,r.V.a);if(r.V.cloisons!==2)dire("cloisons",r.V.cloisons)}
  if(S%4===0){verifier(`nord-sud ${S}/12 sur ${pi} pi`,{contour:rect(0,0,pi*12,36*12),pignons:[1,0,1,0],options:OPT({pente:S/12,sorte:0})},{forme:1,p:S/24,de:0,a:150},{fini:true});
    // Cathédrale et plateau.
    if(pi>=20)verifier(`cathédrale ${S}/12 sur ${pi} pi`,base,{forme:2,p:S/24,cote:36},{fini:pi===28});
    if(pi>=24&&S>4)for(const[montee,p]of[[12,.5],[24,1],[18,.3333]])verifier(`plateau de ${montee} po, ${S}/12 sur ${pi} pi`,base,{forme:3,p,cote:30,montee,de:60,a:300},{fini:pi===32})}}

// À la main : 28 pi de portée, toit à 6/12, ciseaux à 3/12. Le milieu est à 168 po du nu extérieur, la pente part à 5 1/2 po.
{const c=rect(0,0,480,336),o=OPT({pente:.5,sorte:0,mur:5.5}),V=plafondDe(c,[0,1,0,1],plafond(o,{forme:1,p:.25}));pres("milieu à la main",V.milieu-V.plat,.25*162.5,.001);pres("sablière",V.plat,92.625+4.5,.001);
 // L'aire : 469 po de long, deux pentes de 162,5 po en plan.
 pres("aire à la main",V.aire,469*325*Math.hypot(1,.25)/144,.02);pres("bout à la main",V.bout,.5*325*40.625/144,.01);pres("charnières",V.charnieres,2,0);pres("murs de pignon",V.mur0+V.mur1,4,0);pres("fermes plates",V.plates,0,0);
 // Partielle, de l'ouest à 20 pi : la cloison est à la face de la première ferme plate.
 const W=plafondDe(c,[0,1,0,1],plafond(o,{forme:1,p:.25,de:0,a:240}));pres("une seule cloison",W.cloisons,1,0);pres("une seule charnière",W.charnieres,1,0);if(!(W.a>240&&W.a<264.1)||W.de!==0)dire("étendue de l'ouest",W.de,W.a);
 // La même maison, faîte retourné : la ferme en pente reste du côté de l'ouest.
 const L=fermesDe(c,[0,1,0,1],plafond(o,{forme:1,p:.25,de:0,a:240})).filter(f=>f[1]===2);if(L.some(f=>f[3]>240.1))dire("du mauvais côté",L.map(f=>f[3]))}

// Ce que le toit ne permet pas, et pourquoi.
{const o=OPT({pente:.5,sorte:0}),R=(nom,c,g,r,q,oo=o)=>{const V=plafondDe(c,g,plafond(oo,{forme:1,p:.25,...q}));if(V.fait||V.raison!==r)dire("refus",nom,V.fait,V.raison,"au lieu de",r);
   // La charpente est alors celle du plafond plat, au bit près.
   const A=maison({contour:c,pignons:g,options:oo}),B=maison({contour:c,pignons:g,options:plafond(oo,{forme:1,p:.25,...q})});if(A.n!==B.n||A.P.some((p,i)=>JSON.stringify(p)!==JSON.stringify(B.P[i])))dire("refus",nom,"a changé la charpente")};
 const c=rect(0,0,480,336),L=[0,0,480,0,480,600,240,600,240,336,0,336];
 R("quatre versants",c,[0,0,0,0],2);R("une croupe",c,[0,1,0,0],2);R("en T, tout en pignons",[0,0,600,0,600,300,420,300,420,500,180,500,180,300,0,300],[0,1,0,0,1,0,0,1],3);R("en L, ses deux bouts en pignon",L,[0,0,1,0,0,1],4);R("en L à croupes",L,[0,0,0,0,0,0],4);R("un seul versant",c,[0,1,3,1],1);R("aussi raide que le toit",c,[0,1,0,1],7,{p:.5});R("presque aussi raide",c,[0,1,0,1],7,{p:.47});
 R("portée trop courte",rect(0,0,480,72),[0,1,0,1],8);R("plat trop large",c,[0,1,0,1],9,{forme:2,cote:160});R("plateau trop haut",c,[0,1,0,1],9,{forme:3,p:.25,cote:24,montee:60});R("plateau au ras du toit",c,[0,1,0,1],8,{forme:3,p:1,cote:12,montee:24});R("étendue vide",c,[0,1,0,1],10,{de:2000,a:2100});
 const V=plafondDe(c,[0,1,0,1],o);if(V.fait||V.raison||V.demande)dire("rien de demandé",V)}

// Un toit qui a son propre contour.
{const c={niveaux:[[0,0,480,0,480,336,300,336,300,312,180,312,180,336,0,336]],toit:rect(0,0,480,336),o:{niveaux:1,sorte:0,pente:.5}},m=batir(c),V=plafondDe([...c.niveaux[0],...c.toit],m.pignons,plafond(m.options,{forme:1,p:.25}));if(V.fait||V.raison!==6)dire("toit à son propre contour",V.raison)}

// ── Les murs intérieurs sous le plafond, et les pignons d'un trait ──
{const c=rect(0,0,480,336),pg=[0,1,0,1],o=plafond(OPT({pente:.5,sorte:0,mur:5.5}),{forme:1,p:.25}),zt=97.125,ep=5.5;
 // Le long du faîte, son axe à 10 pi de la façade ; en travers, de l'égout au milieu ; en travers d'un égout à l'autre ; en biais.
 const C=[[ep,120,150,120,3.5,0,0],[200,ep,200,168,3.5,0,0],[400,ep,400,330.5,3.5,0,0],[20,20,100,100,3.5,0,0]],S=sousToitDe(c,pg,C.flat(),o,0);
 pres("le long du faîte, sous sa face basse",S[4][1],zt+.25*(120-1.75-ep),.01);pres("le long du faîte, à l'arrivée",S[4][2],S[4][1],.001);pres("en travers, au départ",S[5][1],zt,.01);pres("en travers, au milieu",S[5][2],zt+.25*162.5,.01);pres("d'un égout à l'autre, pointe",S[6][3],162.5,.01);pres("sa hauteur",S[6][4],zt+.25*162.5,.01);pres("en biais : à la hauteur du niveau",S[7][1],zt,.001);
 // Menés là, ils n'entament ni les fermes ni rien d'autre ; le pignon d'un trait tient lieu de ferme de pignon.
 for(const suivis of[[4],[5],[6],[1,3],[1,3,4,5,6]]){const oo=[...o,...suivis.flatMap(i=>S[i])],m=maison({contour:c,pignons:pg,cloisons:C.slice(0,3).flat(),options:oo}),f=recouvrements(m.P,.04).filter(t=>!ADMIS.has(genresDe(t))||genresDe(t)==="Ferme Ferme");if(f.length)dire("murs menés sous le plafond",suivis.join(),f.length,f.slice(0,2).map(t=>genresDe(t)+" de "+t.p.toFixed(2)).join(" ; "));
   const V=plafondDe(c,pg,oo);pres("charnières restantes, murs "+suivis,V.charnieres,suivis.includes(1)?0:2,0);if(suivis.includes(1)&&fermesDe(c,pg,oo).some(f=>f[1]===1))dire("ferme de pignon gardée")}}

// ── Au hasard ──
let refus=0,faits=0;const raisons={};
for(let k=DE;k<DE+N&&rates<12;k++){const H=hasard(k*92821+5),S=4+H(9),w=12*(16+H(25)),l=12*(20+H(29)),ns=H(2)===1,c=ns?rect(0,0,w,l):rect(0,0,l,w),etages=1+H(2),forme=[1,1,2,3][H(4)],p=forme===3?[.25,.3333,.5,.75,1][H(5)]:(1+H(S-1)+(H(3)?0:.5))/12,cote=forme>1?12*(1+H(6)):0,montee=6*(1+H(6)),de=H(2)?0:12*H(Math.floor(l/12)),a=de+12*(6+H(20)),partiel=H(3)>0;
 const o=OPT({pente:S/12,niveaux:etages,sorte:H(3),etages:1+H(2),ss:H(4)===0?1:0,egout:4*H(8),rive:4*H(6),entraxe:[12,16,24][H(3)],poteau:H(2)?104.625:92.625,p1:H(2)?104.625:92.625,mur:MUR===3.5?3.5:0}),pg=ns?[1,0,1,0]:[0,1,0,1],q={forme,p,cote,montee,...(partiel?{de,a}:{})},r0=plafond(o,q),V=plafondDe(c,pg,r0);
 if(!V.fait){refus++;raisons[V.raison]=(raisons[V.raison]||0)+1;continue}faits++;
 const nom=`maison ${k} (${["","ciseaux","cathédrale","plateau"][forme]}, toit ${S}/12, plafond ${(p*12).toFixed(1)}/12, ${w/12} sur ${l/12} pi${ns?", nord-sud":""}${partiel?`, de ${de/12} à ${a/12} pi`:""}, ${etages} niveau${etages>1?"x":""})`;
 const dernier=etages-1,C=[],t=(u,b)=>ns?[w-b,u]:[u,b];
 // Un mur en travers, d'un égout au milieu ou d'un bord à l'autre ; un mur le long du faîte, qui bute contre lui ou s'arrête avant.
 {const u=36+H(Math.max(1,l-90)),b1=H(2)?w/2:w-MUR,A=t(u,MUR),B=t(u,b1);C.push([...A,...B,3.5,0,dernier])}{const b=MUR+30+H(Math.floor(w/2-MUR-36)),u=ns?C[0][1]:C[0][0],A=t(MUR,b),B=t(H(2)?u-1.75:Math.max(MUR,u-20-H(60)),b);if(Math.hypot(A[0]-B[0],A[1]-B[1])>30&&H(3))C.push([...A,...B,3.5,0,dernier])}
 const SS=sousToitDe(c,pg,C.flat(),r0,dernier),suivis=[];for(const s of SS)if(H(2)&&s.slice(1).some((v,i)=>i<2&&Math.abs(v-SS[0][1])>.05))suivis.push(s);
 verifier(nom,{contour:c,pignons:pg,options:o},q,{fini:k%4===0});
 // Avec ses murs intérieurs et ses pignons menés jusqu'en haut.
 const oo=[...r0,...suivis.flat()],base=maison({contour:c,pignons:pg,cloisons:C.flat(),options:r0}),m=maison({contour:c,pignons:pg,cloisons:C.flat(),options:oo}),deja=new Set(recouvrements(base.P,.05).map(t=>genresDe(t))),f=recouvrements(m.P,.05).filter(t=>{const g=genresDe(t);return!ADMIS.has(g)&&!deja.has(g)||g==="Ferme Ferme"});
 if(f.length)dire(nom,"avec les murs",suivis.map(s=>s[0]).join(),"se traversent",f.length,f.slice(0,2).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "))}
console.log(`   ${rates?"ÉCHOUÉ":"réussi"}  ${fermes} fermes en pente, ${mesures} hauteurs mesurées sous l'entrait ; au hasard : ${faits} maisons, ${refus} refusées (${Object.entries(raisons).map(([r,n])=>`raison ${r} : ${n}`).join(", ")}) ; ${rates} écart${rates>1?"s":""}`);if(rates)process.exit(1)}
