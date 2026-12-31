// 400 escaliers tirés au hasard : aucune pièce n'en traverse une autre.
import {M,OPT,ESC,escalier,maison,conflits} from "./etages.mjs";
let vus=0;const A=Math.random;let cas=0;for(let k=0;k<400&&vus<6;k++){const o=OPT({poteau:[92.625,104.625][k%2],prof:[9.5,11.875,14,16][k%4],niveaux:2}),e=ESC({x:300,y:300,sens:k%4,forme:k%3,gauche:(k>>2)%2,large:34+k%9,giron:10+.25*(k%6),avant:k%12,jour:2*(k%3)});
 const s=escalier(e,o),m=maison({contour:[0,0,800,0,800,800,0,800],escaliers:e,options:o});const E=m.P.filter(q=>q.mur>=0xffff0100&&q.mur<0xffff0200);const c=conflits(E,E);cas++;if(c.length){vus++;console.log("cas",k,"forme",k%3,"n",s.n,"volées",s.volees.map(v=>v.n).join("+"),"giron",s.giron,"large",s.large,"palier",s.zp.toFixed(1),"\n ",c.slice(0,3).map(q=>q[0]+" @"+q[1]).join("\n  "))}}
console.log("cas",cas,"en conflit",vus);
if(vus)process.exit(1);
