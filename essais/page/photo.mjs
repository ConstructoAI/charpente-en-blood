// La photo d'un plan sous le dessin : la choisir, tracer par-dessus, la caler, la cacher, la retrouver après un rechargement.
import {ouvrir} from "./commun.mjs";
let faux=0;const verifier=(t,b,d="")=>{if(!b)faux++;console.log(b?"juste ":"FAUX  ",t,d)};
// Un plan en L de 40 × 28 pi, photographié de travers, avec une ombre : 24 points au pied.
const PLAN=`(()=>{const c=document.createElement('canvas');c.width=1500;c.height=1100;const g=c.getContext('2d');g.fillStyle='#e9e4d8';g.fillRect(0,0,1500,1100);
 g.translate(750,550);g.rotate(.045);g.translate(-750,-550);const P=[[270,200],[1230,200],[1230,872],[750,872],[750,632],[270,632]],ch=(d,e)=>{g.lineWidth=e;g.beginPath();P.forEach(([x,y],i)=>{const a=P[(i+5)%6],b=P[(i+1)%6],s=(u,v)=>Math.sign(v-u);const nx=-s(a[1],y)-s(y,b[1]),ny=s(a[0],x)+s(x,b[0]);g.lineTo(x+nx*d,y+ny*d)});g.closePath();g.stroke()};
 g.strokeStyle='#333';ch(0,4);ch(-12,3);g.lineWidth=3;for(const[a,b,c,d]of[[606,212,606,620],[614,212,614,620],[618,420,1218,420],[618,428,1218,428]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 g.lineWidth=1.4;for(const[a,b,c,d]of[[270,150,1230,150],[220,200,220,632]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}g.fillStyle='#333';g.font='26px sans-serif';g.fillText("40'-0\\"",700,140);g.fillText('SALON',360,420);g.fillText('CUISINE',840,330);g.fillText('CHAMBRE',860,640);
 g.setTransform(1,0,0,1,0,0);const o=g.createLinearGradient(0,0,1500,600);o.addColorStop(0,'#0000');o.addColorStop(1,'#0008');g.fillStyle=o;g.fillRect(0,0,1500,1100);return c.toDataURL('image/jpeg',.85)})()`;
