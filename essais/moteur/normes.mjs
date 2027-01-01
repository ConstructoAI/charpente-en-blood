// Les règles du Code que le moteur applique de lui-même, vérifiées sur des maisons entières : un essai par article.
// CNB 2020, Division B, en vigueur au Québec. Chaque mesure vient des pièces.  node essais/moteur/normes.mjs
import {maison,conflits,dans,OPT,ESC,MUR} from "./etages.mjs"; import fs from "node:fs"; import vm from "node:vm";
const MM=25.4,f=v=>+v.toFixed(2),rect=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];let rates=0;
const regle=(article,texte,essayer)=>{let n=0,ratees=0;const fautes=[];essayer((bon,detail)=>{n++;if(!bon&&ratees++<4)fautes.push(detail)});if(ratees||!n)rates++;console.log(`${ratees||!n?"ÉCHOUÉ":"réussi"}  ${article} ${texte} : ${n} vérifications${ratees?`, ${ratees} en défaut`:""}`);for(const t of fautes)console.log("        "+t)};

regle("9.23.10.6.","poteaux de chaque côté d'une ouverture",ok=>{
 for(const large of [30,72,96,111,118,119,144,192])for(const entraxe of [12,16,24])for(const [nom,mur,cloisons] of [["mur du contour",0,[]],["mur porteur intérieur",4,[MUR,168,480-MUR,168,3.5,1,0]],["cloison",4,[MUR,168,480-MUR,168,3.5,0,0]]]){
  const a=101.5,b=a+large,P=maison({contour:rect(0,0,480,336),baies:[mur,a,b,0,0],cloisons,options:OPT({entraxe,sorte:0})}).P.filter(q=>q.mur===mur),n=nom!=="cloison"&&large*MM>3000?2:1,cas=`${nom}, ${large} po, aux ${entraxe}`;
  const H=P.filter(q=>q.genre==="Huisserie"),L=P.filter(q=>q.genre==="Linteau"||q.genre==="Chevetre"),T=P.filter(q=>q.genre==="Poteau"&&q.creux<.01);
  ok(H.length===2*n,`${cas} : ${H.length} huisseries au lieu de ${2*n}`);
  for(const [cote,x] of [["gauche",a-1.5*n],["droite",b+1.5*n]])ok(T.some(q=>Math.abs((cote==="gauche"?q.s1:q.s0)-x)<.02),`${cas} : pas de poteau de pleine hauteur à ${cote}`);
  // Le linteau porte sur ses huisseries : 76 mm au-delà de 3 m, 38 mm en deçà.
  const appui=Math.min(...L.map(q=>Math.min(a-q.s0,q.s1-b)))*MM;ok(L.length>0&&appui>=(nom!=="cloison"&&large*MM>3000?76:38),`${cas} : linteau appuyé sur ${f(appui)} mm`)}});

// La portée des solives d'une terrasse, contre les nombres du Code : épinette-pin-sapin no 1 ou 2, la plus courte du plancher à entretoises (tableau -A, 1,9 kPa) et du
// toit sous la neige (tableaux -D et -E), en mètres, aux 300, 400 et 600 mm.
regle("9.23.4.2.","portée des solives d'une terrasse, tableaux -A, -D et -E",ok=>{const w={};vm.runInContext(fs.readFileSync(new URL("../../page/normes.js",import.meta.url),"utf8"),vm.createContext({window:w}));const N=w.Normes;
 const A={5.5:[3.14,2.85,2.49],7.25:[3.81,3.58,3.27],9.25:[4.44,4.17,3.92],11.25:[5.01,4.71,4.42]},
  T={1:{5.5:[3.89,3.53,3.08],7.25:[5.11,4.64,4.05],9.25:[6.52,5.93,5.18],11.25:[7.94,7.21,6.3]},2:{5.5:[3.08,2.8,2.45],7.25:[4.05,3.68,3.22],9.25:[5.18,4.7,4.11],11.25:[6.3,5.73,5]},3:{5.5:[2.69,2.45,2.14],7.25:[3.54,3.22,2.81],9.25:[4.52,4.11,3.59],11.25:[5.5,5,4.37]}};
 for(const[S,t]of Object.entries(T))for(const[h,l]of Object.entries(t))l.forEach((v,i)=>{const e=[12,16,24][i],m=N.solive({S:+S,h:+h,entraxe:e})*MM/1000,q=Math.min(v,A[h][i]);ok(Math.abs(m-q)<.005,`${h} po aux ${e}, ${S} kPa : ${m.toFixed(3)} m au lieu de ${q}`)});
 ok(N.solive({S:3.2,h:9.25,entraxe:16})===0,"au-delà de 3 kPa, le Code ne donne rien")});

