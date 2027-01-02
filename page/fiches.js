// Les fiches de chantier, niveau par niveau : plan coté, implantation, plancher, escalier, une page par mur, puis la commande. Tout vient des données déjà calculées par le moteur.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin,Coupe=typeof module!=='undefined'?require('./coupe.js'):racine.Coupe,Pdf=typeof module!=='undefined'?require('./pdf.js'):racine.Pdf,{dansBoite}=typeof module!=='undefined'?require('./implantation.js'):racine.Implantation,Fe=typeof module!=='undefined'?require('./fermes.js'):racine.Fermes,Pl=typeof module!=='undefined'?require('./planchers.js'):racine.Planchers,Ter=typeof module!=='undefined'?require('./terrasses.js'):racine.Terrasses,Luc=typeof module!=='undefined'?require('./lucarnes.js'):racine.Lucarnes,Debit=typeof module!=='undefined'?require('./debit.js'):racine.Debit,Plaf=typeof module!=='undefined'?require('./plafond.js'):racine.Plafond;
const M=36,L=612,L_=L-M,W=L-2*M,GRIS='#4a5c73',ORANGE='#f97316',ROUGE='#b42318',BLEU='#0078d4',MARINE='#00204f';
const TEINTE=['#ffffff','#e3c79c','#f3e2c2','#dcb27c','#f7ecd6','#c79a62','#e3c79c','#e3c79c'];TEINTE[16]='#c9a36c';TEINTE[22]='#d5dbe1';TEINTE[28]='#a87440';

// La marque de Constructo AI, en `t` points de côté.
function marque(p,x,y,t){const k=t/134,q=(a,b,c,d)=>p.trait(x+a*k,y+b*k,x+c*k,y+d*k,{e:8*k,c:MARINE});
  for(const l of[[[4,70],[4,38],[67,5],[130,38],[130,129],[86,129]],[[4,77],[4,133]],[[22,133],[48,78],[75,133]],[[31,116],[65,116]]])for(let i=1;i<l.length;i++)q(...l[i-1],...l[i]);
  for(const[a,b]of[[57,29],[68,29],[57,40],[68,40]])p.rect(x+a*k,y+b*k,8*k,8*k,{f:MARINE,c:null})}
const carre=(p,x,y,r,s)=>p.rect(x-r,y-r,2*r,2*r,s);

function entete(d,p,titre,sous){
  (p.titres||=[]).push([titre,p.pages.length+1]);
  const E=d.entreprise||{},I=d.infos||{},projet=[I.client,I.adresse].filter(Boolean).join(', ');p.page();
  if(E.nom){p.texte(M,33,tenir(E.nom,W*.5,11,true),{t:11,g:true,c:MARINE}).texte(M,44.5,tenir([E.contact,E.rbq&&'RBQ '+E.rbq].filter(Boolean).join('   '),W*.5,8.5),{t:8.5,c:GRIS})}
  else{marque(p,M,24,20);p.texte(M+26,33,'CONSTRUCTO AI',{t:9,g:true,c:MARINE})}
  const ici=E.nom||projet||I.no;if(ici)p.texte(L-M,33,tenir([d.nom,I.no&&'projet '+I.no].filter(Boolean).join(', '),W*.47,10,true),{t:10,g:true,a:'d',c:MARINE}).texte(L-M,44.5,[tenir(projet,W*.47-Pdf.largeur('   '+d.date,8.5),8.5),d.date].filter(Boolean).join('   '),{t:8.5,c:GRIS,a:'d'});
  else p.texte(M+26,43,d.nom,{t:9.5,c:GRIS}).texte(L-M,43,d.date,{t:9.5,c:GRIS,a:'d'});
  // Un long titre, « Mur intérieur 1 du rez-de-chaussée », ne cache jamais la cote à sa droite : elle maigrit d'abord, lui ensuite.
  let t=12,T=24;const serre=()=>Pdf.largeur(titre,T,true)+(sous?Pdf.largeur(sous,t)+14:0)>W;while(t>9&&serre())t-=.5;while(T>14&&serre())T-=.5;while(t>7&&serre())t-=.5;
  p.texte(M,76,titre,{t:T,g:true,c:MARINE});if(sous)p.texte(L-M,76,sous,{t,a:'d'});p.trait(M,86,L-M,86,{e:1.4,c:MARINE}).rect(M,86,54,2.6,{f:ORANGE,c:null});return 104}

// Un escalier vu de dessus : sa trémie barrée d'une croix, ou ses volées, ses marches et sa flèche.
function dessus(p,e,X,Y,cadre){
  const R=(b,s)=>p.rect(X(b.x0),Y(b.y1),X(b.x1)-X(b.x0),Y(b.y0)-Y(b.y1),s);
  if(e.vide){for(const t of e.trous){R(t,{f:'#eef4fb',c:MARINE,e:.8});p.trait(X(t.x0),Y(t.y0),X(t.x1),Y(t.y1),{e:.4,c:GRIS}).trait(X(t.x0),Y(t.y1),X(t.x1),Y(t.y0),{e:.4,c:GRIS})}numero(p,e,X,Y,cadre);return}
  for(const b of e.corps)R(b,{f:'#ffffff',c:MARINE,e:.8});for(const[u,v]of e.marches)p.trait(X(u[0]),Y(u[1]),X(v[0]),Y(v[1]),{e:.5,c:MARINE});
  for(const[u,v]of e.fleches){const a=[X(u[0]),Y(u[1])],b=[X(v[0]),Y(v[1])],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=[(b[0]-a[0])/l,(b[1]-a[1])/l];p.trait(...a,...b,{e:1,c:BLEU}).poly([[b,[b[0]-q[0]*6-q[1]*3,b[1]-q[1]*6+q[0]*3],[b[0]-q[0]*6+q[1]*3,b[1]-q[1]*6-q[0]*3]]],{f:BLEU,c:null})}
  for(const t of e.trous)R(t,{c:ORANGE,e:1,d:[5,3]});numero(p,e,X,Y,cadre)}
// Le numéro d'un escalier, quand il y en a plusieurs : au pied de la première volée, ou au milieu de la plus grande trémie vue d'en haut.
const entier=([x,y],r,B)=>!B||x-r>=B[0]&&y-r>=B[1]&&x+r<=B[2]&&y+r<=B[3];
function numero(p,e,X,Y,cadre){if(!e.no)return;const a=t=>(t.x1-t.x0)*(t.y1-t.y0),t=e.vide&&e.trous.reduce((m,t)=>a(t)>a(m)?t:m),f=e.fleches[0],l=f&&Math.hypot(f[1][0]-f[0][0],f[1][1]-f[0][1])||1,[x,y]=t?[X((t.x0+t.x1)/2),Y((t.y0+t.y1)/2)]:[0,1].map(k=>(k?Y:X)(f[0][k]+(f[1][k]-f[0][k])/l*10));
  if(entier([x,y],5.5,cadre))p.rect(x-5.5,y-5.5,11,11,{f:'#ffffff',c:MARINE,e:.8}).texte(x,y+3.2,e.no,{t:9,g:true,a:'c',c:MARINE})}
// Le nom d'une trémie sur une fiche : le numéro de son escalier s'il y en a plusieurs, puis « a » ou « b » si elle est en deux parties.
const nomTremie=(I,t)=>{const M=I.tremies.filter(u=>u.de===t.de);return(I.tremies.some(u=>u.de!==t.de)?String(t.de+1):'')+(M.length>1?'ab'[M.indexOf(t)]:'')};

// Le plan d'un niveau, tel que `g` le met en place, décalé de (`x0`, `y0`) sur la feuille. `cadre` : ce qui en paraît ; un numéro qui le déborde ne se montre pas.
function croquis(p,N,g,x0,y0,{numeros=true,noms=g.noms,cadre}={}){
  const X=v=>x0+g.X(v),Y=v=>y0+g.Y(v),P=q=>[X(q[0]),Y(q[1])];
  p.poly([g.pts.map(P),g.dedans.map(P).reverse()],{f:N.beton?'#8d99a8':MARINE,c:null});
  // Les terrasses, leur escalier et leur numéro, sous les murs.
  for(const t of g.terrasses||[]){p.poly([t.coins.map(P)],{f:'#f7ecd6',c:'#8a5524',e:.8});if(t.esc)p.poly([t.esc.map(P)],{f:'#ffffff',c:'#8a5524',e:.6});const q=P(t.au);p.texte(q[0],q[1]+3.5,t.nom,{t:10,g:true,a:'c',c:'#8a5524'})}
  // Le bâtiment existant, en gris, au dehors du contour.
  for(const q of g.existants||[])p.poly([q.map(P)],{f:'#b6c2cf',c:null});
  for(const e of g.escaliers)dessus(p,e,X,Y,cadre);
  for(const c of g.cloisons||[])if(c.colonnes)poutreVue(p,c.q,c.colonnes,P);else p.poly([c.q.map(P)],{f:MARINE,c:null});
  for(const o of g.ouvertures){p.poly([o.q.map(P)],{f:'#ffffff',c:null});if(o.vitre){const a=P(o.q[0]),b=P(o.q[1]),c=P(o.q[2]),e=P(o.q[3]);p.trait((a[0]+e[0])/2,(a[1]+e[1])/2,(b[0]+c[0])/2,(b[1]+c[1])/2,{c:BLEU,e:1.2})}
    for(const l of o.traits||[])l.p.slice(1).forEach((q,i)=>p.trait(...P(l.p[i]),...P(q),{c:MARINE,e:l.v?1.3:.5,...(l.d?{d:[2,2]}:{})}))}
  for(const[x0,y0,x1,y1,s]of g.lignes)p.trait(X(x0),Y(y0),X(x1),Y(y1),{c:'#5b9bd0',e:.7,d:s===2?[1.5,3]:[5,3]});
  // Le contour des lucarnes et leur numéro : en tirets au-dessus d'un étage, comme ce qui passe plus haut ; d'un trait plein sur un plan du toit.
  for(const l of g.lucarnes||[]){const[x,v]=P(l.au);p.poly([l.pts.map(P)],{c:'#5b9bd0',e:.9,...(l.haut?{d:[5,3]}:{})}).texte(x,v+3.2,l.no,{t:l.haut?8:10,g:true,a:'c',c:'#2b6ca3'})}
  const[r,t,v]=g.serre?[6.5,8,2.9]:[8,9.5,3.4];if(numeros)for(const c of g.cloisons||[]){const[x,y]=P(c.c);if(entier([x,y],r,cadre))carre(p,x,y,r,{f:BLEU,c:null}).texte(x,y+v,c.nom,{t,g:true,a:'c',c:'#ffffff'})}
  for(const m of noms||[]){p.rect(x0+m.x-m.w/2-1.5,y0+m.y-m.h/2,m.w+3,m.h+1,{f:'#ffffff',c:null});for(const l of m.lignes)p.texte(x0+m.x,y0+l.y,l.t,{t:l.s,g:l.c==='nom',a:'c',c:l.c==='nom'?MARINE:GRIS})}
}
// Un long bâtiment de plus de 40 murs : ses numéros se couvriraient sur une seule largeur de feuille. Le même plan se coupe alors en bandes, plus
// grandes, où le nom des pièces trouve aussi sa place.
function planParBandes(d,p,N,B,titre){
  const{couche,z,long,jeu,h:large,par}=B,dit=v=>v<1?'0':D.pieds(Math.round(v));let y;
  B.L.forEach(({de,a,coupes,noms},i)=>{const k=i%par;
    if(!k){y=entete(d,p,titre+', en bandes'+(i?' (suite)':''),N.sous);p.texte(M,y,`Le même plan, en plus grand, coupé en ${B.L.length} : les numéros sont ceux des feuilles de murs. Le trait interrompu dit où il est coupé.`,{t:9,c:GRIS});y+=18}
    // Au bout du bâtiment, le trait du mur a sa place ; à une coupe, la bande finit net.
    const[x,Y,w,h]=couche?[M,y+k*(large+jeu),(a-de)*z,large]:[M+k*(large+jeu),y,large,(a-de)*z],x0=x-(couche?de*z:0),y0=Y+12-(couche?0:(long-a)*z),[av,ap]=(couche?[de>1,a<long-1]:[a<long-1,de>1]).map(c=>c?0:3),cadre=couche?[x-av,Y+9,x+w+ap,Y+15+h]:[x-3,Y+12-av,x+w+3,Y+12+h+ap];
    p.texte(x,Y+4,`De ${dit(de)} à ${dit(a)}, mesuré ${couche?'de la gauche':'du bas'}`,{t:9.5,g:true,c:MARINE}).couper(cadre[0],cadre[1],cadre[2]-cadre[0],cadre[3]-cadre[1]);croquis(p,N,B.g,x0,y0,{noms,cadre});p.fin();
    for(const c of coupes)couche?p.trait(x0+c*z,cadre[1],x0+c*z,cadre[3],{c:ORANGE,e:.8,d:[6,4]}):p.trait(cadre[0],y0+(long-c)*z,cadre[2],y0+(long-c)*z,{c:ORANGE,e:.8,d:[6,4]})})}
function plan(d,p,N,premier){
  const titre=N.nomPlan||'Plan coté'+(N.titre?', '+N.titre:'');let y=entete(d,p,titre,N.sous);const h=390,g=N.mettre(W,h,{mb:46}),B=N.parBandes(g,W,600);croquis(p,N,g,M,y,{numeros:!B});lettres(p,g,y);
  const monte=g.escaliers.some(e=>!e.vide),vide=g.escaliers.some(e=>e.vide);
  y+=h+20;if(B){const n=Math.ceil(B.L.length/B.par);p.texte(M,y,`Les numéros des murs intérieurs sont sur ${n>1?`les ${n} feuilles suivantes`:'la feuille suivante'}, en plus grand.`,{t:10.5,g:true});y+=14}p.texte(M,y,N.beton?N.recul?`Cotes hors tout du béton, qui dépasse de ${N.recul} la face extérieure des poteaux.`:'Cotes hors tout du béton, qui s’aligne sur la face extérieure des poteaux.':'Cotes hors tout de la charpente, à la face extérieure des poteaux.',{t:9,c:GRIS});
  if((g.lucarnes||[]).some(l=>l.haut)){y+=12;p.texte(M,y,`En tirets bleus : ${g.lucarnes.length>1?'les lucarnes, bâties':'la lucarne, bâtie'} par-dessus le toit.`,{t:9,c:GRIS})}
  if(monte||vide){y+=12;p.texte(M,y,[vide?'Cases barrées : le vide au-dessus de l’escalier du dessous.':'',monte?'En orange : la trémie à laisser dans le plancher du dessus.':''].filter(Boolean).join(' '),{t:9,c:GRIS})}y+=20;
  for(const t of N.ecarts||[]){p.texte(M,y,t,{t:10.5,g:/confirmer|calculer/.test(t),c:/confirmer|calculer/.test(t)?ROUGE:'#000000'});y+=14}if(N.ecarts?.length)y+=6;if(!premier){if(B)planParBandes(d,p,N,B,titre);return}
  // Les cotes du niveau dessiné : celles du béton sous une charpente en retrait.
  const n=N.cotes.length,cols=n>8?3:2,lig=Math.ceil(n/cols),lc=W/cols;
  N.cotes.forEach((c,i)=>{const x=M+Math.floor(i/lig)*lc,yy=y+(i%lig)*19;carre(p,x+8,yy-3.4,7.5,{f:ORANGE,c:null}).texte(x+8,yy-.4,c.nom,{t:9,g:true,a:'c'}).texte(x+22,yy,c.cote,{t:11,g:true}).texte(x+22+Pdf.largeur(c.cote,11,true)+7,yy,c.etat,{t:9,c:c.etat==='estimée'?ROUGE:GRIS})});
  y+=lig*19+10;for(const l of d.reglages){p.texte(M,y,l,{t:10});y+=14}
  alertes(d,p,y+6,()=>entete(d,p,titre+' (suite)',N.sous)+8);if(B)planParBandes(d,p,N,B,titre)
}
// Les alertes, coupées à la largeur de la feuille ; une feuille de plus quand il y en a trop. Rend la ligne qui suit.
function alertes(d,p,y,suite){for(const t of d.alertes)for(const l of couper(t,W,10.5,true)){if(y>746)y=suite();p.texte(M,y,l,{t:10.5,g:true,c:ROUGE});y+=14}return y}
// Une poutre vue de dessus : deux traits interrompus, et un carré plein à chaque colonne.
function poutreVue(p,q,colonnes,P){const t=Math.max(2.2,Math.hypot(P(q[0])[0]-P(q[3])[0],P(q[0])[1]-P(q[3])[1])*.55);p.poly([q.map(P)],{f:'#fde3d0',c:null}).trait(...P(q[0]),...P(q[1]),{c:MARINE,e:.8,d:[5,3]}).trait(...P(q[3]),...P(q[2]),{c:MARINE,e:.8,d:[5,3]});for(const c of colonnes)carre(p,...P(c),t,{f:MARINE,c:null})}
// Les lettres des murs du contour et leurs cotes.
const lettres=(p,g,y)=>g.places.forEach(m=>{const gx=M+m.gx,gy=y+m.gy;carre(p,gx,gy,g.R,{f:ORANGE,c:null}).texte(gx,gy+g.R*.36,m.nom,{t:g.R*1.05,g:true,a:'c'});if(m.texte)p.texte(M+m.tx,y+m.ty,m.texte,{t:10.5,g:true,a:m.col?'c':'g'})});

