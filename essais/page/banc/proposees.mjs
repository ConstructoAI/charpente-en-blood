// Les ouvertures que la page propose ne se mettent pas sous une charge : ni une fenêtre de sous-sol sous le côté d'une grande porte, ni une fenêtre sous une ferme
// maîtresse. Celles qu'on a choisies ne bougent jamais : la page dit alors ce qui cloche.  node essais/page/banc/proposees.mjs
import {lancer,verifier,finir} from "./hors.mjs";
const {W}=await lancer();
W.__ev(`window.__prop={
 // Ouvre un modèle en rendant à la page les ouvertures des niveaux donnés ; quatre : à quatre versants, sans murs intérieurs, comme une maison qu'on vient de dessiner.
 ouvrir(nom,niveaux,quatre){const p=Maisons.plan(Maisons.LISTE.find(m=>m.nom===nom));for(const k of niveaux)p.niveaux[k].baies=null;if(quatre){p.pig=p.forme.d.map(()=>0);for(const N of p.niveaux)N.cloisons=[]}charger(p)},
 // Met une porte de \`l\` pouces au rez-de-chaussée, seule dans son mur.
 porte(m,a,l){poser(0,{baies:[...bati.niv[0].baies.filter(b=>b.m!==m).map(({m,a,l,bas})=>({m,a,l,bas})),{m,a,l,bas:0}]});calculer()},
 // Garde les fenêtres du sous-sol comme si on les avait choisies.
 choisir(){poser(SS,{baies:bati.niv[SS].baies.map(({m,a,l,bas})=>({m,a,l,bas}))});calculer()},
 long:m=>bati.niv[0].r.L[bati.niv[0].c.noms.indexOf(m)],
 // Les charges qui s'arrêtent sur une ouverture du contour, et sur celles du sous-sol ; les ouvertures qui se touchent ou sortent du mur, et où elles sont.
 voir(){const r={dessus:0,auSol:0,touche:0,hors:0,ou:{}};for(const k of bati.ordre){const N=bati.niv[k];r.ou[k]=N.baies.map(b=>[b.i,b.a,b.l]);r.hors+=N.baies.filter(b=>b.hors).length;
  for(const b of N.baies)for(const o of N.baies)if(o!==b&&o.i===b.i&&o.a<b.a+b.l+3&&o.a+o.l+3>b.a)r.touche++;const n=bati.charges.filter(c=>c.etapes.some(e=>e.k===k&&e.recu===Charges.OUVERTURE&&e.par%256<N.n)).length;r.dessus+=n;if(k===SS)r.auSol=n}return r}}`);
const P=W.__prop,json=JSON.stringify;
// Une porte-patio de 6 pi, une porte de 8 pi et une porte de garage, à toutes les places d'un mur.
let essais=0,glisse=0,mal=[];for(const nom of["Bungalow","Deux étages","Petit bungalow","Cottage carré","Étage en retrait"])for(const m of[0,1,2,3])for(const l of[72.5,96,111]){P.ouvrir(nom,[3]);const avant=json(P.voir().ou[3]),n=P.voir().ou[3].length,L=P.long(m);
 for(let a=14;a+l<L-14;a+=53){P.porte(m,a,l);const v=P.voir();essais++;if(json(v.ou[3])!==avant)glisse++;if(v.auSol||v.touche||v.hors||v.ou[3].length!==n)mal.push(`${nom}, mur ${m}, porte de ${l} à ${a} : ${json({...v,ou:v.ou[3]})}`)}}
verifier(`${essais} places d'une grande porte, ${glisse} font glisser une fenêtre du sous-sol ; aucune n'en a une sous son côté, aucune fenêtre ne se perd`,!mal.length&&essais>200&&glisse>60&&glisse<essais,mal.slice(0,4).join(" / ")+` (${mal.length})`);
// Toutes les ouvertures proposées, sous un toit à quatre versants : les fenêtres de deux étages et du sous-sol s'écartent des fermes maîtresses.
for(const nom of["Cottage carré","Bungalow","Petit bungalow"]){P.ouvrir(nom,[0,1,2,3],true);const v=P.voir();verifier(`${nom}, à quatre versants : rien sous une ferme maîtresse`,!v.dessus&&!v.touche&&!v.hors,json(v))}
// Sans charge au-dessus, rien ne change de place.
P.ouvrir("Bungalow",[3]);const loin=json(P.voir().ou[3]);P.porte(2,20,60);verifier("une porte de 5 pi ne fait rien glisser",json(P.voir().ou[3])===loin);
// Une fenêtre choisie reste où on l'a mise, et la page le dit.
P.ouvrir("Bungalow",[3]);P.choisir();const[,a,l]=W.__ev("(b=>[b.i,b.a,b.l])(bati.niv[3].baies.find(b=>b.i===2))"),L=P.long(2),fen=json(P.voir().ou[3]);P.porte(2,Math.min(a+l/2+1.5,L-90),72.5);
{const v=P.voir();verifier("une fenêtre choisie ne bouge pas",json(v.ou[3])===fen,json(v.ou[3]));verifier("et la charge qui tombe dessus se dit",v.dessus>0&&/ouverture/.test(W.__ev("document.querySelector('#charges-liste').textContent")),v.dessus)}
finir(import.meta.url);
