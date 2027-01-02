// Plusieurs logements : jumelés, duplex, triplex, maisons en rangée, bigénérations et petits immeubles. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc,large,demi,GROS,COMMUN}=M.outils;
// Un logement se dessine une seule fois, depuis son coin en bas à gauche, et se pose autant de fois qu'il faut, à l'endroit ou vu dans un miroir. Une porte s'y
// donne par l'endroit où elle commence, non par sa distance au bout du mur. Un mur couché à la hauteur `v`, ou debout à l'endroit `u`, d'un axe à l'autre.
const H=(v,a,b,portes=[],o={})=>mur(a,v,b,v,portes,o),V=(u,a,b,portes=[],o={})=>mur(u,a,u,b,portes,o),PORTEUR={p:1,...GROS},POUTRE=o=>({p:2,pt:{m:1,n:3,h:11.875,o:96,c:2,...o}});
// Un étage de `L` sur `P` pieds. `Q` : ses logements, [dessin, x, largeur, retourné, suite du nom] ; un dessin a `murs`, `pieces`, `esc`, et ses ouvertures, `devant`,
// `derriere`, `gauche` et `droite` : [où, largeur, appui, réglages], sans appui pour une porte. `commun` : ce qui sert à tous, dans les mesures du bâtiment ; ses murs se
// posent avant ceux des logements, mais après leurs murs `avant`, qui passent tout droit. `bords` : les côtés rentrants du contour, [couché, où, de, à].
function etage(L,P,Q,commun={}){
 const{murs:_m,baies:_b,pieces:_p,balcons:_t,esc:_e,escs:_s,bords=[],...reste}=commun,baies=[...(_b||[])],pieces=[...(_p||[])],balcons=[...(_t||[])],escs=[...(_e?[_e]:[]),...(_s||[])],de=(a,b)=>[a,b].sort((i,j)=>i-j),
  places=q=>Q.flatMap(([N,x,l,mx])=>(N[q]||[]).map(z=>{const X=u=>x+(mx?l-u:u),couche=z.y0===z.y1,[x0,x1]=de(X(z.x0),X(z.x1));return{...z,x0,x1,portes:z.portes.map(([t,n,s,...o])=>[t,n,couche?de(X(s),X(s+large(t,n)))[0]:s,...o.map(o=>o^(mx?couche?2:1:0))])}})),
  murs=[...places('avant'),...(_m||[]),...places('murs')];
 for(const[N,x,l,mx,no]of Q){const X=u=>x+(mx?l-u:u),percer=(m,a,w,bas,o)=>baies.push(bas==null?porte(m,a,w,o):fen(m,a,w,bas,o));
  for(const[u,w,bas,o]of N.devant||[])percer(0,de(X(u),X(u+w/12))[0],w,bas,o);
  for(const[u,w,bas,o]of N.derriere||[])percer(2,L-de(X(u),X(u+w/12))[1],w,bas,o);
  // Une fenêtre de côté ne se perce qu'au bout du bâtiment.
  for(const[m,l_]of[[mx?1:3,N.gauche],[mx?3:1,N.droite]])if(m===1?x+l>L-1:x<1)for(const[v,w,bas,o]of l_||[])percer(m,m===1?v:P-v-w/12,w,bas,o);
  for(const[nom,u,v,...f]of N.pieces||[])pieces.push([no?nom+' '+no:nom,X(u),v,...f]);
  for(const[m,a,w,p,o]of N.balcons||[])balcons.push([m,m===0?de(X(a),X(a+w))[0]:m===2?L-de(X(a),X(a+w))[1]:a,w,p,o]);
  if(N.esc){const{p:[u,v],sens,...e}=N.esc;escs.push(esc(X(u),v,mx&&!(sens%2)?2-sens:sens,{...e,...(mx?{gauche:e.gauche?0:1}:{})}))}}
 // Un bout se colle au contour, ou au mur d'avant qu'il rencontre ; ailleurs il s'arrête, et couvre le coin quand un mur d'après vient s'y appuyer. Les portes se
 // comptent de la face où le mur commence.
 const r=bords.length,T=[...bords.map(([k,w,a,b])=>({k,w,s:[a,b],e:demi(5.5)})),...murs.map(z=>{const k=z.y0===z.y1;return{k,w:k?z.y0:z.x0,s:k?[z.x0,z.x1]:[z.y0,z.y1],e:demi(z.e||3.5),B:k?L:P}})],croise=(t,m,p)=>m.k!==t.k&&Math.abs(m.w-p)<.05&&t.w>m.s[0]-.3&&t.w<m.s[1]+.3;
 const poses=murs.map((z,i)=>{const t=T[r+i],avant=T.slice(0,r+i),c=t.s.map(p=>p<.3||p>t.B-.3||avant.some(m=>croise(t,m,p))?1:0),s=t.s.map((p,j)=>{const m=c[j]?null:T.slice(r+i+1).find(m=>croise(t,m,p));return m?p+(j?1:-1)*m.e:p}),milieu=(s[0]+s[1])/2;
  const f=c[0]?Math.max(demi(11),...avant.filter(m=>m.k!==t.k&&m.w<milieu&&t.w>m.s[0]-.3&&t.w<m.s[1]+.3).map(m=>m.w+m.e)):s[0];
  return{...z,...(t.k?{x0:s[0],x1:s[1]}:{y0:s[0],y1:s[1]}),c,portes:z.portes.map(([t,l,d,...o])=>[t,l,d-f,...o])}});
 return{...reste,...(escs.length?{esc:escs[0],...(escs.length>1?{escs:escs.slice(1)}:{})}:{}),baies,murs:poses,pieces,...(balcons.length?{balcons}:{})}}
// Des maisons côte à côte : `n` fois la même, une sur deux vue dans un miroir, entre des murs de 2 × 6 ; chacune porte une lettre. `l` : d'un axe à l'autre.
const rangee=(L,P,n,N,commun)=>{const l=(L-demi(11))/n,x=i=>demi(5.5)+i*l;
 return etage(L,P,Array.from({length:n},(_,i)=>[N,x(i),l,i%2,'ABCDEF'[i]]),{...commun,murs:[...Array.from({length:n-1},(_,i)=>V(x(i+1),0,P,[],PORTEUR)),...(commun?.murs||[])]})};

// ── Jumelé ── Deux maisons de 22 pi, l'escalier en U contre le mur mitoyen.
const U22=esc(17.396,15.5,0,{forme:2});
const JUMELE={
 3:{esc:U22,murs:[H(18.75,0,21.77,[],POUTRE())],pieces:[['Sous-sol à aménager',6,6]],devant:[[5,36,36]],derriere:[[4,36,36],[14,36,36]],gauche:[[8,36,36],[23,36,36]]},
 0:{esc:U22,
  murs:[H(18.75,0,21.77,[['libre',95,4.6]],PORTEUR),H(12.35,13.15,21.77),V(13.15,0,12.35,[['libre',48,1.3]]),H(6.2,13.15,21.77,[['battante',32,13.7,1]]),V(19.05,0,6.2,[['coulissante',48,1.3]]),V(15.2,18.75,21.25),H(21.25,15.2,21.77,[['coulissante',60,15.9]])],
  pieces:[['Salon',6,8],['Entrée',16,3],['Vestiaire',20.4,3],['Salle d’eau et lavage',17.5,9.3],['Cuisine et salle à manger',9,25.5],['Garde-manger',18.5,20]],
  devant:[[3.4,72,24],[14.1,38.5]],derriere:[[3.6,60.5],[13.5,60,44]],gauche:[[13.4,48,36],[22.5,48,36]]},
 1:{murs:[H(12.35,0,21.77,[['battante',30,10.2,2]]),H(18.75,0,21.77,[['battante',30,7.3,3],['battante',30,10.53,1]]),V(7.1,12.35,18.75,[['battante',30,13,1]]),V(13.15,0,12.35,[['battante',30,1.6,0],['battante',30,8.2,0]]),H(6.9,13.15,21.77),
   V(10.27,18.75,32),V(5.75,18.75,21.25),H(21.25,0,5.75,[['coulissante',48,.9]]),V(15.2,18.75,21.25),H(21.25,15.2,21.77,[['coulissante',60,15.9]])],
  pieces:[['Chambre principale',6.5,6.5],['Salle de bain 2',17.5,3.6],['Garde-robe 1',17.5,9.6],['Salle de bain 1',3.6,15.5],['Palier',10,15.5],['Chambre 2',5,27],['Garde-robe 2',3,20],['Chambre 3',16,27],['Garde-robe 3',18.5,20]],
  devant:[[3.4,72,36],[14.2,36,48]],derriere:[[2.8,60,36],[13.5,60,36]],gauche:[[14.2,30,54],[25,36,36]]}};
