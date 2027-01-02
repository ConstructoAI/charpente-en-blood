// Une pièce dans le toit : fermes de grenier, plancher, murs de bout et fenêtres de pignon.  node grenier.mjs [nombre] [première]
// Des cas réglés d'avance, recalculés à la main ; ce que le toit ne permet pas ; puis des maisons au hasard, avec étages, sous-sol et pignons d'un
// trait. Aucune pièce n'en traverse une autre, rien n'entre dans la pièce, et chaque mesure rendue par le module est refaite ici. Enfin la pièce finie, pour
// l'image : de dedans comme du dehors, aucun bois nu.
import {M,OPT,MUR,maison,sommets} from "./etages.mjs"; import {rect,toitsDe,enveloppeDe,fermesDe,dispositionDe,ADMIS} from "./niveaux.mjs"; import {recouvrements,genresDe,sousToitDe,metreDe} from "./hauteurs.mjs"; import {plafond,plafondDe,aplomb} from "./ciseaux.mjs"; import {verifier as habiller,viser,FINIS} from "./finition.mjs"; import {pathToFileURL} from "node:url";
const{x,mettre,F,al}=M,tg=al(4*48);
export const GRENIER=720896,MURS_DU_GRENIER=1024,PLANCHER_DU_GRENIER=0xffff0004;
// Les enregistrements qui règlent la pièce, à la suite des options. `f` : la fenêtre de l'ouest (ou du sud), puis celle de l'autre bout.
export const grenier=(options,{large=0,haut=0,entrait=0,de=0,a=0,arbaletrier=0,f=[]}={})=>[...options,GRENIER,1,large,haut,entrait,...(a||arbaletrier?[GRENIER,2,de,a,arbaletrier]:[]),...[0,1].flatMap(k=>f[k]?[GRENIER,3+k,...f[k]]:[])];
export const CHAMPS=["raison","demande","nombre","plates","large","haut","genou","plat","course","rampant","e","c","zt","zp","w","long","de","a","dedans","plancher","piece","genoux","rampants","plafond","bout","sorte0","sorte1","mur0","mur1","fl0","fh0","fa0","fl1","fh1","fa1","refus0","refus1","hautMax","largeMax","penteVoulue","x","y","ux","uy","bk","bh","horsTout","s"];
export function grenierDe(contour,pignons,options){const fait=x.c_grenier(...mettre(0,contour),...mettre(1,pignons,true),...mettre(4,options),tg,48),v=F(tg,48);return{fait,...Object.fromEntries(CHAMPS.map((c,i)=>[c,v[i]]))}}
const hasard=graine=>{let g=BigInt(graine);const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);return H};
const SP=.71875,EP=1.5;

if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
const N=+process.argv[2]||60,DE=+process.argv[3]||0;let rates=0,fermes=0,mesures=0,percees=0,finies=0,regards=0;const dire=(...t)=>{rates++;if(rates<25)console.log("ÉCART",...t)},pres=(nom,a,b,tol=.02)=>{if(!(Math.abs(a-b)<=tol))dire(nom,a,"au lieu de",b)};
const cle=q=>JSON.stringify([q.n,q.d,q.bas,q.haut,q.genre,q.mur,q.nominal]),contient=(q,p,e=.004)=>q.d.every((d,i)=>d>9e5||q.n[i][0]*p[0]+q.n[i][1]*p[1]+q.n[i][2]*p[2]<=d-e);
// La réunion des morceaux que traverse une droite d'aplomb, de bas en haut.
const morceaux=(G,X,Y)=>{const l=G.map(q=>aplomb(q,X,Y)).filter(Boolean).sort((a,b)=>a[0]-b[0]),r=[];for(const h of l)if(r.length&&h[0]<=r.at(-1)[1]+.012)r.at(-1)[1]=Math.max(r.at(-1)[1],h[1]);else r.push([...h]);return r};
const ENTRAXE=o=>o[1];

