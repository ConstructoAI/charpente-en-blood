// Ce qu'un plan de plancher dit en plus de ses poutrelles : la bande de leurs ouvertures pour les conduits, ce qui les porte, et leurs portées
// d'un appui à l'autre. Tout est en pouces ; une place `s` se mesure le long des poutrelles, une place `q` en travers.
(function(racine){
'use strict';
const Coupe=typeof module!=='undefined'?require('./coupe.js'):racine.Coupe,D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
const commun=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);

// Les ouvertures alignées d'une poutrelle à sa voisine forment une bande. Une trémie, un vide, ou une poutrelle sans ouverture à cet endroit,
// l'interrompt. `rangs` : [place en travers, départ, arrivée, milieu de l'ouverture ou null].
function bandes(rangs,ep){
 const r=[];for(const s of new Set(rangs.flatMap(q=>q[3]==null?[]:[q[3]]))){let b=null;
  for(const[q,,,o]of rangs.filter(([,a,b])=>a<s&&b>s).sort((a,b)=>a[0]-b[0]))if(o!==s)b=null;else if(b&&q-b.q1<ep+1){b.q1=q;b.n++}else r.push(b={s,q0:q,q1:q,n:1})}
 return r.sort((a,b)=>b.n-a.n)}
// Ce que l'on écrit au fabricant. L'ouverture va d'une membrure à l'autre, en 2 × 4 à plat : la profondeur, moins 3 po.
const phrase=(large,prof)=>`Ouverture centrale pour les conduits (« chase ») : ${D.pouces(large)} de large et ${D.pouces(prof-3)} de haut, alignée d’une poutrelle à l’autre. À indiquer au fabricant, qui en confirme la grandeur et la place.`;

// La place d'un mot dans une des bandes, sans rien couvrir de `pris` : au plus près du milieu, dans la plus longue. `B` : des rectangles
// [x0, y0, x1, y1] ; `mots` : [texte, longueur, hauteur], du plus long au plus court. Rien si aucun ne tient.
function mot(B,mots,pris){
 for(const[t,w,h]of mots){let m=null;for(const b of B){const v=b[3]-b[1]>b[2]-b[0],l=v?b[3]-b[1]:b[2]-b[0],cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,j=(l-w)/2-2;
   for(let d=0;d<=j;d+=3)for(const e of d?[d,-d]:[0]){const x=v?cx:cx+e,y=v?cy+e:cy,[a,c]=v?[h/2,w/2]:[w/2,h/2],q=[x-a,y-c,x+a,y+c],n=d-l/3;if((!m||n<m.n)&&!pris.some(p=>commun(p,q)))m={t,x,y,v,n,B:q}}}
  if(m)return m}
 return null}

// Le plancher d'un niveau. `contour` : là où il y a des poutrelles ; `murs` [{no, poutre, e, a, b, colonnes}] : les murs porteurs et les poutres du
// niveau du dessous, par leur axe ; `facades` [{nom, a, b}] : ses murs du contour qui passent sous le plancher ; `lignes` [[s, q0, q1]] : les appuis
// à prévoir ; `prevus` [{a, b}] : ceux que demande un étage en retrait, sous son bord ; `trous` : les trémies. Rend :
//  appuis   ce qui porte les poutrelles entre leurs bouts, coupé au bord du plancher ;
//  travees  les portées à coter, une fois chacune : où tirer la ligne, les places d'un appui à l'autre, et la plus grande valeur de chaque portée ;
//  bandes   celles des ouvertures, de `large` pouces, avec leurs deux coins opposés ; cotes : de la face extérieure d'un mur à l'axe de chaque bande.
function etudier({rangs,sens,ep,contour,murs=[],facades=[],lignes=[],prevus=[],trous=[],large=0}){
 const T=p=>sens?[p[1],p[0]]:[p[0],p[1]],passe=q=>Coupe.traverser(contour,sens?[q,0]:[0,q],sens?[0,1]:[1,0]),Q=[...new Set(rangs.map(r=>r[0]))].sort((a,b)=>a-b);
 // Les portions d'une ligne qui sont sous le plancher.
 const sous=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=[(b[0]-a[0])/L,(b[1]-a[1])/L],P=s=>[a[0]+w[0]*s,a[1]+w[1]*s];return L<1?[]:Coupe.traverser(contour,a,w).flatMap((m,i,M)=>{if(i%2===0)return[];const p=Math.max(0,M[i-1].s),q=Math.min(L,m.s);return q-p>6?[{a:P(p),b:P(q)}]:[]})};
 // Où la ligne en travers `q` rencontre un appui.
 const sur=(p,q)=>{const[a,b]=[T(p.a),T(p.b)];return(a[1]-q)*(b[1]-q)<0?a[0]+(b[0]-a[0])*(q-a[1])/(b[1]-a[1]):null};
 const appuis=[...murs.flatMap(m=>sous(m.a,m.b).map(s=>({...m,...s,sorte:m.poutre?'poutre':'mur',colonnes:(m.colonnes||[]).filter(c=>D.dansPoly(contour,c))}))),...facades.flatMap(m=>sous(m.a,m.b).map(s=>({...m,...s,sorte:'facade'}))),
   ...[...lignes.map(([s,q0,q1])=>({a:T([s,q0-ep/2]),b:T([s,q1+ep/2])})),...prevus].flatMap(m=>sous(m.a,m.b).map(s=>({...s,sorte:'prevoir'})))].filter(p=>rangs.some(([q,a,b])=>{const s=sur(p,q);return s!=null&&s>a-4&&s<b+4}));
 // Une ligne en travers, d'un bord du plancher à l'autre : ses appuis, et ce qui la distingue de sa voisine.
 const lire=q=>{const M=passe(q),r=[];for(let i=0;i+1<M.length;i+=2){const s0=M[i].s,s1=M[i+1].s,A=appuis.flatMap((p,j)=>{const s=sur(p,q);return s!=null&&s>s0+12&&s<s1-12?[{j,s}]:[]}).sort((a,b)=>a.s-b.s);
   r.push({q,S:[s0,...A.map(a=>a.s),s1],cle:[M[i].i,M[i+1].i,...A.map(a=>'a'+a.j)].join()})}return r};
 const suites=[];for(const q of Q)for(const l of lire(q)){const[s0,s1]=[l.S[0],l.S.at(-1)];if(!rangs.some(r=>r[0]===q&&r[1]<s1&&r[2]>s0))continue;
  if(trous.some(t=>{const[a,c]=T([t.x0,t.y0]),[b,e]=T([t.x1,t.y1]);return q>c&&q<e&&a<s1&&b>s0}))l.cle+='x';const g=suites.find(g=>g.cle===l.cle&&q-g.L.at(-1).q<ep+1);if(g)g.L.push(l);else suites.push({cle:l.cle,L:[l]})}
 // Une portée déjà cotée plus loin ne se répète pas. Devant un mur oblique, elle change à chaque poutrelle : on cote près de la plus longue.
 const vues=[],travees=[];for(const{cle,L}of suites.filter(g=>!g.cle.endsWith('x')&&g.L.length>1).sort((a,b)=>b.L.length-a.L.length)){
  const P=L[0].S.slice(1).map((_,j)=>{const v=L.map(l=>l.S[j+1]-l.S[j]),max=Math.max(...v);return{j,v:max,varie:max-Math.min(...v)>.5,a:L[0].S[j],b:L[0].S[j+1],ou:L[v.indexOf(max)].q}}).filter(p=>p.varie||!vues.some(o=>Math.abs(o.a-p.a)<1&&Math.abs(o.b-p.b)<1));
  if(!P.length)continue;vues.push(...P.filter(p=>!p.varie));const m=P.find(p=>p.varie);
  const places=L.slice(1).flatMap((l,i)=>{const p=L[i],q=(p.q+l.q)/2,c=l.q-p.q<7?null:lire(q).find(c=>c.cle===cle&&c.S[0]<p.S.at(-1)&&c.S.at(-1)>p.S[0]);return c?[{q,S:c.S,n:Math.abs(q-(m?m.ou:(L[0].q+L.at(-1).q)/2))}]:[]});if(places.length)travees.push({places,P})}
 const B=bandes(rangs,ep).map(b=>({...b,cadre:[...T([b.s-large/2,b.q0-1.75]),...T([b.s+large/2,b.q1+1.75])]})),cotes=[];
 for(const b of B){if(cotes.some(c=>Math.abs(c.s-b.s)<.05))continue;const c=contour.flatMap((p,i)=>{const[a,q]=T(p),[c,r]=T(contour[(i+1)%contour.length]),lo=Math.max(Math.min(q,r),b.q0),hi=Math.min(Math.max(q,r),b.q1),R=Q.filter(q=>q>lo-.1&&q<hi+.1),places=R.slice(1).flatMap((q,i)=>q-R[i]<7?[]:[(q+R[i])/2]);return Math.abs(a-c)<.05&&places.length?[{s:b.s,de:a,places}]:[]}).sort((p,q)=>Math.abs(p.de-p.s)-Math.abs(q.de-q.s))[0];if(c)cotes.push(c)}
 return{T,rangs,appuis,travees,bandes:B,cotes}}

