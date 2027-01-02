// La visite à pied : où l'on peut marcher dans la maison et autour, et à quelle hauteur sont les pieds. Rien ici ne dessine.
// Mesures en pouces ; x vers l'est, y vers le nord, z vers le haut, zéro sur le dessus du plancher du rez-de-chaussée.
(function(racine){
'use strict';
// RAYON : la demi-largeur du visiteur. YEUX : la hauteur de ses yeux. SEUIL : sur combien de pouces on monte du terrain à une porte.
const RAYON=9,YEUX=65,SEUIL=54,LOIN=1800,borne=(v,a,b)=>Math.min(b,Math.max(a,v));
const dedans=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
// Un point vu depuis un mur : `s` le long du mur, `t` à sa gauche, où se trouve son épaisseur.
const local=(m,x,y)=>{const a=x-m.o[0],b=y-m.o[1];return[a*m.u[0]+b*m.u[1],-a*m.u[1]+b*m.u[0]]},monde_=(m,s,t)=>[m.o[0]+m.u[0]*s-m.u[1]*t,m.o[1]+m.u[1]*s+m.u[0]*t];
const boite=r=>({o:[r.x0,r.y0],u:[1,0],a:0,b:r.x1-r.x0,e:r.y1-r.y0});

// Ce qu'il faut savoir de la maison pour y marcher.
// `niveaux` : { k : {z, contour, murs, escs, venus, bas} }, avec murs = [{o, u, l, e, portes:[[a, b]], contour}] ; les `escs` partent du niveau, les `venus` y arrivent ;
// `bas`, s'il y en a : là où le plafond est trop bas pour passer, mesuré comme un mur.
// Un escalier : {k, K, z, r, giron, large, zPalier, palier, volees:[{o, u, e, base, n}], trous}. `sol` : la hauteur du terrain. `plates` : les terrasses du
// rez-de-chaussée, {o, u, a, b, prof, z, esc:{cote, coins}}, mesurées le long du mur et vers le dehors.
function monde(niveaux,sol,plates=[]){
  const M={niv:niveaux,sol,plates:plates.map(T=>{const sd=p=>placeSur(T,...p),E=T.esc?.coins.map(sd);return{...T,esc:E&&{cote:T.esc.cote,s0:Math.min(...E.map(p=>p[0])),s1:Math.max(...E.map(p=>p[0])),d0:Math.min(...E.map(p=>p[1])),d1:Math.max(...E.map(p=>p[1]))}}}),ordre:Object.keys(niveaux).map(Number)},X=niveaux[0].contour.map(p=>p[0]),Y=niveaux[0].contour.map(p=>p[1]);
  M.cadre=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];
  for(const k of M.ordre){const N=niveaux[k];N.k=k;N.blocs=[];N.escs||=N.esc?[N.esc]:[];N.venus||=N.venu?[N.venu]:[];
    for(const m of N.murs){let s=0;for(const[a,b]of[...m.portes].sort((p,q)=>p[0]-q[0])){if(a>s)N.blocs.push({o:m.o,u:m.u,e:m.e,a:s,b:a});s=Math.max(s,b)}if(s<m.l)N.blocs.push({o:m.o,u:m.u,e:m.e,a:s,b:m.l})}
    for(const m of N.bas||[])N.blocs.push({o:m.o,u:m.u,e:m.e,a:0,b:m.l});
    // Le dessous d'un escalier, là où la tête n'y passe pas ; et le vide d'une trémie, pour qui marche à l'étage.
    for(const E of N.escs){for(const v of E.volees){const a=v.base?0:E.giron,b=Math.min((v.n-1)*E.giron+.75,((76+12)/E.r-v.base-.5)*E.giron);if(b>a+1)N.blocs.push({...boite(volee(E,v,a,b,0)),esc:E})}if(E.palier&&E.zPalier<88)N.blocs.push({...boite(E.palier),esc:E})}
    for(const E of N.venus)for(const t of E.trous)N.blocs.push({...boite(t),esc:E,trou:true})}
  // On ne monte sur une terrasse, et on n'en descend, que par son escalier ou sa porte, à moins qu'elle soit presque au sol.
  for(const T of M.plates)if(T.z-sol>12){const E=T.esc,dehors_=[T.u[1],-T.u[0]],P=(s,d)=>[T.o[0]+T.u[0]*s+dehors_[0]*d,T.o[1]+T.u[1]*s+dehors_[1]*d],bord=(o,u,l,v)=>{for(const[a,b]of v?[[0,v[0]],[v[1],l]]:[[0,l]])if(b>a+1)niveaux[0].blocs.push({o,u,e:2,a,b})};
    bord(P(T.a,T.prof),T.u,T.b-T.a,E?.cote===1&&[E.s0-T.a,E.s1-T.a]);for(const[c,s]of[[2,T.a],[3,T.b]])bord(P(s,0),dehors_,T.prof,E?.cote===c&&[E.d0,E.d1])}
  for(const k of M.ordre)for(const E of niveaux[k].escs)E.zones=zones(E);
  return M}

// Un point, le long du mur d'une terrasse et vers le dehors ; puis la hauteur qu'elle donne aux pieds, ou rien.
function placeSur(T,x,y){const a=x-T.o[0],b=y-T.o[1];return[a*T.u[0]+b*T.u[1],a*T.u[1]-b*T.u[0]]}
function surPlate(M,x,y){let h=null;for(const T of M.plates){const[s,d]=placeSur(T,x,y),E=T.esc;if(s>=T.a&&s<=T.b&&d>=0&&d<=T.prof)h=Math.max(h??T.z,T.z);
  else if(E&&s>=E.s0&&s<=E.s1&&d>=E.d0&&d<=E.d1){const t=E.cote===1?(d-E.d0)/(E.d1-E.d0):E.cote===2?(E.s1-s)/(E.s1-E.s0):(s-E.s0)/(E.s1-E.s0);h=Math.max(h??M.sol,T.z+(M.sol-T.z)*borne(t,0,1))}}return h}
// Le rectangle d'une volée, de `a` à `b` pouces de sa première contremarche, `r` pouces en dedans de ses côtés.
function volee(E,v,a,b,r){const p=(s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t],q=p(a,r),w=p(b,E.large-r);return{x0:Math.min(q[0],w[0]),y0:Math.min(q[1],w[1]),x1:Math.max(q[0],w[0]),y1:Math.max(q[1],w[1])}}
// Où l'on peut mettre les pieds dans un escalier : ses volées et son palier, en dedans de leurs côtés.
function zones(E){const r=Math.min(RAYON,E.large/2-4),n=E.volees.length,Z=E.volees.map((v,i)=>volee(E,v,i?-(r+4):-E.giron,(v.n-1)*E.giron+(i<n-1?r+4:E.giron),r));if(E.palier)Z.push({x0:E.palier.x0+r,y0:E.palier.y0+r,x1:E.palier.x1-r,y1:E.palier.y1-r});return Z}
const placeDans=(E,v,x,y)=>[(x-v.o[0])*v.u[0]+(y-v.o[1])*v.u[1],(x-v.o[0])*v.e[0]+(y-v.o[1])*v.e[1]];
// La hauteur des pieds dans un escalier, au-dessus de son plancher de départ : la ligne des nez de marche, et le plat du palier.
function monter(E,x,y){
  const L=E.palier;if(L&&x>=L.x0&&x<=L.x1&&y>=L.y0&&y<=L.y1)return E.zPalier;let m=null;
  for(const v of E.volees){const[s,t]=placeDans(E,v,x,y),d=Math.max(0,-E.giron-s,s-(v.n-1)*E.giron-E.giron,-t,t-E.large);if(!m||d<m.d)m={d,h:borne((v.base+s/E.giron+.5)*E.r,v.base*E.r,(v.base+v.n)*E.r)}}
  return m.h}

// Repousse le visiteur hors de ce qu'il touche.
function degager(N,x,y,sans){
  for(let tour=0;tour<4;tour++){let bouge=false;
    for(const m of N.blocs){if(sans&&m.esc===sans)continue;const[s,t]=local(m,x,y),cs=borne(s,m.a,m.b),ct=borne(t,0,m.e),ds=s-cs,dt=t-ct,d=Math.hypot(ds,dt);if(d>=RAYON-1e-6)continue;
      let p;if(d>1e-6)p=[cs+ds*RAYON/d,ct+dt*RAYON/d];else{const f=[[s-m.a,[m.a-RAYON,t]],[m.b-s,[m.b+RAYON,t]],[t,[s,-RAYON]],[m.e-t,[s,m.e+RAYON]]].sort((a,b)=>a[0]-b[0])[0];p=f[1]}
      [x,y]=monde_(m,...p);bouge=true}
    if(!bouge)break}
  return[x,y]}

// Dans un garage plus bas, {maison, z} : le contour de la maison sans lui, et la hauteur de sa dalle.
const auGarage=(N,x,y)=>!!N.garage&&dedans(N.contour,x,y)&&!dedans(N.garage.maison,x,y);
// Le niveau du sol sous les pieds, hors d'un escalier. Dehors, on monte au plancher en approchant d'une porte ; du garage à la maison aussi.
function plancher(M,e){const N=M.niv[e.k];
  if(auGarage(N,e.x,e.y)){let h=N.garage.z;for(const m of N.murs)if(!m.contour)for(const[a,b]of m.portes){if(auGarage(N,...monde_(m,(a+b)/2,-2))===auGarage(N,...monde_(m,(a+b)/2,m.e+2)))continue;const[s,t]=local(m,e.x,e.y),d=Math.hypot(Math.max(a-s,s-b,0),Math.max(-t,t-m.e,0));if(d<SEUIL)h=Math.max(h,N.garage.z+(N.z-N.garage.z)*borne((1-d/SEUIL)*1.25,0,1))}return h}
  if(e.k||dedans(N.contour,e.x,e.y))return N.z;let h=Math.max(M.sol,surPlate(M,e.x,e.y)??M.sol);
  for(const m of N.murs)if(m.contour)for(const[a,b]of m.portes){const[s,t]=local(m,e.x,e.y),d=Math.hypot(Math.max(a-s,s-b,0),Math.max(-t,0)),z=auGarage(N,...monde_(m,(a+b)/2,m.e+2))?N.garage.z:N.z;if(t<m.e&&d<SEUIL)h=Math.max(h,M.sol+(z-M.sol)*borne((1-d/SEUIL)*1.25,0,1))}
  return h}
const pieds=(M,e)=>e.esc?e.esc.z+monter(e.esc,e.x,e.y):plancher(M,e);
const dehors=(M,e)=>!e.esc&&!e.k&&!dedans(M.niv[0].contour,e.x,e.y);

// Un petit pas de (dx, dy). Les murs arrêtent ou font glisser ; un escalier se prend par ses bouts.
function pas(M,e,dx,dy){
  let x=e.x+dx,y=e.y+dy;
  if(e.esc){const E=e.esc;let m=null;for(const z of E.zones){const p=[borne(x,z.x0,z.x1),borne(y,z.y0,z.y1)],d=Math.hypot(p[0]-x,p[1]-y);if(!m||d<m.d)m={d,p}}[x,y]=m.p;
    const a=E.volees[0],b=E.volees[E.volees.length-1],[s]=placeDans(E,a,x,y),[w,t]=placeDans(E,b,x,y),sur=t>=0&&t<=E.large;
    // En bas, au pied de la première marche ; en haut, sur le plancher d'arrivée.
    if(s<-E.giron*.5&&monter(E,x,y)<E.r*.75)return{...e,x,y,esc:null,k:E.k};
    if(w>(b.n-.5)*E.giron&&sur)return{...e,x,y,esc:null,k:E.K};
    return{...e,x,y}}
  const N=M.niv[e.k];
  for(const E of N.escs){const v=E.volees[0],[s,t]=placeDans(E,v,x,y);if(s>-RAYON-2&&s<E.giron*1.5&&t>2&&t<E.large-2&&dx*v.u[0]+dy*v.u[1]>.2*Math.hypot(dx,dy))return pas(M,{...e,x,y,esc:E},Math.max(0,-E.giron*.4-s)*v.u[0],Math.max(0,-E.giron*.4-s)*v.u[1])}
  for(const E of N.venus){const v=E.volees[E.volees.length-1],[s,t]=placeDans(E,v,x,y),f=(v.n-1)*E.giron;if(s<f+RAYON+2&&s>f-E.giron&&t>2&&t<E.large-2&&dx*v.u[0]+dy*v.u[1]<-.2*Math.hypot(dx,dy)){const r=Math.max(0,s-f-E.giron*.4);return pas(M,{...e,x,y,esc:E},-r*v.u[0],-r*v.u[1])}}
  [x,y]=degager(N,x,y);const C=M.cadre;return{...e,x:borne(x,C[0]-LOIN,C[2]+LOIN),y:borne(y,C[1]-LOIN,C[3]+LOIN)}}
// Marche de (dx, dy), par petits pas : on ne traverse jamais un mur. Les pieds suivent tout de suite ; l'œil les rejoint dans `suivre`.
function marcher(M,e,dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));let v=e;for(let i=0;i<n;i++)v=pas(M,v,dx/n,dy/n);return v}
// L'œil monte et descend sans à-coup : `z` rejoint les pieds en un cinquième de seconde.
function suivre(M,e,dt){const but=pieds(M,e),z=e.z==null||dt==null?but:but+(e.z-but)*Math.exp(-dt*11);return Math.abs(z-but)<.05?{...e,z:but}:{...e,z}}
const pose=(M,e)=>Math.abs(pieds(M,e)-e.z)<.05;

