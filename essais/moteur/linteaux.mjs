// Les linteaux des murs porteurs : posés à l'ouverture, ou collés sous la sablière avec une pièce à plat qui ferme l'ouverture.
// Des maisons au hasard, d'un à trois étages, sont bâties des deux façons et comparées pièce par pièce.   node essais/moteur/linteaux.mjs [nombre] [première]
import {M,OPT,ESC,maison,baiesDe,finition} from "./etages.mjs";import {recouvrements} from "./hauteurs.mjs";
const N=+(process.argv[2]||120),DE=+(process.argv[3]||0),EP=1.5,L10=9.25;let fautes=0;const dit=(nom,ok,plus='')=>{if(!ok)fautes++;console.log((ok?'bon    ':'RATÉ   ')+nom+(plus?'  '+plus:''))};
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const HAUT=[786432,1,0,0,0],BAS=[786432,0,0,0,0],cle=q=>[q.genre,q.nominal,q.mur,q.etape,...q.bas,...q.haut].map(v=>typeof v==='number'?Math.round(v*1000)/1000:v).join();
// Ce qui change de place quand un linteau monte, et rien d'autre.
const BOUGE=new Set(['Huisserie','PetitPoteau','Linteau','Chevetre']);
const compte=L=>{const m=new Map();for(const q of L)m.set(cle(q),(m.get(cle(q))||0)+1);return m},pareils=(A,B)=>{const a=compte(A),b=compte(B);return a.size===b.size&&[...a].every(([k,n])=>b.get(k)===n)};
const c_={maisons:0,porteuses:0,hauts:0,serres:0,cloisons:0,penches:0,propres:0,ancres:0},rate=[];
const raconter=(k,quoi,plus='')=>{if(rate.length<12)rate.push(`maison ${k} : ${quoi} ${plus}`);fautes++};
for(let k=DE;k<DE+N;k++){const H=hasard(k*7919+3),L=264+24*H(13),l=240+24*H(7),el=H(3)===0,contour=el?[0,0,L,0,L,l/2,L/2,l/2,L/2,l,0,l]:[0,0,L,0,L,l,0,l];
 const etages=1+H(3),P=[92.625,104.625,116.625,140.25],h=[0,1,2].map(()=>P[H(4)]),sorte=etages>1?1+H(2):H(3),ss=H(2)&&sorte?1:0,entraxe=[12,16,24][H(3)],options=OPT({niveaux:etages,sorte,etages:1,ss,s0:0,poteau:h[0],p1:h[1],p2:h[2],entraxe,hors:24,pente:.25+H(5)/12,portee:288});
 const nu=options.slice(0,28),m0=maison({contour,options:nu}),mi=el?l/4:l/2;
 // Un mur porteur et une cloison par étage, avec une porte chacun ; les ouvertures proposées, leur tête baissée ou haussée au hasard.
 const cloisons=[],baies=[],cotes=contour.length/2,large=el?L/2:L;for(let n=0;n<etages;n++){cloisons.push(5.5,mi,large-5.5,mi,5.5,1,n,60,5.5,60,mi-2.75,3.5,0,n);
  baies.push(256*n+cotes+2*n,large/2,large/2+32+12*H(6),0,70+H(40)*.5,256*n+cotes+2*n+1,40,72,0,82.5)}
 for(let n=0;n<etages;n++){const B=baiesDe(contour,m0.pignons,nu,n);for(let i=0;i<B.length;i+=5){const bas=B[i+3],place=h[n]+EP-L10,q=H(5),tete=q===0?0:q===1?place:q===2?place-.5-H(3)*.5:Math.max(bas+18,Math.min(place,60+H(60)));baies.push(B[i],B[i+1],B[i+2],bas,tete)}}
 const A={contour,pignons:m0.pignons,baies,cloisons,options:nu},sans=maison(A),zero=maison({...A,options:[...nu,...BAS]});
 if(!pareils(sans.P,zero.P)||sans.n!==zero.n)raconter(k,'un enregistrement nul change quelque chose');
 const haut=maison({...A,options:[...nu,...HAUT]});c_.maisons++;
 const fixes=P=>P.filter(q=>!BOUGE.has(q.genre));if(!pareils(fixes(sans.P),fixes(haut.P)))raconter(k,'autre chose que les linteaux et leurs poteaux a bougé');
 const murs=new Set(baies.filter((_,i)=>i%5===0));
 for(let i=0;i<baies.length;i+=5){const[no,a,b,bas,t]=baies.slice(i,i+5),n=Math.floor(no/256),sous=h[n]+EP,base=Math.min(...haut.P.filter(q=>q.mur===no&&q.genre==='Lisse').map(q=>q.z0)),du=P=>P.filter(q=>q.mur===no&&q.genre!=='PanneauMur'&&q.s1>a+.01&&q.s0<b-.01),
   lin=P=>du(P).filter(q=>(q.genre==='Linteau'||q.genre==='Chevetre')&&q.z1-q.z0>5),S=lin(sans.P),T=lin(haut.P);if(!S.length){continue}c_.porteuses++;
  if(S.length!==T.length||S.some((q,j)=>Math.abs(q.longueur-T[j].longueur)>.01)){raconter(k,'un linteau a changé de longueur ou de nombre',no);continue}
  const tete=S[0].z0,monte=sous-L10-tete>EP-.01,pied=monte?sous-L10:tete;if(!monte){c_.serres++;if(!pareils(du(sans.P),du(haut.P)))raconter(k,'sans place sous lui, le linteau devait rester',`mur ${no}, tête ${tete}`);continue}c_.hauts++;
  if(T.some(q=>Math.abs(q.z0-pied)>.01||Math.abs(q.z1-sous)>.01))raconter(k,'un linteau ne touche pas la sablière',`mur ${no}, ${T[0].z0} à ${T[0].z1}, sablière à ${sous}`);
  const plat=du(haut.P).filter(q=>q.genre==='Linteau'&&q.z1-q.z0<5);if(plat.length!==1||Math.abs(plat[0].z0-tete)>.01||Math.abs(plat[0].z1-tete-EP)>.01||Math.abs(plat[0].longueur-(b-a))>.01)raconter(k,'la pièce à plat ne ferme pas l’ouverture',`mur ${no}, ${plat.map(q=>[q.s0,q.s1,q.z0,q.z1].join(' ')).join(' | ')}`);
  const H_=P=>P.filter(q=>q.mur===no&&q.genre==='Huisserie'&&(Math.abs(q.s1-a)<4.6&&q.s1<a+.01||Math.abs(q.s0-b)<4.6&&q.s0>b-.01));if(H_(sans.P).length!==H_(haut.P).length||H_(haut.P).some(q=>Math.abs(q.z1-pied)>.01))raconter(k,'une huisserie ne porte pas le linteau',`mur ${no}`);
  const petits=du(haut.P).filter(q=>q.genre==='PetitPoteau'&&q.z0>tete-.01).sort((p,q)=>p.s0-q.s0);if(petits.some(q=>Math.abs(q.z0-tete-EP)>.01||Math.abs(q.z1-pied)>.01))raconter(k,'un petit poteau ne va pas de la pièce à plat au linteau',`mur ${no}`);
  if(pied-tete-EP>EP+.01){const X=[a,...petits.map(q=>(q.s0+q.s1)/2),b];if(petits.length<2||X.some((x,j)=>j&&x-X[j-1]>entraxe+EP))raconter(k,'petits poteaux trop espacés',`mur ${no}, ${X.map(x=>x.toFixed(1)).join(' ')}`)}
  if(haut.P.some(q=>q.mur===no&&!['PanneauMur','Lisse','Blocage'].includes(q.genre)&&q.s1>a+.01&&q.s0<b-.01&&q.z1>bas+.01&&q.z0<tete-.01&&q.z0>base-.01&&q.z1<sous+4))raconter(k,'une pièce traverse l’ouverture',`mur ${no}`)}
 const c0=recouvrements(sans.P).length,c1=recouvrements(haut.P);if(c1.length>c0)raconter(k,`${c1.length-c0} pièces de plus se traversent`,c1.slice(-2).map(t=>t.paire.map(q=>q.genre+' '+q.mur).join(' × ')).join(' | '));
 // La maison finie, sur l'image, ne change pas : mêmes cadres, mêmes moulures, même gypse.
 const sortes=baies.filter((_,i)=>i%5===3).map(v=>v>0?1:2),F1=finition({...A,sortes},(maison(A),sans.n)),F2=finition({...A,sortes,options:[...nu,...HAUT]},(maison({...A,options:[...nu,...HAUT]}),haut.n));if(!F1.length||!pareils(F1,F2))raconter(k,'la maison finie change',`${F1.length} et ${F2.length} pièces`)}
