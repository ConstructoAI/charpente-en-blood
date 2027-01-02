// Du trait de doigt au contour redressé, puis des cotes saisies au contour coté ; et la place des murs intérieurs.
// Aucun affichage ici : seulement de la géométrie, pour pouvoir la vérifier à part.
(function(racine){
'use strict';

// ── Redresser un trait ──
// Découpe le trait en parcours horizontaux (H) et verticaux (V), en écartant les tremblements.
function parcours(pts,seuil=.045){
  const r=[pts[0]];
  for(const p of pts){const q=r[r.length-1],d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d<3)continue;const n=Math.max(1,Math.round(d/4));for(let i=1;i<=n;i++)r.push([q[0]+(p[0]-q[0])*i/n,q[1]+(p[1]-q[1])*i/n])}
  if(r.length<6)return{runs:[],diag:0,r};
  const xs=r.map(p=>p[0]),ys=r.map(p=>p[1]),diag=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  const k=3;let runs=[];
  for(let i=1;i<r.length;i++){
    const a=r[Math.max(0,i-1-k)],b=r[Math.min(r.length-1,i+k)],h=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);
    const dx=r[i][0]-r[i-1][0],dy=r[i][1]-r[i-1][1],l=Math.hypot(dx,dy),c=h?(r[i][1]+r[i-1][1])/2:(r[i][0]+r[i-1][0])/2,av=h?dx:dy;
    const d=runs[runs.length-1];
    if(d&&d.h===h){d.av+=av;d.l+=l;d.s+=c*l}else runs.push({h,av,l,s:c*l});
  }
  return{runs:nettoyer(runs,Math.max(seuil<.04?9:10,diag*seuil),false),diag,r};
}
// Fond les parcours trop courts dans leurs voisins, du plus court au plus long.
function nettoyer(runs,mini,boucle){
  runs=runs.map(o=>({...o}));
  const fondre=()=>{for(let i=0;i+1<runs.length;)if(runs[i].h===runs[i+1].h){const a=runs[i],b=runs[i+1];a.av+=b.av;a.l+=b.l;a.s+=b.s;runs.splice(i+1,1)}else i++;
    if(boucle&&runs.length>2&&runs[0].h===runs[runs.length-1].h){const b=runs.pop(),a=runs[0];a.av+=b.av;a.l+=b.l;a.s+=b.s}};
  fondre();
  for(;;){let k=-1;for(let i=0;i<runs.length;i++)if(Math.abs(runs[i].av)<mini&&(k<0||Math.abs(runs[i].av)<Math.abs(runs[k].av)))k=i;
    if(k<0||runs.length<2)break;runs.splice(k,1);fondre()}
  return runs;
}
const coord=o=>o.s/o.l;

// Sommets d'une suite fermée de parcours alternés.
function sommets(runs){return runs.map((b,i)=>{const a=runs[(i+runs.length-1)%runs.length];return b.h?[coord(a),coord(b)]:[coord(b),coord(a)]})}

// Rend {ferme, pts} : les coins redressés, en pixels, dans l'ordre du tracé.
// Essaie plusieurs finesses et garde la forme la plus simple qui suit bien le trait. L'angle droit l'emporte tant qu'il convient.
function redresser(pts,forcer){
  const{diag,r}=parcours(pts);if(!diag)return aLequerre(pts,forcer,.045);
  const bon=Math.max(9,diag*.028),meilleur=(essai,L)=>{let m=null,note=1e9,ecart=1e9;for(const t of L){const f=essai(pts,forcer,t);if(!f)continue;if(!f.ferme){m=m||f;continue}const e=ecartTrait(r,f.pts),n=e*(1+.04*f.n);if(n<note){m=f;note=n;ecart=e}if(e<bon)break}return{m,ecart}};
  const D=meilleur(aLequerre,[.055,.045,.034]);if(D.ecart<bon*.92)return D.m;
  const B=meilleur(enBiais,[.036,.03,.025,.021]);
  return B.m&&(B.ecart<D.ecart*.8||!D.m?.ferme)?B.m:D.m;
}
// Écart entre un trait et la forme retenue, sans compter les quelques points les plus écartés.
function ecartTrait(r,P){
  const d=r.map(p=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l));m=Math.min(m,Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y))}return m}).sort((a,b)=>a-b);
  return Math.max(d[Math.floor(d.length*.94)]*1.25,d[Math.floor(d.length*.985)])||0;
}
// Un petit décroché que le redressement a fait disparaître : le numéro du côté où le trait s'en écartait sur une bonne longueur, ou -1.
function avale(pts,P){
  const{diag,r}=parcours(pts);if(!diag)return-1;const seuil=Math.max(4.5,diag*.012),long=Math.max(30,diag*.1);
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l];let t=0,sens=0,av=null;
    for(const p of r){const s=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],d=(p[1]-a[1])*u[0]-(p[0]-a[0])*u[1],g=s>l*.04&&s<l*.96&&Math.abs(d)>seuil&&Math.abs(d)<diag*.12?Math.sign(d):0;if(g&&g===sens&&av!=null&&Math.abs(s-av)<14)t+=Math.abs(s-av);else t=0;sens=g;av=s;if(t>long)return i}}
  return-1}
function aLequerre(pts,forcer,seuil){
  const{runs,diag,r}=parcours(pts,seuil);
  if(runs.length<2)return{ferme:false,pts:runs.length?r.filter((_,i)=>i===0||i===r.length-1):[],n:runs.length};
  const a=r[0],b=r[r.length-1],ecart=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const long=r.reduce((s,p,i)=>i?s+Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]):0,0);
  if(runs.length>=3&&(forcer||(ecart<Math.max(40,diag*.2)&&long>diag*1.6))){
    let f=runs.map(o=>({...o}));
    if(f[0].h===f[f.length-1].h){
      // Même sens au départ et à l'arrivée : soit le même mur, soit il manque le mur perpendiculaire entre les deux.
      const e=Math.abs(coord(f[0])-coord(f[f.length-1]));
      if(e<Math.max(16,diag*.09))f=nettoyer(f,0,true);
      else f.push({h:!f[0].h,av:0,l:1,s:f[0].h?a[0]:a[1]});
    }
    if(f.length>=4&&f.length%2===0){
      let s=sommets(f);
      // Écarte les côtés minuscules nés de la fermeture.
      const n=s.length,cote=i=>Math.abs(s[(i+1)%n][0]-s[i][0])+Math.abs(s[(i+1)%n][1]-s[i][1]);
      if(s.every((_,i)=>cote(i)>=Math.max(10,diag*.05))&&!croisement(s))return{ferme:true,pts:s,n};
    }
  }
  // Forme ouverte : les coins déjà sûrs, du départ au bout du doigt.
  const o=[runs[0].h?[a[0],coord(runs[0])]:[coord(runs[0]),a[1]]];
  for(let i=1;i<runs.length;i++)o.push(runs[i].h?[coord(runs[i-1]),coord(runs[i])]:[coord(runs[i]),coord(runs[i-1])]);
  const f=runs[runs.length-1];o.push(f.h?[b[0],coord(f)]:[coord(f),b[1]]);
  return{ferme:false,pts:o,n:runs.length};
}

