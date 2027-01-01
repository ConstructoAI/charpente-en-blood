// La page : gestes, cotes, fiches et affichage. Tous les calculs de charpente viennent du module Blood.
// Une fonction, pas un simple bloc : avant iOS 17.4, les fonctions déclarées dans un bloc n'en voient pas les constantes.
(()=>{
const $=i=>document.getElementById(i),D=window.Dessin,scene=$('scene'),svg=$('plan');
const nf=(v,d=0)=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v);
const borne=(v,a,b)=>Math.min(b,Math.max(a,v)),liste=t=>t.length<2?t.join(''):t.slice(0,-1).join(', ')+' et '+t[t.length-1];
const NOIR='http://www.w3.org/2000/svg';
const mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],longs=[31,28,31,30,31,30,31,31,30,31,30,31];
const dateDe=j=>{let m=0;while(j>longs[m])j-=longs[m++];return(j===1?'1er':j)+' '+mois[m]};
const heureDe=h=>{const t=Math.round(h*60);return Math.floor(t/60)+' h '+String(t%60).padStart(2,'0')};
const auj=new Date(),jourAuj=borne(longs.slice(0,auj.getMonth()).reduce((a,b)=>a+b,0)+Math.min(auj.getDate(),longs[auj.getMonth()]),1,365);
// Les niveaux : 0 pour le rez-de-chaussée, 1 et 2 pour les étages, 3 pour le sous-sol. Chacun garde ses ouvertures, ses murs
// intérieurs, l'escalier qui en part, le sens de ses poutrelles et la hauteur de ses murs.
const SS=3,NIVEAU=['rez-de-chaussée','2e étage','3e étage','sous-sol'],COURT=['RDC','2e','3e','Sous-sol'];
const niveauVide=()=>({baies:null,cloisons:null,esc:null,sens:null,H:8});
let etat={o:'plan',vue:'contour',niv:0,forme:null,pig:null,niveaux:[0,1,2,3].map(niveauVide),bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1},sol:{t:0,prof:11.875,ep:16,portee:20},perte:{bois:10,panneaux:10,enveloppe:10},corniche:{egout:16,rive:16},infos:{client:'',adresse:'',no:''},reponses:{trappes:null,canexel:null},mur:0,liste:'plan',partie:'tout',E:16,S:6,av:80,h:14.6,j:jourAuj,cad:0,tour:.62,site:.17};
const PLAN=['forme','pig','niveaux','bat','sol','E','S','perte','corniche','infos','reponses'],DEFAUT=JSON.stringify(Object.fromEntries(PLAN.map(c=>[c,etat[c]])));
const EXEMPLE={d:[0,1,2,3],l0:[384,288,384,288],v:[384,288,384,288]};
const ici=()=>etat.niveaux[etat.niv];
// Remplace un niveau par une copie modifiée : l'historique des plans garde l'ancien intact.
const poser=(k,o)=>{etat.niveaux=etat.niveaux.map((q,i)=>i===k?{...q,...o}:q)};
const ordre=()=>[...(etat.bat.ss?[SS]:[]),...Array(etat.bat.n).keys()],plusieurs=()=>etat.bat.n>1||!!etat.bat.ss;
const dessus=k=>k===SS?0:k+1<etat.bat.n?k+1:null,dessous=k=>k===0?(etat.bat.ss?SS:null):k===SS?null:k-1;
// Sorte du plancher d'un niveau : 0 pour une dalle, 1 pour des poutrelles ajourées, 2 pour des poutrelles en I.
const sorteDe=k=>k===SS?0:k===0?(etat.bat.ss&&!etat.sol.t?1:etat.sol.t):etat.sol.t||etat.bat.et,planchers=()=>ordre().filter(k=>sorteDe(k));
const epDe=k=>k===SS?etat.bat.ep:5.5,POTEAU={8:92.625,9:104.625},poteauDe=k=>k===SS?etat.bat.beton-7:POTEAU[etat.niveaux[k].H];
const a_=t=>plusieurs()?t:'';

// ── Réglettes ──
const rubans={
 av:{nom:'Avancement du chantier',min:0,max:100,pas:.5,n:20,g:[],dit:v=>v>=100?'terminé':(etapes().find(e=>v<=e.f*100+.01)||{nom:'panneaux'}).nom},
 h:{nom:'Heure',min:4,max:23,pas:.05,n:19,g:[6,9,12,15,18,21].map(h=>[h,h+' h']),dit:heureDe},
 j:{nom:'Date',min:1,max:365,pas:1,n:12,g:'JFMAMJJASOND'.split('').map((l,i)=>[15.2+i*30.4,l]),dit:dateDe},
 S:{nom:'Pente du toit',min:3,max:12,pas:1,n:9,g:[3,6,9,12].map(v=>[v,v+'/12']),dit:v=>v+'/12'},
 hors:{nom:'Béton hors du sol',min:6,max:48,pas:1,n:14,g:[12,24,36,48].map(v=>[v,v+' po']),dit:v=>v+' po',lire:()=>etat.bat.hors,ecrire:v=>etat.bat={...etat.bat,hors:v}},
 egout:{nom:'Corniche aux égouts',min:0,max:36,pas:1,n:18,g:[0,12,24,36].map(v=>[v,v+' po']),dit:v=>v?v+' po':'aucune',lire:()=>etat.corniche.egout,ecrire:v=>etat.corniche={...etat.corniche,egout:v}},
 rive:{nom:'Corniche aux pignons',min:0,max:24,pas:2,n:12,g:[0,8,16,24].map(v=>[v,v+' po']),dit:v=>v<4?'au ras du mur':v+' po',lire:()=>etat.corniche.rive,ecrire:v=>etat.corniche={...etat.corniche,rive:v}},
 portee:{nom:'Portée permise',min:10,max:30,pas:1,n:20,g:[10,15,20,25,30].map(v=>[v,v+' pi']),dit:v=>v+' pi',lire:()=>etat.sol.portee,ecrire:v=>etat.sol={...etat.sol,portee:v}}};
const reperes=r=>r.g.map(([v,t])=>`<i style="--f:${(v-r.min)/(r.max-r.min)}">${t}</i>`).join('');
for(const [id,r] of Object.entries(rubans)){
 $('r-'+id).className='ruban';
 $('r-'+id).innerHTML=`<label for="${id}">${r.nom}</label><output id="o-${id}" for="${id}"></output><span class="piste" style="--n:${r.n}"><span>${reperes(r)}</span><input type="range" id="${id}" min="${r.min}" max="${r.max}" step="${r.pas}"></span>`;
 $(id).addEventListener('input',e=>{arreter();if(r.ecrire)r.ecrire(+e.target.value);else etat[id]=+e.target.value;if(['S','portee','egout','rive','hors'].includes(id))calculer();if(id==='h'||id==='j')eclairer();montrer();if(id==='av')statut();sale=true;memoriser()});
}
// Les étapes du chantier, dans l'ordre, avec leur début et leur fin sur la réglette (de 0 à 1).
const NOM_ETAPES=['poutrelles','sous-plancher','lisses','murs','sablières','cloisons','escalier'];
const etapes=()=>bati?[...bati.ordre.flatMap(k=>NOM_ETAPES.map((nom,e)=>({k,e,i:k*7+e,nom:nom+(bati.ordre.length>1?', '+NIVEAU[k]:'')}))),{e:7,i:28,nom:'toit'},{e:8,i:29,nom:'panneaux'}].map(e=>({...e,d:bati.infos[30+e.i*2],f:bati.infos[31+e.i*2]})).filter(e=>e.f>e.d):[];
function marques(){const E=etapes(),fin=E.filter(e=>e.k==null).map(e=>[(e.d+e.f)*50,e.nom]);
 if(bati.ordre.length<2)return[...E.filter(e=>[0,3,5].includes(e.e)).map(e=>[(e.d+e.f)*50,e.e?e.nom:'plancher']),...fin];
 return[...bati.ordre.flatMap(k=>{const l=E.filter(e=>e.k===k),d=l[0]?.d,f=l[l.length-1]?.f;return f-d>.08?[[(d+f)*50,COURT[k]]]:[]}),...fin]}
const choixNiveaux=(id,visible)=>{const h=$(id);h.hidden=!visible;if(!visible)return;const l=ordre();h.style.setProperty('--n',l.length);if(h.dataset.l!==l.join()){h.dataset.l=l.join();h.innerHTML=l.map(k=>`<button data-n="${k}">${COURT[k]}</button>`).join('')}for(const b of h.children)b.setAttribute('aria-pressed',+b.dataset.n===etat.niv)};
function montrer(){
 if(bati)rubans.av.g=marques();$('av').previousElementSibling.innerHTML=reperes(rubans.av);
 for(const [id,r] of Object.entries(rubans)){const v=r.lire?r.lire():etat[id];$(id).value=v;$('o-'+id).textContent=r.dit(v);$(id).setAttribute('aria-valuetext',r.dit(v))}
 const presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)},b=etat.bat,k=etat.niv,t=sorteDe(k);
 presse('b-n',b.n);presse('b-ss',b.ss?1:0);presse('b-chauffe',b.chauffe);presse('b-beton',b.beton);presse('b-ep',b.ep);presse('b-et',b.et);$('d-beton').hidden=!b.ss;$('l-et').hidden=!(b.n>1&&!etat.sol.t);
 presse('E',etat.E);presse('H',ici().H);$('l-H').hidden=k===SS;$('t-H').textContent='Hauteur des murs'+a_(', '+NIVEAU[k]);
 presse('s-t',sorteDe(0));$('s-t').firstElementChild.hidden=!!b.ss;$('t-s-t').textContent='Plancher'+a_(' du rez-de-chaussée');
 presse('s-prof',etat.sol.prof);presse('s-ep',etat.sol.ep);$('s-detail').hidden=!planchers().length;$('l-sens').hidden=!t;$('t-sens').textContent='Poutrelles parallèles au mur'+a_(', '+NIVEAU[k]);if(t&&resolu){const g=$('s-sens'),L=D.reperes(resolu);[0,1].forEach(i=>g.children[i].textContent=L[i]!=null?D.lettre(L[i]):i?'↕':'↔');if(bati)presse('s-sens',bati.sens)}
 choixNiveaux('n-plan',!!etat.forme&&plusieurs());choixNiveaux('n-vue',plusieurs()&&etat.cad===1);
 for(const b of $('vues').children)b.setAttribute('aria-pressed',+b.dataset.v===etat.cad);
 for(const g of document.querySelectorAll('[data-perte]'))for(const b of g.children)b.setAttribute('aria-pressed',+b.dataset.x===etat.perte[g.dataset.perte]);
}
// Change de niveau : le plan, la fiche du mur et la vue de l'intérieur suivent.
function aller(k){if(k===etat.niv||!ordre().includes(k))return;fermerClavier();etat.niv=k;etat.mur=0;traits=[];if(bati){montrer();if(etat.forme){cotes();fiche();escalier_()}}dessiner();statut();sale=true;memoriser()}
for(const h of['n-plan','n-vue'])$(h).onclick=e=>{const b=e.target.closest('button');if(b)aller(+b.dataset.n)};

// ── Module Blood de la page ──
let x,mem,pieces=0,CP=6000,ciel=[10,200,7,17,0],bati=null,cleBati=0,resolu=null;
const TOUT=0xffffffff,F=(p,n)=>new Float32Array(x.memory.buffer,p,n),U=(p,n)=>new Uint32Array(x.memory.buffer,p,n);
// Réserve `n` octets, remis à zéro : le module vérifie les tableaux qu'il reçoit et refuse ce qu'un tampon libéré y aurait laissé.
function reserver(n){const p=x.blood_alloc(n,16)>>>0;if(!p)throw new Error('mémoire');new Uint8Array(x.memory.buffer,p,n).fill(0);return p}
// Largeurs brutes proposées : porte de 36 po, porte-patio de 6 pi, porte de garage de 9 pi, fenêtre de 48 po, porte intérieure de 30 po.
const TYPES={porte:[38.5,0],patio:[72.5,0],garage:[111,0],fenetre:[48,36],interieure:[32.5,0]},nomBaie=b=>b.c!=null?'Porte intérieure':b.bas>0?'Fenêtre':b.t==='garage'?'Porte de garage':b.l>60?'Porte-patio':'Porte';
// Une ouverture qui déborde, en touche une autre ou n'a pas de hauteur est signalée, et le module l'ignore.
function verifier(l,g,d){let fin=-1e9;for(const b of[...l].sort((p,q)=>p.a-q.a)){b.hors=b.a<g-.01||b.a+b.l>d+.01||b.a<fin+6-.01?'Ne tient pas ici : trop près d’un bout ou d’une autre ouverture. Elle n’est pas comptée.':b.tete-b.bas<12-.01?'Il reste moins de 12 po entre l’appui et le linteau. Elle n’est pas comptée.':'';if(!b.hors)fin=b.a+b.l}}
// Dessous du linteau d'une ouverture : la hauteur demandée ou celle d'usage, sans dépasser la place qui reste sous la sablière
// (deux 2 × 10 de chant dans un mur porteur, deux pièces à plat dans une cloison) ou sous le dessus du béton.
const TETE=84.875,enBeton=(k,z)=>k===SS&&!z,placeTete=(k,z)=>enBeton(k,z)?etat.bat.beton-4:poteauDe(k)-(z&&!z.porteur?1.5:7.75),
 voulue=(k,z,b)=>b.haut||(z||enBeton(k,z)&&!b.bas?82.5:enBeton(k,z)?etat.bat.beton-4:TETE),
 teteDe=(k,z,b)=>{const p=placeTete(k,z),v=voulue(k,z,b);return v>p-(enBeton(k,z)?4:0)?p:v};
// Les réglages, tels que le module les lit.
function reglages(){const b=etat.bat,s=etat.sol,q=etat.niveaux;return[poteauDe(0),etat.E,etat.S/12,sorteDe(0),s.prof,s.ep,s.portee*12,etat.corniche.egout,etat.corniche.rive,s.t||b.et,b.n,q[0].sens??0,q[1].sens??0,q[2].sens??0,b.ss?1:0,b.beton,b.ep,b.hors,poteauDe(1),poteauDe(2)]}
// Le sens des poutrelles qui donne la plus courte des plus longues portées, sans appui.
function meilleurSens(nc,o){let r=0,m=1e9;for(const s of[0,1]){const p=[...o];p[3]=p[3]||1;p[6]=1e5;p[11]=s;F(mem.o,20).set(p);x.c_poutrelles(mem.c,nc,mem.k,0,mem.s,0,mem.o,20,0,mem.q,90000,mem.t,3);const n=U(mem.t,1)[0],v=F(mem.q,n*3);let l=0;for(let i=0;i<n;i++)l=Math.max(l,v[i*3+2]-v[i*3+1]);if(l<m-.5){m=l;r=s}}return r}

// Les murs d'un niveau : ouvertures du contour, murs intérieurs et leurs portes.
function lever(k,c,rang){
 const q=etat.niveaux[k],n=c.noms.length,ep=epDe(k),base=[mem.c,n*2,mem.g,n,mem.o,20,k];
 x.c_murs(...base,mem.t,n*3);const murs=F(mem.t,n*3).slice(),plages=c.noms.map((_,i)=>[murs[i*3],murs[i*3+1]]);
 let baies;
 if(etat.forme&&q.baies)baies=q.baies.filter(b=>b.m<n).map(b=>({...b,i:rang[b.m],bas:k===SS&&b.bas>0?etat.bat.beton-4-(b.h||20):b.bas}));
 else{const z=x.c_proposer_baies(...base,mem.b,1600),v=F(mem.b,z*4);baies=Array.from({length:z},(_,j)=>({i:v[j*4],m:c.noms[v[j*4]],a:v[j*4+1],l:v[j*4+2]-v[j*4+1],bas:v[j*4+3]}))}
 for(const b of baies)b.tete=teteDe(k,null,b);for(let i=0;i<n;i++)verifier(baies.filter(b=>b.i===i),...plages[i]);
 // Le module numérote les murs intérieurs qui tiennent à la suite des murs du contour.
 const Z=etat.forme&&q.cloisons?.length?D.poserCloisons(resolu,q.cloisons,ep):[],bonnes=Z.filter(z=>z.ok),ct=bonnes.flatMap(z=>[z.x0,z.y0,z.x1,z.y1,z.e,z.porteur?1:0,k]),portes=[];
 F(mem.k,ct.length).set(ct);if(ct.length)x.c_utiles(mem.k,ct.length,mem.t,bonnes.length*3);const ut=ct.length?F(mem.t,bonnes.length*3).slice():[];
 Z.forEach((z,j)=>{z.src=q.cloisons[j];z.k=j;z.i=z.ok?n+bonnes.indexOf(z):null;if(!z.ok)return;const u=z.i-n;plages[z.i]=[ut[u*3],ut[u*3+1]];const l=(z.src.portes||[]).map((p,w)=>({c:j,j:w,i:z.i,a:p.a,l:p.l,bas:0,haut:p.haut,tete:teteDe(k,z,{bas:0,haut:p.haut})}));verifier(l,...plages[z.i]);portes.push(...l);
  // Un bout qui arrive dans une ouverture du contour n'a pas d'appui.
  z.conflit=z.touche.map((t,e)=>{if(!t)return null;const s=(e?[z.x1,z.y1]:[z.x0,z.y0]);if(t.mur==null){const w=Z[t.cloison],p=(s[0]-w.x0)*w.u[0]+(s[1]-w.y0)*w.u[1];return(w.src.portes||[]).some(q=>p>q.a-z.e/2&&p<q.a+q.l+z.e/2)?t.nom:null}const i=rang[t.mur],u=[(c.pts[(i+1)%n*2]-c.pts[i*2]),(c.pts[(i+1)%n*2+1]-c.pts[i*2+1])],l=Math.hypot(...u),p=((s[0]-c.pts[i*2])*u[0]+(s[1]-c.pts[i*2+1])*u[1])/l;return baies.some(b=>b.i===i&&!b.hors&&p>b.a-z.e/2&&p<b.a+b.l+z.e/2)?t.nom:null}).find(Boolean)||null});
 return{k,plages,baies,portes,Z,ct,bt:[...baies,...portes].filter(b=>!b.hors).flatMap(b=>[256*k+b.i,b.a,b.a+b.l,b.bas,b.tete]),L:[...c.noms.map(l=>resolu.L[l]),...bonnes.map(z=>z.L)],
  tous:[...resolu.L.map((v,l)=>({nom:D.lettre(l),i:rang[l],L:v})),...Z.map((z,j)=>({nom:String(j+1),i:z.i,L:z.L,z}))],poutrelles:[],appuis:[],chevetres:[],esc:null,venu:null}}

// ── Escalier ──
const ESCALIER={sens:0,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0},nombresEsc=(k,e,px,py)=>[k,px,py,e.sens,e.forme,e.gauche?1:0,e.large,e.giron,e.n||0,e.avant||0,e.jour||0];
// L'escalier calculé par le module, son départ à l'origine du plan.
function calculerEsc(k,e){F(mem.s,11).set(nombresEsc(k,e,0,0));x.c_escalier(mem.s,11,mem.o,20,mem.t,46);const v=[...F(mem.t,46)],R=i=>({x0:v[i],y0:v[i+1],x1:v[i+2],y1:v[i+3]});
 return{h:v[0],n:v[1],r:v[2],giron:v[3],large:v[4],zPalier:v[6],limons:v[7],mini:v[8],emprise:R(9),palier:v[6]?R(13):null,trous:Array.from({length:v[17]},(_,i)=>R(18+i*4)),volees:Array.from({length:v[5]},(_,i)=>{const j=26+i*10;return{o:[v[j],v[j+1]],u:[v[j+2],v[j+3]],e:[v[j+4],v[j+5]],base:v[j+6],n:v[j+7],limon:v[j+8]}})}}
const decalerR=(r,dx,dy)=>r&&({x0:r.x0+dx,y0:r.y0+dy,x1:r.x1+dx,y1:r.y1+dy});
// Le rectangle d'une volée, de `a` à `b` pouces de son départ.
const pas_=(E,v,a,b)=>{const p=(s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t],q=p(a,0),r=p(b,E.large);return{x0:Math.min(q[0],r[0]),y0:Math.min(q[1],r[1]),x1:Math.max(q[0],r[0]),y1:Math.max(q[1],r[1])}};
function situer(k,e,Z){
 const g=calculerEsc(k,e),w=g.emprise.x1-g.emprise.x0,h=g.emprise.y1-g.emprise.y0,P=D.poserEscalier(resolu,D.facesDe(resolu,Z,epDe(k)),w,h,e),dx=P.x0-g.emprise.x0,dy=P.y0-g.emprise.y0,d=r=>decalerR(r,dx,dy);
 const E={...g,k,src:e,x:dx,y:dy,c:P.c,dist:P.dist,emprise:d(g.emprise),palier:d(g.palier),trous:g.trous.map(d),volees:g.volees.map(v=>({...v,o:[v.o[0]+dx,v.o[1]+dy]}))};
 E.corps=[...E.volees.map(v=>pas_(E,v,0,(v.n-1)*E.giron+.75)),...(E.palier?[E.palier]:[])];return E}
// Ce qui empêche un escalier de servir, en clair. `DEGAGE` : la place à laisser libre au départ et à l'arrivée.
const DEGAGE=34;
function defauts(E,niv){
 const r=[],k=E.k,K=dessus(k),ep=epDe(k),Z=niv[k].Z.filter(z=>z.ok),haut=niv[K]?.Z.filter(z=>z.ok)||[],noms=l=>liste(l.map(z=>z.nom)),s=l=>l.length>1?'s':'';
 if(!E.corps.every(b=>D.contenu(resolu,ep,b)))r.push('L’escalier dépasse des murs du contour.');
 const t=Z.filter(z=>E.corps.some(b=>D.touche(b,z.coins)));if(t.length)r.push(`L’escalier traverse le${s(t)} mur${s(t)} ${noms(t)}.`);
 const bas=pas_(E,E.volees[0],-DEGAGE,0),fin=E.volees[E.volees.length-1],arr=pas_(E,fin,(fin.n-1)*E.giron+.75,(fin.n-1)*E.giron+.75+DEGAGE);
 if(!D.contenu(resolu,ep,bas)||Z.some(z=>!t.includes(z)&&D.touche(bas,z.coins)))r.push('Laissez au moins 34 po libres devant la première marche.');
 if(K!=null){const u=haut.filter(z=>E.trous.some(b=>D.touche(b,z.coins)));if(u.length)r.push(`Au ${NIVEAU[K]}, le${s(u)} mur${s(u)} ${noms(u)} passe${u.length>1?'nt':''} au-dessus du vide.`);
  if(!D.contenu(resolu,epDe(K),arr)||haut.some(z=>!u.includes(z)&&D.touche(arr,z.coins)))r.push(`Laissez au moins 34 po libres à l’arrivée, au ${NIVEAU[K]}.`)}
 return r}
