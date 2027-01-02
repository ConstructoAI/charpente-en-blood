// L'implantation d'un niveau, telle qu'on la prend au ruban sur le plancher : tout se mesure de la face extérieure des murs du contour.
// Seulement de la géométrie : ni affichage, ni rien qui vienne de l'état de la page. Les mesures sont en pouces.
(function(racine){
'use strict';
// Les côtés du contour, dans le sens antihoraire : départ, arrivée, direction `u`, normale `n` vers l'extérieur, longueur et lettre.
const cotes=(pts,noms)=>pts.map((p,i)=>{const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l];return{i,p,q,u,n:[u[1],-u[0]],l,nom:noms[i]}});
// Le premier côté du contour rencontré en partant de `p` vers `u`, et à quelle distance.
function tirer(C,p,u){
  let t=1e9,c=null;
  for(const o of C){const v=[o.q[0]-o.p[0],o.q[1]-o.p[1]],d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<1e-9)continue;
    const w=[o.p[0]-p[0],o.p[1]-p[1]],a=(w[0]*v[1]-w[1]*v[0])/d,b=(w[0]*u[1]-w[1]*u[0])/d;if(a>-1e-6&&b>-1e-6&&b<1+1e-6&&a<t){t=a;c=o}}
  return c&&{t,c}}
const equerre_=(c,u)=>Math.abs(c.u[0]*u[0]+c.u[1]*u[1])<.002;
// De la face `a`-`b` vers `u`, la plus proche face extérieure parallèle qu'un ruban tendu d'équerre atteint. `ou` : les endroits de la
// face, en fraction de sa longueur, d'où le ruban y arrive.
function mesurer(C,a,b,u){
  const v=[];for(let k=0;k<41;k++){const f=(k+.5)/41,h=tirer(C,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],u);if(h&&equerre_(h.c,u))v.push({f,...h})}
  if(!v.length)return null;const m=v.reduce((m,o)=>o.t<m.t-.01?o:m);return{v:m.t,nom:m.c.nom,i:m.c.i,a,b,u,ou:v.filter(o=>o.c===m.c).map(o=>o.f)}}
const proche=(a,b)=>!a?b:!b?a:b.v<a.v-.01?b:a;

// Une position est fixée quand sa distance a été saisie, depuis un mur du contour ou depuis un mur intérieur lui-même fixé. Sinon elle vient
// du dessin, et la feuille doit le dire.
const fixe=(Z,nom)=>!!nom&&(!/^\d/.test(nom)||murFixe(Z,Z[nom-1])),murFixe=(Z,z)=>z?.src?.d!=null&&fixe(Z,z.dist.find(o=>o.s===z.src.s)?.nom);