// ── Murs en biais ──
// Simplifie une suite de points (Douglas-Peucker) : rend les numéros gardés.
function simplifier(r,tol){
  const garde=[0,r.length-1],pile=[[0,r.length-1]];
  while(pile.length){const[a,b]=pile.pop(),dx=r[b][0]-r[a][0],dy=r[b][1]-r[a][1],l=Math.hypot(dx,dy);let k=-1,m=tol;
    for(let i=a+1;i<b;i++){const t=l<1e-6?0:Math.max(0,Math.min(1,((r[i][0]-r[a][0])*dx+(r[i][1]-r[a][1])*dy)/l/l)),d=Math.hypot(r[i][0]-r[a][0]-t*dx,r[i][1]-r[a][1]-t*dy);if(d>m){m=d;k=i}}
    if(k>0){garde.push(k);pile.push([a,k],[k,b])}}
  return garde.sort((a,b)=>a-b);
}
const mod=(a,n=360)=>((a%n)+n)%n,ecartAxe=a=>{const m=mod(a,90);return Math.min(m,90-m)};
// Angle retenu pour un mur tracé : droit, à 45 degrés, sinon au multiple de 5 degrés le plus proche.
const aimanter=(a,long)=>ecartAxe(a)<=(long?12:17)?mod(Math.round(a/90)*90):Math.abs(mod(a,90)-45)<=11?mod(Math.floor(a/90)*90+45):mod(Math.round(a/5)*5);
// Un trait qui contient au moins un mur franchement oblique. Sinon, rend null : le redressement à angle droit s'en charge.
function enBiais(pts,forcer,finesse=.032){
  const{r,diag}=parcours(pts);if(!r||r.length<6||!diag)return null;
  const lisse=r.map((_,i)=>{let x=0,y=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(r.length-1,i+2);j++){x+=r[j][0];y+=r[j][1];n++}return[x/n,y/n]});
  const G=simplifier(lisse,Math.max(5.5,diag*finesse)),mini=Math.max(12,diag*finesse*1.9);
  let S=G.slice(1).map((b,k)=>{const a=G[k],p=lisse[a],q=lisse[b];return{a,b,l:Math.hypot(q[0]-p[0],q[1]-p[1]),g:mod(Math.atan2(p[1]-q[1],q[0]-p[0])*180/Math.PI)}});
  if(!S.some(o=>ecartAxe(o.g)>21&&o.l>Math.max(28,diag*.1)||ecartAxe(o.g)>14&&o.l>diag*.3))return null;
  const refaire=o=>{const p=lisse[o.a],q=lisse[o.b];o.l=Math.hypot(q[0]-p[0],q[1]-p[1]);o.g=mod(Math.atan2(p[1]-q[1],q[0]-p[0])*180/Math.PI);o.t=aimanter(o.g,o.l>diag*.3);return o};S.forEach(refaire);
  const fondre=()=>{for(let i=0;i+1<S.length;)if(S[i].t===S[i+1].t){S[i].b=S[i+1].b;refaire(S[i]);S.splice(i+1,1)}else i++};fondre();
  // Les bouts de trait trop courts se fondent dans leurs voisins.
  for(;;){let k=-1;S.forEach((o,i)=>{if(o.l<mini&&(k<0||o.l<S[k].l))k=i});if(k<0||S.length<3)break;const o=S.splice(k,1)[0];if(S[k-1]&&S[k]){const m=(o.a+o.b)>>1;S[k-1].b=m;S[k].a=m}else if(S[k-1])S[k-1].b=o.b;else S[k].a=o.a;fondre()}
  // Chaque mur est une droite d'angle fixe, placée au milieu de ses points.
  const droite=o=>{const t=o.t*Math.PI/180,u=[Math.cos(t),-Math.sin(t)],n=[-u[1],u[0]],e=Math.round((o.b-o.a)*.15);let c=0,k=0;for(let i=o.a+e;i<=o.b-e;i++){c+=lisse[i][0]*n[0]+lisse[i][1]*n[1];k++}return{u,n,c:c/k,l:o.l,t:o.t}};
  let L=S.map(droite);const a=r[0],b=r[r.length-1],ecart=Math.hypot(a[0]-b[0],a[1]-b[1]),long=r.reduce((s,p,i)=>i?s+Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]):0,0);
  const coin=(p,q)=>{const d=p.n[0]*q.n[1]-p.n[1]*q.n[0];return Math.abs(d)<.05?null:[(p.c*q.n[1]-q.c*p.n[1])/d,(p.n[0]*q.c-q.n[0]*p.c)/d]};
  if(L.length>=2&&(forcer||(ecart<Math.max(42,diag*.2)&&long>diag*1.6))){
    let F=L.map(o=>({...o}));const p=F[0],q=F[F.length-1];
    if(F.length>2&&p.t===q.t){if(Math.abs(p.c-q.c)<Math.max(18,diag*.1)){p.c=(p.c*p.l+q.c*q.l)/(p.l+q.l);F.pop()}else F.push({...droite({a:0,b:r.length-1,t:mod(p.t+90),l:1}),c:0,milieu:1})}
    else if(F.length>2&&mod(p.t-q.t,180)===0)F.push({milieu:1,t:mod(q.t+90)});
    else if(F.length===2)F.push({milieu:1,t:mod(Math.atan2(b[1]-a[1],a[0]-b[0])*180/Math.PI)});
    const m=F[F.length-1];if(m.milieu){const t=m.t*Math.PI/180;m.u=[Math.cos(t),-Math.sin(t)];m.n=[-m.u[1],m.u[0]];m.c=(a[0]+b[0])/2*m.n[0]+(a[1]+b[1])/2*m.n[1]}
    const C=F.map((o,i)=>coin(F[(i+F.length-1)%F.length],o));
    if(F.length>=3&&C.every(Boolean)&&F.every((o,i)=>{const p=C[i],q=C[(i+1)%C.length],d=(q[0]-p[0])*o.u[0]+(q[1]-p[1])*o.u[1];return Math.abs(d)>=Math.max(10,diag*.045)})&&!croisement(C))return{ferme:true,pts:C,n:C.length,biais:true};
  }
  const pr=(o,p)=>{const d=o.c-(p[0]*o.n[0]+p[1]*o.n[1]);return[p[0]+o.n[0]*d,p[1]+o.n[1]*d]},o=[pr(L[0],a)];for(let i=1;i<L.length;i++)o.push(coin(L[i-1],L[i])||pr(L[i],lisse[S[i].a]));o.push(pr(L[L.length-1],b));
  return{ferme:false,pts:o,n:L.length,biais:true};
}

// Deux côtés non voisins qui se touchent ou se croisent : leurs numéros, ou null.
function croisement(s){
  const n=s.length,o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),pres=(p,a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.max(0,Math.min(l,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l));return Math.hypot(p[0]-a[0]-(b[0]-a[0])*t/l,p[1]-a[1]-(b[1]-a[1])*t/l)<.01};
  for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=s[i],b=s[i+1],c=s[j],d=s[(j+1)%n];
    if((o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)||pres(c,a,b)||pres(d,a,b)||pres(a,c,d)||pres(b,c,d))return[i,j]}
  return null;
}

// ── Des coins à la forme : sens des côtés et longueurs du croquis ──
// Le haut de l'écran est au nord. `d` vaut 0 est, 1 nord, 2 ouest, 3 sud ; `a`, présent quand un mur est en biais, donne les angles en degrés.
function forme(pts){
  const n=pts.length,d=[],l=[],a=[];
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],dx=q[0]-p[0],dy=p[1]-q[1],g=mod(Math.round(Math.atan2(dy,dx)*18000/Math.PI)/100);
    a.push(ecartAxe(g)<.6?mod(Math.round(g/90)*90):g);d.push(Math.round(a[i]/90)%4);l.push(ecartAxe(a[i])===0?Math.max(Math.abs(dx),Math.abs(dy)):Math.hypot(dx,dy))}
  // Échelle de départ : le plus grand côté du bâtiment fait 40 pi.
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),k=480/Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),f={d,l0:l.map(v=>v*k),v:Array(n).fill(null)};
  if(a.some(g=>g%90))f.a=a;return f;
}
const angles=f=>f.a||f.d.map(d=>d*90);
// Angle d'un mur avec l'horizontale du plan, de 0 à 90 degrés ; et le changer sans quitter son quart de tour.
const inclinaison=g=>{const m=mod(g,180);return m>90?180-m:m};
const incliner=(g,t)=>{const q=Math.floor(mod(g)/90);return mod(q%2?q*90+90-t:q*90+t)};

// Pour chaque sens du plan (0 en largeur, 1 en hauteur), le plus long mur qui le suit : il sert à nommer ce sens.
const reperes=r=>[0,1].map(k=>{let m=null;r.pts.forEach((p,i)=>{const q=r.pts[(i+1)%r.pts.length];if(Math.abs(q[1-k]-p[1-k])<.01&&(m==null||r.L[i]>r.L[m]+.01))m=i});return m==null?null:coteDe(r,m)});

const LETTRES='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lettre=i=>LETTRES[i%26]+(i>=26?Math.floor(i/26)+1:'');
// Un niveau garde les lettres du rez-de-chaussée, même quand il compte moins de murs : `cote[i]` est le numéro de lettre de son i-ième côté.
// `cadre` : largeur et hauteur du plan, communes à tous les niveaux, auxquelles se rapportent les places données en fractions.
const coteDe=(r,i)=>r.cote?r.cote[i]:i,cadreDe=r=>r.cadre||[Math.max(...r.pts.map(p=>p[0]),1),Math.max(...r.pts.map(p=>p[1]),1)];