// Une place pour un escalier neuf : sous ou sur celui d'un autre niveau, sinon la plus centrale où il ne gêne rien.
function proposerEsc(k){
 const niv=bati.niv,autre=ordre().map(i=>niv[i]?.esc).find(Boolean);let best=null;
 const juger=(e,poids)=>{const E=situer(k,e,niv[k].Z),d=defauts(E,niv).length*1e6+poids(E);if(!best||d<best.d)best={d,e}};
 if(autre)juger({...autre.src},()=>0);if(best?.d<1e6)return best.e;
 const mx=Math.max(...resolu.pts.map(p=>p[0])),my=Math.max(...resolu.pts.map(p=>p[1]));
 for(const sens of mx>=my?[0,2,1,3]:[1,3,0,2])for(let i=1;i<16;i++)for(let j=1;j<16;j++)juger({...ESCALIER,sens,p:[i/16,j/16],x:null,y:null},E=>Math.hypot(E.c[0]-mx/2,E.c[1]-my/2)+(sens===(mx>=my?0:1)?0:40));
 // À moins de 2 pi d'un mur, autant s'y coller.
 const e={...best.e};for(const o of situer(k,e,niv[k].Z).dist)if(o.nom&&o.v>.05&&o.v<24&&!e[o.axe])e[o.axe]={s:o.s,d:0};
 return defauts(situer(k,e,niv[k].Z),niv).length*1e6>best.d?best.e:e}

function calculer(){
 if(!x)return;
 const f=etat.forme||EXEMPLE;resolu=D.resoudre(f);if(!ordre().includes(etat.niv))etat.niv=0;
 if(!resolu.erreurs.length){
  const c=D.contour(resolu),n=c.noms.length,rang=c.noms.reduce((o,l,i)=>(o[l]=i,o),{}),K=ordre(),S=[mem.c,n*2],G=[mem.g,n],O=[mem.o,20];
  F(mem.c,n*2).set(c.pts);const o=reglages(),auto=planchers().length?meilleurSens(n*2,o):0;[0,1,2].forEach(k=>o[11+k]=etat.niveaux[k].sens??auto);F(mem.o,20).set(o);
  if(etat.forme&&etat.pig&&etat.pig.length===n)U(mem.g,n).set(c.noms.map(l=>etat.pig[l]));else x.c_proposer_pignons(...S,...G);
  // Les pignons réellement retenus par le module.
  x.c_murs(...S,...G,...O,0,mem.t,n*3);const pignons=Uint32Array.from({length:n},(_,i)=>F(mem.t,n*3)[i*3+2]);U(mem.g,n).set(pignons);
  x.c_pignons_possibles(...S,...G,mem.t,n);const possibles=U(mem.t,n).slice(),niv={};
  for(const k of K)niv[k]=lever(k,c,rang);
  for(const k of K){const e=etat.niveaux[k].esc,h=dessus(k);if(etat.forme&&e&&h!=null){niv[k].esc=situer(k,e,niv[k].Z);niv[h].venu=niv[k].esc}}
  for(const k of K)if(niv[k].esc)niv[k].esc.defauts=defauts(niv[k].esc,niv);
  const bt=Float32Array.from(K.flatMap(k=>niv[k].bt)),ct=Float32Array.from(K.flatMap(k=>niv[k].ct)),et=Float32Array.from(K.flatMap(k=>niv[k].esc?nombresEsc(k,niv[k].esc.src,niv[k].esc.x,niv[k].esc.y):[]));
  F(mem.b,bt.length).set(bt);F(mem.k,ct.length).set(ct);F(mem.s,et.length).set(et);
  const batir=()=>x.c_batir(...S,...G,mem.b,bt.length,mem.k,ct.length,mem.s,et.length,...O,mem.p,CP,mem.i,90);
  let np=batir();if(np>CP){x.blood_free(mem.p,mem.tp*CP);CP=np+2000;mem.p=reserver(mem.tp*CP);np=batir()}
  pieces=np;const infos=F(mem.i,90).slice();
  const nt=x.c_toiture(...S,...G,...O,mem.a,300,mem.t,5),toit=[...F(mem.t,5)],lignes=[];
  for(let i=0;i<nt;i++){const v=F(mem.a+i*mem.ta,6),s=U(mem.a+i*mem.ta+24,1)[0];lignes.push([v[0],v[1],v[3],v[4],s])}
  x.c_enveloppe(...S,...G,mem.b,bt.length,...O,mem.t,15);const enveloppe=[...F(mem.t,15)];
  for(const k of K){niv[k].sens=o[11+k]??0;if(!sorteDe(k))continue;x.c_poutrelles(...S,mem.k,ct.length,mem.s,et.length,...O,k,mem.q,90000,mem.t,3);const[a,b,h]=U(mem.t,3),v=F(mem.q,(a+b)*3+h*4),t=Array.from({length:a+b},(_,i)=>[v[i*3],v[i*3+1],v[i*3+2]]);
   niv[k].poutrelles=t.slice(0,a);niv[k].appuis=t.slice(a);niv[k].chevetres=Array.from({length:h},(_,i)=>{const j=(a+b)*3+i*4;return{x0:v[j],y0:v[j+1],x1:v[j+2],y1:v[j+3]}})}
  bati={cle:++cleBati,contour:Float32Array.from(c.pts),noms:c.noms,n,rang,pignons,possibles,bt,ct,et,o,infos,niv,ordre:K,toit,lignes,enveloppe,bords:D.decaler([...c.noms.keys()].map(i=>[c.pts[i*2],c.pts[i*2+1]]),[...pignons].map(g=>-(g?(o[8]<4?0:o[8]):o[7]))),aire:Math.abs(resolu.aire)/144,
   // Ce qui suit est celui du niveau affiché.
   get ici(){return this.niv[etat.niv]||this.niv[0]},get Z(){return this.ici.Z},get baies(){return this.ici.baies},get portes(){return this.ici.portes},get plages(){return this.ici.plages},get tous(){return this.ici.tous},get L(){return this.ici.L},get sens(){return this.ici.sens},get poutrelles(){return this.ici.poutrelles},get appuis(){return this.ici.appuis}};
  sale=true;montrer();
 }
 const a=!!etat.forme;$('b-cotes').hidden=$('s-murs').hidden=$('s-quantites').hidden=!a;
 if(a&&bati){etat.mur=borne(etat.mur,0,bati.tous.length-1);cotes();fiche();quantites()}
 escalier_();dessiner();statut();
}
const mode=()=>!etat.forme?'contour':etat.vue==='poutrelles'&&!sorteDe(etat.niv)||etat.vue==='escalier'&&dessus(etat.niv)==null?'contour':etat.vue;
function statut(){
 $('fil').style.width=(etat.o==='maison'?etat.av:etat.forme&&resolu?resolu.etat.filter(e=>e!=='est').length/resolu.etat.length*100:0)+'%';
 const p=x&&bati?x.c_posees(mem.p,pieces,etat.av/100):0;
 if(etat.o==='maison'){$('posees').textContent=bati?`${nf(p)} pièces sur ${nf(x.c_total(mem.p,pieces))}`:'';return}
 $('posees').textContent='';const s=$('stat');s.className='';
 if(!x){return}
 const m=mode();
 if(!etat.forme)s.textContent=ouvert?'Continuez le contour, ou fermez la forme.':'Exemple en 3D : une maison de 32 × 24 pi.';
 else if(resolu.erreurs.length){s.className='faux';const e=resolu.erreurs[0];s.textContent=e.type==='fermeture'?`Le contour ne ferme pas : écart de ${D.pieds(Math.abs(e.sp-e.sm))}.`:phrase(e)}
 else if(m==='cloisons')s.textContent=bati.Z.length?'Tracez un autre mur, ou touchez un numéro.':'Tracez un mur intérieur, d’un bord à l’autre.';
 else if(m==='poutrelles')s.textContent=`${nf(bati.poutrelles.length)} poutrelles, la plus longue de ${D.pieds(Math.max(0,...bati.poutrelles.map(p=>p[2]-p[1])))}.`;
 else if(m==='escalier'){const E=bati.ici.esc;s.textContent=E?'Faites glisser l’escalier. Près d’un mur, il s’y colle.':'Pas encore d’escalier à ce niveau.'}
 else s.textContent=resume()+'.';
}

// ── Plan ──
let traits=[],ouvert=null,actif=null,ancien=null,G=null,appui=null;
// Loupes du plan et de la vue 3D. `k` grossit ; `x` et `y` déplacent, en pixels sur le plan, en fraction de l'image en 3D.
const loupes={plan:{k:1,x:0,y:0},vue:{k:1,x:0,y:0}},GROS={plan:10,vue:8};
// Un signe double ne commence jamais une ligne.
const insecable=t=>t.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
// Une mesure ne se coupe pas en bout de ligne : 92 5/8 po, 4 × 8.
const mesure_=t=>t.replace(/(\d) (?=\d+\/\d)/g,'$1\u00a0').replace(/(\d) (?=(pi|po|m³)(?![a-zé]))/g,'$1\u00a0').replace(/(\d) × (?=\d)/g,'$1\u00a0×\u00a0');
const el=(n,a,t)=>{const e=document.createElementNS(NOIR,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e};
const chemin=(P,ferme)=>P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')+(ferme?'Z':'');
function dessiner(){
 const w=svg.clientWidth||360,h=svg.clientHeight||340,m=mode();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.replaceChildren();
 svg.dataset.geste=etat.forme&&m!=='cloisons'?'lire':'tracer';svg.dataset.mode=m;svg.toggleAttribute('data-loupe',loupes.plan.k>1);$('z-plan').hidden=!etat.forme;$('z-plan').lastElementChild.hidden=loupes.plan.k===1;
 $('invite').hidden=!!etat.forme||traits.length>0;
 const out=$('outils');
 if(etat.forme&&!resolu)return;
 const t=sorteDe(etat.niv),monte=etat.forme&&dessus(etat.niv)!=null,cle=etat.forme?'f'+m+(t?1:0)+(monte?1:0)+(monte&&ici().esc?1:0):traits.length?(actif!=null?'d':'o'):ancien?'a':'v';
 if(out.dataset.k!==cle){out.dataset.k=cle;const M=Object.keys(MODELES).map(n=>`<button class="bouton" data-a="modele" data-n="${n}">${n}</button>`).join('');
  out.innerHTML=etat.forme?`<div class="choix" role="group" aria-label="Ce que montre le plan">${[['contour','Contour'],['cloisons','Murs intérieurs'],...(t?[['poutrelles','Poutrelles']]:[]),...(monte?[['escalier','Escalier']]:[])].map(([v,t])=>`<button data-vue="${v}" aria-pressed="${v===m}">${t}</button>`).join('')}</div>`
   :{o:'<button class="bouton" data-a="annuler">Annuler le trait</button><button class="bouton plein" data-a="fermer">Fermer la forme</button>',d:'',v:M,a:M+'<button class="bouton" data-a="retour">Reprendre l’ancien plan</button>'}[cle]}
 const doigt=(e,o)=>svg.append(el('path',{class:'doigt',d:traits.map(t=>chemin(t)).join(''),'stroke-width':e,opacity:o}));
 if(!etat.forme){
  if(traits.length){const g=ouvert&&actif==null;doigt(g?2:5,g?.35:1);
   if(g){svg.append(el('path',{class:'mur',d:chemin(ouvert),'stroke-width':6}));
    ouvert.slice(0,-1).forEach((p,i)=>{const q=ouvert[i+1];pastille(svg,(p[0]+q[0])/2,(p[1]+q[1])/2,D.lettre(i))})}}
  return}
 const r=resolu,n=r.pts.length,vise=i=>cible?.cote===i,textes=r.L.map((v,i)=>m==='escalier'?'':vise(i)&&k.touche?D.plan(saisie()):(r.etat[i]==='est'?'≈ ':'')+D.plan(v));
 const bas=document.body.dataset.clavier!=null?0:out.offsetHeight+16;G=D.mettre(r,textes,w,h,{mb:bas?bas+(m==='escalier'?44:32):46,bas,mt:plusieurs()&&bas?58:46,obstacles:bas?[[w-140,0,w,50],...(plusieurs()?[[0,0,$('n-plan').offsetWidth+12,50]]:[])]:[],loupe:loupes.plan});const{X,Y,E,ep}=G,d=chemin(E,true),seg=i=>[E[i],E[(i+1)%n]],pt=p=>[X(p[0]),Y(p[1])];
 const faux=r.erreurs.length>0,cl=el('clipPath',{id:'dedans'});cl.append(el('path',{d}));svg.append(cl,el('path',{class:'sol',d}));
 if(!faux&&bati){
  if(m==='poutrelles'){const V=(a,p)=>bati.sens?[X(p),Y(a)]:[X(a),Y(p)];
   for(const[p,a,b]of bati.poutrelles){const u=V(a,p),v=V(b,p);svg.append(el('line',{class:'poutrelle',x1:u[0],y1:u[1],x2:v[0],y2:v[1]}))}
   for(const h of bati.ici.chevetres)svg.append(el('rect',{class:'chevetre',x:X(h.x0),y:Y(h.y1),width:(h.x1-h.x0)*G.z,height:(h.y1-h.y0)*G.z}));
   for(const l of lignesAppui()){const u=V(l[0],l[1]-bati.o[5]/2),v=V(l[0],l[2]+bati.o[5]/2);svg.append(el('line',{class:'appui',x1:u[0],y1:u[1],x2:v[0],y2:v[1]}))}}
  else if(m==='contour'&&dessus(etat.niv)==null){svg.append(el('path',{class:'corniche',d:chemin(bati.bords.map(p=>[X(p[0]),Y(p[1])]),true)}));for(const [x0,y0,x1,y1,s] of bati.lignes)svg.append(el('line',{class:'toit',x1:X(x0),y1:Y(y0),x2:X(x1),y2:Y(y1),'stroke-dasharray':s===2?'2 4':'7 4'}))}}
 svg.append(el('path',{class:faux?'mur faux':'mur',d,'stroke-width':ep*2,'clip-path':'url(#dedans)'}));
 // Le mur choisi, en orange.
 if(etat.mur<n&&m!=='poutrelles'&&m!=='escalier'){const[p,q]=seg(etat.mur),o=G.dehors(etat.mur),t=ep/2;svg.append(el('line',{class:'choisi',x1:p[0]-o[0]*t,y1:p[1]+o[1]*t,x2:q[0]-o[0]*t,y2:q[1]+o[1]*t,'stroke-width':ep}))}
 // Escaliers : celui qui arrive du dessous, par sa trémie, puis celui qui monte.
 if(!faux&&bati){if(bati.ici.venu)tracerEsc(bati.ici.venu,X,Y,'vide');if(bati.ici.esc&&m!=='poutrelles')tracerEsc(bati.ici.esc,X,Y,m==='escalier'?'actif':'monte')}
 // Murs intérieurs.
 if(!faux&&bati)for(const z of bati.Z){if(!z.ok)continue;const q=z.coins,a=pt([(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2]),b=pt([(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2]),L={x1:a[0],y1:a[1],x2:b[0],y2:b[1]};
  svg.append(el('line',{class:etat.mur===n+z.k&&m!=='poutrelles'&&m!=='escalier'?'choisi':z.porteur?'cloison porteur':'cloison',...L,'stroke-width':Math.max(z.e*G.z,z.porteur?4.5:3)}));svg.append(el('line',{class:'prise',...L,'data-cl':z.k}))}
 // Ouvertures : une trouée dans le mur, avec un vitrage pour les fenêtres.
 if(!faux&&bati)for(const b of[...bati.baies,...bati.portes]){if(b.hors)continue;const q=trouee(b,b.c!=null?0:ep/G.z),a=pt([(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2]),e=pt([(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2]),L={x1:a[0],y1:a[1],x2:e[0],y2:e[1]};
  svg.append(el('line',{class:'trou',...L,'stroke-width':(b.c!=null?Math.max(bati.Z[b.c].e*G.z,4.5):ep)+1.5}));if(b.bas>0)svg.append(el('line',{class:'vitre',...L,'stroke-width':2}))}
 if(m!=='cloisons'&&m!=='escalier')for(let i=0;i<n;i++){const[p,q]=seg(i);svg.append(el('line',{class:'prise',x1:p[0],y1:p[1],x2:q[0],y2:q[1],'data-mur':i}))}
 G.places.forEach((m,i)=>{const g=el('g',{'data-mur':i,style:'cursor:pointer'});pastille(g,m.gx,m.gy,m.nom,vise(i),G.R);
  if(m.texte)g.append(el('text',{class:vise(i)&&k.touche?'sai':r.etat[i],x:m.tx,y:m.ty,'text-anchor':m.col?'middle':'start'},m.texte));svg.append(g)});
 if(!faux&&bati&&m==='escalier'&&bati.ici.esc)jaugesEsc(bati.ici.esc,X,Y,w,h-bas);
 if(!faux&&bati&&m!=='poutrelles'&&m!=='escalier'){
  // Distances libres du mur choisi. Quand leurs étiquettes se toucheraient, elles s'écartent le long du mur.
  const z=bati.Z[etat.mur-n],J=z?.ok&&m==='cloisons'?z.dist.filter(o=>o.nom&&o.v>=1).map(o=>{const a=[z.P[0]+z.m[0]*o.s*z.e/2,z.P[1]+z.m[1]*o.s*z.e/2],p=pt(a),q=pt([a[0]+z.m[0]*o.s*o.v,a[1]+z.m[1]*o.s*o.v]),vu=cible?.cl===z.k&&cible.s===o.s,t=D.plan(vu&&k.touche?saisie():o.v),l=t.length*7.7+12;return{o,p,q,vu,t,l,x:borne((p[0]+q[0])/2,l/2+3,w-l/2-3),y:(p[1]+q[1])/2}}):[];
  if(J.length===2&&Math.abs(J[0].x-J[1].x)<(J[0].l+J[1].l)/2+4&&Math.abs(J[0].y-J[1].y)<30)J.forEach((j,i)=>{const c=i?1:-1;if(Math.abs(z.u[0])>.5)j.x+=c*(j.l/2+3);else j.y+=c*15});
  for(const{o,p,q,vu,t,l,x,y}of J){const g=el('g',{'data-cl':z.k,'data-s':o.s,style:'cursor:pointer'});
   g.append(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}),el('rect',{class:vu?'cote vise':'cote',x:x-l/2,y:y-13,width:l,height:26,rx:5}),el('text',{x,y:y+6,'text-anchor':'middle'},t));svg.append(g)}
  for(const z of bati.Z)if(z.ok){const g=el('g',{class:'numero','data-cl':z.k,style:'cursor:pointer'}),c=placeNumero(z),p=pt(c);g.append(el('rect',{x:p[0]-11,y:p[1]-11,width:22,height:22}),el('text',{x:p[0],y:p[1]+4.8,'text-anchor':'middle'},z.k+1));svg.append(g)}}
 if(traits.length)doigt(4,1);
}
// Un escalier vu de dessus : ses volées, ses marches et sa flèche. `vide` n'en montre que la trémie, vue de l'étage.
function tracerEsc(E,X,Y,quoi){
 const g=el('g',{class:'escalier '+quoi,...(quoi==='actif'?{'data-esc':1}:quoi==='monte'?{'data-monte':1}:{})}),R=(b,c)=>g.append(el('rect',{class:c,x:X(b.x0),y:Y(b.y1),width:(b.x1-b.x0)*G.z,height:(b.y1-b.y0)*G.z})),P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t].map((q,i)=>i?Y(q):X(q));
 if(quoi!=='vide'){for(const b of E.corps)R(b,'corps');for(const v of E.volees)for(let i=0;i<v.n;i++){const a=P(v,i*E.giron,0),b=P(v,i*E.giron,E.large);g.append(el('line',{class:'marche',x1:a[0],y1:a[1],x2:b[0],y2:b[1]}))}
  // La flèche suit le milieu des volées et du palier, du bas vers le haut.
  const m=E.large/2,L=[P(E.volees[0],2,m)];if(E.palier){const[a,b]=E.volees,f=(a.n-1)*E.giron+.75;L.push(P(a,f+m,m));if(b.u[0]*a.u[0]+b.u[1]*a.u[1]<-.5)L.push([P(a,f+m,m),P(b,-m,m)].reduce((p,q)=>b.u[0]?[p[0],q[1]]:[q[0],p[1]]))}
  const f=E.volees[E.volees.length-1];L.push(P(f,(f.n-1)*E.giron,m));g.append(el('path',{class:'sens',d:chemin(L)}));const[a,b]=L.slice(-2),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l];g.append(el('path',{class:'pointe',d:chemin([[b[0],b[1]],[b[0]-u[0]*9-u[1]*5,b[1]-u[1]*9+u[0]*5],[b[0]-u[0]*9+u[1]*5,b[1]-u[1]*9-u[0]*5]],true)}),el('circle',{class:'pointe',cx:L[0][0],cy:L[0][1],r:3}))}
 if(quoi!=='monte')for(const t of E.trous){R(t,'tremie');if(quoi==='vide')g.append(el('path',{class:'croix',d:`M${X(t.x0)} ${Y(t.y0)}L${X(t.x1)} ${Y(t.y1)}M${X(t.x0)} ${Y(t.y1)}L${X(t.x1)} ${Y(t.y0)}`}))}
 svg.append(g)}
// Les quatre distances libres autour de l'escalier. Chacune se touche pour entrer une valeur. Leurs étiquettes évitent
// l'escalier, les lettres, les boutons et leurs voisines.
function jaugesEsc(E,X,Y,w,h){
 const b=E.emprise,B=[X(b.x0),Y(b.y1),X(b.x1),Y(b.y0)],R=G.R+2,pris=[[...B,.6],...G.places.map(m=>[m.gx-R,m.gy-R,m.gx+R,m.gy+R,1]),[w-140,0,w,52,1],[0,0,$('n-plan').offsetWidth+12,52,1]],J=[];
 const commun=(p,q)=>Math.max(0,Math.min(p[2],q[2])-Math.max(p[0],q[0]))*Math.max(0,Math.min(p[3],q[3])-Math.max(p[1],q[1]));
 for(const o of E.dist){if(!o.nom||o.v<.75)continue;const x=o.axe==='x',a=x?[o.s>0?b.x1:b.x0,E.c[1]]:[E.c[0],o.s>0?b.y1:b.y0],p=[X(a[0]),Y(a[1])],q=x?[X(a[0]+o.s*o.v),p[1]]:[p[0],Y(a[1]+o.s*o.v)],vu=cible?.esc&&cible.axe===o.axe&&cible.s===o.s,t=D.plan(vu&&k.touche?saisie():o.v),l=t.length*7.7+12;
  J.push({o,x,p,q,vu,t,l,serre:Math.abs(x?q[0]-p[0]:q[1]-p[1])-(x?l:26)})}
 // Les plus à l'étroit d'abord.
 for(const j of J.sort((m,n)=>m.serre-n.serre)){const{x,p,q,l,o}=j,m=[(p[0]+q[0])/2,(p[1]+q[1])/2],L=[];
  for(const d of[0,-1,1,-2,2])for(const f of[0,.25,.5,.85]){const u=x?m[0]+(q[0]-m[0])*f*2*(d?1:0):m[0]+d*(l/2+9),v=x?m[1]+d*30:m[1]+(q[1]-m[1])*f*2;const c=[borne(u,l/2+3,w-l/2-3),borne(v,16,h-14)],K=[c[0]-l/2,c[1]-13,c[0]+l/2,c[1]+13];L.push({c,K,n:Math.abs(d)*90+f*60+pris.reduce((s,z)=>s+commun(K,z)*z[4],0)})}
  const g=L.reduce((m,n)=>n.n<m.n?n:m);j.c=g.c;pris.push([...g.K,1.5])}
 for(const{o,p,q,vu,t,l,c}of J){const g=el('g',{'data-ejauge':o.axe,'data-s':o.s,style:'cursor:pointer'});g.append(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}),el('rect',{class:vu?'cote vise':'cote',x:c[0]-l/2,y:c[1]-13,width:l,height:26,rx:5}),el('text',{x:c[0],y:c[1]+6,'text-anchor':'middle'},t));svg.append(g)}}