// ── Jumelé de plain-pied ── Deux logements sur dalle ; les placards de l'entrée et de la chambre 2 se tournent le dos.
const PLAIN={
 murs:[H(19.25,0,29.77,[['libre',36,12.5],['battante',30,25,0]]),V(12,0,19.25,[['battante',30,9.9,3],['battante',30,13.9,1]]),H(13.25,0,12,[['battante',30,1,1]]),V(4.45,13.25,19.25),
  V(16.35,0,19.25,[['pliante',30,.87,1],['battante',30,10,2],['battante',32,14.1,0]]),H(13.25,16.35,29.77),V(23.65,13.25,19.25),V(18.85,0,9.4,[['coulissante',48,4.72]]),H(4.05,16.35,18.85),H(9.4,16.35,18.85)],
 pieces:[['Chambre principale',6,6],['Garde-robe 1',2.3,16],['Salle de bain',8.2,16],['Entrée',14.2,6],['Vestiaire',17.6,2.2],['Garde-robe 2',17.6,6.7],['Chambre 2',24,6],['Buanderie et mécanique',20,16],['Garde-manger',26.7,16],['Cuisine et salon',15,26]],
 devant:[[2.1,36,30],[6.6,36,30],[12.5,38.5],[21.2,72,30]],derriere:[[2.1,36,24],[6.6,36,24],[10.9,60.5],[21.4,60,44]],gauche:[[24,48,24]]};
// ── Maisons en rangée de 20 pi ── L'escalier en travers, entre le salon et la cuisine ; les poutrelles vont d'un mur mitoyen à l'autre.
const TRAVERS=esc(10.35,13.7,0);
const RANG20={
 3:{esc:TRAVERS,pieces:[['Sous-sol à aménager',6,6]],devant:[[11.4,36,36]],derriere:[[3.6,36,36],[12,36,36]],gauche:[[22,36,36]],droite:[[22,36,36]]},
 0:{esc:TRAVERS,
  murs:[H(12.03,4.276,19.85,[['libre',36,16.1]]),V(6.67,0,12.03,[['libre',48,1.5]]),H(6.7,0,6.67,[['libre',36,.63]]),V(4.276,6.7,12.03,[['coulissante',48,7.32]]),H(15.37,4.276,15.1),
   V(4.276,15.37,20.45,[['battante',30,16.1,0]]),H(20.45,4.276,9.65),V(9.65,15.37,20.45),V(15.1,15.37,18.3),H(18.3,9.65,15.1,[['coulissante',48,10.35]])],
  pieces:[['Salon',13,6],['Entrée',2.8,3],['Vestiaire',5.4,9.5],['Salle d’eau',7,18],['Garde-manger',12.4,16.8],['Cuisine et salle à manger',10,27]],
  devant:[[1,38.5],[10,72,24]],derriere:[[2.6,60.5],[10.6,72,44]],gauche:[[24,48,36]],droite:[[5,48,36],[24,48,36]]},
 1:{murs:[H(12.03,0,19.85,[['battante',30,16.1,2]]),H(18.65,0,19.85,[['battante',30,3.2,3],['battante',30,8.57,1],['battante',30,13.94,1]]),H(15.25,0,5.2,[['pliante',48,.63,1]]),V(5.2,12.03,15.25),
   V(5.75,0,12.03,[['battante',30,3.6,1],['battante',30,8.5,1]]),H(7.85,0,5.75),V(6.47,18.65,25.05),V(13.377,18.65,25.05),H(25.05,6.47,13.377),V(9.924,25.05,36),
   V(2.6,18.65,24.9,[['coulissante',60,19.2]]),H(24.9,0,2.6),V(17.247,18.65,24.9,[['coulissante',60,19.2]]),H(24.9,17.247,19.85)],
  pieces:[['Chambre principale',12.5,6],['Salle de bain 2',2.8,2.5],['Garde-robe 1',2.8,10],['Palier',11,16.8],['Buanderie',2.6,13.6],['Salle de bain 1',9.9,22],['Chambre 2',5,30],['Garde-robe 2',1.4,22],['Chambre 3',15,30],['Garde-robe 3',18.5,22]],
  devant:[[1.5,30,54],[10,72,36]],derriere:[[2.6,60,36],[12.25,60,36]],gauche:[[28.5,36,36]],droite:[[4.5,36,36],[28.5,36,36]]}};
// ── Maisons en rangée de 21 pi, sur trois étages ── Le garage et la salle familiale en bas, les pièces de jour au milieu, les chambres en haut ; l'escalier longe le
// mur mitoyen, derrière un mur porteur qui monte du sol au toit.
const DROIT=esc(19.03,14.585,1),BANDE=p=>V(17.23,0,36,p,PORTEUR);
const RANG21={
 0:{esc:DROIT,
  murs:[BANDE([['pliante',48,1.1,1],['libre',36,6.5],['battante',30,24.1,0],['pliante',48,30.3,1]]),H(21.83,0,17.23,[['libre',36,13.2]],{e:5.5,iso:1}),V(12.46,0,21.83,[['battante',34,8,1]],{e:5.5,iso:1}),H(5.95,17.23,20.885),H(23.5,17.23,20.885),H(29.25,17.23,20.885),V(5.9,21.83,36,[['battante',32,22.6,1]])],
  pieces:[['Garage',6,10,1],['Entrée',14.8,10],['Vestiaire',19,3],['Salle familiale',11.4,29],['Mécanique et rangement',3,29],['Escalier',19,15],['Salle d’eau',19,26.4],['Rangement',19,32.4]],
  devant:[[1.6,111,0,{t:'garage'}],[13.25,38.5]],derriere:[[1.8,30,44],[6.8,60.5],[12.4,48,36]]},
 1:{esc:DROIT,
  murs:[BANDE([['pliante',48,1.1,1],['libre',36,6.5],['libre',36,20.1],['battante',30,24.6,0],['pliante',48,30.3,1]]),H(5.95,17.23,20.885),H(24,17.23,20.885),H(29.55,17.23,20.885)],
  pieces:[['Cuisine et salon',8,18],['Rangement',19,3],['Escalier',19,15],['Salle d’eau',19,26.7],['Garde-manger',19,32.5]],
  devant:[[1.9,60,24],[8.6,48,24]],derriere:[[2.9,60.5],[10.6,48,44]],balcons:[[2,.45,10,6]]},
 2:{murs:[V(13.4,0,19.45,[['battante',30,1.6,0],['battante',30,10.1,1],['battante',30,14.6,1]]),H(6.15,13.4,20.885),H(9.7,13.4,20.885,[['battante',32,14,0]]),H(13.25,0,13.4,[['battante',30,1.5,1]]),H(19.45,0,13.4),V(5.6,13.25,19.45),
   H(23.25,0,20.885,[['battante',30,1.6,0],['battante',30,7.3,3],['battante',30,10.9,1]]),V(7.05,19.45,23.25),V(10.45,23.25,36),V(14.5,23.25,25.75),H(25.75,14.5,20.885,[['coulissante',60,15.1]])],
  pieces:[['Chambre principale',6.5,7],['Salle de bain 2',17,3.3],['Buanderie',17,8],['Garde-robe 1',3,16.5],['Salle de bain 1',9.6,16.5],['Palier',15.5,21.3],['Garde-robe 2',3.5,21.3],['Chambre 2',5,30],['Chambre 3',15.5,30.5],['Garde-robe 3',18,24.6]],
  devant:[[1.9,60,36],[8.6,48,36],[15.6,36,48]],derriere:[[2.8,60,36],[13,60,36]]}};
