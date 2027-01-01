// L'ouverture centrale des poutrelles ajourées, pour les conduits, dans des planchers au hasard : rectangles, L, pans coupés, trapèzes ; avec
// murs porteurs, trémies, sous-sol entier ou partiel.
//   node essais/moteur/conduits.mjs [nombre] [première]
// Pour chaque poutrelle : le vide a la largeur demandée, va d'une membrure à l'autre, et aucune pièce n'y entre ; il reste 24 po de
// diagonales de chaque côté, en miroir quand l'ouverture est au milieu ; aucun appui ne tombe dessous, aucun chevêtre ne s'y accroche. Deux
// poutrelles de mêmes bouts ont la même ligne, deux voisines aussi dès qu'elles le peuvent ; celle qui n'a rien n'a pas la place. Avec ou sans
// ouverture, les quantités et les charges sont les mêmes.
import {M,OPT,ESC,escalier,maison,dans,charges,baiesDe,reunir} from "./etages.mjs";
const{x,mettre,F,U,al}=M,N=+process.argv[2]||300,PREMIERE=+process.argv[3]||0,PL=0xffff0000,EP=1.5,EP_PL=.71875,so=al(400000),nb=al(16),mt=al(1024),pc=al(300*40),f=v=>+v.toFixed(3);
const conduit=w=>[262144,w,0,0,0];let ratees=0;const fautes={},dire=(quoi,ou)=>{ratees++;(fautes[quoi]??=[]).push(ou)},vu={},compter=(q,n=1)=>vu[q]=(vu[q]??0)+n;
// Le plancher d'un niveau, tel que la page le lit : chaque poutrelle avec le milieu de son ouverture, ou null.
function plancher(contour,cloisons,escaliers,o,v){U(nb,4).fill(9);x.c_poutrelles(...mettre(0,contour),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,o),v,so,90000,nb,4);const[a,b,c,d]=U(nb,4),t=F(so,(a+b)*3+c*4+d),e=(a+b)*3+c*4;if(d!==a)dire("une place par poutrelle",`${d} pour ${a}`);
 return{P:Array.from({length:a},(_,i)=>({p:t[i*3],a:t[i*3+1],b:t[i*3+2],c:t[e+i]===-1?null:t[e+i]})),appuis:Array.from({length:b},(_,i)=>[t[(a+i)*3],t[(a+i)*3+1]]),chevetres:Array.from({length:c},(_,i)=>[...t.slice((a+b)*3+i*4,(a+b)*3+i*4+4)]),brut:[...t.slice(0,e)]}}
const quantites=n=>{x.c_metre(M.pp,n,0,0xffffffff,mt,180);const r=[...F(mt,180)];for(const k of[4,6,8,10])for(const p of[0,1,2,3,4,5]){x.c_achat(M.pp,n,k,p,0,0xffffffff,mt,6);r.push(...U(mt,6))}return r};
const dedans=(c,X,Y)=>{let r=false;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,y1=c[i*2+1],y2=c[j*2+1];if((y1>Y)!==(y2>Y)&&X<c[i*2]+(Y-y1)/(y2-y1)*(c[j*2]-c[i*2]))r=!r}return r};