// Le numéro d'un mur intérieur se place au quart de sa longueur, pour laisser le milieu aux cotes.
const placeNumero=z=>[z.x0+(z.x1-z.x0)*.22,z.y0+(z.y1-z.y0)*.22];
// Appuis des poutrelles, réunis en lignes : place le long des poutrelles, premier et dernier rang.
function lignesAppui(N=bati.ici){const r=[];for(const[p,a]of N.appuis){const l=r.find(l=>Math.abs(l[0]-a)<.5&&p-l[2]<bati.o[5]+.5);if(l)l[2]=p;else r.push([a,p,p])}return r}
// Direction et départ du i-ième mur du module, puis l'emprise d'une ouverture : quatre coins.
const axe=(i,N=bati.ici)=>{if(i>=bati.n){const z=N.Z.find(z=>z.i===i),q=z.coins;return[...z.u,...q[0]]}const c=bati.contour,m=bati.n,j=(i+1)%m,l=Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1]);return[(c[j*2]-c[i*2])/l,(c[j*2+1]-c[i*2+1])/l,c[i*2],c[i*2+1]]};
const trouee=(b,e,N=bati.ici)=>{const[ux,uy,x0,y0]=axe(b.i,N),t=b.c!=null?N.Z[b.c].e:e,p=(s,d)=>[x0+ux*s-uy*d,y0+uy*s+ux*d];return[p(b.a,-.2),p(b.a+b.l,-.2),p(b.a+b.l,t+.2),p(b.a,t+.2)]};
function pastille(g,cx,cy,l,vise,R=15){const p=el('g',{class:vise?'lettre vise':'lettre'});p.append(el('rect',{x:cx-R,y:cy-R,width:2*R,height:2*R}),el('text',{x:cx,y:cy+R*.42,'text-anchor':'middle',style:`font-size:${R*1.2}px`},l));g.append(p)}
const point=e=>{const b=svg.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},trace=()=>svg.dataset.geste==='tracer';
svg.addEventListener('pointerdown',e=>{if(pince.plan||!trace()||e.button||etat.forme&&resolu.erreurs.length)return;e.preventDefault();svg.setPointerCapture(e.pointerId);actif=e.pointerId;appui={p:point(e),c:e.target.closest('[data-cl],[data-mur]')?.dataset};if(etat.forme)traits=[];traits.push([point(e)]);ouvert=null;dessiner()});
svg.addEventListener('pointermove',e=>{if(e.pointerId!==actif)return;const t=traits[traits.length-1];for(const c of(e.getCoalescedEvents?.()||[]).concat(e))t.push(point(c));demande||=requestAnimationFrame(()=>{demande=0;dessiner()})});
let demande=0;
const lacher=e=>{if(e.pointerId!==actif)return;actif=null;
 if(!etat.forme){if(traits[traits.length-1].length<4)traits.pop();essayer(false);return}
 const t=traits.pop()||[],q=t[t.length-1]||appui.p;traits=[];
 // Un simple toucher choisit ; un trait dessine un mur intérieur.
 if(t.every(p=>Math.hypot(p[0]-appui.p[0],p[1]-appui.p[1])<9)){dessiner();const c=appui.c;if(e.type==='pointerup'&&c)toucher(c);return}
 const V=p=>[(p[0]-G.X(0))/G.z,(G.Y(0)-p[1])/G.z],neufs=D.tracerCloisons(resolu,bati.Z.filter(z=>z.ok),t.map(V),22/G.z,epDe(etat.niv));
 if(neufs.length){fermerClavier();const l=[...(ici().cloisons||[]),...neufs];poser(etat.niv,{cloisons:l});etat.mur=bati.n+l.length-1;calculer();memoriser()}
 else{dessiner();$('stat').textContent='Aucun mur reconnu : tracez-le d’un bord à l’autre, à l’intérieur du contour.'}};
svg.addEventListener('pointerup',lacher);svg.addEventListener('pointercancel',lacher);
// L'escalier se glisse du doigt. Il s'arrête aux murs et, à moins de 14 points d'une face, il s'y colle. La maison n'est recalculée qu'au lâcher.
let traine=null;
svg.addEventListener('pointerdown',e=>{if(mode()!=='escalier'||!bati?.ici.esc||e.button||pince.plan||resolu.erreurs.length||!e.target.closest('[data-esc]'))return;e.preventDefault();svg.setPointerCapture(e.pointerId);const E=bati.ici.esc,b=E.emprise;traine={id:e.pointerId,p:point(e),c:E.c.slice(),t:[b.x1-b.x0,b.y1-b.y0],e:E.src,bouge:false}});
svg.addEventListener('pointermove',e=>{if(!traine||e.pointerId!==traine.id)return;const p=point(e),d=[p[0]-traine.p[0],p[1]-traine.p[1]];if(!traine.bouge&&Math.hypot(...d)<6)return;traine.bouge=true;
 const N=bati.ici,ep=epDe(etat.niv),M=[0,1].map(k=>Math.max(...resolu.pts.map(q=>q[k]),1)),c=[traine.c[0]+d[0]/G.z,traine.c[1]-d[1]/G.z].map((v,k)=>{const l=traine.t[k]/2+ep;return M[k]>2*l?borne(v,l,M[k]-l):M[k]/2}),f={...traine.e,p:[c[0]/M[0],c[1]/M[1]],x:null,y:null};
 // Le collage d'un axe peut changer le mur qui fait face à l'autre : on ne colle que si l'escalier arrive là où on le voyait.
 const libre=situer(etat.niv,f,N.Z);let ou=libre.c;for(const o of[...libre.dist].sort((a,b)=>a.v-b.v))if(o.nom&&!f[o.axe]&&o.v*G.z<14){const i=o.axe==='x'?0:1,q=situer(etat.niv,{...f,[o.axe]:{s:o.s,d:0}},N.Z).c;if(Math.abs((q[i]-ou[i])*o.s-o.v)<1&&Math.abs(q[1-i]-ou[1-i])<1){f[o.axe]={s:o.s,d:0};ou=q}}
 // Une place hors des murs est refusée, sauf si l'escalier y était déjà.
 const E=situer(etat.niv,f,N.Z),tient=E.corps.every(b=>D.contenu(resolu,ep,b));if(!tient&&traine.f&&traine.tient)return;
 traine.tient=tient;traine.f=f;N.esc=E;E.defauts=defauts(E,bati.niv);demande||=requestAnimationFrame(()=>{demande=0;dessiner();escalier_()})});
const lacherEsc=e=>{if(!traine||e.pointerId!==traine.id)return;const t=traine;traine=null;if(t.bouge){muet=performance.now();poser(etat.niv,{esc:t.f});calculer();memoriser()}};
svg.addEventListener('pointerup',lacherEsc);svg.addEventListener('pointercancel',lacherEsc);
// Un téléphone ne tient pas compte du `touch-action` d'un élément placé dans un dessin, et le dessin se refait pendant qu'on glisse :
// c'est donc l'élément touché au départ, même retiré de la page, qui dit au navigateur de ne pas faire défiler.
function retenir(s,pour){s.addEventListener('touchstart',e=>{if(e.touches.length>1)return;const c=e.target,{clientX:X,clientY:Y}=e.touches[0],m=v=>{const q=v.touches[0];if(v.cancelable&&pour(q.clientX-X,q.clientY-Y))v.preventDefault()},fin=()=>{c.removeEventListener('touchmove',m);c.removeEventListener('touchend',fin);c.removeEventListener('touchcancel',fin)};
 c.addEventListener('touchmove',m,{passive:false});c.addEventListener('touchend',fin);c.addEventListener('touchcancel',fin)},{passive:false})}
retenir(svg,()=>trace()||!!traine);

// ── Zoom : pincer, boutons, molette avec Ctrl, double toucher ──
const pince={plan:null,vue:null},vues={plan:svg,vue:scene},doigts={plan:new Map(),vue:new Map()};
// Garde le dessin dans le cadre.
function borner(n){const l=loupes[n],b=vues[n].getBoundingClientRect();l.k=borne(l.k,1,GROS[n]);if(l.k<1.02){l.k=1;l.x=l.y=0;return}
 const mx=n==='plan'?b.width/2*(l.k-1)+40:1-1/l.k,my=n==='plan'?b.height/2*(l.k-1)+40:1-1/l.k;l.x=borne(l.x,-mx,mx);l.y=borne(l.y,-my,my)}
const rendre=n=>{if(n==='plan')dessiner();else{arreter();$('z-vue').lastElementChild.hidden=loupes.vue.k===1;sale=true}};
// Amène en `q` (pixels du cadre) le point qui se trouvait en `p` quand la loupe valait `a`, avec le grossissement `k`.
function viser_loupe(n,a,k,p,q){const l=loupes[n],b=vues[n].getBoundingClientRect(),w=b.width,h=b.height;k=borne(k,1,GROS[n]);l.k=k;
 if(n==='plan'){l.x=q[0]-w/2-(p[0]-w/2-a.x)*k/a.k;l.y=q[1]-h/2-(p[1]-h/2-a.y)*k/a.k}
 else{const u=t=>[t[0]/w*2-1,1-t[1]/h*2],P=u(p),Q=u(q);l.x=a.x+P[0]/a.k-Q[0]/k;l.y=a.y+P[1]/a.k-Q[1]/k}
 borner(n);rendre(n)}
const zoomer=(n,f,p)=>{const b=vues[n].getBoundingClientRect();p||=[b.width/2,b.height/2];viser_loupe(n,{...loupes[n]},loupes[n].k*f,p,p)};
const cadrer=n=>{loupes[n]={k:1,x:0,y:0};rendre(n)};
let glisse=null,muet=0;
for(const n of['plan','vue']){
 const v=vues[n],D_=doigts[n],lieu=e=>{const b=v.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},etatPince=()=>{const[a,b]=[...D_.values()];return{m:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))}};
 v.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.pointerType==='mouse'&&e.button)return;D_.set(e.pointerId,lieu(e));
  if(D_.size===2&&(n==='vue'||etat.forme)){traine=null;if(n==='plan'){if(etat.forme)traits=[];actif=appui=null}else prise=null;glisse=null;arreter();pince[n]={...etatPince(),a:{...loupes[n]}};muet=performance.now()}
  else if(D_.size===1&&n==='plan'&&!trace()&&loupes.plan.k>1&&!(mode()==='escalier'&&e.target.closest('[data-esc]')))glisse={p:lieu(e),a:{...loupes.plan},bouge:false}},true);
 v.addEventListener('pointermove',e=>{if(!D_.has(e.pointerId))return;D_.set(e.pointerId,lieu(e));
  if(pince[n]&&D_.size>=2){const p=pince[n],q=etatPince();viser_loupe(n,p.a,p.a.k*q.d/p.d,p.m,q.m);muet=performance.now();e.stopImmediatePropagation()}
  else if(pince[n])e.stopImmediatePropagation();
  else if(glisse){const q=lieu(e);if(glisse.bouge||Math.hypot(q[0]-glisse.p[0],q[1]-glisse.p[1])>7){glisse.bouge=true;muet=performance.now();viser_loupe('plan',glisse.a,glisse.a.k,glisse.p,q)}}},true);
 for(const f of['pointerup','pointercancel'])v.addEventListener(f,e=>{D_.delete(e.pointerId);glisse=null;if(pince[n]){muet=performance.now();e.stopImmediatePropagation();if(!D_.size)pince[n]=null}},true);
 v.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 v.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey||n==='plan'&&!etat.forme)return;e.preventDefault();zoomer(n,Math.exp(-borne(e.deltaY,-60,60)*.011),lieu(e))},{passive:false});
 v.addEventListener('dblclick',e=>{if(e.target.closest('button,[data-mur],[data-cl],[data-esc],[data-ejauge]')||n==='plan'&&(!etat.forme||trace()))return;loupes[n].k>1?cadrer(n):zoomer(n,2.5,lieu(e))});
 $('z-'+n).onclick=e=>{const b=e.target.closest('button');if(b)b.dataset.z==='0'?cadrer(n):zoomer(n,b.dataset.z==='+'?1.5:1/1.5)};
}
// Ce qu'on touche sur le plan : une lettre ouvre sa cote, un numéro choisit le mur intérieur, une distance s'édite.
function toucher(d){
 if(d.ejauge)return clavier({esc:1,axe:d.ejauge,s:+d.s});
 if(d.monte){etat.vue='escalier';fermerClavier();escalier_();dessiner();statut();memoriser();return}
 if(d.s!=null)return clavier({cl:+d.cl,champ:'d',s:+d.s});
 if(d.cl!=null){etat.mur=bati.n+ +d.cl;if(mode()!=='cloisons')etat.vue='cloisons';fiche();dessiner();statut();memoriser();return}
 if(d.mur!=null)clavier({cote:+d.mur});
}
function essayer(forcer){
 if(!traits.length){ouvert=null;dessiner();statut();return}
 const r=D.redresser(traits.flat(),forcer);
 if(r.ferme){const i=D.avale(traits.flat(),r.pts);adopter(D.forme(r.pts));if(i>=0)annoncer(`Le mur ${D.lettre(i)} semblait avoir un petit décroché : il a été redressé. Pour l’ajouter, allez à « Forme du mur », dans la fiche du mur ${D.lettre(i)}.`,'Y aller',()=>{fermerClavier();etat.mur=i;fiche();dessiner();$('s-murs').scrollIntoView({behavior:'smooth'})})}else{ouvert=r.pts.length>1?r.pts:null;if(!ouvert)traits=[];dessiner();statut();
  if(forcer)$('stat').textContent='La forme n’est pas reconnue : il faut au moins trois murs qui ne se croisent pas.'}
}
const vider=()=>etat.niveaux=etat.niveaux.map(q=>({...niveauVide(),H:q.H}));
function adopter(f){etat.forme=f;etat.pig=null;vider();etat.niv=0;etat.vue='contour';etat.mur=0;traits=[];ouvert=null;calculer();memoriser();clavier({cote:0})}
const MODELES={Rectangle:[[0,3],[4,3],[4,0],[0,0]],L:[[0,4],[4,4],[4,2],[2,2],[2,0],[0,0]],T:[[1,4],[3,4],[3,2],[4,2],[4,0],[0,0],[0,2],[1,2]],U:[[0,3],[5,3],[5,0],[3.4,0],[3.4,1.6],[1.6,1.6],[1.6,0],[0,0]],Baie:[[0,2.8],[1.6,2.8],[1.95,3.15],[2.95,3.15],[3.3,2.8],[4.9,2.8],[4.9,0],[0,0]]};
const DESSIN=['forme','pig','niveaux'];
function redessiner(){fermerClavier();ancien=JSON.stringify(DESSIN.map(c=>etat[c]));etat.forme=etat.pig=null;vider();etat.niv=0;etat.vue='contour';calculer();memoriser();scrollTo({top:0})}
$('redessiner').onclick=redessiner;
$('outils').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(b.dataset.vue){etat.vue=b.dataset.vue;fermerClavier();if(etat.vue==='cloisons'&&bati?.Z.length&&etat.mur<bati.n){etat.mur=bati.n;fiche()}if(etat.vue==='escalier'&&!ici().esc&&bati&&!resolu.erreurs.length){poser(etat.niv,{esc:proposerEsc(etat.niv)});calculer()}escalier_();dessiner();statut();memoriser()}
 else if(a==='annuler'){traits.pop();essayer(false)}else if(a==='fermer')essayer(true);
 else if(a==='modele')adopter(D.forme(MODELES[b.dataset.n].map(p=>[p[0]*60,p[1]*60])));
 else if(a==='retour'){JSON.parse(ancien).forEach((v,i)=>etat[DESSIN[i]]=v);ancien=null;traits=[];ouvert=null;calculer();memoriser()}};
svg.addEventListener('click',e=>{if(trace()||performance.now()-muet<350)return;const m=e.target.closest('[data-mur],[data-cl],[data-ejauge],[data-monte]');if(m&&etat.forme)toucher(m.dataset)});

// ── Cotes ──
const phrase=e=>{const L=t=>t.map(D.lettre),r=resolu;
 if(e.type==='fermeture')return`${L(e.plus).join(' + ')} ${e.plus.length>1?'font':'fait'} ${D.pieds(e.sp)}, mais ${L(e.moins).join(' + ')} ${e.moins.length>1?'font':'fait'} ${D.pieds(e.sm)}. Il y a un écart de ${D.pieds(Math.abs(e.sp-e.sm))} : corrigez ou videz une de ces cotes.`;
 if(e.type==='impossible')return`Le mur ${D.lettre(e.cote)} se déduirait à ${D.pieds(e.valeur)}.${e.avec.length?` Vérifiez ${liste(L(e.avec))}.`:''}`;
 if(e.type==='place')return`${L(e.fixes).join(' + ')} ${e.fixes.length>1?'font':'fait'} ${D.pieds(e.sf)}, alors que ${L(e.contre).join(' + ')} ${e.contre.length>1?'font':'fait'} ${D.pieds(e.sc)} : il ne reste pas de place pour ${liste(L(e.libres))}.`;
 if(e.type==='biais'){const v=[[e.dx,'vers la droite','vers la gauche'],[e.dy,'vers le haut','vers le bas']].filter(o=>Math.abs(o[0])>1/32).map(o=>`${D.pieds(Math.abs(o[0]))} ${o[0]>0?o[1]:o[2]}`);return`Le contour ne ferme pas : il manque ${v.join(' et ')}. Corrigez ou videz une cote, ou l’angle d’un mur en biais.`}
 if(e.type==='court')return`Le mur ${D.lettre(e.cote)} doit faire au moins 1 pi.`;
 return`Avec ces cotes, les murs ${D.lettre(e.a)} et ${D.lettre(e.b)} se croisent.`};
// Angle d'un mur avec l'horizontale du plan ; un mur en biais l'affiche et permet de le régler.
const angleDe=i=>D.inclinaison(D.angles(etat.forme||EXEMPLE)[i]),oblique=i=>{const a=angleDe(i);return a>.01&&a<89.99},degres=a=>nf(a,a%1?1:0)+'°';
const estimees=()=>resolu.etat.map((s,i)=>s==='est'?D.lettre(i):'').filter(Boolean);
function cotes(){
 const r=resolu,mots={sai:'saisie',ded:'déduite',est:'estimée d’après le dessin'};
 $('cotes').innerHTML=r.L.map((v,i)=>`<li><button class="${r.etat[i]}" data-i="${i}" aria-current="${cible?.cote===i}"><span class="pastille">${D.lettre(i)}</span><b>${D.pieds(v)}</b><small>${oblique(i)?`biais de ${degres(angleDe(i))}, `:''}${mots[r.etat[i]]}</small></button></li>`).join('');
 const e=$('etat'),est=estimees(),ded=r.etat.map((s,i)=>s==='ded'?D.lettre(i):'').filter(Boolean);e.classList.toggle('faux',r.erreurs.length>0);
 e.textContent=r.erreurs.length?r.erreurs.map(phrase).join(' '):est.length?`${est.length>1?'Restent estimées':'Reste estimée'} d’après le dessin : ${liste(est)}.`:ded.length?`Le contour ferme. ${liste(ded)} ${ded.length>1?'se déduisent':'se déduit'} des autres : pour vérifier, entrez aussi votre mesure.`:'Le contour ferme : vos cotes concordent.';
}
$('cotes').onclick=e=>{const b=e.target.closest('button');if(b)clavier({cote:+b.dataset.i})};

