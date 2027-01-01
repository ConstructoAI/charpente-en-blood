// Les fiches de chantier, niveau par niveau : plan coté, plancher, escalier, une page par mur, puis la commande. Tout vient des données déjà calculées par le module Blood.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin,Pdf=typeof module!=='undefined'?require('./pdf.js'):racine.Pdf;
const M=36,L=612,W=L-2*M,GRIS='#4a5c73',ORANGE='#f97316',ROUGE='#b42318',BLEU='#0078d4',MARINE='#00204f';
const TEINTE=['#ffffff','#e3c79c','#f3e2c2','#dcb27c','#f7ecd6','#c79a62','#e3c79c','#e3c79c'];TEINTE[16]='#c9a36c';TEINTE[22]='#d5dbe1';TEINTE[28]='#a87440';

// La marque de Constructo AI, en `t` points de côté.
function marque(p,x,y,t){const k=t/134,q=(a,b,c,d)=>p.trait(x+a*k,y+b*k,x+c*k,y+d*k,{e:8*k,c:MARINE});
  for(const l of[[[4,70],[4,38],[67,5],[130,38],[130,129],[86,129]],[[4,77],[4,133]],[[22,133],[48,78],[75,133]],[[31,116],[65,116]]])for(let i=1;i<l.length;i++)q(...l[i-1],...l[i]);
  for(const[a,b]of[[57,29],[68,29],[57,40],[68,40]])p.rect(x+a*k,y+b*k,8*k,8*k,{f:MARINE,c:null})}
const carre=(p,x,y,r,s)=>p.rect(x-r,y-r,2*r,2*r,s);

function entete(d,p,titre,sous){
  const E=d.entreprise||{},I=d.infos||{},projet=[I.client,I.adresse].filter(Boolean).join(', ');p.page();
  if(E.nom){p.texte(M,33,tenir(E.nom,W*.5,11,true),{t:11,g:true,c:MARINE}).texte(M,44.5,tenir([E.contact,E.rbq&&'RBQ '+E.rbq].filter(Boolean).join('   '),W*.5,8.5),{t:8.5,c:GRIS})}
  else{marque(p,M,24,20);p.texte(M+26,33,'CONSTRUCTO AI',{t:9,g:true,c:MARINE})}
  const ici=E.nom||projet||I.no;if(ici)p.texte(L-M,33,tenir([d.nom,I.no&&'projet '+I.no].filter(Boolean).join(', '),W*.47,10,true),{t:10,g:true,a:'d',c:MARINE}).texte(L-M,44.5,[tenir(projet,W*.47-Pdf.largeur('   '+d.date,8.5),8.5),d.date].filter(Boolean).join('   '),{t:8.5,c:GRIS,a:'d'});
  else p.texte(M+26,43,d.nom,{t:9.5,c:GRIS}).texte(L-M,43,d.date,{t:9.5,c:GRIS,a:'d'});
  p.texte(M,76,titre,{t:24,g:true,c:MARINE});
  if(sous){let t=12;while(t>8&&Pdf.largeur(titre,24,true)+Pdf.largeur(sous,t)+14>W)t-=.5;p.texte(L-M,76,sous,{t,a:'d'})}p.trait(M,86,L-M,86,{e:1.4,c:MARINE}).rect(M,86,54,2.6,{f:ORANGE,c:null});return 104}

// Un escalier vu de dessus : sa trémie barrée d'une croix, ou ses volées, ses marches et sa flèche.
function dessus(p,e,X,Y){
  const R=(b,s)=>p.rect(X(b.x0),Y(b.y1),X(b.x1)-X(b.x0),Y(b.y0)-Y(b.y1),s);
  if(e.vide){for(const t of e.trous){R(t,{f:'#eef4fb',c:MARINE,e:.8});p.trait(X(t.x0),Y(t.y0),X(t.x1),Y(t.y1),{e:.4,c:GRIS}).trait(X(t.x0),Y(t.y1),X(t.x1),Y(t.y0),{e:.4,c:GRIS})}return}
  for(const b of e.corps)R(b,{f:'#ffffff',c:MARINE,e:.8});for(const[u,v]of e.marches)p.trait(X(u[0]),Y(u[1]),X(v[0]),Y(v[1]),{e:.5,c:MARINE});
  for(const[u,v]of e.fleches){const a=[X(u[0]),Y(u[1])],b=[X(v[0]),Y(v[1])],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=[(b[0]-a[0])/l,(b[1]-a[1])/l];p.trait(...a,...b,{e:1,c:BLEU}).poly([[b,[b[0]-q[0]*6-q[1]*3,b[1]-q[1]*6+q[0]*3],[b[0]-q[0]*6+q[1]*3,b[1]-q[1]*6-q[0]*3]]],{f:BLEU,c:null})}
  for(const t of e.trous)R(t,{c:ORANGE,e:1,d:[5,3]})}

