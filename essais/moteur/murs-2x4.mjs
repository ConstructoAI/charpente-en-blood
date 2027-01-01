// Les murs extérieurs en 2 × 4 : le réglage, un garage compté à la main, puis les coins, les linteaux et les appuis de maisons au hasard. Sans
// argument, les autres essais du moteur sont refaits en 2 × 4, sur d'autres maisons.  node essais/moteur/murs-2x4.mjs [nombre] [première]
import {spawnSync} from "node:child_process";import path from "node:path";import {fileURLToPath} from "node:url";
process.env.MUR="4";const {M,OPT,maison,solivage,reunir,sommets}=await import("./etages.mjs"),{auHasard,batir,rect}=await import("./niveaux.mjs");
const{x,F,U,al}=M,N=+process.argv[2]||60,DE=+process.argv[3]||0,EP=3.5,f=v=>+v.toFixed(3),vus={},fautes={};let ratees=0;
const verifier=(quoi,bon,detail)=>{vus[quoi]=(vus[quoi]||0)+1;if(!bon){ratees++;(fautes[quoi]??=[]).push(detail)}};
const cotesDe=c=>{const n=c.length/2;return Array.from({length:n},(_,i)=>{const j=(i+1)%n,X=c[i*2],Y=c[i*2+1],l=Math.hypot(c[j*2]-X,c[j*2+1]-Y);return{x:X,y:Y,l,u:[(c[j*2]-X)/l,(c[j*2+1]-Y)/l]}})};
const place=(w,X,Y)=>[(X-w.x)*w.u[0]+(Y-w.y)*w.u[1],(Y-w.y)*w.u[0]-(X-w.x)*w.u[1]];
const dedans=(c,X,Y)=>{let r=false;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,y1=c[i*2+1],y2=c[j*2+1];if((y1>Y)!==(y2>Y)&&X<c[i*2]+(Y-y1)/(y2-y1)*(c[j*2]-c[i*2]))r=!r}return r};
const auBord=(C,X,Y)=>Math.min(...C.map(w=>{const s=Math.min(Math.max((X-w.x)*w.u[0]+(Y-w.y)*w.u[1],0),w.l);return Math.hypot(X-w.x-w.u[0]*s,Y-w.y-w.u[1]*s)}));
const contient=(q,X,Y,Z)=>X>q.bas[0]-.01&&X<q.haut[0]+.01&&Y>q.bas[1]-.01&&Y<q.haut[1]+.01&&Z>q.bas[2]&&Z<q.haut[2]&&q.d.every((d,i)=>d>9e5||q.n[i][0]*X+q.n[i][1]*Y+q.n[i][2]*Z<=d+.02);
const octets=n=>Buffer.from(new Uint8Array(x.memory.buffer,M.pp,n*M.T[0])),vider=()=>new Uint8Array(x.memory.buffer,M.pp,M.T[0]*M.CP).fill(0);
const BOIS=new Set(["Lisse","Poteau","Huisserie","PetitPoteau","Appui","Sabliere","Blocage"]);

// Le réglage : 3 1/2 donne des 2 × 4. Zéro, 5 1/2 et tout nombre absurde donnent, octet pour octet, les 2 × 6 de toujours.
{const c=auHasard(3),r=reunir(c.niveaux),avec=mur=>{const o=OPT({...c.o,cotes:r.cotes,mur});vider();return{n:maison({contour:r.contour,options:o}).n,o}},tenu=avec(0),six=octets(tenu.n);
 for(const e of[5.5,4,3.49,-3.5,1e9,NaN]){const{n}=avec(e);verifier("tout autre nombre que 3 1/2 : des 2 × 6",n===tenu.n&&!Buffer.compare(octets(n),six),`épaisseur ${e}`)}
 const{n}=avec(EP);verifier("3 1/2 : des 2 × 4",Buffer.compare(octets(n),six)!==0,"rien ne change")}

