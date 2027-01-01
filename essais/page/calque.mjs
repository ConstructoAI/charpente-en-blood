// La photo d'un plan, sans navigateur : les traits gardés malgré l'ombre, le redressement d'une photo prise de travers, le calage.
await import("../../page/calque.js"); const C=globalThis.Calque;
let faux=0;const verifier=(t,b,d="")=>{if(!b)faux++;console.log(b?"juste ":"FAUX  ",t,d)};
let g=7;const hasard=()=>{g=(g*16807)%2147483647;return g/2147483647};

// Un plan de 1 000 × 700 : murs doubles, cloisons, lignes de cotes, et des bouts de texte.
const T=[];const ligne=(x0,y0,x1,y1,e=2)=>T.push([x0,y0,x1,y1,e]),cadre=(a,b,c,d,e)=>{ligne(a,b,c,b,e);ligne(c,b,c,d,e);ligne(c,d,a,d,e);ligne(a,d,a,b,e)};
cadre(200,150,800,550,3);cadre(214,164,786,536,2);ligne(460,164,460,536,3);ligne(468,164,468,536,3);ligne(468,350,786,350,3);ligne(200,110,800,110,1);ligne(150,150,150,550,1);
for(let i=0;i<90;i++){const x=220+hasard()*540,y=180+hasard()*330,a=hasard()*6.28,l=4+hasard()*9;ligne(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,1.5)}
// Les traits qui passent près de chaque carreau de 20, pour aller vite.
const R=new Map();T.forEach(t=>{const[a,b,c,d]=t,n=Math.ceil(Math.hypot(c-a,d-b)/8);for(let i=0;i<=n;i++)for(const u of[-4,4])for(const v of[-4,4]){const k=Math.floor((a+(c-a)*i/n+u)/20)+1e3*Math.floor((b+(d-b)*i/n+v)/20);R.has(k)||R.set(k,new Set());R.get(k).add(t)}});
const encre=(x,y)=>{for(const[a,b,c,d,e]of R.get(Math.floor(x/20)+1e3*Math.floor(y/20))||[]){const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));if(Math.hypot(x-a-t*u,y-b-t*v)<e/2+.2)return 1}return 0};
// La photo : où tombe chaque point du plan, selon la pose de l'appareil.
const L=1100,H=800;
function photo({tour=0,px=0,py=0,ombre=0,sombre=false}){const c=Math.cos(tour),s=Math.sin(tour),vers=(x,y)=>{const u=x-500,v=y-350,w=1+px*u+py*v;return[550+(c*u-s*v)/w,400+(s*u+c*v)/w]};
 // L'inverse se trouve par approches : la pose est douce.
 const de=(X,Y)=>{let x=X-50,y=Y-50;for(let i=0;i<7;i++){const[a,b]=vers(x,y);x+=(X-a)*c+(Y-b)*s;y+=-(X-a)*s+(Y-b)*c}return[x,y]};
 const p=new Uint8ClampedArray(L*H*4);for(let Y=0;Y<H;Y++)for(let X=0;X<L;X++){const[x,y]=de(X+.5,Y+.5),papier=(225-ombre*(X/L)*120-ombre*30*Math.sin(Y/90))*(.97+.05*hasard());let v=encre(x,y)?papier*.28:papier;if(sombre)v=255-v;const i=(Y*L+X)*4;p[i]=v;p[i+1]=v;p[i+2]=sombre?Math.min(255,v+40):v*.95;p[i+3]=255}
 return{p,vers}}
// Ce qui reste de pente et de convergence après redressement : on suit les quatre coins de la maison.
const residus=Q=>{const[a,b,c,d]=Q,p=(u,v,k)=>Math.abs(Math.atan((v[k]-u[k])/(v[1-k]-u[1-k])))*180/Math.PI;return[p(a,b,1),p(d,c,1),p(a,d,0),p(b,c,0)]};
const coins=[[200,150],[800,150],[800,550],[200,550]];