// ── Clavier : pieds, pouces, fraction ──
let cible=null,passes=new Set(),k={pi:'',po:'',fr:0,act:'pi',frais:true,touche:false};
const saisie=()=>(+k.pi||0)*12+(+k.po||0)+k.fr/16;
$('k-fractions').innerHTML=D.FR.map((f,i)=>`<button data-f="${i}">${f}</button>`).join('');
// `c` vise un côté ({cote}), une ouverture ({baie, champ}), une porte intérieure ({cl, porte, champ}) ou la cote d'un mur intérieur
// ({cl, champ}) : `a` distance du coin gauche, `l` largeur ou longueur, `h` hauteur brute, `bas` appui, `d` distance libre du côté `s`.
const MESURES={l:'largeur brute',h:'hauteur brute',bas:'appui, du plancher',a:'distance du coin gauche'};
function viser(c){
 if(c.cote!=null)return{v:resolu.L[c.cote],nom:D.lettre(c.cote)};
 if(c.baie!=null){const b=bati.baies[c.baie];return{v:c.champ==='h'?b.tete-b.bas:b[c.champ],nom:D.lettre(b.m),pouces:c.champ!=='a',titre:`${nomBaie(b)} du mur ${D.lettre(b.m)}, ${MESURES[c.champ]}`}}
 if(c.esc){const o=bati.ici.esc.dist.find(o=>o.axe===c.axe&&o.s===c.s);return{v:Math.max(0,o.v),nom:'E',titre:`Escalier, distance libre jusqu’${/^\d/.test(o.nom)?'au mur ':'à '}${o.nom}`}}
 const z=bati.Z[c.cl],nom=String(c.cl+1);
 if(c.porte!=null){const p=ici().cloisons[c.cl].portes[c.porte];return{v:c.champ==='h'?teteDe(etat.niv,z,{bas:0,haut:p.haut}):p[c.champ],nom,pouces:c.champ!=='a',titre:`Porte du mur ${nom}, ${c.champ==='a'?`distance du bout ${boutGauche(z)}`:MESURES[c.champ]}`}}
 if(c.champ==='l')return{v:z.L,nom,titre:`Mur intérieur ${nom}, longueur`};
 const o=z.dist.find(o=>o.s===c.s);return{v:o.v,nom,titre:`Mur intérieur ${nom}, distance libre jusqu’à ${o.nom}`};
}
// Sur un écran large, le dessin et le clavier ont chacun leur colonne : rien à cacher, rien à faire défiler.
const large=matchMedia('(min-width:960px)');
const boutGauche=z=>z.u[0]>.5?'gauche':'du bas';
function clavier(c,suite){
 if(cible){const avant=JSON.stringify(cible);valider();cible=null;if(avant!==JSON.stringify(c))calculer()}
 if(!suite)passes.clear();
 cible=c;const mur=c.cote!=null,o=viser(c),t=D.decouper(o.v);if(mur||c.champ==='d'||c.esc)loupes.plan={k:1,x:0,y:0};
 k=o.pouces?{pi:'0',po:String(t.pi*12+t.po),fr:t.fr,act:'po',frais:true,touche:false,pouces:true}:{pi:String(t.pi),po:String(t.po),fr:t.fr,act:'pi',frais:true,touche:false};
 if(mur)etat.mur=c.cote;const plan=mur||c.champ==='d'||!!c.esc;
 const etait=document.body.dataset.clavier!=null;$('clavier').hidden=false;$('k-titre').textContent=o.titre||'';$('k-titre').hidden=mur;$('k-angles').hidden=!(mur&&oblique(c.cote));
 if(plan){if(!large.matches){document.body.style.setProperty('--k',$('clavier').offsetHeight+'px');document.body.dataset.clavier=''}onglet('plan')}
 if(!etait&&plan&&!large.matches)scrollTo({top:0});
 $('k-lettre').textContent=o.nom;$('k-lettre').classList.toggle('bleue',c.cl!=null||!!c.esc);$('clavier').setAttribute('aria-label',mur?'Cote du mur '+o.nom:o.titre);
 cotes();fiche();affiche();
}
function affiche(){
 $('k-pi').textContent=k.pi||'0';$('k-po').textContent=k.po||'0';$('k-fr').textContent=k.fr?D.FR[k.fr]:'0/16';
 $('k-valeur').classList.toggle('devine',!k.touche&&cible.cote!=null&&resolu.etat[cible.cote]==='est');
 for(const b of document.querySelectorAll('.case'))b.setAttribute('aria-pressed',b.dataset.c===k.act);
 for(const b of $('k-fractions').children)b.setAttribute('aria-pressed',+b.dataset.f===k.fr);
 $('k-touches').querySelector('.suite').textContent=suivante()!=null?'Suivant':'Terminé';
 if(!$('k-angles').hidden){const a=angleDe(cible.cote);$('k-degres').textContent=degres(a);for(const b of $('k-angles').querySelectorAll('[data-a]'))b.setAttribute('aria-pressed',Math.abs(+b.dataset.a-a)<.01)}
 dessiner();
}
// La prochaine cote encore estimée, une fois celle-ci posée. Une cote passée sans rien saisir reste estimée.
function suivante(){if(cible?.cote==null)return null;const f={...etat.forme,v:etat.forme.v.slice()};if(k.touche&&saisie()>0)f.v[cible.cote]=saisie();const r=D.resoudre(f),n=f.v.length;if(r.erreurs.length)return null;
 for(let i=1;i<n;i++){const j=(cible.cote+i)%n;if(r.etat[j]==='est'&&!passes.has(j))return j}return null}
function chiffre(c){k.touche=true;if(k.act==='fr'){k.act='po';k.frais=true}if(k.frais){k[k.act]='';if(k.act==='pi'){k.po='';k.fr=0}else if(k.pouces||cible.champ==='l'&&+k.pi===0)k.fr=0;k.frais=false}
 if(k[k.act].length<(k.act==='pi'||k.pouces?3:2))k[k.act]=(k[k.act]+c).replace(/^0+(?=\d)/,'');affiche()}
function choisir(a){k.act=a;k.frais=true;affiche()}
function valider(){
 if(!cible||!k.touche)return;const v=saisie(),c=cible;
 if(c.cote!=null){if(v>0)etat.forme.v[c.cote]=v;return}
 if(c.esc){poser(etat.niv,{esc:{...ici().esc,p:partDe(bati.ici.esc.c),[c.axe]:{s:c.s,d:v}}});return}
 if(c.baie!=null){const o=bati.baies[c.baie],q=mesurer(o,c.champ,v);if(q){manuel();poser(etat.niv,{baies:ici().baies.map((b,i)=>i===c.baie?{...b,...q}:b)})}return}
 changer(c.cl,q=>{if(c.porte!=null){if(c.champ==='a'||v>=12)q.portes[c.porte][c.champ==='h'?'haut':c.champ]=v}else if(c.champ==='l'){if(v>=12)q.l=v}else{q.d=v;q.s=c.s}});
}
// Ce que change une mesure d'ouverture, ou rien si elle n'a pas de sens. Une fenêtre garde son linteau quand sa hauteur change,
// et sa hauteur quand son appui bouge ; une porte part toujours du plancher.
function mesurer(o,champ,v){
 if(champ==='a')return{a:v};if(champ==='l')return v>=12?{l:v}:null;const h=o.tete-o.bas;
 if(champ==='bas')return v>=3?{bas:v,haut:v+h}:null;if(v<12)return null;if(!o.bas)return{haut:v};if(etat.niv===SS)return{h:v};
 return o.tete-v>=3?{bas:o.tete-v}:{bas:3,haut:3+v}}
// Modifie une copie du mur intérieur `k` : l'historique des plans garde l'ancien intact.
function changer(k,f){poser(etat.niv,{cloisons:ici().cloisons.map((q,i)=>{if(i!==k)return q;const n=JSON.parse(JSON.stringify(q));f(n);return n})})}
// Un point du plan, en fraction de sa largeur et de sa hauteur.
const partDe=c=>[c[0]/Math.max(...resolu.pts.map(p=>p[0]),1),c[1]/Math.max(...resolu.pts.map(p=>p[1]),1)];
function touche(t){
 if(/^\d$/.test(t))return chiffre(t);
 if(t==='efface'){k.touche=true;if(k.act==='fr')k.fr=0;else{k[k.act]=k.frais?'':k[k.act].slice(0,-1);k.frais=false}return affiche()}
 if(t==='pipo')return choisir(k.act==='pi'?'po':'pi');
 if(t==='vider'){if(cible.cote!=null){etat.forme.v[cible.cote]=null;const c=cible;cible=null;calculer();memoriser();return clavier(c,true)}k.pi=k.po='';k.fr=0;k.touche=true;return affiche()}
 if(t==='suite'){const j=suivante();if(!k.touche&&cible.cote!=null)passes.add(cible.cote);valider();cible=null;calculer();memoriser();
  return j!=null?clavier({cote:j},true):fermerClavier()}
}
function fermerClavier(){if(cible){valider();cible=null;calculer();memoriser()}delete document.body.dataset.clavier;$('clavier').hidden=true;if(etat.forme&&resolu)cotes();dessiner()}
$('k-touches').onclick=e=>{const b=e.target.closest('button');if(b)touche(b.dataset.k||b.textContent)};
$('k-fractions').onclick=e=>{const b=e.target.closest('button');if(b){k.fr=+b.dataset.f;k.touche=true;affiche()}};
for(const b of document.querySelectorAll('.case'))b.onclick=()=>choisir(b.dataset.c);
$('k-fermer').onclick=fermerClavier;
$('k-angles').onclick=e=>{const b=e.target.closest('button');if(!b||cible?.cote==null)return;const i=cible.cote,a=D.angles(etat.forme).slice(),t=b.dataset.a?+b.dataset.a:borne(Math.round(angleDe(i))+ +b.dataset.g,1,89);a[i]=D.incliner(a[i],t);if(k.touche&&saisie()>0)etat.forme.v[i]=saisie();etat.forme={...etat.forme,a};const c=cible;cible=null;calculer();memoriser();clavier(c,true)};
addEventListener('keydown',e=>{if($('clavier').hidden||e.ctrlKey||e.metaKey)return;
 const t=/^\d$/.test(e.key)?e.key:{Backspace:'efface',Enter:'suite',Tab:'pipo',Delete:'vider'}[e.key];if(e.key==='Escape'){fermerClavier();return}if(t){e.preventDefault();touche(t)}});

// ── Fiche d'un mur ──
function manuel(){if(!ici().baies)garder(etat.niv);if(!etat.pig)etat.pig=resolu.L.map((_,l)=>bati.pignons[bati.rang[l]])}
const NOMS={1:'Lisse basse',2:'Poteau',3:'Poteau de huisserie',4:'Petit poteau',5:'Linteau',6:'Appui de fenêtre',7:'Sablière',16:'Blocage',28:'Linteau composite'},TEINTES={1:'#c9964f',2:'#e2b878',3:'#c4883f',4:'#ecd0a0',5:'#a66d35',6:'#c9964f',7:'#c9964f',16:'#b98a4e',22:'#b9bfc4',28:'#8a5a2a'};
let vueElev=null;
function fiche(){
 if(!bati)return;const k=etat.niv,M=bati.tous[etat.mur],l=etat.mur,n=bati.n,z=M.z,beton=k===SS&&!z;
 $('m-titre').textContent=(z?`Mur intérieur ${M.nom}`:beton?`Mur de béton ${M.nom}`:`Mur ${M.nom}`)+`, ${D.pieds(Math.max(0,M.L))}`;$('m-niveau').textContent=NIVEAU[k];$('m-niveau').hidden=!plusieurs();
 $('lettres').innerHTML=bati.tous.map((t,j)=>`<button data-i="${j}"${t.z?' class="interieur"':''} aria-pressed="${j===l}" aria-label="Mur ${t.nom}">${t.nom}</button>`).join('');
 const i=M.i,s=$('elev'),plage=bati.plages[i];$('ajouts').querySelectorAll('button').forEach(b=>b.hidden=(b.dataset.t==='interieure')!==!!z||b.dataset.t==='garage'&&(k===1||k===2));$('m-coupe').hidden=beton;
 const pos=!z&&bati.possibles[i]&&dessus(k)==null;$('m-toit').hidden=!pos;for(const b of $('pignon').children)b.setAttribute('aria-pressed',+b.dataset.x===bati.pignons[i]);
 $('m-cloison').hidden=!z;$('m-forme').hidden=!!z||!!resolu.erreurs.length;if(!z&&!resolu.erreurs.length)for(const b of $('formes').children)b.hidden=!remanie(b.dataset.f,l);
 if(z){const c=z.src;for(const b of $('cl-role').children)b.setAttribute('aria-pressed',+b.dataset.x===(z.porteur?1:0));for(const b of $('cl-prof').children)b.setAttribute('aria-pressed',+b.dataset.x===z.e);
  const lib=z.dist.filter(o=>o.nom&&z.ok),court=!(z.colle[0]&&z.colle[1]);$('cl-cotes').innerHTML=lib.map(o=>`<button data-s="${o.s}"><small>libre jusqu’à ${o.nom}${c.d!=null&&c.s===o.s?', saisie':''}</small>${D.pieds(o.v)}</button>`).join('')+(court&&z.ok?`<button data-champ="l"><small>longueur${c.l!=null?', saisie':''}</small>${D.pieds(z.L)}</button>`:'');
  $('cl-alerte').textContent=!z.ok?'Ce mur ne tient plus dans le contour : il n’est ni construit ni compté.':z.conflit?`Un bout arrive dans une ouverture du mur ${z.conflit} : déplacez l’un ou l’autre.`:''}
 s.replaceChildren();s.toggleAttribute('hidden',i==null);$('coupe').innerHTML='';$('baies').innerHTML='';if(i==null){$('m-note').textContent='';return}
 const p=elevation(i);
 // Élévation, du fond vers la face.
 const w=Math.max(300,s.clientWidth||350),L=bati.L[i],pied=Math.min(0,...p.map(q=>q[3])),haut=Math.max(...p.map(q=>q[4]),beton?80:97),e=Math.min((w-20)/(L+12),240/(haut-pied)),X=q=>(w-L*e)/2+q*e,h=(haut-pied)*e+54,Y=z=>14+(haut-z)*e;vueElev={e,X,i};
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('aria-label',`Élévation du mur ${M.nom}`);
 for(const q of[...p].sort((a,b)=>b[5]-a[5]))s.append(el('rect',{x:X(q[1]),y:Y(q[4]),width:Math.max(.8,(q[2]-q[1])*e),height:(q[4]-q[3])*e,fill:TEINTES[q[0]]||'#ddd',stroke:q[0]===22?'none':'#5a3d17','stroke-width':Math.min(.7,e*.5)}));
 const liste_=(z?bati.portes:bati.baies).map((b,j)=>({...b,q:j})).filter(b=>b.i===i).sort((a,b)=>a.a-b.a);
 for(const b of liste_){const g=el('g',{'data-b':b.q,style:'cursor:ew-resize;touch-action:pan-y'});g.append(el('rect',{x:X(b.a),y:Y(b.tete),width:b.l*e,height:Math.max(0,b.tete-b.bas)*e,fill:b.hors?'#d0261c40':'#1d4c9c26',stroke:b.hors?'#d0261c':'var(--bleu)','stroke-width':1.5}));
  if(b.l*e>34)g.append(el('text',{x:X(b.a+b.l/2),y:Y((b.tete+b.bas)/2)+5,'text-anchor':'middle'},D.pouces(b.l).replace(' po','')));s.append(g)}
 const y=(haut-pied)*e+30;s.append(el('path',{d:`M${X(0)} ${y-5}v10M${X(L)} ${y-5}v10M${X(0)} ${y}H${X(L)}`,stroke:'var(--encre)','stroke-width':1.3,fill:'none'}),el('text',{x:X(L/2),y:y+18,'text-anchor':'middle'},D.plan(L)));
 $('m-note').textContent=(resolu.erreurs.length?'Dernière forme valide. ':'')+`${vueDe(M)}, ouvertures brutes. Faites glisser une ouverture pour la déplacer.`+(z?.porteur&&sorteDe(k)&&!porteAuDessous(z,k)?' Sous le plancher, un mur porteur demande son propre appui : il n’est pas compté.':'');
 $('baies').innerHTML=liste_.map(b=>`<div class="baie"><b>${nomBaie(b)}</b><button data-x="${b.q}" aria-label="Retirer cette ouverture">×</button><div${b.bas>0&&!beton?'':' class="trois"'}><button data-l="${b.q}"><small>largeur brute</small>${D.pouces(b.l)}</button><button data-h="${b.q}"><small>hauteur brute</small>${D.pouces(b.tete-b.bas)}</button>${b.bas>0&&!beton?`<button data-s="${b.q}"><small>appui, du plancher</small>${D.pouces(b.bas)}</button>`:''}<button data-p="${b.q}"><small>${z?'du bout '+boutGauche(z):'du coin gauche'}</small>${D.pieds(b.a)}</button></div>${avisBaie(b,k,z)}</div>`).join('')||'<p class="note" style="padding:8px 0">Aucune ouverture dans ce mur.</p>';
 $('coupe').innerHTML=coupe(p,M).map(o=>`<tr><th scope="row">${o.nom}</th><td>${o.n}</td><td>${o.long}</td></tr>`).join('');
}
// Ce qu'il faut dire d'une ouverture : elle ne tient pas, son linteau manque de place, ou il reste à calculer.
function avisBaie(b,k,z){const r=[],v=voulue(k,z,b),beton=enBeton(k,z);if(b.hors)r.push(b.hors);
 if(v>b.tete+.01)r.push(`Il n’y a pas la place de monter à ${D.pouces(v)} : ${beton?'le béton finit':'le dessous du linteau s’arrête'} à ${D.pouces(b.tete)} du plancher.${!z&&!beton&&etat.niveaux[k].H===8?' Un mur de 9 pi en donnerait davantage.':''}`);
 if(!b.hors&&b.l>96&&!beton&&(!z||z.porteur))r.push('Plus de 8 pi de large : la section du linteau et ses poteaux d’appui sont à faire calculer.');
 if(!b.hors&&beton&&!b.bas)r.push('Au sous-sol, une porte demande un terrain plus bas ou une cage extérieure : son escalier, son muret, son drain et le linteau de béton sont à confirmer.');
 return r.map(t=>`<span class="faux">${insecable(t)}</span>`).join('')}
// Un mur porteur du niveau du dessous passe-t-il sous celui-ci ?
const porteAuDessous=(z,k)=>{const N=bati.niv[dessous(k)];return!!N&&N.Z.some(w=>w.ok&&w.porteur&&Math.abs(w.u[0]*z.u[1]-w.u[1]*z.u[0])<.01&&Math.abs((z.x0-w.x0)*w.m[0]+(z.y0-w.y0)*w.m[1])<6)};
const vueDe=M=>M.z?(M.z.u[0]>.5?'Vue du bas du plan':'Vue de la droite du plan'):'Vue de l’extérieur';
// Le module numérote les murs par niveau, 256 par 256.
function elevation(i,k=etat.niv){const np=x.c_elevation(mem.p,pieces,256*k+i,mem.e,6000),v=F(mem.e,np*7).slice();const l=Array.from({length:np},(_,j)=>v.subarray(j*7,j*7+7));
 // Le béton se coule d'un seul tenant : aux coins, chaque élévation va d'un bout à l'autre du mur.
 if(k===SS&&i<bati.n){const L=bati.niv[k].L[i],e=etat.bat.ep+.1;for(const p of l){if(p[1]<e)p[1]=0;if(p[2]>L-e)p[2]=L}}return l}
// Liste de coupe : pièces identiques regroupées.
const largeurDe=(q,M)=>q[0]===5&&q[4]-q[3]>5?10:q[0]===16||M.z?.e===3.5?4:6;
function coupe(p,M){const g=new Map(),O=[7,1,2,3,5,28,6,4,16];for(const q of p){const c=q[0]+'|'+largeurDe(q,M)+'|'+Math.round(q[6]*16);const o=g.get(c)||{g:q[0],w:largeurDe(q,M),l:q[6],n:0};o.n++;g.set(c,o)}
 return[...g.values()].sort((a,b)=>O.indexOf(a.g)-O.indexOf(b.g)||b.l-a.l).map(o=>({nom:o.g===28?'Linteau composite, à confirmer':`${NOMS[o.g]} 2 × ${o.w}`,n:o.n,l:o.l,long:o.l>=96?D.pieds(o.l):D.pouces(o.l)}))}
// ── Forme d'un mur ── Un décroché s'ajoute ou se retire sans redessiner : ouvertures, murs intérieurs et escaliers gardent leur place.
const remanie=(quoi,i)=>quoi==='lisser'?D.lisser(etat.forme,resolu,i):D.couper(etat.forme,resolu,i,quoi);
function remanier(o){
 const a=resolu,b=o.r,m=p=>[0,1].map(k=>Math.max(...p.map(q=>q[k]),1)),Ma=m(a.pts),Mb=m(b.pts),d=[0,1].map(k=>b.pts[o.ref[1]][k]-a.pts[o.ref[0]][k]),part=(x,k)=>(x*Ma[k]+d[k])/Mb[k];
 // Une ouverture suit le morceau de mur où tombe son milieu. Sa place se mesure du coin gauche, vu de l'extérieur.
 const baie=q=>{const L=a.L[q.m],s=a.direct?q.a:L-q.a-q.l,c=s+q.l/2,l=o.carte[q.m];if(!l.length)return null;const p=l.find(p=>c>=p.de&&c<=p.a)||l[0],t=s-p.de+p.dec;return{...q,m:p.m,a:b.direct?t:b.L[p.m]-t-q.l}};
 etat.niveaux=etat.niveaux.map(q=>({...q,baies:q.baies&&q.baies.map(baie).filter(Boolean),cloisons:q.cloisons&&q.cloisons.map(c=>({...c,f:c.f.map((v,i)=>part(v,i%2))})),esc:q.esc&&{...q.esc,p:q.esc.p.map(part)}}));
 if(etat.pig){const p=Array(o.f.v.length).fill(0);o.carte.forEach((l,i)=>{if(l.length===1&&etat.pig[i])p[l[0].m]=1});etat.pig=p}
 etat.forme=o.f;etat.mur=o.cote;calculer();memoriser()}
$('formes').onclick=e=>{const b=e.target.closest('button');if(!b)return;fermerClavier();const o=remanie(b.dataset.f,etat.mur);if(!o)return;remanier(o);if(b.dataset.f!=='lisser')clavier({cote:o.cote})};
let grosElev=1;$('z-elev').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=$('elev').parentNode,m=(c.scrollLeft+c.clientWidth/2)/c.scrollWidth;grosElev=borne(grosElev*(b.dataset.z==='+'?1.6:1/1.6),1,7);if(grosElev<1.05)grosElev=1;$('elev').style.width=grosElev*100+'%';fiche();c.scrollLeft=m*c.scrollWidth-c.clientWidth/2};
$('lettres').onclick=e=>{const b=e.target.closest('button');if(b){etat.mur=+b.dataset.i;etat.vue=etat.mur>=bati.n?'cloisons':etat.vue==='cloisons'?'contour':etat.vue;fiche();dessiner();statut();memoriser()}};
for(const[g,c]of[['cl-role','p'],['cl-prof','e']])$(g).onclick=e=>{const b=e.target.closest('button');if(!b)return;changer(etat.mur-bati.n,q=>q[c]=+b.dataset.x);calculer();memoriser()};
$('cl-cotes').onclick=e=>{const b=e.target.closest('button');if(b)clavier(b.dataset.s?{cl:etat.mur-bati.n,champ:'d',s:+b.dataset.s}:{cl:etat.mur-bati.n,champ:'l'})};
$('cl-retirer').onclick=()=>{const k=etat.mur-bati.n,l=ici().cloisons.filter((_,i)=>i!==k);poser(etat.niv,{cloisons:l.length?l:null});etat.mur=l.length?bati.n+Math.max(0,k-1):0;calculer();memoriser()};
$('pignon').onclick=e=>{const b=e.target.closest('button');if(!b)return;manuel();const v=+b.dataset.x,n=etat.pig.length,m=etat.mur;etat.pig[m]=v;if(v)etat.pig[(m+1)%n]=etat.pig[(m+n-1)%n]=0;calculer();memoriser()};
$('ajouts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const M=bati.tous[etat.mur],i=M.i;if(i==null)return;if(!M.z)manuel();const[g,d]=bati.plages[i];
 const t=b.dataset.t==='fenetre'&&etat.niv===SS?[36,etat.bat.beton-24]:TYPES[b.dataset.t],sorte=b.dataset.t==='garage'?{t:'garage'}:{};let l=t[0];if(b.dataset.t==='fenetre'&&d-g<48)l=d-g>=36?36:24;
 // La plus grande place libre, sinon à gauche, signalée.
 const pris=[...bati.baies,...bati.portes].filter(q=>q.i===i&&!q.hors).sort((p,q)=>p.a-q.a);let a=null,u=g,mieux=0;for(const q of[...pris,{a:d+6,l:0}]){const libre=q.a-6-u;if(libre>=l&&libre>mieux){mieux=libre;a=borne(Math.round(u+(libre-l)/2),u,u+libre-l)}u=q.a+q.l+6}
 a=a??Math.max(0,g);if(M.z)changer(M.z.k,q=>(q.portes||=[]).push({a,l}));else poser(etat.niv,{baies:[...ici().baies,{m:etat.mur,a,l,bas:t[1],...sorte}]});calculer();memoriser()};
