// Des trémies au hasard dans des planchers au hasard : deux poutrelles n'occupent jamais la même place, et l'écart entre deux voisines
// ne dépasse jamais l'entraxe, d'axe en axe (CNB 2020, 9.23.15.5.), sauf sur moins d'un pied de long, entre deux appuis ou près d'un chevêtre.
import {M,OPT,ESC,escalier} from "./etages.mjs";const{x,mettre,F,U,al}=M;const so=al(400000),nb=al(16);
export function solivage(contour,cloisons,escaliers,o,niv){x.c_poutrelles(...mettre(0,contour),...mettre(3,cloisons),...mettre(5,escaliers),...mettre(4,o),niv,so,90000,nb,3);const[a,b,c]=U(nb,3),v=F(so,(a+b)*3+c*4),t=Array.from({length:a+b},(_,i)=>[v[i*3],v[i*3+1],v[i*3+2]]);return{poutrelles:t.slice(0,a),appuis:t.slice(a),chevetres:Array.from({length:c},(_,i)=>[...v.slice((a+b)*3+i*4,(a+b)*3+i*4+4)])}}
let g=1n;const R=n=>{g=(g*6364136223846793005n+1442695040888963407n)&0xffffffffffffffffn;return Number((g>>33n)%BigInt(n))};let vus=0,cas=0;
const N=+process.argv[2]||20000;for(let k=0;k<N&&vus<5;k++){const a=24*(15+R(10)),b=24*(15+R(8)),L=R(2),contour=L?[0,0,a,0,a,b-96,a-120,b-96,a-120,b,0,b]:[0,0,a,0,a,b,0,b],o=OPT({prof:[9.5,11.875,14,16][R(4)],ep:[12,16,19.2,24][R(4)],portee:120+24*R(6),etages:1+R(2),niveaux:2,s1:R(2),poteau:R(2)?104.625:92.625}),e=ESC({x:6+R(200),y:6+R(200),sens:R(4),forme:R(3),gauche:R(2),large:34+R(9),giron:10+.25*R(6),avant:R(12),jour:2*R(3)}),s=escalier(e,o),q=s.emprise;
 const dedans=(X,Y)=>X>=5&&Y>=5&&X<=a-5&&Y<=b-5&&(!L||X<=a-125||Y<=b-101);if(![[q.x0,q.y0],[q.x1,q.y0],[q.x1,q.y1],[q.x0,q.y1]].every(p=>dedans(...p)))continue;cas++;
 const y=30+R(200),cl=R(2)&&(y<q.y0-4||y>q.y1+4)?[5.5,y,a-125,y,5.5,1,0]:[];const S=solivage(contour,cl,e,o,1),demi=o[9]===1?1.75:1.25;
 for(let i=0;i<S.poutrelles.length;i++)for(let j=i+1;j<S.poutrelles.length;j++){const p=S.poutrelles[i],r=S.poutrelles[j];if(Math.abs(p[0]-r[0])<2*demi-.03&&Math.min(p[2],r[2])-Math.max(p[1],r[1])>=.1){vus++;console.log("cas",k,"L",L,a,b,"sens",o[12],"entraxe",o[5],"portée",o[6],"trémies",s.trous.map(t=>Object.values(t).map(v=>v.toFixed(1)).join()).join(" | "),"mur",cl.slice(0,4).join(),"\n  ",p.map(v=>v.toFixed(3)).join(),"×",r.map(v=>v.toFixed(3)).join(),"\n   voisines",S.poutrelles.filter(z=>Math.abs(z[0]-p[0])<20).map(z=>z.map(v=>v.toFixed(1)).join("/")).join("  "));i=1e9;break}}
 const sens=o[12],T=s.trous.map(t=>sens?[t.y0,t.y1,t.x0,t.x1]:[t.x0,t.x1,t.y0,t.y1]),long=sens?b:a;
 let suite=0;for(let u=3;u<long-2&&vus<5;u+=4){const bout=L&&u>(sens?b-96:a-120)?(sens?a-120:b-96):(sens?a:b),P=[0,...S.poutrelles.filter(p=>u>p[1]-.1&&u<p[2]+.1).map(p=>p[0]).sort((p,q)=>p-q),bout];
  const i=P.findIndex((p,i)=>i&&p-P[i-1]>o[5]+.02&&!T.some(t=>u>t[0]-3.6&&u<t[1]+3.6&&p>t[2]&&P[i-1]<t[3]));suite=i<0?0:suite+1;
  if(suite===4){vus++;console.log("cas",k,"L",L,a,b,"sens",sens,"entraxe",o[5],"portée",o[6],"trémies",T.map(t=>t.map(v=>v.toFixed(1)).join()).join(" | "),"mur",cl.slice(0,4).join(),"\n   écart de",(P[i]-P[i-1]).toFixed(2),"jusqu'à",u,"entre",P[i-1].toFixed(2),"et",P[i].toFixed(2));break}}}
console.log("cas",cas,"poutrelles en conflit ou trop écartées",vus);
// De chaque côté d'une cage d'escalier, deux poutrelles côte à côte sur toute sa longueur (9.23.9.6. 1)), sauf là où un mur ne laisse pas la place.
let cotes=0,simples=0;for(let k=0;k<N/4;k++){const a=24*(14+R(10)),b=24*(12+R(7)),contour=[0,0,a,0,a,b,0,b],o=OPT({prof:[9.5,11.875,14,16][R(4)],ep:[12,16,19.2,24][R(4)],portee:[168,192,240][R(3)],etages:1+R(2),niveaux:2,s1:R(2),poteau:R(2)?104.625:92.625}),e=ESC({x:6+R(300),y:6+R(250),sens:R(4),forme:R(3),gauche:R(2),large:36}),s=escalier(e,o),q=s.emprise;
 if(!(q.x0>=5.5&&q.y0>=5.5&&q.x1<=a-5.5&&q.y1<=b-5.5))continue;const S=solivage(contour,[],e,o,1),d=o[9]===1?1.75:1.25,sens=o[12],prof=sens?a:b,T=s.trous.map(t=>sens?[t.y0,t.y1,t.x0,t.x1]:[t.x0,t.x1,t.y0,t.y1]);
 for(const t of T){const[s0,s1,p0,p1]=t;for(const[bord,w]of[[p0,-1],[p1,1]]){if(w<0?bord<5.5+4*d:bord>prof-5.5-4*d)continue;
  // Le bord qui donne sur l'autre trémie du même escalier n'a rien à porter.
  if(T.some(u=>u!==t&&Math.min(u[1],s1)-Math.max(u[0],s0)>1&&bord+w*3>u[2]&&bord+w*3<u[3]))continue;
  const couvre=p=>{let x=s0;for(const q of S.poutrelles.filter(q=>Math.abs(q[0]-p)<.1).sort((u,v)=>u[1]-v[1]))if(q[1]<=x+8)x=Math.max(x,q[2]);return x>=s1-8};cotes++;if(!couvre(bord+w*d)||!couvre(bord+w*(3*d+.02)))simples++}}}
console.log("côtés de cage",cotes,"sans poutrelles jumelées",simples);vus+=simples;
if(vus)process.exit(1);