// ── Implantation ── Ce que l'équipe marque au plancher, tout mesuré de la face extérieure des murs du contour.
// Les échelles de la règle d'architecte : points par pied, et leur nom.
const ECHELLES=[[18,'1/4'],[13.5,'3/16'],[9,'1/8'],[6.75,'3/32'],[4.5,'1/16'],[2.25,'1/32'],[1.125,'1/64']];
const commun=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
// Une cote de plan dont les pouces se lisent toujours : 20'-0 1/4", et non 20'-1/4". `sur` : faux quand la mesure vient encore du dessin.
const coter=(v,sur=true)=>(sur?'':'≈\u00a0')+D.plan(v).replace(/'-(?=\d+\/)/,"'-0 ").replace(/ /g,'\u00a0');
// Écarte des étiquettes d'au moins `e` points, entre `lo` et `hi`, en les déplaçant le moins possible. `x` va en croissant.
function ecarter(x,e,lo,hi){
  const g=[],n=x.length;x.forEach((v,i)=>{g.push([v-i*e,1]);while(g.length>1&&g[g.length-2][0]/g[g.length-2][1]>g[g.length-1][0]/g[g.length-1][1]){const q=g.pop();g[g.length-1][0]+=q[0];g[g.length-1][1]+=q[1]}});
  const r=g.flatMap(([s,k])=>Array(k).fill(s/k));return r.map((v,i)=>Math.max(lo,Math.min(hi-(n-1)*e,v))+i*e)}
// La place la moins gênante parmi des candidats { B : boîte, n : préférence }, selon `gene`, qui chiffre ce qu'une place recouvre. Passé `cout`, il peut
// s'arrêter de compter.
const meilleure=(L,gene)=>{let m=null,cout=1e9;for(const c of L)if(c.n<cout){const v=c.n+gene(c,cout);if(v<cout){m=c;cout=v}}return m};
// Place chaque chose à son tour, puis la replace en voyant toutes les autres, tant que quelque chose bouge. `seul(c, j)` : ce qu'une place recouvre de
// fixe, calculé une seule fois ; `deux(j, c, autres, trop)` : ce qu'elle recouvre des autres, compté jusqu'à ce que `trop` en dise assez. `pres(j, autres)` :
// les autres qui comptent, quand on sait d'avance lesquels sont trop loin.
function placer(L,seul,deux,pres=(j,autres)=>autres){
  const K=[],choix=(j,autres)=>{const A=pres(j,autres);return meilleure(j.places,(c,cout)=>{const trop=s=>c.n+(c.seul+s)>=cout;c.seul??=seul(c,j);return trop(0)?cout:c.seul+deux(j,c,A,trop)})};for(const j of L)K.push({j,c:choix(j,K)});
  for(let t=0,bouge=true;t<3&&bouge;t++){bouge=false;for(const k of K){const c=choix(k.j,K.filter(o=>o!==k));if(c!==k.c){k.c=c;bouge=true}}}
  return K}
// Le bord du papier vers lequel un mur se cote : bas, haut, gauche ou droite. Un mur en biais se cote au tableau.
const vers=c=>c.n[1]<-.999?'b':c.n[1]>.999?'h':c.n[0]<-.999?'g':c.n[0]>.999?'d':'';
// Les marques d'un mur : les bords et le centre de chaque ouverture, puis sa longueur, prises de son coin gauche vu de l'extérieur.
const marques=c=>[...c.baies.flatMap(b=>[{s:b.g},{s:b.c,g:true},{s:b.d}]),{s:c.l,g:true,fin:true}].map(m=>{const t=coter(m.s,!(m.fin&&c.estime));return{...m,t,w:Pdf.largeur(t,7,!!m.g)}});
const etendue=pts=>[0,1].flatMap(k=>{const v=pts.map(q=>q[k]);return[Math.min(...v),Math.max(...v)]});
// Ce que les cotes et les lettres prennent autour du plan, à `z` points par pouce. `air` : un supplément en haut et en bas.
function marges(I,z,air=0){
  const m={b:18,h:18,g:18,d:18},[x0,x1,y0,y1]=etendue(I.pts);
  for(const c of I.cotes){const s=vers(c);if(!s)continue;const veut=(c.baies.length?22+Math.max(...marques(c).map(m=>m.w)):/[gd]/.test(s)?58:30)+(c.existant?I.ep*z+4:0);m[s]=Math.max(m[s],veut-z*(s==='b'?c.p[1]-y0:s==='h'?y1-c.p[1]:s==='g'?c.p[0]-x0:x1-c.p[0]))}
  m.b+=air;m.h+=air;return{...m,l:(x1-x0)*z+m.g+m.d,H:(y1-y0)*z+m.b+m.h}}

// La place de chaque chose sur la feuille, à une échelle donnée, à partir de la hauteur `y`. Rien n'est encore dessiné. `seules` : les lettres seulement,
// et ce qui va au tableau ; les cotes du dedans sont bien plus longues à placer.
function disposer(I,[pi,echelle],y,air=0,seules=false){
  // Un long bâtiment plein de murs, à 1/64 po au pied : ni leurs cotes ni leurs numéros n'y ont de place. Le tableau et le plan coté les donnent.
  const dense=pi<2&&I.murs.length>40,C=I.cotes,z=pi/12,m=marges(I,z,air),[x0,,,y1]=etendue(I.pts),ox=M+m.g+(W-m.l)/2,X=v=>ox+(v-x0)*z,Y=v=>y+m.h+(y1-v)*z,P=q=>[X(q[0]),Y(q[1])],le=(c,s,t=0)=>P([c.p[0]+c.u[0]*s-c.n[0]*t,c.p[1]+c.u[1]*s-c.n[1]*t]);
  // Ce que les étiquettes évitent : les murs, les marches, les lignes de cotes, puis les étiquettes déjà posées.
  const dedans=D.decaler(I.pts,C.map(c=>c.existant?0:I.ep)),bords=C.flatMap((c,i)=>[[P(c.p),P(c.q)],[P(dedans[i]),P(dedans[(i+1)%C.length])]]),pris=[],fils=[];
  const inter=[...I.murs.map(w=>w.coins),...I.tremies.map(t=>[[t.x0,t.y0],[t.x1,t.y0],[t.x1,t.y1],[t.x0,t.y1]])].flatMap(q=>[0,1,2,3].map(i=>[P(q[i]),P(q[(i+1)%4])])),marches=I.dessins.flatMap(e=>(e.vide?e.trous:e.corps).map(b=>[X(b.x0),Y(b.y1),X(b.x1),Y(b.y0)]));
  const hors=B=>Math.max(0,M-10-B[0])+Math.max(0,B[2]-L+M-10)+Math.max(0,y-6-B[1])+Math.max(0,B[3]-y-m.H-8),coupe=(S,B)=>S.reduce((s,[a,b])=>s+dansBoite(a,b,B),0),sur=(L,B)=>L.reduce((s,q)=>s+commun(q,B),0);
  const libre=(B,fil)=>!hors(B)&&!pris.some(q=>commun(q,B)>.5)&&(fil||!fils.some(q=>commun(q,B)>.5))&&coupe(bords,B)<.5;

  // Les ouvertures, en cotes cumulées le long de chaque mur, à `o` points de sa face. Faute de place, elles vont au tableau.
  const chaines=new Map(),tableau=[];
  const chaine=(c,o)=>{const s=vers(c),v=/[gd]/.test(s),sg=/[bd]/.test(s)?1:-1,base=(v?X(c.p[0]):Y(c.p[1]))+sg*o,lieu=s=>v?Y(c.p[1]+c.u[1]*s):X(c.p[0]+c.u[0]*s),l=marques(c).map(m=>({...m,q:lieu(m.s)})).sort((a,b)=>a.q-b.q);
    // Dans un angle rentrant, les cotes restent en deçà du mur voisin.
    const av=C[(c.i+C.length-1)%C.length],ap=C[(c.i+1)%C.length],rentre=(a,b)=>a.u[0]*b.u[1]-a.u[1]*b.u[0]<-.01,B=[lieu(0),lieu(c.l)],J=[rentre(av,c),rentre(c,ap)].map(r=>r?-4.5:14),[lo,hi]=B[0]<B[1]?[B[0]-J[0],B[1]+J[1]]:[B[1]-J[1],B[0]+J[0]],[a,b]=[...B].sort((a,b)=>a-b);
    ecarter(l.map(m=>m.q),7.8,lo,hi).forEach((q,i)=>{const a=base+sg*6,b=a+sg*l[i].w;Object.assign(l[i],{r:q,B:v?[Math.min(a,b),q-3.6,Math.max(a,b),q+3.6]:[q-3.6,Math.min(a,b),q+3.6,Math.max(a,b)]})});
    return{c,v,sg,base,o,l,depart:B[0],serre:(l.length-1)*7.8>hi-lo,B:v?[base-2,a,base+2,b]:[a,base-2,b,base+2]}};
  for(const c of C.filter(c=>c.baies.length).sort((a,b)=>b.baies.length-a.baies.length)){const k=vers(c)&&[11,18,27,38,50].map(o=>chaine(c,o)).find(k=>!k.serre&&libre(k.B,true)&&k.l.every(m=>libre(m.B)));if(k){chaines.set(c,k);fils.push(k.B);pris.push(...k.l.map(m=>m.B))}else tableau.push(c)}

  // Les lettres des murs, avec leur longueur quand aucune cote cumulée ne la donne.
  const noms=C.map(c=>{const k=chaines.get(c),t=k?'':coter(c.l,!c.estime)+(tableau.includes(c)?' *':''),w=t?Pdf.largeur(t,9,true):0,loin=k?Math.max(...k.l.map(m=>m.w)):0,places=[];
    // Un mur en biais se nomme dans l'axe de sa normale, ou droit vers un bord de la feuille.
    for(const[i,n]of[[c.n[0],-c.n[1]],...(vers(c)?[]:[[0,-Math.sign(c.n[1])],[Math.sign(c.n[0]),0]])].entries())for(const f of[.5,.4,.6,.3,.7,.2,.8,.1,.9])for(const g of k?[k.o+6,k.o+9+loin,-I.ep*z-3]:c.existant?[7,16,25].map(g=>g+I.ep*z):i?[7,16,25,34]:[7,16,25,-I.ep*z-3])for(const sous of t?[false,true]:[false]){const a=sous?Math.max(14,w):14+(t?3+w:0),b=sous?24:14,q=le(c,c.l*f),e=g+Math.sign(g)*(Math.abs(n[0])*a+Math.abs(n[1])*b)/2,x=q[0]+n[0]*e,y=q[1]+n[1]*e;
      places.push({x,y,sous,dedans:g<0,B:[x-a/2,y-b/2,x+a/2,y+b/2],n:Math.abs(f-.5)*12+(g<0?14:g*.15)+(t&&sous===Math.abs(n[1])>.75?3:0)+(i?2:0)})}
    return{t,nom:c.nom,places,chaine:!!k}}),gros=B=>[B[0]-2,B[1]-2,B[2]+2,B[3]+2];
  const lettres=placer(noms,({B})=>hors(B)*40+(coupe(bords,B)+coupe(inter,B))*12+sur([...pris,...fils],gros(B))*4,(j,{B},autres)=>sur(autres.map(o=>o.c.B),gros(B))*4)
    .map(({j,c},i,K)=>({...c,t:j.t,nom:j.nom,mal:hors(c.B)>0||c.dedans&&!j.chaine||sur([...pris,...K.filter(k=>k.j!==j).map(k=>k.c.B)],c.B)>.3}));
  // Une lettre est coincée : un peu d'air autour du plan, si cela aide à la dégager.
  const coincees=L=>L.filter(l=>l.mal).length;if(air<24&&coincees(lettres)){const G=disposer(I,[pi,echelle],y,air+12,true);if(coincees(G.lettres)<coincees(lettres))return seules?G:disposer(I,[pi,echelle],y,G.air)}
  if(seules)return{lettres,air,echelle,H:m.H,tableau,chaines:[...chaines.values()],dense};
  pris.push(...lettres.map(l=>l.B));
  // Les numéros des murs intérieurs, sur leur mur, ou juste à côté faute de place. Les plus courts choisissent d'abord.
  const numeros=(dense?[]:[...I.murs]).sort((a,b)=>a.L-b.L).map(w=>{const[a,,,d]=w.coins,b=meilleure([0,-1,1].flatMap(cote=>[.22,.35,.65,.78,.5,.12,.88].map((f,n)=>{const t=.5+cote*(.5+8.5/z/w.e),[x,y]=P([0,1].map(k=>a[k]+(d[k]-a[k])*t+w.u[k]*w.L*f));return{x,y,cote,n:n+(cote?8:0),B:[x-6.5,y-6.5,x+6.5,y+6.5]}})),({B,cote})=>sur(pris,B)*3+sur(marches,B)*.4+(cote?coupe([...bords,...inter],B)*3:0));pris.push(b.B);return{...b,no:w.no}});
  // Les deux dimensions de chaque trémie, dans la trémie même si elles y tiennent.
  const dims=I.tremies.map(t=>{const nom=nomTremie(I,t),long=(nom&&nom+' : ')+`${coter(t.l)} × ${coter(t.h)}`,s=Pdf.largeur(long,7.5,true)+6<Math.max(t.l,t.h)*z?long:nom,w=Pdf.largeur(s,7.5,true)+4,x=X((t.x0+t.x1)/2),y=Y((t.y0+t.y1)/2),plat=t.l*z>=w+2,[a,b]=plat?[w/2,4.8]:[4.8,w/2];return{t:s,x,y,plat,B:[x-a,y-b,x+a,y+b]}}).filter(o=>o.t&&libre(o.B));pris.push(...dims.map(o=>o.B));

  // Les cotes du dedans : de la face extérieure à la face la plus proche de chaque mur, de chaque trémie, et de l'escalier qui n'est pas dessous.
  const boite=t=>[t.x0,t.y0,t.x1,t.y1],poses=[...I.tremies,...I.escaliers.filter(e=>!I.tremies.some(t=>commun(boite(t),boite(e))>1))].flatMap(t=>t.mesures).filter((m,i,L)=>!L.slice(0,i).some(o=>o.i===m.i&&Math.abs(o.v-m.v)<.05));
  const aPlacer=(dense?[]:[...I.murs.filter(w=>w.pres).map(w=>({...w.pres,e:w.e*z})),...poses]).map(j=>{const t=coter(j.v,j.fixe),w=Pdf.largeur(t,7.5,true)+4,cou=Math.abs(j.u[0])>.5,pas=Math.max(1,Math.ceil(j.ou.length/13)),sens=[j.u[0],-j.u[1]],l=j.v*z,face=Math.hypot(j.b[0]-j.a[0],j.b[1]-j.a[1]),mur=C[j.i],places=[];
    const ligne=f=>{const a=[0,1].map(k=>j.a[k]+(j.b[k]-j.a[k])*f);return[P(a),P([a[0]+j.u[0]*j.v,a[1]+j.u[1]*j.v])]},poser=(S,x,y,plat,n,rappel)=>{const[a,b]=plat?[w/2,4.6]:[4.6,w/2];places.push({S,x,y,plat,rappel,B:[x-a,y-b,x+a,y+b],n:n+(plat?0:cou?6:2),seul:null,tour:null})};
    // Le texte au-delà du bout de la cote, à `e` points, quand il n'entre pas entre les deux.
    const dehors=(S,e,n,rappel)=>{for(const plat of[true,false]){const r=e+3+(plat===cou?w/2:4.6);poser(S,S[0][0]-sens[0]*r,S[0][1]-sens[1]*r,plat,n,rappel)}};
    for(let i=pas>>1;i<j.ou.length;i+=pas){const S=ligne(j.ou[i]),n=Math.abs(j.ou[i]-.5)*5;if(j.e!=null&&l<w+9)dehors(S,j.e,n+4);
      for(const g of[.5,.43,.57,.36,.64,.29,.71,.22,.78,.15,.85])for(const cote of[0,-1,1])for(const plat of[true,false]){const e=cote*(plat===cou?7.5:w/2+2);poser(S,S[0][0]+(S[1][0]-S[0][0])*g+(cou?0:e),S[0][1]+(S[1][1]-S[0][1])*g+(cou?e:0),plat,n+Math.abs(g-.5)*6+(cote?5:0))}}
    // Une trémie près d'un mur se cote à côté d'elle, au bout d'une ligne de rappel.
    if(j.e==null&&l<w+9)for(const k of[8,13,19,26])for(const f of[-k/z/face,1+k/z/face]){const S=ligne(f),q=[0,1].map(i=>j.a[i]+(j.b[i]-j.a[i])*f),s=(q[0]-mur.p[0])*mur.u[0]+(q[1]-mur.p[1])*mur.u[1];if(s>I.ep&&s<mur.l-I.ep)dehors(S,0,4+k*.2,[ligne(f<0?0:1)[0],S[0]])}
    return{t,v:j.v,cou,places:places.sort((a,b)=>a.n-b.n)}});
  // À plus de 7 points l'une de l'autre, deux places ne se gênent pas. `tour` : la boîte d'une place, cote et étiquette ; `champ` : celle de toutes les
  // étiquettes d'une même cote ; `autour` : ce qui passe dans ce champ, dans le même ordre, trouvé une fois par cote.
  const boiteDe=P=>{const B=[1/0,1/0,-1/0,-1/0];for(const[x,y]of P){if(x<B[0])B[0]=x;if(y<B[1])B[1]=y;if(x>B[2])B[2]=x;if(y>B[3])B[3]=y}return B},coinsDe=B=>[[B[0],B[1]],[B[2],B[3]]],
    tour=c=>c.tour??=boiteDe([...coinsDe(c.B),...c.S]),loin=(a,b)=>b[0]>a[2]+7||b[2]<a[0]-7||b[1]>a[3]+7||b[3]<a[1]-7,
    champ=(j,c)=>{if(!j.champs){j.champs=new Map();for(const p of j.places)j.champs.set(p.S,boiteDe([...coinsDe(tour(p)),...(j.champs.has(p.S)?coinsDe(j.champs.get(p.S)):[])]))}return j.champs.get(c.S)},
    autour=(j,L,boite)=>{const m=new Map();return c=>{let l=m.get(c.S);if(!l)m.set(c.S,l=L.filter(q=>!loin(champ(j,c),boite(q))));return l}};
  // Les plus courtes d'abord. Une cote qui en couvrirait une autre ne se dessine pas : le tableau la donne.
  const K=placer(aPlacer.sort((a,b)=>a.v-b.v),(c,j)=>{j.murs??=autour(j,inter,([a,b])=>boiteDe([a,b]));j.pris??=autour(j,pris,q=>q);
      return hors(c.B)*40+coupe(bords,c.B)*14+coupe(j.murs(c),c.B)*14+sur(marches,c.B)*1.2+j.pris(c).reduce((s,q)=>s+commun(q,c.B)*5+dansBoite(...c.S,q)*3,0)},
    (j,c,autres,trop)=>{const k=j.cou?0:1,portee=S=>[Math.min(S[0][k],S[1][k]),Math.max(S[0][k],S[1][k])],[a,b]=portee(c.S);let s=0;
      for(const{j:o,c:q}of autres(c)){if(loin(tour(c),tour(q)))continue;const[u,v]=portee(q.S),suit=o.cou===j.cou&&Math.abs(q.S[0][1-k]-c.S[0][1-k])<7;
        s=s+commun(q.B,c.B)*5+dansBoite(...q.S,c.B)*6+dansBoite(...c.S,q.B)*6+(suit?Math.max(0,Math.min(b,v)-Math.max(a,u))*2:0);if(trop(s))break}
      return s},(j,autres)=>autour(j,autres,o=>tour(o.c)));
  const vues=[];for(const{j,c}of K)if(!hors(c.B)&&coupe(bords,c.B)+coupe(inter,c.B)<1.5&&![...pris,...vues.map(v=>v.B)].some(q=>commun(q,c.B)>3))vues.push({...c,t:j.t,cou:j.cou});
  return{z,echelle,H:m.H,X,Y,P,le,dedans,chaines:[...chaines.values()],tableau,lettres,numeros,dims,vues,dense,perdues:K.length-vues.length}}

// Le plan d'implantation, une fois chaque chose à sa place.
// Passé 40 murs, un numéro dont un autre cacherait les chiffres ne se montre pas sur ce petit plan : les plus longs murs d'abord.
const lisibles=L=>L.length<=40?L:[...L].reverse().reduce((r,n)=>r.some(m=>Math.abs(m.x-n.x)<6.5+2.25*String(n.no).length&&Math.abs(m.y-n.y)<9.5)?r:[...r,n],[]).reverse();
function dessinerImplantation(p,I,G,beton){
  const{X,Y,P,le}=G;
  for(const r of I.equerre)for(const g of r.diagonales)p.trait(...P(g.de),...P(g.a),{e:.5,c:'#b3c0d0',d:[7,3,1.5,3]});
  p.poly([I.pts.map(P),[...G.dedans].reverse().map(P)],{f:beton?'#d5dbe1':'#dbe6f2',c:MARINE,e:.8});
  // Le bâtiment existant : son mur est au dehors du contour, hachuré. On ne le bâtit pas, on s'y appuie.
  for(const c of I.cotes)if(c.existant){const e=I.ep,n=Math.ceil((c.l+e)/e/1.2),sur=c.l*G.z>150?.22:.5,mot='mur existant',w=Pdf.largeur(mot,7.5)+6,[x,y]=le(c,c.l*sur,-e/2),v=Math.abs(c.u[1])>.7;
    p.poly([[le(c,0),le(c,c.l),le(c,c.l,-e),le(c,0,-e)]],{f:'#f1f3f6',c:GRIS,e:.5});for(let i=0;i<n;i++){const s=i*e*1.2,a=Math.max(0,s-e),b=Math.min(c.l,s);if(b>a)p.trait(...le(c,b,-(s-b)),...le(c,a,-(s-a)),{e:.35,c:'#8fa0b3'})}
    if(w<c.l*G.z)v?p.rect(x-4.5,y-w/2,9,w,{f:'#ffffff',c:null}).texte(x+2.6,y,mot,{t:7.5,a:'c',v:true,c:GRIS}):p.rect(x-w/2,y-4.5,w,9,{f:'#ffffff',c:null}).texte(x,y+2.6,mot,{t:7.5,a:'c',c:GRIS})}
  for(const c of I.cotes)for(const b of c.baies){p.poly([[le(c,b.g),le(c,b.d),le(c,b.d,I.ep),le(c,b.g,I.ep)]],{f:'#ffffff',c:MARINE,e:.5});if(b.vitre)p.trait(...le(c,b.g,I.ep/2),...le(c,b.d,I.ep/2),{c:BLEU,e:1})}
  for(const e of I.dessins)if(!e.vide)dessus(p,e,X,Y);
  // Une trémie en deux parties se dessine d'un seul contour : on passe la ligne qu'elles ont en commun.
  for(const t of I.tremies)p.trait(X(t.x0),Y(t.y1),X(t.x1),Y(t.y0),{e:.4,c:GRIS}).trait(X(t.x0),Y(t.y0),X(t.x1),Y(t.y1),{e:.4,c:GRIS});
  for(const t of I.tremies)for(const[v,a,b,k]of[[t.x0,t.y0,t.y1,0],[t.x1,t.y0,t.y1,0],[t.y0,t.x0,t.x1,1],[t.y1,t.x0,t.x1,1]]){let r=[[a,b]];for(const o of I.tremies){const[u,w,c,f]=k?[o.y0,o.y1,o.x0,o.x1]:[o.x0,o.x1,o.y0,o.y1];if(o!==t&&v>u-.1&&v<w+.1)r=r.flatMap(([a,b])=>[[a,Math.min(b,c)],[Math.max(a,f),b]]).filter(([a,b])=>b-a>.1)}
    for(const[a,b]of r)p.trait(...P(k?[a,v]:[v,a]),...P(k?[b,v]:[v,b]),{e:1.3})}
  for(const w of I.murs){if(w.poutre){poutreVue(p,w.coins,w.colonnes.map(c=>[(w.coins[0][0]+w.coins[3][0])/2+w.u[0]*c.s,(w.coins[0][1]+w.coins[3][1])/2+w.u[1]*c.s]),P);continue}p.poly([w.coins.map(P)],{f:w.porteur?'#7f98b5':'#e9eff6',c:MARINE,e:.6});const q=(k,s)=>P([w.coins[k][0]+w.u[0]*s,w.coins[k][1]+w.u[1]*s]);for(const o of w.portes)p.poly([[q(0,o.g),q(0,o.d),q(3,o.d),q(3,o.g)]],{f:'#ffffff',c:MARINE,e:.4})}
  // Les ouvertures : un point marque le départ du ruban ; en gras, le centre et la longueur du mur.
  for(const k of G.chaines){const pt=(q,t)=>k.v?[t,q]:[q,t],face=k.base-k.sg*(k.o-1.5),a=k.base+k.sg*6;p.trait(...pt(k.B[k.v?1:0],k.base),...pt(k.B[k.v?3:2],k.base),{e:.5,c:GRIS});
    for(const m of k.l){if(!m.g||m.fin)p.trait(...pt(m.q,face),...pt(m.q,k.base),{e:.3,c:'#8fa3ba'});p.trait(...pt(m.q,k.base-2.5),...pt(m.q,k.base+2.5),{e:.8}).trait(...pt(m.q,k.base+k.sg*2.5),...pt(m.r,k.base+k.sg*5.2),{e:.35,c:GRIS});
      if(k.v)p.texte(a,m.r+2.45,m.t,{t:7,g:!!m.g,a:k.sg>0?'g':'d'});else p.texte(m.r+2.45,a,m.t,{t:7,g:!!m.g,v:true,a:k.sg>0?'d':'g'})}
    p.disque(...pt(k.depart,k.base),2.1,{f:ORANGE,c:null})}
  for(const l of G.lettres){const x=l.sous||!l.t?l.x:l.B[0]+7,y=l.sous?l.B[1]+7:l.y;carre(p,x,y,7,{f:ORANGE,c:null}).texte(x,y+2.7,l.nom,{t:9.45,g:true,a:'c'});if(l.t)p.texte(l.sous?l.x:x+10,l.sous?l.B[3]-2:y+3.2,l.t,{t:9,g:true,a:l.sous?'c':'g'})}
  for(const v of G.vues){const o=v.cou?[0,3]:[3,0];p.trait(...v.S[0],...v.S[1],{e:.6,c:BLEU});for(const q of v.S)p.trait(q[0]-o[0],q[1]-o[1],q[0]+o[0],q[1]+o[1],{e:1,c:BLEU});if(v.rappel)p.trait(...v.rappel[0],...v.rappel[1],{e:.4,c:BLEU})}
  for(const n of lisibles(G.numeros))carre(p,n.x,n.y,6.5,{f:BLEU,c:null}).texte(n.x,n.y+2.9,String(n.no),{t:8,g:true,a:'c',c:'#ffffff'});
  for(const v of[...G.dims,...G.vues])p.rect(v.B[0],v.B[1],v.B[2]-v.B[0],v.B[3]-v.B[1],{f:'#ffffff',c:null}).texte(v.plat?v.x:v.x+2.7,v.plat?v.y+2.7:v.y,v.t,{t:7.5,g:true,a:'c',v:!v.plat})}

// Sous le plan d'implantation : comment lire, l'équerre, puis les tableaux. Rend le nombre de feuilles entamées.
function dessousDuPlan(d,p,N,y,{echelle,tableau,chaines,numeros,dense}){
  const I=N.implantation,C=I.cotes,nom='Implantation'+(N.titre?', '+N.titre:'');let feuilles=1;
  const ligne=(t,o={})=>{for(const l of couper(t,W,o.t||8.5,o.g)){place(12);p.texte(M,y,l,{t:8.5,c:GRIS,...o});y+=(o.t||8.5)*1.28}},suite=()=>{y=entete(d,p,nom+' (suite)',N.sous)+8;feuilles++},place=h=>{if(y+h>748)suite()};
  ligne(`Échelle : ${echelle} po pour 1 pi, à l’impression à 100 %. Toutes les mesures partent de la face extérieure ${N.beton?'du béton':'des poteaux du contour'}.`);
  if(chaines.length)ligne('Ouvertures : du coin gauche du mur, vu de l’extérieur et marqué d’un point. En gras, leur centre et la longueur du mur.'+(tableau.length?' * Voir le tableau.':''));else if(tableau.length)ligne('* Ouvertures cotées au tableau.');
  const caches=numeros&&numeros.length-lisibles(numeros).length;
  if(dense)ligne('Bâtiment trop long pour que ses murs intérieurs se cotent sur ce plan : leurs distances sont au tableau, et leurs numéros, au plan coté en bandes.');else if(caches)ligne(`Faute de place, ${caches} numéros de murs manquent sur ce petit plan : le plan coté les a tous.`);
  y+=3;if(N.lisses)ligne(N.lisses,{t:9.5,g:true,c:'#000000'});const eq=I.equerre;if(!eq.length)ligne('Équerre : aucun rectangle ne relie de vrais coins de ce contour ; aucune diagonale n’est donnée.',{t:9.5,c:'#000000'});
  eq.forEach((r,i)=>{const[a,b]=r.diagonales,n=g=>`du coin ${g.noms[0]} au coin ${g.noms[1]}`;ligne((i?'Deuxième contrôle : ':'Équerre : ')+(b?`les deux diagonales, ${n(a)} et ${n(b)}, font chacune `:`la diagonale ${n(a)} fait `)+(C.some(c=>c.estime)?'≈ ':'')+D.pieds(r.d)+'.'+(r.diagonales.some(g=>g.vide)?' Le ruban passe au-dessus d’un renfoncement.':''),{t:9.5,g:!i,c:'#000000'})});
  for(const t of d.alertes)ligne(t,{t:9.5,g:true,c:ROUGE});
  if(I.approche)ligne('≈ : mesure prise du dessin, à confirmer. Une distance saisie dans la page la fixe.',{t:9.5,g:true,c:ROUGE});
  const filet=()=>p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'}),titre=(t,h=52)=>{y+=9;place(h);p.texte(M,y+4,t,{t:12,g:true});y+=10};
  if(I.murs.length){const col=[M+20,M+84,M+148,M+244,M+332],tete=()=>{for(const[i,t]of[[1,'Longueur'],[2,'De la face extérieure'],[3,'Du côté opposé'],[4,'Distances libres']])p.texte(col[i],y+4,t,{t:8,c:GRIS});y+=9};titre(I.murs.some(w=>w.poutre)?I.murs.every(w=>w.poutre)?'Poutres':'Murs intérieurs et poutres':'Murs intérieurs');tete();
    for(const w of I.murs){const notes=[...(w.poutre?[`Poutre de ${w.nom}.${w.colonnes.length?` Colonne${w.colonnes.length>1?'s':''} (${w.fut}), à l’axe, du bout ${w.couche?'gauche':'du bas'} : ${w.colonnes.map(c=>coter(c.s,w.longueur.fixe)).join(' ; ')}.`:' Sans colonne.'}`]:[]),...(w.biais?[`${Math.abs(w.u[0]*w.u[1])>.002?'En biais':'Sans mur extérieur parallèle'}. Ses bouts, au milieu de son épaisseur : ${w.biais.map(b=>`${coter(b.x,false)} ${w.reperes[0]?`de ${w.reperes[0]}, à gauche,`:'du point le plus à gauche'} et ${coter(b.y,false)} ${w.reperes[1]?`de ${w.reperes[1]}, en bas`:'du point le plus bas'}`).join(' ; ')}.`]:[]),...w.bouts.map(b=>`Bout ${b.nom} libre, à ${coter(b.v,b.fixe)} de ${b.de}.`),...(w.portes.length?[`Porte${w.portes.length>1?'s':''}, du bout ${w.couche?'gauche':'du bas'} : ${w.portes.map(o=>`${coter(o.g)} à ${coter(o.d)}, centre ${coter(o.c)}`).join(' ; ')}.`]:[])],l=notes.length?couper(notes.join(' '),W-20,8):[];
      if(y+15+l.length*10>748){suite();tete()}filet();carre(p,M+7,y+7.5,5.5,{f:BLEU,c:null}).texte(M+7,y+10.2,String(w.no),{t:7.5,g:true,a:'c',c:'#ffffff'}).texte(col[0],y+11,w.poutre?'Poutre':`${w.porteur?'Porteur':'Cloison'} 2 × ${w.e===3.5?4:6}`,{t:9}).texte(col[1],y+11,coter(w.L,w.longueur.fixe),{t:9});
      if(w.pres)p.texte(col[2],y+11,`${coter(w.pres.v,w.pres.fixe)} de ${w.pres.nom}`,{t:9.5,g:true});if(w.loin)p.texte(col[3],y+11,`${coter(w.loin.v,w.loin.fixe)} de ${w.loin.nom}`,{t:9,c:GRIS});w.libres.slice(0,2).forEach((o,i)=>p.texte(col[4]+i*106,y+11,`${coter(o.v,o.fixe)} jusqu’à ${o.nom}`,{t:9}));y+=15;for(const t of l){p.texte(col[0],y+7,t,{t:8,c:GRIS});y+=10}}
    filet();y+=6}
  const de=m=>m.length?m.map(q=>`à ${coter(q.v,q.fixe)} de ${q.nom}`).join(' et '):'loin de tout mur d’équerre : à situer sur place',faits=[...I.tremies.map(t=>{const[,no,ab]=/^(\d*)([ab]?)$/.exec(nomTremie(I,t));return[`Trémie de l’escalier${no&&' '+no} du ${N.implantation.arrive}${ab&&', partie '+ab}`,`${coter(t.l)} × ${coter(t.h)}, ${de(t.mesures)}.${I.defauts.includes(t.de)?' À corriger : voir sa fiche.':''}`]}),...I.escaliers.map((e,i)=>[`Escalier${I.escaliers.length>1?' '+(i+1):''} vers le ${I.monte}`,`${coter(e.l)} × ${coter(e.h)} au plancher, ${de(e.mesures)}. Sa trémie se cote au niveau du dessus.`])];
  // Le centre de chaque semelle de colonne : la distance que partage toute la ligne, puis celles qui se suivent le long d'elle.
  const serie=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' et '+l[l.length-1],semelles=(I.semelles||[]).map(({dit,n,a,b})=>[`${n>1?n+' semelles':'Semelle'} ${dit?'de '+dit:'à faire calculer'}`,a?`centrée${n>1?'s':''} à ${coter(a.v,a.fixe)} de ${a.nom}${[...new Set(b.map(q=>q.nom))].map(t=>` et à ${serie(b.filter(q=>q.nom===t).map(q=>coter(q.v,q.fixe)))} de ${t}`).join('')}.`:'loin de tout mur d’équerre : à situer sur place.']);
  for(const[t,L]of[[[...(I.tremies.length?[new Set(I.tremies.map(t=>t.de)).size>1?'Trémies':'Trémie']:[]),...(I.escaliers.length?[(I.tremies.length?'e':'E')+(I.escaliers.length>1?'scaliers':'scalier')]:[])].join(' et '),faits],['Semelles de colonne',semelles],[I.terrasses?.length>1?'Terrasses':'Terrasse',I.terrasses||[]]])if(L.length){titre(t,34);for(const[a,b]of L){const w=Pdf.largeur(a+' : ',9,true),l=couper(b,W-w,9);place(14+(l.length-1)*11);filet();p.texte(M,y+11,a+' :',{t:9,g:true});for(const t of l){p.texte(M+w,y+11,t,{t:9});y+=11.5}y+=3.5}filet();y+=6}
  if(tableau.length){const col=[M,M+30,M+150,M+230,M+310,M+390],tete=()=>{for(const[i,t]of[[0,'Mur'],[2,'Bord gauche'],[3,'Centre'],[4,'Bord droit'],[5,'Ouverture brute']])p.texte(col[i],y+4,t,{t:8,c:GRIS});y+=9};titre('Ouvertures, du coin gauche vu de l’extérieur');tete();
    for(const c of tableau)for(const b of c.baies){if(y+14>748){suite();tete()}filet();p.texte(col[0],y+11,c.nom,{t:9.5,g:true}).texte(col[1],y+11,b.sorte,{t:9}).texte(col[2],y+11,coter(b.g),{t:9}).texte(col[3],y+11,coter(b.c),{t:9.5,g:true}).texte(col[4],y+11,coter(b.d),{t:9}).texte(col[5],y+11,`${D.pouces(b.l).replace(' po','')} × ${D.pouces(b.h)}`,{t:9});y+=15}filet()}
  return feuilles}

function implantation(d,p,N){
  const I=N.implantation,y=entete(d,p,'Implantation'+(N.titre?', '+N.titre:''),N.sous),n=ECHELLES.findIndex(([e])=>{const m=marges(I,e/12);return m.l<=W&&m.H<=500}),E=ECHELLES.slice(n<0?ECHELLES.length-1:n);
  // L'échelle : la plus grande qui entre sur la feuille, ou un cran de moins si les tableaux y tiennent alors aussi, sans qu'aucune cote perde sa place.
  const feuilles=G=>{const essai=new Pdf('');essai.page();return dessousDuPlan(d,essai,N,y+G.H+16,G)};let G=disposer(I,E[0],y);
  if(E[1]&&feuilles(G)>1){const e=disposer(I,E[1],y,0,true);if(feuilles(e)===1&&e.tableau.length<=G.tableau.length){const H=disposer(I,E[1],y,e.air);if(H.perdues<=G.perdues)G=H}}
  dessinerImplantation(p,I,G,N.beton);dessousDuPlan(d,p,N,y+G.H+16,G)}

// Un mur si long que les cotes de ses pièces se toucheraient à l'impression se dessine en bandes : sous 1,25 point par pouce, soit au-delà de
// 36 pi pour la largeur d'une feuille. On coupe à un poteau de pleine hauteur, loin des ouvertures ; les deux bandes voisines le montrent.
const LISIBLE=1.25;
const bouts=m=>[Math.min(0,...m.pieces.map(q=>q[1])),Math.max(m.L,...m.pieces.map(q=>q[2]))],debout=m=>m.pieces.filter(q=>(q[0]===2||q[0]===3||q[0]===4)&&q[3]<2.1).sort((a,b)=>a[1]-b[1]);
function bandes(m){
  const[g,dr]=bouts(m),n=Math.ceil((dr-g)*LISIBLE/W-.001),D_=debout(m),pleins=D_.filter(q=>q[0]===2&&!m.ouvertures.some(o=>q[2]>o.a&&q[1]<o.a+o.l)),seuls=pleins.filter(q=>!D_.some(o=>o!==q&&o[1]<q[2]+4&&o[2]>q[1]-4));if(n<2||!pleins.length)return null;
  const R=[];for(let k=1;k<n;k++){const v=g+(dr-g)*k/n,c=(seuls.length?seuls:pleins).reduce((m,q)=>Math.abs(q[1]-v)<Math.abs(m[1]-v)?q:m);if(!R.includes(c))R.push(c)}
  const B=[...R,null].map((c,k)=>({de:k?R[k-1]:null,a:c,g:k?R[k-1][1]-4:g,dr:c?c[2]+4:dr}));return B.map(b=>({...b,e:W/Math.max(...B.map(b=>b.dr-b.g))}))}

// Les ouvertures vues d'une bande (ou de tout le mur), leur chaîne de cotes, et la hauteur `v` à réserver aux cotes trop serrées pour rester couchées.
function chaineDe(m,e,B){
  const d0=B?.de?B.de[1]:0,d1=B?.a?B.a[1]:m.L,baies=m.ouvertures.filter(o=>o.a+o.l>d0&&o.a<d1),T=[d0,...baies.flatMap(o=>[o.a,o.a+o.l]),d1];
  const S=T.slice(1).map((b,i)=>{const a=T[i],g=i%2===1,t=D.pieds(b-a),w=Pdf.largeur(t,8,g);return{a,b,g,t,w,c:(a+b)/2*e,vide:b-a<=.01,couche:w<=(b-a)*e}}).filter(s=>!s.vide);
  S.forEach((s,i)=>{const libre=o=>!o?.couche||Math.abs(o.c-s.c)>=(o.w+s.w)/2+3;if(!s.couche&&s.w<(s.b-s.a)*e+10&&libre(S[i-1])&&libre(S[i+1]))s.couche=true});
  return{baies,S,v:baies.length?20+Math.max(0,...S.filter(s=>!s.couche).map(s=>Pdf.largeur(s.t,7)-6)):0}}
const hauteurs=m=>[Math.min(0,...m.pieces.map(q=>q[3])),Math.max(...m.pieces.map(q=>Math.max(q[4],q[8])),m.pignon?0:m.beton?80:97)];

// L'élévation d'un mur, sur `max` points de haut, avec la chaîne de cotes de ses ouvertures au-dessus. `B` : n'en dessiner qu'une bande.
function elevation(p,m,y,max,B){
  const[pied,haut]=hauteurs(m),[g,dr]=B?[B.g,B.dr]:bouts(m),e=Math.min(B?.e??W/(dr-g),max/(haut-pied)),x0=M+(B?0:(W-(dr-g)*e)/2)-g*e,X=s=>x0+s*e,Y=z=>y+14+(haut-z)*e,{baies,S,v}=chaineDe(m,e,B);
  if(baies.length){
    y+=v;for(const s of S){const a=X(s.a),b=X(s.b);p.trait(a,y-8,b,y-8,{e:.5,c:GRIS}).trait(a,y-11,a,y-5,{e:.7}).trait(b,y-11,b,y-5,{e:.7});if(s.couche)p.texte((a+b)/2,y-12,s.t,{t:8,g:s.g,a:'c'});else p.texte((a+b)/2+2.5,y-12,s.t,{t:7,v:true})}}
  for(const q of[...m.pieces].sort((a,b)=>b[5]-a[5])){const a=Math.max(g,q[1]),b=Math.min(dr,q[2]);if(b<=a)continue;const f={f:q===B?.de||q===B?.a?ORANGE:TEINTE[q[0]]||'#eeeeee',c:q[0]===22?null:'#3b2a12',e:.35},z=(s,i,j)=>q[i]+(q[j]-q[i])*(s-q[1])/(q[2]-q[1]);
    if(q[3]===q[7]&&q[4]===q[8])p.rect(X(a),Y(q[4]),(b-a)*e,(q[4]-q[3])*e,f);else p.poly([[[a,3,7],[b,3,7],[b,4,8],[a,4,8]].map(([s,i,j])=>[X(s),Y(z(s,i,j))])],f)}
  // Le raccord d'une bande : le bois continue au-delà, sans bout dessiné.
  for(const[q,x]of[[B?.de,g],[B?.a,dr]])if(q){const a=X((q[1]+q[2])/2),b=y+14+(haut-pied)*e;p.trait(X(x),Y(haut)-1,X(x),b+1,{e:1.4,c:'#ffffff'}).trait(a,Y(haut)-9,a,Y(haut),{e:1.2,c:ORANGE}).texte(X(x),b+57,'Raccord',{t:8.5,g:true,a:x===g?'g':'d',c:'#9a3412'})}
  for(const o of baies){const cx=X(o.a+o.l/2),cy=Y((o.bas+o.tete)/2-(o.creux||0));const a=D.pouces(o.l).replace(' po','')+' ×',b=D.pouces(o.tete-o.bas),t=[m.beton?7.5:9,7.5,6.5].find(t=>Pdf.largeur(b,t,true)<o.l*e-3);if(t)p.texte(cx,cy,a,{t,g:true,a:'c'}).texte(cx,cy+t*1.2,b,{t,g:true,a:'c'});else if(o.l*e>8){const s=a+' '+b,w=Pdf.largeur(s,6.5,true);if(w<(o.tete-o.bas)*e)p.texte(cx+2.3,cy+w/2,s,{t:6.5,g:true,v:true})}}
  return{X,y:y+14+(haut-pied)*e}}
// La longueur hors tout, sous l'élévation.
function hors_tout(p,m,X,y){p.trait(X(0),y,X(m.L),y,{e:.6}).trait(X(0),y-4,X(0),y+4,{e:.9}).trait(X(m.L),y-4,X(m.L),y+4,{e:.9});const tt=D.pieds(m.L),lw=Pdf.largeur(tt,11,true)+10;p.rect(X(m.L/2)-lw/2,y-6,lw,12,{f:'#ffffff',c:null}).texte(X(m.L/2),y+4,tt,{t:11,g:true,a:'c'})}

// ── Murs préfabriqués ── Où va chaque section, ce qu'elle mesure et ce qu'elle pèse ; puis le bois à poser au chantier, par-dessus les joints.
function sections(d,p,N){
  const S=N.sections,n=S.liste.length,titre='Sections de murs'+(N.titre?', '+N.titre:''),sous=`${n} section${n>1?'s':''}, environ ${S.poids} lb en tout`,h=316;
  let y=entete(d,p,titre,sous);const haut=y,g=N.mettre(W,h,{mb:46}),P=q=>[M+g.X(q[0]),haut+g.Y(q[1])];
  p.poly([g.pts.map(P),g.dedans.map(P).reverse()],{f:MARINE,c:null});
  for(const q of g.existants||[])p.poly([q.map(P)],{f:'#b6c2cf',c:null});
  for(const c of g.cloisons||[])if(c.colonnes)poutreVue(p,c.q,c.colonnes,P);else p.poly([c.q.map(P)],{f:MARINE,c:null});
  for(const o of g.ouvertures)p.poly([o.q.map(P)],{f:'#ffffff',c:null});
  for(const[a,b]of S.joints)p.trait(...P(a),...P(b),{c:ORANGE,e:2.2});
  // Le nom d'une section se pose contre elle, du côté du bâtiment ; plus loin, ou de côté, si un mur ou un autre nom prend la place.
  const pris=S.marques.map(m=>{const[x,v]=P(m.c),a=(Math.abs(m.u[0])*m.l+Math.abs(m.u[1])*m.e)/2*g.z,b=(Math.abs(m.u[1])*m.l+Math.abs(m.u[0])*m.e)/2*g.z;return[x-a,v-b,x+a,v+b]});
  for(const m of g.places){const x=M+m.gx,v=haut+m.gy;pris.push([x-g.R,v-g.R,x+g.R,v+g.R]);if(m.texte){const w=Pdf.largeur(m.texte,10.5,true),a=M+m.tx-(m.col?w/2:0);pris.push([a,haut+m.ty-9,a+w,haut+m.ty+3])}}
  for(const m of S.marques){const w=Pdf.largeur(m.nom,9,true)+7,c=P(m.c),places=[];
    [0,.15,-.15,.3,-.3].forEach((f,i)=>(m.interieur?[1,-1]:[1]).forEach((s,j)=>[0,9,18].forEach((r,k)=>{const q=s*(m.e/2*g.z+3+(Math.abs(m.n[0])*w+Math.abs(m.n[1])*13)/2+r),x=c[0]+m.u[0]*f*m.l*g.z-m.n[0]*q,v=c[1]-m.u[1]*f*m.l*g.z+m.n[1]*q;places.push({x,v,n:i*12+j+k*30,B:[x-w/2,v-6.5,x+w/2,v+6.5]})})));
    const o=meilleure(places,c=>pris.reduce((s,b)=>s+commun(c.B,b),0)*2)||places[0];pris.push(o.B);
    p.rect(o.B[0],o.B[1],w,13,{f:m.interieur?'#e8f2fb':'#fff1e6',c:m.interieur?BLEU:ORANGE,e:.8}).texte(o.x,o.v+3.2,m.nom,{t:9,g:true,a:'c'})}
  lettres(p,g,haut);y+=h+16;
  const ligne=(t,s,o)=>{for(const l of couper(t,W,s,o?.g)){p.texte(M,y,l,{t:s,...o});y+=s+3.5}};
  ligne(`Sections d’au plus ${S.camion}. Un trait orange marque chaque joint. Poids approximatif, panneaux compris, sans portes ni fenêtres.`,9,{c:GRIS});
  // Mur par mur : l'équipe qui pose les sections sait quelle longueur va où.
  if(S.haute.length){y+=3;ligne('À poser au chantier, par-dessus les joints, le rang du haut de la sablière, de gauche à droite de chaque mur.',9.5);
    for(const int of[false,true])for(const b of new Set(S.haute.filter(o=>o.interieur===int).map(o=>o.bois)))ligne(`${int?'Murs intérieurs':'Murs du contour'} en ${b} : ${S.haute.filter(o=>o.interieur===int&&o.bois===b).map(o=>`${o.mur}, ${o.dit.map(t=>t.replace(/ /g,'\u00a0')).join(' + ')}`).join('\u00a0; ')}.`,9.5)}
  if(S.pignon){y+=3;ligne(S.pignon,9.5)}
  y+=3;ligne('Levage, étais et raidisseurs des grandes ouvertures : à prévoir par l’atelier et le grutier, à confirmer.',9.5,{g:true,c:ROUGE});
  y+=8;let i=0;const pas=16;
  while(i<n){if(i){y=entete(d,p,titre+' (suite)',sous)+4}
    const libre=Math.max(1,Math.floor((744-y-16)/pas)),c=Math.min(3,Math.ceil((n-i)/libre)),larg=(W-22*(c-1))/c,rangs=Math.min(libre,Math.ceil((n-i)/c)),T=c>2?9:10.5,G=c>2?36:46,R=c>2?7.5:8.5,haut=y+14;
    for(let k=0;k<c&&i<n;k++){const x=M+k*(larg+22),filet=v=>p.trait(x,v,x+larg,v,{e:.4,c:'#b4cbe2'});let v=haut;p.texte(x,v-4,'Section',{t:R,c:GRIS}).texte(x+G,v-4,'Longueur × hauteur',{t:R,c:GRIS}).texte(x+larg,v-4,'Poids',{t:R,c:GRIS,a:'d'});
      for(let r=0;r<rangs&&i<n;r++,i++){const s=S.liste[i],c_=s.trop.length?ROUGE:'#000000',cote=`${s.long} × ${s.haut}`,x0=x+G,t=[T,T-1,T-2].find(t=>Pdf.largeur(cote,t)<x+larg-Pdf.largeur(s.poids,T,true)-5-x0)||T-2.5;filet(v);p.texte(x,v+11.5,s.nom,{t:T,g:true,c:c_}).texte(x0,v+11.5,cote,{t,c:c_}).texte(x+larg,v+11.5,s.poids,{t:T,g:true,a:'d'});v+=pas}filet(v)}}
}

// Posées debout, des feuilles de la longueur courante s'arrêtent à un pouce du haut du mur : mieux vaut le savoir avant de commander.
function noteFeuilles(m){if(m.profil)return'';const h=Math.max(...m.pieces.map(q=>q[4])),n=Math.floor(h/12+.001);return h-n*12>.06&&h-n*12<4?`Posées debout, des feuilles de 4 × ${n} ne couvrent pas ce mur de ${D.pouces(h)} : prévoyez des feuilles plus longues ou une rangée de plus. La commande compte la rangée de plus, en 4 × 8.`:''}

// Les hauteurs à tracer sur les poteaux. Une même hauteur se dit une fois ; quand il y en a plusieurs, la largeur des ouvertures les départage, ou leur
// place si deux pareilles n'ont pas la même hauteur.
function hauteursDe(m){return[...new Set(m.ouvertures.map(o=>o.creux||0))].sort((a,b)=>a-b).map(c=>hauteursDu(m,m.ouvertures.filter(o=>(o.creux||0)===c),c)).filter(Boolean).join(' ')}
// Celles d'un garage plus bas se mesurent de sa dalle.
function hauteursDu(m,L,creux){
  const O=m.beton?[]:L.filter(o=>o.tete>0),F=O.filter(o=>o.bas>.01);if(!O.length)return'';
  const dire=(c,L)=>{const G=new Map();for(const o of L){const v=Math.round(o[c]*16)/16;G.set(v,[...G.get(v)||[],o])}
    const large=l=>[...new Set(l.map(o=>D.pouces(o.l).replace(/ po$/,'')))],tous=[...G.values()].flatMap(large),net=new Set(tous).size===tous.length;
    return[...G].sort((a,b)=>b[1].length-a[1].length).map(([v,l])=>`à ${D.pouces(v)}`+(G.size<2?'':` (${l.length>1?'celles':'celle'} ${net?`de ${large(l).join(', ')} po de large`:`qui commence${l.length>1?'nt':''} à ${l.map(o=>D.pieds(Math.round(o.a*16)/16)).join(', ')}`})`)).join(', ')};
  // Un linteau collé sous la sablière ne dit plus où l'ouverture finit : les deux hauteurs se donnent.
  const H=O.filter(o=>o.pied>o.tete+.01),s=H.length>1?'s':'',tetes=H.length?`tête ${O.length>1?'des ouvertures':'de l’ouverture'} ${dire('tete',O)} ; dessous ${s?'des linteaux':'du linteau'}, collé${s} sous la sablière, ${dire('pied',H)}`:`dessous ${O.length>1?'des linteaux':'du linteau'} ${dire('tete',O)}`;
  return`Hauteurs, ${creux?'de la dalle du garage':'du plancher brut'} : ${tetes}${F.length?` ; dessus ${F.length>1?'des appuis':'de l’appui'} ${dire('bas',F)}`:''}.`}

function mur(d,p,m,note){
  let y=entete(d,p,m.titre,m.cote);const B=bandes(m),pieds=debout(m),lisses=m.pieces.filter(q=>q[0]===(m.pignon?7:1)),org=lisses.length?Math.min(...lisses.map(q=>q[1])):0,suite=()=>{y=entete(d,p,m.titre+' (suite)',m.cote)},mots=[m.bas,hauteursDe(m),m.reperes,note].filter(Boolean).flatMap(t=>couper(t,W,10));
  // Traçage de la lisse : bord gauche de chaque poteau, mesuré du bout gauche de la lisse, là où s'accroche le ruban.
  const tracer=(X,L,R=[])=>{let der=-1e9;for(const q of L){const x=X((q[1]+q[2])/2),r=R.includes(q),g=q[0]!==2||r,t=coter(Math.max(0,q[1]-org));p.trait(x,y+1,x,y+5,{e:.5});if(x-der>7.4||r){p.texte(x+2.4,y+8+Pdf.largeur(t,6.8,g),t,{t:6.8,g,v:true});der=x}}};
  if(B){
    // Chaque bande aussi haute que possible, sans dépasser la feuille quand il y en a deux.
    const[pied,haut]=hauteurs(m),fond=Math.min(708,731-14*mots.length),prend=(b,max)=>{const e=Math.min(b.e,max/(haut-pied));return 21+chaineDe(m,e,b).v+14+(haut-pied)*e+66},max=[190,175,160,145,132,120].find(h=>y+B.reduce((s,b)=>s+prend(b,h),0)<=fond)||150;
    B.forEach((b,k)=>{if(y+prend(b,max)>748)suite();y+=13;p.texte(M,y,`Bande ${k+1} de ${B.length}, ${b.de?'du raccord':'du bout gauche'} ${b.a?'au raccord':'au bout droit'}`,{t:9.5,g:true});y+=8;
    const E=elevation(p,m,y,max,b);y=E.y;tracer(E.X,pieds.filter(q=>(!b.de||q[1]>b.de[1]-.01)&&(!b.a||q[1]<b.a[1]+.01)),[b.de,b.a]);y+=66});if(y+17+14*mots.length>748){suite();y+=4}y+=6}
  else{const E=elevation(p,m,y,225);y=E.y;tracer(E.X,pieds);y+=50;hors_tout(p,m,E.X,y);y+=20}
  p.texte(M,y,m.vue+'. Traçage : bord gauche de chaque pièce ; en gras, les pièces d’ouverture.',{t:8.5,c:GRIS});y+=11;
  p.texte(M,y,`Mesures prises du bout gauche de la ${m.pignon?'sablière':'lisse'}`+(Math.abs(org)<.02?'.':org>0?`, à ${D.pouces(org)} du coin.`:`, ${D.pouces(-org)} avant le coin.`)+(B?' Au raccord, le poteau orange est le même sur les deux bandes.':''),{t:8.5,c:GRIS});
  for(const l of mots){y+=14;if(y>746){suite();y+=2}p.texte(M,y,l,{t:10})}
  // La liste de coupe passe sur deux colonnes quand elle serait trop serrée, puis sur une autre feuille.
  const n=Math.max(1,m.coupe.length),tient=c=>(690-y)/Math.ceil(n/c)>=13;let c=tient(1)?1:2;if(!tient(c)){suite();y-=10;c=tient(1)?1:2}
  y+=26;p.texte(M,y,'Liste de coupe',{t:14,g:true});y+=8;
  const larg=(W-24*(c-1))/c,rangs=Math.ceil(n/c),haut=y+16,pas=Math.min(21,(740-haut)/rangs),T=c>1?10:12,
    // Sur deux colonnes, chaque titre a sa place, la quantité se range d'après la plus longue pièce, et un nom trop long rapetisse un peu.
    lon=c>1?larg-Pdf.largeur('Coupé',9)-9:420,qte=c>1?lon-11-Math.max(Pdf.largeur('Longueur',9),...m.coupe.map(q=>Pdf.largeur(q.long,T,true))):250;
  for(let k=0;k<c;k++){const x=M+k*(larg+24),filet=y=>p.trait(x,y,x+larg,y,{e:.4,c:'#b4cbe2'});y=haut;p.texte(x+qte,y-4,'Quantité',{t:9,c:GRIS,a:'d'}).texte(x+lon,y-4,'Longueur',{t:9,c:GRIS,a:'d'}).texte(x+larg,y-4,'Coupé',{t:9,c:GRIS,a:'d'});
    for(const q of m.coupe.slice(k*rangs,(k+1)*rangs)){const w=qte-6-Pdf.largeur(String(q.n),T,true),t=[T-1,T-1.5,T-2].find(t=>Pdf.largeur(q.nom,t)<=w)||T-2;filet(y);p.texte(x,y+pas*.68,tenir(q.nom,w,t),{t}).texte(x+qte,y+pas*.68,q.n,{t:T,g:true,a:'d'}).texte(x+lon,y+pas*.68,q.long,{t:T,g:true,a:'d'}).rect(x+larg-12,y+pas*.2,T-1,T-1,{e:.7});y+=pas}filet(y)}
}

// Les murs de béton, plusieurs par page : les ouvertures cotées du coin gauche.
function beton(d,p,N,murs){
  const notes=couper(`Vue de l’extérieur. Élévation du dessous de la dalle au dessus du béton.${N.recul?` Longueurs du béton : il dépasse la charpente de ${N.recul}.`:''} Semelle : ${N.semelleTexte}. Drainage à confirmer.`,W,8.5),pris=(m,h)=>{const[pied,haut]=hauteurs(m),[g,dr]=bouts(m),e=Math.min(W/(dr-g),h/(haut-pied));return 70+chaineDe(m,e).v+(haut-pied)*e};
  // Quatre murs par feuille, un peu plus petits s'il le faut pour que la note entre sous le dernier ; sinon, un de moins.
  let y;for(let i=0,n,h;i<murs.length;i+=n){y=entete(d,p,'Murs de béton',N.betonTexte)+4;for(n=Math.min(4,murs.length-i);;n--){const fond=i+n<murs.length?748:744-(notes.length-1)*11;h=[70,66,62,58,54].find(h=>y+murs.slice(i,i+n).reduce((s,m)=>s+pris(m,h),0)<=fond);if(h||n===1)break}
   for(const m of murs.slice(i,i+n)){p.texte(M,y+10,m.titre,{t:13,g:true}).texte(L-M,y+10,m.ouvertures.length?`${m.ouvertures.length} ouverture${m.ouvertures.length>1?'s':''}`:'Aucune ouverture',{t:10,a:'d',c:GRIS});
    const e=elevation(p,m,y+16,h||54);y=e.y+14;hors_tout(p,m,e.X,y);y+=26}}
  y=Math.min(y,744-(notes.length-1)*11);for(const l of notes){p.texte(M,y,l,{t:8.5,c:GRIS});y+=11}}

// Plan de pose des poutrelles : une ligne par poutrelle, ce qui les porte au niveau du dessous, sous son nom, une cote par portée et la bande des
// ouvertures pour les conduits ; puis le compte par longueur, et la poutrelle la plus fréquente, de face.
function plancher(d,p,N){
  const f=N.plancher;let y=entete(d,p,f.titre,N.sous);p.texte(M,y+2,f.texte,{t:10});y+=14;
  // Le compte, par longueur et, pour les conduits, par place de l'ouverture : hors du milieu, elle donne un sens à la poutrelle.
  const l=Pl.pareilles(f.large?f.rangs:f.rangs.map(r=>r.slice(0,3))),serre=l.length>12,cols=f.large?serre?3:2:serre?4:3,lig=Math.ceil(l.length/cols),mi=([,c,o])=>Math.abs(o-c/2)<.25,sens=!!f.large&&l.some(q=>q[2]!=null&&!mi(q)),
    ou=q=>!f.large?'':q[2]==null?'sans ouverture':mi(q)?(serre?'':'ouverture ')+'au milieu':serre?'à '+coter(q[2]):`ouverture à ${D.pieds(q[2])} d’un bout`;
  // Le plan commence sous le titre et finit sous sa dernière lettre : ce qu'il laisse de blanc sert au bas de la feuille, où la poutrelle de face a sa place.
  const g=N.mettre(W,430-Math.min(45,(sens?11:0)+17*Math.max(0,lig-2)),{mb:46}),haut=[...g.pts.map(q=>g.Y(q[1])),...g.places.flatMap(m=>[m.gy-g.R,m.gy+g.R,m.ty+3])].filter(Number.isFinite),fin=Math.max(...haut);y+=10-Math.min(...haut);
  const X=v=>M+g.X(v),Y=v=>y+g.Y(v),P=q=>[X(q[0]),Y(q[1])],V=(s,q)=>P(f.T([s,q])),plat=!f.sens,
    cadre=(a,b,e=0)=>[Math.min(a[0],b[0])-e,Math.min(a[1],b[1])-e,Math.max(a[0],b[0])+e,Math.max(a[1],b[1])+e],rect=(B,s)=>p.rect(B[0],B[1],B[2]-B[0],B[3]-B[1],s),cases=f.bandes.map(({cadre:[a,b,c,e]})=>cadre(P([a,b]),P([c,e]))),durs=f.appuis.filter(a=>a.sorte!=='prevoir');
  for(const B of cases)rect(B,{f:'#e3effb',c:null});for(const e of g.escaliers)if(e.vide)dessus(p,e,X,Y);
  for(const a of durs)if(a.sorte==='poutre')poutreVue(p,Pl.coins(a),a.colonnes,P);else p.poly([Pl.coins(a).map(P)],{f:'#c9d6e6',c:MARINE,e:.6,...(a.e?{}:{d:[5,3]})});
  // Deux poutrelles bout à bout sur un appui : un jour entre elles, pour qu'on n'y lise pas une seule pièce.
  const jour=(q,s,i)=>f.rangs.some(r=>Math.abs(r[0]-q)<1&&Math.abs(r[i]-s)<.5)?1.5/g.z:0;
  for(const r of f.rangs){const[q,a,b]=r,u=V(a+jour(q,a,2),q),v=V(b-jour(q,b,1),q);p.trait(...u,...v,{c:f.doubles.has(r)?ORANGE:BLEU,e:.8})}
  for(const B of cases)rect(B,{c:GRIS,e:.7,d:[1.2,2.4]});for(const b of f.bandes)p.trait(...V(b.s,b.q0),...V(b.s,b.q1),{c:GRIS,e:.45,d:[8,2,1.5,2]});
  for(const c of f.chevetres)p.rect(X(c.x0),Y(c.y1),X(c.x1)-X(c.x0),Math.max(Y(c.y0)-Y(c.y1),.6),{f:ORANGE,c:null});
  for(const a of f.appuis)if(a.sorte==='prevoir')p.trait(...P(a.a),...P(a.b),{c:ROUGE,e:2,d:[6,4]});
  p.poly([g.pts.map(P),D.decaler(g.pts,1.2/g.z).map(P).reverse()],{f:MARINE,c:null});
  if(f.dalle)for(const[a,b]of f.dalle.bord)p.trait(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),{c:MARINE,e:1.2,d:[6,3]});
  lettres(p,g,y);
  // Chaque cote et chaque nom se place là où il couvre le moins : d'abord les portées, entre deux poutrelles, puis l'axe des ouvertures et les
  // appuis. Rien ne couvre ce qui est déjà écrit (`ecrits`) ; une ligne (`fils`) peut s'interrompre pour un mot.
  const ecrits=[...g.places.flatMap(m=>{const x=M+m.gx,v=y+m.gy,w=m.texte?Pdf.largeur(m.texte,10.5,true):0,tx=M+m.tx-(m.col?w/2:0);return[[x-g.R,v-g.R,x+g.R,v+g.R],...(w?[[tx,y+m.ty-10,tx+w,y+m.ty+3]]:[])]}),...g.escaliers.filter(e=>e.vide).flatMap(e=>e.trous.map(t=>cadre(P([t.x0,t.y0]),P([t.x1,t.y1]))))],fils=[],
    somme=(L,B)=>L.reduce((s,q)=>s+commun(q,B),0),gene=B=>somme(ecrits,B)+somme(fils,B),libre=B=>somme(ecrits,B)<.02*(B[2]-B[0])*(B[3]-B[1]);
  const sol=f.dalle?.coeur&&['Dalle sur le sol','Dalle'].find(t=>Pdf.largeur(t,10)<f.dalle.coeur.d*g.z*2+8);if(sol){const[x,v]=P(f.dalle.coeur.p),w=Pdf.largeur(sol,10)/2;p.texte(x,v+3,sol,{t:10,a:'c',c:GRIS});ecrits.push([x-w,v-6,x+w,v+6])}
  // Une cote de `a` à `b`, son texte le long des poutrelles, ou en travers quand la place manque. Il se pousse de côté plutôt que de couvrir une bande.
  const tirer=(a,b,mots,t)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),fil=cadre(a,b,1.5),n=gene(fil)*.4;for(const[s,sens]of[...mots.map(s=>[s,plat]),[mots.at(-1),!plat]]){const w=Pdf.largeur(s,t,true)+5,long=sens===plat?w/2:t*.62,L=[.5,.42,.58,.34,.66,.26,.74,.18,.82].filter(r=>Math.min(r,1-r)*l>long+2).map(r=>{const x=a[0]+(b[0]-a[0])*r,v=a[1]+(b[1]-a[1])*r,B=sens?[x-w/2,v-t*.62,x+w/2,v+t*.62]:[x-t*.62,v-w/2,x+t*.62,v+w/2];return{x,y:v,B,n:n+Math.abs(r-.5)*20+gene(B)+(libre(B)?0:400)+somme(cases,B)*.3}});if(L.length){const c=L.reduce((p,q)=>q.n<p.n?q:p);return{a,b,s,t,fil,plat:sens,...c}}}return{a,b,fil,n:n+400}},
    vues=[],poser=L=>{const c=L.reduce((p,q)=>q.n<p.n?q:p).K,B=c.map(k=>k.B&&libre(k.B)?k.B:null);c.forEach((k,i)=>{if(!B[i])k.s='';else ecrits.push(B[i]);fils.push(k.fil);vues.push(k)})};
  for(const{places,P:T}of f.travees)poser(places.map(({q,S,n})=>{const K=T.filter(o=>S[o.j+1]-S[o.j]>15).map(o=>tirer(V(S[o.j],q),V(S[o.j+1],q),[coter(o.v)+(o.varie?' au plus':'')],9));return{K,n:n*.06+K.reduce((s,k)=>s+k.n,0)}}));
  for(const c of f.cotes)poser(c.places.map((q,i)=>{const k=tirer(V(c.de,q),V(c.s,q),['axe à '+coter(Math.abs(c.s-c.de)),coter(Math.abs(c.s-c.de))],8);return{K:[k],n:k.n+Math.abs(i+.5-c.places.length*.25)*.8}}));
  // Le nom d'un appui, le long de lui, avec le numéro qu'il porte sur le plan de son niveau ; le numéro seul si le nom ne tient pas. Un appui sans
  // numéro peut se passer de nom : la couleur et la note le disent.
  const noms=f.appuis.flatMap(a=>{const u=P(a.a),v=P(a.b),l=Math.hypot(v[0]-u[0],v[1]-u[1]),e=[(v[0]-u[0])/l,(v[1]-u[1])/l],debout=Math.abs(e[1])>.7,no=a.no,nom=Pl.nommer(a).replace(no?` ${no}`:'','');
    for(const t of no?[nom,'']:[nom]){const w=t?Pdf.largeur(t,8.5,true)+(no?17:4):13,L=[.5,.4,.6,.3,.7,.2,.8,.12,.88].filter(r=>Math.min(r,1-r)*l>w/2-1).map(r=>{const x=u[0]+e[0]*l*r,z=u[1]+e[1]*l*r,B=debout?[x-6.5,z-w/2,x+6.5,z+w/2]:[x-w/2,z-6.5,x+w/2,z+6.5];return{x,z,B,n:Math.abs(r-.5)*25+gene(B)*3+(libre(B)?0:400)+somme(cases,B)}}),c=L.length?L.reduce((p,q)=>q.n<p.n?q:p):null;
      if(c&&(libre(c.B)||!t)){ecrits.push(c.B);return[{...c,t,no,debout,rouge:a.sorte==='prevoir'}]}}return[]});
  const vraies=vues.filter(k=>Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1])>1);for(const k of vraies){p.trait(...k.a,...k.b,{e:.6,c:MARINE});for(const q of[k.a,k.b])p.trait(q[0]-2.6,q[1]+2.6,q[0]+2.6,q[1]-2.6,{e:1.1,c:MARINE})}
  for(const k of vraies)if(k.s){rect(k.B,{f:'#ffffff',c:null});p.texte(k.plat?k.x:k.x+k.t*.35,k.plat?k.y+k.t*.35:k.y,k.s,{t:k.t,g:true,a:'c',v:!k.plat,c:MARINE})}
  for(const o of noms){rect(o.B,{f:'#ffffff',c:null});const s={t:8.5,g:true,a:'c',v:o.debout,c:o.rouge?ROUGE:MARINE},k=o.no?7.5:0,[x,v]=o.debout?[o.x+3,o.z-k]:[o.x+k,o.z+3];if(o.t)p.texte(x,v,o.t,s);if(o.no){const[i,j]=o.debout?[o.x,o.B[3]-6.5]:[o.B[0]+6.5,o.z];carre(p,i,j,6.5,{f:BLEU,c:null}).texte(i,j+2.9,String(o.no),{t:8,g:true,a:'c',c:'#ffffff'})}}
  const dit=f.large&&Pl.mot(cases,[`Conduits, ${f.large} po`,'Conduits'].map(t=>[t,Pdf.largeur(t,8.5,true)+4,11]),[...ecrits,...fils]);if(dit){rect(dit.B,{f:'#e3effb',c:null});p.texte(dit.v?dit.x+3:dit.x,dit.v?dit.y:dit.y+3,dit.t,{t:8.5,g:true,a:'c',v:dit.v,c:GRIS})}
  y+=fin+24;const dire=(t,s={})=>{for(const l of couper(t,W,s.t||8.5,!!s.g)){p.texte(M,y,l,{t:8.5,c:GRIS,...s});y+=11}};
  if(f.conduit)dire(f.conduit,{t:9.5,c:'#000000'});
  dire('Tout se mesure de la face extérieure des murs : premier rang à un entraxe, portées jusqu’à l’axe de chaque appui.');if(f.portent)dire(f.portent);for(const t of f.notes||[])dire(t);
  if(f.appuis.some(a=>a.sorte==='prevoir'))dire(`En rouge, les appuis à prévoir : poutre ou mur porteur${f.colonnes?', colonnes d’acier aux 8 pi au plus et leurs semelles':''}, à confirmer.`);
  if(f.chevetres.length)dire(`En orange, la cage d’escalier : ${f.doubles.size?`${f.doubles.size} poutrelles jumelées et `:''}des chevêtres doubles. Étriers et calcul à confirmer avec le fabricant.`);
  const nues=vraies.filter(k=>!k.s).length;if(nues)dire(`Faute de place, ${nues>1?`${nues} cotes restent`:'une cote reste'} sans mesure ici : le plan en DXF est à l’échelle.`);
  if(f.dalle)dire(`En tirets, le mur du sous-sol. Au-delà, ${f.dalle.aire} pi² de dalle sur le sol, sur un remblai compacté.`);y+=9;
  if(sens){y-=9;dire(serre?'En gris, du bout le plus proche à l’axe de l’ouverture. Quand elle n’est pas au milieu, tournez la poutrelle pour suivre la bande du plan.':'Une poutrelle dont l’ouverture n’est pas au milieu a un sens : tournez-la pour que l’ouverture suive la bande du plan.',{c:'#000000'});y+=9}
  const T=f.large&&serre?9.5:11,pas=Math.min(17,(744-y)/Math.max(1,lig));
  l.forEach((q,i)=>{const x=M+Math.floor(i/lig)*W/cols,yy=y+(i%lig)*pas,t='× '+D.pieds(q[1]);p.texte(x+22,yy,String(q[0]),{t:T,g:true,a:'d'}).texte(x+28,yy,t,{t:T}).texte(x+34+Pdf.largeur(t,T),yy,ou(q),{t:serre?7.5:9,c:GRIS})});y+=lig*pas;
  if(f.type)deFace(p,f.type,y,f.large,f.prof,f.nom)}