$('baies').onclick=e=>{const b=e.target.closest('button');if(!b)return;const M=bati.tous[etat.mur],d=b.dataset,j=+(d.x??d.p??d.h??d.s??d.l),champ=d.p!=null?'a':d.h!=null?'h':d.s!=null?'bas':'l';
 if(M.z){const p=bati.portes[j];if(b.dataset.x!=null){changer(p.c,q=>q.portes.splice(p.j,1));calculer();memoriser()}else clavier({cl:p.c,porte:p.j,champ})}
 else if(b.dataset.x!=null){manuel();poser(etat.niv,{baies:ici().baies.filter((_,i)=>i!==j)});calculer();memoriser()}else clavier({baie:j,champ})};
{let gl=null;const s=$('elev');retenir(s,(dx,dy)=>!!gl&&(gl.pris||=Math.abs(dx)>=Math.abs(dy)));
 s.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-b]');if(!g||!vueElev)return;const M=bati.tous[etat.mur],j=+g.dataset.b;let lire,ecrire;
  if(M.z){const p=bati.portes[j];lire=()=>ici().cloisons[p.c].portes[p.j];ecrire=v=>changer(p.c,q=>q.portes[p.j].a=v)}else{manuel();lire=()=>ici().baies[j];ecrire=v=>poser(etat.niv,{baies:ici().baies.map((b,i)=>i===j?{...b,a:v}:b)})}
  gl={lire,ecrire,x:e.clientX,a:lire().a,f:s.viewBox.baseVal.width/s.clientWidth/vueElev.e};s.setPointerCapture(e.pointerId)});
 s.addEventListener('pointermove',e=>{if(!gl)return;const[g,d]=bati.plages[vueElev.i],b=gl.lire(),v=Math.round(borne(gl.a+(e.clientX-gl.x)*gl.f,g,Math.max(g,d-b.l)));if(v!==b.a){gl.ecrire(v);calculer()}});
 for(const f of['pointerup','pointercancel'])s.addEventListener(f,()=>{if(gl){gl=null;memoriser()}})}

// ── Quantités ──
const P_=0xffff0000,E_=0xffff0100,FR_PROF={9.5:'9 1/2',11.875:'11 7/8',14:'14',16:'16'},conf='section à confirmer';
// Additionne les quantités de plusieurs parties du bâtiment, chacune donnée par ses numéros de pièces.
const metre=(...P)=>{const s=new Float64Array(128);for(const[de,a]of P){x.c_metre(mem.p,pieces,de,a,mem.t,128);const t=F(mem.t,128);for(let i=0;i<128;i++)s[i]+=t[i]}return i=>[...s.slice(i*4,i*4+4)]};
const contourDe=k=>[256*k,256*k+bati.n],dedansDe=k=>[256*k+bati.n,256*k+256],plancherDe=k=>[P_+k,P_+k+1],escalierDe=k=>[E_+k,E_+k+1],TOIT=[TOUT,TOUT];
const nomPoutrelle=k=>`Poutrelle ${sorteDe(k)===1?'ajourée':'en I'} de ${FR_PROF[etat.sol.prof]} po`,rive=()=>etat.sol.prof+2.21875,hautPouces=v=>D.pouces(Math.round(v*16)/16);
const precoupe=k=>etat.niveaux[k].H===9?'104 5/8':'92 5/8';
// La partie du bâtiment choisie : tout, un niveau, ou le toit seul.
const partie=()=>{const p=plusieurs()?etat.partie:'tout';return p==='tout'||!(p==='toit'||ordre().includes(+p))?{K:ordre(),toit:true,tout:true,nom:''}:p==='toit'?{K:[],toit:true,nom:'toit'}:{K:[+p],toit:false,nom:NIVEAU[+p]}};
const parties=()=>[['tout','Tout'],...ordre().map(k=>[String(k),COURT[k]]),['toit','Toit']];
for(const g of['q-partie','i-partie'])$(g).onclick=e=>{const b=e.target.closest('button');if(!b)return;etat.partie=b.dataset.x;quantites();memoriser()};
function quantites(){
 if(!bati)return;const n=bati.n,{K,toit,tout,nom}=partie(),hors=K.filter(k=>k!==SS),fl=K.filter(sorteDe),q=metre(...K.flatMap(k=>[contourDe(k),dedansDe(k),plancherDe(k),escalierDe(k)]),...(toit?[TOIT]:[])),ext=metre(...hors.map(contourDe)),int=metre(...K.map(dedansDe)),planch=metre(...fl.map(plancherDe)),est=estimees();
 for(const g of['q-partie','i-partie']){const h=$(g),l=parties(),c=l.map(p=>p[0]).join();h.parentNode.hidden=!plusieurs();if(h.dataset.l!==c){h.dataset.l=c;h.innerHTML=l.map(([v,t])=>`<button data-x="${v}">${t}</button>`).join('')}const v=tout?'tout':nom==='toit'?'toit':String(K[0]);for(const b of h.children)b.setAttribute('aria-pressed',b.dataset.x===v)}
 const haut=[...new Set(hors.map(precoupe))],lignes=(q,int)=>[['Lisse basse',1],[int||!haut.length?'Poteaux':`Poteaux <small>précoupés, ${haut.join(' et ')} po</small>`,2],['Poteaux de huisserie',3],['Petits poteaux',4],['Linteaux',5],[`Linteaux composites <small class="confirmer">${conf}</small>`,28],['Appuis de fenêtre',6],['Sablière double',7],['Blocages de jonction',16]].filter(([,i])=>q(i)[0]);
 const feuilles=i=>Math.ceil(q(i)[3]/32),ng=bati.pignons.reduce((a,b)=>a+b,0),c_=`<small class="confirmer">${conf}</small>`;
 $('q-titre').textContent=tout?`Quantités pour ${nf(planche(bati.aire))} pi²`:`Quantités, ${nom}`;
 const pr=proposees(K);$('q-garder').hidden=!pr.length||!!resolu.erreurs.length;
 $('q-etat').innerHTML=resolu.erreurs.length?'<b class="confirmer">Dernière forme valide : le contour actuel ne ferme pas.</b>':est.length?`<b class="confirmer">Quantités provisoires :</b> ${liste(est)} ${est.length>1?'sont encore estimées':'est encore estimée'} d’après le dessin.`:'Toutes les cotes sont saisies ou déduites.';
 if(pr.length)$('q-etat').innerHTML+=`<br><b class="confirmer">Portes et fenêtres proposées, à confirmer</b>${plusieurs()?` : ${liste(pr.map(k=>NIVEAU[k]))}`:''}. Touchez un mur pour les changer, ou gardez-les.`;
 for(const k of K){const E=bati.niv[k].esc;if(E?.defauts.length)$('q-etat').innerHTML+=`<br><b class="confirmer">Escalier du ${NIVEAU[k]} à corriger :</b> ${E.defauts.join(' ')}`}
 let pmp=0;const r=(n,a,b='',c='')=>`<tr><th scope="row">${n}</th><td>${a}</td><td>${b}</td><td>${c}</td></tr>`,T=bati.toit,groupe=t=>`<tr class="groupe"><th scope="colgroup" colspan="4">${t}</th></tr>`,pan=(n,i)=>`<tr><th scope="row">${n}<small>${nf(q(i)[3])} pi²</small></th><td colspan="3">${nf(feuilles(i))} feuilles</td></tr>`;
 const l3=(n,i,m='')=>q(i)[0]?r(n+m,nf(q(i)[0]),q(i)[1]?nf(q(i)[1]):'',q(i)[2]?nf(q(i)[2]):''):'';
 const mur=(q,titre,int)=>{const l=lignes(q,int);if(!l.length)return'';let a=0,b=0;for(const[,i]of l)if(i!==28){a+=q(i)[1];b+=q(i)[2]}pmp+=b;return groupe(titre)+l.map(([n,i])=>r(n,nf(q(i)[0]),nf(q(i)[1]),i===28?'':nf(q(i)[2]))).join('')+`<tr class="somme"><th scope="row">Total</th><td></td><td>${nf(a)}</td><td>${nf(b)}</td></tr>`};
 const V=bati.enveloppe,m3=v=>nf(v/35.3147,1)+' m³';
 $('q-corps').innerHTML=mur(ext,'Murs du contour, en 2 × 6')+mur(int,'Murs intérieurs',true)
  +(fl.length?groupe(fl.length>1?'Planchers':'Plancher')+l3(`${new Set(fl.map(sorteDe)).size>1?`Poutrelles de ${FR_PROF[etat.sol.prof]} po`:nomPoutrelle(fl[0])}<small>aux ${nf(etat.sol.ep,etat.sol.ep%1?1:0)} po</small>`,17)+l3('Solive de rive 1 1/8 po',19)+l3('Lisse d’assise 2 × 6',20)+(planch(28)[0]?r('Chevêtres au bord des trémies'+c_,nf(planch(28)[0]),nf(planch(28)[1])):'')+l3('Appui intérieur',21,' <small class="confirmer">poutre ou mur porteur, à confirmer</small>')+l3('Colonnes d’acier',29,' <small class="confirmer">aux 8 pi au plus, à confirmer</small>')+pan('Sous-plancher 23/32 po',18):'')
  +(q(23)[0]?groupe(K.filter(k=>bati.niv[k].esc).length>1?'Escaliers':'Escalier')+l3('Limons 2 × 12',23)+l3('Marches',24)+l3('Contremarches 3/4 po',25)+l3('Cadre du palier',27)+(q(26)[0]?r(`Plancher du palier<small>${nf(q(26)[3])} pi²</small>`,nf(q(26)[0])):''):'')
  +(K.includes(SS)?groupe('Béton du sous-sol')+r(`Murs de ${etat.bat.ep} po<small>${nf(V[10]-V[11])} pi² d’une face</small>`,m3(V[14]))+r(`Dalle de 4 po<small>${nf(V[12])} pi²</small>`,m3(V[12]/3))+r('Semelle <small class="confirmer">largeur, épaisseur et armature à confirmer</small>',nf(V[6])+' pi'):'')
  +(toit?groupe('Toit')+(q(8)[0]?r(`Fermes <small>pente ${etat.S}/12${ng?`, dont ${ng} de pignon`:''}</small>`,nf(q(8)[0])):'')
   +[['Chevrons 2 × 8',12],['Arêtiers 2 × 10',13],['Noues 2 × 10',14],['Faîtière 2 × 10',15],['Traverses de rive 2 × 4',30],['Chevrons de rive 2 × 4',31]].map(([n,i])=>l3(n,i,c_)).join('')
   +[['Faîte',0],['Arêtiers',1],['Noues',2],['Égouts',3],['Rives de pignon',4]].filter(([,i])=>T[i]>.05).map(([n,i])=>r(`Ligne : ${n.toLowerCase()}`,'',nf(T[i],1))).join(''):'')
  +(q(9)[3]||q(10)[3]?groupe('Panneaux')+(q(9)[3]?pan('Toit, 5/8 po',9):'')+(q(10)[3]?pan('Murs, 7/16 po',10):''):'');
 $('g-pmp').textContent=nf(pmp);$('g-fermes').textContent=nf(q(8)[0]);$('g-feuilles').textContent=nf(feuilles(9)+feuilles(10)+feuilles(18));$('g-ou').textContent=fl.length?'feuilles de 4 × 8 au toit, aux murs et au plancher':'feuilles de 4 × 8 au toit et aux murs';
 lister();
}
// Garder les ouvertures proposées : elles deviennent celles du plan.
$('q-garder').onclick=e=>{if(!e.target.closest('button'))return;for(const k of proposees(partie().K))garder(k);if(!etat.pig)etat.pig=resolu.L.map((_,l)=>bati.pignons[bati.rang[l]]);calculer();memoriser()};
const garder=k=>poser(k,{baies:bati.niv[k].baies.map(b=>({m:b.m,a:b.a,l:b.l,bas:b.bas}))});
// Ce qui reste provisoire, en clair, pour les documents.
const alertes=()=>{const est=estimees(),pr=proposees(partie().K);return[...(est.length?[`Provisoire : ${liste(est)} ${est.length>1?'sont encore estimés':'est encore estimé'} d’après le dessin.`]:[]),...(pr.length?[`Portes et fenêtres proposées par la page, à confirmer${plusieurs()?` : ${liste(pr.map(k=>NIVEAU[k]))}`:''}.`]:[])]};
// Surface totale des planchers du bâtiment.
const planche=a=>a*bati.ordre.length;
// La liste à commander, telle qu'affichée : pièces du plan, ou formules de métré.
let formules=null,regles=false;
fetch('formules.json').then(r=>r.json()).then(d=>{formules=d;$('q-liste').lastElementChild.hidden=false;if(etat.forme&&bati&&etat.liste==='formules')lister()}).catch(()=>{});
const parFormules=()=>etat.liste==='formules'&&!!formules;
function lister(){
 const f=parFormules(),L=liste_a_commander();for(const b of $('q-liste').children)b.setAttribute('aria-pressed',b.dataset.x===(f?'formules':etat.liste==='article'?'article':'plan'));
 $('q-commande').textContent='À commander'+(f||!partie().nom?'':', '+partie().nom);$('q-pertes').hidden=f;$('q-formules').hidden=!f;$('q-net').textContent=L.colonnes[0];$('q-total').textContent=L.colonnes[1];
 if(f){$('q-source').textContent=`Formules de métré du ${formules.date}, appliquées aux mesures de ce plan${plusieurs()?', sur tout le bâtiment':''}. Les pertes y sont déjà comprises.`;
  $('q-questions').innerHTML=L.questions.map(q=>`<li><b>${q.code}</b> ${q.texte}</li>`).join('');$('q-ouvertes').hidden=!L.questions.length;$('q-regles').textContent=regles?'Cacher les règles de calcul':'Montrer les règles de calcul';for(const c of['canexel','trappes'])for(const b of $('q-'+c).children)b.setAttribute('aria-pressed',+b.dataset.x===etat.reponses[c])}
 $('q-achat').innerHTML=L.groupes.map(g=>`<tr class="groupe"><th scope="colgroup" colspan="3">${g.titre}</th></tr>`+g.lignes.map(l=>`<tr><th scope="row">${mesure_(l.nom)}${l.note?`<small${l.doute?' class="confirmer"':''}>${mesure_(l.note)}</small>`:''}</th><td>${l.net}</td><td${l.t==null?' class="confirmer"':''}>${l.total}</td></tr>`).join('')).join('');
}
for(const c of['canexel','trappes'])$('q-'+c).onclick=e=>{const b=e.target.closest('button');if(b){etat.reponses={...etat.reponses,[c]:+b.dataset.x};lister();memoriser()}};
const liste_a_commander=()=>parFormules()?commandeFormules():{groupes:etat.liste==='article'?parArticle():commande(),questions:[],colonnes:['Net','À commander'],perte:`Perte comprise : bois ${etat.perte.bois} %, panneaux ${etat.perte.panneaux} %, enveloppe ${etat.perte.enveloppe} %.${etat.liste==='article'?' Appliquée au total de chaque article.':''}`};
$('q-liste').onclick=e=>{const b=e.target.closest('button');if(b){etat.liste=b.dataset.x;lister();memoriser()}};
$('q-regles').onclick=()=>{regles=!regles;lister()};
// Une ligne de la commande : quantité nette `n`, quantité à commander `t`, unité `u`, perte `p` en pour cent, rayon `r`. Les nombres
// servent au classeur, les textes à l'affichage. Ce que le plan ne donne pas vaut null et s'affiche « à confirmer », jamais zéro.
const ligne=(nom,n,t,u='',o={},d=0)=>({nom,n,t,u,d,p:0,net:n==null?'':nf(n,d)+(u?' '+u:''),total:t==null?'à confirmer':nf(t,d)+(u?' '+u:''),...o});
const RAYONS=['Bois de charpente','Bois traité','Fermes, poutrelles et bois d’ingénierie','Panneaux','Béton et acier','Portes et fenêtres','Enveloppe et finition','Pas comptés par ce plan'];
const avecPerte=(n,p,d=0)=>d?n*(1+p/100):Math.ceil(n*(1+p/100)-1e-6),tremieDe=N=>(N?.venu?.trous||[]).reduce((s,t)=>s+(t.x1-t.x0)*(t.y1-t.y0),0)/144;
// Les niveaux dont les ouvertures sont encore celles que la page propose.
const proposees=(K=ordre())=>etat.forme&&bati?K.filter(k=>!etat.niveaux[k].baies&&bati.niv[k].baies.some(b=>!b.hors)):[];
// La commande : ce qui s'achète, net puis avec la perte, pour la partie choisie. Sert au tableau, au texte copié et au PDF.
// `hf` marque ce que les formules de métré ne comptent pas.
function commande(quoi=partie()){
 const n=bati.n,{K,toit}=quoi,hors=K.filter(k=>k!==SS),fl=K.filter(sorteDe),der=bati.ordre[bati.ordre.length-1],P=etat.perte,chaud=!!etat.bat.chauffe,G=[],T=bati.toit,V=bati.enveloppe;
 const groupe=(titre,r,lignes)=>{if(lignes.length)G.push({titre,lignes:lignes.map(l=>({r,...l}))})};
 const piece=(nom,n,p,o={})=>ligne(nom,n,avecPerte(n,p),'',{p,...o}),mesure=(nom,v,u,o={},d=0)=>ligne(nom,v,avecPerte(v,P.enveloppe,d),u,{p:P.enveloppe,...o},d),tel=(nom,v,u,o,d)=>ligne(nom,v,v,u,o,d),manque=(nom,note)=>ligne(nom,null,null,'',{note,doute:1});
 // Les pièces courtes se regroupent dans les longueurs du commerce, partie par partie.
 const bois=(quoi,plages,o)=>[4,6,8,10,12].flatMap(m=>{const t=Array(6).fill(0);for(const[de,a]of plages){x.c_achat(mem.p,pieces,m,quoi,de,a,mem.t,6);U(mem.t,6).forEach((v,i)=>t[i]+=v)}return[...t.slice(0,5).flatMap((n,k)=>n?[piece(`2 × ${m} × ${8+2*k} pi`,n,P.bois,o)]:[]),...(t[5]?[piece(`2 × ${m} de plus de 16 pi`,t[5],P.bois,{...o,note:'longueur à confirmer',doute:1})]:[])]});
 const somme=(l,f)=>{const m=new Map();for(const o of l){const[c,v]=f(o);m.set(c,(m.get(c)||0)+v)}return m};
 const composite=plages=>{const q=metre(...plages)(28);return q[0]?[tel('Linteau composite 3 1/2 × 9 1/4 po',q[1],'pi',{r:2,note:'plus de 8 pi de large, '+conf,doute:1},1)]:[]};
 if(hors.length)groupe('Murs du contour',0,[...[...somme(hors,k=>[precoupe(k),metre(contourDe(k))(2)[0]])].map(([c,v])=>piece(`2 × 6 précoupé, ${c} po`,v,P.bois)),...bois(0,hors.map(contourDe)),...composite(hors.map(contourDe))]);
 const cl=K.flatMap(k=>bati.niv[k].Z.filter(z=>z.ok).map(z=>({k,z})));
 if(cl.length){const s=somme(cl,({k,z})=>{const m=z.e===3.5?4:6;return[k===SS?`2 × ${m}, poteaux de ${hautPouces(poteauDe(k))}`:`2 × ${m} précoupé, ${precoupe(k)} po`,metre([256*k+z.i,256*k+z.i+1])(2)[0]]});groupe('Murs intérieurs',0,[...[...s].sort().map(([c,v])=>piece(c,v,P.bois,/de/.test(c)?{note:'à couper sur place'}:{})),...bois(0,K.map(dedansDe)),...composite(K.map(dedansDe))])}
 if(fl.length){const q=metre(...fl.map(plancherDe)),par=new Map();for(const k of fl)for(const[,a,b]of bati.niv[k].poutrelles){const l=b-a,i=sorteDe(k)===2,c=`${sorteDe(k)}|${i?Math.ceil(l/24-.001)*24:Math.round(l*16)/16}`,o=par.get(c)||{k,n:0,m:0,c:+c.split('|')[1]};o.n++;o.m=Math.max(o.m,l);par.set(c,o)}
  groupe(fl.length>1?'Planchers':'Plancher',2,[...[...par.values()].sort((a,b)=>sorteDe(a.k)-sorteDe(b.k)||b.c-a.c).map(o=>tel(`${nomPoutrelle(o.k)}, ${D.pieds(o.c)}`,o.n,'',{hf:1,note:sorteDe(o.k)===2?`longueur nette de ${D.pieds(o.m)} au plus`:'longueur hors tout'})),piece(`Solive de rive 1 1/8 × ${FR_PROF[etat.sol.prof]} po`,Math.ceil(q(19)[1]/12),P.bois,{note:'longueurs de 12 pi'}),...bois(2,fl.map(plancherDe),{r:1,note:'lisse d’assise, bois traité'}),
   ...(q(28)[0]?[tel(`Chevêtre 3 1/2 × ${FR_PROF[etat.sol.prof]} po`,q(28)[1],'pi',{hf:1,note:conf,doute:1},1)]:[]),...(q(21)[0]?[tel('Appui intérieur',q(21)[1],'pi',{hf:1,note:'poutre ou mur porteur, '+conf,doute:1})]:[]),...(q(29)[0]?[tel(`Colonne d’acier, ${hautPouces(etat.bat.beton-4+1.5-9.25)}`,q(29)[0],'',{r:4,hf:1,note:'capacité et semelle à confirmer',doute:1})]:[]),piece('Sous-plancher 23/32 po, 4\u00a0×\u00a08',Math.ceil(q(18)[3]/32),P.panneaux,{r:3})])}
 const E=K.map(k=>bati.niv[k].esc).filter(Boolean);
 if(E.length){const q=metre(...E.map(e=>escalierDe(e.k))),large=somme(E,e=>[e.large,e.n]);
  groupe(E.length>1?'Escaliers':'Escalier',0,[...bois(3,E.map(e=>escalierDe(e.k)),{note:E.some(e=>e.palier)?'limons, marches et cadre du palier':'limons et marches'}),...E.filter(e=>e.giron>10.3).slice(0,1).map(e=>tel(`Marches de ${D.pouces(e.giron+1)} de profondeur`,q(24)[0],'',{note:'plus profondes qu’un 2 × 12, à confirmer',doute:1})),...[...large].map(([l,v])=>piece(`Contremarche 3/4 po, ${hautPouces(Math.max(...E.filter(e=>e.large===l).map(e=>e.r)))} × ${D.pouces(l)}`,v,P.bois,{r:3})),...(q(26)[3]?[piece('Plancher du palier 23/32 po, 4\u00a0×\u00a08',Math.ceil(q(26)[3]/32),0,{r:3})]:[])])}
 // Le béton et ce qui le touche. Une lisse posée sur le béton est déjà comptée avec les murs : on le rappelle, sans la compter deux fois.
 const sous=aire=>mesure(chaud?'Isolant et pare-vapeur sous la dalle':'Pare-vapeur sous la dalle',aire,'pi²',{r:6,note:chaud?'type et épaisseur à confirmer':'',doute:chaud?1:0}),lisse=plages=>{const q=metre(...plages)(1);return q[1]>.05?[tel('Lisse posée sur le béton',q[1],'pi',{dit:1,note:'déjà dans les murs ; bois traité ou joint de mousse, à confirmer',doute:1})]:[]};
 if(K.includes(SS))groupe('Béton du sous-sol',4,[mesure(`Béton des murs de ${etat.bat.ep} po`,V[14]/35.3147,'m³',{hf:1},1),mesure('Béton de la dalle de 4 po',V[12]/3/35.3147,'m³',{hf:1},1),tel('Semelle',V[6],'pi',{hf:1,note:'largeur, épaisseur et armature à confirmer',doute:1}),...[bati.niv[SS].baies.filter(b=>!b.hors&&!b.bas)].filter(l=>l.length).map(l=>tel('Linteau de béton au-dessus des portes',l.reduce((s,b)=>s+b.l/12,0),'pi',{hf:1,note:'armature et cage extérieure à confirmer',doute:1},1)),sous(V[12]),...lisse([dedansDe(SS)])]);
 if(K.includes(0)&&!sorteDe(0))groupe(etat.bat.ss?'Dalle':'Dalle du rez-de-chaussée',4,[mesure('Béton de la dalle de 4 po',bati.aire/3/35.3147,'m³',{hf:1,note:'sans le bord épaissi'},1),tel('Bord épaissi ou semelle',V[6],'pi',{hf:1,note:'largeur, épaisseur et armature à confirmer',doute:1}),sous(bati.aire),...lisse([contourDe(0),dedansDe(0)])]);
 if(toit){const nfe=x.c_fermes(mem.c,n*2,mem.g,n,mem.t,900),fe=[...F(mem.t,nfe*2)],par=new Map();for(let i=0;i<nfe;i++){const c=fe[i*2+1]+'|'+Math.round(fe[i*2]*16);par.set(c,(par.get(c)||0)+1)}
  const fermes=[...par].map(([c,n])=>{const[g,l]=c.split('|').map(Number);return{g,l:l/16,n}}).sort((a,b)=>a.g-b.g||b.l-a.l).map(f=>tel(`Ferme${f.g?' de pignon':''}, portée de ${D.pieds(f.l)}`,f.n,'',{r:2,hf:1,note:`pente ${etat.S}/12, ${etat.corniche.egout?`corniche de ${etat.corniche.egout} po`:'sans corniche'}${f.g&&etat.corniche.rive>=4?', abaissée de 1 1/2 po':''}`}));
  groupe('Toit',0,[...fermes,...bois(1,[TOIT],{note:conf,doute:1})])}
 const pan=metre(...hors.map(contourDe),...(toit?[TOIT]:[])),lp=[[10,'Panneau mural 7/16 po, 4\u00a0×\u00a08'],[9,'Panneau de toit 5/8 po, 4\u00a0×\u00a08']].filter(([i])=>pan(i)[3]);groupe('Panneaux',3,lp.map(([i,n])=>piece(n,Math.ceil(pan(i)[3]/32),P.panneaux)));
 const ou=new Map(),pr=proposees(K);for(const k of K)for(const b of[...bati.niv[k].baies,...bati.niv[k].portes])if(!b.hors){const c=(k===SS&&b.c==null&&b.bas>0?'Fenêtre de sous-sol':nomBaie(b))+'|'+D.pouces(b.l).replace(' po','')+'\u00a0×\u00a0'+D.pouces(b.tete-b.bas).replace(/ /g,'\u00a0')+(b.c==null&&pr.includes(k)?'|1':'');ou.set(c,(ou.get(c)||0)+1)}
 groupe('Portes et fenêtres',5,[...ou].map(([c,n])=>{const[a,b,p]=c.split('|');return tel(a,n,'',{hf:1,note:'ouverture brute '+b+(p?', proposée, à confirmer':''),...(p?{doute:1}:{})})}));
 // L'enveloppe, niveau par niveau : le dernier porte le toit, chacun des autres la rive du plancher qui le suit.
 const[, ,pig,dedans,surfToit,soffite,tourExt,tourInt]=V,S={rev:0,pare:0,isoM:0,isoP:0,vap:0,gm:0,gp:0,ssI:0};let cloisonG=0;
 for(const k of K){const N=bati.niv[k],hm=k===SS?etat.bat.beton-2.5:poteauDe(k)+4.5,vides=N.baies.filter(b=>!b.hors).reduce((s,b)=>s+b.l*(b.tete-b.bas),0)/144,tremie=tremieDe(bati.niv[dessus(k)]);
  if(k===SS){S.ssI+=V[13]*(etat.bat.beton-4)/12-vides;S.gm+=V[13]*hm/12-vides;S.gp+=V[12]-tremie}
  else{const mur=tourExt*hm/12,rives=(k===der?0:tourExt*(rive()-1.5)/12)+(k===0&&sorteDe(0)?tourExt*rive()/12:0),pg=k===der?pig:0;S.rev+=mur+rives+pg-vides;S.pare+=mur+rives+pg;S.isoM+=mur-vides;S.vap+=mur;S.gm+=tourInt*hm/12-vides;S.gp+=dedans-tremie;if(k===der){S.isoP+=dedans;S.vap+=dedans}}
  for(const z of N.Z)if(z.ok)cloisonG+=2*z.L*hm/144;for(const b of N.portes)if(!b.hors)cloisonG-=2*b.l*b.tete/144}
 // Un bâtiment non chauffé ne reçoit ni isolant, ni pare-vapeur, ni gypse.
 const aux16=.75,L=[['Revêtement extérieur',S.rev],['Pare-air',S.pare],['Fourrures 1 × 3 sous le revêtement',S.rev*aux16,{note:'aux 16 po, selon le revêtement'},'pi'],...(chaud?[['Isolant des murs, 2 × 6',S.isoM],['Isolant des murs de béton',S.ssI],['Isolant du plafond',S.isoP],['Pare-vapeur'+(K.includes(der)?', murs et plafond':' des murs'),S.vap],['Gypse des murs du contour',S.gm],['Gypse des murs intérieurs',cloisonG,{note:'deux côtés'}],[K.length>1?'Gypse des plafonds':'Gypse du plafond',S.gp],['Fourrures 1 × 3 sous le gypse des plafonds',S.gp*aux16,{note:'aux 16 po'},'pi']]:[])].filter(l=>l[1]>.5).map(([n,v,o,u])=>mesure(n,v,u||'pi²',o));
 if(toit)L.push(mesure('Bardeaux',surfToit,'pi²'),mesure('Bande de départ',T[3],'pi'),...(T[0]+T[1]>.05?[mesure('Faîtière et arêtiers en bardeaux',T[0]+T[1],'pi')]:[]),...(T[2]>.05?[mesure('Membrane de noue',T[2],'pi')]:[]),mesure('Larmier, égouts et rives',T[3]+T[4],'pi'),mesure('Fascia, égouts et rives',T[3]+T[4],'pi'),...(soffite>.5?[mesure('Soffite',soffite,'pi²')]:[]));
 groupe('Enveloppe et finition',6,L);
 const dalle=K.includes(SS)||K.includes(0)&&!sorteDe(0);
 groupe(RAYONS[7],7,[...(K.includes(0)&&sorteDe(0)&&!etat.bat.ss?[manque('Fondation du rez-de-chaussée','murs, pieux ou vide sanitaire')]:[]),...(dalle?[manque('Excavation, coffrage, armature et drain','')]:[]),manque('Clous, vis, étriers et ancrages',''),...(toit?[manque('Contreventement des fermes, ventilation du comble','')]:[])]);
 return G;
}
// La même commande, regroupée par article : une seule ligne par article, et la perte appliquée au total.
function parArticle(quoi=partie()){
 const R=RAYONS.map(()=>new Map()),ordre_=n=>{const m=/^2 × (\d+)(?: × (\d+) pi)?/.exec(n);return m?+m[1]*1000+(m[2]?100+ +m[2]:/précoupé/.test(n)?0:/plus de/.test(n)?900:50):0};
 for(const g of commande(quoi))for(const l of g.lignes){if(l.dit)continue;const c=l.nom+'|'+l.u+(l.r===5?l.note:''),o=R[l.r].get(c);if(!o)R[l.r].set(c,{...l,ou:[g.titre],notes:l.note?[l.note]:[]});else{o.n+=l.n;o.doute||=l.doute;if(!o.ou.includes(g.titre))o.ou.push(g.titre);if(l.note&&!o.notes.includes(l.note))o.notes.push(l.note)}}
 return R.map((m,r)=>({titre:RAYONS[r],lignes:[...m.values()].sort((a,b)=>ordre_(a.nom)-ordre_(b.nom)).map(l=>ligne(l.nom,l.n,l.n==null?null:l.p?avecPerte(l.n,l.p,l.d):l.n,l.u,{p:l.p,r,doute:l.doute,note:[...(r<2?[liste(l.ou).toLowerCase()]:[]),...l.notes].join(' ; ')},l.d))})).filter(g=>g.lignes.length)}