// ── Cotes ──
// Les valeurs saisies priment. Le reste est estimé en gardant les proportions du croquis, sauf le dernier côté libre d'un axe,
// qui se déduit. Un contour qui ne ferme pas est signalé, jamais corrigé.
// Le pied entier le plus proche pour le côté `i`, quand la page le lit plus long de `f.plus[i]` : les cotes prises à la face du béton.
const auPied=(f,v,i)=>{const p=f.plus?.[i]||0;return Math.max(12,Math.round((v+p)/12)*12-p)};
function resoudre(f){
  if(f.a)return resoudreBiais(f);
  const n=f.d.length,L=Array(n).fill(0),etat=Array(n).fill('est'),erreurs=[];
  const som=(t,l)=>t.reduce((s,i)=>s+l[i],0),axes=[[0,2],[1,3]].map(([a,b])=>{const P=[],M=[];f.d.forEach((d,i)=>{if(d===a)P.push(i);else if(d===b)M.push(i)});return[P,M]});
  // Échelle du croquis sur un axe : cotes saisies sur longueurs tracées.
  const echelle=t=>{const s=t.filter(i=>f.v[i]!=null);return s.length?som(s,f.v)/som(s,f.l0):null},e0=axes.map(([P,M])=>echelle([...P,...M]));
  axes.forEach(([P,M],x)=>{
    for(const i of[...P,...M])if(f.v[i]!=null){L[i]=f.v[i];etat[i]='sai'}
    const libre=i=>f.v[i]==null,lp=P.filter(libre),lm=M.filter(libre),fp=som(P,L),fm=som(M,L),nl=lp.length+lm.length;
    if(!nl){if(Math.abs(fp-fm)>1/64)erreurs.push({type:'fermeture',plus:P,moins:M,sp:fp,sm:fm});return}
    if(nl===1){const i=lp[0]??lm[0];L[i]=lp.length?fm-fp:fp-fm;etat[i]='ded';
      if(L[i]<12)erreurs.push({type:'impossible',cote:i,valeur:L[i],avec:[...P,...M].filter(j=>j!==i)});return}
    const k=e0[x]??e0[1-x]??1,tp=som(lp,f.l0),tm=som(lm,f.l0);
    // Facteur de chaque sens pour que l'axe ferme.
    let kp,km;if(!lm.length)kp=(fm-fp)/tp;else if(!lp.length)km=(fp-fm)/tm;else{const u=(fm-fp+k*(tm-tp))/(tp+tm);kp=k+u;km=k-u}
    // `net` : des murs ont été tirés, leurs longueurs sont déjà nettes. Tant que rien ne change l'échelle, il n'y a rien à arrondir.
    if(f.net&&[kp,km].every(q=>q==null||Math.abs(q-1)<2e-4)){for(const i of lp)L[i]=f.l0[i]*kp;for(const i of lm)L[i]=f.l0[i]*km;return}
    const trop=!lm.length?lp:!lp.length?lm:kp<=0?lp:lm;
    if((kp??1)*Math.min(...lp.map(i=>f.l0[i]),1e9)<6||(km??1)*Math.min(...lm.map(i=>f.l0[i]),1e9)<6){
      const grand=trop===lp?P:M,autre=trop===lp?M:P;erreurs.push({type:'place',libres:trop,fixes:grand.filter(i=>!libre(i)),contre:autre.filter(i=>!libre(i)),sf:som(grand.filter(i=>!libre(i)),L),sc:som(autre.filter(i=>!libre(i)),L)});
      for(const i of[...lp,...lm])L[i]=Math.max(12,f.l0[i]*k);return}
    // Au pied près ; le plus long côté libre absorbe le reste.
    for(const i of lp)L[i]=auPied(f,f.l0[i]*kp,i);for(const i of lm)L[i]=auPied(f,f.l0[i]*km,i);
    let e=som(P,L)-som(M,L);
    while(Math.abs(e)>1/64){const max=t=>t.reduce((m,j)=>m==null||L[j]>L[m]?j:m,null),i=max(e>0?lp:lm),j=max(e>0?lm:lp),a=Math.abs(e);
      const r=i!=null&&L[i]-12>=a?a:0;if(r){L[i]-=r;break}if(j!=null){L[j]+=a;break}
      const q=Math.min(a,L[i]-12);if(q<=0)break;L[i]-=q;e-=Math.sign(e)*q}
  });
  let x=0,y=0;const pts=[];for(let i=0;i<n;i++){pts.push([x,y]);x+=[L[i],0,-L[i],0][f.d[i]];y+=[0,L[i],0,-L[i]][f.d[i]]}
  return conclure(f,L,etat,erreurs,pts);
}
function conclure(f,L,etat,erreurs,pts){
  const n=pts.length;
  f.v.forEach((v,i)=>{if(v!=null&&v<12)erreurs.push({type:'court',cote:i})});
  if(!erreurs.length){const c=croisement(pts);if(c)erreurs.push({type:'croise',a:c[0],b:c[1]})}
  const mx=Math.min(...pts.map(p=>p[0])),my=Math.min(...pts.map(p=>p[1]));for(const p of pts){p[0]-=mx;p[1]-=my}
  const aire=pts.reduce((s,p,i)=>{const q=pts[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
  return{L,etat,erreurs,pts,aire,direct:aire>0};
}

// Avec des murs en biais, les deux directions se mêlent : un côté libre est déduit quand la fermeture ne lui laisse qu'une valeur.
// Les autres gardent les proportions du croquis, au pied près quand c'est possible.
function resoudreBiais(f){
  const n=f.v.length,A=angles(f),e=A.map(g=>g%90?[Math.cos(g*Math.PI/180),Math.sin(g*Math.PI/180)]:[[1,0],[0,1],[-1,0],[0,-1]][g/90]),L=Array(n).fill(0),etat=Array(n).fill('est'),erreurs=[];
  const libres=[];f.v.forEach((v,i)=>{if(v!=null){L[i]=v;etat[i]='sai'}else libres.push(i)});
  const rang=l=>{for(const i of l)for(const j of l)if(Math.abs(e[i][0]*e[j][1]-e[i][1]*e[j][0])>.02)return 2;return l.length?1:0};
  for(const i of libres)if(rang(libres.filter(j=>j!==i))<rang(libres))etat[i]='ded';
  const S=f.v.map((v,i)=>v!=null?i:-1).filter(i=>i>=0),k=S.length?S.reduce((s,i)=>s+f.v[i],0)/S.reduce((s,i)=>s+f.l0[i],0):1;
  // Répartit ce qui manque pour fermer entre les côtés libres, en proportion de leur longueur.
  const fermer=(l,fixe)=>{let rx=0,ry=0;for(let i=0;i<n;i++)if(fixe(i)){rx-=L[i]*e[i][0];ry-=L[i]*e[i][1]}
    let a=0,b=0,c=0;for(const i of l){const w=f.l0[i]*k;rx-=w*e[i][0];ry-=w*e[i][1];a+=w*e[i][0]**2;b+=w*e[i][0]*e[i][1];c+=w*e[i][1]**2}
    const d=a*c-b*b,s=a+c;let p,q;if(rang(l)===2&&d>1e-9*s*s){p=(c*rx-b*ry)/d;q=(a*ry-b*rx)/d}else{const u=l.length?e[l[0]]:[0,0],t=s?(rx*u[0]+ry*u[1])/s:0;p=t*u[0];q=t*u[1]}
    for(const i of l)L[i]=f.l0[i]*k*(1+p*e[i][0]+q*e[i][1])};
  const poses=new Set(S);fermer(libres,i=>poses.has(i));let reste=f.net&&libres.every(i=>Math.abs(L[i]-f.l0[i])<.05)?[]:[...libres];
  for(;;){const c=reste.filter(i=>rang(reste.filter(j=>j!==i))===rang(reste)).sort((a,b)=>L[b]-L[a]);if(!c.length)break;const i=c[0];L[i]=auPied(f,L[i],i);poses.add(i);reste=reste.filter(j=>j!==i);if(reste.length)fermer(reste,j=>poses.has(j))}
  let x=0,y=0;const pts=[];for(let i=0;i<n;i++){pts.push([x,y]);x+=L[i]*e[i][0];y+=L[i]*e[i][1]}
  // Un quart de pouce se perd dans l'arrondi des mesures en biais ; au-delà, l'écart est signalé.
  if(Math.hypot(x,y)>.25)erreurs.push({type:'biais',dx:-x,dy:-y,libres});
  else libres.forEach(i=>{if(L[i]<12)erreurs.push({type:'impossible',cote:i,valeur:L[i],avec:S})});
  const r=conclure(f,L,etat,erreurs,pts);r.angles=A;return r;
}

// ── Changer la forme d'un côté sans redessiner ──
// `sorte` : « retrait » ou « saillie » (à partir du milieu, la suite du mur recule ou avance), « creux » ou « avancee » (un U au milieu).
// Rend la nouvelle forme, le numéro du côté à coter d'abord et, pour chaque ancien côté, ses morceaux : côté `m` de la nouvelle forme,
// pris de `de` à `a` sur l'ancien et commençant à `dec` sur le nouveau. Rend null si la forme ne s'y prête pas.
const opposes=(a,b)=>Math.abs(mod(a-b)-180)<.01,pareils=(a,b)=>{const m=mod(a-b);return m<.01||m>359.99},dEquerre=(a,b)=>Math.abs(mod(a-b,180)-90)<.01;
// Ce qui se déduisait des valeurs saisies reste acquis ; ce qui change redevient libre.
const acquis=(f,r)=>f.v.map((v,i)=>v!=null?v:r.etat[i]==='ded'?r.L[i]:null);
function batir(f,cotes){const g=cotes.map(c=>mod(c.g)),n={d:g.map(a=>Math.round(a/90)%4),l0:cotes.map(c=>Math.max(c.l,1)),v:cotes.map(c=>c.v??null)};if(g.some(a=>a%90))n.a=g;return n}
function couper(f,r,i,sorte,prof=24){
  const n=f.v.length,A=angles(f),V=acquis(f,r),L=r.L,g=A[i],u=sorte==='creux'||sorte==='avancee',dehors=r.direct?-90:90,vers=sorte==='retrait'||sorte==='creux'?-dehors:dehors,s=(i+1)%n,rond=v=>Math.max(12,Math.round(v/12)*12);
  if(L[i]<(u?60:36)||n>70)return null;const c=A.map((a,j)=>({g:a,l:L[j],v:V[j]})),carte=L.map((l,j)=>[{m:j>i?j+(u?4:2):j,de:0,a:l,dec:0}]);let neufs;
  if(u){const w=rond(L[i]/3),p=rond((L[i]-w)/2),q=L[i]-p-w;neufs=[{g,l:p},{g:g+vers,l:prof,v:prof},{g,l:w},{g:g-vers,l:prof},{g,l:q}];carte[i]=[{m:i,de:0,a:p,dec:0},{m:i+2,de:p,a:p+w,dec:0},{m:i+4,de:p+w,a:L[i],dec:0}]}
  else{if(!dEquerre(A[s],g))return null;const p=rond(L[i]/2),meme=pareils(A[s],g+vers),l=L[s]+(meme?-prof:prof);if(l<12)return null;neufs=[{g,l:p},{g:g+vers,l:prof,v:prof},{g,l:L[i]-p}];carte[i]=[{m:i,de:0,a:p,dec:0},{m:i+2,de:p,a:L[i],dec:0}];
    c[s]={g:A[s],l,v:null};carte[s]=[{m:s>i?s+2:s,de:meme?prof:0,a:L[s],dec:meme?0:prof}]}
  c.splice(i,1,...neufs);return valable(batir(f,c),{carte,cote:i+1,ref:[i,i]})}
// Retirer le décroché ou l'avancée dont le côté `i` est le fond : les deux bouts de mur n'en font plus qu'un.
function lisser(f,r,i){
  const n=f.v.length,A=angles(f),V=acquis(f,r),L=r.L,k=j=>(j+n)%n,h=k(i-1),s=k(i+1);if(n<6)return null;
  const c=A.map((a,j)=>({g:a,l:L[j],v:V[j],de:[[j,0]]}));
  // `fondre` : les côtés d'une même droite se suivent ; ceux qui tombent disparaissent.
  const fondre=(l,tombe,change)=>{const t=l[0];c[t]={g:A[t],l:l.reduce((a,j)=>a+L[j],0),v:null,de:l.map((j,q)=>[j,l.slice(0,q).reduce((a,o)=>a+L[o],0)])};if(change)c[change.j]={...c[change.j],l:change.l,v:null,dec:change.dec};
    const morts=new Set([...l.slice(1),...tombe]),garde=[...Array(n).keys()].filter(j=>!morts.has(j)),carte=L.map(()=>[]);garde.forEach((j,m)=>{for(const[o,d]of c[j].de){const e=j===o&&c[j].dec||0;carte[o].push({m,de:e<0?-e:0,a:L[o],dec:d+Math.max(0,e)})}});
    return valable(batir(f,garde.map(j=>c[j])),{carte,cote:garde.indexOf(t),ref:[t,garde.indexOf(t)]})};
  if(pareils(A[h],A[s])&&dEquerre(A[i],A[h])){const q=k(i+2);if(!dEquerre(A[q],A[s])||q===h)return null;const meme=pareils(A[q],A[i]),l=L[q]+(meme?L[i]:-L[i]);return l<12?null:fondre([h,s],[i],{j:q,l,dec:meme?L[i]:-L[i]})}
  const a=k(i-2),b=k(i+2);if(n>=8&&opposes(A[h],A[s])&&dEquerre(A[i],A[h])&&pareils(A[a],A[i])&&pareils(A[b],A[i])&&Math.abs(L[h]-L[s])<12)return fondre([a,i,b],[h,s]);
  return null}
// Une forme modifiée n'est rendue que si elle tient encore debout.
function valable(f,o){const r=resoudre(f);return r.erreurs.length||croisement(r.pts)?null:{f,r,...o}}

// Le contour tel que le module l'attend : sens antihoraire. `noms[i]` : numéro de lettre du i-ième mur.
function contour(r){
  const n=r.pts.length,p=r.direct?r.pts:[r.pts[0],...r.pts.slice(1).reverse()],noms=[];
  for(let i=0;i<n;i++)noms.push(coteDe(r,r.direct?i:n-1-i));
  return{pts:p.flat(),noms};
}

// ── Pieds, pouces, fraction au 1/16 ──
const FR=['0','1/16','1/8','3/16','1/4','5/16','3/8','7/16','1/2','9/16','5/8','11/16','3/4','13/16','7/8','15/16'];
function decouper(v){let s=Math.round(Math.abs(v)*16);const pi=Math.floor(s/192);s-=pi*192;return{pi,po:Math.floor(s/16),fr:s%16,neg:v<0}}
function pieds(v){const{pi,po,fr,neg}=decouper(v);const p=fr?(po?po+' ':'')+FR[fr]:String(po);return(neg?'−':'')+(pi?pi+' pi':'')+(po||fr||!pi?(pi?' ':'')+p+' po':'')}
function pouces(v){const s=Math.round(v*16),e=Math.floor(s/16),f=s%16;return(f?(e?e+' ':'')+FR[f]:String(e))+' po'}
function plan(v){const{pi,po,fr}=decouper(v);return pi+"'-"+(fr?(po?po+' ':'')+FR[fr]:po)+'"'}

// ── Murs intérieurs ──
// Un mur intérieur garde sa place en fraction du plan (`f` : x0, y0, x1, y1), son angle `g`, ses bouts collés ou libres (`c`),
// et les cotes saisies : distance libre `d` du côté `s` (1 à gauche de son sens, -1 à droite), longueur `l`.
const PROF=5.5;
// L'épaisseur de chaque côté du contour, dans le sens antihoraire. Un mur existant (`r.nus`) reste au dehors : sa face suit la ligne.
const epais=(r,ep)=>{const n=r.pts.length;return r.pts.map((_,i)=>r.nus?.[coteDe(r,r.direct?i:n-1-i)]?0:ep)};
// `ep` : épaisseur des murs du contour au niveau dessiné.
function poserCloisons(r,liste,ep=PROF){
  const C=r.direct?r.pts:[r.pts[0],...r.pts.slice(1).reverse()],n=C.length,In=decaler(C,epais(r,ep)),faces=C.map((_,i)=>{const m=coteDe(r,r.direct?i:n-1-i);return{p:In[i],q:In[(i+1)%n],nom:lettre(m),mur:m}});
  const[mx,my]=cadreDe(r),sortie=[];
  // Distance d'un point à la première face rencontrée dans la direction `u`.
  const tirer=(p,u)=>{let t=1e9,f=null;for(const F of faces){const v=[F.q[0]-F.p[0],F.q[1]-F.p[1]],d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<1e-9)continue;const w=[F.p[0]-p[0],F.p[1]-p[1]],a=(w[0]*v[1]-w[1]*v[0])/d,b=(w[0]*u[1]-w[1]*u[0])/d;if(a>-1e-6&&b>-1e-6&&b<1+1e-6&&a<t){t=a;f=F}}return{t,f}};
  liste.forEach((c,k)=>{
    const g=c.g*Math.PI/180,u=c.g%90?[Math.cos(g),Math.sin(g)]:c.g===0?[1,0]:[0,1],m=[-u[1],u[0]],e=c.p===2?c.pt?.e||4.5:c.e||3.5;
    let P=[(c.f[0]+c.f[2])/2*mx,(c.f[1]+c.f[3])/2*my];const demi=Math.abs((c.f[2]-c.f[0])*mx*u[0]+(c.f[3]-c.f[1])*my*u[1])/2;
    if(c.d!=null){const h=tirer(P,[m[0]*c.s,m[1]*c.s]);if(h.f){const x=h.t-e/2-c.d;P=[P[0]+m[0]*c.s*x,P[1]+m[1]*c.s*x]}}
    // Un bout collé va jusqu'à la face d'en face ; en biais, il s'arrête à la première arête touchée.
    const bout=s=>{let t=1e9,f=null;for(const o of[0,e/2-.01,.01-e/2]){const h=tirer([P[0]+m[0]*o,P[1]+m[1]*o],[u[0]*s,u[1]*s]);if(h.t<t){t=h.t;f=h.f}}return{t,f}},A=bout(-1),B=bout(1);
    let a=c.c[0]?A.t:Math.min(demi,A.t),b=c.c[1]?B.t:Math.min(demi,B.t);
    if(c.l!=null){if(c.c[0]&&!c.c[1])b=Math.min(c.l-a,B.t);else if(c.c[1]&&!c.c[0])a=Math.min(c.l-b,A.t);else if(!c.c[0]&&!c.c[1]){const h=c.l/2;a=Math.min(h,A.t);b=Math.min(h,B.t)}}
    const G=tirer(P,m),D=tirer(P,[-m[0],-m[1]]),x0=P[0]-u[0]*a,y0=P[1]-u[1]*a,x1=P[0]+u[0]*b,y1=P[1]+u[1]*b,L=a+b,ok=L>=12&&L<1e5&&dansPoly(C,P);
    const q=(s,t)=>[x0+u[0]*s+m[0]*t,y0+u[1]*s+m[1]*t],coins=[q(0,-e/2),q(L,-e/2),q(L,e/2),q(0,e/2)];
    sortie.push({x0,y0,x1,y1,e,porteur:c.p===1,poutre:c.p===2,L,u,m,P,ok,coins,colle:[c.c[0]||a>=A.t-.01,c.c[1]||b>=B.t-.01],touche:[A.f,B.f].map((f,i)=>f&&(i?b>=B.t-.01:a>=A.t-.01)?f:null),dist:[{s:1,v:G.t-e/2,nom:G.f?.nom},{s:-1,v:D.t-e/2,nom:D.f?.nom}],nom:String(k+1)});
    if(ok){faces.push({p:coins[0],q:coins[1],nom:String(k+1),cloison:k},{p:coins[3],q:coins[2],nom:String(k+1),cloison:k})}
  });
  return sortie;
}
const dansPoly=(C,p)=>{let r=false;for(let i=0,n=C.length;i<n;i++){const a=C[i],b=C[(i+1)%n];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(p[1]-a[1])/(b[1]-a[1])*(b[0]-a[0]))r=!r}return r};
// D'un trait tracé dans la maison (en pouces) aux murs intérieurs qu'il dessine. `pres` : portée d'accrochage aux murs, en pouces.
function tracerCloisons(r,deja,trait,pres,ep=PROF){
  const red=redresser(trait.map(p=>[p[0],-p[1]]),false),C=r.direct?r.pts:[...r.pts].reverse(),[mx,my]=cadreDe(r),T=(red.ferme?[...red.pts,red.pts[0]]:red.pts).map(p=>[p[0],-p[1]]),neufs=[];
  for(let i=0;i+1<T.length;i++){let p=T[i],q=T[i+1];if(Math.hypot(q[0]-p[0],q[1]-p[1])<18)continue;
    let g=mod(Math.round(Math.atan2(q[1]-p[1],q[0]-p[0])*1800/Math.PI)/10);if(ecartAxe(g)<8)g=mod(Math.round(g/90)*90);if(g>=180){g-=180;[p,q]=[q,p]}
    // Coupe le trait là où il traverse un mur intérieur déjà posé.
    const u=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...u),t=[0];for(const c of deja){const v=[c.x1-c.x0,c.y1-c.y0],d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<1e-6)continue;const w=[c.x0-p[0],c.y0-p[1]],a=(w[0]*v[1]-w[1]*v[0])/d,b=(w[0]*u[1]-w[1]*u[0])/d;if(b>=0&&b<=1&&a*l>pres*.7&&(1-a)*l>pres*.7)t.push(a)}
    t.push(1);t.sort((a,b)=>a-b);
    for(let k=0;k+1<t.length;k++){const a=[p[0]+u[0]*t[k],p[1]+u[1]*t[k]],b=[p[0]+u[0]*t[k+1],p[1]+u[1]*t[k+1]],c={f:[a[0]/mx,a[1]/my,b[0]/mx,b[1]/my],g,c:[1,1],e:3.5,p:0};if(!dansPoly(C,[(a[0]+b[0])/2,(a[1]+b[1])/2]))continue;
      // Un bout proche d'un mur s'y colle ; sinon il reste libre.
      const z=poserCloisons(r,[...liste0(deja),...neufs,c],ep).pop(),bd=Math.hypot(b[0]-a[0],b[1]-a[1])/2;if(!z||!z.ok)continue;const s0=(z.P[0]-z.x0)*z.u[0]+(z.P[1]-z.y0)*z.u[1],s1=z.L-s0;c.c=[s0-bd<=pres?1:0,s1-bd<=pres?1:0];neufs.push(c)}}
  return neufs;
}
const liste0=d=>d.map(c=>c.src);