// ── Maisons en rangée de 16 pi ── L'escalier en U au milieu de la profondeur, et aucun mur porteur entre les murs mitoyens.
const U16=esc(11.5225,17,0,{forme:2});
const RANG16={
 3:{esc:U16,pieces:[['Sous-sol à aménager',6,6]],devant:[[3.6,36,36]],derriere:[[2.6,36,36],[10,36,36]]},
 0:{esc:U16,
  murs:[H(13.83,7.2,15.924),H(20.17,7.2,15.924),V(3.65,13.83,20.17,[['battante',30,15.6,1]]),H(13.83,0,3.65),H(20.17,0,3.65),V(13.45,0,5.55,[['coulissante',48,.9]]),H(5.55,13.45,15.924),V(9.9,20.17,22.6),H(22.6,9.9,15.924,[['coulissante',48,10.8]])],
  pieces:[['Cuisine et salon',6,8],['Vestiaire',14.6,3],['Salle d’eau',2,17],['Garde-manger',12.8,21.4]],
  devant:[[2,72,24],[9.8,38.5]],derriere:[[2.2,60.5],[10,48,44]]},
 1:{murs:[H(13.85,0,15.924,[['pliante',36,.7,0],['battante',30,4.7,2]]),H(20.15,0,15.924,[['battante',30,1.1,1],['battante',30,4.65,1]]),V(4.4,10.9,13.85),H(10.9,0,4.4),V(8.9,11.4,13.85),H(11.4,8.9,15.924,[['coulissante',60,9.9]]),
   V(4.25,20.15,25.55),H(25.55,4.25,15.924,[['battante',24,13,0]]),V(12.4,20.15,25.55)],
  pieces:[['Chambre principale',7.5,5.5],['Lavage',2.2,12.4],['Garde-robe 1',12.3,12.6],['Palier',3.8,17],['Salle de bain',8.6,22.8],['Garde-robe 2',14.4,22.8],['Chambre 2',7.5,30.5]],
  devant:[[2,72,36],[10.2,48,36]],derriere:[[2.2,48,36],[10,48,36]]}};
// ── Duplex de trois chambres ── L'entrée commune est de côté, au milieu de la profondeur ; les pièces de jour devant, les chambres derrière.
const COTE=esc(20.85,20.3,2,COMMUN());
const TROIS={esc:COTE,
 murs:[V(15.8,0,42,[['libre',95,3.4],['battante',30,24.3,0],['battante',30,29.95,0]],PORTEUR),H(17,15.8,30,[['battante',34,26.05,2]],GROS),H(23.6,15.8,30,[],GROS),H(17,0,15.8,[['libre',36,12.06]]),
  V(11.5,17,42,[['battante',30,17.6,1],['battante',30,30.4,1]]),H(33.6,11.5,15.8,[['battante',32,12.2,1]]),H(27.35,0,11.5,[['coulissante',48,1]]),H(29.85,0,11.5,[['coulissante',48,6.5]]),V(5.85,27.35,29.85),
  H(29.35,15.8,30,[['battante',30,25.6,0]]),V(24.65,23.6,29.35),H(14.45,15.8,25.7,[['coulissante',36,16.6],['coulissante',48,21.1]]),V(20.5,14.45,17),V(25.7,14.45,17)],
 pieces:[['Salon',8,8],['Cuisine et salle à manger',23,7],['Garde-manger',18.3,15.7],['Vestiaire',23,15.7],['Palier',28,20.3],['Corridor',13.6,25],['Chambre 2',6,22],['Garde-robe 2',3,28.6],['Garde-robe 3',8.6,28.6],['Chambre 3',6,36],['Buanderie',13.6,37.5],['Salle de bain',20,26.5],['Garde-robe 1',27,26.5],['Chambre principale',22.7,35.5]],
 devant:[[3.2,60.5],[10.3,48,24],[19.4,72,40]],derriere:[[3,60,36],[12.7,24,54],[19.8,72,36]],gauche:[[6,48,36],[20,48,36]]};
// ── Duplex à toit plat ── Un vestibule commun en façade, l'escalier droit le long du mur de droite ; les poutrelles vont de l'avant à l'arrière.
const LONG=esc(25.97,11.77,1,{large:36.5,n:16,giron:11.25});
const PLAT=k=>({
 murs:[H(13.6,0,24.17,[['libre',36,20.42]],PORTEUR),H(26.6,0,28,[['battante',30,11.2,1],['libre',36,20.42],...(k?[['pliante',24,24.85,3]]:[])],PORTEUR),V(19.85,0,13.6,[['libre',36,5.9],['pliante',36,9.85,0]],k?{}:GROS),
  k?H(5.2,19.85,28,[['battante',30,20.5,1]]):H(5.2,19.85,24.17,[['battante',34,20.48,3]],GROS),V(24.17,5.2,13.6,[],GROS),V(24.17,13.6,26.6,[k?['battante',34,19.2,1]:['battante',32,20.3,0]],GROS),
  H(k?22.75:19.1,24.17,28,[],GROS),H(9.35,17.5,19.85),V(17.5,9.35,13.6),V(10.65,13.6,26.6,[['battante',30,23.2,3]]),H(22.65,10.65,19.85,[['battante',30,11.2,0]]),V(19.85,13.6,22.65,[['pliante',48,14.6,0],['pliante',24,20,0]]),
  V(16.75,13.6,22.65),H(19.45,16.75,19.85),H(16.15,0,10.65,[['coulissante',72,2.4]]),V(14.5,26.6,40),V(10.3,26.6,29.15),H(29.15,0,10.3,[['coulissante',72,2.2]])],
 pieces:[['Salon',9,7],['Vestiaire',18.6,11.5],[k?'Corridor':'Entrée',22,9.5],[k?'Entrée':'Corridor',22,18],['Salle de bain',13.7,18],['Lavage',18.3,16.6],['Lingerie',18.3,21],['Garde-robe 2',5,15],['Chambre 2',5,21.3],['Garde-robe 1',5,28],['Chambre principale',7,34.5],['Cuisine et salle à manger',21,33],...(k?[['Garde-manger',26,24.6],['Bureau',23.5,2.7],['Palier',26,20.8]]:[['Entrée commune',23.5,2.7],['Mécanique',26,23]])],
 derriere:[[4,60,36],[15.6,60.5],[22.2,48,44]],gauche:[[5,48,24],[18.6,60,36],[32,36,36]],droite:[[31,36,44]]});