// Les mesures du plan que demandent les formules, en pieds et en pieds carrés. Elles portent sur tout le bâtiment.
function mesures(){
 const V=bati.enveloppe,T=bati.toit,n=bati.n,p=etat.S/12,l=b=>b.l/12,tour=V[6],der=bati.ordre[bati.ordre.length-1],w=bati.pignons.reduce((t,g,i)=>g?t+bati.niv[der].L[i]/12:t,0);
 return{niveaux:bati.ordre.map(k=>{const N=bati.niv[k],s=k===SS,ok=N.baies.filter(b=>!b.hors),P=N.Z.filter(z=>z.ok&&z.porteur),C=N.Z.filter(z=>z.ok&&!z.porteur),tremie=(N.venu?.trous||[]).reduce((a,t)=>a+(t.x1-t.x0)*(t.y1-t.y0),0)/144,haut=(bati.niv[dessus(k)]?.venu?.trous||[]).reduce((a,t)=>a+(t.x1-t.x0)*(t.y1-t.y0),0)/144;
  return{sorte:s?'sous-sol':k?'etage':'rdc',nom:NIVEAU[k],perimetre:tour,coins:n,hauteur:s?etat.bat.beton/12:(poteauDe(k)+4.5)/12,perimetreInt:s?V[13]:V[7],fenetres:ok.filter(b=>b.bas>0).map(l),portes:ok.filter(b=>!b.bas).map(l),boites:s?ok.filter(b=>b.bas>0).map(b=>2*(b.l+b.tete-b.bas)/12):[],
   porteurs:P.map(z=>({l:z.L/12,e:z.e===3.5?4:6,beton:!sorteDe(k),ouv:N.portes.filter(b=>b.c===z.k&&!b.hors).map(l)})),cloisons:{l:C.reduce((s,z)=>s+z.L/12,0),points:C.length*2},
   plancher:sorteDe(k)?{aire:bati.aire-tremie,perimetre:tour}:null,dalle:sorteDe(k)?0:s?V[12]:bati.aire,plafond:(s?V[12]:V[3])-haut,sousToit:k===der,escalier:N.esc?.h,palier:N.esc?.palier?(N.esc.palier.x1-N.esc.palier.x0)*(N.esc.palier.y1-N.esc.palier.y0)/144:0}}),
  toit:{aire:V[4],pente:etat.S,faite:T[0],aretiers:T[1],noues:T[2],egouts:T[3],rives:T[4]},pignons:{aire:V[2],perimetre:w*(1+Math.hypot(1,p))},depart:tour,revetement:V[0]-V[1],reponses:etat.reponses};
}
function commandeFormules(){
 const b=Formules.bordereau(formules,mesures());
 return{groupes:b.groupes.map(g=>({titre:g.titre,lignes:g.lignes.map(l=>({nom:l.nom,note:[l.plus,regles?l.regle:''].filter(Boolean).join(' ; '),t:l.q,u:l.u,net:l.u,total:nf(l.q)}))}))
  // Ce que les formules ne comptent pas vient du plan : sans cela, la commande l'oublierait sans le dire.
  .concat(commande({K:ordre(),toit:true,tout:true,nom:''}).map(g=>({titre:'Ajouté du plan : '+g.titre[0].toLowerCase()+g.titre.slice(1),lignes:g.lignes.filter(l=>l.hf).map(l=>({...l,note:[l.note,l.p?`perte de ${l.p} % comprise`:''].filter(Boolean).join(' ; '),u:l.u||'un',net:l.u||'un',total:nf(l.t,l.d)}))})).filter(g=>g.lignes.length)),questions:b.questions,colonnes:['Unité','Quantité'],perte:`Formules de métré du ${formules.date}, pertes comprises.${plusieurs()?' Tout le bâtiment.':''}`};
}
const dit=t=>{const s=$('c-etat');s.textContent=insecable(t);clearTimeout(dit.z);if(t)dit.z=setTimeout(()=>s.textContent='',7000)};
const texteCommande=()=>{const L=liste_a_commander(),p=partie();return[`Commande : ${nomPlan()}${p.nom&&!parFormules()?`, ${p.nom}`:''}`,`${resume()}. ${L.perte}`,...alertes(),...(L.questions.length?['',`Questions ouvertes : ${L.questions.map(q=>q.texte).join(' ; ')}.`]:[]),...L.groupes.flatMap(g=>['',g.titre.toUpperCase(),...g.lignes.map(l=>`- ${l.nom}${l.note?` (${l.note})`:''} : ${l.total}${parFormules()?' '+l.net:''}`)])].join('\n').replace(/\u202f/g,' ')};
const resume=()=>{const t=nf(resolu.L.reduce((a,b)=>a+b,0)/12,1);return plusieurs()?`${nf(bati.aire)} pi² par niveau, ${etat.bat.n>1?`${etat.bat.n} étages`:'un étage'}${etat.bat.ss?' et sous-sol':''}, ${t} pi de pourtour`:`${nf(bati.aire)} pi² au sol, ${t} pi de murs`},nomPlan=()=>Projets.courant?.nom||'Plan sans nom';
$('c-copier').onclick=()=>navigator.clipboard.writeText(texteCommande()).then(()=>dit('La commande est copiée : collez-la dans un message ou un courriel.'),()=>dit('La copie a été refusée par l’appareil.'));
const dit_corniche=()=>{const{egout:e,rive:r}=etat.corniche,g=bati.pignons.some(Boolean);return`Corniche de ${e} po aux égouts`+(g?r<4?', aucune aux pignons.':`, de ${r} po aux pignons, en porte-à-faux : traverses 2 × 4 aux 24 po.`:'.')};
// Données des fiches de chantier, telles que calculées pour l'écran, pour la partie choisie.
function donnees(){
 const r=resolu,A=liste_a_commander(),{K,toit}=partie(),der=bati.ordre[bati.ordre.length-1],mots={sai:'saisie',ded:'déduite',est:'estimée'},textes=r.L.map((v,i)=>(r.etat[i]==='est'?'≈ ':'')+D.plan(v)),hauts=[...new Set(bati.ordre.filter(k=>k!==SS).map(k=>etat.niveaux[k].H))];
 return{entreprise:entreprise(),infos:etat.infos,nom:nomPlan(),date:new Intl.DateTimeFormat('fr-CA',{day:'numeric',month:'long',year:'numeric'}).format(new Date()),resume:resume(),
  cotes:r.L.map((v,i)=>({nom:D.lettre(i),cote:D.pieds(v),etat:mots[r.etat[i]]})),
  sousCommande:plusieurs()?`${nf(bati.aire)} pi² par niveau`:resume(),
  reglages:[...(plusieurs()?[resume()+'.']:[]),`Murs du contour de ${hauts.join(' et ')} pi en 2 × 6, poteaux aux ${etat.E} po, sablière double.`,...(etat.bat.ss?[`Sous-sol : murs de béton de ${D.pieds(etat.bat.beton)} sur ${etat.bat.ep} po, dalle de 4 po, ${etat.bat.hors} po hors du sol.`]:[]),`Toit de pente ${etat.S}/12, fermes aux 24 po.`,dit_corniche()],
  alertes:alertes(),
  niveaux:(K.length?K:[der]).map(k=>{const N=bati.niv[k],de=a_(' du '+NIVEAU[k]),E=N.esc;return{titre:a_(NIVEAU[k]),nomPlan:K.length?'':'Plan du toit',sous:plusieurs()?nf(bati.aire)+' pi²':resume(),beton:k===SS,betonTexte:`${D.pieds(etat.bat.beton)} de haut, ${etat.bat.ep} po d’épaisseur`,
   mettre(w,h,o){const G=D.mettre(r,textes,w,h,o),c=r.direct?r.pts:[...r.pts].reverse(),e=epDe(k);return{...G,pts:c,dedans:D.decaler(c,Math.max(e,G.ep/G.z)),lignes:k===der?bati.lignes:[],cloisons:N.Z.filter(z=>z.ok).map(z=>({q:z.coins,nom:String(z.k+1),c:placeNumero(z)})),ouvertures:[...N.baies,...N.portes].filter(b=>!b.hors).map(b=>({vitre:b.bas>0,q:trouee(b,Math.max(e,G.ep/G.z),N)})),escaliers:[...(N.venu?[{vide:true,...dessinEsc(N.venu)}]:[]),...(E?[dessinEsc(E)]:[])]}},
   murs:toit&&!K.length?[]:N.tous.filter(M=>M.i!=null).map(M=>{const p=elevation(M.i,k),z=M.z;return{titre:(z?'Mur intérieur ':'Mur ')+M.nom+de,beton:k===SS&&!z,cote:D.pieds(M.L),L:M.L,pieces:p,vue:vueDe(M),reperes:z?`${z.porteur?'Mur porteur':'Cloison'} en 2 × ${z.e===3.5?4:6}. Distance libre : ${z.dist.filter(o=>o.nom).map(o=>`${D.pieds(o.v)} jusqu’à ${o.nom}`).join(', ')}.`:'',ouvertures:[...N.baies,...N.portes].filter(b=>b.i===M.i&&!b.hors).sort((a,b)=>a.a-b.a),coupe:coupe(p,M)}}),
   plancher:sorteDe(k)&&K.length?{titre:'Plancher'+de,sens:N.sens,rangs:N.poutrelles,appuis:lignesAppui(N),chevetres:N.chevetres,ep:etat.sol.ep,colonnes:k===0&&!!etat.bat.ss,texte:`${nomPoutrelle(k)}, aux ${nf(etat.sol.ep,etat.sol.ep%1?1:0)} po. Portée permise retenue : ${etat.sol.portee} pi, à confirmer avec le fabricant.`}:null,
   escalier:E&&K.length?{titre:`Escalier du ${NIVEAU[k]} au ${NIVEAU[dessus(k)]}`,E:{...E,plancher:etat.sol.prof+.72},faits:faitsEsc(E),defauts:E.defauts}:null}}),
  perte:A.perte,partie:parFormules()?'':partie().nom,parArticle:!parFormules()&&etat.liste==='article',commande:A.groupes,colonnes:A.colonnes,questions:A.questions.map(q=>`${q.code} : ${q.texte}`)}}
