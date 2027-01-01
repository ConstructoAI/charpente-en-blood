// Comparer les entraxes des poteaux : la même maison aux 16 et aux 24 po, le bois que chacun demande, et ce que le Code en dit. Des fonctions pures : la page
// bâtit l'autre maison dans une zone à part, et donne ici ses nombres. Le Code passe avant l'économie : un entraxe qu'un seul mur refuse ne se garde pas d'ici.
// Sources : CNB 2020, division B, partie 9, et le Règlement du Québec (Gazette officielle du 2 avril 2025) pour l'isolation. Tout est en pouces.
(function(racine){
'use strict';
const TABLEAU='tableau 9.23.10.1.',nf=(v,d=0)=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v),liste=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' et '+l.at(-1);

// Les entraxes mis côte à côte : 16 et 24 po, et celui du plan quand il est plus serré.
const entraxes=E=>E<16?[E,16,24]:[16,24];

// Ce que le Code dit d'un entraxe : `niveaux` vient du dossier de conformité, niveau par niveau. `hauts` : les constats des murs plus hauts que ne va le tableau ;
// leur entraxe se calcule, et personne ne peut alors dire « permis ». Un refus passe devant.
function juger(niveaux,E,hauts=[]){
 const refus=niveaux.flatMap(n=>[
  ...(n.poteaux&&E>n.poteaux.max?[{qui:`Murs du contour${n.du}`,sous:['','un étage','deux étages','trois étages'][Math.min(3,n.poteaux.etages)],e:n.poteaux.g,max:n.poteaux.max}]:[]),
  ...n.porteurs.filter(o=>E>o.max).map(o=>({qui:`Mur${o.nos.length>1?'s':''} porteur${o.nos.length>1?'s':''} ${liste(o.nos)}${n.du}`,sous:[o.toit&&!o.etages?'':['un plafond','un plancher','deux planchers','trois planchers'][Math.min(3,o.etages)],o.toit?'le toit':''].filter(Boolean).join(' et '),e:o.e,max:o.max}))])
  .map(r=>`${r.qui} : ${r.sous?`sous ${r.sous}, `:''}${r.max?`les poteaux de 2 × ${r.e} vont aux ${r.max} po au plus.`:`des poteaux de 2 × ${r.e} ne suffisent pas, à aucun entraxe.`}`);
 return{etat:refus.length?'non':hauts.length?'calcul':'oui',raisons:refus.length?refus:hauts}}

// Ce qui sépare deux entraxes, d'après les nombres affichés : « 40 poteaux et 318 PMP de moins dans les murs, soit 11 % ».
function ecart(de,a){
 const n=a.poteaux-de.poteaux,p=Math.round(a.pmp)-Math.round(de.pmp),sens=v=>v<0?'de moins':'de plus',dit=(v,mot)=>`${nf(Math.abs(v))} ${mot}`,poteaux=dit(n,Math.abs(n)>1?'poteaux':'poteau'),pc=Math.round(Math.abs(p)/de.pmp*100);
 if(!n&&!p)return'les mêmes poteaux';
 return n&&p&&n>0===p>0?`${poteaux} et ${dit(p,'PMP')} ${sens(n)} dans les murs${pc?`, soit ${pc} %`:''}`:[...(n?[`${poteaux} ${sens(n)}`]:[]),...(p?[`${dit(p,'PMP')} ${sens(p)}`]:[])].join(', ')}

// Les articles de la commande dont la quantité change. Un article absent d'un côté y vaut zéro, puisqu'il n'y en a vraiment pas, et prend sa place dans l'ordre de
// la commande. Le bois traité, du même nom que l'autre, se dit.
function articles(commandes){
 const A=[];commandes.forEach((G,i)=>{let j=0;for(const l of G.flatMap(g=>g.lignes)){const c=[l.r,l.nom,l.u].join('|');let o=A.find(o=>o.c===c);if(!o)A.splice(j,0,o={c,nom:l.nom+(l.r===1?', traité':''),t:commandes.map(()=>0),total:commandes.map(()=>'0')});o.t[i]=l.t;o.total[i]=l.total;j=A.indexOf(o)+1}});
 return A.filter(o=>o.t.some(v=>v!==o.t[0]))}

// L'isolant qui recouvre les poteaux d'un logement, en RSI : moins aux 600 mm ou plus (9.36.2.5. 16) a) du Québec).
const isolant=E=>E*25.4>=600?.53:.7;

// Ce qui change avec les 24 po et qu'une commande de bois ne dit pas. Inutile quand le Code les refuse.
const avis=C=>[
 ...(C.dehors?[['Bardage de vinyle posé à l’horizontale : ses clous vont aux 16 po au plus, sauf si un rapport d’évaluation du produit permet de les espacer davantage. Des poteaux aux 24 po ne suffisent pas à le fixer : fond de clouage à prévoir.','tableau 9.27.5.4.-A']]:[]),
 ...(C.seisme?[[`${C.seisme} est en zone sismique forte : aux 24 po, un panneau mural contreventé, en OSB ou en contreplaqué, demande 12,5 mm (1/2 po) ou la marque W24. Aux 16 po, les 7/16 po du plan suffisent.`,'tableau 9.23.13.6.']]:[]),
 ...(C.nattes?[['La natte isolante se commande à la largeur de l’entraxe.','']]:[]),
 ...(C.usine?[['Murs montés en usine : les poteaux, le poids et parfois les joints des sections changent. Leurs étiquettes et leurs fiches sont à réimprimer.','']]:[])];

// Le contenu du panneau. `C.plan` : l'entraxe du plan ; `C.cols` : une colonne par entraxe, avec ses nombres, sa commande et ce que le Code en dit ; `dire` met un
// texte en page. `C.fige` : le plan a une faute, rien ne s'y change d'ici.
function rendre(C,dire){
 const K=C.cols,P=K.find(c=>c.E===C.plan),autres=K.filter(c=>c!==P),ref=a=>a?` <small>${dire(a)}</small>`:'',
  rang=(nom,note,f)=>`<tr><th scope="row">${dire(nom)}${note?`<small>${dire(note)}</small>`:''}</th>${K.map(c=>`<td>${f(c)}</td>`).join('')}</tr>`,
  bilan=c=>c.verdict.etat==='non'?'non permis.':c.verdict.etat==='calcul'?'à faire calculer.':`${ecart(P,c)}. Le Code le permet à chaque niveau.`,
  // Un mur trop haut pour le tableau l'est à tous les entraxes : il se dit une fois.
  points=[...K.filter(c=>c.verdict.etat==='non').flatMap(c=>c.verdict.raisons.map(t=>`<li class="faux"><b>${dire(`Aux ${c.E} po${c===P?', au plan':''}.`)}</b> ${dire(t)}${ref(TABLEAU)}</li>`)),...new Set(K.filter(c=>c.verdict.etat==='calcul').flatMap(c=>c.verdict.raisons.map(t=>`<li>${dire(t)}${ref(TABLEAU)}</li>`)))],
  A=C.formules?[]:articles(K.map(c=>c.groupes)),notes=K.some(c=>c.E>=24&&c.verdict.etat!=='non')?avis(C):[];
 return autres.map(c=>`<p class="gain${c.verdict.etat==='non'?' faux':''}"><b>${dire(`Aux ${c.E} po :`)}</b> ${dire(bilan(c))}${c.verdict.etat==='oui'?ref(TABLEAU):''}</p>`).join('')
  +(points.length?`<ul>${points.join('')}</ul>`:'')
  +`<table class="chiffres"><thead><tr><th>Entraxe</th>${K.map(c=>`<th scope="col">${c.E}\u00a0po${c===P?'<small>au plan</small>':''}</th>`).join('')}</tr></thead><tbody>`
  +rang('Poteaux','',c=>nf(c.poteaux))+rang('Petits poteaux','',c=>nf(c.petits))+rang('Bois des murs','en PMP, sans la perte',c=>nf(c.pmp))
  +rang('Selon le Code','',c=>c.verdict.etat==='oui'?'permis':`<b class="${c.verdict.etat==='non'?'non':'confirmer'}">${c.verdict.etat==='non'?'non permis':'à calculer'}</b>`)
  +(C.logement?rang('Isolant continu, au moins','en plus des nattes ; 9.36.2.5. 16) (Québec)',c=>`R-${nf(isolant(c.E)*5.678)}<small>RSI\u00a0${nf(isolant(c.E),2)}</small>`):'')
  +(A.length?`<tr class="groupe"><th scope="colgroup" colspan="${K.length+1}">${dire('À commander')}<small>${dire(`perte de ${C.perte} % comprise ; le reste de la commande ne change pas`)}</small></th></tr>`+A.map(a=>`<tr><th scope="row">${dire(a.nom)}</th>${a.total.map(t=>`<td>${dire(t)}</td>`).join('')}</tr>`).join(''):'')
  +'</tbody></table>'
  +(C.formules?`<p class="note">${dire('Vos formules de métré comptent les poteaux au pied de mur : leur liste ne change pas avec l’entraxe.')}</p>`:'')
  +(notes.length?`<ul class="savoir">${notes.map(([t,a])=>`<li>${dire(t)}${ref(a)}</li>`).join('')}</ul>`:'')
  +(C.fige?'':autres.filter(c=>c.verdict.etat==='oui').map(c=>`<button class="bouton" data-garde="${c.E}">${dire(`Garder les ${c.E} po`)}</button>`).join(' '))}

const api={TABLEAU,entraxes,juger,ecart,articles,isolant,avis,rendre};
if(typeof module!=='undefined')module.exports=api;else racine.Comparer=api;
})(typeof self!=='undefined'?self:this);
