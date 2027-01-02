// Les lucarnes bâties par-dessus le toit : ce qu'un plan en garde, ce que la page propose pour le reste, les nombres échangés avec le module, et la fiche de
// chantier. Tout est en pouces, et une pente en pouces par pied. Une lucarne se situe comme une ouverture : par la lettre du mur d'où part son versant, et par la
// distance à son coin gauche, vu du dehors.
(function(racine){
'use strict';
const nb=Number.isFinite,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),MAX=16,PREMIERE=0xffff0400,PARTIES=4,FACE=0,JOUE=1,TOIT=3,EP=1.5;
// Ce qui se saisit. `m` : la lettre du mur ; `a` : du coin gauche ; `l` : la largeur ; `r` : de la face du mur à celle de la lucarne, à l'horizontale ; `h` : du toit
// au-dessus des sablières, à la face ; `s` : la pente. Le reste ne s'enregistre que si on l'a choisi : `t`, le genre (0 à pignon, 1 à un versant) ; `f`, la fenêtre,
// {l, h}, ou 0 pour aucune ; `d`, les débords ; `c`, le nominal des chevrons. `p: 1` : `r` et `h` sont encore ceux que la page propose, et changent si le toit change.
// Sous 2 pi 6 po de large, l'entrait du premier chevron n'aurait plus sa place sous la planche de faîte.
const BORNES={a:[-480,4000],l:[30,480],r:[0,600],h:[12,240],s:[1,24]},FENETRE={l:[12,400],h:[12,200]},CHOIX={t:[0,1],d:[0,6,8,12],c:[4,6,8]};
function lire(q){
  if(!Number.isInteger(q?.m)||q.m<0||![q.a,q.l].every(nb))return null;const r={m:q.m};
  for(const c in BORNES)if(nb(q[c]))r[c]=borne(q[c],...BORNES[c]);for(const c in CHOIX)if(CHOIX[c].includes(q[c]))r[c]=q[c];
  if(q.f===0)r.f=0;else if(nb(q.f?.l)&&nb(q.f?.h))r.f={l:borne(q.f.l,...FENETRE.l),h:borne(q.f.h,...FENETRE.h)};if(q.p&&r.r!=null&&r.h!=null)r.p=1;return r}
// Une mesure tapée au clavier : `fl` et `fh` sont celles de la fenêtre. Hors des bornes, rien ne change : rend alors faux.
const bornesDe=c=>c[0]==='f'?FENETRE[c[1]]:BORNES[c];
function saisir(q,c,v,ici){const[a,b]=bornesDe(c);if(!(v>=a&&v<=b))return false;if(c[0]==='f')q.f={l:ici.fl,h:ici.fh,...q.f,[c[1]]:v};else q[c]=v;if(c==='r'||c==='h')delete q.p;return true}

// Les quatre enregistrements d'une lucarne dans les réglages du module ; `mur` : le numéro complet de son mur.
const nombres=(rang,mur,v)=>{const l=[mur,v.a,v.l,v.r,v.h,v.s,v.t,v.dg,v.fl,v.fh,v.li,v.ch,v.dr,v.e,0,0];return[0,1,2,3].flatMap(i=>[524288+16*rang+i,...l.slice(i*4,i*4+4)])};
// Ce que le module en fait : soixante-douze nombres chacune, décrits dans MOTEUR.md.
const NOMS='rang longueur signes batie mur a l r h s seul egout rive pente fl fh fg fb linteau chevron faitiere noue lisse entraxe z zSab zFaite plancher joue joueP fond faite noueL egouts rives toit couvert face flanc fenetre pied gradins arriere place0 place1 reste'.split(' ');
function lireModule(v){const r=[];
  for(let i=0;i+72<=v.length&&v[i+1]>=72;i+=v[i+1]){const t=v.subarray(i,i+v[i+1]),q=Object.fromEntries(NOMS.map((n,j)=>[n,t[j]])),deux=(a,n)=>Array.from({length:n},(_,j)=>[t[a+j*2],t[a+j*2+1]]),[g,d,jg,jd,bout,devant]=deux(57,6);
    r.push({...q,contour:deux(47,t[46]),g,d,jg,jd,bout,devant,u:q.batie||q.l?[(d[0]-g[0])/q.l,(d[1]-g[1])/q.l]:[1,0],communs:t[69],empannons:t[70],entraits:t[71]})}
  return r}
const S={donnees:1,versant:2,seul:4,faite:8,aretier:16,noue:32,rive:64,mur:128,voisine:256,pente:512,terrasse:1024,basse:2048,sansFenetre:4096,toit:8192};
// Celles qui ne laissent même pas de quoi les dessiner.
const PERDUE=S.donnees|S.versant|S.seul|S.pente|S.toit;

const reel=n=>({4:3.5,6:5.5,8:7.25,10:9.25,12:11.25})[n];
// Ce qui reste de haut pour la fenêtre : sous la sablière double et le linteau, au-dessus de l'appui, posé lui-même sur la lisse.
const placeFenetre=(h,pente,li)=>h-3-reel(li)-EP-(pente*3.5+EP*Math.hypot(1,pente));
// Ce qu'un chevron franchit, à l'horizontale, de la sablière à la planche de faîte, ou jusqu'au toit pour un seul versant.
const porteeDe=(v,pente)=>v.t?(v.h-EP*Math.hypot(1,pente))/(pente-v.s)-3.5:(v.l-EP)/2-3.5;

// Tous les nombres d'une lucarne : ce qui est saisi et, pour le reste, ce que la page propose, qui change avec le toit. `pente` : celle du toit, par pied ;
// `essai(v)` rend ce que le module en ferait ; `chevron(c, e)` : ce que le Code laisse franchir à un 2 × c aux `e` po ; `linteau(c, v, portee)` : vrai si
// deux 2 × c suffisent au-dessus de la fenêtre. `v.portee` et `v.permis` : ce qu'un chevron franchit, et ce que le Code lui permet ; `v.juste` : le linteau suffit.
// Un pignon prend la pente du toit, et 4/12 au moins ; un seul versant, le tiers de 12 au plus. La face a 4 pi 6 po de haut, à 2 pi du mur, quand elle tient et
// qu'elle a un peu de place pour glisser ; sinon elle baisse jusqu'à 3 pi, puis se rapproche du mur, puis baisse encore.
const PAS_TROP=24;
function regler(q,{pente,essai,chevron,linteau}){
  const p=pente/12,t=q.t||0,d=q.d??6,v={a:q.a,l:q.l,t,e:16,dg:d,dr:d};v.s=(q.s??(t?borne(Math.floor(pente)-3,2,4):borne(pente,4,24)))/12;
  const finir=()=>{
    const P=v.portee=porteeDe(v,p);v.ch=q.c||[4,6,8].find(c=>chevron(c,16)>=P)||8;v.permis=chevron(v.ch,16);
    const large=q.f===0?0:q.f?.l??borne(Math.floor((v.l-12)/6)*6,0,72),li=[6,8,10].find(c=>linteau(c,{...v,fl:large},P));v.li=!large?6:li||10;v.juste=!large||!!li;
    const place=placeFenetre(v.h,p,v.li),haut=q.f===0?0:q.f?.h??borne(Math.floor(place/2)*2,0,48);
    if(large&&haut>=(q.f?1:12)){v.fl=large;v.fh=haut}else v.fl=v.fh=0};
  const libre=q.p||q.r==null||q.h==null,garde=q.r!=null&&q.h!=null,R=garde&&!q.p||q.r!=null&&!q.p?[q.r]:[24,12,0],H=q.h!=null&&!q.p?[q.h]:null,
    L=[...(garde?[[q.r,q.h]]:[]),...(libre?[...R.flatMap(r=>(H||[54,48,42,36]).map(h=>[r,h])),...(H?[]:[30,24,18].flatMap(h=>R.map(r=>[r,h])))]:[])];
  let bon=null,moins=null,rien=null;
  for(const[j,[r,h]]of L.entries()){Object.assign(v,{r,h});finir();const o=essai(v),u={v:{...v},T:o},large=o?o.place1-o.place0:-1;
    if(o?.batie){if(large>=PAS_TROP||garde&&!j)return u;bon||=u}else if(large>=0)moins||=u;rien||=u}
  return bon||moins||rien}
// Ce qui la ferait tenir en ne changeant qu'une mesure : la plus proche de la sienne. Sinon, `p` : revenir au recul et à la hauteur que la page propose, à la place `a`
// s'il le faut. `voir(q)` : ce que donnerait ce plan, comme `regler`.
function corriger(src,v,T,voir){
  const{p,...q}={...src,r:v.r,h:v.h},R=[],o=k=>(T.signes&S[k])!==0,essai=q=>!!voir(q)?.T?.batie;if(T.signes&(S.donnees|S.versant|S.seul|S.toit))return R;
  const chercher=(c,L)=>{for(const w of L)if(essai({...q,[c]:w}))return void R.push({c,v:w})},
    // De la valeur vers `fin`, au demi-pied, puis au pouce en revenant.
    vers=(c,de,fin)=>{const pas=fin<de?-6:6;let bon=null;for(let w=de+pas-(((de+pas)%6)+6)%6;pas<0?w>=fin:w<=fin;w+=pas)if(essai({...q,[c]:w})){bon=w;break}if(bon==null)return;for(let w=bon-pas/6;w!==de&&Math.abs(w-bon)<6&&essai({...q,[c]:w});w-=pas/6)bon=w;R.push({c,v:bon})};
  if(o('pente')){chercher('s',[4,3,2,1].filter(s=>s<v.s*12));return R}
  if(T.place1>=T.place0&&!o('voisine')&&!o('terrasse')&&!o('basse')&&(v.a<T.place0-.01||v.a>T.place1+.01))chercher('a',[v.a<T.place0?Math.ceil(T.place0*16)/16:Math.floor(T.place1*16)/16]);
  if(o('voisine')||o('terrasse')){for(let k=3;k<=480&&!R.length;k+=3)for(const a of[v.a-k,v.a+k])if(!R.length&&essai({...q,a}))R.push({c:'a',v:a})}
  if(o('noue'))vers('r',v.r,v.r+120);if(o('basse'))vers('h',v.h,v.h+48);
  if(o('faite')||o('aretier')||o('mur')||o('voisine')){if(v.r>0)vers('r',v.r,0);vers('h',v.h,BORNES.h[0]);vers('l',v.l,BORNES.l[0])}else if(!R.length&&!o('basse'))vers('l',v.l,BORNES.l[0]);
  if(!R.length){const n={...src,p:1},U=voir(n)?.T,a=U?.batie?src.a:U?.place1>=U?.place0?borne(src.a,Math.ceil(U.place0*16)/16,Math.floor(U.place1*16)/16):null;if(a!=null&&essai({...n,a}))R.push({c:'p',v:a})}
  return R.slice(0,3)}

// Ce qui l'empêche de tenir, en clair.
const REFUS=[['faite','elle dépasse le faîte'],['aretier','elle touche un arêtier'],['noue','elle touche une noue ou un égout'],['rive','elle touche la rive du pignon'],['mur','elle touche un mur ou l’avant-toit de l’étage'],['voisine','elle touche une autre lucarne'],['terrasse','elle touche une terrasse ou un balcon'],['basse','sa face est trop basse']];
function refus(T){const t=REFUS.filter(([k])=>T.signes&S[k]).map(([,t],i)=>i?t.replace(/^elle /,''):t);return t.length>1?t.slice(0,-1).join(', ')+' et '+t.at(-1):t[0]||'elle ne se bâtit pas avec ces mesures'}
// Ce que les signes du module veulent dire. `g` : 2, à corriger ; 1, à vérifier.
function avis(T,{po,pi}){
  const r=[],o=k=>(T.signes&S[k])!==0,dire=(g,t,a='')=>r.push({g,t,a});
  if(T.perdue){dire(2,T.perdue==='existant'?'Cette lucarne est sur le toit du bâtiment existant : elle n’est ni bâtie ni comptée.':T.perdue==='absent'?'Le mur de cette lucarne n’existe plus à ce niveau : elle n’est ni bâtie ni comptée.':'Cette lucarne est de trop : elle n’est ni bâtie ni comptée.');return r}
  if(o('seul'))dire(2,'Sur un toit d’un seul versant, l’outil ne bâtit pas de lucarne.');
  else if(o('toit'))dire(2,'L’outil ne pose pas de lucarne sur un toit plat, ni sur un versant qui change de pente : elle n’est ni bâtie ni comptée.');
  else if(o('versant'))dire(2,'Aucun versant ne descend vers ce mur : sa lucarne n’est ni bâtie ni comptée.');
  else if(o('donnees'))dire(2,'Cette lucarne ne se bâtit pas avec ces mesures : elle n’est pas comptée.');
  else if(o('pente'))dire(2,`Son toit d’un seul versant est trop raide pour rejoindre celui de la maison, de pente ${nombre(T.pente*12)}/12 : il lui faut moins de ${nombre(Math.floor(T.pente*24-.96)/2)}/12.`);
  else if(!T.batie)dire(2,`Elle ne tient pas : ${refus(T)}. Elle n’est ni bâtie ni comptée.`);
  if(!T.batie)return r;const v=T.v,s=v.s*12,portee=pi(Math.ceil(v.portee-.01));
  if(o('sansFenetre'))dire(2,'La fenêtre demandée n’entre pas dans la face : elle n’y est pas. Il lui faut un poteau et une huisserie de chaque côté, et le linteau au-dessus.');
  // Un faîte sans appui demande 1:3 (9.23.14.8. 4)) ; les bardeaux, 1:6 au moins, et trois épaisseurs sous 1:3 (tableau 9.26.3.1. et 9.26.8.1.).
  if(!v.t&&s<3.99)dire(2,`À ${nombre(s)}/12, son faîte devrait porter sur une poutre ou un mur : donnez-lui au moins 4/12.`,'9.23.14.8.');
  else if(s<1.99)dire(2,`À ${nombre(s)}/12, son toit est trop plat pour des bardeaux d’asphalte : il lui faut au moins 2/12, ou une autre couverture.`,'9.26.3.1.');
  else if(s<3.99)dire(1,`Son toit de ${nombre(s)}/12 se couvre en faible pente : trois épaisseurs de bardeaux, ou une membrane.`,'9.26.8.1.');
  if(!v.permis)dire(1,'La neige dépasse 3 kPa : les tableaux du Code ne donnent plus ses chevrons ni son linteau. À faire calculer.','9.4.2.2.');
  else{if(v.permis<v.portee-.01)dire(T.src?.c?2:1,`Ses chevrons 2 × ${v.ch} aux ${v.e} po franchissent ${portee} ; le Code s’arrête à ${pi(Math.floor(v.permis))}. ${T.src?.c&&v.ch<8?'Prenez-les plus hauts.':'À faire calculer.'}`,'9.23.4.2.');
    if(v.fl&&!v.juste)dire(1,`La fenêtre de ${po(v.fl)} dépasse ce que le Code permet à deux 2 × 10 : linteau à faire calculer.`,'9.23.12.3.')}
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
// L'enveloppe d'un nuage de points, sans ses points doublés. Arrondis au millième : deux points d'aplomb à un cheveu près perdraient un coin au tri.
function tour(L){const P=L.map(p=>p.map(v=>Math.round(v*1000)/1000)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),croix=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),moitie=Q=>{const r=[];for(const p of Q){while(r.length>1&&croix(r.at(-2),r.at(-1),p)<=1e-3)r.pop();r.push(p)}r.pop();return r};
  return[...moitie(P),...moitie(P.reverse())].filter((p,i,l)=>{const q=l[(i+1)%l.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02})}
// Les pièces d'une lucarne : `g` le genre, `part` sa partie, `l` sa longueur de coupe, puis son ombre `face` (en travers, en hauteur), `cote` (vers le faîte, en
// hauteur) et `dessus` (en travers, vers le faîte), mesurées du coin gauche de la face, sur le toit. `pied` : ce qu'elle touche du panneau du toit, en travers, puis
// en montant le long de la pente.
function pieces(F,U,n,pas,T){const R=[],[ux,uy]=T.u,[ox,oy]=T.g,de=PREMIERE+PARTIES*T.rang,k=Math.hypot(1,T.pente);
  for(let o=0;o<n*pas;o+=pas){const m=U[o+45];if(m<de||m>=de+PARTIES)continue;
    const L=sommets(F,o).map(([x,y,z])=>[(x-ox)*ux+(y-oy)*uy,(y-oy)*ux-(x-ox)*uy,z-T.z]),vue=(i,j)=>tour(L.map(p=>[p[i],p[j]]));
    R.push({g:U[o+41],part:m-de,nominal:U[o+42],l:F[o+43],aire:F[o+44],face:vue(0,2),cote:vue(1,2),dessus:vue(0,1),pied:tour(L.filter(p=>Math.abs(p[2]-T.pente*p[1])<.05).map(p=>[p[0],p[1]*k]))})}
  return R}
// Ce que pèsent son bois et ses panneaux, en livres : épinette-pin-sapin sec, 450 kg/m³ ; panneaux de 7/16 po aux murs et de 5/8 po au toit, 650 kg/m³.
const LB=.0254**3*2.20462;
const poids=P=>P.reduce((s,q)=>s+(q.g===MUR?q.aire*.4375*650:q.g===COUVERTURE?q.aire*.625*650:EP*reel(q.nominal||4)*q.l*450)*LB,0);
// ── Ses panneaux, à plat ── Sa face et ses joues, feuilles debout, puis son toit, feuilles en travers des chevrons : des surfaces comme les attend
// `Panneaux.surface`. x suit les 8 pi de la feuille : vers le haut sur un mur, vers la droite sur un toit ; y va vers la droite sur un mur, et monte sur un toit ;
// toujours vu du dehors. `r` : la feuille d'où vient un morceau. Une joue se coupe à partir du devant, où sa première feuille couvre la tranche de celle de la face.
const rogner=(P,i,j,d)=>P.flatMap((a,n)=>{const b=P[(n+1)%P.length],s=i*a[0]+j*a[1]-d,t=i*b[0]+j*b[1]-d,k=s/(s-t);return[...(s<=0?[a]:[]),...(s<0&&t>0||s>0&&t<0?[[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]]:[])]});
function panneaux(P,T){
  const R=[],dans=(g,part)=>P.filter(q=>q.g===g&&q.part===part),bas=(L,k)=>Math.min(...L.map(p=>p[k])),haut=(L,k)=>Math.max(...L.map(p=>p[k])),biais=Math.hypot(1,T.s),
    ajouter=(nom,mur,Q)=>{if(Q.length)R.push({nom,mur,Q})};
  ajouter('face',true,dans(MUR,FACE).map(q=>({r:Math.floor((bas(q.face,0)+.3)/48)*10+Math.floor((bas(q.face,1)+.3)/96),P:q.face.map(([s,z])=>[z,s])})));
  for(const c of[0,1]){const L=dans(MUR,JOUE+c),Q=[];if(!L.length)continue;const C=tour(L.flatMap(q=>q.cote)),y0=bas(C,0),y1=haut(C,0);
    for(let i=0;y0+48*i<y1-.3;i++){const B=rogner(rogner(C,-1,0,-y0-48*i),1,0,y0+48*i+48),z0=bas(B,1);
      for(let j=0;z0+96*j<haut(B,1)-.3;j++)Q.push({r:i*10+j,P:rogner(rogner(B,0,-1,-z0-96*j),0,1,z0+96*j+96).map(([y,z])=>[z,c?y-y0:y1-y])})}
    ajouter(c?'joue droite':'joue gauche',true,Q)}
  const toit=dans(COUVERTURE,TOIT).map((q,r)=>({r,s:q.dessus.reduce((s,p)=>s+p[0],0)/q.dessus.length,D:q.dessus}));
  if(T.seul)ajouter('toit',false,toit.map(({r,D})=>({r,P:D.map(([s,y])=>[s+T.rive,(y+T.egout)*biais])})));
  else for(const c of[0,1])ajouter(c?'versant droit':'versant gauche',false,toit.filter(q=>(q.s>T.l/2)===!!c).map(({r,D})=>({r,P:D.map(([s,y])=>c?[y+T.rive,(T.l+T.egout-s)*biais]:[T.fond-y,(s+T.egout)*biais])})));
  return R}
// Le dessous de ses débords, en pouces carrés : à plat sous l'égout, et selon la pente sous une rive.
function soffite(T){const k=Math.hypot(1,T.s),[y2,y3]=[2,3].map(i=>(T.contour[i][1]-T.g[1])*T.u[0]-(T.contour[i][0]-T.g[0])*T.u[1]);if(T.seul)return 2*T.rive*(y2+T.egout)*k+T.l*T.egout;
  return 2*T.egout*(y2+(y3-y2)*T.egout/(T.l+2*T.egout)+T.rive)+T.l*T.rive*k}

// Ce que montre une vue de la charpente : ses pièces, du fond vers l'avant, chacune avec son ombre ; les traits du toit de la maison ; les cotes et les mots. De face,
// l'abscisse va d'une joue à l'autre ; de côté, de la face vers le faîte ; de dessus, d'une joue à l'autre, le faîte en haut. Une cote couchée va de `de` à `a` et se
// lit sous le dessin ; une cote debout, à gauche, ou à droite (`dehors`).
const RANG={face:[LISSE,POTEAU,HUISSERIE,PETIT,APPUI,LINTEAU,SABLIERE,ENTRAIT,CHEVRON,FAITIERE],cote:[FAITIERE,CHEVRON,LISSE,POTEAU,SABLIERE,ARRIERE],dessus:[NOUE,ARRIERE,ENTRAIT,CHEVRON,EMPANNON,BORDURE,FAITIERE]};
function vue(P,T,quoi){
  const pres=q=>Math.min(...q.cote.map(p=>p[0])),pente=T.pente,local=p=>[(p[0]-T.g[0])*T.u[0]+(p[1]-T.g[1])*T.u[1],(p[1]-T.g[1])*T.u[0]-(p[0]-T.g[0])*T.u[1]],nom=s=>`${nombre(s*12)}/12`,
    dans={face:q=>q.part===FACE||q.g===FAITIERE||q.part===TOIT&&pres(q)>-.1&&pres(q)<2,cote:q=>q.part===JOUE+1||q.part===TOIT,dessus:q=>q.part===TOIT}[quoi],ordre=RANG[quoi],
    pieces=P.filter(q=>ordre.includes(q.g)&&dans(q)).sort((a,b)=>ordre.indexOf(a.g)-ordre.indexOf(b.g)).map(q=>({g:q.g,poly:q[quoi]})),h=(de,a,v=a-de)=>({sens:'h',de,a,v}),v=(de,a,o={})=>({sens:'v',de,a,v:a-de,...o}),faite=T.zFaite-T.z;
  if(quoi==='face')return{pieces,lignes:[[[-9,0],[T.l+9,0]]],cotes:[h(0,T.l),v(0,T.h),...(T.seul?[]:[v(0,faite,{dehors:1})])],mots:T.fl?[{p:[T.fg+T.fl/2,T.fb+T.fh/2],t:`${nombre(T.fl)} × ${nombre(T.fh)}`}]:[]};
  if(quoi==='cote')return{pieces,lignes:[[[-14,-14*pente],[T.fond+16,(T.fond+16)*pente]]],cotes:[h(0,T.joue),v(0,T.h)],mots:[{p:[T.fond*.62,T.fond*.62*pente-9],t:nom(pente)},...(T.seul?[{p:[T.fond*.35,T.h+T.fond*.35*T.s+12],t:nom(T.s)}]:[])]};
  return{pieces,lignes:[[...T.contour.map(local),local(T.contour[0])]],cotes:[h(...(T.seul?[-T.rive,T.l+T.rive]:[-T.egout,T.l+T.egout])),v(-(T.seul?T.egout:T.rive),T.fond)],mots:[]}}

// ── La fiche de chantier ── Ce qui se trace sur le toit, sa charpente vue de face, de côté et de dessus, ses coupes et sa liste de bois. Tout se mesure sur les pièces
// que le module a taillées.
const TEINTES={[LISSE]:'#c9964f',[POTEAU]:'#e2b878',[HUISSERIE]:'#c4883f',[PETIT]:'#ecd0a0',[LINTEAU]:'#a66d35',[APPUI]:'#c9964f',[SABLIERE]:'#c9964f',[FAITIERE]:'#a66d35',[CHEVRON]:'#e2b878',[EMPANNON]:'#ecd0a0',[NOUE]:'#c4883f',[ARRIERE]:'#c4883f',[ENTRAIT]:'#d8ab69',[BORDURE]:'#e2b878'};
// Les pièces posées à plat sur le panneau du toit, et les points où passent leurs bords. `s` : vers la droite, de la joue gauche ; `x` : en montant le long de la
// pente, de l'aplomb de la face.
function tracer(P,T){
  const sol=P.filter(q=>[LISSE,NOUE,ARRIERE].includes(q.g)&&q.pied.length>2),de=(g,part)=>sol.filter(q=>q.g===g&&q.part===part).flatMap(q=>q.pied),haut=L=>Math.max(...L.map(p=>p[1])),
    face=Math.min(...de(LISSE,FACE).map(p=>p[1])),R=[['coin gauche de la face',0,face],['coin droit de la face',T.l,face]],cotes=['gauche','droite'],m=T.l/2;
  for(const c of[0,1])R.push([`bout de la lisse, joue ${cotes[c]}`,c*T.l,haut(de(LISSE,JOUE+c))]);
  if(T.seul)for(const c of[0,1])R.push([`haut de la pièce du fond, à ${cotes[c]}`,c*T.l,haut(de(ARRIERE,TOIT))]);
  else{let fin=0;for(const c of[0,1]){
    // La planche qui touche le milieu : de son plus haut coin part le bord que suit la ligne de noue. On le prolonge jusqu'à l'aplomb de la joue.
    const q=sol.find(q=>q.g===NOUE&&q.pied.some(p=>Math.abs(p[0]-m)<.06)&&(q.pied.reduce((s,p)=>s+p[0],0)/q.pied.length>m)===!!c)?.pied;if(!q)continue;
    const i=q.reduce((b,p,i)=>Math.abs(p[0]-m)<.06&&(b<0||p[1]>q[b][1])?i:b,-1),[a,b]=[q[i],[q[(i+1)%q.length],q.at(i-1)].find(p=>Math.abs(p[0]-m)>.06)];
    fin=a[1];R.push([`bord de la noue, à la joue ${cotes[c]}`,c*T.l,a[1]+(b[1]-a[1])*(c*T.l-a[0])/(b[0]-a[0])])}
   if(fin)R.push(['rencontre des deux noues',m,fin])}
  return{sol,face,points:R.map(([nom,s,x],i)=>({no:i+1,nom,s,x}))}}
// Ce qu'un trait montre dans une boîte [gauche, bas, droite, haut] ; rien s'il passe à côté.
function rogner1([x0,y0],[x1,y1],[g,b,d,h]){let t0=0,t1=1;for(const[p,q]of[[x0-x1,x0-g],[x1-x0,d-x0],[y0-y1,y0-b],[y1-y0,h-y0]]){if(Math.abs(p)<1e-9){if(q<0)return null}else if(p<0)t0=Math.max(t0,q/p);else t1=Math.min(t1,q/p)}
  return t1-t0>1e-6?[t0,t1].map(t=>[x0+(x1-x0)*t,y0+(y1-y0)*t]):null}
// Les joues sous lesquelles aucune ferme ne passe : 0 à gauche, 1 à droite. `F` : les fermes dessous, [[le long du mur, vers le faîte] deux fois].
const sansFerme=(F,T)=>[0,1].filter(c=>{const m=T.a+(c?T.l-1.75:1.75);return!F.some(([a,b])=>Math.abs(a[0]-b[0])<2&&Math.abs((a[0]+b[0])/2-m)<2.1)});

// Une lucarne, et celles qui lui sont pareilles (`t.autres`), en deux ou trois feuilles. `t` : ce que la page en sait ; le reste vient de fiches.js.
function dessiner(d,p,t,{entete,couper,M,W,L_,GRIS,MARINE,ROUGE,BLEU,Pdf,D}){
  const T=t.T,v=T.v,P=t.P,lb=t.poids??Math.ceil(poids(P)/10)*10,E=tracer(P,T),k=Math.hypot(1,T.pente),incline=Math.hypot(1,T.s),demi=(T.l-EP)/2,ch=reel(v.ch),appui=Math.max(Math.min(3.5,ch*incline/(3*T.s)),EP),
    rond=v=>Math.round(v*16)/16,po=v=>D.pouces(rond(v)),pi=v=>D.pieds(rond(v)),signe=v=>rond(v)<0?'-':'',pl=v=>signe(v)+D.plan(Math.abs(rond(v))).replace(/'-(?=\d+\/)/,"'-0 ").replace(/ /g,'\u00a0'),pente=s=>nombre(s*12)+'/12',
    degre=s=>nombre(Math.atan(s)*180/Math.PI)+'°',FONCE='#5b3a16',min=(L,i)=>Math.min(...L.map(q=>q[i])),max=(L,i)=>Math.max(...L.map(q=>q[i])),
    ECH=[[72,'1'],[54,'3/4'],[36,'1/2'],[27,'3/8'],[18,'1/4'],[13.5,'3/16'],[9,'1/8'],[6.75,'3/32'],[4.5,'1/16'],[2.25,'1/32']],echelle=(l,h,w,t)=>ECH.find(([n])=>l*n/12<=w&&h*n/12<=t)||ECH.at(-1);
  let y=entete(d,p,t.titre,t.sous);const suite=()=>{y=entete(d,p,t.titre+' (suite)',t.sous)+8},
    phrases=(l,{x=M,w=W,t=9,g=false,c=GRIS,saut=true}={})=>{for(const s of l)for(const q of couper(s,w,t,g)){if(saut&&y>744)suite();p.texte(x,y,q,{t,g,c});y+=t*1.36}},
    titre=(s,haut=60)=>{if(y+haut>744)suite();p.texte(M,y,s,{t:13,g:true,c:MARINE});y+=14},
    // Des cotes cumulées : couchées sous un dessin, puis debout à côté. `l` : [valeur, place, mot].
    couchees=(l,b)=>{const vert=l.some((q,i)=>i&&q[1]-l[i-1][1]<(Pdf.largeur(q[2],7.5)+Pdf.largeur(l[i-1][2],7.5))/2+4);p.trait(l[0][1],b,l.at(-1)[1],b,{e:.5});
      for(const[,x,s]of l){p.trait(x-2,b+2,x+2,b-2,{e:.9}).texte(x,b+(vert?4+Pdf.largeur(s,7.5)/2:10),s,{t:7.5,a:'c',v:vert})}return b+(vert?9+Math.max(...l.map(q=>Pdf.largeur(q[2],7.5))):19)},
    debout=(l,x,a='g')=>{p.trait(x,l[0][1],x,l.at(-1)[1],{e:.5});let der=1e9;for(const[,Y,s]of l){p.trait(x-2,Y+2,x+2,Y-2,{e:.9});if(!s)continue;const q=Math.min(der-8.6,Y+2.7);p.texte(x+(a==='g'?6:-6),q,s,{t:7.5,a});der=q}};
  phrases([t.grenier||'Elle se bâtit par-dessus le toit : sous elle, le revêtement reste entier, et le comble n’est pas habité.'],{t:10,c:'#000000'});y+=6;

  // ── Le traçage : le versant à plat, en vraie grandeur, l'égout en bas.
  titre('Traçage sur le toit');
  const bord=(T.r+t.egout)*k,deb=T.seul?T.rive:T.egout,g=T.a-deb,dr=T.a+T.l+deb,g0=g<84?Math.min(0,g):g-18,d0=t.L-dr<84?Math.max(t.L,dr):dr+18,fin=Math.max(...E.points.map(q=>q.x)),top=bord+fin+14,
    [n1,e1]=echelle(d0-g0,top,W-78,320),z=n1/12,ox=M+(W-66-(d0-g0)*z)/2,haut=y+2,X=s=>ox+(s-g0)*z,Y=q=>haut+(top-q)*z,pt=([s,x])=>[X(T.a+s),Y(bord+x)];
  p.rect(X(g0),haut,(d0-g0)*z,top*z,{f:'#f3f7fb',c:null});
  for(const[a,b]of t.fermes){const l=rogner1([a[0],(a[1]+t.egout)*k],[b[0],(b[1]+t.egout)*k],[g0,0,d0,top]);if(l)p.trait(X(l[0][0]),Y(l[0][1]),X(l[1][0]),Y(l[1][1]),{c:'#9fb0c3',e:.7,d:[4,3]})}
  p.trait(X(g0),Y(0),X(d0),Y(0),{c:MARINE,e:2}).trait(X(g0),Y(t.egout*k),X(d0),Y(t.egout*k),{c:MARINE,e:.7,d:[7,3]});
  const local=q=>[(q[0]-T.g[0])*T.u[0]+(q[1]-T.g[1])*T.u[1],((q[1]-T.g[1])*T.u[0]-(q[0]-T.g[0])*T.u[1])*k];p.poly([T.contour.map(q=>pt(local(q)))],{c:GRIS,e:.6,d:[2.5,2]});
  for(const q of E.sol)p.poly([q.pied.map(pt)],{f:TEINTES[q.g],c:FONCE,e:.5});
  if(!T.seul)p.trait(...pt([T.l/2,-T.rive*k]),...pt([T.l/2,fin]),{c:MARINE,e:.6,d:[8,3,1.5,3]});
  // Les mots, sous la ligne du mur s'il y a la place ; puis les numéros, dehors pour les joues, dedans pour les noues.
  const loin=Y(0)-Y(t.egout*k)>=19;p.texte(X(g0)+3,Y(0)-3,'bord du toit, à l’égout',{t:7.5,c:MARINE});if(loin||(d0-g0)*z>235)p.texte(loin?X(g0)+3:X(d0)-3,Y(t.egout*k)+8.5,`face du mur ${t.mur}, dessous`,{t:7.5,c:MARINE,a:loin?'g':'d'});
  if(g0<=.1&&g0>-.1)p.trait(X(0),Y(0)+3,X(0),Y(0)-9,{c:MARINE,e:1.4});
  for(const q of E.points){const[x,Y1]=pt([q.s,q.x]),s=String(q.no),w=Pdf.largeur(s,9,true),milieu=Math.abs(q.s-T.l/2)<.1,dedans=q.no>4&&!T.seul,gauche=milieu?false:(q.s<T.l/2)!==dedans,tx=milieu?x-w/2:gauche?x-5-w:x+5,ty=milieu?Y1-5:Y1+3;
    p.disque(x,Y1,2.3,{f:'#ffffff',c:MARINE,e:1.2}).rect(tx-1.2,ty-7.6,w+2.4,9,{f:'#ffffff',c:null}).texte(tx,ty,s,{t:9,g:true,c:ROUGE})}
  // Au bas, les distances du coin gauche du mur ; à droite, celles du bord du toit.
  const bas=[...(g0<=0?[0]:[]),T.a,...(T.seul?[]:[T.a+T.l/2]),T.a+T.l].map(s=>[s,X(s),rond(s)?pl(s):'0']),y1=couchees(bas,Y(0)+11),hauts=[0,...new Set(E.points.map(q=>rond(bord+q.x)))].sort((a,b)=>a-b);
  debout(hauts.map(q=>[q,Y(q),q?pl(q):'0']),X(d0)+9);y=y1+4;
  phrases([`Échelle : ${e1} po = 1 pi. Le versant est vu à plat, l’égout en bas. Les distances du bas partent du coin gauche du mur ${t.mur}, vu du dehors ; celles de droite montent du bord du panneau de toit, le long de la pente.${t.fermes.length?' En gris, les fermes dessous.':''}`],{t:8.5});y+=6;
  // Les points, en chiffres.
  const C=[['N°',M+14,'d'],['Point',M+26,'g'],['De la joue|gauche',M+276,'d'],[`Du coin gauche|du mur ${t.mur}`,M+356,'d'],['En montant, de|la lisse de la face',M+450,'d'],['En montant, du|bord du toit',L_,'d']];
  for(const[s,x,a]of C)s.split('|').forEach((q,i)=>p.texte(x,y+(s.includes('|')?i:1)*9.5,q,{t:8,c:GRIS,a}));y+=14;
  for(const q of E.points){p.trait(M,y-1,L_,y-1,{e:.4,c:'#b4cbe2'});y+=11.5;[String(q.no),q.nom[0].toUpperCase()+q.nom.slice(1),rond(q.s)?pl(q.s):'0',pl(T.a+q.s),rond(q.x-E.face)?pl(q.x-E.face):'0',pl(bord+q.x)].forEach((s,j)=>p.texte(C[j][1],y,s,{t:10,g:j!==1,a:C[j][2],c:j?'#000000':ROUGE}));y+=4.5}
  p.trait(M,y-1,L_,y-1,{e:.4,c:'#b4cbe2'});y+=13;
  const vides=sansFerme(t.fermes,T);
  phrases([...(t.autres.length?[`${t.autres.length>1?'Pareilles':'Pareille'} : ${t.autres.map(o=>`${o.no}, à ${pi(o.a)} du coin gauche du mur ${o.mur}${o.niveau===t.niveau?'':', '+o.niveau}`).join(' ; ')}. Leurs points se placent de même, à partir de leur joue gauche.`.replace('Leurs points',t.autres.length>1?'Leurs points':'Ses points').replace('leur joue',t.autres.length>1?'leur joue':'sa joue')]:[]),
    `D’équerre quand 1-4 et 2-3 mesurent toutes deux ${pi(Math.hypot(T.l,E.points[3].x-E.face))}. Les lisses se clouent dans chaque ferme qu’elles croisent, à travers le panneau.`,
    ...(t.fermes.length&&vides.length?[`${vides.length>1?'Les deux joues tombent':`La joue ${vides[0]?'droite':'gauche'} tombe`} entre deux fermes : il leur faut un appui dessous, des entretoises par exemple, à confirmer par le fabricant des fermes.`.replace('il leur faut',vides.length>1?'il leur faut':'il lui faut')]:[])],{t:9.5,c:'#000000'});y+=4;
  phrases([`À confirmer par le fabricant des fermes avant qu’il les calcule : la charge de ${t.autres.length?'chaque':'la'} lucarne, environ ${nombre(lb)} lb de bois et de panneaux, sans ses bardeaux, son revêtement ni sa fenêtre, et la neige qui s’amasse autour.`],{t:10,g:true,c:ROUGE});
  if(t.avis.length){y+=4;phrases(t.avis,{t:10.5,g:true,c:ROUGE})}

  // ── La charpente : la face et une joue, à la même échelle, debout sur la même ligne.
  suite();titre('Charpente');
  const V=['face','cote','dessus'].map(q=>vue(P,T,q)),boite=V=>{const L=[...V.pieces.flatMap(q=>q.poly),...V.lignes.flat()];return[min(L,0),min(L,1),max(L,0),max(L,1)]},[f,c,o]=V.map(boite),z0=Math.min(f[1],c[1]),z1=Math.max(f[3],c[3]),
    cime=max(V[0].pieces.flatMap(q=>q.poly),1),hauts2=[[0,'toit, 0'],...(T.fl?[[T.fb,'appui, '+pl(T.fb)],[T.fb+T.fh,'tête, '+pl(T.fb+T.fh)]]:[]),[T.h,'sablières, '+pl(T.h)],...(T.seul?[]:[[cime,'faîte, '+pl(cime)]])],xg=M+10+Math.max(...hauts2.map(q=>Pdf.largeur(q[1],7.5))),
    [n2,e2]=echelle(f[2]-f[0]+c[2]-c[0],z1-z0,L_-xg-54,232),u=n2/12,xf=xg+10,xc=xf+(f[2]-f[0])*u+44,hv=y+14,Z=q=>hv+(z1-q)*u,
    montrer=(V,X,Y)=>{for(const q of V.pieces)p.poly([q.poly.map(a=>[X(a[0]),Y(a[1])])],{f:TEINTES[q.g],c:FONCE,e:.45});for(const l of V.lignes)l.slice(1).forEach((b,i)=>p.trait(X(l[i][0]),Y(l[i][1]),X(b[0]),Y(b[1]),{c:BLEU,e:1,d:[6,3]}))},
    Xf=s=>xf+(s-f[0])*u,Xc=s=>xc+(s-c[0])*u;
  p.texte(Xf(T.l/2),hv-4,'Vue de face',{t:9,g:true,a:'c'}).texte(Xc(c[0]),hv-4,'Joue droite, vue du dehors',{t:9,g:true});montrer(V[0],Xf,Z);montrer(V[1],Xc,Z);
  if(T.fl){const s=`${nombre(T.fl)} × ${nombre(T.fh)}`;p.texte(Xf(T.fg+T.fl/2),Z(T.fb+T.fh/2)+3,s,{t:10,g:true,a:'c',c:MARINE})}
  p.texte(Xc(T.fond*.6),Z(T.fond*.6*T.pente)+16,pente(T.pente),{t:9,g:true,c:BLEU});
  debout(hauts2.map(([q,s])=>[q,Z(q),s]),xg,'d');
  const yb=Math.max(Z(0),Z(f[1]))+10,yc=Z(c[1])+10,ya=couchees([[0,Xf(0),'0'],...(T.fl?[[T.fg,Xf(T.fg),pl(T.fg)],[T.fg+T.fl,Xf(T.fg+T.fl),pl(T.fg+T.fl)]]:[]),[T.l,Xf(T.l),pl(T.l)]],yb),yd=couchees([[0,Xc(0),'0'],[T.joue,Xc(T.joue),pl(T.joue)],...(T.fond-T.joue>.1?[[T.fond,Xc(T.fond),pl(T.fond)]]:[])],yc);y=Math.max(ya,yd)+2;
  phrases([`Échelle : ${e2} po = 1 pi. Les hauteurs se prennent du panneau de toit, à l’aplomb de la face. La joue gauche est la même, à l’envers : ${pi(T.joue)} à l’horizontale, ${pi(T.joueP)} le long du toit. Poteaux aux ${v.e} po à l’axe, de la joue gauche et de la face.`],{t:8.5});y+=10;
  // ── Son toit vu de dessus et, à côté, comment se coupe chaque pièce.
  const hd=y+12,[n3,e3]=echelle(o[2]-o[0],o[3]-o[1],196,Math.min(236,744-hd-34)),w=n3/12,xo=M+54,Xo=s=>xo+(s-o[0])*w,Yo=q=>hd+6+(o[3]-q)*w,xt=Math.max(M+262,Xo(o[2])+26);
  p.texte(M,y+4,'Son toit, vu de dessus',{t:11,g:true}).texte(xt,y+4,'Coupes',{t:11,g:true});montrer(V[2],Xo,Yo);
  debout([[0,Yo(-(T.seul?T.egout:T.rive)),''],[0,Yo(0),'face, 0'],[T.fond,Yo(T.fond),pl(T.fond)]],xo-9,'d');
  const yo=couchees((T.seul?[-T.rive,0,T.l,T.l+T.rive]:[-T.egout,0,T.l/2,T.l,T.l+T.egout]).filter((q,i,l)=>!i||q-l[i-1]>.1).map(s=>[s,Xo(s),rond(s)?pl(s):'0']),Yo(o[1])+10);
  y=hd+8;const clous=t.clous,coupes=[
    `Lisses : à plat sur le panneau. Celle de la face, un 2 × ${T.lisse>4?6:4}, garde le devant des poteaux au ras de son arête du haut.`,
    `Poteaux : pied à ${pente(T.pente)} (${degre(T.pente)}) ; tracé sur le plat pour ceux de la face, lame inclinée pour ceux des joues${T.seul?`, dont la tête est à ${pente(T.s)}`:''}.`,
    `Sablières des joues : bout du fond en sifflet, à la pente du toit, sur la lisse.`,
    `Chevrons 2 × ${v.ch} : coupes d’aplomb à ${pente(T.s)} (${degre(T.s)}). Entaille de ${po(appui)} de niveau et ${po(appui*T.s)} d’aplomb. Le long du dessus : ${T.seul?`${T.egout>.1?`du bout à l’aplomb de la face, ${pi(T.egout*incline)} ; `:''}le haut, en sifflet de ${nombre((Math.atan(T.pente)-Math.atan(T.s))*180/Math.PI)}°, porte sur la pièce du fond`:`du faîte à l’aplomb de la joue, ${pi(demi*incline)}${T.egout>.1?` ; de là au bout, ${po(T.egout*incline)}`:''}`}.`,
    ...(T.seul?[`Pièce du fond : un 2 × 8 à plat, son bord du haut sur la ligne 5-6.`]:[
      `Empannons : même coupe au faîte ; pied de niveau, lame inclinée de ${degre(T.pente)}, sur la planche de noue.`,
      `Planche de faîte 2 × ${T.faitiere} : bout du fond en sifflet, à ${pente(T.pente)}, sur les planches de noue.`,
      `Planches de noue 2 × ${T.noue} : à plat, leur bord du haut sur les lignes 5-7 et 6-7 ; en onglet au milieu.`,
      `Entraits : un devant chaque paire de chevrons, sur les sablières, ${clous?`${clous} clous de 3 po à chaque bout (9.23.14.8.)`:'clouage à confirmer'}. À la face, la sablière en tient lieu.`])];
  for(const s of coupes){phrases([s],{x:xt,w:L_-xt,t:9,c:'#000000',saut:false});y+=3.5}
  y=Math.max(y,yo)+4;phrases([`Échelle : ${e3} po = 1 pi. Chevrons à l’axe, aux ${v.e} po, depuis la face. Essayez un premier chevron avant de tailler les autres.`],{t:8.5});

  // ── Le bois, puis ce qui garde l'eau dehors.
  const n=t.coupe.length,col=n>9?2:1,rangs=Math.ceil(n/col),lg=(W-24*(col-1))/col;y+=12;if(y+30+rangs*13>744)suite();p.texte(M,y,`Liste de coupe${t.autres.length?', pour une seule':''}`,{t:13,g:true,c:MARINE});y+=17;
  const pas=Math.min(17,(744-y)/rangs),tt=pas<14?9:10.5,xl=lg-32,xq=xl-14-Math.max(Pdf.largeur('Longueur',8.5),...t.coupe.map(l=>Pdf.largeur(l.long,tt,true)));
  for(let i=0;i<col;i++){const x=M+i*(lg+24);let q=y;p.texte(x+xl,q-4,'Longueur',{t:8.5,c:GRIS,a:'d'}).texte(x+xq,q-4,'Quantité',{t:8.5,c:GRIS,a:'d'}).texte(x+lg,q-4,'Coupé',{t:8.5,c:GRIS,a:'d'});
    for(const l of t.coupe.slice(i*rangs,(i+1)*rangs)){const w=xq-8-Pdf.largeur(String(l.n),tt,true),tn=[tt,tt-1,tt-1.5,tt-2].find(s=>Pdf.largeur(l.nom,s)<=w)||tt-2;
      p.trait(x,q,x+lg,q,{e:.4,c:'#b4cbe2'}).texte(x,q+pas*.7,l.nom,{t:tn}).texte(x+xq,q+pas*.7,String(l.n),{t:tt,g:true,a:'d'}).texte(x+xl,q+pas*.7,l.long,{t:tt,g:true,a:'d'}).rect(x+lg-10,q+pas*.2,8.5,8.5,{e:.7});q+=pas}
    p.trait(x,q,x+lg,q,{e:.4,c:'#b4cbe2'})}
  y+=rangs*pas+20;titre('Solins et étanchéité',90);
  phrases(['Au pied de la face, un solin d’une pièce ; le long des joues, un solin par rang de bardeaux, en gradins. Ils montent d’au moins 3 po sous le pare-air, couvrent au moins 3 po du côté des bardeaux et se recouvrent d’au moins 3 po (9.26.4.5.).',
    ...(T.seul?['En haut, la membrane et les bardeaux du toit passent par-dessus ceux de la lucarne.']:['Dans chaque noue, une tôle d’au moins 24 po de large, ou deux épaisseurs de membrane en rouleau (9.26.4.3.).']),
    'Un revêtement de bois ou de panneaux de bois s’arrête à au moins 2 po des bardeaux (9.27.2.4.).'],{t:9.5,c:'#000000'})}

const api={MAX,PREMIERE,PARTIES,FACE,JOUE,TOIT,BORNES,bornesDe,lire,saisir,nombres,lireModule,SIGNES:S,PERDUE,reel,placeFenetre,porteeDe,regler,corriger,avis,refus,nombre,pieces,panneaux,soffite,vue,sommets,tour,poids,tracer,sansFerme,dessiner,TEINTES,GENRES:{LISSE,POTEAU,HUISSERIE,PETIT,LINTEAU,APPUI,SABLIERE,FAITIERE,CHEVRON,EMPANNON,NOUE,ARRIERE,ENTRAIT,BORDURE,MUR,COUVERTURE}};
if(typeof module!=='undefined')module.exports=api;else racine.Lucarnes=api;
})(typeof window!=='undefined'?window:globalThis);