// Le même dessin d'escalier que sur le plan, en pouces : rectangles, marches et flèche.
function dessinEsc(E){const P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t];return{corps:E.corps,trous:E.trous,n:E.n,marches:E.volees.flatMap(v=>Array.from({length:v.n},(_,i)=>[P(v,i*E.giron,0),P(v,i*E.giron,E.large)])),fleches:E.volees.map(v=>[P(v,2,E.large/2),P(v,(v.n-1)*E.giron,E.large/2)])}}
let telecharger=null;
// Dans Claude, la visionneuse enregistre les fichiers. Ouverte seule dans un navigateur, la page s'en charge elle-même.
const seule=(()=>{try{return window.top===window}catch{return false}})();
const TYPE={pdf:'application/pdf',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',json:'application/json'},typeDe=nom=>TYPE[nom.split('.').pop()];
function enregistrer(nom,octets){const u=URL.createObjectURL(new Blob([octets],{type:typeDe(nom)})),a=document.createElement('a');a.href=u;a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
const boutonsPdf=()=>{const ok=!!telecharger||seule;$('c-pdf').hidden=$('f-pdf').hidden=$('c-excel').hidden=!ok;$('c-sans').hidden=ok};boutonsPdf();
const propre=t=>t.replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/ +/g,' ').trim(),doigts_=matchMedia('(pointer:coarse)').matches;
// Un fichier prêt s'enregistre ; sur un téléphone ou une tablette, il peut aussi partir aussitôt par courriel ou par message.
let dernier=null;
const envoyable=()=>{try{if(!dernier||!seule||!doigts_)return null;const f=new File([dernier.octets],dernier.nom,{type:typeDe(dernier.nom)});return navigator.canShare?.({files:[f]})?f:null}catch{return null}};
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,installee=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
async function livrer(nom,octets,quoi){
 if(!telecharger&&!seule)return;dernier={nom,octets};$('f-envoyer').hidden=!envoyable();
 // Dans l'application installée d'un iPhone, un téléchargement mène à un aperçu sans retour : la feuille d'envoi sert alors à enregistrer.
 if(ios&&installee()){const f=envoyable();if(f)try{await navigator.share({files:[f]});dit(`${quoi} est prêt.`);return}catch(e){if(e?.name==='AbortError'){dit('Enregistrement annulé.');return}}}
 if(!telecharger){enregistrer(nom,octets);dit(`${quoi} est dans vos téléchargements.`);return}
 try{await telecharger.save({filename:nom,data:octets.buffer});dit(`${quoi} est prêt.`)}catch(e){dit({declined:'Enregistrement annulé.',rate_limited:'Une demande est déjà ouverte : réessayez dans un instant.',host_unavailable:'Cette application ne peut pas enregistrer de fichier : ouvrez la page dans un navigateur.'}[e?.code]||'Le fichier n’a pas pu être enregistré ici.')}
}
$('f-envoyer').onclick=()=>{const f=envoyable();if(f)navigator.share({files:[f],title:f.name.replace(/\.\w+$/,'')}).catch(e=>{if(e?.name!=='AbortError')dit('L’envoi a été refusé par l’appareil : le fichier reste dans vos téléchargements.')})};
const nomFichier=(quoi,d,ext)=>propre((quoi==='commande'?'Commande':'Fiches de chantier')+' - '+[d.nom,quoi==='commande'?d.partie:partie().nom].filter(Boolean).join(' - '))+'.'+ext;
const pdf=quoi=>{const d=donnees();livrer(nomFichier(quoi,d,'pdf'),Fiches[quoi](d),'Le fichier PDF')};
$('c-pdf').onclick=()=>pdf('commande');$('f-pdf').onclick=()=>pdf('chantier');
// Le classeur : la commande, la liste de coupe de chaque mur et les ouvertures, en nombres prêts à reprendre dans un autre tableur.
function classeur(){
 const d=donnees(),f=parFormules(),T=(v,s)=>({v,s}),tetes=l=>l.map(v=>T(v,/^(Net|À commander|Quantité|Longueur, po|Largeur|Hauteur|Appui)/.test(v)?11:2)),E=d.entreprise,rond=(v,n=2)=>Math.round(v*10**n)/10**n;
 const haut=titre=>[[T(titre,1)],...[[E.nom,E.contact,E.rbq&&'RBQ '+E.rbq],[d.infos.client&&'Client : '+d.infos.client,d.infos.adresse,d.infos.no&&'Projet '+d.infos.no]].map(l=>l.filter(Boolean).join(', ')).filter(Boolean).map(t=>[T(t,10)]),[T(`${d.nom}, ${d.date}. ${d.resume}.`,10)],...d.alertes.map(t=>[T(t,7)])];
 const C=[...haut('Liste de coupe'),[]],O=[...haut('Ouvertures brutes'),[]];
 // Une feuille par façon de compter : la commande affichée d'abord, l'autre ensuite.
 const feuille=(titre,groupes,perte)=>{const A=[...haut(titre+(d.partie?', '+d.partie:'')),[T(perte,10)],[]],fige=A.push(tetes(f?['Groupe','Article','Règle','Quantité','Unité']:['Groupe','Article','Précision','Net','À commander','Unité']));
  for(const g of groupes)for(const l of g.lignes)A.push(f?[g.titre,l.nom,T(l.note,6),T(rond(l.t),Number.isInteger(l.t)?8:9),l.u]:l.t==null?[g.titre,l.nom,T(l.note,7),'',T('à confirmer',7),'']:[g.titre,l.nom,T(l.note,l.doute?7:6),rond(l.n,l.d),T(rond(l.t,l.d),l.d?9:8),l.u||(/^Panneau|^Sous-plancher|^Plancher du palier/.test(l.nom)?'feuilles':'un.')]);return{fige,lignes:A,largeurs:f?[26,46,46,12,10]:[24,44,44,12,14,10]}};
 const parA=d.parArticle,F1=feuille('Commande',d.commande,d.perte),autre=f?null:feuille(parA?'Commande par partie':'Commande par article',parA?commande():parArticle(),d.perte.replace(/ Appliquée au total.*$/,'')+(parA?'':' Appliquée au total de chaque article.'));
 const fiC=C.push(tetes(['Niveau','Mur','Longueur du mur','Pièce','Quantité','Longueur','Longueur, po'])),fiO=O.push(tetes(['Niveau','Mur','Ouverture','Largeur, po','Hauteur, po','Appui, po','Du coin gauche']));
 for(const N of d.niveaux)for(const m of N.murs){const nom=m.titre.replace(/ du (rez|sous|\d).*$/,'');if(!m.beton)for(const c of m.coupe)C.push([N.titre||NIVEAU[0],nom,m.cote,c.nom,T(c.n,8),c.long,Math.round(c.l*16)/16]);
  for(const o of m.ouvertures)O.push([N.titre||NIVEAU[0],nom,nomBaie(o),o.l,o.tete-o.bas,o.bas,D.pieds(o.a)])}
 return Xlsx.classeur([{nom:parA?'Par article':'Commande',...F1},...(autre?[{nom:parA?'Par partie':'Par article',...autre}]:[]),...(C.length>fiC?[{nom:'Liste de coupe',largeurs:[18,18,18,30,11,16,14],fige:fiC,lignes:C}]:[]),...(O.length>fiO?[{nom:'Ouvertures',largeurs:[18,18,24,13,13,12,18],fige:fiO,lignes:O}]:[])],'Gracieuseté de Constructo AI, constructoai.ca')}
$('c-excel').onclick=()=>{const d=donnees();livrer(nomFichier('commande',d,'xlsx'),classeur(),'Le classeur Excel')};

// ── En-tête des documents : l'entreprise reste sur l'appareil, le client et l'adresse suivent le plan ──
const entreprise=()=>{let e=null;try{e=JSON.parse(localStorage.getItem('charpente-entreprise'))}catch{}return Object.fromEntries(['nom','contact','rbq'].map(c=>[c,String(e?.[c]??'').slice(0,60)]))};
function entete_(){const e=entreprise(),i=etat.infos;for(const c of['nom','contact','rbq'])$('i-'+c).value=e[c];for(const c of['client','adresse','no'])$('i-'+c).value=i[c];$('i-resume').textContent=[e.nom,i.client].filter(Boolean).join(', ')||'à remplir, au besoin'}
for(const c of['nom','contact','rbq'])$('i-'+c).oninput=e=>{try{localStorage.setItem('charpente-entreprise',JSON.stringify({...entreprise(),[c]:e.target.value.trim()}))}catch{}resumeEntete()};
for(const c of['client','adresse','no'])$('i-'+c).oninput=e=>{etat.infos={...etat.infos,[c]:e.target.value.trim()};resumeEntete();memoriser()};
const resumeEntete=()=>{$('i-resume').textContent=[entreprise().nom,etat.infos.client].filter(Boolean).join(', ')||'à remplir, au besoin'};
for(const g of document.querySelectorAll('[data-perte]'))g.onclick=e=>{const b=e.target.closest('button');if(!b)return;etat.perte={...etat.perte,[g.dataset.perte]:+b.dataset.x};montrer();if(etat.forme)quantites();memoriser()};

// ── Réglages de construction ──
const choix=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;f(+b.dataset.x);montrer();calculer();memoriser()};
for(const[g,c]of[['s-t','t'],['s-prof','prof'],['s-ep','ep']])choix(g,v=>{etat.sol={...etat.sol,[c]:v};if(c==='t'&&etat.forme)etat.vue=sorteDe(etat.niv)?'poutrelles':'contour'});
choix('s-sens',v=>poser(etat.niv,{sens:v}));choix('E',v=>etat.E=v);choix('H',v=>poser(etat.niv,{H:v}));
// Un étage neuf arrive avec son escalier, placé là où il ne gêne rien ; il se déplace ensuite du doigt.
function monterEsc(){if(!etat.forme||!x||resolu.erreurs.length)return;for(const k of ordre())if(dessus(k)!=null&&!etat.niveaux[k].esc&&!etat.niveaux[k].sansEsc){calculer();poser(k,{esc:proposerEsc(k)})}}
// La vue reste où elle est : un avis dit ce qui s'est ajouté et y mène.
const voirEsc=k=>()=>{fermerClavier();if(!ordre().includes(k)||dessus(k)==null)return;onglet('plan');etat.niv=k;etat.mur=0;etat.vue='escalier';montrer();cotes();fiche();escalier_();dessiner();statut();scrollTo({top:0,behavior:'smooth'});memoriser()};
choix('b-n',v=>{const a=etat.bat.n;etat.bat={...etat.bat,n:v};if(etat.niv<3&&etat.niv>=v)etat.niv=v-1;monterEsc();if(etat.forme&&v>a)annoncer(`${v-a>1?'Deux étages ajoutés, avec leurs escaliers':`${NIVEAU[v-1][0].toUpperCase()+NIVEAU[v-1].slice(1)} ajouté, avec son escalier`}. Chaque étage suit le contour du rez-de-chaussée.`,'Voir',voirEsc(v-2))});
choix('b-ss',v=>{const a=etat.bat.ss;etat.bat={...etat.bat,ss:v};if(!v&&etat.niv===SS)etat.niv=0;monterEsc();if(etat.forme&&v&&!a)annoncer('Sous-sol ajouté, avec son escalier et des fenêtres proposées.','Voir',voirEsc(SS))});
choix('b-chauffe',v=>etat.bat={...etat.bat,chauffe:v});choix('b-beton',v=>etat.bat={...etat.bat,beton:v});choix('b-ep',v=>etat.bat={...etat.bat,ep:v});choix('b-et',v=>etat.bat={...etat.bat,et:v});

// ── Fiche de l'escalier ──
const faitsEsc=E=>{const l=t=>D.pieds(Math.round(t*16)/16);return[['Hauteur à franchir',l(E.h)],['Contremarches',`${E.n} de ${hautPouces(E.r)}`],['Marches',`${E.volees.reduce((s,v)=>s+v.n-1,0)}, giron de ${D.pouces(E.giron)}`],['Emprise',`${l(E.emprise.x1-E.emprise.x0)} × ${l(E.emprise.y1-E.emprise.y0)}`],[E.trous.length>1?'Trémie, en deux parties':'Trémie',E.trous.map(t=>`${l(t.x1-t.x0)} × ${l(t.y1-t.y0)}`).join(' et ')],...E.volees.map((v,i)=>[E.volees.length>1?`Limons, volée ${i+1}`:'Limons',`${E.limons} de ${l(v.limon)}`]),...(E.palier?[['Palier',`à ${l(E.zPalier)}, ${l(E.palier.x1-E.palier.x0+(E.volees[0].u[0]?.75:0))} × ${l(E.palier.y1-E.palier.y0+(E.volees[0].u[1]?.75:0))}`]]:[])]};
function escalier_(){
 const k=etat.niv,E=bati?.niv[k]?.esc,vu=!!etat.forme&&mode()==='escalier';$('b-escalier').hidden=!vu;if(!vu)return;
 $('x-titre').textContent=`Escalier, du ${NIVEAU[k]} au ${NIVEAU[dessus(k)]}`;$('x-reglages').hidden=!E;$('x-ajouter').hidden=!!E;if(!E){$('x-alerte').textContent='';return}
 const e=E.src,presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)};
 $('x-alerte').textContent=E.defauts.join(' ');presse('x-forme',e.forme);presse('x-gauche',e.gauche?1:0);presse('x-sens',e.sens);presse('x-large',e.large);presse('x-giron',e.giron);$('l-gauche').hidden=$('l-avant').hidden=!e.forme;
 $('x-n').textContent=`${E.n} de ${hautPouces(E.r)}`;$('x-n-').disabled=E.n<=E.mini;$('x-n+').disabled=E.n>=E.mini+4;
 $('x-avant').textContent=`après ${E.volees[0].n}`;$('x-avant-').disabled=E.volees[0].n<=2;$('x-avant+').disabled=E.volees[0].n>=E.n-2;
 $('x-faits').innerHTML=faitsEsc(E).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
// Un changement de forme garde l'escalier là où il est : son centre, et les murs auxquels il est collé.
const changerEsc=o=>{const E=bati.ici.esc;poser(etat.niv,{esc:{...E.src,p:partDe(E.c),...o}});calculer();memoriser()},choixEsc=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&bati?.ici.esc)changerEsc(f(+b.dataset.x))};
choixEsc('x-forme',v=>({forme:v,avant:0}));choixEsc('x-gauche',v=>({gauche:v}));choixEsc('x-sens',v=>({sens:v}));choixEsc('x-large',v=>({large:v}));choixEsc('x-giron',v=>({giron:v}));
for(const s of[-1,1]){const c=s<0?'-':'+';$('x-n'+c).onclick=()=>{const E=bati.ici.esc;changerEsc({n:E.n+s})};$('x-avant'+c).onclick=()=>{const E=bati.ici.esc;changerEsc({avant:E.volees[0].n+s})}}
$('x-ajouter').onclick=()=>{poser(etat.niv,{esc:proposerEsc(etat.niv),sansEsc:0});calculer();memoriser()};
$('x-retirer').onclick=()=>{poser(etat.niv,{esc:null,sansEsc:1});calculer();memoriser()};
// Les murs de la cage : un mur intérieur le long de chaque côté fermé de l'escalier, sauf là où un mur se trouve déjà.
$('x-cage').onclick=()=>{
 const E=bati.ici.esc,N=bati.ici,[a,b]=E.volees,l=E.large,P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t],fin=v=>(v.n-1)*E.giron+.75,bas=0,S=[];
 if(!b)S.push([P(a,bas,0),P(a,fin(a),0),-1],[P(a,bas,l),P(a,fin(a),l),1]);
 else{const L=E.palier,tour=a.u[0]*b.u[0]+a.u[1]*b.u[1]<-.5,f=fin(a),pr=f-.75+l,larg=tour?Math.abs((L.x1-L.x0)*a.e[0]+(L.y1-L.y0)*a.e[1]):l;S.push([P(a,bas,0),P(a,pr,0),-1]);S.push([P(a,pr,0),P(a,pr,tour?larg:l+fin(b)),'bout']);if(tour)S.push([P(a,pr,larg),P(a,pr-l-(b.n-1)*E.giron,larg),1]);else S.push([P(a,bas,l),P(a,f-.75,l),1],[P(b,0,0),P(b,fin(b),0),'retour'])}
 const faces=D.facesDe(resolu,N.Z,epDe(etat.niv)),mx=Math.max(...resolu.pts.map(p=>p[0]),1),my=Math.max(...resolu.pts.map(p=>p[1]),1),neufs=[],e=3.5;
 for(const[p,q]of S){const c=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?0:90,m=g?[1,0]:[0,1],dehors=[1,-1].find(s=>!E.corps.some(B=>{const t=[c[0]+m[0]*s*3,c[1]+m[1]*s*3];return t[0]>B.x0&&t[0]<B.x1&&t[1]>B.y0&&t[1]<B.y1}));if(!dehors)continue;
  const pos=[c[0]+m[0]*dehors*.05,c[1]+m[1]*dehors*.05];let libre=1e9;for(const F_ of faces){const w=g?[F_.p[0],F_.q[0]]:[F_.p[1],F_.q[1]],v=g?[F_.p[1],F_.q[1]]:[F_.p[0],F_.q[0]],o=g?pos[1]:pos[0];if(Math.abs(w[0]-w[1])>.01||Math.min(...v)>o||Math.max(...v)<o)continue;const d=(w[0]-(g?pos[0]:pos[1]))*dehors;if(d>-.3)libre=Math.min(libre,d)}
  if(libre<e+2)continue;const o=[m[0]*dehors*e/2,m[1]*dehors*e/2],A=[p[0]+o[0],p[1]+o[1]],B=[q[0]+o[0],q[1]+o[1]],[u,v]=(g?A[1]<B[1]:A[0]<B[0])?[A,B]:[B,A];neufs.push({f:[u[0]/mx,u[1]/my,v[0]/mx,v[1]/my],g,c:[0,0],e,p:0})}
 if(!neufs.length){$('x-alerte').textContent='Chaque côté de l’escalier longe déjà un mur.';return}
 poser(etat.niv,{cloisons:[...(ici().cloisons||[]),...neufs]});calculer();memoriser();
};

// ── Onglets ──
function onglet(o){if(etat.o===o&&!$(o==='plan'?'p-plan':'scene').hidden)return;etat.o=o;const m=o==='maison';$('p-plan').hidden=m;scene.hidden=!m;$('c-plan').hidden=m;$('c-maison').hidden=!m;
 for(const b of $('onglets').children)b.setAttribute('aria-pressed',b.dataset.o===o);if(m){fermerClavier();sale=true}else{arreter();for(const p of equipe)p.postMessage({t:'stop'});dessiner()}statut();boutonsRetour();memoriser()}
$('onglets').onclick=e=>{const b=e.target.closest('button');if(b)onglet(b.dataset.o)};
let vues3d=0;$('voir').onclick=()=>{onglet('maison');scrollTo({top:0,behavior:'smooth'});if(!matchMedia('(prefers-reduced-motion:reduce)').matches)jouer()};

// ── Soleil ──
const points=['au nord','au nord-est','à l’est','au sud-est','au sud','au sud-ouest','à l’ouest','au nord-ouest'];
function eclairer(){if(!x)return;x.c_soleil(etat.j,etat.h,mem.t,5);ciel=[...F(mem.t,5)];const[h,a,l,c]=ciel;
 $('soleil').textContent=(h>0?`Soleil à ${nf(h)}° de hauteur, ${points[Math.round(a/45)%8]}. `:'Le soleil est couché : la lampe de chantier prend le relais. ')+`Lever à ${heureDe(l)}, coucher à ${heureDe(c)}. Le haut du plan est au nord, à la latitude du sud du Québec (45,3°).`}

// ── Atelier : répartition du calcul de l'image entre les cœurs ──
const N=borne((navigator.hardwareConcurrency||4)-1,1,6);
let equipe=[],id=0,attente=0,sale=false,repos=0,echelle=1,envoi=null,visible=false,net=0,compte={};
function demander(apercu){
 const b=scene.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(!bati||b.width<8)return;
 let z=apercu?echelle:dpr;z=Math.min(z,Math.sqrt((apercu?3.4e5:9e5)/(b.width*b.height)));
 const w=Math.max(8,Math.round(b.width*z)),h=Math.max(8,Math.round(b.height*z));
 // À l'intérieur, on se tient au niveau affiché. Dehors, la nuit, la lampe brille à un niveau hors sol. Au sous-sol, elle reste allumée le jour.
 const dedans=etat.cad===1,niveau=dedans||etat.niv!==SS?etat.niv:0;
 const msg={t:'image',id:++id,apercu,w,h,cle:bati.cle,pieces,contour:bati.contour,pignons:bati.pignons,baies:bati.bt,cloisons:bati.ct,escaliers:bati.et,options:bati.o,av:etat.av/100,niveau,lampe:ciel[0]<3.5||dedans&&niveau===SS?niveau+1:0,j:etat.j,heure:etat.h,loupe:loupes.vue,cad:etat.cad,tour:etat.tour,site:dedans?dessus(niveau)==null?-.2:-.05:etat.cad===2?1.18:etat.site,max:200};
 compte={};attente=apercu?equipe.length:0;envoi={apercu,id:msg.id,donnees:new ImageData(w,h)};if(apercu)scene.removeAttribute('data-net');
 for(const p of equipe)p.postMessage(msg);
}
function recevoir(ev){
 const m=ev.data;if(m.t==='panne'){panne(m.m);return}
 if(m.t!=='bande'||!envoi||m.id!==envoi.id)return;
 const src=new Uint8ClampedArray(m.b),L=8*m.w*4,O=envoi.donnees.data;
 for(let g=0,s=0;s<src.length;g++){O.set(src.subarray(s,s+L),(g*equipe.length+m.k)*L);s+=L}
 compte[m.k]=m;const tous=Object.values(compte);if(tous.length<equipe.length)return;
 const debit=nf(tous.reduce((a,b)=>a+b.rayons/b.ms,0)/1000,1)+' M rayons/s',c=envoi.apercu?$('apercu'):$('fin'),g=c.getContext('2d');
 if(c.width!==m.w||c.height!==m.h){c.width=m.w;c.height=m.h}g.putImageData(envoi.donnees,0,0);
 if(envoi.apercu){const ms=Math.max(...tous.map(b=>b.ms));if(ms>48&&echelle>.55)echelle*=.86;else if(ms<16&&echelle<1)echelle=Math.min(1,echelle*1.1);attente=0;repos=performance.now();if(etat.o==='maison')$('stat').textContent='Aperçu, '+debit}
 else{net=Math.min(...tous.map(b=>b.ech));if(net>=3)scene.setAttribute('data-net','');if(etat.o==='maison')$('stat').textContent=(net>=200?'Image terminée, ':`Affinage ${net}/200, `)+debit}
}
let film=null;
function arreter(){if(film){film=null;$('lever').removeAttribute('data-jeu');$('lever').lastElementChild.textContent='Lever la charpente'}}
function jouer(){film={t0:performance.now(),tour:etat.tour,fixe:etat.cad===2};$('lever').setAttribute('data-jeu','');$('lever').lastElementChild.textContent='Arrêter';if(etat.cad===1){etat.cad=0;montrer()}film.tour=etat.tour}
$('lever').onclick=()=>film?arreter():jouer();
function battre(t){
 requestAnimationFrame(battre);if(!visible||!equipe.length||etat.o!=='maison')return;
 if(film&&!attente){const u=borne((t-film.t0)/9000,0,1);etat.av=Math.round(800*u)/10;if(!film.fixe)etat.tour=film.tour-1.5*(1-u)*(1-u);montrer();statut();sale=true;if(u>=1){arreter();memoriser()}}
 if(sale&&!(envoi?.apercu&&attente)){sale=false;demander(true)}
 else if(!sale&&!film&&envoi?.apercu&&!attente&&t-repos>140)demander(false);
}
let prise=null;
scene.addEventListener('pointerdown',e=>{if(e.target.closest('button')||pince.vue)return;arreter();prise={x:e.clientX,y:e.clientY,tour:etat.tour,site:etat.site};scene.setPointerCapture(e.pointerId)});
scene.addEventListener('pointermove',e=>{if(!prise)return;etat.tour=prise.tour+(prise.x-e.clientX)/scene.clientWidth*(etat.cad===1?-2.2:3.6)/loupes.vue.k;if(e.pointerType==='mouse')etat.site=borne(prise.site+(e.clientY-prise.y)/500,.04,1.1);sale=true});
for(const f of['pointerup','pointercancel'])scene.addEventListener(f,()=>{if(prise){prise=null;memoriser()}});
scene.addEventListener('keydown',e=>{const d={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(!d||e.target!==scene)return;e.preventDefault();arreter();etat.tour+=d;sale=true});
$('vues').onclick=e=>{const b=e.target.closest('button');if(!b)return;arreter();const v=+b.dataset.v;loupes.vue={k:1,x:0,y:0};$('z-vue').lastElementChild.hidden=true;if(v!==etat.cad){if(v===2){etat.tourExt=etat.tour;etat.tour=0}else if(etat.cad===2)etat.tour=etat.tourExt??.62}etat.cad=v;montrer();sale=true;memoriser()};
$('moments').onclick=e=>{const b=e.target.closest('button');if(!b)return;arreter();const l=ciel[2],c=ciel[3];etat.h=Math.round(borne({matin:l+1.4,midi:(l+c)/2,soir:c-1.3,nuit:c+1.5}[b.dataset.m],4,23)*20)/20;eclairer();montrer();sale=true;memoriser()};

// ── Mémoire : reprise après une mise à jour de la page, et au retour sur cet appareil ──
const instantane=()=>({...etat,o:etat.o}),plan_=()=>Object.fromEntries(PLAN.map(c=>[c,etat[c]]));
// ── Annuler et rétablir ── Chaque geste garde l'état d'avant ; les retouches qui se suivent de près ne comptent que pour une.
let passe=[],futur=[],tenu=null,touche_=0;
const boutonsRetour=()=>{const g=$('z-retour');g.hidden=etat.o!=='plan'||!passe.length&&!futur.length;g.firstElementChild.disabled=!passe.length;g.lastElementChild.disabled=!futur.length};
const noter=()=>{const p=JSON.stringify(plan_());if(p===tenu)return;const t=performance.now();if(tenu!=null&&(t-touche_>600||!passe.length)){passe.push(tenu);if(passe.length>80)passe.shift()}if(tenu!=null)futur=[];tenu=p;touche_=t;boutonsRetour()};
const oublier=()=>{passe=[];futur=[];tenu=JSON.stringify(plan_());boutonsRetour()};
function revenir(de,vers){if(!de.length)return;cible=null;fermerClavier();vers.push(tenu);tenu=de.pop();touche_=0;const p=JSON.parse(tenu);for(const c of PLAN)etat[c]=p[c];traits=[];ouvert=null;if(!ordre().includes(etat.niv))etat.niv=0;if(etat.partie!=='tout'&&etat.partie!=='toit'&&!ordre().includes(+etat.partie))etat.partie='tout';calculer();entete_();memoriser();boutonsRetour()}
$('z-retour').onclick=e=>{const b=e.target.closest('button');if(b)+b.dataset.r<0?revenir(passe,futur):revenir(futur,passe)};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='range'||!$('projets').hidden)return;const t=e.key.toLowerCase(),r=t==='y'||t==='z'&&e.shiftKey;if(t!=='z'&&t!=='y')return;e.preventDefault();r?revenir(futur,passe):revenir(passe,futur)});
const memoriser=()=>{noter();window.claude?.hot?.snapshot(instantane);try{localStorage.setItem('charpente-2',JSON.stringify(instantane()))}catch{}Projets.sauver(plan_(),bati&&etat.forme?bati.aire:0)};
const rappel=()=>{try{return JSON.parse(localStorage.getItem('charpente-2'))}catch{return null}};