// ── Une maison et sa pièce, vérifiées d'un bout à l'autre ──
function verifier(nom,{contour,pignons,baies=[],cloisons=[],escaliers=[],options},reglage){
  const avec=grenier(options,reglage),plat=maison({contour,pignons,baies,cloisons,escaliers,options}),pg=plat.pignons,m=maison({contour,pignons:pg,baies,cloisons,escaliers,options:avec}),V=grenierDe(contour,pg,avec);
  if(!V.fait){dire(nom,"refusé, raison",V.raison);return null}
  // Le module compte ses hauteurs du plancher du dernier niveau ; les pièces, du rez-de-chaussée.
  const sol=m.infos[6+6*(options[10]-1)];V.zt+=sol;V.zp+=sol;const s=V.s,k=Math.hypot(1,s),perte=V.e+SP+(V.c-3.5)*k,libre=b=>Math.min(V.haut,s*Math.min(b,V.w-b)-perte),L=V.a-V.de;
  // ── Les mesures, refaites. ──
  pres(nom+" : plancher",V.zp,V.zt+V.e+SP,.001);pres(nom+" : genou",V.genou,libre(V.bk),.01);pres(nom+" : milieu",2*V.bk+V.large,V.w,.01);pres(nom+" : course",V.course,V.bh-V.bk,.01);pres(nom+" : plat",V.plat,V.w-2*V.bh,.01);
  if(V.course>.01)pres(nom+" : là où le plafond devient plat",s*V.bh-perte,V.haut,.01);pres(nom+" : rampant",V.rampant,V.course*k,.01);
  const bouts=[V.sorte0,V.sorte1].map(t=>t===1?0:MUR),l=L-bouts[0]-bouts[1];pres(nom+" : dedans",V.dedans,l,.01);
  pres(nom+" : aire du plancher",V.plancher,V.large*L/144,.02);pres(nom+" : aire de la pièce",V.piece,V.large*l/144,.02);pres(nom+" : genoux",V.genoux,2*V.genou*l/144,.02);pres(nom+" : rampants",V.rampants,2*V.course*k*l/144,.02);pres(nom+" : plafond",V.plafond,V.plat*l/144,.02);
  {let a=0;for(let i=0;i<2000;i++)a+=libre(V.bk+V.large*(i+.5)/2000)*V.large/2000;pres(nom+" : un bout",V.bout,a/144,.02)}
  // ── Tout solide est fini et convexe. ──
  for(const q of m.P){if([...q.bas,...q.haut,...q.d,...q.n.flat(),q.longueur,q.surface].some(v=>!isFinite(v))){dire(nom,"pièce sans dimensions",q.genre);return null}if((q.genre==="Ferme"||q.mur>=MURS_DU_GRENIER&&q.mur<2000||q.mur===PLANCHER_DU_GRENIER)&&sommets(q).length<6)dire(nom,"solide dégénéré",q.genre)}
  // ── Hors de la pièce et de ses fermes, aucune pièce ne change. ──
  const D=dispositionDe(contour,pg,avec),F7=fermesDe(contour,pg,avec),i0=toitsDe(contour,pg,avec).length-1;
  pres(nom+" : fermes de grenier",F7.filter(f=>f[1]===3).length,V.nombre,0);if(F7.some(f=>f[1]===3&&f[2]!==i0))dire(nom,"au mauvais toit");pres(nom+" : dans la disposition",D.filter(d=>d[1]===12&&Math.abs(d[19]-V.large)<.01).length,V.nombre,0);pres(nom+" : fermes plates",D.filter(d=>d[1]===0).length,V.plates,0);
  if(JSON.stringify(enveloppeDe(contour,pg,baies,avec))!==JSON.stringify(enveloppeDe(contour,pg,baies,options)))dire(nom,"l'enveloppe du toit change");
  const diff=(A,B)=>{const n=new Map;for(const q of B)n.set(cle(q),(n.get(cle(q))||0)+1);return A.filter(q=>{const c=cle(q),t=n.get(c)||0;if(t)n.set(c,t-1);return!t})},neuves=diff(m.P,plat.P),parties=diff(plat.P,m.P),aLui=q=>q.mur===PLANCHER_DU_GRENIER||q.mur===MURS_DU_GRENIER||q.mur===MURS_DU_GRENIER+1,jours=[V.fl0,V.fl1].filter(v=>v>0).length;
  {const t=neuves.filter(q=>!aLui(q)&&q.genre!=="Ferme"&&!(jours&&q.genre==="PanneauMur")),u=parties.filter(q=>q.genre!=="Ferme"&&!(jours&&q.genre==="PanneauMur"));if(t.length||u.length)dire(nom,"autre pièce changée",t.map(q=>q.genre)[0]??u.map(q=>q.genre)[0])}
  const rangsF=new Set(neuves.filter(q=>q.genre==="Ferme").map(q=>q.rang));pres(nom+" : fermes changées",rangsF.size,V.nombre+jours,0);
  {const r=m.P.map(q=>q.rang),t=new Set(r);if(Math.max(...r)+1!==t.size)dire(nom,"des rangs sautés",Math.max(...r)+1,t.size)}
  const u=[V.ux,V.uy],b=[-V.uy,V.ux],ici=(t,a)=>[V.x+u[0]*t+b[0]*a,V.y+u[1]*t+b[1]*a],droit=V.ux+V.uy>0;
  // ── Ses fermes : mêmes appuis et même dessus que la ferme plate, et rien dans la pièce. ──
  const axes=[];for(const f of F7.filter(f=>f[1]===3&&f[2]===i0)){const t=(f[3]-V.x)*u[0]+(f[4]-V.y)*u[1];axes.push(t);fermes++}axes.sort((p,q)=>p-q);
  for(const t of axes){const au=(P,a)=>{const[X,Y]=ici(t,a);return morceaux(P.filter(q=>q.genre==="Ferme"&&X>q.bas[0]-.01&&X<q.haut[0]+.01&&Y>q.bas[1]-.01&&Y<q.haut[1]+.01),X,Y)};
    for(const a of[.4,2,MUR/2,MUR+4,V.bk*.5,V.bk*.8,V.bk-5,V.bk-1.7,V.bk+.3,V.bk+V.course*.3,V.bk+V.course*.9,V.bh+2,V.w*.5-9,V.w*.5+.2,V.w*.5+11,V.w-V.bh-3,V.w-V.bk-V.course*.5-.1,V.w-V.bk-.3,V.w-V.bk+1.7,V.w-V.bk*.6,V.w-MUR-3,V.w-.4]){mesures++;const h=au(m.P,a),h0=au(plat.P,a);
      if(!h.length||!h0.length){dire(nom,"pas de ferme à",a);continue}pres(`${nom} : dessous de la ferme à ${a.toFixed(1)}`,h[0][0],V.zt,.01);pres(`${nom} : dessus à ${a.toFixed(1)}`,h.at(-1)[1],h0.at(-1)[1],.01);
      if(a>V.bk&&a<V.w-V.bk){pres(`${nom} : dessus de l'entrait à ${a.toFixed(1)}`,h[0][1],V.zt+V.e,.01);pres(`${nom} : au-dessus de la pièce à ${a.toFixed(1)}`,h[1]?.[0]??1e9,V.zp+libre(a),.03)}
      if(Math.abs(Math.min(a,V.w-a)-V.bk+1.7)<.01&&h.length!==1)dire(nom,"le poteau du genou a un trou",h)}
  }
  // ── Le plancher : une feuille, une seule, sous chaque point ; ses bouts sur les fermes. ──
  const pl=m.P.filter(q=>q.mur===PLANCHER_DU_GRENIER),feuilles=pl.filter(q=>q.genre==="SousPlancher"),boite=q=>{const c=sommets(q).map(p=>[(p[0]-V.x)*u[0]+(p[1]-V.y)*u[1],(p[0]-V.x)*b[0]+(p[1]-V.y)*b[1]]);return[Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[1]))]};
  const appuis=[...axes,...(V[droit?"sorte0":"sorte1"]===2?[]:[.75]),...(V[droit?"sorte1":"sorte0"]===2?[]:[L-.75])];
  let aire=0;for(const q of feuilles){const[a0,a1,b0,b1]=boite(q);aire+=(a1-a0)*(b1-b0);pres(nom+" : surface d'une feuille",q.surface,(a1-a0)*(b1-b0),.5);pres(nom+" : dessus des feuilles",q.haut[2],V.zp,.005);pres(nom+" : dessous des feuilles",q.bas[2],V.zt+V.e,.005);if(a1-a0>96.01||b1-b0>48.01)dire(nom,"feuille trop grande",a1-a0,b1-b0);if(a0<-.01||a1>L+.01||b0<V.bk-.01||b1>V.w-V.bk+.01)dire(nom,"feuille hors de la pièce",a0,a1,b0,b1);
    for(const e of[a0,a1])if(!appuis.some(v=>Math.abs(v-e)<.76))dire(nom,"bout de feuille sans appui",e,appuis.map(v=>v.toFixed(0)).join())}
  pres(nom+" : aire des feuilles",aire/144,V.plancher,V.plancher*.004+.1);
  for(let i=0;i<9;i++)for(let j=0;j<7;j++){const[X,Y]=ici(.9+(L-1.8)*(i+.37)/9,V.bk+.9+(V.large-1.8)*(j+.41)/7),n=feuilles.filter(q=>aplomb(q,X,Y)).length;if(n>1)dire(nom,"deux feuilles l'une sur l'autre");}
  // Sous chaque genou, le vide est fermé d'un appui à l'autre ; au bout, une solive sur le pignon.
  const sous=m.P.filter(q=>q.haut[2]>V.zt+.5&&q.bas[2]<V.zt+V.e-.5&&(q.genre==="Ferme"||aLui(q)));
  for(const a of[V.bk,V.w-V.bk]){let trou=0;for(let t=.05;t<L;t+=.25){const p=[...ici(t,a),V.zt+V.e*.5];if(sous.some(q=>contient(q,p,-.001)))trou=0;else trou+=.25;if(trou>3.3){dire(nom,"vide ouvert sous le genou à",t.toFixed(1));break}}}
  // ── Les murs de bout. ──
  for(const q of[0,1]){const sorte=V["sorte"+q],murs=m.P.filter(p=>p.mur===MURS_DU_GRENIER+q);if(sorte===1){if(murs.length)dire(nom,"mur de bout contre un pignon d'un trait");continue}if(!murs.length){dire(nom,"pas de mur au bout",q);continue}
    const t0=(q===0)===droit?0:L-MUR,tm=t0+MUR/2,f=[V["fl"+q],V["fh"+q],V["fa"+q]],g=V.w/2-f[0]/2,d=V.w/2+f[0]/2;
    if(sorte===2){const e=(q===0)===droit?axes[0]-.75:axes.at(-1)+.75;pres(nom+" : mur de bout sur la dernière ferme",(q===0)===droit?0:L,e,.02)}
    // Le dessus de sa sablière suit la pièce ; sa lisse est au plancher.
    for(let i=0;i<40;i++){const a=V.bk+.06+(V.large-.12)*(i+.5)/40,[X,Y]=ici(tm,a),h=morceaux(murs,X,Y);if(!h.length){dire(nom,"mur de bout absent à",a);break}pres(`${nom} : pied du mur de bout à ${a.toFixed(1)}`,h[0][0],V.zp,.01);pres(`${nom} : tête du mur de bout à ${a.toFixed(1)}`,h.at(-1)[1],V.zp+libre(a),.02)}
    // Les poteaux, au-dessus de la lisse : de bout en bout, à l'entraxe au plus, et sans vide d'aplomb.
    const pris=[];for(let a=V.bk+.1;a<V.w-V.bk;a+=.2){const[X,Y]=ici(tm,a),p=[X,Y,V.zp+2.2];if(murs.some(p_=>p_.genre!=="Lisse"&&contient(p_,p))){if(pris.length&&a-pris.at(-1)[1]<.3)pris.at(-1)[1]=a;else pris.push([a,a])}}
    if(!pris.length||pris[0][0]>V.bk+.5||pris.at(-1)[1]<V.w-V.bk-.5)dire(nom,"bout sans poteau",pris[0]);for(let i=1;i<pris.length;i++)if(pris[i][0]-pris[i-1][1]>ENTRAXE(options)-1&&!(f[0]&&pris[i][0]>g-1&&pris[i-1][1]<d+1))dire(nom,"poteaux trop loin l'un de l'autre",pris[i][0]-pris[i-1][1]);
    for(const[a0,a1]of pris){const a=(a0+a1)/2;if(f[0]&&a>g-1.6&&a<d+1.6)continue;const[X,Y]=ici(tm,a),h=morceaux(murs,X,Y),pli=Math.abs(Math.min(a,V.w-a)-V.bh)<1;if(h.length!==1&&!(pli&&h.length===2&&h[1][0]-h[0][1]<EP*(k-1)+.01))dire(nom,"un poteau ne touche pas la sablière à",a.toFixed(1),JSON.stringify(h))}
    // ── La fenêtre : du panneau au dedans, rien dans le jour ; juste autour, un cadre. ──
    if(f[0]>0){percees++;const s0=(q===0)===droit?-V.de%1e9:0;void s0;const dehors=(q===0)===droit?-2.2:L+2.2,dedans=(q===0)===droit?MUR:L-MUR;
      for(let i=0;i<9;i++)for(let j=0;j<7;j++)for(let n=0;n<14;n++){const p=[...ici(dehors+(dedans-dehors)*(n+.5)/14,g+.1+(f[0]-.2)*i/8),V.zp+f[2]+.1+(f[1]-.2)*j/6],o=m.P.find(t=>contient(t,p));if(o){dire(nom,"dans la fenêtre",o.genre,p.map(v=>v.toFixed(1)).join());i=j=n=99}}
      const tp=(q===0)===droit?-1.56-.2:L+1.56+.2,tf=(q===0)===droit?-.8:L+.8,ya=(t,a,z,G)=>m.P.some(r=>G(r)&&contient(r,[...ici(t,a),z]));
      for(const[a,z]of[[g-1,V.zp+f[2]+f[1]/2],[d+1,V.zp+f[2]+f[1]/2],[V.w/2+3,V.zp+f[2]-1],[V.w/2+3,V.zp+f[2]+f[1]+1]]){if(!ya(tp,a,z,r=>r.genre==="PanneauMur"))dire(nom,"panneau absent autour de la fenêtre",a,z);if(!ya(tf,a,z,r=>r.genre==="Ferme"))dire(nom,"ferme de pignon sans cadre",a,z);if(!ya(tm,a,z,r=>r.mur===MURS_DU_GRENIER+q))dire(nom,"mur de bout sans cadre",a,z)}
      // Le revêtement perd l'aire du jour, à un pouce près sur son tour.
      const lui=V["mur"+q];if(!(lui>=0))dire(nom,"pignon inconnu",lui)}}
  if(jours){const A=P=>P.filter(q=>q.genre==="PanneauMur").reduce((a,q)=>a+q.surface,0);pres(nom+" : panneaux retirés",A(plat.P)-A(m.P),V.fl0*V.fh0+V.fl1*V.fh1,80)}
  // ── Rien ne se traverse. ──
  const f=recouvrements(m.P.filter(q=>q.haut[2]>V.zt-6),.04).filter(t=>{const g=genresDe(t);return t.paire.some(aLui)||(g==="Ferme Ferme"?t.paire.some(q=>rangsF.has(q.rang)):!ADMIS.has(g)&&g.includes("Ferme"))});if(f.length)dire(nom,"se traversent",f.length,f.slice(0,3).map(t=>genresDe(t)+" de "+t.p.toFixed(2)+" "+t.paire.map(q=>q.bas.map(v=>v.toFixed(0))).join(" | ")).join(" ; "));
  // Le métré compte ces feuilles et ces pièces avec les autres.
  {const A=metreDe(m.n,0,0xffffffff),P=m.P.filter(q=>q.genre==="SousPlancher");pres(nom+" : sous-plancher au métré",A.SousPlancher.aire,P.reduce((a,q)=>a+q.surface,0)/144,.5)}
  return{V,m,plat,pg,avec}}