// La poutrelle la plus fréquente, de face, s'il reste de la place au bas de la feuille : ce que le fabricant a besoin de voir.
function deFace(p,t,y,large,prof,nom='Poutrelle'){
  const e=Math.min(3.2,(W-92)/t.l,(744-y-46)/prof);if(e<1.3)return;const x0=M+4,bas=y+18+prof*e,X=s=>x0+s*e,Z=z=>bas-z*e,coche=(x,v)=>p.trait(x-2.6,v+2.6,x+2.6,v-2.6,{e:1.1,c:MARINE}),cote=(a,b,v,t)=>{p.trait(a,v,b,v,{e:.6,c:MARINE});coche(a,v);coche(b,v);const w=Pdf.largeur(t,8.5,true)+5;p.rect((a+b)/2-w/2,v-5,w,10,{f:'#ffffff',c:null}).texte((a+b)/2,v+3,t,{t:8.5,g:true,a:'c',c:MARINE})};
  p.texte(M,y+8,`${nom} de ${D.pieds(Math.round(t.l*16)/16)}, de face : ${t.n>1?`${t.n} pareilles`:'une seule'}`,{t:10,g:true,c:MARINE});
  for(const q of t.pieces)p.poly([q.map(([s,z])=>[X(s),Z(z)])],{f:'#f3e2c2',c:'#5d4320',e:.45});
  if(t.o!=null){const a=X(t.o-large/2),b=X(t.o+large/2),s=`${large} × ${D.pouces(prof-3)}`,i=Math.min(9,(prof-3)*e*.6);if(Pdf.largeur(s,i,true)+4<b-a)p.texte((a+b)/2,Z(prof/2)+i*.35,s,{t:i,g:true,a:'c',c:MARINE});
    for(const[u,v]of[[Z(prof)-5,Z(prof-1.5)],[Z(1.5),bas+13]])p.trait(X(t.o),u,X(t.o),v,{e:.45,c:GRIS});cote(X(0),X(t.o),bas+13,coter(t.o));cote(X(t.o),X(t.l),bas+13,coter(t.l-t.o))}
  const x=X(t.l)+9;p.trait(x,Z(0),x,Z(prof),{e:.6,c:MARINE});coche(x,Z(0));coche(x,Z(prof));p.texte(x+6,Z(prof/2)+3,D.pouces(prof),{t:8.5,g:true,c:MARINE})}

