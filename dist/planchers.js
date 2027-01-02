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
const phrase=(large,prof)=>`Ouverture pour les conduits (« chase ») : ${D.pouces(large)} de large et ${D.pouces(prof-3)} de haut, alignée d’une poutrelle à l’autre. À indiquer au fabricant, qui en confirme la grandeur et la place.`;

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

// Porter une charpente qui franchit trop : avec les murs intérieurs déjà là, comme ceux d'un corridor, puis avec ce qui manque. `rangs` et `appuis` viennent du
// module : [place en travers, départ, arrivée] et [place en travers, place] ; `permise` : la portée ; `ep` : l'entraxe ; `murs` [{a, b}] : l'axe de ceux qu'on peut
// faire porter, du meilleur au moins bon à mérite égal. Rend `murs`, les numéros de ceux qui servent, et `lignes` [[place, q0, q1]], ce qui reste à bâtir.
function porter({rangs,appuis,sens,permise,ep,murs}){
 const T=p=>sens?[p[1],p[0]]:[p[0],p[1]],pres=(a,b)=>Math.abs(a-b)<.1,M=murs.map(m=>({a:T(m.a),b:T(m.b)})),somme=(l,f)=>l.reduce((s,v)=>s+f(v),0),L=[];
 // Les bouts d'un même rang que seuls des appuis à prévoir séparent font une seule longueur libre ; `v` : où le module y voulait un appui.
 for(const[q,a,b]of[...rangs].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){const o=L.at(-1);if(o&&pres(o.q,q)&&pres(o.b,a)&&appuis.some(([p,x])=>pres(p,q)&&pres(x,a))){o.b=b;o.v.push(a)}else L.push({q,a,b,v:[]})}
 // Au bord d'une trémie, un appui n'a de poutrelle que d'un côté : il le faut là, et pas ailleurs.
 for(const[q,s]of appuis)if(!L.some(o=>pres(o.q,q)&&o.v.some(v=>pres(v,s))))L.push({q,a:s,b:s,v:[s],la:1});L.sort((a,b)=>a.q-b.q||a.a-b.a);
 // Où chaque mur passe sous une longueur, à 2 po près de ses bouts : calculé une fois, rangé par longueur et par mur. Un étage de 65 logements a des centaines de murs.
 const C=M.map(()=>[]);for(const o of L){o.m=[];o.vu=new Map();M.forEach(({a:[a,u],b:[b,v]},i)=>{if(Math.abs(v-u)<6||o.q<Math.min(u,v)-2||o.q>Math.max(u,v)+2)return;const s=a+(o.q-u)/(v-u)*(b-a);o.m.push([i,s]);if(s>o.a-6&&s<o.b+6)C[i].push([o,s])})}
 // Les vides que laissent des appuis. Le module ne compte pas un appui à moins de 12 po d'un bout.
 const droits=M.flatMap((m,i)=>Math.abs(m.a[0]-m.b[0])<9?[i]:[]),
  vides=(o,x)=>{const c=[o.a,...x.filter(v=>v>o.a+12&&v<o.b-12).sort((a,b)=>a-b),o.b];return c.slice(1).map((v,i)=>[c[i],v])},la=(o,x)=>x.some(v=>Math.abs(v-o.a)<6),
  // Ce que les vides ont de trop, en pouces, et où il faut encore un appui : un vide trop long se partage également.
  trop=(o,x)=>o.la?la(o,x)?0:24:somme(vides(o,x),([a,b])=>Math.max(0,b-a-permise-.01)),
  parts=(a,b)=>Math.ceil((b-a)/permise-1e-3),
  places=(o,x)=>o.la?la(o,x)?[]:[o.a]:vides(o,x).flatMap(([a,b])=>{const n=parts(a,b);return Array.from({length:Math.max(0,n-1)},(_,k)=>a+(b-a)*(k+1)/n)}),
  // Ce que les murs `W` portent d'une longueur, ce qu'il y manque, et si un seul appui de plus suffirait, dans le seul vide trop long. Gardé : un mur de moins ne change que ses rangs.
  servir=(o,W)=>{const m=o.m.filter(p=>W.has(p[0])),c=m.map(p=>p[0]).join();let r=o.vu.get(c);if(!r){const x=m.map(p=>p[1]),[v,w]=o.la?[]:vides(o,x).filter(([a,b])=>parts(a,b)>1);
   o.vu.set(c,r={x,p:places(o,x),suffit:s=>!!v&&!w&&s>o.a+12&&s<o.b-12&&s>v[0]&&s<v[1]&&parts(v[0],s)<2&&parts(s,v[1])<2})}return r},
  // Ce qui reste à bâtir, rang par rang : à la suite d'un des murs si cela suffit ; là où le module le voulait, si aucun ne sert ; comme au rang d'avant ; sinon, au partage.
  // Chaque ligne dépasse d'un demi-entraxe, ou va jusqu'au mur qu'elle prolonge.
  reste=W=>{const V=new Set(W),A=[...new Set(W.map(i=>M[i]).filter(w=>Math.abs(w.a[0]-w.b[0])<.5).map(w=>w.a[0]))],R=[];let avant=[];for(const o of L){const{x,p,suffit}=servir(o,V);if(!p.length)continue;
   if(!o.la){const s=A.find(suffit);avant=s!==undefined?[s]:!x.length?o.v:avant.length===p.length&&!places(o,[...x,...avant]).length?avant:p}
   for(const s of o.la?p:avant){const l=R.find(l=>Math.abs(l[0]-s)<.5&&o.q-l[2]<ep+.5);if(l)l[2]=o.q;else R.push([s,o.q,o.q])}}
   return R.map(([s,q0,q1])=>{let a=q0-ep/2,b=q1+ep/2;for(const i of W){const{a:p,b:q}=M[i],u=Math.min(p[1],q[1]),v=Math.max(p[1],q[1]);if(Math.abs(p[0]-s)>.5||Math.abs(q[0]-s)>.5)continue;if(v<=q0+2&&a-v<ep)a=v;if(u>=q1-2&&u-b<ep)b=u}return[s,a,b]})},
  // Ce que coûte un choix, en pouces de mur neuf : sa longueur, et quatre pieds par mur, neuf ou devenu porteur. Un mur neuf ne se bâtit pas sur un mur déjà là.
  prix=W=>48*W.length+somme(reste(W),([s,a,b])=>48+b-a+(droits.some(i=>{const m=M[i];return Math.abs(m.a[0]-s)<4.5&&Math.abs(m.b[0]-s)<4.5&&Math.min(b,Math.max(m.a[1],m.b[1]))-Math.max(a,Math.min(m.a[1],m.b[1]))>6&&!W.includes(i)})?240:0)),gain=i=>somme(C[i],([o,s])=>o.e-trop(o,[...o.x,s]));
 // Les murs qui raccourcissent le plus les vides, l'un après l'autre ; puis ceux dont on se passe à meilleur compte, comme un bout de garde-robe, redeviennent des cloisons.
 let W=[];for(const o of L){o.x=[];o.e=trop(o,[])}
 for(const G=M.map((_,i)=>gain(i));;){let m=null;G.forEach((n,i)=>{if(n>(m?m.n:0)+.5)m={i,n}});if(!m)break;W.push(m.i);for(const[o,s]of C[m.i]){o.x.push(s);o.e=trop(o,o.x)}for(const i of new Set(C[m.i].flatMap(([o])=>o.m.map(p=>p[0]))))G[i]=gain(i);G[m.i]=0}
 for(;;){const sans=W.map(i=>W.filter(j=>j!==i)).map(V=>[prix(V),V]).sort((a,b)=>a[0]-b[0])[0];if(!sans||sans[0]>prix(W))break;W=sans[1]}if(prix([])<=prix(W))W=[];
 return{murs:W,lignes:reste(W)}}

const api={bandes,phrase,mot,etudier,nommer,coins,pareilles,deFace,porter};
if(typeof module!=='undefined')module.exports=api;else racine.Planchers=api;
})(typeof window!=='undefined'?window:globalThis);
