// Les chevrons d'un toit sans ferme : aux 24 ou aux 16 po, et en 2 × 8 ou en 2 × 10 contre un mur existant ou contre celui d'un étage.
// Des appentis au hasard, d'un seul pan, en croupe ou en coin, des toits bas autour d'un étage et des toits d'un seul versant sont bâtis de chaque
// façon : l'entraxe tient, les sections suivent, les panneaux gardent leur aire, et aucune pièce n'en traverse une autre.
// node essais/moteur/chevrons.mjs [nombre] [première]
import {OPT,maison,conflits,reunir} from "./etages.mjs";import {ADMIS,rect,enveloppeDe} from "./niveaux.mjs";
const N=+(process.argv[2]||120),DE=+(process.argv[3]||0);let fautes=0;const c_={maisons:0,chevrons:0,appentis:0,croupes:0,bas:0,seuls:0,larges:0};
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const dire=(k,quoi,plus='')=>{if(fautes++<12)console.log(`maison ${k} : ${quoi} ${plus}`)},cle=q=>[q.genre,q.nominal,q.etape,...q.bas,...q.haut].map(v=>typeof v==='number'?Math.round(v*1000)/1000:v).join(),meme=(A,B)=>A.length===B.length&&A.every((q,i)=>cle(q)===cle(B[i]));
for(let k=DE;k<DE+N;k++){const H=hasard(k*6007+11),a=24*(8+H(12)),b=12*(8+H(11)),genre=H(4),pente=[2,3,4,6,8][H(5)]/12,o={pente,sorte:0,entraxe:[16,24][H(2)],egout:[0,12,16,24][H(4)],rive:[0,12,16][H(3)],mur:H(3)?0:3.5};
 let contour,pignons,plus={},existants=[];
 if(genre===0){contour=rect(0,0,a,b);pignons=[0,1,2,1];c_.appentis++}
 else if(genre===1){contour=rect(0,0,a,b);pignons=[[0,0,2,0],[0,0,2,1],[0,0,2,2]][H(3)];c_.croupes++}
 // Un toit bas qui monterait jusqu'à l'avant-toit de l'étage n'est pas une maison qu'on dessine : sa pente reste assez douce.
 else if(genre===2){o.basse=o.pente;while(o.basse*b>72)o.basse-=1/12;contour=rect(0,0,a,b+24*(9+H(5)));const haut=rect(H(2)?b:0,b,a,contour[5]);if(haut[2]-haut[0]<192)haut[0]=haut[6]=0;const r=reunir([contour,haut]);contour=r.contour;plus={niveaux:2,sorte:2,cotes:r.cotes};c_.bas++}
 else{contour=rect(0,0,a,b);pignons=[0,1,3,1];c_.seuls++}
 const batir=l=>maison({contour,pignons,existants,options:[...OPT({...o,...plus}),...l]}),A=batir([]),B=batir([851968,24,8,0,0]),V=[[24,8],[16,8],[16,10]].map(([e,c])=>({e,c,P:batir([851968,e,c,0,0]).P}));c_.maisons++;
 if(!meme(A.P,B.P)){dire(k,'les réglages d’office changent une pièce');continue}
 const E=enveloppeDe(contour,A.pignons,[],OPT({...o,...plus})),bas=q=>q.genre==='Chevron',n0=A.P.filter(bas).length;if(!n0)continue;c_.chevrons+=n0;
 // Une ferme de l'étage au ras d'un toit bas en coin l'effleure déjà, chevrons d'office : on ne compte que ce qui s'ajoute.
 const heurts=P=>conflits(P,P,4,.04).filter(([,p])=>!ADMIS.has(p.paire.map(q=>q.genre).sort().join(' '))),avant=heurts(A.P).length;
 const mixte=A.P.some(q=>q.genre==='Ferme')&&genre!==2;
 for(const{e,c,P}of V){const C=P.filter(bas),nom=genre===3?10:mixte?8:c,dit=`${genre} ${a/12} × ${b/12}, 2 × ${c} aux ${e}`;
  if(P.some(q=>[...q.bas,...q.haut,q.longueur].some(v=>!isFinite(v)))){dire(k,'pièce sans dimensions',dit);break}
  if(C.some(q=>q.nominal!==nom)){dire(k,'section',dit+' : '+[...new Set(C.map(q=>q.nominal))].join());break}
  if(nom===10&&genre!==3)c_.larges+=C.length;
  const L=P.filter(q=>['Faitiere','Aretier','Noue'].includes(q.genre)&&q.etape===A.P.find(bas).etape);if(genre!==3&&L.some(q=>q.nominal>(nom===10?12:10)||q.nominal<8)){dire(k,'ce qui les reçoit',dit+' : '+[...new Set(L.map(q=>q.genre+' '+q.nominal))].join());break}
  // L'écart entre deux chevrons voisins, sur un toit d'un seul pan.
  if((genre===0||genre===3)&&!mixte){const x=[...new Set(C.map(q=>Math.round((q.bas[0]+q.haut[0])*50)/100))].sort((p,q)=>p-q);if(x.some((v,i)=>i&&v-x[i-1]>e+.3)||x[0]>e+.8||a-x.at(-1)>e+.8){dire(k,'entraxe',dit+' : '+x.slice(0,6).join(' '));break}}
  const f=heurts(P);if(f.length>avant){dire(k,'pièces l’une dans l’autre',dit+' : '+f.slice(0,2).map(([t,p])=>t+' @'+p.join()).join(' | '));break}
  const aire=P.reduce((s,q)=>s+(q.genre==='PanneauToit'?q.surface:0),0)/144,voulue=E.toits.reduce((s,t)=>s+t[1],0);if(Math.abs(aire-voulue)>.02*voulue){dire(k,'panneaux',dit+` : ${aire.toFixed(1)} au lieu de ${voulue.toFixed(1)}`);break}}}
console.log(`maisons ${c_.maisons} (appentis ${c_.appentis}, croupes ${c_.croupes}, toits bas ${c_.bas}, un seul versant ${c_.seuls}), chevrons ${c_.chevrons}, dont ${c_.larges} posés en 2 × 10 contre un mur ; fautes ${fautes}`);process.exit(fautes?1:0);