// Plan de montage d'un toit : une ligne par ferme, les maîtresses en orange et plus larges, chaque modèle sous son repère.
const rectDe=(x,y,t,s,g)=>{const w=Pdf.largeur(t,s,g);return[x-w/2,y-s,x+w/2,y+2]};
function montage(d,p,N,T){
  const fleches=[];let y=entete(d,p,T.titre,T.sous);const h=430,g=N.mettre(W,h,{mb:46}),X=v=>M+g.X(v),Y=v=>y+g.Y(v),P=q=>[X(q[0]),Y(q[1])];
  p.poly([g.pts.map(P),g.dedans.map(P).reverse()],{f:'#c3d3e5',c:null});
  if(T.grenier){p.poly([T.grenier.map(P)],{f:'#e3effb',c:null});T.grenier.forEach((q,i,L)=>p.trait(...P(q),...P(L[(i+1)%L.length]),{c:BLEU,e:.9,d:[4,2.5]}))}
  for(const[x0,y0,x1,y1,s]of g.lignes)p.trait(X(x0),Y(y0),X(x1),Y(y1),{c:'#9dbddb',e:.7,d:s===2?[1.5,3]:[5,3]});
  for(const c of T.chevrons||[])p.trait(...P(c.a),...P(c.b),{c:MARINE,e:.95});
  for(const F of T.fleches){const a=P(F.de),b=P(F.a),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[(b[0]-a[0])/l,(b[1]-a[1])/l],w=Pdf.largeur(F.pente,10.5,true)+8,o=Math.abs(e[0])>.7?[a[0]+e[0]*l/2,a[1]-7]:[a[0]+(w>32?w/2+6:18),(a[1]+b[1])/2+3];fleches.push({a,b,e,o,w,t:F.pente})}
  const tirer=()=>{for(const{a,b,e,o,w,t}of fleches)p.trait(...a,...b,{c:ORANGE,e:2.2}).poly([[b,[b[0]-e[0]*10-e[1]*4.5,b[1]-e[1]*10+e[0]*4.5],[b[0]-e[0]*10+e[1]*4.5,b[1]-e[1]*10-e[0]*4.5]]],{f:ORANGE,c:null}).rect(o[0]-w/2,o[1]-10.5,w,14,{f:'#ffffff',c:'#9dbddb',e:.4}).texte(o[0],o[1],t,{t:10.5,g:true,a:'c',c:ORANGE})};
  // Sous des fermes, les flèches se posent par-dessus ; les repères leur laissent la place.
  if(!T.fermes.length)tirer();
  const gros=f=>Fe.maitresse(f),fine=f=>f.sorte===Fe.EMPANNON||f.sorte===Fe.NOUE||f.sorte===Fe.DEMI;
  for(const f of T.fermes)if(!gros(f))p.trait(...P(f.a),...P(f.b),{c:f.sorte>=Fe.EMPANNON?BLEU:MARINE,e:f.sorte===Fe.FAITIER||f.sorte===Fe.PIGNON?1.6:fine(f)?.8:.95,...(f.sorte===Fe.NOUE?{d:[5,2]}:{})});
  for(const f of T.fermes)if(gros(f))p.trait(...P(f.a),...P(f.b),{c:ORANGE,e:Math.max(2.6,f.plis*1.5*g.z)});
  const pris=g.places.flatMap(m=>{const x=M+m.gx,v=y+m.gy,r=[[x-g.R,v-g.R,x+g.R,v+g.R]];if(m.texte){const w=Pdf.largeur(m.texte,10.5,true),tx=M+m.tx-(m.col?w/2:0);r.push([tx,y+m.ty-10,tx+w,y+m.ty+3])}return r});
  // Les lucarnes par-dessus, en brun : leur contour et leur numéro, que les repères évitent.
  for(const l of T.lucarnes||[]){const[x,v]=P(l.au),w=Pdf.largeur(l.no,11,true)+8;p.poly([l.pts.map(P)],{c:'#8a5524',e:1.5}).rect(x-w/2,v-7.5,w,15,{f:'#ffffff',c:'#8a5524',e:.8}).texte(x,v+3.8,l.no,{t:11,g:true,a:'c',c:'#8a5524'});pris.push([x-w/2,v-7.5,x+w/2,v+7.5])}
  if(T.fermes.length){tirer();for(const{a,b,o,w}of fleches)pris.push([o[0]-w/2,o[1]-10.5,o[0]+w/2,o[1]+3.5],[Math.min(a[0],b[0])-5,Math.min(a[1],b[1])-5,Math.max(a[0],b[0])+5,Math.max(a[1],b[1])+5])}
  for(const e of Fe.etiqueter(T.suites,P,t=>[Pdf.largeur(t,8,true)+4,10.5],pris,5)){const m=Fe.SORTES[e.sorte].lettre==='FM';p.rect(e.x-e.w/2,e.y-e.h/2,e.w,e.h,{f:m?ORANGE:'#ffffff',c:m?null:'#9dbddb',e:.4}).texte(e.x,e.y+2.8,e.texte,{t:8,g:true,a:'c',c:m?'#ffffff':MARINE})}
  lettres(p,g,y);y+=h+18;
  for(const[t,s={}]of T.notes)for(const l of couper(t,W,9.5,!!s.g)){if(y>744)y=entete(d,p,T.titre+' (suite)',T.sous)+4;p.texte(M,y,l,{t:9.5,c:GRIS,...s});y+=12.5}
}

