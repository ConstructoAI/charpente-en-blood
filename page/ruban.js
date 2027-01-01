// Le ruban à mesurer : où un point du plan s'accroche. Rien que des calculs, pour pouvoir les vérifier à part.
(function(racine){
'use strict';
const long=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
// Le pied de la perpendiculaire de `p` à la droite `a`–`b`, et sa place le long d'elle.
const pied=(p,a,b)=>{const l=long(a,b)||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];return{p:[a[0]+u[0]*s,a[1]+u[1]*s],s,l}};
// Un coin, le bord d'une ouverture ou une colonne d'abord ; sinon la face d'un mur, à moins de `r` pouces. Le second point (`depuis` : le premier) se met d'équerre
// quand on vise presque droit : sur la perpendiculaire à la face touchée, ou droit devant dans le vide.
function accrocher(p,{points=[],lignes=[],r=0,depuis=null}={}){
  let m=null;for(const q of points){const d=long(p,q);if(d<=r&&(!m||d<m.d)&&!(depuis&&long(q,depuis)<.01))m={p:q,d,sorte:'point'}}
  // Une face juste en face du premier point passe avant un coin plus éloigné qu'elle.
  let f=null;for(const[a,b]of lignes){const q=pied(p,a,b);if(q.s<-.01||q.s>q.l+.01)continue;const d=long(p,q.p);if(d<=r&&(!f||d<f.d-.01))f={p:q.p,d,sorte:'face',a,b}}
  if(f&&depuis){const q=pied(depuis,f.a,f.b);if(q.s>-.01&&q.s<q.l+.01&&long(q.p,depuis)>.01&&long(q.p,f.p)<=r)f={...f,p:q.p,equerre:true}}
  if(f&&(!m||f.equerre&&m.d>r*.45))return f;if(m)return m;
  if(depuis){const x=Math.abs(p[0]-depuis[0]),y=Math.abs(p[1]-depuis[1]);if(Math.min(x,y)<Math.max(x,y)*.06)return{p:x<y?[depuis[0],p[1]]:[p[0],depuis[1]],d:0,sorte:'droit'}}
  return{p,d:0,sorte:'libre'}}
const api={accrocher,pied,long};
if(typeof module!=='undefined')module.exports=api;else racine.Ruban=api;
})(typeof window!=='undefined'?window:globalThis);
