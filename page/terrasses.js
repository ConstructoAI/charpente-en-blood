// Les terrasses, galeries et balcons de bois traité : ce qu'un plan en garde, ce que la page propose pour le reste, et les nombres échangés avec le
// module. En pouces. Un point d'une terrasse se donne par `s`, le long du mur depuis son coin gauche vu du dehors, et `d`, du mur vers le dehors.
(function(racine){
'use strict';
const nb=Number.isFinite,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),MAX=16,PREMIERE=0xffff0300;
const SOLIVES=[[5.5,'2 × 6'],[7.25,'2 × 8'],[9.25,'2 × 10'],[11.25,'2 × 12']],nomSolive=h=>SOLIVES.find(s=>Math.abs(s[0]-h)<.01)?.[1]||'2 × ?';
// Ce qui se saisit. `m` : la lettre du mur, au rez-de-chaussée ; `a` : du coin gauche ; `l` et `p` : largeur et profondeur. Le reste ne s'enregistre que si on l'a
// choisi : `bas`, du plancher au platelage ; `esc`, l'escalier (0 aucun, 1 devant, 2 à gauche, 3 à droite), `le` sa largeur, `pe` sa place ; `g`, le garde-corps
// (0 aucun) ; `s`, la hauteur des solives, `e` leur entraxe ; `o`, l'écart des appuis ; `ap`, des piliers de béton ; `au`, autoportante ; `pl`, platelage composite.
const BORNES={a:[-480,4000],l:[24,1440],p:[24,480],bas:[0,120],le:[20,480],pe:[0,1440],o:[36,240]},CHOIX={esc:[0,1,2,3],g:[0,36,42],s:SOLIVES.map(s=>s[0]),e:[12,16,24],ap:[1],au:[1],pl:[1]};
function lire(q){
  if(!Number.isInteger(q?.m)||q.m<0||![q.a,q.l,q.p].every(nb))return null;const r={m:q.m};
  for(const c in BORNES)if(nb(q[c]))r[c]=borne(q[c],...BORNES[c]);for(const c in CHOIX)if(CHOIX[c].includes(q[c]))r[c]=q[c];return r}
// Une mesure tapée au clavier. Hors des bornes, rien ne change : rend alors faux.
function saisir(q,c,v){const[a,b]=BORNES[c];if(!(v>=a&&v<=b))return false;q[c]=v;return true}

// Les cinq enregistrements d'une terrasse dans les réglages du module ; `mur` : le numéro complet de son mur.
const nombres=(rang,mur,v)=>{const l=[mur,v.a,v.l,v.p,v.bas,v.hs,v.ep,v.portee,v.pf,v.hp,v.plis,v.ecart,v.appui,v.seule,v.garde,v.esc,v.place,v.large,0,0];return[0,1,2,3,4].flatMap(r=>[131072+16*rang+r,...l.slice(r*4,r*4+4)])};
// Ce que le module rend : soixante-douze nombres par terrasse, puis quatorze par élément, rangés par sorte dans `E`.
const NOMS='rang longueur signes batie mur ox oy ux uy a b prof dessus sol haut bas zb hauteur mode aire simples doubles rangs jeu refendue refendus planches appuis garde barreaux jour poteaux portee ecart debord attache pilier seule dalle fond'.split(' '),
 ESC='cote place large n r g prof limons marches limon avance garde rampe'.split(' ');
const LAMBOURDE=1,RIVE=2,SOLIVE=3,POUTRE=4,APPUI=5,GARDE=6,ENTRETOISE=7,NEZ=8;
function lireModule(v){
  const r=[];for(let i=0;i+72<=v.length&&v[i+1]>=72;i+=v[i+1]){const t=v.subarray(i,i+v[i+1]),q=Object.fromEntries(NOMS.map((n,j)=>[n,t[j]])),E={};
    for(let j=72;j+14<=t.length;j+=14){const[sorte,s0,d0,s1,d1,x0,y0,x1,y1,z0,z1,longueur,n,m]=t.subarray(j,j+14);(E[sorte]||=[]).push({s0,d0,s1,d1,x0,y0,x1,y1,z0,z1,longueur,n,m})}
    const deux=(a,n)=>Array.from({length:n},(_,j)=>[t[a+j*2],t[a+j*2+1]]);
    r.push({...q,E,coins:deux(40,4),utile:[t[48],t[49]],hgarde:t[50],esc:t[51]?{...Object.fromEntries(ESC.map((n,j)=>[n,t[51+j]])),coins:deux(64,4)}:null})}
  return r}
const S={donnees:1,depasse:2,bas:4,sansDebord:8,longDebord:16,lambourde:32,maison:64,toit:128,voisine:256,baie:512,dessous:1024,sansPorte:2048,sansGarde:4096,gardeBas:8192,escalier:16384,marches:32768,giron:65536,volee:131072,etroit:262144,poutre:524288};

// Un garde-corps est exigé à plus de 600 mm du sol (9.8.8.1. 1)) ; 900 mm de haut suffisent jusqu'à 1 800 mm du sol (9.8.8.3.).
const EXIGE=600/25.4,MOYEN=1800/25.4,gardeDe=h=>h<=EXIGE?0:h<=MOYEN?36:42;
// Tous les nombres d'une terrasse : ce qui est saisi et, pour le reste, ce que la page propose. `essai(v)` rend ce que le module en ferait ; `portee(h, e)`, la portée
// que le Code permet à des solives de cette hauteur ; `etage` : elle est à un étage.
// Les solives : des 2 × 8 ou des 2 × 10 d'une seule portée ; au-delà, une ligne de poutre de plus. Près du sol, la poutre passe dans le plan des solives, puis
// les solives descendent à 2 × 6.
function regler(q,{essai,portee,etage}){
  const e=q.e||16,bout=Math.min(12,Math.floor(q.p/5)),h=q.s||(portee(7.25,e)>=q.p-bout?7.25:9.25),v={a:q.a,l:q.l,p:q.p,bas:q.bas??1.5,ep:e,ecart:q.o||96,appui:q.ap?1:0,seule:q.au?1:0,garde:0,esc:0,place:0,large:q.le||42},
   essais=[[h,bout,9.25],...(q.s?[h]:[h,7.25,5.5]).filter((w,i,l)=>l.indexOf(w)===i).map(w=>[w,0,w])];let r;
  for(const[hs,pf,hp]of essais){const p=borne(portee(hs,e),24,480),n=Math.max(1,Math.ceil((q.p-pf)/p-1e-4)),porte=n>1?(q.p-pf)/n:(q.p-pf)/2+pf;Object.assign(v,{hs,pf,hp,portee:p,plis:porte*v.ecart>6912?3:2});r=essai(v);if(!r?.batie||!(r.signes&(S.bas|S.sansDebord)))break}
  if(!r?.batie)return v;
  v.garde=q.g??gardeDe(r.hauteur);v.esc=q.esc??(!etage&&r.hauteur>8.01?1:0);
  // L'escalier se met au milieu de la place libre de son bord, à moins d'une place saisie.
  if(v.esc){v.place=q.pe??0;if(q.pe==null){const[a,b]=essai(v).utile;v.place=Math.max(a,Math.round(((a+b-v.large)/2)*2)/2)}}
  return v}

// Ce que les signes du module veulent dire. `g` : 2, à corriger ; 1, à vérifier. `po`, `pi` : écrire une mesure ; `etage` : elle est à un étage.
function avis(T,{po,pi}){
  const r=[],o=k=>(T.signes&S[k])!==0,dire=(g,t,a='')=>r.push({g,t,a}),nom=T.nom==='Balcon'?'Ce balcon':'Cette terrasse',E=T.nom==='Balcon'?'il':'elle',e=T.nom==='Balcon'?'':'e';
  if(T.perdue){dire(2,`${nom} est sur un mur ${T.perdue==='existant'?'existant':'qui n’existe plus à ce niveau'} : ${E} n’est ni bâti${e} ni compté${e}.`);return r}
  if(!T.batie){dire(2,`${nom} ne se bâtit pas avec ces mesures : ${E} n’est pas compté${e}.`);return r}
  if(o('maison'))dire(2,`${nom} croise un mur de la maison ou le bâtiment existant.`);
  if(o('toit'))dire(2,`${nom} passe dans un toit.`);
  if(o('voisine'))dire(2,`${nom} en croise un${e} autre.`);
  if(o('bas'))dire(2,'Trop près du sol : ses solives ou sa poutre y entrent. Montez le platelage, ou prenez des solives moins hautes.');
  if(o('baie'))dire(2,'Sa charpente passe devant une porte ou une fenêtre : baissez le platelage, ou changez-la de place.');
  // Un balcon sous lequel on passe debout ne gêne ni le jour de la fenêtre, ni la sortie.
  if(o('dessous')&&T.zb-T.sol<78)dire(1,'Une fenêtre du sous-sol se trouve dessous : elle y perd son jour, et sa sortie de secours.');
  if(o('sansPorte'))dire(1,'Aucune porte de ce niveau n’y donne.');
  if(o('depasse'))dire(1,`${nom} dépasse un bout de son mur.`);
  if(o('sansGarde'))dire(2,`Le platelage est à ${pi(T.hauteur)} du sol : au-delà de 600 mm, il faut un garde-corps.`,'9.8.8.1.');
  if(o('gardeBas'))dire(2,'Garde-corps trop bas : 42 po (1 070 mm), ou 36 po (900 mm) pour un seul logement si le platelage est à 1 800 mm du sol au plus.','9.8.8.3.');
  if(o('escalier'))dire(2,'L’escalier ne tient pas à cet endroit : il n’est ni bâti ni compté. Changez-le de bord, de place ou de largeur.');
  if(o('marches')&&T.esc)dire(1,T.esc.n>1?`Ses contremarches font ${po(T.esc.r)} : le Code demande de 125 à 200 mm.`:`Une seule contremarche de ${po(T.esc.r)}.`,'9.8.4.1.');
  if(o('volee'))dire(2,'Son escalier monte plus de 3,7 m d’une volée : il lui faut un palier, que ce plan ne dessine pas.','9.8.3.3.');
  if(o('etroit'))dire(2,'Un escalier extérieur a au moins 860 mm (34 po) de large.','9.8.2.1.');
  if(o('lambourde')&&!T.seule)dire(2,'La lambourde n’a pas 5 po de rive de plancher ou de béton derrière elle : changez la hauteur du platelage, ou choisissez « Autoportante ».');
  return r}

// Les appuis dans l'ordre de leurs numéros : ligne par ligne en s'éloignant du mur, de gauche à droite.
const appuis=T=>[...(T.E[APPUI]||[])].sort((a,b)=>a.d0-b.d0||a.s0-b.s0);

// ── Fiche de chantier ── Deux feuilles : les appuis et le plan de charpente, pour qui pose les pieux ; puis la coupe, l'escalier et la liste de coupe.
// `t` : { T, titre, cote, mur, niveau, L (longueur du mur), portes, coupe, avis }. Le reste vient des fiches : écriture, couleurs et échelles.
function dessiner(d,p,t,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,ECHELLES,Pdf,D}){
  const T=t.T,E=T.E,v=T.v,rond=v=>Math.round(v*16)/16,signe=v=>rond(v)<0?'-':'',po=v=>signe(v)+D.pouces(Math.abs(rond(v))),pi=v=>D.pieds(rond(v)),pl=v=>signe(v)+D.plan(rond(v)).replace(/'-(?=\d+\/)/,"'-0 ").replace(/ /g,'\u00a0'),L=k=>E[k]||[],
   BOIS='#c4883f',FONCE='#8a5524',CLAIR='#f7ecd6',sous=`${t.cote}, mur ${t.mur}, ${t.niveau}`,sd=([x,y])=>[T.ux*(x-T.ox)+T.uy*(y-T.oy),T.uy*(x-T.ox)-T.ux*(y-T.oy)],unique=l=>[...new Set(l.map(v=>Math.round(v*16)/16))].sort((a,b)=>a-b);
  let y=entete(d,p,t.titre,sous);const suite=()=>{y=entete(d,p,t.titre+' (suite)',sous)+8},phrases=(l,o={})=>{for(const s of l)for(const q of couper(s,W,o.t||9,o.g)){if(y>744)suite();p.texte(M,y,q,{t:9,c:GRIS,...o});y+=(o.t||9)*1.36}};
  // ── Le plan, la maison en haut. Un coin proche entre dans le dessin ; un mur plus long s'y coupe.
  const bouts=[...Object.values(E).flat().flatMap(e=>[[e.s0,e.d0],[e.s1,e.d1]]),[T.a,0],[T.b,T.prof]],s0=Math.min(...bouts.map(q=>q[0])),s1=Math.max(...bouts.map(q=>q[0])),d1=Math.max(...bouts.map(q=>q[1])),
   ga=s0<84?Math.min(0,s0):s0-18,dr=t.L-s1<84?Math.max(t.L,s1):s1+18,S=unique(L(5).map(e=>e.s0)),Dp=unique(L(5).map(e=>e.d0)),
   [pieds,echelle]=ECHELLES.find(([k])=>(dr-ga)*k/12<=W-62&&d1*k/12<=(L(5).length>8?225:300))||ECHELLES.at(-1),z=pieds/12,ox=M+(W-62-(dr-ga)*z)/2,X=s=>ox+(s-ga)*z,haut=y+26,Y=d=>haut+d*z,ligne=(e,s)=>p.trait(X(e.s0),Y(e.d0),X(e.s1),Y(e.d1),s),ep=Math.max(.9,1.5*z);
  const mur0=Math.max(0,ga),mur1=Math.min(t.L,dr);p.rect(X(mur0),haut-7,(mur1-mur0)*z,7,{f:MARINE,c:null});
  // Les noms des coins passent avant celui d'une porte voisine, qui monte d'une ligne. Sur un bout de mur très court, le nom d'un coin s'écrit en dehors.
  const court=(mur1-mur0)*z<118,nomme=x=>[X(mur0),X(mur1)].some((c,i)=>!(court&&(i?dr>t.L-.1:ga<.1))&&Math.abs(c+(i?-34:34)-x)<46);
  for(const b of t.portes){const a=Math.max(mur0,b.a),c=Math.min(mur1,b.a+b.l),x=X((a+c)/2);if(c>a)p.rect(X(a),haut-7,(c-a)*z,7,{f:'#ffffff',c:MARINE,e:.6}).texte(x,haut-(nomme(x)?19.5:10),'porte',{t:7.5,a:'c',c:GRIS})}
  for(const[s,nom]of[[0,'coin gauche'],[t.L,'coin droit']]){if(s>=ga-.1&&s<=dr+.1)p.texte(X(s),haut-11,nom,{t:8,g:true,a:!s===court?'d':'g',c:MARINE});else{const x=X(s?mur1:mur0);for(const e of[-2.2,2.2])p.trait(x+e-2,haut+1.5,x+e+2,haut-8.5,{c:'#ffffff',e:1.3});p.texte(x+(s?-6:6),haut-11,'vers le '+nom,{t:7.5,a:s?'d':'g',c:GRIS})}}
  p.rect(X(T.a),Y(0),(T.b-T.a)*z,T.prof*z,{f:'#fdf8ef',c:null});for(const e of L(4))p.rect(X(e.s0),Y(e.d0)-Math.max(1.6,.75*e.n*z),(e.s1-e.s0)*z,Math.max(3.2,1.5*e.n*z),{f:'#efd3a8',c:FONCE,e:.5});
  for(const k of[7,3,2,1])for(const e of L(k))ligne(e,{c:k===1?FONCE:BOIS,e:k===7?ep*.7:ep});
  if(T.esc){const c=T.esc.coins.map(sd);p.poly([c.map(q=>[X(q[0]),Y(q[1])])],{f:'#ffffff',c:MARINE,e:.8});for(const e of L(8))ligne(e,{c:MARINE,e:.5})}
  // Les appuis, numérotés ligne par ligne, de gauche à droite. Le numéro a un fond blanc.
  const A=appuis(T);A.forEach((e,i)=>{const x=X(e.s0),q=Y(e.d0),r=Math.max(3.4,(T.pilier?5:2.4)*z),n=String(i+1),w=Pdf.largeur(n,8.5,true);p.disque(x,q,r,{f:'#ffffff',c:MARINE,e:1.4}).rect(x+r+1.2,q-r-9,w+2.4,9,{f:'#ffffff',c:null}).texte(x+r+2.4,q-r-1.8,n,{t:8.5,g:true,c:ROUGE})});
  // Les cotes : sous le plan, les appuis le long du mur, puis la largeur ; à droite, du mur à chaque ligne de poutre et au bord.
  let b=Y(d1)+(T.esc?.cote===1?12:16);const bas=(q,l,g)=>{const vert=!g&&Math.min(...l.slice(1).map((s,i)=>s-l[i]))*z<Math.max(...l.map(s=>Pdf.largeur(pl(s),7.5)))+6;p.trait(X(Math.min(...l)),b,X(Math.max(...l)),b,{e:.5});for(const s of l)p.trait(X(s)-2,b+2,X(s)+2,b-2,{e:.9});for(const s of l)p.texte(X(s),b+(vert?3+Pdf.largeur(pl(s),7.5)/2:9.5),s?pl(s):'0',{t:7.5,g,a:'c',v:vert});b+=vert?8+Math.max(...l.map(s=>Pdf.largeur(pl(s),7.5))):18};
  bas(0,unique([...(ga<=0?[0]:[]),...S]));const bl=b;p.trait(X(T.a),bl,X(T.b),bl,{e:.6}).trait(X(T.a),bl-4,X(T.a),bl+4,{e:.9}).trait(X(T.b),bl-4,X(T.b),bl+4,{e:.9});const w=Pdf.largeur(pl(T.b-T.a),10,true)+8;p.rect(X((T.a+T.b)/2)-w/2,bl-6,w,12,{f:'#ffffff',c:null}).texte(X((T.a+T.b)/2),bl+3.6,pl(T.b-T.a),{t:10,g:true,a:'c'});
  const xd=X(dr)+10;p.trait(xd,Y(0),xd,Y(T.prof),{e:.5});let der=-99;for(const q of unique([0,...Dp,T.prof])){p.trait(xd-2,Y(q)+2,xd+2,Y(q)-2,{e:.9});const f=q===rond(T.prof),yy=Math.max(der+9,Y(q)+2.8);if(q){p.texte(xd+6,yy,pl(q),{t:f?9.5:8,g:f});der=yy}}
  y=bl+20;phrases([`Échelle : ${echelle} po = 1 pi. Vue de dessus, la maison en haut ; les cotes du bas partent du coin gauche du mur, et celles de droite, du mur. Solives ${nomSolive(v.hs)} aux ${v.ep} po, de gauche à droite ; la dernière travée peut être plus courte.`]);
  // ── Les appuis, en chiffres.
  y+=10;p.texte(M,y,`${T.appuis} ${T.pilier?'piliers de béton de 10 po':'pieux vissés'}`,{t:14,g:true});y+=14;
  phrases([`Tout se mesure de la face extérieure des poteaux du mur${t.niveau==='rez-de-chaussée'?'':` ${t.mur} du ${t.niveau}, descendue d’aplomb`} : par-dessus un parement, ajoutez son épaisseur${t.beton?` ; à partir du béton, qui dépasse les poteaux, retranchez ${t.beton}`:''}. Les deux dernières distances se prennent au ruban, de niveau, des coins du mur.${A.some(e=>rond(e.s0)<0)?' Une distance négative se mesure à gauche du coin gauche.':''}`]);y+=2;
  const C=[['N°',M+14,'d'],['Le long du mur,|du coin gauche',M+112,'d'],['Du mur|au centre',M+186,'d'],['Ruban, du|coin gauche',M+262,'d'],['Ruban, du|coin droit',M+338,'d'],['Tête, au-dessus|du sol',M+434,'d'],['Tête, sous le plancher|du rez-de-chaussée',L_,'d']],tete=()=>{for(const[n,x,a]of C)n.split('|').forEach((q,i)=>p.texte(x,y+i*9.5,q,{t:8,c:GRIS,a}));y+=14};tete();
  A.forEach((e,i)=>{if(y>728){suite();tete()}p.trait(M,y-1,L_,y-1,{e:.4,c:'#b4cbe2'});y+=12.5;
   [String(i+1),pl(e.s0),pl(e.d0),pl(Math.hypot(e.s0,e.d0)),pl(Math.hypot(t.L-e.s0,e.d0)),po(e.m),(e.z1>0?'+':'')+po(Math.abs(e.z1))].forEach((q,j)=>p.texte(C[j][1],y,q,{t:10,g:j===0||j<5,a:'d',c:j?'#000000':ROUGE}));y+=5});p.trait(M,y-1,L_,y-1,{e:.4,c:'#b4cbe2'});y+=12;
  const poteaux=L(5).filter(e=>e.longueur>.5);
  phrases([...(poteaux.length?[`Sur chaque ${T.pilier?'pilier':'pieu'}, un poteau 6 × 6 dont le pied reste à 6 po du sol porte la poutre.`]:T.mode===2?['La poutre est dans le plan des solives : la tête de chaque appui arrive à son dessous.']:['La poutre se pose sur la tête des appuis.']),
   `À confirmer avec l’installateur : la charge de chaque appui, ${T.pilier?'le diamètre de sa base et sa profondeur':'le type de pieu et sa profondeur'}, sous le gel${T.seule?'':T.nom==='Balcon'?' puisque le balcon est fixé à la maison':' puisque la terrasse est fixée à la maison'} (9.12.2.2.).`]);
  if(t.avis.length){y+=4;phrases(t.avis,{t:10.5,g:true,c:ROUGE})}

  // ── Deuxième feuille : la coupe d'équerre au mur, l'escalier, le bois.
  if(y>190)suite();else y+=14;const zk=T.dessus+v.bas,R=T.esc,devant=R?.cote===1,nez=L(8),dMax=Math.max(T.prof+6,...(devant?nez.map(e=>e.d0):[]))+(devant?R.prof||11:0)+10,zMax=Math.max(8,zk+6,T.dessus+(T.hgarde||0)+3),zMin=T.sol-14,
   e=Math.min((W-170)/(dMax+34),230/(zMax-zMin)),xo=M+34*e+4,Xc=q=>xo+q*e,hautC=y+14,Yc=q=>hautC+(zMax-q)*e,boite=(a,b,c,f,s)=>p.rect(Xc(a),Yc(f),(b-a)*e,Math.max(.6,(f-c)*e),s);
  p.texte(M,y+4,'Coupe d’équerre au mur',{t:12,g:true});
  // Le terrain, la maison, puis la charpente, tranchée au milieu.
  p.rect(Xc(0),Yc(T.sol),(dMax-0)*e,(T.sol-zMin)*e,{f:'#efe9df',c:null}).trait(Xc(-8),Yc(T.sol),Xc(dMax),Yc(T.sol),{c:'#6b5a45',e:1.2});
  boite(-6,0,zMin,zMax,{f:'#dfe6ee',c:GRIS,e:.5});for(const h of unique([0,zk]))p.trait(Xc(-34),Yc(h),Xc(-6),Yc(h),{c:MARINE,e:1.4}).texte(Xc(-32),Yc(h)-4,'plancher',{t:8,c:MARINE});
  const milieu=(T.a+T.b)/2,un=l=>l.length?l.reduce((m,q)=>Math.abs((q.s0+q.s1)/2-milieu)<Math.abs((m.s0+m.s1)/2-milieu)?q:m):null,BL={c:FONCE,e:.5};
  const A_=unique(L(5).map(q=>q.d0)).map(q=>un(L(5).filter(o=>Math.abs(o.d0-q)<.05)));
  for(const q of A_){const r=T.pilier?5:1.5;boite(q.d0-r,q.d0+r,zMin,q.z1,{f:T.pilier?'#d5dbe1':'#8d99a8',c:GRIS,e:.5});if(q.longueur>.5)boite(q.d0-2.75,q.d0+2.75,q.z1,T.zb,{f:CLAIR,...BL})}
  for(const q of L(4))boite(q.d0-.75*q.n,q.d0+.75*q.n,q.z0,q.z1,{f:'#e3c79c',...BL});
  const s_=un(L(3));if(s_)for(const q of L(3))if(Math.abs(q.s0-s_.s0)<2)boite(Math.min(q.d0,q.d1),Math.max(q.d0,q.d1),q.z0,q.z1,{f:CLAIR,...BL});
  for(const k of[1,2,7])for(const q of L(k))if(Math.abs(q.d0-q.d1)<.1&&(k!==2||q.s0<=milieu&&q.s1>=milieu||L(2).length<3))boite(q.d0-.75,q.d0+.75,q.z0,q.z1,{f:k===7?'#f3e2c2':'#dcb27c',...BL});
  boite(1,T.prof+1,T.haut,T.dessus,{f:BOIS,c:null});
  if(T.hgarde){const g=T.dessus+T.hgarde;if(!devant||T.esc.place>6)boite(T.prof+.2,T.prof+3.7,T.bas,g-1.5,{f:CLAIR,...BL});boite(T.prof-2.3,T.prof+4,g-1.5,g,{f:'#dcb27c',...BL});p.trait(Xc(2),Yc(g),Xc(T.prof),Yc(g),{c:GRIS,e:.4,d:[3,2]})}
  // Les limons, taillés dans un 2 × 12 sous la planche d'arrivée et sous chaque marche, de la rive jusqu'au sol.
  if(devant&&R.n>1){const N=[...nez].sort((a,b)=>a.n-b.n),pente=R.r/R.g,creux=R.prof-R.g,z0=T.dessus-1.5,c0=N[0].d0-creux,fond=d=>z0-(d-c0)*pente-11.25*Math.hypot(1,pente),C=N.flatMap((q,j)=>[[j?N[j-1].d0-creux:T.prof,z0-j*R.r],[q.d0-creux,z0-j*R.r]]),bout=C.at(-1)[0],base=c0+(z0-11.25*Math.hypot(1,pente)-T.sol)/pente;
   p.poly([[...C,[bout,Math.max(T.sol,fond(bout))],...(base>T.prof&&base<bout?[[base,T.sol]]:[]),[T.prof,Math.max(T.sol,fond(T.prof))]].map(q=>[Xc(q[0]),Yc(q[1])])],{f:'#ecd0a0',...BL})}
  if(devant)for(const q of nez){const h=T.dessus-q.n*R.r;boite(q.d0-(q.n?R.prof||10.5:5.5),q.d0,h-1.5,h,{f:BOIS,c:null})}
  // Les niveaux, à droite, écartés d'au moins une ligne ; et la hauteur du platelage au-dessus du sol.
  const niveaux=[['plancher du rez-de-chaussée',0],...(t.niveau==='rez-de-chaussée'?[]:[[`plancher du ${t.niveau}`,zk]]),['dessus du platelage',T.dessus],['dessous des solives',T.bas],...(T.mode===2?[]:[['dessous de la poutre',T.zb]]),['tête des appuis',Math.max(...A_.map(q=>q.z1))],['sol',T.sol],...(T.hgarde?[['dessus du garde-corps',T.dessus+T.hgarde]]:[])].sort((a,b)=>b[1]-a[1]);
  let yy=-99;const xn=Xc(dMax)+12;for(const[n,q]of niveaux){const f=Yc(q);yy=Math.max(yy+10.5,f+3);p.trait(Xc(dMax),f,xn-2,yy-3,{c:GRIS,e:.4});p.texte(xn,yy,`${n}, ${Math.abs(q)<.03?'0':(q>0?'+':'-')+po(Math.abs(q))}`,{t:8.5,g:/plancher|sol$|platelage/.test(n)})}
  const xh=Xc(dMax)-4;p.trait(xh,Yc(T.sol),xh,Yc(T.dessus),{e:.5}).trait(xh-3,Yc(T.sol),xh+3,Yc(T.sol),{e:.9}).trait(xh-3,Yc(T.dessus),xh+3,Yc(T.dessus),{e:.9});
  y=Yc(zMin)+14;phrases([`Le platelage est à ${T.hauteur<0?po(-T.hauteur)+' sous le niveau':T.hauteur<48?po(T.hauteur):pi(T.hauteur)} du sol${T.hgarde?`, avec un garde-corps de ${Math.round(T.hgarde)} po`:''}. Portée des solives : ${pi(T.portee)}${T.debord>.5?`, plus ${po(T.debord)} en porte-à-faux`:''}. ${L(4).length>1?'Chaque poutre':'La poutre'} : ${v.plis===1?'un':{2:'deux',3:'trois',4:'quatre'}[v.plis]||v.plis} ${nomSolive(v.hp)} cloués ensemble, joints au-dessus d’un appui.`,`Vis, clous, étriers et boulons galvanisés, faits pour le bois traité (9.23.2.4.).${T.seule?'':' La lambourde se boulonne dans la rive du plancher ou dans le béton, jamais dans un parement de brique ; nombre et disposition à confirmer.'}`]);
  if(R&&R.n>1){y+=8;p.texte(M,y,'Escalier',{t:12,g:true});y+=14;const th=Math.hypot(R.g,R.r);phrases([`${R.n} contremarches de ${po(R.r)}, giron de ${po(R.g)}, ${po(R.large)} de large ; ${R.limons} limons ${R.limon>192?'2 × 12 de '+pi(R.limon):'dans un 2 × 12 de '+pi(Math.ceil(R.limon/24)*24)}.`,`Traçage : équerre à ${po(R.r)} et ${po(R.g)}, soit un pas de ${po(th)} le long du bois. Le pied du limon se coupe de ${po(1.5)} de moins, pour la planche de la marche.`,...(T.dalle?[`Au pied, une dalle de ${pi(T.dalle)} sur ${pi(T.fond)}, de 4 po, ou des pierres sur un lit compacté.`]:[])],{t:10,c:'#000000'})}
  // La liste de coupe, sur deux colonnes si elle est longue.
  y+=12;p.texte(M,y,'Liste de coupe',{t:14,g:true});y+=18;const n=t.coupe.length,c=(744-y)/n<14&&n>1?2:1,lg=(W-24*(c-1))/c,rangs=Math.ceil(n/c);if((744-y)/rangs<11){suite();y+=18}const pas=Math.min(19,(744-y)/rangs),tt=pas<15?9.5:11;
  const xl=lg-34,xq=xl-14-Math.max(Pdf.largeur('Longueur',8.5),...t.coupe.map(l=>Pdf.largeur(l.long,tt,true)));
  for(let k=0;k<c;k++){const x=M+k*(lg+24);let q=y;p.texte(x+xl,q-4,'Longueur',{t:8.5,c:GRIS,a:'d'}).texte(x+xq,q-4,'Quantité',{t:8.5,c:GRIS,a:'d'}).texte(x+lg,q-4,'Coupé',{t:8.5,c:GRIS,a:'d'});
   for(const l of t.coupe.slice(k*rangs,(k+1)*rangs)){p.trait(x,q,x+lg,q,{e:.4,c:'#b4cbe2'});const w=xq-8-Pdf.largeur(String(l.n),tt,true),tn=[tt,tt-1,tt-1.5,tt-2].find(s=>Pdf.largeur(l.nom,s)<=w)||tt-2;p.texte(x,q+pas*.7,l.nom,{t:tn}).texte(x+xq,q+pas*.7,String(l.n),{t:tt,g:true,a:'d'}).texte(x+xl,q+pas*.7,l.long,{t:tt,g:true,a:'d'}).rect(x+lg-11,q+pas*.22,9,9,{e:.7});q+=pas}p.trait(x,q,x+lg,q,{e:.4,c:'#b4cbe2'})}
}

const api={MAX,PREMIERE,SOLIVES,nomSolive,BORNES,lire,saisir,nombres,lireModule,SIGNES:S,EXIGE,gardeDe,regler,avis,appuis,dessiner,LAMBOURDE,RIVE,SOLIVE,POUTRE,APPUI,GARDE,ENTRETOISE,NEZ};
if(typeof module!=='undefined')module.exports=api;else racine.Terrasses=api;
})(typeof window!=='undefined'?window:globalThis);