// Un garage de 24 pi sur 24 sans ouverture, compté à la main : aux coins, un mur sur deux s'arrête à la face de l'autre. Il y a donc quatre
// épaisseurs de mur de moins que le tour, à la lisse et au premier rang de sablière comme au second.
{const contour=rect(0,0,288,288),s=al(1024),metre=(n,de,a)=>{x.c_metre(M.pp,n,de,a,s,180);const v=F(s,180);return Array.from({length:45},(_,i)=>({nombre:v[i*4],pieds:v[i*4+1],pmp:v[i*4+2]}))},achat=(n,w)=>{x.c_achat(M.pp,n,w,0,0,256,s,6);return[...U(s,6)]};
 for(const[mur,nom]of[[EP,4],[0,6]]){const ep=mur||5.5,{n,P}=maison({contour,pignons:[1,0,1,0],options:OPT({mur})}),t=metre(n,0,256),tour=(4*288-4*ep)/12,cas=`en 2 × ${nom}`,l=P.filter(q=>q.mur<4&&q.genre==="Poteau");
  verifier("la lisse d'un garage",Math.abs(t[1].pieds-tour)<.01&&Math.abs(t[1].pmp-tour*2*nom/12)<.01,`${cas} : ${f(t[1].pieds)} pi et ${f(t[1].pmp)} PMP au lieu de ${f(tour)} et ${f(tour*nom/6)}`);
  verifier("sa sablière double",Math.abs(t[7].pieds-2*tour)<.01,`${cas} : ${f(t[7].pieds)} pi au lieu de ${f(2*tour)}`);
  // Aux 16 po, 17 rangs par mur et un poteau à chaque bout ; dans deux murs, un de plus à plat à chaque coin, pour le gypse : 21, 19, 21 et 19.
  verifier("ses poteaux",l.length===80&&t[2].nombre===80&&l.every(q=>q.nominal===nom),`${cas} : ${l.length} poteaux, ${t[2].nombre} au métré`);
  verifier("ce qu'il faut acheter",achat(n,nom).slice(0,5).some(v=>v)&&!achat(n,10-nom).some(v=>v),`${cas} : ${achat(n,nom)} et ${achat(n,10-nom)}`);
  // Un mur intérieur garde sa grosseur, d'un mur du contour à l'autre.
  const Q=maison({contour,pignons:[1,0,1,0],cloisons:[ep,144,288-ep,144,5.5,1,0],options:OPT({mur})}).P.filter(q=>q.mur===4&&q.genre!=="PanneauMur");verifier("un mur porteur de 2 × 6 le reste",Q.length>15&&Q.every(q=>q.nominal===6),cas)}}