// Le nom d'un appui, tel qu'on le lit sur le plan de son niveau.
const nommer=({sorte,no,nom})=>({mur:`Mur porteur ${no}`,poutre:`Poutre ${no}`,facade:`Mur ${nom} du dessous`,prevoir:'Appui à prévoir'})[sorte];
// Les quatre coins d'un appui vu de dessus.
const coins=({a,b,e=0})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[(a[1]-b[1])/l*e/2,(b[0]-a[0])/l*e/2];return[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]]};
// De son bout le plus proche à l'axe de son ouverture, ou rien quand elle n'en a pas.
const duBout=([,a,b,o])=>o==null?null:Math.min(o-a,b-o);
// Les poutrelles par longueur et par place de l'ouverture, de la plus longue à la plus courte : [nombre, longueur, place].
function pareilles(rangs){const m=new Map();for(const r of rangs){const v=[r[2]-r[1],duBout(r)].map(v=>v==null?v:Math.round(v*16)/16),c=v.join();m.has(c)?m.get(c)[0]++:m.set(c,[1,...v])}return[...m.values()].sort((a,b)=>b[1]-a[1]||b[0]-a[0])}
// La poutrelle la plus fréquente, de face, telle que le module l'a bâtie : ses pièces [[s, z]…] depuis son départ et son dessous. Celles qui ont une
// ouverture passent d'abord ; tournée bout pour bout, c'est la même. `F`, `U`, `n`, `pas` : les pièces du bâtiment, comme pour la coupe ; `no` : le numéro du plancher.
function deFace({rangs,T},F,U,n,pas,no){
 const m=new Map();for(const r of rangs){const c=[r[2]-r[1],duBout(r)??-1].map(v=>Math.round(v*16)).join();m.has(c)?m.get(c).push(r):m.set(c,[r])}
 const G=[...m.values()].sort((a,b)=>(b[0][3]!=null)-(a[0][3]!=null)||b.length-a.length)[0];if(!G)return null;
 const[q,a,b,o]=G[0],l=b-a,P=T([a,q]),B=T([b,q]),L=Coupe.trancher(F,U,n,pas,P,[(B[0]-P[0])/l,(B[1]-P[1])/l]).coupe.filter(p=>p.g===17&&p.mur===no&&p.pts.every(v=>v[0]>-.1&&v[0]<l+.1)).map(p=>p.pts),bas=Math.min(...L.flat().map(v=>v[1]));
 return L.length?{n:G.length,l,o:o==null?null:o-a,pieces:L.map(p=>p.map(([s,z])=>[s,z-bas]))}:null}

const api={bandes,phrase,mot,etudier,nommer,coins,pareilles,deFace};
if(typeof module!=='undefined')module.exports=api;else racine.Planchers=api;
})(typeof window!=='undefined'?window:globalThis);
