// Les unités de vente : ce que contient un paquet, un rouleau ou une feuille chez le fournisseur de l'entrepreneur. La page ne suppose aucun produit : sans réponse,
// la commande reste en pieds. Des fonctions pures, et les réponses gardées sur l'appareil ; elles ne suivent pas le plan, puisque le fournisseur n'est pas à la maison.
(function(racine){
'use strict';
const CLE='charpente-unites',nf=(v,d=0)=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d,minimumFractionDigits:0}).format(v);
// Le mot au pluriel, et s'il est féminin.
const MOTS={paquet:['paquets'],rouleau:['rouleaux'],morceau:['morceaux'],feuille:['feuilles',1],ballot:['ballots'],boîte:['boîtes',1]};
// Les produits, dans l'ordre de la commande : leur nom quand plusieurs lignes se réunissent, la mesure d'une unité, le mot proposé, et ce que la question précise.
const FIXES={pareair:['Pare-air','pi²','rouleau'],parevapeur:['Pare-vapeur','pi²','rouleau'],gypse:['Gypse','pi²','feuille'],fourrure:['Fourrures 1 × 3 des plafonds','pi','morceau'],soffite:['Soffite','pi²','morceau'],bardeau:['Bardeaux','pi²','paquet','surface de toit'],depart:['Bande de départ','pi','paquet'],couche:['Membrane sous les bardeaux','pi²','rouleau'],faite:['Faîtière et arêtiers en bardeaux','pi','paquet'],noue:['Membrane de noue','pi','rouleau'],larmier:['Larmier, égouts et rives','pi','morceau'],fascia:['Fascia, égouts et rives','pi','morceau']},
 ORDRE=['pareair','natte6','natte4',...Object.keys(FIXES).slice(1)],rang=c=>ORDRE.indexOf(c.replace(/-.*/,''));
// Les nattes ont la largeur de l'entraxe : un format donné aux 16 po ne vaut plus aux 24, et la question se repose.
function produit(code){
 const m=/^natte([46])-(12|16|24)$/.exec(code);if(m)return{code,nom:`Nattes des murs en 2 × ${m[1]}`,mesure:'pi²',mot:'paquet',note:`poteaux aux ${m[2]} po ; surface de mur, poteaux compris`};
 const p=Object.hasOwn(FIXES,code)&&FIXES[code];return p?{code,nom:p[0],mesure:p[1],mot:p[2],note:p[3]||''}:null}
// Les formats que donnent les formules de métré, dans les mêmes mesures : le mot, puis ce que contient une unité. Deux grandeurs selon le mur : c'est à lui de choisir.
const FORMULES={bardeau:['paquet',33],faite:['paquet',36.5],noue:['rouleau',65],larmier:['morceau',10],soffite:['morceau',15.22],pareair:['rouleau',1000],parevapeur:['rouleau',1500,2000],gypse:['feuille',48,54],fourrure:['morceau',16]};

// Un nombre tapé, avec sa virgule : null pour une case vide, NaN pour ce qui ne se peut pas.
function lireNombre(t){const s=String(t??'').replace(/[\s\u00a0\u202f]/g,'').replace(',','.').replace(/pi[²2]?$/i,'');if(!s)return null;const v=/^(\d+\.?\d*|\.\d+)$/.test(s)?Math.round(parseFloat(s)*100)/100:NaN;return v>=.1&&v<=20000?v:NaN}
// Ce que l'appareil a gardé, remis dans les bornes : les produits connus, avec un contenu qui se peut.
function assainir(F){const r={};if(F&&typeof F==='object')for(const[c,f]of Object.entries(F)){const p=produit(c),v=typeof f?.c==='number'?lireNombre(f.c):NaN;if(p&&v>0)r[c]={u:Object.hasOwn(MOTS,f.u)?f.u:p.mot,c:v}}return r}
const lire=s=>{try{return assainir(JSON.parse((s||racine.localStorage).getItem(CLE)))}catch{return{}}},ecrire=(F,s)=>{try{(s||racine.localStorage).setItem(CLE,JSON.stringify(F));return true}catch{return false}};