// Un mur intérieur : `pres`, mesuré de la face extérieure d'où la distance a été saisie, sinon de la plus proche ; `loin`, du côté opposé ; ses
// distances libres, ses bouts libres, et ses portes prises du bout gauche ou du bas. `fixe`, sur chaque mesure : faux quand le dessin y entre
// encore. `sur(u)` dit qu'aucune longueur estimée du contour ne compte dans la direction `u`. Sans face parallèle, en biais le plus souvent, les
// deux bouts du mur se donnent depuis la gauche et le bas du bâtiment.
function murInterieur(C,z,portes,Z,sur){
  const[a,b,c,d]=z.coins,M=[mesurer(C,a,b,[-z.m[0],-z.m[1]]),mesurer(C,d,c,z.m)],q=z.src||{},place=murFixe(Z,z),travers=place&&sur(z.m),long=sur(z.u),couche=Math.abs(z.u[0])>.5;
  const cote=q.d!=null&&M[q.s>0?1:0],saisi=cote&&cote.nom===z.dist.find(o=>o.s===q.s)?.nom?cote:null,p0=saisi||proche(...M),p1=p0&&M.find(m=>m!==p0),pres=p0&&{...p0,fixe:travers||place&&p0===saisi},loin=p1?{...p1,fixe:travers}:null;
  const tenu=k=>fixe(Z,z.touche[k]?.nom),droit=({p,q})=>Math.abs((q[0]-p[0])*z.u[0]+(q[1]-p[1])*z.u[1])<.05,arrete=long&&q.l!=null&&[0,1].some(k=>q.c[k]&&tenu(k));
  const bouts=pres?[0,1].filter(k=>!z.colle[k]).map(k=>{const h=tirer(C,k?[z.x1,z.y1]:[z.x0,z.y0],z.u.map(v=>k?v:-v));return h&&equerre_(h.c,z.u)?{nom:couche?(k?'droit':'gauche'):k?'du haut':'du bas',v:h.t,de:h.c.nom,fixe:arrete}:null}).filter(Boolean):[];
  const r={no:z.k+1,coins:z.coins,e:z.e,u:z.u,porteur:z.porteur,poutre:z.poutre,nom:z.dit,colonnes:z.colonnes||[],fut:z.fut,couche,pres,loin,bouts,L:z.L,longueur:{v:z.L,fixe:q.l!=null&&Math.abs(z.L-q.l)<.05||long&&[0,1].every(k=>tenu(k)&&(place||droit(z.touche[k])))},
    libres:(pres?z.dist:[]).filter(o=>o.nom).map(o=>({v:Math.max(0,o.v),nom:o.nom,fixe:q.d!=null&&q.s===o.s||travers&&fixe(Z,o.nom)})),portes:portes.filter(p=>p.c===z.k&&!p.hors).sort((p,q)=>p.a-q.a).map(p=>({g:p.a,c:p.a+p.l/2,d:p.a+p.l}))};
  if(!pres){const gauche=extreme(C,0),bas=extreme(C,1);r.biais=[[z.x0,z.y0],[z.x1,z.y1]].map(p=>({x:p[0]-gauche.v,y:p[1]-bas.v}));r.reperes=[gauche.nom,bas.nom]}
  return r}
// Le bord gauche (`k` = 0) ou le bord du bas (`k` = 1) du bâtiment, et la lettre du mur qui s'y trouve, s'il y en a un.
function extreme(C,k){const v=Math.min(...C.map(c=>c.p[k])),m=C.filter(c=>Math.abs(c.p[k]-v)<.01&&Math.abs(c.q[k]-v)<.01).sort((a,b)=>b.l-a.l)[0];return{v,nom:m?.nom??null}}

// Un rectangle posé au plancher, trémie ou emprise d'escalier : ses deux dimensions et ses distances à deux faces extérieures, du côté saisi
// (`fixes` : -1 ou 1 pour chaque axe), sinon du plus proche. `corps` : les rectangles qui remplissent vraiment l'emprise ; chaque distance part du
// plus long qui touche ce bord.
function rectangle(C,t,sur,fixes={},corps=[]){
  const bord=(c,u,v)=>corps.filter(b=>Math.abs(b[c]-t[c])<.1).sort((a,b)=>b[v]-b[u]-a[v]+a[u])[0]||t,G=bord('x0','y0','y1'),R=bord('x1','y0','y1'),B=bord('y0','x0','x1'),H=bord('y1','x0','x1');
  const[g,d,b,h]=[[[t.x0,G.y0],[t.x0,G.y1],[-1,0]],[[t.x1,R.y0],[t.x1,R.y1],[1,0]],[[B.x0,t.y0],[B.x1,t.y0],[0,-1]],[[H.x0,t.y1],[H.x1,t.y1],[0,1]]].map(o=>mesurer(C,...o));
  return{x0:t.x0,y0:t.y0,x1:t.x1,y1:t.y1,l:t.x1-t.x0,h:t.y1-t.y0,mesures:[[g,d,fixes.x],[b,h,fixes.y]].map(([a,b,s])=>{const du=s<0?a:s>0?b:null,m=du||proche(a,b);return m&&{...m,fixe:!!du||!!s&&sur(m.u)}}).filter(Boolean)}}

