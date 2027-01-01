// La cage d'escalier le long d'une ligne d'appui : mur porteur, poutre dessinée, ou appui que le plancher prévoit d'office.
//   node essais/moteur/cage.mjs [nombre]
// Quand la ligne passe à 6 1/2 po au plus du bord de la trémie, du côté plein, les poutrelles de ce côté portent sur elle et la dépassent
// jusqu'au bord : pas de chevêtre, mais une solive de rive ; l'appui court d'un mur à l'autre, sa poutre est d'un seul morceau,
// et aucune colonne ne tombe dans la cage. À cheval sur la ligne, ou plus loin, le chevêtre reste. Partout, rien ne se pénètre, aucune
// poutrelle ne dépasse sa portée, et le sous-plancher couvre la bande entre la ligne et la trémie.
import {M,OPT,ESC,MUR,escalier,maison,conflits,dans,solivage,charges} from "./etages.mjs";import {portique} from "./colonnes.mjs";
const pc=M.al(800*40),N=+process.argv[2]||600,f=v=>+v.toFixed(2),PL=0xffff0000,EP_PL=.71875;
let g=1n;const H=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};for(let i=0;i<4;i++)H(7);
let ratees=0,pire=1;const fautes={},vus={},compter=q=>vus[q]=(vus[q]||0)+1;
// De combien deux pièces droites se pénètrent, vues de dessus.
const mord=([a,b])=>Math.min(...[0,1].map(i=>Math.min(a.haut[i],b.haut[i])-Math.max(a.bas[i],b.bas[i])));
// Le long des poutrelles, puis en travers.
const tourne=(t,sens)=>sens?[t.y0,t.y1,t.x0,t.x1]:[t.x0,t.x1,t.y0,t.y1],rect=(a,b)=>[0,0,a,0,a,b,0,b];
for(let k=0;k<N;k++){
 const sens=H(2),long=24*(13+H(8)),large=24*(15+H(8)),contour=sens?rect(large,long):rect(long,large),sousSol=H(2),niv=sousSol?0:1,dessous=sousSol?3:0;
 const nature=["office","mur","poutre"][H(3)],ep=[12,16,19.2,24][H(4)],sorte=1+H(2),epb=[8,10][H(2)],bord=sousSol?epb:MUR;
 // D'office, il faut une portée qui demande un appui ; un mur, lui, porte aussi les poutrelles assez longues pour passer dessus.
 const portee=nature==="office"?Math.max(120,24*Math.ceil(long/48+H(3))):120+24*H(10);if(nature==="office"&&portee>=long-2.3)continue;
 const niveaux=1+(sousSol?H(2):1),o=OPT({niveaux,ss:sousSol,epb,beton:[90,96,108][H(3)],sorte,etages:sorte,prof:[9.5,11.875,14,16][H(4)],ep,portee,s0:sens,s1:sens,poteau:92.625+12*H(2),p1:92.625});
 const P2=(s,p)=>sens?[p,s]:[s,p],cloisons=[],poutres=[],ligneA=Math.round((long*(.35+.3*H(100)/100))*4)/4;
 const mur=(x,e,porteur,v)=>cloisons.push(...P2(x,v===3?epb:MUR),...P2(x,large-(v===3?epb:MUR)),e,porteur,v);
 const epMur=[3.5,5.5][H(2)];if(nature==="mur")mur(ligneA,epMur,1,dessous);if(nature==="poutre"){mur(ligneA,4.5,2,dessous);poutres.push(...portique(256*dessous+4,{haut:9.25,ecart:96,fut:H(3)}))}
 const sans=solivage(contour,cloisons,[],[...o,...poutres],niv),lignes=nature==="office"?[...new Set(sans.appuis.map(a=>a[1]))]:[ligneA];if(!lignes.length)continue;const x=lignes[H(lignes.length)];
 // Un escalier de n'importe quelle forme ; un des bords de ses trémies vient à `d` de la ligne.
 const forme=H(3),patron={niv:dessous,sens:H(4),forme,gauche:H(2),large:34+H(9),giron:10+.25*H(6),avant:H(12),jour:2*H(3)},t0=escalier(ESC({...patron,x:0,y:0}),o),T0=t0.trous.map(t=>tourne(t,sens)),E0=tourne(t0.emprise,sens);
 const i=H(T0.length),apres=H(2),b0=T0[i][apres],demiAppui=nature==="mur"?epMur/2:2.25,d=[-3,0,demiAppui-.6,demiAppui-.4,demiAppui,2.75,2.75,4,5.25,6.5,6.6,8,12][H(13)];
 // La cage ne doit pas passer sous la ligne : ce bord est aussi celui de l'escalier.
 if(apres?E0[1]>b0+1.2:E0[0]<b0-1.2)continue;
 const ds=apres?x-d-b0:x+d-b0,libre=large-2*bord-4-(E0[3]-E0[2]);if(libre<1||E0[0]+ds<bord||E0[1]+ds>long-bord)continue;const dp=bord+2-E0[2]+H(Math.floor(libre*4))/4;
 const [X,Y]=P2(ds,dp),e=ESC({...patron,x:X,y:Y}),esc=escalier(e,o),T=esc.trous.map(t=>tourne(t,sens)),[s0,s1,p0,p1]=T[i],s=apres?s1:s0,demi=sorte===1?1.75:1.25;
 const cas=`cas ${k} (${nature}, sens ${sens}, forme ${forme}, ${apres?"ligne après":"ligne avant"} la trémie, à ${d} po, plancher ${niv}, aux ${ep}, portée ${portee}, ${long} × ${large})`,dire=(quoi,detail="")=>{ratees++;(fautes[quoi]??=[]).push(`${cas} : ${detail}`)};
 const S=solivage(contour,cloisons,e,[...o,...poutres],niv),coupe=p=>p+demi>p0+.05&&p-demi<p1-.05,porte=d>=demiAppui-.5&&d<=6.5;
 // Les rangs courants que ce bord arrête, s'il y a place de l'autre côté et si l'autre trémie ne s'y trouve pas.
 const cote=apres?s+.1:s-.1,autre=p=>T.some((t,j)=>j!==i&&cote>t[0]&&cote<t[1]&&p+demi>t[2]+.05&&p-demi<t[3]-.05),rangs=[];for(let p=ep;p<large-.5;p+=ep)if(coupe(p)&&!autre(p))rangs.push(p);
 if(!rangs.length)continue;compter(nature);compter(porte?"longe":"à cheval ou plus loin");
 const chevetre=S.chevetres.map(([a,b,c,e])=>tourne({x0:a,y0:b,x1:c,y1:e},sens)).some(t=>Math.abs((apres?t[0]:t[1])-s)<.01&&t[2]<p1-.1&&t[3]>p0+.1);
 if(chevetre===porte)dire(porte?"pas de chevêtre le long de la ligne":"le chevêtre reste ailleurs",S.chevetres.map(c=>c.map(f)).join(" | "));
 if(porte)for(const p of rangs){const q=S.poutrelles.filter(r=>Math.abs(r[0]-p)<.01&&(apres?r[1]>s0:r[2]<s1));
  // Une jumelée qui commence sur la ligne arrête là la courante dont elle prend la place ; assez longue pour passer tout droit, elle en tient lieu.
  const v=apres?1:2,bout=apres?s+1.125:s-1.125,voisines=S.poutrelles.filter(r=>Math.abs(r[0]-p)<2*demi);
  if(!q.some(r=>Math.abs(r[v]-bout)<.01||Math.abs(r[v]-x)<.01&&voisines.some(j=>Math.abs(j[3-v]-x)<.01))&&!voisines.some(r=>r[1]<x-7&&r[2]>x+7))dire("la poutrelle porte sur la ligne et va jusqu'à la solive de rive",`rang ${f(p)} : ${q.map(r=>r.map(f).join("/")).join("  ")}, ligne en ${f(x)}, bord en ${f(s)}`);
  if(nature==="office"&&!S.appuis.some(a=>Math.abs(a[0]-p)<.01&&Math.abs(a[1]-x)<.01))dire("elle y demande son appui",`rang ${f(p)}`)}
 const entiere=T.every(t=>(x<t[0]?t[0]-x:x>t[1]?x-t[1]:-1)>=demiAppui-.5);
 if(porte&&entiere&&nature==="office"){const l=S.appuis.filter(a=>Math.abs(a[1]-x)<.01).map(a=>a[0]).sort((a,b)=>a-b);if(l.some((p,j)=>j&&p-l[j-1]>ep+.5)||l[0]>ep*2||l.at(-1)<large-2*ep-.5)dire("l'appui est continu",l.map(f).join())}
 // La portée va d'un appui à l'autre : ce qui dépasse la ligne, jusqu'à la solive de rive, n'en est pas.
 for(const p of S.poutrelles){let l=p[2]-p[1];for(const t of T)for(const [v,bout] of [[2,t[0]-1.125],[1,t[1]+1.125]])if(Math.abs(p[v]-bout)<.01)l-=Math.min(5.375,Math.abs(bout-x));if(l>portee+.02)dire("aucune poutrelle au-delà de sa portée",p.map(f).join())}
 for(let a=0;a<S.poutrelles.length;a++)for(let b=a+1;b<S.poutrelles.length;b++){const p=S.poutrelles[a],r=S.poutrelles[b];if(Math.abs(p[0]-r[0])<2*demi-.03&&Math.min(p[2],r[2])-Math.max(p[1],r[1])>=.1)dire("deux poutrelles à la même place",`${p.map(f)} × ${r.map(f)}`)}
 // ── La maison entière ── Deux limites connues, dites dans MOTEUR.md : la poutre logée dans un béton de 8 po mord de 1 po dans la lisse
 // d'assise, et le nez d'une marche entame parfois une colonne de moins d'un pouce. Le pied d'une lampe n'est pas de la charpente.
 // À l'étage, une fois sur deux, une autre poutre sur la même ligne : ses colonnes tombent le long de la cage.
 const h={contour,pignons:[0,0,0,0],cloisons:[...cloisons],escaliers:e,options:[...o,...poutres]};
 const haut=niv+1<=niveaux&&H(2);if(haut){h.cloisons.push(...P2(x,MUR),...P2(x,large-MUR),4.5,2,niv);h.options.push(...portique(256*niv+4,{haut:9.25,ecart:48,fut:H(3)}))}
 const m=maison(h),z=m.infos[6+niv*6],F=m.P.filter(q=>q.mur===PL+niv),dedans=(X,Y,jeu=0)=>esc.trous.some(t=>X>t.x0+jeu&&X<t.x1-jeu&&Y>t.y0+jeu&&Y<t.y1-jeu),bande=q=>tourne({x0:q.bas[0],y0:q.bas[1],x1:q.haut[0],y1:q.haut[1]},sens);
 for(const q of m.P)if(q.genre==="Colonne"&&q.mur>=PL&&dedans((q.bas[0]+q.haut[0])/2,(q.bas[1]+q.haut[1])/2))dire("aucune colonne d'office dans la cage",q.bas.map(f).join());
 const C=F.filter(q=>q.genre!=="SousPlancher"&&(porte&&d>=demiAppui||q.genre==="Bloc")&&!(["Colonne","Poutre"].includes(q.genre)&&Math.abs((bande(q)[0]+bande(q)[1])/2-x)>.1)),X2=conflits(C,m.P.filter(q=>q.genre!=="SousPlancher"),5,.03).filter(([,p])=>!(p.paire.some(q=>q.genre==="Assise")&&p.paire.some(q=>q.genre==="Poutre")||p.paire.some(q=>q.genre==="Colonne")&&p.paire.some(q=>q.genre==="Marche")&&mord(p.paire)<1||p.paire.some(q=>q.genre==="Pied")));
 if(X2.length)dire("rien ne se pénètre",`${X2.length} paires, dont ${X2[0][0]} en ${X2[0][1]}`);
 for(const q of F)if(q.genre==="Bloc"&&dedans((q.bas[0]+q.haut[0])/2,(q.bas[1]+q.haut[1])/2,.05))dire("aucun bloc dans la cage",q.bas.map(f).join());
 if(!porte)continue;
 // Une colonne de l'étage posée sur la ligne, tout contre la cage, porte sur du bois : les blocs et les poutrelles couvrent son pied, dans la
 // largeur de ce qui la reçoit. Au coin de la cage, une jumelée et une courante se suivent en décalé : il reste un vide trop étroit pour un bloc,
 // mais plus de la moitié du pied porte toujours.
 if(haut)for(const q of charges(h,pc,800)){if(q.origine||q.de!==256*niv+4||q.niveau!==dessous||![1,2,3].includes(q.recu))continue;
  const fut=m.P.filter(p=>p.mur===q.de&&p.genre!=="Poutre"&&Math.hypot((p.bas[0]+p.haut[0])/2-q.x,(p.bas[1]+p.haut[1])/2-q.y)<9);if(!fut.length)continue;
  const [x0,y0,x1,y1]=[0,1].map(j=>Math.max(Math.min(...fut.map(p=>p.bas[j])),j===sens?x-demiAppui:0)).concat([0,1].map(j=>Math.min(Math.max(...fut.map(p=>p.haut[j])),j===sens?x+demiAppui:1e9))),bois=F.filter(p=>["Bloc","Poutrelle","Chevetre","Rive"].includes(p.genre)&&p.bas[0]<x1&&p.haut[0]>x0&&p.bas[1]<y1&&p.haut[1]>y0);
  let n=0;for(let a=.5;a<12;a++)for(let b=.5;b<12;b++){const X=x0+(x1-x0)*a/12,Y=y0+(y1-y0)*b/12;if(bois.some(p=>X>p.bas[0]&&X<p.haut[0]&&Y>p.bas[1]&&Y<p.haut[1]))n++}
  compter("colonnes de l'étage sur la ligne");pire=Math.min(pire,n/144);if(n/144<=.5)dire("sous une colonne de l'étage, le plancher est plein",`${f(q.x)},${f(q.y)} : ${Math.round(n/1.44)} % du pied`)}
 // La solive de rive ferme le bord, sur toute sa largeur ou jusqu'à l'autre trémie.
 if(!F.some(q=>{const t=bande(q);return q.genre==="Rive"&&Math.abs((apres?t[0]:t[1])-s)<.02&&Math.abs(t[1]-t[0]-1.125)<.02&&t[2]>p0-.1&&t[3]<p1+.1}))dire("une solive de rive ferme le bord");
 for(let j=1;j<12;j++){const p=Math.round(p0+(p1-p0)*j/12)+.37;if(autre(p))continue;for(const v of [.3,.5,.9]){const pt=P2(x+(s-x)*v,p);if(!F.some(q=>q.genre==="SousPlancher"&&dans(q,[...pt,z-EP_PL/2],-.1)))dire("le sous-plancher couvre la bande",pt.map(f).join())}}
 if(nature==="office"&&entiere){const B=m.P.filter(q=>q.genre==="Poutre"&&q.mur===PL+niv).map(bande).filter(t=>Math.abs((t[0]+t[1])/2-x)<.1);if(B.length!==1||B[0][3]-B[0][2]<large-2*bord-.1)dire("une seule poutre, d'un mur à l'autre",B.map(t=>t.map(f).join("/")).join(" | "));
  // Au sous-sol, ses charges vont toutes au béton ou à une semelle.
  if(sousSol){const L=charges(h,pc,800).filter(q=>q.origine===4&&q.niveau===3&&Math.abs((sens?q.y:q.x)-x)<.1),bouts=L.filter(q=>q.recu===4).length;if(bouts!==2||L.some(q=>![4,5].includes(q.recu)))dire("ses charges vont au sol",L.map(q=>`${f(q.x)},${f(q.y)}:${q.recu}`).join("  "))}}
}
for(const [quoi,l] of Object.entries(fautes)){console.log(`ÉCHOUÉ  ${quoi} : ${l.length}`);for(const t of l.slice(0,4))console.log("        "+t)}
console.log(`${ratees?"ÉCHOUÉ":"réussi"}  cages le long d'une ligne d'appui : ${Object.entries(vus).map(([k,v])=>`${k} ${v}`).join(", ")} ; pied le moins bien porté ${Math.round(pire*100)} % ; ${ratees} défauts`);
if(ratees||!vus.longe)process.exit(1);
