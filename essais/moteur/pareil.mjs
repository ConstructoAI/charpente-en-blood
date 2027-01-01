// Une maison d'un seul niveau, sans escalier : le moteur doit donner exactement les quantités de la version d'avant les étages,
// gardée ici comme référence (reference-un-niveau.wasm), quand on lui demande des croupes et des noues en chevrons. Quatre différences
// sont voulues : sur un plancher de bois, les panneaux muraux couvrent aussi la solive de rive et la lisse d'assise, sur tout le
// pourtour ; dans un mur de 9 pi, quatre blocages au lieu de trois reçoivent une cloison (CNB 2020, 9.23.10.5. 2)), et leurs 2 × 4
// s'ajoutent à ceux qu'on achète ; aux 19,2 po, les feuilles du sous-plancher se découpent autrement (9.23.15.4. 2)), à surface égale ;
// une poutrelle couchée au-dessus d'un mur n'a plus son bout de poutre, long d'un entraxe ou deux.
import {fileURLToPath} from "node:url";import {charger} from "./moteur.mjs";import{M as N,OPT} from "./etages.mjs";const A=charger(fileURLToPath(new URL("reference-un-niveau.wasm",import.meta.url)));
let g=7n;const R=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};
const ia=A.al(400),ib=N.al(400),ta=A.al(4096),tb=N.al(4096);let ec=0,cas=0;
for(let k=0;k<1500&&ec<5;k++){const a=24*(10+R(10)),b=24*(10+R(8)),p=24*(3+R(4)),q=24*(3+R(4)),F=[[0,0,a,0,a,b,0,b],[0,0,a,0,a,b-q,a-p,b-q,a-p,b,0,b],[0,q,p,q,p,0,a-72,0,a-72,q,a,q,a,q+b,0,q+b],[0,0,a,0,a,b-q,a-p,b,0,b],[0,0,a,0,a+p,b/2,a,b,0,b]][R(5)],n=F.length/2;
 const pot=R(2)?104.625:92.625,ent=[12,16,24][R(3)],pente=(3+R(10))/12,sorte=R(3),prof=[9.5,11.875,14,16][R(4)],ep=[12,16,19.2,24][R(4)],sens=R(2),portee=120+24*R(7),eg=4*R(9),ri=4*R(7);
 const cl=R(2)&&F.length===8?[5.5,b/2,a-5.5,b/2,3.5,R(2)]:[],by=[];
 const ca=A.mettre(0,F),cb=N.mettre(0,F),ga=A.mettre(1,Array(n).fill(0),true),gb=N.mettre(1,Array(n).fill(0),true);
 const oa=[pot,ent,pente,sorte,prof,ep,sens,portee,eg,ri],ob=OPT({poteau:pot,entraxe:ent,pente,sorte,prof,ep,portee,egout:eg,rive:ri,s0:sens,recul:-1});
 A.x.c_proposer_pignons(...ca,...ga);N.x.c_proposer_pignons(...cb,...gb,...N.mettre(4,ob));
 const nb=A.x.c_proposer_baies(...ca,...ga,A.sortie,1600),ba=[...A.F(A.sortie,nb*4)],nc=N.x.c_proposer_baies(...cb,...gb,...N.mettre(4,ob),0,N.sortie,1600),bb=[...N.F(N.sortie,nc*4)];
 const na=A.x.c_batir(...ca,...ga,...A.mettre(2,ba),...A.mettre(3,cl),...A.mettre(4,oa),A.pp,A.CP,ia,64),nn=N.x.c_batir(...cb,...gb,...N.mettre(2,bb.flatMap((v,i)=>i%4===3?[v,0]:[v])),...N.mettre(3,cl.length?[...cl,0]:[]),...N.mettre(5,[]),...N.mettre(4,ob),N.pp,N.CP,ib,90);cas++;
 A.x.c_metre(A.pp,na,0,0xffffffff,ta,128);N.x.c_metre(N.pp,nn,0,0xffffffff,tb,128);const x=[...A.F(ta,128)],y=[...N.F(tb,128)];const tour=F.reduce((s,v,i)=>i%2?s:s+Math.hypot(F[(i+2)%F.length]-v,F[(i+3)%F.length]-F[i+1]),0),rive=sorte?tour*(prof+.71875+1.5)/144:0;
 const d=x.map((v,i)=>[i>>2,i%4,v,y[i]]).filter(([i,j,v,w])=>i===10&&sorte?j===3&&Math.abs(w-v-rive)>rive*.01+.1:Math.abs(v*(i===16&&pot>100?4/3:1)-w)>Math.max(.02,Math.abs(v)*2e-4)&&!(i===0)&&!(i===18&&ep===19.2&&(!j||Math.abs(v-w)<v*.002))&&!(i===21&&sorte&&x[84]>y[84]&&(x[85]-y[85])*12>=(x[84]-y[84])*ep-.1&&(x[85]-y[85])*12<=(x[84]-y[84])*ep*2+.1));
 let ach=[];for(const m of[4,6,8,10])for(const part of[0,1,2]){if(m===4&&!part&&pot>100&&x[64])continue;A.x.c_achat(A.pp,na,m,part,0,0xffffffff,ta,6);N.x.c_achat(N.pp,nn,m,part,0,0xffffffff,tb,6);const u=[...A.U(ta,6)].join(),v=[...N.U(tb,6)].join();if(u!==v)ach.push([m,part,u,v])}
 if(!sorte&&na+(pot>100?y[64]-x[64]:0)!==nn||d.length||ach.length||ba.join()!==bb.join()){ec++;console.log("écart, cas",k,"pièces",na,nn,"contour",F.join(),"options",oa.map(v=>+v.toFixed(3)).join(),d.slice(0,4),ach.slice(0,3))}}
console.log("maisons comparées",cas,"écarts",ec);
if(ec)process.exit(1);