// ── Duplex étroit ── Entre deux voisins : aucune fenêtre de côté. L'escalier en U tient en façade, à côté du salon ; cuisine, bain et lavage au milieu, deux chambres derrière.
const AVANT=esc(18.37,9.2,1,COMMUN());
const ETROIT={
 murs:[H(14.25,0,22,[['libre',95,3.2]],PORTEUR),H(31.1,0,22,[['battante',30,7.93,3],['battante',30,11.37,1]],PORTEUR),V(15.08,0,14.25,[['battante',34,.88,1]],GROS),H(24.65,0,22,[['libre',48,8.96]]),
  V(7.35,24.65,31.1,[['battante',30,25.3,1]]),V(14.65,24.65,31.1,[['battante',32,25.3,0]]),V(11,31.1,46),V(12.55,4.5,9.55,[['coulissante',48,5.05]]),H(4.5,12.55,15.08),H(9.55,12.55,15.08),
  V(17.35,14.25,17.15),H(17.15,17.35,22,[['coulissante',36,17.95]]),V(7.05,31.1,33.65),H(33.65,0,7.05,[['coulissante',60,1.3]]),V(14.95,31.1,33.65),H(33.65,14.95,22,[['coulissante',60,15.7]])],
 pieces:[['Salon',6.5,7],['Vestiaire',13.9,7],['Palier',18.5,2.3],['Cuisine et salle à manger',9,20],['Garde-manger',19.5,15.8],['Corridor',11,28],['Salle de bain',3.8,28],['Buanderie',18,28],['Chambre principale',5.6,40],['Garde-robe 1',3.6,32.5],['Chambre 2',16.3,40],['Garde-robe 2',18.3,32.5]],
 derriere:[[2.7,72,36],[13.3,72,36]]};
// ── Triplex étroit ── Au rez-de-chaussée, un corridor commun longe le mur de droite jusqu'à l'escalier, au milieu ; aux étages, sa place va au salon.
const MILIEU=esc(15.8,21.8,2,COMMUN());
const TRIPLEX=k=>({...(k<2?{esc:MILIEU}:{}),
 murs:[V(10.75,0,42,[['libre',95,4],['battante',30,25.8,0]],PORTEUR),k?H(18.5,10.75,26,[['battante',34,22,2]],GROS):H(18.5,10.75,21.4,[],GROS),H(25.1,10.75,26,[],GROS),...(k?[]:[V(21.4,0,18.5,[['battante',34,12.2,1]],GROS)]),
  H(18.5,0,10.75,[['libre',36,7.04]]),H(29.45,0,10.75,[['battante',30,7.1,1]]),V(6.5,18.5,29.45,[['battante',30,19.1,1],['battante',32,25.85,1]]),H(25.25,0,6.5),V(6.45,29.45,31.9),H(31.9,0,6.45,[['coulissante',48,1.3]]),
  H(15.9,0,5,[['coulissante',36,1]]),V(5,15.9,18.5),V(15.75,15.95,18.5),H(15.95,15.75,k?21.45:21.4,[['coulissante',48,16.5]]),...(k?[V(21.45,15.95,18.5)]:[]),V(16.1,25.1,29.3),H(29.3,16.1,26,[['coulissante',72,17.8]])],
 pieces:[['Cuisine et salle à manger',5,8],['Garde-manger',2.6,17.2],['Salon',15.5,8],['Vestiaire',18.5,17.2],['Corridor',8.6,23],['Salle de bain',3.4,22],['Buanderie',3.4,27.3],['Chambre principale',18,36],['Garde-robe 1',21,27.3],['Chambre 2',5.5,37],['Garde-robe 2',3.4,30.7],[k?'Palier':'Entrée commune',23.5,21.8]],
 devant:k?[[2.9,60,24],[12.9,60.5],[21,36,24]]:[[2.9,60,24],[13.6,60,24],[21.72,38.5]],derriere:[[2.9,60,36],[15.2,72,36]],
 balcons:k===2?[[0,11.42,8,5]]:k?[[0,12.42,6,5]]:[[0,21,5,4,{esc:1}]]});
// ── Duplex et sous-sol loué ── L'escalier en façade, un peu à droite du centre ; le logement en fait le tour : salon, cuisine derrière, puis le corridor et les chambres.
const CENTRE=esc(18,9.45,1,COMMUN());
const TOUR=k=>{const bas=k===3;return{...(k===1?{}:{esc:CENTRE}),
 murs:[H(14.5,0,34,[['libre',95,3.2],...(bas?[]:[['battante',30,22.1,0]])],PORTEUR),H(26,0,34,[['battante',30,14.98,1],['battante',30,18.33,3],['battante',30,29.75,0]],PORTEUR),V(14.6,0,14.5,[['battante',34,bas?1:.9,1]],GROS),V(21.4,0,14.5,bas?[['battante',34,1,0]]:[],GROS),
  V(14.6,14.5,26,[['coulissante',60,15.4],['libre',36,22.25]]),V(17,14.5,21.7),H(21.7,14.6,17),...(bas?[V(21.4,14.5,26,[['battante',32,15.2,0],['battante',30,22.4,2]]),H(18.65,21.4,34)]:[H(18.65,21.4,34),V(21.4,18.65,26,[['battante',30,22.4,2]]),V(25.55,14.5,18.65,[['battante',32,15.13,0]])]),V(29.05,18.65,26),
  V(18.05,26,38),V(15.5,30.05,38,[['coulissante',60,31.3]]),H(30.05,15.5,18.05),V(12.05,4.45,9.75,[['coulissante',48,5.05]]),H(4.45,12.05,14.6),H(9.75,12.05,14.6),...(bas?[]:[V(25.35,11.95,14.5),H(11.95,25.35,34,[['coulissante',72,26.4]])])],
 pieces:[['Salon',5,7],['Vestiaire',13.3,7],['Palier',18,2.5],['Cuisine et salle à manger',6,20],['Garde-manger',15.8,18],['Corridor',19.2,20],[bas?'Lavage et rangement':'Buanderie',29,16.6],['Salle de bain',25,22],['Garde-robe 1',31.3,22],['Chambre principale',26,32],...(bas?[['Mécanique et rangement',27.5,7],['Chambre 2',6,32],['Garde-robe 2',16.8,34]]:[['Chambre 2',27.5,6],['Garde-robe 2',29.5,13.1],['Chambre 3',6,32],['Garde-robe 3',16.8,34]])]}};
// ── Immeubles à une cage ── Deux logements par étage, de part et d'autre d'un escalier en façade ; le second est le premier, retourné.
const PAIRE=(L,P,N,noms,commun)=>etage(L,P,[[N,0,L/2,0,noms[0]],[N,L/2,L/2,1,noms[1]]],commun),CAGE=(L,k,haut)=>({...(k===haut?{}:{esc:esc(L/2,9.45,1,COMMUN())}),
  baies:k===3?[]:[k?fen(0,L/2-1.5,36,36):porte(0,L/2-1.604)],pieces:[[k?'Palier':'Entrée commune',L/2,2.5]]});
// Une porte de la moitié gauche et la même en face, dans un mur couché de `L` pieds de bâtiment.
const FACE=(L,t,n,a,s)=>[[t,n,a,s],[t,n,L-a-large(t,n),s^2]];
// Quatre logements de trois chambres : le séjour devant, un corridor du devant vers l'arrière, deux chambres d'un côté et la grande de l'autre.
const FAMILLE=k=>({
 avant:[V(14.6,0,38,[['libre',95,1.3],['battante',30,15.1,0],['battante',30,21.02,0],['battante',30,25,0],['battante',30,32,1]],PORTEUR)],
 murs:[V(27.6,0,14.5,[['battante',34,.9,1]],PORTEUR),H(14.5,0,14.6,[['libre',36,10.89]]),
  V(10.35,14.5,38,[['battante',30,15.1,1],['battante',30,27.95,1]]),H(31.2,10.35,14.6),H(24.85,0,10.35,[['coulissante',36,1.3]]),H(27.35,0,10.35,[['coulissante',36,6.2]]),V(5.35,24.85,27.35),
  H(20.45,14.6,31),V(23.2,14.5,20.45),H(24.35,14.6,31),V(25.05,4.45,9.75,[['coulissante',48,5.05]]),H(4.45,25.05,27.6),H(9.75,25.05,27.6),V(17.15,9.9,14.5,[['coulissante',36,10.6]]),H(9.9,14.6,17.15)],
 pieces:[['Salon',7,7],['Cuisine et salle à manger',20,6],['Vestiaire',26.2,7],['Garde-manger',16,12.2],['Corridor',12.4,22],['Chambre 2',5,19.5],['Garde-robe 2',3,26.1],['Garde-robe 3',7.8,26.1],['Chambre 3',5,33],['Salle de bain',18.5,17.5],['Buanderie',27,17.5],['Rangement',22,22.4],['Chambre principale',22.5,31],['Garde-robe 1',12.4,34.5]],
 devant:[k?[2.2,60.5]:[2.2,60,24],[8.8,48,24],[18.2,60,42]],derriere:[[2.8,60,36],[18.3,60,36],[24.6,36,36]],gauche:[[5.5,48,24],[16.6,60,36],[31,36,36]],...(k?{balcons:[[0,.72,8,5]]}:{})});