// Les modèles à faire fabriquer : profil, portée, hauteur, pente et débords, deux par rangée.
function modelesFermes(d,p,T){
  const nom=T.titre.replace('Plan de montage des fermes','Fermes à fabriquer');let y=entete(d,p,nom,T.sous);// Ce qu'on dit d'un plafond en pente ou d'un grenier : une ligne, ou deux. Sous deux pentes : où tombe le faîte.
  const larg=(W-22)/2,dites=m=>m.plafond||m.grenier||Fe.autrePente(m)?couper(Plaf.lier((m.plafond?Fe.ditPlafond(m.plafond):m.grenier?Fe.ditGrenier(m.grenier):Fe.ditFaite(m,'du bout gauche')).replace(/^./,c=>c.toUpperCase())),larg,8.5):[],haut=128+Math.max(0,...T.modeles.map(m=>dites(m).length-1))*10.5,haute=v=>v<24?D.pouces(v):D.pieds(v),libre=larg-82,tout=m=>m.portee+m.debord[0]+m.debord[1],base=Math.min(...T.modeles.map(m=>libre/tout(m)));
  T.modeles.forEach((m,i)=>{const col=i%2;if(!col&&i&&(y+=haut)>758-haut)y=entete(d,p,nom+' (suite)',T.sous);
    const x=M+col*(larg+22),w=Pdf.largeur(m.repere,10.5,true)+10,fm=Fe.maitresse(m);p.trait(x,y+4,x+larg,y+4,{e:.5,c:'#b4cbe2'}).rect(x,y+10,w,15,{f:fm?ORANGE:MARINE,c:null}).texte(x+w/2,y+21.2,m.repere,{t:10.5,g:true,a:'c',c:'#ffffff'}).texte(x+w+7,y+21,Fe.SORTES[m.sorte].nom,{t:11,g:true}).texte(x+larg,y+21,`× ${m.n}`,{t:13,g:true,a:'d'});
    const q=Fe.profil(m),lo=Math.min(0,...q.dessus.map(o=>o[1])),z=Math.min(base*2.6,libre/tout(m),52/(m.haut-lo)),long=m.portee*z,gx=x+(larg-72-tout(m)*z)/2+m.debord[0]*z,sol=y+34+52-(52-(m.haut-lo)*z)*.5+lo*z,G=([a,b])=>[gx+a*z,sol-b*z];
    // Membrures de 2 × 4 : le dessus, puis l'entrait.
    const e=3.5*z,D1=q.dessus.map(G),bas=q.dessous.map(G);
    p.poly([[...D1,...bas.reverse()]],{f:'#f3e2c2',c:'#5d4320',e:.5}).poly([q.entrait.map(G)],{f:'#f3e2c2',c:'#5d4320',e:.5});
    // Une ferme de grenier : le reste de ses membrures, puis la pièce, en bleu.
    if(q.chambre){for(const c of q.chambre.membrures)p.poly([c.map(G)],{f:'#f3e2c2',c:'#5d4320',e:.4});p.poly([q.chambre.piece.map(G)],{f:'#e3effb',c:BLEU,e:.7})}
    // Un plafond en pente : ce dont son milieu dépasse les appuis. Sa cote s'écrit dessous, en bleu elle aussi : dans le dessin, elle couvrirait l'entrait.
    if(m.plafond){const xm=gx+long/2,zm=sol-m.plafond.monte*z;p.trait(gx,sol,gx+long,sol,{e:.35,c:BLEU,d:[2.5,2]}).trait(xm,sol,xm,zm,{e:.6,c:BLEU}).trait(xm-2.5,sol,xm+2.5,sol,{e:.7,c:BLEU}).trait(xm-2.5,zm,xm+2.5,zm,{e:.7,c:BLEU})}
    if(q.droite){const xd=D1[D1.length-1][0];p.rect(xd-e*.45,sol-m.talon[1]*z,e*.45,m.talon[1]*z-e*.9,{f:'#f3e2c2',c:'#5d4320',e:.5})}
    const yc=sol+9;p.trait(gx,yc,gx+long,yc,{e:.5,c:GRIS}).trait(gx,yc-3,gx,yc+3,{e:.7,c:GRIS}).trait(gx+long,yc-3,gx+long,yc+3,{e:.7,c:GRIS}).texte(gx+long/2,yc+10.5,D.pieds(m.portee),{t:9.5,g:true,a:'c'});
    const xh=gx+Math.max(long+m.debord[1]*z,0)+9;p.trait(xh,sol,xh,sol-m.haut*z,{e:.5,c:GRIS}).trait(xh-3,sol,xh+3,sol,{e:.7,c:GRIS}).trait(xh-3,sol-m.haut*z,xh+3,sol-m.haut*z,{e:.7,c:GRIS}).texte(xh+5,sol-m.haut*z/2+3,haute(m.haut),{t:8.5});
    p.texte(x,y+114,tenir([Fe.ditPentes(m).replace(/^p/,'P'),m.plat>1?`plat de ${D.pieds(m.plat)}`:'',m.debord.some(v=>v>.5)?`${m.debord.every(v=>v>.5)?'débords':'débord'} de ${D.pouces(Math.max(...m.debord))}`:'sans débord',m.portee-m.cime>1&&m.sorte===Fe.EMPANNON?`membrure du haut de ${D.pieds(m.cime)}`:''].filter(Boolean).join(', '),larg,8.5),{t:8.5,c:GRIS});
    dites(m).forEach((t,i)=>p.texte(x,y+124.5+i*10.5,t,{t:8.5,c:m.plafond?BLEU:GRIS}));
    if(m.plis>1)p.texte(x,y+124.5,`${m.plis} plis, à confirmer par le fabricant`,{t:8.5,c:ROUGE})});
  y+=haut+14;if(y>740)y=entete(d,p,nom+' (suite)',T.sous)+4;p.texte(M,y,'Profils à titre d’information : hauteur au talon, membrures, connecteurs et plis viennent des dessins du fabricant.',{t:9,g:true,c:ROUGE})}

