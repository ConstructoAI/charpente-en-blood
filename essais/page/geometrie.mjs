// La géométrie du croquis, sans navigateur : décrochés ajoutés et retirés, contours d'étage, sur des milliers de formes.
await import("../../page/dessin.js"); const D=globalThis.Dessin;
let g=12345;const al=()=>(g=(g*1103515245+12345)%2147483648)/2147483648,ent=(a,b)=>a+Math.floor(al()*(b-a+1));
const MOD={Rectangle:[[0,3],[4,3],[4,0],[0,0]],L:[[0,4],[4,4],[4,2],[2,2],[2,0],[0,0]],T:[[1,4],[3,4],[3,2],[4,2],[4,0],[0,0],[0,2],[1,2]],U:[[0,3],[5,3],[5,0],[3.4,0],[3.4,1.6],[1.6,1.6],[1.6,0],[0,0]],Baie:[[0,2.8],[1.6,2.8],[1.95,3.15],[2.95,3.15],[3.3,2.8],[4.9,2.8],[4.9,0],[0,0]]};
const aire=r=>Math.abs(r.aire)/144,sur=(r,j,s)=>{const p=r.pts[j],q=r.pts[(j+1)%r.pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l]},loin=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Une forme au hasard, dont une partie des cotes est saisie.
function tirer(){for(;;){const nom=Object.keys(MOD)[ent(0,4)];let P=MOD[nom].map(p=>[p[0]*60,p[1]*60]);if(al()<.5)P=P.reverse();const f=D.forme(P);let r=D.resoudre(f);for(let i=0;i<f.v.length;i++)if(al()<.45)f.v[i]=r.L[i]+(al()<.3?ent(0,11):0);r=D.resoudre(f);if(!r.erreurs.length)return{nom,f,r}}}
let rates=0;const dire=(...a)=>{if(rates++<12)console.log("ERREUR",...a)};
// ── Décrochés : ce qu'on ajoute se retire, et les murs qu'on ne touche pas restent où ils étaient. ──
let n=0;for(let t=0;t<4000;t++){const{nom,f,r}=tirer(),i=ent(0,f.v.length-1),s=["retrait","saillie","creux","avancee"][ent(0,3)],o=D.couper(f,r,i,s),acquis=f.v.every((v,j)=>v!=null||r.etat[j]==="ded");if(!o)continue;n++;const u=s==="creux"||s==="avancee";
 if(o.f.v.length!==f.v.length+(u?4:2))dire("nombre de côtés",nom,s);
 // Seules les cotes saisies ou déduites tiennent ; une forme estimée peut se réajuster au pied près.
 if(acquis){const da=aire(o.r)-aire(r);if((s==="retrait"||s==="creux")?da>=0:da<=0)dire("aire",nom,s,i,da);
  const d=[0,1].map(k=>o.r.pts[o.ref[1]][k]-r.pts[o.ref[0]][k]);for(let j=0;j<f.v.length;j++)if(j!==i)for(const c of o.carte[j]){const m=(c.de+c.a)/2,a=sur(r,j,m),b=sur(o.r,c.m,m-c.de+c.dec);if(loin([a[0]+d[0],a[1]+d[1]],b)>.6)dire("mur déplacé",nom,s,D.lettre(j))}}
 const q=D.lisser(o.f,o.r,u?i+2:i+1);if(!q){dire("le décroché ne se retire pas",nom,s,D.lettre(i));continue}if(q.f.v.length!==f.v.length)dire("retour : nombre",nom,s);else if(acquis&&q.r.L.some((l,j)=>Math.abs(l-r.L[j])>.02))dire("retour : longueurs",nom,s,D.lettre(i))}