// ── Une maison au hasard ──
function auHasard(k){let g=BigInt(k)*7919n+41n;const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);
 const a=24*(12+H(11)),b=24*(10+H(10)),p=24*(4+H(3)),q=24*(3+H(3)),forme=H(5),bas=[[0,0,a,0,a,b,0,b],[0,0,a,0,a,b-q,a-p,b-q,a-p,b,0,b],[0,0,a,0,a,b-q,a-p,b,0,b],[0,0,a,0,a,b-q,0,b],[0,q,p,0,a,0,a,b,0,b]][forme];
 // Un sous-sol sur trois n'est que sous une partie de la maison.
 const ss=H(2),partiel=ss&&forme<2&&!H(3)?[0,0,a-p,0,a-p,b,0,b]:null,niveaux=1+H(2),r=partiel?reunir([bas,...(niveaux>1?[bas]:[]),...(niveaux>1?[]:[null]),null,partiel]):null,contour=r?r.contour:bas;
 const o={niveaux,ss,sorte:ss||H(4)?1:0,etages:1,prof:[9.5,11.875,14,16][H(4)],ep:[12,16,19.2,24][H(4)],portee:120+24*H(7),s0:H(2),s1:H(2),cotes:r?.cotes},options=OPT(o),de=v=>v===0&&partiel?partiel:bas,cloisons=[],escaliers=[];
 for(const v of[...(ss?[3]:[]),...(niveaux>1?[0]:[])]){const c=de(v===3?0:1),e=v===3?8:5.5,x1=c===partiel?a-p:a,z=v===3?0:1;
  // Un mur porteur ou une poutre en travers des poutrelles, d'un bord à l'autre, là où la forme est pleine.
  if(H(3)){const sens=o["s"+z],t=.3+.05*H(9),large=forme===1&&c!==partiel?a-p:x1,haut=forme===3||forme===4&&!partiel?b-q:b;cloisons.push(...(sens?[e,haut*t+(forme===4?q:0),large-e,haut*t+(forme===4?q:0)]:[large*t,e+(forme===4?q:0),large*t,haut-e]),[3.5,5.5][H(2)],1+H(2),v)}
  if(H(3))for(let t=0;t<30;t++){const s=ESC({niv:v,x:H(x1),y:H(b),sens:H(4),forme:H(3),gauche:H(2),large:34+H(9),giron:10+.25*H(6),avant:H(12)}),E=escalier(s,options).emprise,m=e+2;if([[E.x0-m,E.y0-m],[E.x1+m,E.y0-m],[E.x1+m,E.y1+m],[E.x0-m,E.y1+m]].every(q=>dedans(c,...q))){escaliers.push(...s);break}}}
 const pignons=maison({contour,options}).pignons,baies=[];for(let v=0,d=0;v<niveaux;v++){const g=pignons.slice(r?d:0,(r?d:0)+bas.length/2);d+=bas.length/2;baies.push(...baiesDe(bas,[...g],options,v))}
 return{k,forme,contour,pignons,baies,cloisons,escaliers,options,o,de,w:[16,20,24][H(3)]}}