// ── La pièce finie ── Des regards partent d'elle dans tous les sens, et du dehors vers chaque pignon : le premier objet touché est toujours fini. Le gypse est
// à sa place, à 1 1/4 po sous le bois, d'équerre ; et rien de fini n'entre dans le bois.
const DEDANS=new Set(["Gypse","Boiserie","Parquet","Cadre","Vitre","Plafonnier","Store"]);
function finir(nom,a,V,graine){finies++;
  const{m,f}=habiller(nom+", finie",{sortes:[],baies:[],cloisons:[],escaliers:[],choix:[],...a},dire,500,.004),H=hasard(graine*7919+3),voir=viser([...m.P.filter(q=>q.genre!=="Pied"),...f]),tous=[...m.P.filter(q=>q.genre!=="Pied"),...f];
  const s=V.s,k=Math.hypot(1,s),perte=V.e+SP+(V.c-3.5)*k,u=[V.ux,V.uy],b=[-V.uy,V.ux],ici=(t,a)=>[V.x+u[0]*t+b[0]*a,V.y+u[1]*t+b[1]*a],L=V.a-V.de,droit=V.ux+V.uy>0,sorte=i=>V["sorte"+((i===0)===droit?0:1)],ouvre=i=>["fl","fh","fa"].map(c=>V[c+((i===0)===droit?0:1)]);
  const t0=sorte(0)===1?0:MUR,t1=L-(sorte(1)===1?0:MUR),fini=a=>Math.min(V.haut-1.25,s*Math.min(a,V.w-a)-perte-1.25*k),dit=q=>`${q.genre}#${q.mur}`;let mal=0;const faute=(...w)=>{if(mal++<3)dire(nom,"finie :",...w)};
  for(let i=0;i<60;i++){const t=t0+14+H(1000)/1000*(t1-t0-28),a=V.bk+10+H(1000)/1000*(V.large-20),z=V.zp+2+H(1000)/1000*(fini(a)-6),o=[...ici(t,a),z];if(tous.some(q=>contient(q,o,-.1)))continue;
    for(let j=0;j<24;j++){regards++;const h=H(6283)/1000,v=(H(3000)-1500)/1000,d=[Math.cos(h)*Math.cos(v),Math.sin(h)*Math.cos(v),Math.sin(v)],[q,l]=voir(o,d);if(q<0)faute("un regard s'échappe de",o.map(w=>w.toFixed(0)).join(),"vers",d.map(w=>w.toFixed(2)).join());else if(!FINIS.has(tous[q].genre))faute("de dedans, on voit",dit(tous[q]),"en",o.map((w,n)=>(w+d[n]*l).toFixed(1)).join())}
    const[q,l]=voir([...ici(t,a),V.zp+12],[0,0,1]);if(q>=0&&tous[q].genre!=="Plafonnier"&&Math.abs(12+l-fini(a))>.05)faute("plafond à",(12+l).toFixed(2),"au lieu de",fini(a).toFixed(2),dit(tous[q]));const[p,n]=voir([...ici(t,a),V.zp+12],[0,0,-1]);if(p<0||tous[p].genre!=="Parquet"||Math.abs(n-11.25)>.03)faute("plancher",p<0?"absent":dit(tous[p]),n)}
  // Les quatre murs, à 20 po du plancher : un demi-pouce de gypse sur le bois. Plus bas, la plinthe.
  const tm=(t0+t1)/2,mur=(quoi,o,d,l)=>{const[q,r]=voir([...o,V.zp+Math.min(20,V.genou-3)],[...d,0]);if(q<0||tous[q].genre!=="Gypse"||Math.abs(r-l)>.03)faute(quoi,q<0?"absent":dit(tous[q]),"à",r.toFixed(2),"au lieu de",l.toFixed(2));const[g]=voir([...o,V.zp+3],[...d,0]);if(g<0||tous[g].genre!=="Boiserie")faute(quoi,"sans plinthe")};
  mur("genou de départ",ici(tm,V.w/2),b.map(v=>-v),V.large/2-.5);mur("genou d'en face",ici(tm,V.w/2),b,V.large/2-.5);mur("bout de départ",ici(tm,V.bk+5),u.map(v=>-v),tm-t0-.5);mur("bout d'arrivée",ici(tm,V.bk+5),u,t1-tm-.5);
  const lampes=f.filter(q=>q.genre==="Plafonnier"&&q.bas[2]>V.zp);if(!lampes.length)faute("aucun plafonnier");
  for(const i of[0,1]){if(sorte(i)===2)continue;const[fl,fh,fa]=ouvre(i),face=i?L+1.56:-1.56,sens=i?-1:1;
    // Du dehors, tout le pignon, de la sablière jusque sous les bardeaux.
    for(let n=0;n<220;n++){regards++;const a=3+H(1000)/1000*(V.w-6),z=V.zt-20+H(1000)/1000*(20+s*Math.min(a,V.w-a));const o=[...ici(face-sens*200,a),z],[q]=voir(o,[u[0]*sens,u[1]*sens,0]);if(q>=0&&!FINIS.has(tous[q].genre)&&tous[q].genre!=="Fondation")faute("du dehors, on voit",dit(tous[q]),"à",a.toFixed(1),(z-V.zp).toFixed(1))}
    // Sa fenêtre : de la vitre d'un côté à l'autre, entre le panneau et le mur de bout ; rien devant.
    const dans=q=>{const c=sommets(q).map(p=>[(p[0]-V.x)*u[0]+(p[1]-V.y)*u[1],(p[0]-V.x)*b[0]+(p[1]-V.y)*b[1],p[2]-V.zp]);return[0,1,2].flatMap(j=>[Math.min(...c.map(p=>p[j])),Math.max(...c.map(p=>p[j]))])},vitres=f.filter(q=>q.genre==="Vitre"&&q.bas[2]>V.zp).map(dans).filter(v=>Math.abs((v[0]+v[1])/2-face)<8);
    if(!fl){if(vitres.length)faute("une vitre sans fenêtre");continue}
    const g=Math.min(...vitres.map(v=>v[2])),d=Math.max(...vitres.map(v=>v[3])),bas=Math.min(...vitres.map(v=>v[4])),haut=Math.max(...vitres.map(v=>v[5]));if(!vitres.length||Math.abs(g-(V.w-fl)/2-3.1)>.2||Math.abs(d-(V.w+fl)/2+3.1)>.2||Math.abs(bas-fa-3.1)>.2||Math.abs(haut-fa-fh+3.1)>.2)faute("la vitre va de",[g,d,bas,haut].map(v=>v.toFixed(1)).join(),"dans une ouverture de",[(V.w-fl)/2,(V.w+fl)/2,fa,fa+fh].join())}
  // Rien de fini dans le bois de la pièce, sauf la tablette d'une fenêtre : ses bouts y entrent, cachés derrière le gypse, comme à tous les étages.
  const bois=m.P.filter(q=>(q.genre==="Ferme"||q.mur>=MURS_DU_GRENIER&&q.mur<2000)&&q.haut[2]>V.zt),neuf=f.filter(q=>DEDANS.has(q.genre)&&q.bas[2]>V.zt+1&&!(q.genre==="Boiserie"&&q.haut[2]-q.bas[2]<.8)),c=recouvrements([...bois,...neuf],.12).filter(t=>t.paire.some(q=>neuf.includes(q))&&t.paire.some(q=>bois.includes(q)));if(c.length)faute("dans le bois :",c.length,c.slice(0,3).map(t=>genresDe(t)+" de "+t.p.toFixed(2)).join(" ; "))}