// Les numéros des murs du contour, et leurs côtés, niveau par niveau.
function mursDe(c){const r=new Map();c.niveaux.forEach((q,v)=>{if(q&&v!==3)cotesDe(q).forEach((w,i)=>r.set(256*v+i,{...w,v,c:q,C:cotesDe(q)}))});return r}
for(let k=DE;k<DE+N;k++){const c=auHasard(k),cas=`maison ${k}`,nu=c.niveaux.map((q,v)=>q?c.niveaux.slice(0,v).reduce((s,p)=>s+(p?.length??0)/2,0):0),m=batir(c),W=mursDe(c),existe=(v,i)=>c.existants.includes(nu[v]+i),z=v=>m.infos[6+6*v],haut=v=>1.5+(v===1?c.o.p1:c.o.poteau)+3;
 const murs=m.P.filter(q=>W.has(q.mur));
 // Le bois de ces murs : des 2 × 4, et des 2 × 10 dans les linteaux. Rien n'en dépasse.
 for(const q of murs)if(BOIS.has(q.genre))verifier("des 2 × 4, et rien d'autre",q.nominal===4,`${cas} : ${q.genre} du mur ${q.mur}, en 2 × ${q.nominal}`);else if(q.genre==="Linteau")verifier("des linteaux en 2 × 10, ou à plat en 2 × 4",[4,10].includes(q.nominal),`${cas} : linteau du mur ${q.mur}, en 2 × ${q.nominal}`);
 if(k<DE+15)for(const q of murs)if(BOIS.has(q.genre)||q.genre==="Linteau"){const w=W.get(q.mur),T=sommets(q).map(p=>place(w,p[0],p[1])[1]);verifier("chaque pièce tient dans 3 1/2 po",Math.min(...T)>-.02&&Math.max(...T)<EP+.02,`${cas} : ${q.genre} du mur ${q.mur}, de ${f(Math.min(...T))} à ${f(Math.max(...T))} po`)}
 // Les coins se ferment : autour de chacun, la lisse et les deux rangs de sablière couvrent toute l'épaisseur des deux murs.
 c.niveaux.forEach((q,v)=>{if(!q||v===3)return;const C=cotesDe(q),n=C.length,bas=murs.filter(p=>p.mur>>8===v&&p.genre==="Lisse"),hauts=murs.filter(p=>p.mur>>8===v&&p.genre==="Sabliere");
  C.forEach((w,i)=>{if(existe(v,i)||existe(v,(i+n-1)%n))return;for(let a=-3.9;a<4;a+=1.3)for(let b=-3.9;b<4;b+=1.3){const X=w.x+a,Y=w.y+b;if(!dedans(q,X,Y))continue;const d=auBord(C,X,Y);if(d<.15||d>EP-.15)continue;
   for(const[quoi,L,h]of[["la lisse",bas,.75],["la première sablière",hauts,haut(v)-2.25],["la seconde sablière",hauts,haut(v)-.75]])verifier("les coins se ferment",L.some(p=>contient(p,X,Y,z(v)+h)),`${cas}, niveau ${v}, coin ${i} en ${f(w.x)}, ${f(w.y)} : ${quoi} manque en ${f(a)}, ${f(b)}`)}})});
 // Deux plis de 2 × 10 par linteau, un au ras de chaque face : 1/2 po de fourrure entre eux (9.23.12.2. 3)).
 for(const [no,w] of W){const plis=murs.filter(q=>q.mur===no&&q.genre==="Linteau"&&q.nominal===10&&Math.abs(w.u[0]*w.u[1])<1e-6);for(const q of plis){const t=[[q.bas,q.haut]].map(([a,b])=>[place(w,a[0],a[1])[1],place(w,b[0],b[1])[1]].sort((a,b)=>a-b))[0];verifier("un pli de linteau au ras de chaque face",Math.abs(t[0])<.02&&Math.abs(t[1]-1.5)<.02||Math.abs(t[0]-2)<.02&&Math.abs(t[1]-EP)<.02,`${cas}, mur ${no} : pli de ${t.map(f)}`);
   if(t[0]<.5)verifier("deux plis par linteau",plis.some(p=>p!==q&&Math.abs(p.s0-q.s0)<.1&&Math.abs(p.s1-q.s1)<.1),`${cas}, mur ${no} : un seul pli à ${f(q.s0)} po`)}}
 // Chaque poutrelle d'étage trouve, à ses deux bouts, au moins 38 mm de bois (9.23.9.1.). Sous un étage en retrait de quelques pouces, il n'en reste
 // que 3 1/2, moins la solive de rive et moins ce retrait : la page le calcule ainsi, et le dit.
 c.niveaux.forEach((q,v)=>{const B=c.niveaux[v-1];if(!q||!v||v===3||[...cotesDe(q),...cotesDe(B)].some(w=>Math.abs(w.u[0]*w.u[1])>1e-6))return;
  const a=c.o["s"+v]?1:0,l=1-a,sous=z(v)-.71875-c.o.prof,A=m.P.filter(p=>Math.abs(p.haut[2]-sous)<.06&&(p.genre==="Sabliere"||p.genre==="Poutre")),D=cotesDe(B).map((w,i)=>({...w,nu:existe(v-1,i)})),H=cotesDe(q).map((w,i)=>({...w,nu:existe(v,i)}));
  for(const[t,...bouts]of solivage(q,[],[],m.options,v).poutrelles)for(const[i,b]of bouts.entries()){const P=[0,0],s=i?-1:1;P[a]=b+s*3;P[l]=t;if(!dedans(B,...P))continue;
   // De combien le mur du dessous, d'équerre, dépasse celui de l'étage ; contre un bâtiment existant, une lambourde porte ce bout.
   const existant=[...H,...D].some(w=>w.nu&&Math.abs(w.u[a])<.02&&(d=>d[0]>-1&&d[0]<w.l+1&&Math.abs(d[1]-4.1875)<7)(place(w,...P)));if(existant)continue;
   const e=Math.max(0,...D.filter(w=>Math.abs(w.u[a])<.02).map(w=>[w,place(w,...P)]).filter(([w,d])=>d[0]>-.5&&d[0]<w.l+.5&&d[1]-4.1875<6.1).map(([,d])=>d[1]-4.1875));
   const d=A.filter(p=>p.bas[l]<t+.5&&p.haut[l]>t-.5&&p.bas[a]<b+6&&p.haut[a]>b-6).reduce((r,p)=>{const u=Math.max(p.bas[a],bouts[0]),w=Math.min(p.haut[a],bouts[1]);return w>u?[Math.min(r[0],u),Math.max(r[1],w)]:r},[1e9,-1e9]),pris=Math.max(0,d[1]-d[0]);
   if(e<.05)verifier("38 mm d'appui sous chaque bout de poutrelle",pris>1.49,`${cas}, plancher ${v}, rang ${f(t)}, bout à ${f(b)} : ${f(pris)} po`);
   else verifier("l'appui qui reste sous un étage un peu en retrait",Math.abs(pris-Math.max(0,EP-1.1875-e))<.1,`${cas}, plancher ${v}, rang ${f(t)}, bout à ${f(b)}, retrait de ${f(e)} : ${f(pris)} po`)}});
}
for(const[q,n]of Object.entries(vus))console.log(`${fautes[q]?"ÉCHOUÉ":"réussi"}  ${q} : ${n}${fautes[q]?`, ${fautes[q].length} en défaut\n${fautes[q].slice(0,5).map(t=>"        "+t).join("\n")}`:""}`);
// Les autres essais, sur d'autres maisons que les leurs : tout ce qui est vrai d'un mur en 2 × 6 doit l'être en 2 × 4.
if(!process.argv[2])for(const[nom,...a]of[["niveaux",120,400],["cage",150],["tremies",4000],["toit-simple",60,200],["fermes",80,300],["normes"],["hauteurs",80,300],["colonnes",80,0],["charges",160,240],["finition",8,40],["interieur",6,40]]){const t0=Date.now(),r=spawnSync(process.execPath,[path.join(path.dirname(fileURLToPath(import.meta.url)),nom+".mjs"),...a.map(String)],{encoding:"utf8",env:{...process.env,MUR:"4"}}),l=((r.stdout||"")+(r.stderr||"")).trim().split("\n");if(r.status)ratees++;
 console.log(`${r.status?"ÉCHOUÉ":"réussi"}  ${[nom,...a].join(" ")}, en 2 × 4 (${Math.round((Date.now()-t0)/1000)} s)${r.status?"\n"+l.slice(0,6).map(t=>"        "+t.slice(0,300)).join("\n"):""}`)}
process.exit(ratees?1:0);