for(let k=PREMIERE;k<PREMIERE+N;k++){const h=auHasard(k),{o,w}=h,bord=w/2+EP,avec=[...h.options,...conduit(w)],sans=[...h.options,...conduit(0)],nom=`maison ${k}, forme ${h.forme}`;
 const m0=maison({...h,options:sans}),q0=quantites(m0.n),c0=charges({...h,options:sans},pc,300),m=maison({...h,options:avec});
 if(quantites(m.n).some((v,i)=>v!==q0[i]))dire("mêmes quantités avec ou sans ouverture",nom);if(JSON.stringify(charges({...h,options:avec},pc,300))!==JSON.stringify(c0))dire("mêmes charges avec ou sans ouverture",nom);
 for(let v=0;v<o.niveaux;v++){if(!v&&!o.sorte)continue;const c=h.de(v),S=plancher(c,h.cloisons,h.escaliers,avec,v),S0=plancher(c,h.cloisons,h.escaliers,sans,v),sens=o["s"+v],ou=`${nom}, niveau ${v}`;compter("planchers");
  if(S0.P.some(p=>p.c!=null))dire("aucune ouverture à 0 po",ou);if(S.brut.some((t,i)=>t!==S0.brut[i]))dire("les poutrelles restent à leur place",ou);
  const tourne=q=>sens?[q[1],q[3],q[0],q[2]]:[q[0],q[2],q[1],q[3]],le=sens?1:0,tr=1-le,zh=m.infos[6+6*v]-EP_PL,zb=zh-o.prof;
  // Ce qui porte une poutrelle entre ses bouts : les murs et poutres du dessous, puis les appuis à prévoir.
  const dessous=v?v-1:3,portants=[];for(let i=0;i<h.cloisons.length;i+=7){const q=h.cloisons.slice(i,i+7);if(q[6]!==dessous||!q[5])continue;const[a0,a1,p0,p1]=tourne(q);if(Math.abs(p1-p0)>=6)portants.push({x:a0,e:q[4]/2,p0:Math.min(p0,p1)-2,p1:Math.max(p0,p1)+2})}
  const appuis=p=>[...portants.filter(q=>p.p>=q.p0&&p.p<=q.p1).map(q=>q.x),...S.appuis.filter(q=>q[0]===p.p).map(q=>q[1])].filter(s=>s>p.a+1&&s<p.b-1).sort((s,t)=>s-t);
  // La travée qui reçoit l'ouverture : la plus longue, la première à égalité.
  const travee=p=>{const l=[p.a,...appuis(p),p.b];let r=[l[0],l[1]];for(let i=2;i<l.length;i++)if(l[i]-l[i-1]>r[1]-r[0]+.1)r=[l[i-1],l[i]];return r},Q=S.chevetres.map(tourne);
  const gene=(p,s)=>Q.some(([s0,s1,p0,p1])=>s+bord>s0&&s-bord<s1&&p.p>p0-7&&p.p<p1+7),va=(p,s,jeu)=>{const[a,b]=travee(p);return Math.abs(s-(a+b)/2)<=(b-a)/6+.5+jeu&&s-bord-a-EP-.0625>=24-jeu&&b-s-bord-EP-.0625>=24-jeu&&!gene(p,s)};
  // ── L'alignement ── À un centième de pouce près, une place juste assez grande peut servir ou non.
  for(const p of S.P){const[a,b]=travee(p),mi=(a+b)/2,ici=`${ou}, poutrelle en ${f(p.p)}, de ${f(p.a)} à ${f(p.b)}, ouverture ${p.c==null?"aucune":"en "+f(p.c)}`;compter("poutrelles");
   if(p.c==null){if(va(p,mi,-.01))dire("une poutrelle assez longue a son ouverture",ici);if(b-a>=w+2*(24+2*EP+.0625))compter("sans ouverture, devant un chevêtre");continue}compter("ouvertures");
   if(!va(p,p.c,.01))dire("l'ouverture est dans le tiers du milieu, loin des bouts, des appuis et des chevêtres",ici);if(Math.abs(p.c-mi)>.01){compter("hors de leur milieu, sur la ligne des autres");
    // La ligne est le milieu de l'une de celles qui la partagent, ou la dernière place que l'une d'elles permet.
    const e=q=>{const[a,b]=travee(q),l=b-a;return[Math.abs((a+b)/2-p.c),Math.min(l/6+.5,l/2-bord-24-EP-.0625)]},E=S.P.filter(q=>q.c===p.c).map(e);if(E.every(q=>q[0]>.01)){compter("lignes qui ne sont le milieu de personne");if(!E.some(q=>Math.abs(q[0]-q[1])<.01))dire("un écart en aligne d'autres",ici)}}
   for(const q of S.P){if(q.c===p.c)continue;if(Math.abs(q.a-p.a)<1e-4&&Math.abs(q.b-p.b)<1e-4&&!gene(q,p.c)&&!gene(p,q.c??p.c)&&travee(q).join()===travee(p).join())dire("mêmes bouts, même ligne",`${ici} ; en ${f(q.p)} : ${q.c}`);
    if(q.c!=null&&q.p>p.p&&q.p-p.p<o.ep+.5&&Math.min(p.b,q.b)-Math.max(p.a,q.a)>1&&va(p,q.c,-.01)&&va(q,p.c,-.01))dire("deux voisines se partagent la ligne quand elles le peuvent",`${ici} ; en ${f(q.p)} : ${f(q.c)}`)}}
  // ── Les pièces ── Les poutrelles d'un plancher se suivent dans l'ordre où la page les reçoit.
  const mur=PL+v,groupes=[...Map.groupBy(m.P.filter(q=>q.genre==="Poutrelle"&&q.mur===mur),q=>q.rang).values()],autres=m.P.filter(q=>q.mur===mur&&q.genre!=="SousPlancher");if(groupes.length!==S.P.length){dire("une poutrelle bâtie par poutrelle annoncée",ou);continue}
  S.P.forEach((p,i)=>{const G=groupes[i],ici=`${ou}, poutrelle en ${f(p.p)}, de ${f(p.a)} à ${f(p.b)}, ouverture en ${p.c}`,bas=G.find(q=>q.nominal===1);if(G.filter(q=>q.nominal).length!==1||Math.abs(bas.longueur-p.b+p.a)>.01||Math.abs((bas.bas[tr]+bas.haut[tr])/2-p.p)>.01){dire("une seule membrure porte la longueur",ici);return}if(p.c==null)return;
   const ames=G.filter(q=>q.haut[2]-q.bas[2]>EP+.01),g=p.c-w/2,d=p.c+w/2,dedans_=ames.filter(q=>q.haut[le]>g+.01&&q.bas[le]<d-.01);if(dedans_.length)dire("aucune âme dans l'ouverture",ici);
   const pres=(s,t)=>ames.some(q=>Math.abs(q.bas[le]-s)<.01&&Math.abs(q.haut[le]-t)<.01&&Math.abs(q.bas[2]-zb-EP)<.01&&Math.abs(q.haut[2]-zh+EP)<.01);if(!pres(g-EP,g)||!pres(d,d+EP))dire("un montant de membrure à membrure de chaque côté du vide",ici);
   // Le vide, sondé point par point : rien du plancher n'y entre.
   const pres_=autres.filter(q=>q.haut[le]>g+.01&&q.bas[le]<d-.01&&q.haut[tr]>p.p-1.74&&q.bas[tr]<p.p+1.74&&q.haut[2]>zb+EP+.01&&q.bas[2]<zh-EP-.01);
   for(let u=0;u<7;u++)for(let t=0;t<3;t++)for(let z=0;z<4;z++){const P=[0,0,zb+EP+(o.prof-2*EP)*(z+.5)/4];P[le]=g+w*(u+.5)/7;P[tr]=p.p+(t-1)*1.6;const q=pres_.find(q=>dans(q,P,.01));if(q){dire("rien n'entre dans le vide",`${ici} : ${q.genre}`);u=t=z=9}}
   // Des diagonales de chaque côté, d'un montant à l'autre, sans vide.
   for(const[s,t]of[[p.a+.0625+EP,g-EP],[d+EP,p.b-.0625-EP]]){const L=ames.filter(q=>q.bas[le]>s-.01&&q.haut[le]<t+.01&&q.haut[le]-q.bas[le]>EP+.01).sort((q,r)=>q.bas[le]-r.bas[le]);if(t-s<23.99||!L.length||Math.abs(L[0].bas[le]-s)>.01||Math.abs(L.at(-1).haut[le]-t)>.01||L.some((q,j)=>j&&Math.abs(q.bas[le]-L[j-1].haut[le])>.01))dire("des diagonales du bout au montant de l'ouverture",ici)}
   if(Math.abs(p.c-(p.a+p.b)/2)<.001){const e=q=>[q.bas[le]-p.a,q.haut[le]-p.a,q.bas[2],q.haut[2]].map(s=>s.toFixed(1)).join(),r=q=>[p.b-q.haut[le],p.b-q.bas[le],q.bas[2],q.haut[2]].map(s=>s.toFixed(1)).join();if(ames.map(e).sort().join("|")!==ames.map(r).sort().join("|")){const A=ames.map(q=>[q.bas[le]-p.a,q.haut[le]-p.a]),B=ames.map(q=>[p.b-q.haut[le],p.b-q.bas[le]]);if(A.some(u=>!B.some(t=>Math.abs(t[0]-u[0])<.02&&Math.abs(t[1]-u[1])<.02)))dire("un côté est le miroir de l'autre",ici)}compter("au milieu, en miroir")}
  });
 }}