// ── Des cas réglés ──
const FEN=[36,48,30];
for(const S of[8,9.5,12,16])for(const pi of[24,28,34,40]){const c=rect(0,0,36*12,pi*12),o=OPT({pente:S/12,sorte:0}),V=grenierDe(c,[0,1,0,1],grenier(o));if(!V.fait){if(V.raison!==7)dire(`${S}/12 sur ${pi} pi`,"raison",V.raison);continue}
  const nom=`${S}/12 sur ${pi} pi`,base={contour:c,pignons:[0,1,0,1],options:o};{const r=verifier(nom,base,{f:[FEN,FEN]});if(r)finir(nom,{...base,options:r.avec},r.V,S*10+pi)}verifier(nom+", de 8 à 22 pi",base,{de:96,a:264});verifier(nom+", à l'ouest",base,{de:0,a:200,f:[FEN,FEN]});
  if(S%4===0)verifier(nom+", nord-sud",{contour:rect(0,0,pi*12,36*12),pignons:[1,0,1,0],options:o},{de:200,a:36*12,f:[FEN,[24,30,36]]});
  verifier(nom+", étroite",base,{large:96,haut:84,f:[null,[30,36,36]]});verifier(nom+", entrait de 2 × 12",base,{entrait:11.25,arbaletrier:9.25,haut:V.hautMax>90?84:78})}