regle("9.23.8.1.","bouts des poutres du sous-sol, sur 89 mm de béton avec 12 mm d'air (9.23.2.2.), ou sur une colonne",ok=>{
 const C={"rectangle":[rect(0,0,480,336)],"en L":[[0,0,480,0,480,200,300,200,300,336,0,336]],"pan coupé":[[0,0,480,0,480,240,380,336,0,336]],"sous-sol partiel":[rect(0,0,480,336),null,null,rect(0,0,300,336)],"sous-sol en retrait de 4 po":[rect(0,0,480,336),null,null,rect(4,4,476,332)]};
 for(const [nom,niveaux] of Object.entries(C))for(const epb of [8,10])for(const portee of [120,168,216])for(const s0 of [0,1])for(const avec of ["rien","fenêtres","escalier"]){
  const beton=[90,96,108][(epb+portee/24+s0)%3],c=niveaux[3]??niveaux[0],baies=[];
  // Des fenêtres hautes aux 4 pi : la poutre en rencontre à coup sûr.
  if(avec==="fenêtres")for(let i=0;i<c.length/2;i++){const j=(i+1)%(c.length/2),L=Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1]);for(let a=40;a+32<L-20;a+=48)baies.push(768+i,a,a+32,beton-20,0)}
  const o={niveaux:1,ss:1,sorte:1+s0,s0,portee,epb,beton,ep:16},cotes=niveaux.length>1?[0,1,2,3].map(k=>(niveaux[k]??[]).length/2):undefined,escaliers=avec==="escalier"?ESC({niv:3,x:60,y:150,sens:0}):[];
  const batir=p=>maison({contour:niveaux.flatMap(n=>n??[]),baies,escaliers,options:OPT({...o,portee:p,cotes})}).P,P=batir(portee),F=P.filter(q=>q.genre==="Fondation"&&q.mur>>8===3),K=P.filter(q=>q.genre==="Colonne"),B=P.filter(q=>q.genre==="Poutre"&&q.mur===0xffff0000),cas=`${nom}, ${avec}, béton de ${epb} po, portée ${portee}, sens ${s0}`;
  const dedans=p=>F.some(q=>dans(q,p,0));
  for(const q of B){const k=q.haut[0]-q.bas[0]>q.haut[1]-q.bas[1]?0:1,l=1-k,z=q.bas[2],m=(q.bas[l]+q.haut[l])/2;
   for(const [bout,s] of [[q.bas[k],1],[q.haut[k],-1]]){const en=(u,v,w)=>{const p=[0,0,w];p[k]=u;p[l]=v;return p};
    const beton=[.05,1.7,3.45].every(t=>[-2.2,0,2.2].every(v=>dedans(en(bout+s*t,m+v,z-.2)))),colonne=K.some(c=>Math.abs((c.bas[k]+c.haut[k])/2-bout)<4&&Math.abs((c.bas[l]+c.haut[l])/2-m)<.1&&Math.abs(c.haut[2]-z)<.1);
    ok(beton||colonne,`${cas} : bout à ${f(bout)} po sans appui`);
    if(beton)ok([.5,4,8.5].every(h=>!dedans(en(bout-s*.45,m,z+h))&&[.1,1.7,3.4].every(t=>!dedans(en(bout+s*t,m+2.7,z+h))&&!dedans(en(bout+s*t,m-2.7,z+h)))),`${cas} : bout à ${f(bout)} po, moins de 12 mm d'air`)}}
  const X=conflits(B,F,5,.03);ok(!X.length,`${cas} : ${X[0]?.[0]}`);
  // Creuser une niche ne change ni la longueur ni la hauteur du mur de béton.
  const G=batir(1e5).filter(q=>q.genre==="Fondation"&&q.mur>>8===3),aire=(l,n)=>l.reduce((s,q)=>s+(q.mur===n?q.surface:0),0);for(const n of new Set(G.map(q=>q.mur)))ok(Math.abs(aire(F,n)-aire(G,n))<1,`${cas} : mur ${n}, ${f(aire(F,n))} po² de béton au lieu de ${f(aire(G,n))}`)}});

