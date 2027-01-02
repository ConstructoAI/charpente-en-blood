// Les lucarnes bâties par-dessus le toit : ce qu'un plan en garde, ce que la page propose pour le reste, les nombres échangés avec le module, et la fiche de
// chantier. Tout est en pouces, et une pente en pouces par pied. Une lucarne se situe comme une ouverture : par la lettre du mur d'où part son versant, et par la
// distance à son coin gauche, vu du dehors.
(function(racine){
'use strict';
const nb=Number.isFinite,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),MAX=16,PREMIERE=0xffff0400,PARTIES=4,FACE=0,JOUE=1,TOIT=3,EP=1.5;
// Ce qui se saisit. `m` : la lettre du mur ; `a` : du coin gauche ; `l` : la largeur ; `r` : de la face du mur à celle de la lucarne, à l'horizontale ; `h` : du toit
// au-dessus des sablières, à la face ; `s` : la pente. Le reste ne s'enregistre que si on l'a choisi : `t`, le genre (0 à pignon, 1 à un versant) ; `f`, la fenêtre,
// {l, h}, ou 0 pour aucune ; `d`, les débords ; `c`, le nominal des chevrons. `p: 1` : `r` et `h` sont encore ceux que la page propose, et changent si le toit change.
const BORNES={a:[-480,4000],l:[24,480],r:[0,600],h:[12,240],s:[1,24]},FENETRE={l:[12,400],h:[12,200]},CHOIX={t:[0,1],d:[0,6,8,12],c:[4,6,8]};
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
const PERDUE=S.donnees|S.versant|S.seul|S.pente;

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
  if(o('faite')||o('aretier')||o('mur')||o('voisine')){if(v.r>0)vers('r',v.r,0);vers('h',v.h,12);vers('l',v.l,24)}else if(!R.length&&!o('basse'))vers('l',v.l,24);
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

const api={MAX,PREMIERE,PARTIES,FACE,JOUE,TOIT,BORNES,bornesDe,lire,saisir,nombres,lireModule,SIGNES:S,PERDUE,reel,placeFenetre,porteeDe,regler,corriger,avis,refus,nombre,pieces,panneaux,soffite,vue,sommets,tour,GENRES:{LISSE,POTEAU,HUISSERIE,PETIT,LINTEAU,APPUI,SABLIERE,FAITIERE,CHEVRON,EMPANNON,NOUE,ARRIERE,ENTRAIT,BORDURE,MUR,COUVERTURE}};
if(typeof module!=='undefined')module.exports=api;else racine.Lucarnes=api;
})(typeof window!=='undefined'?window:globalThis);