// À la main. 12/12 sur 28 pi : 9 1/4 + 23/32 + 3 3/4 × √2 = 15,2721 po perdus. À 8 pi, le plafond est plat à partir de 111,27 po ; avec un genou de 4 pi, la pièce
// aurait 209 po de large : elle s'arrête à 16 pi, et son genou monte à 72 - 15,27.
{const c=rect(0,0,480,336),G=(S,w,q={})=>grenierDe(rect(0,0,480,w),[0,1,0,1],grenier(OPT({pente:S/12,sorte:0}),q)),V=G(12,336);
 pres("hauteur, 12/12",V.haut,96,0);pres("largeur, 12/12",V.large,192,0);pres("genou, 12/12",V.genou,56.728,.01);pres("plafond plat, 12/12",V.plat,336-2*111.272,.01);
 // 10/12 : 14,8502 po perdus ; 336 - 2 × 62,85 ÷ 0,8333 = 185,2, donc 184 po ; le plafond est plat à partir de 133,02 po.
 const W=G(10,336);pres("largeur, 10/12",W.large,184,0);pres("genou, 10/12",W.genou,76/1.2-14.8502,.01);pres("là où il est plat, 10/12",W.bh,133.02,.01);pres("hauteur permise, 10/12",W.hautMax,130-14.8502,.01);pres("largeur permise, 10/12",W.largeMax,271,0);
 // 8/12 : 7 pi 1 po de haut, 148 po de large ; 8/12 sur 24 pi : rien, il faudrait 9 1/2 ou plus.
 const X=G(8,336);pres("hauteur, 8/12",X.haut,85,0);pres("largeur, 8/12",X.large,148,0);
 const Y=G(6,336);if(Y.fait||Y.raison!==7)dire("6/12 sur 28 pi",Y.raison);pres("la pente qu'il faudrait",Y.penteVoulue*12,8,.001);
 // À 24 pi, sous un toit de 12/12.
 const Z=G(12,288);pres("largeur, 24 pi",Z.large,160,0);pres("genou, 24 pi",Z.genou,64-15.2721,.01);
 // La pente voulue suffit, et un demi-douzième de moins ne suffit pas.
 for(const[S,w]of[[4,336],[6,336],[6,288],[5,400],[3,480],[6,260]]){const A=G(S,w),p=Math.round(A.penteVoulue*24)/2;if(A.fait||!p){dire("pente voulue",S,w,A.raison,p);continue}if(!G(p,w).fait||p-.5>S&&G(p-.5,w).fait)dire(`pente voulue depuis ${S}/12 sur ${w} po`,p)}
 if(G(4,192).penteVoulue>2||G(4,120).penteVoulue!==0)dire("pente voulue d'une toute petite portée",G(4,192).penteVoulue,G(4,120).penteVoulue);
 // Une valeur saisie l'emporte ; ce qui dépasse est refusé avec ce qu'il faudrait.
 const H=G(10,336,{haut:110});pres("hauteur saisie",H.haut,110,0);const I=G(10,336,{haut:120});if(I.fait||I.raison!==8)dire("trop haut",I.raison);pres("au plus",I.hautMax,115.15,.01);const J=G(10,336,{large:280});if(J.fait||J.raison!==9)dire("trop large",J.raison);pres("au plus",J.largeMax,271,0);if(G(10,336,{large:271}).raison!==0||G(10,336,{large:40}).raison!==9||G(10,336,{large:230}).large!==230)dire("largeurs saisies");
 // Une fenêtre trop haute ou trop large pour le mur de bout est refusée, à ce bout-là seulement.
 const K=G(10,336,{f:[[36,48,30],[36,70,30]]});if(!K.fait||K.refus0||!K.refus1||K.fl0!==36||K.fl1!==0)dire("fenêtre trop haute",K.refus0,K.refus1,K.fl0,K.fl1)}