regle("9.23.10.5.","appui du gypse aux jonctions de murs, tous les 600 mm au plus",ok=>{
 for(const poteau of [84.625,92.625,104.625,116.625])for(const entraxe of [12,16,24])for(const sous of [0,1]){
  // Une cloison qui arrive entre deux poteaux du mur, au rez-de-chaussée ou au sous-sol contre un autre mur de bois.
  const niv=sous?3:0,e=sous?8:MUR,cloisons=sous?[e,168,480-e,168,3.5,1,3,205,e,205,166.25,3.5,0,3]:[200,e,200,336-e,3.5,0,0],mur=sous?772:0,beton=Math.min(108,Math.max(90,poteau));
  const P=maison({contour:rect(0,0,480,336),cloisons,options:OPT({entraxe,poteau,sorte:2,ss:sous,beton,niveaux:1})}).P.filter(q=>q.mur===mur),B=P.filter(q=>q.genre==="Blocage").sort((a,b)=>a.z0-b.z0),S=P.filter(q=>q.genre==="Sabliere");
  const haut=Math.min(...S.map(q=>q.z0)),z=[1.5,...B.flatMap(q=>[q.z0,q.z1]),haut];let pire=0;for(let i=1;i<z.length;i+=2)pire=Math.max(pire,z[i]-z[i-1]);ok(B.length>0&&pire*MM<=600.5&&B.at(-1).z1<=haut,`${sous?"sous-sol":"rez-de-chaussée"}, poteaux de ${f(haut-1.5)} po, aux ${entraxe} : ${f(pire*MM)} mm de vide, ${B.length} blocages`)}});

regle("9.23.15.4.","bouts des feuilles du sous-plancher sur une poutrelle, décalés d'un rang à l'autre",ok=>{
 const C={"rectangle":[rect(0,0,480,336)],"en L":[[0,0,480,0,480,200,300,200,300,336,0,336]],"étage en retrait":[rect(0,0,480,336),rect(50,31,430,336)],"étage en porte-à-faux":[rect(0,0,384,336),rect(-20,-14,384,336)]};
 for(const [nom,niveaux] of Object.entries(C))for(const ep of [12,16,19.2,24])for(const sens of [0,1])for(const sorte of [1,2])for(const tremie of [null,[96,60],[101,70],[130,91.5]]){
  if(tremie&&niveaux.length>1)continue;const v=niveaux.length-1+(tremie?1:0),m=maison({contour:niveaux.flat(),escaliers:tremie?ESC({niv:0,x:tremie[0],y:tremie[1],sens:0}):[],options:OPT({niveaux:v+1,sorte,etages:sorte,ep,s0:sens,s1:sens,portee:240,cotes:niveaux.length>1?[niveaux[0].length/2,niveaux[1].length/2,0,0]:undefined})});
  const k=sens?0:1,l=1-k,no=0xffff0000+v,J=m.P.filter(q=>q.genre==="Poutrelle"&&q.mur===no),F=m.P.filter(q=>q.genre==="SousPlancher"&&q.mur===no),cas=`${nom}, sorte ${sorte}, aux ${ep}, sens ${sens}${tremie?`, trémie en ${tremie}`:""}`;
  // Un bout de feuille est un joint si une autre feuille continue de l'autre côté. Une feuille coupée en morceaux par un angle rentrant garde son rang.
  const joints=new Map(),coin=Math.min(...niveaux.at(-1).filter((_,i)=>i%2===l));for(const q of F){const x=q.haut[k];if(!F.some(r=>r.rang!==q.rang&&Math.abs(r.bas[k]-x)<.1&&Math.min(r.haut[l],q.haut[l])-Math.max(r.bas[l],q.bas[l])>2))continue;const c=(q.bas[l]+q.haut[l])/2;
   const j=x+.04,r=Math.floor((c-coin)/48);joints.set(r,[...(joints.get(r)??[]),j]);ok(J.some(p=>j>=p.bas[k]-.01&&j<=p.haut[k]+.01&&c>=p.bas[l]-2&&c<=p.haut[l]+2),`${cas} : joint à ${f(j)} po, au rang ${r}, sans poutrelle`)}
  // D'un rang de feuilles au suivant, les joints sont décalés.
  for(const [r,js] of joints)if(joints.has(r+1))ok(js.every(x=>joints.get(r+1).every(y=>Math.abs(x-y)>12)),`${cas} : joints alignés aux rangs ${r} et ${r+1}`)}});
if(rates)process.exit(1);