function plan(d,p,N,premier){
  let y=entete(d,p,N.nomPlan||'Plan coté'+(N.titre?', '+N.titre:''),N.sous);const h=390,g=N.mettre(W,h,{mb:46}),X=v=>M+g.X(v),Y=v=>y+g.Y(v),P=q=>[X(q[0]),Y(q[1])];
  p.poly([g.pts.map(P),g.dedans.map(P).reverse()],{f:N.beton?'#8d99a8':MARINE,c:null});
  // Le bâtiment existant, en gris, au dehors du contour.
  for(const q of g.existants||[])p.poly([q.map(P)],{f:'#b6c2cf',c:null});
  for(const e of g.escaliers)dessus(p,e,X,Y);
  for(const c of g.cloisons||[])p.poly([c.q.map(P)],{f:MARINE,c:null});
  for(const o of g.ouvertures){p.poly([o.q.map(P)],{f:'#ffffff',c:null});if(o.vitre){const a=P(o.q[0]),b=P(o.q[1]),c=P(o.q[2]),e=P(o.q[3]);p.trait((a[0]+e[0])/2,(a[1]+e[1])/2,(b[0]+c[0])/2,(b[1]+c[1])/2,{c:BLEU,e:1.2})}
    for(const l of o.traits||[])l.p.slice(1).forEach((q,i)=>p.trait(...P(l.p[i]),...P(q),{c:MARINE,e:l.v?1.3:.5,...(l.d?{d:[2,2]}:{})}))}
  for(const[x0,y0,x1,y1,s]of g.lignes)p.trait(X(x0),Y(y0),X(x1),Y(y1),{c:'#5b9bd0',e:.7,d:s===2?[1.5,3]:[5,3]});
  for(const c of g.cloisons||[]){const[x,y]=P(c.c);carre(p,x,y,8,{f:BLEU,c:null}).texte(x,y+3.4,c.nom,{t:9.5,g:true,a:'c',c:'#ffffff'})}
  lettres(p,g,y);
  const monte=g.escaliers.some(e=>!e.vide),vide=g.escaliers.some(e=>e.vide);
  y+=h+20;p.texte(M,y,N.beton?'Cotes hors tout du béton, qui s’aligne sur la face extérieure des poteaux.':'Cotes hors tout de la charpente, à la face extérieure des poteaux.',{t:9,c:GRIS});
  if(monte||vide){y+=12;p.texte(M,y,[vide?'Cases barrées : le vide au-dessus de l’escalier du dessous.':'',monte?'En orange : la trémie à laisser dans le plancher du dessus.':''].filter(Boolean).join(' '),{t:9,c:GRIS})}y+=20;
  for(const t of N.ecarts||[]){p.texte(M,y,t,{t:10.5,g:/confirmer|calculer/.test(t),c:/confirmer|calculer/.test(t)?ROUGE:'#000000'});y+=14}if(N.ecarts?.length)y+=6;if(!premier)return;
  const n=d.cotes.length,cols=n>8?3:2,lig=Math.ceil(n/cols),lc=W/cols;
  d.cotes.forEach((c,i)=>{const x=M+Math.floor(i/lig)*lc,yy=y+(i%lig)*19;carre(p,x+8,yy-3.4,7.5,{f:ORANGE,c:null}).texte(x+8,yy-.4,c.nom,{t:9,g:true,a:'c'}).texte(x+22,yy,c.cote,{t:11,g:true}).texte(x+22+Pdf.largeur(c.cote,11,true)+7,yy,c.etat,{t:9,c:c.etat==='estimée'?ROUGE:GRIS})});
  y+=lig*19+10;for(const l of d.reglages){p.texte(M,y,l,{t:10});y+=14}
  for(const t of d.alertes){p.texte(M,y+6,t,{t:10.5,g:true,c:ROUGE});y+=14}
}
// Les lettres des murs du contour et leurs cotes.
const lettres=(p,g,y)=>g.places.forEach(m=>{const gx=M+m.gx,gy=y+m.gy;carre(p,gx,gy,g.R,{f:ORANGE,c:null}).texte(gx,gy+g.R*.36,m.nom,{t:g.R*1.05,g:true,a:'c'});if(m.texte)p.texte(M+m.tx,y+m.ty,m.texte,{t:10.5,g:true,a:m.col?'c':'g'})});