// Les semelles de colonne, par ligne : `a`, la distance que partagent toutes celles d'une ligne, et `b`, celle de chacune le long de la ligne ; de leur centre
// à la face extérieure de deux murs d'équerre. Sur une même ligne, chaque grandeur (`dit`) se lit à part. Rien dans `a` : aucun mur d'équerre en vue.
// À distance égale, on part du mur de gauche ou de celui du bas, comme pour les ouvertures.
function parLignes(C,S,sur){
  const sens=C.reduce((r,{n})=>r.some(u=>u[0]*n[0]+u[1]*n[1]>.99999)?r:[...r,n],[]),compte=new Map(),G=new Map(),cle=m=>m.i+'/'+Math.round(m.v*4),avant=(p,q,d=p.v-q.v)=>Math.abs(d)>.1?d:p.u[0]+p.u[1]-q.u[0]-q.u[1];
  const vues=S.map(s=>sens.map(u=>{const h=tirer(C,[s.x,s.y],u);return h&&equerre_(h.c,u)?{v:h.t,nom:h.c.nom,i:h.c.i,u,fixe:s.fixe&&sur(u)}:null}).filter(Boolean));
  for(const m of vues.flat())compte.set(cle(m),(compte.get(cle(m))||0)+1);
  S.forEach((s,k)=>{const a=[...vues[k]].sort((p,q)=>compte.get(cle(q))-compte.get(cle(p))||avant(p,q))[0],c=a?cle(a):'';if(!G.has(c))G.set(c,{a,L:[]});G.get(c).L.push({s,V:a?vues[k].filter(m=>equerre_(m,a.u)):[]})});
  return[...G.values()].flatMap(({a,L})=>{
    // Le long de la ligne, un seul mur de départ pour toutes, le plus proche de l'une d'elles ; à défaut, chacune le sien.
    const pres=p=>Math.min(...L.map(o=>o.V.find(m=>m.i===p.i).v)),commun=L[0].V.filter(m=>L.every(o=>o.V.some(q=>q.i===m.i))).sort((p,q)=>avant(p,q,pres(p)-pres(q)))[0];
    return[...new Set(L.map(o=>o.s.dit))].map(dit=>({dit,n:L.filter(o=>o.s.dit===dit).length,a,b:L.filter(o=>o.s.dit===dit).map(o=>commun?o.V.find(m=>m.i===commun.i):[...o.V].sort((p,q)=>avant(p,q))[0]).filter(Boolean).sort((p,q)=>p.nom===q.nom?p.v-q.v:p.nom<q.nom?-1:1)}))})}

// Ce qu'un segment prend à l'intérieur d'une boîte [x0, y0, x1, y1] ; le bord ne compte pas.
function dansBoite(p,q,B){
  // Tout entier d'un côté de la boîte : rien à mesurer.
  if(p[0]<=B[0]&&q[0]<=B[0]||p[0]>=B[2]&&q[0]>=B[2]||p[1]<=B[1]&&q[1]<=B[1]||p[1]>=B[3]&&q[1]>=B[3])return 0;
  let a=0,b=1;const d=[q[0]-p[0],q[1]-p[1]];
  for(const k of[0,1]){if(Math.abs(d[k])<1e-9){if(p[k]<=B[k]||p[k]>=B[k+2])return 0;continue}let u=(B[k]-p[k])/d[k],v=(B[k+2]-p[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}
  return b>a?(b-a)*Math.hypot(...d):0}

// Les diagonales qui servent à vérifier l'équerre. On cherche le plus grand rectangle dont les coins sont de vrais coins du contour :
// quatre, et ses deux diagonales se mesurent ; trois, et une seule. Un deuxième rectangle contrôle l'autre aile d'un L, d'un T ou d'un U.
// `vide` : le ruban passe au-dessus d'un renfoncement. Rend une liste vide quand aucun rectangle ne convient : mieux vaut le dire que d'inventer.
function equerre(C){
  const P=C.map(c=>c.p),n=P.length,coin=(x,y)=>P.findIndex(p=>Math.abs(p[0]-x)<.02&&Math.abs(p[1]-y)<.02),R=[];
  const nom=i=>[C[(i+n-1)%n].nom,C[i].nom].sort((a,b)=>a.length-b.length||(a<b?-1:1)).join('-');
  const dedans=p=>{let r=false;for(const{p:a,q:b}of C)if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(p[1]-a[1])/(b[1]-a[1])*(b[0]-a[0]))r=!r;return r};
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    const x0=Math.min(P[i][0],P[j][0]),x1=Math.max(P[i][0],P[j][0]),y0=Math.min(P[i][1],P[j][1]),y1=Math.max(P[i][1],P[j][1]);if(x1-x0<24||y1-y0<24)continue;
    const Q=[coin(x0,y0),coin(x1,y0),coin(x1,y1),coin(x0,y1)],vrais=Q.filter(q=>q>=0).length;if(vrais<3||R.some(r=>r.Q.join()===Q.join()))continue;
    const B=[x0+.1,y0+.1,x1-.1,y1-.1],plein=dedans([(x0+x1)/2,(y0+y1)/2])&&!C.some(c=>dansBoite(c.p,c.q,B)>.05);if(vrais<4&&!plein)continue;
    R.push({Q,x0,y0,x1,y1,plein,aire:(x1-x0)*(y1-y0),d:Math.hypot(x1-x0,y1-y0),diagonales:[[0,2],[1,3]].filter(([a,b])=>Q[a]>=0&&Q[b]>=0).map(([a,b])=>{const p=P[Q[a]],q=P[Q[b]];return{de:p,a:q,noms:[nom(Q[a]),nom(Q[b])],vide:[...Array(39).keys()].some(k=>!dedans([p[0]+(q[0]-p[0])*(k+1)/40,p[1]+(q[1]-p[1])*(k+1)/40]))}})})}
  R.sort((a,b)=>b.aire-a.aire);if(!R.length)return[];
  const r=R[0],commun=q=>Math.max(0,Math.min(r.x1,q.x1)-Math.max(r.x0,q.x0))*Math.max(0,Math.min(r.y1,q.y1)-Math.max(r.y0,q.y0)),s=r.plein&&r.Q.every(q=>q>=0)&&n===4?null:R.slice(1).find(q=>q.plein&&commun(q)<q.aire*.8);
  return s?[r,s]:[r]}