// Ce que le toit ne permet pas, et pourquoi : la charpente reste alors la même, au bit près.
{const o=OPT({pente:1,sorte:0}),R=(nom,c,g,r,q={},oo=o)=>{const V=grenierDe(c,g,grenier(oo,q));if(V.fait||V.raison!==r)dire("refus",nom,V.fait,V.raison,"au lieu de",r);const A=maison({contour:c,pignons:g,options:oo}),B=maison({contour:c,pignons:g,options:grenier(oo,q)});if(A.n!==B.n||A.P.some((p,i)=>JSON.stringify(p)!==JSON.stringify(B.P[i])))dire("refus",nom,"a changé la charpente")},c=rect(0,0,480,336),L=[0,0,480,0,480,600,240,600,240,336,0,336];
 R("quatre versants",c,[0,0,0,0],2);R("une croupe",c,[0,1,0,0],2);R("en L",L,[0,0,1,0,0,1],4);R("un seul versant",c,[0,1,3,1],1,{},OPT({pente:.5,sorte:0}));R("trop plat",c,[0,1,0,1],7,{},OPT({pente:.5,sorte:0}));R("trop haut",c,[0,1,0,1],8,{haut:150});R("trop large",c,[0,1,0,1],9,{large:310});R("trop étroit",c,[0,1,0,1],9,{large:36});R("hors du toit",c,[0,1,0,1],10,{de:2000,a:2100});R("trop court",c,[0,1,0,1],10,{de:200,a:236});
 const V=grenierDe(c,[0,1,0,1],o);if(V.fait||V.raison||V.demande)dire("rien de demandé",V.raison)}