// L'escalier : son profil développé, volée après volée, puis ses nombres et le traçage des limons.
function escalier(d,p,f){
  const E=f.E,g=E.giron,r=E.r,V=E.volees,l=E.palier?E.large:0,course=V.reduce((s,v)=>s+(v.n-1)*g,0)+l,po=v=>D.pouces(Math.round(v*16)/16);let y=entete(d,p,f.titre,'');if(f.note){p.texte(M,y+4,f.note,{t:10,g:true});y+=16}
  const ep=E.plancher,e=Math.min((W-110)/(course+40),250/(E.h+8)),x0=M+46,X=s=>x0+s*e,Y=z=>y+18+(E.h-z)*e;let s=0;
  p.rect(X(-14),Y(0),(course+44)*e,3,{f:'#c9a36c',c:null});p.rect(X(course)+.75*e,Y(E.h),26*e,ep*e,{f:'#e3c79c',c:'#3b2a12',e:.4});
  V.forEach((v,i)=>{const z0=v.base*r,m=v.n-1,c=Math.hypot(g,r),th=11.25*c/g,b0=z0-1.5-r*.75/g+r-th,f_=q=>b0+q*r/g,fin=m*g+.75,bas=Math.max(0,-b0*g/r);
    // Le limon, taillé en crémaillère, puis les marches et les contremarches.
    const C=[];for(let j=0;j<m;j++)C.push([j*g+.75,z0+j*r+r-1.5],[(j+1)*g+.75,z0+j*r+r-1.5]);const T=[[.75,Math.max(0,f_(.75))],...C,[fin,f_(fin)],...(b0+.75*r/g<0?[[Math.max(.75,bas),0]]:[])];
    p.poly([T.map(q=>[X(s+q[0]),Y(q[1])])],{f:'#ecd0a0',c:'#3b2a12',e:.5});
    for(let j=0;j<v.n;j++){p.rect(X(s+j*g),Y(z0+(j+1)*r-(j<m?1.5:0)),Math.max(.75*e,.6),(r-(j<m?1.5:0))*e,{f:'#c4883f',c:null});if(j<m)p.rect(X(s+j*g-1),Y(z0+(j+1)*r),(g+1)*e,1.5*e,{f:'#a66d35',c:null})}
    s+=m*g;if(i===0&&E.palier){p.rect(X(s)+.75*e,Y(E.zPalier),(l-.75)*e,8*e,{f:'#e3c79c',c:'#3b2a12',e:.4}).texte(X(s+l/2),Y(E.zPalier)-5,'palier',{t:8.5,a:'c',c:GRIS});s+=l}});
  const xg=X(-14)-10;p.trait(xg,Y(0),xg,Y(E.h),{e:.6}).trait(xg-4,Y(0),xg+4,Y(0),{e:.9}).trait(xg-4,Y(E.h),xg+4,Y(E.h),{e:.9}).texte(xg-4,Y(E.h/2)+Pdf.largeur(po(E.h),10,true)/2-10,D.pieds(Math.round(E.h*16)/16),{t:10,g:true,v:true});
  y=Y(0)+22;p.trait(X(0),y,X(course),y,{e:.6}).trait(X(0),y-4,X(0),y+4,{e:.9}).trait(X(course),y-4,X(course),y+4,{e:.9});const t=D.pieds(Math.round(course*16)/16),lw=Pdf.largeur(t,10,true)+10;p.rect(X(course/2)-lw/2,y-6,lw,12,{f:'#ffffff',c:null}).texte(X(course/2),y+3.6,t,{t:10,g:true,a:'c'});
  y+=22;if(E.palier){p.texte(M,y,'Profil développé : la deuxième volée tourne après le palier.',{t:8.5,c:GRIS});y+=14}y+=6;
  for(const[a,b]of f.faits){p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'}).texte(M,y+13.5,a,{t:10.5,c:GRIS}).texte(L-M,y+13.5,b,{t:11,g:true,a:'d'});y+=19}p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'});y+=20;
  for(const q of[`Traçage du limon dans un 2 × 12 : équerre à ${po(r)} et ${po(g)}, soit un pas de ${po(Math.hypot(g,r))} le long du bois.`,`Pied du limon : la première contremarche se coupe à ${po(r-1.5)}, la marche de 1 1/2 po complète la hauteur.`,'Marches en 2 × 12 avec un nez de 1 po, contremarches de 3/4 po. La finition des planchers et des marches n’est pas comptée.','Main courante, garde-corps et limites de hauteur et de giron : à vérifier avec la municipalité.']){p.texte(M,y,q,{t:9.5});y+=13.5}
  for(const q of f.defauts){y+=3;p.texte(M,y+4,q,{t:10.5,g:true,c:ROUGE});y+=14}}