for(const[w,h,theme]of[[390,844,"light"],[320,640,"dark"],[1280,800,"light"]]){
 const {p,cote,fin}=await ouvrir({port:8340,w,h,theme}),M=w<900,T=s=>M?p.tap(s):p.click(s),dire=()=>p.textContent("#stat"),note=(t,b,d)=>verifier(`${w} : ${t}`,b,d);
 const image=Buffer.from((await p.evaluate(PLAN)).split(",")[1],"base64"),choisir=()=>p.setInputFiles("#f-photo",{name:"plan.jpg",mimeType:"image/jpeg",buffer:image});
 note("le bouton est offert au départ",await p.isVisible('#outils [data-a="photo"]'));await p.screenshot({path:`photo-${w}-0.png`});
 await choisir();await p.waitForFunction(()=>!document.querySelector("#photo").hidden,null,{timeout:20000});await p.waitForTimeout(150);note("la photo paraît",/par-dessus la photo/.test(await dire()),await dire());await p.screenshot({path:`photo-${w}-1.png`});
 // Où sont les coins de la maison à l'écran : la photo redressée garde le L ; on cherche l'encre de la photo elle-même.
 const coins=await p.evaluate(()=>{const c=document.querySelector("#photo canvas"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,l=c.width,h=c.height,m=new DOMMatrix(getComputedStyle(document.querySelector("#photo")).transform),
   plein=(x0,y0,x1,y1)=>{let n=0,k=0;for(let i=0;i<=200;i++){const x=Math.round(x0+(x1-x0)*i/200),y=Math.round(y0+(y1-y0)*i/200);let v=0;for(const a of[-1,0,1])for(const b of[-1,0,1])v=Math.max(v,d[((y+b)*l+x+a)*4+3]||0);k++;if(v>100)n++}return n/k};
  // Le contour du L : les lignes les plus longues, du dehors vers le dedans, en sautant les lignes de cotes, plus courtes que 1 % de marge.
  const V=[],H=[];for(let x=5;x<l-5;x++){let n=0;for(let y=0;y<h;y++)if(d[(y*l+x)*4+3]>100)n++;V.push([x,n])}for(let y=5;y<h-5;y++){let n=0;for(let x=0;x<l;x++)if(d[(y*l+x)*4+3]>100)n++;H.push([y,n])}
  const pics=(L,min)=>{const r=[];for(let i=1;i+1<L.length;i++)if(L[i][1]>min&&L[i][1]>=L[i-1][1]&&L[i][1]>L[i+1][1])r.push(L[i]);return r};return{V:pics(V,h*.2),H:pics(H,l*.2),l,h,m:[m.a,m.d,m.e,m.f]}});
 const ecran=([x,y])=>[coins.m[0]*x+coins.m[2],coins.m[1]*y+coins.m[3]],b=await p.locator("#plan").boundingBox();
 // Murs debout du L : le premier est une ligne de cote, puis le mur de gauche ; le dernier est l'intérieur du mur de droite.
 const X=coins.V.map(v=>v[0]),Y=coins.H.map(v=>v[0]),k=(X.at(-1)-X[1])/(1218+2-270),xg=X[1],yh=Y[1],P=[[0,0],[960,0],[960,672],[480,672],[480,432],[0,432]].map(([u,v])=>ecran([xg+u*k,yh+v*k]));
 note("la photo est redressée",coins.V.length>4&&coins.H.length>4,`debout ${coins.V.map(v=>v.join(":")).join(" ")} | couchés ${coins.H.map(v=>v.join(":")).join(" ")}`);
 await p.mouse.move(b.x+P[0][0],b.y+P[0][1]);await p.mouse.down();for(let i=1;i<=6;i++){const q=P[i%6];await p.mouse.move(b.x+q[0]+(i%2?2:-2),b.y+q[1]+(i%3?2:-1),{steps:14})}await p.mouse.up();await p.waitForTimeout(400);
 note("le contour est reconnu",await p.isVisible("#clavier"),(await p.textContent("#cotes")).slice(0,60));await p.screenshot({path:`photo-${w}-2.png`});
 if(M){await cote("40");await p.waitForTimeout(120);await cote("28");await p.waitForTimeout(120);if(await p.isVisible("#clavier"))await p.tap("#k-fermer")}else{await p.keyboard.type("40");await p.keyboard.press("Enter");await p.keyboard.type("28");await p.keyboard.press("Enter");await p.keyboard.press("Escape")}
 await p.waitForTimeout(250);await p.screenshot({path:`photo-${w}-3.png`});
 // La photo suit les cotes : le coin du haut à gauche de la photo tombe sur celui du contour.
 const ecart=()=>p.evaluate(([x,y])=>{const m=new DOMMatrix(getComputedStyle(document.querySelector("#photo")).transform),q=[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f],s=document.querySelector("#plan .mur").getAttribute("d").match(/[\d.]+ [\d.]+/g).map(t=>t.split(" ").map(Number));return Math.min(...s.map(c=>Math.hypot(c[0]-q[0],c[1]-q[1])))},[xg,yh]);
 note("la photo suit les cotes",await ecart()<6,`${(await ecart()).toFixed(1)} px`);
 // Caler en touchant deux coins.
 await p.evaluate(()=>document.querySelector('#b-photo [data-a="viser"]').click());await p.waitForTimeout(500);note("la visée dit quel coin toucher",/touchez le coin en (bas|haut) à (gauche|droite)/.test(await dire()),await dire());await p.screenshot({path:`photo-${w}-4.png`});
 const m2=await p.evaluate(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector("#photo")).transform);return[m.a,m.d,m.e,m.f]}),lieu=t=>{const g=/gauche/.test(t),ht=/haut/.test(t);return[xg+(g?0:960)*k,yh+(ht?0:/gauche/.test(t)?432:672)*k]};
 for(let i=0;i<2;i++){const q=lieu(await dire()),s=[b.x+m2[0]*q[0]+m2[2],(await p.locator("#plan").boundingBox()).y+m2[1]*q[1]+m2[3]];if(M)await p.touchscreen.tap(...s);else await p.mouse.click(...s);await p.waitForTimeout(450)}
 note("la photo est calée",await ecart()<3,`${(await ecart()).toFixed(1)} px ; ${await dire()}`);note("aucun écart annoncé entre la largeur et la profondeur",!/ne s’accordent pas/.test(await p.textContent("#avis")));
 // Un mur tiré glisse sur la photo ; elle, elle reste sous les autres murs. À la souris seulement : au doigt, c'est le même geste.
 if(!M){const g=await p.evaluate(()=>{const s=document.querySelector("#plan"),L=[...s.querySelectorAll(".prise[data-mur]")].filter(l=>Math.abs(l.x1.baseVal.value-l.x2.baseVal.value)<1).sort((a,b)=>b.x1.baseVal.value-a.x1.baseVal.value)[0],c=L.getScreenCTM(),x=L.x1.baseVal.value*c.a+c.e,a=L.y1.baseVal.value,b=L.y2.baseVal.value;
   // À côté de ses fenêtres et de ses coins.
   for(const f of[.1,.14,.18,.24,.5,.56,.9,.86]){const y=(a+(b-a)*f)*c.d+c.f,q=document.elementFromPoint(x,y)?.closest("[data-mur],[data-baie],[data-coin]")?.dataset;if(q?.mur!=null&&q.baie==null&&q.coin==null)return[x,y]}}),avant=await p.textContent("#cotes");await p.mouse.move(...g);await p.mouse.down();await p.mouse.move(g[0]-30,g[1],{steps:6});await p.mouse.move(g[0]-60,g[1],{steps:6});await p.mouse.up();await p.waitForTimeout(400);note("un mur se tire par-dessus la photo",avant!==await p.textContent("#cotes"),await dire());note("et la photo reste en place",await ecart()<3,`${(await ecart()).toFixed(1)} px`);await p.screenshot({path:`photo-${w}-6.png`});await p.click('#z-retour [data-r="-1"]');await p.waitForTimeout(400);note("Annuler la ramène avec le mur",await ecart()<3&&avant===await p.textContent("#cotes"),`${(await ecart()).toFixed(1)} px`)}
 await p.evaluate(()=>document.querySelector('[data-vue="cloisons"]').click());await p.waitForTimeout(200);await p.screenshot({path:`photo-${w}-5.png`});note("elle reste sous les murs intérieurs",await p.isVisible("#photo"));
 await T("#v-photo");await p.waitForTimeout(100);note("elle se cache",!(await p.isVisible("#photo")));await T("#v-photo");await p.waitForTimeout(300);
 note("rien ne déborde",await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
 await p.reload();await p.waitForTimeout(1500);note("elle revient avec le plan",await p.isVisible("#photo"));
 await T("#projet");await T("#pr-liste .plus");await T('[data-a="copie"]');await p.waitForTimeout(500);{const o=p.locator("#pr-liste li",{hasText:"copie"}).locator(".ouvrir");if(M)await o.tap();else await o.click()}await p.waitForTimeout(1200);
 note("un plan copié garde la photo",/copie/.test(await p.textContent("#p-nom"))&&await p.isVisible("#photo"),await p.textContent("#p-nom"));
 await p.evaluate(()=>document.querySelector('#b-photo [data-a="retirer"]').click());await p.waitForTimeout(200);note("elle se retire",!(await p.isVisible("#photo"))&&/retirée/.test(await p.textContent("#avis")));
 await p.evaluate(()=>document.querySelector("#avis .bouton.plein").click());await p.waitForTimeout(300);note("et se remet",await p.isVisible("#photo"));
 await p.setInputFiles("#f-photo",{name:"plan.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.4")});await p.waitForTimeout(400);note("un PDF est refusé poliment",/capture d’écran/.test(await p.textContent("#avis")));
 await fin()}
process.exit(faux?1:0);