// Avec un plafond en pente : chacun ses fermes ; sur les mêmes, le plafond les garde, et la raison le dit.
{const c=rect(0,0,600,336),pg=[0,1,0,1],o=OPT({pente:.8333,sorte:0}),a=grenier(plafond(o,{forme:1,p:.25,de:0,a:240}),{de:300,a:600,f:[null,FEN]}),b=grenier(plafond(o,{forme:1,p:.25,de:0,a:240}),{});
 const V=grenierDe(c,pg,a),W=plafondDe(c,pg,a),X=grenierDe(c,pg,b);if(!V.fait||!W.fait)dire("plafond et grenier côte à côte",V.raison,W.raison);if(X.fait||X.raison!==11)dire("mêmes fermes",X.raison);const l=fermesDe(c,pg,a);pres("fermes en pente",l.filter(f=>f[1]===2).length,W.nombre,0);pres("fermes de grenier",l.filter(f=>f[1]===3).length,V.nombre,0);
 const m=maison({contour:c,pignons:pg,options:a}),f=recouvrements(m.P,.04).filter(t=>!ADMIS.has(genresDe(t))||genresDe(t)==="Ferme Ferme");if(f.length)dire("côte à côte, se traversent",f.length,genresDe(f[0]))}

// ── Au hasard ──
let refus=0,faits=0,traits=0;const raisons={};
for(let k=DE;k<DE+N&&rates<12;k++){const H=hasard(k*92821+17),S=7+H(8)+(H(3)?0:.5),w=12*(22+H(17)),l=12*(20+H(29)),ns=H(2)===1,c=ns?rect(0,0,w,l):rect(0,0,l,w),etages=1+H(3),partiel=H(3)===0,de=partiel?12*H(Math.floor(l/12)-9):0,a=de+12*(9+H(20));
 const fen=()=>H(3)?[24+6*H(5),30+6*H(4),[24,30,36][H(3)]]:null,q={...(H(3)?{}:{large:96+4*H(25)}),...(H(3)?{}:{haut:84+H(16)}),...(H(4)?{}:{entrait:[7.25,9.25,11.25][H(3)]}),...(partiel?{de,a}:{}),f:[fen(),fen()]};
 const o=OPT({pente:S/12,niveaux:etages,sorte:H(3),etages:1+H(2),ss:H(4)===0?1:0,egout:4*H(8),rive:4*H(6),entraxe:[12,16,24][H(3)],poteau:H(2)?104.625:92.625,p1:H(2)?104.625:92.625,p2:92.625,mur:MUR===3.5?3.5:0}),pg=ns?[1,0,1,0]:[0,1,0,1],V=grenierDe(c,pg,grenier(o,q));
 if(!V.fait){refus++;raisons[V.raison]=(raisons[V.raison]||0)+1;continue}faits++;
 const nom=`maison ${k} (toit ${S}/12, ${w/12} sur ${l/12} pi${ns?", nord-sud":""}${partiel?`, de ${de/12} à ${a/12} pi`:""}, ${etages} niveau${etages>1?"x":""})`;{const r=verifier(nom,{contour:c,pignons:pg,options:o},q);if(r&&k%3===0)finir(nom,{contour:c,pignons:pg,options:r.avec},r.V,k)}
 // Un pignon d'un trait, ou les deux : plus de mur de bout de ce côté, et rien qui se traverse.
 if(H(2)){const SS=sousToitDe(c,pg,[],grenier(o,q),etages-1),choix=SS.filter(()=>H(2));if(choix.length){traits++;const r=verifier(nom+", pignon d'un trait",{contour:c,pignons:pg,options:[...o,...choix.flat()]},q);if(r&&k%2)finir(nom+", pignon d'un trait",{contour:c,pignons:pg,options:r.avec},r.V,k)}}}
console.log(`   ${rates?"ÉCHOUÉ":"réussi"}  ${fermes} fermes de grenier, ${mesures} hauteurs mesurées, ${percees} fenêtres ; ${finies} pièces finies, ${regards} regards ; au hasard : ${faits} maisons, dont ${traits} à pignon d'un trait, ${refus} refusées (${Object.entries(raisons).map(([r,n])=>`raison ${r} : ${n}`).join(", ")}) ; ${rates} écart${rates>1?"s":""}`);if(rates)process.exit(1)}
