// Le recul de la charpente : le béton la dépasse de quelques pouces, tout autour. Le bois ne bouge pas d'un cheveu, rien ne se traverse, et le béton se
// mesure à la main.   node essais/moteur/recul.mjs
import {M,OPT,maison,conflits,reunir} from "./etages.mjs";import {recouvrements} from "./hauteurs.mjs";import {TER} from "./terrasse.mjs";
const{x,mettre,F,al}=M;let fautes=0;const dit=(nom,ok,plus='')=>{if(!ok)fautes++;console.log((ok?'bon    ':'RATÉ   ')+nom+(plus?'  '+plus:''))};
const DALLE='Dalle',BETON='Fondation',po=v=>v*12,R=1.125;
// Le contour `c` avancé de `d` pouces vers l'extérieur, un nombre par côté : les coins d'un contour d'équerre.
const avance=(c,d)=>{const n=c.length/2,p=i=>[c[(i%n)*2],c[(i%n)*2+1]],u=i=>{const[a,b]=[p(i),p(i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},D=i=>Array.isArray(d)?d[(i+n)%n]:d;
 return Array.from({length:n},(_,i)=>{const a=u((i+n-1)%n),b=u(i),[x0,y0]=p(i);return[x0+a[1]*D(i-1)+b[1]*D(i),y0-a[0]*D(i-1)-b[0]*D(i)]}).flat()};
const aire=c=>{let s=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;s+=c[i*2]*c[j*2+1]-c[j*2]*c[i*2+1]}return s/2},tour=c=>{let s=0;const n=c.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;s+=Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1])}return s};
const enveloppe=(A,n=60)=>{const p=al(4*n);x.c_enveloppe(...mettre(0,A.contour),...mettre(1,A.pignons,true),...mettre(2,A.baies||[]),...mettre(4,A.options),p,n);return[...F(p,n)]};
const cle=q=>[q.genre,q.mur,...q.bas,...q.haut].map(v=>typeof v==='number'?Math.round(v*1000)/1000:v).join();
// Les pièces de bois qui ne sont que dans l'une des deux maisons. Le pied de la lampe de chantier, lui, cherche sa place dans le sous-sol.
const ecart=(A,B)=>{const m=new Map();for(const q of A)m.set(cle(q),(m.get(cle(q))||0)+1);for(const q of B)m.set(cle(q),(m.get(cle(q))||0)-1);return[...m].filter(([,n])=>n)},bois=P=>P.filter(q=>![DALLE,BETON,'Pied'].includes(q.genre)),beton=P=>P.filter(q=>q.genre===BETON),dalles=P=>P.filter(q=>q.genre===DALLE);
const boite=P=>[0,1].flatMap(k=>[Math.min(...P.map(q=>q.bas[k])),Math.max(...P.map(q=>q.haut[k]))]),pres=(a,b,e=.01)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<e);
const RECT=[0,0,po(40),0,po(40),po(28),0,po(28)],EL=[0,0,po(40),0,po(40),po(16),po(24),po(16),po(24),po(28),0,po(28)],REC=r=>[262145,r,0,0,0];
// Un mur porteur au milieu du sous-sol, sous des poutrelles qui vont du nord au sud.
const CLOISONS={RECT:[12,po(14),po(40)-12,po(14),5.5,1,3],EL:[12,po(10),po(40)-12,po(10),5.5,1,3]};
for(const[nom,C]of[['rectangle de 40 × 28',RECT],['L à un coin rentrant',EL]])for(const ep of[8,10])for(const H of[90,96,108]){
 const cl=CLOISONS[C===RECT?'RECT':'EL'],faire=(ss,plus=[])=>{const{contour,cotes}=reunir([C,null,null,ss]),options=[...OPT({ss:1,s0:1,epb:ep,beton:H,cotes}),...plus],A={contour,cloisons:cl,options},m=maison(A);return{...m,A:{...A,pignons:m.pignons}}};
 const A=faire(C),Z=faire(C,REC(0)),B=faire(avance(C,R),REC(R)),t=`${nom}, béton de ${ep} po, ${H/12} pi : `;
 dit(t+'un recul nul ne change rien',pres([A.n],[Z.n])&&!ecart(A.P,Z.P).length);
 const e=ecart(bois(A.P),bois(B.P));dit(t+'le bois ne bouge pas',!e.length,e.slice(0,3).map(([c,n])=>n+' × '+c).join(' | '));
 const G=boite([...beton(B.P)]),G0=boite(beton(A.P));dit(t+'le béton dépasse de 1 1/8 po de chaque côté',pres(G,[G0[0]-R,G0[1]+R,G0[2]-R,G0[3]+R]),G.join(' '));
 const c0=conflits(A.P,A.P).length,c1=conflits(B.P,B.P);dit(t+'rien ne se traverse',c1.length<=c0,`${c0} ${c1.length} ${c1.slice(0,2).join(' | ')}`);
 // À la main : l'aire entre la face du dehors et celle du dedans, fois la hauteur.
 const ext=avance(C,R),int=avance(C,R-ep),v=(aire(ext)-aire(int))*H/1728,E=enveloppe(B.A).slice(30,40);
 dit(t+'béton des murs, périmètre et aire, comme à la main',Math.abs(E[6]-v)<.2&&Math.abs(E[0]-tour(ext)/12)<.01&&Math.abs(E[2]-aire(ext)/144)<.05,`${E[6].toFixed(2)} pi³ pour ${v.toFixed(2)} ; ${E[0].toFixed(3)} pi pour ${(tour(ext)/12).toFixed(3)} ; ${E[2].toFixed(2)} pi² pour ${(aire(ext)/144).toFixed(2)}`)}