{const{p}=photo({ombre:1}),A=C.traits(p,L,H);let b=0,n=0,m=0,k=0;for(let y=100;y<700;y+=3)for(let x=100;x<1000;x+=3){const e=encre(x-50+.5,y-50+.5),v=A[y*L+x];if(e){n++;if(v>120)b++}else{k++;if(v>120)m++}}
 verifier("traits gardés dans l'ombre",b/n>.9,(100*b/n).toFixed(1)+" %");verifier("papier effacé",m/k<.01,(100*m/k).toFixed(2)+" % de taches");verifier("une image droite n'est pas touchée",C.equerre(A,L,H)===null)}
{const{p}=photo({sombre:true}),A=C.traits(p,L,H);verifier("traits clairs sur fond foncé",A[200*L+500]>150||A[201*L+500]>150||A[199*L+500]>150,`${A[199*L+500]} ${A[200*L+500]} ${A[201*L+500]}`);verifier("fond foncé effacé",A[650*L+900]<20,A[650*L+900])}

for(const[nom,pose]of[["penchée de 3°",{tour:.0524}],["penchée de 7°",{tour:-.122}],["prise d'en bas",{py:.00022}],["prise de côté",{px:-.0002}],["penchée et de biais, dans l'ombre",{tour:.04,px:.00012,py:-.00018,ombre:1}]]){
 const{p,vers}=photo(pose),t=Date.now(),A=C.traits(p,L,H);const r=C.redresser(A,L,H),ms=Date.now()-t;
 // Où chaque coin de la maison est tombé dans l'image redressée : on remonte la transformation.
 const ou=c=>{const but=vers(...c);let p=but.slice();if(r.vers)for(let i=0;i<20;i++){const q=r.vers(p),a=r.vers([p[0]+1,p[1]]),b=r.vers([p[0],p[1]+1]),A=[a[0]-q[0],a[1]-q[1]],B=[b[0]-q[0],b[1]-q[1]],e=[but[0]-q[0],but[1]-q[1]],D=A[0]*B[1]-A[1]*B[0];p=[p[0]+(e[0]*B[1]-e[1]*B[0])/D,p[1]+(A[0]*e[1]-A[1]*e[0])/D]}return p},avant=residus(coins.map(c=>vers(...c))),apres=residus(coins.map(ou));
 verifier(nom,Math.max(...apres)<.25,`avant ${avant.map(v=>v.toFixed(1)).join(" ")}°, après ${apres.map(v=>v.toFixed(2)).join(" ")}°, ${ms} ms, ${r.l} × ${r.h}`)}

{const M=C.caler([[10,20],[110,20],[110,80],[10,80]],[[0,480],[960,480],[960,0],[0,0]]),q=C.passer(M,[60,50]);verifier("calage sur quatre coins",Math.hypot(q[0]-480,q[1]-240)<1e-6,M.map(v=>+v.toFixed(3)).join(" "));
 const N=C.caler([[10,80],[110,20]],[[0,0],[960,480]]);verifier("calage sur deux coins",Math.hypot(...C.passer(N,[60,50]).map((v,i)=>v-[480,240][i]))<1e-6);
 const I=C.inverse(M),z=C.passer(I,C.passer(M,[33,44]));verifier("aller et retour",Math.hypot(z[0]-33,z[1]-44)<1e-9);verifier("deux points confondus",C.caler([[5,5],[5,5]],[[0,0],[1,1]])===null)}
{const P=[[0,0],[480,0],[480,240],[240,240],[240,360],[0,360]],r=C.reperes(P);verifier("repères d'un L",r&&P[r[0]][0]!==P[r[1]][0]&&P[r[0]][1]!==P[r[1]][1],`${C.lieu(P,r[0])}, ${C.lieu(P,r[1])}`)}
process.exit(faux?1:0);