// Ce qu'on a de libre devant soi, jusqu'à `max` pouces.
function libre(M,k,x,y,dx,dy,max=600){const N=M.niv[k];for(let d=4;d<max;d+=4){const p=x+dx*d,q=y+dy*d;if(N.blocs.some(m=>{const[s,t]=local(m,p,q);return s>m.a-2&&s<m.b+2&&t>-2&&t<m.e+2}))return d}return max}
const cap=(dx,dy)=>Math.atan2(-dx,dy);

// Entre dans un niveau : près de son cœur, tourné vers la plus longue vue, le dos reculé.
function entrer(M,k,coeur){
  const N=M.niv[k];let[x,y]=degager(N,...coeur),m=null;
  if(!dedans(N.contour,x,y)){const c=N.contour,g=[c.reduce((s,p)=>s+p[0],0)/c.length,c.reduce((s,p)=>s+p[1],0)/c.length];[x,y]=degager(N,...g)}
  for(let i=0;i<32;i++){const a=i*Math.PI/16,dx=-Math.sin(a),dy=Math.cos(a),d=libre(M,k,x,y,dx,dy);if(!m||d>m.d+2)m={d,dx,dy}}
  const r=borne(libre(M,k,x,y,-m.dx,-m.dy)-RAYON-6,0,110),e=marcher(M,{x,y,k,esc:null},-m.dx*r,-m.dy*r);return{...suivre(M,e),tour:cap(m.dx,m.dy)}}
