// Les lucarnes bâties par-dessus le toit : ce qu'un plan en garde, ce que la page propose pour le reste, les nombres échangés avec le module, et la fiche de
// chantier. Tout est en pouces, et une pente en pouces par pied. Une lucarne se situe comme une ouverture : par la lettre du mur d'où part son versant, et par la
// distance à son coin gauche, vu du dehors.
(function(racine){
'use strict';
const nb=Number.isFinite,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),MAX=16,PREMIERE=0xffff0400,PARTIES=4,FACE=0,JOUE=1,TOIT=3,EP=1.5;
// Ce qui se saisit. `m` : la lettre du mur ; `a` : du coin gauche ; `l` : la largeur ; `r` : de la face du mur à celle de la lucarne, à l'horizontale ; `h` : du toit
// au-dessus des sablières, à la face ; `s` : la pente. Le reste ne s'enregistre que si on l'a choisi : `t`, le genre (0 à pignon, 1 à un versant) ; `f`, la fenêtre,
// {l, h}, ou 0 pour aucune ; `d`, les débords ; `c`, le nominal des chevrons.
const BORNES={a:[-480,4000],l:[24,480],r:[0,600],h:[12,240],s:[1,24]},FENETRE={l:[12,400],h:[12,200]},CHOIX={t:[0,1],d:[0,6,8,12],c:[4,6,8]};
function lire(q){
  if(!Number.isInteger(q?.m)||q.m<0||![q.a,q.l].every(nb))return null;const r={m:q.m};
  for(const c in BORNES)if(nb(q[c]))r[c]=borne(q[c],...BORNES[c]);for(const c in CHOIX)if(CHOIX[c].includes(q[c]))r[c]=q[c];
  if(q.f===0)r.f=0;else if(nb(q.f?.l)&&nb(q.f?.h))r.f={l:borne(q.f.l,...FENETRE.l),h:borne(q.f.h,...FENETRE.h)};return r}
// Une mesure tapée au clavier : `fl` et `fh` sont celles de la fenêtre. Hors des bornes, rien ne change : rend alors faux.
const bornesDe=c=>c[0]==='f'?FENETRE[c[1]]:BORNES[c];
function saisir(q,c,v,ici){const[a,b]=bornesDe(c);if(!(v>=a&&v<=b))return false;if(c[0]==='f')q.f={l:ici.fl,h:ici.fh,...q.f,[c[1]]:v};else q[c]=v;return true}

// Les quatre enregistrements d'une lucarne dans les réglages du module ; `mur` : le numéro complet de son mur.
const nombres=(rang,mur,v)=>{const l=[mur,v.a,v.l,v.r,v.h,v.s,v.t,v.dg,v.fl,v.fh,v.li,v.ch,v.dr,v.e,0,0];return[0,1,2,3].flatMap(i=>[524288+16*rang+i,...l.slice(i*4,i*4+4)])};
// Ce que le module en fait : soixante-douze nombres chacune, décrits dans MOTEUR.md.
const NOMS='rang longueur signes batie mur a l r h s seul egout rive pente fl fh fg fb linteau chevron faitiere noue lisse entraxe z zSab zFaite plancher joue joueP fond faite noueL egouts rives toit couvert face flanc fenetre pied gradins arriere place0 place1 reste'.split(' ');
function lireModule(v){const r=[];
  for(let i=0;i+72<=v.length&&v[i+1]>=72;i+=v[i+1]){const t=v.subarray(i,i+v[i+1]),q=Object.fromEntries(NOMS.map((n,j)=>[n,t[j]])),deux=(a,n)=>Array.from({length:n},(_,j)=>[t[a+j*2],t[a+j*2+1]]),[g,d,jg,jd,bout,devant]=deux(57,6);
    r.push({...q,contour:deux(47,t[46]),g,d,jg,jd,bout,devant,u:q.batie||q.l?[(d[0]-g[0])/q.l,(d[1]-g[1])/q.l]:[1,0],communs:t[69],empannons:t[70],entraits:t[71]})}
  return r}
const S={donnees:1,versant:2,seul:4,faite:8,aretier:16,noue:32,rive:64,mur:128,voisine:256,pente:512,terrasse:1024,basse:2048,sansFenetre:4096};
// Celles qui ne laissent même pas de quoi les dessiner.
const PERDUE=S.donnees|S.versant|S.seul|S.pente;

const reel=n=>({4:3.5,6:5.5,8:7.25,10:9.25,12:11.25})[n];
// Ce qui reste de haut pour la fenêtre : sous la sablière double et le linteau, au-dessus de l'appui, posé lui-même sur la lisse.
const placeFenetre=(h,pente,li)=>h-3-reel(li)-EP-(pente*3.5+EP*Math.hypot(1,pente));
// Ce qu'un chevron franchit, à l'horizontale, de la sablière à la planche de faîte, ou jusqu'au toit pour un seul versant.
const porteeDe=(v,pente)=>v.t?(v.h-EP*Math.hypot(1,pente))/(pente-v.s)-3.5:(v.l-EP)/2-3.5;

// Tous les nombres d'une lucarne : ce qui est saisi et, pour le reste, ce que la page propose, qui change avec le toit. `pente` : celle du toit, par pied ;
// `essai(v)` rend ce que le module en ferait ; `chevron(c, e)` : ce que le Code laisse franchir à un 2 × c aux `e` po ; `linteau(c, v, portee)` : vrai si
// deux 2 × c suffisent au-dessus de la fenêtre.
// Un pignon prend la pente du toit ; un seul versant, le tiers de 12 au plus, et au moins 2/12 de moins que lui. La face a 4 pi 6 po quand elle tient, sinon moins.
function regler(q,{pente,essai,chevron,linteau}){
  const p=pente/12,t=q.t||0,d=q.d??6,v={a:q.a,l:q.l,t,e:16,dg:d,dr:d},s=q.s??(t?borne(Math.floor(pente)-3,1,4):borne(pente,3,24));v.s=s/12;
  const finir=()=>{
    v.ch=q.c||[4,6,8].find(c=>chevron(c,16)>=porteeDe(v,p))||8;
    const large=q.f===0?0:q.f?.l??borne(Math.floor((v.l-12)/6)*6,0,72);v.li=!large?6:[6,8,10].find(c=>linteau(c,{...v,fl:large},porteeDe(v,p)))||10;
    const place=placeFenetre(v.h,p,v.li),haut=q.f===0?0:q.f?.h??borne(Math.floor(place/2)*2,0,48);
    if(large&&haut>=(q.f?1:12)){v.fl=large;v.fh=haut}else v.fl=v.fh=0};
  let T=null;
  for(const r of q.r!=null?[q.r]:[24,12,0]){for(const h of q.h!=null?[q.h]:[54,48,42,36,30,24]){const w={...v,r,h};Object.assign(v,w);finir();const o=essai(v);if(o?.batie)return{v:{...v},T:o};T||={v:{...v},T:o}}}
  return T}
// Ce qui la ferait tenir en ne changeant qu'une mesure : la plus proche de la sienne. `essai(q)` : vrai si ce plan se bâtit.
function corriger(q,v,T,essai){
  const R=[],o=k=>(T.signes&S[k])!==0;if(T.signes&(S.donnees|S.versant|S.seul))return R;
  const chercher=(c,L)=>{for(const w of L)if(essai({...q,...(c==='f'?{f:w}:{[c]:w})}))return void R.push({c,v:w})},
    // De la valeur vers `fin`, au demi-pied, puis au pouce en revenant.
    vers=(c,de,fin)=>{const pas=fin<de?-6:6;let bon=null;for(let w=de+pas-(((de+pas)%6)+6)%6;pas<0?w>=fin:w<=fin;w+=pas)if(essai({...q,[c]:w})){bon=w;break}if(bon==null)return;for(let w=bon-pas/6;w!==de&&Math.abs(w-bon)<6&&essai({...q,[c]:w});w-=pas/6)bon=w;R.push({c,v:bon})};
  if(o('pente')){chercher('s',[4,3,2,1].filter(s=>s<v.s*12));return R}
  if(T.place1>=T.place0&&!o('voisine')&&!o('terrasse')&&!o('basse')&&(v.a<T.place0-.01||v.a>T.place1+.01)){const a=v.a<T.place0?Math.ceil(T.place0*16)/16:Math.floor(T.place1*16)/16;chercher('a',[a])}
  if(o('voisine')||o('terrasse')){for(let k=3;k<=480&&!R.length;k+=3)for(const a of[v.a-k,v.a+k])if(!R.length&&essai({...q,a}))R.push({c:'a',v:a})}
  if(o('noue')||o('basse')&&!1)vers('r',v.r,v.r+120);if(o('basse'))vers('h',v.h,v.h+48);
  if(o('faite')||o('aretier')||o('mur')||o('voisine')){if(v.r>0)vers('r',v.r,0);vers('h',v.h,12);vers('l',v.l,24)}else if(!R.length&&!o('basse'))vers('l',v.l,24);
  return R.slice(0,3)}

// Ce que les signes du module veulent dire. `g` : 2, à corriger ; 1, à vérifier.
function avis(T,{po,pi}){
  const r=[],o=k=>(T.signes&S[k])!==0,dire=(g,t,a='')=>r.push({g,t,a});
  if(T.perdue){dire(2,T.perdue==='existant'?'Cette lucarne est sur le toit du bâtiment existant : elle n’est ni bâtie ni comptée.':T.perdue==='absent'?'Le mur de cette lucarne n’existe plus à ce niveau : elle n’est ni bâtie ni comptée.':'Cette lucarne est de trop : elle n’est ni bâtie ni comptée.');return r}
  if(o('seul'))dire(2,'Sur un toit d’un seul versant, l’outil ne bâtit pas de lucarne.');
  else if(o('versant'))dire(2,'Aucun versant ne descend vers ce mur : sa lucarne n’est ni bâtie ni comptée.');
  else if(o('donnees'))dire(2,'Cette lucarne ne se bâtit pas avec ces mesures : elle n’est pas comptée.');
  else if(o('pente'))dire(2,`Son toit d’un seul versant est trop raide pour rejoindre celui de la maison, de pente ${nombre(T.pente*12)}/12 : il lui faut moins de ${nombre(Math.floor(T.pente*24-.96)/2)}/12.`);
  else if(!T.batie){const L=[['faite','elle dépasse le faîte'],['aretier','elle touche un arêtier'],['noue','elle touche une noue ou un égout'],['rive','elle touche la rive du pignon'],['mur','elle touche un mur ou l’avant-toit de l’étage'],['voisine','elle touche une autre lucarne'],['terrasse','elle touche une terrasse ou un balcon'],['basse','sa face est trop basse']].filter(([k])=>o(k)).map(([,t])=>t),t=L.length>1?L.slice(0,-1).join(', ')+' et '+L.at(-1):L[0]||'';
    dire(2,`Elle ne tient pas : ${t}. Elle n’est ni bâtie ni comptée.`)}
  if(T.batie&&o('sansFenetre'))dire(2,'La fenêtre demandée n’entre pas dans la face : elle n’y est pas. Il lui faut un poteau et une huisserie de chaque côté, et le linteau au-dessus.');
  return r}
const nombre=v=>(Math.round(v*10)/10).toString().replace('.',',');

// ── Ses pièces, vues de face, de côté et de dessus ── Chaque pièce est un solide convexe, donné par ses faces : on cherche ses sommets, puis le tour de leur
// ombre. Rien n'est redessiné : ce qu'on voit est ce qui se coupe. `F`, `U` : les mêmes octets lus en nombres et en entiers ; `pas` : une pièce, en mots.
const LISSE=67,POTEAU=68,HUISSERIE=69,PETIT=70,LINTEAU=71,APPUI=72,SABLIERE=73,FAITIERE=74,CHEVRON=75,EMPANNON=76,NOUE=77,ARRIERE=78,ENTRAIT=79,BORDURE=80,MUR=81,COUVERTURE=82;
function sommets(F,o){const N=[],R=[];for(let i=0;i<8;i++)if(F[o+24+i]<9e5)N.push([F[o+i*3],F[o+i*3+1],F[o+i*3+2],F[o+24+i]]);
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const[a,b,c,d]=N[i],[e,f,g,h]=N[j],u=[b*g-c*f,c*e-a*g,a*f-b*e];
    for(let k=j+1;k<N.length;k++){const[l,m,n,q]=N[k],D=u[0]*l+u[1]*m+u[2]*n;if(Math.abs(D)<1e-4)continue;
      const v=[f*n-g*m,g*l-e*n,e*m-f*l],w=[m*c-n*b,n*a-l*c,l*b-m*a],P=[0,1,2].map(i=>(d*v[i]+h*w[i]+q*u[i])/D);if(N.every(s=>s[0]*P[0]+s[1]*P[1]+s[2]*P[2]<=s[3]+.02))R.push(P)}}
  return R}
