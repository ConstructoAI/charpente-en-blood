// Les murs préfabriqués, coupés en sections : node essais/moteur/sections.mjs [nombre] [première]
// D'abord un mur compté à la main, puis des maisons au hasard dont les murs reçoivent des joints, possibles ou non. À chaque joint, rien ne passe
// d'une section à l'autre, sauf le rang du haut de la sablière ; chacune finit sur son poteau ; et le reste du mur ne change pas.
import {M,OPT,maison,reunir} from "./etages.mjs";import {auHasard,batir,rect} from "./niveaux.mjs";import {recouvrements,genresDe} from "./hauteurs.mjs";import {sommets} from "./moteur.mjs";
const{x,mettre,F,U,al}=M,N=+process.argv[2]||150,DE=+process.argv[3]||0,NO=196608,f=v=>+v.toFixed(3),vus={},fautes={};let ratees=0;
const verifier=(quoi,bon,detail)=>{vus[quoi]=(vus[quoi]||0)+1;if(!bon){ratees++;(fautes[quoi]??=[]).push(detail)}};
const octets=n=>Buffer.from(new Uint8Array(x.memory.buffer,M.pp,n*M.T[0])),vider=()=>new Uint8Array(x.memory.buffer,M.pp,M.T[0]*M.CP).fill(0);
// Les joints d'un mur, quatre par enregistrement, à la suite des options.
export const joints=(mur,l)=>{const r=[];for(let i=0;i<l.length;i+=4)r.push(NO+mur,...[0,1,2,3].map(k=>l[i+k]??0));return r};
const cotesDe=c=>{const n=c.length/2;return Array.from({length:n},(_,i)=>{const j=(i+1)%n,X=c[i*2],Y=c[i*2+1],l=Math.hypot(c[j*2]-X,c[j*2+1]-Y);return{x:X,y:Y,l,u:[(c[j*2]-X)/l,(c[j*2+1]-Y)/l]}})};
const couvert=(l,a,b)=>{let r=0;for(const q of l)r+=Math.max(0,Math.min(b,q.s1)-Math.max(a,q.s0));return r},somme=(l,g)=>l.reduce((s,q)=>s+g(q),0);

// La même maison, et la liste des joints que le moteur rend à la suite des étapes : un objet par mur, ses joints de gauche à droite.
const pi=al(4000);
export function coupee({contour,pignons,baies=[],cloisons=[],escaliers=[],options}){const k=x.c_batir(...mettre(0,contour),...mettre(1,pignons,true),...mettre(2,baies),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,options),M.pp,M.CP,pi,1000),v=F(pi,1000),J=new Map(),P=[];
 for(let i=0;i<v[97];i++){const no=v[98+i*2];if(!J.has(no))J.set(no,[]);J.get(no).push(v[99+i*2])}for(let i=0;i<Math.min(k,M.CP);i++)P.push(M.piece(i));return{P,J}}
const SECTIONS=l=>[NO+1024,l,0,0,0],serres={n:0,plus:0};