// Arrive par dehors, à quelque distance d'une porte du rez-de-chaussée, tourné vers elle ; sans porte, devant le plus long mur.
function arriver(M){
  const N=M.niv[0],C=N.murs.filter(m=>m.contour),P=C.flatMap(m=>m.portes.map(([a,b])=>({m,s:(a+b)/2,l:b-a}))).sort((a,b)=>(a.l>60)-(b.l>60)||a.m.o[1]+a.m.u[1]*a.s-(b.m.o[1]+b.m.u[1]*b.s)),{m,s}=P[0]||C.map(m=>({m,s:m.l/2})).sort((a,b)=>b.m.l-a.m.l)[0];
  let r=null;for(const d of[330,260,200,140,90,40]){const[x,y]=monde_(m,s,-d),[a,b]=degager(N,x,y);if(!dedans(N.contour,x,y)&&Math.hypot(a-x,b-y)<1){r=[x,y];break}}
  const[x,y]=r||degager(N,...monde_(m,s,-30));return{...suivre(M,{x,y,k:0,esc:null}),tour:cap(-m.u[1],m.u[0])}}
// Pose le visiteur à un point du plan, au niveau `k`.
function poser(M,k,x,y){const[a,b]=degager(M.niv[k],x,y);return suivre(M,{x:a,y:b,k,esc:null})}

const api={RAYON,YEUX,monde,marcher,suivre,pose,pieds,dehors,libre,entrer,arriver,poser,dedans,cap};
if(typeof module!=='undefined')module.exports=api;else racine.Visite=api;
})(typeof window!=='undefined'?window:globalThis);
