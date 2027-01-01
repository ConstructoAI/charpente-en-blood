// Les toits tout en fermes : croupes portées par une ferme maîtresse, jonctions d'ailes, fermes de noue.
//   node essais/moteur/fermes.mjs [nombre] [première] [forme]
// D'abord des toits comptés à la main. Puis des maisons au hasard, et pour chacune : chaque bout de ferme porte sur un mur, une ferme
// maîtresse ou un versant ; sous les panneaux, jamais plus de 24 po entre deux membrures ; leurs joints tombent sur une membrure ; le dessus
// des fermes reste sous les panneaux ; aucune pièce n'en traverse une autre ; les mesures du toit sont celles du toit en chevrons.
import {M,conflits,reunir,sommets} from "./etages.mjs"; import {batir,toitsDe,enveloppeDe,rect} from "./niveaux.mjs"; import {pathToFileURL} from "node:url";
const{x,mettre,F,al}=M,so=al(80*3000);
export const SORTES=["régulière","pignon","tronquée","maîtresse de croupe","maîtresse de jonction","empannon","empannon faîtier","ferme de noue","demi-ferme"];
// Les fermes de la maison, telles que la page les reçoit.
export function disposition(contour,pignons,options){const n=x.c_disposition(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),so,60000),v=F(so,n*20);return Array.from({length:n},(_,i)=>{const q=[...v.slice(i*20,i*20+20)];return{toit:q[0],sorte:q[1],plis:q[2],portee:q[3],haut:q[4],plat:q[5],talons:[q[6],q[7]],pente:q[8],debords:[q[9],q[10]],bouts:[[q[11],q[12]],[q[13],q[14]]],appuis:[q[15],q[16]],modele:q[17],monte:q[18],leve:q[19]}})}
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const bords=c=>{const n=c.length/2;return Array.from({length:n},(_,i)=>{const j=(i+1)%n,X=c[i*2],Y=c[i*2+1],dx=c[j*2]-X,dy=c[j*2+1]-Y,l=Math.hypot(dx,dy);return{x:X,y:Y,u:[dx/l,dy/l],l}})};
const mesurer=(q,X,Y)=>[(X-q.x)*q.u[0]+(Y-q.y)*q.u[1],-(X-q.x)*q.u[1]+(Y-q.y)*q.u[0]];
// Tourne et retourne un contour, pour que rien ne dépende de son orientation.
const tourner=(c,k)=>{let p=[];for(let i=0;i<c.length;i+=2)p.push([c[i],c[i+1]]);if(k&4)p=p.map(([a,b])=>[-a,b]).reverse();for(let j=0;j<(k&3);j++)p=p.map(([a,b])=>[-b,a]);const x0=Math.min(...p.map(v=>v[0])),y0=Math.min(...p.map(v=>v[1]));return p.flatMap(([a,b])=>[a-x0,b-y0])};
export const FORMES={rectangle:H=>{const w=[96,120,144,168,192,216,240,264,288,312,336,360,384,420,480][H(15)]+[0,0,0,6,13.5][H(5)];return rect(0,0,w+24*H(16)+[0,0,7,12][H(4)],w)}};
export function maisonDe(k,forme){const H=hasard(k*15485863+11),noms=Object.keys(FORMES),nom=forme??noms[H(noms.length)],c=tourner(FORMES[nom](H),H(8)),n=c.length/2;
 const o={niveaux:1,sorte:H(3),ss:0,pente:(2+H(11))/12,egout:4*H(8),rive:4*H(7),entraxe:[12,16,24][H(3)],prof:11.875,s0:H(2),poteau:92.625,recul:H(4)?0:24*(1+H(6))};
 const pig=Array.from({length:n},()=>H(3)===0?1:0),existants=[];if(H(5)===0){const i=H(n);pig[i]=2;existants.push(i)}
 return{k,nom,niveaux:[c],o,pig,existants,H}}

// Étendue d'un solide sur la verticale d'un point.
const verticale=(q,X,Y)=>{let a=-1e9,b=1e9;for(let i=0;i<8;i++){if(q.d[i]>9e5)continue;const[n0,n1,n2]=q.n[i],r=q.d[i]-n0*X-n1*Y;if(Math.abs(n2)<1e-6){if(r<0)return null}else if(n2>0)b=Math.min(b,r/n2);else a=Math.max(a,r/n2)}return b-a>.02?[a,b]:null};
// Range des pièces dans des casiers de 2 pi, pour retrouver vite celles d'un point.
const casiers=P=>{const C=new Map;for(const q of P)for(let i=Math.floor(q.bas[0]/24);i<=Math.floor(q.haut[0]/24);i++)for(let j=Math.floor(q.bas[1]/24);j<=Math.floor(q.haut[1]/24);j++){const k=i*4096+j;if(!C.has(k))C.set(k,[]);C.get(k).push(q)}return(X,Y)=>C.get(Math.floor(X/24)*4096+Math.floor(Y/24))??[]};