rate.forEach(r=>console.log('RATÉ   '+r));
dit('assez de cas vraiment essayés',c_.hauts>N&&c_.serres>N/4,`${c_.maisons} maisons, ${c_.porteuses} ouvertures : ${c_.hauts} linteaux montés, ${c_.serres} restés faute de place`);
// Une cloison qui ne porte rien garde ses deux pièces à plat à l'ouverture ; un mur porteur intérieur fait comme ceux du contour.
{const contour=[0,0,480,0,480,336,0,336],o=OPT({poteau:104.625}).slice(0,28),pig=maison({contour,options:o}).pignons;
 for(const[nom,p]of[['porteur',1],['simple',0]]){const A={contour,pignons:pig,cloisons:[5.5,168,474.5,168,p?5.5:3.5,p,0],options:o},no=4,baies=[no,120,152,0,82.5,no,240,300,0,82.5],f=q=>maison({...A,baies,options:[...o,...q]}).P.filter(q=>q.mur===no),S=f([]),T=f(HAUT),h=L=>L.filter(q=>q.genre==='Linteau'),grands=h(T).filter(q=>q.z1-q.z0>5);
  if(p)dit('dans un mur porteur intérieur, le linteau touche la sablière',grands.length===4&&grands.every(q=>Math.abs(q.z1-106.125)<.01)&&h(T).length===6,`${grands.length} sur ${h(T).length}`);else dit('dans une simple cloison, rien ne bouge',h(S).length===4&&pareils(S,T),`${h(S).length} pièces à plat`)}}
