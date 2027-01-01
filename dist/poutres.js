// Les poutres sur colonnes : leurs plis, leurs colonnes et les mots pour les dire. Des nombres et du texte seulement, en pouces.
(function(racine){
'use strict';
// Le bois scié, puis le bois d'ingénierie : épaisseur d'un pli, nombres de plis et hauteurs offerts, avec leur nom.
const BOIS=[{nom:'Bois',pli:1.5,plis:[3,4,5],h:[[7.25,'2 × 8'],[9.25,'2 × 10'],[11.25,'2 × 12']]},{nom:'LVL',pli:1.75,plis:[2,3,4],h:[[9.5,'9 1/2'],[11.875,'11 7/8'],[14,'14'],[16,'16'],[18,'18']]}];
const NOMBRES=['','un','deux','trois','quatre','cinq'];
// Une poutre : `m` matériau, `n` plis, `h` hauteur, `o` écart permis entre deux colonnes, `c` sorte de colonne ; `e`, sa largeur, en découle. Ce qu'un
// plan en dit se remet dans les bornes, et ce qui manque prend la valeur d'usage.
function lire(p){const m=p?.m===1?1:0,B=BOIS[m],o=+p?.o,n=B.plis.includes(p?.n)?p.n:m?2:3;
  return{m,n,h:B.h.some(([h])=>h===p?.h)?p.h:m?11.875:9.25,o:o>=24&&o<=360?o:96,c:[0,1,2].includes(p?.c)?p.c:0,e:n*B.pli}}
const hauteur=p=>BOIS[p.m].h.find(([h])=>h===p.h)[1];
// « trois 2 × 10 », « deux LVL de 1 3/4 × 11 7/8 po ».
const dire=p=>`${NOMBRES[p.n]} ${p.m?`LVL de 1 3/4 × ${hauteur(p)} po`:hauteur(p)}`;
// De quoi est faite une colonne ; `n` : ses plis, quand elle est de 2 × 6 cloués. Un poteau de bois n'est jamais plus étroit que sa poutre (9.17.4.1. 1)).
const colonne=(p,n=4)=>['acier de 3 po',`bois ${p.e>5.5?'6 × 8':'6 × 6'}`,`${NOMBRES[n]||n} 2 × 6 cloués`][p.c];
// Les colonnes d'une poutre, d'après ses pièces vues de face : l'axe `s` de chacune, du bout gauche, sa hauteur `h` et le nombre `n` de ses plis.
function colonnes(pieces){const r=[];
  for(const[s,h]of pieces.filter(q=>q[0]===29||q[0]===2).map(q=>[(q[1]+q[2])/2,q[4]-q[3]]).sort((a,b)=>a[0]-b[0])){const d=r.at(-1);if(d&&s-d.s<3){d.n++;d.h=Math.max(d.h,h)}else r.push({s,h,n:1})}
  return r}
// D'où à où va la poutre, appuis compris. Elle dépasse de l'espace libre `L` là où un bout entre dans un mur.
const etendue=(pieces,L)=>{const q=pieces.find(q=>q[0]===21);return q?[q[1],q[2]]:[0,L]};
// Les longueurs à acheter pour `n` plis sur `L` pouces : d'une colonne à l'autre, chaque pli se coupe au-dessus d'un appui, en longueurs paires jusqu'à 16 pi.
function longueurs(L,appuis,n,max=192){
  const A=[0,...appuis.filter(s=>s>6&&s<L-6),L],r=new Map(),poser=l=>{const c=Math.max(96,Math.ceil(l/24-.01)*24);r.set(c,(r.get(c)||0)+1)};let court=true;
  for(let k=0;k<n;k++){let i=0;
    // Un pli sur deux commence par une portée seule : deux joints voisins ne tombent jamais au même appui quand la poutre a trois portées ou plus.
    while(i<A.length-1){let j=i+1;if(!(i===0&&k%2))while(j<A.length-1&&A[j+1]-A[i]<=max)j++;if(A[j]-A[i]>max)court=false;poser(A[j]-A[i]);i=j}}
  return{pieces:[...r].sort((a,b)=>a[0]-b[0]),court}}
const api={BOIS,lire,hauteur,dire,colonne,colonnes,etendue,longueurs};
if(typeof module!=='undefined')module.exports=api;else racine.Poutres=api;
})(typeof window!=='undefined'?window:globalThis);