/// Les propriétés d'un toit tout en fermes. Rend la liste de ce qui cloche.
export function verifier(m,D,H,points=120){const fautes=[],dire=(...t)=>fautes.push(t.join(" ")),T=toitsDe(m.contour,m.pignons,m.options),P=m.P.filter(q=>q.genre==="PanneauToit"),B=m.P.filter(q=>q.genre==="Ferme"),feuilles=casiers(P),bois=casiers(m.P.filter(q=>["Ferme","Traverse","Bordure"].includes(q.genre)));
 // 1. Autant de fermes posées que de fermes annoncées.
 const rangs=new Set(B.map(q=>q.rang)).size;if(rangs!==D.length)dire("fermes annoncées",D.length,"posées",rangs);
 // 2. Chaque bout est porté.
 const face=(f,p)=>{const[a,b]=f.bouts,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];return[(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],Math.abs(-(p[0]-a[0])*u[1]+(p[1]-a[1])*u[0]),l]};
 D.forEach((f,i)=>{for(let e=0;e<2;e++){const a=f.appuis[e],p=f.bouts[e],nom=`ferme ${i} (${SORTES[f.sorte]}), bout ${e}`;
   if(a===-1){const t=T[f.toit].cotes.filter(q=>q.sorte===0),B=bords(T[f.toit].contour);if(!T[f.toit].cotes.some((q,j)=>{if(q.sorte!==0)return false;const[s,d]=mesurer(B[j],...p);return Math.abs(d)<1.1&&s>-.1&&s<B[j].l+.1}))dire(nom,"hors des murs",p.map(v=>v.toFixed(2)).join())}
   else if(a>=0){const g=D[a];if(!g||g.toit!==f.toit||a>=i){dire(nom,"porteur",a);continue}
    if(g.sorte===6){const l=Math.hypot(f.bouts[1][0]-f.bouts[0][0],f.bouts[1][1]-f.bouts[0][1])||1,u=[(f.bouts[1][0]-f.bouts[0][0])/l,(f.bouts[1][1]-f.bouts[0][1])/l],[s,d,lg]=face(g,[f.bouts[0][0]+u[0]*f.monte,f.bouts[0][1]+u[1]*f.monte]);if(d>.86||s<0||s>lg+1)dire(nom,"loin de l'empannon faîtier",d.toFixed(3),s.toFixed(1),lg.toFixed(1))}
    else if(g.sorte===3||g.sorte===4){const[s,d,l]=face(g,p);if(Math.abs(d-.75*g.plis-.0625)>.03||s<-.1||s>l+.1)dire(nom,"à",d.toFixed(3),"de l'axe de la ferme maîtresse, à",s.toFixed(1),"sur",l.toFixed(1))}
    else dire(nom,"porté par une",SORTES[g.sorte])}
   else if(a!==-2||f.sorte!==7)dire(nom,"appui",a)}
  if(f.sorte===3||f.sorte===4?f.plis<2:f.plis!==1)dire("ferme",i,"à",f.plis,"plis")});
 // 3. Le dessus des fermes touche les panneaux sans les traverser.
 for(const q of B){let pire=0;for(const s of sommets(q))for(const f of feuilles(s[0],s[1])){const v=verticale(f,s[0],s[1]);if(v)pire=Math.max(pire,s[2]-v[0])}if(pire>.03){dire("membrure au-dessus des panneaux, de",pire.toFixed(3),"à",q.bas.map(v=>v.toFixed(1)).join());break}}
 // Un toit qui n'a que des fermes ordinaires est resté celui d'avant.
 if(!D.some(f=>f.sorte>1))return Object.assign(fautes,{joints:0,travers:0});
 // 4. Sous les panneaux, jamais plus de 24 po d'une membrure à l'autre, dans un sens ou dans l'autre. Un versant finit à ses arêtes.
 const toucher=(X,Y,z)=>bois(X,Y).some(q=>{const v=verticale(q,X,Y);return v&&Math.abs(v[1]-z)<.35}),autour=(X,Y,z,dx,dy,dz)=>toucher(X,Y,z)||toucher(X-dx*.1,Y-dy*.1,z-dz*.1)||toucher(X+dx*.1,Y+dy*.1,z+dz*.1);
 const marcher=(X,Y,z,dx,dy,dz,t)=>{for(let d=0;d<40;d+=.25){const x1=X+dx*d,y1=Y+dy*d,z1=z+dz*d;if(t?autour(x1,y1,z1,...t):toucher(x1,y1,z1))return d;const f=feuilles(x1,y1).map(q=>verticale(q,x1,y1)).filter(Boolean);if(f.length?!f.some(v=>Math.abs(v[0]-z1)<.1):!feuilles(x1+dx*.3,y1+dy*.3).some(q=>verticale(q,x1+dx*.3,y1+dy*.3)))return d}return 40};
 let loin=0,ou;const plans=P.map(q=>{const k=q.n.findIndex(n=>n[2]<-.1),n=q.n[k].map(v=>-v),g=Math.hypot(n[0],n[1]);return{q,t:[-n[0]/g,-n[1]/g],u:[n[1]/g,-n[0]/g],s:g/n[2]}});
 if(P.length)for(let j=0;j<points;j++){const{q,t,u,s}=plans[H(plans.length)],X=q.bas[0]+(q.haut[0]-q.bas[0])*(H(1000)+.5)/1e3,Y=q.bas[1]+(q.haut[1]-q.bas[1])*(H(1000)+.5)/1e3,v=verticale(q,X,Y);if(!v||!T.some(r=>{let d=false;const B=bords(r.contour);for(const e of B){const y1=e.y,y2=e.y+e.u[1]*e.l;if((y1>Y)!==(y2>Y)&&X<e.x+(Y-y1)/(y2-y1)*(e.u[0]*e.l))d=!d}return d}))continue;
  // Entre le bout des empannons et la ferme maîtresse, il y a 1/16 po : on cherche un peu en amont et en aval.
  const w=[...t,s],a=marcher(X,Y,v[0],u[0],u[1],0,w)+marcher(X,Y,v[0],-u[0],-u[1],0,w);if(a<=24.6)continue;const b=marcher(X,Y,v[0],t[0],t[1],s)+marcher(X,Y,v[0],-t[0],-t[1],-s);if(Math.min(a,b)>24.1){const d=Math.min(a,b);if(d>loin){loin=d;ou=[X,Y]}}}
 if(loin)dire("sous les panneaux,",loin.toFixed(1),"po sans appui en",ou.map(v=>v.toFixed(1)).join());
 // 5. Les joints d'about tombent sur une membrure ; au-dessus d'une ferme maîtresse, le versant de croupe repose sur les plats, en travers.
 let libres=0,joints=0,travers=0,exemple;for(const{q,t,u,s}of plans){const S=sommets(q);for(let i=0;i<8;i++){if(q.d[i]>9e5||Math.abs(q.n[i][0]*u[0]+q.n[i][1]*u[1])<.999)continue;const sens=Math.sign(q.n[i][0]*u[0]+q.n[i][1]*u[1]),L=S.filter(p=>Math.abs(p[0]*q.n[i][0]+p[1]*q.n[i][1]+p[2]*q.n[i][2]-q.d[i])<.01);if(L.length<3)continue;
   const e=L.map(p=>[p[0]*t[0]+p[1]*t[1],p]).sort((a,b)=>a[0]-b[0]),a=e[0][1],b=e.at(-1)[1],l=e.at(-1)[0]-e[0][0];if(l<2)continue;
   for(const k of[.1,.5,.9]){const X=a[0]+(b[0]-a[0])*k+sens*u[0]*.06,Y=a[1]+(b[1]-a[1])*k+sens*u[1]*.06,w=q.n.findIndex(n=>n[2]<-.1),z=(q.d[w]-q.n[w][0]*(X-sens*u[0]*.1)-q.n[w][1]*(Y-sens*u[1]*.1))/q.n[w][2];
    // Il n'y a de joint que si une autre feuille continue le même plan ; une feuille taillée en pointe compte plusieurs pièces du même rang.
    const x1=X+sens*u[0]*.8,y1=Y+sens*u[1]*.8;if(!feuilles(x1,y1).some(f=>{const v=verticale(f,x1,y1);return f.rang!==q.rang&&v&&Math.abs(v[0]-z)<.05&&f.n.some((n,i)=>n[2]<-.1&&Math.abs(n[0]-q.n[w][0])+Math.abs(n[1]-q.n[w][1])<.01)}))continue;joints++;
    if([-.7,-.35,0,.35,.7].some(d=>toucher(X+u[0]*d,Y+u[1]*d,z)))continue;
    if(marcher(X,Y,z,t[0],t[1],s)+marcher(X,Y,z,-t[0],-t[1],-s)<=24.1){travers++;continue}libres++;exemple??=[X,Y]}}}
 if(libres)dire("joints de panneaux sans appui :",libres,"points sur",joints,"dont",exemple.map(v=>v.toFixed(1)).join());
 return Object.assign(fautes,{joints,travers})}

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){let rates=0;
 // ── Comptés à la main, d'après le plan de montage publié par Cecobois : portée de 24 pi, maîtresses à 4 pi, tronquées à 6, 8 et 10 pi.
 const compter=(nom,contour,pig,voulu,o={})=>{const m=batir({niveaux:[contour],o:{niveaux:1,sorte:0,pente:.5,egout:16,rive:12,...o}},pig),D=disposition(m.contour,m.pignons,m.options),n=Array(9).fill(0);D.forEach(f=>n[f.sorte]++);const f=verifier(m,D,hasard(3),400);if(n.join()!==voulu.join()||f.length){rates++;console.log(nom,": obtenu",n.join(),"voulu",voulu.join(),f.join(" ; "))}return D};
 //                                                            rég pig tron FMc FMj emp faî noue demi
 compter("40 x 24, quatre versants",rect(0,0,480,288),[0,0,0,0],[9,0,6,2,0,26,4,0,0]);
 compter("40 x 24, trois versants",rect(0,0,480,288),[0,0,0,1],[14,1,3,1,0,13,2,0,0]);
 compter("24 x 40, trois versants",rect(0,0,288,480),[1,0,0,0],[14,1,3,1,0,13,2,0,0]);
 compter("32 x 24, quatre versants",rect(0,0,384,288),[0,0,0,0],[5,0,6,2,0,26,4,0,0]);
 // Carré de 40 pi : recul de 8 pi, tronquées à 10, 12, 14, 16 et 18 pi, une seule pointe ; au coin, trois empannons de côté.
 compter("40 x 40, quatre versants",rect(0,0,480,480),[0,0,0,0],[1,0,10,2,0,50,4,0,0]);
 // Recul demandé de 6 pi au lieu de 4.
 {const D=compter("40 x 24, recul de 6 pi",rect(0,0,480,288),[0,0,0,0],[9,0,4,2,0,30,4,0,0],{recul:72}),g=D.filter(f=>f.sorte===3).map(f=>Math.min(f.bouts[0][0],480-f.bouts[0][0]));if(g.some(v=>Math.abs(v-72.75)>.01)){rates++;console.log("recul",g)}}
 // ── Au hasard.
 const N=+process.argv[2]||300,de=+process.argv[3]||0,forme=process.argv[4];let cas=0,tout=0,chevrons=0,pieces=0,fermes=0,joints=0,travers=0;const par={};
 for(let k=de;k<de+N&&rates<8;k++){const c=maisonDe(k,forme),dire=(...t)=>{rates++;console.log("maison",k,c.nom,...t)},m=batir(c,c.pig),r=m.contour,E=enveloppeDe(r,m.pignons,m.baies,m.options).toits;cas++;pieces+=m.n;
  if(m.P.some(q=>[...q.bas,...q.haut,q.longueur].some(v=>!isFinite(v)))){dire("pièce sans dimensions");continue}
  const D=disposition(r,m.pignons,m.options);fermes+=D.length;
  // Les mesures du toit ne dépendent pas de ce qui le porte.
  const o2=[...m.options];o2[26]=-1;const E2=enveloppeDe(r,m.pignons,m.baies,o2).toits;if(E.some((e,i)=>e.slice(0,11).some((v,j)=>Math.abs(v-E2[i][j])>.01*Math.max(1,v)*.1))){dire("enveloppe",E.map(e=>e.map(v=>v.toFixed(1)).join()).join(" | "),"au lieu de",E2.map(e=>e.map(v=>v.toFixed(1)).join()).join(" | "));continue}
  const surface=m.P.reduce((s,q)=>s+(q.genre==="PanneauToit"?q.surface:0),0)/144,voulue=E.reduce((s,e)=>s+e[1],0);if(Math.abs(surface-voulue)>.02*voulue){dire("panneaux",surface.toFixed(1),"au lieu de",voulue.toFixed(1));continue}
  const t=par[c.nom]??=[0,0];t[1]++;if(E.some(e=>e[11]>0)){chevrons++;if(process.env.DETAIL)console.log("maison",k,c.nom,"garde",E.map(e=>e[11].toFixed(0)).join("+"),"pi² de chevrons sur",E.map(e=>e[1].toFixed(0)).join("+"));continue}tout++;t[0]++;
  const f=verifier(m,D,c.H);joints+=f.joints;travers+=f.travers;if(f.length){dire(f.slice(0,4).join("\n     "));continue}
  const g=conflits(m.P,m.P,4,.04).filter(([,p])=>p.paire.some(q=>["Ferme","PanneauToit","Traverse","Bordure"].includes(q.genre)));if(g.length)dire("conflits",g.length,g.slice(0,3).map(([t,p])=>t+" @"+p.join()).join("\n     "))}
 console.log("maisons",cas,"tout en fermes",tout,"avec chevrons",chevrons,"fermes",fermes,"pièces",pieces,"points de joint",joints,"dont en travers",travers,"ratées",rates);console.log(Object.entries(par).map(([n,[a,b]])=>`${n} ${a}/${b}`).join(", "));if(rates)process.exit(1)}