console.log("décrochés essayés :",n);if(n<3000)dire("trop peu de décrochés essayés");
// ── Contours d'étage : chaque mur reste sur sa droite décalée, la forme tient debout, ses morceaux se retrouvent. ──
let bons=0,fondus=0,signales=0;for(let t=0;t<6000;t++){const{nom,r}=tirer(),k=r.pts.length,dec=Array(k).fill(0);for(let w=ent(1,3);w--;){const i=ent(0,k-1),l=D.alignements(r,i);dec[i]=al()<.45&&l.length?l[ent(0,l.length-1)].d:ent(-3,16)*12+(al()<.3?ent(0,15)/16:0)}
 const e=D.etager(r,dec);if(e.erreurs.length){signales++;continue}bons++;if(e.pts.length<k)fondus++;
 if(D.croisement(e.pts))dire("croisement muet",nom,dec.join());if(e.L.some(l=>l<11.98))dire("bout de mur muet",nom,dec.join());if(e.aire>0!==r.direct)dire("sens renversé",nom);
 const m=e.pts.length,s=r.direct?1:-1,droite=i=>{const a=r.pts[i],b=r.pts[(i+1)%k],l=loin(a,b);return{a,n:[-(b[1]-a[1])/l*s,(b[0]-a[0])/l*s]}};
 for(let j=0;j<m;j++){const{a,n:v}=droite(e.cote[j]);for(const p of[e.pts[j],e.pts[(j+1)%m]]){const d=(p[0]-a[0])*v[0]+(p[1]-a[1])*v[1];if(Math.abs(d-dec[e.cote[j]])>.02)dire("mur hors de sa droite",nom,D.lettre(e.cote[j]),d.toFixed(3),dec.join())}if(Math.abs(loin(e.pts[j],e.pts[(j+1)%m])-e.L[j])>.01)dire("longueur",nom)}
 // Le morceau d'un côté d'origine commence là où ses voisins décalés le coupent.
 const P=D.decaler(r.pts,dec.map(v=>v*s));e.part.forEach((q,i)=>{if(!q)return;const j=e.cote.indexOf(q.m),l=e.L[j],p=sur(e,j,Math.min(q.dec,l));if(j<0||loin(p,P[i])>.05)dire("morceau mal placé",nom,D.lettre(i),JSON.stringify(q),dec.join())})}
console.log("contours d’étage bons :",bons,", dont avec des murs fondus :",fondus,", signalés :",signales);if(bons<2500||fondus<300)dire("trop peu de contours d’étage essayés");
// ── Le cas de tous les jours : une maison en L, garage d'un seul niveau. ──
{const f={d:[0,1,2,1,2,3],l0:[480,240,192,144,288,384],v:[480,240,192,144,288,384]},r=D.resoudre(f),l=D.alignements(r,1);if(l[0]?.i!==3||Math.abs(l[0].d-192)>1e-6)dire("alignement de B sur D",JSON.stringify(l));const e=D.etager(r,[0,192,0,0,0,0]);
 if(e.erreurs.length||e.pts.length!==4||Math.abs(aire(e)-768)>.01||D.lettre(e.part[3].m)!=="B"&&D.lettre(e.part[1].m)!=="D")dire("étage d’une maison en L",JSON.stringify(e.pts),JSON.stringify(e.part));
 const p=D.etager(r,[-24,0,0,0,0,0]);if(Math.abs(aire(p)-aire(r)-80)>.01||p.pts.some(q=>q[1]<-24.01))dire("porte-à-faux de 2 pi",aire(p));const q=D.mettre(e,e.L.map(D.plan),390,410,{avec:r.pts});if(q.places.map(m=>m.nom).join("")!==e.cote.map(D.lettre).join(""))dire("lettres de l’étage")}
// Un garage en avant de la façade : aligner son seul mur de côté suffit, sans laisser de pointe devant ; ce qui reste hors de l'étage se trouve.
{const f={d:[0,3,0,1,2,1,2,3],l0:[384,48,168,288,168,72,384,312],v:[384,48,168,288,168,72,null,null]},r=D.resoudre(f),e=D.etager(r,[0,0,0,D.alignements(r,3).find(o=>o.i===5).d,0,0,0,0]);
 if(e.erreurs.length||e.pts.length!==4||Math.abs(aire(e)-832)>.01||e.part[1]||e.part[2]||e.cote.map(D.lettre).join("")!=="ADGH")dire("étage derrière un garage en avant",JSON.stringify(e.erreurs),JSON.stringify(e.pts),e.cote.map(D.lettre).join(""));
 const c=D.coeurHors(r.pts,e.pts);if(!c||c.p[0]<390||c.d<70||c.d>84.5||D.coeurHors(e.pts,r.pts))dire("place du mot « dalle »",JSON.stringify(c))}
console.log(rates?rates+" écart(s)":"juste  tout concorde");process.exitCode=rates?1:0;