// Sans sous-sol : la dalle et son muret dépassent, la charpente reste.
for(const[nom,C]of[['rectangle de 40 × 28',RECT],['L à un coin rentrant',EL]]){
 const faire=(r,pignons)=>{const{contour,cotes}=reunir([C,null,null,null]),options=[...OPT({sorte:0,cotes}),...(r?REC(r):[])];return maison({contour,options,...(pignons?{pignons}:{})})},A=faire(0),B=faire(R),t=`${nom} sur dalle : `;
 const e=ecart(bois(A.P),bois(B.P));dit(t+'le bois ne bouge pas',!e.length,e.slice(0,3).map(([c,n])=>n+' × '+c).join(' | '));
 const a=boite([...dalles(A.P),...beton(A.P)]),b=boite([...dalles(B.P),...beton(B.P)]);dit(t+'le béton dépasse de 1 1/8 po de chaque côté',pres(b,[a[0]-R,a[1]+R,a[2]-R,a[3]+R]),b.join(' '));
 const c0=conflits(A.P,A.P).length,c1=conflits(B.P,B.P);dit(t+'rien ne se traverse',c1.length<=c0,`${c0} ${c1.length} ${c1.slice(0,2).join(' | ')}`);
 // Contre un bâtiment existant, à gauche, le béton s'arrête où il s'arrêtait.
 const g=A.pignons.slice();g[C.length/2-1]=2;const a1=boite(dalles(faire(0,g).P)),b1=boite(dalles(faire(R,g).P));dit(t+'contre un mur existant, rien ne dépasse',pres(b1,[a1[0],a1[1]+R,a1[2]-R,a1[3]+R]),b1.join(' '))}
// Un sous-sol sous une partie seulement : il dépasse le long de la charpente, pas le long de la dalle voisine.
{const C=[0,0,po(56),0,po(56),po(28),0,po(28)],S0=[0,0,po(40),0,po(40),po(28),0,po(28)],cl=CLOISONS.RECT,faire=(ss,plus=[])=>{const{contour,cotes}=reunir([C,null,null,ss]),options=[...OPT({ss:1,s0:1,cotes}),...plus],A={contour,cloisons:cl,options},m=maison(A);return{...m,A:{...A,pignons:m.pignons}}};
 const A=faire(S0),B=faire(avance(S0,[R,0,R,R]),REC(R)),t='sous-sol partiel : ',e=ecart(bois(A.P),bois(B.P));dit(t+'le bois ne bouge pas',!e.length,e.slice(0,4).map(([c,n])=>n+' × '+c).join(' | '));
 const a=boite(beton(A.P)),b=boite(beton(B.P)),c0=conflits(A.P,A.P).length,c1=conflits(B.P,B.P);dit(t+'le béton dépasse où il longe la charpente',b[0]<a[0]-R+.01&&b[2]<a[2]-R+.01&&b[3]>a[3]+R-.01,`${a.join(' ')} → ${b.join(' ')}`);dit(t+'rien ne se traverse',c1.length<=c0,`${c0} ${c1.length} ${c1.slice(0,3).join(' | ')}`);
 // La dalle voisine, du joint au bord.
 const d=P=>boite(dalles(P).filter(q=>q.haut[2]>-1)),da=d(A.P),db=d(B.P);dit(t+'la dalle voisine dépasse au dehors, pas au joint',pres(db,[da[0],da[1]+R,da[2]-R,da[3]+R]),`${da.join(' ')} → ${db.join(' ')}`)}
// Une terrasse : sa lambourde suit le béton là où elle le touche ; devant la rive d'un plancher, elle n'a pas bougé. Autoportante, elle s'écarte d'un grand recul.
for(const[dit_,sorte,o,r,dos]of[['devant la dalle',0,{},R,.4375+R],['devant la rive du plancher',1,{},R,.4375],['plus bas, devant le béton du sous-sol',1,{bas:9},R,.4375+R],['autoportante',0,{seule:1,pf:0},R,2],['autoportante, recul de 4 po',0,{seule:1,pf:0,appui:1},4,4.4375]]){
 const ss=sorte?avance(RECT,r):null,faire=(s,plus)=>{const{contour,cotes}=reunir([RECT,null,null,s]),options=[...OPT({sorte,ss:sorte,s0:sorte,hors:24,cotes}),...TER(0,{hs:7.25,esc:0,...o}),...plus];return maison({contour,options,cloisons:sorte?CLOISONS.RECT:[]})},A=faire(ss&&RECT,[]),B=faire(ss,REC(r)),de=P=>P.filter(q=>q.mur===0xffff0300),t=`terrasse ${dit_} : `;
 const y=Math.max(...de(B.P).filter(q=>['Lambourde','RiveTerrasse','SoliveTerrasse','PoutreTerrasse'].includes(q.genre)).map(q=>q.haut[1]));dit(t+'sa place',de(B.P).length===de(A.P).length&&de(B.P).length>20&&Math.abs(y+dos)<.01,`${de(A.P).length} et ${de(B.P).length} pièces, à ${(-y).toFixed(4)} po`);
 const mord=recouvrements(B.P.filter(q=>q.mur===0xffff0300||q.genre===BETON||q.genre===DALLE)).filter(c=>c.paire.some(q=>q.mur===0xffff0300)&&c.paire.some(q=>q.mur!==0xffff0300));dit(t+'elle ne mord pas le béton',!mord.length,mord.slice(0,2).map(c=>`${c.paire.map(q=>q.genre).join(' × ')}, ${c.p.toFixed(2)} po`).join(' | '))}
console.log(fautes?`${fautes} écart(s)`:'tout est bon');process.exitCode=fautes?1:0;