// Un nombre comme on l'écrit : 33, 36,5, 15,22.
const nombre=v=>nf(v,2);
// Combien d'unités entières pour une quantité nette : la perte une seule fois, et l'arrondi à la toute fin.
const emballer=(net,perte,contenu)=>Math.ceil(net*(1+perte/100)/contenu-1e-6);
const compte=(n,u)=>`${nf(n)} ${n>1?MOTS[u][0]:u}`,dit=(u,c,p)=>`${u} de ${[].concat(c).map(nombre).join(' ou ')} ${p.mesure}`;
// D'où vient chaque part d'un produit, sans redire son nom : « murs intérieurs », « plafonds ».
const part=nom=>nom.replace(/^(Gypse|Pare-vapeur|Isolant|Soffite|Fourrures 1 × 3 sous le gypse)\b,?\s*(des |du |de la |de )?/,'').replace(/, .*$/,'')||'corniches';
// Ce que la commande laisse à confirmer tant qu'elle compte une surface : un format le comprend, et la ligne ne le dit plus.
const RESTE='recouvrements à confirmer',clair=t=>t?.split(' ; ').filter(x=>x!==RESTE).join(' ; ')||'',vague=o=>o.doute&&!o.note?.split(' ; ').includes(RESTE);
// Les lignes d'un même produit, réunies dès que son format est connu, et arrondies une seule fois. « Net » et la quantité avec la perte restent en pieds ; `vendu` dit le reste.
function reunir(L,F){
 const vus=new Set();return L.flatMap(l=>{const f=l.vente&&l.n!=null&&Object.hasOwn(F,l.vente)?F[l.vente]:null;if(!f)return[l];if(vus.has(l.vente))return[];vus.add(l.vente);
  const p=produit(l.vente),G=L.filter(o=>o.vente===l.vente&&o.n!=null),n=G.reduce((s,o)=>s+o.n,0),q=emballer(n,l.p,f.c),seul=G.length<2,contenu=dit(f.u,f.c,p),paquet=contenu+(l.p?`, perte de ${nf(l.p)} % comprise`:'');
  return[{...l,nom:seul?l.nom:p.nom,n,t:Math.ceil(n*(1+l.p/100)-1e-6),net:`${nf(n)} ${l.u}`,total:compte(q,f.u),doute:G.some(vague)?1:0,vendu:{n:q,contenu},
   note:(seul?[clair(l.note),paquet]:[paquet,G.map(o=>`${part(o.nom)} ${o.net}`).join(' + '),...G.map(o=>clair(o.note)&&part(o.nom)+' : '+clair(o.note))]).filter(Boolean).join(' ; ')}]})}
// Les produits d'une commande, dans l'ordre.
const produits=groupes=>[...new Set(groupes.flatMap(g=>g.lignes).filter(l=>l.vente&&l.n!=null).map(l=>l.vente))].map(produit).filter(Boolean).sort((a,b)=>rang(a.code)-rang(b.code)||(a.code<b.code?-1:1));
// Ce que les formules de métré donnent pour ces produits : en clair, et ce qui s'en reprend sans choix à faire, dans les cases encore vides.
const proposer=(P,F)=>Object.fromEntries(P.filter(p=>FORMULES[p.code]?.length===2&&!Object.hasOwn(F,p.code)).map(p=>[p.code,{u:FORMULES[p.code][0],c:FORMULES[p.code][1]}])),
 // Deux grandeurs dans les formules : la page les dit, et ne choisit pas à sa place.
 aChoisir=(P,F)=>P.filter(p=>FORMULES[p.code]?.length>2&&!Object.hasOwn(F,p.code)).map(p=>p.nom.toLowerCase()),
 ditFormules=P=>P.filter(p=>FORMULES[p.code]).map(p=>{const[u,...c]=FORMULES[p.code];return`${p.nom.split(/,| 1 ×| en bardeaux/)[0].toLowerCase()}, ${dit(u,c,p)}`}).join(' ; ');
// Une rangée par produit : « Bardeaux, paquet de 33 pi² », puis ce que la commande en tire. Rien de ce que l'entrepreneur a tapé n'entre dans ce texte sans être un nombre.
const rangee=(p,f)=>`<div class="vente" data-vente="${p.code}"><b>${p.nom}${p.note?`<small>${p.note}</small>`:''}</b><output></output><span class="dose"><select aria-label="${p.nom}, vendu en">${Object.keys(MOTS).map(m=>`<option${m===(f?.u||p.mot)?' selected':''}>${m}</option>`).join('')}</select> de <input type="text" inputmode="decimal" autocomplete="off" maxlength="8" value="${f?nombre(f.c):''}" aria-label="${p.nom} : ce que couvre l’unité, chevauchements compris, en ${p.mesure==='pi'?'pieds':'pieds carrés'}"> <i>${p.mesure}</i></span><small class="refus" role="alert"></small></div>`;

// ── L'avant-toit ── La bande à protéger sous des bardeaux, mesurée selon la pente, en pouces (9.26.5.1.) : 900 mm au moins depuis le bord, et jusqu'à 300 mm passé la
// face intérieure du mur. Rien quand le Code ne l'exige pas : pente de 8/12 ou plus, bardeaux posés pour faible pente, ou plus de 900 mm du bord à cette face. Aucune
// municipalité du Québec n'a 3 500 degrés-jours ou moins. `debord` : du bord du toit à la face extérieure du mur, à l'horizontale ; `mur` : l'épaisseur du mur fini.
function avantToit({pente,debord,mur}){const s=Math.hypot(1,pente/12),mm=v=>v/25.4;return pente<4||pente>=8||(debord+mur)*s>mm(900)?0:Math.max(mm(900),(debord+mur+mm(300))*s)}

const api={CLE,MOTS,FORMULES,RESTE,produit,nombre,lireNombre,assainir,lire,ecrire,emballer,compte,dit,reunir,produits,proposer,aChoisir,ditFormules,rangee,avantToit};
if(typeof module!=='undefined')module.exports=api;else racine.Unites=api;
})(typeof self!=='undefined'?self:this);