// Six logements de trois chambres : les chambres au bout du bâtiment, loin de la cage ; le salon en façade, la cuisine derrière.
const BOUT=k=>({
 avant:[V(16,8.25,38,[['battante',30,15.1,0],['battante',32,20.75,0],['libre',36,25.2],['battante',30,32.4,1]],k<2?PORTEUR:GROS),...(k<2?[V(16,0,8.25,[],POUTRE())]:[])],
 murs:[V(28.6,0,14.5,[['battante',34,.9,1]],k<2?PORTEUR:GROS),
  V(11.65,0,38,[['battante',30,8.8,1],['battante',30,15.1,1],['battante',30,27.75,1]]),H(8.25,11.65,16,[['libre',36,12.24]]),H(31,11.65,16),H(12.05,0,11.65,[['coulissante',48,1.2]]),H(14.5,0,11.65,[['coulissante',48,6.6]]),V(5.9,12.05,14.5),H(24.75,0,11.65),H(27.2,0,11.65,[['coulissante',72,1.2]]),
  H(20.15,16,32),V(23.65,14.5,20.15),V(24.75,20.15,24.35),H(24.35,16,24.75),V(26.05,4.45,9.75,[['coulissante',48,5.05]]),H(4.45,26.05,28.6),H(9.75,26.05,28.6)],
 pieces:[['Salon',20,6],['Vestiaire',27.2,7],['Corridor',13.8,20],['Chambre principale',5.5,6],['Garde-robe 1',3,13.3],['Garde-robe 2',8.8,13.3],['Chambre 2',5.5,20],['Garde-robe 3',5.5,26],['Chambre 3',5.5,33],['Salle de bain',19.5,17.5],['Rangement',28,17.5],['Buanderie et mécanique',20,22.3],['Cuisine et salle à manger',24,31],['Garde-manger',13.8,34.5]],
 devant:[[3.4,60,36],[12.3,36,24],[17.6,60,24],[23.6,36,24]],derriere:[[3.2,60,36],[18.4,60.5],[25.2,60,42]],gauche:[[4,36,36],[17.5,60,36],[30.5,36,36]],...(k?{balcons:[[2,k===2?16.92:17.92,k===2?8:6,5]]}:{})});
// Quatre logements à toit plat : le salon devant, la cuisine au milieu, éclairée de côté, et deux chambres derrière.
const TRAVERSANT=k=>({
 murs:[V(18.6,0,14.5,[['battante',34,.9,1]],GROS),H(23.75,0,22,[['libre',48,8.96]]),V(7.35,23.75,30.2,[['battante',30,24.4,1]]),V(14.65,23.75,30.2,[['battante',32,24.4,0]]),V(11,30.2,44),V(16.05,4.45,9.75,[['coulissante',48,5.05]]),H(4.45,16.05,18.6),H(9.75,16.05,18.6),
  V(17.35,14.5,17.4),H(17.4,17.35,22,[['coulissante',36,17.95]]),V(7.05,30.2,32.75),H(32.75,0,7.05,[['coulissante',60,1.3]]),V(14.95,30.2,32.75),H(32.75,14.95,22,[['coulissante',60,15.7]])],
 pieces:[['Salon',8,7],['Vestiaire',17.3,7],['Cuisine et salle à manger',9,19],['Garde-manger',19.6,16],['Corridor',11,27],['Salle de bain',3.8,27],['Buanderie et mécanique',18.2,27],['Chambre principale',5.6,38],['Garde-robe 1',3.6,31.6],['Chambre 2',16.3,38],['Garde-robe 2',18.3,31.6]],
 devant:[k?[2.6,60.5]:[2.6,60,24],[10,60,24]],derriere:[[3,60,36],[13.6,60,36]],gauche:[[5,48,24],[16.5,60,42],[36,36,36]],...(k?{balcons:[[0,1.12,8,5]]}:{})});
// ── Neuf logements ── Un corridor de la rue à la cour, une porte et un escalier à chaque bout. D'un côté, un logement de trois chambres ; de l'autre, deux logements
// d'une chambre, l'un en façade et l'autre, le même, retourné, sur la cour. Tous les murs porteurs vont de l'avant à l'arrière.
const COUR=(N,P)=>{const h=(v,l=0)=>P-v-l,murs=Z=>(Z||[]).map(z=>{const k=z.y0===z.y1;return{...z,y0:h(z.y1),y1:h(z.y0),portes:z.portes.map(([t,n,s,...o])=>[t,n,k?s:h(s,large(t,n)),...o.map(o=>o^(k?1:2))])}}),flanc=F=>(F||[]).map(([v,w,...o])=>[h(v,w/12),w,...o]);
 return{...N,avant:murs(N.avant),murs:murs(N.murs),pieces:N.pieces.map(([t,u,v])=>[t,u,h(v)]),devant:N.derriere,derriere:N.devant,gauche:flanc(N.gauche),droite:flanc(N.droite),balcons:(N.balcons||[]).map(([m,...q])=>[2-m,...q])}};
const SUITE=(k,n,p)=>({
 avant:[V(14.6,0,42,[['libre',95,1.3],['battante',30,15.1,0],['battante',30,21.02,0],['battante',30,24.95,0],['battante',30,35.5,1]],p)],
 murs:[H(14.5,0,14.6,[['libre',36,10.89]]),H(14.5,14.6,28.7,[['battante',32,23.2,1]]),V(10.35,14.5,42,[['battante',30,15.1,1],['battante',30,29.9,1]]),H(34.65,10.35,14.6),H(26.65,0,10.35,[['coulissante',36,1.3]]),H(29.15,0,10.35,[['coulissante',36,6.2]]),V(5.35,26.65,29.15),
  H(20.45,14.6,28.7),V(22.2,14.5,20.45),H(24.35,14.6,28.7),V(20.9,24.35,30.05,[['battante',30,24.95,0]]),H(30.05,20.9,28.7),V(26.15,4.25,9.55,[['coulissante',48,4.85]]),H(4.25,26.15,28.7),H(9.55,26.15,28.7),V(17.15,9.9,14.5,[['coulissante',36,10.6]]),H(9.9,14.6,17.15)],
 pieces:[[`Salon ${n}`,7,7],[`Cuisine ${n}`,21,6],[`Vestiaire ${n}`,27.3,7],[`Garde-manger ${n}`,16,12.2],[`Corridor ${n}`,12.4,22],[`Chambre ${n} B`,5,20.5],[`Garde-robe ${n} B`,3,27.9],[`Garde-robe ${n} C`,7.8,27.9],[`Chambre ${n} C`,5,35.5],[`Salle de bain ${n}`,18.5,17.5],[`Buanderie et lavage ${n}`,25.3,17.5],
  [`Rangement ${n}`,22,22.4],[`Chambre ${n} A`,21.5,36],[`Salle de bain 2, ${n}`,25,27.3],[`Garde-robe ${n} A`,12.4,38]],
 devant:[k?[2.2,60.5]:[2.2,60,24],[8.8,48,24],[18.5,60,42]],derriere:[[2.8,60,36],[17.2,60,36],[23.6,36,36]],gauche:[[5.5,48,24],[18,60,36],[34,36,36]],...(k?{balcons:[[0,k===2?.72:1.72,k===2?8:6,5]]}:{})});