// ── Niveaux de formes différentes ──
// Le contour d'un autre niveau. Chaque côté du rez-de-chaussée recule de `dec[i]` pouces vers l'intérieur, ou avance si c'est négatif.
// Un côté réduit à rien disparaît, et deux côtés qui tombent sur la même droite n'en font plus qu'un, au nom du plus long.
// `part[i]` dit où se retrouve le côté `i` : le côté `m` qui le porte et sa distance `dec` au début de celui-ci, ou null.
// Une forme qui ne tient pas est signalée, jamais corrigée.
// `mini` : le plus court bout de mur permis.
function etager(r,dec,mini=12){
  const n=r.pts.length,cadre=cadreDe(r);
  if(!dec||!dec.some(v=>Math.abs(v||0)>.01))return{...r,erreurs:[],cadre,cote:r.pts.map((_,i)=>i),part:r.pts.map((_,i)=>({m:i,dec:0})),pareil:true};
  const P=decaler(r.pts,dec.map(v=>r.direct?v||0:-(v||0))),erreurs=[];
  let S=r.pts.map((a,i)=>{const b=r.pts[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],p=P[i],q=P[(i+1)%n];return{i,p,u,l:(q[0]-p[0])*u[0]+(q[1]-p[1])*u[1],de:[[i,0]]}}).filter(o=>Math.abs(o.l)>=.06);
  // Deux côtés de suite sur une même ligne n'en font qu'un. S'ils reviennent l'un sur l'autre, comme à l'avant d'un garage que
  // l'étage ne couvre pas, la pointe entre les deux ne borde rien : il reste ce que le plus long a de plus.
  for(let k=0;k<S.length&&S.length>3;){const a=S[k],b=S[(k+1)%S.length],c=a.u[0]*b.u[0]+a.u[1]*b.u[1];
    if(c>.9999&&a.l*b.l<0){const l=a.l+b.l,o=Math.abs(l)<.06?[]:l*a.l>0?[{...a,l}]:[{...b,p:a.p,l,de:b.de.map(([i,s])=>[i,s-Math.abs(a.l)])}];if(k+1<S.length)S.splice(k,2,...o);else{S.splice(k,1,...o);S.shift()}k=0;continue}
    if(a.l*b.l<=0||Math.abs(c)<.9999||c<0&&a.l<0){k++;continue}
    if(c<0){const l=a.l-b.l,o=Math.abs(l)<.06?[]:l>0?[{...a,l}]:[{...b,p:[b.p[0]+b.u[0]*a.l,b.p[1]+b.u[1]*a.l],l:-l,de:b.de.map(([i,s])=>[i,s-a.l])}];if(k+1<S.length)S.splice(k,2,...o);else{S.splice(k,1,...o);S.shift()}k=0;continue}
    const l=a.l+b.l,o={i:Math.abs(a.l)>=Math.abs(b.l)?a.i:b.i,p:a.p,u:a.u,l,de:[...a.de,...b.de.map(([i,s])=>[i,s+Math.abs(a.l)])]};if(k+1<S.length)S.splice(k,2,o);else{S[k]=o;S.shift();k--}}
  const pts=S.map(o=>[...o.p]),L=S.map(o=>Math.abs(o.l)),aire=pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2,part=Array(n).fill(null);
  for(const o of S)for(const[i,s]of o.de)part[i]={m:o.i,dec:s};
  if(S.length<3||aire>0!==r.direct||Math.abs(aire)<14400)erreurs.push({type:'vide'});
  else{const c=croisement(pts);if(c)erreurs.push({type:'croise',a:S[c[0]].i,b:S[c[1]].i});else S.forEach((o,j)=>{if(L[j]<mini-.01)erreurs.push({type:'bout',cote:o.i,l:L[j],a:S[(j+S.length-1)%S.length].i,b:S[(j+1)%S.length].i})})}
  return{pts,L,etat:S.map(o=>o.de.some(([i])=>r.etat[i]==='est')?'est':'ded'),erreurs,aire,direct:r.direct,cadre,cote:S.map(o=>o.i),part,pareil:false};
}
// Le contour `f` d'un niveau, chaque côté avancé de `e[j]` pouces vers le dehors. Aucun côté ne naît, ne disparaît ni ne se fond dans son voisin : deux
// côtés d'une même ligne, qui avancent ensemble, restent deux. `part` : un mur garde sa place le long de sa ligne ; le premier commence avec son côté.
function avancer(f,e){
  if(!e.some(v=>Math.abs(v||0)>.01))return f;
  const n=f.pts.length,P=decaler(f.pts,e.map(v=>f.direct?-(v||0):v||0)),u=f.pts.map((p,i)=>{const q=f.pts[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l]}),
    L=P.map((p,i)=>{const q=P[(i+1)%n];return(q[0]-p[0])*u[i][0]+(q[1]-p[1])*u[i][1]}),erreurs=[...f.erreurs],nom=i=>f.cote[(i+n)%n];
  if(!erreurs.length)L.forEach((l,i)=>{if(l<1)erreurs.push({type:'bout',cote:nom(i),l:Math.abs(l),a:nom(i-1),b:nom(i+1)})});
  if(!erreurs.length){const x=croisement(P);if(x)erreurs.push({type:'croise',a:nom(x[0]),b:nom(x[1])})}
  return{...f,pts:P,L:L.map(Math.abs),erreurs,aire:P.reduce((s,p,i)=>{const q=P[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)/2,pareil:false,
    part:f.part.map(t=>{if(!t||Math.abs(t.dec)<.01)return t;const j=f.cote.indexOf(t.m),a=f.pts[j],b=P[j];return{m:t.m,dec:t.dec+(a[0]-b[0])*u[j][0]+(a[1]-b[1])*u[j][1]}})};
}
// Le contour `A` sort-il de `B` ? Un pouce de jeu, aux coins comme au milieu des côtés.
const sortDe=(A,B)=>A.some((p,i)=>{const q=A[(i+1)%A.length];return[p,[(p[0]+q[0])/2,(p[1]+q[1])/2]].some(m=>!dansPoly(B,m)&&B.every((a,j)=>{const b=B[(j+1)%B.length],v=[b[0]-a[0],b[1]-a[1]],s=Math.max(0,Math.min(1,((m[0]-a[0])*v[0]+(m[1]-a[1])*v[1])/(v[0]*v[0]+v[1]*v[1]||1)));return Math.hypot(m[0]-a[0]-v[0]*s,m[1]-a[1]-v[1]*s)>1}))});
// Les morceaux du contour `A` qui ne suivent aucun côté du contour `B`.
function horsDe(A,B,jeu=1){
  const S=[];A.forEach((p,i)=>{const q=A[(i+1)%A.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.01)return;const u=[(q[0]-p[0])/L,(q[1]-p[1])/L],s=v=>(v[0]-p[0])*u[0]+(v[1]-p[1])*u[1],d=v=>Math.abs((v[0]-p[0])*u[1]-(v[1]-p[1])*u[0]);
    const pris=B.map((a,j)=>[a,B[(j+1)%B.length]]).filter(([a,b])=>d(a)<jeu&&d(b)<jeu).map(([a,b])=>[Math.min(s(a),s(b)),Math.max(s(a),s(b))]).sort((a,b)=>a[0]-b[0]);
    let t=0;for(const[a,b]of[...pris,[L,L]]){if(a-t>jeu)S.push([[p[0]+u[0]*t,p[1]+u[1]*t],[p[0]+u[0]*Math.min(a,L),p[1]+u[1]*Math.min(a,L)]]);t=Math.max(t,b)}});
  return S}
// Le point de `A`, hors de `B`, le plus loin de leurs bords : la place d'un mot ; `d`, sa distance au plus proche. Rien si `B` couvre `A`.
function coeurHors(A,B){
  const[x0,y0]=[0,1].map(k=>Math.min(...A.map(p=>p[k]))),[x1,y1]=[0,1].map(k=>Math.max(...A.map(p=>p[k]))),bords=[A,B].flatMap(P=>P.map((p,i)=>[p,P[(i+1)%P.length]]));let m=null;
  for(let i=1;i<40;i++)for(let j=1;j<40;j++){const p=[x0+(x1-x0)*i/40,y0+(y1-y0)*j/40];if(!dansPoly(A,p)||dansPoly(B,p))continue;
    const d=Math.min(...bords.map(([a,b])=>{const v=[b[0]-a[0],b[1]-a[1]],t=Math.max(0,Math.min(1,((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/(v[0]*v[0]+v[1]*v[1]||1)));return Math.hypot(p[0]-a[0]-v[0]*t,p[1]-a[1]-v[1]*t)}));if(!m||d>m.d+.01)m={p,d}}
  return m}
// De combien reculer le côté `i` pour l'aligner sur chaque autre côté qui lui est parallèle : [{i, d}], du plus proche au plus loin.
// `deux` : aussi ceux qui regardent de l'autre côté.
function alignements(r,i,deux){
  const n=r.pts.length,N=j=>{const a=r.pts[j],b=r.pts[(j+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=r.direct?1:-1;return{a,m:[-(b[1]-a[1])/l*s,(b[0]-a[0])/l*s]}},o=N(i),s=[];
  for(let j=0;j<n;j++){if(j===i)continue;const q=N(j),c=q.m[0]*o.m[0]+q.m[1]*o.m[1];if((deux?Math.abs(c):c)<.9999)continue;const d=(q.a[0]-o.a[0])*o.m[0]+(q.a[1]-o.a[1])*o.m[1];if(Math.abs(d)>.05)s.push({i:j,d})}
  return s.sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))}

// ── Escalier ──
const antihoraire=r=>r.direct?r.pts:[r.pts[0],...r.pts.slice(1).reverse()];
// Les faces intérieures d'un niveau : celles du contour, puis les quatre faces de chaque mur intérieur.
function facesDe(r,Z,ep){
  const C=antihoraire(r),n=C.length,In=decaler(C,epais(r,ep)),F=C.map((_,i)=>({p:In[i],q:In[(i+1)%n],nom:lettre(coteDe(r,r.direct?i:n-1-i))}));
  for(const z of Z)if(z.ok)for(let i=0;i<4;i++)F.push({p:z.coins[i],q:z.coins[(i+1)%4],nom:z.nom});return F}
function tirerVers(F,p,u){let t=1e9,f=null;for(const o of F){const v=[o.q[0]-o.p[0],o.q[1]-o.p[1]],d=u[0]*v[1]-u[1]*v[0];if(Math.abs(d)<1e-9)continue;const w=[o.p[0]-p[0],o.p[1]-p[1]],a=(w[0]*v[1]-w[1]*v[0])/d,b=(w[0]*u[1]-w[1]*u[0])/d;if(a>-1e-6&&b>-1e-6&&b<1+1e-6&&a<t){t=a;f=o}}return{t,f}}
// Place un escalier d'emprise `w` × `h`. `e.p` : son centre, en fraction du plan ; `e.x` et `e.y` : une distance `d` imposée du
// côté `s` (-1 vers la gauche ou le bas, 1 vers la droite ou le haut). Rend l'emprise et les distances libres des quatre côtés.
function poserEscalier(r,F,w,h,e){
  const[mx,my]=cadreDe(r),c=[e.p[0]*mx,e.p[1]*my],t=[w,h];
  const libre=(k,s)=>{let m={t:1e9,f:null};for(const o of[0,t[1-k]/2-.3,.3-t[1-k]/2]){const q=tirerVers(F,k?[c[0]+o,c[1]]:[c[0],c[1]+o],k?[0,s]:[s,0]);if(q.t<m.t)m=q}return m};
  for(let i=0;i<2;i++)for(const k of[0,1]){const a=e[k?'y':'x'];if(!a)continue;const m=libre(k,a.s);if(m.f)c[k]+=a.s*(m.t-t[k]/2-a.d)}
  return{x0:c[0]-w/2,y0:c[1]-h/2,x1:c[0]+w/2,y1:c[1]+h/2,c,dist:[[0,-1],[0,1],[1,-1],[1,1]].map(([k,s])=>{const m=libre(k,s);return{axe:k?'y':'x',s,v:m.t-t[k]/2,nom:m.f?.nom}})}}
// Un rectangle tient-il dans les murs du contour ?
function contenu(r,ep,B,jeu=.15){const In=decaler(antihoraire(r),epais(r,ep)),b=[B.x0+jeu,B.y0+jeu,B.x1-jeu,B.y1-jeu],n=In.length;return dansPoly(In,[(b[0]+b[2])/2,(b[1]+b[3])/2])&&!In.some((p,i)=>dansBoite(p,In[(i+1)%n],b)>.05)}
// Un rectangle droit touche-t-il un mur intérieur, donné par ses quatre coins ?
function touche(B,Q,jeu=.15){const b=[[B.x0+jeu,B.y0+jeu],[B.x1-jeu,B.y0+jeu],[B.x1-jeu,B.y1-jeu],[B.x0+jeu,B.y1-jeu]];for(const P of[b,Q])for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4],n=[q[1]-p[1],p[0]-q[0]],s=l=>{let a=1e9,z=-1e9;for(const v of l){const d=n[0]*v[0]+n[1]*v[1];a=Math.min(a,d);z=Math.max(z,d)}return[a,z]},[a0,a1]=s(b),[c0,c1]=s(Q);if(a1<=c0+1e-6||c1<=a0+1e-6)return false}return true}

// Les faces intérieures : contour antihoraire repoussé de `e` vers l'intérieur (à l'extérieur si `e` est négatif).
function decaler(pts,e){
  const n=pts.length,u=pts.map((p,i)=>{const q=pts[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l]});
  // `e` : un seul décalage, ou un par côté.
  const d=i=>Array.isArray(e)?e[i]:e;
  return pts.map((p,i)=>{const h=(i+n-1)%n,a=u[h],b=u[i],s=a[0]*b[1]-a[1]*b[0],c=a[0]*b[0]+a[1]*b[1],k=Math.abs(s)<1e-3?0:(d(h)-d(i)*c)/s,f=d(i);return[p[0]+b[0]*k-b[1]*f,p[1]+b[1]*k+b[0]*f]});
}
// Deux côtés qui se suivent sur une même ligne.
const alignes=(A,i)=>{const t=mod(A[(i+1)%A.length]-A[i]);return t<.6||t>359.4};
// Ce que chaque côté de la forme `f` gagne en longueur quand il avance de `e[i]` pouces vers le dehors, et ses voisins du leur : des directions seules, donc
// vrai même si les cotes ne ferment pas.
function gains(f,e){
  const A=angles(f),n=A.length,t=A.map((a,i)=>{const v=mod(A[(i+1)%n]-a);return v>180?v-360:v}),sens=t.reduce((s,v)=>s+v,0)<0?-1:1,g=Array(n).fill(0);
  t.forEach((v,i)=>{const j=(i+1)%n,s=Math.sin(v*Math.PI/180)*sens,c=Math.cos(v*Math.PI/180);if(alignes(A,i)||Math.abs(s)<1e-3)return;g[i]+=(e[j]-c*e[i])/s;g[j]+=(e[i]-c*e[j])/s});
  // Au millionième : de quoi revenir au même nombre quand on change d'avis.
  return g.map(v=>Math.round(v*1e6)/1e6)}
// Longueur d'un segment prise dans une boîte.
function dansBoite(p,q,B){
  let a=0,b=1;const d=[q[0]-p[0],q[1]-p[1]];
  for(const k of[0,1]){if(Math.abs(d[k])<1e-9){if(p[k]<B[k]||p[k]>B[k+2])return 0;continue}let u=(B[k]-p[k])/d[k],v=(B[k+2]-p[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}
  return b>a?(b-a)*Math.hypot(...d):0;
}
// Place le plan dans un cadre `w` × `h`, puis chaque lettre et sa cote près de son mur, sans chevauchement.
// `bas` : hauteur réservée aux boutons ; `obstacles` : boîtes que les étiquettes évitent.
// La partie visible d'un segment dans le cadre `c` = [x0, y0, x1, y1], ou rien.
function visible(p,q,c){let a=0,b=1;for(const k of[0,1]){const d=q[k]-p[k],lo=c[k]-p[k],hi=c[k+2]-p[k];if(Math.abs(d)<1e-9){if(lo>0||hi<0)return null;continue}const u=Math.min(lo/d,hi/d),v=Math.max(lo/d,hi/d);a=Math.max(a,u);b=Math.min(b,v)}
  return b>a?[[p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a],[p[0]+(q[0]-p[0])*b,p[1]+(q[1]-p[1])*b]]:null}
// `loupe` grossit le dessin autour du centre du cadre : chaque lettre se place alors sur la partie visible de son mur.
// `avec` : d'autres points à garder dans le cadre, comme le contour du rez-de-chaussée sous celui d'un étage. `petit` : des lettres de petite taille ; `mur` : l'épaisseur des murs ; `mg` : la place à laisser à gauche.
// `fixe` : une mise en place d'avant, à garder telle quelle pendant qu'on tire un mur. `evite` : des plates-formes contre les murs, [x0, y0, x1, y1] sur le plan.
// Une étiquette s'en écarte le long de son mur ; quand la plate-forme le prend tout entier, elle y entre au complet plutôt que d'en couper le bord.
function mettre(r,textes,w,h,{mt=46,mb=46,mg=0,marge=0,bas=0,obstacles=[],evite=[],loupe=null,avec=[],petit=false,fixe=null,mur=PROF}={}){
  const pts=r.pts,n=pts.length,T_=[...pts,...avec],xg=Math.min(...T_.map(p=>p[0])),yb=Math.min(...T_.map(p=>p[1])),xd=Math.max(...T_.map(p=>p[0])),yh=Math.max(...T_.map(p=>p[1])),mx=Math.max(xd-xg,1),my=Math.max(yh-yb,1),large=t=>t.length*7.7+4,borne=(v,a,b)=>Math.min(b,Math.max(a,v));
  const seg=i=>[pts[i],pts[(i+1)%n]],sens=r.direct?1:-1,dehors=i=>{const[p,q]=seg(i),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[1]-p[1])/l*sens,-(q[0]-p[0])/l*sens]};
  // Marges : la place des étiquettes de chaque bord.
  const bord=(v,s)=>borne(Math.max(30,...textes.map((t,i)=>{const[p,q]=seg(i);return dehors(i)[0]*s>.3&&Math.abs((p[0]+q[0])/2-v)<mx*.12?large(t):0}))+14,44,124);
  const ml=bord(xg,-1)+marge+mg,mr=bord(xd,1)+marge,{k:gros=1,x:lx=0,y:ly=0}=loupe||{},z1=Math.max(1e-4,Math.min((w-ml-mr)/mx,(h-mt-mb)/my)),z=fixe?fixe.z:z1*gros,ox=w/2+(ml+(w-ml-mr-mx*z1)/2-w/2)*gros+lx,oy=h/2+(mt+(h-mt-mb-my*z1)/2-h/2)*gros+ly,X=fixe?fixe.X:v=>ox+(v-xg)*z,Y=fixe?fixe.Y:v=>oy+(yh-v)*z;
  const ep=Math.max(mur*z,5),R=petit||Math.min(mx,my)*z<125?11:15,E=pts.map(p=>[X(p[0]),Y(p[1])]),es=i=>[E[i],E[(i+1)%n]];
  const commun=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0])+3)*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])+3);
  const loin=[{c:0,B:[-999,-999,-998,-998],col:2,cx:-999,cy:-999}],plates=evite.map(([a,b,c,d])=>[X(a),Y(d),X(c),Y(b)]);
  const places=pts.map((_,i)=>{const vu=gros>1?visible(...es(i),[6,6,w-6,h-6]):es(i);if(!vu)return loin;const[p,q]=vu,d=dehors(i),o=[d[0],-d[1]],hz=Math.abs(o[1])>.5,tw=large(textes[i]),L=[];
    for(const cote of[1,-1])for(const f of[.5,.35,.65,.2,.8,.06,.94])for(const col of[0,1,2]){const W=col===2?2*R:col?Math.max(2*R,tw):2*R+4+tw,H=col===1?2*R+20:2*R,g=cote>0?9:ep+6,k=cote*(g+Math.abs(o[0])*W/2+Math.abs(o[1])*H/2);
      let cx=p[0]+(q[0]-p[0])*f+o[0]*k,cy=p[1]+(q[1]-p[1])*f+o[1]*k;if(Math.abs(o[1])>.98)cx=borne(cx,W/2+3,w-W/2-3);if(Math.abs(o[0])>.98)cy=borne(cy,H/2+3,h-bas-H/2-3);const B=[cx-W/2,cy-H/2,cx+W/2,cy+H/2];
      let c=Math.abs(f-.5)*24+(cote<0?40:0)+(col===2?70:col===(hz?0:1)?0:7)+1e3*(Math.max(0,3-B[0])+Math.max(0,B[2]-w+3)+Math.max(0,3-B[1])+Math.max(0,B[3]-h+bas+3));for(const b of obstacles)c+=50*commun(B,b);for(const b of plates)if(commun(B,b))c+=B[0]>b[0]&&B[1]>b[1]&&B[2]<b[2]&&B[3]<b[3]?28:36;
      for(let j=0;j<n;j++)if(j!==i)c+=220*dansBoite(...es(j),[B[0]-2,B[1]-2,B[2]+2,B[3]+2]);L.push({c,B,col,cx,cy})}
    return L});
  const nat=pts.map((_,i)=>i),ordres=[[...nat].sort((a,b)=>r.L[a]-r.L[b]),[...nat].sort((a,b)=>r.L[b]-r.L[a]),...nat.flatMap(i=>{const t=[...nat.slice(i),...nat.slice(0,i)];return[t,[...t].reverse()]})];let choix=null;
  for(const O of ordres){const P=[];let T=0;for(const i of O){let m=null,mc=1e12;for(const e of places[i]){let c=e.c;for(const j in P)c+=50*commun(e.B,P[j].B);if(c<mc){mc=c;m=e}}P[i]=m;T+=mc}if(!choix||T<choix.T)choix={T,P}}
  return{X,Y,z,ep,R,E,dehors,places:choix.P.map((m,i)=>{const gx=m.col?m.cx:m.B[0]+R,gy=m.col===1?m.B[1]+R:m.cy;return{col:m.col,gx,gy,i:coteDe(r,i),nom:lettre(coteDe(r,i)),texte:m.col<2?textes[i]:'',tx:m.col?m.cx:gx+R+5,ty:m.col?m.B[3]-3:gy+6}})};
}

