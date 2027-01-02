// Charge un module Blood dans Node et offre des appels commodes. `lire(chemin)` rend { x, T, piece(i), bâtir… }.
import fs from "node:fs"; import path from "node:path"; import {fileURLToPath} from "node:url";
export const RACINE=path.join(path.dirname(fileURLToPath(import.meta.url)),"..",".."),dossier=d=>path.join(RACINE,d,"charpente.wasm");
export const image=n=>{const d=path.join(RACINE,"essais","images");fs.mkdirSync(d,{recursive:true});return path.join(d,n)};
export const GENRES=["Dalle","Lisse","Poteau","Huisserie","PetitPoteau","Linteau","Appui","Sabliere","Ferme","PanneauToit","PanneauMur","Pied","Chevron","Aretier","Noue","Faitiere","Blocage","Poutrelle","SousPlancher","Rive","Assise","Poutre","Fondation","Limon","Marche","Contremarche","Palier","CadrePalier","Chevetre","Colonne","Traverse","Bordure","Revetement","Bardeau","Faitage","Corniche","Moulure","Cadre","Vitre","Vantail","Store","Perron","Ferrure","Gazon","Bloc","Gypse","Parquet","Boiserie","Rampe","Plafonnier","Lambourde","SoliveTerrasse","RiveTerrasse","EntretoiseTerrasse","PoutreTerrasse","PoteauTerrasse","Pieu","Pilier","Platelage","PoteauGarde","LisseGarde","MainCourante","Barreau","LimonTerrasse","MarcheTerrasse","DalleAuPied","Quincaillerie","LisseLucarne","PoteauLucarne","JambageLucarne","PetitPoteauLucarne","LinteauLucarne","AppuiLucarne","SabliereLucarne","FaitiereLucarne","ChevronLucarne","EmpannonLucarne","NoueLucarne","ArriereLucarne","EntraitLucarne","BordureLucarne","MurLucarne","ToitLucarne"];
export function charger(chemin,CP=40000){
 const x=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(chemin)),{}).exports;if(x.__wasm_call_ctors)x.__wasm_call_ctors();
 const al=t=>{const p=x.blood_alloc(t,16)>>>0;if(!p)throw new Error("mémoire");new Uint8Array(x.memory.buffer,p,t).fill(0);return p},F=(p,n)=>new Float32Array(x.memory.buffer,p,n),U=(p,n)=>new Uint32Array(x.memory.buffer,p,n);
 const t0=al(64);x.c_tailles(t0,5);const T=[...U(t0,5)],pp=al(T[0]*CP);
 // Un tampon par argument : des nombres entrent, le module les lit.
 const tampons=[];const mettre=(k,a,entier)=>{const n=Math.max(a.length,1);let b=tampons[k];if(!b||b.n<n){b={n:Math.max(n,256),p:al(Math.max(n,256)*4)};tampons[k]=b}(entier?U:F)(b.p,a.length).set(a);return[b.p,a.length]};
 const sortie=al(400000);
 // Lecture d'une pièce : huit normales, huit distances, boîte, fil, puis ses champs.
 const piece=i=>{const o=pp+i*T[0],f=F(o,T[0]/4),u=U(o,T[0]/4);let k=0;const n=[],d=[];for(let j=0;j<8;j++){n.push([f[k],f[k+1],f[k+2]]);k+=3}for(let j=0;j<8;j++)d.push(f[k++]);const v=()=>[f[k++],f[k++],f[k++]],bas=v(),haut=v(),fil=v();return{n,d,bas,haut,fil,genre:GENRES[u[k]]??u[k++],...(()=>{k++;return{nominal:u[k++],longueur:f[k++],surface:f[k++],mur:u[k++],s0:f[k++],s1:f[k++],z0:f[k++],z1:f[k++],creux:f[k++],depart:f[k++],pose:f[k++],rang:u[k++],etape:u[k++],...(k+3<=f.length?{monte0:f[k++],monte1:f[k++],a_part:u[k++]}:{})}})()}};
 return{x,T,F,U,al,pp,CP,mettre,sortie,piece};
}
// Les sommets d'un solide convexe donné par ses faces actives.
export function sommets(q,eps=1e-3){const A=q.n.map((n,i)=>[n,q.d[i]]).filter(([,d])=>d<9e5),S=[];const det=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)for(let k=j+1;k<A.length;k++){const[a,b,c]=[A[i][0],A[j][0],A[k][0]],D=det(a,b,c);if(Math.abs(D)<1e-6)continue;const r=[A[i][1],A[j][1],A[k][1]],M=(m)=>det(...[a,b,c].map((v,t)=>v.map((w,s)=>s===m?r[t]:w)))/D,p=[M(0),M(1),M(2)];if(A.every(([n,d])=>n[0]*p[0]+n[1]*p[1]+n[2]*p[2]<=d+eps*20)&&!S.some(s=>Math.hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2])<.01))S.push(p)}return S}