// Un mur à sa propre hauteur : de niveau, le linteau se colle sous sa sablière à lui ; en pente, il reste à l'ouverture.
{const contour=[0,0,480,0,480,336,0,336],o=OPT({poteau:92.625}).slice(0,28),pig=maison({contour,options:o}).pignons,baies=[1,120,160,24,80,1,220,256,0,82.5];
 for(const[nom,h]of[['de niveau, 12 pi',[1,144,144,0,0]],['en pente, de 9 à 14 pi',[1,108,168,0,0]],['en pointe',[1,108,108,168,150]]]){const f=q=>maison({contour,pignons:pig,baies,options:[...o,...h,...q]}).P.filter(q=>q.mur===1),S=f([]),T=f(HAUT),G=T.filter(q=>q.genre==='Linteau'&&q.z1-q.z0>5),plaque=Math.min(...T.filter(q=>q.genre==='Sabliere').map(q=>q.z0));
  if(h[1]===h[2]&&!h[3])dit(`mur ${nom} : collé sous sa propre sablière`,G.length===4&&G.every(q=>Math.abs(q.z1-plaque)<.01)&&plaque>130,`${G.map(q=>q.z1).join(' ')} sous ${plaque}`);else dit(`mur ${nom} : les linteaux restent à l'ouverture`,G.length===4&&pareils(S,T),`${G.length} linteaux`)}}
// Au-dessus d'une grande porte de garage, la pièce à plat est plus longue qu'une planche : deux morceaux, joints au centre d'un petit poteau.
{const contour=[0,0,480,0,480,336,0,336],o=OPT({poteau:116.625}).slice(0,28),pig=maison({contour,options:o}).pignons;let vus=0;
 for(const[a,b]of[[60,255],[61.3,256.3],[40,280],[100,291.5]])for(const e of[12,16,24]){const q=[...o];q[OPT({entraxe:-7}).indexOf(-7)]=e;const T=maison({contour,pignons:pig,baies:[0,a,b,0,84.5],options:[...q,...HAUT]}).P.filter(q=>q.mur===0),plat=T.filter(q=>q.genre==='Linteau'&&q.z1-q.z0<5).sort((p,q)=>p.s0-q.s0),petits=T.filter(q=>q.genre==='PetitPoteau'&&q.z0>84&&q.z0<88).map(q=>(q.s0+q.s1)/2),deux=b-a>192;vus+=deux;
  const ok=plat.length===(deux?2:1)&&Math.abs(plat[0].s0-a)<.01&&Math.abs(plat.at(-1).s1-b)<.01&&plat.every(q=>q.longueur<192.01)&&(!deux||Math.abs(plat[0].s1-plat[1].s0)<.01&&petits.some(x=>Math.abs(x-plat[0].s1)<.01));if(!ok)dit(`porte de ${b-a} po aux ${e} po : la pièce à plat`,false,plat.map(q=>`${q.s0} à ${q.s1}`).join(' | ')+' ; poteaux '+petits.join(' '))}
 dit('au-delà de 16 pi, la pièce à plat se joint au centre d’un petit poteau',vus===9,`${vus} portes`)}
console.log(fautes?`${fautes} faute(s)`:'tout est bon');process.exitCode=fautes?1:0;