// De combien un point s'avance sous un toit, mesuré depuis l'égout le plus proche : c'est ce qui donne la hauteur du versant au-dessus de lui.
// `sortes[i]` vaut 0 quand le côté qui part du point `i` est un égout.
function avancee(pts,sortes,p){let m=Infinity;pts.forEach((a,i)=>{if(sortes[i])return;const b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];m=Math.min(m,Math.max(Math.abs((p[1]-a[1])*u[0]-(p[0]-a[0])*u[1]),-s,s-l))});return m}

// Le symbole d'une porte ou d'une ouverture intérieure sur un plan, dans le repère de son mur : `s` le long du mur depuis le début de l'ouverture,
// de 0 à `l`, et `t` en travers depuis l'axe du mur, d'épaisseur `e`. `o` : 1, la porte s'ouvre du côté des `t` positifs ; 2, ses pentures, ou sa
// poche, sont au bout de l'ouverture. Rend des lignes : `p` leurs points, `v` un vantail, `d` un trait interrompu.
function vantaux(sorte,l,e,o=0){
  const j=Math.min(1.25,l*.06),W=l-2*j,S=s=>o&2?l-s:s,T=t=>o&1?e/2+t:-e/2-t,r=[],ligne=(p,q={})=>r.push({p,...q});
  const battant=(s,sens,w)=>{ligne([[S(s),T(0)],[S(s),T(w)]],{v:1});ligne(Array.from({length:13},(_,i)=>{const a=i*Math.PI/24;return[S(s+sens*w*Math.sin(a)),T(w*Math.cos(a))]}))};
  const plis=(s,sens,w)=>{const c=w/2*Math.cos(.95);ligne([[S(s),T(0)],[S(s+sens*c),T(w/2*Math.sin(.95))],[S(s+sens*2*c),T(0)]],{v:1})};
  if(sorte==='battante')battant(j,1,W);
  else if(sorte==='double'){battant(j,1,W/2);battant(l-j,-1,W/2)}
  else if(sorte==='pliante'){if(l<42)plis(j,1,W);else{plis(j,1,W/2);plis(l-j,-1,W/2)}}
  else if(sorte==='coulissante'){ligne([[0,-e/4],[l/2+1.5,-e/4]],{v:1});ligne([[l/2-1.5,e/4],[l,e/4]],{v:1})}
  // Une porte escamotable entre dans le mur : la poche occupe la moitié de l'ouverture brute.
  else if(sorte==='escamotable'){for(const t of[-e/2,e/2])ligne([[S(0),t],[S(l/2),t]]);ligne([[S(l/2),-e/2],[S(l/2),e/2]]);ligne([[S(j),0],[S(l/2),0]],{d:1});ligne([[S(l/2),0],[S(l/2+W*.3),0]],{v:1})}
  else for(const t of[-e/2,e/2])ligne([[0,t],[l,t]],sorte==='guichet'?{}:{d:1});
  return r}
const api={vantaux,avancee,epais,sortDe,horsDe,coeurHors,reperes,couper,lisser,avale,etager,avancer,alignements,coteDe,cadreDe,antihoraire,facesDe,poserEscalier,contenu,touche,mettre,decaler,gains,alignes,redresser,croisement,forme,resoudre,contour,angles,inclinaison,incliner,poserCloisons,tracerCloisons,dansPoly,lettre,FR,decouper,pieds,pouces,plan};
if(typeof module!=='undefined')module.exports=api;else racine.Dessin=api;
})(typeof window!=='undefined'?window:globalThis);