// Un texte en autant de lignes de `w` points qu'il en faut.
function couper(t,w,s,g=false){const L=[];let l='';for(const m of t.split(' ')){const n=l?l+' '+m:m;if(l&&Pdf.largeur(n,s,g)>w){L.push(l);l=m}else l=n}return l?[...L,l]:L}
// Coupe un texte au mot, pour qu'il tienne dans `w` points.
function tenir(t,w,s,g=false){if(Pdf.largeur(t,s,g)<=w)return t;const m=t.split(' ');while(m.length&&Pdf.largeur(m.join(' ')+' …',s,g)>w)m.pop();return m.length?m.join(' ')+' …':''}

// À droite, une case à cocher quand la livraison arrive.
function commande(d,p){
  const TOTAL=L-M-34,NET=TOTAL-82,nom='Commande'+(d.parArticle?' par article':'')+(d.partie?', '+d.partie:'');let y=entete(d,p,nom,d.sousCommande);const suite=()=>{y=entete(d,p,nom+' (suite)',d.sousCommande)};
  const pertes=couper(d.perte,W,10);pertes.forEach((l,i)=>p.texte(M,y+2+i*12.5,l,{t:10,c:GRIS}));y=alertes(d,p,y+5.5+pertes.length*12.5,()=>entete(d,p,nom+' (suite)',d.sousCommande)+2);
  if(d.questions.length){p.texte(M,y,'Questions ouvertes',{t:11,g:true,c:ROUGE});y+=14;for(const q of d.questions){p.texte(M,y,q,{t:9.5});y+=12}y+=4}
  for(const g of d.commande){const tete=t=>{y+=14;p.texte(M,y,t,{t:13,g:true}).texte(NET,y,d.colonnes[0],{t:9,c:GRIS,a:'d'}).texte(TOTAL,y,d.colonnes[1],{t:9,c:GRIS,a:'d'}).texte(L-M,y,'Reçu',{t:9,c:GRIS,a:'d'});y+=6};if(y>670)suite();tete(g.titre);
    for(const l of g.lignes){
     // Une note trop longue pour la place qui reste à droite du nom passe dessous, entière.
     const x=M+Pdf.largeur(l.nom,10.5)+6,note={t:8.5,c:l.doute?ROUGE:GRIS},tient=!l.note||Pdf.largeur(l.note,8.5)<=NET-Pdf.largeur(l.net,10.5)-8-x,dessous=tient?[]:couper(l.note,NET-M-20,8.5);
     if(y+dessous.length*10.5>732){suite();tete(g.titre+' (suite)')}p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'}).texte(M,y+13,l.nom,{t:10.5});if(l.note&&tient)p.texte(x,y+13,l.note,note);dessous.forEach((t,i)=>p.texte(M,y+23.5+i*10.5,t,note));p.texte(NET,y+13,l.net,{t:10.5,a:'d',c:GRIS}).texte(TOTAL,y+13,l.total,{t:l.t==null?10:11.5,g:true,a:'d',c:l.t==null?ROUGE:'#000000'}).rect(L-M-11,y+3.5,10.5,10.5,{e:.7});y+=18+dessous.length*10.5}
    p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'});y+=6}
}

// Dans quelle planche se coupe chaque pièce, rangée par rangée. Il suit les murs et les terrasses tant qu'il tient en `BREF` feuilles ; plus long, il s'imprime à part.
const BREF=4,decoupe=(d,p)=>Debit.dessiner(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ROUGE,Pdf,D}),feuillesDeCoupe=d=>{if(!d.decoupe?.sur||!d.decoupe.planches)return 0;const p=new Pdf('');decoupe(d,p);return p.pages.length};

// Ce que chaque pièce demande : plancher, plafond, murs et plinthes, avec un total par niveau.
function parPiece(d,p){
  const nom='Par pièce'+(d.partie?', '+d.partie:''),X=[L_-216,L_-144,L_-72,L_],nb=v=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:0}).format(v);let y=entete(d,p,nom,d.sousCommande)+2;
  for(const l of couper(d.notePieces,W,9.5)){p.texte(M,y,l,{t:9.5,c:GRIS});y+=12.5}
  const tete=t=>{y+=16;p.texte(M,y,t,{t:13,g:true});['Plancher, pi²','Plafond, pi²','Murs, pi²','Plinthes, pi'].forEach((c,i)=>p.texte(X[i],y,c,{t:9,c:GRIS,a:'d'}));y+=6},suite=t=>{if(y>728){y=entete(d,p,nom+' (suite)',d.sousCommande);tete(t+' (suite)')}},filet=()=>p.trait(M,y,L_,y,{e:.4,c:'#b4cbe2'}),
    rang=(l,g)=>['plancher','plafond','murs','plinthes'].forEach((c,i)=>p.texte(X[i],y+13,nb(l[c]),{t:10.5,g,a:'d'}));
  for(const g of d.pieces){const t=d.pieces.length>1||g.k?g.titre:'Pièces';if(y>660){y=entete(d,p,nom+' (suite)',d.sousCommande)}tete(t);
    for(const l of g.lignes){suite(t);const x=M+Pdf.largeur(l.nom,10.5)+6,tient=x+Pdf.largeur(l.dit,8.5)<X[0]-50;filet();p.texte(M,y+13,l.nom,{t:10.5}).texte(tient?x:M,y+(tient?13:23.5),l.dit,{t:8.5,c:GRIS});rang(l);y+=tient?18:28.5}
    suite(t);p.trait(M,y,L_,y,{e:1,c:MARINE}).texte(M,y+13,'Total',{t:10.5,g:true});rang(g.total,true);y+=20}}