// L'élévation d'un mur, sur `max` points de haut, avec la chaîne de cotes de ses ouvertures au-dessus.
function elevation(p,m,y,max){
  const pied=Math.min(0,...m.pieces.map(q=>q[3])),haut=Math.max(...m.pieces.map(q=>q[4]),m.beton?80:97),g=Math.min(0,...m.pieces.map(q=>q[1])),dr=Math.max(m.L,...m.pieces.map(q=>q[2])),e=Math.min(W/(dr-g),max/(haut-pied)),x0=M+(W-(dr-g)*e)/2-g*e,X=s=>x0+s*e,Y=z=>y+14+(haut-z)*e;
  if(m.ouvertures.length){
    const T=[0,...m.ouvertures.flatMap(o=>[o.a,o.a+o.l]),m.L];let v=0;for(let i=0;i+1<T.length;i++){const t=D.pieds(T[i+1]-T[i]);if(T[i+1]-T[i]>.01&&Pdf.largeur(t,8,i%2===1)>=(T[i+1]-T[i])*e+10)v=Math.max(v,Pdf.largeur(t,7)-6)}y+=20+v;for(let i=0;i+1<T.length;i++){const a=X(T[i]),b=X(T[i+1]),t=D.pieds(T[i+1]-T[i]);p.trait(a,y-8,b,y-8,{e:.5,c:GRIS}).trait(a,y-11,a,y-5,{e:.7}).trait(b,y-11,b,y-5,{e:.7});if(T[i+1]-T[i]>.01){const w=Pdf.largeur(t,8,i%2===1);if(w<b-a+10)p.texte((a+b)/2,y-12,t,{t:8,g:i%2===1,a:'c'});else p.texte((a+b)/2+3,y-12,t,{t:7,v:true})}}}
  for(const q of[...m.pieces].sort((a,b)=>b[5]-a[5]))p.rect(X(q[1]),Y(q[4]),(q[2]-q[1])*e,(q[4]-q[3])*e,{f:TEINTE[q[0]]||'#eeeeee',c:q[0]===22?null:'#3b2a12',e:.35});
  for(const o of m.ouvertures){const cx=X(o.a+o.l/2),cy=Y((o.bas+o.tete)/2);const a=D.pouces(o.l).replace(' po','')+' ×',b=D.pouces(o.tete-o.bas),t=[m.beton?7.5:9,7.5,6.5].find(t=>Pdf.largeur(b,t,true)<o.l*e-3);if(t)p.texte(cx,cy,a,{t,g:true,a:'c'}).texte(cx,cy+t*1.2,b,{t,g:true,a:'c'});else if(o.l*e>8){const s=a+' '+b,w=Pdf.largeur(s,6.5,true);if(w<(o.tete-o.bas)*e)p.texte(cx+2.3,cy+w/2,s,{t:6.5,g:true,v:true})}}
  return{X,y:y+14+(haut-pied)*e}}
// La longueur hors tout, sous l'élévation.
function hors_tout(p,m,X,y){p.trait(X(0),y,X(m.L),y,{e:.6}).trait(X(0),y-4,X(0),y+4,{e:.9}).trait(X(m.L),y-4,X(m.L),y+4,{e:.9});const tt=D.pieds(m.L),lw=Pdf.largeur(tt,11,true)+10;p.rect(X(m.L/2)-lw/2,y-6,lw,12,{f:'#ffffff',c:null}).texte(X(m.L/2),y+4,tt,{t:11,g:true,a:'c'})}

