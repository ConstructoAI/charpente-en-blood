// Le plan de coupe : dans quelle planche du commerce se coupe chaque pièce. Le moteur fait ce partage pour compter la commande (`debiter`, dans
// metre.blood), mais n'en rend que les nombres. On le refait ici pièce par pièce, en nombres de 32 bits comme lui ; la page compare ensuite les deux.
(function(racine){
'use strict';
const r=Math.fround,TRAIT=r(.125),JEU=r(.001),PLEIN=192,FORMATS=[96,120,144,168,192];
// De la plus longue à la plus courte, chaque pièce va dans la première planche de 16 pi où elle tient, trait de scie compris. Chaque planche s'achète
// ensuite dans le plus court format qui suffit ; une pièce de plus de 16 pi reste seule, au format 0. `pieces` : {l, …}, la longueur en pouces.
function debiter(pieces){
  const P=[],plein=r(PLEIN+JEU);
  for(const c of[...pieces].sort((a,b)=>b.l-a.l)){const p=P.find(p=>r(r(p.pris+TRAIT)+c.l)<=plein);if(p){p.pris=r(p.pris+r(TRAIT+c.l));p.coupes.push(c)}else P.push({pris:r(c.l),coupes:[c]})}
  return P.map(p=>({...p,format:p.pris>plein?0:FORMATS.find(f=>p.pris<=r(f+JEU))}))}
// Les six nombres que rend le moteur : les planches de 8, 10, 12, 14 et 16 pi, puis les pièces plus longues.
function compter(planches){const v=[0,0,0,0,0,0];for(const p of planches)v[p.format?FORMATS.indexOf(p.format):5]++;return v}
// Ce qui reste au bout d'une planche, une fois donné le dernier trait de scie.
const resteDe=p=>Math.max(0,p.format-p.pris-TRAIT);
// Les planches coupées de la même façon ne font qu'une rangée : même format, mêmes longueurs au seizième. Chaque coupe garde les pièces qu'elle donne,
// par leur nom et leur mur.
function regrouper(planches){
  const m=new Map();
  for(const p of planches){if(!p.format)continue;const cle=p.format+'|'+p.coupes.map(c=>Math.round(c.l*16)).join();let q=m.get(cle);
    if(!q)m.set(cle,q={n:0,format:p.format,reste:resteDe(p),coupes:p.coupes.map(c=>({l:c.l,pieces:[]}))});
    q.n++;p.coupes.forEach((c,i)=>{const l=q.coupes[i].pieces,o=l.find(o=>o.nom===c.nom&&o.ou===c.ou);if(o)o.n++;else l.push({nom:c.nom,ou:c.ou,n:1})})}
  return[...m.values()].sort((a,b)=>b.format-a.format||b.coupes[0].l-a.coupes[0].l||a.coupes.length-b.coupes.length||a.reste-b.reste)}

const api={TRAIT,FORMATS,debiter,compter,resteDe,regrouper};
if(typeof module!=='undefined')module.exports=api;else racine.Debit=api;
})(typeof window!=='undefined'?window:globalThis);