const UNECHAMBRE=(k,n)=>({
 murs:[H(18.55,32.9,39.55,[['coulissante',48,34.2]]),H(12.05,39.55,53.9,[['libre',95,42.7]]),H(12.05,53.9,68,[['battante',30,54.6,0]]),V(56.45,0,7.5,[['coulissante',60,1.2]]),H(7.5,53.9,56.45),V(58.2,12.05,21,[['battante',32,12.7,0]]),H(16.75,53.9,58.2,[['battante',30,54.7,1]])],
 pieces:[[`Entrée ${n}`,36,16.3],[`Vestiaire ${n}`,36,19.7],[`Cuisine ${n}`,46.5,16.5],[`Salon ${n}`,46.5,6],[`Corridor ${n}`,56,14.4],[`Rangement ${n}`,56,18.8],[`Salle de bain et lavage ${n}`,63,16.5],[`Chambre ${n}`,62,6],[`Garde-robe ${n}`,55.3,4]],
 devant:[k?[42.2,60.5]:[42.2,60,24],[48.6,48,24],[58.6,60,36]],droite:[[3.5,36,36],[15,30,54]],...(k?{balcons:[[0,k===2?40.72:41.72,k===2?8:6,5]]}:{})});
const NEUF=k=>{const p=k<2?PORTEUR:GROS,[a,b,c]=[1,2,3].map(i=>100*(k+1)+i),D=(t,n,s,o)=>[[t,n,s,o],[t,n,42-s-large(t,n),o^2]];
 return etage(68,42,[[SUITE(k,a,p),0,68,0],[UNECHAMBRE(k,b),0,68,0],[COUR(UNECHAMBRE(k,c),42),0,68,0]],{sens:0,...(k<2?{esc:esc(36.22,5.28,3,COMMUN()),escs:[esc(36.22,36.72,1,COMMUN())]}:{}),
  murs:[V(28.7,0,42,[['battante',34,10.05,1]],p),V(32.9,0,42,[...D('battante',36,10.34,0),...D('battante',34,14.85,0)],p),V(39.55,0,42,D('libre',36,14.88,0),p),V(53.9,0,42,D('libre',36,12.66,0),p),
   ...[14.2,27.8].map(v=>H(v,32.9,39.55,[],GROS)),H(21,32.9,39.55,[],GROS),H(21,39.55,53.9,[],GROS),H(21,53.9,68,[],GROS)],
  baies:[0,2].map(m=>k?fen(m,m?68-32.3:29.3,36,36):porte(m,m?68-32.41:29.2)),pieces:[['Corridor commun',30.8,21],['Escalier 1',36,12],['Escalier 2',36,30]]})};

// ── Immeubles à corridor ── Ils se montent avec les logements de `modeles.js`. Ici, celui de deux chambres gagne un pied dans le salon et la cuisine, et un logement de trois
// chambres s'ajoute : une façade en bas, le corridor à 26 pi.
const{immeuble,COIN,SIMPLE,HALL,miroir}=M.outils,DEUX=l=>{const D=M.outils.DEUX(l-1),X=u=>u>6?u+1:u,sur=(z,c)=>z.map(([t,n,s,...o])=>[t,n,c?X(s):s,...o]);
 return{...D,l,salon:6.1,portes:()=>sur(D.portes(),1),murs:p=>D.murs(p).map(z=>({...z,x0:X(z.x0),x1:X(z.x1),portes:sur(z.portes,z.y0===z.y1)})),noms:()=>D.noms().map(([n,u,v])=>[n,X(u),v]),jour:()=>D.jour().map(([u,l])=>[X(u),l])}};
const coin=demi(3.5),garde=(u,a,porte)=>[V(u,11-coin,13.4,[],{c:[0,1]}),a<u?H(11,a,u+coin,[porte],{c:[1,0]}):H(11,u-coin,a,[porte],{c:[0,1]})];
const CINQ=(l=41)=>({l,no:1,salon:6.1,portes:()=>[['battante',34,15.05,2]],murs:p=>[H(13.4,0,l,[['libre',48,.95],['libre',48,7.2],['battante',30,18.3,2],['battante',30,22.1,0],['battante',30,31.75,0]],{p,...GROS}),...[12.18,21.55,31.2].map(u=>V(u,0,13.4)),
  ...garde(17.75,12.18,['coulissante',48,12.9]),...garde(25.35,31.2,['coulissante',48,26.1]),...garde(35.2,l,['coulissante',48,36]),V(12.18,17.55,26,[],{c:[0,1]}),V(18.7,17.55-coin,26,[],{c:[0,1]}),V(34.9,13.4,17.55+coin,[['battante',32,14.05,0]],{c:[1,0]}),
  H(17.55,18.7-coin,34.9,[['battante',32,19.35,1],['battante',32,27.9,3]],{c:[0,1]}),V(25.4,17.55,26),V(31.2,17.55,26),V(14.5,21.7-coin,26,[['pliante',36,22.25,0]],{c:[0,1]}),H(21.7,12.18,14.5+coin,[],{c:[1,0]})],
 noms:()=>[['Salon',5.6,6.5],['Cuisine',5.6,20],['Vestiaire',13.3,24],['Chambre A',17,5],['Garde-robe A',15,12.2],['Chambre B',26,5],['Garde-robe B',28,12.2],['Chambre C',36,5],['Garde-robe C',38,12.2],['Salle de bain',22,22],['Salle d’eau',28.3,22],['Rangement et lavage',38,20]],
 jour:()=>[[14.4,60],[23.9,60],[33.6,60]],bout:[[4.5,48],[19,48]]});
// Sous un toit plat, les murs couchés du dernier étage portent la charpente du toit.
const IMMEUBLE=(logis,o,plat)=>{const m=immeuble(o);return{...m,logis,reglages:{...m.reglages,...(plat?{plat:{}}:{})},niveaux:Object.fromEntries(Object.entries(m.niveaux).map(([k,N])=>[k,{...N,pieces:N.pieces.map(([n,...q])=>[n.replace(/ C (\d+)$/,' $1 C'),...q]),
 murs:plat&&+k===o.n-1?N.murs.map(z=>z.y0===z.y1&&z.e===5.5?{...z,p:1}:z):N.murs}]))}},ENSEMBLE=' ; pour compter le bois : passé 600 m² par étage, partie 3 du Code, architecte et ingénieur';

