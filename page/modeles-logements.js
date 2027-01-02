// Plusieurs logements : jumelés, duplex, triplex, maisons en rangée, bigénérations et petits immeubles. `modeles.js` dit comment un modèle s'écrit ; `node essais/page/banc/modeles.mjs` les juge.
(function(racine){
'use strict';
const M=racine.Maisons,{fen,porte,mur,esc,large,demi,GROS,COMMUN}=M.outils;
// Un logement se dessine une seule fois, depuis son coin en bas à gauche, et se pose autant de fois qu'il faut, à l'endroit ou vu dans un miroir. Une porte s'y
// donne par l'endroit où elle commence, non par sa distance au bout du mur. Un mur couché à la hauteur `v`, ou debout à l'endroit `u`, d'un axe à l'autre.
const H=(v,a,b,portes=[],o={})=>mur(a,v,b,v,portes,o),V=(u,a,b,portes=[],o={})=>mur(u,a,u,b,portes,o),PORTEUR={p:1,...GROS},POUTRE=o=>({p:2,pt:{m:1,n:3,h:11.875,o:96,c:2,...o}});
// Un étage de `L` sur `P` pieds. `Q` : ses logements, [dessin, x, largeur, retourné, suite du nom] ; un dessin a `murs`, `pieces`, `esc`, et ses ouvertures, `devant`,
// `derriere`, `gauche` et `droite` : [où, largeur, appui, réglages], sans appui pour une porte. `commun` : ce qui sert à tous, posé d'abord, dans les mesures du bâtiment.
function etage(L,P,Q,commun={}){
 const{murs:_m,baies:_b,pieces:_p,balcons:_t,esc:_e,escs:_s,...reste}=commun,murs=[...(_m||[])],baies=[...(_b||[])],pieces=[...(_p||[])],balcons=[...(_t||[])],escs=[...(_e?[_e]:[]),...(_s||[])];
 for(const[N,x,l,mx,no]of Q){const X=u=>x+(mx?l-u:u),de=(a,b)=>[a,b].sort((i,j)=>i-j),percer=(m,a,w,bas,o)=>baies.push(bas==null?porte(m,a,w,o):fen(m,a,w,bas,o));
  for(const z of N.murs||[]){const couche=z.y0===z.y1,[x0,x1]=de(X(z.x0),X(z.x1));murs.push({...z,x0,x1,portes:z.portes.map(([t,n,s,...o])=>[t,n,couche?de(X(s),X(s+large(t,n)))[0]:s,...o.map(o=>o^(mx?couche?2:1:0))])})}
  for(const[u,w,bas,o]of N.devant||[])percer(0,de(X(u),X(u+w/12))[0],w,bas,o);
  for(const[u,w,bas,o]of N.derriere||[])percer(2,L-de(X(u),X(u+w/12))[1],w,bas,o);
  // Une fenêtre de côté ne se perce qu'au bout du bâtiment.
  for(const[m,l_]of[[mx?1:3,N.gauche],[mx?3:1,N.droite]])if(m===1?x+l>L-1:x<1)for(const[v,w,bas,o]of l_||[])percer(m,m===1?v:P-v-w/12,w,bas,o);
  for(const[nom,u,v,...f]of N.pieces||[])pieces.push([no?nom+' '+no:nom,X(u),v,...f]);
  for(const[m,a,w,p,o]of N.balcons||[])balcons.push([m,m===0?de(X(a),X(a+w))[0]:m===2?L-de(X(a),X(a+w))[1]:a,w,p,o]);
  if(N.esc){const{p:[u,v],sens,...e}=N.esc;escs.push(esc(X(u),v,mx&&!(sens%2)?2-sens:sens,{...e,...(mx?{gauche:e.gauche?0:1}:{})}))}}
 // Un bout se colle au contour, ou au mur d'avant qu'il rencontre ; ailleurs il s'arrête, et couvre le coin quand un mur d'après vient s'y appuyer. Les portes se
 // comptent de la face où le mur commence.
 const T=murs.map(z=>{const k=z.y0===z.y1;return{k,w:k?z.y0:z.x0,s:k?[z.x0,z.x1]:[z.y0,z.y1],e:demi(z.e||3.5),B:k?L:P}}),croise=(t,m,p)=>m.k!==t.k&&Math.abs(m.w-p)<.05&&t.w>m.s[0]-.3&&t.w<m.s[1]+.3;
 const poses=murs.map((z,i)=>{const t=T[i],c=t.s.map(p=>p<.3||p>t.B-.3||T.slice(0,i).some(m=>croise(t,m,p))?1:0),s=t.s.map((p,j)=>{const m=c[j]?null:T.slice(i+1).find(m=>croise(t,m,p));return m?p+(j?1:-1)*m.e:p}),milieu=(s[0]+s[1])/2;
  const f=c[0]?Math.max(demi(11),...T.slice(0,i).filter(m=>m.k!==t.k&&m.w<milieu&&t.w>m.s[0]-.3&&t.w<m.s[1]+.3).map(m=>m.w+m.e)):s[0];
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

const PIGNONS=[0,1,0,1],FACADES=[1,0,1,0];
M.ajouter('Plusieurs logements',[
 {nom:'Jumelé',dit:'44 × 32 pi, sous-sol, deux étages, deux maisons de trois chambres ; mur mitoyen coupe-feu à vérifier',cadre:[44,32],v:[44,32,0,0],pig:PIGNONS,bat:{n:2,ss:1},niveaux:{
  3:rangee(44,32,2,JUMELE[3]),0:rangee(44,32,2,JUMELE[0],{sens:1}),1:rangee(44,32,2,JUMELE[1],{sens:1})}},
 {nom:'Trois maisons en rangée',dit:'60 × 36 pi, sous-sol, deux étages, trois maisons de trois chambres ; murs mitoyens coupe-feu à vérifier',cadre:[60,36],v:[60,36,0,0],pig:PIGNONS,bat:{n:2,ss:1},reglages:{sol:{t:0,prof:14,ep:16,portee:20}},niveaux:{
  3:rangee(60,36,3,RANG20[3]),0:rangee(60,36,3,RANG20[0],{sens:0}),1:rangee(60,36,3,RANG20[1],{sens:0})}},
 {nom:'Quatre maisons en rangée',dit:'84 × 36 pi sur dalle, trois étages, garage en bas, toit plat, quatre maisons de trois chambres ; coupe-feu à vérifier',cadre:[84,36],v:[84,36,0,0],bat:{n:3,ss:0},reglages:{plat:{}},niveaux:{
  0:rangee(84,36,4,RANG21[0],{sens:0}),1:rangee(84,36,4,RANG21[1],{sens:0}),2:rangee(84,36,4,RANG21[2],{sens:0})}},
 {nom:'Six maisons en rangée',dit:'96 × 36 pi, sous-sol, deux étages, six maisons de deux chambres ; murs mitoyens coupe-feu à vérifier',cadre:[96,36],v:[96,36,0,0],pig:PIGNONS,bat:{n:2,ss:1},niveaux:{
  3:rangee(96,36,6,RANG16[3]),0:rangee(96,36,6,RANG16[0],{sens:0}),1:rangee(96,36,6,RANG16[1],{sens:0})}},
 {nom:'Jumelé de plain-pied',dit:'60 × 34 pi sur dalle, deux logements de deux chambres côte à côte ; mur mitoyen coupe-feu à vérifier',cadre:[60,34],v:[60,34,0,0],pig:[0,0,0,0],bat:{n:1,ss:0},niveaux:{0:rangee(60,34,2,PLAIN)}},
 {nom:'Duplex de trois chambres',dit:'30 × 42 pi, sous-sol, deux étages, un logement de trois chambres par étage, entrée de côté ; coupe-feu à vérifier',cadre:[30,42],v:[30,42,0,0],pig:FACADES,bat:{n:2,ss:1},niveaux:{
  3:etage(30,42,[[{esc:COTE,murs:[V(15.8,0,42,[['battante',34,5.6,1]],PORTEUR),H(17,0,15.8,[['battante',34,10,1]],GROS),H(17,15.8,30,[['battante',34,25.9,2]],GROS),H(23.6,15.8,30,[['battante',34,25.9,3]],GROS)],pieces:[['Buanderie commune',8,8],['Mécanique',22,8],['Palier',28,20.3],['Rangement 1',8,30],['Rangement 2',22,33]],devant:[[5,36,36],[20,36,36]],derriere:[[5,36,36],[20,36,36]],gauche:[[8,36,36],[30,36,36]],droite:[[32,36,36]]},0,30,0]]),
  0:etage(30,42,[[{...TROIS,droite:[[5,36,42],[18.5,38.5],[33,36,36]],balcons:[[0,2.72,6,5,{esc:1}]]},0,30,0]],{sens:0}),
  1:etage(30,42,[[{...TROIS,esc:null,droite:[[5,36,42],[18.6,36,48],[33,36,36]],balcons:[[0,1.72,8,5]]},0,30,0]],{sens:0})}},
 {nom:'Duplex à toit plat',dit:'28 × 40 pi sur dalle, deux étages, un logement de deux chambres par étage, toit plat, balcons ; coupe-feu à vérifier',cadre:[28,40],v:[28,40,0,0],bat:{n:2,ss:0},reglages:{plat:{}},niveaux:{
  0:etage(28,40,[[{...PLAT(0),esc:LONG,devant:[[2.5,72,24],[11.2,48,24],[22.1,38.5]]},0,28,0]],{sens:1}),
  1:etage(28,40,[[{...PLAT(1),devant:[[3.7,60.5],[11.2,48,24],[21.8,48,36]],balcons:[[0,2.25,8,5],[2,14.1,8,5]]},0,28,0]],{sens:1})}},
 {nom:'Duplex étroit',dit:'22 × 46 pi, sous-sol, deux étages, un logement de deux chambres par étage, côtés sans fenêtre ; coupe-feu à vérifier',cadre:[22,46],v:[22,46,0,0],pig:FACADES,bat:{n:2,ss:1},niveaux:{
  3:etage(22,46,[[{esc:AVANT,murs:[H(14.25,0,22,[['battante',34,5,1],['battante',34,11.6,1]],PORTEUR),V(15.08,0,14.25,[['battante',34,1.05,1]],GROS),V(11,14.25,46),H(31.1,0,11,[],POUTRE()),H(31.1,11,22,[],POUTRE())],pieces:[['Mécanique',7,7],['Palier',18.5,2.5],['Rangement 1',5.5,24],['Rangement 2',16.5,24]],devant:[[3,36,36],[9.5,36,36]],derriere:[[4.2,36,36],[14.8,36,36]]},0,22,0]]),
  0:etage(22,46,[[{...ETROIT,esc:AVANT,devant:[[1.5,72,24],[9.2,48,24],[16.9,38.5]],balcons:[[0,16,5,4,{esc:1}]]},0,22,0]],{sens:1}),
  1:etage(22,46,[[{...ETROIT,devant:[[2.2,60.5],[9.2,48,24],[17,36,36]],balcons:[[0,.75,8,5]]},0,22,0]],{sens:1})}},
]);
})(globalThis);