// Ce que la page a vérifié dans le plan, avec l'article du Code et la fiche de GCR, puis ce qui se vérifie au chantier.
const selonLeCode=(d,p)=>Conformite.dessiner(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU});

// La page couverture : la maison finie, sa charpente de face et de l'arrière, l'essentiel du projet et ce que contiennent les fiches.
const LEGENDES=['Aperçu de la maison finie','Charpente, vue de face','Charpente, vue de l’arrière'];
function couverture(d,p){
  entete(d,p,tenir(d.infos?.client||d.nom,W*.62,24,true),d.resume);const[a,...b]=d.images,h=W*a.h/a.w;let y=98;p.titres.length=0;
  p.image(a,M,y,W,h).rect(M,y,W,h,{e:.5,c:'#b4cbe2'}).texte(M,y+h+12,LEGENDES[0]+', couleurs à titre d’exemple',{t:8.5,c:GRIS});y+=h+22;
  const w=(W-12)/2;let bas=0;b.forEach((im,i)=>{const x=M+i*(w+12),k=w*im.h/im.w;p.image(im,x,y,w,k).rect(x,y,w,k,{e:.5,c:'#b4cbe2'}).texte(x,y+k+12,LEGENDES[i+1],{t:8.5,c:GRIS});bas=Math.max(bas,k)});return y+bas+32}
// Le contenu se remplit quand toutes les pages sont faites : une ligne par partie, avec sa première page.
function sommaire(d,p,y){
  const L=[];for(const[t,n]of p.titres){const s=t.replace(/ \(suite\)$/,''),c=s.replace(/^(?:Section |Mur (?!de béton)(?:intérieur )?)\S+/,'Murs').replace(/^Pignon du mur \S+/,'Pignons').replace(/^(Plan de montage des fermes|Fermes à fabriquer).*/,'Fermes de toit');if(!L.some(o=>o[0]===c))L.push([c,n])}
  p.o=p.pages[0];const w=(W-24)/2,max=Math.floor((746-y-16)/13);p.texte(M,y,'Le projet',{t:12,g:true,c:MARINE}).texte(M+w+24,y,'Dans ces fiches',{t:12,g:true,c:MARINE});
  // Une phrase entre au complet ou pas du tout.
  let z=y+16,n_=0;for(const t of[...(d.infos?.adresse?[d.infos.adresse]:[]),...d.reglages]){const l=couper(t,w,9);if(n_+l.length>max)continue;n_+=l.length;for(const s of l){p.texte(M,z,s,{t:9,c:GRIS});z+=13}}
  // Trop long : les pages de détail sortent de la liste en premier, jamais la commande.
  let R=L;for(const d of[/^Plan de coupe/,/^À vérifier/,/^Implantation/,/^Escalier/,/^Pignons/,/^Plancher/,/^Murs de béton/,/^Murs/])if(R.length>max)R=R.filter(o=>!d.test(o[0]));if(R.length>max){const fin=R.filter(o=>/^Commande/.test(o[0]));R=[...R.filter(o=>!fin.includes(o)).slice(0,max-fin.length),...fin]}z=y+16;for(const[t,n]of R.slice(0,max)){p.texte(M+w+24,z,tenir(t,w-26,9),{t:9}).texte(L_,z,String(n),{t:9,g:true,a:'d'});z+=13}}

// ── Descente des charges ── Un petit plan par niveau, où une case barrée marque ce qui descend, avec le numéro de sa ligne ; puis le chemin de chacune.
function charges(d,p){
  const C=d.charges,w=(W-18)/2,n=C.plans.length,h=n>2?168:210;let y=entete(d,p,'Descente des charges',d.nom===d.resume?'':d.resume)+4,bas=y;
  C.plans.forEach((P,i)=>{const col=i%2,x0=M+col*(w+18);if(!col)y=bas;const[a,b,c,e]=P.cadre,z=Math.min((w-24)/(b-a),(h-34)/(e-c)),ox=x0+(w-(b-a)*z)/2,oy=y+22+(h-34-(e-c)*z)/2,X=v=>ox+(v-a)*z,Y=v=>oy+(e-v)*z,Q=q=>[X(q[0]),Y(q[1])];
    p.texte(x0,y+8,P.titre,{t:11,g:true});bas=Math.max(bas,y+h+8);
    p.poly([P.pts.map(Q),P.dedans.map(Q).reverse()],{f:P.beton?'#b9c3cf':'#c9d6e6',c:MARINE,e:.5});
    for(const q of P.murs)p.poly([q.map(Q)],{f:'#7f98b5',c:null});for(const q of P.poutres)p.trait(...Q(q[0]),...Q(q[1]),{c:MARINE,e:1,d:[5,3]});for(const t of P.trous)p.rect(X(t.x0),Y(t.y1),X(t.x1)-X(t.x0),Y(t.y0)-Y(t.y1),{c:GRIS,e:.5,d:[3,2]});
    for(const c of P.cotes){const[x,y]=Q(c.p);p.texte(x+c.n[0]*9,y-c.n[1]*9+3,c.nom,{t:8,c:GRIS,a:'c'})}
    const pris=P.marques.map(m=>{const[x,y]=Q([m.x,m.y]),r=m.semelle?Math.max(4,m.semelle*z/2):3.6;return[x-r,y-r,x+r,y+r]});
    for(const m of P.marques){const[x,y]=Q([m.x,m.y]),r=3.6,c=m.g===2?ROUGE:ORANGE;
      if(m.semelle)p.rect(x-m.semelle*z/2,y-m.semelle*z/2,m.semelle*z,m.semelle*z,{c:GRIS,e:.6,d:[2,1.5]});
      if(m.colonne)p.rect(x-2.6,y-2.6,5.2,5.2,{f:MARINE,c:null});else p.rect(x-r,y-r,2*r,2*r,{f:'#ffffff',c,e:1.3}).trait(x-r,y-r,x+r,y+r,{c,e:1}).trait(x-r,y+r,x+r,y-r,{c,e:1})}
    // Les numéros, tout près de leur repère, sans en couvrir un autre.
    for(const m of P.marques){const[x,y]=Q([m.x,m.y]),l=Pdf.largeur(m.no,7.5,true),r=Math.max(3.5,(m.semelle||0)*z/2),places=[[x+r+2,y-4.5],[x+r+2,y+9.5],[x-r-2-l,y-4.5],[x-r-2-l,y+9.5],[x-l/2,y-r-3.5],[x-l/2,y+r+9]].map(([a,b])=>({a,b,B:[a-1,b-6.5,a+l+1,b+1.5]})),t=places.find(t=>!pris.some(q=>commun(q,t.B)>.2))||places[0];pris.push(t.B);p.texte(t.a,t.b,m.no,{t:7.5,g:true,c:m.g===2?ROUGE:MARINE})}});
  y=bas+8;const suite=()=>{y=entete(d,p,'Descente des charges (suite)',d.nom===d.resume?'':d.resume)+10;tete()},tete=()=>{p.texte(M+22,y,'Ce qui descend',{t:8.5,c:GRIS}).texte(M+232,y,'Ce qui le reçoit, jusqu’au sol',{t:8.5,c:GRIS});y+=5};
  tete();for(const r of C.lignes){const a=couper(r.de+(r.n>1?`, ${r.n} fois`:''),198,9.5,true),b=couper(r.vers[0].toUpperCase()+r.vers.slice(1)+'.',L_-M-232,9.5),n=Math.max(a.length,b.length);if(y+n*12+6>742)suite();
    p.trait(M,y,L_,y,{e:.4,c:'#b4cbe2'}).texte(M,y+11.5,r.no,{t:10,g:true,c:r.g===2?ROUGE:MARINE});a.forEach((t,i)=>p.texte(M+22,y+11.5+i*12,t,{t:9.5,g:true}));b.forEach((t,i)=>p.texte(M+232,y+11.5+i*12,t,{t:9.5,c:r.g===2?ROUGE:'#000000'}));y+=n*12+5}
  p.trait(M,y,L_,y,{e:.4,c:'#b4cbe2'});y+=16;
  for(const[t,o]of[...C.semelles.map(t=>[t,{t:9.5}]),['Poteaux serrés : ceux qui s’y trouvaient déjà sont compris. Blocs debout : des bouts de 2 × 4, 2 × 6 ou 2 × 8 de la hauteur des poutrelles, entre le mur ou la colonne du dessous et le sous-plancher.',{t:8.5,c:GRIS}],['Le plan suit le chemin des charges ; il ne les calcule pas. Poutres, colonnes, linteaux et semelles sont à confirmer avant de commander ou de couler.',{t:9.5,g:true}]])for(const l of couper(t,W,o.t,o.g)){if(y>742)y=entete(d,p,'Descente des charges (suite)',d.nom===d.resume?'':d.resume)+10;p.texte(M,y,l,o);y+=o.t*1.35}}

// Le pied de chaque page. `d.pages` : combien il y en a, pour que la page le dise avant de les donner.
function finir(d,p){d.pages=p.pages.length;p.pages.forEach((o,i)=>{p.o=o;p.trait(M,758,L-M,758,{e:.4,c:'#b4cbe2'}).texte(M,769,'Aide au dessin et au compte. Ne remplace ni un plan pour construction ni un calcul de structure.',{t:8,c:GRIS}).texte(M,780,'Gracieuseté de Constructo AI, constructoai.ca',{t:8,g:true,c:MARINE}).texte(L-M,770,`${i+1} / ${p.pages.length}`,{t:9,a:'d',c:GRIS})});return p.octets()}

const api={
  chantier(d){const p=new Pdf(d.nom),bas=d.images?couverture(d,p):0;let dit=false;d.niveaux.forEach((N,i)=>{plan(d,p,N,!i);if(N.implantation)implantation(d,p,N);if(N.plancher)plancher(d,p,N);for(const f of N.escaliers||[])escalier(d,p,f);if(N.toitPlat)plancher(d,p,{...N,plancher:N.toitPlat,mettre:(...a)=>({...N.mettre(...a),escaliers:[]})});for(const T of N.montage||[]){montage(d,p,N,T);if(T.modeles.length)modelesFermes(d,p,T)}const B=N.murs.filter(m=>m.beton);if(B.length)beton(d,p,N,B);if(N.sections)sections(d,p,N);for(const m of N.murs)if(!m.beton){const note=m.revetu&&!dit?noteFeuilles(m):'';mur(d,p,m,note);dit||=!!note}});for(const t of d.terrasses||[])Ter.dessiner(d,p,t,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,ECHELLES,Pdf,D});for(const t of d.lucarnes||[])Luc.dessiner(d,p,t,{entete,couper,M,W,L_,GRIS,MARINE,ROUGE,BLEU,Pdf,D});if(api.avecCoupe(d))decoupe(d,p);for(const coupe of d.coupes||[])Coupe.dessiner({...d,coupe},p,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU,ECHELLES,Pdf,D});if(d.charges)charges(d,p);if(d.code?.liste.length)selonLeCode(d,p);if(d.pieces?.length)parPiece(d,p);commande(d,p);if(bas)sommaire(d,p,bas);return finir(d,p)},
  // Les pages de conformité seules, à joindre à une soumission.
  conformite(d){const p=new Pdf('Conformité, '+d.nom);selonLeCode(d,p);return finir(d,p)},
  commande(d){const p=new Pdf('Commande, '+d.nom);commande(d,p);return finir(d,p)},
  // Le bois d'abord ; puis `d.suite`, les feuilles d'autres plans de coupe : des fonctions `(d, p, outils)` qui dessinent à la suite, dans le même document.
  decoupe(d){const p=new Pdf('Plan de coupe, '+d.nom),C=d.decoupe;if(C?.sur&&(C.planches||C.longues.length))decoupe(d,p);for(const f of d.suite||[])f(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU,ECHELLES,Pdf,D});return finir(d,p)},
  feuillesDeCoupe,avecCoupe(d){const n=feuillesDeCoupe(d);return n>0&&n<=BREF},
  // Des étiquettes à coller sur les sections de murs : dix par feuille, de 2 × 4 po chacune. Le nom se lit du sol quand la section est levée.
  etiquettes(d){const p=new Pdf('Étiquettes, '+d.nom),E=d.entreprise||{},I=d.infos||{},projet=[d.nom,I.client,I.no&&'projet '+I.no].filter(Boolean).join(', ');
    d.niveaux.flatMap(N=>(N.sections?.liste||[]).map((s,i,l)=>({...s,rang:`${i+1} de ${l.length}`,niveau:N.titre||''}))).forEach((s,i)=>{const k=i%10;if(!k)p.page();const x=11.25+(k%2)*301.5,y=36+(k>>1)*144,t=[60,50,42].find(t=>Pdf.largeur(s.nom,t,true)<=112)||34,a=x+138,w=x+276-a;
      p.rect(x,y,288,144,{c:'#c9d3df',e:.3}).texte(x+14,y+66,s.nom,{t,g:true,c:MARINE}).texte(a,y+30,tenir(s.long,w,15,true),{t:15,g:true}).texte(a,y+46,'sur '+s.haut,{t:11}).texte(a,y+66,'environ '+s.poids,{t:13,g:true});
      p.trait(x+14,y+84,x+274,y+84,{e:.8,c:ORANGE});if(s.niveau)p.texte(x+14,y+99,s.niveau[0].toUpperCase()+s.niveau.slice(1),{t:10.5,g:true});p.texte(x+274,y+99,s.rang,{t:10.5,a:'d',c:GRIS}).texte(x+14,y+114,tenir(projet,260,9.5),{t:9.5}).texte(x+14,y+128,tenir([E.nom,I.adresse].filter(Boolean).join(', ')||'Constructo AI',228,9.5),{t:9.5,c:GRIS});
      // La flèche montre le haut du mur.
      p.poly([[[x+262,y+108],[x+268,y+117],[x+256,y+117]]],{f:MARINE,c:null}).texte(x+274,y+128,'Haut',{t:9,g:true,a:'d',c:MARINE})});return finir(d,p)}
};
if(typeof module!=='undefined')module.exports=api;else racine.Fiches=api;
})(typeof window!=='undefined'?window:globalThis);