// ── Vos plans ──
// Un plan d'avant les étages gardait ses ouvertures, ses murs intérieurs, le sens des poutrelles et la hauteur des murs à la racine.
const moderne=p=>!p||p.niveaux?p:{...p,niveaux:[{baies:p.baies??null,cloisons:p.cloisons??null,esc:null,sens:p.sol?.sens??null,H:p.H===9?9:8},...[1,2,3].map(niveauVide)]};
function charger(p){loupes.plan={k:1,x:0,y:0};loupes.vue={k:1,x:0,y:0};$('z-vue').lastElementChild.hidden=true;const d=JSON.parse(DEFAUT),q=moderne(p);for(const c of PLAN)etat[c]=q?.[c]??d[c];assainir();etat.niv=etat.mur=0;etat.partie='tout';etat.vue='contour';traits=[];ouvert=null;ancien=null;$('outils').dataset.k='';montrer();calculer();eclairer();entete_();oublier()}
// Une reprise venue d'une version antérieure peut porter d'autres valeurs.
function assainir(){
 const dans=(v,l,d)=>l.includes(v)?v:d;etat.E=dans(etat.E,[12,16,24],16);etat.S=borne(Math.round(etat.S)||6,3,12);
 const nb=Number.isFinite,F_=etat.forme,nc=F_?.v?.length;
 if(F_&&!(nc>=3&&nc<=80&&F_.l0?.length===nc&&(F_.a||F_.d)?.length===nc&&F_.l0.every(v=>nb(v)&&v>0)&&F_.v.every(v=>v==null||nb(v)&&v>=0)&&(F_.a||F_.d).every(nb)&&(!F_.d||F_.d.length===nc&&F_.d.every(nb)))){etat.forme=etat.pig=null;etat.niveaux=null}
 else if(F_)etat.pig=Array.isArray(etat.pig)&&etat.pig.length===nc?etat.pig.map(v=>v?1:0):null;
 const haut_=v=>v==null||nb(v)&&v>=12&&v<=240,baie_=b=>Number.isInteger(b?.m)&&b.m>=0&&[b.a,b.l,b.bas].every(nb)&&haut_(b.haut)&&haut_(b.h)&&(b.t==null||b.t==='garage'),cloison_=c=>Array.isArray(c?.f)&&c.f.length===4&&c.f.every(nb)&&Array.isArray(c.c)&&nb(c.g)&&[c.d,c.s,c.l].every(v=>v==null||nb(v))&&(c.portes==null||Array.isArray(c.portes)&&c.portes.length<9&&c.portes.every(p=>nb(p?.a)&&nb(p.l)&&haut_(p.haut)));
 const sens=v=>v===0||v===1?v:null,e_=e=>{if(!Array.isArray(e?.p)||!e.p.every(Number.isFinite))return null;const a=q=>q&&(q.s===1||q.s===-1)&&Number.isFinite(q.d)?{s:q.s,d:q.d}:null;return{...ESCALIER,p:e.p.slice(0,2),x:a(e.x),y:a(e.y),sens:dans(e.sens,[0,1,2,3],0),forme:dans(e.forme,[0,1,2],0),gauche:e.gauche?1:0,large:borne(+e.large||36,30,60),giron:borne(+e.giron||10.25,10,14),n:borne(Math.round(e.n)||0,0,40),avant:borne(Math.round(e.avant)||0,0,40)}};
 etat.niveaux=[0,1,2,3].map(k=>{const q=etat.niveaux?.[k]||{},a=!!etat.forme;return{baies:a&&Array.isArray(q.baies)?q.baies.filter(baie_).slice(0,150):null,cloisons:a&&Array.isArray(q.cloisons)&&q.cloisons.length?q.cloisons.filter(cloison_).slice(0,60):null,esc:a?e_(q.esc):null,...(q.sansEsc?{sansEsc:1}:{}),sens:sens(q.sens),H:q.H===9?9:8}});
 const b=etat.bat||{};etat.bat={n:dans(b.n,[1,2,3],1),ss:b.ss?1:0,chauffe:b.chauffe===0?0:1,et:dans(b.et,[1,2],1),beton:dans(b.beton,[90,96,108],96),ep:dans(b.ep,[8,10],8),hors:borne(Math.round(b.hors)||12,6,48)};
 const q=etat.sol||{};etat.sol={t:dans(q.t,[0,1,2],0),prof:dans(q.prof,[9.5,11.875,14,16],11.875),ep:dans(q.ep,[12,16,19.2,24],16),portee:borne(Math.round(q.portee)||20,10,30)};
 const c=etat.corniche||{};etat.corniche={egout:borne(Math.round(c.egout??16),0,36),rive:borne(Math.round(c.rive??16),0,24)};
 etat.infos=Object.fromEntries([['client',60],['adresse',90],['no',30]].map(([c,n])=>[c,String(etat.infos?.[c]??'').slice(0,n)]));
 const r=etat.reponses||{};etat.reponses={trappes:dans(r.trappes,[0,1,2,3],null),canexel:dans(r.canexel,[0,1],null)};
 const p=etat.perte||{};etat.perte=Object.fromEntries(['bois','panneaux','enveloppe'].map(c=>[c,dans(p[c],[0,5,10,15],10)]));if(!ordre().includes(etat.niv))etat.niv=0}
const titre=()=>{$('p-nom').textContent=Projets.courant?.nom||'Charpente'};
let ouvertMenu=null,phase='';
function vignette(f){try{const r=D.resoudre(f),m=Math.max(...r.pts.flat(),1),k=34/m;return`<svg viewBox="-3 -3 40 40" aria-hidden="true"><path d="${r.pts.map((p,i)=>(i?'L':'M')+(p[0]*k).toFixed(1)+' '+(34-p[1]*k).toFixed(1)).join('')}Z"/></svg>`}catch{return'<svg viewBox="0 0 40 40"></svg>'}}
function plans(){
 const L=Projets.liste(),c=Projets.courant?.id,ul=$('pr-liste');ul.replaceChildren(...L.map(p=>{const li=document.createElement('li');li.dataset.id=p.id;if(p.id===c)li.setAttribute('aria-current','true');
  li.innerHTML=`<button class="ouvrir">${p.plan?.forme?vignette(p.plan.forme):''}<span><b></b><small></small></span></button><button class="plus" aria-label="Options" aria-expanded="${ouvertMenu===p.id}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/><circle cx="16" cy="10" r="2"/></svg></button>`;
  li.querySelector('b').textContent=p.nom;li.querySelector('small').textContent=`${nf(p.aire||0)} pi²${p.plan?.bat?.n>1?`, ${p.plan.bat.n} étages`:''}${p.plan?.bat?.ss?', sous-sol':''}, modifié le ${new Intl.DateTimeFormat('fr-CA',{day:'numeric',month:'long'}).format(new Date(p.maj))}`;
  if(ouvertMenu===p.id){const m=document.createElement('div');m.className='menu';m.innerHTML=phase==='nom'?'<input type="text" maxlength="60" aria-label="Nom du plan" autocomplete="off"><button data-a="ok">Enregistrer</button>':phase==='efface'?'<span>Supprimer ce plan ?</span><button data-a="oui">Supprimer</button><button data-a="non">Garder</button>':`<button data-a="nom">Renommer</button><button data-a="copie">Dupliquer</button>${seule?'<button data-a="envoi">Envoyer</button>':''}<button data-a="efface">Supprimer</button>`;li.append(m);const i=m.querySelector('input');if(i){i.value=p.nom;i.onkeydown=e=>{if(e.key==='Enter')m.querySelector('button').click()};queueMicrotask(()=>{i.focus();i.select()})}}
  return li}));
 $('pr-note').textContent=(L.length?'':'Aucun plan enregistré : dessinez un contour, il s’enregistre de lui-même. ')+({compte:'Vos plans sont conservés dans votre compte, en privé, et sur cet appareil.',plein:'L’espace de votre compte est plein : les nouveaux plans restent sur cet appareil.'}[Projets.lieu]||'Vos plans sont conservés sur cet appareil.')
  // Safari vide les sites laissés sans visite ; l'application de l'écran d'accueil y échappe, mais elle commence vide.
  +(ios&&seule&&!installee()?' Safari efface toutefois ceux d’un site laissé longtemps sans visite (30 jours, ou 7 jours avant iOS 18). Pour les garder : touchez « Sauvegarder mes plans », ajoutez la page à l’écran d’accueil (Partager, puis « Sur l’écran d’accueil »), et ouvrez-y la sauvegarde.':'');
}
// Envoyer un plan : la feuille d'envoi du téléphone, sinon le lien est copié, sinon il s'affiche pour être copié à la main.
const etatPlans=(t,lien)=>{const e=$('pr-etat');e.textContent=insecable(t);if(lien){const i=document.createElement('input');i.readOnly=true;i.value=lien;i.setAttribute('aria-label','Lien du plan');e.append(i);i.focus();i.select()}};
async function envoyer(id){const p=Projets.liste().find(p=>p.id===id);if(!p?.plan?.forme){etatPlans('Ce plan est encore vide : dessinez d’abord un contour.');return}
 const d=JSON.parse(DEFAUT),u=await Partage.lien({nom:p.nom,plan:Object.fromEntries(Object.entries(p.plan).filter(([c,v])=>JSON.stringify(v)!==JSON.stringify(d[c])))});
 if(doigts_&&navigator.share)try{await navigator.share({title:p.nom,text:`Plan de charpente « ${p.nom} »`,url:u});return}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(u);etatPlans('Le lien est copié : collez-le dans un courriel ou un message. Le plan voyage dans le lien lui-même.')}catch{etatPlans('Copiez ce lien pour envoyer le plan :',u)}}
async function recevoirPlan(){const r=seule&&Partage.recu();if(!r)return;history.replaceState(null,'',location.pathname+location.search);
 try{const d=await Partage.deballer(r),q={...JSON.parse(DEFAUT),...Object.fromEntries(PLAN.filter(c=>d?.plan?.[c]!=null).map(c=>[c,d.plan[c]]))};charger(q);if(!etat.forme||!bati)throw new Error('vide');
  Projets.recevoir(d.nom,plan_(),bati.aire);oublier();onglet('plan');titre();scrollTo({top:0});annoncer(`Plan reçu : « ${nomPlan()} ». Il est gardé dans vos plans, sur cet appareil.`)}
 catch{const c=Projets.courant;charger(c?.plan||null);annoncer('Ce lien est incomplet ou abîmé : demandez qu’on vous le renvoie.')}}
addEventListener('hashchange',()=>{if(x)recevoirPlan()});
$('pr-sauver').onclick=()=>{const l=Projets.exporter();if(!l.length){etatPlans('Il n’y a pas encore de plan à sauvegarder.');return}const d=new Date(),n=`Plans de charpente - ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,o=Partage.fichier(l),fait=`${l.length>1?`Vos ${l.length} plans sont`:'Votre plan est'} dans le fichier « ${n} ». Gardez-le en lieu sûr.`;
 if(telecharger)telecharger.save({filename:n,data:o.buffer}).then(()=>etatPlans(fait),()=>etatPlans('Le fichier n’a pas pu être enregistré ici.'));else{enregistrer(n,o);etatPlans(fait)}};
$('pr-fichier').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const r=Projets.importer(await Partage.lire(f)),s=n=>n>1?'s':'';plans();etatPlans(r.ajout||r.maj?[r.ajout&&`${r.ajout} plan${s(r.ajout)} ajouté${s(r.ajout)}`,r.maj&&`${r.maj} remplacé${s(r.maj)} par une version plus récente`].filter(Boolean).join(', ')+'.':'Tous les plans de ce fichier étaient déjà ici.');if(r.maj&&Projets.courant)charger(Projets.courant.plan)}catch{etatPlans('Ce fichier n’est pas une sauvegarde de plans.')}};
const fermerPlans=()=>{$('projets').hidden=true;ouvertMenu=null;phase='';etatPlans('');$('projet').focus()};
$('projet').onclick=()=>{fermerClavier();plans();$('projets').hidden=false;$('pr-fermer').focus()};$('pr-fermer').onclick=fermerPlans;$('projets').onclick=e=>{if(e.target===$('projets'))fermerPlans()};
$('pr-nouveau').onclick=()=>{Projets.nouveau();charger(null);onglet('plan');titre();fermerPlans();scrollTo({top:0})};
$('pr-liste').onclick=e=>{const b=e.target.closest('button'),li=e.target.closest('li');if(!b||!li)return;const id=li.dataset.id,a=b.dataset.a;
 if(b.classList.contains('ouvrir')){charger(Projets.choisir(id));onglet('plan');titre();fermerPlans();scrollTo({top:0});return}
 if(b.classList.contains('plus')){ouvertMenu=ouvertMenu===id?null:id;phase=''}
 else if(a==='envoi'){ouvertMenu=null;etatPlans('');envoyer(id)}else if(a==='nom'||a==='efface')phase=a;else if(a==='ok'){Projets.renommer(id,li.querySelector('input').value);ouvertMenu=null;phase=''}
 else if(a==='copie'){Projets.dupliquer(id);ouvertMenu=null}else if(a==='non'){phase=''}
 else if(a==='oui'){const c=Projets.courant?.id===id;Projets.supprimer(id);ouvertMenu=null;phase='';if(c)charger(null)}
 titre();plans()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('projets').hidden)fermerPlans()});

// ── Sans réseau ── La page se garde sur l'appareil ; une version plus récente se propose, sans jamais recharger toute seule.
// `reste` : l'avis attend une réponse au lieu de s'effacer après quelques secondes.
function annoncer(t,bouton,f,reste){const a=$('avis'),[s,b]=a.children;s.textContent=insecable(t);b.hidden=!bouton;b.textContent=bouton||'';b.onclick=()=>{a.hidden=true;f?.()};a.hidden=false;clearTimeout(annoncer.z);if(!reste)annoncer.z=setTimeout(()=>a.hidden=true,bouton?14000:9000)}
$('avis').lastElementChild.onclick=()=>{$('avis').hidden=true};
function horsReseau(){
 const n=$('pr-installe');
 const pret=()=>{n.hidden=false;n.textContent='La page est gardée sur cet appareil : elle s’ouvre et calcule même sans réseau.'};
 let demande_=null,choisi=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();demande_=e;$('pr-installer').hidden=false});addEventListener('appinstalled',()=>{$('pr-installer').hidden=true});
 $('pr-installer').onclick=async()=>{if(!demande_)return;demande_.prompt();await demande_.userChoice;demande_=null;$('pr-installer').hidden=true};
 if(!seule||!('serviceWorker'in navigator)||!(location.protocol==='https:'||/[?&]horsligne\b/.test(location.search)))return;
 const S_=navigator.serviceWorker;S_.addEventListener('controllerchange',()=>{if(choisi)location.reload()});
 S_.register('sw.js').then(r=>{
  const proposer=()=>annoncer('Une nouvelle version de la page est prête.','Mettre à jour',()=>{choisi=true;(r.waiting||r.active).postMessage('remplacer')},true),suivre=w=>w?.addEventListener('statechange',()=>{if(w.state==='installed'&&S_.controller)proposer();else if(w.state==='activated')pret()});
  if(r.active)pret();if(r.waiting&&S_.controller)proposer();suivre(r.installing);r.addEventListener('updatefound',()=>suivre(r.installing));
  let vu=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-vu>36e5){vu=Date.now();r.update().catch(()=>{})}})}).catch(()=>{})}

// ── Démarrage ──
function panne(m){if(scene.dataset.panne)return;scene.dataset.panne=1;for(const p of equipe)p.terminate?.();equipe=[];
 const i=new Image();i.src='affiche.jpg';i.alt='Charpente de bois au soleil d’hiver, calculée par le module Blood';$('fin').after(i);
 $('stat').parentNode.style.whiteSpace='normal';
 // Sans WebAssembly, rien ne se calcule : on montre l’image seule. Sinon, le dessin et les quantités restent disponibles.
 if(!x){onglet('maison');$('onglets').hidden=$('c-maison').hidden=true}
 $('vues').hidden=true;
 $('stat').textContent=x?'L’image 3D ne peut pas être calculée ici : en voici une calculée d’avance. Le dessin et les quantités fonctionnent.':ios?'Le calcul demande iOS 16.4 ou plus : voici une image calculée d’avance. Mettez cet appareil à jour (Réglages, Général), ou ouvrez la page sur un autre.':'Ce navigateur ne peut pas faire le calcul (WebAssembly) : voici une image calculée d’avance. Pour dessiner, mettez-le à jour ou ouvrez la page dans un autre.';console.warn(m)}
async function demarrer(module){
 const code=$('ouvrier').textContent;let url;try{url=URL.createObjectURL(new Blob([code+';ouvrier(self)'],{type:'text/javascript'}))}catch{}
 const essai=await new Promise(r=>{try{const w=new Worker(url),z=setTimeout(()=>r(null),4000);w.onerror=()=>{clearTimeout(z);r(null)};w.onmessage=e=>{clearTimeout(z);r(e.data.t==='pret'?w:null)};w.postMessage({t:'init',module,k:0,n:N})}catch{r(null)}});
 if(essai){const t=[essai];await Promise.all(Array.from({length:N-1},(_,i)=>new Promise(r=>{const w=new Worker(url);w.onmessage=e=>e.data.t==='pret'&&r();w.postMessage({t:'init',module,k:i+1,n:N});t.push(w)})));for(const w of t)w.onmessage=recevoir;equipe=t}
 else{const s=document.createElement('script');s.textContent=code;document.body.append(s);const c=new MessageChannel(),port={postMessage:(d,t)=>c.port1.postMessage(d,t||[])};ouvrier(port);
  const w={postMessage:d=>port.onmessage({data:d})};await new Promise(r=>{c.port2.onmessage=e=>e.data.t==='pret'&&r();w.postMessage({t:'init',module,k:0,n:1})});c.port2.onmessage=recevoir;equipe=[w]}
}
const oeil=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v===visible)return;visible=v;if(!v)for(const p of equipe)p.postMessage({t:'stop'});else if(!envoi||envoi.apercu||net<60)sale=true});oeil.observe(scene);
const taille=new ResizeObserver(()=>{sale=true;dessiner()});taille.observe(scene);taille.observe($('p-plan'));
const tailleE=new ResizeObserver(()=>{if(etat.forme&&x&&bati)fiche()});tailleE.observe($('elev').parentNode);
async function ouvrir(donnees){
 const d=moderne(donnees&&donnees.E?donnees:rappel()),neuf=!d;if(d){for(const c in etat)if(d[c]!=null)etat[c]=d[c];if(d.tourExt!=null)etat.tourExt=d.tourExt;
assainir()}
 Projets.ouvrir(q=>{if(q==='recharge'&&x)charger(Projets.courant.plan);titre();if(!$('projets').hidden)plans()});if(Projets.courant?.plan?.forme){const q=moderne(Projets.courant.plan);for(const c of PLAN)etat[c]=q[c]??etat[c];assainir()}
 try{
  const module=await WebAssembly.compile(await(await fetch('charpente.wasm')).arrayBuffer());
  x=new WebAssembly.Instance(module,{}).exports;if(x.__wasm_call_ctors)x.__wasm_call_ctors();
  const al=reserver,t=al(64);x.c_tailles(t,5);const T=[...U(t,5)];
  mem={tp:T[0],ta:T[4],c:al(2048),g:al(1024),t:al(8192),b:al(65536),k:al(16384),s:al(1024),o:al(128),q:al(440000),i:al(512),e:al(168000),a:al(T[4]*300),p:al(T[0]*CP)};
  if(neuf){x.c_soleil(etat.j,12,mem.t,5);etat.h=Math.round((F(mem.t,5)[3]-1.55)*20)/20}
  montrer();calculer();eclairer();entete_();oublier();const o=etat.o;etat.o='';onglet(o||'plan');titre();await recevoirPlan();horsReseau();
  window.claude?.use?.('downloads').then(d=>{telecharger=d;boutonsPdf()},()=>{});
  requestAnimationFrame(battre);await demarrer(module);sale=true;
 }catch(e){panne(e)}
}
dessiner();window.claude?.hot?.ready?window.claude.hot.ready(ouvrir):ouvrir(window.claude?.hot?.data);

// ── Code et mesures ──
const colorer=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|\b(namespace|pub|priv|fn|let|if|else|for|in|while|loop|match|return|break|continue|struct|enum|const|test|assert|mut|move|is|true|false)\b/g,(m,c,s,k)=>c?`<span class="c">${c}</span>`:s?`<span class="s">${s}</span>`:`<span class="k">${k}</span>`);
fetch('blood/index.json').then(r=>r.json()).then(I=>{
 $('faits').innerHTML=I.faits.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('');
 $('sources').innerHTML=I.sources.map(([n,d,l])=>`<details data-f="${n}"><summary>${d}<small>${n}.blood, ${l} lignes</small></summary><button class="bouton" style="margin-bottom:10px">Copier</button><pre><code>Chargement…</code></pre></details>`).join('');
 for(const d of $('sources').children){let texte='';d.addEventListener('toggle',async()=>{if(!d.open||texte)return;try{texte=await(await fetch('blood/'+d.dataset.f+'.txt')).text();d.querySelector('code').innerHTML=colorer(texte)}catch{d.querySelector('code').textContent='Le fichier n’a pas pu être chargé.'}});
  const b=d.querySelector('.bouton');b.onclick=()=>texte&&navigator.clipboard.writeText(texte).then(()=>{b.textContent='Copié';setTimeout(()=>b.textContent='Copier',1500)},()=>{b.textContent='Copie refusée'})}
}).catch(()=>{});
})();