const PIGNONS=[0,1,0,1],FACADES=[1,0,1,0],BAS={h:34};
M.ajouter('Plusieurs logements',[
 {nom:'Jumelé',dit:'44 × 32 pi, sous-sol, deux étages, deux maisons de trois chambres ; mur mitoyen coupe-feu à vérifier',cadre:[44,32],v:[44,32,0,0],pig:PIGNONS,bat:{n:2,ss:1},niveaux:{
  3:rangee(44,32,2,JUMELE[3]),0:rangee(44,32,2,JUMELE[0],{sens:1}),1:rangee(44,32,2,JUMELE[1],{sens:1})}},
 {nom:'Jumelé de plain-pied',dit:'60 × 34 pi sur dalle, deux logements de deux chambres côte à côte ; mur mitoyen coupe-feu à vérifier',cadre:[60,34],v:[60,34,0,0],pig:[0,0,0,0],bat:{n:1,ss:0},niveaux:{0:rangee(60,34,2,PLAIN)}},
 {nom:'Trois maisons en rangée',dit:'60 × 36 pi, sous-sol, deux étages, trois maisons de trois chambres ; murs mitoyens coupe-feu à vérifier',cadre:[60,36],v:[60,36,0,0],pig:PIGNONS,bat:{n:2,ss:1},reglages:{sol:{t:0,prof:14,ep:16,portee:20}},niveaux:{
  3:rangee(60,36,3,RANG20[3]),0:rangee(60,36,3,RANG20[0],{sens:0}),1:rangee(60,36,3,RANG20[1],{sens:0})}},
 {nom:'Quatre maisons en rangée',dit:'84 × 36 pi sur dalle, trois étages, garage en bas, toit plat, quatre maisons de trois chambres ; coupe-feu à vérifier',cadre:[84,36],v:[84,36,0,0],bat:{n:3,ss:0},reglages:{plat:{}},niveaux:{
  0:rangee(84,36,4,RANG21[0],{sens:0}),1:rangee(84,36,4,RANG21[1],{sens:0}),2:rangee(84,36,4,RANG21[2],{sens:0})}},
 {nom:'Six maisons en rangée',dit:'96 × 36 pi, sous-sol, deux étages, six maisons de deux chambres ; murs mitoyens coupe-feu à vérifier',cadre:[96,36],v:[96,36,0,0],pig:PIGNONS,bat:{n:2,ss:1},niveaux:{
  3:rangee(96,36,6,RANG16[3]),0:rangee(96,36,6,RANG16[0],{sens:0}),1:rangee(96,36,6,RANG16[1],{sens:0})}},
 {nom:'Duplex de trois chambres',dit:'30 × 42 pi, sous-sol, deux étages, un logement de trois chambres par étage, entrée de côté ; coupe-feu à vérifier',cadre:[30,42],v:[30,42,0,0],pig:FACADES,bat:{n:2,ss:1},niveaux:{
  3:etage(30,42,[[{esc:COTE,murs:[V(15.8,0,42,[['battante',34,5.6,1]],PORTEUR),H(17,0,15.8,[['battante',34,10,1]],GROS),H(17,15.8,30,[['battante',34,25.9,2]],GROS),H(23.6,15.8,30,[['battante',34,25.9,3]],GROS)],pieces:[['Rangement commun',8,8],['Mécanique',22,8],['Palier',28,20.3],['Rangement 1',8,30],['Rangement 2',22,33]],devant:[[5,36,36],[20,36,36]],derriere:[[5,36,36],[20,36,36]],gauche:[[8,36,36],[30,36,36]],droite:[[32,36,36]]},0,30,0]]),
  0:etage(30,42,[[{...TROIS,droite:[[5,36,42],[18.5,38.5],[33,36,36]],balcons:[[0,2.72,6,5,{esc:1}]]},0,30,0]],{sens:0}),
  1:etage(30,42,[[{...TROIS,esc:null,droite:[[5,36,42],[18.6,36,48],[33,36,36]],balcons:[[0,1.72,8,5]]},0,30,0]],{sens:0})}},
 {nom:'Duplex à toit plat',dit:'28 × 40 pi sur dalle, deux étages, un logement de deux chambres par étage, toit plat, balcons ; coupe-feu à vérifier',cadre:[28,40],v:[28,40,0,0],bat:{n:2,ss:0},reglages:{plat:{}},niveaux:{
  0:etage(28,40,[[{...PLAT(0),esc:LONG,devant:[[2.5,72,24],[11.2,48,24],[22.1,38.5]]},0,28,0]],{sens:1}),
  1:etage(28,40,[[{...PLAT(1),devant:[[3.7,60.5],[11.2,48,24],[21.8,48,36]],balcons:[[0,2.25,8,5],[2,14.1,8,5]]},0,28,0]],{sens:1})}},
 {nom:'Duplex étroit',dit:'22 × 46 pi, sous-sol, deux étages, un logement de deux chambres par étage, côtés sans fenêtre ; coupe-feu à vérifier',cadre:[22,46],v:[22,46,0,0],pig:FACADES,bat:{n:2,ss:1},niveaux:{
  3:etage(22,46,[[{esc:AVANT,murs:[H(14.25,0,22,[['battante',34,5,1],['battante',34,11.6,1]],PORTEUR),V(15.08,0,14.25,[['battante',34,1.05,1]],GROS),V(11,14.25,46),H(31.1,0,11,[],POUTRE()),H(31.1,11,22,[],POUTRE())],pieces:[['Mécanique',7,7],['Palier',18.5,2.5],['Rangement 1',5.5,24],['Rangement 2',16.5,24]],devant:[[3,36,36],[9.5,36,36]],derriere:[[4.2,36,36],[14.8,36,36]]},0,22,0]]),
  0:etage(22,46,[[{...ETROIT,esc:AVANT,devant:[[1.5,72,24],[9.2,48,24],[16.9,38.5]],balcons:[[0,16,5,4,{esc:1}]]},0,22,0]],{sens:1}),
  1:etage(22,46,[[{...ETROIT,devant:[[2.2,60.5],[9.2,48,24],[17,36,36]],balcons:[[0,.75,8,5]]},0,22,0]],{sens:1})}},
 {nom:'Duplex et sous-sol loué',dit:'34 × 38 pi, un logement de trois chambres par étage, un logement de deux chambres au sous-sol ; coupe-feu à vérifier',cadre:[34,38],v:[34,38,0,0],pig:PIGNONS,bat:{n:2,ss:1,hors:44},niveaux:{
  3:etage(34,38,[[{...TOUR(3),devant:[[2.2,46,24,BAS],[8.2,46,24,BAS],[24.6,46,24,BAS]],derriere:[[5.3,46,24,BAS],[21,46,24,BAS],[27.5,46,24,BAS]],gauche:[[6,46,24,BAS],[15.6,46,24,BAS],[20.6,46,24,BAS],[30,46,24,BAS]],droite:[[30,46,24,BAS]]},0,34,0]]),
  0:etage(34,38,[[{...TOUR(0),devant:[[2.3,60,24],[9.2,36,24],[16.4,38.5],[24.6,60,36]],derriere:[[5.4,60,36],[23.3,60,36]],gauche:[[16,60.5],[30,36,36]],droite:[[30,36,36]],balcons:[[0,14.6,6.8,5,{esc:1}],[3,15.5,6,5,{esc:1}]]},0,34,0]],{sens:1}),
  1:etage(34,38,[[{...TOUR(1),devant:[[2.3,60,24],[9.2,36,24],[16.5,36,36],[24.6,60,36]],derriere:[[5.4,60,36],[23.3,60,36]],gauche:[[16,60.5],[30,36,36]],droite:[[30,36,36]],balcons:[[3,14.5,8,5]]},0,34,0]],{sens:1})}},
 {nom:'Triplex étroit',dit:'26 × 42 pi, sous-sol, trois étages, un logement de deux chambres par étage, balcons ; coupe-feu et issues à vérifier',cadre:[26,42],v:[26,42,0,0],pig:FACADES,bat:{n:3,ss:1},niveaux:{
  3:etage(26,42,[[{esc:MILIEU,murs:[H(18.5,0,26,[['battante',34,4,1],['battante',34,21.8,2]],GROS),H(25.1,10.3,26,[['battante',34,21.95,3]],GROS),V(10.3,18.5,25.1),V(10.75,0,18.5,[],POUTRE()),V(10.75,18.5,25.1,[],POUTRE()),V(10.75,25.1,42,[],POUTRE())],pieces:[['Mécanique',17.5,8],['Palier',23.5,21.8],['Rangement commun',17.5,33]],devant:[[4,36,36],[14.5,36,36]],derriere:[[4,36,36],[16.5,36,36]]},0,26,0]]),
  0:etage(26,42,[[TRIPLEX(0),0,26,0]],{sens:0}),1:etage(26,42,[[TRIPLEX(1),0,26,0]],{sens:0}),2:etage(26,42,[[TRIPLEX(2),0,26,0]],{sens:0})}},
 {nom:'Quatre logements familiaux',dit:'62 × 38 pi, sous-sol, deux étages, deux logements de trois chambres par étage, balcons ; coupe-feu et issues à vérifier',cadre:[62,38],v:[62,38,0,0],pig:PIGNONS,bat:{n:2,ss:1},niveaux:{
  3:PAIRE(62,38,{avant:[V(14.6,0,38,[['battante',34,5,1]],PORTEUR)],murs:[V(27.6,0,14.5,[['battante',34,1,1]],PORTEUR)],pieces:[['Mécanique',20.5,7],['Rangement 1',7,20],['Rangement 2',22,26]],devant:[[5,36,36],[19.5,36,36]],derriere:[[5,36,36],[20,36,36]],gauche:[[8,36,36],[28,36,36]]},'AB',{...CAGE(62,3),murs:[H(14.5,14.6,47.4,FACE(62,'battante',34,19,1),GROS),V(31,14.5,38,[],PORTEUR)]}),
  0:PAIRE(62,38,FAMILLE(0),'AB',{...CAGE(62,0),murs:[H(14.5,14.6,47.4,FACE(62,'battante',32,23.7,1),GROS),V(31,14.5,38,[],PORTEUR)],sens:0,balcons:[[0,28,6,5,{esc:1}]]}),
  1:PAIRE(62,38,FAMILLE(1),'CD',{...CAGE(62,1,1),murs:[H(14.5,14.6,47.4,FACE(62,'battante',32,23.7,1),GROS),V(31,14.5,38,[],PORTEUR)],sens:0})}},
 {nom:'Quatre logements à toit plat',dit:'44 × 44 pi sur dalle, deux étages, deux logements de deux chambres par étage, toit plat, balcons ; coupe-feu à vérifier',cadre:[44,44],v:[44,44,0,0],bat:{n:2,ss:0},reglages:{plat:{}},niveaux:Object.fromEntries([0,1].map(k=>[
  k,PAIRE(44,44,TRAVERSANT(k),k?'CD':'AB',{...CAGE(44,k,1),murs:[H(14.5,0,44,FACE(44,'libre',95,4,0),PORTEUR),H(30.2,0,44,[...FACE(44,'battante',30,7.93,3),...FACE(44,'battante',30,11.37,1)],PORTEUR),V(22,14.5,30.2,[],GROS),V(22,30.2,44,[],GROS)],sens:1})]))},
 {nom:'Six logements familiaux',dit:'64 × 38 pi sur dalle, trois étages, deux logements de trois chambres par étage, balcons ; coupe-feu et issues à vérifier',cadre:[64,38],v:[64,38,0,0],pig:PIGNONS,bat:{n:3,ss:0},niveaux:Object.fromEntries([0,1,2].map(k=>[k,PAIRE(64,38,BOUT(k),['AB','CD','EF'][k],{...CAGE(64,k,2),murs:[H(14.5,16,48,FACE(64,'battante',30,24.4,1),GROS),V(32,14.5,38,[],k<2?PORTEUR:GROS)],sens:0})]))},
 {nom:'Bigénération de plain-pied',dit:'40 × 30 pi sur dalle, trois chambres ; logement d’une chambre de 24 × 24 pi à côté, même plancher ; coupe-feu à vérifier',cadre:[64,30],d:[0,1,0,1,2,3],cotes:[40,6,24,24,64,30],v:[40,6,24,24,0,0],bat:{n:1,ss:0},niveaux:{0:etage(64,30,[],{bords:[[true,6.229,40,64],[false,39.771,0,6]],
  baies:[fen(0,2.3,60,36),fen(0,14.3,60,36),porte(0,22.2),fen(0,29.9,36,24),fen(0,35,36,24),porte(2,.9),fen(2,6,48,24),fen(2,15.5,60,36),fen(3,3,36,36),fen(3,15,30,54),fen(4,12.8,36,44),porte(4,16.46,60.5),fen(4,26,36,44),porte(4,31.76,60.5),fen(4,38.2,36,44),fen(4,46.5,30,54),fen(4,55,60,36),fen(5,6,36,36),fen(5,23,36,36)],
  murs:[V(39.771,6.229,30,[['battante',34,19.5,0]],GROS),V(21.5,0,30,[['libre',36,13.55],['battante',32,24.2,1]]),H(13,0,21.5,[['battante',30,6.1,0],['battante',30,13,0]]),H(17.15,0,21.5,[['battante',30,1.2,1],['battante',30,6.3,3],['battante',30,15.6,1]]),V(5.45,13,17.15),
   V(9.68,0,13,[['coulissante',60,1]]),V(12.14,0,13,[['coulissante',60,7.3]]),H(6.65,9.68,12.14),V(12.75,17.15,30),H(22.95,12.75,21.5),V(25.85,0,5.65,[['coulissante',48,.95]]),V(28.35,0,5.65),H(5.65,25.85,28.35),V(24.05,18,23.3,[['coulissante',48,18.6]]),H(18,21.5,24.05),H(23.3,21.5,24.05),
   V(52.45,6.229,30,[['battante',34,13.2,0],['battante',34,20,0],['battante',32,26.1,0]]),H(16.85,52.45,64,[['coulissante',72,55.2]]),H(19.35,52.45,64),H(25.55,52.45,64),V(42.35,11,16.3,[['coulissante',48,11.6]]),H(11,39.771,42.35),H(16.3,39.771,42.35)],
  pieces:[['Chambre 2',5,6],['Garde-robe 2',10.9,3],['Garde-robe 3',10.9,10],['Chambre 3',17,6],['Garde-robe 1',3,15],['Corridor',13,15],['Chambre principale',6,24],['Salle de bain',17,20],['Buanderie et mécanique',17,26.5],['Vestiaire',27.1,2.8],['Garde-manger',22.8,20.6],['Cuisine et salon',32,20],['Cuisine et salon 2',47,20],['Vestiaire 2',41.1,13.6],['Chambre du logement',58,11],['Garde-robe 4',58,18.1],['Salle de bain et lavage',58,22.5],['Rangement',58,27.7]]})}},
 {nom:'Neuf logements',dit:'68 × 42 pi sur dalle, trois étages, trois logements par étage, de 3 1/2 et 5 1/2 pièces ; coupe-feu et issues à vérifier',logis:9,cadre:[68,42],v:[68,42,0,0],pig:PIGNONS,bat:{n:3,ss:0},niveaux:{0:NEUF(0),1:NEUF(1),2:NEUF(2)}},
 IMMEUBLE(16,{nom:'16 logements',dit:'102 × 58 pi, deux étages, corridor, deux escaliers, logements de 3 1/2 et 4 1/2 pièces ; coupe-feu et issues à vérifier',n:2,balcons:1,sud:[COIN(),miroir(SIMPLE()),SIMPLE(),miroir(SIMPLE())]}),
 IMMEUBLE(18,{nom:'18 logements',dit:'94 × 58 pi, trois étages, deux escaliers, logements de 4 1/2 pièces, toit plat ; coupe-feu et issues à vérifier',n:3,balcons:1,sud:[COIN(),DEUX(31.25),miroir(DEUX(31.25))]},1),
 IMMEUBLE(30,{nom:'30 logements',dit:'152 × 58 pi, trois étages'+ENSEMBLE,n:3,grand:1,refends:1,sud:[COIN(),SIMPLE(24),miroir(SIMPLE(24)),DEUX(31.5),miroir(CINQ())]}),
 IMMEUBLE(36,{nom:'36 logements',dit:'172 × 58 pi, trois étages'+ENSEMBLE,n:3,grand:1,refends:1,sud:[COIN(),SIMPLE(24),miroir(SIMPLE(24)),HALL(),SIMPLE(24),miroir(SIMPLE(24)),miroir(DEUX(31.5))],nord:[COIN(),DEUX(31),miroir(DEUX(31)),SIMPLE(),miroir(SIMPLE()),miroir(DEUX(31.5))]}),
]);
})(globalThis);