// ── Des cas connus d'avance ──
const rect=(a,b)=>[0,0,a,0,a,b,0,b],lignes=(...t)=>[...new Set(plancher(...t).P.map(p=>p.c))].sort((a,b)=>a-b),meme=(quoi,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))dire(quoi,`${JSON.stringify(a)} au lieu de ${JSON.stringify(b)}`)},bungalow=[rect(480,312),[8,156,472,156,5.5,1,3],[]],O=OPT({ss:1,s0:1});
// 26 pi sur un mur porteur au centre : chaque portée va de la solive de rive, à 1 1/8 po, à l'axe du mur ; une ligne par portée.
meme("un bungalow à appui central a deux lignes",lignes(...bungalow,O,0),[(1.125+156)/2,(156+312-1.125)/2]);meme("sans enregistrement, 24 po",plancher(...bungalow,O,0),plancher(...bungalow,[...O,...conduit(24)],0));
for(const w of[-5,3,60,1e9,NaN])meme(`une largeur absurde (${w}) laisse 24 po`,maison({contour:bungalow[0],options:[...O,...conduit(w)]}).P.length,maison({contour:bungalow[0],options:O}).P.length);
meme("aucune dans les poutrelles en I",lignes(...bungalow,OPT({ss:1,s0:1,sorte:2}),0),[null]);{const I=OPT({ss:1,sorte:2}),b=rect(480,312);meme("les poutrelles en I ne changent pas",maison({contour:b,options:[...I,...conduit(24)]}).P,maison({contour:b,options:[...I,...conduit(0)]}).P)}
// Il faut 24 po de diagonales de chaque côté : 24 + 2 × (24 + 2 × 1 1/2) + 1/8, soit 78 1/8 po de portée ; la maison a 2 1/4 po de plus.
meme("à 78 po de portée, rien",lignes(rect(480,80.25),[],[],O,0),[null]);meme("à 78 1/4 po, une ouverture",lignes(rect(480,80.5),[],[],O,0),[40.25]);
// Une poutrelle de 18 pi passe d'un trait sur le mur porteur du milieu : son ouverture va au milieu d'une travée, pas au-dessus du mur.
meme("rien au-dessus d'un appui",lignes(rect(360,216),[5.5,108,354.5,108,3.5,1,0],[],OPT({niveaux:2,s1:1}),1),[(1.125+108)/2]);
// Une cage d'escalier raccourcit huit poutrelles de 13 pi 11 po. Large de 36 po, elle leur laisse 124 5/8 po, et le milieu des autres leur convient
// encore ; large de 38 po, 122 5/8 po : toutes se rejoignent au bord de leur tiers du milieu, à 1 3/16 po de celui des autres.
for(const[large,ligne]of[[36,(168+334.875)/2],[38,(212.25+334.875)/2-(334.875-212.25)/6-.5]])meme(`une cage de ${large} po ne brise pas la ligne`,lignes(rect(480,336),[8,168,472,168,5.5,1,3],ESC({niv:3,x:120,y:170.75,sens:0,forme:0,gauche:1,large,giron:10.25,avant:0}),O,0).map(f),[(1.125+168)/2,ligne].map(f));
// L'enregistrement voisine avec ceux des murs et des poutres, dans n'importe quel ordre.
{const b=rect(480,312),mur=[3,120,120,0,0],p=[65536+256*3+4,11.25,72,1,0],c=[8,156,472,156,4.5,2,3],q=(...r)=>maison({contour:b,cloisons:c,options:[...O,...r.flat()]}).P;meme("l'ordre des enregistrements n'y fait rien",q(mur,p,conduit(20)),q(conduit(20),mur,p));const autres=l=>l.filter(t=>t.genre!=="Poutrelle");meme("les murs et les poutres ne changent pas",autres(q(mur,p,conduit(20))),autres(q(mur,p)))}
console.log("maisons",N,Object.entries(vu).map(([q,n])=>`${q} ${n}`).join(", "));for(const[q,l]of Object.entries(fautes))console.log("ÉCHEC",q,`(${l.length})`,"\n   "+l.slice(0,3).join("\n   "));console.log("ratées",ratees);if(ratees)process.exit(1);