// L'enveloppe d'un nuage de points, sans ses points doublés.
function tour(L){const P=[...L].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),croix=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),moitie=Q=>{const r=[];for(const p of Q){while(r.length>1&&croix(r.at(-2),r.at(-1),p)<=1e-3)r.pop();r.push(p)}r.pop();return r};
  return[...moitie(P),...moitie(P.reverse())].filter((p,i,l)=>{const q=l[(i+1)%l.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02})}
// Les pièces d'une lucarne : `g` le genre, `part` sa partie, `l` sa longueur de coupe, puis son ombre `face` (en travers, en hauteur), `cote` (vers le faîte, en
// hauteur) et `dessus` (en travers, vers le faîte), mesurées du coin gauche de la face, sur le toit.
function pieces(F,U,n,pas,T){const R=[],[ux,uy]=T.u,[ox,oy]=T.g,de=PREMIERE+PARTIES*T.rang;
  for(let o=0;o<n*pas;o+=pas){const m=U[o+45];if(m<de||m>=de+PARTIES)continue;
    const L=sommets(F,o).map(([x,y,z])=>[(x-ox)*ux+(y-oy)*uy,(y-oy)*ux-(x-ox)*uy,z-T.z]),vue=(i,j)=>tour(L.map(p=>[p[i],p[j]]));
    R.push({g:U[o+41],part:m-de,nominal:U[o+42],l:F[o+43],aire:F[o+44],face:vue(0,2),cote:vue(1,2),dessus:vue(0,1)})}
  return R}

const api={MAX,PREMIERE,PARTIES,FACE,JOUE,TOIT,BORNES,bornesDe,lire,saisir,nombres,lireModule,SIGNES:S,PERDUE,reel,placeFenetre,porteeDe,regler,corriger,avis,nombre,pieces,sommets,tour,GENRES:{LISSE,POTEAU,HUISSERIE,PETIT,LINTEAU,APPUI,SABLIERE,FAITIERE,CHEVRON,EMPANNON,NOUE,ARRIERE,ENTRAIT,BORDURE,MUR,COUVERTURE}};
if(typeof module!=='undefined')module.exports=api;else racine.Lucarnes=api;
})(typeof window!=='undefined'?window:globalThis);