function mur(d,p,m){
  let{X,y}=elevation(p,m,entete(d,p,m.titre,m.cote),225);
  // Traçage de la lisse : bord gauche de chaque poteau, mesuré du bout gauche de la lisse, là où s'accroche le ruban.
  const lisses=m.pieces.filter(q=>q[0]===1),org=lisses.length?Math.min(...lisses.map(q=>q[1])):0;
  const marques=m.pieces.filter(q=>(q[0]===2||q[0]===3||q[0]===4)&&q[3]<2.1).sort((a,b)=>a[1]-b[1]);let der=-1e9;
  for(const q of marques){const x=X((q[1]+q[2])/2);p.trait(x,y+1,x,y+5,{e:.5});if(x-der>7.4){p.texte(x+2.4,y+8+Pdf.largeur(D.plan(Math.max(0,q[1]-org)),6.8,q[0]!==2),D.plan(Math.max(0,q[1]-org)),{t:6.8,g:q[0]!==2,v:true});der=x}}
  y+=50;hors_tout(p,m,X,y);
  y+=20;p.texte(M,y,m.vue+'. Traçage : bord gauche de chaque pièce ; en gras, les pièces d’ouverture.',{t:8.5,c:GRIS});y+=11;p.texte(M,y,'Mesures prises du bout gauche de la lisse'+(Math.abs(org)<.02?'.':org>0?`, à ${D.pouces(org)} du coin.`:`, ${D.pouces(-org)} avant le coin.`),{t:8.5,c:GRIS});if(m.reperes){y+=14;p.texte(M,y,m.reperes,{t:10})}y+=26;
  p.texte(M,y,'Liste de coupe',{t:14,g:true});y+=8;
  const col=[M,M+250,M+330,L-M-14];p.texte(col[1],y+12,'Quantité',{t:9,c:GRIS,a:'d'}).texte(col[2]+90,y+12,'Longueur',{t:9,c:GRIS,a:'d'}).texte(L-M,y+12,'Coupé',{t:9,c:GRIS,a:'d'});y+=16;
  const pas=Math.min(21,(740-y)/Math.max(1,m.coupe.length));
  for(const c of m.coupe){p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'}).texte(M,y+pas*.68,c.nom,{t:11}).texte(col[1],y+pas*.68,c.n,{t:12,g:true,a:'d'}).texte(col[2]+90,y+pas*.68,c.long,{t:12,g:true,a:'d'}).rect(L-M-12,y+pas*.2,11,11,{e:.7});y+=pas}
  p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'});
}

// Les murs de béton, plusieurs par page : les ouvertures cotées du coin gauche.
function beton(d,p,N,murs){
  let y=1e9;for(const m of murs){if(y>600)y=entete(d,p,'Murs de béton',N.betonTexte)+4;p.texte(M,y+10,m.titre,{t:13,g:true}).texte(L-M,y+10,m.ouvertures.length?`${m.ouvertures.length} ouverture${m.ouvertures.length>1?'s':''}`:'Aucune ouverture',{t:10,a:'d',c:GRIS});
    const e=elevation(p,m,y+16,70);y=e.y+14;hors_tout(p,m,e.X,y);y+=26}
  p.texte(M,Math.min(y,744),'Vue de l’extérieur. Élévation du dessous de la dalle au dessus du béton. Semelle, armature et drainage à confirmer.',{t:8.5,c:GRIS})}

// Plan de pose des poutrelles : une ligne par poutrelle, les appuis en rouge, puis le compte par longueur.
function plancher(d,p,N){
  const f=N.plancher;let y=entete(d,p,f.titre,N.sous);p.texte(M,y+2,f.texte,{t:10});y+=14;
  const h=430,g=N.mettre(W,h,{mb:46}),X=v=>M+g.X(v),Y=v=>y+g.Y(v),V=(a,q)=>f.sens?[X(q),Y(a)]:[X(a),Y(q)];
  for(const e of g.escaliers)if(e.vide)dessus(p,e,X,Y);
  for(const[q,a,b]of f.rangs){const u=V(a,q),v=V(b,q);p.trait(...u,...v,{c:BLEU,e:.8})}
  for(const c of f.chevetres)p.rect(X(c.x0),Y(c.y1),X(c.x1)-X(c.x0),Math.max(Y(c.y0)-Y(c.y1),.6),{f:ORANGE,c:null});
  for(const[a,q0,q1]of f.appuis){const u=V(a,q0-f.ep/2),v=V(a,q1+f.ep/2);p.trait(...u,...v,{c:ROUGE,e:2,d:[6,4]})}
  p.poly([g.pts.map(q=>[X(q[0]),Y(q[1])]),D.decaler(g.pts,1.2/g.z).map(q=>[X(q[0]),Y(q[1])]).reverse()],{f:MARINE,c:null});
  lettres(p,g,y);
  y+=h+16;p.texte(M,y,'Premier rang à un entraxe du bord, mesuré de la face extérieure.'+(f.appuis.length?' En rouge, les appuis intérieurs : poutre ou mur porteur, à confirmer.':''),{t:8.5,c:GRIS});
  if(f.chevetres.length){y+=11;p.texte(M,y,'En orange, les chevêtres au bord de la trémie ; poutrelles jumelées de chaque côté. Sections et étriers à confirmer avec le fabricant.',{t:8.5,c:GRIS})}
  if(f.colonnes&&f.appuis.length){y+=11;p.texte(M,y,'Sous ces appuis, au sous-sol : colonnes d’acier aux 8 pi au plus, avec leur semelle, à confirmer.',{t:8.5,c:GRIS})}y+=20;
  const n=new Map();for(const[,a,b]of f.rangs){const c=Math.round((b-a)*16)/16;n.set(c,(n.get(c)||0)+1)}const l=[...n].sort((a,b)=>b[0]-a[0]),cols=l.length>12?4:3,lig=Math.ceil(l.length/cols),pas=Math.min(17,(744-y)/Math.max(1,lig));
  l.forEach(([c,k],i)=>{const x=M+Math.floor(i/lig)*W/cols,yy=y+(i%lig)*pas;p.texte(x+22,yy,String(k),{t:11,g:true,a:'d'}).texte(x+28,yy,'× '+D.pieds(c),{t:11})});
}

// L'escalier : son profil développé, volée après volée, puis ses nombres et le traçage des limons.
function escalier(d,p,f){
  const E=f.E,g=E.giron,r=E.r,V=E.volees,l=E.palier?E.large:0,course=V.reduce((s,v)=>s+(v.n-1)*g,0)+l,po=v=>D.pouces(Math.round(v*16)/16);let y=entete(d,p,f.titre,'');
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

// Coupe un texte au mot, pour qu'il tienne dans `w` points.
function tenir(t,w,s,g=false){if(Pdf.largeur(t,s,g)<=w)return t;const m=t.split(' ');while(m.length&&Pdf.largeur(m.join(' ')+' …',s,g)>w)m.pop();return m.length?m.join(' ')+' …':''}

function commande(d,p){
  const nom='Commande'+(d.parArticle?' par article':'')+(d.partie?', '+d.partie:'');let y=entete(d,p,nom,d.sousCommande);const suite=()=>{y=entete(d,p,nom+' (suite)',d.sousCommande)};
  p.texte(M,y+2,d.perte,{t:10,c:GRIS});y+=18;for(const t of d.alertes){p.texte(M,y,t,{t:10.5,g:true,c:ROUGE});y+=14}
  if(d.questions.length){p.texte(M,y,'Questions ouvertes',{t:11,g:true,c:ROUGE});y+=14;for(const q of d.questions){p.texte(M,y,q,{t:9.5});y+=12}y+=4}
  for(const g of d.commande){const tete=t=>{y+=14;p.texte(M,y,t,{t:13,g:true}).texte(L-M-90,y,d.colonnes[0],{t:9,c:GRIS,a:'d'}).texte(L-M,y,d.colonnes[1],{t:9,c:GRIS,a:'d'});y+=6};if(y>670)suite();tete(g.titre);
    for(const l of g.lignes){if(y>732){suite();tete(g.titre+' (suite)')}p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'}).texte(M,y+13,l.nom,{t:10.5});if(l.note){const x=M+Pdf.largeur(l.nom,10.5)+6;p.texte(x,y+13,tenir(l.note,L-M-90-Pdf.largeur(l.net,10.5)-8-x,8.5),{t:8.5,c:l.doute?ROUGE:GRIS})}p.texte(L-M-90,y+13,l.net,{t:10.5,a:'d',c:GRIS}).texte(L-M,y+13,l.total,{t:l.t==null?10:11.5,g:true,a:'d',c:l.t==null?ROUGE:'#000000'});y+=18}
    p.trait(M,y,L-M,y,{e:.4,c:'#b4cbe2'});y+=6}
}

function finir(d,p){p.pages.forEach((o,i)=>{p.o=o;p.trait(M,758,L-M,758,{e:.4,c:'#b4cbe2'}).texte(M,769,'Aide au dessin et au compte. Ne remplace ni un plan pour construction ni un calcul de structure.',{t:8,c:GRIS}).texte(M,780,'Gracieuseté de Constructo AI, constructoai.ca',{t:8,g:true,c:MARINE}).texte(L-M,770,`${i+1} / ${p.pages.length}`,{t:9,a:'d',c:GRIS})});return p.octets()}

const api={
  chantier(d){const p=new Pdf(d.nom);d.niveaux.forEach((N,i)=>{plan(d,p,N,!i);if(N.plancher)plancher(d,p,N);if(N.escalier)escalier(d,p,N.escalier);const B=N.murs.filter(m=>m.beton);if(B.length)beton(d,p,N,B);for(const m of N.murs)if(!m.beton)mur(d,p,m)});commande(d,p);return finir(d,p)},
  commande(d){const p=new Pdf('Commande, '+d.nom);commande(d,p);return finir(d,p)}
};
if(typeof module!=='undefined')module.exports=api;else racine.Fiches=api;
})(typeof window!=='undefined'?window:globalThis);