// Tout ce qu'il faut marquer au plancher d'un niveau. `pts` : les coins du contour, dans le sens antihoraire ; `noms` : la lettre de chaque côté ;
// `estimes` : les côtés dont la longueur vient encore du dessin ; `existants` : ceux où l'on s'appuie à un bâtiment déjà là ; `cloisons`, `baies`, `portes` : les murs intérieurs et les ouvertures tels que
// placés par le module, mesurés du départ de leur mur, qui est son coin gauche vu de l'extérieur ; `trous` : les trémies de CE plancher ;
// `escaliers` : la place au sol de chaque escalier qui monte, `emprise`, ses volées et son palier, `corps` ; `fixe`, sur une trémie ou un escalier : le côté d'où
// chaque distance a été saisie ; `de`, sur une trémie : le rang de son escalier ; `semelles` : le centre de chacune, ses dimensions et si sa place est sûre. `approche` : au moins une mesure vient encore du dessin.
function relever({pts,noms,estimes=[],existants=[],cloisons=[],baies=[],portes=[],trous=[],escaliers=[],semelles=[]}){
  const C=cotes(pts,noms),sur=u=>!C.some(c=>estimes[c.i]&&!equerre_(c,u)),murs=cloisons.filter(z=>z.ok).map(z=>murInterieur(C,z,portes,cloisons,sur)),tremies=trous.map(t=>({...rectangle(C,t,sur,t.fixe),de:t.de||0})),montent=escaliers.map(e=>rectangle(C,e.emprise,sur,e.fixe,e.corps)),lignes=parLignes(C,semelles,sur);
  return{pts,murs,tremies,escaliers:montent,semelles:lignes,equerre:equerre(C),
    approche:estimes.some(Boolean)||[...murs.flatMap(w=>[w.longueur,w.pres,w.loin,...w.libres,...w.bouts,w.biais&&{fixe:false}]),...[...tremies,...montent].flatMap(t=>t.mesures),...lignes.flatMap(s=>[s.a,...s.b])].some(m=>m&&!m.fixe),
    cotes:C.map(c=>({...c,estime:!!estimes[c.i],existant:!!existants[c.i],baies:baies.filter(b=>b.i===c.i&&!b.hors).sort((a,b)=>a.a-b.a).map(b=>({sorte:b.sorte||'Ouverture',vitre:b.bas>0,g:b.a,c:b.a+b.l/2,d:b.a+b.l,l:b.l,h:b.tete-b.bas}))}))}}

const api={relever,equerre,cotes,tirer,mesurer,dansBoite,fixe};
if(typeof module!=='undefined')module.exports=api;else racine.Implantation=api;
})(typeof window!=='undefined'?window:globalThis);
