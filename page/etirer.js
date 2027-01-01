// Étirer la maison : ce que deviennent ses murs quand on en tire un du doigt, et ce qui reste en place quand une cote change.
// Rien que des calculs, pour pouvoir les vérifier à part ; les gestes sont dans page.js.
(function(racine){
'use strict';
const D=typeof module!=='undefined'?require('./dessin.js'):racine.Dessin;
// Aucun mur ne descend sous un pied.
const COURT=12,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),s16=v=>Math.round(v*16)/16,sca=(a,b)=>a[0]*b[0]+a[1]*b[1],rond=(v,pas)=>Math.round(v/pas)*pas;
// Le pas d'un geste : le plus petit de ceux-ci qui fait au moins quatre points à l'écran. `z` : points par pouce. Grossir le plan donne un pas plus fin.
const pas=z=>[1,2,3,6].find(p=>p*z>=4)||12;

// ── Le contour ──
// Un côté : ses deux bouts, sa direction, sa longueur et sa normale vers l'extérieur.
function cote(r,j){const p=r.pts[j],q=r.pts[(j+1)%r.pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l];return{p,q,l,u,w:r.direct?[u[1],-u[0]]:[-u[1],u[0]]}}
// Les deux voisins du côté `i`, et ce que gagnent le premier, le second et lui-même par pouce dont il avance vers l'extérieur ; `de` et `a` : jusqu'où
// il peut aller. Rien quand un voisin est presque dans son prolongement : le tirer ne voudrait rien dire.
function prise(r,i){
  const n=r.pts.length,a=(i+n-1)%n,b=(i+1)%n,C=cote(r,i),A=cote(r,a),B=cote(r,b),ka=sca(A.u,C.w),kb=sca(B.u,C.w);if(Math.abs(ka)<.2||Math.abs(kb)<.2)return null;
  const g=[1/ka,-1/kb,sca(B.u,C.u)/kb-sca(A.u,C.u)/ka];let de=-Infinity,jusque=Infinity;
  [r.L[a],r.L[b],r.L[i]].forEach((l,k)=>{const t=(Math.min(COURT,l)-l)/g[k];if(g[k]>1e-9)de=Math.max(de,t);else if(g[k]<-1e-9)jusque=Math.min(jusque,t)});
  return{a,b,g,de,jusque,A,B,C}}
// Le contour dont le côté `i` a avancé de `t` pouces : ses voisins s'allongent ou raccourcissent, et rien d'autre ne bouge. Les coins restent dans le
// repère de départ.
function pousser(r,i,t){
  const p=prise(r,i);if(!p)return null;const pts=r.pts.map(q=>[...q]),L=r.L.slice(),va=(j,u,d)=>pts[j]=[pts[j][0]+u[0]*d,pts[j][1]+u[1]*d];
  va(i,p.A.u,t*p.g[0]);va(p.b,p.B.u,-t*p.g[1]);L[p.a]+=t*p.g[0];L[p.b]+=t*p.g[1];L[i]+=t*p.g[2];return{...r,pts,L}}
const tient=r=>r.L.every(l=>l>=COURT-.01)&&!D.croisement(r.pts);
// Tire le côté `i` de `t` pouces, arrêtés à une mesure ronde du voisin `ref`. À moins de `pres` pouces, il se cale sur sa place de départ ou sur la ligne d'un
// autre mur. Rend le contour et le déplacement retenu, ou rien si la forme n'y tient pas. `plus` : ce que la page ajoute à chaque longueur avant de l'afficher.
function tirer(r,i,t,{pas:q=1,pres=0,ref,plus}={}){
  const p=prise(r,i);if(!p)return null;const s=ref??(r.L[p.a]>=r.L[p.b]?p.a:p.b),g=s===p.b?p.g[1]:p.g[0],lignes=[0,...D.alignements(r,i).map(o=>-o.d)].filter(v=>v>=p.de-.01&&v<=p.jusque+.01&&Math.abs(v-t)<=pres).sort((a,b)=>Math.abs(a-t)-Math.abs(b-t));
  const v=lignes.length?lignes[0]:borne((rond(r.L[s]+(plus?.[s]||0)+g*t,q)-r.L[s]-(plus?.[s]||0))/g,p.de,p.jusque),c=pousser(r,i,v);return c&&tient(c)?{r:c,t:v}:null}
// Le coin où commence le côté `i`, tiré de `d` : les deux murs qui s'y rencontrent avancent, chacun arrêté à une mesure ronde de l'autre.
function tirerCoin(r,i,d,o={}){
  const h=(i+r.pts.length-1)%r.pts.length,a=tirer(r,h,sca(d,cote(r,h).w),{...o,ref:i})||{r,t:0},b=tirer(a.r,i,sca(d,cote(r,i).w),{...o,ref:h})||{r:a.r,t:0};return a.t||b.t||!o.strict?{r:b.r,t:[a.t,b.t]}:null}
// La forme de départ `f` avec les longueurs de `c`. Une cote saisie prend sa nouvelle valeur ; un mur encore estimé qu'on a tiré devient saisi, un seul
// s'il suffit. Les autres gardent leur longueur et leur état. Rend aussi la forme résolue, ou rien.
function fixer(f,r,c){
  const change=c.L.map((l,j)=>Math.abs(l-r.L[j])>1/64),libres=f.v.map((_,j)=>j).filter(j=>f.v[j]==null),ch=libres.filter(j=>change[j]).sort((a,b)=>c.L[b]-c.L[a]||a-b),base=f.v.map((v,j)=>v==null?null:change[j]?s16(c.L[j]):v),
   essais=change.some((q,j)=>q&&f.v[j]!=null)?[[]]:[];for(let n=1;n<=ch.length;n++)essais.push(ch.slice(0,n));essais.push(libres);
  for(const e of essais){const v=base.slice();for(const j of e)v[j]=s16(c.L[j]);const g={...f,l0:c.L.slice(),v,net:1},q=D.resoudre(g);if(!q.erreurs.length&&q.L.every((l,j)=>Math.abs(l-c.L[j])<.07))return{f:g,r:q}}
  return null}

// ── Ce qui reste en place ──
// Le même contour avant et après : de combien son repère a glissé, pour que le plus de longueur de mur reste où elle était. À égalité, ce qui est en bas à
// gauche ne bouge pas.
function glissement(a,b){
  const n=a.pts.length;return[0,1].map(k=>{const P=[];a.pts.forEach((p,i)=>{const j=(i+1)%n,q=a.pts[j],d=b.pts[i][k]-p[k],e=b.pts[j][k]-q[k],l=Math.abs(q[1-k]-p[1-k]);if(l<1||Math.abs(d-e)>.05)return;const o=P.find(o=>Math.abs(o.d-d)<.05);if(o)o.l+=l;else P.push({d,l})});
    return P.reduce((m,o)=>!m||o.l>m.l+1||o.l>m.l-1&&Math.abs(o.d)<Math.abs(m.d)?o:m,null)?.d??0})}
// Où se retrouve chaque côté de `a` dans `b`, quand le repère glisse de `d` : ce qui était à `s` de son départ se trouve à `s + dec`.
function carte(a,b,d){return a.L.map((l,j)=>{const{u,p}=cote(b,j),q=a.pts[j];return[{m:j,de:0,a:l,dec:sca([q[0]+d[0]-p[0],q[1]+d[1]-p[1]],u)}]})}
// Une cote déjà connue vient de changer : ce qui est dans la maison reste à sa place. Tant qu'une des longueurs qui changent n'était qu'estimée, le croquis
// garde plutôt ses proportions : rien.
function suivre(a,b){
  if(!a||!b||a.L.length!==b.L.length||a.direct!==b.direct)return null;const ch=a.L.map((_,j)=>j).filter(j=>Math.abs(a.L[j]-b.L[j])>1/64);
  if(!ch.length||ch.some(j=>a.etat[j]==='est'))return null;const d=glissement(a,b);return{d,carte:carte(a,b,d)}}

// ── Les murs intérieurs ──
// Le mur intérieur `k` de la liste, tel qu'il se pose dans la forme `r`.
const pose=(r,liste,k,q,ep)=>D.poserCloisons(r,liste.map((c,i)=>i===k?q:c),ep)[k];
const enPart=(r,p)=>{const m=D.cadreDe(r);return[p[0]/m[0],p[1]/m[1]]};
// Les lignes parallèles à un mur sur lesquelles il se cale : l'axe et les faces des autres murs intérieurs, en pouces le long de sa normale.
function axes(r,liste,k,z,ep){const L=[];D.poserCloisons(r,liste,ep).forEach((o,i)=>{if(i===k||!o.ok||Math.abs(sca(o.u,z.u))<.9999)return;const t=sca([o.P[0]-z.P[0],o.P[1]-z.P[1]],z.m),e=(o.e-z.e)/2;L.push(t,...(Math.abs(e)>.05?[t+e,t-e]:[]))});return L}
// Le mur `k` déplacé de `t` pouces le long de sa normale, arrêté à une mesure ronde du mur le plus proche, ou de celui dont on a saisi la distance. Une
// distance saisie prend sa nouvelle valeur. Rend le mur et sa pose, ou rien s'il n'y a pas de place.
function deplacer(r,liste,k,t,{pas:q=1,pres=0,ep}={}){
  const c=liste[k],z=pose(r,liste,k,c,ep);if(!z?.ok)return null;const[mx,my]=D.cadreDe(r),
   de=v=>({...c,f:[z.x0+z.m[0]*v,z.y0+z.m[1]*v,z.x1+z.m[0]*v,z.y1+z.m[1]*v].map((w,i)=>w/(i%2?my:mx)),d:null,s:null}),
   ligne=[0,...axes(r,liste,k,z,ep)].filter(v=>Math.abs(v-t)<=pres).sort((a,b)=>Math.abs(a-t)-Math.abs(b-t))[0];
  let v=ligne;if(v==null){const b=pose(r,liste,k,de(t),ep);if(!b?.ok)return null;const o=b.dist.filter(o=>o.nom);if(!o.length)return null;
   const m=c.d!=null&&o.find(o=>o.s===c.s)||o.reduce((a,b)=>b.v<a.v?b:a);v=t+m.s*(m.v-Math.max(0,rond(m.v,q)))}
  const n=de(v),b=pose(r,liste,k,n,ep);if(!b?.ok||b.dist.some(o=>o.nom&&o.v<-.01))return null;
  // Le mur déplacé reprend la longueur et les bouts qu'on lui a donnés ; une distance saisie se lit dans sa nouvelle place.
  const s=c.d!=null&&b.dist.find(o=>o.s===c.s&&o.nom);if(s){n.d=s16(s.v);n.s=c.s}return{q:n,z:pose(r,liste,k,n,ep),t:v}}
// Le bout `e` (0 : le départ, 1 : l'arrivée) du mur `k`, tiré de `t` pouces vers le dehors. Près du mur d'en face, il s'y colle ; ailleurs, il reste libre, arrêté à une
// longueur ronde ou à la face d'un mur. Une porte arrête le bout qui viendrait dans elle. Les portes ne bougent pas.
function allonger(r,liste,k,e,t,{pas:q=1,pres=0,ep}={}){
  const c=liste[k],z=pose(r,liste,k,c,ep);if(!z?.ok)return null;
  const bouts=l=>{const d=l-z.L,a=e?[z.x0,z.y0]:[z.x0-z.u[0]*d,z.y0-z.u[1]*d],b=e?[z.x1+z.u[0]*d,z.y1+z.u[1]*d]:[z.x1,z.y1];return[...enPart(r,a),...enPart(r,b)]},avec=(l,colle)=>{const n={...c,f:bouts(l),c:e?[c.c[0],colle]:[colle,c.c[1]],l:null};if(c.l!=null&&!colle)n.l=s16(l);return n};
  // Jusqu'où il irait, collé. Un bout libre n'a pas de mur en face tant qu'il n'y est pas.
  const loin=pose(r,liste,k,avec(z.L,1),ep),max=loin?.ok?loin.L:z.L,P=(c.portes||[]).map(p=>{const a=p.z!=null?z.L-p.z-p.l:p.a;return[a,a+p.l]}).filter(([a,b])=>a>=-.01&&b<=z.L+.01),
   min=Math.max(COURT,...P.map(([a,b])=>e?b+3:z.L-a+3));
  const faces=[];D.poserCloisons(r,liste,ep).forEach((o,i)=>{if(i===k||!o.ok||Math.abs(sca(o.u,z.u))>.01)return;const s=sca([o.P[0]-z.x0,o.P[1]-z.y0],z.u);for(const w of[s-o.e/2,s+o.e/2])faces.push(e?w:z.L-w)});
  let l=z.L+t,colle=0;if(l>max-Math.max(pres,1)){l=max;colle=1}else{const f=[z.L,...faces].filter(v=>v>=min&&v<=max&&Math.abs(v-l)<=pres).sort((a,b)=>Math.abs(a-l)-Math.abs(b-l))[0];l=f!=null?f:borne(rond(l,q),min,max);if(f===z.L&&c.c[e])colle=1}
  if(l<min-.01&&l<z.L)return null;
  const n=avec(l,colle),b=pose(r,liste,k,n,ep);if(!b?.ok)return null;const d=b.L-z.L;
  if(c.portes&&Math.abs(d)>1e-6)n.portes=c.portes.map(p=>{const a=(p.z!=null?z.L-p.z-p.l:p.a)+(e?0:d),f=b.L-a-p.l,{z:_,...o}=p;return f<a?{...o,a,z:f}:{...o,a}});
  return{q:n,z:pose(r,liste,k,n,ep),colle}}

// La même chose, d'après le chemin du doigt `d`.
const tirerMur=(r,i,d,o)=>tirer(r,i,sca(d,cote(r,i).w),o);
const api={pas,cote,prise,pousser,tirer,tirerMur,tirerCoin,fixer,glissement,carte,suivre,deplacer,allonger};
if(typeof module!=='undefined')module.exports=api;else racine.Etirer=api;
})(globalThis);
