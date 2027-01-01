// Rend une maison en PNG, hors navigateur.
import fs from "node:fs"; import zlib from "node:zlib"; import {M} from "./etages.mjs"; const{x,T,al,F}=M;
const CN=20000,pr=al(T[1]*M.CP),pn=al(T[2]*CN),pv=al(T[3]),pi=al(400);
const crc=(()=>{const t=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});return b=>{let c=~0;for(const v of b)c=t[(c^v)&255]^(c>>>8);return(~c)>>>0}})();
export function png(f,rgba,w,h){const l=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){l[y*(w*4+1)]=0;Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(l,y*(w*4+1)+1)}const m=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(8+b.length);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),4+b.length);return o},e=Buffer.alloc(13);e.writeUInt32BE(w,0);e.writeUInt32BE(h,4);e[8]=8;e[9]=6;fs.writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),m("IHDR",e),m("IDAT",zlib.deflateSync(l)),m("IEND",Buffer.alloc(0))]))}
// Suppose que la maison vient d'être bâtie dans M.pp (n pièces) avec ses infos. `ech` = 0 donne l'aperçu ; sinon l'image passe par le filtre.
const t6=al(64);x.c_tailles(t6,6);const TE=M.U(t6,6)[5];let grain=0;
export function rendre(f,{n,infos,w=720,h=480,av=.8,lampe=0,jour=172,heure=14,cad=0,niv=0,tour=.62,site=.17,loupe=1,cx=0,cy=0,ech=16}){F(pi,90).set(infos);const np=x.c_assembler(M.pp,n,av,lampe,pr,M.CP,pn,CN);x.c_vue(pv,w,h,0,1,pi,90,jour,heure,cad,niv,tour,site,loupe,cx,cy);if(!grain){grain=al(16384);x.c_tisser(grain,4096)}
 const q=w*h,L=[],b=t=>{const p=al(t);L.push([p,t]);return p},ps=b(q*12),pe=b(q*TE),pc=b(q*4),t=performance.now();let r=0;for(let e=ech?1:0;e<=ech;e++)r+=Number(x.c_rendre(pv,grain,4096,pn,CN,pr,np,e,0,h,ps,q*3,pe,q));
 if(!ech)x.c_developper(ps,q*3,1,pc,q*4);else{const pk=b(q*20),nt=x.c_travail(pv),pw=b(nt*4);x.c_emballer(ps,q*3,pe,q,ech,pk,q);x.c_filtrer(pv,grain,4096,ech,pk,q,pw,nt,pc,q*4)}
 const s=(performance.now()-t)/1e3;png(f,new Uint8ClampedArray(x.memory.buffer,pc,q*4).slice(),w,h);for(const[p,t]of L)x.blood_free(p,t);console.log(f.split(/[\\/]/).pop(),np,"prismes",(r/1e6/s).toFixed(1),"M rayons/s")}