// ── Un mur de 40 pi, compté à la main ──
// Deux sections de 20 pi, poteaux aux 16 po, sans ouverture. Sans joint : 31 rangs de 0 à 480, dont les deux bouts. Le poteau courant du joint cède la
// place à deux autres : un de plus. La lisse et le rang du bas, qu'on ne trouve pas en 20 pi, se coupent encore une fois dans chaque section.
{const contour=rect(0,0,480,336),pignons=[0,1,0,1],base=OPT(),P=l=>maison({contour,pignons,options:[...base,...l]}).P.filter(q=>q.mur===0),A=P([]),B=P(joints(0,[240])),de=(l,g)=>l.filter(q=>q.genre===g).sort((a,b)=>a.s0-b.s0);
 verifier("un poteau de plus par joint",de(B,"Poteau").length===de(A,"Poteau").length+1,`${de(A,"Poteau").length} puis ${de(B,"Poteau").length}`);
 verifier("la lisse coupée au joint et aux 16 pi",de(B,"Lisse").map(q=>f(q.s0)).join()==="0,192,240,432"&&f(de(B,"Lisse").at(-1).s1)===480,de(B,"Lisse").map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 const S=de(B,"Sabliere"),bas=Math.min(...S.map(q=>q.z0)),un=S.filter(q=>q.z0<bas+.1),deux=S.filter(q=>q.z0>bas+.1);
 verifier("le rang du bas comme la lisse",un.map(q=>f(q.s0)).join()==="0,192,240,432",un.map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 // Le rang du haut part à 5 1/2 po du coin : 176 est le dernier poteau courant à 16 po au moins de 192 et à 16 pi au plus du départ.
 verifier("le rang du haut en liaison",deux.slice(1).every(q=>un.slice(1).every(p=>Math.abs(p.s0-q.s0)>15.99))&&deux.every(q=>q.s1-q.s0<192.01),deux.map(q=>[q.s0,q.s1].map(f)).join(" ; "));
 verifier("dix feuilles de 4 pi",de(B,"PanneauMur").length===10,de(B,"PanneauMur").length);
 // En usine, la section se lève avant que le rang du haut ne la tienne : la lisse se joint à 8 pi, le rang du bas à 16 pi. Un mur de 20 pi, d'un seul tenant, aussi.
 for(const[L,lisse,rang]of[[480,"0,96,240,336","0,192,240,432"],[240,"0,96","0,192"]]){const C=maison({contour:rect(0,0,L,336),pignons,options:[...base,...SECTIONS(240)]}).P.filter(q=>q.mur===0),z=Math.min(...de(C,"Sabliere").map(q=>q.z0));
  verifier("en usine, la lisse et le rang du bas ne se joignent pas au même poteau",de(C,"Lisse").map(q=>f(q.s0)).join()===lisse&&de(C,"Sabliere").filter(q=>q.z0<z+.1).map(q=>f(q.s0)).join()===rang,`mur de ${L/12} pi : lisse ${de(C,"Lisse").map(q=>f(q.s0))}, rang du bas ${de(C,"Sabliere").filter(q=>q.z0<z+.1).map(q=>f(q.s0))}`)}}

// ── Les joints que le moteur choisit ──
// Le moins de sections, aucune de plus de 20 pi ; un joint là où finit une feuille de 4 pi ; des longueurs voisines. Une ouverture au milieu le repousse,
// et des joints saisis, même aucun, l'emportent.
{const pignons=[0,1,0,1],de=(L,plus=[],baies=[],l=240,o={})=>{const{J}=coupee({contour:rect(0,0,L,336),pignons,baies,options:[...OPT(o),...SECTIONS(l),...plus]});return(J.get(0)||[]).map(f).join()};
 for(const[L,bon]of[[228,""],[240,""],[252,"96,144"],[336,"144,192"],[384,"192"],[432,"192,240"],[480,"240"],[576,"192,384"],[720,"240,480"],[960,"240,480,720"]]){const r=de(L);verifier("les joints choisis d'un mur sans ouverture",bon.split(",").includes(r)||bon===r,`mur de ${L/12} pi : ${r}`)}
 verifier("une section plus courte, si on le demande",de(480,[],[],144)==="96,192,288,384"||de(480,[],[],144)==="144,240,336"||de(480,[],[],144)==="144,288,384"||de(480,[],[],144)==="96,192,336"||de(480,[],[],144)==="96,240,384"||de(480,[],[],144)==="144,240,384"||de(480,[],[],144)==="144,288,432",de(480,[],[],144));
 verifier("une porte au milieu repousse le joint",(r=>r.length===2&&r.every(s=>s<=213.5-3||s>=251.5+3))(de(480,[],[0,218.5,246.5,0,0]).split(",").map(Number)),de(480,[],[0,218.5,246.5,0,0]));
 verifier("des joints saisis l'emportent",de(480,joints(0,[144,336]))==="144,336",de(480,joints(0,[144,336])));
 verifier("même aucun",de(480,joints(0,[0]))==="",de(480,joints(0,[0])));
 verifier("sans demande, aucun joint",!coupee({contour:rect(0,0,480,336),pignons,options:OPT()}).J.size,"");
 // Une porte de garage de 18 pi dans une section de 16 pi au plus : elle reste entière, et rien ne se bloque.
 verifier("une ouverture plus large qu'une section reste entière",(r=>r.every(s=>s<=129||s>=351))(de(480,[],[0,132,348,0,0],192).split(",").map(Number)),de(480,[],[0,132,348,0,0],192))}

// ── Ce qui n'est pas un joint ne change rien ──
{const c=auHasard(5),r=reunir(c.niveaux),o=OPT({...c.o,cotes:r.cotes}),avec=l=>{vider();return octets(maison({contour:r.contour,options:[...o,...l]}).n)},tenu=avec([]);
 for(const[quoi,l]of[["un mur qui n'existe pas",joints(200,[96])],["un joint au coin",joints(0,[6])],["un joint au-delà du mur",joints(0,[9000])],["un joint à zéro",joints(0,[0,0])],["un nombre absurde",[NO,NaN,-40,1e9,Infinity]],["le mur d'un niveau absent",joints(256*3+2,[96])]])verifier("sans joint possible, rien ne change",!Buffer.compare(avec(l),tenu),quoi)}

// ── Les murs en angle ou en pointe, et les murs intérieurs ──
// Aux mêmes endroits, la même règle ; les deux rangs de la sablière suivent la pente, et celui du haut couvre le joint.
{const contour=rect(0,0,480,336),pignons=[0,1,0,1],cl=[5.5,168,474.5,168,3.5,1,0,240,5.5,240,166.25,3.5,0,0],hauts=[[0,97.125,145.125,0,0],[1,97.125,97.125,168,180],[2,145.125,145.125,0,0],[3,120,97.125,0,0],[4,120,97.125,0,0]];
 for(const E of[12,16,24])for(const L of[[[0,[240]],[1,[96]],[2,[192,384]],[3,[120]],[4,[240]]],[[0,[90.5]],[1,[168]],[2,[240]],[3,[250.25]],[4,[100,210]],[5,[96]]]]){const base={contour,pignons,cloisons:cl},o=[...OPT({entraxe:E}),...hauts.flat()],A=maison({...base,options:o}).P,B=maison({...base,options:[...o,...L.flatMap(([no,l])=>joints(no,l))]}).P;
  for(const[no,l]of L){const a=A.filter(q=>q.mur===no),b=B.filter(q=>q.mur===no),ici=`mur ${no}, joints à ${l}, aux ${E} po`,S=b.filter(q=>q.genre==="Sabliere").sort((p,q)=>p.s0-q.s0);
   for(const s of l){const P=b.filter(q=>q.genre==="Poteau"&&q.creux<.01);verifier("un mur en angle ou intérieur : deux poteaux au joint",P.some(q=>Math.abs(q.s1-s)<.01)&&P.some(q=>Math.abs(q.s0-s)<.01),ici);
    verifier("un mur en angle ou intérieur : rien ne passe, sauf un rang",!b.some(q=>q.genre!=="Sabliere"&&q.s0<s-.02&&q.s1>s+.02)&&S.filter(q=>q.s0<s-.02&&q.s1>s+.02).length===(no===1&&s===168?0:1),`${ici} : ${b.filter(q=>q.s0<s-.02&&q.s1>s+.02).map(q=>q.genre+" "+[q.s0,q.s1].map(f))}`)}
   for(const g of["Lisse","Sabliere"])verifier("un mur en angle ou intérieur : autant de bois couché",Math.abs(somme(a.filter(q=>q.genre===g),q=>q.s1-q.s0)-somme(b.filter(q=>q.genre===g),q=>q.s1-q.s0))<.05,`${ici} : ${g}`);
   verifier("un mur en angle ou intérieur : 16 pi au plus",b.every(q=>!["Lisse","Sabliere"].includes(q.genre)||Math.hypot(q.haut[0]-q.bas[0],q.haut[1]-q.bas[1])<192.1),ici)}
  const g=l=>{const r={};for(const t of recouvrements(l.filter(q=>q.mur<5&&q.genre!=="Pied")))r[genresDe(t)]=(r[genresDe(t)]||0)+1;return r},u=g(A),v=g(B);for(const n in v)verifier("un mur en angle ou intérieur : rien ne se traverse",v[n]<=(u[n]||0),`${n}, ${u[n]||0} puis ${v[n]}, aux ${E} po`);verifier("un mur en angle ou intérieur : rien ne se traverse",true)}}

// ── Les poteaux d'un pignon, contre un bâtiment existant ──
// Leur tête suit le toit, et leur longueur est celle du côté le plus long, où le toit monte : c'est ce que la fiche du pignon dit de couper.
for(const[pente,existants,pignons,sens]of[[3/12,[2],[0,1,2,1],1],[6/12,[2],[0,1,2,1],1],[3/12,[0],[2,1,0,1],-1]])for(const q of maison({contour:rect(0,0,288,192),pignons,existants,options:OPT({pente})}).P.filter(q=>q.genre==="PetitPoteau"&&q.z0>90)){
 const S=sommets(q),H=s=>Math.max(...S.filter(p=>Math.abs(p[1]-s)<.01).map(p=>p[2]))-q.z0,Y=S.map(p=>p[1]),[g,d]=[H(Math.min(...Y)),H(Math.max(...Y))];
 verifier("un poteau de pignon se coupe à la pente du toit, et se mesure du côté le plus long",Math.abs(Math.max(g,d)-q.longueur)<.01&&Math.abs((d-g)*sens-1.5*pente)<.01,`pente ${pente*12}/12, mur ${q.mur}, à ${f(q.s0)} : ${f(g)} et ${f(d)}, longueur ${f(q.longueur)}`)}

// ── Une poutre qui entre dans un mur ──
// Des poteaux d'appui la portent : aucun joint n'y tombe, qu'il soit saisi ou choisi. Sous un étage, elle interrompt aussi la sablière, et le joint s'en
// tient à un entraxe (9.23.11.4. 1)). Chaque bout de section garde son poteau de pleine hauteur.
{const contour=rect(0,0,480,336),pignons=[0,1,0,1],poche=l=>{let fin=null,r=null;for(const q of l.filter(q=>q.genre==="Sabliere").sort((p,q)=>p.s0-q.s0)){if(fin!=null&&q.s0>fin+.5)r=[fin,q.s0];fin=Math.max(fin??-1e9,q.s1)}return r};
 for(const E of[12,16,24])for(const l of[144,168,240])for(const etage of[0,1])for(let x=100;x<=380;x+=35){const base={contour,pignons,cloisons:[x,5.5,x,330.5,4.5,2,0]},o=[...OPT({entraxe:E,niveaux:1+etage}),65536+4,9.25,96,0,0],loin=etage?E:1.5,ici=`poutre à ${x} po, ${etage?"sous un étage":"sous le toit"}, poteaux aux ${E}, sections de ${l}`,{P,J}=coupee({...base,options:[...o,...SECTIONS(l)]});
  for(const no of[0,2]){const m=P.filter(q=>q.mur===no),court=m.filter(q=>q.genre==="Poteau"&&q.z0<2&&q.z1<90),t=court.length?[Math.min(...court.map(q=>q.s0)),Math.max(...court.map(q=>q.s1))]:null,s=J.get(no)||[],plein=m.filter(q=>q.genre==="Poteau"&&q.z1-q.z0>92);verifier("des poteaux d'appui sous une poutre",court.length===3,`${ici}, mur ${no} : ${court.length}`);verifier("sous un étage, elle interrompt la sablière",!!poche(m)===!!etage,`${ici}, mur ${no} : ${poche(m)}`);if(!t)continue;
   verifier("aucun joint choisi contre une poutre",s.length>0&&s.every(s=>s<=t[0]-loin+.01||s>=t[1]+loin-.01),`${ici}, mur ${no} : poche de ${t.map(f)}, joints à ${s.map(f)}`);
   verifier("un poteau de pleine hauteur à chaque bout de section",s.every(s=>plein.some(q=>Math.abs(q.s1-s)<.01)&&plein.some(q=>Math.abs(q.s0-s)<.01)),`${ici}, mur ${no} : ${s.map(f)}`);
   const saisi=v=>(coupee({...base,options:[...o,...joints(no,[v])]}).J.get(no)||[]).length;if(x===100||x===240)verifier("un joint saisi dans la poche n'est pas fait, plus loin il l'est",!saisi((t[0]+t[1])/2)&&!saisi(t[0]-loin+.5)&&!saisi(t[1]+loin-.5)&&saisi(t[1]+loin)===1&&saisi(t[0]-loin)===1,`${ici}, mur ${no}`)}}}

// ── Les joints choisis, dans des maisons au hasard ──
// Chaque section tient dans 20 pi, sauf celle qu'une ouverture y force ; il n'y en a pas une de trop ; et tout ce qui vaut d'un joint saisi vaut d'eux.
{const possible=(s,s0,s1,w,O)=>s>=Math.max(s0,0)+24-.01&&s<=Math.min(s1,w.l)-24+.01&&!O.some(([a,b])=>s+1.5>a+.01&&s-1.5<b-.01);
 for(let k=DE;k<DE+Math.min(N,120);k++){const c=auHasard(k),cas=`maison ${k}`,A=batir(c),long=[240,192,144][k%3],{P,J}=coupee({contour:A.contour,pignons:A.pignons,baies:A.baies,options:[...A.options,...SECTIONS(long)]});
  c.niveaux.forEach((q,v)=>{if(!q||v===3)return;cotesDe(q).forEach((w,i)=>{const no=256*v+i,a=A.P.filter(q=>q.mur===no),b=P.filter(q=>q.mur===no),l=J.get(no)||[],ici=`${cas}, mur ${no} de ${f(w.l)} po, sections de ${long}`;if(!a.length)return;
   const P0=a.filter(q=>q.genre==="Poteau"||q.genre==="Huisserie"),s0=Math.min(...P0.map(q=>q.s0)),s1=Math.max(...P0.map(q=>q.s1)),H=a.filter(q=>q.genre==="Linteau"),O=H.map(q=>[q.s0-1.5,q.s1+1.5]),B=[s0,...l,s1],plus=Math.max(...B.slice(1).map((s,i)=>s-B[i]));
   verifier("chaque joint choisi est possible",l.every(s=>possible(s,s0,s1,w,O)),`${ici} : ${l.map(f)}`);
   verifier("rien ne passe d'une section choisie à l'autre",l.every(s=>!b.some(q=>q.genre!=="Sabliere"&&q.s0<s-.02&&q.s1>s+.02)&&b.filter(q=>q.genre==="Sabliere"&&q.s0<s-.02&&q.s1>s+.02).length<=1),`${ici} : ${l.map(f)}`);
   // Dans une section, la lisse et le rang du bas de la sablière ne se joignent pas au même poteau : rien d'autre ne les tient quand on la lève.
   const E=c.o.entraxe,bout=g=>{const t=b.filter(q=>q.genre===g),r=g==="Lisse"?t:t.filter(q=>!t.some(p=>p!==q&&p.s0<(q.s0+q.s1)/2&&p.s1>(q.s0+q.s1)/2&&p.z0<q.z0-.5));return r.filter(q=>r.some(p=>Math.abs(p.s1-q.s0)<.01)&&!l.some(s=>Math.abs(s-q.s0)<.01)).map(q=>q.s0)},jl=bout("Lisse"),jb=bout("Sabliere");
   if(jl.length)verifier("dans une section, la lisse se joint loin du rang du bas",jl.every(s=>jb.every(t=>Math.abs(t-s)>E-.02)),`${ici} : lisse jointe à ${jl.map(f)}, rang du bas à ${jb.map(f)}`);
   // Le moins de sections possible : on avance chaque fois le plus loin qu'on peut, à 1/4 po près.
   const loin=[];let d=s0,force=false;while(s1-d>long+.01){let s=Math.floor((d+long)*4)/4;while(s>=d+24&&!(possible(s,s0,s1,w,O)&&s1-s>=23.9))s-=.25;if(s<d+24){force=true;break}loin.push(s);d=s}
   if(force)verifier("une ouverture trop large force une longue section",true);else{verifier("aucune section trop longue",plus<=long+.05,`${ici} : ${f(plus)} po, joints à ${l.map(f)}`);verifier("pas une section de trop",l.length<=loin.length+1,`${ici} : ${l.length+1} sections, ${loin.length+1} suffisent`);serres.n++;if(l.length>loin.length)serres.plus++}})})}
 // Le moteur ne coupe que sur un poteau courant ou contre une ouverture ; l'essai, n'importe où : il arrive qu'il fasse mieux.
 verifier("presque toujours le moins de sections",serres.plus<=serres.n*.03,`${serres.plus} murs sur ${serres.n} en ont une de plus`)}

// ── Des maisons au hasard ──
const bords={a:0,b:0,n:0,m:0};
for(let k=DE;k<DE+N;k++){const c=auHasard(k),cas=`maison ${k}`,A=batir(c),H=n=>c.H(n),E=c.o.entraxe,D=[];
 const murs=new Map();c.niveaux.forEach((q,v)=>{if(q&&v!==3)cotesDe(q).forEach((w,i)=>murs.set(256*v+i,w))});
 // Un mur sur deux reçoit de un à quatre joints : sur un poteau courant, ou n'importe où.
 const voulus=new Map();for(const[no,w]of murs)if(H(2)){const l=[];for(let i=0;i<1+H(4);i++)l.push(H(3)?E*H(Math.ceil(w.l/E)):H(Math.round(w.l)*4)/4);voulus.set(no,l);D.push(...joints(no,l))}
 const options=[...A.options,...D],B=maison({contour:A.contour,pignons:A.pignons??[],existants:c.existants,baies:A.baies,options});
 // Les mêmes pignons que la maison sans joints.
 const Pa=A.P,Pb=B.P;
 // Hors des murs coupés, rien ne bouge d'un octet : même nombre de pièces, mêmes places.
 const hors=l=>l.filter(q=>!voulus.has(q.mur)).map(q=>[q.genre,q.mur,...q.bas.map(f),...q.haut.map(f)].join()).sort().join("\n");
 verifier("rien ne change hors des murs coupés",hors(Pa)===hors(Pb),cas);
 for(const[no,l]of voulus){const a=Pa.filter(q=>q.mur===no),b=Pb.filter(q=>q.mur===no),w=murs.get(no),ici=`${cas}, mur ${no}`;if(!a.length)continue;
  const P=b.filter(q=>q.genre==="Poteau"&&q.creux<.01),O=a.filter(q=>q.genre==="Huisserie"),zs=Math.min(...a.filter(q=>q.genre==="Sabliere").map(q=>q.z0));
  // Les joints faits : ceux où la lisse et le rang du bas s'arrêtent tous deux, et que l'on a demandés.
  const bas=b.filter(q=>q.genre==="Sabliere"&&q.z0<zs+.1),haut=b.filter(q=>q.genre==="Sabliere"&&q.z0>=zs+.1),faits=[...new Set(l)].filter(s=>bas.some(q=>Math.abs(q.s0-s)<.01)&&P.some(q=>Math.abs(q.s1-s)<.01)&&P.some(q=>Math.abs(q.s0-s)<.01)).sort((p,q)=>p-q);
  const s0=Math.min(...a.filter(q=>q.genre==="Poteau").map(q=>q.s0)),s1=Math.max(...a.filter(q=>q.genre==="Poteau").map(q=>q.s1));
  // Un joint demandé est fait s'il est loin des coins, des ouvertures et des autres : on compte ceux qui devaient l'être.
  const gene=s=>a.some(q=>q.genre==="Linteau"&&s+1.5>q.s0-1.5+.02&&s-1.5<q.s1+1.5-.02),possibles=[...new Set(l)].filter(s=>s>=Math.max(s0,0)+24&&s<=Math.min(s1,w.l)-24&&!gene(s)).sort((p,q)=>p-q),attendus=[];for(const s of possibles)if(!attendus.length||s>=attendus.at(-1)+24-.01)attendus.push(s);
  verifier("les joints possibles sont faits, les autres non",attendus.join()===faits.join(),`${ici} : ${attendus.map(f)} attendus, ${faits.map(f)} faits, sur ${l.map(f)}`);
  for(const s of faits){
   verifier("rien ne passe d'une section à l'autre",!b.some(q=>["Lisse","PanneauMur","Appui","Linteau","Blocage","Poteau","PetitPoteau","Huisserie"].includes(q.genre)&&q.s0<s-.02&&q.s1>s+.02)&&!bas.some(q=>q.s0<s-.02&&q.s1>s+.02),`${ici}, joint à ${f(s)} : ${b.filter(q=>q.s0<s-.02&&q.s1>s+.02&&!haut.includes(q)).map(q=>q.genre+" "+[q.s0,q.s1].map(f))}`);
   verifier("le rang du haut passe par-dessus",haut.some(q=>q.s0<s-.02&&q.s1>s+.02),`${ici}, joint à ${f(s)}`)}
  if(!faits.length)continue;
  // 9.23.11.4. 1) : les joints des deux rangs à un entraxe au moins les uns des autres, partout où un mur de cette longueur le permet.
  const j1=bas.map(q=>q.s0).sort((p,q)=>p-q).slice(1),j2=haut.map(q=>q.s0).sort((p,q)=>p-q).slice(1),serre=j2.filter(s=>j1.some(t=>Math.abs(t-s)<E-.02));verifier("les deux rangs en liaison",!serre.length,`${ici} : rang du haut coupé à ${serre.map(f)}, rang du bas à ${j1.map(f)}, aux ${E} po, mur de ${f(w.l)}`);
  for(const q of[...bas,...haut,...b.filter(q=>q.genre==="Lisse")])verifier("aucune longueur de plus de 16 pi",q.long===undefined?q.s1-q.s0<192.02+2*6:q.long<192.02,`${ici} : ${q.genre} de ${f(q.s1-q.s0)}`);
  // Autant de lisse, de sablière et de panneau qu'avant ; l'entraxe n'est dépassé nulle part où il ne l'était pas.
  for(const g of["Lisse","Sabliere"])verifier("autant de bois couché",Math.abs(somme(a.filter(q=>q.genre===g),q=>q.s1-q.s0)-somme(b.filter(q=>q.genre===g),q=>q.s1-q.s0))<.05,`${ici} : ${g}`);
  const aire=l=>somme(l.filter(q=>q.genre==="PanneauMur"),q=>(q.s1-q.s0)*(q.z1-q.z0));verifier("autant de panneau",Math.abs(aire(a)-aire(b))<aire(a)*.006+20,`${ici} : ${f(aire(a))} puis ${f(aire(b))}`);
  const vide=l=>{const t=l.filter(q=>(q.genre==="Poteau"||q.genre==="Huisserie")&&q.creux<.01).map(q=>(q.s0+q.s1)/2).sort((p,q)=>p-q);return Math.max(0,...t.slice(1).map((s,i)=>s-t[i]))};
  const larges=l=>{const t=[...l.filter(q=>(q.genre==="Poteau"||q.genre==="Huisserie")&&q.creux<.01)].sort((p,q)=>p.s0-q.s0),r=[];for(let i=1;i<t.length;i++){const m=[t[i-1].s1,t[i].s0];if(m[1]-m[0]>E-1.5+.02&&!O.some(h=>h.s0>=m[0]-.1&&h.s1<=m[1]+.1)&&!a.some(q=>q.genre==="Linteau"&&q.s0<m[1]-.1&&q.s1>m[0]+.1))r.push(m.map(f).join("–"))}return r};
  const nv=larges(b).filter(v=>!larges(a).includes(v));verifier("l'entraxe tient jusqu'aux joints",!nv.length,`${ici} : vide de ${nv}, joints à ${faits.map(f)}, aux ${E} po`);
  // Les feuilles repartent d'un joint qui tombe sur un poteau courant : leurs bords trouvent leur poteau aussi souvent que sans joints.
  const seuls=l=>[...new Set(l.filter(q=>q.genre==="PanneauMur"&&q.s0>1&&q.s0<w.l-1).map(q=>f(q.s0-.06)))].filter(s=>!l.some(v=>["Poteau","Huisserie","PetitPoteau"].includes(v.genre)&&v.s0<s+.02&&v.s1>s-.02)),sa=seuls(a),sb=seuls(b);bords.a+=sa.length;bords.b+=sb.length;bords.n+=a.filter(q=>q.genre==="PanneauMur").length;bords.m+=b.filter(q=>q.genre==="PanneauMur").length;}
 // Aucune pièce n'entre dans une autre qui ne s'y trouvait déjà.
 if(k<DE+60){const g=l=>{const r={};for(const t of recouvrements(l.filter(q=>!["Pied","Dalle","Ferme"].includes(q.genre))))r[genresDe(t)]=(r[genresDe(t)]||0)+1;return r},u=g(Pa),v=g(Pb);for(const n in v)if(!/Chevron|Aretier|Noue/.test(n))verifier("aucune pièce n'en traverse une autre",v[n]<=(u[n]||0),`${cas} : ${n}, ${u[n]||0} puis ${v[n]}`)}}
verifier("les bords des feuilles ont leur poteau",bords.b/bords.m<=bords.a/bords.n*1.2+.004,`${bords.b} bords seuls sur ${bords.m} feuilles, contre ${bords.a} sur ${bords.n} sans joints`);
for(const[q,n]of Object.entries(vus))console.log(`${fautes[q]?"ÉCHOUÉ":"réussi"}  ${q} : ${n}${fautes[q]?`, ${fautes[q].length} en défaut\n${fautes[q].slice(0,5).map(t=>"        "+t).join("\n")}`:""}`);
process.exit(ratees?1:0);
