// La page : gestes, cotes, fiches et affichage. Tous les calculs de charpente viennent du moteur.
// Une fonction, pas un simple bloc : avant iOS 17.4, les fonctions déclarées dans un bloc n'en voient pas les constantes.
(()=>{
const $=i=>document.getElementById(i),D=window.Dessin,scene=$('scene'),svg=$('plan');
const decimales=[],nf=(v,d=0)=>(decimales[d]||=new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d,minimumFractionDigits:d})).format(v);
const borne=(v,a,b)=>Math.min(b,Math.max(a,v)),liste=t=>t.length<2?t.join(''):t.slice(0,-1).join(', ')+' et '+t[t.length-1];
const NOIR='http://www.w3.org/2000/svg';
const mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],longs=[31,28,31,30,31,30,31,31,30,31,30,31];
const dateDe=j=>{let m=0;while(j>longs[m])j-=longs[m++];return(j===1?'1er':j)+' '+mois[m]};
const heureDe=h=>{const t=Math.round(h*60);return Math.floor(t/60)+' h '+String(t%60).padStart(2,'0')};
const auj=new Date(),jourAuj=borne(longs.slice(0,auj.getMonth()).reduce((a,b)=>a+b,0)+Math.min(auj.getDate(),longs[auj.getMonth()]),1,365);
// Les niveaux : 0 pour le rez-de-chaussée, 1 et 2 pour les étages, 3 pour le sous-sol. Chacun garde ses ouvertures, ses murs
// intérieurs, l'escalier qui en part, le sens de ses poutrelles et la hauteur de ses murs. Ses murs portent les lettres du rez-de-chaussée :
// `rec` dit de combien chacun recule par rapport au niveau du dessous (ou du rez-de-chaussée, pour le sous-sol), en pouces, ou sur quel mur il
// s'aligne ({s: lettre}) ; `exi`, lesquels existent déjà ; `pig`, lesquels portent le pignon d'un toit bas ; `hauts`, la hauteur propre à certains ;
// `joints`, où l'on a coupé ceux qui partent de l'usine.
const SS=3,GR=4,NIVEAU=['rez-de-chaussée','2e étage','3e étage','sous-sol','grenier'],COURT=['RDC','2e','3e','Sous-sol','Grenier'];
const niveauVide=()=>({baies:null,cloisons:null,esc:null,sens:null,H:8,rec:null,exi:null,pig:null,hauts:null,joints:null,sansEsc:0});
// Le recul d'usage de la charpente, de la face du béton à celle des poteaux, en pouces ; et jusqu'où il peut aller.
const RECUL=1.125,BORNES_RECUL=[0,4];
let etat={o:'plan',vue:'contour',niv:0,forme:null,pig:null,niveaux:[0,1,2,3].map(niveauVide),bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,murs:5.5,usine:0,long:Sections.LONG,haut:Sections.HAUT,sl:0,se:0,recul:RECUL,lin:1},sol:{t:0,prof:11.875,ep:16,portee:20,conduit:24},perte:{bois:10,panneaux:10,enveloppe:10},corniche:{egout:16,rive:16},infos:{client:'',adresse:'',no:''},reponses:{trappes:null,canexel:null},ville:'',neige:null,croupe:0,finition:[0,0,0,1,0,0],plafond:null,plat:null,grenier:null,pentes:null,mur:0,ec:0,liste:'plan',partie:'tout',E:16,S:6,Sb:null,av:80,h:14.6,j:jourAuj,cad:0,tour:.62,site:.1};
// Le format d'un plan : un de plus chaque fois qu'un réglage neuf y entre. Un lien le dit, et une page gardée d'une version d'avant voit ainsi qu'elle
// perdrait une partie du plan : elle propose de se mettre à jour avant de l'ouvrir.
const FORMAT=1;
const PLAN=['forme','pig','niveaux','bat','sol','E','S','Sb','perte','corniche','infos','reponses','ville','neige','croupe','finition','plafond','plat','grenier','pentes'],DEFAUT=JSON.stringify(Object.fromEntries(PLAN.map(c=>[c,etat[c]])));
const EXEMPLE={d:[0,1,2,3],l0:[384,288,384,288],v:[384,288,384,288]};
const ici=()=>etat.niveaux[etat.niv];
// Remplace un niveau par une copie modifiée : l'historique des plans garde l'ancien intact.
const poser=(k,o)=>{etat.niveaux=etat.niveaux.map((q,i)=>i===k?{...q,...o}:q)};
// Les escaliers qui partent d'un niveau : le principal, `esc`, puis les autres, `escs`. Sans autre, le plan ne garde rien de plus.
// Les plus grands plans : ouvertures et pièces nommées d'un niveau. Le module numérote 256 murs par niveau, ceux du contour compris : les murs intérieurs
// ont ce que le contour laisse. `omis` : ce qu'un plan trop grand a perdu en s'ouvrant ; la page le dit.
const MAX_BAIES=400,MAX_PIECES=300,MURS_NIVEAU=256,maxMurs=()=>MURS_NIVEAU-(etat.forme?.v.length||0),PLEIN=()=>`Un niveau compte au plus ${MURS_NIVEAU} murs, contour compris, soit ${maxMurs()} murs intérieurs dans ce plan`;
let omis=[];
// Des murs intérieurs de plus à un niveau. Quand ils n'y tiennent pas tous, aucun ne s'ajoute, et la page le dit.
const ajouterMurs=(k,neufs)=>{const l=[...(etat.niveaux[k].cloisons||[]),...neufs];if(l.length<=maxMurs()){poser(k,{cloisons:l});return true}
 annoncer(`${neufs.length>1?'Ces murs ne sont pas ajoutés':'Ce mur n’est pas ajouté'} au ${NIVEAU[k]}. ${PLEIN()}.`);return false};
// La place, en nombres, des longues listes que rend le module : poutrelles, fermes, charges, terrasses.
const ZONE=440000;
const MAX_ESC=6,escsDe=k=>{const q=etat.niveaux[k];return[q.esc,...(q.escs||[])].filter(Boolean)},
 poserEscs=(k,L,o)=>{etat.niveaux=etat.niveaux.map((q,i)=>{if(i!==k)return q;const{escs,...r}=q;return{...r,...o,esc:L[0]||null,...(L.length>1?{escs:L.slice(1)}:{})}})},
 // Change celui de rang `i`, ou l'ajoute à la fin.
 poserEsc=(k,i,e)=>{const L=escsDe(k);L[Math.min(i,L.length)]=e;poserEscs(k,L)},
 // L'escalier qu'on règle parmi ceux qui partent du niveau affiché ; son nom, avec son numéro s'il n'est pas seul.
 escIci=()=>{const L=bati?.ici.departs||[];return L[Math.min(etat.ec||0,L.length-1)]||null},noEsc=E=>bati.niv[E.k].departs.length>1?` ${E.rang+1}`:'',nomEsc=E=>`scalier${noEsc(E)} du ${NIVEAU[E.k]} au ${NIVEAU[dessus(E.k)]}`;
const ordre=()=>[...(etat.bat.ss?[SS]:[]),...Array(etat.bat.n).keys()],plusieurs=()=>etat.bat.n>1||!!etat.bat.ss;
const dessus=k=>k===SS?0:k+1<etat.bat.n?k+1:null,dessous=k=>k===0?(etat.bat.ss?SS:null):k===SS?null:k-1;
// Le niveau sur lequel un autre repose ; le sous-sol se compare au rez-de-chaussée.
// Un étage peut avoir sa propre forme ; le sous-sol aussi, tant qu'il reste sous le rez-de-chaussée.
const propre_=k=>k>0;
const appuiDe=k=>k===SS||k===1?0:k-1,dernier_=()=>etat.bat.n-1;
// Sorte du plancher d'un niveau : 0 pour une dalle, 1 pour des poutrelles ajourées, 2 pour des poutrelles en I.
const sorteDe=k=>k===SS?0:k===0?(etat.bat.ss&&!etat.sol.t?1:etat.sol.t):etat.sol.t||etat.bat.et,planchers=()=>ordre().filter(k=>sorteDe(k));
// L'épaisseur des murs du contour, en pouces : le béton du sous-sol ; ailleurs, des poteaux en 2 × `gros()`.
const epDe=k=>k===SS?etat.bat.ep:etat.bat.murs,gros=()=>etat.bat.murs===3.5?4:6,POTEAU={8:92.625,9:104.625,10:116.625};
// La hauteur des murs d'un niveau : 8, 9 ou 10 pi, en poteaux précoupés, ou une mesure en pouces, du plancher au dessus de la sablière.
const poteauDe=k=>k===SS?etat.bat.beton-7:POTEAU[etat.niveaux[k].H]??etat.niveaux[k].H-4.5,hautMur=k=>poteauDe(k)+4.5,ditH=k=>POTEAU[etat.niveaux[k].H]?etat.niveaux[k].H+' pi':D.pieds(etat.niveaux[k].H);
const a_=t=>plusieurs()?t:'';

// ── Réglettes ──
const rubans={
 // Au-delà de 100, la maison se finit : ce n'est qu'une image, rien ne s'ajoute aux quantités.
 av:{nom:'Avancement du chantier',min:0,max:125,pas:.5,n:25,g:[],dit:v=>v>=125?'maison finie':v>100?((etat.cad===1?FINITION_DEDANS:FINITION).find(([f])=>v<=f)||['','finition'])[1].replace(/^(bardeaux|corniches)/,motToit):(etapes().find(e=>v<=e.f*100+.01)||{nom:'panneaux'}).nom},
 h:{nom:'Heure',min:4,max:23,pas:.05,n:19,g:[6,9,12,15,18,21].map(h=>[h,h+' h']),dit:heureDe},
 j:{nom:'Date',min:1,max:365,pas:1,n:12,g:'JFMAMJJASOND'.split('').map((l,i)=>[15.2+i*30.4,l]),dit:dateDe},
 S:{nom:'Pente du toit',min:3,max:12,pas:1,n:9,g:[3,6,9,12].map(v=>[v,v+'/12']),dit:v=>v+'/12'},
 Sb:{nom:'Pente du toit bas',min:3,max:12,pas:1,n:9,g:[3,6,9,12].map(v=>[v,v+'/12']),dit:v=>v+'/12'+(etat.Sb==null&&!etat.plat?', comme le grand toit':''),lire:()=>etat.Sb??etat.S,ecrire:v=>etat.Sb=v},
 // La pente du second versant, quand les deux ne sont pas pareilles.
 S2:{nom:'Pente de l’autre versant',min:3,max:12,pas:1,n:9,g:[3,6,9,12].map(v=>[v,v+'/12']),dit:v=>v+'/12',lire:()=>etat.pentes?.p??etat.S,ecrire:v=>etat.pentes={...etat.pentes,p:v}},
 // Elle ne monte pas plus haut que celle du toit ; celle d'un plateau, qui finit avant le milieu, est libre.
 pp:{nom:'Pente du plafond',min:.5,max:5.5,pas:.5,n:10,g:[],dit:v=>Plafond.ditPente(v)+(etat.plafond?.p==null?', la moitié du toit':''),lire:()=>Plafond.pente(etat.plafond||{},etat.S),ecrire:v=>etat.plafond={...etat.plafond,p:v}},
 platp:{nom:'Portée permise',min:10,max:48,pas:1,n:19,g:[10,20,30,40].map(v=>[v,v+' pi']),dit:v=>v+' pi'+(ToitPlat.propose(etat.plat,'portee')?', proposée':''),lire:()=>ToitPlat.mesure(etat.plat,'portee')/12,ecrire:v=>etat.plat={...etat.plat,portee:v*12}},
 hors:{nom:'Béton hors du sol',min:6,max:48,pas:1,n:14,g:[12,24,36,48].map(v=>[v,v+' po']),dit:v=>v+' po',lire:()=>etat.bat.hors,ecrire:v=>etat.bat={...etat.bat,hors:v}},
 egout:{nom:'Corniche aux égouts',min:0,max:36,pas:1,n:18,g:[0,12,24,36].map(v=>[v,v+' po']),dit:v=>v?v+' po':'aucune',lire:()=>etat.corniche.egout,ecrire:v=>etat.corniche={...etat.corniche,egout:v}},
 rive:{nom:'Corniche aux pignons',min:0,max:24,pas:2,n:12,g:[0,8,16,24].map(v=>[v,v+' po']),dit:v=>v<4?'au ras du mur':v+' po',lire:()=>etat.corniche.rive,ecrire:v=>etat.corniche={...etat.corniche,rive:v}},
 portee:{nom:'Portée permise',min:10,max:30,pas:1,n:20,g:[10,15,20,25,30].map(v=>[v,v+' pi']),dit:v=>v+' pi',lire:()=>etat.sol.portee,ecrire:v=>etat.sol={...etat.sol,portee:v}}};
const FINITION=[[106,'bardeaux'],[111,'fenêtres et portes'],[117,'revêtement'],[120,'moulures'],[125,'corniches et abords']],
 // Ce qu'en voit le visiteur, du dedans.
 FINITION_DEDANS=[[106,'bardeaux'],[115,'gypse et plafonds'],[122,'planchers et boiseries'],[125,'corniches et abords']];
// Un toit plat n'a ni bardeaux, ni corniches.
const motToit=m=>!bati?.plat?m:m==='bardeaux'?penches().length?'couverture':'membrane du toit':penches().length?'corniches, couronnement':'couronnement';
const reperes=r=>r.g.map(([v,t])=>`<i style="--f:${(v-r.min)/(r.max-r.min)}">${t}</i>`).join('');
for(const [id,r] of Object.entries(rubans)){
 $('r-'+id).className='ruban';
 $('r-'+id).innerHTML=`<label for="${id}">${r.nom}</label><output id="o-${id}" for="${id}"></output><span class="piste" style="--n:${r.n}"><span>${reperes(r)}</span><input type="range" id="${id}" min="${r.min}" max="${r.max}" step="${r.pas}"></span>`;
 $(id).addEventListener('input',e=>{arreter();if(r.ecrire)r.ecrire(+e.target.value);else etat[id]=+e.target.value;if(['S','Sb','S2','portee','egout','rive','hors','pp','platp'].includes(id))calculer();if(id==='h'||id==='j')eclairer();montrer();if(id==='av')statut();sale=true;memoriser()});
}
// Les étapes du chantier, dans l'ordre, avec leur début et leur fin sur la réglette (de 0 à 1).
const NOM_ETAPES=['poutrelles','sous-plancher','lisses','murs','sablières','cloisons','escalier'];
const etapes=()=>bati?[...bati.ordre.flatMap(k=>NOM_ETAPES.map((nom,e)=>({k,e,i:k*7+e,nom:nom+(bati.ordre.length>1?', '+NIVEAU[k]:'')}))),{e:7,i:28,nom:'toit'},{e:8,i:29,nom:'panneaux'},...(terB().length||lucB().length?[{e:9,i:30,nom:[lucB().length>1?'lucarnes':lucB().length?'lucarne':'',terB().length?bati.ter.length>1?'terrasses':bati.ter[0].nom.toLowerCase():''].filter(Boolean).join(' et ')}]:[])].map(e=>({...e,d:bati.infos[30+e.i*2],f:bati.infos[31+e.i*2]})).filter(e=>e.f>e.d):[];
function marques(){const E=etapes(),fin=[...E.filter(e=>e.e===7).map(e=>[(e.d+e.f)*50,e.nom]),[112.5,'finition']];
 if(bati.ordre.length<2)return[...E.filter(e=>[0,3,5].includes(e.e)).map(e=>[(e.d+e.f)*50,e.e?e.nom:'plancher']),...fin];
 return[...bati.ordre.flatMap(k=>{const l=E.filter(e=>e.k===k),d=l[0]?.d,f=l[l.length-1]?.f;return f-d>.08?[[(d+f)*50,COURT[k]]]:[]}),...fin]}
const choixNiveaux=(id,visible)=>{const h=$(id);h.hidden=!visible;if(!visible)return;const l=ordre();h.style.setProperty('--n',l.length);if(h.dataset.l!==l.join()){h.dataset.l=l.join();h.innerHTML=l.map(k=>`<button data-n="${k}">${COURT[k]}</button>`).join('')}for(const b of h.children)b.setAttribute('aria-pressed',+b.dataset.n===etat.niv)};
// Le plafond du dernier étage : ce qu'on demande, ce que le toit en permet, et ce qu'il reste à faire aux murs de pignon.
const longAile=()=>{const P=bati?.toits.at(-1)?.pts||[[0,0],[0,0]];return bati?.plafond.long||Math.max(...[0,1].map(a=>Math.max(...P.map(p=>p[a]))-Math.min(...P.map(p=>p[a]))))},
 // Le garage que le même toit couvre, et l'étendue qui le laisse de côté. Un mur mitoyen est ouvert quand le plafond monte des deux côtés de lui ; là où il redevient plat, la cloison
 // d'aplomb prolonge le mur, et rien ne passe.
 garagesHauts=()=>{const L=bati.plafond.forme?bati.niv[bati.der].P.pieces.filter(p=>!p.gaine):[];return L.some(p=>!p.garage)?L.filter(p=>p.garage):[]},
 mursOuverts=()=>{const k=bati.der,N=bati.niv[k],s=sousPente(k);return s?N.Z.filter((z,j)=>{if(!z.ok||z.poutre)return false;const c=N.P.pieces.filter(p=>!p.gaine&&p.faces.some(f=>f.z===j)),p=N.profils[z.i],e=z.e/2+1,monte=[-e,e].map(d=>s.aplomb([z.x0-z.u[1]*d,z.y0+z.u[0]*d,z.x1-z.u[1]*d,z.y1+z.u[0]*d]));return c.some(p=>p.garage)&&c.some(p=>!p.garage)&&Math.min(...monte)-(p?Hauteurs.aire(p,z.L)-hautMur(k)*z.L:0)>72}).map(z=>String(z.k+1)):[]},
 sansGarage=()=>{const G=garagesHauts(),R=bati.plafond,le=q=>Plafond.auLong(R,...q);return G.length?Plafond.sansGarage(bati.dispo.filter(f=>f.toit===bati.toits.at(-1).i&&f.sorte!==Fermes.PIGNON).map(f=>le([(f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2])).sort((p,q)=>p-q),G.map(p=>{const L=p.t.flatMap(t=>[[t.a0,t.y0],[t.b0,t.y0],[t.a1,t.y1],[t.b1,t.y1]]).map(le);return[Math.min(...L),Math.max(...L)]}),longAile()):null},
 pignonsBas=()=>{const N=bati.niv[bati.der];return bati.plafond.murs.map(i=>N.c.noms[i]).sort((a,b)=>a-b)};
function reglerPlafond(){
 const q=etat.plafond,v=!!etat.forme&&!!bati&&!fautes.length&&!bati.plat,presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)};$('l-plafond').hidden=!v;$('d-plafond').hidden=!v||!q;if(!v)return;presse('b-plafond',q?q.f:0);if(!q)return;
 const r=rubans.pp,m=q.f===Plafond.PLATEAU?12:Math.max(1,etat.S-.5,q.p??0);if(r.max!==m||!r.g.length){r.max=m;r.g=Array.from({length:12},(_,i)=>i+1).filter(v=>v<=m&&(m<7||v%3===0)).map(v=>[v,v+'/12']);$('pp').max=m;$('pp').parentNode.style.setProperty('--n',r.n=(m-r.min)*2);$('pp').previousElementSibling.innerHTML=reperes(r)}
 presse('b-etendue',q.de!=null?1:0);$('m-etendue').hidden=q.de==null;$('b-pde').firstElementChild.textContent=`du bout ${Plafond.bout(bati.plafond)}, de`;$('b-pde').lastElementChild.textContent=D.pieds(q.de??0);$('b-pa').lastElementChild.textContent=D.pieds(q.a??0);
 $('m-plafond').hidden=q.f===Plafond.CISEAUX;$('b-montee').hidden=q.f!==Plafond.PLATEAU;$('b-cote').lastElementChild.textContent=D.pieds(Plafond.mesure(q,'cote'));$('b-montee').lastElementChild.textContent=D.pouces(Plafond.mesure(q,'montee'));
 const R=bati.plafond,N=bati.niv[bati.der],bas=R.forme?pignonsBas().map(D.lettre):[],s=bas.length>1;$('n-plafond').classList.toggle('faux',!R.forme);$('m-charniere').hidden=!bas.length;$('n-plafond-murs').hidden=!R.forme;
 if(bas.length){$('b-charniere').textContent=`Monter ${s?'les murs':'le mur'} ${liste(bas)} d’un trait`;$('n-charniere').textContent=insecable(`${s?'Les pignons':'Le pignon'} ${liste(bas)} ${s?'s’arrêtent':'s’arrête'} à la hauteur du niveau : sous ce plafond, le mur et la ferme posée dessus font une charnière. Mieux vaut ${s?'les':'le'} monter d’un trait jusqu’au toit.`)}
 $('n-plafond').textContent=insecable(mesure_(!R.forme?Plafond.refus(R,q,etat.S):`${Plafond.decrire(R)} ${Plafond.separation(R)}`.trim()));
 $('n-plafond-murs').textContent=insecable(`${N.Z.some(z=>z.ok&&!z.poutre)?'Les murs intérieurs gardent leur hauteur ; « Suivre le toit », dans la fiche d’un mur, le mène sous ce plafond. ':''}${garagesHauts().some(p=>sousPente(bati.der).pente(p.t)>1)?'Ce plafond passe aussi au-dessus du garage : « Une partie » l’arrête au mur qui le sépare de la maison. ':''}Membrures, pente permise et attaches : à confirmer par le fabricant des fermes et son ingénieur.`)}
// ── Toit plat ── `etat.plat` garde ce qu'on en a choisi, et rien d'un toit en pente ; `bati.plat`, ce que le module en a fait. Il couvre le dernier étage : les toits bas
// gardent leur pente.
const platIci=()=>!!bati?.plat&&etat.niv===bati.der,penches=()=>bati.toits.filter(T=>!T.plat);
function reglerPlat(){
 const q=etat.forme&&etat.plat,bas=!!bati&&penches().length>0,presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)};
 $('d-plat').hidden=!q;$('r-S').hidden=!!q;for(const i of['r-egout','r-rive','n-rive'])$(i).hidden=!!q&&!bas;if(!q)return;
 const h=ToitPlat.mesure(q,'h'),P=bati?.plat,f=formes[bati?.der],dit=c=>ToitPlat.propose(q,c)?', proposé'+(c==='h'?'':'e'):'';presse('b-tt',ToitPlat.mesure(q,'t'));presse('b-tep',ToitPlat.mesure(q,'ep'));
 $('b-parapet').firstElementChild.textContent='parapet, du dessus du pontage'+dit('h');$('b-parapet').lastElementChild.textContent=h?D.pouces(h):'aucun';$('b-tprof').firstElementChild.textContent='hauteur de la charpente'+dit('prof');$('b-tprof').lastElementChild.textContent=D.pouces(ToitPlat.mesure(q,'prof'));
 if(P){presse('b-tsens',P.sens);if(f){const L=D.reperes(f);[0,1].forEach(i=>$('b-tsens').children[i].textContent=L[i]!=null?D.lettre(L[i]):i?'↕':'↔')}$('n-plat').textContent=insecable(mesure_(`${ToitPlat.decrire(q,P)}${P.appuis.length?' D’un mur à l’autre, c’est plus long que la portée permise : la ligne orange du plan, vue « Toit », montre où il faut un mur porteur ou une poutre.':''}${bas?' Un toit bas garde sa pente et ses corniches.':''}`))}
 $('n-plat-reste').innerHTML=`À prévoir en plus :<ul>${ToitPlat.aPrevoir(q).map(t=>`<li>${insecable(t)}</li>`).join('')}</ul>`}
// La pièce dans le toit : ses mesures, d'office ou choisies, ce que le toit en permet, et ce qu'il reste à confirmer.
function reglerGrenier(){
 const q=etat.grenier,v=!!etat.forme&&!!bati&&!fautes.length&&!bati.plat,presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)};$('l-grenier').hidden=!v;$('d-grenier').hidden=!v||!q;if(!v)return;presse('b-grenier',q?1:0);if(!q)return;
 const R=bati.grenier,dire=(b,t,v)=>{$(b).firstElementChild.textContent=insecable(t);$(b).lastElementChild.textContent=v},bout=Grenier.bout(R);
 dire('b-glarge',q.large==null?'largeur de la pièce, d’office':'largeur de la pièce',R.large?D.pieds(R.large):q.large?D.pieds(q.large):'à choisir');dire('b-ghaut',q.haut==null?'hauteur du plafond, d’office':'hauteur du plafond',R.fait||q.haut?D.pieds(R.fait?R.haut:q.haut):'à choisir');
 presse('b-entrait',q.e??0);presse('b-gpartie',q.a!=null?1:0);$('m-gpartie').hidden=q.a==null;dire('b-gde',`du bout ${bout}, de`,D.pieds(q.de??0));dire('b-ga','à',D.pieds(q.a??0));
 for(const k of[0,1]){const f=R.fenetres[k]||q.f?.[k]||null,l=R.fait&&R.sortes[k]===0;$('l-gf'+k).hidden=!l;$('m-gf'+k).hidden=!l||!f;if(!l)continue;$('t-gf'+k).textContent=`Fenêtre du pignon ${Grenier.du(Grenier.bouts(R)[k])}`;presse('b-gf'+k,f?1:0);if(f)[...$('m-gf'+k).children].forEach((b,i)=>b.lastElementChild.textContent=D.pouces(f[i]))}
 const pente=!R.fait&&R.pente?Grenier.voulue(R):0;$('m-gpente').hidden=!(pente>etat.S&&pente<=rubans.S.max);$('b-gpente').textContent=`Mettre le toit à ${pente}/12`;
 $('n-grenier').classList.toggle('faux',!R.fait);$('n-grenier').textContent=insecable(mesure_(R.fait?[Grenier.decrire(R),Grenier.debout(R),...Grenier.ditBouts(R,q),Grenier.ditLucarnes(lucsDuGrenier())].filter(Boolean).join(' '):Grenier.refus(R,q,etat.S,Pentes.estMansarde(bati.pentes))));$('n-grenier-voir').hidden=!R.fait;
 $('n-grenier-voir').textContent=insecable(mesure_(Grenier.aRegler(usageDit()==='logement')))}
// Les pentes des deux versants : ce qu'on demande, et ce que le toit en permet. La réglette du toit garde celle du premier mur, dans l'ordre des lettres.
const murDe=i=>D.lettre(bati.niv[bati.der].c.noms[i]);
// Les formes qu'on a quittées, et la largeur du plus large pignon du toit principal, en pouces.
let laissees={};const largePignon=()=>{const T=bati?.toits.at(-1);return T?Math.max(0,...T.sortes.map((s,i)=>{const p=T.pts[i],q=T.pts[(i+1)%T.pts.length];return s===1?Math.hypot(q[0]-p[0],q[1]-p[1]):0})):0};
function reglerPentes(){
 const q=etat.pentes,v=!!etat.forme&&!!bati&&!fautes.length&&!bati.plat,R=v&&q?bati.pentes:null,M=q?.f===Pentes.MANSARDE,L=R?.portee?[...R.cotes].sort((a,b)=>a-b).map(murDe):null;
 $('l-pentes').hidden=!v||!q&&versants()===1;for(const b of $('b-pentes').children)b.setAttribute('aria-pressed',+b.dataset.x===(q?q.f:0));
 $('r-S').firstElementChild.textContent=!L?rubans.S.nom:M?'Pente du haut':`Pente du versant ${L[0]}`;$('r-S2').hidden=!L;$('m-bris').hidden=!L||!M;if(M)$('b-bris').lastElementChild.textContent=D.pieds(q.b);
 if(L){$('r-S2').firstElementChild.textContent=M?'Pente du bas':`Pente du versant ${L[1]}`;const r=rubans.S2,[a,z]=Pentes.BORNES[q.f];if(r.min!==a||r.max!==z){r.min=a;r.max=z;r.n=z-a;r.g=(M?[8,12,16,20,24]:[3,6,9,12]).map(v=>[v,v+'/12']);$('S2').min=a;$('S2').max=z;$('S2').parentNode.style.setProperty('--n',r.n);$('S2').previousElementSibling.innerHTML=reperes(r)}}
 const C=corniche_();$('m-corniche').hidden=!C;if(C){const s=C.cotes.length>1;$('n-corniche').textContent=insecable(Plafond.lier(`À ${Pentes.ditPente(C.pente)}, une corniche de ${etat.corniche.egout} po descend de ${D.pouces(Math.round(C.chute*16)/16)} devant le mur : elle couvre le haut des ouvertures ${s?'des murs':'du mur'} ${liste(C.cotes.map(i=>murDe(R.cotes[i])).sort())}. ${C.large?`À ${C.large} po ou moins, elles restent dégagées.`:'Même courte, elle les couvre : baissez-les, ou montez les murs.'}`));$('b-corniche').hidden=!C.large;$('b-corniche').textContent=`Ramener la corniche à ${C.large} po`}
 $('n-pentes').hidden=!R;if(R){$('n-pentes').classList.toggle('faux',!R.forme&&R.raison!==7);$('n-pentes').textContent=insecable(Plafond.lier(R.forme?`${Pentes.decrire(R,murDe)} ${q.f===Pentes.MANSARDE&&q.p>Pentes.RAIDE?`À plus de ${Pentes.RAIDE}/12, la pose des bardeaux est à confirmer par leur fabricant. `:''}Fermes à confirmer par leur fabricant et son ingénieur.`:Pentes.refus(R,q,etat.S)))}}
// La corniche qui couvrirait le haut des ouvertures, sous une pente raide.
function corniche_(){const R=bati?.pentes;if(!etat.pentes||!R?.forme||fautes.length)return null;const k=bati.der,N=bati.niv[k];return Pentes.corniche(R,etat.corniche.egout,R.cotes.map(i=>({haut:hautMur(k),tete:Math.max(0,...N.baies.filter(b=>b.i===i&&!b.hors).map(b=>b.tete))})))}
function montrer(){
 if(bati)rubans.av.g=marques();$('av').previousElementSibling.innerHTML=reperes(rubans.av);reglerPlafond();reglerPlat();reglerGrenier();reglerPentes();
 for(const [id,r] of Object.entries(rubans)){const v=r.lire?r.lire():etat[id];$(id).value=v;$('o-'+id).textContent=r.dit(v);$(id).setAttribute('aria-valuetext',r.dit(v))}
 const presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)},b=etat.bat,k=etat.niv,t=sorteDe(k);
 presse('b-n',b.n);presse('b-ss',b.ss?1:0);presse('b-chauffe',b.chauffe);presse('b-murs',b.murs);presse('b-lin',b.lin);ditLinteaux();presse('b-usine',b.usine);ditUsine();presse('b-beton',b.beton);presse('b-ep',b.ep);reglerSemelle();reglerDebord(presse);presse('b-et',b.et);$('d-beton').hidden=!b.ss;$('l-et').hidden=!(b.n>1&&!etat.sol.t);
 {const g=etat.forme&&b.chauffe?garages():[],f=g.filter(({p})=>p.froid),seul=f.find(({k})=>bati.niv[k].P.pieces.every(p=>p.garage||p.gaine));$('l-garage').hidden=!g.length;$('n-garage').hidden=!f.length;if(g.length)presse('b-garage',!f.length?1:f.length<g.length?-1:0);
  if(f.length)$('n-garage').textContent=seul&&toutesPieces().some(({p})=>!p.garage)||seul&&bati.ordre.length<2?`Aucun mur intérieur ne sépare ce garage du logement : tout le ${NIVEAU[seul.k]} compte comme non chauffé.`:'Son isolant et son pare-vapeur sortent des quantités ; les murs et le plancher qui le séparent du logement s’isolent.'}
 {const A=!!etat.forme&&attache(),v=b.dg||0;$('m-dg').hidden=$('n-dg').hidden=!A;if(A){$('b-dg').lastElementChild.textContent=v?D.pouces(v):'au même niveau';$('n-dg').textContent=insecable(ditDalle())}}
 {const L=[1,2].map(i=>(bati?.toit[i]||0)>.05);$('d-croupe').hidden=!L.some(v=>v);$('t-croupe').textContent=L[0]&&L[1]?'Croupes et noues en':L[1]?'Noues en':'Croupes en';presse('r-croupe',etat.croupe<0?-1:0);presse('r-recul',Math.max(0,etat.croupe));$('l-recul').hidden=etat.croupe<0||!bati?.dispo.some(f=>f.sorte===Fermes.CROUPE)}
 {const v=etat.forme&&bati&&!fautes.length?versants():undefined;$('l-toit').hidden=v===undefined;$('n-toit').hidden=!v&&v!==null;if(v!==undefined){presse('b-toit',v);for(const b of $('b-toit').children)if(b.dataset.x==='3')b.hidden=!finsDe(bati.der).length;else if(b.dataset.x==='1')b.hidden=!hautsDe().length;if(v===0){const t=ToitPlat.attente({...etat,lucarnes:etat.niveaux[bati.der].lucarnes?.length});$('n-toit').hidden=!t;$('n-toit').textContent=insecable(t)}else $('n-toit').textContent=insecable(v===1?`Le toit monte vers ${versLe().length>1?'les murs':'le mur'} ${liste(versLe())}, et les murs montent jusqu’à lui.${hautsDe().length>1?' Touchez 1 encore pour tourner la pente.':''}`:v===3?'Touchez 3 encore pour mettre la croupe à un autre bout. Pour un seul mur, touchez-le sur le plan.':(v?'Pour changer un seul bout, touchez son mur sur le plan : versant ou pignon.':'Toit fait mur par mur.')+versantContre())}}
 $('ville').value=etat.ville;reglerNeige();presse('E',etat.E);presse('H',POTEAU[ici().H]?ici().H:0);$('l-H').hidden=k===SS;$('m-H').hidden=k===SS||!!POTEAU[ici().H];$('v-H').textContent=ditH(k);$('t-H').textContent='Hauteur des murs'+a_(', '+NIVEAU[k]);
 presse('s-t',sorteDe(0));$('s-t').firstElementChild.hidden=!!b.ss;$('t-s-t').textContent='Plancher'+a_(' du rez-de-chaussée');
 presse('s-prof',etat.sol.prof);presse('s-ep',etat.sol.ep);presse('s-conduit',etat.sol.conduit);$('l-conduit').hidden=!planchers().some(k=>sorteDe(k)===1);$('s-detail').hidden=!planchers().length;$('l-sens').hidden=!t;$('t-sens').textContent='Poutrelles parallèles au mur'+a_(', '+NIVEAU[k]);$('r-Sb').hidden=!(bati?.toits.length>1);if(t&&formes[k]){const g=$('s-sens'),L=D.reperes(formes[k]);[0,1].forEach(i=>g.children[i].textContent=L[i]!=null?D.lettre(L[i]):i?'↕':'↔');if(bati)presse('s-sens',bati.sens)}
 choixNiveaux('n-plan',!!etat.forme&&plusieurs());lieux();direSoleil();scene.classList.toggle('visite',etat.cad===1);
 for(const b of $('vues').children)b.setAttribute('aria-pressed',+b.dataset.v===etat.cad);
 for(const b of $('etapes').children)b.setAttribute('aria-pressed',+b.dataset.av===etat.av);$('finition').hidden=etat.av<=100;$('t-couverture').textContent=bati?.plat?penches().length?'Toits':'Membrane du toit':'Bardeaux';for(const g of $('finition').querySelectorAll('[data-fini]'))for(const b of g.children)b.setAttribute('aria-pressed',+b.dataset.x===etat.finition[g.dataset.fini]);
 for(const g of document.querySelectorAll('[data-perte]'))for(const b of g.children)b.setAttribute('aria-pressed',+b.dataset.x===etat.perte[g.dataset.perte]);
}
// Un garage au rez-de-chaussée, avec autre chose à côté : sa dalle peut être plus basse que le plancher de la maison.
const attache=()=>{const P=bati?.niv[0].P?.pieces.filter(p=>!p.gaine)||[];return bati?.garage?.non!=='seul'&&P.some(p=>p.garage)&&P.some(p=>!p.garage)},
 ditDalle=()=>{const g=bati?.garage,v=etat.bat.dg;return!v?`D’ordinaire, la dalle d’un garage attaché se coule de ${Garage.USAGE[0]} à ${Garage.USAGE[1]} po plus bas que le plancher de la maison.`:g?.non==='sous-sol'?'Le sous-sol passe sous ce garage : sa dalle reste au niveau du plancher. Mettez les murs du sous-sol en retrait du garage pour qu’elle descende.':`Les murs du garage descendent jusqu’à sa dalle, et finissent à la hauteur des autres. Marches vers la maison et porte étanche : à confirmer.`};
// Change de niveau : le plan, la fiche du mur et la vue de l'intérieur suivent.
function aller(k){if(k===etat.niv||!ordre().includes(k))return;fermerClavier();etat.niv=k;etat.mur=premier();traits=[];if(bati){montrer();if(etat.forme){cotes();fiche();escalier_()}}dessiner();statut();sale=true;memoriser()}
$('n-plan').onclick=e=>{const b=e.target.closest('button');if(b)aller(+b.dataset.n)};

// ── Le moteur de la page ──
let x,mem,pieces=0,CP=6000,ciel=[10,200,7,17,0],bati=null,cleBati=0,resolu=null,formes={},fautes=[];
// La forme du niveau affiché, et son premier mur.
const forme_=()=>formes[etat.niv]||resolu,premier=()=>formes[etat.niv]?Math.min(...formes[etat.niv].cote):0;
const TOUT=0xffffffff,F=(p,n)=>new Float32Array(x.memory.buffer,p,n),U=(p,n)=>new Uint32Array(x.memory.buffer,p,n);
// Réserve `n` octets, remis à zéro : le module vérifie les tableaux qu'il reçoit et refuse ce qu'un tampon libéré y aurait laissé.
function reserver(n){const p=x.blood_alloc(n,16)>>>0;if(!p)throw new Error('mémoire');new Uint8Array(x.memory.buffer,p,n).fill(0);return p}
// Largeurs brutes proposées : porte de 36 po, porte-patio de 6 pi, porte de garage de 9 pi, fenêtre de 48 po.
const TYPES={porte:[38.5,0],patio:[72.5,0],garage:[111,0],fenetre:[48,36]},
 // Portes et ouvertures des murs intérieurs : `n` les largeurs offertes et `d` la première proposée, en pouces. L'ouverture brute vaut `f` fois
 // la porte plus `jeu`, sur `h` de haut. Ce sont des valeurs d'usage : une mesure saisie l'emporte.
 SORTES={battante:{nom:'Battante',dit:'Porte intérieure',n:[24,28,30,32,34,36],d:30,f:1,jeu:2.5,h:82.5},double:{nom:'Double',dit:'Porte intérieure double',n:[48,56,60,64,72],d:60,f:1,jeu:2.5,h:82.5},
  pliante:{nom:'Pliante',dit:'Porte pliante',n:[24,30,36,48,60,72],d:30,f:1,jeu:1,h:82.5},escamotable:{nom:'Escamotable',dit:'Porte escamotable',n:[24,28,30,32,34,36],d:30,f:2,jeu:1,h:84.5},
  coulissante:{nom:'Coulissante',dit:'Portes coulissantes',n:[48,60,72,96],d:60,f:1,jeu:1,h:82.5},libre:{nom:'Sans porte',dit:'Ouverture sans porte',n:[30,36,48,60,72,96],d:48,f:1,jeu:1,h:82.5},guichet:{nom:'Passe-plat',dit:'Passe-plat',n:[36,48,60,72],d:48,f:1,jeu:1,h:82.5,bas:42}},
 // Les mêmes, telles que le module les numérote pour la maison finie.
 POSE={battante:2,double:6,coulissante:7,pliante:8,escamotable:9,libre:5,guichet:5},
 brute=(t,n)=>n*SORTES[t].f+SORTES[t].jeu,sansPorte=b=>b.t==='libre'||b.t==='guichet',
 // Le côté où s'ouvre une porte, dos aux pentures.
 mainDe=b=>(b.o&1)===(b.o>>1)?'droite':'gauche',
 // Sens proposé : les pentures vers le bout de mur le plus proche, pour que la porte se range contre lui, et le vantail du côté le plus dégagé.
 sensPorte=(z,a,l)=>{const v=s=>{const o=z.dist.find(o=>o.s===s);return o?.nom?o.v:0};return(v(1)>=v(-1)?1:0)+(a>z.L-a-l?2:0)},
 nomBaie=b=>b.c!=null?SORTES[b.t].dit+(b.n?` de ${b.n} po`:''):b.bas>0?'Fenêtre':b.t==='garage'?'Porte de garage':b.l>60?'Porte-patio':'Porte';
// Une ouverture qui déborde, en touche une autre ou n'a pas de hauteur est signalée, et le module l'ignore.
// `p` : le mur est porteur. De chaque côté, ses poteaux prennent 3 po, ou 4 1/2 po au-delà de 3 m dans un mur porteur (9.23.10.6.).
const jambage=(l,p)=>p&&l>118.11?4.5:3;
function verifier(l,g,d,p){let fin=-1e9;for(const b of[...l].sort((p,q)=>p.a-q.a)){const j=jambage(b.l,p);b.hors=b.a<g+j-3.01||b.a+b.l>d-j+3.01||b.a<fin+j-.01?'Ne tient pas ici : trop près d’un bout ou d’une autre ouverture. Elle n’est pas comptée.':b.tete-b.bas<12-.01?'Il reste moins de 12 po entre son appui et sa tête. Elle n’est pas comptée.':'';if(!b.hors)fin=b.a+b.l+j}}
// Dessous du linteau d'une ouverture : la hauteur demandée ou celle d'usage, sans dépasser la place qui reste sous la sablière
// (deux 2 × 10 de chant dans un mur porteur, deux pièces à plat dans une cloison) ou sous le dessus du béton.
const TETE=84.875,enBeton=(k,z)=>k===SS&&!z,placeTete=(k,z,b)=>enBeton(k,z)?etat.bat.beton-4:(b?.sous??hautMur(k))+(b?.creux||0)-(z&&!z.porteur?6:12.25),
 voulue=(k,z,b)=>b.haut||(z?SORTES[b.t].h:enBeton(k,z)?b.bas?etat.bat.beton-4:82.5:b.t==='garage'?85.5:TETE),
 teteDe=(k,z,b)=>{const p=placeTete(k,z,b),v=voulue(k,z,b);return v>p-(enBeton(k,z)?4:0)?p:v},
 // Dessous du linteau, `p` étant le dessus propre à son mur : à la tête de l'ouverture, ou collé sous la sablière d'un mur porteur, s'il reste sous lui l'épaisseur d'une pièce à
 // plat. Sous une sablière en pente, il reste à l'ouverture. La règle est celle du module (`Plan.pied_linteau`).
 piedDe=(k,z,b,p)=>{const v=placeTete(k,z,b);return etat.bat.lin&&!enBeton(k,z)&&(!z||z.porteur)&&(!p||Hauteurs.plat(p))&&v-b.tete>1.49?v:b.tete},
 leve=b=>!b.hors&&b.pied>b.tete+.01;
// Les réglages, tels que le module les lit ; `cotes` : le nombre de murs de chaque niveau.
function reglages(cotes=[0,0,0,0]){const b=etat.bat,s=etat.sol,q=etat.niveaux;return[poteauDe(0),etat.E,etat.S/12,sorteDe(0),s.prof,s.ep,s.portee*12,etat.corniche.egout,etat.corniche.rive,s.t||b.et,b.n,q[0].sens??0,q[1].sens??0,q[2].sens??0,b.ss?1:0,b.beton,b.ep,b.hors,poteauDe(1),poteauDe(2),...cotes,(etat.Sb??0)/12,0,etat.croupe||0,b.murs===3.5?3.5:0]}
const NO=28;
// Le sens des poutrelles qui donne la plus courte des plus longues portées, sans appui. Le contour du niveau est déjà dans `mem.c1`.
function meilleurSens(nc,o){let r=0,m=1e9;for(const s of[0,1]){const p=[...o];p[3]=p[3]||1;p[6]=1e5;p[11]=s;F(mem.o,NO).set(p);x.c_poutrelles(mem.c1,nc,mem.k,0,mem.s,0,mem.o,NO,0,mem.q,ZONE,mem.t,3);const n=U(mem.t,1)[0],v=F(mem.q,n*3);let l=0;for(let i=0;i<n;i++)l=Math.max(l,v[i*3+2]-v[i*3+1]);if(l<m-.5){m=l;r=s}}return r}

// ── Niveaux de formes différentes ──
// De combien chaque mur d'un niveau recule par rapport au rez-de-chaussée, en pouces. Un mur aligné sur un autre le suit partout.
function reculs(k){
 const n=resolu.pts.length,s=Array(n).fill(0);
 for(const j of k===SS?[SS]:[1,2].slice(0,k))etat.niveaux[j].rec?.forEach((v,i)=>{if(i<n&&v)s[i]=typeof v==='object'?D.alignements(resolu,i,true).find(o=>o.i===v.s)?.d??(v.s===i?0:s[i]):s[i]+v});
 // Le sous-sol ne dépasse jamais la maison. Un décroché qu'il n'a pas s'aligne pourtant des deux côtés : il y disparaît.
 const R=etat.niveaux[k].rec;return k===SS?s.map((v,i)=>typeof R?.[i]==='object'&&R[i]?v:Math.max(0,v)):s}
// Un mur existe-t-il déjà ? Sans réponse pour un étage ou le sous-sol, il suit celui du rez-de-chaussée s'il est dans le même plan.
const existe=(k,i)=>{const v=etat.niveaux[k].exi?.[i];if(v!=null)return!!v;if(!k)return false;const a=appuiDe(k);return Math.abs(reculs(k)[i]-reculs(a)[i])<.01&&existe(a,i)};
// ── Recul de la charpente ── Les poteaux et la rive se posent un peu en dedans de la face du béton, pour que le panneau isolant y arrive à fleur. Le
// contour du rez-de-chaussée est celui de la charpente : le béton la dépasse de `debord()` pouces partout où il la longe. Un mur qui existe déjà reste à sa
// place ; un mur du sous-sol en retrait aussi, sauf s'il prolonge la ligne d'un mur qui dépasse.
const debord=()=>etat.bat.recul||0;
// La page ne coule du béton que pour un sous-sol, une dalle, ou les deux ; sous un plancher sans sous-sol, la fondation reste à confirmer.
// Un garage plus bas que la maison a toujours sa dalle ; le réglage resté d'un garage effacé n'en coule aucune. On le voit au plan même, pas au calcul d'avant :
// un mur qui sépare, et une porte de garage ou une pièce de ce nom.
const aGarage=({cloisons,baies,pieces})=>!!cloisons?.length&&!!(baies?.some(b=>b.t==='garage')||pieces?.some(q=>/^garage\b/i.test(q.nom||''))),
 coule=()=>!!etat.bat.ss||!sorteDe(0)||!!etat.bat.dg&&aGarage(etat.niveaux[0]);
// La lisse d'assise est un 2 × 6 : un grand recul, sur un mur mince, la pousse en partie hors du béton.
const resteAppui=()=>{const r=etat.bat.ep-debord();return etat.bat.ss&&r<5.49?` Il ne reste que ${D.pouces(r)} de béton sous la lisse d’assise de 5 1/2 po : à confirmer.`:''};
// De combien le béton dépasse chaque mur du rez-de-chaussée. Deux murs d'une même ligne, l'un neuf et l'autre existant, restent tous deux où ils sont.
function avances(A=D.angles(etat.forme||EXEMPLE)){
 const d=debord(),n=A.length,e=A.map((_,i)=>existe(0,i)?0:d);
 if(d&&e.includes(0))for(let i=0;i<n;i++){const j=(i+1)%n;if(e[i]!==e[j]&&D.alignes(A,i))e[i]=e[j]=0}
 return e}
// Les directions du contour résolu : quand la forme change, lui seul a déjà ses nouveaux murs.
const directions=()=>resolu.pts.map((p,i,P)=>{const q=P[(i+1)%P.length];return Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI});
// Le long d'un mur du sous-sol, dont `s` dit les écarts, le béton avance comme au rez-de-chaussée s'il le suit, ou s'il prolonge la ligne d'un mur qui avance.
function avancesSS(s){
 const e=avances(directions()),suit=s.map((v,i)=>Math.abs(v||0)<.01&&!existe(SS,i)?e[i]:0),sur=(i,v,deux)=>{const o=D.alignements(resolu,i,deux).find(o=>suit[o.i]&&Math.abs(o.d-v)<.06);return o?suit[o.i]:0};
 return s.map((v,i)=>suit[i]||(Math.abs(v||0)<.01?0:sur(i,v)||-sur(i,v,true)))}
// Le contour d'un niveau, tel qu'il se bâtit. `aligne` : il suit celui du rez-de-chaussée partout, à ce débord près. Le béton avance à partir de la forme finie
// de la charpente : un mur qui n'existe plus à ce niveau, devant un garage sur dalle par exemple, ne revient pas pour le pouce que son voisin gagne.
const formeDe=(k,s=k&&!resolu.erreurs.length?reculs(k):null)=>{let r=D.etager(resolu,s);if(k===SS&&s&&debord()&&!r.erreurs.length){const e=avancesSS(s);r=D.avancer(r,r.cote.map(m=>r.part.reduce((v,q,i)=>q?.m===m&&Math.abs(e[i])>Math.abs(v)?e[i]:v,0)))}r.aligne=!s||s.every(v=>Math.abs(v||0)<.01);return r},
 // L'emprise du béton, sous-sol et dalle : le contour du rez-de-chaussée, et ce dont le béton le dépasse le long de chaque mur neuf.
 emprise=()=>D.avancer(D.etager(resolu),avances(directions())),
 // Le contour de la charpente que porte un niveau : le sous-sol a le sien quand son béton la dépasse.
 boisDe=N=>N.bois||N;
// Donne au module le contour d'un seul niveau, et rend les quatre premiers arguments.
const seul=N=>{F(mem.c1,N.n*2).set(N.contour);U(mem.g1,N.n).set(N.pignons);return[mem.c1,N.n*2,mem.g1,N.n]};
// ── Cotes à la face du béton ── Le contour reste celui de la charpente : `forme.plus` dit ce que chaque côté gagne au béton, et la page l'ajoute à ce
// qu'elle affiche, le retire de ce qu'on saisit. Quand le recul, ce choix, un angle ou un mur existant changent, les nombres saisis restent : la charpente suit.
const auBeton=()=>!!etat.bat.cotes&&debord()>0&&coule(),gain=i=>etat.forme?.plus?.[i]||0;
// `tel` : la forme vient d'être refaite à ses vraies longueurs ; elle garde sa charpente.
function recoter(tel){
 const f=etat.forme;if(!f)return;const a=f.plus,g=auBeton()?D.gains(f,avances()):null,d=f.v.map((_,i)=>(a?.[i]||0)-(g?.[i]||0));
 if(g)f.plus=g;else delete f.plus;if(tel||d.every(v=>Math.abs(v)<1e-6))return;
 const net=v=>Math.round(v*1e6)/1e6;f.v=f.v.map((v,i)=>v==null?null:net(v+d[i]));if(f.net)f.l0=f.l0.map((v,i)=>net(v+d[i]));coteChangee=true}
// ── Sous-sol partiel ── Plus petit que le rez-de-chaussée, il ne porte que le plancher au-dessus de lui ; le reste est une dalle sur le sol.
const partiel=(niv=bati?.niv)=>!!etat.bat.ss&&!!niv?.[SS]&&!niv[SS].r.aligne,sousPlancher=(k,niv=bati.niv)=>k===0&&partiel(niv)?boisDe(niv[SS]):k===0&&niv[0]?.logis&&sorteDe(0)?niv[0].logis:niv[k],
 // Le plancher du niveau `k` est-il sur le sol, au point `p` ? Et un mur intérieur, d'un bout à l'autre ?
 surSol=(k,p)=>k===SS||!sorteDe(k)||k===0&&(partiel()&&!D.dansPoly(polyDe(SS),p)||auGarage(p)),surDalle=(z,k)=>[0,.5,1].every(t=>surSol(k,[z.x0+(z.x1-z.x0)*t,z.y0+(z.y1-z.y0)*t])),
 // Les morceaux d'une ligne qui ne suivent aucun côté du contour `B`, et leur longueur en tout.
 morceaux=(p,q,B,jeu=6)=>{const S=D.horsDe([p,q],B,jeu);return S.slice(0,S.length/2)},long_=S=>S.reduce((s,[a,b])=>s+Math.hypot(b[0]-a[0],b[1]-a[1]),0),
 // Un mur intérieur du rez-de-chaussée posé sur le mur de béton, entre la maison et la dalle voisine : celui du sous-sol ou, sans sous-sol, la fondation le long du garage.
 surBeton=(z,k)=>k===0&&!!surPoutrelles()&&long_(morceaux([z.x0,z.y0],[z.x1,z.y1],surPoutrelles(),8))<z.L/2,
 // Ce que couvrent les poutrelles du rez-de-chaussée, quand une dalle en fait le reste : hors du sous-sol, ou au garage.
 surPoutrelles=()=>partiel()?polyDe(SS):sorteDe(0)&&bati.niv[0].logis?.pts||null,
 // Les murs neufs du rez-de-chaussée qui n'ont sous eux ni mur de sous-sol, ni plancher de la maison : une longueur par morceau, en pouces. `C` : le contour suivi.
 horsSS=(C=polyDe(0))=>{const B=surPoutrelles();return B?C.flatMap((p,i,P)=>bati.niv[0].existants[bati.niv[0].c.noms[i]]?[]:morceaux(p,P[(i+1)%P.length],B).map(s=>long_([s]))):[]},
 // Le garage est-il la seule dalle du rez-de-chaussée, à côté d'un plancher sur poutrelles ? Ce qu'on en dit à côté de l'aire d'une dalle.
 garageSeul=()=>!!bati?.garage?.maison&&!!sorteDe(0)&&(!partiel()||Math.abs(bati.niv[0].aire-boisDe(bati.niv[SS]).aire-bati.garage.aire)<1),ditGarage=()=>bati.garage?.maison?` ; ${garageSeul()?'':`${nf(bati.garage.beton)} pi² au garage, `}à ${D.pouces(etat.bat.dg)} sous le plancher`:'',
 // Un point du rez-de-chaussée dans le garage plus bas ; de combien un mur y descend, à `s` pouces de son coin gauche.
 auGarage=p=>!!bati?.niv[0].logis&&!D.dansPoly(bati.niv[0].logis.pts,p),creux=(N,i,s)=>N.bas?.[i]?.find(q=>s==null||s>=q.a&&s<q.b)?.d||0;
// Ce qui tient la dalle de la maison au-dessus de celle du garage, en pieds : la limite entre les deux, sauf là où la maison est sur un sous-sol ou sur des poutrelles.
// La limite est ce que le contour de la maison seule a hors de celui du rez-de-chaussée ; elle peut finir dans l'alignement d'un mur.
const entreDalles=()=>{const g=bati.garage,M=bati.niv[0].logis;if(!g?.maison||sorteDe(0)&&!partiel())return 0;return partiel()?long_(M.pts.flatMap((p,i,Q)=>morceaux(p,Q[(i+1)%Q.length],polyDe(0))).flatMap(([a,b])=>morceaux(a,b,polyDe(SS))))/12:g.limite},
 ditEntre=()=>`haut de ${D.pouces(etat.bat.dg)} au-dessus de la dalle du garage ; épaisseur, appui, armature et isolant à confirmer`;
// La dalle à côté d'un plancher sur poutrelles, en pieds carrés : l'emprise du béton, moins celle du sous-sol ; sans sous-sol, la dalle du garage.
const dalleHors=()=>partiel()?bati.emprise.aire-bati.niv[SS].aire:bati.garage.beton;
// Un toit d'un seul versant : un côté d'un toit, sa flèche du haut vers l'égout, et s'il couvre la maison.
const cote_=(T,i)=>{const p=T.pts[i],q=T.pts[(i+1)%T.pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{p,q,l,u:[(q[0]-p[0])/l,(q[1]-p[1])/l]}},seul_=()=>!!bati?.toits.some(T=>T.sortes.includes(3));
// Chaque côté où montent les chevrons, et sa profondeur, à l'horizontale : le mur du haut d'un seul versant, jusqu'à la ligne de l'égout ; ou le mur de l'étage ou du
// bâtiment existant qui reçoit un appentis, sur une lambourde, jusqu'à l'égout d'en face. Une fente entre deux moitiés d'un même toit n'est pas un mur : elle en suit un d'équerre.
const contreUnMur=(T,i,niv)=>{if(T.sortes[i]!==2)return false;const N=niv[T.niveau],w=T.de[i]-1000;if(w<0)return!!N.existants[N.c.noms[T.de[i]]];
 const{contour:P,n}=niv[T.niveau+1],q=(w+1)%n,{u}=cote_(T,i);return Math.abs((P[q*2]-P[w*2])*u[1]-(P[q*2+1]-P[w*2+1])*u[0])<1};
const profondeur=(T,i)=>{const c=cote_(T,i),sur=(p,v)=>(p[0]-c.p[0])*v[0]+(p[1]-c.p[1])*v[1];
 return Math.max(0,...T.sortes.flatMap((g,j)=>{if(g)return[];const o=cote_(T,j),[a,b]=[sur(o.p,c.u),sur(o.q,c.u)].sort((p,q)=>p-q);return o.u[0]*c.u[0]+o.u[1]*c.u[1]<-.99&&Math.min(b,c.l)-Math.max(a,0)>12?[sur(o.p,[-c.u[1],c.u[0]])]:[]}))};
const hautsDuToit=(T,niv=bati.niv)=>T.sortes.flatMap((s,i)=>{if(s!==3&&!contreUnMur(T,i,niv))return[];const c=cote_(T,i),n=[-c.u[1],c.u[0]],
  h=s===3?Math.max(...T.pts.map(p=>(p[0]-c.p[0])*n[0]+(p[1]-c.p[1])*n[1])):profondeur(T,i);return h>12?[{...c,n,i,lambourde:s===3?0:1.5,h}]:[]});
// Un toit sans ferme, tout en chevrons. Ceux d'un seul versant sont des 2 × 10 ; ceux qui montent contre un mur, des 2 × 8, ou des 2 × 10 si leur portée le demande.
const enChevrons=T=>T.sortes.includes(3)||T.chevrons>1&&!bati.dispo.some(f=>f.toit===T.i)&&hautsDuToit(T).length>0,
 unPlan=T=>T.sortes.includes(3)||T.sortes.filter(s=>!s).length===1,largeChevron=(T,c)=>T.sortes.includes(3)?10:c,ditChevrons=T=>`2 × ${largeChevron(T,bati.chevrons.c)} aux ${bati.chevrons.e} po`;
function flecheToit(T){if(!enChevrons(T)||!unPlan(T))return null;const c=hautsDuToit(T).sort((a,b)=>b.l*b.h-a.l*a.h)[0];if(!c)return null;const{n,h}=c,m=[0,1].map(k=>(c.p[k]+c.q[k])/2);
 return{de:m.map((v,k)=>v+n[k]*h*.3),a:m.map((v,k)=>v+n[k]*h*.72)}}
// Les flèches d'un toit, chacune avec sa pente : une seule sous un versant unique, deux quand les pentes des deux versants diffèrent, aucune ailleurs.
const flechesDe=(T,cadres)=>{const F=flecheToit(T);return F?[{...F,pente:`${T.pente}/12`}]:Pentes.fleches(T.profil,cadres,cadres&&etiquettesMurs())};
// Jusqu'où monte un toit bas devant le mur de rang `i`, entre deux points de ce mur : en pouces au-dessus du plancher de son niveau. -Infinity s'il ne passe pas là.
function toitDevant(N,i,g,d,toits){
 const P=N.contour,A=[P[i*2],P[i*2+1]],j=(i+1)%N.n,l=Math.hypot(P[j*2]-A[0],P[j*2+1]-A[1]),u=[(P[j*2]-A[0])/l,(P[j*2+1]-A[1])/l],long=p=>(p[0]-A[0])*u[0]+(p[1]-A[1])*u[1],loin=p=>Math.abs((p[0]-A[0])*u[1]-(p[1]-A[1])*u[0]);let haut=-Infinity;
 for(const T of toits)if(T.bas&&T.niveau<N.k&&N.k!==SS)T.pts.forEach((a,q)=>{const b=T.pts[(q+1)%T.pts.length];if(T.sortes[q]!==2||loin(a)>1||loin(b)>1)return;const x0=Math.max(g,Math.min(long(a),long(b))),x1=Math.min(d,Math.max(long(a),long(b)));if(x1-x0<1)return;
  // Dessus du bardeau au droit du mur, mesuré du plancher de ce niveau.
  const p=T.pente/12,libre=profondeur(T,q)-1.5-epDe(T.niveau),[,serre,large]=CHEVRONS.map(v=>permisChevron(T,v));let z=(libre>serre&&libre<=large?9.25:7.25)*Math.hypot(1,p)-3.5*p+1.5-etat.sol.prof-.75;for(let w=T.niveau+1;w<N.k;w++)z-=poteauDe(w)+5.25+etat.sol.prof;
  for(let w=0;w<=24;w++){const s=x0+(x1-x0)*w/24;haut=Math.max(haut,z+p*D.avancee(T.pts,T.sortes,[A[0]+u[0]*s,A[1]+u[1]*s]))}});
 return haut}
// Une ouverture proposée laisse la place aux murs intérieurs qui arrivent sur son mur : elle glisse à côté, au plus près. Sans place, elle reste.
function ranger(baies,plages,arrivees,p){
 for(const b of baies){const A=arrivees.filter(o=>o.i===b.i),autres=baies.filter(o=>o!==b&&o.i===b.i),gene=a=>A.some(o=>o.p>a-o.m&&o.p<a+b.l+o.m);if(!gene(b.a))continue;
  const[g,d]=plages[b.i],L=A.flatMap(o=>[o.p+o.m,o.p-o.m-b.l]).filter(a=>a>=g&&a+b.l<=d&&!gene(a)&&autres.every(o=>{const e=jambage(b.l,p)+jambage(o.l,p);return a+b.l+e<=o.a||a>=o.a+o.l+e})).sort((p,q)=>Math.abs(p-b.a)-Math.abs(q-b.a));
  if(L.length)b.a=Math.round(L[0]*16)/16}}
// Une ouverture que la page propose ne reste pas sous le côté d'une grande porte, ni sous une ferme maîtresse : on refait alors le calcul une fois, et `descentes` garde ce
// que le premier a trouvé, `L`, les charges, et `avant`, où étaient les ouvertures proposées de chaque niveau. `sousCharges` : où chaque charge arrive sur les murs du contour.
let descentes=null;
const proposees_=k=>!(etat.forme&&etat.niveaux[k].baies);
const sousCharges=N=>{if(!descentes)return[];const h=k=>k===SS?-1:k,{L,avant,niv}=descentes,axe=(M,i)=>{const P=M.c.pts,j=(i+1)%M.n,dx=P[j*2]-P[i*2],dy=P[j*2+1]-P[i*2+1],l=Math.hypot(dx,dy);return{x:P[i*2],y:P[i*2+1],u:dx/l,v:dy/l,l}};
 return L.flatMap(c=>{const d=c.etapes[0],cote=c.origine===Charges.JAMBAGE;if(cote&&h(d.k)<=h(N.k))return[];
  // Une charge qu'une ouverture arrête plus haut continue droit en bas, une fois cette ouverture écartée.
  const f=Charges.fin(c),e=c.etapes.find(e=>e.k===N.k)||(f.recu===Charges.OUVERTURE&&h(f.k)>h(N.k)?f:null);if(!e)return[];let{x,y}=e;
  // Les côtés d'une porte-patio proposée la suivent là où elle vient de glisser.
  if(cote&&avant[d.k]){const M=niv[d.k],i=d.par%256,w=axe(M,i),s=(d.x-w.x)*w.u+(d.y-w.y)*w.v,n=avant[d.k].findIndex(b=>b.i===i&&s>b.a-9&&s<b.a+b.l+9),g=M.baies?.[n]?M.baies[n].a-avant[d.k][n].a:0;x+=g*w.u;y+=g*w.v}
  return N.c.noms.flatMap((_,i)=>{const w=axe(N,i),p=(x-w.x)*w.u+(y-w.y)*w.v,r=(y-w.y)*w.u-(x-w.x)*w.v;return p>-1&&p<w.l+1&&r>-3&&r<14?[{i,p,m:9}]:[]})})};
// Les hauteurs propres aux murs d'un niveau, et celles qu'ils auraient en suivant le toit. Sous un toit à un versant, les murs le suivent d'eux-mêmes.
const angles_=()=>!!x?.c_sous_toit;
function profiler(N,bonnes,L,voulu,A,toits){const{k,n}=N;N.long=L;N.sousToit=[];N.profils=[];N.saisis=[];N.refus=[];if(k===SS||!angles_())return;
 const nm=x.c_sous_toit(...A.flat(),k,mem.t,4000),v=F(mem.t,nm*5).slice(),seul_=toits.some(T=>T.niveau===k&&T.sortes.includes(3));
 for(let j=0;j<nm;j++){const[m,g,d,s,c]=v.subarray(j*5);N.sousToit[m-256*k]={g,d,s,c}}
 for(let i=0;i<n+bonnes.length;i++){if(i<n&&N.existants[N.c.noms[i]])continue;const h=voulu(i),q=Hauteurs.resoudre(h,L(i),hautMur(k),N.sousToit[i]),p=q&&Hauteurs.tient(q,L(i))?q:null;if(q&&!p)N.refus[i]=q;N.saisis[i]=h?p:null;N.profils[i]=p||(seul_&&i<n&&N.sousToit[i]&&!Hauteurs.pareils(N.sousToit[i],Hauteurs.droit(hautMur(k)),L(i))?N.sousToit[i]:null)}}
// La place qu'un mur à hauteur propre laisse au linteau d'une ouverture et à ses appuis, comme si sa sablière était droite.
const sousSabliere=(N,b,porteur)=>{const p=N.profils[b.i],e=porteur&&b.l>118.11?3:1.5;return p?Hauteurs.plafond(p,N.long(b.i),b.a-e,b.a+b.l+e):undefined};
// ── Garage attaché ── Sa dalle est plus basse que le plancher de la maison, de `etat.bat.dg` pouces. `N.bas[i]` : ce que chaque mur du rez-de-chaussée y a, de `a` à `b` ;
// `N.logis` : la maison sans lui. Une ouverture tient d'un côté ou de l'autre de la limite, et se mesure du sol où elle est.
const limites=N=>(N.bas||[]).flatMap((P,i)=>i<N.n?Garage.bouts(P,N.long(i)).slice(1).map(q=>({i,p:q.a,m:Garage.POTEAUX})):[]);
function verifierMur(N,i,B,plage,p){for(const b of B)delete b.limite;const T=Garage.places(N.bas?.[i],N.long(i),plage);for(const[j,t]of T.entries()){const L=T.length<2?B:B.filter(b=>{const m=b.a+b.l/2;return(!j||m>=t.a)&&(j===T.length-1||m<t.b)});verifier(L,t.g,t.d,p);
  if(T.length>1)for(const b of L)if(b.hors&&(j&&b.a<t.a||j<T.length-1&&b.a+b.l>t.b)){b.hors='À cheval sur la limite du garage, dont la dalle est plus basse : glissez-la d’un côté ou de l’autre. Elle n’est pas comptée.';b.limite=1}}}
// Donne au module, au bout de ses tableaux, le contour de la maison sans son garage, et lit ce qu'il en fait. `non` dit pourquoi rien ne baisse.
function baisser(niv,contour,d,o,S,G,O){
 const N=niv[0],dg=etat.bat.dg,P=Pieces.trouver(N.r,N.Z,epDe(0));Pieces.habiller(P,etat.niveaux[0].pieces,N,D.cadreDe(resolu));const s=Garage.separer(P,D.antihoraire(N.r));if(s.non)return{d:dg,non:s.non};
 const q=s.maison,C=Float32Array.from([...contour,...q.flat()]),E=Uint32Array.from([...d,...q.map(()=>0)]),l=[...o,327680,dg,0,q.length,0];F(mem.c,C.length).set(C);U(mem.g,E.length).set(E);F(mem.o,l.length).set(l);F(mem.k,N.ct.length).set(N.ct);
 const n=x.c_garage(mem.c,C.length,mem.g,E.length,mem.k,N.ct.length,mem.o,l.length,mem.t,4000),v=F(mem.t,Math.min(4000,n*4)).slice();if(!n)return{d:dg,non:'sous-sol'};
 N.bas=[];for(let i=0;i<v.length;i+=4)(N.bas[v[i]]||=[]).push({a:v[i+1],b:v[i+2],d:v[i+3]});
 N.logis={k:0,n:q.length,pts:q,contour:Float32Array.from(q.flat()),pignons:new Uint32Array(q.length),c:{...N.c,noms:Garage.nommer(q,D.antihoraire(N.r),N.c.noms)},r:{...N.r,pts:q,direct:true},existants:N.existants,E:null};
 // Le plancher ne couvre plus que la maison : sans réponse, ses poutrelles vont dans le meilleur sens pour elle.
 if(sorteDe(0)&&!partiel(niv)&&etat.niveaux[0].sens==null){F(mem.c1,q.length*2).set(N.logis.contour);l[11]=o[11]=meilleurSens(q.length*2,o);F(mem.o,l.length).set(l)}
 o.push(327680,dg,0,q.length,0);S[1]=C.length;G[1]=E.length;O[1]=o.length;return{d:dg,maison:q,garages:s.garages,autour:s.autour,contour:C,drapeaux:E}}
// Les murs d'un niveau : ouvertures du contour, murs intérieurs et leurs portes.
function lever(N,toits,S,G,O){
 const{k,r,c,rang}=N,q=etat.niveaux[k],n=N.n,ep=epDe(k),base=[...seul(N),mem.o,NO,k],long=Object.fromEntries(r.cote.map((l,j)=>[l,r.L[j]]));
 x.c_murs(...base,mem.t,n*3);const murs=F(mem.t,n*3).slice(),plages=c.noms.map((_,i)=>[murs[i*3],murs[i*3+1]]);
 let baies,perdues=0;
 if(etat.forme&&q.baies)baies=q.baies.filter(b=>rang[b.m]!=null&&!N.existants[b.m]||!++perdues).map(b=>({...b,i:rang[b.m],bas:k===SS&&b.bas>0?etat.bat.beton-4-(b.h||20):b.bas}));
 else{const z=x.c_proposer_baies(...base,mem.b,1600),v=F(mem.b,z*4);baies=Array.from({length:z},(_,j)=>({i:v[j*4],m:c.noms[v[j*4]],a:v[j*4+1],l:v[j*4+2]-v[j*4+1],bas:v[j*4+3],p:1})).filter(b=>toitDevant(N,b.i,b.a,b.a+b.l,toits)<b.bas-6)}
 const Z=etat.forme&&q.cloisons?.length?D.poserCloisons(r,q.cloisons,ep):[];for(const z of Z.filter(z=>z.ok).slice(MURS_NIVEAU-n)){z.ok=false;z.trop=true}
 const bonnes=Z.filter(z=>z.ok),
  // Où un bout de mur intérieur arrive sur le mur de rang `i` du contour, en pouces du coin gauche.
  auMur=(i,s)=>{const P=c.pts,j=(i+1)%n,u=[P[j*2]-P[i*2],P[j*2+1]-P[i*2+1]];return((s[0]-P[i*2])*u[0]+(s[1]-P[i*2+1])*u[1])/Math.hypot(...u)},
  // Ce qu'un mur de sous-sol a d'enterré des deux côtés, sous la dalle voisine : aucune ouverture n'y donne dehors.
  enterres=c.noms.map((_,i)=>k===SS&&!r.pareil?morceaux([c.pts[i*2],c.pts[i*2+1]],[0,1].map(a=>c.pts[(i+1)%n*2+a]),formes[0].pts).map(s=>s.map(p=>auMur(i,p))):[]),enterre=b=>enterres[b.i].some(([p,q])=>p<b.a+b.l&&q>b.a);
 if(!(etat.forme&&q.baies))baies=baies.filter(b=>!enterre(b));
 if(!q.baies)ranger(baies,plages,bonnes.flatMap(z=>z.touche.flatMap((t,e)=>t&&t.mur!=null?[{i:rang[t.mur],p:auMur(rang[t.mur],e?[z.x1,z.y1]:[z.x0,z.y0]),m:z.e/2+4.5}]:[])).concat(N.eviter||[],limites(N),sousCharges(N)),k!==SS);
 // Une fenêtre de sous-sol qui n'a nulle part où aller ne se propose pas.
 if(descentes&&k===SS&&proposees_(k)){const A=sousCharges(N);baies=baies.filter(b=>!A.some(o=>o.i===b.i&&o.p>b.a&&o.p<b.a+b.l))}
 // Le module numérote les murs intérieurs qui tiennent à la suite des murs du contour.
 const ct=bonnes.flatMap(z=>[z.x0,z.y0,z.x1,z.y1,z.e,z.poutre?2:z.porteur?1:0,k]),portes=[];F(mem.k,ct.length).set(ct);
 profiler(N,bonnes,i=>i<n?long[c.noms[i]]:bonnes[i-n].L,i=>i<n?q.hauts?.[c.noms[i]]:bonnes[i-n].poutre?null:q.cloisons[Z.indexOf(bonnes[i-n])].haut,[S,G,[mem.k,ct.length],O],toits);
 for(const b of baies){b.sous=sousSabliere(N,b,k!==SS);b.creux=creux(N,b.i,b.a+b.l/2);b.tete=teteDe(k,null,b);b.pied=piedDe(k,null,b,N.profils[b.i]);b.toit=toitDevant(N,b.i,b.a,b.a+b.l,toits)}for(let i=0;i<n;i++)verifierMur(N,i,baies.filter(b=>b.i===i),plages[i],k!==SS);
 for(const b of baies)if(enterre(b))b.hors='Ce bout de mur est enterré sous la dalle du rez-de-chaussée : rien ne s’y ouvre. Elle n’est pas comptée.';
 if(ct.length)x.c_utiles(mem.k,ct.length,mem.t,bonnes.length*3);const ut=ct.length?F(mem.t,bonnes.length*3).slice():[];
 Z.forEach((z,j)=>{z.src=q.cloisons[j];z.k=j;z.i=z.ok?n+bonnes.indexOf(z):null;if(z.poutre){z.pt=Poutres.lire(z.src.pt);z.dit=Poutres.dire(z.pt)}if(!z.ok)return;const u=z.i-n;plages[z.i]=[ut[u*3],ut[u*3+1]];const l=(z.poutre?[]:z.src.portes||[]).map((p,w)=>{
   // Une porte garde sa distance au bout de mur d'où on l'a mesurée : `a` au départ du mur, `z` à l'autre bout.
   const t=SORTES[p.t]?p.t:'battante',a=p.z!=null?z.L-p.z-p.l:p.a,b={c:j,j:w,i:z.i,t,a,l:p.l,n:p.n!==undefined?p.n:SORTES[t].n.find(n=>Math.abs(brute(t,n)-p.l)<.01)??null,o:p.o??sensPorte(z,a,p.l),su:p.o!=null,bas:p.bas||0,haut:p.haut};
   b.sous=sousSabliere(N,b,z.porteur);b.creux=creux(N,z.i);b.tete=teteDe(k,z,b);b.pied=piedDe(k,z,b,N.profils[b.i]);return b});verifier(l,...plages[z.i],z.porteur);portes.push(...l);
  // Un bout qui arrive dans une ouverture du contour n'a pas d'appui.
  z.perces=z.touche.map((t,e)=>{if(!t)return null;const s=(e?[z.x1,z.y1]:[z.x0,z.y0]);if(t.mur==null){const w=Z[t.cloison],p=(s[0]-w.x0)*w.u[0]+(s[1]-w.y0)*w.u[1];return portes.some(q=>q.c===t.cloison&&!q.hors&&p>q.a-z.e/2&&p<q.a+q.l+z.e/2)?t.nom:null}const i=rang[t.mur],p=auMur(i,s);return baies.some(b=>b.i===i&&!b.hors&&p>b.a-z.e/2&&p<b.a+b.l+z.e/2)?t.nom:null}).filter(Boolean);z.conflit=z.perces[0]||null});
 return Object.assign(N,{plages,enterres,baies,portes,perdues,Z,ct,bt:[...baies,...portes].filter(b=>!b.hors).flatMap(b=>[256*k+b.i,b.a,b.a+b.l,b.bas,b.tete]),
  // Ce que la maison finie pose dans chacune : 1 fenêtre, 2 porte, 3 porte-patio, 4 porte de garage ; au dedans, la sorte de la porte et son sens.
  st:[...baies,...portes].filter(b=>!b.hors).map(b=>b.c!=null?POSE[b.t]+16*(1+b.o):b.bas>0?1:b.t==='garage'?4:b.l>60?3:2),L:[...c.noms.map(l=>long[l]),...bonnes.map(z=>z.L)],
  // Tous les murs, dans l'ordre des lettres puis des numéros. Un mur absent de ce niveau garde sa place, sans rang.
  tous:[...resolu.L.map((_,l)=>({nom:D.lettre(l),i:rang[l]??null,L:long[l]??0,absent:rang[l]==null,existant:N.existants[l]})),...Z.map((z,j)=>({nom:String(j+1),i:z.i,L:z.L,z}))],poutrelles:[],appuis:[],chevetres:[],esc:null,venu:null,departs:[],venus:[],trous:[]})}

// ── Escalier ──
const ESCALIER={sens:0,forme:0,gauche:1,large:36,giron:10.25,n:0,avant:0,jour:0},nombresEsc=(k,e,px,py)=>[k,px,py,e.sens,e.forme,e.gauche?1:0,e.large,e.giron,e.n||0,e.avant||0,e.jour||0];
// L'escalier calculé par le module, son départ à l'origine du plan.
function calculerEsc(k,e){F(mem.s,11).set(nombresEsc(k,e,0,0));x.c_escalier(mem.s,11,mem.o,NO,mem.t,46);const v=[...F(mem.t,46)],R=i=>({x0:v[i],y0:v[i+1],x1:v[i+2],y1:v[i+3]});
 return{h:v[0],n:v[1],r:v[2],giron:v[3],large:v[4],zPalier:v[6],limons:v[7],mini:v[8],emprise:R(9),palier:v[6]?R(13):null,trous:Array.from({length:v[17]},(_,i)=>R(18+i*4)),volees:Array.from({length:v[5]},(_,i)=>{const j=26+i*10;return{o:[v[j],v[j+1]],u:[v[j+2],v[j+3]],e:[v[j+4],v[j+5]],base:v[j+6],n:v[j+7],limon:v[j+8]}})}}
const decalerR=(r,dx,dy)=>r&&({x0:r.x0+dx,y0:r.y0+dy,x1:r.x1+dx,y1:r.y1+dy});
// Le rectangle d'une volée, de `a` à `b` pouces de son départ.
const pas_=(E,v,a,b)=>{const p=(s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t],q=p(a,0),r=p(b,E.large);return{x0:Math.min(q[0],r[0]),y0:Math.min(q[1],r[1]),x1:Math.max(q[0],r[0]),y1:Math.max(q[1],r[1])}};
function situer(k,e,Z){
 const g=calculerEsc(k,e),w=g.emprise.x1-g.emprise.x0,h=g.emprise.y1-g.emprise.y0,P=D.poserEscalier(formes[k],D.facesDe(formes[k],Z,epDe(k)),w,h,e),dx=P.x0-g.emprise.x0,dy=P.y0-g.emprise.y0,d=r=>decalerR(r,dx,dy);
 const E={...g,k,src:e,x:dx,y:dy,c:P.c,dist:P.dist,emprise:d(g.emprise),palier:d(g.palier),trous:g.trous.map(d),volees:g.volees.map(v=>({...v,o:[v.o[0]+dx,v.o[1]+dy]}))};
 E.corps=[...E.volees.map(v=>pas_(E,v,0,(v.n-1)*E.giron+.75)),...(E.palier?[E.palier]:[])];return E}
// Ce qui empêche un escalier de servir, en clair. `DEGAGE` : la place à laisser libre au départ et à l'arrivée.
const DEGAGE=34;
// La place qu'un mur prend au sol : toute sa longueur ; d'une poutre, seulement ses colonnes, un tube de 3 po ou du bois de 5 1/2 po. Un pouce de moins
// de chaque côté : la poutre longe l'escalier sans le gêner.
const auSol=z=>z.poutre?(z.colonnes||[]).map(({s})=>{const x=z.x0+z.u[0]*s,y=z.y0+z.u[1]*s,m=(z.pt.c?2.75:1.5)-1;return[[x-m,y-m],[x+m,y-m],[x+m,y+m],[x-m,y+m]]}):[z.coins];
function defauts(E,niv){
 const r=[],k=E.k,K=dessus(k),ep=epDe(k),Z=niv[k].Z.filter(z=>z.ok),haut=niv[K]?.Z.filter(z=>z.ok)||[],noms=l=>liste(l.map(z=>String(z.k+1))),s=l=>l.length>1?'s':'',gene=(b,l)=>l.some(z=>auSol(z).some(q=>D.touche(b,q)));
 if(!E.corps.every(b=>D.contenu(formes[k],ep,b)))r.push('L’escalier dépasse des murs du contour.');
 const dans=Z.filter(z=>E.corps.some(b=>D.touche(b,z.coins))),t=dans.filter(z=>!z.poutre),q=dans.filter(z=>z.poutre);if(t.length)r.push(`L’escalier traverse le${s(t)} mur${s(t)} ${noms(t)}.`);
 if(q.length)r.push(`${q.length>1?'Les poutres':'La poutre'} ${noms(q)} passe${q.length>1?'nt':''} dans l’escalier : arrêtez-la de chaque côté, sur ses colonnes, ou déplacez l’escalier.`);
 if(E.volees.some(v=>v.n*E.r>Normes.VOLEE+.01))r.push('Une volée monte de 12 pi 1 po au plus sans palier (9.8.3.3.) : prenez un escalier en L ou en U, ou déplacez son palier.');
 const bas=pas_(E,E.volees[0],-DEGAGE,0),fin=E.volees[E.volees.length-1],arr=pas_(E,fin,(fin.n-1)*E.giron+.75,(fin.n-1)*E.giron+.75+DEGAGE);
 r.push(...voisins(E,niv,bas,arr));
 if(!D.contenu(formes[k],ep,bas)||gene(bas,Z.filter(z=>!t.includes(z))))r.push('Laissez au moins 34 po libres devant la première marche.');
 if(K!=null){const u=haut.filter(z=>E.trous.some(b=>gene(b,[z]))),w=u.filter(z=>!z.poutre),c=u.filter(z=>z.poutre);if(w.length)r.push(`Au ${NIVEAU[K]}, le${s(w)} mur${s(w)} ${noms(w)} passe${w.length>1?'nt':''} au-dessus du vide.`);
  if(c.length)r.push(`Au ${NIVEAU[K]}, une colonne de la poutre ${noms(c)} tombe dans le vide.`);
  if(!E.trous.every(b=>D.contenu(formes[K],epDe(K),b)))r.push(`Il débouche hors des murs du ${NIVEAU[K]}.`);
  else if(!D.contenu(formes[K],epDe(K),arr)||gene(arr,haut.filter(z=>!u.includes(z))))r.push(`Laissez au moins 34 po libres à l’arrivée, au ${NIVEAU[K]}.`)}
 return r}
// Ce qui gêne un escalier du côté des autres : il en traverse un, il part au-dessus du vide d'une autre trémie ou y arrive, ou leurs deux trémies laissent trop
// peu de place entre elles pour les poutrelles jumelées et les chevêtres qui les portent.
const entre_=(a,b)=>[Math.max(a.x0,b.x0)-Math.min(a.x1,b.x1),Math.max(a.y0,b.y0)-Math.min(a.y1,b.y1)],croise_=(a,b)=>Math.max(...entre_(a,b))<-.1,ditNos=L=>`l’escalier ${L.map(o=>o.rang+1).join(', ').replace(/, (\d+)$/,' et $1')}`.replace(/^l’escalier (?=\d+(,| et))/,'les escaliers ');
function voisins(E,niv,bas,arr){
 const r=[],k=E.k,K=dessus(k),A=niv[k].departs.filter(o=>o.rang!==E.rang);if(!A.length&&!(niv[K]?.departs.length>1)&&!(niv[k].venus.length>1))return r;
 const T=A.filter(o=>o.corps.some(b=>E.corps.some(c=>croise_(b,c)))),P=A.filter(o=>!T.includes(o));if(T.length)r.push(`L’escalier traverse ${ditNos(T)}.`);
 const B=P.filter(o=>o.corps.some(b=>croise_(b,bas)));if(B.length)r.push(`La première marche donne contre ${ditNos(B)} : laissez 34 po libres devant elle.`);
 const V=niv[k].venus.filter(o=>o.rang!==E.rang&&o.trous.some(b=>croise_(b,bas)||E.corps.some(c=>croise_(b,c))));if(V.length)r.push(`Il part au-dessus du vide de ${ditNos(V)} du ${NIVEAU[V[0].k]}.`);
 if(K==null)return r;
 const H=P.filter(o=>o.trous.some(b=>croise_(b,arr))),M=(niv[K]?.departs||[]).filter(o=>o.rang!==E.rang&&o.corps.some(b=>croise_(b,arr)));
 if(H.length)r.push(`Il arrive dans le vide de ${ditNos(H)}.`);if(M.length)r.push(`Au ${NIVEAU[K]}, ${ditNos(M)} bloque${M.length>1?'nt':''} son arrivée.`);
 // Le long des poutrelles, deux chevêtres doubles ; en travers, deux poutrelles jumelées.
 const s=sorteDe(K)?niv[K].sens??0:0,w=sorteDe(K)===2?5:7,S=P.filter(o=>!H.includes(o)&&o.trous.some(b=>E.trous.some(c=>{const e=entre_(b,c);return e[s]<7-.05&&e[1-s]<w-.05})));
 if(S.length)r.push(`Sa trémie est trop près de celle de ${ditNos(S)} : laissez au moins 7 po entre ${S.length>1?'elles':'les deux'}, pour les poutrelles jumelées et les chevêtres qui les portent.`);
 return r}
// Les lignes d'appui du plancher où un escalier débouche, et la place de sa trémie par rapport à elles. `a` : la ligne, `x0` et `x1` : les bords de la trémie,
// `demi` : la demi-épaisseur de ce qui la porte, mur porteur ou poutre, 2 1/4 po pour une poutre d'office.
function lignesPres(E,niv){const N=niv[dessus(E.k)];if(!N||!E.trous.length||!N.appuis?.length)return[];const c=N.sens?'y':'x',d=N.sens?'x':'y',m=(f,q)=>f(...E.trous.map(b=>b[q])),x0=m(Math.min,c+0),x1=m(Math.max,c+1),u0=m(Math.min,d+0),u1=m(Math.max,d+1);
 return lignesAppui(N).filter(l=>l[1]-48<u1&&l[2]+48>u0).map(([a])=>({a,x0,x1,axe:N.sens,long:u1-u0>x1-x0,demi:(niv[E.k].Z.find(z=>z.ok&&(z.porteur||z.poutre)&&Math.abs(z.u[N.sens?0:1])>.98&&Math.abs((N.sens?z.y0:z.x0)-a)<3)?.e??4.5)/2}))}
// Une place pour un escalier neuf : sous ou sur celui d'un autre niveau, sinon la plus centrale où il ne gêne rien. Sa trémie se range le long
// de la ligne d'appui plutôt que de la couper : la poutre ou le mur porteur passe alors tout droit à côté, sans colonne dans les marches.
// `rang` : 0 pour l'escalier principal. Un autre se place d'abord dans la cage de même numéro d'un autre niveau, sinon le plus loin possible des premiers : deux
// issues valent par la distance qui les sépare.
function proposerEsc(k,rang=0){
 const niv=bati.niv,autre=ordre().map(i=>niv[i]?.departs[rang]).find(Boolean),A=rang?niv[k].departs.filter(o=>o.rang!==rang):[];let best=null;
 const placer=e=>({...situer(k,e,niv[k].Z),rang}),juger=(e,poids)=>{const E=placer(e),d=defauts(E,niv).length*1e6+poids(E);if(!best||d<best.d)best={d,e}};
 if(autre)juger({...autre.src},()=>0);if(best?.d<1e6)return{...best.e,auto:1};
 // La recherche se fait dans le plus petit des deux niveaux qu'il relie.
 const[lx,ly]=formes[k].cadre,K=dessus(k),P=(K!=null&&Math.abs(formes[K].aire)<Math.abs(formes[k].aire)?formes[K]:formes[k]).pts,[x0,y0]=[0,1].map(a=>Math.min(...P.map(p=>p[a]))),[x1,y1]=[0,1].map(a=>Math.max(...P.map(p=>p[a]))),mx=x1-x0,my=y1-y0;
 for(const sens of mx>=my?[0,2,1,3]:[1,3,0,2])for(let i=1;i<16;i++)for(let j=1;j<16;j++)juger({...ESCALIER,sens,p:[(x0+mx*i/16)/lx,(y0+my*j/16)/ly],x:null,y:null},E=>(A.length?3*(mx+my)-3*Math.min(...A.map(o=>Math.hypot(o.c[0]-E.c[0],o.c[1]-E.c[1])))+E.dist.reduce((s,o)=>o.nom?Math.min(s,Math.abs(o.v)):s,60):Math.hypot(E.c[0]-x0-mx/2,E.c[1]-y0-my/2))+(sens===(mx>=my?0:1)?0:40)+90*lignesPres(E,niv).filter(l=>l.a>l.x0&&l.a<l.x1).length);
 // La trémie serrée contre la ligne d'appui la plus proche, s'il y en a une le long d'elle.
 {const E=placer(best.e),l=lignesPres(E,niv).filter(l=>l.long&&(l.a<=l.x0||l.a>=l.x1)).map(l=>({...l,v:l.a<=l.x0?l.a+l.demi-l.x0:l.a-l.demi-l.x1})).filter(l=>Math.abs(l.v)<30).sort((p,q)=>Math.abs(p.v)-Math.abs(q.v))[0];
  if(l){const p=[...best.e.p];p[l.axe]+=l.v/(l.axe?ly:lx);const e={...best.e,p};if(!defauts(placer(e),niv).length)return{...e,auto:1}}}
 // À moins de 2 pi d'un mur, autant s'y coller.
 const e={...best.e};for(const o of placer(e).dist)if(o.nom&&o.v>.05&&o.v<24&&!e[o.axe])e[o.axe]={s:o.s,d:0};
 return{...(defauts(placer(e),niv).length*1e6>best.d?best.e:e),auto:1}}
// Quand la forme d'un niveau change, un escalier que la page avait placé et qui ne sert plus se replace. Celui qu'on a déplacé reste où il est.
function replacerEsc(){for(const k of ordre())for(let i=0;i<(bati?.niv[k]?.departs.length||0);i++){const E=bati.niv[k].departs[i];if(!fautes.length&&E?.src.auto&&E.defauts.length){poserEsc(k,i,proposerEsc(k,i));calculer()}}}

// Le grenier aménagé que le toit permet, d'après les réglages `O`. `sol` : la cote du plancher du dernier étage.
const permis=(S,G,O,sol)=>{x.c_grenier(...S,...G,...O,mem.t,Grenier.NB);return Grenier.resultat([...F(mem.t,Grenier.NB)],sol)};
// Le croquis et ses cotes se résolvent ici ; le reste attend le module, qui peut tarder sur un réseau lent.
// Une cote déjà connue vient de changer au clavier : le mur bouge, et ce qui est dans la maison reste où il était.
let coteChangee=false;
function calculer(){
 Normes.saisir(etat.ville===Normes.AUTRE?etat.neige:null);
 recoter();const f=etat.forme||EXEMPLE,neuf=D.resoudre(f);
 if(!neuf.erreurs.length){const A=coteChangee&&etat.forme&&bati?.f===etat.forme?bati.niv[0].r:null,o=A&&Etirer.suivre(A,neuf);coteChangee=false;if(o){resolu=A;formes=Object.fromEntries(bati.ordre.map(k=>[k,bati.niv[k].r]));transposer({...o,f,r:neuf})}}
 resolu=neuf;if(!ordre().includes(etat.niv))etat.niv=0;
 const K=ordre();formes={};for(const k of K){formes[k]=formeDe(k);formes[k].nus=resolu.L.map((_,i)=>existe(k,i));if(k===SS&&!formes[k].aligne&&!formes[k].erreurs.length&&D.sortDe(formes[k].pts,emprise().pts))formes[k].erreurs.push({type:'dehors'})}
 fautes=[...resolu.erreurs,...K.flatMap(k=>formes[k].erreurs.map(e=>({...e,niveau:k})))];
 // Une faute laisse à l'écran le dernier bâtiment juste, sauf s'il lui manque un niveau qu'on vient d'ajouter.
 if(fautes.length&&bati&&K.some(k=>!bati.niv[k]))bati=null;
 if(x&&!fautes.length){
  // Les tableaux du module vont du rez-de-chaussée au dernier étage, puis au sous-sol.
  const M=[0,1,2,SS].filter(k=>K.includes(k)),der=dernier_(),niv={},O=[mem.o,NO];if(descentes)descentes.niv=niv;
  for(const k of M){const r=formes[k],c=D.contour(r),n=c.noms.length;niv[k]={k,r,c,n,contour:Float32Array.from(c.pts),rang:Object.fromEntries(c.noms.map((l,i)=>[l,i])),existants:r.nus,aire:Math.abs(r.aire)/144}}
  // Le sous-sol se mesure à la face du béton ; la charpente qu'il porte garde son propre contour.
  if(niv[SS]&&debord()){const r=D.etager(resolu,reculs(SS)),c=D.contour(r);r.nus=formes[SS].nus;niv[SS].bois=Object.assign(Object.create(niv[SS]),{r,c,n:c.noms.length,contour:Float32Array.from(c.pts),rang:Object.fromEntries(c.noms.map((l,i)=>[l,i])),aire:Math.abs(r.aire)/144})}
  const o=reglages([0,1,2,SS].map(k=>niv[k]?.n||0)),S=[mem.c,0],G=[mem.g,0];let commun=null;
  for(const k of[0,1,2]){const q=etat.niveaux[k].sens,N=niv[k]&&sousPlancher(k,niv);if(q!=null||!N||!sorteDe(k)){o[11+k]=q??0;continue}
   if(N.r.pareil&&commun!=null){o[11+k]=commun;continue}F(mem.c1,N.n*2).set(N.contour);o[11+k]=meilleurSens(N.n*2,o);if(N.r.pareil)commun=o[11+k]}
  // Le plafond en pente du dernier étage suit les vingt-huit premiers réglages : 393 216 et ce qu'on en demande ; puis le grenier aménagé, 720 896 ;
  // puis la pente du second versant, si elle n'est pas celle du premier : 655 360.
  // Sous un toit plat, ces deux choix attendent : ils reviennent avec les versants.
  if(etat.forme&&!etat.plat)o.push(...Plafond.options(etat.plafond,etat.S),...Grenier.options(etat.grenier),...Pentes.options(etat.pentes));O[1]=o.length;F(mem.o,o.length).set(o);
  // Les pignons d'usage, puis ceux qu'on a choisis : ceux du grand toit suivent le dernier étage, ceux d'un toit bas, le niveau qu'il couvre.
  let contour=Float32Array.from(M.flatMap(k=>[...niv[k].contour])),d=Uint32Array.from(M.flatMap(k=>niv[k].c.noms.map(l=>niv[k].existants[l]?2:0)));S[1]=contour.length;G[1]=d.length;
  F(mem.c,S[1]).set(contour);U(mem.g,G[1]).set(d);x.c_proposer_pignons(...S,...G,...O);d.set(U(mem.g,G[1]));const usage=d.slice();let u=0;
  for(const k of M){const N=niv[k],q=k===der?etat.plat?null:etat.pig:etat.niveaux[k].pig;N.de=u;if(etat.forme&&q?.length===resolu.L.length)N.c.noms.forEach((l,i)=>{if(!N.existants[l]){const g=groupe(k,l).map(j=>q[j]);d[u+i]=g.includes(3)?3:g.some(Boolean)?1:0}});
   N.demande=d.subarray(u,u+N.n).includes(3);u+=N.n}
  U(mem.g,G[1]).set(d);
  // Le toit plat vient après les pignons d'usage : ils servent encore à dire quels autres toits le remplaceraient.
  const PL=etat.forme&&etat.plat;if(PL){o.push(...ToitPlat.options(PL));O[1]=o.length;F(mem.o,o.length).set(o)}
  // Les toits, du plus bas au plus haut : le contour de chacun, le mur que suit chaque côté, et ce qu'il y fait (0 versant, 1 pignon, 2 contre un mur, 4 bord d'un toit plat).
  const nt=x.c_toits(...S,...G,...O,mem.t,4000),vt=F(mem.t,4000).slice(),toits=[];
  for(let i=0,j=0;i<nt;i++){const n=vt[j+1],P=Array.from({length:n},(_,q)=>vt.subarray(j+4+q*4,j+8+q*4)),plat=P.some(q=>q[3]===4);toits.push({i,plat,niveau:vt[j],pts:P.map(q=>[q[0],q[1]]),de:P.map(q=>q[2]),sortes:P.map(q=>q[3]),doute:P.some(q=>q[2]>=1000&&!q[3]),bas:i<nt-1,pente:plat?0:i===nt-1||!o[24]?etat.S:etat.Sb});j+=4+4*n}
  // Les pignons que le module retient réellement, et le haut d'un toit d'un seul versant.
  for(const k of M){const N=niv[k];N.usage=usage.subarray(N.de,N.de+N.n);const a=(i,g)=>toits.some(T=>T.niveau===k&&T.sortes.some((s,q)=>s===g&&T.de[q]===i));N.pignons=Uint32Array.from(N.c.noms,(l,i)=>N.existants[l]?2:a(i,3)?3:a(i,1)?1:0);N.seul=N.pignons.includes(3);d.set(N.pignons,N.de)}
  U(mem.g,G[1]).set(d);x.c_pignons_possibles(...S,...G,...O,mem.t,G[1]);const possibles=U(mem.t,G[1]).slice();for(const k of M)niv[k].possibles=possibles.subarray(niv[k].de,niv[k].de+niv[k].n);
  for(const k of K)lever(niv[k],toits,S,G,O);
  // Le garage se trouve d'après les murs intérieurs et les portes : ceux du rez-de-chaussée se relèvent une fois sa limite connue.
  const garage=etat.forme&&etat.bat.dg?baisser(niv,contour,d,o,S,G,O):null;if(garage?.maison){contour=garage.contour;d=garage.drapeaux;lever(niv[0],toits,S,G,O)}
  // Les fenêtres que la page propose au sous-sol laissent du béton aux deux bouts de chaque poutre : sinon, il y faudrait une colonne.
  if(niv[SS]&&!(etat.forme&&etat.niveaux[SS].baies)&&niv[SS].baies.length){const N=niv[SS],C=K.flatMap(k=>niv[k].ct),[c,n]=seul(sousPlancher(0,niv));F(mem.k,C.length).set(C);
   x.c_poutrelles(c,n,mem.k,C.length,mem.s,0,...O,0,mem.q,ZONE,mem.t,3);const[a,b]=U(mem.t,3),v=F(mem.q,(a+b)*3),y=o[11]?0:1,L=new Map();
   for(let i=a;i<a+b;i++){const q=v[i*3],l=Math.round(v[i*3+1]),w=L.get(l)||[1e9,-1e9];L.set(l,[Math.min(w[0],q),Math.max(w[1],q)])}
   N.eviter=[...L].flatMap(([l,[p,q]])=>N.c.noms.flatMap((_,i)=>{const P=N.contour,j=(i+1)%N.n,A=[P[i*2],P[i*2+1]],B=[P[j*2],P[j*2+1]],d=B[1-y]-A[1-y];if(Math.abs(d)<1)return[];const s=(l-A[1-y])/d,w=A[y]+(B[y]-A[y])*s;return s>0&&s<1&&(w<p&&w>p-60||w>q&&w<q+60)?[{i,p:s*Math.hypot(B[0]-A[0],B[1]-A[1]),m:12}]:[]}));
   if(N.eviter.length)lever(N,toits,S,G,O)}
  // Les hauteurs propres suivent les réglages, cinq nombres par mur.
  for(const k of K)niv[k].saisis.forEach((p,i)=>{if(p)o.push(256*k+i,p.g,p.d,p.s,p.c)});
  // Puis les poutres sur colonnes : 65 536 + numéro du mur, hauteur, écart permis entre colonnes, sorte de colonne, 0.
  for(const k of K)for(const z of niv[k].Z)if(z.ok&&z.poutre)o.push(65536+256*k+z.i,z.pt.h,z.pt.o,z.pt.c,0);
  // Les murs préfabriqués : la longueur d'une section, puis les joints saisis, quatre à la fois. Un mur qui en a, ou qui n'en veut aucun, garde les siens.
  if(usine()){o.push(197632,etat.bat.long,0,0,0);for(const k of K)niv[k].tous.forEach((M,l)=>{const J=enSections(M,k)&&jointsDits(M,k,l);if(J)for(let i=0;i<Math.max(1,J.length);i+=4)o.push(196608+256*k+M.i,...[0,1,2,3].map(j=>J[i+j]||0))})}
  // Et l'ouverture des poutrelles ajourées pour les conduits : 262 144, sa largeur, 0, 0, 0.
  o.push(262144,etat.sol.conduit,0,0,0);
  // Et le recul de la charpente : 262 145, en pouces, 0, 0, 0.
  if(debord())o.push(262145,debord(),0,0,0);
  // Et les linteaux : 786 432, 1 quand ils se collent sous la sablière, 0, 0, 0.
  if(etat.bat.lin)o.push(786432,1,0,0,0);
  // Et les chevrons d'un toit sans ferme, quand il leur en faut de plus serrés ou de plus larges : 851 968, entraxe, 8 ou 10 pour ceux qui montent contre un mur, 0, 0.
  const chevrons=choisirChevrons(etat.forme?toits:[],niv);if(chevrons.e<24)o.push(851968,chevrons.e,chevrons.c,0,0);
  // Les fenêtres des pignons du grenier : ce que le toit permet se demande d'abord, et celles qu'on n'a pas choisies se proposent d'après lui. Au-dessus de
  // deux étages, l'une d'elles sert de sortie : la hauteur du plancher au-dessus du sol borne alors son appui.
  if(etat.forme&&etat.grenier){O[1]=o.length;F(mem.o,o.length).set(o);const R=permis(S,G,O,Array.from({length:der},(_,k)=>hautMur(k)+etat.sol.prof+.71875).reduce((a,b)=>a+b,0));o.push(...Grenier.ouvertures(Grenier.fenetres(etat.grenier,R,der?R.sol+R.dessus-terrain():0)))}
  terrasser(K,niv,o,S,G);const oL=o.length;lucarner(K,niv,o,S,G,toits);O[1]=o.length;F(mem.o,o.length).set(o);
  // `departs` : tous les escaliers qui partent d'un niveau, le principal d'abord ; `venus` : tous ceux qui y arrivent, et `trous` leurs trémies. `esc` et `venu` : le principal.
  for(const k of K){const h=dessus(k);if(etat.forme&&h!=null){const L=escsDe(k).map((e,i)=>({...situer(k,e,niv[k].Z),rang:i}));Object.assign(niv[k],{departs:L,esc:L[0]||null});Object.assign(niv[h],{venus:L,venu:L[0]||null,trous:L.flatMap(E=>E.trous.map(t=>({...t,de:E.rang})))})}}
  const st=K.flatMap(k=>niv[k].st),bt=Float32Array.from(K.flatMap(k=>niv[k].bt)),ct=Float32Array.from(K.flatMap(k=>niv[k].ct)),et=Float32Array.from(K.flatMap(k=>niv[k].departs.flatMap(E=>nombresEsc(k,E.src,E.x,E.y))));
  F(mem.b,bt.length).set(bt);F(mem.k,ct.length).set(ct);F(mem.s,et.length).set(et);
  // Sans réponse, la charpente du toit plat va dans le sens le plus court entre ses appuis, à moins que l'autre se passe d'appuis à ajouter ; à égalité, dans celui du plancher.
  const lirePlat=()=>{if(!x.c_toit_plat(...S,...G,mem.k,ct.length,...O,mem.q,ZONE,mem.t,2))return null;const n=[...U(mem.t,2)];return ToitPlat.resultat(F(mem.q,ToitPlat.NB+3*(n[0]+n[1])),n)};
  let plat=PL?lirePlat():null;if(plat&&PL.sens==null){const j=o.indexOf(ToitPlat.NUMERO,NO)+4,mettre=v=>{o[j]=v;F(mem.o,o.length).set(o)};mettre(1);const q=lirePlat();if(ToitPlat.mieux(q,plat,sorteDe(der)?o[11+der]===1:null))plat=q;else mettre(0)}
  const batir=()=>{empans=null;return x.c_batir(...S,...G,mem.b,bt.length,mem.k,ct.length,mem.s,et.length,...O,mem.p,CP,mem.i,usine()?INFOS:97)};
  // La place des pièces se réserve d'après l'aire des planchers : trop petite, un grand bâtiment se bâtirait deux fois.
  const loger=n=>{if(n>CP){x.blood_free(mem.p,mem.tp*CP);CP=n;mem.p=reserver(mem.tp*CP)}};loger(Math.ceil(K.reduce((s,k)=>s+niv[k].aire,0)*1.5)+2000);
  let np=batir();if(np>CP){loger(np+2000);np=batir()}
  pieces=np;const infos=F(mem.i,97).slice(),ter=mesurerTer(K,niv,S,G,O,bt.length),lucs=mesurerLuc(K,niv,S,G,O);
  // Les joints que le module a faits, mur par mur, du bout gauche.
  for(const k of K)niv[k].joints={};if(usine()){const v=F(mem.i,INFOS),n=Math.min(v[97],(INFOS-98)>>1);for(let i=0;i<n;i++){const no=v[98+i*2];(niv[no>>8].joints[no&255]||=[]).push(v[99+i*2])}}
  // Le bord de chaque toit, ses lignes et ses mesures, puis les fermes.
  for(const T of toits){T.bords=D.decaler(T.pts,T.sortes.map(s=>s===2||s===4?0:-(s?(o[8]<4?0:o[8]):o[7])));T.lignes=[];
   const nl=x.c_toiture(...S,...G,...O,T.i,mem.a,300,mem.t,6);for(let q=0;q<nl;q++){const v=F(mem.a+q*mem.ta,6),s=U(mem.a+q*mem.ta+24,1)[0];T.lignes.push([v[0],v[1],v[3],v[4],s])}}
  const nf_=Math.min(x.c_disposition(...S,...G,...O,mem.q,ZONE),ZONE/20),dispo=Fermes.lire(F(mem.q,nf_*Fermes.NB).slice(),nf_),modeles=Fermes.modeles(dispo,nt-1);
  x.c_pentes(...S,...G,...O,mem.t,Pentes.NB);const pentes=Pentes.resultat([...F(mem.t,Pentes.NB)]);
  x.c_plafond(...S,...G,...O,mem.t,Plafond.NB);const plafond=Plafond.resultat([...F(mem.t,Plafond.NB)],infos[6+6*der]),grenier=permis(S,G,O,infos[6+6*der]);
  for(const m of modeles)if(Fermes.enPente(m))m.plafond={p:plafond.pente,debut:plafond.debut,fin:plafond.fin,monte:plafond.milieu-plafond.plat,ep:epDe(der)};else if(m.sorte===Fermes.GRENIER)m.grenier={large:grenier.large,haut:grenier.haut,genou:grenier.genou,plat:grenier.plat,entrait:grenier.entrait,arbaletrier:grenier.arbaletrier};
  x.c_enveloppe(...S,...G,mem.b,bt.length,...O,mem.t,46+12*nt);const e=[...F(mem.t,46+12*nt)];
  for(const k of M){const v=e.slice(k*10,k*10+10);niv[k].E={tour:v[0],tourInt:v[1],aire:v[2],dedans:v[3],vides:v[4],beton:v[5],volume:v[6],dehors:v[7],neuf:v[8],neufInt:v[9]}}
  // Le garage plus bas : ses murs, sa dalle, et la maison sans lui.
  if(garage?.maison){const[tour,tourInt,aire,dedans,limite,beton]=e.slice(40+12*nt),E=niv[0].E;Object.assign(garage,{tour,tourInt,aire,dedans,limite,beton});niv[0].logis.E={...E,aire:E.aire-aire,neuf:E.neuf-tour+limite,tour:E.tour-tour+limite}}
  if(niv[SS]?.bois){const{r,aire}=niv[SS].bois,long=f=>r.L.reduce((s,l,j)=>f(r.cote[j])?s+l/12:s,0);niv[SS].bois.E={...niv[SS].E,aire,tour:long(()=>1),neuf:long(l=>!r.nus[l])}}
  for(const T of toits){const v=e.slice(40+T.i*12,52+T.i*12);Object.assign(T,{aire:v[1],soffite:v[2],triangles:v[3],plafond:v[4],mesures:v.slice(5,11),chevrons:v[11],profil:!T.bas&&pentes.forme?pentes:null});T.pans=Pentes.pans(T)}
  for(const k of K){const N=niv[k];N.sens=o[11+k]??0;if(!sorteDe(k))continue;const[c,n]=seul(sousPlancher(k,niv));x.c_poutrelles(c,n,mem.k,ct.length,mem.s,et.length,...O,k,mem.q,ZONE,mem.t,4);const[a,b,h,w]=U(mem.t,4),v=F(mem.q,(a+b)*3+h*4+w),t=Array.from({length:a+b},(_,i)=>{const o=i<w?v[(a+b)*3+h*4+i]:-1;return[v[i*3],v[i*3+1],v[i*3+2],o===-1?null:o]});
   N.poutrelles=t.slice(0,a);N.appuis=t.slice(a);N.chevetres=Array.from({length:h},(_,i)=>{const j=(a+b)*3+i*4;return{x0:v[j],y0:v[j+1],x1:v[j+2],y1:v[j+3]}})}
  // Où le module a mis les colonnes de chaque poutre, le long d'elle, et jusqu'où elle entre dans ses murs.
  for(const k of K)for(const z of niv[k].Z)if(z.ok&&z.poutre){const p=elevation(z.i,k,niv[k]);z.colonnes=Poutres.colonnes(p);z.va=Poutres.etendue(p,z.L);z.fut=Poutres.colonne(z.pt,z.colonnes[0]?.n)}
  for(const k of K)for(const E of niv[k].departs)E.defauts=defauts(E,niv);
  // `n` compte les lettres du rez-de-chaussée ; chaque niveau a aussi son propre nombre de murs.
  bati={cle:++cleBati,garage,f:etat.forme,n:resolu.L.length,contour,drapeaux:d,bt,st,ct,et,o,oL,infos,ter,lucs,niv,ordre:K,der,toits,dispo,modeles,plafond,plat,grenier,pentes,chevrons,toit:[0,1,2,3,4,5].map(i=>toits.reduce((s,T)=>s+T.mesures[i],0)),aire:niv[0].aire,total:K.reduce((s,k)=>s+boisDe(niv[k]).aire,0),pareils:K.every(k=>niv[k].r.aligne),
   // L'emprise du béton : ses coins, son aire en pieds carrés, et la longueur de ses murs neufs, en pieds.
   emprise:(r=>{const c=D.contour(r);return{r,poly:c.noms.map((_,i)=>[c.pts[i*2],c.pts[i*2+1]]),aire:Math.abs(r.aire)/144,neuf:debord()?r.L.reduce((s,l,j)=>formes[0].nus[r.cote[j]]?s:s+l/12,0):niv[0].E.neuf}})(emprise()),
   // Ce qui suit est celui du niveau affiché.
   get ici(){return this.niv[etat.niv]||this.niv[0]},get Z(){return this.ici.Z},get baies(){return this.ici.baies},get portes(){return this.ici.portes},get plages(){return this.ici.plages},get tous(){return this.ici.tous},get L(){return this.ici.L},get sens(){return this.ici.sens},get poutrelles(){return this.ici.poutrelles},get appuis(){return this.ici.appuis}};
  // Les charges concentrées, du toit au sol, puis les semelles des colonnes.
  const nc_=Math.min(x.c_charges(...S,...G,mem.b,bt.length,mem.k,ct.length,mem.s,et.length,...O,mem.q,ZONE),ZONE/10);
  bati.charges=Charges.lire(F(mem.q,nc_*Charges.NB).slice(),nc_);
  if(!descentes&&K.some(k=>proposees_(k)&&bati.charges.some(c=>c.etapes.some(e=>e.k===k&&e.recu===Charges.OUVERTURE&&e.par%256<niv[k].n)))){
   descentes={L:bati.charges,avant:Object.fromEntries(K.filter(proposees_).map(k=>[k,niv[k].baies.map(b=>({i:b.i,a:b.a,l:b.l}))])),niv:null};try{return calculer()}finally{descentes=null}}
  bati.semelles=Charges.semelles(bati.charges,voisinsDe,(c,e)=>duToit(c)?Infinity:solivesSur(c,e).max);charge_=null;
  trouverPieces();sale=true;montrer();
 }
 const a=!!etat.forme&&!!bati;$('b-cotes').hidden=$('s-murs').hidden=$('s-quantites').hidden=$('code').hidden=$('comparer').hidden=!a;if(!a)$('charges').hidden=true;$('b-bref').hidden=!!etat.forme;document.body.toggleAttribute('data-barre',a);
 if(a){etat.mur=borne(etat.mur,0,bati.tous.length-1);if(bati.tous[etat.mur].absent)etat.mur=bati.ici.r.part[etat.mur]?.m??premier();cotes();fiche();quantites();selonLeCode();ficheCharges()}
 escalier_();dessiner();statut();
}
// Les murs du rez-de-chaussée qui n'en font qu'un à ce niveau, sous la lettre `l`.
const groupe=(k,l)=>formes[k].part.flatMap((p,i)=>p?.m===l?[i]:[]);
const aToit=()=>platIci()||!!bati?.dispo.some(f=>bati.toits[f.toit].niveau===etat.niv);
const mode=()=>!etat.forme||etat.vue==='toit'&&!aToit()?'contour':etat.vue==='poutrelles'&&!sorteDe(etat.niv)||etat.vue==='escalier'&&dessus(etat.niv)==null?'contour':etat.vue;
function statut(){
 $('fil').style.width=(etat.o==='maison'?Math.min(100,etat.av):etat.forme&&resolu?resolu.etat.filter(e=>e!=='est').length/resolu.etat.length*100:0)+'%';
 const p=x&&bati?x.c_posees(mem.p,pieces,etat.av/100):0;
 if(etat.o==='maison'){$('posees').textContent=bati?`${nf(p)} pièces sur ${nf(x.c_total(mem.p,pieces))}`:'';return}
 $('posees').textContent='';const s=$('stat');s.className='';
 if(!x){if(etat.forme&&!scene.dataset.panne)s.textContent='Le calcul se charge…';return}
 const m=mode();
 if(ruban&&bati&&etat.forme&&!fautes.length)s.textContent=ditRuban();
 else if(charge_&&bati&&etat.forme&&!fautes.length)s.textContent=ditCharge(charge_);
 else if(vise_)s.textContent=`Sur la photo, touchez le coin ${Calque.lieu(forme_().pts,vise_.i[vise_.de.length])} de la maison.`;
 else if(!etat.forme)s.textContent=ouvert?'Continuez le contour, ou fermez la forme.':photo_()?'Tracez le contour de la maison par-dessus la photo.':'Exemple en 3D : une maison de 32 × 24 pi.';
 else if(fautes.length){s.className='faux';const e=fautes[0];s.textContent=e.type==='fermeture'?`Le contour ne ferme pas : écart de ${D.pieds(Math.abs(e.sp-e.sm))}.`:phrase(e)}
 else if(pieceElue())s.textContent='Donnez un nom à cette pièce, ou touchez-en une autre.';
 else if(terElue()&&(m==='contour'||m==='cloisons'))s.textContent=`${terElue().nom} ${terElue().no} : ${m==='contour'?`glissez-${terElue().k?'le':'la'} le long de son mur, ou `:''}touchez une mesure. Ses réglages sont plus bas.`;
 else if(baieElue())s.textContent=`${nomBaie(baieElue())} du mur ${D.lettre(baieElue().m)} : touchez la mesure à changer.`;
 else if(m==='cloisons')s.textContent=pose?`Touchez le mur où va ${pose==='libre'?'l’ouverture':'la porte'}.`:elue()?`Faites glisser ${sansPorte(elue())?'l’ouverture':'la porte'}, ou touchez une distance.`:manie!=null&&etat.mur===bati.n+manie?'Tirez un bout pour l’étirer, le milieu pour le déplacer.':bati.Z.length?'Touchez un mur pour le déplacer, une pièce pour la nommer, ou tracez un autre mur.':'Tracez un mur intérieur, d’un bord à l’autre.';
 else if(m==='poutrelles')s.textContent=`${nf(bati.poutrelles.length)} poutrelles${ditDoubles([etat.niv])}. La plus longue : ${D.pieds(Math.max(0,...bati.poutrelles.map(p=>p[2]-p[1])))}.`;
 else if(m==='toit')s.textContent=lucElue()?.batie?`Lucarne ${lucElue().no} : glissez-la sur le toit, ou touchez une mesure.`:platIci()?insecable(ToitPlat.compter(etat.plat,bati.plat)):ditFermes();
 else if(m==='escalier'){const E=escIci(),n=bati.ici.departs.length;s.textContent=E?n>1?`Escalier ${E.rang+1} sur ${n}. Faites-le glisser, ou touchez-en un autre.`:'Faites glisser l’escalier. Près d’un mur, il s’y colle.':'Pas encore d’escalier à ce niveau.'}
 else s.textContent=[resume()+'.',...tropGrand()].join(' ').replace('Au-delà','Au-\u2060delà');
}

// ── Plan ──
let traits=[],ouvert=null,actif=null,ancien=null,G=null,appui=null;
// Les photos de plan du projet ouvert, par niveau ; le plan auquel elles appartiennent ; et la visée en cours.
let calques={},photosDe=null,vise_=null;
// Une porte à poser au prochain toucher (sa sorte), et celle qui est choisie : {c: mur intérieur, j: rang dans ce mur}, ou {baie: rang} pour une
// fenêtre ou une porte du contour.
let pose=null,choisie=null;
// Loupes du plan et de la vue 3D. `k` grossit ; `x` et `y` déplacent, en pixels sur le plan, en fraction de l'image en 3D.
// `GROS` : jusqu'où l'on s'approche. Dix fois sur le plan, ou plus pour un très long bâtiment : le numéro de chaque mur y trouve sa place.
const loupes={plan:{k:1,x:0,y:0},vue:{k:1,x:0,y:0}},GROS={get plan(){return Math.max(10,...(etat.forme&&resolu?D.cadreDe(resolu):[]).map(v=>v/264))},vue:8};
// Sur un téléphone, le dessin se réduit quand on descend dans les réglages. Le bloc du haut garde sa place dans la page, pour que rien ne saute sous
// le doigt : il glisse sous le bord de l'écran, et le dessin se resserre dans ce qui en reste. Un bouton lui rend sa pleine grandeur.
const fixe=document.querySelector('.fixe'),couche_=matchMedia('(max-height:500px) and (min-aspect-ratio:1/1) and (max-width:959px)'),reduit=()=>document.body.dataset.petit!=null;
let creuse=0,grand=false,defile=0,bientot=0,revenirA=0;
function replier(){
 const P=$('p-plan'),b=$('t-plan'),oui=!!etat.forme&&etat.o!=='maison'&&!P.hidden&&!large.matches&&!couche_.matches&&document.body.dataset.clavier==null,
  entier=P.offsetHeight+creuse,tete=P.offsetTop-creuse,petit=Math.round(borne(innerHeight*.25,150,230)),course=oui&&!grand?Math.max(0,tete+entier-petit):0,c=Math.max(0,borne(scrollY,0,course)-tete);
 fixe.style.top=course?-course+'px':'';if(c!==creuse){creuse=c;P.style.setProperty('--creuse',c+'px')}
 document.body.toggleAttribute('data-petit',oui&&!grand&&entier-c<250);
 b.hidden=!oui||scrollY<=tete+24;if(!b.hidden){b.setAttribute('aria-pressed',grand);b.title=grand?'Réduire le dessin':'Agrandir le dessin';b.setAttribute('aria-label',b.title)}}
$('t-plan').onclick=()=>{grand=!grand;dessiner()};
// Pendant le défilement, le dessin suit en se mettant à l'échelle ; ses lettres se replacent quand le doigt s'arrête. Une photo, elle, suit chaque fois.
addEventListener('scroll',()=>{if(defile++)return;requestAnimationFrame(()=>{defile=0;const avant=creuse,e=reduit();replier();if(creuse===avant&&reduit()===e)return;clearTimeout(bientot);bientot=setTimeout(()=>{bientot=0;dessiner()},photo_()?0:90)})},{passive:true});
// Le clavier et les cartes ramènent au dessin, en haut de la page ; une fois fermés, on revient où l'on était.
function monterAuPlan(){if(large.matches)return;if(document.body.dataset.clavier==null)revenirA=scrollY;scrollTo({top:0})}
// La barre du bas mène à une partie de la page : le plan revient à l'écran, réduit, et la partie se place dessous.
Barre.monter(()=>{onglet('plan');if(grand){grand=false;dessiner()}else replier()});
// Un signe double ne commence jamais une ligne.
const insecable=t=>t.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
// Une mesure ne se coupe pas en bout de ligne : 92 5/8 po, 4 × 8.
const mesure_=t=>t.replace(/(\d) (?=\d+\/\d)/g,'$1\u00a0').replace(/(\d) (?=(pi|po|m³)(?![a-zé]))/g,'$1\u00a0').replace(/(\d) × (?=\d)/g,'$1\u00a0×\u00a0');
// Un texte saisi, à écrire dans la page.
const html_=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const el=(n,a,t)=>{const e=document.createElementNS(NOIR,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e};
const chemin=(P,ferme)=>P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')+(ferme?'Z':'');
function dessiner(){
 replier();const petit=reduit();
 const w=svg.clientWidth||360,h=svg.clientHeight||340,m=mode(),photo=photo_();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.replaceChildren();
 svg.dataset.geste=ruban?'mesurer':vise_||petit||etat.forme&&m!=='cloisons'?'lire':'tracer';svg.dataset.mode=m;svg.toggleAttribute('data-loupe',!petit&&loupes.plan.k>1);$('z-plan').hidden=!etat.forme&&!photo;$('z-plan').lastElementChild.hidden=loupes.plan.k===1;{const b=$('z-plan').firstElementChild;b.hidden=!etat.forme||!!vise_||w<360&&ordre().length>3;b.setAttribute('aria-pressed',!!ruban)}
 $('invite').hidden=!!etat.forme||traits.length>0||!!photo;
 const out=$('outils');
 if(etat.forme&&!resolu)return;
 if(!etat.forme)suivreLoupe(w,h);if(vise_)return viserSur(w,h,out);
 const t=sorteDe(etat.niv),monte=etat.forme&&dessus(etat.niv)!=null,murs_=m==='cloisons'&&!!bati?.Z.some(z=>z.ok),toit_=etat.forme&&aToit(),porte_=m==='poutrelles'&&dessous(etat.niv)!=null&&!!bati?.appuis.length||m==='toit'&&platIci()&&bati.plat.appuis.length>0,cle=etat.forme?'f'+m+(platIci()?'q':'')+(porte_?'a':'')+(t?1:0)+(monte?1:0)+(toit_?'t':'')+(monte&&ici().esc?1:0)+(murs_?'p'+(pose||''):''):traits.length?(actif!=null?'d':'o'):(ancien?'a':'v')+(photo?'i':'');
 if(out.dataset.k!==cle){out.dataset.k=cle;const B=(a,t)=>`<button class="bouton" data-a="${a}">${t}</button>`,M=Object.keys(MODELES).map(n=>`<button class="bouton" data-a="modele" data-n="${n}">${n}</button>`).join(''),R=B('retour','Reprendre l’ancien plan'),I=B('tourner','Tourner')+B('photo','Changer')+B('retirer','Retirer');
  out.innerHTML=etat.forme?(murs_?`<div class="choix" role="group" aria-label="Ajouter dans un mur intérieur">${[['battante','+ Porte'],['libre','+ Ouverture']].map(([v,t])=>`<button data-a="pose" data-n="${v}" aria-pressed="${v===pose}">${t}</button>`).join('')}</div>`:'')+(porte_?`<div class="choix" role="group" aria-label="Porter la ligne orange">${[['mur','+ Mur porteur'],['poutre','+ Poutre']].map(([v,t])=>`<button data-a="porter" data-n="${v}">${t}</button>`).join('')}</div>`:'')+(m==='toit'&&!platIci()?B('lucarne','+ Lucarne'):'')+`<div class="choix" role="group" aria-label="Ce que montre le plan">${[['contour','Contour'],['cloisons',t&&monte&&toit_?'Cloisons':'Murs intérieurs'],...(t?[['poutrelles','Poutrelles']]:[]),...(monte?[['escalier','Escalier']]:[]),...(toit_?[['toit','Toit']]:[])].map(([v,t])=>`<button data-vue="${v}" aria-pressed="${v===m}">${t}</button>`).join('')}</div>`
   :{o:'<button class="bouton" data-a="annuler">Annuler le trait</button><button class="bouton plein" data-a="fermer">Fermer la forme</button>',d:'',v:M+B('photo','Photo d’un plan')+B('modeles','Modèles'),a:M+B('photo','Photo d’un plan')+R,vi:I,ai:I+R}[cle]}
 const doigt=(e,o)=>svg.append(el('path',{class:'doigt',d:traits.map(t=>chemin(t)).join(''),'stroke-width':e,opacity:o}));
 if(!etat.forme){placerPhoto(photo&&cadrePhoto(photo,w,h),true);
  if(traits.length){const g=ouvert&&actif==null;doigt(g?2:5,g?.35:1);
   if(g){svg.append(el('path',{class:'mur',d:chemin(ouvert),'stroke-width':6}));
    ouvert.slice(0,-1).forEach((p,i)=>{const q=ouvert[i+1];pastille(svg,(p[0]+q[0])/2,(p[1]+q[1])/2,D.lettre(i))})}}
  return}
 // Le niveau affiché ; ses murs gardent les lettres du rez-de-chaussée. Quand il n'a pas la même forme, le contour de l'autre paraît dessous.
 const niv_=etat.niv,r=forme_(),n=r.pts.length,vise=i=>cible?.cote===i||cible?.recul===i,textes=r.L.map((v,i)=>petit||m==='escalier'?'':cible?.cote===r.cote[i]&&k.touche?D.plan(saisie()):(r.etat[i]==='est'?'≈ ':'')+D.plan(v+(niv_?0:gain(r.cote[i])))),
  autre=niv_?formes[appuiDe(niv_)]:[formes[1],formes[SS]].sort(()=>m==='poutrelles'?-1:0).find(f=>f&&!f.aligne),fond=autre&&autre!==r&&!(autre.aligne&&r.aligne)?autre.pts:null;
 const bas=petit||document.body.dataset.clavier!=null?0:out.offsetHeight+16,vide=petit?35:46;G=D.mettre(r,textes,w,h,{petit,fixe:etire?.G,mg:petit&&plusieurs()?$('n-plan').offsetWidth-16:0,mb:bas?bas+(m==='escalier'||m==='toit'&&lucsVues().length?44:32):vide,bas,mt:bas?58:vide,obstacles:petit?[[w-58,0,w,54],...(plusieurs()?[[0,0,$('n-plan').offsetWidth+12,h]]:[])]:bas?[[w-(loupes.plan.k>1?182:140),0,w,50],...(photo?[[w-54,50,w,104]]:[]),...(plusieurs()?[[0,0,$('n-plan').offsetWidth+12,50]]:[])]:[],loupe:petit?null:loupes.plan,avec:[...(fond||[]),...coinsTer()],evite:[...platesTer(tersVues()),...(m==='toit'?lucsVues().map(T=>boiteDe(T.contour)):[])],mur:niv_===SS?5.5:epDe(niv_)});const{X,Y,E,ep}=G,d=chemin(E,true),seg=i=>[E[i],E[(i+1)%n]],pt=p=>[X(p[0]),Y(p[1])],
  // Le cadre à l'écran de quelques points du plan, donnés en pouces : x, y, x, y…
  boite_=(...v)=>{const x=v.filter((_,i)=>i%2===0).map(X),y=v.filter((_,i)=>i%2).map(Y);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
 if(photo?.vu&&['contour','cloisons','escalier'].includes(m)){if(!etire?.garde&&!resolu.erreurs.length&&!r.erreurs.length&&photo.n===n){const de=photo.tires?.get(cleForme(r));if(de&&de!==photo.de){photo.de=de;garderPhoto(niv_)}photo.M=Calque.caler(photo.de,photo.i.map(i=>r.pts[i]))||photo.M}const M=photo.M,z=G.z;placerPhoto(M&&[M[0]*z,-M[1]*z,M[2]*z,-M[3]*z,X(M[4]),Y(M[5])])}else placerPhoto(null);
 const faux=resolu.erreurs.length+r.erreurs.length>0,pret=!fautes.length&&!!bati,cl=el('clipPath',{id:'dedans'});cl.append(el('path',{d}));if(fond)svg.append(el('path',{class:'fond',d:D.horsDe(fond,r.pts,1+debord()).map(s=>chemin(s.map(pt))).join('')}));svg.append(cl,el('path',{class:'sol',d}));
 if(pret)tracerTer(m,pt);if(pret&&(m==='contour'||m==='cloisons'))teinterPieces(pt);
 if(pret){
  if(m==='poutrelles'){const V=(a,p)=>bati.sens?[X(p),Y(a)]:[X(a),Y(p)],J=jumelees(niv_),Q=etudeDe(niv_),cases=Q.bandes.map(b=>boite_(...b.cadre));
   for(const a of Q.appuis)if(a.sorte!=='prevoir')svg.append(el('path',{class:'fond',d:chemin(Planchers.coins(a).map(pt),true)}));
   for(const b of cases)svg.append(el('rect',{class:'conduit',x:b[0],y:b[1],width:b[2]-b[0],height:b[3]-b[1]}));
   for(const q of bati.poutrelles){const[p,a,b]=q,u=V(a,p),v=V(b,p);svg.append(el('line',{class:J.has(q)?'poutrelle jumelee':'poutrelle',x1:u[0],y1:u[1],x2:v[0],y2:v[1]}))}
   for(const h of bati.ici.chevetres)svg.append(el('rect',{class:'chevetre',x:X(h.x0),y:Y(h.y1),width:(h.x1-h.x0)*G.z,height:(h.y1-h.y0)*G.z}));
   for(const l of lignesAppui()){const u=V(l[0],l[1]-bati.o[5]/2),v=V(l[0],l[2]+bati.o[5]/2);svg.append(el('line',{class:'appui',x1:u[0],y1:u[1],x2:v[0],y2:v[1]}))}
   // Le mot va où il ne couvre ni une lettre, ni un mur, ni une trémie, ni un appui.
   const dit=petit?null:Planchers.mot(cases,[[`Conduits, ${etat.sol.conduit} po`,72,12],['Conduits',42,12]],[...G.places.flatMap(m=>{const l=m.texte?m.texte.length*8.4:0,x=m.col?m.tx-l/2:m.tx;return[[m.gx-G.R,m.gy-G.R,m.gx+G.R,m.gy+G.R],...(l?[[x,m.ty-15,x+l,m.ty+4]]:[])]}),...bati.ici.trous.map(t=>boite_(t.x0,t.y0,t.x1,t.y1)),...bati.Z.filter(z=>z.ok).map(z=>boite_(...z.coins.flat())),...lignesAppui().map(l=>boite_(...(bati.sens?[l[1],l[0]-3,l[2],l[0]+3]:[l[0]-3,l[1],l[0]+3,l[2]])))]);
   if(dit)svg.append(el('text',{class:'dit-conduit',x:dit.x,y:dit.y+4,...(dit.v?{transform:`rotate(-90 ${dit.x} ${dit.y})`}:{})},dit.t));
   const c=!niv_&&surPoutrelles()?D.coeurHors(r.pts,surPoutrelles()):null;if(c)svg.append(el('text',{class:'dit-dalle',x:X(c.p[0]),y:Y(c.p[1])+4},c.d*G.z>44?'Dalle sur le sol':'Dalle'))}
  // Le toit attend qu'on lâche le mur qu'on tire.
  else if((m==='contour'||m==='toit')&&(!etire?.garde||etire.quoi==='luc'))for(const T of bati.toits){if(T.niveau!==niv_||T.plat)continue;svg.append(el('path',{class:'corniche',d:chemin(T.bords.map(pt),true)}));for(const [x0,y0,x1,y1,s] of T.lignes)svg.append(el('line',{class:'toit',x1:X(x0),y1:Y(y0),x2:X(x1),y2:Y(y1),'stroke-dasharray':s===2?'2 4':'7 4'}));
   const fleche=F=>{const[a,b]=[F.de,F.a].map(pt),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[(b[0]-a[0])/l,(b[1]-a[1])/l],c=s=>[b[0]-e[0]*9-e[1]*5*s,b[1]-e[1]*9+e[0]*5*s],q=.14*l,o=Math.abs(e[0])>.7?[0,-9]:[20,4],x=a[0]+e[0]*q+o[0],y=a[1]+e[1]*q+o[1],t=F.pente.length*3.4;
     return{a,b,c,x,y,cadres:[[x-t,y-11,x+t,y+4],[Math.min(a[0],b[0])-3,Math.min(a[1],b[1])-3,Math.max(a[0],b[0])+3,Math.max(a[1],b[1])+3]]}};
   for(const F of flechesDe(T,F=>fleche(F).cadres)){const{a,b,c,x,y,cadres}=fleche(F);
    svg.append(el('path',{class:'pente',d:`M${a} L${b} M${c(1)} L${b} L${c(-1)}`}),el('text',{class:'dit-pente',x,y},F.pente));(G.fleches||=[]).push(...cadres)}}}
 // Les murs à bâtir, en dedans de la ligne ; un mur existant les interrompt et se dessine au dehors, gris et hachuré.
 const nu=i=>!!r.nus?.[r.cote[i]],trace_=()=>{if(!E.some((_,i)=>nu(i)))return d;let t='';for(let i=0;i<n;i++)if(!nu(i)&&nu((i+n-1)%n)){const P=[E[i]];for(let j=i;!nu(j);j=(j+1)%n)P.push(E[(j+1)%n]);t+=chemin(P)}return t};
 svg.append(el('path',{class:faux?'mur faux':'mur',d:trace_(),'stroke-width':ep*2,'clip-path':'url(#dedans)'}));
 for(let i=0;i<n;i++)if(nu(i)){const[p,q]=seg(i),o=G.dehors(i),t=ep/2,L={x1:p[0]+o[0]*t,y1:p[1]-o[1]*t,x2:q[0]+o[0]*t,y2:q[1]-o[1]*t};svg.append(el('line',{class:'existant',...L,'stroke-width':ep}),el('line',{class:'hachure',...L,'stroke-width':ep,'stroke-dasharray':'2 5'}))}
 // Le mur choisi, en orange.
 for(const choisi of(etire?.coin||[etat.mur]).map(l=>r.cote.indexOf(l)))if(choisi>=0&&!terElue()&&m!=='poutrelles'&&m!=='escalier'&&m!=='toit'){const[p,q]=seg(choisi),o=G.dehors(choisi),t=nu(choisi)?-ep/2:ep/2;svg.append(el('line',{class:'choisi',x1:p[0]-o[0]*t,y1:p[1]+o[1]*t,x2:q[0]-o[0]*t,y2:q[1]+o[1]*t,'stroke-width':ep}))}
 // Escaliers : ceux qui arrivent du dessous, par leur trémie, puis ceux qui montent. Celui qu'on règle se dessine en dernier, par-dessus les autres.
 if(pret){for(const E of bati.ici.venus)tracerEsc(E,X,Y,'vide');if(m!=='poutrelles'&&m!=='toit'){const E=m==='escalier'?escIci():null;for(const o of bati.ici.departs)if(o!==E)tracerEsc(o,X,Y,E?'autre':'monte');if(E)tracerEsc(E,X,Y,'actif')}}
 // Murs intérieurs.
 if(pret)for(const z of bati.Z){if(!z.ok)continue;const q=z.coins,a=pt([(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2]),b=pt([(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2]),L={x1:a[0],y1:a[1],x2:b[0],y2:b[1]};
  const elu_=etat.mur===bati.n+z.k&&m!=='poutrelles'&&m!=='escalier';
  if(z.poutre){svg.append(el('path',{class:elu_?'poutre choisie':'poutre',d:chemin(z.coins.map(pt),true)}));for(const c of z.colonnes||[]){const p=pt([z.x0+z.u[0]*c.s,z.y0+z.u[1]*c.s]),t=Math.max(3.2,2.75*G.z);svg.append(el('rect',{class:'colonne',x:p[0]-t,y:p[1]-t,width:2*t,height:2*t}))}}
  else svg.append(el('line',{class:elu_?'choisi':z.porteur?'cloison porteur':'cloison',...L,'stroke-width':Math.max(z.e*G.z,z.porteur?4.5:3)}));const tirable=m==='contour'&&pret&&!petit;svg.append(el('line',{class:pose?'prise pose':'prise',...L,'data-cl':z.k,...(tirable?{style:'cursor:'+tendu(z.u[0],z.u[1])}:{})}));
   // Dans la vue du contour, une cloison se prend directement : le milieu la déplace, les bouts l'étirent.
   if(tirable&&z.L*G.z>=60)for(const[e,a,b]of[[0,0,20],[1,z.L-20/G.z,0]]){const q=s=>pt([z.x0+z.u[0]*s,z.y0+z.u[1]*s]),v=q(e?a:0),w=q(e?z.L:b/G.z);svg.append(el('line',{class:'prise',x1:v[0],y1:v[1],x2:w[0],y2:w[1],'data-cl':z.k,'data-prend':e,style:'cursor:'+tendu(z.u[1],z.u[0])}))}}
 // Ouvertures : une trouée dans le mur, avec un vitrage pour les fenêtres.
 if(pret)for(const b of[...bati.baies,...bati.portes]){if(b.hors)continue;const q=trouee(b,ep/G.z),a=pt([(q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2]),e=pt([(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2]),L={x1:a[0],y1:a[1],x2:e[0],y2:e[1]};
  svg.append(el('line',{class:'trou',...L,'stroke-width':(b.c!=null?Math.max(bati.Z[b.c].e*G.z,4.5):ep)+1.5}));if(b.bas>0&&b.c==null)svg.append(el('line',{class:'vitre',...L,'stroke-width':2}))}
 if(pret&&usine()&&(m==='contour'||m==='cloisons'))tracerJoints(pt);
 if(pret&&m==='cloisons'&&!pose)prisesBaies(pt);
 if(pret&&m!=='toit')for(const b of bati.portes)tracerPorte(b,pt,m!=='poutrelles'&&m!=='escalier');
 if(pret&&m==='toit'&&platIci())tracerPlat(pt);
 // Les mesures de la lucarne choisie prennent leur place avant les repères des fermes, qui les évitent.
 const mesures=pret&&m==='toit'?numerosLuc(pt,w,h-bas,petit,bas):null;if(mesures)tracerFermes(pt,mesures.pris,mesures.siennes);if(pret&&(m==='toit'||m==='contour'))tracerLucs(m,pt);
 if(m!=='cloisons'&&m!=='escalier')for(let i=0;i<n;i++){const[p,q]=seg(i);svg.append(el('line',{class:'prise',x1:p[0],y1:p[1],x2:q[0],y2:q[1],'data-mur':r.cote[i],...(m==='contour'&&pret?{style:'cursor:'+tendu(q[0]-p[0],q[1]-p[1])}:{})}))}
 if(pret&&m==='contour'){const tire=!petit&&!propre_(niv_);if(tire)coins(r);prisesBaies(pt,tire)}
 G.places.forEach((m,i)=>{const g=el('g',{'data-mur':m.i,style:'cursor:pointer'});pastille(g,m.gx,m.gy,m.nom,vise(m.i),G.R);
  if(m.texte)g.append(el('text',{class:etire?.change?.includes(m.i)?'tire':cible?.cote===m.i&&k.touche?'sai':r.etat[i],x:m.tx,y:m.ty,'text-anchor':m.col?'middle':'start'},m.texte));svg.append(g)});
 if(pret&&!etire?.garde)tracerCharges(m,pt);
 if(pret&&!petit&&m==='escalier'&&bati.ici.esc)jaugesEsc(escIci(),X,Y,w,h-bas);
 if(pret&&m!=='poutrelles'&&m!=='escalier'&&m!=='toit'){
  const O=bati.Z.filter(z=>z.ok&&!(petit&&etat.mur!==bati.n+z.k)),place=O.length&&placesNumeros(),caches=new Set();
  // Sur un étage de plus de 40 murs, un numéro qui en couvrirait un autre, ou la lettre ou la cote d'un mur du contour, attend qu'on s'approche. Les murs les
  // plus longs passent d'abord ; celui du mur choisi se montre toujours.
  if(O.length>40){const elu_=z=>etat.mur===bati.n+z.k,pris=etiquettesMurs();for(const z of[...O].sort((a,b)=>elu_(b)-elu_(a)||b.L-a.L)){const[x,y]=pt(place(z)),B=[x-11.5,y-11.5,x+11.5,y+11.5];
   if(elu_(z)||pris.every(q=>B[0]>=q[2]||B[2]<=q[0]||B[1]>=q[3]||B[3]<=q[1]))pris.push(B);else caches.add(z)}}
  for(const z of O)if(!caches.has(z)){const c=place(z),p=pt(c),g=el('g',{class:'numero','data-cl':z.k,style:surContour(c)?'pointer-events:none':'cursor:pointer'});g.append(el('rect',{x:p[0]-11,y:p[1]-11,width:22,height:22}),el('text',{x:p[0],y:p[1]+4.8,'text-anchor':'middle'},z.k+1));svg.append(g)}
  // Distances libres du mur choisi, par-dessus les numéros. Quand leurs étiquettes se toucheraient, elles s'écartent le long du mur.
  const z=bati.Z[etat.mur-bati.n],J=z?.ok&&m==='cloisons'&&!petit&&!elue()&&!pieceElue()?z.dist.filter(o=>o.nom&&o.v>=1).map(o=>{const a=[z.P[0]+z.m[0]*o.s*z.e/2,z.P[1]+z.m[1]*o.s*z.e/2],p=pt(a),q=pt([a[0]+z.m[0]*o.s*o.v,a[1]+z.m[1]*o.s*o.v]),vu=cible?.cl===z.k&&cible.s===o.s,t=D.plan(vu&&k.touche?saisie():o.v),l=t.length*7.7+12;return{o,p,q,vu,t,l,x:borne((p[0]+q[0])/2,l/2+3,w-l/2-3),y:(p[1]+q[1])/2}}):[];
  if(J.length===2&&Math.abs(J[0].x-J[1].x)<(J[0].l+J[1].l)/2+4&&Math.abs(J[0].y-J[1].y)<30)J.forEach((j,i)=>{const c=i?1:-1;if(Math.abs(z.u[0])>.5)j.x+=c*(j.l/2+3);else j.y+=c*15});
  for(const{o,p,q,vu,t,l,x,y}of J){const g=el('g',{'data-cl':z.k,'data-s':o.s,style:'cursor:pointer'});
   g.append(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}),el('rect',{class:vu?'cote vise':'cote',x:x-l/2,y:y-13,width:l,height:26,rx:5}),el('text',{x,y:y+6,'text-anchor':'middle'},t));svg.append(g)}
  if(elue()&&m==='cloisons')jaugesPorte(elue(),pt,w,h-bas);else{const b=etire?.b||baieElue();if(b&&!b.hors)jaugesPorte(b,pt,w,h-bas)}
  if(!petit)poignees(m,pt)}
 if(pret)numerosTer(pt,w,h-bas,petit,(m==='contour'||m==='cloisons')&&!etire,bas);mesures?.ecrire();if(pret&&(m==='contour'||m==='cloisons'))tracerNoms(m,pt);
 if(traits.length&&!pose)doigt(4,1);
 tracerRuban();
}
// Les charges concentrées : une case barrée là où des poteaux, des blocs ou une colonne en descendent une ; en pointillé, sa semelle, à sa grandeur ou
// juste assez grande pour se voir autour de la case.
function tracerCharges(m,pt){
 if(m==='toit'||m==='escalier'){charge_=null;return}const R=m==='poutrelles'?Charges.blocs(bati.charges,etat.niv).map(b=>({x:b.x,y:b.y,g:0,C:[b.c]})):Charges.reperes(bati.charges,etat.niv).filter(q=>m==='cloisons'||q.g===2);
 if(charge_){const q=R.find(q=>q.C.includes(charge_.C[0]));charge_=q?{...q,m}:null}
 for(const q of R){const[x,y]=pt([q.x,q.y]),t=Math.max(4.2,2.75*G.z),vu=charge_&&q.C===charge_.C,g=el('g',{class:'charge'+(q.g===2?' grave':'')+(vu?' vise':''),role:'button','aria-label':q.C.map(c=>Charges.origine(c,MOTS)).join(' ; ')}),S=q.semelle&&bati.semelles.find(s=>s.k===etat.niv&&Math.hypot(s.x-q.x,s.y-q.y)<6),d=S?.c?Math.max(S.c*G.z/2,t+1.5):0;
  if(d)g.append(el('rect',{class:'pied',x:x-d,y:y-d,width:2*d,height:2*d}));
  g.append(el('rect',{class:'case',x:x-t,y:y-t,width:2*t,height:2*t}),el('path',{class:'croix',d:`M${x-t} ${y-t}L${x+t} ${y+t}M${x-t} ${y+t}L${x+t} ${y-t}`}),el('rect',{class:'prise_',x:x-13,y:y-13,width:26,height:26}));g.charge={...q,m};svg.append(g)}}
// La charpente d'un toit plat se montre comme celle d'un plancher ; en orange, les appuis qu'il reste à lui donner au dernier étage.
function tracerPlat(pt){const P=bati.plat,V=(a,p)=>pt(P.sens?[p,a]:[a,p]),ligne=(c,u,v)=>svg.append(el('line',{class:c,x1:u[0],y1:u[1],x2:v[0],y2:v[1]}));
 for(const[p,a,b]of P.poutrelles)ligne('poutrelle',V(a,p),V(b,p));for(const[a,q0,q1]of lignesAppui(P,P.entraxe))ligne('appui',V(a,q0-P.entraxe/2),V(a,q1+P.entraxe/2))}
// Le plan de montage : une ligne par ferme, les maîtresses en orange, une étiquette par suite. Toucher une étiquette montre le modèle. `libres` : où rien ne s'écrit.
// `caches` : la place des lucarnes et de leurs mesures ; faute d'en trouver une autre, l'étiquette attend qu'on s'approche.
let modele_=null;
function tracerFermes(pt,libres,caches=[]){
 const g=el('g',{class:'fermes'}),F=bati.dispo.filter(f=>bati.toits[f.toit].niveau===etat.niv),fort=f=>Fermes.maitresse(f);if(!F.some(f=>f.repere===modele_))modele_=null;
 // Le plancher du grenier, entre les genoux.
 if(F.some(f=>f.sorte===Fermes.GRENIER))g.append(el('path',{class:'chambre',d:chemin(Grenier.plancher(bati.grenier).map(pt),true)}));
 for(const f of[...F].sort((a,b)=>fort(a)-fort(b))){const a=pt(f.a),b=pt(f.b);g.append(el('line',{class:(fort(f)?'maitresse':f.sorte===Fermes.NOUE?'noue':f.sorte>=Fermes.EMPANNON?'empannon':'ferme')+(modele_&&f.repere===modele_?' vise':''),x1:a[0],y1:a[1],x2:b[0],y2:b[1]}))}
 const pris=G.places.flatMap(m=>{const r=[[m.gx-G.R,m.gy-G.R,m.gx+G.R,m.gy+G.R]];if(m.texte){const l=m.texte.length*8.4,x=m.col?m.tx-l/2:m.tx;r.push([x,m.ty-15,x+l,m.ty+4])}return r}).concat(libres).concat(G.fleches||[]);
 for(const e of Fermes.etiqueter(Fermes.suites(F),pt,t=>[t.length*7.2+8,19],pris)){if(e.repere!==modele_&&caches.some(b=>Math.min(e.x+e.w/2,b[2])-Math.max(e.x-e.w/2,b[0])>2&&Math.min(e.y+e.h/2,b[3])-Math.max(e.y-e.h/2,b[1])>2))continue;const q=el('g',{class:'repere'+(e.repere===modele_?' vise':'')+(Fermes.SORTES[e.sorte].lettre==='FM'?' maitresse':''),'data-ferme':e.repere,style:'cursor:pointer'});q.append(el('rect',{x:e.x-e.w/2,y:e.y-e.h/2,width:e.w,height:e.h,rx:3}),el('text',{x:e.x,y:e.y+5,'text-anchor':'middle'},e.texte));g.append(q)}
 // Les flèches de pente passent par-dessus les fermes : leurs mots se lisent.
 svg.append(g,...svg.querySelectorAll('.pente,.dit-pente'))}
const ditFermes=()=>{const m=modele_&&bati.modeles.find(m=>m.repere===modele_),F=bati.dispo.filter(f=>bati.toits[f.toit].niveau===etat.niv);return m?`${Fermes.SORTES[m.sorte].nom} ${m.repere}, ${m.n} fois : ${Fermes.decrire(m)}.`:`${F.length} fermes${detailFermes(F,[12,9,10,11,3,4,1,7])}. Touchez un repère.`};
// Les lignes du symbole d'une porte intérieure, en pouces sur le plan, dans un mur d'au moins `mini` d'épaisseur.
const symbole=(b,mini=0,N=bati.ici)=>{const z=N.Z[b.c],[ux,uy,x0,y0]=axe(b.i,N);return D.vantaux(b.t,b.l,Math.max(z.e,mini),b.o).map(l=>({...l,p:l.p.map(([s,t])=>[x0+ux*(b.a+s)-uy*(z.e/2+t),y0+uy*(b.a+s)+ux*(z.e/2+t)])}))};
// Une porte intérieure, son vantail et l'arc qu'il balaie. Celle qui ne tient pas paraît en rouge. `vif` : on peut la toucher.
function tracerPorte(b,pt,vif){
 const z=bati.Z[b.c],[ux,uy,x0,y0]=axe(b.i),g=el('g',{class:'porte'+(b===elue()?' elue':'')+(b.hors?' hors':''),...(vif?{'data-porte':b.j,'data-c':b.c}:{})}),
  a=b.hors?borne(b.a,0,Math.max(0,z.L-b.l)):b.a,P=s=>pt([x0+ux*s-uy*z.e/2,y0+uy*s+ux*z.e/2]),ligne=(c,s0,s1)=>{const p=P(s0),q=P(s1);g.append(el('line',{class:c,x1:p[0],y1:p[1],x2:q[0],y2:q[1]}))};
 if(b.hors)ligne('refus',a,Math.min(z.L,a+b.l));else for(const l of symbole(b,7/G.z))g.append(el('path',{class:l.v?'vantail':'balaye',d:chemin(l.p.map(pt)),...(l.d?{'stroke-dasharray':'3 3'}:{})}));
 // Assez grand pour le doigt, même quand la porte est petite sur le plan.
 if(vif){const r=Math.max(b.l,44/G.z)/2,c=a+b.l/2;ligne('prise',c-r,c+r)}
 svg.append(g)}
// Une fenêtre ou une porte du contour se touche sur au moins 44 points, au ras de son mur. Entre deux ouvertures serrées, chacune garde sa moitié ; près
// d'un coin qui se tire, elle passe devant lui, mais s'arrête avant son milieu : le coin se prend encore.
function prisesBaies(pt,tire){
 const e=G.ep/G.z;for(const[j,b]of bati.baies.entries()){if(b.hors)continue;const[ux,uy,x0,y0]=axe(b.i),c=b.a+b.l/2,r=Math.max(b.l,44/G.z)/2,V=bati.baies.filter(q=>q.i===b.i&&q!==b&&!q.hors),P=s=>pt([x0+ux*s-uy*e/2,y0+uy*s+ux*e/2]),
   p=P(Math.max(c-r,...(tire?[3/G.z]:[]),...V.filter(q=>q.a<b.a).map(q=>(q.a+q.l+b.a)/2))),q=P(Math.min(c+r,...(tire?[bati.ici.long(b.i)-3/G.z]:[]),...V.filter(q=>q.a>b.a).map(q=>(b.a+b.l+q.a)/2)));svg.append(el('line',{class:'prise baie',x1:p[0],y1:p[1],x2:q[0],y2:q[1],'data-baie':j}))}
 const o=baieElue();if(o&&!o.hors)svg.append(el('path',{class:'cadre',d:chemin(trouee(o,e).map(pt),true)}))}
// Les distances d'une porte choisie jusqu'aux bouts de son mur, du côté opposé à son vantail ; dans le contour, celle du coin gauche, en dedans.
// Chacune se touche pour entrer une valeur.
function jaugesPorte(b,pt,w,h){
 const z=bati.Z[b.c],[ux,uy,x0,y0]=axe(b.i),c=b.o&1?-1:1,e=z?z.e:G.ep/G.z,t=e/2+c*(e/2+16/G.z),P=s=>pt([x0+ux*s-uy*t,y0+uy*s+ux*t]),plat=Math.abs(ux)>.5;
 for(const[champ,s0,s1]of[['a',0,b.a],...(z||etire?.b===b?[['z',b.a+b.l,z?z.L:bati.ici.long(b.i)]]:[])]){if(s1-s0<.5)continue;
  const p=P(s0),q=P(s1),vu=cible?.carte&&cible.champ===champ,t=D.plan(vu&&k.touche?saisie():s1-s0),l=t.length*7.7+12,porte=champ==='a'?q:p,bout=champ==='a'?p:q,loin=i=>Math.sign(bout[i]-porte[i]);let x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;
  // Une étiquette plus longue que sa distance s'écarte de la porte ; le long d'un mur debout, elle se place à côté.
  if(plat){if(Math.abs(q[0]-p[0])<l+4)x=porte[0]+loin(0)*(l/2+2)}else{x+=(-uy*c>0?1:-1)*(l/2-9);if(Math.abs(q[1]-p[1])<30)y=porte[1]+loin(1)*15}
  x=borne(x,l/2+3,w-l/2-3);y=borne(y,16,h-14);const g=el('g',{...(z?{'data-porte':b.j,'data-c':b.c}:{'data-baie':bati.baies.indexOf(b)}),'data-champ':champ,style:'cursor:pointer'});
  g.append(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}),el('rect',{class:vu?'cote vise':'cote',x:x-l/2,y:y-13,width:l,height:26,rx:5}),el('text',{x,y:y+6,'text-anchor':'middle'},t));svg.append(g)}}
// Un escalier vu de dessus : ses volées, ses marches et sa flèche. `vide` n'en montre que la trémie, vue de l'étage.
function tracerEsc(E,X,Y,quoi){
 const g=el('g',{class:'escalier '+quoi,...(quoi==='actif'||quoi==='autre'?{'data-esc':E.rang}:quoi==='monte'?{'data-monte':E.rang}:{})}),R=(b,c)=>g.append(el('rect',{class:c,x:X(b.x0),y:Y(b.y1),width:(b.x1-b.x0)*G.z,height:(b.y1-b.y0)*G.z})),P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t].map((q,i)=>i?Y(q):X(q));
 if(quoi!=='vide'){for(const b of E.corps)R(b,'corps');for(const v of E.volees)for(let i=0;i<v.n;i++){const a=P(v,i*E.giron,0),b=P(v,i*E.giron,E.large);g.append(el('line',{class:'marche',x1:a[0],y1:a[1],x2:b[0],y2:b[1]}))}
  // La flèche suit le milieu des volées et du palier, du bas vers le haut.
  const m=E.large/2,L=[P(E.volees[0],2,m)];if(E.palier){const[a,b]=E.volees,f=(a.n-1)*E.giron+.75;L.push(P(a,f+m,m));if(b.u[0]*a.u[0]+b.u[1]*a.u[1]<-.5)L.push([P(a,f+m,m),P(b,-m,m)].reduce((p,q)=>b.u[0]?[p[0],q[1]]:[q[0],p[1]]))}
  const f=E.volees[E.volees.length-1];L.push(P(f,(f.n-1)*E.giron,m));g.append(el('path',{class:'sens',d:chemin(L)}));const[a,b]=L.slice(-2),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l];g.append(el('path',{class:'pointe',d:chemin([[b[0],b[1]],[b[0]-u[0]*9-u[1]*5,b[1]-u[1]*9+u[0]*5],[b[0]-u[0]*9+u[1]*5,b[1]-u[1]*9-u[0]*5]],true)}),el('circle',{class:'pointe',cx:L[0][0],cy:L[0][1],r:3}))}
 if(quoi!=='monte'&&quoi!=='autre')for(const t of E.trous){R(t,'tremie');if(quoi==='vide')g.append(el('path',{class:'croix',d:`M${X(t.x0)} ${Y(t.y0)}L${X(t.x1)} ${Y(t.y1)}M${X(t.x0)} ${Y(t.y1)}L${X(t.x1)} ${Y(t.y0)}`}))}
 // Plusieurs escaliers : chacun son numéro, au pied de sa première volée, ou au milieu de sa trémie vue d'en haut.
 if(bati.niv[E.k].departs.length>1){const v=E.volees[0],r=quoi==='vide'?E.trous.reduce((m,t)=>(t.x1-t.x0)*(t.y1-t.y0)>(m.x1-m.x0)*(m.y1-m.y0)?t:m):null,[x,y]=r?[X((r.x0+r.x1)/2),Y((r.y0+r.y1)/2)]:P(v,Math.min(20,11/G.z+4),E.large/2),R_=Math.max(7,Math.min(10.5,E.large*G.z*.42));g.append(el('circle',{class:'rond',cx:x,cy:y,r:R_}),el('text',{class:'no',x,y:y+R_*.38,'text-anchor':'middle',style:`font-size:${R_*1.25}px`},String(E.rang+1)))}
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
// Le numéro d'un mur intérieur se place au quart de sa longueur, pour laisser le milieu aux cotes ; il s'écarte des ouvertures. Dans un mur
// court, il se range à côté, à l'opposé du vantail. Quand un numéro cache les chiffres d'un autre, le plus long des deux murs cherche une autre place au
// sien : le long du mur, puis juste à côté. `r` : la moitié de sa largeur, en pouces.
// Posé sur un mur du contour, il le cacherait et prendrait le doigt à sa place : il s'en écarte aussi. `e` : l'épaisseur de ce mur, telle que dessinée.
const surContour=(p,N=bati.ici,r=11/G.z,e=Math.max(5.5,G.ep/G.z))=>Array.from({length:N.n},(_,i)=>i).some(i=>{const[ux,uy,x0,y0]=axe(i,N),x=p[0]-x0,y=p[1]-y0,s=x*ux+y*uy,d=y*ux-x*uy,h=r*(Math.abs(ux)+Math.abs(uy));return s>-h&&s<N.long(i)+h&&d>-3*r&&d<e/2+1.18*h});
// Toutes les places se trouvent ensemble, une fois par dessin : on reçoit de quoi lire celle d'un mur.
function placesNumeros(N=bati.ici,r=11/G.z,e=Math.max(5.5,G.ep/G.z)){
 const P=new Map(N.Z.filter(w=>w.ok).map(w=>{const O=N.portes.filter(b=>b.c===w.k),b=O[0],lieu=(s,t=0)=>[w.x0+w.u[0]*s+w.m[0]*t,w.y0+w.u[1]*s+w.m[1]*t],L=[.22,.78,.35,.65,.5,.12,.88].filter(f=>!O.length||w.L*Math.min(f,1-f)>=r&&O.every(b=>w.L*f+r<b.a||w.L*f-r>b.a+b.l)).map(f=>lieu(w.L*f));
  return[w,L.length?L:[lieu(borne(b.a+b.l/2,0,w.L),(b.o&1?-1:1)*(w.e/2+r*1.25))]]})),libre=(w,p,g=1)=>{for(const[v,[q]]of P)if(v!==w&&!(Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))>=g*r*(Math.max(v.k,w.k)>8?1.55:1.32)))return false;return!surContour(p,N,r,e)};
 for(const[w,L]of[...P].sort(([a],[b])=>b.L-a.L))if(!libre(w,L[0])){const C=[...L,...[.22,.5,.78].flatMap(f=>[1,-1].map(c=>{const s=w.L*f,t=c*(w.e/2+r*1.25);return[w.x0+w.u[0]*s+w.m[0]*t,w.y0+w.u[1]*s+w.m[1]*t]}))],p=C.find(p=>libre(w,p,1.18))||C.find(p=>libre(w,p));if(p)P.set(w,[p])}
 return z=>P.get(z)[0]}
// Appuis des poutrelles, réunis en lignes : place le long des poutrelles, premier et dernier rang.
function lignesAppui(N=bati.ici,ep=bati.o[5]){const r=[];for(const[p,a]of N.appuis){const l=r.find(l=>Math.abs(l[0]-a)<.5&&p-l[2]<ep+.5);if(l)l[2]=p;else r.push([a,p,p])}return r}
// Ce qu'un plancher montre en plus de ses poutrelles : ce qui le porte au niveau du dessous, ses portées, et les bandes de ses ouvertures pour les conduits.
const porteursDe=N=>(N?.Z||[]).filter(z=>z.ok&&(z.porteur||z.poutre)).map(z=>({no:z.k+1,poutre:!!z.poutre,e:z.e,a:[z.x0,z.y0],b:[z.x1,z.y1],colonnes:(z.colonnes||[]).map(c=>[z.x0+z.u[0]*c.s,z.y0+z.u[1]*c.s])})),
 // La charpente d'un toit plat se lit de même ; ce qui la porte est au dernier étage.
 etudePlat=()=>{const P=bati.plat;return Planchers.etudier({rangs:P.poutrelles,sens:P.sens,ep:P.entraxe,contour:bati.toits.at(-1).pts,lignes:lignesAppui(P,P.entraxe),murs:porteursDe(bati.niv[bati.der])})};
const etudeDe=k=>{const N=bati.niv[k],j=dessous(k),B=bati.niv[j],C=polyDe(k,sousPlancher(k));return Planchers.etudier({rangs:N.poutrelles,sens:N.sens,ep:etat.sol.ep,contour:C,trous:N.trous,lignes:lignesAppui(N),large:etat.sol.conduit,
 murs:porteursDe(B),
 facades:k&&B?polyDe(j).flatMap((p,i,P)=>morceaux(p,P[(i+1)%P.length],C).map(([a,b])=>({nom:D.lettre(B.c.noms[i]),a,b}))):[],
 prevus:appuisDe(k).filter(a=>a.vide>18).map(a=>{const[p,q]=[a.v0,a.v1].map(s=>[a.p[0]+a.u[0]*s-a.u[1]*2.75,a.p[1]+a.u[1]*s+a.u[0]*2.75]);return{a:p,b:q}})})};
// Direction et départ du i-ième mur du module, puis l'emprise d'une ouverture : quatre coins.
const axe=(i,N=bati.ici)=>{if(i>=N.n){const z=N.Z.find(z=>z.i===i),q=z.coins;return[...z.u,...q[0]]}const c=N.contour,m=N.n,j=(i+1)%m,l=Math.hypot(c[j*2]-c[i*2],c[j*2+1]-c[i*2+1]);return[(c[j*2]-c[i*2])/l,(c[j*2+1]-c[i*2+1])/l,c[i*2],c[i*2+1]]};
const trouee=(b,e,N=bati.ici)=>{const[ux,uy,x0,y0]=axe(b.i,N),t=b.c!=null?N.Z[b.c].e:e,p=(s,d)=>[x0+ux*s-uy*d,y0+uy*s+ux*d];return[p(b.a,-.2),p(b.a+b.l,-.2),p(b.a+b.l,t+.2),p(b.a,t+.2)]};
// ── Ruban ── Deux points du plan et la distance de l'un à l'autre : on les touche, ou l'on glisse du premier au second. Ils s'accrochent aux coins, aux bords des
// ouvertures, aux colonnes et aux faces des murs, à leur vraie épaisseur. Tant qu'il sert, rien d'autre ne se touche sur le plan.
let ruban=null;
function sortirRuban(oui){fermerClavier();ruban=oui?{}:null;dessiner();statut()}
function reperesRuban(){
 const N=bati.ici,e=epDe(etat.niv),points=[],lignes=[],bord=q=>q.forEach((a,i)=>{points.push(a);lignes.push([a,q[(i+1)%q.length]])}),boite=b=>bord([[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]]),C=polyDe(etat.niv);
 bord(C);bord(D.decaler(C,e));for(const z of bati.Z)if(z.ok){bord(z.coins);for(const c of z.colonnes||[])points.push([z.x0+z.u[0]*c.s,z.y0+z.u[1]*c.s])}
 for(const b of[...bati.baies,...bati.portes]){if(b.hors)continue;const[ux,uy,x0,y0]=axe(b.i),t=b.c!=null?bati.Z[b.c].e:e;for(const s of[b.a,b.a+b.l])for(const v of[0,t])points.push([x0+ux*s-uy*v,y0+uy*s+ux*v])}
 for(const E of N.departs)boite(E.emprise);for(const b of N.trous)boite(b);return{points,lignes}}
const auRuban=(e,depuis)=>Ruban.accrocher(enPouces(point(e)),{...(ruban.R||=reperesRuban()),r:(e.pointerType==='mouse'?10:18)/G.z,depuis}).p;
function ditRuban(){const{a,b}=ruban||{};if(!b)return a?'Touchez le second point.':'Touchez deux points : un coin, un mur, une ouverture.';const r=v=>D.pieds(Math.round(Math.abs(v)*16)/16),x=b[0]-a[0],y=b[1]-a[1];
 return insecable(r(Math.hypot(x,y))+(Math.min(Math.abs(x),Math.abs(y))>.5?` en biais : ${r(x)} sur ${r(y)}.`:' entre les deux points.'))}
function tracerRuban(){
 svg.querySelector('g.metre')?.remove();if(!ruban||!etat.forme||!bati||fautes.length)return;if(ruban.niv!==etat.niv||ruban.bati!==bati)ruban={niv:etat.niv,bati};
 const{a,b}=ruban;if(!a)return;const g=el('g',{class:'metre'}),P=p=>[G.X(p[0]),G.Y(p[1])],p=P(a),trait=(u,v)=>g.append(el('line',{x1:u[0],y1:u[1],x2:v[0],y2:v[1]})),point_=q=>g.append(el('circle',{cx:q[0],cy:q[1],r:4.5}));
 if(b){const q=P(b),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/l,(q[0]-p[0])/l],t=D.plan(Math.round(Ruban.long(a,b)*16)/16),L=t.length*8.2+14,w=svg.clientWidth,h=svg.clientHeight,plat=Math.abs(n[1])*L+Math.abs(n[0])*26,d=l>plat+26?0:(Math.abs(n[0])*L+Math.abs(n[1])*26)/2+9,c=n[1]>0||Math.abs(n[1])<.01&&n[0]<0?-1:1;
  trait(p,q);for(const u of[p,q])trait([u[0]-n[0]*9,u[1]-n[1]*9],[u[0]+n[0]*9,u[1]+n[1]*9]);
  const x=borne((p[0]+q[0])/2+n[0]*d*c,L/2+4,w-L/2-4),y=borne((p[1]+q[1])/2+n[1]*d*c,17,h-17);g.append(el('rect',{x:x-L/2,y:y-13,width:L,height:26,rx:5}),el('text',{x,y:y+6,'text-anchor':'middle'},t))}
 point_(p);if(b)point_(P(b));svg.append(g)}
{const pret=()=>ruban&&etat.forme&&bati&&!fautes.length,voir_=()=>{tracerRuban();statut()};
 svg.addEventListener('pointerdown',e=>{if(!pret())return;e.preventDefault();e.stopImmediatePropagation();if(e.button||ruban.id!=null)return;tracerRuban();svg.setPointerCapture(e.pointerId);ruban.id=e.pointerId;ruban.p=point(e);
  ruban.suite=!!ruban.a&&!ruban.b;if(ruban.suite)ruban.b=auRuban(e,ruban.a);else{ruban.a=auRuban(e);ruban.b=null}voir_()},true);
 svg.addEventListener('pointermove',e=>{if(!pret())return;e.stopImmediatePropagation();if(ruban.id!==e.pointerId)return;const p=point(e);if(!ruban.b&&Math.hypot(p[0]-ruban.p[0],p[1]-ruban.p[1])<8)return;ruban.b=auRuban(e,ruban.a);voir_()},true);
 for(const n of['pointerup','pointercancel'])svg.addEventListener(n,e=>{if(!pret())return;e.stopImmediatePropagation();if(ruban.id===e.pointerId){ruban.id=null;if(ruban.b&&Ruban.long(ruban.a,ruban.b)<.5)ruban.b=null;voir_()}},true);
 svg.addEventListener('click',e=>{if(pret()){e.preventDefault();e.stopImmediatePropagation()}},true)}
// ── Ce qui se tire ── Des points aux coins du contour, et une poignée à deux pointes sur ce qu'on a choisi, tournée dans le sens où elle se tire.
const tendu=(x,y)=>Math.abs(x)>4*Math.abs(y)?'ns-resize':Math.abs(y)>4*Math.abs(x)?'ew-resize':'move';
function coins(r){const n=r.pts.length,E=G.E,l=E.map((p,i)=>Math.hypot(E[(i+1)%n][0]-p[0],E[(i+1)%n][1]-p[1]));
 E.forEach((p,i)=>{const c=Math.min(21,.3*Math.min(l[i],l[(i+n-1)%n]));if(c<9)return;svg.append(el('circle',{class:'coin',cx:p[0],cy:p[1],r:etire?.d.coin===String(i)?7:4.6}),el('circle',{class:'zone',cx:p[0],cy:p[1],r:c,style:'cursor:move','data-coin':i,'data-mur':r.cote[i]}))})}
function poignee(p,u,d,zone=22){const g=el('g',{class:'poignee',style:'cursor:'+tendu(u[1],u[0])}),a=(s,t=0)=>(p[0]+u[0]*s-u[1]*t).toFixed(1)+' '+(p[1]+u[1]*s+u[0]*t).toFixed(1);
 // Seul le rond invisible, posé par-dessus, se touche : la lettre du mur reste le seul groupe qui porte son numéro.
 g.append(el('circle',{class:'rond',cx:p[0],cy:p[1],r:11}),el('path',{d:`M${a(-7)}L${a(7)}`+[1,-1].map(s=>`M${a(3.4*s,3.4)}L${a(7*s)}L${a(3.4*s,-3.4)}`).join('')}),el('circle',{class:'zone',cx:p[0],cy:p[1],r:zone,...d}));svg.append(g)}
// Le mur du contour choisi se tire par le milieu, à l'écart de ses ouvertures : ce qui se touche de la poignée s'arrête à leur bord. Un mur intérieur qu'on vient de toucher se déplace par le milieu et s'étire par
// ses bouts ; celui qu'on vient de tracer n'a pas de poignée, pour qu'on puisse partir de lui.
function poignees(m,pt){
 if(pose||etire?.b||terElue())return;const e=G.ep/G.z;
 if(m==='contour'){const i=bati.ici.rang[etat.mur];if(i==null||baieElue()||etire?.d.coin!=null)return;const[ux,uy,x0,y0]=axe(i),L=bati.ici.long(i),O=bati.baies.filter(b=>b.i===i&&!b.hors).sort((a,b)=>a.a-b.a),J=[];let g=0;for(const b of[...O,{a:L,l:0}]){J.push([g,b.a]);g=b.a+b.l}
  const{s,d}=J.map(([a,b])=>{const r=Math.min((b-a)/2,13/G.z),s=borne(L/2,a+r,b-r);return{s,d:Math.min(s-a,b-s)*G.z,c:Math.abs(s-L/2)+((b-a)*G.z<24?1e4-(b-a):0)}}).reduce((a,b)=>b.c<a.c?b:a);
  return poignee(pt([x0+ux*s-uy*e/2,y0+uy*s+ux*e/2]),[uy,ux],{'data-mur':etat.mur,'data-tenue':1},borne(d,9,22))}
 const k_=etat.mur-bati.n,z=m==='cloisons'&&manie===k_&&!elue()?bati.Z[k_]:null;if(!z?.ok)return;const l=z.L*G.z,P=s=>pt([z.x0+z.u[0]*s,z.y0+z.u[1]*s]),u=[z.u[0],-z.u[1]],n=[z.m[0],-z.m[1]];
 // Le milieu, ou la place libre de porte la plus proche de lui.
 const O=bati.portes.filter(b=>b.c===k_&&!b.hors),s=[.5,.42,.58,.34,.66].map(f=>f*z.L).find(s=>O.every(b=>s<b.a-10/G.z||s>b.a+b.l+10/G.z))??z.L/2;
 if(l>=78){poignee(P(0),u,{'data-cl':k_,'data-prend':0},20);poignee(P(z.L),u,{'data-cl':k_,'data-prend':1},20)}poignee(P(s),n,{'data-cl':k_,'data-prend':'m'},l<78?22:20)}
function pastille(g,cx,cy,l,vise,R=15){const p=el('g',{class:vise?'lettre vise':'lettre'});p.append(el('rect',{x:cx-R,y:cy-R,width:2*R,height:2*R}),el('text',{x:cx,y:cy+R*.42,'text-anchor':'middle',style:`font-size:${R*1.2}px`},l));g.append(p)}
const point=e=>{const b=svg.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},trace=()=>svg.dataset.geste==='tracer';
svg.addEventListener('pointerdown',e=>{if(pince.plan||!trace()||e.button||etat.forme&&fautes.length||!pose&&etat.forme&&e.target.closest('[data-porte]:not([data-champ]),[data-prend]'))return;e.preventDefault();svg.setPointerCapture(e.pointerId);actif=e.pointerId;appui={p:point(e),l:e.target.matches('line.prise'),c:e.target.closest('[data-porte],[data-baie],[data-cl],[data-mur],[data-ter]')?.dataset,q:e.target.closest('.charge')?.charge};if(etat.forme)traits=[];traits.push([point(e)]);ouvert=null;dessiner()});
svg.addEventListener('pointermove',e=>{if(e.pointerId!==actif)return;const t=traits[traits.length-1];for(const c of(e.getCoalescedEvents?.()||[]).concat(e))t.push(point(c));demande||=requestAnimationFrame(()=>{demande=0;dessiner()})});
let demande=0;
const lacher=e=>{if(e.pointerId!==actif)return;actif=null;
 if(!etat.forme){if(traits[traits.length-1].length<4)traits.pop();essayer(false);return}
 const t=traits.pop()||[],q=t[t.length-1]||appui.p;traits=[];
 if(pose){if(e.type==='pointerup')poserPorte(q);else dessiner();return}
 // Un simple toucher choisit ; un trait dessine un mur intérieur.
 if(t.every(p=>Math.hypot(p[0]-appui.p[0],p[1]-appui.p[1])<9)){const vue=charge_;if(e.type==='pointerup'&&(appui.q||charge_)){choisirCharge(appui.q);if(appui.q)return}dessiner();const c=appui.l&&auMilieu(appui.p)?null:appui.c;if(e.type==='pointerup'){if(c)toucher(c);else{if(manie!=null){manie=null;dessiner();statut()}if(choisie&&!choisie.piece)fermerClavier();else if(!vue&&!cible)toucherPiece(appui.p)}}return}
 const neufs=D.tracerCloisons(forme_(),bati.Z.filter(z=>z.ok),t.map(enPouces),22/G.z,epDe(etat.niv));
 if(neufs.length){fermerClavier();manie=null;if(!ajouterMurs(etat.niv,neufs)){dessiner();return}etat.mur=bati.n+ici().cloisons.length-1;calculer();memoriser();Barre.venir('s-murs')}
 else{dessiner();$('stat').textContent='Aucun mur reconnu : tracez-le d’un bord à l’autre, à l’intérieur du contour.'}};
svg.addEventListener('pointerup',lacher);svg.addEventListener('pointercancel',lacher);
// Un point du dessin, en pouces sur le plan.
const enPouces=p=>[(p[0]-G.X(0))/G.z,(G.Y(0)-p[1])/G.z];
// L'escalier se glisse du doigt. Il s'arrête aux murs et, à moins de 14 points d'une face, il s'y colle. La maison n'est recalculée qu'au lâcher.
let traine=null;
svg.addEventListener('pointerdown',e=>{if(mode()!=='escalier'||!bati?.ici.esc||e.button||pince.plan||fautes.length||!e.target.closest('[data-esc]'))return;e.preventDefault();svg.setPointerCapture(e.pointerId);const i=+e.target.closest('[data-esc]').dataset.esc;if(i!==escIci().rang)choisirEsc(i);const E=escIci(),b=E.emprise;traine={id:e.pointerId,p:point(e),c:E.c.slice(),t:[b.x1-b.x0,b.y1-b.y0],e:E.src,i:E.rang,bouge:false}});
svg.addEventListener('pointermove',e=>{if(!traine||e.pointerId!==traine.id)return;const p=point(e),d=[p[0]-traine.p[0],p[1]-traine.p[1]];if(!traine.bouge&&Math.hypot(...d)<6)return;traine.bouge=true;
 const N=bati.ici,ep=epDe(etat.niv),P=N.r.pts,bas=[0,1].map(k=>Math.min(...P.map(q=>q[k]))),M=[0,1].map(k=>Math.max(...P.map(q=>q[k]))),c=[traine.c[0]+d[0]/G.z,traine.c[1]-d[1]/G.z].map((v,k)=>{const l=traine.t[k]/2+ep;return M[k]-bas[k]>2*l?borne(v,bas[k]+l,M[k]-l):(M[k]+bas[k])/2}),f={...traine.e,p:partDe(c),x:null,y:null,auto:0};
 // Le collage d'un axe peut changer le mur qui fait face à l'autre : on ne colle que si l'escalier arrive là où on le voyait.
 const libre=situer(etat.niv,f,N.Z);let ou=libre.c;for(const o of[...libre.dist].sort((a,b)=>a.v-b.v))if(o.nom&&!f[o.axe]&&o.v*G.z<14){const i=o.axe==='x'?0:1,q=situer(etat.niv,{...f,[o.axe]:{s:o.s,d:0}},N.Z).c;if(Math.abs((q[i]-ou[i])*o.s-o.v)<1&&Math.abs(q[1-i]-ou[1-i])<1){f[o.axe]={s:o.s,d:0};ou=q}}
 // Une place hors des murs est refusée, sauf si l'escalier y était déjà.
 const E={...situer(etat.niv,f,N.Z),rang:traine.i},tient=E.corps.every(b=>D.contenu(N.r,ep,b));if(!tient&&traine.f&&traine.tient)return;
 traine.tient=tient;traine.f=f;N.departs=N.departs.map(o=>o.rang===E.rang?E:o);N.esc=N.departs[0];E.defauts=defauts(E,bati.niv);demande||=requestAnimationFrame(()=>{demande=0;dessiner();escalier_()})});
const lacherEsc=e=>{if(!traine||e.pointerId!==traine.id)return;const t=traine;traine=null;if(t.bouge){muet=performance.now();poserEsc(etat.niv,t.i,t.f);calculer();memoriser()}};
svg.addEventListener('pointerup',lacherEsc);svg.addEventListener('pointercancel',lacherEsc);
// Un téléphone ne tient pas compte du `touch-action` d'un élément placé dans un dessin, et le dessin se refait pendant qu'on glisse :
// c'est donc l'élément touché au départ, même retiré de la page, qui dit au navigateur de ne pas faire défiler.
function retenir(s,pour){s.addEventListener('touchstart',e=>{if(e.touches.length>1)return;const c=e.target,{clientX:X,clientY:Y}=e.touches[0],m=v=>{const q=v.touches[0];if(v.cancelable&&pour(q.clientX-X,q.clientY-Y))v.preventDefault()},fin=()=>{c.removeEventListener('touchmove',m);c.removeEventListener('touchend',fin);c.removeEventListener('touchcancel',fin)};
 c.addEventListener('touchmove',m,{passive:false});c.addEventListener('touchend',fin);c.addEventListener('touchcancel',fin)},{passive:false})}
retenir(svg,()=>trace()||!!traine||!!etire?.pris);
// Une porte intérieure se glisse le long de son mur, d'une place libre à l'autre.
let tire=null;
svg.addEventListener('pointerdown',e=>{const g=!pose&&trace()&&etat.forme&&e.target.closest('[data-porte]:not([data-champ])');if(!g||e.button||pince.plan||fautes.length)return;const b=porteDe(+g.dataset.c,+g.dataset.porte);if(!b)return;e.preventDefault();svg.setPointerCapture(e.pointerId);tire={id:e.pointerId,p:point(e),b,a:b.a,hors:b.hors,bouge:false}});
svg.addEventListener('pointermove',e=>{if(!tire||e.pointerId!==tire.id)return;const p=point(e),d=[p[0]-tire.p[0],p[1]-tire.p[1]],b=tire.b,z=bati.Z[b.c],P=places(b.i,b.l,b);if(!tire.bouge&&Math.hypot(...d)<7||!P.length)return;
 if(!tire.bouge){tire.bouge=true;if(choisie?.c!==b.c||choisie.j!==b.j){fermerClavier();choisie={c:b.c,j:b.j};etat.mur=bati.n+b.c}}
 b.a=caler(z,b.l,tire.a+(d[0]*z.u[0]-d[1]*z.u[1])/G.z,P);b.hors='';demande||=requestAnimationFrame(()=>{demande=0;dessiner();statut()})});
const lacherPorte=e=>{if(!tire||e.pointerId!==tire.id)return;const{b,bouge,a,hors}=tire;tire=null;if(!bouge)return e.type==='pointerup'?carte(b.c,b.j):undefined;
 if(e.type==='pointerup'){changer(b.c,q=>ancrer(q.portes[b.j],bati.Z[b.c],b.a));calculer();memoriser()}else{b.a=a;b.hors=hors;dessiner()}};
svg.addEventListener('pointerup',lacherPorte);svg.addEventListener('pointercancel',lacherPorte);

// ── Étirer ── Un mur ou un coin du contour se tire, une fenêtre glisse le long de son mur, un mur intérieur se déplace ou s'étire par ses bouts. À la
// souris, tout de suite. Au doigt, après un bref appui, à peine marqué sur la poignée du mur choisi : un balayage, lui, fait défiler la page ou promène le
// plan grossi. Un mur debout qu'on tire de côté se reconnaît tout de suite, et les poignées d'un mur intérieur aussi, là où la page ne défile pas.
// Rien n'est recalculé avant le lâcher : le plan montre une maison provisoire, et `garde` retient la vraie. `manie` : le mur intérieur qui montre ses
// poignées.
let etire=null,manie=null;const APPUI=150;
svg.addEventListener('pointerdown',e=>{
 if(etire){if(!e.isPrimary)return;laisserEtirer()}
 if(!x||e.button||pince.plan||!etat.forme||!bati||fautes.length||vise_||pose||reduit())return;
 const m=mode(),q=m==='contour'?e.target.closest('[data-coin],[data-baie]:not([data-champ]),[data-ter]:not([data-champ]),[data-mur],[data-cl]'):m==='cloisons'?e.target.closest('[data-prend]'):m==='toit'?e.target.closest('[data-luc]:not([data-champ])'):null;if(!q)return;
 etire={id:e.pointerId,p:point(e),d:{...q.dataset},pris:false,bouge:false,mur:etat.mur,des:e.timeStamp,appui:q.dataset.tenue!=null?80:APPUI};if(etire.d.cl!=null)etire.d.prend??='m';
 if(e.pointerType==='mouse'||m==='cloisons'){e.preventDefault();saisir()}else etire.minuterie=setTimeout(()=>{if(!etire||etire.pris)return;saisir();etire.tenu=true;svg.setPointerCapture(etire.id);navigator.vibrate?.(12);if(etire.d.mur!=null&&etire.d.baie==null)etat.mur=+etire.d.mur;if(etire.d.cl!=null)etat.mur=bati.n+ +etire.d.cl;dessiner()},etire.appui)});
function saisir(){etire.pris=true;glisse=null}
svg.addEventListener('pointermove',e=>{const t=etire;if(!t||e.pointerId!==t.id)return;const p=point(e),x_=Math.abs(p[0]-t.p[0]),y_=Math.abs(p[1]-t.p[1]),loin=Math.hypot(x_,y_);
 if(!t.bouge&&loin>=7){const vite=loupes.plan.k===1&&x_>1.5*y_&&deCote(t.d);
  // Un téléphone occupé voit l'appui fini avant le doigt déjà parti : c'est l'heure du geste qui compte.
  if(t.tenu&&!vite&&e.timeStamp-t.des<t.appui){etire=null;etat.mur=t.mur;dessiner();return}
  if(!t.pris){clearTimeout(t.minuterie);if(!vite){etire=null;return}saisir()}}
 if(!t.pris)return;
 if(!t.bouge){if(loin<(e.pointerType==='mouse'?5:7))return;if(!commencer(t)){etire=null;return}}
 t.q=p;demande||=requestAnimationFrame(()=>{demande=0;if(etire?.bouge)suivreDoigt(etire)})});
// Ce geste va-t-il de gauche à droite ?
const deCote=d=>{if(d.coin!=null)return false;if(d.luc!=null)return Math.abs(bati.ici.Lu[d.luc]?.u?.[0])>.7;if(d.ter!=null)return Math.abs(bati.ici.T[d.ter]?.ux)>.7;if(d.cl!=null){const z=bati.Z[d.cl];return!!z?.ok&&(d.prend==='m'?Math.abs(z.u[0])<.3:Math.abs(z.u[0])>.7)}const i=d.baie!=null?bati.baies[d.baie].i:bati.ici.rang[d.mur];if(i==null)return false;const[u]=axe(i);return d.baie!=null?Math.abs(u)>.7:Math.abs(u)<.3};
function commencer(t){
 if(cible&&k.touche){const c=cible;valider();cible=null;calculer();memoriser();clavier(c,true);if(fautes.length)return false}
 const d=t.d,n=etat.niv;t.garde={bati,formes,resolu};t.G=G;t.bouge=true;svg.setPointerCapture(t.id);charge_=null;
 if(d.cl!=null){t.quoi='cloison';etat.mur=bati.n+ +d.cl;return!!bati.Z[d.cl]?.ok}
 if(d.luc!=null){const T=bati.ici.Lu[d.luc];if(!T?.contour?.length)return false;Object.assign(t,{quoi:'luc',T,elue:luc_,essai:essaisLuc(T),i:T.i,a:T.v.a,r:T.v.r,de:t.p});etat.mur=T.src.m;ter_=null;luc_={k:n,mur:etat.mur,j:+d.luc};return true}
 if(d.ter!=null){const T=bati.ici.T[d.ter];if(!T?.batie)return false;t.quoi='ter';t.T=T;t.elue=ter_;etat.mur=T.src.m;luc_=null;ter_={k:n,mur:etat.mur,j:+d.ter};return true}
 if(d.baie!=null){const b=bati.baies[d.baie];if(!b)return false;t.quoi='baie';t.b={...b};etat.mur=b.m;return true}
 const l=+d.mur;etat.mur=l;t.quoi=propre_(n)?'recul':d.coin!=null?'coin':'mur';
 if(t.quoi==='coin')t.coin=[resolu.L.length-1+l,l].map(i=>i%resolu.L.length);
 if(t.quoi==='recul'){const i=deplace(n,l),bas=reculs(appuiDe(n));Object.assign(t,{i,bas,avant:reculs(n),v0:ecart(n,i),groupe:groupe(n,l)})}
 return true}
// La maison provisoire : le contour `c` du rez-de-chaussée, les retraits `rec` du niveau affiché ou ses murs intérieurs `cl`. Rend ce qui ne va pas, et laisse
// alors celle d'avant à l'écran.
function apercevoir(t,{c,rec,cl}){
 const V=t.garde,n=etat.niv,avant=resolu,F={};if(c)resolu={...V.resolu,pts:c.pts,L:c.L,cadre:D.cadreDe(V.resolu)};
 for(const j of ordre()){const r=F[j]=formeDe(j,j===n&&rec?rec:j?reculs(j):null);r.nus=V.formes[j].nus;if(j===SS&&!r.aligne&&!r.erreurs.length&&D.sortDe(r.pts,emprise().pts))r.erreurs.push({type:'dehors'});if(r.erreurs.length){resolu=avant;return{...r.erreurs[0],niveau:j}}}
 formes=t.formes=F;const N=V.bati.ici,r=F[n],p=D.contour(r),m=p.noms.length,rang=Object.fromEntries(p.noms.map((l,i)=>[l,i])),L=cl||etat.niveaux[n].cloisons||[],Z=D.poserCloisons(r,L,epDe(n));let u=m;
 Z.forEach((z,j)=>{const v=N.Z[j];Object.assign(z,{src:L[j],k:j,i:z.ok?u++:null,pt:v?.pt,colonnes:v?.colonnes})});
 const longs=p.noms.map(l=>r.L[r.cote.indexOf(l)]),baies=reporter(N.baies,V.formes[n],r).map(b=>({...b,i:rang[b.m]})),portes=N.portes.flatMap(b=>{const z=Z[b.c],q=L[b.c]?.portes?.[b.j];return z?.ok&&q?[{...b,i:z.i,a:q.z!=null?z.L-q.z-q.l:q.a}]:[]});
 bati=Object.create(V.bati,{ici:{value:{...N,r,c:p,n:m,rang,contour:Float32Array.from(p.pts),Z,baies,portes,long:i=>i<m?longs[i]:Z.find(z=>z.i===i)?.L}}});return null}
function suivreDoigt(t){
 const z=t.G.z,d=[(t.q[0]-t.p[0])/z,(t.p[1]-t.q[1])/z],o={pas:Etirer.pas(z),pres:6/z},V=t.garde,n=etat.niv,f=etat.forme;let faux=null,dit;
 if(t.quoi==='mur'||t.quoi==='coin'){
  const i=+(t.d.coin??t.d.mur),h=V.resolu.L.length,c=t.quoi==='coin'?Etirer.tirerCoin(V.resolu,i,d,{...o,plus:f.plus}):Etirer.tirerMur(V.resolu,i,d,{...o,plus:f.plus,ref:[(i+h-1)%h,(i+1)%h].find((j,a,T)=>f.v[j]!=null&&f.v[T[1-a]]==null)});
  if(c&&!(faux=apercevoir(t,{c:c.r}))){t.c=c.r;t.change=c.r.L.map((_,j)=>j).filter(j=>Math.abs(c.r.L[j]-V.resolu.L[j])>1/64)}dit=ditLongueurs(t)}
 else if(t.quoi==='recul'){
  const r=V.formes[n],w=Etirer.cote(r,r.cote.indexOf(+t.d.mur)).w,v=t.v0-(d[0]*w[0]+d[1]*w[1]),a=D.alignements(V.resolu,t.i).map(q=>({s:q.i,v:q.d-t.bas[t.i]})).concat({s:null,v:0}).filter(q=>Math.abs(q.v-v)<=o.pres).sort((p,q)=>Math.abs(p.v-v)-Math.abs(q.v-v))[0],
   e=Math.max(n===SS?0:-Infinity,a?a.v:Math.round(v/o.pas)*o.pas),rec=t.avant.slice();for(const j of t.groupe)rec[j]=e?t.avant[j]+e-t.v0:t.bas[j];
  if(!(faux=apercevoir(t,{rec}))){t.v=e;t.s=a?.s??null}const s=t.v??t.v0;dit=`Mur ${D.lettre(+t.d.mur)} : ${!s?'aligné':s>0?`en retrait de ${D.pieds(s)}`:`dépasse de ${D.pieds(-s)}`}${s&&t.s!=null?`, sur la ligne du mur ${D.lettre(t.s)}`:''}.`}
 else if(t.quoi==='baie'){
  const b=V.bati.baies[t.d.baie],[ux,uy]=axe(b.i),L=V.bati.ici.long(b.i),P=places(b.i,b.l,b),a=b.a+d[0]*ux+d[1]*uy,g=L-a-b.l,c=[b.a,(L-b.l)/2,...alignees(b)].filter(v=>Math.abs(v-a)<=o.pres).sort((p,q)=>Math.abs(p-a)-Math.abs(q-a))[0],s=v=>Math.round(v/o.pas)*o.pas;
  if(P.length){t.a=proche(P,c??(g<a?L-b.l-s(g):s(a)));t.b={...b,a:t.a,hors:''};bati=Object.create(V.bati,{ici:{value:{...V.bati.ici,baies:V.bati.baies.map(q=>q===b?t.b:q)}}})}
  dit=P.length?`${nomBaie(b)} : ${D.pieds(t.a)} du coin gauche, ${D.pieds(L-t.a-b.l)} de l’autre.`:'Pas de place libre dans ce mur.'}
 else if(t.quoi==='luc')dit=glisserLuc(t,o);
 // Une terrasse suit son mur, d'un coin à l'autre ; elle s'arrête au milieu du mur et devant le milieu d'une porte.
 else if(t.quoi==='ter'){
  const T=t.T,l=T.src.l,L=V.bati.ici.long(T.i),a=T.src.a+d[0]*T.ux+d[1]*T.uy,s=v=>Math.round(v/o.pas)*o.pas,c=[T.src.a,0,L-l,(L-l)/2,...V.bati.baies.filter(b=>b.i===T.i&&!b.hors&&!b.bas).map(b=>b.a+b.l/2-l/2)].filter(v=>Math.abs(v-a)<=o.pres).sort((p,q)=>Math.abs(p-a)-Math.abs(q-a))[0];
  t.a=borne(c??(L-a-l<a?L-l-s(L-a-l):s(a)),Math.min(0,L-l),Math.max(0,L-l));const e=t.a-T.src.a,va=p=>[p[0]+T.ux*e,p[1]+T.uy*e],N={...T,a:T.a+e,b:T.b+e,src:{...T.src,a:t.a},coins:T.coins.map(va),esc:T.esc&&{...T.esc,coins:T.esc.coins.map(va)},E:Object.fromEntries(Object.entries(T.E).map(([k,l])=>[k,l.map(q=>({...q,s0:q.s0+e,s1:q.s1+e}))]))},f=q=>q===T?N:q;
  bati=Object.create(V.bati,{ter:{value:V.bati.ter.map(f)},ici:{value:{...V.bati.ici,T:V.bati.ici.T.map(f)}}});dit=`${T.nom} ${T.no} : ${D.pieds(t.a)} du coin gauche, ${D.pieds(L-t.a-l)} de l’autre.`}
 else{
  const j=+t.d.cl,l=etat.niveaux[n].cloisons,z0=V.bati.Z[j],e=t.d.prend,q={...o,ep:epDe(n)},c=e==='m'?Etirer.deplacer(V.formes[n],l,j,d[0]*z0.m[0]+d[1]*z0.m[1],q):Etirer.allonger(V.formes[n],l,j,+e,(d[0]*z0.u[0]+d[1]*z0.u[1])*(+e?1:-1),q);
  if(c){t.neuf=c.q;apercevoir(t,{cl:l.map((w,i)=>i===j?c.q:w)})}
  const y=bati.Z[j];dit=`${y.poutre?'Poutre':'Mur'} ${j+1} : ${e==='m'?y.dist.filter(o=>o.nom).map(o=>`${D.pieds(o.v)} du mur ${o.nom}`).join(', '):D.pieds(y.L)+(y.touche[+e]?`, jusqu’au mur ${y.touche[+e].nom}`:'')}.`}
 t.dit=faux?phrase(faux):dit;dessiner();$('stat').className=faux?'faux':'';$('stat').textContent=insecable(t.dit)}
// Les murs qui changent de longueur, réunis quand ils ont la même.
function ditLongueurs(t){const g=new Map();for(const j of t.change||[]){const v=D.pieds(t.c.L[j]+gain(j));g.set(v,[...(g.get(v)||[]),D.lettre(j)])}return g.size?[...g].map(([v,l])=>`${liste(l)} : ${v}`).join(', ')+'.':'Rien ne change.'}
// Là où une ouverture du même mur d'un autre niveau a son milieu.
const alignees=b=>{const N=bati.ici,[ux,uy,x0,y0]=axe(b.i);return bati.ordre.filter(k=>k!==etat.niv&&k!==SS).flatMap(k=>{const M=bati.niv[k];return M.baies.filter(q=>!q.hors).flatMap(q=>{const[vx,vy,a,c]=axe(q.i,M),s=q.a+q.l/2,p=[a+vx*s-x0,c+vy*s-y0];return Math.abs(vx*ux+vy*uy)>.999&&Math.abs(p[0]*uy-p[1]*ux)<30?[p[0]*ux+p[1]*uy-b.l/2]:[]})})};
function lacherEtirer(e){const t=etire;if(!t||e.pointerId!==t.id)return;clearTimeout(t.minuterie);const bon=e.type==='pointerup';if(bon&&t.bouge&&t.q){suivreDoigt(t)}etire=null;
 if(!t.bouge){if(t.tenu){muet=performance.now();etat.mur=t.mur;if(bon)toucher(t.d);else dessiner()}return}
 muet=performance.now();poserEtirer(t,bon)}
svg.addEventListener('pointerup',lacherEtirer);svg.addEventListener('pointercancel',lacherEtirer);
// Le geste abandonné : un second doigt, Échap, ou le navigateur qui reprend la main.
function laisserEtirer(){const t=etire;if(!t)return;clearTimeout(t.minuterie);etire=null;if(t.garde)poserEtirer(t,false);else if(t.tenu){etat.mur=t.mur;dessiner()}}
const cleForme=r=>r.L.map(l=>Math.round(l*16)).join();
function poserEtirer(t,bon){
 ({bati,formes,resolu}=t.garde);const n=etat.niv,c=cible,rien=()=>{etat.mur=t.mur;dessiner();statut()};
 if(t.quoi==='mur'||t.quoi==='coin'){
  const F=bon&&t.c&&t.change?.length?Etirer.fixer(etat.forme,resolu,t.c):null;if(!F)return rien();
  const d=[0,1].map(k=>-Math.min(...t.c.pts.map(p=>p[k])));
  // Une photo reste où elle est sous le dessin : ses repères suivent les coins qu'on a tirés. Chaque forme garde les siens, pour qu'Annuler les ramène.
  for(const k in calques){const P=calques[k],q=t.formes[k]?.pts,M=P?.de&&P.n===q?.length&&Calque.caler(P.de,P.i.map(i=>formes[k].pts[i]));if(!M)continue;
   const I=Calque.inverse(M),T=P.tires||=new Map();T.set(cleForme(formes[k]),P.de);P.de=P.i.map(i=>Calque.passer(I,q[i]));T.set(cleForme(t.formes[k]),P.de);garderPhoto(+k)}
  cible=null;transposer({d,carte:Etirer.carte(resolu,F.r,d),f:F.f,r:F.r});etat.forme=F.f;if(t.quoi==='coin')etat.mur=t.mur;calculer();replacerEsc();
  // Un plan grossi garde sa grosseur et sa place sous le doigt.
  const l=loupes.plan;if(l.k>1){l.k=borne(l.k*t.G.z/G.z,1,GROS.plan);dessiner();l.x+=t.G.X(0)-G.X(d[0]);l.y+=t.G.Y(0)-G.Y(d[1]);borner('plan');dessiner()}
  memoriser();if(c)clavier(c,true)}
 else if(t.quoi==='recul'){if(!bon||t.v==null||Math.abs(t.v-t.v0)<.01)return rien();cible=null;reculer(n,+t.d.mur,t.v&&t.s!=null?{s:t.s}:t.v);calculer();memoriser();if(c){const p=c.recul!=null?formes[n].part[c.recul]:1;if(p)clavier(c.recul!=null?{recul:p.m}:c,true);else fermerClavier()}}
 else if(t.quoi==='baie'){const j=+t.d.baie;if(!bon||t.a==null||Math.abs(t.a-bati.baies[j].a)<.01)return rien();cible=null;manuel();poser(n,{baies:ici().baies.map((b,i)=>i===j?{...sure(b),a:t.a}:b)});calculer();if(choisie)approcher();memoriser();if(c)clavier(c,true)}
 else if(t.quoi==='luc'){const j=+t.d.luc,P=bon&&t.pose;luc_=t.elue;if(!P||P.i===t.T.i&&Math.abs(P.a-t.T.v.a)<.01&&Math.abs(P.r-t.T.v.r)<.01)return rien();cible=null;const m=bati.ici.c.noms[P.i];
  changerLuc(j,q=>{q.m=m;q.a=P.a;if(Math.abs(P.r-t.T.v.r)>.01){q.r=P.r;delete q.p}});etat.mur=m;ter_=null;luc_={k:n,mur:m,j};calculer();memoriser();if(c)clavier(c,true)}
 else if(t.quoi==='ter'){if(!bon||t.a==null||Math.abs(t.a-t.T.src.a)<.01){ter_=t.elue;return rien()}cible=null;changerTer(+t.d.ter,q=>{q.a=t.a});calculer();memoriser();if(c)clavier(c,true)}
 else{if(!bon||!t.neuf)return rien();cible=null;if(mode()==='contour')etat.mur=t.mur;changer(+t.d.cl,q=>{for(const c in q)delete q[c];Object.assign(q,t.neuf)});calculer();memoriser();if(c)clavier(c,true)}
 if(!$('stat').className)$('stat').textContent=insecable(t.dit)}

// ── Zoom : pincer, boutons, molette avec Ctrl, double toucher ──
// Se déplacer dans la 3D. `pas` : de combien l'œil a bougé, en pouces ; `regard` : ce que le visiteur lève ou baisse ; `main_` : un doigt déplace au lieu de tourner.
let pas=[0,0,0],regard=0,main_=false;const grandEcran=matchMedia('(min-width:960px)');
const niveauVu=()=>etat.cad===1&&visite?niveauVisite():etat.cad===1||etat.niv!==SS?etat.niv:0,siteVu=()=>etat.cad===1?regard:etat.cad===2?1.18:etat.site;
// L'œil et les axes de l'image comme le moteur les place, avant tout déplacement.
function camera(){const b=scene.getBoundingClientRect();F(mem.i,97).set(bati.infos);x.c_vue(mem.v,b.width,b.height,0,1,mem.i,97,etat.j,etat.h,etat.cad,niveauVu(),etat.tour,siteVu(),1,0,0);const f=[...F(mem.v+16,12)];return{o:f.slice(0,3),d:f.slice(3,6),h:f.slice(6,9),a:f.slice(9,12),l:b.width,t:b.height}}
// Le point saisi suit le doigt : dans le plan de l'image dehors, à plat vu de dessus. En visite, on marche ; `geste` retient ce qui est déjà fait.
function deplacer(de,dx,dy,geste){if(!bati)return;
 if(etat.cad===1){const g=geste||{},a=dx-(g.dx||0),b=dy-(g.dy||0),e=230/scene.clientWidth;g.dx=dx;g.dy=dy;marcher(b*e*1.6,-a*e);return}
 const c=camera(),[L,P,f]=bati.infos,k=loupes.vue.k,sx=2*dx/c.l/k,sy=-2*dy/c.t/k,som=(u,a,v,b)=>u.map((t,i)=>t*a+v[i]*b);
 const r=Math.abs([L/2,P/2,f*.58].reduce((s,v,i)=>s+(v-c.o[i])*c.a[i],0));let w=som(c.d,-sx*r,c.h,-sy*r);if(etat.cad===2)w=w.map((v,i)=>v-c.a[i]*w[2]/c.a[2]);
 poserPas(de.map((v,i)=>v+w[i]),c);rendre('vue')}
// On ne s'éloigne pas au point de perdre la maison, et l'œil reste au-dessus du sol.
function poserPas(p,c=camera()){const[L,P,f,sol]=bati.infos,au=v=>[-v*1.1,v*1.1];pas=[borne(p[0],...au(L)),borne(p[1],...au(P)),borne(p[2],Math.max(-f,sol+18-c.o[2]),f)].map(v=>Math.abs(v)<.5?0:v)}
function tourner(t,r=regard){etat.tour=t;regard=r;sale=true}

// ── Visite à pied ──
// `visite` : où se tiennent les pieds, et le niveau ; `but` : le point touché, où l'on se rend ; `elan` : ce que la molette a demandé ; `allure` : ce que
// pousse la manette, vers l'avant et vers la droite ; `gain_` : l'œil s'habitue au jour plus faible des pièces.
let visite=null,but=null,elan=0,allure=[0,0],temps=0,gain_=1,monde_=null;const appuyees=new Set(),plein=()=>document.documentElement.classList.contains('plein');
// La maison telle que la visite la connaît : ses murs percés de leurs portes, ses escaliers, son terrain.
function monde(){
 if(monde_?.cle===bati.cle)return monde_.M;const niv={};
 for(const k of bati.ordre){const N=bati.niv[k],passe=l=>l.filter(b=>!b.hors&&b.bas<2).map(b=>[b.a,b.a+b.l]);
  niv[k]={z:bati.infos[6+6*k],garage:N.logis?{maison:N.logis.pts,z:-etat.bat.dg}:null,contour:N.c.noms.map((_,i)=>[N.contour[i*2],N.contour[i*2+1]]),escs:[],venus:[],murs:[
   ...N.c.noms.map((l,i)=>{const[ux,uy,x0,y0]=axe(i,N),e=epDe(k),d=N.existants[l]?-e:0;return{o:[x0-uy*d,y0+ux*d],u:[ux,uy],l:N.L[i],e,contour:!N.existants[l],portes:k||N.existants[l]?[]:passe(N.baies.filter(b=>b.i===i))}}),
   ...N.Z.filter(z=>z.ok).flatMap(z=>{const[ux,uy,x0,y0]=axe(z.i,N),m={u:[ux,uy],e:z.e};return z.poutre?z.colonnes.map(({s})=>({...m,o:[x0+ux*(s-2.75),y0+uy*(s-2.75)],l:5.5,portes:[]})):[{...m,o:[x0,y0],l:z.L,portes:passe(N.portes.filter(b=>b.i===z.i))}]})]}}
 for(const k of bati.ordre)for(const E of bati.niv[k].departs){const K=dessus(k),e={k,K,z:niv[k].z,h:E.h,r:E.r,giron:E.giron,large:E.large,zPalier:E.zPalier,palier:E.palier,volees:E.volees,trous:E.trous};niv[k].escs.push(e);niv[K].venus.push(e)}
 // On se rend dans le grenier par son bouton : son escalier n'est pas dessiné.
 if(bati.grenier.fait)niv[GR]=Grenier.visite(bati.grenier,bati.infos[6+6*bati.der]+bati.grenier.dessus,Visite.YEUX);
 const M=Visite.monde(niv,bati.infos[3],bati.ter.filter(T=>T.batie&&!T.k).map(T=>({o:[T.ox,T.oy],u:[T.ux,T.uy],a:T.a,b:T.b,prof:T.prof,z:T.dessus,esc:T.esc&&{cote:T.esc.cote,coins:T.esc.coins}})));monde_={cle:bati.cle,M};return M}
const niveauVisite=()=>{const E=visite.esc;return E?visite.z-E.z<E.h/2?E.k:E.K:visite.k},auDehors=()=>!!visite&&Visite.dehors(monde(),visite);
// Le visiteur arrive : dans le niveau affiché, ou par dehors. Une maison qui change sous ses pieds le garde où il est, hors des murs.
// Au rez-de-chaussée, on entre par la porte d'entrée, et jamais dans la pièce où s'ouvre une porte de garage.
function seuil(M,k){if(k)return null;const N=bati.niv[0],au=(b,t)=>{const[ux,uy,x0,y0]=axe(b.i,N),s=b.a+b.l/2;return[x0+ux*s-uy*t,y0+uy*s+ux*t]},B=N.baies.filter(b=>!b.hors&&!b.bas),G=B.filter(b=>b.t==='garage').map(b=>au(b,40));
 const voit=(p,q)=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d)||1;return Visite.libre(M,0,p[0],p[1],d[0]/l,d[1]/l,l)>=l-4};
 return B.filter(b=>b.t!=='garage').map(b=>({b,p:au(b,44)})).filter(({p})=>!G.some(g=>voit(p,g))).sort((a,b)=>(a.b.l>60)-(b.b.l>60)||a.p[1]-b.p[1])[0]?.p}
function visiter(k=etat.niv){const M=monde(),v=k==='dehors'?Visite.arriver(M):Visite.entrer(M,k,seuil(M,k)||M.niv[k].coeur||[bati.infos[9+6*k],bati.infos[10+6*k]]);visite={...v,cle:bati.cle};etat.tour=v.tour;regard=k==='dehors'?-.06:.06;but=null;elan=0;gain_=jourDe();sale=true;if(k!=='dehors')aller(k===GR?bati.der:k);else if(etat.niv)aller(0);lieux()}
// Dans un cadre tout en hauteur, l'angle se resserre : sans cela, le plafond et le plancher s'étirent.
const loupeVisite=()=>{const r=scene.clientWidth/Math.max(1,scene.clientHeight);return Math.max(1,Math.sqrt(Math.min(r>1?.74:.74/r,1.15/r)/.85))};
// Place l'œil avant chaque image.
function placer(){
 if(!visite)visiter();else if(visite.cle!==bati.cle){const M=monde(),k=niveauVisite();if(M.niv[k]&&(k!==GR||Visite.dedans(M.niv[k].contour,visite.x,visite.y)))visite={...Visite.poser(M,k,visite.x,visite.y),cle:bati.cle};else visiter(M.niv[k]?k:0)}
 const o=camera().o;pas=[visite.x-o[0],visite.y-o[1],visite.z+Visite.YEUX-o[2]]}
// Sous un autre étage, l'œil s'ouvre ; dehors et la nuit, non. Dans la maison finie, aux murs fermés, il s'ouvre bien plus, à tous les niveaux et à
// toute heure : le module en retranche ce que donnent les lampes. Entre les deux, le jour, il s'ouvre à mesure que la maison se ferme.
function jourDe(){if(auDehors())return 1;if(etat.av>=125)return 12;const k=niveauVisite(),g=ciel[0]>0&&k!==SS&&dessus(k)!=null?2.3:1;return etat.av>100&&k!==SS&&ciel[0]>=3.5?g*(12/g)**borne((etat.av-100)/6,0,1):g}
// Marche de `avant` et `droite` pouces, dans le sens du regard. Les murs arrêtent.
function marcher(avant,droite){if(!visite||visite.cle!==bati.cle)return 0;
 const s=Math.sin(etat.tour),c=Math.cos(etat.tour),M=monde(),v=Visite.marcher(M,visite,-s*avant+c*droite,c*avant+s*droite),d=Math.hypot(v.x-visite.x,v.y-visite.y);if(!d)return 0;
 const k=niveauVisite(),h=auDehors();visite={...v,z:visite.z,cle:bati.cle};sale=true;if(niveauVisite()!==k&&!visite.esc||auDehors()!==h||visite.esc&&etat.niv!==niveauVisite())suivreNiveau();return d}
function suivreNiveau(){const k=niveauVisite();if(k!==etat.niv)aller(k);lieux()}
// À chaque image : le clavier, la manette, la molette et le point touché font avancer ; l'œil rejoint la hauteur des pieds.
function flaner(dt){
 if(visite.cle!==bati.cle)return;const t=(...c)=>c.some(c=>appuyees.has(c))?1:0,vite=t('ShiftLeft','ShiftRight')?2.1:1,v=(auDehors()?95:62)*vite*dt;
 const av=t('KeyW','ArrowUp')-t('KeyS','ArrowDown')+allure[0],dr=t('KeyD')-t('KeyA')+allure[1],tr=t('ArrowLeft')-t('ArrowRight');
 if(tr)tourner(etat.tour+tr*1.9*dt);
 if(av||dr){but=null;const n=Math.max(1,Math.hypot(av,dr));marcher(av/n*v,dr/n*v)}
 else if(Math.abs(elan)>.5){const p=Math.sign(elan)*Math.min(Math.abs(elan),170*dt);elan-=p;if(!marcher(p,0))elan=0}
 else if(but){const x=but[0]-visite.x,y=but[1]-visite.y,d=Math.hypot(x,y),p=Math.min(d,v*1.35),s=Math.sin(etat.tour),c=Math.cos(etat.tour),fait=d>3?marcher((-x*s+y*c)/d*p,(x*c+y*s)/d*p):0;if(fait<p*.2)but=null}
 const z=visite.z;visite={...Visite.suivre(monde(),visite,dt),cle:bati.cle};if(z!==visite.z)sale=true;
 const g=jourDe(),e=Math.log(g/gain_);if(e){gain_=Math.abs(e)<.01?g:gain_*Math.exp(e*(1-Math.exp(-dt*4.5)));sale=true}
 situerCarte()}
// Le plancher touché devient le but ; un mur ou le ciel font avancer de quelques pas dans cette direction.
function viserSol(e){const b=scene.getBoundingClientRect(),c=camera(),z=loupeVisite(),u=((e.clientX-b.left)/b.width*2-1)/z,v=(1-(e.clientY-b.top)/b.height*2)/z,r=c.a.map((a,i)=>a+c.d[i]*u+c.h[i]*v),n=Math.hypot(r[0],r[1])||1,d=r[2]<-.02?Visite.YEUX/-r[2]*n:1e9,l=d<(auDehors()?1400:620)?d:110;
 but=[visite.x+r[0]/n*l,visite.y+r[1]/n*l];elan=0;const m=$('v-but');m.style.left=e.clientX-b.left+'px';m.style.top=e.clientY-b.top+'px';m.classList.remove('vu');void m.offsetWidth;m.classList.add('vu')}
// Les lieux où se rendre d'un coup, et la petite carte.
function lieux(){const h=$('n-vue');h.hidden=etat.cad!==1;$('v-carte').toggleAttribute('hidden',h.hidden);$('manche').hidden=h.hidden;if(h.hidden||!bati)return;const l=['dehors',...bati.ordre,...(bati.grenier.fait?[GR]:[])],d=auDehors(),ici_=visite&&niveauVisite()===GR?GR:etat.niv;h.style.setProperty('--n',l.length);if(h.dataset.l!==l.join()){h.dataset.l=l.join();h.innerHTML=l.map(k=>`<button data-n="${k}">${k==='dehors'?'Dehors':k===GR||plusieurs()?COURT[k]:'Dedans'}</button>`).join('')}
 for(const b of h.children)b.setAttribute('aria-pressed',b.dataset.n==='dehors'?d:!d&&+b.dataset.n===ici_);dessinerCarte()}
$('n-vue').onclick=e=>{const b=e.target.closest('button');if(b)visiter(b.dataset.n==='dehors'?'dehors':+b.dataset.n)};
let carte_=null;
function dessinerCarte(){if(etat.cad!==1||!bati||!visite||visite.cle!==bati.cle)return;const k=niveauVisite(),N=monde().niv[k],s=$('v-carte');if(carte_?.cle!==bati.cle||carte_.k!==k){
  const C=monde().cadre,m=Math.max(C[2]-C[0],C[3]-C[1])*.14+30,w=C[2]-C[0]+2*m,h=C[3]-C[1]+2*m,e=Math.max(w/124,h/96);carte_={cle:bati.cle,k,e,x:C[0]-m-(124*e-w)/2,y:C[3]+m+(96*e-h)/2};s.setAttribute('viewBox',`0 0 124 96`);
  const X=([x,y])=>[(x-carte_.x)/e,(carte_.y-y)/e],l=m=>{let t='',s=0;const P=(s,t)=>X([m.o[0]+m.u[0]*s-m.u[1]*t,m.o[1]+m.u[1]*s+m.u[0]*t]).map(v=>v.toFixed(1)).join(' ');for(const[a,b]of[...m.portes,[m.l,m.l]].sort((a,b)=>a[0]-b[0])){if(a>s)t+=`M${P(s,m.e/2)}L${P(a,m.e/2)}`;s=b}return t};
  s.innerHTML=`<path class="sol" d="${chemin(N.contour.map(X),true)}"/><path class="murs" d="${N.murs.map(l).join('')}"/>${[...N.escs,...N.venus].flatMap(E=>(E.k===k?[...E.volees.map(v=>pas_(E,v,0,(v.n-1)*E.giron)),...(E.palier?[E.palier]:[])]:E.trous)).map(r=>{const[a,b]=X([r.x0,r.y1]),[c,d]=X([r.x1,r.y0]);return`<rect class="marches" x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${(c-a).toFixed(1)}" height="${(d-b).toFixed(1)}"/>`}).join('')}<g id="v-ici"><path d="M0 0L-13 -24A27 27 0 0 1 13 -24Z"/><circle r="4.6"/></g>`}
 situerCarte()}
function situerCarte(){const g=$('v-ici');if(g&&carte_&&visite){const x=borne((visite.x-carte_.x)/carte_.e,5,119),y=borne((carte_.y-visite.y)/carte_.e,5,91);const t=`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-etat.tour*57.2958).toFixed(1)})`;if(carte_.t!==t||!g.hasAttribute('transform'))g.setAttribute('transform',carte_.t=t)}}
// Toucher la carte y transporte, dans le niveau où l'on est, ou dehors.
$('v-carte').onclick=e=>{const b=$('v-carte').getBoundingClientRect(),x=carte_.x+(e.clientX-b.left)/b.width*124*carte_.e,y=carte_.y-(e.clientY-b.top)/b.height*96*carte_.e,k=niveauVisite(),M=monde();if(k&&!Visite.dedans(M.niv[k].contour,x,y))return;visite={...Visite.poser(M,k,x,y),cle:bati.cle};but=null;elan=0;gain_=jourDe();sale=true;lieux()};
// La manette : on la pousse du pouce, l'autre main tourne la tête.
{const m=$('manche'),lire=e=>{const b=m.getBoundingClientRect(),r=b.width*.34;let x=(e.clientX-b.left-b.width/2)/r,y=(e.clientY-b.top-b.height/2)/r;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}allure=n<.12?[0,0]:[-y,x];m.firstElementChild.style.transform=`translate(${x*r}px,${y*r}px)`};
 m.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();m.setPointerCapture(e.pointerId);arreter();lire(e)});m.addEventListener('pointermove',e=>{if(m.hasPointerCapture(e.pointerId)){e.stopPropagation();lire(e)}});
 for(const f of['pointerup','pointercancel','lostpointercapture'])m.addEventListener(f,e=>{e.stopPropagation();allure=[0,0];m.firstElementChild.style.transform=''});m.addEventListener('contextmenu',e=>e.preventDefault())}
// Au clavier : flèches, ou W A S D par leur place sur le clavier ; Maj court. Rien pendant qu'on écrit ou qu'on règle une réglette.
const MARCHE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{if(e.key==='Escape'&&plein()){agrandir(false);return}if(e.key==='Shift')appuyees.add(e.code);if(!MARCHE.includes(e.code)||etat.cad!==1||etat.o!=='maison'||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||document.querySelector('.voile:not([hidden])'))return;e.preventDefault();arreter();appuyees.add(e.code)});
addEventListener('keyup',e=>appuyees.delete(e.code));addEventListener('blur',()=>appuyees.clear());
// La vue 3D sur tout l'écran.
function agrandir(v){document.documentElement.classList.toggle('plein',v);const b=$('z-vue').querySelector('[data-z=p]');b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Réduire':'Plein écran');b.title=v?'Réduire':'Plein écran';sale=true}
const pince={plan:null,vue:null},vues={plan:svg,vue:scene},doigts={plan:new Map(),vue:new Map()};
// Garde le dessin dans le cadre.
function borner(n){const l=loupes[n],b=vues[n].getBoundingClientRect();l.k=borne(l.k,1,GROS[n]);if(l.k<1.02){l.k=1;l.x=l.y=0;return}
 const mx=n==='plan'?b.width/2*(l.k-1)+40:1-1/l.k,my=n==='plan'?b.height/2*(l.k-1)+40:1-1/l.k;l.x=borne(l.x,-mx,mx);l.y=borne(l.y,-my,my)}
const rendre=n=>{if(n==='plan')dessiner();else{arreter();$('z-vue').lastElementChild.hidden=etat.cad===1||loupes.vue.k===1&&!pas.some(v=>v);sale=true}};
// Amène en `q` (pixels du cadre) le point qui se trouvait en `p` quand la loupe valait `a`, avec le grossissement `k`.
function viser_loupe(n,a,k,p,q){const l=loupes[n],b=vues[n].getBoundingClientRect(),w=b.width,h=b.height;k=borne(k,1,GROS[n]);l.k=k;
 if(n==='plan'){l.x=q[0]-w/2-(p[0]-w/2-a.x)*k/a.k;l.y=q[1]-h/2-(p[1]-h/2-a.y)*k/a.k}
 else{const u=t=>[t[0]/w*2-1,1-t[1]/h*2],P=u(p),Q=u(q);l.x=a.x+P[0]/a.k-Q[0]/k;l.y=a.y+P[1]/a.k-Q[1]/k}
 borner(n);rendre(n)}
// Un bouton s'approche du milieu du cadre. Là où le bâtiment n'y passe pas, comme un immeuble long et bas, c'est son milieu à lui, ou son bord le plus
// proche quand on n'en voit qu'un bout, qui vient au milieu : de près, il ne sort plus de l'écran.
const auBatiment=(n,q,b)=>n!=='plan'||!etat.forme||!G?.E?q:q.map((v,i)=>{const V=G.E.map(p=>p[i]),[d,f]=[Math.min(...V),Math.max(...V)];return v>=d&&v<=f?v:f-d<[b.width,b.height][i]?(d+f)/2:v<d?d:f});
const zoomer=(n,f,p)=>{const b=vues[n].getBoundingClientRect(),q=p||[b.width/2,b.height/2];viser_loupe(n,{...loupes[n]},loupes[n].k*f,p||auBatiment(n,q,b),q)};
const cadrer=n=>{loupes[n]={k:1,x:0,y:0};if(n==='vue'){pas=[0,0,0];regard=0;visite=null}rendre(n)};
let glisse=null,muet=0;
for(const n of['plan','vue']){
 const v=vues[n],D_=doigts[n],lieu=e=>{const b=v.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},etatPince=()=>{const[a,b]=[...D_.values()];return{m:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))}};
 v.addEventListener('pointerdown',e=>{if(e.target.closest('button,#v-carte')||e.pointerType==='mouse'&&e.button)return;D_.set(e.pointerId,lieu(e));
  if(D_.size===2&&(n==='vue'||etat.forme||photo_())){traine=null;if(n==='plan')laisserEtirer();if(tire){Object.assign(tire.b,{a:tire.a,hors:tire.hors});tire=null}if(n==='plan'){if(etat.forme)traits=[];else if(actif!=null)traits.pop();actif=appui=null}else prise=null;glisse=null;arreter();pince[n]={...etatPince(),a:{...loupes[n]},pas:pas.slice()};muet=performance.now()}
  else if(D_.size===1&&n==='plan'&&!trace()&&!reduit()&&loupes.plan.k>1&&!(mode()==='escalier'&&e.target.closest('[data-esc]')))glisse={p:lieu(e),a:{...loupes.plan},bouge:false}},true);
 v.addEventListener('pointermove',e=>{if(!D_.has(e.pointerId))return;D_.set(e.pointerId,lieu(e));
  if(pince[n]&&D_.size>=2){const p=pince[n],q=etatPince();if(n==='vue'){if(etat.cad!==1)viser_loupe(n,p.a,p.a.k*q.d/p.d,p.m,p.m);deplacer(p.pas,q.m[0]-p.m[0],q.m[1]-p.m[1],p)}else viser_loupe(n,p.a,p.a.k*q.d/p.d,p.m,q.m);muet=performance.now();e.stopImmediatePropagation()}
  else if(pince[n])e.stopImmediatePropagation();
  else if(glisse){const q=lieu(e);if(glisse.bouge||Math.hypot(q[0]-glisse.p[0],q[1]-glisse.p[1])>7){glisse.bouge=true;muet=performance.now();viser_loupe('plan',glisse.a,glisse.a.k,glisse.p,q)}}},true);
 for(const f of['pointerup','pointercancel'])v.addEventListener(f,e=>{D_.delete(e.pointerId);glisse=null;if(pince[n]){muet=performance.now();e.stopImmediatePropagation();if(!D_.size)pince[n]=null}},true);
 v.addEventListener('touchstart',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
 v.addEventListener('wheel',e=>{if(n==='vue'&&etat.cad===1&&(grandEcran.matches||plein())){e.preventDefault();elan=borne(elan-e.deltaY*.28,-140,140);but=null;return}if(!e.ctrlKey&&!e.metaKey&&!(n==='vue'&&grandEcran.matches)||n==='plan'&&!etat.forme&&!photo_())return;e.preventDefault();zoomer(n,Math.exp(-borne(e.deltaY,-60,60)*.011),lieu(e))},{passive:false});
 v.addEventListener('dblclick',e=>{if(n==='vue'&&etat.cad===1||e.target.closest('button,[data-mur],[data-cl],[data-esc],[data-ejauge],[data-porte],[data-baie],[data-luc]')||n==='plan'&&(!etat.forme||trace()||vise_))return;loupes[n].k>1?cadrer(n):zoomer(n,2.5,lieu(e))});
 $('z-'+n).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z==='r'){sortirRuban(!ruban);return}if(b.dataset.z==='p'){agrandir(!plein());return}if(b.dataset.z==='m'){main_=!main_;b.setAttribute('aria-pressed',main_);scene.classList.toggle('deplacer',main_);if(x)dire3D();return}b.dataset.z==='0'?cadrer(n):zoomer(n,b.dataset.z==='+'?1.5:1/1.5)};
}
// Ce qu'on touche sur le plan : une lettre ou un mur ouvre sa cote, une porte ou une fenêtre sa carte, un numéro choisit le mur intérieur, une
// distance s'édite.
function toucher(d){
 if(d.luc!=null)return d.champ?clavier({luc:+d.luc,champ:d.champ,vu:1}):choisirLuc(+d.luc);
 if(d.ter!=null)return d.champ?clavier({ter:+d.ter,champ:d.champ,vu:1}):choisirTer(+d.ter);if(d.mur!=null||d.cl!=null)ter_=luc_=null;
 if(d.baie!=null)return d.champ?clavier({baie:+d.baie,champ:d.champ,carte:1}):carteBaie(+d.baie);
 if(d.porte!=null)return d.champ?clavier({cl:+d.c,porte:+d.porte,champ:d.champ,carte:1}):carte(+d.c,+d.porte);
 if(d.ejauge)return clavier({esc:1,axe:d.ejauge,s:+d.s});
 if(d.monte!=null){etat.vue='escalier';etat.ec=+d.monte;fermerClavier();escalier_();dessiner();statut();memoriser();Barre.venir('b-escalier');return}
 if(d.s!=null)return clavier({cl:+d.cl,champ:'d',s:+d.s});
 if(d.cl!=null){if(choisie)fermerClavier();etat.mur=bati.n+ +d.cl;manie=+d.cl;if(mode()!=='cloisons')etat.vue='cloisons';fiche();dessiner();statut();memoriser();Barre.venir('s-murs');return}
 // Au rez-de-chaussée, une lettre ouvre la longueur du mur ; à un étage, son retrait.
 if(d.mur!=null){clavier(propre_(etat.niv)?{recul:+d.mur}:{cote:+d.mur});Barre.venir('s-murs')}
}
function essayer(forcer){
 if(!traits.length){ouvert=null;dessiner();statut();return}
 const r=D.redresser(traits.flat(),forcer);
 if(r.ferme){const i=D.avale(traits.flat(),r.pts);tenirPhoto(r.pts);adopter(D.forme(r.pts));if(i>=0)annoncer(`Le mur ${D.lettre(i)} semblait avoir un petit décroché : il a été redressé. Pour l’ajouter, allez à « Forme du mur », dans la fiche du mur ${D.lettre(i)}.`,'Y aller',()=>{fermerClavier();etat.mur=i;fiche();dessiner();Barre.aller('s-murs')})}else{ouvert=r.pts.length>1?r.pts:null;if(!ouvert)traits=[];dessiner();statut();
  if(forcer)$('stat').textContent='La forme n’est pas reconnue : il faut au moins trois murs qui ne se croisent pas.'}
}
const vider=()=>etat.niveaux=etat.niveaux.map(q=>({...niveauVide(),H:q.H}));
function adopter(f){loupes.plan={k:1,x:0,y:0};etat.forme=f;etat.pig=null;vider();etat.niv=0;etat.vue='contour';etat.mur=0;traits=[];ouvert=null;calculer();memoriser();clavier({cote:0})}
const MODELES={Rectangle:[[0,3],[4,3],[4,0],[0,0]],L:[[0,4],[4,4],[4,2],[2,2],[2,0],[0,0]],T:[[1,4],[3,4],[3,2],[4,2],[4,0],[0,0],[0,2],[1,2]],U:[[0,3],[5,3],[5,0],[3.4,0],[3.4,1.6],[1.6,1.6],[1.6,0],[0,0]],Baie:[[0,2.8],[1.6,2.8],[1.95,3.15],[2.95,3.15],[3.3,2.8],[4.9,2.8],[4.9,0],[0,0]]};
const DESSIN=['forme','pig','niveaux'];
function redessiner(){fermerClavier();ancien=JSON.stringify(DESSIN.map(c=>etat[c]));etat.forme=etat.pig=null;vider();etat.niv=0;etat.vue='contour';calculer();memoriser();scrollTo({top:0})}
$('redessiner').onclick=redessiner;
$('outils').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(gestesPhoto[a])return gestesPhoto[a]();if(a==='modeles')return voirModeles();
 if(b.dataset.vue){etat.vue=b.dataset.vue;fermerClavier();if(etat.vue==='cloisons'&&bati?.Z.length&&etat.mur<bati.n){etat.mur=bati.n;fiche()}if(etat.vue==='escalier'&&!ici().esc&&bati&&!fautes.length){poser(etat.niv,{esc:proposerEsc(etat.niv)});calculer()}escalier_();dessiner();statut();memoriser();if(etat.vue==='escalier')Barre.venir('b-escalier')}
 else if(a==='porter')porterPlancher(etat.niv,b.dataset.n==='poutre',mode()==='toit'?bati.plat:null);else if(a==='lucarne')ajouterLuc();
 else if(a==='pose'){const t=pose===b.dataset.n?null:b.dataset.n;fermerClavier();pose=t;dessiner();statut()}
 else if(a==='annuler'){traits.pop();essayer(false)}else if(a==='fermer')essayer(true);
 else if(a==='modele')adopter(D.forme(MODELES[b.dataset.n].map(p=>[p[0]*60,p[1]*60])));
 else if(a==='retour'){JSON.parse(ancien).forEach((v,i)=>etat[DESSIN[i]]=v);ancien=null;traits=[];ouvert=null;calculer();memoriser()}};
svg.addEventListener('click',e=>{if(trace()||performance.now()-muet<350)return;if(vise_)return toucherPhoto(point(e));const q=e.target.closest('.charge')?.charge;if(q)return choisirCharge(q);if(charge_)choisirCharge();const f=e.target.closest('[data-ferme]');if(f){modele_=modele_===f.dataset.ferme?null:f.dataset.ferme;dessiner();statut();return}const m=e.target.closest('[data-porte],[data-baie],[data-mur],[data-cl],[data-ejauge],[data-monte],[data-ter],[data-luc]');if(m&&etat.forme)toucher(m.dataset);else if(baieElue()){fermerClavier();statut()}});

// ── Photo d'un plan ── Sous le dessin, une photo par niveau : on trace par-dessus. `de` : des points de la photo ; `i` : les coins du contour qui
// leur correspondent, sur `n` ; `M` : sa place en pouces, la dernière connue ; `T` : sa place à l'écran. Elle reste sur l'appareil, avec son plan.
function photo_(){return calques[etat.niv]||null}
const TEINTE=[255,226,176];
// Seule à l'écran, la photo remplit le cadre, au-dessus des boutons ; la loupe s'y applique.
function cadrePhoto(P,w,h){const l=P.toile.width,t=P.toile.height,s=Math.min((w-12)/l,(h-76)/t),L=loupes.plan;return[s*L.k,0,0,s*L.k,w/2+(-l*s/2)*L.k+L.x,h/2+((h-68)/2-t*s/2+2-h/2)*L.k+L.y]}
function placerPhoto(T,seule){const c=$('photo'),P=photo_();c.hidden=!T;$('v-photo').hidden=!P||!etat.forme||!!vise_||!['contour','cloisons','escalier'].includes(mode());$('v-photo').setAttribute('aria-pressed',!!P?.vu);if(!T)return;
 P.T=T;c.className=seule?'seule':'';if(c.firstChild!==P.toile)c.replaceChildren(P.toile);c.style.transform=`matrix(${T.map(v=>+v.toFixed(5)).join()})`}
// Les traits déjà faits suivent la photo quand on l'agrandit.
let loupeTraits={k:1,x:0,y:0};
function suivreLoupe(w,h){const L=loupes.plan,A=loupeTraits;if(traits.length&&(A.k!==L.k||A.x!==L.x||A.y!==L.y)){const f=([x,y])=>[w/2+L.x+(x-w/2-A.x)*L.k/A.k,h/2+L.y+(y-h/2-A.y)*L.k/A.k];traits=traits.map(t=>t.map(f));ouvert&&=ouvert.map(f)}loupeTraits={...L}}
// Le contour tracé sur la photo dit où sont ses coins : la photo suit désormais les cotes.
function tenirPhoto(pts){const P=calques[0];if(!P?.T)return;const I=Calque.inverse(P.T);Object.assign(P,{de:pts.map(p=>Calque.passer(I,p)),i:pts.map((_,i)=>i),n:pts.length,M:null,vu:1});garderPhoto(0)}
// La caler après coup : deux coins de la maison à toucher sur elle. Le dessin s'efface le temps de la visée.
function viserPhoto(){const i=Calque.reperes(forme_().pts);if(!photo_()||!i)return;fermerClavier();vise_={i,de:[]};loupes.plan={k:1,x:0,y:0};dessiner();statut();scrollTo({top:0,behavior:'smooth'})}
function viserSur(w,h,out){const P=photo_();if(out.dataset.k!=='vise'){out.dataset.k='vise';out.innerHTML='<button class="bouton" data-a="cesser">Annuler</button>'}placerPhoto(cadrePhoto(P,w,h),true);
 for(const p of vise_.de){const[x,y]=Calque.passer(P.T,p);svg.append(el('path',{class:'mire',d:`M${x-13} ${y}H${x+13}M${x} ${y-13}V${y+13}`}))}
 // Le contour en petit, avec le coin à toucher.
 const C=forme_().pts,X=C.map(p=>p[0]),Y=C.map(p=>p[1]),x0=Math.min(...X),y1=Math.max(...Y),k=Math.min(70/(Math.max(...X)-x0),48/(y1-Math.min(...Y))),c=C.map(p=>[18+(p[0]-x0)*k,18+(y1-p[1])*k]),q=c[vise_.i[vise_.de.length]];
 svg.append(el('rect',{class:'mini cadre_',x:8,y:8,width:Math.max(...c.map(p=>p[0]))+2,height:Math.max(...c.map(p=>p[1]))+2}),el('path',{class:'mini',d:chemin(c,true)}),el('circle',{class:'but',cx:q[0],cy:q[1],r:5.5}))}
function toucherPhoto(p){const P=photo_();vise_.de.push(Calque.passer(Calque.inverse(P.T),p));if(vise_.de.length<2){dessiner();statut();return}
 const r=forme_(),M=Calque.caler(vise_.de,vise_.i.map(i=>r.pts[i]));if(!M||Math.min(M[0],-M[3])<=0){vise_.de=[];dessiner();statut();$('stat').textContent='Ces deux points ne vont pas ensemble : '+$('stat').textContent.replace('Sur','sur');return}
 Object.assign(P,{de:vise_.de,i:vise_.i,n:r.pts.length,M,vu:1});vise_=null;loupes.plan={k:1,x:0,y:0};garderPhoto(etat.niv);dessiner();statut();rangeePhoto();
 // Quand toutes les cotes sont connues, la photo permet de les vérifier : sa largeur et sa hauteur doivent donner la même échelle.
 const e=Math.abs(M[0]/-M[3]-1);if(!resolu.etat.includes('est')&&e>.03)annoncer(`La photo et les cotes ne s’accordent pas : ${nf(Math.round(e*100))} % d’écart entre la largeur et la profondeur. Vérifiez les cotes, ou les deux coins touchés.`)}
const rangeePhoto=()=>{const P=photo_(),[a,b,c]=$('b-photo').children;a.textContent=P?'Changer':'Ajouter';b.hidden=c.hidden=!P};
const gestesPhoto={photo:()=>$('f-photo').click(),viser:viserPhoto,
 cesser(){vise_=null;loupes.plan={k:1,x:0,y:0};if(!photo_().M)return gestesPhoto.retirer();dessiner();statut()},
 tourner(){const P=photo_(),h=P.toile.height;P.toile=Calque.tourner(P.toile);if(P.de)P.de=P.de.map(([x,y])=>[h-y,x]);loupes.plan={k:1,x:0,y:0};garderPhoto(etat.niv);dessiner()},
 retirer(){const k=etat.niv,P=calques[k];delete calques[k];garderPhoto(k);loupes.plan={k:1,x:0,y:0};dessiner();statut();rangeePhoto();if(P)annoncer('La photo est retirée.','Remettre',()=>{calques[k]=P;garderPhoto(k);if(etat.niv===k){dessiner();statut();rangeePhoto()}})}};
$('b-photo').onclick=e=>{const b=e.target.closest('button');if(b)gestesPhoto[b.dataset.a]()};
$('v-photo').onclick=()=>{const P=photo_();P.vu=P.vu?0:1;garderPhoto(etat.niv);dessiner()};
$('f-photo').onchange=async e=>{const f=e.target.files[0],k=etat.niv;e.target.value='';if(!f)return;$('stat').className='';$('stat').textContent='Je prépare la photo…';await new Promise(ok=>setTimeout(ok,30));
 let toile;try{toile=await Calque.lire(f,TEINTE)}catch{statut();annoncer('Cette image ne s’ouvre pas. D’un plan en PDF, faites une capture d’écran.');return}
 calques[k]={toile,de:[],i:[],n:0,M:null,vu:1};$('avis').hidden=true;loupes.plan={k:1,x:0,y:0};garderPhoto(k);if(etat.niv!==k)return;rangeePhoto();if(etat.forme)return viserPhoto();dessiner();statut()};
// Un plan qui vient de naître emporte ses photos ; un autre plan amène les siennes.
const clePhoto=k=>photosDe+'/'+k;
async function garderPhoto(k){if(!photosDe)return;try{const P=calques[k];if(P){const{T,tires,...v}=P;await Calque.reserve.garder(clePhoto(k),v)}else await Calque.reserve.oter([clePhoto(k)])}catch{}}
function suivrePhotos(){const id=Projets.courant?.id;if(!id||id===photosDe)return;if(photosDe)return ouvrirPhotos();photosDe=id;for(const k in calques)garderPhoto(k)}
async function ouvrirPhotos(){const id=photosDe=Projets.courant?.id||null;calques={};if(!id)return;
 try{for(const k of[0,1,2,3]){const P=await Calque.reserve.lire(id+'/'+k);if(photosDe!==id)return;if(P&&!calques[k]){calques[k]=P;if(k===etat.niv){dessiner();statut();rangeePhoto()}}}}catch{}}
// Les photos des plans supprimés s'en vont.
async function trierPhotos(){try{const L=new Set(Projets.liste().map(p=>p.id)),c=(await Calque.reserve.cles()).filter(c=>!L.has(String(c).split('/')[0]));if(c.length)await Calque.reserve.oter(c)}catch{}}

// ── Cotes ──
const phrase=e=>{const L=t=>t.map(D.lettre),au=t=>t.reduce((s,i)=>s+gain(i),0);
 if(e.type==='fermeture')return`${L(e.plus).join(' + ')} ${e.plus.length>1?'font':'fait'} ${D.pieds(e.sp+au(e.plus))}, mais ${L(e.moins).join(' + ')} ${e.moins.length>1?'font':'fait'} ${D.pieds(e.sm+au(e.moins))}. Il y a un écart de ${D.pieds(Math.abs(e.sp-e.sm))} : corrigez ou videz une de ces cotes.`;
 if(e.type==='impossible')return`Le mur ${D.lettre(e.cote)} se déduirait à ${D.pieds(e.valeur+gain(e.cote))}.${e.avec.length?` Vérifiez ${liste(L(e.avec))}.`:''}`;
 if(e.type==='place')return`${L(e.fixes).join(' + ')} ${e.fixes.length>1?'font':'fait'} ${D.pieds(e.sf+au(e.fixes))}, alors que ${L(e.contre).join(' + ')} ${e.contre.length>1?'font':'fait'} ${D.pieds(e.sc+au(e.contre))} : il ne reste pas de place pour ${liste(L(e.libres))}.`;
 if(e.type==='biais'){const v=[[e.dx,'vers la droite','vers la gauche'],[e.dy,'vers le haut','vers le bas']].filter(o=>Math.abs(o[0])>1/32).map(o=>`${D.pieds(Math.abs(o[0]))} ${o[0]>0?o[1]:o[2]}`);return`Le contour ne ferme pas : il manque ${v.join(' et ')}. Corrigez ou videz une cote, ou l’angle d’un mur en biais.`}
 if(e.niveau!=null){const ou=`Au ${NIVEAU[e.niveau]}, `;
  if(e.type==='vide')return ou+'ces retraits ne laissent plus assez de place : réduisez-en un.';
  if(e.type==='dehors')return ou+'ces retraits font sortir des murs de la maison : réduisez-en un.';
  if(e.type==='bout')return ou+`il resterait un bout de mur ${D.lettre(e.cote)} de ${D.pieds(e.l)}. Alignez le mur ${D.lettre(e.a)} ou le mur ${D.lettre(e.b)} sur l’autre, ou écartez-les d’au moins 1 pi.`;
  return ou+`les murs ${D.lettre(e.a)} et ${D.lettre(e.b)} se croisent : réduisez un retrait.`}
 if(e.type==='court')return`Le mur ${D.lettre(e.cote)} doit faire au moins 1 pi.`;
 return`Avec ces cotes, les murs ${D.lettre(e.a)} et ${D.lettre(e.b)} se croisent.`};
// Angle d'un mur avec l'horizontale du plan ; un mur en biais l'affiche et permet de le régler.
const angleDe=i=>D.inclinaison(D.angles(etat.forme||EXEMPLE)[i]),oblique=i=>{const a=angleDe(i);return a>.01&&a<89.99},degres=a=>nf(a,a%1?1:0)+'°';
const estimees=()=>resolu.etat.map((s,i)=>s==='est'?D.lettre(i):'').filter(Boolean);
function cotes(){
 const r=resolu,mots={sai:'saisie',ded:'déduite',est:'estimée d’après le dessin'},niv=etat.niv;$('c-niveau').textContent=NIVEAU[niv];$('c-niveau').hidden=!plusieurs();$('redessiner').hidden=propre_(niv);$('c-note').hidden=propre_(niv)&&!(niv===SS?debord():auBeton());$('c-note').textContent=insecable(niv===SS?`Cotes hors tout du béton, qui dépasse de ${D.pouces(debord())} la face extérieure des poteaux.`:niv?`Cotes hors tout de la charpente, en retrait de ${D.pouces(debord())} de la face du béton.`:(auBeton()?`Cotes hors tout du béton : la charpente est en retrait de ${D.pouces(debord())}, et les ouvertures se mesurent du coin de ses poteaux.`:'Cotes hors tout de la charpente, à la face extérieure des poteaux.')+' Sur le dessin, un mur, un coin, une fenêtre ou une cloison se tire aussi du doigt.');rangeePhoto();
 if(propre_(niv)){const f=formes[niv],e=$('etat'),l=[...f.cote.keys()].sort((a,b)=>f.cote[a]-f.cote[b]),autres=l.filter(j=>!/^aligné$/.test(ditRecul(niv,f.cote[j])));e.classList.toggle('faux',fautes.length>0);
  $('cotes').innerHTML=l.map(j=>`<li><button class="${f.etat[j]}" data-i="${f.cote[j]}" aria-current="${cible?.recul===f.cote[j]}"><span class="pastille">${D.lettre(f.cote[j])}</span><b>${D.pieds(f.L[j])}</b><small>${f.nus[f.cote[j]]?'existant, ':''}${ditRecul(niv,f.cote[j],true)}</small></button></li>`).join('');
  e.textContent=fautes.length?fautes.map(phrase).join(' '):niv===SS?autres.length?'Contour du sous-sol, comparé au rez-de-chaussée, qui est sur dalle hors de lui. Touchez un mur pour changer sa place.':'Le sous-sol suit le contour du rez-de-chaussée. Le garage n’en a pas ? Touchez son mur du fond ou de côté, et alignez-le sur celui de la maison.':autres.length?`Contour du ${NIVEAU[niv]}, comparé au ${NIVEAU[appuiDe(niv)]}. Touchez un mur pour changer sa place.`:`Le ${NIVEAU[niv]} suit le contour du ${NIVEAU[appuiDe(niv)]}. S’il est plus petit ou s’il dépasse, touchez le mur à déplacer.`;return}
 $('cotes').innerHTML=r.L.map((v,i)=>`<li><button class="${r.etat[i]}" data-i="${i}" aria-current="${cible?.cote===i}"><span class="pastille">${D.lettre(i)}</span><b>${D.pieds(v+gain(i))}</b><small>${oblique(i)?`biais de ${degres(angleDe(i))}, `:''}${mots[r.etat[i]]}</small></button></li>`).join('');
 const e=$('etat'),est=estimees(),ded=r.etat.map((s,i)=>s==='ded'?D.lettre(i):'').filter(Boolean);e.classList.toggle('faux',r.erreurs.length>0);
 e.textContent=r.erreurs.length?r.erreurs.map(phrase).join(' '):est.length?`${est.length>1?'Restent estimées':'Reste estimée'} d’après le dessin : ${liste(est)}.`:ded.length?`Le contour ferme. ${liste(ded)} ${ded.length>1?'se déduisent':'se déduit'} des autres : pour vérifier, entrez aussi votre mesure.`:'Le contour ferme : vos cotes concordent.';
}
$('cotes').onclick=e=>{const b=e.target.closest('button');if(b)clavier(propre_(etat.niv)?{recul:+b.dataset.i}:{cote:+b.dataset.i})};

// ── Clavier : pieds, pouces, fraction ──
let cible=null,passes=new Set(),k={pi:'',po:'',fr:0,act:'pi',frais:true,touche:false};
const saisie=()=>(+k.pi||0)*12+(+k.po||0)+k.fr/16;
$('k-fractions').innerHTML=D.FR.map((f,i)=>`<button data-f="${i}">${f}</button>`).join('');
// `c` vise un côté ({cote}), une ouverture ({baie, champ}), une porte intérieure ({cl, porte, champ}) ou la cote d'un mur intérieur
// ({cl, champ}) : `a` distance du coin gauche, `l` largeur ou longueur, `h` hauteur brute, `bas` appui, `d` distance libre du côté `s`.
const MESURES={l:'largeur brute',h:'hauteur brute',bas:'appui, du plancher',a:'distance du coin gauche'},
 // Le mur, ou rien, que touche chaque bout d'un mur intérieur.
 versBout=(z,i)=>z.touche[i]?'jusqu’au mur '+z.touche[i].nom:'jusqu’au bout du mur';
// Les mesures du grenier, au clavier. Une largeur ou une hauteur de 0 rend celle d'office. `c.grenier` : ce qu'on saisit ; pour une fenêtre, 'f', `c.bout` et `c.i`, sa largeur, sa hauteur ou son appui.
function viserGrenier(c){const q=etat.grenier,R=bati.grenier,p=c.grenier;
 if(p==='f'){const f=R.fenetres[c.bout]||q.f?.[c.bout]||Grenier.FENETRE_D_OFFICE;return{v:f[c.i],nom:'F',pouces:true,titre:`Fenêtre du pignon ${Grenier.du(Grenier.bouts(R)[c.bout])}, ${['largeur brute','hauteur brute','du plancher du grenier à l’appui'][c.i]}`}}
 return{v:q[p]??(R.fait?R[p]:0),nom:'G',titre:`Grenier, ${{large:'largeur de la pièce, 0 pour celle d’office',haut:'hauteur du plafond, 0 pour celle d’office',de:`départ, du bout ${Grenier.bout(R)} de l’aile`,a:`arrivée, du bout ${Grenier.bout(R)} de l’aile`}[p]}`}}
function saisirGrenier(c,v){const q={...etat.grenier},p=c.grenier,hors=([a,b],d)=>annoncer(`Rien n’a changé : cette mesure va de ${d(a)} à ${d(b)}.`);
 if(p==='f'){const B=Grenier.FENETRE[c.i],f=[...q.f||[null,null]],t=[...bati.grenier.fenetres[c.bout]||f[c.bout]||Grenier.FENETRE_D_OFFICE];if(v<B[0]||v>B[1])return hors(B,D.pouces);t[c.i]=v;f[c.bout]=t;etat.grenier={...q,f};return}
 if(!v&&(p==='large'||p==='haut')){delete q[p];etat.grenier=q;return}
 const B=Grenier.BORNES[p];if(v<B[0]||v>B[1])return hors(B,D.pieds);q[p]=v;if(q.a!=null&&q.a<=q.de)annoncer('Rien n’a changé : la pièce doit finir plus loin qu’elle ne commence.');else etat.grenier=q}
function viser(c){
 if(c.cote!=null)return{v:resolu.L[c.cote]+gain(c.cote),nom:D.lettre(c.cote)};
 if(c.recul!=null){const n=etat.niv,i=deplace(n,c.recul),v=ecart(n,i),l=D.lettre(c.recul);return{v:Math.abs(v),sens:v<0?-1:1,nom:l,titre:`${n===SS?'Sous-sol':NIVEAU[n]}, mur ${l} : écart avec le ${i===c.recul?'':`mur ${D.lettre(i)} du `}${appuiDe(n)?NIVEAU[appuiDe(n)]:COURT[0]}`}}
 if(c.baie!=null){const b=bati.baies[c.baie];return{v:c.champ==='h'?b.tete-b.bas:b[c.champ],nom:D.lettre(b.m),pouces:c.champ!=='a',titre:`${nomBaie(b)} du mur ${D.lettre(b.m)}, ${MESURES[c.champ]}`}}
 if(c.esc){const E=escIci(),o=E.dist.find(o=>o.axe===c.axe&&o.s===c.s);return{v:Math.max(0,o.v),nom:'E',titre:`Escalier${noEsc(E)}, distance libre jusqu’${/^\d/.test(o.nom)?'au mur ':'à '}${o.nom}`}}
 if(c.haut){const M=bati.tous[etat.mur];return{v:actuel(M)[c.haut],nom:M.nom,titre:`${M.z?'Mur intérieur':'Mur'} ${M.nom}, ${{g:Hauteurs.plat(actuel(M))?'hauteur':'hauteur à gauche',d:'hauteur à droite',c:'hauteur au sommet',s:'distance du bout gauche au sommet'}[c.haut]}`}}
 if(c.joint!=null){const M=bati.tous[etat.mur],S=sectionsDe(M).sections;return{v:jointsDe(M)[c.joint],nom:M.nom,titre:`Joint ${S[c.joint].nom} et ${S[c.joint+1].nom}, distance du ${M.z?'bout '+boutGauche(M.z):'coin gauche'}`}}
 if(c.debord)return{v:debord(),nom:'R',pouces:true,titre:'Recul de la charpente, de la face du béton à celle des poteaux'};
 if(c.semelle)return{v:etat.bat[c.semelle],nom:'S',pouces:true,titre:`Semelle des murs de béton, ${c.semelle==='sl'?'largeur':'épaisseur'}`};
 if(c.plafond){const q=etat.plafond,p=c.plafond;return{v:p==='de'||p==='a'?q[p]??0:Plafond.mesure(q,p),nom:'P',pouces:p==='montee',titre:`Plafond ${Plafond.FORMES[q.f]}, ${{de:`départ, du bout ${Plafond.bout(bati.plafond)} de l’aile`,a:`arrivée, du bout ${Plafond.bout(bati.plafond)} de l’aile`,cote:'partie plate devant chaque mur',montee:'montée du plateau'}[p]}`}}
 if(c.bris)return{v:etat.pentes.b,nom:'T',titre:'Mansarde, du mur au bris, à l’horizontale'};
 if(c.grenier)return viserGrenier(c);
 if(c.camion)return{v:etat.bat[c.camion],nom:c.camion==='long'?'L':'H',titre:`Section de mur, ${c.camion==='long'?'longueur':'hauteur'} au plus`};
 if(c.ter!=null){const T=bati.ici.T[c.ter];return{v:Math.max(0,valeurTer(T,c.champ)),nom:T.no,pouces:c.champ==='bas',titre:`${T.nom} ${T.no}, ${c.champ==='le'?'largeur de l’escalier':c.champ==='pe'?dOuEsc(T):MESURES_TER[c.champ]}`}}
 if(c.luc!=null){const T=bati.ici.Lu[c.luc];return{v:Math.max(0,valeurLuc(T,c.champ)),nom:T.no,pouces:c.champ[0]==='f',titre:`Lucarne ${T.no}, ${MESURES_LUC[c.champ]}`}}
 if(c.plat)return{v:ToitPlat.mesure(etat.plat,c.plat),nom:'T',pouces:true,titre:c.plat==='h'?'Parapet, du dessus du pontage à son propre dessus ; 0 pour aucun':'Hauteur de la charpente du toit plat'};
 if(c.dg)return{v:etat.bat.dg||0,nom:'G',pouces:true,titre:'Dalle du garage, sous le plancher de la maison'};
 if(c.H)return{v:hautMur(etat.niv),nom:'H',titre:`Hauteur des murs${a_(', '+NIVEAU[etat.niv])}, du plancher au dessus de la sablière`};
 const z=bati.Z[c.cl],nom=String(c.cl+1);
 if(c.porte!=null){const p=porteDe(c.cl,c.porte),bout=c.champ==='a'||c.champ==='z';return{v:Math.max(0,c.champ==='h'?p.tete-p.bas:c.champ==='z'?z.L-p.a-p.l:p[c.champ]),nom,pouces:!bout,titre:`${sansPorte(p)?'Ouverture':'Porte'} du mur ${nom}, ${!bout?MESURES[c.champ]:c.carte?'distance '+versBout(z,c.champ==='a'?0:1):`distance du bout ${boutGauche(z)}`}`}}
 if(c.champ==='o')return{v:z.pt.o,nom,titre:`Poutre ${nom}, écart des colonnes au plus`};
 if(c.champ==='l')return{v:z.L,nom,titre:`${z.poutre?'Poutre':'Mur intérieur'} ${nom}, longueur`};
 const o=z.dist.find(o=>o.s===c.s);return{v:o.v,nom,titre:`${z.poutre?'Poutre':'Mur intérieur'} ${nom}, distance libre jusqu’à ${o.nom}`};
}
// Sur un écran large, le dessin et le clavier ont chacun leur colonne : rien à cacher, rien à faire défiler.
const large=matchMedia('(min-width:960px)');
const boutGauche=z=>z.u[0]>.5?'gauche':'du bas';
function clavier(c,suite){ruban=null;
 if(cible){const avant=JSON.stringify(cible);valider();cible=null;if(avant!==JSON.stringify(c)){calculer();memoriser();geste++}}
 if(!suite)passes.clear();
 cible=c;$('carte').hidden=true;pose=null;choisie=!c.carte?null:c.baie!=null?{baie:c.baie}:{c:c.cl,j:c.porte};const mur=c.cote!=null,recul=c.recul!=null,o=viser(c),t=D.decouper(o.v);if(mur||recul||c.champ==='d'||c.esc)loupes.plan={k:1,x:0,y:0};
 k=o.pouces?{pi:'0',po:String(t.pi*12+t.po),fr:t.fr,act:'po',frais:true,touche:false,pouces:true}:{pi:String(t.pi),po:String(t.po),fr:t.fr,act:'pi',frais:true,touche:false};
 k.sens=o.sens||1;if(mur||recul){etat.mur=c.cote??c.recul;ter_=luc_=null}const plan=mur||recul||c.champ==='d'||!!c.esc||!!c.carte||!!c.vu;
 const etait=document.body.dataset.clavier!=null;$('clavier').hidden=false;$('k-titre').textContent=o.titre||'';$('k-titre').hidden=mur;$('k-angles').hidden=!(mur&&oblique(c.cote));$('k-recul').hidden=!recul;if(recul)choixRecul(c.recul);
 if(plan){if(!large.matches){if(!etait)monterAuPlan();document.body.style.setProperty('--k',$('clavier').offsetHeight+'px');document.body.dataset.clavier=''}onglet('plan')}
 $('k-lettre').textContent=o.nom;$('k-lettre').disabled=large.matches||!plan||!!c.esc;$('k-lettre').classList.toggle('bleue',c.cl!=null||!!c.esc||!!c.haut&&!!bati.tous[etat.mur].z);$('clavier').setAttribute('aria-label',mur?'Cote du mur '+o.nom:o.titre);
 cotes();fiche();affiche();
}
function affiche(){
 $('k-pi').textContent=k.pi||'0';$('k-po').textContent=k.po||'0';$('k-fr').textContent=k.fr?D.FR[k.fr]:'0/16';
 $('k-valeur').classList.toggle('devine',!k.touche&&cible.cote!=null&&resolu.etat[cible.cote]==='est');
 for(const b of document.querySelectorAll('.case'))b.setAttribute('aria-pressed',b.dataset.c===k.act);
 for(const b of $('k-fractions').children)b.setAttribute('aria-pressed',+b.dataset.f===k.fr);
 $('k-touches').querySelector('.suite').textContent=suivante()!=null?'Suivant':'Terminé';
 if(!$('k-angles').hidden){const a=angleDe(cible.cote);$('k-degres').textContent=degres(a);for(const b of $('k-angles').querySelectorAll('[data-a]'))b.setAttribute('aria-pressed',Math.abs(+b.dataset.a-a)<.01)}
 if(cible.recul!=null)for(const b of $('k-recul').querySelectorAll('[data-s]'))b.setAttribute('aria-pressed',+b.dataset.s===(saisie()>0?k.sens:0));
 dessiner();
}
// La prochaine cote encore estimée, une fois celle-ci posée. Une cote passée sans rien saisir reste estimée.
function suivante(){if(cible?.cote==null)return null;const f={...etat.forme,v:etat.forme.v.slice()};if(k.touche&&saisie()>gain(cible.cote))f.v[cible.cote]=saisie()-gain(cible.cote);const r=D.resoudre(f),n=f.v.length;if(r.erreurs.length)return null;
 for(let i=1;i<n;i++){const j=(cible.cote+i)%n;if(r.etat[j]==='est'&&!passes.has(j))return j}return null}
function chiffre(c){k.touche=true;if(k.act==='fr'){k.act='po';k.frais=true}if(k.frais){k[k.act]='';if(k.act==='pi'){k.po='';k.fr=0}else if(k.pouces||cible.champ==='l'&&+k.pi===0)k.fr=0;k.frais=false}
 if(k[k.act].length<(k.act==='pi'||k.pouces?3:2))k[k.act]=(k[k.act]+c).replace(/^0+(?=\d)/,'');affiche()}
function choisir(a){k.act=a;k.frais=true;k.suite=k.pied=null;affiche()}
function valider(){
 if(!cible||!k.touche)return;const v=saisie(),c=cible;
 if(c.cote!=null){if(v>gain(c.cote)){etat.forme.v[c.cote]=v-gain(c.cote);coteChangee=true}return}
 if(c.recul!=null){reculer(etat.niv,c.recul,v*k.sens);return}
 if(c.haut){if(v>=(c.haut==='s'?1:Hauteurs.MIN))hausser(p=>Hauteurs.plat(p)?{g:v}:{g:p.g,d:p.d,...(p.s?{s:p.s,c:p.c}:{}),[c.haut]:v});return}
 if(c.joint!=null){deplacerJoint(c.joint,v);return}
 if(c.debord){const[a,b]=BORNES_RECUL;if(v<=b)etat.bat={...etat.bat,recul:v};else annoncer(`Le recul va de ${a} à ${b} po : rien n’a changé.`);return}
 if(c.semelle){const[a,b]=BORNES_SEMELLE[c.semelle];if(!v||v>=a&&v<=b)etat.bat={...etat.bat,[c.semelle]:v};else annoncer(`Une semelle a de ${a} à ${b} po ${c.semelle==='sl'?'de large':'d’épaisseur'} : rien n’a changé.`);return}
 if(c.plafond){const q={...etat.plafond,[c.plafond]:v},[a,b]=Plafond.BORNES[c.plafond];if(v<a||v>b)annoncer(`Rien n’a changé : cette mesure va de ${D.pieds(a)} à ${D.pieds(b)}.`);else if(q.de!=null&&q.a<=q.de)annoncer('Rien n’a changé : le plafond doit finir plus loin qu’il ne commence.');else etat.plafond=q;return}
 if(c.bris){const a=Pentes.PRES,b=Pentes.loin(bati.pentes.portee);if(v>=a&&v<=b)etat.pentes={...etat.pentes,b:v};else annoncer(`Rien n’a changé : le bris se place de ${D.pieds(a)} à ${D.pieds(b)} du mur.`);return}
 if(c.grenier){saisirGrenier(c,v);return}
 if(c.camion){const[a,b]=Sections.BORNES[c.camion];if(v>=a&&v<=b)etat.bat={...etat.bat,[c.camion]:v};else annoncer(`Une section a de ${D.pieds(a)} à ${D.pieds(b)} de ${c.camion==='long'?'long':'haut'} : rien n’a changé.`);return}
 if(c.ter!=null){let bon;changerTer(c.ter,q=>bon=Terrasses.saisir(q,c.champ,v));if(!bon){const[a,b]=Terrasses.BORNES[c.champ];annoncer(`Rien n’a changé : cette mesure va de ${D.pieds(Math.max(0,a))} à ${D.pieds(b)}.`)}return}
 if(c.luc!=null){const T=bati.ici.Lu[c.luc];let bon;changerLuc(c.luc,q=>bon=Lucarnes.saisir(q,c.champ,v,T.v||{}));if(!bon){const[a,b]=Lucarnes.bornesDe(c.champ);annoncer(`Rien n’a changé : cette mesure va de ${D.pieds(Math.max(0,a))} à ${D.pieds(b)}.`)}return}
 if(c.plat){const[a,b]=ToitPlat.BORNES[c.plat];if(v>=a&&v<=b||c.plat==='h'&&!v)etat.plat={...etat.plat,[c.plat]:v};else annoncer(`Rien n’a changé : ${c.plat==='h'?`un parapet a de ${a} à ${b} po de haut, ou 0 pour aucun`:`cette charpente a de ${a} à ${b} po de haut`}.`);return}
 if(c.dg){if(!v||v>=Garage.MIN&&v<=Garage.MAX){const{dg,...b}=etat.bat;etat.bat=v?{...b,dg:v}:b}else annoncer(`Rien n’a changé : la dalle du garage est à ${Garage.MAX} po au plus sous le plancher, ou au même niveau.`);return}
 if(c.H){if(v>=48&&v<=288)poser(etat.niv,{H:+(Object.keys(POTEAU).find(h=>Math.abs(POTEAU[h]+4.5-v)<.05)||v)});return}
 if(c.esc){const E=escIci();poserEsc(etat.niv,E.rang,{...E.src,p:partDe(E.c),[c.axe]:{s:c.s,d:v},auto:0});return}
 if((c.baie!=null||c.porte!=null)&&k.pouces)douter(c,v);
 if(c.baie!=null){const o=bati.baies[c.baie],q=mesurer(o,c.champ,v);if(q){if(c.champ==='l'&&!o.hors)glisserBaie(o,q);manuel();poser(etat.niv,{baies:ici().baies.map((b,i)=>i===c.baie?{...sure(b),...q}:b)})}return}
 if(c.porte!=null){reglerPorte(c.cl,c.porte,c.champ,v);return}
 if(c.champ==='o'){if(v>=24&&v<=360)changer(c.cl,q=>q.pt=Poutres.lire({...Poutres.lire(q.pt),o:v}));return}
 changer(c.cl,q=>{if(c.champ==='l'){if(v>=12)q.l=v}else{q.d=v;q.s=c.s}});
}
// Une largeur ou une hauteur d'ouverture se tape en pouces. Un petit nombre rond a pu être pensé en pieds : la valeur saisie reste, et la page demande.
function douter(c,v){if(!['l','h'].includes(c.champ)||v!==Math.round(v)||v<3||v>20)return;const n=etat.niv;
 annoncer(`${v} po de ${c.champ==='l'?'large':'haut'}${v<12?' : trop peu, rien n’a changé':''}. Vouliez-vous dire ${v} pi ?`,`Mettre ${v} pi`,()=>{if(etat.niv!==n||!(c.baie!=null?bati.baies[c.baie]:porteDe(c.cl,c.porte)))return;
  if(c.porte!=null)reglerPorte(c.cl,c.porte,c.champ,v*12);else{const q=mesurer(bati.baies[c.baie],c.champ,v*12);if(q){manuel();poser(n,{baies:ici().baies.map((b,i)=>i===c.baie?{...sure(b),...q}:b)})}}calculer();memoriser()})}
// Une ouverture du contour qui s'élargit garde son bord gauche. Si elle n'y tient plus, elle glisse juste assez, et la page le dit.
function glisserBaie(o,q){
 const L=bati.baies.filter(b=>b.i===o.i).map(b=>b===o?{...b,l:q.l}:{...b}),n=bati.baies.filter(b=>b.i===o.i).indexOf(o);verifierMur(bati.ici,o.i,L,bati.plages[o.i],etat.niv!==SS);if(!L[n].hors)return;
 const s=jambage(q.l,etat.niv!==SS)-3,P=places(o.i,q.l+2*s,o).map(([a,b])=>[a+s,b+s]);if(!P.length)return;q.a=proche(P,Math.round(o.a+(o.l-q.l)/2));annoncer(`${nomBaie(o)} de ${D.pieds(q.l)} : elle ne tenait plus à sa place. Elle est maintenant à ${D.pieds(q.a)} du coin gauche.`)}
// Ce que change une mesure d'ouverture, ou rien si elle n'a pas de sens. Une fenêtre garde sa tête où elle est quand sa hauteur change,
// et sa hauteur quand son appui bouge ; une porte part toujours du plancher.
function mesurer(o,champ,v){
 if(champ==='a')return{a:v};if(champ==='l')return v>=12?{l:v}:null;const h=o.tete-o.bas;
 if(champ==='bas')return v>=3?{bas:v,haut:v+h}:null;if(v<12)return null;if(!o.bas)return{haut:v};if(etat.niv===SS)return{h:v};
 return o.tete-v>=3?{bas:o.tete-v}:{bas:3,haut:3+v}}
// Une ouverture à laquelle on touche n'est plus une proposition de la page.
const sure=({p,...b})=>b;
// Modifie une copie du mur intérieur `k` : l'historique des plans garde l'ancien intact.
function changer(k,f){poser(etat.niv,{cloisons:ici().cloisons.map((q,i)=>{if(i!==k)return q;const n=JSON.parse(JSON.stringify(q));f(n);return n})})}
// Un point du plan, en fraction de sa largeur et de sa hauteur.
const partDe=c=>{const m=D.cadreDe(resolu);return[c[0]/m[0],c[1]/m[1]]};
function touche(t){
 if(/^\d$/.test(t))return chiffre(t);
 if(t==='efface'){k.touche=true;if(k.act==='fr')k.fr=0;else{k[k.act]=k.frais?'':k[k.act].slice(0,-1);k.frais=false}return affiche()}
 if(t==='pipo')return choisir(k.act==='pi'?'po':'pi');
 if(t==='vider'){if(cible.cote!=null){etat.forme.v[cible.cote]=null;const c=cible;cible=null;calculer();memoriser();return clavier(c,true)}k.pi=k.po='';k.fr=0;k.touche=true;return affiche()}
 if(t==='suite'){const j=suivante(),c=cible;if(!k.touche&&cible.cote!=null)passes.add(cible.cote);valider();cible=null;calculer();memoriser();
  return j!=null?clavier({cote:j},true):c.carte?rouvrir(c):fermerClavier()}
}
function fermerClavier(){if(cible){valider();cible=null;calculer();memoriser();geste++}choisie=pose=null;if(avantCarte){loupes.plan=avantCarte;avantCarte=null}delete document.body.dataset.clavier;$('clavier').hidden=$('carte').hidden=true;if(etat.forme&&resolu)cotes();if(revenirA){scrollTo({top:revenirA});revenirA=0}dessiner()}
$('k-touches').onclick=e=>{const b=e.target.closest('button');k.suite=k.pied=null;if(b)touche(b.dataset.k||b.textContent)};
$('k-fractions').onclick=e=>{const b=e.target.closest('button');if(b){k.fr=+b.dataset.f;k.suite=null;k.touche=true;affiche()}};
for(const b of document.querySelectorAll('.case'))b.onclick=()=>choisir(b.dataset.c);
// Le clavier ouvert depuis la carte d'une porte y revient.
const rouvrir=c=>c.baie!=null?carteBaie(c.baie):carte(c.cl,c.porte);
const quitter=()=>{const c=cible;fermerClavier();if(c?.carte)rouvrir(c)};
$('k-fermer').onclick=quitter;
// Au téléphone, la fiche du mur est à des écrans de là : sa lettre y mène, et la cote tapée est gardée.
$('k-lettre').onclick=()=>{fermerClavier();Barre.aller('s-murs')};
$('k-angles').onclick=e=>{const b=e.target.closest('button');if(!b||cible?.cote==null)return;const i=cible.cote,a=D.angles(etat.forme).slice(),t=b.dataset.a?+b.dataset.a:borne(Math.round(angleDe(i))+ +b.dataset.g,1,89);a[i]=D.incliner(a[i],t);if(k.touche&&saisie()>gain(i))etat.forme.v[i]=saisie()-gain(i);etat.forme={...etat.forme,a};const c=cible;cible=null;calculer();memoriser();clavier(c,true)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&ruban){sortirRuban(false);return}if(e.key==='Escape'&&etire?.bouge){muet=performance.now();laisserEtirer();return}if(e.key==='Escape'&&(!$('carte').hidden||pose)){fermerClavier();statut();return}if($('clavier').hidden||e.ctrlKey||e.metaKey)return;
 // Échap ferme sans rien garder de ce qui vient d'être tapé. Dans un champ de texte, les chiffres vont au champ.
 if(e.key==='Escape'){k.touche=false;quitter();return}if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='range')return;
 if(ecrire_(e.key)){e.preventDefault();affiche();return}const t=/^\d$/.test(e.key)?e.key:{Backspace:'efface',Enter:'suite',Tab:'pipo',Delete:'vider'}[e.key];if(t){e.preventDefault();touche(t)}});
// Au clavier de l'ordinateur, une cote s'écrit comme sur un plan : 12'6, 12-6 1/2, 12 pi 6 ou 12,5. `k.suite` garde ce qui vient après l'espace,
// la barre ou la virgule : une fraction de pouce, ou les décimales de l'unité choisie. Une mesure en pouces accepte aussi les pieds, 3'6 pour 42 po :
// `k.pied` garde alors les pouces de ces pieds, et `k.reste` les chiffres qui suivent.
function ecrire_(t){
 const po=k.act!=='pi',mettre=(v,fr)=>{if(v!=null)k.po=String(v);k.fr=fr;k.touche=true};if(t.length>1&&t!=='Backspace')return false;
 if(t==='Backspace'){if(k.suite!=null){if(k.suite[0]==='.'&&!po)k.po='';k.suite=null;k.fr=0;k.touche=true;return true}
  if(k.pied!=null){if(k.reste){k.reste=k.reste.slice(0,-1);mettre(k.pied+ +k.reste,k.fr)}else{mettre(k.pied/12,k.fr);k.pied=null}return true}return false}
 if(/^['’′\-\sp]$/i.test(t)){
  if(k.pouces){if(/^['’′-]$/.test(t)&&k.pied==null&&k.suite==null&&!k.frais&&+k.po>0){k.pied=+k.po*12;k.reste='';mettre(k.pied,0)}else if(t===' '&&!k.frais&&k.po!=='')k.suite=''}
  else if(!po){k.act='po';k.frais=true;k.suite=null}else if(!k.frais&&k.po!==''&&/^[\s-]$/.test(t))k.suite='';return true}
 if(/^["″”io]$/i.test(t))return true;
 if(t==='/'){if(k.suite==null&&po&&!k.frais&&+k.po>0&&k.pied==null){k.suite=k.po+'/';k.po='';mettre(null,0)}else if(k.suite&&/^\d+$/.test(k.suite))k.suite+='/';return true}
 if(t==='.'||t===','){if(!k.frais&&k.suite==null)k.suite='.';return true}
 if(!/^\d$/.test(t))return false;
 if(k.suite!=null){k.suite+=t;const f=/^(\d{1,2})\/(2|4|8|16)$/.exec(k.suite);
  if(f){if(+f[1]<+f[2])mettre(null,f[1]*16/f[2])}else if(k.suite[0]==='.'){const v=Math.min(po?15:191,Math.round(('0'+k.suite)*(po?16:192)));po?mettre(null,v):mettre(v>>4,v&15)}return true}
 if(k.pied!=null){if(k.reste.length<2){k.reste+=t;mettre(k.pied+ +k.reste,k.fr)}return true}
 return false}

// ── Le même mur, d'un niveau à l'autre ──
// Parmi les murs du rez-de-chaussée réunis sous la lettre `l`, celui qui a bougé par rapport au niveau du dessous, sinon `l` lui-même.
const ecart=(k,i)=>{const v=reculs(k)[i]-reculs(appuiDe(k))[i];return Math.abs(v)<.01?0:v},deplace=(k,l)=>{const g=groupe(k,l);return ecart(k,l)?l:g.find(i=>ecart(k,i))??l};
function ditRecul(k,l,court){const i=deplace(k,l),v=ecart(k,i),s=etat.niveaux[k].rec?.[i],de=i===l?'':` du mur ${D.lettre(i)}`,sur=s?.s!=null&&s.s!==i?court?`, sur ${D.lettre(s.s)}`:`, sur la ligne du mur ${D.lettre(s.s)}`:'';
 return!v?'aligné':v>0?`en retrait de ${D.pieds(v)}${de}${sur}`:`dépasse${de?` le mur ${D.lettre(i)}`:''} de ${D.pieds(-v)}${sur}`}
// Les ouvertures d'un niveau, quand sa forme passe de `A` à `B` : chacune garde sa place, sur le mur qui passe encore là.
// `vers(i,c)` donne la nouvelle lettre du mur `i` au point `c` ; `d`, le déplacement du plan.
const reporter=(L,A,B,vers=i=>i,d=[0,0])=>L.flatMap(q=>{const cote=(f,j)=>{const p=f.pts[j],e=f.pts[(j+1)%f.pts.length];return{p,l:f.L[j],u:[(e[0]-p[0])/f.L[j],(e[1]-p[1])/f.L[j]]}},j=A.cote.indexOf(q.m);if(j<0)return[];
 const a=cote(A,j),s=(A.direct?q.a:a.l-q.a-q.l)+q.l/2,c=[a.p[0]+a.u[0]*s,a.p[1]+a.u[1]*s];let i=q.m,m=-1;A.part.forEach((t,o)=>{if(t?.m===q.m&&t.dec<=s+.01&&t.dec>m){m=t.dec;i=o}});
 const t=B.part[vers(i,c)];if(!t)return[];const b=cote(B,B.cote.indexOf(t.m)),z=(c[0]+d[0]-b.p[0])*b.u[0]+(c[1]+d[1]-b.p[1])*b.u[1]-q.l/2;return z+q.l/2<0||z+q.l/2>b.l?[]:[{...q,m:t.m,a:B.direct?z:b.l-z-q.l}]});
// Recule le mur `l` d'un niveau de `v` pouces par rapport au niveau du dessous, ou l'aligne sur un autre ({s: lettre}). Zéro le ramène au-dessus
// de celui du dessous. Les niveaux plus hauts suivent, et les ouvertures restent où elles sont.
function reculer(k,l,v){
 const n=resolu.pts.length,i=deplace(k,l),r=reculs(k),a=reculs(appuiDe(k)),rec=Array.from({length:n},(_,j)=>etat.niveaux[k].rec?.[j]||0),suite=k===SS?[SS]:ordre().filter(j=>j>=k&&j!==SS);
 if(!v)for(const j of groupe(k,l))rec[j]=0;
 else{const d=(typeof v==='object'?D.alignements(resolu,i,true).find(o=>o.i===v.s)?.d??r[i]:v+a[i])-r[i];for(const j of groupe(k,l))rec[j]=r[j]-a[j]+d;if(typeof v==='object')rec[i]=v}
 pignonsUsage();poser(k,{rec:rec.some(v=>v)?rec:null});let perdues=0;
 for(const j of suite){const L=etat.niveaux[j].baies,A=bati?.niv[j]?.r,B=formeDe(j,reculs(j));if(!L||!A||B.erreurs.length)continue;const N=reporter(L,A,B);perdues+=L.length-N.length;poser(j,{baies:N})}
 let tombes=0;
 for(const j of suite){const L=etat.niveaux[j].terrasses,A=bati?.niv[j]?.r,B=formeDe(j,reculs(j));if(!L||!A||B.erreurs.length)continue;const N=reporter(L,A,B);tombes+=L.length-N.length;poser(j,{terrasses:N.length?N:undefined})}
 let chutes=0;
 for(const j of suite){const L=etat.niveaux[j].lucarnes,A=bati?.niv[j]?.r,B=formeDe(j,reculs(j));if(!L||!A||B.erreurs.length)continue;const N=reporter(L,A,B);chutes+=L.length-N.length;poser(j,{lucarnes:N.length?N:undefined})}
 if(!resolu.erreurs.length){calculer();replacerEsc()}
 const n_=perdues+tombes+chutes,s=n_>1?'s':'',quoi=liste([[perdues,'une ouverture','ouvertures'],[chutes,'une lucarne','lucarnes'],[tombes,'un balcon','balcons']].filter(([n])=>n).map(([n,un,des])=>n>1?`${n} ${des}`:un)).replace(/^./,c=>c.toUpperCase());
 if(n_)annoncer(`${quoi} ${s?'étaient':'était'} sur un mur qui n’existe plus à ce niveau : ${tombes?'il':'elle'}${s} ${s?'sont':'est'} retiré${tombes?'':'e'}${s}. « Annuler » ${s?'les':tombes?'le':'la'} ramène.`)}
// Les boutons du clavier : en retrait ou qui dépasse, aligné, ou sur la ligne d'un autre mur du rez-de-chaussée.
function choixRecul(l){const k_=etat.niv,i=deplace(k_,l),a=reculs(appuiDe(k_))[i],L=D.alignements(resolu,i).filter(o=>k_===SS?o.d>.05:Math.abs(o.d-a)>.05),vus=new Set(),C=L.filter(o=>{const c=Math.round(o.d*16);return!vus.has(c)&&vus.add(c)}).slice(0,3),s=etat.niveaux[k_].rec?.[i];
 $('k-recul').innerHTML=`<div class="choix" role="group" aria-label="De quel côté"><button data-s="0">Aligné</button><button data-s="1">En retrait</button>${k_===SS?'':'<button data-s="-1">Dépasse</button>'}</div>`+C.map(o=>`<button class="bouton" data-l="${o.i}" aria-pressed="${s?.s===o.i}">Sur ${D.lettre(o.i)}</button>`).join('')}
$('k-recul').onclick=e=>{const b=e.target.closest('button');if(!b||cible?.recul==null)return;const c=cible,k_=etat.niv;
 if(b.dataset.s>0||b.dataset.s<0){k.sens=+b.dataset.s;if(saisie()>0)k.touche=true;k.act='pi';k.frais=true;return affiche()}
 cible=null;reculer(k_,c.recul,b.dataset.l!=null?{s:+b.dataset.l}:0);calculer();memoriser();const p=formes[k_].part[c.recul];if(p)clavier({recul:p.m},true);else fermerClavier()};

// ── Fiche d'un mur ──
// Les pignons retenus à un niveau, lettre par lettre.
const pignonsDe=k=>{const N=bati.niv[k];return resolu.L.map((_,l)=>{const p=N.r.part[l],v=p?N.pignons[N.rang[p.m]]:0;return v===2?0:v})};
// Des pignons restés ceux d'usage se proposent de nouveau quand la forme d'un niveau change ; ceux qu'on a choisis restent.
function pignonsUsage(){if(bati&&!fautes.length)for(const k of bati.ordre){const N=bati.niv[k];if(N.pignons.some((g,i)=>g!==N.usage[i]))continue;if(k===bati.der)etat.pig=null;else if(etat.niveaux[k].pig)poser(k,{pig:null})}}
// Les ouvertures d'un mur existant, ou absent de ce niveau, sont mises de côté : elles passent à la fin de la liste, pour que chacune des autres ait
// dans le plan le même rang que dans `bati.baies`.
function aligner(){const N=bati.ici,L=ici().baies,la=b=>N.rang[b.m]!=null&&!N.existants[b.m];if(L.some((b,i)=>la(b)&&i&&!la(L[i-1])))poser(etat.niv,{baies:[...L.filter(la),...L.filter(b=>!la(b))]})}
function manuel(){if(!ici().baies)garder(etat.niv,1);aligner();if(!etat.pig&&!bati.plat)etat.pig=pignonsDe(bati.der)}
const NOMS={1:'Lisse basse',2:'Poteau',3:'Poteau de huisserie',4:'Petit poteau',5:'Linteau',6:'Appui de fenêtre',7:'Sablière',16:'Blocage',28:'Linteau composite'},TEINTES={1:'#c9964f',2:'#e2b878',3:'#c4883f',4:'#ecd0a0',5:'#a66d35',6:'#c9964f',7:'#c9964f',16:'#b98a4e',22:'#b9bfc4',28:'#8a5a2a'};
let vueElev=null;
function fiche(){
 if(!bati)return;remplirCarte();const k=etat.niv,M=bati.tous[etat.mur],l=etat.mur,n=bati.n,z=M.z,beton=k===SS&&!z;
 $('m-titre').textContent=(z?`${z.poutre?'Poutre':'Mur intérieur'} ${M.nom}`:beton?`Mur de béton ${M.nom}`:`Mur ${M.nom}`)+`, ${D.pieds(Math.max(0,M.L))}`;$('m-niveau').textContent=NIVEAU[k];$('m-niveau').hidden=!plusieurs();Barre.mur(M.nom,!!z,z?.poutre?'de la poutre':'du mur');ficheProposees(M);
 $('lettres').innerHTML=bati.tous.map((t,j)=>t.absent?'':`<button data-i="${j}"${t.z?' class="interieur"':''} aria-pressed="${j===l&&!terElue()&&!lucElue()}" aria-label="Mur ${t.nom}">${t.nom}</button>`).join('')+bati.ici.T.map(T=>`<button data-ter="${T.j}" class="terrasse" aria-pressed="${T===terElue()}" aria-label="${T.nom} ${T.no}">${T.no}</button>`).join('')+bati.ici.Lu.map(T=>`<button data-luc="${T.j}" class="lucarne" aria-pressed="${T===lucElue()}" aria-label="Lucarne ${T.no}">${T.no}</button>`).join('');{const t=ficheTer();if(ficheLuc()||t)return}
 const i=M.i,s=$('elev'),plage=bati.plages[i];$('ajouts').querySelectorAll('button').forEach(b=>{b.hidden=!!SORTES[b.dataset.t]!==!!z||b.dataset.t==='garage'&&(k===1||k===2)||b.dataset.t==='terrasse'&&k===SS||b.dataset.t==='lucarne'&&(i==null||!versantDe(k,i));if(b.dataset.t==='terrasse')b.textContent=k?'+ Balcon':'+ Terrasse'});$('m-coupe').hidden=beton||!!M.existant||!!z?.poutre;$('m-ouvertures').hidden=!!M.existant||!!z?.poutre;
 const pos=!z&&!M.existant&&!!bati.ici.possibles[i];{const v=i==null?0:bati.ici.pignons[i],h=!z&&!M.existant&&k===bati.der&&!bati.plat&&!fautes.length&&hautsDe().some(g=>g.L.includes(l)),t=!z&&!M.existant&&bati.ici.seul;$('m-toit').hidden=!(pos||h||t);
  for(const b of $('pignon').children){const x_=+b.dataset.x;b.setAttribute('aria-pressed',x_===v);b.hidden=x_===1?!pos&&v!==1:x_===3?!h&&v!==3:false}
  const dit=t?v===3?'Un seul versant, qui monte vers ce mur.':v?'Rive d’un toit d’un seul versant : ce mur est en angle.':'Le bas d’un toit d’un seul versant.':'';$('n-pignon').hidden=!dit||$('m-toit').hidden;$('n-pignon').textContent=insecable(dit)}
 $('m-recul').hidden=!!z||!propre_(k);if(!z&&propre_(k)){$('t-recul').textContent=`par rapport au ${NIVEAU[appuiDe(k)]}`;$('v-recul').textContent=ditRecul(k,l).replace(/^./,c=>c.toUpperCase())}
 {const h=i!=null&&!beton&&!M.existant&&!z?.poutre&&angles_();$('m-haut').hidden=!h;if(h)ficheHaut(M)}
 const sans=!z&&k&&!M.existant&&!fautes.length?appuisDe(k).find(a=>a.m===l):null,vide=sans?.vide>18;$('m-appui').textContent=insecable(sans?.exi>18&&!vide?`Ce mur porterait sur le mur existant du ${NIVEAU[dessous(k)]}, avec le bout du plancher et le toit : appui neuf à prévoir, ou mur existant à faire vérifier par un ingénieur.`:vide?`Rien ne porte ce mur sur ${D.pieds(Math.round(sans.vide/6)*6)} : il faut dessous une poutre ou un mur porteur.`:sans?`Ce mur dépasse le ${NIVEAU[dessous(k)]} : le porte-à-faux est à faire calculer.`:'');$('m-appuyer').hidden=!vide;
 ficheSections(M,k);$('m-existe').hidden=!!z;if(!z)for(const b of $('existant').children)b.setAttribute('aria-pressed',+b.dataset.x===(M.existant?1:0));
 const forme=!z&&!k&&!fautes.length;$('m-cloison').hidden=!z;$('m-forme').hidden=!forme;if(forme)for(const b of $('formes').children)b.hidden=!remanie(b.dataset.f,l);
 if(z){const c=z.src;for(const b of $('cl-role').children)b.setAttribute('aria-pressed',+b.dataset.x===(z.poutre?2:z.porteur?1:0));$('cl-poteaux').hidden=z.poutre;$('cl-isole').hidden=z.poutre||!etat.bat.chauffe||k===SS;$('n-iso').hidden=$('cl-isole').hidden||!c.iso;for(const b of $('cl-iso').children)b.setAttribute('aria-pressed',+b.dataset.x===(c.iso?1:0));$('m-poutre').hidden=!z.poutre;$('cl-retirer').textContent=z.poutre?'Retirer cette poutre':'Retirer ce mur';if(z.poutre)fichePoutre(z);for(const b of $('cl-prof').children)b.setAttribute('aria-pressed',+b.dataset.x===z.e);
  const lib=z.dist.filter(o=>o.nom&&z.ok),court=!(z.colle[0]&&z.colle[1]);$('cl-cotes').innerHTML=lib.map(o=>`<button data-s="${o.s}"><small>libre jusqu’à ${o.nom}${c.d!=null&&c.s===o.s?', saisie':''}</small>${D.pieds(o.v)}</button>`).join('')+(court&&z.ok?`<button data-champ="l"><small>longueur${c.l!=null?', saisie':''}</small>${D.pieds(z.L)}</button>`:'');
  $('cl-alerte').textContent=z.trop?`${PLEIN()} : celui-ci n’est ni construit ni compté.`:!z.ok?'Ce mur ne tient plus dans le contour : il n’est ni construit ni compté.':z.conflit?`Un bout arrive dans une ouverture du mur ${z.conflit} : déplacez l’un ou l’autre.`:''}
 s.replaceChildren();s.toggleAttribute('hidden',i==null);$('coupe').innerHTML='';$('baies').innerHTML='';$('z-elev').hidden=!!M.existant;if(i==null){$('m-note').textContent='';return}
 if(M.existant){const n=(ici().baies||[]).filter(b=>b.m===etat.mur).length;s.toggleAttribute('hidden',true);$('m-note').textContent='Mur existant : rien à bâtir ni à commander. Ce qui s’y appuie (lambourde du plancher, ancrages, solin du toit) et le passage à y percer restent à confirmer.'+(n?` ${n>1?`Ses ${n} ouvertures sont mises`:'Son ouverture est mise'} de côté.`:'');return}
 const p=elevation(i);
 // Élévation, du fond vers la face.
 const w=Math.max(300,s.clientWidth||350),L=bati.L[i],pied=Math.min(0,...p.map(q=>q[3])),haut=Math.max(...p.map(q=>Math.max(q[4],q[8])),beton?80:97),e=Math.min((w-20)/(L+12),240/(haut-pied)),X=q=>(w-L*e)/2+q*e,h=(haut-pied)*e+54,Y=z=>14+(haut-z)*e;vueElev={e,X,i};
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('aria-label',`Élévation du mur ${M.nom}`);
 for(const q of[...p].sort((a,b)=>b[5]-a[5])){const f={fill:TEINTES[q[0]]||'#ddd',stroke:q[0]===22?'none':'#5a3d17','stroke-width':Math.min(.7,e*.5)};
  s.append(q[3]===q[7]&&q[4]===q[8]?el('rect',{x:X(q[1]),y:Y(q[4]),width:Math.max(.8,(q[2]-q[1])*e),height:(q[4]-q[3])*e,...f}):el('path',{d:chemin([[X(q[1]),Y(q[3])],[X(q[2]),Y(q[7])],[X(q[2]),Y(q[8])],[X(q[1]),Y(q[4])]],true),...f}))}
 const liste_=(z?bati.portes:bati.baies).map((b,j)=>({...b,q:j})).filter(b=>b.i===i).sort((a,b)=>a.a-b.a);
 for(const b of liste_){const g=el('g',{'data-b':b.q,style:'cursor:ew-resize;touch-action:pan-y'});g.append(el('rect',{x:X(b.a),y:Y(b.tete-b.creux),width:b.l*e,height:Math.max(0,b.tete-b.bas)*e,fill:b.hors?'#d0261c40':'#1d4c9c26',stroke:b.hors?'#d0261c':'var(--bleu)','stroke-width':1.5}));
  if(b.l*e>34)g.append(el('text',{x:X(b.a+b.l/2),y:Y((b.tete+b.bas)/2-b.creux)+5,'text-anchor':'middle'},D.pouces(b.l).replace(' po','')));s.append(g)}
 // Le plancher de la maison, là où le mur descend plus bas.
 const bas_=bati.ici.bas?.[i]||[];for(const q of bas_)s.append(el('path',{class:'ligne-plancher',d:`M${X(q.a)} ${Y(0)}H${X(q.b)}`}));
 // Les joints, et le nom de chaque section au-dessus d'elle.
 sectionsDe(M,k)?.sections.forEach((q,j,S)=>{if(S.length<2)return;if(j)s.append(el('line',{class:'joint',x1:X(q.de),y1:1,x2:X(q.de),y2:Y(pied)+7}));s.append(el('text',{class:'section',x:X((q.de+q.a)/2),y:11,'text-anchor':'middle'},q.nom))});
 const y=(haut-pied)*e+30;s.append(el('path',{d:`M${X(0)} ${y-5}v10M${X(L)} ${y-5}v10M${X(0)} ${y}H${X(L)}`,stroke:'var(--encre)','stroke-width':1.3,fill:'none'}),el('text',{x:X(L/2),y:y+18,'text-anchor':'middle'},D.plan(L)));
 $('m-note').textContent=(fautes.length?'Dernière forme valide. ':'')+(z?.poutre?`${vueDe(M)}.`:`${vueDe(M)}, ouvertures brutes. Faites glisser une ouverture pour la déplacer.`)+(z?.porteur&&sorteDe(k)&&!soutenu(z,k)?' Sous le plancher, un mur porteur demande son propre appui : il n’est pas compté.':'')+ditBas(M,bas_);
 $('baies').innerHTML=liste_.map(b=>`<div class="baie${z?' reglable':''}"><b>${nomBaie(b)}${b.p&&!b.hors?'<small class="confirmer"> proposée</small>':''}</b>${z?`<button data-o="${b.q}">Régler</button>`:''}<button data-x="${b.q}" aria-label="Retirer cette ouverture">×</button><div${b.bas>0&&!beton?'':' class="trois"'}><button data-l="${b.q}"><small>largeur brute</small>${D.pouces(b.l)}</button><button data-h="${b.q}"><small>hauteur brute</small>${D.pouces(b.tete-b.bas)}</button>${b.bas>0&&!beton?`<button data-s="${b.q}"><small>appui, ${b.creux?'de la dalle':'du plancher'}</small>${D.pouces(b.bas)}</button>`:''}<button data-p="${b.q}"><small>${z?'du bout '+boutGauche(z):'du coin gauche'}</small>${D.pieds(b.a)}</button></div>${avisBaie(b,k,z)}</div>`).join('')||'<p class="note" style="padding:8px 0">Aucune ouverture dans ce mur.</p>';
 $('coupe').innerHTML=coupe(p,M).map(o=>`<tr><th scope="row">${o.nom}</th><td>${o.n}</td><td>${o.long}</td></tr>`).join('');
}
// Ce qu'un mur a dans un garage plus bas, en une phrase.
const ditBas=(M,P)=>{if(!P?.length)return'';const d=D.pouces(P[0].d),tout=P.length<2&&P[0].b-P[0].a>M.L-1;return insecable(tout?` Au garage : ce mur descend de ${d}, jusqu’à la dalle.`:` ${P.map(q=>`De ${D.pieds(Math.round(q.a*16)/16)} à ${D.pieds(Math.round(q.b*16)/16)}`).join(', et ')}, il descend de ${d} dans le garage, jusqu’à la dalle.`)};
// La poutre choisie : son bois, ses colonnes, et où elles tombent.
function fichePoutre(z){
 const p=z.pt,B=Poutres.BOIS[p.m],remplir=(id,l)=>{$(id).innerHTML=l.map(([v,t])=>`<button data-x="${v}">${t}</button>`).join('')};
 remplir('po-h',B.h.map(([h,t])=>[h,t]));remplir('po-n',B.plis.map(n=>[n,n]));for(const c of['m','h','n','c'])for(const b of $('po-'+c).children)b.setAttribute('aria-pressed',+b.dataset.x===p[c]);
 $('po-o').lastElementChild.textContent=D.pieds(p.o);const C=z.colonnes||[],beton=etat.niv===SS,
  // Les bouts pris dans un mur, d'après le module : lui seul sait si une ouverture ou un coin les en empêche.
  pris=[z.va?.[0]<-.5,z.va?.[1]>z.L+.5],murs=z.touche.filter((t,i)=>t&&pris[i]).map(t=>t.nom),places=C.map(c=>D.pieds(Math.round(c.s*16)/16)),deux=murs.length>1,E={corps:bati.ici.departs.flatMap(E=>E.corps)};
 $('po-alerte').textContent=E?.corps.some(b=>D.touche(b,z.coins))?'Elle passe dans l’escalier : arrêtez-la de chaque côté, sur ses colonnes, ou déplacez l’escalier.':'';
 $('po-note').textContent=insecable(`Poutre de ${Poutres.dire(p)}. ${C.length?`${C.length>1?`${C.length} colonnes`:'Une colonne'}, ${z.fut}, à ${liste(places)} du bout ${boutGauche(z)}, à l’axe.`:'Aucune colonne : elle va d’un appui à l’autre.'}${murs.length?` ${deux?'Ses bouts entrent':'Un bout entre'} dans ${deux?`les murs ${liste(murs)}`:`le mur ${murs[0]}`}, ${beton?'dans une niche du béton':'sur des poteaux composés'}.`:''}${etat.niv===bati.der&&bati.ici.seul?' Elle reste à la hauteur du plafond et n’appuie pas les chevrons : pour les porter, choisissez « Porteur », et le mur monte jusqu’à eux.':''}`)}
for(const c of['m','h','n','c'])$('po-'+c).onclick=e=>{const b=e.target.closest('button');if(!b)return;changer(etat.mur-bati.n,q=>{const p=Poutres.lire(q.pt),v=+b.dataset.x;q.pt=Poutres.lire(c==='m'?{m:v,c:p.c,o:p.o}:{...p,[c]:v})});calculer();memoriser()};
$('po-o').onclick=()=>clavier({cl:etat.mur-bati.n,champ:'o'});
// Le dessus du mur choisi : droit, en angle ou en pointe, ses hauteurs, et ce qui le sépare du toit ou du plancher.
const actuel=(M=bati.tous[etat.mur])=>bati.ici.refus[M.i]||bati.ici.profils[M.i]||Hauteurs.droit(hautMur(etat.niv)),voulu_=M=>M.z?M.z.src.haut:ici().hauts?.[etat.mur];
// Un mur de pignon sous une mansarde : le module ne le monte pas jusqu'au toit, et seule la hauteur du niveau convient à la ferme posée dessus.
const sousMansarde=M=>!M.z&&etat.niv===bati.der&&Pentes.estMansarde(bati.pentes)&&!bati.pentes.cotes.includes(M.i);
function ficheHaut(M){
 const k=etat.niv,N=bati.ici,L=M.L,p=actuel(M),h=voulu_(M),t=N.sousToit[M.i],niv=Hauteurs.droit(hautMur(k)),forme=p.s?2:Hauteurs.plat(p)?0:1,auto=!h&&!Hauteurs.pareils(p,niv,L),brise=sousMansarde(M);
 for(const b of $('dessus').children)b.setAttribute('aria-pressed',+b.dataset.x===forme);
 $('h-cotes').innerHTML=(forme===2?[['g','à gauche'],['c','au sommet'],['d','à droite'],['s','du bout gauche au sommet']]:forme?[['g','à gauche'],['d','à droite']]:[['g',h?'hauteur':auto?'hauteur, celle du toit':'hauteur, celle du niveau']]).map(([c,t])=>`<button data-h="${c}"><small>${t}</small>${D.pieds(Math.round(p[c]*16)/16)}</button>`).join('');
 const P=Hauteurs.pentes(p,L).map(Math.abs),un=P.length<2||Math.abs(P[0]-P[1])<.02;
 $('h-note').textContent=insecable((h?.t&&!brise||auto?'Ce mur suit le toit. ':'')+`Hauteurs prises du plancher${N.bas?.[M.i]?' de la maison':''} au dessus de la sablière.`+(forme?` Pente de ${liste((un?P.slice(0,1):P).map(v=>nf(v,v%1>.02&&v%1<.98?2:0)+'/12'))} : ${liste((un?P.slice(0,1):P).map(v=>D.pouces(Math.round(v/12*etat.E*16)/16)))} de plus d’un poteau au suivant.`:''));
 $('h-toit').hidden=!t||h?.t||auto||Hauteurs.pareils(t,niv,L)&&!h||Hauteurs.pareils(t,p,L);$('h-suivre').hidden=$('h-toit').hidden;if(!$('h-toit').hidden)$('h-suivre').textContent=insecable(`« Suivre le toit » amène le dessus du mur jusqu’au dessous ${M.z&&bati.plafond.forme&&k===bati.der?'du plafond en pente':'du toit, à la même pente'} : ${D.pieds(Math.round(Math.max(t.g,t.d,t.s?t.c:0)*16)/16)} au plus haut.`);if(brise){$('h-suivre').hidden=false;$('h-suivre').textContent=insecable('Sous une mansarde, ce mur s’arrête à la hauteur du niveau : la ferme de pignon, posée dessus, ferme le reste.')}$('h-niveau').hidden=!h;$('h-alerte').textContent=insecable(avisHaut(N,M))}
// Un mur à hauteur propre s'arrête plus bas que ce qui passe au-dessus, ou le dépasse.
function avisHaut(N,M){
 if(N.refus[M.i])return`Ce mur ne se bâtit pas ainsi : ${Hauteurs.dire(N.refus[M.i],v=>D.pieds(Math.round(v*16)/16))}, il ne reste plus 3 po de poteau au plus bas. Il est compté à la hauteur du niveau.`;
 const p=N.saisis[M.i],t=N.sousToit[M.i],k=N.k;if(p&&sousMansarde(M)&&!Hauteurs.pareils(p,Hauteurs.droit(hautMur(k)),M.L))return'Sous une mansarde, la ferme de pignon pose à la hauteur du niveau : reprenez cette hauteur pour ce mur.';if(!p||!t)return'';const[sous,sur]=Hauteurs.ecart(p,t,M.L),[ux,uy,x0,y0]=axe(M.i,N),e=M.z?M.z.e/2:12,c=[x0+ux*M.L/2-uy*e,y0+uy*M.L/2+ux*e],etage=etagesSur(k,c)>0,quoi=etage?`le plancher du ${NIVEAU[dessus(k)]}`:'la charpente du toit',v=x=>D.pieds(Math.round(x*16)/16);
 return sur>.5?`Ce mur monte ${v(sur)} plus haut que ${quoi}. Il est bâti et compté comme saisi ; ${etage?'le plancher':'le toit'} est à revoir à cet endroit.`:sous>.5&&(!M.z||M.z.porteur)?`Il reste ${v(sous)} entre ce mur et ${quoi} : rien ne ${etage?'le':'la'} porte ici.`:''}
// Change la hauteur du mur choisi : `f` reçoit ce qu'elle est et rend ce que le plan enregistre, ou rien pour celle du niveau.
function hausser(f){
 const M=bati.tous[etat.mur],k=etat.niv,h=Hauteurs.lire(f(actuel(M),M));if(M.i==null)return;
 if(M.z)changer(M.z.k,q=>{if(h)q.haut=h;else delete q.haut});else{const l=Array.from({length:resolu.L.length},(_,i)=>etat.niveaux[k].hauts?.[i]??null);l[etat.mur]=h;poser(k,{hauts:l.some(Boolean)?l:null})}}
const regler_=f=>{if(cible)fermerClavier();hausser(f);calculer();memoriser()};
// Sous un seul versant, un mur porteur du dernier niveau monte de lui-même jusqu'aux chevrons, à moins d'une hauteur saisie. `a` marque que la page l'a fait :
// il redescend s'il cesse de porter, ou si le toit change. Rend 1 s'il monte, -1 s'il redescend.
function suivreToit(q,seul){const porte=seul&&q.p===1;if(porte&&!q.haut){q.haut={t:1,a:1};return 1}if(!porte&&q.haut?.a){delete q.haut;return-1}return 0}
// En angle ou en pointe : d'abord comme le toit, s'il va ainsi sur ce mur ; sinon une pente d'usage, à corriger.
$('dessus').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset.x;regler_((p,M)=>{const t=bati.ici.sousToit[M.i],L=M.L,r=q=>Math.round(q),n=hautMur(etat.niv);
 if(!v)return Hauteurs.plat(p)&&voulu_(M)?{g:p.g}:null;if(t&&(v===2?t.s>0:!t.s&&!Hauteurs.plat(t)))return{t:1};
 return v===1?{g:n,d:Math.min(r(n+L*.25),Math.max(192,n+24))}:{g:n,d:n,s:r(L/2),c:Math.min(r(n+L/2*etat.S/12),Math.max(240,n+24))}})};
$('h-cotes').onclick=e=>{const b=e.target.closest('button');if(b)clavier({haut:b.dataset.h,mur:etat.mur})};
$('h-toit').onclick=()=>regler_(()=>({t:1}));$('h-niveau').onclick=()=>regler_(()=>null);
// Ce qu'il faut dire d'une ouverture : elle ne tient pas, son linteau manque de place, ou il reste à calculer.
function avisBaie(b,k,z){const r=[],v=voulue(k,z,b),beton=enBeton(k,z);if(b.hors)r.push(b.hors);
 const plein=v>b.tete+.01&&(b.haut||b.t!=='garage'||z);
 if(plein)r.push(`Il n’y a pas la place de monter à ${D.pouces(v)} : ${beton?'le béton finit':'le dessous du linteau s’arrête'} à ${D.pouces(b.tete)} ${b.creux?'de la dalle':'du plancher'}.${!z&&!beton&&etat.niveaux[k].H===8?' Un mur de 9 pi en donnerait davantage.':''}`);
 if(!b.hors&&b.toit>=b.bas-6)r.push(`Le toit bas monte à ${D.pieds(Math.ceil(b.toit))} du plancher devant cette ouverture : relevez-en l’appui, ou déplacez-la.`);
 if(!b.hors&&!beton&&(!z||z.porteur)){const{max,n,toit,g}=linteauDe(k,z,b),sous=z?(n?`sous ${['','un plancher','deux planchers','trois planchers'][n]}`:'sous le plafond')+(toit?' et le toit':''):g?`sous ${n>1?ditEtages(n-1)+', ':''}le grenier et le toit`:n?`sous ${n>1?`${n} étages`:'un étage'} et le toit`:'sous le toit';
  if(b.l>96)r.push('Plus de 8 pi de large : la section du linteau et ses poteaux d’appui sont à faire calculer.');
  else if(!max)r.push('Linteau hors des tableaux du Code, à cause de la portée des solives, de celle des fermes ou de la neige : section à faire calculer.');
  else if(b.l>max+.01)r.push(`Deux 2 × 10 franchissent ${D.pieds(Math.floor(max))} au plus ici, ${sous} (tableau 9.23.12.3.-C du Code) : section du linteau à confirmer.`)}
 if(!b.hors&&beton&&!b.bas)r.push('Au sous-sol, une porte demande un terrain plus bas ou une cage extérieure : son escalier, son muret, son drain et le linteau de béton sont à confirmer.');
 // Une porte de garage se pose dans 1 1/2 po de plus que sa hauteur, comme dans 3 po de plus que sa largeur.
 const court=!b.hors&&!plein&&!beton&&b.t==='garage'&&b.tete-b.bas<85.49?`<span class="confirmer">${insecable(`Une porte de garage de 7 pi demande 85 1/2 po de hauteur brute ; celle-ci en a ${D.pouces(b.tete-b.bas)}. ${placeTete(k,z,b)-b.bas>85.49?'Le mur a la place : réglez sa hauteur à 85 1/2 po, ou selon':`Un muret de béton sous le mur${etat.niveaux[k].H===8?' ou un mur de 9 pi':''} donnerait la place : à confirmer avec`} le fabricant de la porte.`)}</span>`:'';
 return r.map(t=>`<span class="faux">${insecable(t)}</span>`).join('')+court}
// ── Selon le Code ── Les règles sont dans normes.js ; ici, ce qu'elles donnent pour ce plan.
const polyDe=(k,N=bati.niv[k])=>{const c=N.c;return c.noms.map((_,i)=>[c.pts[i*2],c.pts[i*2+1]])};
// Combien d'étages se trouvent au-dessus d'un point du niveau `k`.
const etagesSur=(k,p)=>{let n=0;for(let j=dessus(k);j!=null&&D.dansPoly(polyDe(j),p);j=dessus(j))n++;return n};
// Le grenier aménagé compte comme un étage de plus : pour le bâtiment, et pour les murs du contour, de direction `u`, qui portent ses fermes.
const etagesEnTout=()=>etat.bat.n+(bati.grenier.fait?1:0),grenierSur=(p,u)=>Grenier.porte(bati.grenier,p,u),
 // Ce qui se trouve au-dessus d'un mur, en mots : `n` planchers, dont celui du grenier si `g`.
 ditEtages=(n,g)=>{const t=['','un étage','deux étages','trois étages'][Math.max(0,Math.min(3,n-(g?1:0)))];return g?(t?t+' et ':'')+'le grenier':t},
 // Le mur du contour le plus chargé d'un niveau : combien de planchers il porte, et si celui du grenier en est.
 murCharge=k=>{const N=bati.niv[k],P=polyDe(k);let r={n:0,g:false};P.forEach((p,i)=>{if(N.existants[N.c.noms[i]])return;const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],c=[(p[0]+q[0])/2-u[1]*12,(p[1]+q[1])/2+u[0]*12],g=grenierSur(c,u),n=etagesSur(k,c)+(g?1:0);if(n>r.n)r={n,g}});return r};
// La plus longue portée libre des poutrelles d'un niveau, d'un appui à l'autre : la même pour tous ses linteaux, elle ne se cherche qu'une fois. Une poutrelle que coupe
// une trémie passe parfois d'un seul morceau par-dessus le mur porteur, la poutre ou la façade du dessous : elle y porte quand même.
const porteeMax=k=>{const N=bati.niv[k];if(N.portee!=null)return N.portee;const A=lignesAppui(N),T=p=>N.sens?[p[1],p[0]]:[p[0],p[1]],B=bati.niv[dessous(k)],
  W=[...porteursDe(B).map(w=>[w.a,w.b]),...(k&&B?polyDe(dessous(k)).map((p,i,P)=>[p,P[(i+1)%P.length]]):[])].map(([a,b])=>[T(a),T(b)]).filter(([a,b])=>Math.abs(a[1]-b[1])>6);
 return N.portee=N.poutrelles.reduce((m,[q,a,b])=>{const c=[a,...A.filter(([v,q0,q1])=>v>a+1&&v<b-1&&q>=q0-1&&q<=q1+1).map(l=>l[0]),...W.flatMap(([p,r])=>{const s=(p[1]-q)*(r[1]-q)>0?NaN:p[0]+(r[0]-p[0])*(q-p[1])/(r[1]-p[1]);return s>a+1&&s<b-1?[s]:[]}),b].sort((p,q)=>p-q);return c.slice(1).reduce((m,v,i)=>Math.max(m,v-c[i]),m)},0)};
// La plus large ouverture que deux 2 × 10 franchissent à cet endroit, et le nombre d'étages portés. `max` vaut 0 hors des tableaux du Code.
function linteauDe(k,z,b){
 const N=bati.niv[k],P=polyDe(k),s=b.a+b.l/2;let u,c;
 if(z){u=z.u;c=[z.x0+u[0]*s,z.y0+u[1]*s]}else{const p=P[b.i],q=P[(b.i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);u=[(q[0]-p[0])/l,(q[1]-p[1])/l];c=[p[0]+u[0]*s-u[1]*12,p[1]+u[1]*s+u[0]*12]}
 const e=etagesSur(k,c),J=[],g=!z&&grenierSur(c,u),n=e+(g?1:0);for(let j=dessus(k);J.length<e;j=dessus(j))J.push(j);
 // Des solives parallèles au mur ne s'y appuient pas ; un mur de pignon ne porte pas les fermes. Celles d'un grenier y mènent la moitié de son plancher : c'est la portée de la pièce.
 const solives=Math.max(g?bati.grenier.large:0,...J.filter(j=>bati.niv[j].sens==null||Math.abs(u[bati.niv[j].sens?1:0])<.7).map(porteeMax)),haut=J[e-1]??k,lettre=z?null:N.c.noms[b.i],rang=z?-1:bati.niv[haut].c.noms.indexOf(lettre),
  T=bati.toits.find(T=>T.niveau===haut&&T.de.some((d,q)=>d===rang&&T.sortes[q]===1)),fermes=z||T?0:Math.max(0,...bati.dispo.filter(f=>(f.sorte<=Fermes.TRONQUEE||Fermes.enPente(f)||f.sorte===Fermes.GRENIER)&&bati.toits[f.toit].niveau===haut).map(f=>f.portee));
 // Un mur intérieur qui reçoit le toit, plat ou en chevrons, porte plus qu'un comble.
 const Q=haut===bati.der&&bati.plat,toit=!!z&&recoitToit(z,k),plat=Q&&(toit||!z&&Math.abs(u[Q.sens?1:0])<.7)?Q.portee*(ToitPlat.mesure(etat.plat,'t')===ToitPlat.EN_I?2:1):0;
 return{n,toit,g,max:Normes.linteau({S:Normes.neige(etat.ville),etages:n,dedans:!!z,toit,bout:!!T,solives,fermes:Math.max(fermes,plat)})}}
// Les ouvertures d'un niveau dont le linteau dépasse ce que le Code permet à deux 2 × 10, dans les murs du contour ou dans les murs porteurs intérieurs.
const linteauxDe=(k,dedans)=>{const N=bati.niv[k];return(dedans?N.portes.filter(b=>N.Z[b.c].porteur):k===SS?[]:N.baies).filter(b=>!b.hors).map(b=>({b,...linteauDe(k,dedans?N.Z[b.c]:null,b)})).filter(o=>o.b.l>Math.min(96,o.max)+.01)};
// Un mur porteur sur un plancher : a-t-il, dessous, un mur porteur ou l'appui des poutrelles ? (9.23.9.8.)
const soutenu=(z,k)=>surDalle(z,k)||surBeton(z,k)||porteAuDessous(z,k)||lignesAppui(bati.niv[k]).some(([a,q0,q1])=>{const s=bati.niv[k].sens,q=s?[z.y0,z.y1,z.x0,z.x1]:[z.x0,z.x1,z.y0,z.y1];return Math.abs(q[0]-a)<24&&Math.abs(q[1]-a)<24&&Math.min(q[2],q[3])>q0-24&&Math.max(q[2],q[3])<q1+24});
// Les poutrelles jumelées d'un plancher : les deux qui longent chaque côté d'une cage d'escalier (9.23.9.6. 1)).
const jumelees=k=>{const N=bati.niv[k],s=N.sens,d=sorteDe(k)===1?1.75:1.25,T=N.trous.map(t=>s?[t.y0,t.y1,t.x0,t.x1]:[t.x0,t.x1,t.y0,t.y1]);return new Set(N.poutrelles.filter(([p,a,b])=>T.some(([s0,s1,p0,p1])=>{const e=p<p0?p0-p:p-p1;return e>0&&e<3*d+.1&&Math.min(b,s1)-Math.max(a,s0)>6})))},ditDoubles=K=>{const n=K.reduce((s,k)=>s+jumelees(k).size,0);return n?`, dont ${n} jumelées à la cage d’escalier`:''};
// Les cloisons parallèles aux poutrelles et qui ne tombent pas sur l'une d'elles : il leur faut des cales aux 4 pi au plus.
const sansPoutrelle=k=>{const N=bati.niv[k],s=N.sens;return sorteDe(k)?N.Z.filter(z=>z.ok&&!z.porteur&&!z.poutre&&!surDalle(z,k)&&!surBeton(z,k)&&Math.abs(z.u[s?1:0])>.98&&!N.poutrelles.some(([p])=>Math.abs(p-(s?z.x0:z.y0))<z.e/2)):[]};
const cales=k=>sansPoutrelle(k).reduce((n,z)=>n+Math.ceil(z.L/48-.01)+1,0);
// ── Descente des charges ── Le module numérote les murs et les poutres par niveau, 256 par 256 ; ici, le nom qu'ils ont sur le plan.
let charge_=null;
const chose_=no=>{const k=Math.floor(no/256),M=bati.niv[k]?.tous.find(M=>M.i===no%256);return{k,N:bati.niv[k],M,z:M?.z}};
const MOTS={chose:(no,ici)=>{const{k,M,z}=chose_(no);return(!M?'un mur':z?.poutre?`la poutre ${M.nom}`:`le mur ${z?z.porteur?'porteur ':'':k===SS?'de béton ':''}${M.nom}`)+(plusieurs()&&k!==ici&&!(k===SS&&!z)?` du ${NIVEAU[k]}`:'')},
 sol:k=>k===SS?'le mur de béton':sorteDe(0)?'le mur de fondation':'le bord de la dalle',appui:k=>k===bati.der&&bati.plat?'du toit plat':`du plancher du ${NIVEAU[k===SS?0:sorteDe(k)&&k===0?0:dessus(k)??k]}`,
 bout(no,X,Y){const{z}=chose_(no);if(!z)return'';const a=(X-z.x0)*z.u[0]+(Y-z.y0)*z.u[1]<z.L/2;return z.u[0]>.5?a?'gauche':'droit':a?'du bas':'du haut'},
 ferme:(X,Y,k)=>bati.dispo.find(f=>Fermes.maitresse(f)&&bati.toits[f.toit].niveau===k&&[f.a,f.b].some(p=>Math.hypot(p[0]-X,p[1]-Y)<8))?.repere||'',
 ouverture(no,X,Y){const{k,N}=chose_(no),[ux,uy,x0,y0]=axe(no%256,N),s=(X-x0)*ux+(Y-y0)*uy,b=[...N.baies,...N.portes].filter(b=>b.i===no%256&&!b.hors).sort((p,q)=>Math.min(Math.abs(s-p.a),Math.abs(s-p.a-p.l))-Math.min(Math.abs(s-q.a),Math.abs(s-q.a-q.l)))[0],debout=b?.c!=null&&Math.abs(ux)<.5,g=b&&s<b.a+b.l/2;return b?`${debout?g?'du bas':'du haut':g?'gauche':'droit'} de l’ouverture de ${D.pieds(b.l)}`:'d’une ouverture'},
 semelle:e=>{const q=bati.semelles?.find(q=>Math.hypot(q.x-e.x,q.y-e.y)<6);return q?.c?`une semelle de ${q.c} × ${q.c} × ${q.ep} po`:''}};
// Les appuis de la poutre d'où vient une charge, mesurés le long d'elle : la place de la colonne, puis celles de toute la ligne.
// Ce qui se pose au-dessus d'un niveau : le plancher du suivant, ou la charpente d'un toit plat.
const surLui=k=>{const K=k===SS?0:dessus(k);return K!=null?sorteDe(K)?bati.niv[K]:null:k===bati.der?bati.plat:null};
const appuisPoutre=z=>[...(z.va?.[0]<-.5?[0]:[]),...(z.colonnes||[]).map(c=>c.s),...(z.va?.[1]>z.L+.5?[z.L]:[])];
function voisinsDe(c,e){
 if(c.origine===Charges.COLONNE){const{z}=chose_(c.de),p=c.etapes[0];return z&&[(p.x-z.x0)*z.u[0]+(p.y-z.y0)*z.u[1],appuisPoutre(z)]}
 if(c.origine!==Charges.OFFICE)return null;const N=surLui(e.k),i=N.sens?1:0,v=e=>i?[e.y,e.x]:[e.x,e.y],[q,s]=v(e);
 // Une cage d'escalier coupe la poutre en deux : on ne compte que les appuis de son côté.
 const l=lignesAppui(N,N===bati.plat?N.entraxe:undefined).find(([a,b0,b1])=>Math.abs(a-q)<9&&s>b0-18&&s<b1+18);
 return[s,bati.charges.filter(d=>d.origine===Charges.OFFICE&&d.etapes[0].k===c.etapes[0].k&&Math.abs(v(d.etapes[0])[0]-q)<1).map(d=>v(d.etapes[0])[1]).filter(s=>!l||s>l[1]-18&&s<l[2]+18)]}
// Les poutrelles qui s'appuient sur une ligne, d'un côté et de l'autre : la plus longue, et la moitié de la somme des deux portées.
function portees(N,sens,q){if(!N||N.sens!==sens)return{max:0,demi:0};const cote=i=>Math.max(0,...N.poutrelles.filter(p=>Math.abs(p[i]-q)<9).map(p=>p[2]-p[1])),a=cote(1),b=cote(2);return{max:Math.max(a,b),demi:(a+b)/2}}
const sousPoutre=(k,z)=>{const s=Math.abs(z.u[0])>.98?1:Math.abs(z.u[1])>.98?0:-1;return portees(surLui(k),s,s?z.y0:z.x0)};
function solivesSur(c,e){if(c.origine===Charges.COLONNE){const{k,z}=chose_(c.de);return z?sousPoutre(k,z):{max:0,demi:0}}if(c.origine!==Charges.OFFICE)return{max:0,demi:0};const N=surLui(e.k);return portees(N,N?.sens,N?.sens?e.y:e.x)}
// Une charge qui vient d'un toit plat, par une poutre ou par ce qui la porte : les semelles du Code ne comptent que des planchers.
const duToit=c=>!!bati.plat&&(c.origine===Charges.OFFICE?c.etapes[0].k===bati.der:[Charges.COLONNE,Charges.BOUT].includes(c.origine)&&(({k,z})=>!!z&&recoitToit(z,k))(chose_(c.de)));
const ditCharge=q=>{const c=q.C.reduce((m,c)=>Charges.gravite(c)>Charges.gravite(m)?c:m),n=q.C.length-1;return insecable(mesure_(`${Charges.origine(c,MOTS,etat.niv)} : ${q.m==='poutrelles'?'des blocs debout dans le plancher':Charges.ici(c,etat.niv,MOTS)}.${n?` ${n>1?`${n} autres charges`:'Une autre charge'} au même endroit.`:''}`))},
 choisirCharge=q=>{charge_=q&&!(charge_&&charge_.m===q.m&&charge_.x===q.x&&charge_.y===q.y)?q:null;dessiner();statut()};
function ficheCharges(){const L=bati.charges,R=Charges.dire(L,MOTS);$('charges').hidden=!L.length;if(!L.length)return;
 $('charges-titre').textContent=insecable('Charges concentrées : '+Charges.bilan(L));$('charges').classList.toggle('grave',R.some(r=>r.g===2));
 $('charges-liste').innerHTML=R.map(r=>`<li class="${['suit','',"faux"][r.g]}"><b>${insecable(mesure_(r.de))}</b>${r.n>1?`, ${r.n} fois`:''} : ${insecable(mesure_(r.vers.join(', puis ')))}.</li>`).join('')}
// Ce qu'en montre le PDF : un plan par niveau où quelque chose descend, chaque repère au numéro de sa ligne.
function pageCharges(){const R=Charges.dire(bati.charges,MOTS).map((r,i)=>({...r,no:String(i+1),vers:r.vers.join(', puis ')})),no=c=>R.find(r=>r.C.includes(c)).no,rang=C=>[...new Set(C.map(no))].join(', '),S=bati.semelles;
 const plans=ordre().reverse().map(k=>{const N=bati.niv[k],c=D.antihoraire(N.r),M=Charges.reperes(bati.charges,k).map(q=>({x:q.x,y:q.y,g:q.g,no:rang(q.C),semelle:q.semelle?S.find(s=>s.k===k&&Math.hypot(s.x-q.x,s.y-q.y)<6)?.c:0}));
  for(const z of N.Z)if(z.ok&&z.poutre)for(const o of z.colonnes){const x=z.x0+z.u[0]*o.s,y=z.y0+z.u[1]*o.s,C=bati.charges.filter(c=>c.de===256*k+z.i&&c.origine===Charges.COLONNE&&Math.hypot(c.etapes[0].x-x,c.etapes[0].y-y)<9),d=M.find(m=>Math.hypot(m.x-x,m.y-y)<6);if(d){if(C.length)d.no=[...new Set([...d.no.split(', '),...C.map(no)])].join(', ')}else M.push({x,y,g:0,no:rang(C),colonne:true})}
  const P=N.r.pts;return{titre:N.r&&plusieurs()?NIVEAU[k][0].toUpperCase()+NIVEAU[k].slice(1):'Plan',beton:k===SS,cadre:[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))],pts:c,dedans:D.decaler(c,D.epais(N.r,epDe(k))),murs:N.Z.filter(z=>z.ok&&!z.poutre&&z.porteur).map(z=>z.coins),poutres:N.Z.filter(z=>z.ok&&z.poutre).map(z=>[[z.x0,z.y0],[z.x1,z.y1]]),trous:N.departs.flatMap(E=>E.trous),marques:M,
   cotes:c.map((p,i)=>{const q=c[(i+1)%c.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{p:[(p[0]+q[0])/2,(p[1]+q[1])/2],n:[(q[1]-p[1])/l,(p[0]-q[0])/l],nom:D.lettre(N.c.noms[i])}})}}).filter(P=>P.marques.length);
 const m=new Map();for(const s of S){const c=s.c?`${s.c} × ${s.c} × ${s.ep} po`:'';m.set(c,(m.get(c)||0)+1)}
 return{plans,lignes:R.map(({no,de,n,vers,g})=>({no,de,n,vers,g})),semelles:S.length?[`Semelles de colonne : ${liste([...m].map(([c,n])=>c?`${n} de ${c}`:`${n} à faire calculer`))}. Côté et épaisseur les plus petits du Code pour un sol ordinaire, sans nappe d’eau proche (9.15.3.4., 9.15.3.7. et 9.15.3.8.).`]:[]}}
// Ce que le Code permet à une poutre, d'un appui à l'autre : `libre`, ce que le plan lui demande ; `max`, 0 hors des tableaux, null pour du bois composite.
function poutreSelon(k,z){const S=appuisPoutre(z),n=Math.max(0,...bati.charges.filter(c=>c.origine<=Charges.BOUT&&c.de===256*k+z.i).map(({etapes:[e]})=>e.planchers-(e.k===k?0:1))),s=sousPoutre(k,z),p=z.pt;
 return{n,libre:Math.max(0,...S.slice(1).map((v,i)=>v-S[i]-3)),max:p.m?null:s.demi&&n&&!(bati.plat&&recoitToit(z,k))?Normes.poutre({plis:p.n,hauteur:p.h,solives:s.demi,planchers:n}):0}}
const tableauPoutre=n=>`tableau 9.23.4.2.-${'HHIJ'[Math.min(3,n)]}`;
// Les murs d'un étage en 2 × 4 où les poutrelles arrivent sur moins de bois que ne le veut le Code : un étage un peu en retrait garde l'appui du mur du dessous,
// mais la solive de rive y prend déjà 1 1/8 po. `e` : son retrait ; `v` : ce qui reste aux poutrelles.
function appuisCourts(k){
 const N=bati.niv[k],B=bati.niv[dessous(k)];if(gros()!==4||!k||k===SS||!N||!B||!sorteDe(k)||N.r.pareil&&B.r.pareil)return[];
 const P=polyDe(k),Q=polyDe(dessous(k)),vers=(C,i)=>{const a=C[i],b=C[(i+1)%C.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{a,l,u:[(b[0]-a[0])/l,(b[1]-a[1])/l]}};
 return P.flatMap((_,i)=>{const h=vers(P,i),m=N.c.noms[i];if(N.existants[m]||Math.abs(h.u[N.sens?1:0])>.7)return[];
  const e=Math.max(0,...Q.map((_,j)=>{const w=vers(Q,j),s=q=>(q[0]-h.a[0])*h.u[0]+(q[1]-h.a[1])*h.u[1],d=(w.a[0]-h.a[0])*h.u[1]-(w.a[1]-h.a[1])*h.u[0],c=Q[(j+1)%Q.length];
   return w.u[0]*h.u[0]+w.u[1]*h.u[1]>.999&&Math.min(h.l,s(c))-Math.max(0,s(w.a))>12&&d<6.1?d:0})),v=Math.max(0,epDe(dessous(k))-1.1875-e);return v<Normes.appuiSolive-.01?[{m,e,v}]:[]})}
// Une pièce où l'on dort, d'après son nom ; une chambre froide n'en est pas une.
const chambre_=p=>/^chambre(?!\s+(froide|m[ée]canique|[ée]lectrique|forte))(?![a-zà-ÿ])/i.test(p.nom);
// Une porte intérieure mène-t-elle du garage plus bas à la maison ? Puis les poteaux de ses murs du contour, jusqu'à sa dalle : leur longueur,
// les étages qu'ils portent, et ce que le Code permet. Le mur qui en approche le plus parle pour les autres. `tous` : avec les murs à hauteur propre, nommés ailleurs un à un.
const porteMaison=()=>{const N=bati.niv[0];return N.portes.some(b=>{if(b.hors)return false;const c=Pieces.deChaque(N.P,b);return c.every(Boolean)&&!!c[0].bas!==!!c[1].bas})},
 poteauxGarage=tous=>{const N=bati.niv[0],P=polyDe(0);let r=null;(N.bas||[]).forEach((B,i)=>{const v=N.profils[i];if(i>=N.n||N.existants[N.c.noms[i]]||v&&!tous)return;const p=P[i],q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
  for(const t of B){const s=(t.a+t.b)/2,c=[p[0]+u[0]*s-u[1]*12,p[1]+u[1]*s+u[0]*12],etages=etagesSur(0,c)+(grenierSur(c,u)?1:0),o={h:(v?Hauteurs.bornes(v,l,t.a,t.b)[1]-4.5:poteauDe(0))+t.d,etages,g:gros(),hMax:Normes.hautPoteaux({e:gros(),etages})},d=r?o.h-o.hMax-r.h+r.hMax:1;if(d>.01||d>-.01&&etages>r.etages)r=o}});return r},
 // Le plus long poteau d'un mur à hauteur propre, `p` : au garage, il part de sa dalle.
 plusLong=(N,i,p,L)=>Math.max(...Garage.bouts(N.bas?.[i],L).map(t=>Hauteurs.bornes(p,L,t.a,t.b)[1]+t.bas))-4.5;
// Ce que la page a vérifié : `g` vaut 2 pour ce qui contredit le Code, 1 pour ce qui reste à confirmer ; `a`, l'article.
// Les bouts de fermes maîtresses qui tombent au-dessus d'une ouverture du niveau `k`, à moins de 6 po de ses côtés : mur et ouverture, puis repères.
function surOuverture(k){const r=new Map(),N=bati.niv[k];if(k===SS)return r;
 for(const f of bati.dispo){if(!Fermes.maitresse(f)||bati.toits[f.toit].niveau!==k)continue;[f.a,f.b].forEach((p,e)=>{if(f.appui[e]!==-1)return;
  for(const b of N.baies){if(b.hors)continue;const[ux,uy,x0,y0]=axe(b.i,N),w=[p[0]-x0,p[1]-y0],s=w[0]*ux+w[1]*uy;if(Math.abs(w[0]*uy-w[1]*ux)<8&&s>b.a-6&&s<b.a+b.l+6){const c=D.lettre(N.c.noms[b.i])+'|'+(b.bas>0?'d’une fenêtre':'d’une porte');r.set(c,[...r.get(c)||[],f.repere]);break}}})}
 return r}
// Les murs et les poutres du dedans qui montent jusque sous les chevrons d'un toit sans ferme ; `a` : son côté haut.
function appuisSeule(T,a,niv=bati.niv){const N=niv[T.niveau],le=(x,y)=>(x-a.p[0])*a.u[0]+(y-a.p[1])*a.u[1];
 return N.Z.filter(z=>{if(!z.ok||!z.porteur&&!z.poutre||Math.abs(z.u[0]*a.n[0]+z.u[1]*a.n[1])>.02||!N.saisis[z.i]||Hauteurs.ecart(N.saisis[z.i],N.sousToit[z.i]||N.saisis[z.i],z.L)[0]>.5)return false;const s=[le(z.x0,z.y0),le(z.x1,z.y1)].sort((p,q)=>p-q);return s[0]<24&&s[1]>a.l-24})}
// Un mur ou une poutre du dernier étage où s'arrêtent les fermes ou les poutrelles d'un toit plat.
const portePlat=(z,k)=>{const P=bati.plat,s=Math.abs(z.u[0])>.98?1:Math.abs(z.u[1])>.98?0:-1;if(!P||k!==bati.der||s!==P.sens)return false;const q=s?z.y0:z.x0,[a,b]=(s?[z.x0,z.x1]:[z.y0,z.y1]).sort((p,q)=>p-q);return P.poutrelles.some(([p,d,f])=>p>a-1&&p<b+1&&(Math.abs(d-q)<9||Math.abs(f-q)<9))};
// Un mur porteur du niveau `k` reçoit-il le toit ? Celui où s'appuient ces chevrons, et ceux qui le suivent jusqu'au sol, l'un sous l'autre.
const recoitToit=(z,k)=>portePlat(z,k)||bati.toits.some(T=>T.niveau===k&&hautsDuToit(T).some(a=>appuisSeule(T,a).includes(z)))||(bati.niv[dessus(k)]?.Z||[]).some(w=>w.ok&&w.porteur&&Math.abs(w.u[0]*z.u[1]-w.u[1]*z.u[0])<.01&&Math.abs((z.x0-w.x0)*w.m[0]+(z.y0-w.y0)*w.m[1])<6&&recoitToit(w,dessus(k)));
// La plus grande portée libre de ces chevrons, à l'horizontale : d'un mur ou d'une lambourde à l'autre mur, ou jusqu'à un appui qui monte sous eux.
function porteeSeule(T,niv=bati.niv){const ep=epDe(T.niveau);let libre=0,appuis=0;
 for(const a of hautsDuToit(T,niv)){const prof=(x,y)=>(x-a.p[0])*a.n[0]+(y-a.p[1])*a.n[1],
   A=appuisSeule(T,a,niv).map(z=>prof(z.x0,z.y0)).filter(v=>v>12&&v<a.h-12).sort((p,q)=>p-q),
   B=[a.lambourde||ep,...A.flatMap(v=>[v-2.75,v+2.75]),a.h-ep];appuis+=A.length;for(let j=0;j<B.length;j+=2)libre=Math.max(libre,B[j+1]-B[j])}
 return{libre,appuis}}
// Ce que le Code permet à des chevrons : `c`, la largeur de ceux qui montent contre un mur, 8 ou 10 ; `e`, leur entraxe.
const permisChevron=(T,{c,e})=>Normes.chevron({S:Normes.neige(etat.ville),entraxe:e,c:largeChevron(T,c)}),CHEVRONS=[{c:8,e:24},{c:8,e:16},{c:10,e:16}];
// Les moins chargés en bois qui suffisent à tous ces toits ; celui qu'aucun chevron ne franchit attend un mur porteur, et ne compte pas.
function choisirChevrons(toits,niv){
 const L=toits.flatMap(T=>hautsDuToit(T,niv).length?[{T,libre:porteeSeule(T,niv).libre}]:[]),tient=({T,libre},v)=>libre<=permisChevron(T,v)+.01,possibles=L.filter(q=>tient(q,CHEVRONS[2]));
 return CHEVRONS.find(v=>possibles.every(q=>tient(q,v)))}
// Ce que le Code en dit : la charge de neige, la portée permise à ces chevrons, celle des plus forts que la page sache poser, et si le toit leur en demande trop.
function jugerSeule(T){const q=porteeSeule(T),v=bati.chevrons,m=permisChevron(T,v);return{...q,S:Normes.neige(etat.ville),plan:unPlan(T),c:largeChevron(T,v.c),e:v.e,m,mieux:{c:largeChevron(T,10),m:permisChevron(T,CHEVRONS[2])},trop:!m||q.libre>m+.01}}
// La municipalité dont les charges de neige servent, comme on l'écrit ; rien tant qu'il en manque une.
const nomVille=()=>{const v=Normes.VILLES.get(etat.ville);return v?v.nom||'la municipalité saisie':''};
function constats(K=partie().K){
 const r=[],dire=(g,t,a)=>r.push({g,t,a}),E=etat.E,ville=nomVille();if(!bati||!etat.forme)return r;
 const sous=(n,t)=>(t&&!n?'':['un plafond','un plancher','deux planchers','trois planchers'][n])+(t?(n?' et ':'')+'le toit':''),numeros=l=>`Mur${l.length>1?'s':''} porteur${l.length>1?'s':''} ${liste(l.map(z=>String(z.k+1)))}`;
 for(const k of K){const N=bati.niv[k],du=plusieurs()?` du ${NIVEAU[k]}`:'',P=polyDe(k),Z=N.Z.filter(z=>z.ok&&z.porteur);
  if(k!==SS){const{n,g:grenier}=murCharge(k),g=gros(),m=Normes.poteaux({e:g,etages:n}),h=Normes.hautPoteaux({e:g,etages:n});
   if(poteauDe(k)>h+.01)dire(1,`Murs du contour${du} : des poteaux de ${D.pieds(Math.round(poteauDe(k)*8)/8)}. Le Code s’arrête à ${D.pieds(Math.floor(h))} sans appui : leur section et leur entraxe sont à faire calculer.`,'tableau 9.23.10.1.');
   if(E>m)dire(2,`Murs du contour${du} : sous ${ditEtages(n,grenier)}, les poteaux de 2 × ${g} vont aux ${m} po au plus. Le plan les met aux ${E} po.${g===4?` Rapprochez-les${E>Normes.poteaux({e:6,etages:n})?'':', ou passez en 2 × 6'}.`:''}`,'tableau 9.23.10.1.')}
  const serre=new Map();for(const z of Z){const e=z.e===3.5?4:6,n=etagesSur(k,[(z.x0+z.x1)/2,(z.y0+z.y1)/2]),t=recoitToit(z,k),m=Normes.poteaux({e,etages:n,dedans:true,toit:t});if(!m||E>m){const c=[e,n,m,+t].join();serre.set(c,[...serre.get(c)||[],z])}}
  for(const e of[4,6]){const h=Normes.hautPoteaux({e,dedans:true}),longs=new Map();for(const z of Z){const v=poteauDe(k)+creux(N,z.i);if((z.e===3.5?4:6)===e&&v>h+.01)longs.set(v,[...longs.get(v)||[],z])}
   for(const[v,l]of longs)dire(1,`${numeros(l)}${du} : des poteaux de 2 × ${e} de ${D.pieds(Math.round(v*8)/8)}${v>poteauDe(k)?', jusqu’à la dalle du garage':''}. Le Code s’arrête à ${D.pieds(Math.floor(h))} : à faire calculer.`,'tableau 9.23.10.1.')}
  for(const[c,l]of serre){const[e,n,m,t]=c.split(',').map(Number);dire(2,`${numeros(l)}${du} : sous ${sous(n,t)}, ${m?`les poteaux de 2 × ${e} vont aux ${m} po au plus. Le plan les met aux ${E} po.`:`des poteaux de 2 × ${e} ne suffisent pas : il faut du 2 × 6 aux 12 po.`}`,'tableau 9.23.10.1.')}
  // Au-delà de 8 pi, le linteau est composite ; en deçà, c'est le tableau qui s'arrête avant l'ouverture. Dans les deux cas, chaque mur est nommé.
  const L=[...linteauxDe(k,false),...linteauxDe(k,true)],grands=L.filter(o=>o.b.l>96.01),longs=L.filter(o=>o.b.l<=96.01),mur=({b})=>`${b.c==null?'mur':'mur porteur'} ${b.c==null?D.lettre(N.c.noms[b.i]):b.c+1}`,
   fois=(l,t)=>{const m=new Map();for(const o of l)m.set(t(o),(m.get(t(o))||0)+1);return[...m].map(([t,n])=>t+(n>1?`, ${n} fois`:''))};
  if(grands.length)dire(1,`${grands.length>1?'Ouvertures':'Ouverture'} de plus de 8 pi${du} (${fois(grands,o=>`${mur(o)}, ${D.pieds(o.b.l)}`).join(' ; ')}) : ${grands.length>1?'linteaux composites et poteaux':'linteau composite et poteaux'} de chaque côté à faire calculer.`,'hors des tableaux');
  if(longs.length)dire(1,`${longs.length>1?`Linteaux${du} trop longs`:`Linteau${du} trop long`} pour deux 2 × 10 (${fois(longs,o=>`${mur(o)}, ${D.pieds(o.b.l)}, ${o.max?`où le Code permet ${D.pieds(Math.floor(o.max))}`:'hors des tableaux du Code'}`).join(' ; ')}) : section à confirmer.`,'tableau 9.23.12.3.-C');
  for(const M of N.tous)if(M.i!=null&&(N.saisis[M.i]||N.refus[M.i])){const t=avisHaut(N,M);if(t)dire(N.refus[M.i]?2:1,`${M.z?'Mur intérieur':'Mur'} ${M.nom}${du} : ${t.replace(/^Ce mur/,'il').replace(/^Il/,'il')}`,'hors des tableaux')}
  {const hauts=new Map();for(const M of N.tous){const p=M.i!=null&&N.profils[M.i];if(!p||M.z&&!M.z.porteur)continue;const h=plusLong(N,M.i,p,M.L),m=Normes.hautPoteaux({e:(M.z?M.z.e:epDe(k))===3.5?4:6,dedans:!!M.z});if(h>m+.01&&h>poteauDe(k)+.01){const c=[M.z?1:0,Math.round(h*8)/8,m].join();hauts.set(c,[...hauts.get(c)||[],M.nom])}}
   for(const[c,l]of hauts){const[z,h,m]=c.split(',').map(Number),s=l.length>1?'s':'';dire(1,`Mur${s}${z?` intérieur${s}`:''} ${liste(l)}${du} : des poteaux jusqu’à ${D.pieds(h)}. Le Code s’arrête à ${D.pieds(Math.floor(m))} sans appui : leur section et leur entraxe sont à faire calculer.`,'tableau 9.23.10.1.')}}
  for(const[c,l]of surOuverture(k)){const[mur,quoi]=c.split('|');dire(1,`Mur ${mur}${du} : ${l.length>1?`${l.length} bouts de ferme maîtresse tombent au-dessus ${quoi}. Déplacez les ouvertures, ou faites calculer ces linteaux et leurs poteaux.`:`la ferme maîtresse ${l[0]} porte sur le linteau ${quoi}. Déplacez l’ouverture, ou faites calculer ce linteau et ses poteaux.`}`,'hors des tableaux')}
  // Le bout d'une poutre ou d'un mur porteur, dans une porte ou une fenêtre : rien ne l'y porte, et sa colonne barre le passage.
  for(const z of N.Z)if(z.ok&&(z.porteur||z.poutre)&&z.perces.length){const l=[...new Set(z.perces)],deux=z.perces.length>1;dire(2,`${z.poutre?'Poutre':'Mur porteur'} ${z.k+1}${du} : ${deux?'ses deux bouts arrivent':'un bout arrive'} dans ${deux?'des ouvertures':'une ouverture'} ${l.length>1?`des murs ${liste(l)}`:`du mur ${l[0]}`}, où rien ne ${deux?'les':'le'} porte. Déplacez ${z.poutre?'la poutre':'le mur'}, ou ${deux?'les ouvertures':'l’ouverture'}.`,'hors des tableaux')}
  const nus=sorteDe(k)?Z.filter(z=>!soutenu(z,k)):[];if(nus.length)dire(1,`${numeros(nus)}${du} : rien ne ${nus.length>1?'les':'le'} porte sous le plancher. Il faut une poutre, un mur ou des poutrelles conçues pour cette charge.`,'9.23.9.8.');
  // Chevêtres et poutrelles d'une cage d'escalier : jumelés partout ; au-delà de ces longueurs, le Code veut un calcul.
  {const h=Math.max(0,...N.chevetres.map(c=>Math.max(c.x1-c.x0,c.y1-c.y0)));if(h>Normes.po(2))dire(1,`Cage d’escalier${plusieurs()?`, plancher du ${NIVEAU[k]}`:''} : un chevêtre de ${D.pieds(Math.round(h))}. À cette longueur, le Code demande de calculer ${h>Normes.po(3.2)?'le chevêtre et ':''}les poutrelles jumelées qui le portent : le fabricant des poutrelles le fait avec votre plan.`,h>Normes.po(3.2)?'9.23.9.5. et 9.23.9.6.':'9.23.9.6.')}
  const c=sansPoutrelle(k);if(c.length)dire(1,`${c.length>1?'Cloisons':'Cloison'} ${liste(c.map(z=>String(z.k+1)))}${du}, parallèle${c.length>1?'s':''} aux poutrelles : cales de 2 × 4 aux 4 pi au plus entre les poutrelles, ou une poutrelle dessous.`,'9.23.9.8.')}
 for(const k of K)for(const a of appuisCourts(k))dire(1,`Mur ${D.lettre(a.m)} du ${NIVEAU[k]}, en retrait de ${D.pouces(a.e)} : sur le mur en 2 × 4 du dessous, ${a.v<.1?'il ne reste rien aux':`il reste ${D.pouces(a.v)} aux`} poutrelles, et il leur en faut 1 1/2. Alignez ce mur, ou portez-les autrement.`,'9.23.9.1.');
 if(gros()===4&&etat.bat.chauffe&&K.some(k=>k!==SS)){const{exige:[rsi,R],nattes}=Normes.ISOLANT;dire(1,`Murs extérieurs en 2 × 4, bâtiment chauffé : une natte de 3 1/2 po donne R-${nattes.join(' ou R-')}, et un logement demande au moins R-${nf(R,1)} en tout (RSI ${nf(rsi,2)}). Un isolant continu par-dessus les poteaux reste à choisir. Un chalet d’été, un garage de remisage ou une remise en sont exempts.`,'tableau 9.36.2.6.-A (Québec)')}
 if(K.includes(SS)){const b=etat.bat,m=Normes.beton({haut:b.beton,ep:b.ep,hors:b.hors}),N=bati.niv[SS];
  if(m.retenue>m.max15+.01)dire(m.retenue>m.max20+.01?2:1,`Murs de béton de ${b.ep} po : ils retiennent ${D.pieds(m.retenue)} de terre. Sans armature, le Code en permet ${D.pieds(Math.floor(m.max20))} avec du béton de 20 MPa, et ${D.pieds(Math.floor(m.max15))} à 15 MPa. ${b.ep<10?'Passez à 10 po, ou sortez-les davantage du sol.':'Sortez-les davantage du sol, ou faites-les calculer.'}`,'tableau 9.15.4.2.-A');
  if(partiel()){const t=Normes.beton({haut:b.beton,ep:b.ep,hors:garageSeul()?Math.max(0,b.dg-etat.sol.prof-2.21875):0}),P=polyDe(SS),l=N.c.noms.filter((_,i)=>long_(morceaux(P[i],P[(i+1)%P.length],polyDe(0)))>24);
   if(l.length)dire(1,`Mur${l.length>1?'s':''} de béton ${liste(l.map(D.lettre))}, le long de la dalle${garageSeul()?' du garage':''} : le remblai y monte ${garageSeul()?'sur':'presque jusqu’en haut,'} ${D.pieds(Math.round(t.retenue*16)/16)}. ${t.retenue>t.max20+.01?`Sans armature, le Code en permet ${D.pieds(Math.floor(t.max20))} avec du béton de 20 MPa : armature à faire calculer, ou un mur plus épais.`:''} Remblai par couches compactées, une fois le plancher en place.`.replace(/ {2}/,' '),'tableau 9.15.4.2.-A')}
  const larges=N.c.noms.filter((_,i)=>{const B=N.baies.filter(b=>!b.hors&&b.i===i);return B.some(b=>b.l>47.25)||B.reduce((s,b)=>s+b.l,0)>N.r.L[N.r.cote.indexOf(N.c.noms[i])]*.25});
  if(larges.length)dire(1,`Mur${larges.length>1?'s':''} de béton ${liste(larges.map(D.lettre))} : une ouverture de plus de 4 pi, ou plus du quart du mur percé, laisse le bas du mur sans appui. Armature à faire calculer.`,'9.15.4.3.');
  if(N.Z.some(z=>z.ok&&z.porteur))dire(1,'Murs porteurs du sous-sol laissés sans gypse : des cales ou des lattes continues à mi-hauteur des poteaux.','9.23.10.2.');
  if(N.c.noms.some(l=>N.r.L[N.r.cote.indexOf(l)]>Normes.po(25)))dire(1,'Mur de fondation de plus de 82 pi : joints de fissuration aux 49 pi au plus.','9.15.4.9.')}
 // Le toit : ce que sa pente permet de poser, et la portée des chevrons d'un seul versant.
 if(partie().toit||K.includes(bati.der)){const N=bati.niv[bati.der],P=[...new Set(penches().flatMap(T=>Pentes.pentes(T.pans)))].sort((a,b)=>a-b);
  if(bati.plat?.appuis.length)dire(1,`Toit plat : sa charpente demande un appui${plusieurs()?` au ${NIVEAU[bati.der]}`:''}, sur ${D.pieds(Math.round(metre(TOIT)(21)[1])*12)}. Le plan du toit le montre en orange : « + Mur porteur » ou « + Poutre » l’y pose.`,'hors des tableaux');
  if(N.demande&&!N.seul&&!bati.plat)dire(2,'Un toit d’un seul versant demande des murs d’équerre, un bas d’une seule ligne et rien contre quoi buter : avec cette forme, il est fait en versants ordinaires.','hors des tableaux');
  if(bati.grenier.fait)dire(1,`Fermes de grenier : elles portent un plancher habité en plus du toit, et le mènent aux murs d’égout. Les poteaux, les linteaux et les semelles sont jugés ici comme sous un étage de plus ; les réactions que donne le fabricant l’emportent.`,'9.23.14.11. et tableau 4.1.5.3.');
  for(const p of P)if(p<4)dire(p<2?2:1,`Toit de pente ${nf(p,p%1?1:0)}/12 : ${p<2?'trop faible pour des bardeaux d’asphalte ; il faut une membrane.':'des bardeaux d’asphalte posés pour faible pente, ou une membrane ; la pose courante demande 4/12.'}`,'tableau 9.26.3.1.');
  // Ce qui est tracé dessous sans les appuyer est nommé : une poutre, ou un mur porteur resté à la hauteur du niveau.
  for(const T of bati.toits)if(enChevrons(T)){const{libre,appuis,S,m,mieux,c,e,trop}=jugerSeule(T),N=bati.niv[T.niveau],[a]=hautsDuToit(T),nos=f=>N.Z.filter(z=>z.ok&&f(z)).map(z=>String(z.k+1)),l=nos(z=>z.poutre),bas=nos(z=>z.porteur&&!N.saisis[z.i]&&Math.abs(z.u[0]*a.n[0]+z.u[1]*a.n[1])<.02);
   if(!m)dire(1,`Chevrons 2 × ${c} aux ${e} po : la neige de ${ville} dépasse les tableaux du Code. À faire calculer, ou des fermes d’un seul versant chez le fabricant.`,'tableau 9.23.4.2.-G');
   else if(trop)dire(2,`Chevrons du toit : même en 2 × ${mieux.c} aux 16 po, ils franchissent ${D.pieds(Math.floor(mieux.m))} au plus avec ${ville?`la neige de ${ville}`:'3 kPa de neige'}, et le toit leur demande ${D.pieds(Math.round(libre))}. ${unPlan(T)?`Il faut dessous un ${appuis?'autre ':''}mur porteur, d’une rive à l’autre et monté jusqu’à eux, ou des fermes d’un seul versant chez le fabricant.`:'Faites-en dessiner les fermes par le fabricant ; ou mettez les bouts de ce toit en pignon, et un mur porteur pourra monter jusqu’aux chevrons.'}${l.length?` ${l.length>1?`Les poutres ${liste(l)} restent`:`La poutre ${l[0]} reste`} à la hauteur du plafond et ne les ${l.length>1?'appuient':'appuie'} pas.`:''}${bas.length?` ${bas.length>1?`Les murs porteurs ${liste(bas)} s’arrêtent`:`Le mur porteur ${bas[0]} s’arrête`} plus bas : « Suivre le toit », dans ${bas.length>1?'leur':'sa'} fiche, ${bas.length>1?'les':'le'} monte jusqu’à eux.`:''}`,`tableau 9.23.4.2.-${S>2?'G':'F'}`)}}
 // Les poutres dessinées, celles que les planchers posent d'office, puis les charges qui s'arrêtent en chemin.
 {const PO=poutresDe(K).map(o=>({...o,...poutreSelon(o.k,o.z)})),nom=o=>`Poutre ${o.z.k+1}${plusieurs()?` du ${NIVEAU[o.k]}`:''}`,C=PO.filter(o=>o.max===null),H=PO.filter(o=>o.max===0);
  for(const o of PO)if(o.max&&o.libre>o.max+.01)dire(2,`${nom(o)} : ${o.z.dit} franchissent ici ${D.pieds(Math.floor(o.max))} selon le Code, et le plan leur demande ${D.pieds(Math.round(o.libre))}. Rapprochez les colonnes, ou ajoutez un pli.`,tableauPoutre(o.n));
  // En 2 × 4, un mur du contour donne 3 1/2 po au bout d'une poutre : le minimum du Code, mais moins que ce qu'il veut sous une forte charge.
  if(gros()===4)for(const o of PO)if(o.k!==SS&&!o.z.pt.m&&o.n&&[o.z.va[0]<-.5,o.z.va[1]>o.z.L+.5].some((v,i)=>v&&o.z.touche[i]?.mur!=null)){const a=Normes.appuiPoutre({plis:o.z.pt.n,solives:sousPoutre(o.k,o.z).demi,planchers:Math.min(3,o.n)});
   if(a>3.55)dire(1,`${nom(o)} : ses bouts demandent ${D.pouces(Math.ceil(a*2)/2)} d’appui, et un mur en 2 × 4 en donne 3 1/2. Une colonne contre le mur, ou des murs en 2 × 6, règle la question.`,tableauPoutre(o.n)+', note 6')}
  if(H.length)dire(1,`${liste(H.map(nom))} : hors des tableaux du Code, à faire calculer avec ${H.length>1?'leurs':'ses'} colonnes.`,'9.23.4.2.');
  if(C.length)dire(1,`${liste(C.map(nom))} : bois d’ingénierie, à faire dimensionner par le fabricant.`,'9.23.4.2.')}
 for(const k of K){const q=bati.semelles.filter(s=>s.k===k&&s.C.some(c=>c.origine===Charges.OFFICE));if(!q.length)continue;const e=q.reduce((m,s)=>s.ecart>m.ecart?s:m),c=e.C.find(c=>c.origine===Charges.OFFICE),n=e.planchers,d=solivesSur(c,Charges.fin(c)).demi,m=Normes.poutre({plis:3,hauteur:9.25,solives:d,planchers:n});
  if(!m||e.ecart-3>m+.01)dire(1,`Poutre d’appui ${MOTS.appui(k)} : ${m?`sous ${sous(Math.min(3,n))}, trois 2 × 10 franchissent ${D.pieds(Math.floor(m))} selon le Code, et ses colonnes sont aux ${D.pieds(Math.round(e.ecart))}. Tracez-la pour rapprocher ses colonnes (plan des poutrelles, « + Poutre »), ou faites-la calculer.`:'hors des tableaux du Code, à faire calculer avec ses colonnes.'}`,tableauPoutre(n));
  else{const a=Normes.appuiPoutre({plis:3,solives:d,planchers:Math.min(3,n)});if(k===SS&&etat.bat.ss&&a>3.55)dire(1,`Poutre d’appui ${MOTS.appui(k)} : ses bouts demandent ${D.pouces(Math.ceil(a*2)/2)} d’appui dans le béton ; la niche du plan en donne 3 1/2. Un pilastre, ou un poteau contre le mur, règle la question.`,tableauPoutre(n)+', note 6')}}
 for(const k of K){const L=k&&k!==SS?lignesAppui(bati.niv[k]):[];if(L.length)dire(1,`Plancher du ${NIVEAU[k]} : ses poutrelles demandent un appui au ${NIVEAU[dessous(k)]}, sur ${D.pieds(Math.round(L.reduce((s,l)=>s+l[2]-l[1]+etat.sol.ep,0)/12)*12)}. Le plan des poutrelles le montre en orange : « + Mur porteur » ou « + Poutre » l’y pose.`,'9.23.9.8.')}
 for(const k of K)for(const E of bati.niv[k].departs){const n=bati.semelles.filter(s=>s.k===k&&s.C.some(c=>c.origine===Charges.OFFICE)&&E.corps.some(b=>s.x>b.x0-2&&s.x<b.x1+2&&s.y>b.y0-2&&s.y<b.y1+2)).length;if(n)dire(1,`${n>1?`${n} colonnes`:'Une colonne'} de la poutre d’appui ${MOTS.appui(k)} ${n>1?'tombent':'tombe'} dans l’escalier${noEsc(E)} du ${NIVEAU[k]}. Déplacez l’escalier, ou tracez la poutre ailleurs.`,'hors des tableaux')}
 for(const r of Charges.dire(bati.charges.filter(c=>K.includes(Charges.fin(c).k)&&Charges.gravite(c)&&!(c.origine===Charges.FERME&&c.etapes.length===1)),MOTS))dire(r.g===2&&Charges.fin(r.C[0]).recu===Charges.RIEN?2:1,`${r.de}${r.n>1?`, ${r.n} fois`:''} : ${r.vers.at(-1)}.`,'hors des tableaux');
 // Plusieurs escaliers ont souvent la même largeur : on dit alors lequel.
 for(const k of K)for(const e of bati.niv[k].departs){if(e.large<35.5)dire(e.large<Normes.po(.86)-.01?2:1,`Escalier${noEsc(e)} de ${D.pouces(e.large)}${K.filter(k=>bati.niv[k].esc).length>1?`, du ${NIVEAU[k]} au ${NIVEAU[dessus(k)]}`:''} : il en faut 33 7/8 une fois le gypse posé.`,'9.8.2.1.')}
 // Le garage attaché au logement, ce qui sépare une pièce non chauffée du reste, et les chambres sans fenêtre.
 if(K.includes(0)&&bati.garage){const N=bati.niv[0],g=bati.garage,d=g.d;if(g.non==='sous-sol')dire(1,`Garage : ${D.pouces(d)} plus bas demandés, mais le sous-sol passe dessous. Sa dalle est restée au niveau du plancher.`,'hors des tableaux');
  if(g.maison){const noms=g.autour.map(p=>Pieces.en(N.P.pieces,Pieces.rectangle(p).c)).filter(Boolean).map(p=>p.nom?`« ${p.nom} »`:'une pièce sans nom'),coupes=N.Z.filter(z=>{if(!z.ok||z.poutre)return false;const l=[.04,.25,.5,.75,.96].map(t=>auGarage([z.x0+(z.x1-z.x0)*t,z.y0+(z.y1-z.y0)*t]));return l.includes(true)&&l.includes(false)}).map(z=>String(z.k+1)),parti=N.departs.some(({corps:[b]})=>b&&auGarage([(b.x0+b.x1)/2,(b.y0+b.y1)/2]));
   for(const q of Garage.constats({d,sol:terrain(),marches:porteMaison(),autour:noms,coupes,escalier:parti,dit:v=>D.pouces(Math.round(v*16)/16),liste}))dire(...q);
   const q=poteauxGarage();if(q&&q.h>q.hMax+.01)dire(1,`Murs du garage : des poteaux de ${D.pieds(Math.round(q.h*8)/8)}, jusqu’à sa dalle. Le Code s’arrête à ${D.pieds(Math.floor(q.hMax))} sans appui : leur section et leur entraxe sont à faire calculer.`,'tableau 9.23.10.1.')}}
 {const T=toutesPieces(),G=T.filter(({k,p})=>p.garage&&K.includes(k)),F=T.filter(({k,p})=>p.froid&&!p.garage&&K.includes(k)),logis=usageDit()==='logement',chaud=!!etat.bat.chauffe,nom=p=>p.nom||'une pièce',ou=k=>plusieurs()?` du ${NIVEAU[k]}`:'';
  if(G.length&&logis){dire(1,'Garage attaché au logement : les gaz d’échappement ne doivent pas y entrer. Murs et plafond entre les deux étanches à l’air, joints scellés et appuyés ; chaque porte entre les deux, étanche et munie d’un ferme-porte.','9.10.9.18. et 9.10.13.15.');
   {const L=mursOuverts(),s=L.length>1;if(L.length&&G.some(({k})=>k===bati.der))dire(2,`${s?'Les murs':'Le mur'} ${liste(L)}, entre le garage et la maison, ${s?'s’arrêtent':'s’arrête'} à la hauteur du niveau : le plafond en pente passe par-dessus, et les gaz d’échappement aussi. « Suivre le toit », dans ${s?'leur':'sa'} fiche, ${s?'les':'le'} mène jusqu’à ce plafond ; ou arrêtez-le à ${s?'ces murs':'ce mur'} (« Une partie »).`,'9.10.9.18.')}
   for(const{k,p}of G)for(const b of bati.niv[k].portes){if(b.hors)continue;const c=Pieces.deChaque(bati.niv[k].P,b),q=c.find(o=>o&&o!==p);if(!c.includes(p)||!q||q.garage)continue;
    if(sansPorte(b))dire(2,`${p.nom} : une ouverture sans porte donne sur ${q.nom?`« ${q.nom} »`:'le logement'}. Il y faut une porte étanche, munie d’un ferme-porte.`,'9.10.9.18. 4)');if(chambre_(q))dire(2,`${p.nom} : sa porte donne sur « ${q.nom} ». Une porte de garage ne donne jamais sur une pièce où l’on dort : passez par une entrée ou un corridor.`,'9.10.13.15. 2)')}}
  const froids=[...G.filter(({p})=>p.froid),...F],tiede=G.filter(({p})=>!p.froid),dit=froids.length>1?'les pièces non chauffées':froids.length?`${froids[0].p.garage?'le garage non chauffé':`« ${nom(froids[0].p)} », non chauffée`}`:'';
  if(logis&&chaud&&froids.length&&T.some(({p})=>!p.froid))dire(1,`Entre le logement et ${dit} : murs isolés comme ceux du dehors, RSI 4,31 au moins (5,11 à partir de 6000 degrés-jours), et planchers à RSI 5,20.${froids.some(({k,p})=>p.faces.some(f=>f.z>=0&&bati.niv[k].Z[f.z].e===3.5&&bati.niv[k].P.pieces.some(o=>!o.froid&&o.faces.some(v=>v.z===f.z))))?' Un mur de 2 × 4 rempli d’isolant n’y suffit pas à lui seul.':''}`,'tableau 9.36.2.6.-A');
  if(chaud&&tiede.length&&logis)dire(1,'Garage chauffé : RSI 3,5 au moins aux murs qui le séparent du logement, et 5,2 aux plafonds et aux planchers. Un garage sans chauffage se règle dans Construction.','9.36.2.6. 6)');
  const sans=T.filter(({k,p})=>chambre_(p)&&K.includes(k)&&!Pieces.dehors(p,bati.niv[k]).length);if(sans.length)dire(1,`${liste(sans.map(({k,p})=>p.nom+ou(k)))} : aucune fenêtre dessinée. Le Code veut du jour dans toutes les chambres, et une fenêtre ou une porte par où sortir, sauf si l’étage a sa propre issue.`,'9.7.2.3. et 9.9.10.1.')}
 // Les lucarnes : ce que leurs mesures ont de contraire au Code, puis ce que le fabricant des fermes doit savoir d'elles.
 if(partie().toit||K.includes(bati.der)){for(const T of bati.lucs)for(const a of avisLuc(T))if(a.a)dire(a.g,`Lucarne ${T.no} : ${a.t[0].toLowerCase()}${a.t.slice(1)}`,a.a);
  const L=lucB(),s=L.length>1;if(L.length)dire(1,`Lucarne${s?'s':''} ${liste(L.map(T=>T.no))} : ${s?'leur':'son'} poids et la neige qui s’amasse autour s’ajoutent aux charges du toit. À donner au fabricant des fermes avant qu’il les calcule ; l’attache ${s?'des lucarnes':'de la lucarne'} au toit reste à confirmer.`,'9.23.14.11.')}
 // Les terrasses : ce qui s'y voit du Code, la portée de leurs solives, leurs appuis. Puis les portes d'un étage qui n'ouvrent sur rien.
 {const L=K.length===ordre().length?terB():partie().ter,S=Normes.neige(etat.ville),noms=l=>[[l.filter(T=>!T.k),'Terrasse'],[l.filter(T=>T.k),'Balcon']].filter(([l])=>l.length).map(([l,n],i)=>`${i?n.toLowerCase():n}${l.length>1?'s':''} ${liste(l.map(T=>T.no))}`).join(', '),
   // Sans toit, basse, petite et libre de la maison : la seule que le Code laisse poser au-dessus du gel.
   libre=T=>T.seule&&!T.k&&T.aire/1550<=55&&T.bas-T.sol<=600/25.4,hors=L.filter(libre),gel=L.filter(T=>!libre(T)),n=hors.length>1;
  for(const T of L){const nom=`${T.nom} ${T.no}`,m=Normes.solive({S,h:T.v.hs,entraxe:T.v.ep});for(const a of avisTer(T))if(a.a)dire(a.g,`${nom} : ${a.t[0].toLowerCase()}${a.t.slice(1)}`,a.a);
   if(!m)dire(1,`${nom} : la neige de ${ville}, ${nf(S,1)} kPa, dépasse les tableaux du Code. Ses solives sont à faire calculer ; le plan les met comme pour 3 kPa.`,'9.4.2.3. 1)');
   else if(T.portee>m+.5)dire(2,`${nom} : des solives ${Terrasses.nomSolive(T.v.hs)} aux ${T.v.ep} po franchissent ${D.pieds(Math.floor(m))}, et le plan leur demande ${D.pieds(Math.round(T.portee))}. Prenez-les plus hautes ou plus serrées.`,'tableaux 9.23.4.2.-A, -D et -E')}
  if(L.length)dire(1,`${noms(L)} : la portée du bois traité incisé est plus courte que celle des tableaux du Code. À confirmer avec le fournisseur, comme ${L.length>1?'les poutres':'la poutre'}${L.some(T=>!T.seule)?' et l’attache de la lambourde':''}.`,'9.23.4.2.');
  if(gel.length)dire(1,`${noms(gel)} : ${gel.length>1?'leurs':'ses'} appuis vont sous le gel. Profondeur et capacité à confirmer avec l’installateur.`,'9.12.2.2.');
  if(hors.length)dire(1,`${noms(hors)} : ${n?'autoportantes, basses et sans toit, elles peuvent':'autoportante, basse et sans toit, elle peut'} se poser sans aller sous le gel, tant qu’${n?'elles ne touchent':'elle ne touche'} pas à la maison. Le sol peut alors ${n?'les':'la'} faire bouger.`,'9.12.2.2.')}
 for(const k of K)if(k&&k!==SS){const N=bati.niv[k],L=N.baies.filter(b=>!b.hors&&!b.bas&&b.t!=='garage'&&!bati.ter.some(T=>T.batie&&T.k===k&&T.i===b.i&&T.a<b.a+b.l&&T.b>b.a&&T.dessus>bati.infos[6+6*k]-600/25.4));
  if(L.length)dire(1,`${L.length>1?'Portes':'Porte'} du ${NIVEAU[k]}, ${L.length>1?'murs':'mur'} ${liste([...new Set(L.map(b=>D.lettre(N.c.noms[b.i])))])} : aucun balcon devant. Si ${L.length>1?'elles donnent':'elle donne'} à plus de 600 mm au-dessus d’une surface, il faut un garde-corps, ou un mécanisme qui limite l’ouverture à 100 mm.`,'9.8.8.1. 3)')}
 if(Normes.seisme(etat.ville))dire(1,`${ville} est en zone sismique forte : les panneaux de contreventement des murs sont à faire vérifier.${etat.E>16?` Aux ${etat.E} po, ils demandent 12,5 mm (1/2 po) ou la marque W24 : les 7/16 po du plan n’y suffisent pas.`:''}`,etat.E>16?'9.23.13. et tableau 9.23.13.6.':'9.23.13.');
 return r.sort((p,q)=>q.g-p.g)}
// ── Conformité ── Les règles sont dans conformite.js ; ici, ce que la page sait de la maison, en mesures simples, pour la partie `P` du bâtiment.
const TOUTE=()=>({K:ordre(),toit:true,tout:true});
// Ce bâtiment loge-t-il quelqu'un ? Une pièce nommée pour cela le dit. Sans noms, un bâtiment chauffé est une maison ; quand chaque pièce a le sien et qu'aucune ne sert
// à loger, c'est un bureau, un commerce ou un atelier, à moins d'agrandir un bâtiment existant.
function usageDit(){const L=toutesPieces().filter(({p})=>!p.garage),U=L.map(({p})=>p.nom?Conformite.usage(p.nom):null);if(!L.length)return'';if(U.some(u=>u?.loger))return'logement';
 return!etat.bat.chauffe?'':U.every(Boolean)&&!bati.ordre.some(k=>bati.niv[k].existants.some(Boolean))?'autre':'logement'}
function dossier({K,toit,tout,ter}=TOUTE()){
 const b=etat.bat,v=Normes.VILLES.get(etat.ville),sol=terrain(),pos=(N,i)=>D.lettre(N.c.noms[i]),ouvertures=(N,L)=>L.map(o=>({sorte:o.bas>0?'fenetre':o.t==='garage'?'garage':o.l>60?'patio':'porte',l:o.l,h:o.tete-o.bas,bas:o.bas,galerie:terB().some(T=>bati.niv[T.k]===N&&T.i===o.i&&T.a<=o.a+.5&&T.b>=o.a+o.l-.5)})),tous=toutesPieces(),G=tous.filter(({k,p})=>p.garage&&K.includes(k)),loge=tous.filter(({p})=>!p.garage),
  usage=usageDit(),logement=usage==='logement',SSk=K.includes(SS),sureau=K.includes(0)&&!sorteDe(0),moitie=K.includes(0)&&partiel(),etages=(k,z)=>etagesSur(k,[(z.x0+z.x1)/2,(z.y0+z.y1)/2]),long=(...P)=>i=>metre(...P)(i)[1]*12;
 const niveaux=K.map(k=>{const N=bati.niv[k],ss=k===SS,Z=N.Z.filter(z=>z.ok&&z.porteur),P=polyDe(k),h=poteauDe(k),g=gros(),de=(z,o)=>({b:o,z,...linteauDe(k,z,o)}),
   {n,g:sousGrenier}=ss?{n:0}:murCharge(k),
   L=[...(ss?[]:N.baies.filter(o=>!o.hors).map(o=>de(null,o))),...N.portes.filter(o=>!o.hors&&N.Z[o.c].porteur).map(o=>de(N.Z[o.c],o))].map(o=>({...o,max:Math.min(96.01,o.max)})),bons=L.filter(o=>o.b.l<=o.max+.01).sort((p,q)=>p.max-p.b.l-q.max+q.b.l),
   appui=ss&&bati.semelles.some(s=>s.k===SS&&s.C.some(c=>c.origine===Charges.OFFICE)),poutres=N.Z.filter(z=>z.ok&&z.poutre).map(z=>z.pt.h),groupes=new Map();
  for(const z of Z){const e=z.e===3.5?4:6,m=etages(k,z),c=[e,m,+recoitToit(z,k)].join('|');groupes.set(c,[...groupes.get(c)||[],String(z.k+1)])}
  // Pour un immeuble : les escaliers qui desservent le niveau, chacun dans son rectangle, ses coins et ses corridors.
  const cadre_=R=>({x0:Math.min(...R.map(r=>r.x0)),y0:Math.min(...R.map(r=>r.y0)),x1:Math.max(...R.map(r=>r.x1)),y1:Math.max(...R.map(r=>r.y1))}),
   issues=k?(ss?N.departs.map(E=>cadre_(E.corps)):N.venus.map(E=>cadre_(E.trous))):null,corridors=N.P.pieces.filter(p=>p.faces.length&&Conformite.usage(p.nom||'').corridor).map(p=>cadre_(p.faces.map(({s})=>({x0:Math.min(s[0],s[2]),y0:Math.min(s[1],s[3]),x1:Math.max(s[0],s[2]),y1:Math.max(s[1],s[3])}))));
  return{k,ss,issues,corridors,coins:P,dehors:terB().some(T=>T.k===k&&T.esc),nom:NIVEAU[k],du:plusieurs()?` du ${NIVEAU[k]}`:'',haut:hauteurDedans(k),cote:bati.infos[6+6*k]-sol,existant:N.existants.some(Boolean),
   sousPoutre:ss&&(appui||poutres.length)?hauteurDedans(k)-Math.max(...poutres,appui?9.25:0):null,
   pieces:N.P.pieces.filter(p=>!p.gaine).map(p=>{const q=Pieces.rectangle(p);return{nom:p.nom||'',chambre:chambre_(p),garage:!!p.garage,froid:!!p.froid,aire:p.aire,etroit:Math.min(q.w,q.h),baies:ouvertures(N,Pieces.dehors(p,N))}}),
   // Une porte de chambre ou de salle de bain : celle par où l'on y entre, pas celle de son placard, et la pièce d'où l'on entre.
   portes:N.portes.filter(o=>!o.hors&&o.n&&!sansPorte(o)).map(o=>{const c=Pieces.deChaque(N.P,o),u=c.map(p=>p&&!p.gaine?Conformite.usage(p.nom):null),placard=c.some(p=>!p||p.gaine||/garde-robe|placard|rangement|penderie|lingerie/i.test(p.nom));const bain=!placard&&u.some(q=>q?.bain),q=c[1-c.findIndex((p,i)=>bain?u[i]?.bain:p&&chambre_(p))],v=q&&Conformite.usage(q.nom),r=v?.corridor&&Pieces.rectangle(q);
    return{n:o.n,chambre:!placard&&c.some(p=>p&&chambre_(p))&&!u.some(q=>q?.bain)&&!c.every(p=>p&&chambre_(p)),bain,sur:v?{cle:k+'/'+N.P.pieces.indexOf(q),nom:q.nom,du:plusieurs()?` du ${NIVEAU[k]}`:'',large:r?Math.min(r.w,r.h)-1:v.bain||chambre_(q)?0:null}:null}}),
   poteaux:ss||!P.some((_,i)=>!N.existants[N.c.noms[i]])?null:{g,n:metre(contourDe(k))(2)[0],etages:n,sous:ditEtages(n,sousGrenier),max:Normes.poteaux({e:g,etages:n}),h,hMax:Normes.hautPoteaux({e:g,etages:n})},
   porteurs:[...groupes].map(([c,nos])=>{const[e,m,t]=c.split('|').map(Number);return{nos,e,etages:m,toit:!!t,max:Normes.poteaux({e,etages:m,dedans:true,toit:!!t}),h:h+Math.max(...Z.filter(z=>nos.includes(String(z.k+1))).map(z=>creux(N,z.i))),hMax:Normes.hautPoteaux({e,dedans:true})}}),
   linteaux:{n:L.length,bons:bons.length,pire:bons[0]&&{l:bons[0].b.l,max:bons[0].max,mur:bons[0].z?`mur porteur ${bons[0].z.k+1}`:`mur ${pos(N,bons[0].b.i)}`}},
   plancher:sorteDe(k)?{n:N.poutrelles.length,doubles:jumelees(k).size,portee:porteeMax(k),chevetre:Math.max(0,...N.chevetres.map(c=>Math.max(c.x1-c.x0,c.y1-c.y0))),appui:appuisCourts(k).length?null:epDe(k)-1.1875}:null,portesPar:sorteDe(k)?Z.map(z=>({no:String(z.k+1),soutenu:!!soutenu(z,k)})):[],
   escs:N.departs.map(E=>({large:E.large,r:E.r,giron:E.giron,n:E.n,volees:E.volees.map(v=>v.n),vers:NIVEAU[dessus(k)],palier:E.palier&&[E.palier.x1-E.palier.x0+(E.volees[0].u[0]?.75:0),E.palier.y1-E.palier.y0+(E.volees[0].u[1]?.75:0)]})),
   bas:N.c.noms.flatMap((l,i)=>{const p=N.profils[i],v=p&&!N.existants[l]?Hauteurs.bornes(p,N.long(i))[0]:1e9;return v<Normes.po(2.1)+2?[{nom:D.lettre(l),h:v}]:[]})}});
 // Le grenier aménagé est un étage de plus : une seule pièce, sans nom, et les fenêtres de ses pignons.
 const R=toit&&bati.grenier.fait?bati.grenier:null,sg=Grenier.surfaces(R),baies_=(R?.fenetres||[]).filter(Boolean).map(([l,h,bas])=>({sorte:'fenetre',l,h,bas,galerie:false}));
 if(R)niveaux.push({k:GR,rang:b.n,grenier:1,ss:false,issues:null,corridors:[],coins:[],dehors:false,nom:NIVEAU[GR],du:' du grenier',haut:R.haut,cote:R.sol+R.dessus-sol,existant:false,sousPoutre:null,pieces:[{nom:'',chambre:false,garage:false,froid:false,aire:sg.piece*144,etroit:Math.min(R.large,R.dedans),baies:baies_}],portes:[],poteaux:null,porteurs:[],linteaux:{n:0,bons:0,pire:null},plancher:null,portesPar:[],escs:[],bas:[]});
 // Chaque façade : percée ou non, et la part de sa longueur en bouts de mur assez larges pour la contreventer, là où le séisme compte.
 const facades=K.filter(k=>k!==SS).flatMap(k=>{const N=bati.niv[k],P=polyDe(k);return N.c.noms.flatMap((l,i)=>{if(N.existants[l])return[];const B=N.baies.filter(o=>!o.hors&&o.i===i).sort((p,q)=>p.a-q.a),L_=N.long(i),p=P[i],q=P[(i+1)%P.length],w=Math.hypot(q[0]-p[0],q[1]-p[1])||1,c=[(p[0]+q[0])/2-(q[1]-p[1])/w*12,(p[1]+q[1])/2+(q[0]-p[0])/w*12],n=etagesSur(k,c)+(Grenier.couvre(bati.grenier,c)?1:0);
   let s=0,plein=0;for(const o of[...B,{a:L_,l:0}]){if(o.a-s>=Normes.po(.75)-.01)plein+=o.a-s;s=Math.max(s,o.a+o.l)}
   return[{k,mur:D.lettre(l),du:plusieurs()?` du ${NIVEAU[k]}`:'',percee:B.length>0||!!R&&k===bati.der&&[0,1].some(j=>R.fenetres[j]&&R.murs[j]===i),part:plein/L_,exige:!Normes.seisme(etat.ville)||L_<48||!n&&B.some(o=>o.t==='garage')?0:[.25,.25,.4,.75][Math.min(3,n)]}]})});
 // L'enveloppe chauffée hors du sol : l'aire de ses murs, et celle de ses portes et de ses fenêtres.
 let murs=0,perce=0;for(const k of K){const N=bati.niv[k];for(const p of N.P.pieces){if(p.froid||p.garage&&!b.chauffe)continue;for(const f of p.faces)if(f.z<0)murs+=(f.a-f.de)*(k===SS?b.hors:hauteurDedans(k,p));for(const o of Pieces.dehors(p,N))if(o.t!=='garage')perce+=o.l*(o.tete-o.bas)}}
 if(R){murs+=(sg.bouts+sg.traits+sg.fenetres)*144;perce+=sg.fenetres*144}
 const office=K.flatMap(k=>{const q=bati.semelles.filter(s=>s.k===k&&s.C.some(c=>c.origine===Charges.OFFICE));if(!q.length)return[];const e=q.reduce((m,s)=>s.ecart>m.ecart?s:m),c=e.C.find(c=>c.origine===Charges.OFFICE);return[{k,ou:MOTS.appui(k),libre:e.ecart-3,max:Normes.poutre({plis:3,hauteur:9.25,solives:solivesSur(c,Charges.fin(c)).demi,planchers:e.planchers})||0,article:tableauPoutre(e.planchers)}]}),
  // Ce que le toit plat couvre de chauffé, à part de ce qu'un comble couvre.
  dessousPlat=bati.plat?Math.max(0,bati.toits.reduce((s,T)=>T.plat?s+T.plafond:s,0)-(b.chauffe&&froideur(bati.der)?.comble||0)):0,
  attenant=G.length>0&&loge.length>0&&logement,plafond=bati.toits.reduce((s,T)=>s+T.plafond,0)-(b.chauffe?bati.ordre.reduce((s,k)=>s+(froideur(k)?.comble||0),0):0)+isolerGrenier().comble;
 return{tout,logement,commerce:usage==='autre',cuisines:loge.filter(({p})=>Conformite.usage(p.nom).cuisine).map(({k})=>k),chauffe:!!b.chauffe,etages:etagesEnTout(),grenier:R&&{haut:R.haut,debout:Grenier.aireDebout(R)*144,plancher:sg.plancher*144,genoux:sg.genoux*144,entrait:R.entrait,arbaletrier:R.arbaletrier,fenetres:baies_},partiel:SSk&&partiel(),existant:niveaux.some(n=>n.existant),aire:bati.aire*144,batiment:Math.max(...bati.ordre.filter(k=>k!==SS).map(k=>bati.niv[k].aire))*144,ville:nomVille(),autre:etat.ville===Normes.AUTRE,sa:v?.Sa??0,dj:Conformite.degres(etat.ville),E:etat.E,gros:gros(),niveaux,facades,murs,perce,office,
  sol:{prof:FR_PROF[etat.sol.prof],ep:etat.sol.ep,portee:etat.sol.portee,ajouree:sorteDe(planchers()[0]??0)===1},
  lucarnes:(toit?lucB():[]).map(T=>{const S=Normes.neige(etat.ville);return{nom:T.no,seul:!!T.seul,pente:Math.round(T.s*120)/10,S,ch:T.v.ch,e:T.v.e,portee:T.v.portee,permis:T.v.permis,fenetre:T.fl,li:T.v.li,max:T.fl?Normes.linteauToit({S,c:T.v.li,bout:!T.seul}):0,clous:T.seul?0:Normes.clousEntrait({S,pente:T.s,large:T.l})}}),
  terrasses:(tout?terB():ter||[]).map(T=>({nom:`${T.nom.toLowerCase()} ${T.no}`,etage:T.k,haut:T.hauteur,garde:T.hgarde||0,seule:!!T.seule})),
  garage:G.length?{attenant,aire:G.reduce((s,{p})=>s+p.aire,0),haut:Math.min(...G.map(({k,p})=>hauteurDedans(k,p))),bas:bati.garage?.maison&&K.includes(0)?{d:b.dg,poteaux:poteauxGarage(1),joint:!sorteDe(0),froid:!b.chauffe||G.some(({k,p})=>!k&&p.froid)}:null,portes:G.flatMap(({k,p})=>bati.niv[k].portes.filter(o=>!o.hors).flatMap(o=>{const c=Pieces.deChaque(bati.niv[k].P,o),q=c.find(o=>o&&o!==p);return c.includes(p)&&q&&!q.garage?[{nom:q.nom||'',chambre:chambre_(q)}]:[]}))}:null,
  poutres:poutresDe(K).map(o=>{const q=poutreSelon(o.k,o.z);return{nom:`Poutre ${o.z.k+1}${plusieurs()?` du ${NIVEAU[o.k]}`:''}`,dit:o.z.dit,libre:q.libre,max:q.max,article:tableauPoutre(q.n)}}),
  toit:toit&&bati.toits.length?{...(bati.plat?{plat:{nom:ToitPlat.nomme(etat.plat,2),fermes:ToitPlat.mesure(etat.plat,'t')!==ToitPlat.EN_I,n:bati.plat.poutrelles.length,ep:bati.plat.entraxe,portee:bati.plat.portee,permise:bati.plat.permise,parapet:bati.plat.parapet,membrane:bati.plat.membrane,releve:bati.plat.releve,bord:bati.plat.couronnement,adosse:bati.plat.adosse,plafond:dessousPlat*144}}:{}),pentes:[...new Set(penches().flatMap(T=>Pentes.pentes(T.pans)))].sort((p,q)=>p-q),chevrons:bati.toits.filter(enChevrons).map(jugerSeule),fermes:bati.dispo.length,plafond:(plafond-dessousPlat)*144,avant:avantToits().length,...(bati.plafond.forme?{incline:{forme:Plafond.FORMES[bati.plafond.forme],pente:Plafond.ditPente(bati.plafond.pente),
   // Du dessous de l'entrait au panneau du toit, à la face intérieure du mur d'égout.
   vide:bati.plafond.toit/12*epDe(bati.der)+3.5*Math.hypot(1,bati.plafond.toit/12)}}:{})}:null,
  beton:SSk?{haut:b.beton,ep:b.ep,hors:b.hors,tour:bati.niv[SS].E.neuf,semelle:semelleMur()?.ep||4,choisie:semelleChoisie(),...Normes.beton({haut:b.beton,ep:b.ep,hors:b.hors}),max10:Normes.beton({haut:b.beton,ep:10,hors:b.hors}).max20}:null,
  fondations:SSk||K.includes(0)&&(!b.ss||partiel()),dalle:SSk||sureau||moitie||K.includes(0)&&garageSeul(),filante:SSk?Normes.filante({...surSemelle(),ep:b.ep}):null,
  boulons:[...(SSk?[SS]:[]),...(sureau?[0]:[])].reduce((s,k)=>{const N=boisDe(bati.niv[k]);return s+Normes.boulons(N.c.noms.filter(l=>!N.existants[l]).map(l=>N.r.L[N.r.cote.indexOf(l)]),etagesEnTout())},0)+(moitie||K.includes(0)&&garageSeul()?Normes.boulons(horsSS(),etagesEnTout()):0),
  // Le bois couché sur le béton, et sa hauteur au-dessus du sol.
  lisses:[...(SSk?[{nom:'les murs de béton',l:long(plancherDe(0))(20),h:b.hors},{nom:'la dalle du sous-sol',l:long(dedansDe(SS))(1),h:0}]:[]),...(K.includes(0)&&bati.garage?.maison?[{nom:'la dalle du garage',l:bati.garage.tour*12,h:-b.dg-sol}]:[]),...[sureau||moitie?(sureau?long(contourDe(0),dedansDe(0))(1):horsSS().reduce((s,v)=>s+v,0))-(bati.garage?.maison?bati.garage.tour*12:0):0].filter(l=>l>1).map(l=>({nom:'la dalle',l,h:bati.infos[6]-sol}))],
  comptes:{semelles:[...bati.semelles.filter(s=>K.includes(s.k)||s.k===SS&&K.includes(0)).reduce((m,s)=>{const c=s.c?`${s.c}|${s.ep}`:'0|0';return m.set(c,(m.get(c)||0)+1)},new Map())].map(([c,n])=>{const[q,ep]=c.split('|').map(Number);return{n,c:q,ep}}),
   colonnes:metre(...planchers().filter(k=>K.includes(k)).map(plancherDe))(29)[0]+K.flatMap(k=>bati.niv[k].Z).filter(z=>z.ok&&z.poutre&&z.pt.c===0).reduce((s,z)=>s+z.colonnes.length,0),cales:planchers().filter(k=>K.includes(k)).reduce((s,k)=>s+cales(k),0)}}}
const conformite=(P=TOUTE())=>!bati||!etat.forme?[]:Conformite.relever({...dossier(P),constats:constats(P.K)}),
 // L'article du Code, et la fiche technique de GCR qui en traite, d'un seul tenant. Un nombre garde son unité au bout d'une ligne.
 referer=p=>insecable(p.article)+(p.fiche?` · <span class="fiche">fiche GCR ${p.fiche}</span>`:''),uni=t=>insecable(mesure_(t)).replace(/(\d) (?=(mm|m|m²|kPa|MPa|%)(?![\wà-ÿ²]))/g,'$1\u00a0');
// Les mêmes points pour les PDF, avec ce qui se vérifie au chantier.
// Ce qui se juge à 3 kPa tant qu'on ne connaît pas la neige.
const jugesA3=()=>ordre().some(k=>bati.niv[k].T?.length)?'les linteaux et les solives de terrasse':'les linteaux';
function codeDe(P){const v=Normes.VILLES.get(etat.ville),L=conformite(P).map(p=>({...p,quoi:uni(p.quoi),plan:uni(p.plan),exige:uni(p.exige),dit:uni(p.dit)}));return{liste:L,partie:P.nom,bilan:Conformite.bilan(L),etapes:L.length?Conformite.chantier(dossier(P)).map(e=>({...e,lignes:e.lignes.map(l=>({...l,dit:uni(l.dit)}))})):[],
 neige:uni(v?`${neigeA(v)}, soit ${nf(Normes.neige(etat.ville),1)} kPa sur le toit avant les accumulations.`:(etat.ville?'Charges de neige à saisir':'Municipalité à choisir')+` : ${jugesA3()} sont jugés pour 3 kPa de neige, la colonne la plus sévère du Code.`)}}
// Les charges de neige d'une municipalité, celles du tableau ou celles qu'on a saisies. Une valeur hors des bornes reste à l'écran, mais ne sert pas.
const kpa=v=>nf(v,Math.abs(v*10-Math.round(v*10))<1e-6?1:2),neigeA=v=>`Neige${v.nom?` à ${v.nom}`:''}${v.saisie?', charges saisies':''} : Ss ${kpa(v.Ss)} kPa, Sr ${kpa(v.Sr)} kPa`,BORNES_NEIGE={Ss:[1,12],Sr:[0,2]},
 lireNeige=(c,t)=>{const v=/\d/.test(t)?parseFloat(t.replace(',','.').replace(/[^\d.]/g,'')):NaN,[a,b]=BORNES_NEIGE[c];return v>=a&&v<=b?Math.round(v*100)/100:null};
function reglerNeige(){const n=etat.neige,A=document.activeElement;$('m-neige').hidden=etat.ville!==Normes.AUTRE;if($('n-ville')!==A)$('n-ville').value=n?.nom||'';
 for(const[i,c]of[['n-ss','Ss'],['n-sr','Sr']])if($(i)!==A&&(n?.[c]!=null||!$(i).value||lireNeige(c,$(i).value)!=null))$(i).value=n?.[c]!=null?String(n[c]).replace('.',','):'';
 const faux=[['n-ss','Ss'],['n-sr','Sr']].filter(([i,c])=>$(i).value.trim()&&lireNeige(c,$(i).value)==null),m=$('n-neige');for(const i of['n-ss','n-sr'])$(i).setAttribute('aria-invalid',faux.some(([j])=>j===i));m.classList.toggle('faux',!!faux.length);
 m.textContent=faux.length?insecable(faux.map(([,c])=>`${c} se donne en kPa, de ${BORNES_NEIGE[c].join(' à ')}.`).join(' ')):'Ces deux charges se demandent au service des permis de la municipalité, ou à Environnement et Changement climatique Canada.'}
let points_=[];
function selonLeCode(){const P=points_=conformite(),T=Conformite.horsChamp(P),v=Normes.VILLES.get(etat.ville),n=P.filter(p=>p.etat==='ok').length,dire=t=>html_(uni(t)),li=p=>`<li${p.etat==='faux'?' class="faux"':p.etat==='ok'?' class="suit"':''}>${p.quoi?`<b>${dire(p.quoi)}</b>`+dire(p.dit.slice(p.quoi.length)):dire(p.dit)} <small>${referer(p)}</small>${p.corrige?`<button class="bouton" data-corrige="${html_(p.id)}">Corriger : ${insecable(mesure_(p.corrige.dit))}</button>`:''}</li>`;
 $('code-titre').textContent=insecable('Conformité : '+Conformite.bilan(P));$('code').classList.toggle('grave',!!T||P.some(p=>p.etat==='faux'));
 const parSujet=e=>Conformite.groupes(P.filter(p=>p.etat===e&&p!==T)).map(g=>`<h4>${g.titre}</h4><ul>${g.points.map(li).join('')}</ul>`).join(''),F=P.filter(p=>p.etat==='faux');
 $('code-liste').innerHTML=(T?`<ul>${li(T)}</ul>`:'')+(F.length?`<ul>${F.map(li).join('')}</ul>`:'')+parSujet('voir');$('code-respecte').hidden=!n;$('code-combien').textContent=`Ce qui est respecté : ${n} point${n>1?'s':''}`;
 $('code-ok').innerHTML=parSujet('ok');
 $('code-neige').textContent=uni(v?`${neigeA(v)}. Soit ${nf(Normes.neige(etat.ville),1)} kPa sur le toit, avant les accumulations.`:(etat.ville?'En attendant les deux charges de neige, ':'Sans municipalité, ')+`${jugesA3()} sont jugés pour 3 kPa de neige, la colonne la plus sévère du Code.`)}
// Un point se corrige d'un seul réglage, et seulement quand on le demande : « Annuler » ramène le plan d'avant.
const CORRIGER={E:c=>{etat.E=c.v},semelle:c=>{etat.bat={...etat.bat,sl:c.l,se:c.v}},beton:c=>{etat.bat={...etat.bat,beton:c.v}},ep:c=>{etat.bat={...etat.bat,ep:c.v}},pente:c=>{if(etat.S===c.de)etat.S=c.v;if(etat.Sb===c.de)etat.Sb=c.v;if(etat.pentes?.p===c.de)etat.pentes={...etat.pentes,p:c.v}},large:c=>{const E=bati.niv[c.k].departs[c.i||0];poserEsc(c.k,E.rang,{...E.src,p:partDe(E.c),large:c.v,auto:0})}};
$('code').onclick=e=>{const c=points_.find(p=>p.id===e.target.closest('[data-corrige]')?.dataset.corrige)?.corrige;if(!c)return;if(choisie||cible)fermerClavier();CORRIGER[c.cle](c);montrer();calculer();memoriser();annoncer(`Corrigé : ${c.dit}.`,'Annuler',()=>revenir(passe,futur))};
// ── Comparer les entraxes ── La même maison, bâtie à un autre entraxe dans une zone à part, puis mesurée comme celle du plan : ni le plan, ni l'image, ni la
// commande n'en savent rien tant qu'on ne garde pas l'autre. La zone se réserve à la première demande.
function auBanc(E,f){
 const B=bati,o=Float32Array.from(B.o),z=mem.banc||={n:CP,p:reserver(mem.tp*CP),i:reserver(4*INFOS)};o[1]=E;
 F(mem.c,B.contour.length).set(B.contour);U(mem.g,B.drapeaux.length).set(B.drapeaux);F(mem.b,B.bt.length).set(B.bt);F(mem.k,B.ct.length).set(B.ct);F(mem.s,B.et.length).set(B.et);F(mem.o,o.length).set(o);
 const batir=()=>{empans=null;return x.c_batir(mem.c,B.contour.length,mem.g,B.drapeaux.length,mem.b,B.bt.length,mem.k,B.ct.length,mem.s,B.et.length,mem.o,o.length,z.p,z.n,z.i,usine()?INFOS:97)};
 let n=batir();if(n>z.n){x.blood_free(z.p,mem.tp*z.n);z.n=n+2000;z.p=reserver(mem.tp*z.n);n=batir()}F(mem.o,o.length).set(B.o);
 const plan=[mem.p,pieces];[mem.p,pieces]=[z.p,n];try{return f(E)}finally{[mem.p,pieces]=plan}}
// Ce que la comparaison retient d'une maison : les poteaux et le bois de ses murs, murs de bout du grenier compris, comme aux quantités, et sa commande par article.
const releve=E=>{const K=bati.ordre,q=metre(...K.filter(k=>k!==SS).map(contourDe),...K.flatMap(mursDe),...(bati.grenier.fait?[BOUTS_G]:[]));return{E,poteaux:q(2)[0],petits:q(4)[0],pmp:[1,2,3,4,5,6,7,16].reduce((s,i)=>s+q(i)[2],0),groupes:parFormules()?[]:parArticle({K,toit:true,tout:true,ter:terB(),nom:''},{})}};
// Le tableau se fait à l'ouverture, et se refait quand la maison change, une fois le doigt levé. Jusque-là, l'ancien pâlit.
function comparer(maintenant){
 clearTimeout(comparer.z);if(!bati||!etat.forme)return;const plan=bati.o[1],E=Comparer.entraxes(plan),corps=$('co-corps');$('co-titre').textContent=`Comparer ${liste(E.map(String))} po`;if(!$('comparer').open)return;
 if(!maintenant){corps.classList.add('vieux');comparer.z=setTimeout(comparer,250,true);return}
 const q=dossier({K:bati.ordre,toit:true,tout:true}),hauts=constats(bati.ordre).filter(c=>c.g===1&&c.a===Comparer.TABLEAU).map(c=>c.t),cols=E.map(e=>({...(e===plan?releve(e):auBanc(e,releve)),verdict:Comparer.juger(q.niveaux,e,hauts)}));
 corps.innerHTML=Comparer.rendre({plan,cols,fige:fautes.length>0,perte:etat.perte.bois,formules:parFormules(),usine:usine(),logement:q.logement&&q.chauffe&&q.niveaux.some(n=>n.poteaux),nattes:q.chauffe,dehors:q.niveaux.some(n=>n.poteaux),seisme:Normes.seisme(etat.ville)?nomVille():''},t=>html_(uni(t)));corps.classList.remove('vieux')}
$('comparer').ontoggle=()=>comparer(true);
$('comparer').onclick=e=>{const E=+(e.target.closest('[data-garde]')?.dataset.garde||0);if(!E)return;if(choisie||cible)fermerClavier();
 // La maison vient peut-être de changer : le Code se relit avant de garder.
 if($('co-corps').classList.contains('vieux')){comparer(true);if(!$('co-corps').querySelector(`[data-garde="${E}"]`))return}
 etat.E=E;montrer();calculer();memoriser();$('co-titre').focus({preventScroll:true});annoncer(`Poteaux aux ${E} po.`,'Annuler',()=>revenir(passe,futur))};
// Un mur porteur du niveau du dessous passe-t-il sous celui-ci ?
const porteAuDessous=(z,k)=>{const N=bati.niv[dessous(k)];return!!N&&N.Z.some(w=>w.ok&&(w.porteur||w.poutre)&&Math.abs(w.u[0]*z.u[1]-w.u[1]*z.u[0])<.01&&Math.abs((z.x0-w.x0)*w.m[0]+(z.y0-w.y0)*w.m[1])<6)};
const vueDe=M=>M.z?(M.z.u[0]>.5?'Vue du bas du plan':'Vue de la droite du plan'):'Vue de l’extérieur';
// Le module numérote les murs par niveau, 256 par 256.
// Chaque pièce : genre, début, fin, bas et haut au bout gauche, retrait, longueur, puis bas et haut au bout droit.
// La première et la dernière pièce de chaque mur, trouvées une seule fois : un mur ne se cherche plus dans tout le bâtiment. Se refait dès que le module bâtit.
let empans=null;
function empan(no){if(empans?.p!==mem.p||empans.n!==pieces){const pas=mem.tp/4,E=U(mem.p,pieces*pas),M=new Map();for(let i=0,o=45;i<pieces;i++,o+=pas){const e=M.get(E[o]);if(e)e[1]=i;else M.set(E[o],[i,i])}empans={p:mem.p,n:pieces,M}}
 const[a,b]=empans.M.get(no)||[0,-1];return[mem.p+a*mem.tp,b-a+1]}
function elevation(i,k=etat.niv,N=bati.niv[k]){const c=angles_()?9:7,np=x.c_elevation(...empan(256*k+i),256*k+i,mem.e,42000),v=F(mem.e,np*c).slice();const l=Array.from({length:np},(_,j)=>c>7?v.subarray(j*9,j*9+9):Float32Array.of(...v.subarray(j*7,j*7+7),v[j*7+3],v[j*7+4]));
 // Le béton se coule d'un seul tenant : aux coins, chaque élévation va d'un bout à l'autre du mur.
 if(k===SS&&i<N.n){const L=N.L[i],e=etat.bat.ep+.1;for(const p of l){if(p[1]<e)p[1]=0;if(p[2]>L-e)p[2]=L}}return l}
// Liste de coupe : pièces identiques regroupées.
const largeurDe=(q,M)=>q[0]===5&&q[4]-q[3]>5?10:q[0]===16||(M.z?M.z.e:etat.bat.murs)===3.5?4:6;
const TETE_DITE='Tête d’ouverture',porte_=M=>!M.z||M.z.porteur;
function coupe(p,M){const g=new Map(),O=[7,1,2,3,5,28,6,4,16];for(const q of p){const c=q[0]+'|'+largeurDe(q,M)+'|'+Math.round(q[6]*16);const o=g.get(c)||{g:q[0],w:largeurDe(q,M),l:q[6],n:0};o.n++;g.set(c,o)}
 return[...g.values()].sort((a,b)=>O.indexOf(a.g)-O.indexOf(b.g)||b.l-a.l).map(o=>({nom:o.g===28?'Linteau composite, à confirmer':`${o.g===5&&o.w<10&&porte_(M)?TETE_DITE:NOMS[o.g]} 2 × ${o.w}`,n:o.n,l:o.l,long:o.l>=96?D.pieds(o.l):D.pouces(o.l)}))}
// ── Murs préfabriqués ── Un mur monté en usine part en sections, à la longueur et à la hauteur du camion. Le moteur choisit les joints, ou prend ceux
// qu'on a saisis. `INFOS` : la place, en nombres, de ce que le moteur rend avec la maison, joints compris.
const INFOS=16384,usine=()=>!!etat.bat.usine,enSections=(M,k)=>usine()&&M?.i!=null&&!M.existant&&!M.z?.poutre&&(k!==SS||!!M.z),rond16=v=>D.pieds(Math.round(v*16)/16);
// Les joints saisis d'un mur, ou rien quand le moteur les choisit ; puis ceux qui sont faits, du bout gauche.
const jointsDits=(M,k=etat.niv,l=etat.mur)=>(M.z?M.z.src.j:etat.niveaux[k].joints?.[l])??null,jointsDe=(M,k=etat.niv)=>bati.niv[k].joints[M.i]||[];
const ouverturesDe=(M,N)=>[...N.baies,...N.portes].filter(b=>b.i===M.i&&!b.hors).sort((a,b)=>a.a-b.a);
// Une feuille en pente, au-dessus de la sablière : le module n'en dit pas la place le long du mur, elle se lit sur le solide, tranche par tranche.
function feuilleEnPente(R,o,[ux,uy,x0,y0],sol){
 const S=[0,3].flatMap(i=>[1,4].map(j=>(R[o+32+i]-x0)*ux+(R[o+32+j]-y0)*uy)),a=Math.min(...S),b=Math.max(...S),n=48;let aire=0;
 for(let j=0;j<n;j++){const s=a+(b-a)*(j+.5)/n;let h=R[o+37],l=R[o+34];for(let f=o;f<o+24;f+=3){const z=(R[o+24+(f-o)/3]-R[f]*(x0+ux*s)-R[f+1]*(y0+uy*s))/R[f+2];if(R[f+2]>.01)h=Math.min(h,z);else if(R[f+2]<-.01)l=Math.max(l,z)}aire+=Math.max(0,h-l)*(b-a)/n}
 return[a,b,aire,R[o+34]-sol,R[o+37]-sol]}
// Les sections d'un mur, avec leurs pièces ; rien quand il se monte sur place. Le calcul se garde avec la maison.
function sectionsDe(M,k=etat.niv){
 if(!enSections(M,k))return null;const N=bati.niv[k],C=N.sections||=new Map();if(C.has(M.i))return C.get(M.i);
 // Les panneaux de chaque mur, tels que le module les a posés : départ, arrivée, surface, pied et tête. Ceux qui commencent plus haut que le bois du mur
 // tiennent à la ferme ou aux poteaux du pignon, et ne partent pas avec lui.
 if(!bati.feuilles){const pas=mem.tp/4,R=F(mem.p,pieces*pas),E=U(mem.p,pieces*pas),L=bati.feuilles=new Map();for(let o=0;o<pieces*pas;o+=pas)if(E[o+41]===10&&bati.niv[E[o+45]>>8]){const no=E[o+45],n=no>>8;if(!L.has(no))L.set(no,[]);L.get(no).push(R[o+47]>R[o+46]?[R[o+46],R[o+47],(R[o+47]-R[o+46])*(R[o+49]-R[o+48]),R[o+48],R[o+49]]:feuilleEnPente(R,o,axe(no&255,bati.niv[n]),bati.infos[6+6*n]))}}
 const Q=elevation(M.i,k),G=Sections.pignon(Q),cime=Math.max(...Q.filter(q=>!G.has(q)).flatMap(q=>[q[4],q[8]])),T=bati.feuilles.get(256*k+M.i)||[],S=Sections.decouper({nom:M.nom,interieur:!!M.z,pieces:Q,panneaux:T.filter(f=>f[3]<cime-1),joints:N.joints[M.i],ouvertures:ouverturesDe(M,N),large:M.z?M.z.e:epDe(k)});
 S.couvre=T.reduce((s,f)=>f[3]<cime-1?s:s+f[2],0)/144;C.set(M.i,S);return S}
const toutesSections=(K=bati.ordre)=>K.flatMap(k=>bati.niv[k].tous.flatMap(M=>(sectionsDe(M,k)?.sections||[]).map(s=>({s,M,k,d:Sections.defauts(s,etat.bat)}))));
// Ce qui ne passe pas dans le camion, en une phrase.
function horsCamion(L){const dit=(c,mot,b=c)=>{const l=L.filter(o=>o.d.includes(c)).map(o=>o.nom);return l.length?[`${liste(l)} ${l.length>1?'ont':'a'} plus de ${D.pieds(etat.bat[b])} de ${mot}`]:[]},T=[...dit('long','long'),...dit('haut','haut'),...dit('panneaux','haut, panneaux compris','haut')];return T.length?`Transport : ${T.join(' ; ')}.`:''}
const transport=K=>usine()?horsCamion(toutesSections(K).filter(o=>o.d.length).map(o=>({d:o.d,nom:o.s.nom+(plusieurs()?` (${COURT[o.k]})`:'')}))):'';
// Ce que fait le choix des linteaux sur ce bâtiment-ci : dans un mur de 8 pi, celui d'une ouverture ordinaire touche à la fois la sablière et l'ouverture.
function ditLinteaux(){
 const N=bati?bati.ordre.map(k=>[k,bati.niv[k]]):[],L=N.flatMap(([k,n])=>[...(k===SS?[]:n.baies.map(b=>[b,n.profils[b.i]])),...n.portes.filter(b=>n.Z[b.c]?.porteur).map(b=>[b,n.profils[b.i]])]).filter(([b])=>!b.hors),h=L.filter(([b])=>leve(b)).length,penche=L.some(([,p])=>p&&!Hauteurs.plat(p));
 $('n-lin').textContent=insecable(!etat.bat.lin?'Posés à l’ouverture, avec de petits poteaux au-dessus, jusqu’à la sablière.':`Collés sous la sablière des murs porteurs : une ouverture se hausse ou se baisse ensuite sans toucher au linteau.${L.length&&!h?' Ici, les murs ne laissent pas de place entre les deux : le linteau touche aussi l’ouverture.':penche?' Dans un mur en angle, ils restent à l’ouverture.':''}`)}
function ditUsine(){
 const b=etat.bat;$('m-usine').hidden=$('n-usine').hidden=!b.usine;$('m-etiquettes').hidden=true;if(!b.usine)return;for(const c of['long','haut'])$('b-'+c).lastElementChild.textContent=D.pieds(b[c]);
 const L=etat.forme&&bati?toutesSections():[];$('m-etiquettes').hidden=!L.length||$('f-pdf').hidden;const lourde=L.reduce((m,o)=>o.s.poids>(m?.s.poids||0)?o:m,null);
 $('n-usine').textContent=insecable(lourde?`${L.length} section${L.length>1?'s':''} de mur à transporter ; la plus lourde, ${lourde.s.nom}${plusieurs()?` (${COURT[lourde.k]})`:''}, pèse environ ${nf(lourde.s.poids)} lb. Les joints se règlent dans la fiche de chaque mur.`:'Les murs plus longs se coupent en sections, hors des ouvertures.')}
function ficheSections(M,k){
 const S=sectionsDe(M,k)?.sections,vu=!!S?.length;$('m-sections').hidden=!vu;if(!vu)return;const J=jointsDe(M,k),f=S.map(s=>Sections.defauts(s,etat.bat)),dits=jointsDits(M,k),perdus=(dits||[]).filter(s=>!J.some(j=>Math.abs(j-s)<.1)),td=(trop,v)=>`<td${trop?' class="trop"':''}>${v}</td>`;
 // La hauteur se dit une fois, dans le titre, quand toutes les sections ont la même.
 const H=[...new Set(S.map(s=>rond16(s.haut)))],une=H.length<2;$('se-titre').textContent='Sections'+(une?`, ${H[0]} de haut`:'');$('se-hauteur').hidden=une;
 $('se-liste').innerHTML=S.map((s,i)=>`<tr><th scope="row">${s.nom}</th>${td(f[i].includes('long'),rond16(s.long))}${une?'':td(f[i].some(c=>c!=='long'),rond16(s.haut))}<td>${nf(s.poids)} lb</td></tr>`).join('');
 $('se-joints').innerHTML=J.map((s,j)=>S[j+1]?`<div class="baie"><b>Joint ${S[j].nom} et ${S[j+1].nom}</b><button data-x="${j}" aria-label="Retirer ce joint">×</button><div><button data-j="${j}"><small>du ${M.z?'bout '+boutGauche(M.z):'coin gauche'}</small>${rond16(s)}</button></div></div>`:'').join('');
 $('se-auto').hidden=!dits;$('se-alerte').textContent=insecable([horsCamion(S.map((s,i)=>({nom:s.nom,d:f[i]}))),perdus.length?`Pas de joint à ${liste(perdus.map(rond16))} : ${perdus.length>1?'ils tombent':'il tombe'} dans une ouverture, contre une poutre, ou trop près d’un coin.`:''].filter(Boolean).join(' '));
 $('se-note').textContent=insecable('Poids approximatif, panneaux compris. Le rang du haut de la sablière se pose au chantier, par-dessus les joints.'+(sectionsDe(M,k).pignon.length?' Le pignon se monte ensuite, sur ce rang.':''))}
// Le mur tel que `Sections` le regarde pour savoir où couper.
const coupable=M=>{const S=sectionsDe(M).sections;return{g:S[0].de,d:S.at(-1).a,L:M.L,ouvertures:ouverturesDe(M,bati.ici),porteur:!M.z||M.z.porteur,poches:Sections.poches(elevation(M.i,etat.niv),etat.E)}},
 ditPoches=mur=>mur.poches.length?'dans une ouverture ni contre une poutre':'dans une ouverture';
function poserJoints(M,J){const l=J&&[...J].sort((a,b)=>a-b);if(M.z)changer(M.z.k,q=>{if(l)q.j=l;else delete q.j});else{const k=etat.niv,v=Array.from({length:resolu.L.length},(_,i)=>etat.niveaux[k].joints?.[i]??null);v[etat.mur]=l;poser(k,{joints:v.some(Boolean)?v:null})}}
// Un joint saisi se fait là où on l'a dit, sauf dans une ouverture, contre une poutre ou à moins de 2 pi d'un coin ou d'un autre joint : la page propose
// alors la place voisine.
function deplacerJoint(j,v){
 const l=etat.mur,n=etat.niv,M=bati.tous[l],mur=coupable(M),autres=jointsDe(M).filter((_,i)=>i!==j);
 if(Sections.possible(v,mur)&&autres.every(a=>Math.abs(a-v)>=24-.01)){poserJoints(M,[...autres,v]);return}
 const p=Sections.proche(Sections.places(mur,etat.E,autres),v);
 annoncer(`Pas de joint à ${D.pieds(v)} : il en faut 2 pi entre un joint et un coin ou un autre joint, et rien ${ditPoches(mur)}.`,p!=null?`Mettre à ${D.pieds(p)}`:'',()=>{if(etat.niv!==n||etat.mur!==l)return;poserJoints(bati.tous[l],[...autres,p]);calculer();memoriser()})}
$('m-sections').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.j!=null){clavier({joint:+b.dataset.j});return}if(cible||choisie)fermerClavier();const M=bati.tous[etat.mur],J=jointsDe(M);
 if(b.dataset.x!=null)poserJoints(M,J.filter((_,j)=>j!==+b.dataset.x));else if(b.id==='se-auto')poserJoints(M,null);
 else{const mur=coupable(M),P=Sections.places(mur,etat.E,J),v=[...sectionsDe(M).sections].sort((a,b)=>b.long-a.long).map(s=>Sections.proche(P.filter(p=>p>s.de&&p<s.a),(s.de+s.a)/2)).find(v=>v!=null);
  if(v==null){annoncer(`Pas de place pour un joint de plus dans le mur ${M.nom} : il faut 2 pi entre deux joints, et rien ${ditPoches(mur)}.`);return}poserJoints(M,[...J,v])}
 calculer();memoriser()};
$('m-semelle').onclick=e=>{const b=e.target.closest('button');if(b)clavier({semelle:b.id.slice(2)})};
const BORNES_SEMELLE={sl:[8,60],se:[4,24]};
// Le recul de la charpente ne se règle que là où la page coule du béton. Le mur A donne l'exemple : ce que fait sa charpente, et ce que fait le béton dessous.
function reglerDebord(presse){
 const d=debord(),autre=![0,RECUL].includes(d),la=coule();$('l-debord').hidden=$('n-debord').hidden=!la;$('m-debord').hidden=!la||!autre;$('l-face').hidden=!la||!d;if(!la)return;
 presse('b-debord',autre?-1:d);presse('b-face',etat.bat.cotes?1:0);$('b-debord-po').lastElementChild.textContent=D.pouces(d);
 const r=etat.forme&&bati?.emprise?.r,i=r?r.cote.findIndex(l=>!existe(0,l)):-1,ou=etat.bat.ss?etat.forme&&bati&&partiel()?'Le béton, sous-sol et dalle, dépasse':'Le béton du sous-sol dépasse':'La dalle dépasse';
 $('n-debord').textContent=insecable(mesure_(d?`${ou} les poteaux de ${D.pouces(d)} sur tout le tour${etat.forme&&resolu?.L.some((_,i)=>existe(0,i))?', sauf contre le bâtiment existant':''} : le panneau isolant arrive à fleur.${i<0?'':` Mur ${D.lettre(r.cote[i])} : ${[resolu.L[r.cote[i]],r.L[i]].map(v=>D.pieds(v).replace(/ /g,'\u00a0')).join(' de charpente, ')} de béton.`}${resteAppui()}`:'Les poteaux sont à la face du béton.'))}
function reglerSemelle(){const b=etat.bat;if(!b.ss)return;for(const c of['sl','se']){const s=$('b-'+c).lastElementChild;s.textContent=b[c]?D.pouces(b[c]):'à choisir'}
 const s=bati?semelleChoisie():null,c=bati?semelleCode():null;$('n-semelle').classList.toggle('faux',!!s?.petite);$('n-semelle').textContent=insecable(`Hauteur coulée sur la semelle ; la dalle de 4 po en cache le pied. ${s?s.petite?`Cette semelle est trop petite : ${ditFilante().split('petite, ')[1]}, sur un sol ordinaire.`:'Armature et drainage restent à confirmer.':`Pour un sol ordinaire, le Code demande ${c?`au moins ${c.l} × ${c.ep} po`:'un calcul'}. Armature et drainage restent à confirmer.`}`)}
$('m-usine').onclick=e=>{const b=e.target.closest('button');if(b)clavier({camion:b.id.slice(2)})};
// Sur le plan, un trait en travers du mur à chaque joint.
function tracerJoints(pt){const N=bati.ici;for(const M of N.tous){if(M.i==null||!N.joints?.[M.i])continue;const[ux,uy,x0,y0]=axe(M.i,N),e=Math.max(M.z?M.z.e:epDe(etat.niv),(M.z?3:G.ep)/G.z),d=3/G.z,p=(s,t)=>pt([x0+ux*s-uy*t,y0+uy*s+ux*t]);
 for(const s of N.joints[M.i])if(s<(N.long?.(M.i)??M.L)){const a=p(s,-d),b=p(s,e+d);svg.append(el('line',{class:'joint',x1:a[0],y1:a[1],x2:b[0],y2:b[1]}))}}}
// Le plan des sections d'un niveau, pour les fiches : où va chacune, ce qu'elle mesure et ce qu'elle pèse, et le bois à poser par-dessus les joints, mur par mur, de gauche à droite.
function planSections(k){
 const N=bati.niv[k],joints=[],marques=[],L=[],haute=[],P=[];
 for(const M of N.tous){const S=sectionsDe(M,k);if(!S?.sections.length)continue;const[ux,uy,x0,y0]=axe(M.i,N),e=M.z?M.z.e:epDe(k),p=(s,t)=>[x0+ux*s-uy*t,y0+uy*s+ux*t];
  for(const s of jointsDe(M,k))joints.push([p(s,-2),p(s,e+2)]);
  for(const s of S.sections){marques.push({nom:s.nom,c:p((s.de+s.a)/2,e/2),u:[ux,uy],n:[uy,-ux],l:s.long,e,interieur:!!M.z});L.push({nom:s.nom,long:rond16(s.long),haut:rond16(s.haut),lb:s.poids,poids:`${nf(s.poids)} lb`,n:s.ouvertures.length,trop:Sections.defauts(s,etat.bat)})}
  if(S.pignon.length)P.push(M.nom);
  if(S.haute.length)haute.push({mur:M.nom,interieur:!!M.z,bois:`2 × ${largeurDe(S.haute[0],M)}`,l:[...S.haute].sort((a,b)=>a[1]-b[1]).map(q=>q[6])})}
 return L.length?{joints,marques,liste:L,poids:nf(L.reduce((s,o)=>s+o.lb,0)),camion:`${D.pieds(etat.bat.long)} de long et ${D.pieds(etat.bat.haut)} de haut`,haute:haute.map(o=>({...o,dit:o.l.map(rond16)})),
  pignon:P.length?`${P.length>1?'Les pignons des murs':'Le pignon du mur'} ${liste(P)} se monte${P.length>1?'nt':''} aussi au chantier, sur ce rang : ${P.length>1?'chacun':'il'} a sa fiche.`:''}:null}
// Une section, comme un mur à part : ses pièces et ses ouvertures se mesurent de son bout gauche.
function murDeSection(m,M,s,de){const bouts=s.deborde.map((v,i)=>v>.1&&`${D.pouces(Math.round(v*16)/16)} ${['à gauche','à droite','au bas','en haut'][i]}`).filter(Boolean),coin=`${s.de>.1?`à ${rond16(s.de)} du`:'au'} ${M.z?'bout '+boutGauche(M.z):'coin gauche'}`;
 return{...m,titre:(s.n>1?`Section ${s.nom}`:(M.z?'Mur intérieur ':'Mur ')+s.nom)+de,cote:`${rond16(s.long)} × ${rond16(s.haut)}, environ ${nf(s.poids)} lb`,long:rond16(s.long),L:s.long,pieces:s.pieces,ouvertures:s.ouvertures,coupe:coupe(s.pieces,M),bas:m.bas&&Math.min(...s.pieces.map(q=>q[3]))<-.1?`Section du garage : elle pose sur sa dalle, ${D.pouces(etat.bat.dg)} plus bas que le plancher de la maison.`:'',
  reperes:[s.n>1?`Section ${s.i+1} de ${s.n} du mur ${M.nom}, ${coin}.`:s.de>.1?`Son bois commence ${coin}.`:'',m.reperes,bouts.length?`Les panneaux dépassent le bois de ${liste(bouts)}.`:'','La sablière n’a ici que son rang du bas : celui du haut se pose au chantier.'].filter(Boolean).join(' ')}}

// La tête d'un poteau de pignon suit le toit : le module la taille en biais, et sa longueur est celle de son côté le plus long.
function ditTetes(G){const l=[...G].sort((a,b)=>a[1]-b[1]),n=new Map();l.slice(1).forEach((q,i)=>{const p=Math.round(Math.abs(q[6]-l[i][6])/(q[1]-l[i][1])*48)/4;if(p>.2&&p<60)n.set(p,(n.get(p)||0)+1)});const p=[...n].sort((a,b)=>b[1]-a[1])[0]?.[0];
 return l.length?`la tête de chaque poteau se coupe à la pente du toit${p?`, ${nf(p,p%1?1:0)}/12`:''}\u00a0; sa longueur se mesure sur son côté le plus long, celui où le toit monte.`:''}
// Le pignon en poteaux d'un mur en sections, comme un mur à part : ses hauteurs se prennent du rang du haut, qui le porte et se dessine sans se recompter.
function murDePignon(m,M,S,de){const t=Math.max(...S.haute.flatMap(h=>[h[4],h[8]])),bas=q=>{const r=Array.from(q);for(const i of[3,4,7,8])r[i]-=t;return r};
 return{...m,titre:`Pignon du mur ${M.nom}${de}`,cote:'à monter au chantier',long:'au chantier',pignon:true,revetu:false,pieces:[...S.haute,...S.pignon].map(bas),ouvertures:[],coupe:coupe(S.pignon,M),
  reperes:[`Il se monte sur la sablière du mur ${M.nom}, une fois son rang du haut posé : il ne part pas avec les sections.`,ditTetes(S.pignon).replace('l','L'),S.couvre>.5?`Environ ${nf(S.couvre)} pi² de panneaux le couvrent, à poser aussi au chantier.`:''].filter(Boolean).join(' ')}}

// ── Forme d'un mur ── Un décroché s'ajoute ou se retire sans redessiner : ouvertures, murs intérieurs et escaliers gardent leur place.
const remanie=(quoi,i)=>quoi==='lisser'?D.lisser(etat.forme,resolu,i):D.couper(etat.forme,resolu,i,quoi);
function remanier(o){pignonsUsage();transposer(o);etat.forme=o.f;recoter(true);etat.mur=o.cote;calculer();replacerEsc();memoriser()}
// Ce qu'un plan porte passe dans le nouveau contour `o.r`, et garde sa place sur le terrain. `o.carte` dit où va chaque mur ; `o.d`, ou les deux coins de
// `o.ref`, de combien le repère a glissé.
function transposer(o){
 // Un mur coupé en morceaux perd son pignon.
 const pignon_=v=>{const p=Array(o.f.v.length).fill(0);o.carte.forEach((l,i)=>{if(l.length===1&&v[i])p[l[0].m]=v[i]});return p};
 const a=resolu,b=o.r,m=p=>[0,1].map(k=>Math.max(...p.map(q=>q[k]),1)),Ma=m(a.pts),Mb=m(b.pts),d=o.d||[0,1].map(k=>b.pts[o.ref[1]][k]-a.pts[o.ref[0]][k]),part=(x,k)=>(x*Ma[k]+d[k])/Mb[k];
 // Une ouverture suit le morceau de mur où tombe son milieu. Sa place se mesure du coin gauche, vu de l'extérieur.
 const baie=q=>{const L=a.L[q.m],s=a.direct?q.a:L-q.a-q.l,c=s+q.l/2,l=o.carte[q.m];if(!l.length)return null;const p=l.find(p=>c>=p.de&&c<=p.a)||l[0],t=s-p.de+p.dec;return{...q,m:p.m,a:b.direct?t:b.L[p.m]-t-q.l}};
 // Un niveau qui a sa propre forme : ses retraits suivent les morceaux de mur, et ses ouvertures gardent leur place dans l'espace.
 const etendre=(v,f=w=>w)=>{if(!v)return v;const r=Array(o.f.v.length).fill(null);o.carte.forEach((l,i)=>{for(const p of l)r[p.m]??=f(v[i])});return r},
  aligner_=(v,k)=>{const r=etendre(v,ancre);if(!r||!formes[k]||formes[k].pareil)return r;const n=o.carte.length,vus=new Set(o.carte.flatMap(l=>l.map(p=>p.m)));o.carte.forEach((l,i)=>{if(l.length<2||formes[k].part[i])return;const h=(i+n-1)%n,s=(i+1)%n,w=[h,s].map(j=>v[j]).find(w=>w&&typeof w==='object'),c=w?ancre(w):{s:o.carte[h].at(-1)?.m??0};for(let m=Math.min(...l.map(p=>p.m));m<Math.max(...l.map(p=>p.m));m++)if(!vus.has(m))r[m]??=c});return r},
  ancre=w=>w&&typeof w==='object'?{s:o.carte[w.s][0]?.m??0}:w||null;
 // Un mur coupé perd aussi sa hauteur propre.
 const haut_=v=>{const p=Array(o.f.v.length).fill(null);o.carte.forEach((l,i)=>{if(l.length===1&&v[i])p[l[0].m]=v[i]});return p.some(Boolean)?p:null};
 // Les joints d'un mur suivent leurs morceaux. Le moteur laisse de côté ceux qui tombent mal, et la page le dit.
 const joints_=v=>{const p=Array(o.f.v.length).fill(null);v.forEach((J,i)=>{if(J)for(const q of o.carte[i])(p[q.m]||=[]).push(...J.filter(s=>s>=q.de&&s<=q.a).map(s=>s-q.de+q.dec))});return p};
 const A=formes;etat.niveaux=etat.niveaux.map((q,k)=>({...q,...(q.joints?{joints:joints_(q.joints)}:{}),rec:aligner_(q.rec,k),exi:etendre(q.exi),pig:q.pig&&pignon_(q.pig),hauts:q.hauts&&haut_(q.hauts)}));resolu=b;
 // Un niveau d'une autre forme reporte ses ouvertures d'après leur vraie place. S'il ne diffère que du recul de la charpente, celle qui tombe à cheval sur un
 // nouveau coin reste sur son mur, signalée, comme au rez-de-chaussée.
 const suivre=(L,k)=>{if(!A[k]||A[k].pareil)return L.map(baie).filter(Boolean);const B=formeDe(k,reculs(k)),vers=(i,c)=>{const p=a.pts[i],e=a.pts[(i+1)%a.pts.length],s=((c[0]-p[0])*(e[0]-p[0])+(c[1]-p[1])*(e[1]-p[1]))/a.L[i],l=o.carte[i];return(l.find(t=>s>=t.de&&s<=t.a)||l[0])?.m};
  return L.flatMap(q=>{const r=reporter([q],A[k],B,vers,d);return r.length||!A[k].aligne?r:[baie(q)].filter(Boolean)})};
 etat.niveaux=etat.niveaux.map((q,k)=>({...q,baies:q.baies&&suivre(q.baies,k),...(q.terrasses?{terrasses:suivre(q.terrasses,k)}:{}),...(q.lucarnes?{lucarnes:suivre(q.lucarnes,k)}:{}),cloisons:q.cloisons&&q.cloisons.map(c=>({...c,f:c.f.map((v,i)=>part(v,i%2))})),esc:q.esc&&{...q.esc,p:q.esc.p.map(part)},...(q.escs?{escs:q.escs.map(e=>({...e,p:e.p.map(part)}))}:{}),...porterNoms(q.pieces,k,part)}));
 if(etat.pig)etat.pig=pignon_(etat.pig)}
$('formes').onclick=e=>{const b=e.target.closest('button');if(!b)return;fermerClavier();const o=remanie(b.dataset.f,etat.mur);if(!o)return;
 // Ce qui se trouvait sur un mur qui disparaît s'en va avec lui : on le dit.
 const garni=()=>etat.niveaux.reduce(([n,m,l],q)=>[n+(q.baies||[]).filter(b=>!b.p).length,m+(q.terrasses||[]).length,l+(q.lucarnes||[]).length],[0,0,0]),a=garni();remanier(o);if(b.dataset.f!=='lisser')clavier({cote:o.cote});
 const z=garni(),[n,m,u]=a.map((v,i)=>Math.max(0,v-z[i]));if(n+m+u>0){const quoi=liste([n&&(n>1?`${n} ouvertures`:'une ouverture'),m&&(m>1?`${m} terrasses`:'une terrasse'),u&&(u>1?`${u} lucarnes`:'une lucarne')].filter(Boolean)),s=n+m+u>1;annoncer(b.dataset.f==='lisser'?`Le décroché est retiré, avec ${quoi} qui ${s?'étaient':'était'} sur son mur.`:`Le mur a changé de forme : ${quoi} n’y ${s?'avaient':'avait'} plus de place.`,'Annuler',()=>revenir(passe,futur))}};
let grosElev=1;$('z-elev').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=$('elev').parentNode,m=(c.scrollLeft+c.clientWidth/2)/c.scrollWidth;grosElev=borne(grosElev*(b.dataset.z==='+'?1.6:1/1.6),1,7);if(grosElev<1.05)grosElev=1;$('elev').style.width=grosElev*100+'%';fiche();c.scrollLeft=m*c.scrollWidth-c.clientWidth/2};
$('lettres').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.ter!=null)return choisirTer(+b.dataset.ter);if(b?.dataset.luc!=null)return choisirLuc(+b.dataset.luc);if(b){ter_=luc_=null;etat.mur=+b.dataset.i;manie=etat.mur>=bati.n?etat.mur-bati.n:null;etat.vue=etat.mur>=bati.n?'cloisons':etat.vue==='cloisons'?'contour':etat.vue;fiche();dessiner();statut();memoriser()}};
for(const[g,c]of[['cl-role','p'],['cl-prof','e']])$(g).onclick=e=>{const b=e.target.closest('button');if(!b)return;let va=0;changer(etat.mur-bati.n,q=>{const neuf=c==='p'&&(q.p||0)!==+b.dataset.x;q[c]=+b.dataset.x;if(q.p===2)q.pt=Poutres.lire(q.pt);if(neuf)va=suivreToit(q,etat.niv===bati.der&&bati.ici.seul)});calculer();memoriser();
 const M=bati.tous[etat.mur],p=va>0&&bati.ici.profils[M.i];if(p)annoncer(`Le mur ${M.nom} monte jusqu’aux chevrons : ${Hauteurs.dire(p,v=>D.pieds(Math.round(v*16)/16))}. Une autre hauteur se saisit dans sa fiche.`);else if(va<0&&!M.z.poutre)annoncer(`Le mur ${M.nom} ne porte plus : il revient à la hauteur du niveau.`)};
$('cl-cotes').onclick=e=>{const b=e.target.closest('button');if(b)clavier(b.dataset.s?{cl:etat.mur-bati.n,champ:'d',s:+b.dataset.s}:{cl:etat.mur-bati.n,champ:'l'})};
// Un mur intérieur isolé : entre la maison et le garage, ou une pièce froide.
$('cl-iso').onclick=e=>{const b=e.target.closest('button');if(!b)return;changer(etat.mur-bati.n,q=>{if(+b.dataset.x)q.iso=1;else delete q.iso});calculer();memoriser()};
$('cl-retirer').onclick=()=>{const k=etat.mur-bati.n,z=bati.Z[k],l=ici().cloisons.filter((_,i)=>i!==k);poser(etat.niv,{cloisons:l.length?l:null});etat.mur=0;calculer();memoriser();annoncer(`${z?.poutre?`Poutre ${k+1} retirée`:`Mur intérieur ${k+1} retiré`}.${k<l.length?' Les suivants changent de numéro.':''}`,'Annuler',()=>revenir(passe,futur))};
// Le nombre de versants, d'un seul choix : un seul plan qui monte vers un mur, des pignons à tous les bouts, à tous sauf un, ou à aucun.
// Un toit bas suit pour 2 et 4.
// Les pignons d'usage d'un niveau, par lettre, puis ses bouts : chaque pignon, avec les murs qui le partagent.
const usageDe=k=>{const N=bati.niv[k];return resolu.L.map((_,l)=>{const p=N.r.part[l];return p&&N.usage[N.rang[p.m]]===1?1:0})},
 finsDe=k=>{const u=usageDe(k),vus=new Set(),r=[];u.forEach((v,l)=>{if(!v||vus.has(l))return;const g=groupe(k,bati.niv[k].r.part[l].m);for(const m of g)vus.add(m);r.push(g)});return r};
function versants(){
 if(bati.plat)return 0;const k=bati.der,N=bati.niv[k],P=[...N.pignons];if(N.seul)return 1;if(!P.includes(1))return 4;if(P.every((v,i)=>v===N.usage[i]))return 2;
 const p=pignonsDe(k),u=usageDe(k);return p.every((v,l)=>v<=u[l])&&finsDe(k).filter(g=>!g.some(l=>p[l])).length===1?3:null}
// Contre un mur existant, un seul versant ne s'offre pas d'un bouton : la page dit comment le faire, tant qu'il n'est pas fait.
function versantContre(){const N=bati.niv[bati.der],X=N.c.noms.flatMap((l,i)=>N.existants[l]?[i]:[]);if(!X.length||hautsDe().length)return'';
 const C=X.length===1&&N.n===4?[3,1].map(d=>(X[0]+d)%4):[];return C.length&&C.every(i=>N.pignons[i])?'':` Contre un mur existant, un seul versant se fait en mettant en pignon les murs ${C.length?liste(C.map(i=>D.lettre(N.c.noms[i])).sort()):'de côté'}.`}
// Les côtés vers lesquels un toit d'un seul versant peut monter, la plus courte portée d'abord et, à portée égale, la façade. Un par direction ;
// `L` : toutes les lettres de ce côté. Le module dit s'il sait le faire.
function hautsDe(){
 if(bati.hauts_)return bati.hauts_;const k=bati.der,N=bati.niv[k],C=N.contour,n=N.n,r=[],nc=bati.contour.length,O=ToitPlat.sans(bati.o,NO);bati.hauts_=r;if(!etat.forme||fautes.length)return r;
 const S_=Array.from({length:n},(_,i)=>{const j=(i+1)%n,x0=C[i*2],y0=C[i*2+1],l=Math.hypot(C[j*2]-x0,C[j*2+1]-y0)||1;return{x0,y0,l,u:[(C[j*2]-x0)/l,(C[j*2+1]-y0)/l]}}),prof=(a,x,y)=>(y-a.y0)*a.u[0]-(x-a.x0)*a.u[1];
 if(N.existants.some(Boolean))return r;
 S_.forEach((a,i)=>{if(r.some(g=>g.u[0]*a.u[0]+g.u[1]*a.u[1]>.999))return;
  const c=S_.map(b=>a.u[0]*b.u[0]+a.u[1]*b.u[1]);if(!c.every(v=>Math.abs(v)>.99999||Math.abs(v)<.002))return;
  const bas=S_.filter((_,j)=>c[j]<-.9).map(b=>prof(a,b.x0,b.y0)),V=S_.map(b=>prof(a,b.x0,b.y0)),loin=Math.max(...V),p=loin-Math.min(...V);if(!bas.length||bas.some(v=>Math.abs(v-loin)>.05))return;
  const d=Uint32Array.from(bati.drapeaux);for(let j=0;j<n;j++)d[N.de+j]=j===i?3:0;F(mem.c,nc).set(bati.contour);U(mem.g,d.length).set(d);F(mem.o,O.length).set(O);
  const nt=x.c_toits(mem.c,nc,mem.g,d.length,mem.o,O.length,mem.t,4000),v=F(mem.t,4000).slice();let oui=false;for(let q=0,w=0;q<nt;q++){const m=v[w+1];if(v[w]===k&&q===nt-1)for(let s=0;s<m;s++)oui=oui||v[w+7+s*4]===3;w+=4+4*m}
  if(oui)r.push({u:a.u,p,i,L:S_.flatMap((_,j)=>c[j]>.9?groupe(k,N.c.noms[j]):[])})});
 U(mem.g,bati.drapeaux.length).set(bati.drapeaux);
 return r.sort((a,b)=>Math.round((a.p-b.p)/12)||b.u[0]-a.u[0])}
// Les lettres des murs du haut.
const versLe=()=>{const k=bati.der,N=bati.niv[k];return N.c.noms.filter((_,i)=>N.pignons[i]===3).map(D.lettre).sort()};
// Une seule pente monte sur toute la profondeur : au-delà de 3/12, on la ramène là en le disant, et l'ancienne revient avec les autres toits.
// Les réglages d'un toit plat reviennent de même, si l'on y revient.
let pente_=null,plat_=null;
function penteSeule(oui){
 // L'ancienne pente n'attend que tant que le toit n'a qu'un versant : si l'on en est sorti par « Annuler », celle qu'on a tapée ensuite reste.
 if(!pignonsDe(bati.der).includes(3))pente_=null;
 // Les murs porteurs déjà tracés montent jusqu'aux chevrons, ou en redescendent.
 const k=bati.der,C=etat.niveaux[k].cloisons,l=[],dit=[];if(C)poser(k,{cloisons:C.map((q,i)=>{const c={...q};if(suivreToit(c,oui)>0)l.push(String(i+1));return c})});
 if(oui&&etat.S>3){const H=hautsDe(),T=H.find(g=>g.L.some(l=>etat.pig?.[l]===3))||H[0];pente_=etat.S;etat.S=3;dit.push(`Pente ramenée de ${pente_}/12 à 3/12 : sur ${D.pieds(Math.round(T.p))}, un seul versant monterait de ${D.pieds(Math.round(T.p*pente_/12))}. Réglez-la au besoin.`)}
 else if(!oui&&pente_&&etat.S===3){etat.S=pente_;pente_=null}
 if(l.length)dit.push(`${l.length>1?`Les murs porteurs ${liste(l)} montent`:`Le mur porteur ${l[0]} monte`} jusqu’aux chevrons.`);if(dit.length)annoncer(dit.join(' '))}
$('b-toit').onclick=e=>{const b=e.target.closest('button');if(!b||!bati)return;const avant=auToit(),v=+b.dataset.x,k=bati.der,bas=new Set(bati.toits.filter(T=>T.bas).map(T=>T.niveau));
 if(!v){if(etat.plat)return;etat.plat=plat_||{};penteSeule(false);calculer();memoriser();misDeCote(avant);return}
 // D'un toit plat à un autre : celui qu'on avait avant revient tel quel, sans tourner.
 const de=etat.plat?0:1;if(etat.plat){plat_=etat.plat;etat.plat=null;calculer()}
 if(v===1){const B=hautsDe(),p=pignonsDe(k),j=B.findIndex(g=>g.L.some(l=>p[l]===3)),g=B[(j<0?0:j+de)%B.length];if(!g)return;etat.pig=resolu.L.map((_,l)=>g.L.includes(l)?3:0)}
 else if(v===3){const B=finsDe(k),p=pignonsDe(k),i=versants()===3?B.findIndex(g=>!g.some(l=>p[l])):-1,g=B[(i<0?0:i+de)%B.length];if(!g)return;const q=usageDe(k);for(const l of g)q[l]=0;etat.pig=q}
 else{etat.pig=v===4?resolu.L.map(()=>0):null;for(const n of bas)poser(n,{pig:v===4?resolu.L.map(()=>0):null})}
 penteSeule(v===1);calculer();memoriser();misDeCote(avant)};
$('pignon').onclick=e=>{const b=e.target.closest('button');if(!b)return;const avant=auToit();manuel();const k=etat.niv,N=bati.ici,v=+b.dataset.x,l=etat.mur,j=N.rang[l],q=(k===bati.der?etat.pig:etat.niveaux[k].pig||pignonsDe(k)).slice();
 if(v===3)q.fill(0);else for(let m=0;m<q.length;m++)if(q[m]===3)q[m]=0;
 if(v===1)for(const i of[(j+1)%N.n,(j+N.n-1)%N.n])for(const m of groupe(k,N.c.noms[i]))q[m]=0;for(const m of groupe(k,l))q[m]=v;if(k===bati.der){etat.pig=q;penteSeule(v===3)}else poser(k,{pig:q});calculer();memoriser();misDeCote(avant)};
// À bâtir ou existant. Aux autres niveaux, un mur dans le même plan suit celui du rez-de-chaussée, à moins qu'on dise le contraire.
$('existant').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(choisie||cible)fermerClavier();const k=etat.niv,v=+b.dataset.x,x_=Array.from({length:resolu.L.length},(_,i)=>etat.niveaux[k].exi?.[i]??null);for(const i of groupe(k,etat.mur))x_[i]=v;poser(k,{exi:x_});calculer();memoriser()};
$('b-recul').onclick=()=>clavier({recul:etat.mur});
// Ce que les poutrelles d'un plancher demandent, la ligne orange : un mur porteur ou une poutre au niveau du dessous. Les murs intérieurs déjà là servent
// d'abord, ceux qui ont eux-mêmes un appui avant les autres, puis les plus près de la ligne ; ce qu'ils ne couvrent pas s'ajoute, d'un mur à l'autre.
// `T` : la charpente d'un toit plat, que porte le dernier étage lui-même.
function porterPlancher(k,poutre,T){const b=T?k:dessous(k),N=T||bati.niv[k],ep=T?T.entraxe:etat.sol.ep,B=bati.niv[b],C=etat.niveaux[b].cloisons||[],O=lignesAppui(N,ep),loin=z=>Math.min(...O.map(([a])=>Math.abs(z.P[N.sens?1:0]-a))),
  // Un mur à hauteur propre, comme un muret, ne se change pas de lui-même.
  Z=B.Z.filter(z=>z.ok&&!z.porteur&&!z.poutre&&!z.src.haut).map(z=>({z,s:soutenu(z,b),l:loin(z)})).sort((p,q)=>q.s-p.s||p.l-q.l).map(o=>o.z),
  R=Planchers.porter({rangs:N.poutrelles,appuis:N.appuis,sens:N.sens,permise:T?T.permise:etat.sol.portee*12,ep,murs:Z.map(z=>({a:[z.x0,z.y0],b:[z.x1,z.y1]}))}),pris=R.murs.map(i=>Z[i].k).sort((p,q)=>p-q),
  neufs=R.lignes.flatMap(([s,q0,q1])=>D.tracerCloisons(B.r,B.Z.filter(z=>z.ok),N.sens?[[q0,s],[q1,s]]:[[s,q0],[s,q1]],ep+6,epDe(b))).map(c=>({...c,...(poutre?{e:4.5,p:2,pt:Poutres.lire({})}:{e:5.5,p:1})})),n=neufs.length,ou=` au ${NIVEAU[b]}`;
 if(C.length+n>maxMurs())return ajouterMurs(b,neufs);if(!n&&!pris.length)return annoncer('Il n’y a pas la place d’un mur à cet endroit. Tournez la charpente, ou tracez-le vous-même dans « Murs intérieurs ».');
 poser(b,{cloisons:[...C.map((c,i)=>pris.includes(i)?{...c,p:1}:c),...neufs]});calculer();memoriser();
 const nos=L=>liste(L.map(i=>String(i+1))),i=C.length,ajout=nos(neufs.map((_,j)=>i+j)),reste=(T?bati.plat:bati.niv[k])?.appuis.length,
  dits=[...(pris.length?[`${pris.length>1?'Les murs':'Le mur'} ${nos(pris)} du ${NIVEAU[b]} ${pris.length>1?'deviennent porteurs':'devient porteur'}`]:[]),...(n?[`${poutre?n>1?'Poutres':'Poutre':n>1?'Murs porteurs':'Mur porteur'} ${ajout} ${poutre?'ajoutée':'ajouté'}${n>1?'s':''}${pris.length?'':ou}`]:[])].join('. ');
 annoncer(`${dits}.${n?poutre?` Touchez-${n>1?'les':'la'} pour choisir ${n>1?'leur':'son'} bois et l’écart ${n>1?'des':'de ses'} colonnes.`:` ${n>1?'Leurs':'Ses'} portes restent à placer.`:''}${reste?' Il manque encore un appui : la ligne orange le montre.':''}`,'Voir',()=>{fermerClavier();etat.niv=b;etat.mur=bati.n+(n?i:pris[0]);etat.vue='cloisons';montrer();cotes();fiche();escalier_();dessiner();statut();memoriser()})}
// Le mur porteur qui manque sous un mur d'étage : un mur intérieur du niveau du dessous, centré sous lui.
const appuyer=poutre=>{const k=etat.niv,b=dessous(k),a=appuisDe(k).find(a=>a.m===etat.mur);if(!a)return;const[mx,my]=D.cadreDe(resolu),e=epDe(k)/2,q=s=>[a.p[0]+a.u[0]*s-a.u[1]*e,a.p[1]+a.u[1]*s+a.u[0]*e],t=Math.atan2(a.u[1],a.u[0])*180/Math.PI,g=Math.round(((t%180)+180)%180*10)/10%180,sens=Math.cos(g*Math.PI/180)*a.u[0]+Math.sin(g*Math.PI/180)*a.u[1]>0,[u,v]=sens?[q(a.v0),q(a.v1)]:[q(a.v1),q(a.v0)];
 if(!ajouterMurs(b,[{f:[u[0]/mx,u[1]/my,v[0]/mx,v[1]/my],g,c:[1,1],...(poutre?{e:4.5,p:2,pt:Poutres.lire({})}:{e:5.5,p:1})}]))return;calculer();memoriser();annoncer(`${poutre?'Poutre':'Mur porteur'} ${etat.niveaux[b].cloisons.length} ${poutre?'ajoutée':'ajouté'} au ${NIVEAU[b]}, sous le mur ${D.lettre(a.m)}. ${poutre?'Ses plis et ses colonnes restent à confirmer':'Ses portes restent à placer'}.`,'Voir',()=>{fermerClavier();etat.niv=b;etat.mur=bati.n+etat.niveaux[b].cloisons.length-1;etat.vue='cloisons';montrer();cotes();fiche();escalier_();dessiner();statut();memoriser()})};
$('b-appui').onclick=()=>appuyer(false);$('b-poutre').onclick=()=>appuyer(true);
$('ajouts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const M=bati.tous[etat.mur],i=M.i;if(i==null)return;if(M.z)return ajouterPorte(M.z.k,null,b.dataset.t);if(b.dataset.t==='terrasse')return ajouterTer();if(b.dataset.t==='lucarne')return ajouterLuc();manuel();const[g,d]=bati.plages[i];
 const t=b.dataset.t==='fenetre'&&etat.niv===SS?[36,etat.bat.beton-24]:TYPES[b.dataset.t],sorte=b.dataset.t==='garage'?{t:'garage'}:{};let l=t[0];if(b.dataset.t==='fenetre'&&d-g<48)l=d-g>=36?36:24;
 // La plus grande place libre, sinon à gauche, signalée.
 const pris=[...[...bati.baies,...bati.portes].filter(q=>q.i===i&&!q.hors),...bati.ici.enterres[i].map(([a,b])=>({a,l:b-a})),...limites(bati.ici).filter(q=>q.i===i).map(q=>({a:q.p-1.5,l:3}))].sort((p,q)=>p.a-q.a);const porte_=etat.niv!==SS,jl=jambage(l,porte_);let a=null,u=g+jl-3,mieux=0;for(const q of[...pris,{a:d+6,l:0,bout:1}]){const e=q.bout?3+jl:jl+jambage(q.l,porte_),libre=q.a-e-u;if(libre>=l&&libre>mieux){mieux=libre;a=borne(Math.round(u+(libre-l)/2),u,u+libre-l)}u=q.a+q.l+e}
 a=a??Math.max(0,g);poser(etat.niv,{baies:[...ici().baies,{m:etat.mur,a,l,bas:t[1],...sorte}]});calculer();memoriser()};
$('baies').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x!=null&&(choisie||cible))fermerClavier();const M=bati.tous[etat.mur],d=b.dataset,j=+(d.x??d.p??d.h??d.s??d.l),champ=d.p!=null?'a':d.h!=null?'h':d.s!=null?'bas':'l';
 if(d.o!=null){const p=bati.portes[+d.o];carte(p.c,p.j);return}
 if(M.z){const p=bati.portes[j];if(b.dataset.x!=null){changer(p.c,q=>q.portes.splice(p.j,1));calculer();memoriser()}else clavier({cl:p.c,porte:p.j,champ})}
 else if(b.dataset.x!=null){manuel();poser(etat.niv,{baies:ici().baies.filter((_,i)=>i!==j)});calculer();memoriser()}else clavier({baie:j,champ})};
{let gl=null;const s=$('elev');retenir(s,(dx,dy)=>!!gl&&(gl.pris||=Math.abs(dx)>=Math.abs(dy)));
 s.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-b]');if(!g||!vueElev)return;const M=bati.tous[etat.mur],j=+g.dataset.b;let lire,ecrire;
  if(M.z){const{c,j:w}=bati.portes[j];lire=()=>porteDe(c,w);ecrire=v=>changer(c,q=>ancrer(q.portes[w],bati.Z[c],v))}else{manuel();lire=()=>ici().baies[j];ecrire=v=>poser(etat.niv,{baies:ici().baies.map((b,i)=>i===j?{...sure(b),a:v}:b)})}
  gl={lire,ecrire,x:e.clientX,a:lire().a,f:s.viewBox.baseVal.width/s.clientWidth/vueElev.e};s.setPointerCapture(e.pointerId)});
 s.addEventListener('pointermove',e=>{if(!gl)return;const[g,d]=bati.plages[vueElev.i],b=gl.lire(),v=Math.round(borne(gl.a+(e.clientX-gl.x)*gl.f,g,Math.max(g,d-b.l)));if(v!==b.a){gl.ecrire(v);calculer()}});
 for(const f of['pointerup','pointercancel'])s.addEventListener(f,()=>{if(gl){gl=null;memoriser()}})}

// ── Terrasses ── Galeries, terrasses et balcons de bois traité ; ce qui se calcule est dans terrasses.js. Chacune tient à un mur du contour, comme une
// ouverture, et le plan n'en garde que ce qu'on a choisi. `ter_` : celle que montre la fiche, tant que son mur et son niveau restent ceux de la fiche.
let ter_=null;
const terElue=()=>ter_&&ter_.k===etat.niv&&ter_.mur===etat.mur&&bati?.ici.T?.[ter_.j]||null;
// Donne au module les terrasses de chaque niveau, avec ce que la page propose pour ce qui n'est pas saisi, à la suite des réglages `o`.
function terrasser(K,niv,o,S,G){
 const base=o.slice(),neige=Math.min(3,Normes.neige(etat.ville)),portee=(h,entraxe)=>Normes.solive({S:neige,h,entraxe});let n=0,no=0;
 for(const k of K){const N=niv[k];N.T=[];if(k!==SS&&etat.forme)for(const[j,q]of(etat.niveaux[k].terrasses||[]).entries()){
  const i=N.rang[q.m],T={j,k,i,src:q,no:'T'+ ++no,nom:k?'Balcon':'Terrasse',batie:0,signes:1};N.T.push(T);if(i==null||N.existants[q.m]){T.perdue=i==null?'absent':'existant';continue}if(n>=Terrasses.MAX)continue;
  const essai=v=>{const l=[...base,...Terrasses.nombres(0,256*k+i,v)];F(mem.o,l.length).set(l);return Terrasses.lireModule(F(mem.q,Math.min(ZONE,x.c_terrasses(...S,...G,mem.o,l.length,mem.q,ZONE))))[0]};
  T.v=Terrasses.regler(q,{essai,portee,etage:k>0});T.rang=n++;o.push(...Terrasses.nombres(T.rang,256*k+i,T.v))}}}
// Ce que le module en fait, une fois la maison connue : ses mesures, ses pièces et ce qui la gêne.
function mesurerTer(K,niv,S,G,O,nb){
 const L=K.flatMap(k=>niv[k].T),M=L.filter(T=>T.rang!=null);if(M.length)for(const r of Terrasses.lireModule(F(mem.q,Math.min(ZONE,x.c_terrasses(...S,...G,...O,mem.q,ZONE,mem.b,nb)))))Object.assign(M.find(T=>T.rang===r.rang),r);
 return L}
// Celles que montre le plan : au niveau affiché et, en clair, dessous. Comme le toit, elles attendent qu'on lâche le mur qu'on tire.
const tersVues=()=>etat.niv===SS||['mur','coin','recul'].includes(etire?.quoi)?[]:(bati?.ter||[]).filter(T=>T.batie&&T.k<=etat.niv),coinsTer=()=>tersVues().flatMap(T=>[...T.coins,...(T.esc?.coins||[])]),
 // La place que prennent des terrasses et leurs escaliers, pour que les lettres des murs s'en écartent.
 platesTer=L=>L.flatMap(T=>[T.coins,T.esc?.coins]).filter(Boolean).map(c=>[0,1].map(i=>Math.min(...c.map(q=>q[i]))).concat([0,1].map(i=>Math.max(...c.map(q=>q[i])))));
function tracerTer(m,pt){
 for(const T of tersVues()){const la=T.k===etat.niv,g=el('g',{class:'terrasse'+(!la?' dessous':T===terElue()?' choisie':''),...(la?{'data-ter':T.j}:{})}),P=(s,d)=>pt([T.ox+T.ux*s+T.uy*d,T.oy+T.uy*s-T.ux*d]),
   ligne=(c,s0,d0,s1,d1)=>{const p=P(s0,d0),q=P(s1,d1);g.append(el('line',{class:c,x1:p[0],y1:p[1],x2:q[0],y2:q[1]}))},E=T.E;
  g.append(el('path',{class:'plate',d:chemin(T.coins.map(pt),true)}));
  if(m==='poutrelles'&&la){for(const e of[...(E[Terrasses.SOLIVE]||[]),...(E[Terrasses.RIVE]||[]),...(E[Terrasses.LAMBOURDE]||[])])ligne('solive',e.s0,e.d0,e.s1,e.d1);for(const e of E[Terrasses.POUTRE]||[])ligne('portant',e.s0,e.d0,e.s1,e.d1);
   for(const e of E[Terrasses.APPUI]||[]){const p=P(e.s0,e.d0);g.append(el('circle',{class:'pieu',cx:p[0],cy:p[1],r:Math.max(3,(T.pilier?5:2.75)*G.z)}))}}
  else{const pas=T.prof/T.rangs;if(pas*G.z>=2.4)for(let i=1;i<T.rangs;i++)ligne('planche',T.a,i*pas,T.b,i*pas)}
  if(T.esc){g.append(el('path',{class:'plate',d:chemin([T.esc.coins[0],T.esc.coins[1],T.esc.coins[2],T.esc.coins[3]].map(pt),true)}));for(const e of E[Terrasses.NEZ]||[])ligne('nez',e.s0,e.d0,e.s1,e.d1)}
  svg.append(g)}}
// Ce que couvrent les lettres et les cotes des murs du contour.
const etiquettesMurs=()=>G.places.flatMap(m=>{const R=G.R,l=m.texte?m.texte.length*7.7+4:0;return[[m.gx-R,m.gy-R,m.gx+R,m.gy+R],...(l?[m.col?[m.tx-l/2,m.ty-15,m.tx+l/2,m.ty+4]:[m.tx,m.ty-15,m.tx+l,m.ty+4]]:[])]});
// Pour écrire dans le dessin, de `w` par `h` : rend une fonction qui donne la place la moins encombrée d'une étiquette de `l` par `t`, parmi des points donnés dans
// l'ordre où on les préfère. Chaque place donnée s'ajoute à `pris`.
const placeur=(w,h,pris)=>{const commun=B=>pris.reduce((s,q)=>s+Math.max(0,Math.min(B[2],q[2])-Math.max(B[0],q[0])+3)*Math.max(0,Math.min(B[3],q[3])-Math.max(B[1],q[1])+3),0);
 return(L,l,t)=>{let m=null;L.forEach((p,i)=>{const c=[borne(p[0],l/2+3,w-l/2-3),borne(p[1],t/2+3,h-t/2-3)],B=[c[0]-l/2,c[1]-t/2,c[0]+l/2,c[1]+t/2],n=commun(B)+i*6;if(!m||n<m.n)m={n,c,B,i}});pris.push(m.B);m.c.rang=m.i;return m.c}};
// Le numéro de chaque terrasse, dans sa plate-forme, et les mesures de celle qu'on a choisie : elles évitent les lettres et les cotes des murs.
function numerosTer(pt,w,h,petit,cotes_,bas){
 // Au téléphone, les boutons des niveaux et du zoom couvrent les deux coins du haut.
 const pris=(bas?[[w-140,0,w,54],...(plusieurs()?[[0,0,$('n-plan').offsetWidth+12,54]]:[])]:[]).concat(etiquettesMurs()),
  placer=placeur(w,h,pris),
  // Combien de points d'un trait passent sur une étiquette.
  raye=(p,q)=>Array.from({length:15},(_,i)=>(i+1)/16).filter(f=>{const x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;return pris.some(B=>x>B[0]-2&&x<B[2]+2&&y>B[1]-2&&y<B[3]+2)}).length;
 for(const T of tersVues()){if(T.k!==etat.niv)continue;const elu_=T===terElue();if(petit&&!elu_)continue;const P=(s,d)=>pt([T.ox+T.ux*s+T.uy*d,T.oy+T.uy*s-T.ux*d]),s_=f=>T.a+(T.b-T.a)*f;
  const c=placer([.5,.16,.84,.32,.68].flatMap(f=>[.66,.45,.84].map(g=>P(s_(f),T.prof*g))),24,22),g=el('g',{class:'numero ter'+(elu_?' elu':''),'data-ter':T.j,style:'cursor:pointer'});g.append(el('rect',{x:c[0]-12,y:c[1]-11,width:24,height:22}),el('text',{x:c[0],y:c[1]+4.8,'text-anchor':'middle'},T.no));
  if(elu_&&cotes_&&!petit){const o=17/G.z,gauche=T.esc?.cote===3?T.a-o:T.b+o,da=[o*1.5,T.prof,T.prof/2].map(d=>[raye(P(0,d),P(T.a,d)),d]).sort((a,b)=>a[0]-b[0])[0][1],E=(T.esc?.coins||[]).map(c=>pt(c));
   if(E.length)pris.push([Math.min,Math.max].flatMap(f=>[0,1].map(i=>f(...E.map(c=>c[i])))));
   for(const[champ,p,q,v]of[['p',P(gauche,0),P(gauche,T.prof),T.src.p],['l',P(T.a,T.prof+o),P(T.b,T.prof+o),T.src.l],...(T.src.a>6?[['a',P(0,da),P(T.a,da),T.src.a]]:[])]){
    const vu=cible?.ter===T.j&&cible.champ===champ,t=D.plan(vu&&k.touche?saisie():v),l=t.length*7.7+12,u=placer([.5,.3,.7,.12,.88,1.2,-.2].map(f=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]),l,26),b=el('g',{'data-ter':T.j,'data-champ':champ,style:'cursor:pointer'});
    b.append(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}),el('rect',{class:vu?'cote vise':'cote',x:u[0]-l/2,y:u[1]-13,width:l,height:26,rx:5}),el('text',{x:u[0],y:u[1]+6,'text-anchor':'middle'},t));svg.append(b)}}
  svg.append(g)}}
function choisirTer(j){const T=bati?.ici.T?.[j];if(!T)return;if(choisie||cible)fermerClavier();manie=luc_=null;etat.mur=T.src.m;ter_={k:etat.niv,mur:etat.mur,j};fiche();dessiner();statut();memoriser();Barre.venir('s-murs')}
// Modifie une copie de la terrasse `j` du niveau affiché : l'historique des plans garde l'ancienne.
const changerTer=(j,f)=>poser(etat.niv,{terrasses:ici().terrasses.map((q,i)=>{if(i!==j)return q;const n={...q};f(n);return n})});
// Une terrasse neuve : devant la porte la plus large du mur, sinon au milieu, à côté de celles qui y sont déjà. 12 pi sur 10 au rez-de-chaussée, 8 sur 5 à un étage.
function ajouterTer(){
 const k=etat.niv,M=bati.tous[etat.mur],L=M.L,porte=bati.baies.filter(b=>b.i===M.i&&!b.hors&&!b.bas&&b.t!=='garage').sort((a,b)=>b.l-a.l)[0],c=porte?porte.a+porte.l/2:L/2,p=k?60:120,pris=bati.ici.T.filter(T=>T.i===M.i&&T.batie).map(T=>[T.src.a,T.src.a+T.src.l]).sort((a,b)=>a[0]-b[0]);
 if(bati.ter.length>=Terrasses.MAX){annoncer(`Un plan compte ${Terrasses.MAX} terrasses au plus.`);return}
 const libres=[];let u=0;for(const[a,b]of[...pris,[L,L]]){if(a-u>=48)libres.push([u,a]);u=Math.max(u,b)}
 const[g,d]=libres.sort((p,q)=>Math.abs(borne(c,...p)-c)-Math.abs(borne(c,...q)-c)||q[1]-q[0]-p[1]+p[0])[0]||[0,L],l=Math.min(k?96:144,d-g),a=Math.round(borne(c-l/2,g,d-l)*16)/16,T=ici().terrasses||[];
 poser(k,{terrasses:[...T,{m:etat.mur,a,l,p}]});luc_=null;ter_={k,mur:etat.mur,j:T.length};calculer();memoriser()}
const MESURES_TER={l:'largeur',p:'profondeur',a:'distance du coin gauche',bas:'du plancher au platelage',le:'largeur',pe:'place',o:'écart des appuis, au plus'},
 valeurTer=(T,c)=>({a:T.src.a,l:T.src.l,p:T.src.p,bas:T.v?.bas??T.src.bas??1.5,le:T.v?.large??42,pe:T.v?.place??0,o:T.v?.ecart??96})[c],
 // D'où se mesure la place de l'escalier.
 dOuEsc=T=>T.v?.esc===1?'du bout gauche à l’escalier':'du mur à l’escalier';
// Le bois d'une terrasse : pièces identiques réunies, avec leur longueur de coupe.
const NOMS_TER={50:'Lambourde',51:'Solive',52:'Solive de rive',53:'Entretoise',54:'Pli de poutre',55:'Poteau',58:'Planche du platelage',59:'Poteau du garde-corps',60:'Lisse du garde-corps',61:'Main courante',62:'Barreau',63:'Limon',64:'Planche de marche'};
function boisTer(T){if(!T.batie)return[];const n=x.c_bois(mem.p,pieces,Terrasses.PREMIERE+T.rang,Terrasses.PREMIERE+T.rang+1,mem.t,4000),v=F(mem.t,Math.min(4000,n*5)).slice();
 return Array.from({length:v.length/5},(_,i)=>{const[g,e,w,l,q]=v.subarray(i*5,i*5+5);return{g,e,w,l,n:q,nom:`${NOMS_TER[g]} ${g===58?'5/4':nf(e)} × ${nf(w)}`}}).filter(o=>NOMS_TER[o.g]).sort((a,b)=>a.g-b.g||b.l-a.l)}
// La terrasse choisie : son plan de charpente, ses réglages, ce qui la gêne, puis sa liste de coupe. Rend faux si la fiche est celle d'un mur.
function ficheTer(){
 const T=terElue(),s=$('elev');$('s-murs').toggleAttribute('data-ter',!!T);if(!T)return false;vueElev=null;const q=T.src,v=T.v||{},A=avisTer(T),dit=g=>insecable(A.filter(a=>a.g===g).map(ditAvis).join(' '));
 $('m-titre').textContent=`${T.nom} ${T.no}, ${D.pieds(q.l)} × ${D.pieds(q.p)}`;Barre.mur(T.no,false,T.k?'du balcon':'de la terrasse');$('t-alerte').textContent=dit(2);$('t-avis').textContent=dit(1);$('t-retirer').textContent=`Retirer ${T.k?'ce balcon':'cette terrasse'}`;
 const presse=(c,w)=>{for(const b of $('t-'+c).children)b.setAttribute('aria-pressed',b.dataset.x===String(w??''))},bouton=c=>`<button data-h="${c}"><small>${c==='le'?'largeur de l’escalier':c==='pe'?dOuEsc(T):MESURES_TER[c]}${c==='pe'&&q.pe==null||c==='bas'&&q.bas==null?', proposée':''}</small>${(c==='bas'?D.pouces:D.pieds)(valeurTer(T,c))}</button>`;
 $('t-cotes').innerHTML=['l','p','a','bas'].map(bouton).join('');$('t-marches').innerHTML=v.esc?['le','pe'].map(bouton).join(''):'';$('t-marches').hidden=!v.esc;presse('esc',v.esc??q.esc??0);presse('g',q.g);presse('ap',q.ap||0);presse('s',q.s);presse('e',q.e||16);presse('au',q.au||0);presse('pl',q.pl||0);
 s.replaceChildren();s.toggleAttribute('hidden',!T.batie);$('z-elev').hidden=!T.batie;$('m-coupe').hidden=!T.batie;$('coupe').innerHTML='';$('m-note').textContent=$('t-note').textContent='';if(!T.batie)return true;
 dessinTer(s,T);$('m-note').textContent=`Charpente vue de dessus, la maison en haut. Mur ${D.lettre(q.m)}.`;$('t-note').textContent=insecable(ditTer(T));
 $('coupe').innerHTML=boisTer(T).map(o=>`<tr><th scope="row">${o.nom}</th><td>${o.n}</td><td>${o.l>=96?D.pieds(o.l):D.pouces(o.l)}</td></tr>`).join('')+`<tr><th scope="row">${T.pilier?'Pilier de béton de 10 po':'Pieu vissé'}</th><td>${T.appuis}</td><td class="confirmer">à confirmer</td></tr>`;return true}
// Ce que la page a retenu, en clair, et ce qui reste à confirmer.
const ditPlis=n=>['','un pli de','deux','trois','quatre'][n];
function ditTer(T){const v=T.v,P=T.E[Terrasses.POUTRE]||[],E=T.esc,pi=w=>D.pieds(Math.round(w)),po=w=>D.pouces(Math.round(w*16)/16);
 return[`Platelage à ${po(Math.abs(T.hauteur))}${T.hauteur<0?' sous le niveau':''} du sol.`,`Solives ${Terrasses.nomSolive(v.hs)} aux ${v.ep} po, portée de ${pi(T.portee)}${T.src.s?'':', grosseur proposée'}.`,
  `${P.length>1?`${P.length} poutres`:'Poutre'} de ${ditPlis(v.plis)} ${Terrasses.nomSolive(v.hp)}, sur ${T.appuis} ${T.pilier?'piliers de béton':'pieux vissés'} aux ${pi(T.ecart)} au plus.`,
  T.hgarde?`Garde-corps de ${nf(T.hgarde)} po.`:'Pas de garde-corps.',...(E?[E.n>1?`Escalier de ${nf(E.n)} contremarches de ${po(E.r)}, giron de ${po(E.g)}.`:'Une seule marche à monter : pas d’escalier à bâtir.']:[]),
  'À confirmer : la poutre, les appuis et leur profondeur sous le gel'+(T.seule?'':', l’attache de la lambourde')+', et le bois traité incisé, qui porte moins que les tableaux du Code.'+(T.src.pl?' Platelage composite : l’entraxe des solives suit son fabricant, souvent 12 ou 16 po.':'')].join(' ')}
// Ce qui gêne une terrasse, avec l'article du Code ; et la même chose, nommée, pour les documents.
const avisTer=T=>Terrasses.avis(T,{po:D.pouces,pi:w=>D.pieds(Math.round(w*16)/16)}),ditAvis=a=>a.t.replace(/\.$/,'')+(a.a?` (${a.a})`:'')+'.',
 alertesTer=()=>{const p=partie();return(p.tout||p.ter.length?bati.ter:[]).flatMap(T=>avisTer(T).filter(a=>a.g===2).map(a=>{const t=ditAvis(a),n=`${T.nom} ${T.no}`;return/^(Cette terrasse|Ce balcon) /.test(t)?t.replace(/^(Cette terrasse|Ce balcon)/,n):`${n} : ${t[0].toLowerCase()}${t.slice(1)}`}))},
 terB=()=>(bati?.ter||[]).filter(T=>T.batie),nomTers=L=>L.every(T=>T.k)?L.length>1?'Balcons':'Balcon':L.length>1?'Terrasses':'Terrasse';
// Ce qui s'achète pour une terrasse : son bois traité, par section et par longueur du commerce, avec son usage ; ses appuis et ses attaches. Chaque ligne
// dit « traité » : envoyée seule au fournisseur, elle se lirait sinon comme du bois de charpente.
const USAGES_TER={50:'lambourde',51:'solives',52:'rives',53:'entretoises',54:'poutres',55:'poteaux',58:'platelage',59:'poteaux du garde-corps',60:'lisses',61:'main courante',62:'barreaux',63:'limons',64:'marches'};
function achatTer(T,{piece,tel,manque,releve}){
 const P=etat.perte.bois,n=x.c_achat_bois(mem.p,pieces,Terrasses.PREMIERE+T.rang,Terrasses.PREMIERE+T.rang+1,mem.t,400),A=F(mem.t,Math.min(400,n*10)).slice(),B=boisTer(T),L=[];
 for(let i=0;i<A.length;i+=10){const[e,w,,,...N]=A.subarray(i,i+10),comp=T.src.pl&&e===1.25,nom=comp?'Planche composite de 5 1/2 po':`${e===1.25?'5/4':nf(e)} × ${nf(w)}`,usage=liste([...new Set(B.filter(o=>o.e===e&&o.w===w).map(o=>USAGES_TER[o.g]))])+(comp?' ; longueurs et attaches selon le fabricant':'');releve?.push({T,e,w,nom,comp,v:N});
  // Peu de planches, de quelques longueurs : la perte se compte par section, et s'ajoute à la plus longue, qui peut remplacer les autres.
  let dit=usage;const o=()=>{const r={note:dit,...(comp&&dit?{doute:1}:{})};dit='';return r},l=N.slice(0,5).map((q,j)=>({q,t:`${nom} × ${8+2*j} pi${comp?'':' traité'}`})).filter(o=>o.q),plus=avecPerte(l.reduce((s,o)=>s+o.q,0),P)-l.reduce((s,o)=>s+o.q,0);
  l.forEach((q,i)=>{const r=tel(q.t,q.q,'',o());L.push(i<l.length-1?r:{...r,plus,t:q.q+plus,total:nf(q.q+plus)})});if(N[5])L.push(piece(`${nom}${comp?'':' traité'} de plus de 16 pi`,N[5],P,{note:[dit,'longueur à confirmer'].filter(Boolean).join(' ; '),doute:1}))}
 const acier=(nom,n,note)=>n?[tel(nom,n,'',{r:4,note,doute:1})]:[],b=Terrasses.nomSolive(T.v.hs);
 return[...L,...acier(T.pilier?'Pilier de béton de 10 po':'Pieu vissé',T.appuis,'capacité et profondeur sous le gel à confirmer'),...acier(`Étrier à solive ${b}`,T.simples,'galvanisé, pour bois traité ; modèle à confirmer'),...acier(`Étrier à solive double ${b}`,T.doubles,'galvanisé, pour bois traité ; modèle à confirmer'),
  ...(T.seule?[]:[{...manque('Boulons de la lambourde et solin au-dessus',`sur ${D.pieds(Math.round((T.b-T.a)*16)/16)} ; nombre et disposition à confirmer`),r:4}]),...(T.hgarde?[{...manque('Boulons des poteaux du garde-corps',`${T.poteaux} poteaux`),r:4}]:[]),
  {...manque('Vis ou attaches du platelage','galvanisées ou en acier inoxydable, selon le produit'),r:4},...(T.dalle?acier(`Dalle de 4 po au pied de l’escalier, ${D.pieds(T.dalle)} × ${D.pieds(T.fond)}`,1,'béton, ou pierres sur un lit compacté'):[])].map(l=>({hf:1,...l}))}
const pmpTer=T=>boisTer(T).reduce((s,o)=>s+o.n*o.l/12*o.e*o.w/12,0);
// Ses quantités nettes, pour le tableau : `r` et `groupe` en écrivent les rangées.
function quantiteTer(T,r,groupe){const B=boisTer(T),s=(nom,...g)=>{const l=B.filter(o=>g.includes(o.g));if(!l.length)return'';const a=l.reduce(([a,b,c],o)=>[a+o.n,b+o.n*o.l/12,c+o.n*o.l/12*o.e*o.w/12],[0,0,0]);return r(nom,nf(a[0]),nf(a[1]),nf(a[2]))};
 return groupe(`${T.nom} ${T.no}, ${D.pieds(T.src.l)} × ${D.pieds(T.src.p)}`)+s(`Platelage<small>${nf(T.aire/144)} pi²${T.src.pl?', composite':''}</small>`,58)+s('Lambourde et solives',50,51)+s('Rives et entretoises',52,53)+s('Plis des poutres',54)+s('Poteaux 6 × 6',55)+s(`Garde-corps<small>${nf(T.garde/12,1)} pi, ${nf(T.poteaux)} poteaux, ${nf(T.barreaux)} barreaux</small>`,59,60,61,62)+s('Limons et marches',63,64)+r(T.pilier?'Piliers de béton':'Pieux vissés',nf(T.appuis))+`<tr class="somme"><th scope="row">Total</th><td></td><td></td><td>${nf(pmpTer(T))}</td></tr>`}
// Le plan de charpente, la maison en haut : lambourde, solives, poutres, appuis et escalier, avec les mesures principales.
const TEINTES_TER={[1]:'#c9964f',[2]:'#c4883f',[3]:'#e2b878',[4]:'#a66d35',[7]:'#b98a4e'};
function dessinTer(s,T){
 const w=Math.max(300,s.clientWidth||350),E=T.E,bouts=[...Object.values(E).flat().flatMap(e=>[[e.s0,e.d0],[e.s1,e.d1]]),[T.a,0],[T.b,T.prof]],g=Math.min(...bouts.map(p=>p[0])),d=Math.max(...bouts.map(p=>p[0])),b=Math.max(...bouts.map(p=>p[1])),haut=34,e=Math.min((w-96)/(d-g),330/b),X=v=>48+(w-96-(d-g)*e)/2+(v-g)*e,Y=v=>haut+v*e,h=haut+b*e+44;
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('aria-label',`Plan de charpente, ${T.nom.toLowerCase()} ${T.no}`);const trait=(c,x1,y1,x2,y2,o)=>s.append(el('line',{x1,y1,x2,y2,stroke:c,...o}));
 const m0=Math.max(0,T.a-24),m1=Math.min(bati.ici.long(T.i),T.b+24);s.append(el('rect',{x:X(m0),y:Y(0)-9,width:(m1-m0)*e,height:8,fill:'var(--doux)'}));
 const ep=Math.max(1.6,1.5*e);for(const k of[7,3,2,1])for(const q of E[k]||[])trait(TEINTES_TER[k],X(q.s0),Y(q.d0),X(q.s1),Y(q.d1),{'stroke-width':k===7?ep*.8:ep});
 for(const q of E[4]||[])trait(TEINTES_TER[4],X(q.s0),Y(q.d0),X(q.s1),Y(q.d1),{'stroke-width':Math.max(3.5,1.5*q.n*e),'stroke-opacity':.85});
 for(const q of E[5]||[])s.append(el('circle',{cx:X(q.s0),cy:Y(q.d0),r:Math.max(4,(T.pilier?5:2.5)*e),fill:'var(--carte)',stroke:'var(--encre)','stroke-width':1.8}));
 const N=E[8]||[];for(const q of N)trait('var(--encre)',X(q.s0),Y(q.d0),X(q.s1),Y(q.d1),{'stroke-width':1.2});
 if(N.length>1)for(const i of[0,1]){const q=N.at(-1),x=i?q.s1:q.s0,y=i?q.d1:q.d0,c=T.esc.cote;trait('var(--encre)',X(c===1?x:c===2?T.a:T.b),Y(c===1?T.prof:y),X(x),Y(y),{'stroke-width':1.2})}
 const cote_=(x1,y1,x2,y2,t,o)=>{const v=x1===x2;s.append(el('path',{d:v?`M${x1-5} ${y1}h10M${x1-5} ${y2}h10M${x1} ${y1}V${y2}`:`M${x1} ${y1-5}v10M${x2} ${y1-5}v10M${x1} ${y1}H${x2}`,stroke:'var(--encre)','stroke-width':1.3,fill:'none'}),el('text',{x:(x1+x2)/2+(v?-7:0),y:(y1+y2)/2+(v?0:o),'text-anchor':'middle',...(v?{transform:`rotate(-90 ${x1-7} ${(y1+y2)/2})`}:{})},t))};
 cote_(X(T.a),h-26,X(T.b),h-26,D.plan(T.b-T.a),18);cote_(X(g)-16,Y(0),X(g)-16,Y(T.prof),D.plan(T.prof),0);if(T.a>.5&&X(0)>=0)cote_(X(0),12,X(T.a),12,D.plan(T.a),-2)}
$('t-cotes').onclick=$('t-marches').onclick=e=>{const b=e.target.closest('button');if(b&&ter_)clavier({ter:ter_.j,champ:b.dataset.h})};
for(const c of['esc','g','ap','s','e','au','pl'])$('t-'+c).onclick=e=>{const b=e.target.closest('button');if(!b||!terElue())return;if(cible)fermerClavier();const v=b.dataset.x;
 // « Auto », et les réponses d'usage, ne s'enregistrent pas. Sur un autre bord, l'escalier reprend la place proposée.
 changerTer(ter_.j,q=>{if(c==='esc'&&+v!==terElue().v?.esc)delete q.pe;if(v===''||['ap','au','pl'].includes(c)&&v==='0')delete q[c];else q[c]=+v});calculer();memoriser()};
$('t-retirer').onclick=()=>{const T=terElue();if(!T)return;if(cible)fermerClavier();const l=ici().terrasses.filter((_,i)=>i!==T.j);ter_=null;poser(etat.niv,{terrasses:l.length?l:undefined});calculer();memoriser();annoncer(`${T.nom} ${T.no} ${T.k?'retiré':'retirée'}.${bati.ter.length>T.no.slice(1)-1?' Les suivantes changent de numéro.':''}`,'Annuler',()=>revenir(passe,futur))};
// ── Lucarnes ── Posées par-dessus le toit, sans rien y découper ; ce qui se calcule est dans lucarnes.js. Chacune part d'un mur du contour, comme une terrasse, et
// monte sur le versant qui descend vers lui. `luc_` : celle que montre la fiche, tant que son mur et son niveau restent ceux de la fiche ; `vueLuc` : d'où la fiche la montre.
let luc_=null,vueLuc='face';
const lucElue=()=>luc_&&luc_.k===etat.niv&&luc_.mur===etat.mur&&bati?.ici.Lu?.[luc_.j]||null,lucB=()=>(bati?.lucs||[]).filter(T=>T.batie),
 versantDe=(k,i)=>bati.toits.some(T=>T.niveau===k&&!T.sortes.includes(3)&&T.sortes.some((s,q)=>!s&&T.de[q]===i)),
 // De quoi régler une lucarne au-dessus du mur de rang `i` d'un niveau : l'essai du module, la pente de ce versant-là et ce que le Code permet sous la neige de la
 // municipalité. La pente vient du module, qui la donne avec n'importe quelles mesures : sous un toit à deux pentes, les deux versants n'ont pas la même.
 outilsLuc=(k,i,toits,essai)=>{const S=Normes.neige(etat.ville),p=essai(k,i,{a:12,l:36,r:0,h:24,s:.5,t:0,e:16,dg:0,dr:0,fl:0,fh:0,li:6,ch:4}).pente;
  return{essai:v=>essai(k,i,v),pente:p>0?Math.round(p*12e4)/1e4:toits.find(T=>T.niveau===k&&T.de.includes(i))?.pente??etat.S,chevron:(c,entraxe)=>Normes.chevron({S,entraxe,c}),linteau:(c,v)=>Normes.linteauToit({S,c,bout:!v.t})>=v.fl}},
 // Ce que le module ferait d'une lucarne de plus, après les réglages `base` et les lucarnes `autres` : de deux trop proches, c'est elle qui cède la place.
 essayerLuc=(base,autres,S,G)=>{const o=[...base,...autres.flatMap((T,i)=>Lucarnes.nombres(i,256*T.k+T.i,T.v))];
  return(k,i,v)=>{const l=[...o,...Lucarnes.nombres(autres.length,256*k+i,v)];F(mem.o,l.length).set(l);return Lucarnes.lireModule(F(mem.q,Math.min(ZONE,x.c_lucarnes(...S,...G,mem.o,l.length,mem.q,ZONE)))).at(-1)}},
 // La même chose, une fois la maison calculée ; `sauf` : celle qu'on change.
 essaisLuc=(sauf,B=bati)=>{const f=essayerLuc(B.o.slice(0,B.oL),B.lucs.filter(T=>T.rang!=null&&T.rang!==sauf?.rang),[mem.c,B.contour.length],[mem.g,B.drapeaux.length]);
  return(k,i,v)=>{F(mem.c,B.contour.length).set(B.contour);U(mem.g,B.drapeaux.length).set(B.drapeaux);const T=f(k,i,v);F(mem.o,B.o.length).set(B.o);return T}};
// Donne au module les lucarnes de chaque niveau, avec ce que la page propose pour ce qui n'est pas saisi, à la suite des réglages `o`.
function lucarner(K,niv,o,S,G,toits){
 const base=o.slice(),faites=[];let no=0;
 for(const k of K){const N=niv[k];N.Lu=[];if(k!==SS&&etat.forme)for(const[j,q]of(etat.niveaux[k].lucarnes||[]).entries()){
  const i=N.rang[q.m],T={j,k,i,src:q,no:'L'+ ++no,batie:0,signes:1};N.Lu.push(T);if(i==null||N.existants[q.m]||faites.length>=Lucarnes.MAX){T.perdue=i==null?'absent':N.existants[q.m]?'existant':'trop';continue}
  const essai=essayerLuc(base,faites,S,G);T.v=Lucarnes.regler(q,outilsLuc(k,i,toits,essai)).v;T.rang=faites.length;faites.push(T);o.push(...Lucarnes.nombres(T.rang,256*k+i,T.v))}}}
// Ce que le module en fait : ses mesures, et ce qui l'empêche de tenir.
function mesurerLuc(K,niv,S,G,O){
 const L=K.flatMap(k=>niv[k].Lu),M=L.filter(T=>T.rang!=null);if(M.length)for(const r of Lucarnes.lireModule(F(mem.q,Math.min(ZONE,x.c_lucarnes(...S,...G,...O,mem.q,ZONE)))))Object.assign(M.find(T=>T.rang===r.rang),r);
 return L}
// Un étage de plus ou de moins déplace le toit : les lucarnes du dernier niveau le suivent, sur le mur qui porte la même lettre.
function suivreLeToit(de,vers){const L=etat.niveaux[de]?.lucarnes;if(de===vers||!L?.length||!etat.forme)return;
 const A=bati?.niv[de]?.r,B=fautes.length?null:formeDe(vers,reculs(vers)),N=A&&B&&!B.erreurs.length&&!(A.aligne&&B.aligne)?reporter(L,A,B):L;
 poser(vers,{lucarnes:[...(etat.niveaux[vers].lucarnes||[]),...N]});poser(de,{lucarnes:undefined})}
// Celles que montre le plan, au niveau affiché. Comme le toit, elles attendent qu'on lâche le mur qu'on tire.
const lucsVues=()=>etat.niv===SS||etire?.garde&&etire.quoi!=='luc'?[]:(bati?.ici.Lu||[]).filter(T=>T.contour?.length),
 // Un point du plan : `s` le long du mur, depuis son coin gauche, et `y` vers le faîte, depuis sa face.
 surLeToit=(T,s,y)=>[T.g[0]+T.u[0]*(s-T.a)-T.u[1]*(y-T.r),T.g[1]+T.u[1]*(s-T.a)+T.u[0]*(y-T.r)];
function tracerLucs(m,pt){
 for(const T of lucsVues()){const vif=m==='toit',elue_=vif&&T===lucElue(),C=chemin(T.contour.map(pt),true),g=el('g',{class:'lucarne'+(T.batie?'':' refusee')+(elue_?' choisie':''),...(vif?{'data-luc':T.j,...(elue_?{'data-tenue':''}:{}),style:'cursor:grab'}:{'pointer-events':'none'})}),
   trait=(c,a,b)=>{const p=pt(a),q=pt(b);g.append(el('line',{class:c,x1:p[0],y1:p[1],x2:q[0],y2:q[1]}))};
  if(vif)g.append(el('path',{class:'large_',d:C}));g.append(el('path',{class:'pan',d:C}));
  if(!T.seul){trait('arete',T.devant,T.bout);trait('arete',T.contour[2],T.bout);trait('arete',T.contour[4],T.bout)}
  trait('joue',T.g,T.jg);trait('joue',T.d,T.jd);trait('face',T.g,T.d);svg.append(g)}}
// Le numéro de chaque lucarne, et les mesures de celle qu'on a choisie, à l'écart des lettres et des cotes des murs. Rend les places prises, et de quoi écrire.
function numerosLuc(pt,w,h,petit,bas){
 const pris=(bas?[[w-140,0,w,54],...(plusieurs()?[[0,0,$('n-plan').offsetWidth+12,54]]:[])]:[]).concat(etiquettesMurs()),placer=placeur(w,h,pris),L=lucsVues(),faits=[],avant=pris.length;
 for(const T of[...L].sort((a,b)=>(b===lucElue())-(a===lucElue()))){const elue_=T===lucElue(),P=(s,y)=>pt(surLeToit(T,s,y)),l=T.l,fond=T.fond;
  if(elue_)pris.push([-400,-400,0,h+400],[w,-400,w+400,h+400]);const c=placer([[.5,.35],[.5,.15],[.5,.55],[.3,.3],[.7,.3]].map(([f,g])=>P(T.a+l*f,T.r+fond*g)),24,22),g=el('g',{class:'numero luc'+(elue_?' elu':'')+(T.batie?'':' refus'),'data-luc':T.j,...(elue_?{'data-tenue':''}:{}),style:'cursor:grab'});
  g.append(el('rect',{x:c[0]-12,y:c[1]-11,width:24,height:22}),el('text',{x:c[0],y:c[1]+4.8,'text-anchor':'middle'},T.no));faits.push(g);pris.push(boiteDe(T.contour.map(pt)))}
 // Les mesures de la lucarne choisie, à l'écart de ses voisines. Chacune a plusieurs lignes où se coter : devant ou derrière pour la largeur, plus ou moins haut sur le
 // toit pour la distance du coin, d'un côté ou de l'autre pour le recul. La première où l'étiquette a sa place l'emporte, et la ligne la suit.
 const T=lucElue();if(T&&L.includes(T)&&!petit&&!etire){const po=n=>n/G.z,P=(s,y)=>pt(surLeToit(T,s,y)),l=T.l,bord=T.egout+po(17),long=Math.abs(T.u[0])>.5,traits=[],
   // De `a` à `b` le long du mur, à `y` de lui : l'étiquette au milieu, sinon un peu plus loin sur la ligne.
   ligne=(a,b,y,F=[.5,.3,.7,.12,.88])=>F.map(f=>({c:P(a+(b-a)*f,y),p:P(a,y),q:P(b,y)})),
   // Le recul a le moins de choix : il passe d'abord, et la distance du coin, qui en a le plus, à la fin.
   cotes={...(T.r>=6?{r:W=>[1,-1].flatMap(s=>{const x=s>0?T.a+l+bord:T.a-bord;return[0,-16,16,36].map(e=>({c:P(x+s*po((long?W/2:13)+8),T.r/2+po(e)),p:P(x,0),q:P(x,T.r)}))})}:{}),
    l:()=>[...[T.r-bord,T.r-bord-po(18),T.r+T.fond+po(17)].flatMap(y=>ligne(T.a,T.a+l,y)),...ligne(T.a,T.a+l,T.r-bord,[-.8,1.8])],
    ...(T.a>6?{a:()=>[0,30,60,90].flatMap(e=>ligne(0,T.a,T.r+po(e),[.5,.3,.12,0,.7,.88]))}:{})};
  for(const champ in cotes){const vu=cible?.luc===T.j&&cible.champ===champ,t=D.plan(vu&&k.touche?saisie():valeurLuc(T,champ)),W=t.length*7.7+12,C=cotes[champ](W),u=placer(C.map(v=>v.c),W,26),{p,q}=C[u.rang],b=el('g',{'data-luc':T.j,'data-champ':champ,style:'cursor:pointer'});
   traits.push(el('line',{class:'jauge',x1:p[0],y1:p[1],x2:q[0],y2:q[1]}));b.append(el('rect',{class:vu?'cote vise':'cote',x:u[0]-W/2,y:u[1]-13,width:W,height:26,rx:5}),el('text',{x:u[0],y:u[1]+6,'text-anchor':'middle'},t));faits.push(b)}
  // Les lignes d'abord : aucune ne raye l'étiquette d'une autre.
  faits.unshift(...traits)}
 return{pris,siennes:pris.slice(avant),ecrire:()=>svg.append(...faits)}}
function choisirLuc(j){const T=bati?.ici.Lu?.[j];if(!T)return;if(choisie||cible)fermerClavier();manie=ter_=null;etat.mur=T.src.m;luc_={k:etat.niv,mur:etat.mur,j};if(aToit())etat.vue='toit';fiche();dessiner();statut();memoriser();Barre.venir('s-murs')}
// Le milieu d'un intervalle, au demi-pied.
const de_=([a,b])=>Math.round((a+b)/12)*6;
// Modifie une copie de la lucarne `j` du niveau affiché. Le recul et la hauteur que la page proposait restent ceux qu'on voit, et restent proposés tant que `f` n'y touche pas.
const changerLuc=(j,f)=>{const T=bati.ici.Lu[j];poser(etat.niv,{lucarnes:ici().lucarnes.map((q,i)=>{if(i!==j)return q;const n={...q,...(T.v&&(q.p||q.r==null||q.h==null)?{r:T.v.r,h:T.v.h,p:1}:{})};f(n);return n})})};
// Celles qui sont au-dessus du grenier : elles ne s'ouvrent pas dessus, et la page le dit.
const surGrenier=T=>!!T.batie&&T.k===bati.der&&bati.grenier.fait&&[T.g,T.d].some(p=>Grenier.couvre(bati.grenier,p)),lucsDuGrenier=()=>bati.lucs.filter(surGrenier).map(T=>T.no);
// Une lucarne neuve, sur le mur choisi si un versant y descend, sinon sur le plus long. La première va au milieu ; une autre ressemble à sa voisine du même mur : à la même
// distance de l'autre coin si la place est libre, sinon au milieu de ce qui reste.
function ajouterLuc(){
 const k=etat.niv,N=bati.ici,L=ici().lucarnes||[];if(choisie||cible)fermerClavier();
 if(bati.lucs.length>=Lucarnes.MAX){annoncer(`Un plan compte ${Lucarnes.MAX} lucarnes au plus.`);return}
 const essai=essaisLuc(),murs=N.c.noms.map((m,i)=>({m,i,long:N.long(i)})).filter(M=>versantDe(k,M.i)).sort((a,b)=>(b.m===etat.mur)-(a.m===etat.mur)||b.long-a.long),arrondir=v=>Math.round(v*16)/16;
 for(const M of murs){const sa=[...N.Lu].reverse().find(T=>T.i===M.i&&T.batie),O=outilsLuc(k,M.i,bati.toits,essai);
  for(const l of sa?[sa.src.l]:[60,48,36]){const c=(M.long-l)/2,base={...(sa?sa.src:{p:1}),m:M.m,a:arrondir(c),l,...(sa?{r:sa.v.r,h:sa.v.h}:{})},R=Lucarnes.regler(base,O);if(!(R.T?.place1>=R.T?.place0))continue;
   const tient=a=>a>=R.T.place0-.01&&a<=R.T.place1+.01&&essai(k,M.i,{...R.v,a}).batie;let a=[...(sa?[M.long-sa.v.a-l]:[]),c].map(arrondir).find(tient);
   if(a==null){const L=[];for(let w=Math.ceil(R.T.place0/6)*6,de=null;;w+=6){const ok=tient(w);if(ok)de??=w;else if(de!=null){L.push([de,w-6]);de=null}if(w>R.T.place1)break}
    const g=L.sort((p,q)=>q[1]-q[0]-p[1]+p[0])[0];if(!g)continue;a=de_(g)}
   poser(k,{lucarnes:[...L,{...base,a,r:R.v.r,h:R.v.h}]});ter_=null;etat.mur=M.m;luc_={k,mur:M.m,j:L.length};etat.vue='toit';calculer();memoriser();
   if(!L.length&&!bati.lucs.some(T=>T.k!==k))annoncer(lucsDuGrenier().length?Grenier.LUCARNE.pose:'Lucarne posée par-dessus le toit : sous elle, le revêtement reste entier et le comble n’est pas habité. Glissez-la, ou touchez ses mesures.');return}}
 annoncer(k===bati.der&&Pentes.estMansarde(bati.pentes)?'L’outil ne pose pas de lucarne sous une mansarde, dont les versants changent de pente. Pour en poser une, mettez « Pentes des versants » à « Égales ».':murs.length?'Il ne reste pas de place pour une autre lucarne sur ce toit : elle toucherait le faîte, un arêtier, une noue, une rive ou une voisine.':'Aucun versant de ce niveau ne peut porter une lucarne.')}
// Pendant qu'on la glisse : le long de son mur, vers le faîte, ou sur un autre versant. Elle s'arrête où le toit finit, et garde la dernière place où elle tient.
function glisserLuc(t,o){
 const T=t.T,V=t.garde.bati,N=V.ici,n=etat.niv,z=t.G.z,l=T.v.l,s=v=>Math.round(v/o.pas)*o.pas,seizieme=v=>Math.round(v*16)/16,
  pres=(v,L)=>L.filter(w=>Math.abs(w-v)<=o.pres).sort((p,q)=>Math.abs(p-v)-Math.abs(q-v))[0],
  // Ce qu'elle serait là : sur un versant d'une autre pente, son toit, ses chevrons et sa fenêtre changent avec lui.
  outils=i=>(t.outils||={})[i]||=outilsLuc(n,i,V.toits,t.essai),voir=(i,a,r)=>{const{v,T:R}=Lucarnes.regler({...T.src,a,r,h:T.v.h,p:0},outils(i));return{i,a,r,v,T:R}},
  // Sur le mur `i` : la place voulue, retenue par un repère proche, puis ramenée où elle tient, sans toucher à ce que le doigt ne change pas. `arret` : ce qui la retient.
  poserEn=(i,a,r,seul)=>{const L=N.long(i),autres=N.Lu.filter(q=>q!==T&&q.i===i&&q.v);
   a=seizieme(pres(a,[...(i===T.i?[T.v.a]:[]),(L-l)/2,...autres.map(q=>L-q.v.a-l),...N.baies.filter(b=>b.i===i&&!b.hors).map(b=>b.a+b.l/2-l/2)])??s(a));r=seizieme(Math.max(0,pres(r,[...(i===T.i?[T.v.r]:[]),0,...autres.map(q=>q.v.r)])??s(r)));
   const P=voir(i,a,r);if(P.T.batie)return P;
   const serrer=q=>q.T.batie||q.T.place1<q.T.place0?q:voir(i,borne(q.a,Math.ceil(q.T.place0*16)/16,Math.floor(q.T.place1*16)/16),q.r),R=[];if(seul!=='r')R.push(serrer(P));
   if(seul!=='a'&&P.T.reste<6&&r>0){const q=voir(i,a,Math.max(0,Math.floor((r+P.T.reste-6.02)*16)/16));R.push(seul==='r'?q:serrer(q))}
   const q=R.filter(q=>q.T.batie).sort((p,q)=>Math.hypot(p.a-a,p.r-r)-Math.hypot(q.a-a,q.r-r))[0];return q?{...q,arret:Lucarnes.refus(P.T),le:Math.abs(q.a-a)>.1?'a':'r'}:P};
 const[ux,uy]=axe(t.i,N),dx=(t.q[0]-t.de[0])/z,dy=(t.de[1]-t.q[1])/z;let da=dx*ux+dy*uy,dr=dy*ux-dx*uy;
 // Un doigt ne va jamais tout à fait droit : l'écart de travers ne compte que s'il est franc.
 if(Math.abs(dr)*z<14&&Math.abs(dr)<Math.abs(da)*.6)dr=0;else if(Math.abs(da)*z<14&&Math.abs(da)<Math.abs(dr)*.6)da=0;
 let P=poserEn(t.i,t.a+da,t.r+dr,!T.batie||t.i!==T.i?'':!dr?'a':!da?'r':'');const loin=Math.hypot(P.a-t.a-da,P.r-t.r-dr);
 if(!P.T.batie||loin>Math.max(30,T.fond*.45)){
  // Le doigt est passé sur un autre versant : elle s'y pose, son milieu sous lui.
  const q=[(t.q[0]-t.G.X(0))/z,(t.G.Y(0)-t.q[1])/z],L=N.c.noms.map((_,i)=>i).filter(i=>i!==t.i&&versantDe(n,i)).flatMap(i=>{const[vx,vy,x0,y0]=axe(i,N),a=(q[0]-x0)*vx+(q[1]-y0)*vy,y=(q[1]-y0)*vx-(q[0]-x0)*vy;if(y<0||a<0||a>N.long(i))return[];const p=poserEn(i,a-l/2,y-T.fond*.45);return p.T.batie?[{...p,e:Math.hypot(p.a+l/2-a,p.r+T.fond*.45-y)}]:[]}).sort((a,b)=>a.e-b.e)[0];
  if(L&&(!P.T.batie||L.e<loin)){P=L;Object.assign(t,{i:P.i,a:P.a,r:P.r,de:t.q})}}
 const refus=P.T.batie?'':Lucarnes.refus(P.T);if(P.T.batie)t.pose=P;const Q=t.pose;
 if(Q){const m=N.c.noms[Q.i],W={...T,...Q.T,rang:T.rang,i:Q.i,v:Q.v,src:{...T.src,m,a:Q.a}},f=q=>q===T?W:q;etat.mur=m;luc_={...luc_,mur:m};bati=Object.create(V,{lucs:{value:V.lucs.map(f)},ici:{value:{...N,Lu:N.Lu.map(f)}}})}
 const W=Q||{i:T.i,a:T.v.a,r:T.v.r};if(refus)return`Elle ne va pas plus loin : ${refus}.`;
 if(P.arret)return`${T.no} s’arrête ${P.le==='a'?`à ${D.pieds(P.a)} du coin gauche`:P.r?`à ${D.pieds(P.r)} du mur`:'au ras du mur'} : plus loin, ${P.arret}.`;return`${T.no}, mur ${D.lettre(N.c.noms[W.i])} : ${D.pieds(W.a)} du coin gauche, ${D.pieds(seizieme(N.long(W.i)-W.a-l))} de l’autre, ${W.r?`à ${D.pieds(W.r)} du mur`:'au ras du mur'}.`}
const MESURES_LUC={l:'largeur',a:'distance du coin gauche',r:'distance du mur à sa face',h:'hauteur de sa face',fl:'largeur de la fenêtre',fh:'hauteur de la fenêtre'},valeurLuc=(T,c)=>T.v?.[c]??T.src[c]??0,
 avisLuc=T=>Lucarnes.avis(T,{po:D.pouces,pi:w=>D.pieds(Math.round(w*16)/16)}),
 // Ce qui la ferait tenir, et comment le bouton le dit.
 corrigerLuc=T=>{if(T.batie||T.perdue||!T.v)return[];const O=outilsLuc(T.k,T.i,bati.toits,essaisLuc(T));return Lucarnes.corriger(T.src,T.v,T,q=>Lucarnes.regler(q,O))},
 ditCorriger=({c,v})=>({p:'Reprendre les mesures proposées',a:`À ${D.pieds(v)} du coin gauche`,r:v?`Sa face à ${D.pieds(v)} du mur`:'Sa face au ras du mur',h:`Une face de ${D.pieds(v)} de haut`,l:`${D.pieds(v)} de large`,s:`Une pente de ${v}/12`})[c];
// Le bois d'une lucarne, ou de toutes : pièces identiques réunies, avec leur longueur de coupe.
const NOMS_LUC={67:'Lisse',68:'Poteau',69:'Poteau de huisserie',70:'Petit poteau',71:'Linteau',72:'Appui de fenêtre',73:'Sablière',74:'Planche de faîte',75:'Chevron',76:'Empannon',77:'Planche de noue',78:'Pièce du fond',79:'Entrait',80:'Chevron de rive'},
 plageLuc=T=>T?[Lucarnes.PREMIERE+Lucarnes.PARTIES*T.rang,Lucarnes.PREMIERE+Lucarnes.PARTIES*(T.rang+1)]:[Lucarnes.PREMIERE,Lucarnes.PREMIERE+Lucarnes.PARTIES*Lucarnes.MAX];
function boisLuc(T){if(T&&!T.batie)return[];const n=x.c_bois(mem.p,pieces,...plageLuc(T),mem.t,4000),v=F(mem.t,Math.min(4000,n*5)).slice();
 return Array.from({length:v.length/5},(_,i)=>{const[g,e,w,l,q]=v.subarray(i*5,i*5+5);return{g,e,w,l,n:q,nom:`${NOMS_LUC[g]} ${nf(e)} × ${nf(w)}`}}).filter(o=>NOMS_LUC[o.g]).sort((a,b)=>a.g-b.g||b.l-a.l)}
// La lucarne choisie : sa charpente, ses réglages, ce qui la gêne et ce qui la ferait tenir, puis sa liste de coupe. Rend faux si la fiche est celle d'autre chose.
function ficheLuc(){
 const T=lucElue(),s=$('elev');$('s-murs').toggleAttribute('data-luc',!!T);if(!T)return false;vueElev=null;const q=T.src,v=T.v||{},A=avisLuc(T),dit=g=>insecable(A.filter(a=>a.g===g).map(ditAvis).join(' ')),C=corrigerLuc(T);
 $('m-titre').textContent=`Lucarne ${T.no}, ${D.pieds(q.l)} de large`;Barre.mur(T.no,false,'de la lucarne');$('l-alerte').textContent=dit(2);$('l-avis').textContent=dit(1);
 $('l-corriger').hidden=!C.length;$('l-corriger').innerHTML=C.map(o=>`<button class="bouton" data-c="${o.c}" data-v="${o.v}">${ditCorriger(o)}</button>`).join('');
 const presse=(c,w)=>{for(const b of $('l-'+c).children)b.setAttribute('aria-pressed',b.dataset.x===String(w??''))},neuve={r:q.p||q.r==null,h:q.p||q.h==null,fl:!q.f,fh:!q.f},
  bouton=c=>`<button data-h="${c}"><small>${MESURES_LUC[c]}${neuve[c]?', proposée':''}</small>${(c[0]==='f'?D.pouces:D.pieds)(valeurLuc(T,c))}</button>`;
 $('l-cotes').innerHTML=['l','h','a','r'].map(bouton).join('');$('l-fen').innerHTML=v.fl?['fl','fh'].map(bouton).join(''):'';$('l-fen').hidden=!v.fl;
 presse('t',q.t||0);presse('f',q.f===0?0:q.f?'x':'');presse('d',q.d??6);presse('c',q.c);presse('vue',vueLuc);$('l-pente').textContent=v.s?Lucarnes.nombre(v.s*12)+'/12':'à confirmer';$('l-s').children[1].setAttribute('aria-pressed',q.s==null);
 s.replaceChildren();s.toggleAttribute('hidden',!T.batie);$('z-elev').hidden=!T.batie;$('m-coupe').hidden=!T.batie;$('l-vue').parentNode.hidden=!T.batie;$('coupe').innerHTML='';$('m-note').textContent=$('l-note').textContent='';if(!T.batie)return true;
 dessinLuc(s,T);$('m-note').textContent={face:'Charpente vue de face.',cote:'Sa joue droite, vue du dehors, le faîte de la maison à droite.',dessus:'Charpente de son toit, vue de dessus, le faîte de la maison en haut.'}[vueLuc]+` Mur ${D.lettre(q.m)}.`;$('l-note').textContent=insecable(ditLuc(T));
 $('coupe').innerHTML=boisLuc(T).map(o=>`<tr><th scope="row">${o.nom}</th><td>${o.n}</td><td>${o.l>=96?D.pieds(o.l):D.pouces(o.l)}</td></tr>`).join('');return true}
// Ce que la page a retenu, en clair, et ce qui reste à confirmer.
function ditLuc(T){const v=T.v,p=Lucarnes.nombre(v.s*12);
 return[surGrenier(T)?Grenier.LUCARNE.fiche:'Elle se bâtit par-dessus le toit : sous elle, le revêtement reste entier, et le comble n’est pas habité.',v.t?`Un seul versant de ${p}/12, en chevrons 2 × ${v.ch} aux ${v.e} po.`:`Toit à pignon de ${p}/12 : chevrons 2 × ${v.ch} aux ${v.e} po, planche de faîte 2 × ${T.faitiere}, planches de noue 2 × ${T.noue} à plat sur le toit, et un entrait par paire de chevrons.`,
  v.fl?`Ouverture brute de ${D.pouces(v.fl)} sur ${D.pouces(v.fh)}, linteau de deux 2 × ${v.li}.`:'Sans fenêtre.',
  'À confirmer : son poids et la neige qui s’amasse autour. Le fabricant des fermes doit les connaître avant de calculer celles qui la portent.'].join(' ')}
// Les fiches de chantier des lucarnes : celles qui sont pareilles, pièce pour pièce, n'en font qu'une, tracée à la place de la première. `fermes` : celles que porte le
// même toit, le long du mur puis vers le faîte, comme la lucarne.
function fichesLuc(){
 const G=new Map(),n=mem.tp/4,f=F(mem.p,pieces*n),u=U(mem.p,pieces*n),mur=T=>D.lettre(T.src.m);if(partie().toit)for(const T of lucB()){const c=JSON.stringify(['l','r','h','s','seul','egout','rive','pente','fl','fh','fb','linteau','chevron','entraxe'].map(k=>T[k]));G.set(c,[...G.get(c)||[],T])}
 return[...G.values()].map(L=>{const T=L[0],ou=[...new Set(L.map(T=>T.k))].map(k=>[k,[...new Set(L.filter(T=>T.k===k).map(mur))]]),Q=bati.toits.find(Q=>Q.niveau===T.k&&Q.de.includes(T.i)),sur=([a,b])=>[T.a+(a-T.g[0])*T.u[0]+(b-T.g[1])*T.u[1],T.r+(b-T.g[1])*T.u[0]-(a-T.g[0])*T.u[1]],P=Lucarnes.pieces(f,u,pieces,n,T);
  return{T,P,toutes:L,grenier:L.some(surGrenier)?Grenier.LUCARNE.fiche:null,poids:Math.ceil(Lucarnes.poids(P)/10)*10,titre:`${L.length>1?'Lucarnes':'Lucarne'} ${liste(L.map(T=>T.no))}`,cote:`${D.pieds(T.l)} de large`,sous:`${D.pieds(T.l)} de large, ${ou.map(([k,m])=>`${m.length>1?'murs':'mur'} ${liste(m)}, ${NIVEAU[k]}`).join(' ; ')}`,mur:mur(T),niveau:NIVEAU[T.k],niveaux:liste(ou.map(([k])=>NIVEAU[k])),egout:etat.corniche.egout||0,L:bati.niv[T.k].long(T.i),
   fermes:bati.dispo.filter(f=>f.toit===Q?.i).map(f=>[sur(f.a),sur(f.b)]),clous:Normes.clousEntrait({S:Normes.neige(etat.ville),pente:T.s,large:T.l}),autres:L.slice(1).map(o=>({no:o.no,a:o.a,mur:mur(o),niveau:NIVEAU[o.k]})),avis:avisLuc(T).map(ditAvis),coupe:boisLuc(T).map(o=>({nom:o.nom,n:o.n,l:o.l,long:o.l>=96?D.pieds(o.l):D.pouces(o.l)}))}})}
// La charpente, telle que le module l'a taillée, avec ses mesures principales.
function dessinLuc(s,T){
 const n=mem.tp/4,P=Lucarnes.pieces(F(mem.p,pieces*n),U(mem.p,pieces*n),pieces,n,T),V=Lucarnes.vue(P,T,vueLuc),w=Math.max(300,s.clientWidth||350),[g,b,d,t]=boiteDe([...V.pieces.flatMap(q=>q.poly),...V.lignes.flat()]),
  e=Math.min((w-104)/(d-g),300/(t-b)),haut=vueLuc==='face'?22:16,x0=52+(w-104-(d-g)*e)/2,X=v=>x0+(v-g)*e,Y=v=>haut+(t-v)*e,h=haut+(t-b)*e+48;
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('aria-label',`Charpente de la lucarne ${T.no}`);
 for(const l of V.lignes)s.append(el('path',{d:chemin(l.map(p=>[X(p[0]),Y(p[1])])),fill:'none',stroke:'var(--lien)','stroke-width':1.6,'stroke-dasharray':'7 4'}));
 for(const q of V.pieces)s.append(el('path',{d:chemin(q.poly.map(p=>[X(p[0]),Y(p[1])]),true),fill:Lucarnes.TEINTES[q.g],stroke:'#5b3a16','stroke-width':.7}));
 const cote_=(x1,y1,x2,y2,t)=>{const v=Math.abs(x1-x2)<.01;s.append(el('path',{d:v?`M${x1-5} ${y1}h10M${x1-5} ${y2}h10M${x1} ${y1}V${y2}`:`M${x1} ${y1-5}v10M${x2} ${y1-5}v10M${x1} ${y1}H${x2}`,stroke:'var(--encre)','stroke-width':1.3,fill:'none'}),el('text',{x:(x1+x2)/2+(v?-7:0),y:(y1+y2)/2+(v?0:18),'text-anchor':'middle',...(v?{transform:`rotate(-90 ${x1-7} ${(y1+y2)/2})`}:{})},t))};
 for(const c of V.cotes)c.sens==='h'?cote_(X(c.de),h-28,X(c.a),h-28,D.plan(Math.round(c.v*16)/16)):cote_(c.dehors?X(d)+22:X(g)-12,Y(c.a),c.dehors?X(d)+22:X(g)-12,Y(c.de),D.plan(Math.round(c.v*16)/16));
 for(const q of V.mots)s.append(el('text',{x:X(q.p[0]),y:Y(q.p[1])+5,'text-anchor':'middle',style:'paint-order:stroke;stroke:var(--carte);stroke-width:4px'},q.t))}
$('l-cotes').onclick=$('l-fen').onclick=e=>{const b=e.target.closest('button');if(b&&luc_)clavier({luc:luc_.j,champ:b.dataset.h})};
$('l-vue').onclick=e=>{const b=e.target.closest('button');if(b){vueLuc=b.dataset.x;fiche()}};
// Un toucher sur un réglage : ce qui est d'usage, et « Auto », ne s'enregistrent pas.
const reglerLuc=f=>{if(!lucElue())return;if(cible)fermerClavier();changerLuc(luc_.j,f);calculer();memoriser()};
for(const[c,office]of[['t','0'],['f',''],['d','6'],['c','']])$('l-'+c).onclick=e=>{const b=e.target.closest('button');if(b)reglerLuc(q=>{const v=b.dataset.x;if(v===office)delete q[c];else q[c]=+v;if(c==='t')delete q.s})};
$('l-s').onclick=e=>{const b=e.target.closest('button'),T=lucElue();if(!b||!T?.v)return;const g=+b.dataset.g;reglerLuc(q=>{if(g)q.s=borne(Math.round(T.v.s*12)+g,1,24);else delete q.s})};
$('l-corriger').onclick=e=>{const b=e.target.closest('button');if(b)reglerLuc(q=>{const c=b.dataset.c;if(c==='p')q.a=+b.dataset.v;else q[c]=+b.dataset.v;if(c==='p')q.p=1;else if(c==='r'||c==='h')delete q.p})};
$('l-pareille').onclick=()=>{if(lucElue())ajouterLuc()};
$('l-retirer').onclick=()=>{const T=lucElue();if(!T)return;if(cible)fermerClavier();const l=ici().lucarnes.filter((_,i)=>i!==T.j);luc_=null;poser(etat.niv,{lucarnes:l.length?l:undefined});calculer();memoriser();annoncer(`Lucarne ${T.no} retirée.${bati.lucs.length>T.no.slice(1)-1?' Les suivantes changent de numéro.':''}`,'Annuler',()=>revenir(passe,futur))};
// ── Ce que les lucarnes demandent ── Elles se commandent ensemble, avec le toit : leur bois, leurs panneaux, leurs fenêtres et leur enveloppe. Rien ne s'y isole,
// puisque le comble n'est pas habité. Leurs feuilles ont leur propre plan de coupe : `mur` pour les faces et les joues, `toit` pour leurs versants.
const surfacesLuc=()=>{const C=bati.surfaces||=new Map();if(!C.has('lucarnes')){const R={mur:[],toit:[]},n=mem.tp/4,f=F(mem.p,pieces*n),u=U(mem.p,pieces*n);
  if(mem.tp===232)for(const T of lucB())for(const S of Lucarnes.panneaux(Lucarnes.pieces(f,u,pieces,n,T),T))R[S.mur?'mur':'toit'].push({nom:`${T.no}, ${S.nom}`,debout:S.mur,M:Panneaux.surface(S.Q)});C.set('lucarnes',R)}return C.get('lucarnes')},
 sommeLuc=f=>lucB().reduce((s,T)=>s+f(T),0),nomLucs=()=>lucB().length>1?'Lucarnes':'Lucarne',
 // Ses feuilles : `s`, à la surface ; `n`, celles du plan de coupe, ou moins de `assez` quand cela suffit.
 feuillesLuc=(quoi,assez=0)=>{const M=surfacesLuc()[quoi].flatMap(S=>S.M);return{s:Math.ceil(sommeLuc(T=>quoi==='mur'?T.face+2*T.flanc:T.toit)/4608-1e-6),n:M.length?Panneaux.compter(M,{assez}):0}},
 alertesLuc=()=>(partie().toit?bati.lucs:[]).flatMap(T=>{const a=avisLuc(T).find(a=>a.g===2);return a?[`Lucarne ${T.no} : ${ditAvis(a).replace(/^./,c=>c.toLowerCase())}${T.batie||/comptée/.test(a.t)?'':' Elle n’est ni bâtie ni comptée.'}`]:[]}),
 USAGES_LUC={67:'lisses',68:'poteaux',69:'poteaux',70:'poteaux',71:'linteaux',72:'appuis',73:'sablières',74:'faîte',75:'chevrons',76:'chevrons',77:'noues',78:'pièce du fond',79:'entraits',80:'chevrons'};
// Ce qui s'achète pour elles. `couche`, `bardeaux` et `FAIBLE` : les mots que la commande a déjà pour le toit, afin que les mêmes articles se réunissent.
function achatLuc({piece,tel,mesure,manque,releve,couche,bardeaux,FAIBLE}){
 const L=lucB(),P=etat.perte.bois,pan=etat.perte.panneaux,n=x.c_achat_bois(mem.p,pieces,...plageLuc(),mem.t,400),A=F(mem.t,Math.min(400,n*10)).slice(),B=boisLuc(),bois=[],somme=sommeLuc,pi=f=>somme(f)/12,pi2=f=>somme(f)/144;
 for(let i=0;i<A.length;i+=10){const[e,w,,,...N]=A.subarray(i,i+10),nom=`${nf(e)} × ${nf(w)}`,ici=B.filter(o=>o.e===e&&o.w===w);releve?.push({luc:1,e,w,nom,v:N});
  // Peu de planches, de quelques longueurs : la perte se compte par section, et s'ajoute à la plus longue, qui peut remplacer les autres.
  let dit=liste([...new Set(ici.map(o=>USAGES_LUC[o.g]))]);const o=()=>{const r={note:dit};dit='';return r},l=N.slice(0,5).map((q,j)=>({q,t:`${nom} × ${8+2*j} pi`})).filter(o=>o.q),t=l.reduce((s,o)=>s+o.q,0),plus=avecPerte(t,P)-t,long=Math.max(...ici.map(o=>o.l));
  l.forEach((q,i)=>{const r=tel(q.t,q.q,'',o());bois.push(i<l.length-1?r:{...r,plus,t:q.q+plus,total:nf(q.q+plus)})});if(N[5])bois.push(piece(`${nom} de plus de 16 pi`,N[5],P,{note:[dit,`longueur nette de ${D.pieds(Math.ceil(long-.01))} au plus, en bouts joints ou sur commande spéciale`].filter(Boolean).join(' ; '),doute:1}))}
 // Les murs comptent les feuilles de leur plan de coupe, chutes comprises ; le toit, sa surface et la perte, et jamais moins que son plan.
 const m=feuillesLuc('mur'),tm=Math.max(m.n,avecPerte(m.s,pan)),s=feuillesLuc('toit').s,tt=avecPerte(s,pan),c=feuillesLuc('toit',tt).n,v=new Map();
 for(const T of L)if(T.fl){const d=D.pouces(T.fl).replace(' po','')+'\u00a0×\u00a0'+D.pouces(T.fh).replace(/ /g,'\u00a0');v.set(d,(v.get(d)||0)+1)}
 const pente=T=>T.s*12,couvrir=(f,nom,o)=>{const a=pi2(T=>f(pente(T))?T.toit:0);return a>.05?[mesure(nom,a,'pi²',o)]:[]},bande=L.reduce((s,T)=>s+T.egouts/144*Unites.avantToit({pente:pente(T),debord:T.egout,mur:4.5}),0),ligne_=(nom,v,u,o)=>v>.05?[mesure(nom,v,u,o)]:[],rev=pi2(T=>T.face+2*T.flanc);
 return[...bois,ligne(PAN_LUC.mur,m.n,tm,'',{r:3,p:pan,surface:m.s,luc:1,note:'face et joues, feuilles debout ; chutes comprises'}),ligne(PAN_LUC.toit,s,Math.max(tt,c),'',{r:3,p:pan,luc:1,...(c>tt?{min:c,note:'autant qu’au plan de coupe, chutes comprises'}:{})}),
  ...[...v].map(([d,n])=>tel('Fenêtre',n,'',{r:5,note:`ouverture brute ${d}, dans une lucarne en 2 × 4`})),
  ...[mesure('Revêtement extérieur',rev,'pi²'),mesure('Pare-air',rev+pi2(T=>T.fl*T.fh),'pi²',{vente:'pareair'}),mesure('Fourrures 1 × 3 sous le revêtement',rev*.75,'pi',{note:'aux 16 po, selon le revêtement'}),
   ...couvrir(p=>p>3.99,bardeaux(0),{vente:'bardeau'}),...couvrir(p=>p>1.99&&p<=3.99,bardeaux(1),{note:FAIBLE,doute:1}),...couvrir(p=>p<=1.99,'Membrane de toit',{note:'trop plat pour des bardeaux (9.26.3.1.) ; produit à confirmer',doute:1}),
   ...ligne_('Bande de départ',pi(T=>pente(T)>1.99?T.egouts:0),'pi',{vente:'depart'}),...ligne_('Membrane de l’avant-toit des lucarnes',bande,'pi²',{note:'sous leur bande de départ (9.26.5.1.) ; matériau et recouvrements à confirmer (9.26.5.2.)',doute:1}),...ligne_('Membrane sous les bardeaux',pi2(T=>T.toit)-bande,'pi²',{vente:'couche',note:couche,doute:1}),
   ...ligne_('Faîtière et arêtiers en bardeaux',pi(T=>T.faite),'pi',{vente:'faite'}),...ligne_('Membrane de noue',pi(T=>2*T.noueL),'pi',{vente:'noue'}),
   ...ligne_('Solin à gradins, le long des joues',pi(T=>T.gradins),'pi',{note:'un morceau par rang de bardeaux, sous le pare-air (9.26.4.5.) ; métal à confirmer',doute:1}),...ligne_('Solin au pied des faces',pi(T=>T.pied),'pi',{note:'sous le pare-air et par-dessus les bardeaux (9.26.4.5.) ; métal à confirmer',doute:1}),...ligne_('Membrane au haut du versant',pi(T=>T.arriere),'pi',{note:'où le toit de la maison reprend ; à confirmer',doute:1}),
   ...ligne_('Larmier, égouts et rives',pi(T=>T.egouts+T.rives),'pi',{vente:'larmier'}),...ligne_('Fascia, égouts et rives',pi(T=>T.egouts+T.rives),'pi',{vente:'fascia'}),...ligne_('Soffite',pi2(Lucarnes.soffite),'pi²',{vente:'soffite'})].map(l=>({r:6,...l})),
  {...manque('Attaches des lucarnes au toit','vis ou clous à travers le revêtement, jusque dans les fermes ; à confirmer avec leur fabricant'),r:4}].map(l=>({hf:1,...l}))}
const PAN_LUC={mur:'Panneau mural 7/16 po, 4\u00a0×\u00a08',toit:'Panneau de toit 5/8 po, 4\u00a0×\u00a08'};
// Leurs quantités nettes, pour le tableau : `r` et `groupe` en écrivent les rangées.
function quantiteLuc(r,groupe){const L=lucB();if(!L.length)return'';const B=boisLuc(),pmp=l=>l.reduce((s,o)=>s+o.n*o.l/12*o.e*o.w/12,0),s=(nom,...g)=>{const l=B.filter(o=>g.includes(o.g));return l.length?r(nom,nf(l.reduce((s,o)=>s+o.n,0)),nf(l.reduce((s,o)=>s+o.n*o.l/12,0)),nf(pmp(l))):''},
  pan=(nom,a,n)=>`<tr><th scope="row">${nom}<small>${nf(a/144)} pi²</small></th><td colspan="3">${nf(n)} feuilles</td></tr>`;
 return groupe(L.length>1?`Lucarnes ${L.length>3?`${L[0].no} à ${L.at(-1).no}`:liste(L.map(T=>T.no))}`:`Lucarne ${L[0].no}`)+s('Lisses et sablières',67,73)+s('Poteaux',68,69,70)+s('Linteaux et appuis',71,72)+s('Chevrons et entraits',75,76,79,80)+s('Planches de faîte et de noue',74,77)+s('Pièces du fond',78)+`<tr class="somme"><th scope="row">Total</th><td></td><td>${nf(B.reduce((s,o)=>s+o.n*o.l/12,0))}</td><td>${nf(pmp(B))}</td></tr>`
  +pan('Panneaux des murs, 7/16 po',sommeLuc(T=>T.face+2*T.flanc),feuillesLuc('mur').n)+pan('Panneaux du toit, 5/8 po',sommeLuc(T=>T.toit),Math.max(...Object.values(feuillesLuc('toit'))))+r('Ligne : solins, aux joues et au pied','',nf(sommeLuc(T=>T.gradins+T.pied)/12,1))}

// ── Portes et ouvertures intérieures ──
// Elles se posent d'un toucher sur le mur, se glissent le long de lui et se règlent dans une carte, au bas de l'écran.
const porteDe=(c,j)=>bati?.portes.find(b=>b.c===c&&b.j===j),elue=()=>choisie?porteDe(choisie.c,choisie.j):undefined,LIBRE=6;
// Les intervalles où peut commencer, dans le mur de rang `i`, une ouverture de largeur `l` ; `sauf` : celle qu'on déplace.
function places(i,l,sauf){const[g,d]=bati.plages[i],r=[],m=LIBRE-Garage.POTEAUX,bords=limites(bati.ici).filter(q=>q.i===i).map(q=>({i,a:q.p+m,l:-2*m}));let u=g;for(const q of[...[...bati.baies,...bati.portes,...bords].filter(q=>q.i===i&&!q.hors&&q!==sauf).sort((p,q)=>p.a-q.a),{a:d+LIBRE,l:0}]){if(q.a-LIBRE-l>u-.01)r.push([u,Math.max(u,q.a-LIBRE-l)]);u=Math.max(u,q.a+q.l+LIBRE)}return r}
const proche=(P,a)=>P.map(([g,d])=>borne(a,g,d)).reduce((m,v)=>Math.abs(v-a)<Math.abs(m-a)?v:m);
// Arrête une ouverture au pouce, compté du bout de mur le plus proche, là où il y a de la place.
const caler=(z,l,a,P)=>{const r=z.L-a-l;return proche(P,r<a?z.L-l-Math.round(r):Math.round(a))};
// Une ouverture garde sa distance au bout de mur le plus proche : c'est de là qu'on la mesure sur le chantier.
const ancrer=(p,z,a)=>{const r=z.L-a-p.l;p.a=a;if(r<a)p.z=r;else delete p.z};
// La place d'une ouverture dont la largeur devient `l` : centrée, elle le reste ; sinon, elle garde sa distance au bout le plus proche.
function elargir(b,l){const z=bati.Z[b.c],I=places(b.i,b.l,b).find(([g,d])=>b.a>g-.1&&b.a<d+.1),centre=I&&I[1]-I[0]>2&&Math.abs(b.a-(I[0]+I[1])/2)<.6,v=centre?b.a+(b.l-l)/2:z.L-b.a-b.l<b.a?b.a+b.l-l:b.a,P=places(b.i,l,b);return P.length?proche(P,v):v}
const refuser=t=>{pose=null;dessiner();statut();$('stat').textContent=t};
// Le mur intérieur sous le doigt, et le point touché le long de ce mur.
function poserPorte(p){const t=pose,[x_,y_]=enPouces(p);let m=null,loin=34/G.z;
 for(const z of bati.Z){if(!z.ok)continue;const s=borne((x_-z.x0)*z.u[0]+(y_-z.y0)*z.u[1],0,z.L),d=Math.hypot(x_-z.x0-z.u[0]*s,y_-z.y0-z.u[1]*s);if(d<loin){loin=d;m={c:z.k,s}}}
 if(m)ajouterPorte(m.c,m.s,t);else{dessiner();$('stat').textContent='Touchez un mur intérieur, directement sur son trait.'}}
// Ajoute une ouverture au mur intérieur `c`, à `s` pouces de son départ, ou au milieu de sa plus grande place libre.
function ajouterPorte(c,s,t){
 const z=bati.Z[c],q=SORTES[t];if(z.poutre)return refuser('On passe déjà librement sous une poutre : elle ne reçoit pas de porte.');const quoi=t==='libre'?'ouverture':'porte';if((z.src.portes||[]).length>7)return refuser(`Le mur ${c+1} a déjà huit ouvertures.`);
 // Dans un mur court, la plus grande largeur qui entre.
 const n=[q.d,...q.n.filter(v=>v<q.d).reverse()].find(n=>places(z.i,brute(t,n)).length);if(n==null)return refuser(`Le mur ${c+1} est trop court pour une ${quoi} de ${q.n[0]} po.`);
 const l=brute(t,n),P=places(z.i,l),grand=P.reduce((m,p)=>p[1]-p[0]>m[1]-m[0]?p:m),a=s==null?caler(z,l,(grand[0]+grand[1])/2,P):caler(z,l,s-l/2,P),p={t,n,l,o:sensPorte(z,a,l)};
 ancrer(p,z,a);changer(c,w=>(w.portes||=[]).push(p));const j=(ici().cloisons[c].portes).length-1;choisie=null;calculer();memoriser();carte(c,j)}
// Change une mesure d'une porte. La largeur se règle sans la déplacer ; un passe-plat garde son linteau quand son appui bouge.
function reglerPorte(c,j,champ,v){const b=porteDe(c,j),z=bati.Z[c];if(!b)return;
 changer(c,q=>{const p=q.portes[j];
  if(champ==='a'){p.a=v;delete p.z}else if(champ==='z'){p.z=v;p.a=z.L-v-p.l}
  else if(champ==='l'){if(v<12)return;const a=elargir(b,v),d=v-(b.n||0)*SORTES[b.t].f;p.n=b.n&&d>=0&&d<=6?b.n:SORTES[b.t].n.find(n=>Math.abs(brute(b.t,n)-v)<.01)??null;p.l=v;ancrer(p,z,a)}
  else if(champ==='bas'){if(v>=3&&b.tete-v>=12)p.bas=v}
  else if(v>=12){if(b.bas)p.bas=Math.max(3,b.tete-v);else p.haut=v}})}
// La carte d'une porte : sa sorte, sa largeur, son sens et ses mesures brutes.
const ICONES=Object.fromEntries(Object.keys(SORTES).map(t=>{const l=t==='double'||t==='coulissante'?34:26,e=4,dedans=['coulissante','escamotable','libre','guichet'].includes(t),h=30,y=dedans?-h/2:-h+e+2,P=p=>p.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+(-q[1]).toFixed(1)).join('');
 return[t,`<svg viewBox="-9 ${y} ${l+18} ${h}" aria-hidden="true"><path class="plein" d="M-9 -2H0V2H-9zM${l} -2H${l+9}V2H${l}z"/>${D.vantaux(t,l,e,1).map(s=>`<path d="${P(s.p)}"${s.v?' class="vantail"':''}${s.d?' stroke-dasharray="3 2.4"':''}/>`).join('')}</svg>`]}));
$('o-sorte').innerHTML=Object.entries(SORTES).map(([t,q])=>`<button data-t="${t}">${ICONES[t]}${q.nom}</button>`).join('');
function remplirCarte(){
 if($('carte').hidden)return;if(choisie?.piece)return remplirPiece();$('o-piece').replaceChildren();const dehors=choisie?.baie!=null;for(const i of['o-sorte','o-large','o-sens'])$(i).hidden=dehors;$('o-cotes').hidden=$('o-retirer').hidden=false;$('o-cotes').classList.toggle('dehors',dehors);if(dehors)return remplirBaie();const b=elue();if(!b){fermerClavier();return}const q=SORTES[b.t],z=bati.Z[b.c],plis=b.t==='pliante'&&b.l<42;
 $('o-titre').textContent=`${sansPorte(b)?'Ouverture':'Porte'}, mur ${b.c+1}`;$('carte').setAttribute('aria-label',$('o-titre').textContent);
 for(const e of $('o-sorte').children)e.setAttribute('aria-pressed',e.dataset.t===b.t);
 $('o-large').innerHTML=q.n.map(n=>`<button data-n="${n}" aria-pressed="${n===b.n}" aria-label="${n} pouces">${n}</button>`).join('');
 $('o-sens').innerHTML=(['battante','double','pliante'].includes(b.t)?'<button data-o="1">Changer de côté</button>':'')+(b.t==='battante'||plis?'<button data-o="2">Inverser les pentures</button>':b.t==='escamotable'?'<button data-o="2">Inverser la poche</button>':'')+'<button data-o="0">Centrer</button>';
 $('o-cotes').innerHTML=[['l',b.l],['h',b.tete-b.bas],...(b.bas?[['bas',b.bas]]:[])].map(([c,v])=>`<button data-champ="${c}"><small>${c==='bas'?'appui':MESURES[c]}</small>${D.pouces(v)}</button>`).join('');
 const avis=avisBaie(b,etat.niv,z);$('o-note').innerHTML=avis||insecable(b.t==='battante'?`Main ${mainDe(b)} : dos aux pentures, ouvre à ${mainDe(b)}.`:b.t==='escamotable'?'Ouverture à confirmer avec le fabricant.':b.t==='double'?`Deux vantaux de ${b.n?nf(b.n/2,b.n%2?1:0)+' po':'largeur à confirmer'}.`:b.n?`Passage de ${b.n} po une fois le gypse posé.`:'')}
// Celle d'une fenêtre ou d'une porte du contour : ses quatre mesures, comme dans la fiche de son mur.
const baieElue=()=>choisie?.baie!=null?bati?.baies[choisie.baie]:undefined;
function remplirBaie(){
 const b=baieElue();if(!b){fermerClavier();return}const k=etat.niv;
 $('o-titre').textContent=`${nomBaie(b)}, mur ${D.lettre(b.m)}`;$('carte').setAttribute('aria-label',$('o-titre').textContent);
 $('o-cotes').innerHTML=[['a','du coin gauche',D.pieds(b.a)],['l','largeur brute',D.pouces(b.l)],['h','hauteur brute',D.pouces(b.tete-b.bas)],...(b.bas>0&&!enBeton(k)?[['bas','appui, '+(b.creux?'de la dalle':'du plancher'),D.pouces(b.bas)]]:[])].map(([c,t,v])=>`<button data-champ="${c}"><small>${t}</small>${v}</button>`).join('');
 $('o-note').innerHTML=avisBaie(b,k)}
// Ouvre la carte d'une porte, et garde le plan en vue au-dessus d'elle.
function carte(c,j){if(!porteDe(c,j))return fermerClavier();
 if(cible){valider();cible=null;calculer();memoriser()}choisie={c,j};etat.mur=bati.n+c;etat.vue='cloisons';montrerCarte()}
// Le plan reste dans la vue où l'on a touché l'ouverture.
function carteBaie(j){if(cible){valider();cible=null;calculer();memoriser()}const b=bati?.baies[j];if(!b)return fermerClavier();choisie={baie:j};etat.mur=b.m;ter_=luc_=null;montrerCarte()}
function montrerCarte(){
 pose=null;avantCarte||={...loupes.plan};onglet('plan');$('clavier').hidden=true;$('carte').hidden=false;fiche();
 if(!large.matches){monterAuPlan();document.body.style.setProperty('--k',$('carte').offsetHeight+'px');document.body.dataset.clavier=''}approcher();statut();memoriser()}
// Sur un petit écran, le plan grossit autour de la porte choisie : on voit son vantail et ses distances. Il reprend sa taille quand la carte se ferme.
let avantCarte=null;
function approcher(){loupes.plan={k:1,x:0,y:0};dessiner();const b=elue()||baieElue(),q=pieceElue(),f=b?borne(44/(b.l*G.z),1,3):q?borne(72/(Math.min(Pieces.rectangle(q).w,Pieces.rectangle(q).h)*G.z),1,3):1;if(f<1.15)return;
 if(q){const c=Pieces.rectangle(q).c,r=svg.getBoundingClientRect();return viser_loupe('plan',{k:1,x:0,y:0},f,[G.X(c[0]),G.Y(c[1])],[r.width/2,r.height/2])}
 const[ux,uy,x0,y0]=axe(b.i),s=b.a+b.l/2,r=svg.getBoundingClientRect();viser_loupe('plan',{k:1,x:0,y:0},f,[G.X(x0+ux*s),G.Y(y0+uy*s)],[r.width/2,r.height/2])}
const surCarte=f=>e=>{const b=e.target.closest('button'),p=elue();if(!b||!p)return;f(b.dataset,p,bati.Z[p.c]);calculer();approcher();memoriser()};
$('o-sorte').onclick=surCarte((d,b,z)=>{if(d.t===b.t)return;const q=SORTES[d.t],n=q.n.includes(b.n)?b.n:q.d,l=brute(d.t,n),a=elargir(b,l);changer(b.c,w=>{const p=w.portes[b.j];Object.assign(p,{t:d.t,n,l,o:b.o});if(q.bas)p.bas=q.bas;else delete p.bas;ancrer(p,z,a)})});
// Une autre largeur garde le jeu qu'on a donné à l'ouverture brute.
$('o-large').onclick=surCarte((d,b,z)=>{const q=SORTES[b.t],n=+d.n,l=n*q.f+(b.n?b.l-b.n*q.f:q.jeu),a=elargir(b,l);changer(b.c,w=>{const p=w.portes[b.j];p.n=n;p.l=l;ancrer(p,z,a)})});
$('o-sens').onclick=surCarte((d,b,z)=>{if(+d.o)changer(b.c,w=>w.portes[b.j].o=b.o^+d.o);else{const P=places(b.i,b.l,b);if(P.length)changer(b.c,w=>{const I=P.find(([g,d])=>b.a>g-.1&&b.a<d+.1)||P[0];ancrer(w.portes[b.j],z,(I[0]+I[1])/2)})}});
$('o-cotes').onclick=e=>{const b=e.target.closest('button');if(b&&choisie)clavier({...(choisie.baie!=null?{baie:choisie.baie}:{cl:choisie.c,porte:choisie.j}),champ:b.dataset.champ,carte:1})};
$('o-retirer').onclick=()=>{const j=choisie?.baie;if(j!=null){fermerClavier();manuel();poser(etat.niv,{baies:ici().baies.filter((_,i)=>i!==j)});calculer();memoriser();return}const b=elue();if(!b)return;changer(b.c,w=>w.portes.splice(b.j,1));fermerClavier();calculer();memoriser()};
$('o-fini').onclick=()=>{fermerClavier();statut()};

// ── Pièces ──
// Ce que les murs d'un niveau enferment : `bati.niv[k].P`, avec ses `pieces`. Leurs noms sont gardés avec le plan, `etat.niveaux[k].pieces` ; `suivi[k]` retient cette liste
// telle que la page l'a laissée, et les pièces qu'elle nommait : tant que c'est la même, un changement du plan se suit. Une liste venue d'ailleurs, d'une annulation ou
// d'un lien, se lit telle quelle.
let suivi={};
const NOMS_PIECES=['Cuisine','Salon','Salle à manger','Chambre','Salle de bain','Salle d’eau','Bureau','Entrée','Corridor','Buanderie','Garde-manger','Garde-robe','Salle familiale','Salle mécanique','Rangement','Garage'],
 nomPropre=t=>typeof t==='string'?[...t.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').replace(/\s+/g,' ').trim()].slice(0,28).join('').trim():'',
 toutesPieces=()=>bati?bati.ordre.flatMap(k=>bati.niv[k].P.pieces.filter(p=>!p.gaine).map(p=>({k,p}))):[],garages=()=>toutesPieces().filter(({p})=>p.garage);
function trouverPieces(){const M=D.cadreDe(resolu);
 for(const k of bati.ordre){const N=bati.niv[k],P=N.P=Pieces.trouver(N.r,N.Z,epDe(k));let L=etat.forme&&etat.niveaux[k].pieces;
  if(L&&suivi[k]?.L===L){const l=Pieces.suivre(L,suivi[k].A,P.pieces,M);if(l!==L)poser(k,{pieces:L=l.length?l:undefined})}
  const noms=Pieces.habiller(P,L,N,M);for(const p of P.pieces)p.bas=!k&&auGarage(Pieces.rectangle(p).c)?etat.bat.dg:0;suivi[k]=L?{L,A:Pieces.retenir(P.pieces,noms,M)}:null}
 // Sans nom saisi, la pièce où donne la porte de garage s'appelle « Garage ».
 const pris=toutesPieces().map(({p})=>p.nom);for(const{p}of garages())if(!p.nom)pris.push(p.nom=Pieces.libre('Garage',pris))}
// Le contour a changé de cadre : les noms gardent leur place dans la maison.
function porterNoms(L,k,part){if(!L)return{};const l=L.map(e=>({...e,p:e.p.map(part)}));if(suivi[k]?.L===L)suivi[k]={L:l,A:Pieces.deplacer(suivi[k].A,part)};return{pieces:l}}
// Change ce qu'on garde d'une pièce : son nom, ou si elle est chauffée. Sans nom et chauffée, elle ne garde rien.
function inscrire(k,p,o){const M=D.cadreDe(resolu),e={p:Pieces.rectangle(p).c.map((v,i)=>+(v/M[i]).toFixed(5)),nom:'',froid:0,...p.e,...o},
  l=(etat.niveaux[k].pieces||[]).filter(q=>q===p.e||Pieces.en(bati.niv[k].P.pieces,[q.p[0]*M[0],q.p[1]*M[1]])!==p).map(q=>q===p.e?e:q);if(!p.e)l.push(e);
 const r=l.filter(q=>q.nom||q.froid);poser(k,{pieces:r.length?r:undefined})}
// Sa carte s'ouvre d'un toucher, dans la vue des murs intérieurs. `choisie.piece` : un point d'elle, en fractions du plan.
const pieceElue=()=>{const q=choisie?.piece;if(!q||!bati)return null;const M=D.cadreDe(resolu),p=Pieces.en(bati.ici.P.pieces,[q[0]*M[0],q[1]*M[1]]);return p&&!p.gaine?p:null};
// Dans une pièce étroite, la prise de ses murs et de ses fenêtres couvre tout : son milieu, ou son nom, la choisit quand même.
const auMilieu=q=>{const c=enPouces(q),p=Pieces.en(bati.ici.P.pieces,c);if(!p||p.gaine)return false;if(noms_?.b.some(b=>q[0]>b[0]&&q[0]<b[2]&&q[1]>b[1]&&q[1]<b[3]))return true;const r=Pieces.rectangle(p);return Pieces.loin(p,c)>.3*Math.min(r.w,r.h)};
function toucherPiece(q){const p=Pieces.en(bati.ici.P.pieces,enPouces(q));if(!p||p.gaine||p===pieceElue()){if(choisie)fermerClavier();if(p?.gaine){statut();$('stat').textContent='Cet espace est trop petit pour porter un nom.'}return}
 choisie={piece:partDe(Pieces.rectangle(p).c)};autre_=false;montrerCarte()}
// Sous le plafond en pente du dernier étage : ce que sa pente ajoute au-dessus d'une surface, et ce qu'un mur du contour finit plus haut que le niveau. En pouces carrés.
const sousPente=k=>k===bati.der?Plafond.dessous(bati.plafond,Pieces):null;
// D'une face à l'autre : plancher et plafond sans les trémies, murs sans les ouvertures, plinthes sans les portes.
const hauteurDedans=(k,p)=>k===SS?etat.bat.beton-2.5:poteauDe(k)+4.5+(p?.bas||0),mesuresDe=(k,p)=>Pieces.mesurer(p,bati.niv[k],hauteurDedans(k),bati.niv[k].trous,bati.niv[dessus(k)]?.trous,sousPente(k));
const dimensions=(p,autre,f=16)=>{const r=Pieces.rectangle(p),l=v=>D.pieds(Math.round(v*f)/f);return`${r.plein?'':autre}${l(r.w)} × ${l(r.h)}`},ditPiece=p=>`${nf(p.aire/144)} pi²${Pieces.rectangle(p).plein?', ':' ; '}${dimensions(p,'plus grand rectangle : ')}`;
// `autre_` : on écrit un nom qui n'est pas dans la liste.
let autre_=false;
const CARTE_PIECE=`<p class="note" id="o-aire"></p><div class="noms" id="o-noms" role="group" aria-label="Nom de la pièce">${[...NOMS_PIECES.map(n=>[n,n]),['+','Autre…'],['','Sans nom']].map(([v,t])=>`<button data-n="${v}">${t}</button>`).join('')}</div><div id="o-libre" hidden><input id="o-nom" type="text" maxlength="28" autocomplete="off" aria-label="Autre nom"><button class="bouton plein" id="o-nommer">Nommer</button></div><div class="ligne" id="o-chaud"><span>Chauffée</span><div class="choix" id="o-chauffee" role="group" aria-label="Pièce chauffée"><button data-x="1">Oui</button><button data-x="0">Non</button></div></div>`;
function remplirPiece(){
 const p=pieceElue();if(!p){fermerClavier();return}const k=etat.niv,m=mesuresDe(k,p),q=Pieces.racineDe(p.nom),usuel=NOMS_PIECES.includes(q),L=bati.ici.P.pieces.filter(o=>!o.gaine);if(!$('o-aire'))$('o-piece').innerHTML=CARTE_PIECE;
 for(const i of['o-sorte','o-large','o-sens','o-cotes','o-retirer'])$(i).hidden=true;
 $('o-titre').textContent=p.nom||'Pièce sans nom';$('carte').setAttribute('aria-label',p.nom?`Pièce : ${p.nom}`:'Pièce sans nom');
 $('o-aire').textContent=mesure_(`${ditPiece(p)}. Murs : ${nf(m.murs)} pi² ; plinthes : ${nf(m.plinthes)} pi.`);
 for(const b of $('o-noms').children){const n=b.dataset.n;b.setAttribute('aria-pressed',n==='+'?autre_||!!p.nom&&!usuel:n?usuel&&n===q:!p.nom);if(!n)b.hidden=!p.e?.nom}
 $('o-libre').hidden=!autre_;if(autre_&&document.activeElement!==$('o-nom'))$('o-nom').value=p.e?.nom||'';
 $('o-chaud').hidden=!etat.bat.chauffe;for(const b of $('o-chauffee').children)b.setAttribute('aria-pressed',+b.dataset.x===(p.froid?0:1));
 $('o-note').textContent=!etat.bat.chauffe||!p.froid?'':L.length<2?`Aucun mur ne la sépare du logement : tout le niveau compte comme non chauffé. Tracez ce mur, s’il y en a un.`:'Ni isolant ni pare-vapeur de ce côté : ce sont les murs et le plancher qui la séparent du logement qui s’isolent.'}
const nommer=(p,nom)=>{inscrire(etat.niv,p,{nom});autre_=false;calculer();statut();memoriser()},autresNoms=p=>toutesPieces().filter(o=>o.p!==p).map(o=>o.p.nom);
const nomLibre=()=>{const p=pieceElue(),n=nomPropre($('o-nom').value);if(p&&n)nommer(p,n);else{autre_=false;remplirPiece()}};
$('o-piece').onclick=e=>{const b=e.target.closest('button'),p=pieceElue();if(!b||!p)return;const n=b.dataset.n;if(b.id==='o-nommer')return nomLibre();
 if(b.dataset.x!=null){inscrire(etat.niv,p,{froid:+b.dataset.x?0:1});calculer();memoriser();return}
 if(n==='+'){autre_=true;remplirPiece();$('o-nom').focus();$('o-nom').select();return}
 if(n&&p.e&&Pieces.racineDe(p.nom)===n){autre_=false;remplirPiece();return}nommer(p,n&&Pieces.libre(n,autresNoms(p)))};
$('o-piece').onkeydown=e=>{if(e.target.id!=='o-nom')return;e.stopPropagation();if(e.key==='Enter')nomLibre();else if(e.key==='Escape'){autre_=false;remplirPiece()}};
// Tant qu'un mur se déplace sous le doigt, le plan montre une maison provisoire : ses pièces ne sont trouvées qu'au lâcher, et rien d'elles ne s'écrit d'ici là.
const piecesPerimees=()=>bati.ici.Z!==(bati.niv[etat.niv]||bati.niv[0]).Z;
// Sur le plan : la pièce choisie et les pièces non chauffées se teintent.
function teinterPieces(pt){if(piecesPerimees())return;const q=pieceElue();for(const p of bati.ici.P.pieces){const c=p===q?'elue_':p.froid&&etat.bat.chauffe?'froide':'';if(c)svg.append(el('path',{class:c,d:p.t.map(t=>chemin([[t.a0,t.y0],[t.b0,t.y0],[t.b1,t.y1],[t.a1,t.y1]].map(pt),true)).join('')}));if(p===q)svg.append(el('path',{class:'bord_',d:p.faces.map(({s})=>chemin([pt([s[0],s[1]]),pt([s[2],s[3]])])).join('')}))}}
// Le nom et la superficie, au plus près du cœur de chaque pièce, sans couvrir une cote, une lettre, une porte ni l'escalier. Trop petite, elle ne montre que son nom, ou rien.
// Pendant qu'un doigt trace, ils ne bougent pas.
const largeurNom=(t,s)=>Pdf.largeur(t,s,true)*.76,couperNom=t=>{let r=[t],l=largeurNom(t,1);for(const{0:c,index:i}of t.matchAll(/ |-(?=.)/g)){const q=[t.slice(0,i+(c===' '?0:1)),t.slice(i+1)],w=Math.max(...q.map(v=>largeurNom(v,1)));if(w<l){l=w;r=q}}return r};
// Les façons d'écrire une pièce, de la plus complète à la plus courte : des lignes [texte, taille, sorte].
function ecritures(p,s=15){const a=`${nf(p.aire/144)} pi²`,f=[...(p.bas?[[`dalle à −${D.pouces(p.bas)}`,s*.8,'aire']]:[]),...(p.froid&&etat.bat.chauffe?[['sans chauffage',s*.8,'aire']]:[])],A=[[a,s*.87,'aire']];if(!p.nom)return[[...A,...f],A];
 const n=t=>[[p.nom,t,'nom']],c=couperNom(p.nom),d=t=>c.map(l=>[l,t,'nom']);return[...(f.length?[[...n(s),...A,...f],...(p.bas?[[...n(s),f[0]]]:[])]:[]),[...n(s),...A],...(c.length>1?[[...d(s),...A]]:[]),n(s),...(c.length>1?[d(s)]:[]),n(s*.8),...(c.length>1?[d(s*.8)]:[])]}
// Les place dans un dessin : `X` et `Y` y mènent ; `s`, la taille des lettres ; `larg` mesure un mot ; `pris`, les boîtes à laisser libres, et `doux` celles qu'on évite si l'on peut.
const placerNoms=(L,X,Y,s,larg,pris,doux=[],pas)=>L.flatMap(p=>{const V=ecritures(p,s),T=V.map(l=>[Math.max(...l.map(q=>larg(...q))),l.reduce((h,[,s])=>h+s*1.06,0)]),r=Pieces.ecrire(p,X,Y,T,[...pris,...doux],3,pas)||Pieces.ecrire(p,X,Y,T,pris,3,pas);if(!r)return[];
 const[w,h]=T[r.i];let y=r.y-h/2;return[{x:r.x,y:r.y,w,h,lignes:V[r.i].map(([t,s,c])=>{y+=s*1.06;return{t,s,c,y:y-s*.24}})}]});
const boiteDe=P=>[0,1].map(k=>Math.min(...P.map(p=>p[k]))).concat([0,1].map(k=>Math.max(...P.map(p=>p[k])))),boiteR=(b,f=p=>p)=>boiteDe([f([b.x0,b.y0]),f([b.x1,b.y1])]),poutresEn=(N,pt)=>N.Z.filter(z=>z.ok&&z.poutre).map(z=>boiteDe(z.coins.map(pt))),nommees=k=>{const L=bati.niv[k].P.pieces.filter(p=>!p.gaine);return L.some(p=>p.nom)?L:[]};
let noms_=null;
function tracerNoms(m,pt){if(piecesPerimees()){noms_=null;return}
 const L=bati.ici.P.pieces.filter(p=>!p.gaine),nommee=L.some(p=>p.e||p.nom);if(!svg.clientWidth||!nommee&&(m==='contour'||L.length<2)){noms_=null;return}const cle=[bati.cle,m,G.z,G.X(0),G.Y(0)].join();
 if(traits.length&&noms_?.cle===cle){svg.append(noms_.g);return}
 const b=svg.getBoundingClientRect(),B=e=>{const q=e.getBBox();return[q.x,q.y,q.x+q.width,q.y+q.height]},lire=s=>[...svg.querySelectorAll(s)].map(B),
  pris=[...lire('g[data-mur],g[data-cl],g[data-champ],.escalier,.vantail,.balaye,.refus,.charge .case,.charge .pied,.colonne,.pente,.dit-pente'),...['z-plan','n-plan','v-photo','z-retour','outils'].map(i=>$(i).getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-b.left,r.top-b.top,r.right-b.left,r.bottom-b.top])],poutres=lire('.poutre'),
  X=v=>pt([v,0])[0],Y=v=>pt([0,v])[1],g=el('g',{class:'noms-pieces'}),N=placerNoms(L,X,Y,15,largeurNom,pris,poutres);
 for(const{x,lignes}of N)for(const{t,s,c,y}of lignes)g.append(el('text',{class:c,x,y,style:`font-size:${s}px`},t));
 noms_={cle,g,b:N.map(({x,y,w,h})=>[x-w/2-3,y-h/2-3,x+w/2+3,y+h/2+3])};svg.append(g)}

// Les mesures de chaque pièce, par niveau. Rien tant que le bâtiment n'en a qu'une, sans nom. Les espaces trop petits pour un nom comptent ensemble.
const SURFACES=['plancher','plafond','murs','plinthes'];
function parPiece({K,toit}=partie()){const T=toutesPieces(),R=toit&&bati.grenier.fait?bati.grenier:null;if(T.length<2&&!R&&!T.some(({p})=>p.nom))return[];const chaud=etat.bat.chauffe,somme=L=>Object.fromEntries(SURFACES.map(c=>[c,L.reduce((s,l)=>s+l[c],0)])),titre=k=>NIVEAU[k][0].toUpperCase()+NIVEAU[k].slice(1);
 return[...K.map(k=>{const P=bati.niv[k].P.pieces,g=P.filter(p=>p.gaine).map(p=>mesuresDe(k,p)),L=P.filter(p=>!p.gaine).sort((a,b)=>!a.nom-!b.nom||a.nom.localeCompare(b.nom,'fr',{numeric:true})||b.aire-a.aire).map(p=>({nom:p.nom||'Pièce sans nom',dit:dimensions(p,'jusqu’à ',1)+(p.froid&&chaud?' ; non chauffée':''),froid:p.froid&&chaud?1:0,...mesuresDe(k,p)}));
  if(g.length)L.push({nom:g.length>1?'Petits espaces':'Petit espace',dit:'moins de 4 pi², ou moins de 18 po de large',froid:0,...somme(g)});return{k,titre:titre(k),lignes:L,total:somme(L)}}).filter(g=>g.lignes.length),
  ...(R?[{k:GR,titre:titre(GR),lignes:[{nom:'Pièce du grenier',dit:`${Grenier.long(R.large)} × ${Grenier.long(R.dedans)} ; ${Grenier.hauteurs(R)}`,froid:0,...Grenier.mesures(R)}],total:Grenier.mesures(R)}]:[])]}
const notePieces=(K=partie().K)=>{const q=[etat.bat.chauffe&&'de gypse',K.some(sorteDe)&&'de sous-plancher'].filter(Boolean);return`D’une face de mur à l’autre, avant le gypse, au pouce près. Planchers, plafonds et murs en pieds carrés, plinthes en pieds ; cage d’escalier, portes et fenêtres déduites.${K.includes(bati.der)&&bati.plafond.forme?` Le plafond en pente est mesuré sur sa pente, et les murs extérieurs jusqu’à lui${bati.plafond.cloisons?` ; ${bati.plafond.cloisons>1?'les cloisons d’aplomb qui ferment sa partie haute n’y sont pas':'la cloison d’aplomb qui ferme sa partie haute n’y est pas'}`:''}.`:''}${partie().toit&&bati.grenier.fait?' Au grenier, les genoux et les murs de bout comptent avec les murs, les rampants avec le plafond ; la cage de son escalier, qui n’est pas dessiné, n’est pas déduite.':''}${K.some(k=>bati.niv[k].existants.some(Boolean))?' Les murs existants n’y sont pas.':''}${q.length?` La commande compte un peu plus ${q.join(' et ')} : ${q.length>1?'ils passent':'il passe'} aussi au-dessus et au-dessous des murs, et là où deux murs se touchent.`:''}`};
// Ce que les pièces non chauffées d'un niveau retirent à l'enveloppe, et ce qu'elles y ajoutent, en pieds et en pieds carrés. Rien quand tout est chauffé, ou rien.
// Les rives et le plancher du dessus vont avec le niveau qu'ils couvrent, comme dans la commande.
function froideur(k){
 const B=bati.niv,N=B[k],lieu=j=>B[j]?{N:B[j],P:B[j].P}:null,h=dessus(k);if(!etat.bat.chauffe||!bati.ordre.some(j=>B[j].P.pieces.some(p=>p.froid)))return null;
 const vides=B[h]?.trous||[],haut=h==null?{rive:0,aire:0}:Pieces.plancher(sousPlancher(h),lieu(k),lieu(h),vides),pied=k===0&&sorteDe(0)?Pieces.plancher(sousPlancher(0),lieu(dessous(0)),lieu(0)).rive:0;
 const pente=sousPente(k),f=Pieces.froidure({N,P:N.P,h:hauteurDedans(k),ep:epDe(k),toits:bati.toits.filter(T=>T.niveau===k).map(T=>pente&&!T.bas?{...T,plafond:T.plafond-bati.plafond.aire+bati.plafond.plan}:T),haut:pente,vides,ss:k===SS,sous:k===0&&surPoutrelles()?sousPlancher(0):null,logis:k?null:N.logis,bas:k&&k!==SS?B[k-1]:null,sur:k===bati.der&&bati.grenier.fait?Pieces.morceaux(Grenier.plancher(bati.grenier)):null}),
  // Les pièces se mesurent à la charpente, et la dalle du rez-de-chaussée à la face du béton : chaque pièce y garde sa part. Un garage plus bas a sa propre dalle.
  c=f.creux||{dalle:0,seche:0},G=f.creux?bati.garage:{aire:0,beton:0},plat=!!k||!debord()||!coule(),q=plat?1:((partiel()?dalleHors():bati.emprise.aire)-G.beton)/Math.max(1,N.aire-(partiel()?boisDe(B[SS]).aire:0)-G.aire),
  part=n=>f.creux?(f[n]-c[n])*(surPoutrelles()&&!partiel()?0:q)+c[n]*(plat?1:G.beton/Math.max(1,G.aire)):f[n]*q;
 return{...f,dalle:part('dalle'),seche:part('seche'),plancher:haut.aire,rive:k===SS?0:haut.rive+pied}}

// Ce que le grenier aménagé change à l'enveloppe chauffée, en pieds carrés. `sous` : le plafond isolé que son plancher remplace ; `froid` : ce plancher au-dessus
// d'une pièce non chauffée, qui s'isole ; `comble` : ce que ses rampants et son plafond ajoutent au plafond isolé, une fois `sous` ôté ; `fenetres`, celles des pignons.
function isolerGrenier(){const S=etat.forme&&bati.grenier.fait?Grenier.surfaces(bati.grenier):null;if(!S)return{sous:0,froid:0,comble:0,fenetres:0};if(!etat.bat.chauffe)return{sous:0,froid:0,comble:0,fenetres:S.fenetres};
 const froid=froideur(bati.der)?.grenier||0;return{sous:S.plancher-froid,froid,comble:S.rampants+S.plafond-S.plancher+froid,fenetres:S.fenetres}}

// ── Quantités ──
const P_=0xffff0000,E_=0xffff0100,FR_PROF={9.5:'9 1/2',11.875:'11 7/8',14:'14',16:'16'},conf='section à confirmer';
// Additionne les quantités de plusieurs parties du bâtiment, chacune donnée par ses numéros de pièces.
// Les semelles filantes du sous-sol selon le Code : celle des murs de béton, puis celles des murs porteurs, regroupées par grandeur.
const ditSemelle=s=>s?`au moins ${s.l} po de large et ${s.ep} po d’épais selon le Code, sur un sol ordinaire ; armature à confirmer`:'largeur, épaisseur et armature à faire calculer',
 surSemelle=()=>{const P=bati.ordre.filter(k=>k!==SS&&sorteDe(k)),G=bati.grenier;return{planchers:P.length+(G.fait?1:0),solives:Math.max(G.fait?G.large:0,...P.map(porteeMax))}},
 // La semelle des murs de béton : celle qu'on a choisie, sinon la plus petite que le Code permette. Son béton se compte sur la ligne du milieu des murs.
 semelleCode=()=>Normes.filante({...surSemelle(),ep:etat.bat.ep}),semelleChoisie=()=>{const{sl,se,ep}=etat.bat,c=semelleCode();return sl&&se?{l:sl,ep:se,petite:!!c&&(sl<c.l-.01||se<Math.max(4,(sl-ep)/2)-.01)}:null},semelleMur=()=>semelleChoisie()||semelleCode(),
 ditMur=s=>`${nombre16(s.l)} × ${nombre16(s.ep)} po`,nombre16=v=>D.pouces(v).replace(/ po$/,''),betonSemelle=s=>{const V=bati.niv[SS].E;return V.neuf*(1-etat.bat.ep/3/V.tour)*s.l*s.ep/144},
 ditFilante=()=>{const s=semelleChoisie();return s?`${ditMur(s)} ; ${s.petite?`trop petite, le Code en demande ${(c=>`${c.l} × ${Math.max(c.ep,Math.ceil((s.l-etat.bat.ep)/2-.01))}`)(semelleCode())} po au moins`:'armature à confirmer'}`:ditSemelle(semelleCode())},
 // Sous les murs porteurs posés sur le béton du niveau `k` : tous ceux du sous-sol, et au rez-de-chaussée ceux de la dalle. Sans étage au-dessus, le
 // tableau du Code ne dit rien. Leur longueur en pieds, par grandeur de semelle.
 semelleDe=(z,k)=>{const n=etagesSur(k,[(z.x0+z.x1)/2,(z.y0+z.y1)/2]);return n||k===SS?Normes.filante({planchers:Math.max(1,n),solives:Math.max(0,...bati.ordre.filter(j=>j!==SS&&j!==k&&sorteDe(j)).map(porteeMax)),dedans:true,ep:z.e}):undefined},
 filantes=(k=SS)=>{const m=new Map();for(const z of bati.niv[k]?.Z||[])if(z.ok&&z.porteur&&surDalle(z,k)){const s=semelleDe(z,k),d=s===undefined?'largeur, épaisseur et armature à confirmer':ditSemelle(s);m.set(d,(m.get(d)||0)+z.L/12)}return[...m].map(([dit,l])=>({dit,l}))};
const metre=(...P)=>{const s=new Float64Array(180);for(const[de,a]of P){x.c_metre(mem.p,pieces,de,a,mem.t,180);const t=F(mem.t,180);for(let i=0;i<180;i++)s[i]+=t[i]}return i=>[...s.slice(i*4,i*4+4)]};
const contourDe=k=>[256*k,256*k+bati.niv[k].n],dedansDe=k=>[256*k+bati.niv[k].n,256*k+256],plancherDe=k=>[P_+k,P_+k+1],escalierDe=k=>[E_+k,E_+k+1],TOIT=[TOUT,TOUT],BOUTS_G=[Grenier.MURS,Grenier.MURS+2],SOL_G=[Grenier.PLANCHER,Grenier.PLANCHER+1];
// Les murs intérieurs d'un niveau sans ses poutres, par numéros qui se suivent ; puis les poutres de quelques niveaux.
// Des numéros qui se suivent ne font qu'une plage : le moteur parcourt toutes les pièces à chaque plage qu'on lui demande.
const plages=I=>I.reduce((r,i)=>{const d=r.at(-1);if(d?.[1]===i)d[1]++;else r.push([i,i+1]);return r},[]),mursDe=k=>plages(bati.niv[k].Z.filter(z=>z.ok&&!z.poutre).map(z=>256*k+z.i)),poutresDe=K=>K.flatMap(k=>bati.niv[k].Z.filter(z=>z.ok&&z.poutre).map(z=>({k,z})));
// Ce que la commande dit de l'ouverture pour les conduits : toutes les poutrelles de cette longueur l'ont, quelques-unes, ou aucune.
const ditConduit=({k,n,w})=>{const c=etat.sol.conduit;return!c||sorteDe(k)!==1?'':!w?' ; sans ouverture pour les conduits':` ; ${w<n?`${w} avec `:''}ouverture de ${c} × ${D.pouces(etat.sol.prof-3)} pour les conduits, placée selon la fiche du plancher`};
const nomPoutrelle=k=>sorteDe(k)===1?`Poutrelle ajourée de ${FR_PROF[etat.sol.prof]} po, en 2 × 4`:`Poutrelle en I de ${FR_PROF[etat.sol.prof]} po`,
 // Contre le bâtiment existant, une lambourde tient lieu de solive de rive : sa longueur en pieds, et le nombre de murs.
 lambourde=fl=>fl.reduce(([l,n],k)=>{const N=sousPlancher(k);return[l+N.E.tour-N.E.neuf,n+N.c.noms.filter(c=>N.existants[c]).length]},[0,0]),
 // La hauteur d'une colonne sous la poutre d'office, de la dalle au dessous de la poutre, en pouces.
 colonneOffice=()=>etat.bat.beton-4+1.5-9.25,
 rive=()=>etat.sol.prof+2.21875,hautPouces=v=>D.pouces(Math.round(v*16)/16);
// Le nom des poteaux d'un niveau, en 2 × `m`, et ce qu'il faut en dire : précoupés, ou à couper dans une longueur du commerce.
const precoupe=k=>k!==SS&&{8:'92 5/8',9:'104 5/8',10:'116 5/8'}[etat.niveaux[k].H],nomPoteau=(k,m)=>precoupe(k)?`2 × ${m} précoupé, ${precoupe(k)} po`:`2 × ${m}, poteaux de ${hautPouces(poteauDe(k))}`,
 notePoteau=(k,t)=>precoupe(k)?{}:k===SS?{note:'à couper sur place'}:poteauDe(k)>192?{note:'plus longs que 16 pi : bois d’ingénierie, '+conf,doute:1}:{note:`à couper dans du ${Math.max(8,Math.ceil(poteauDe(k)/24-.001)*2)} pi`};
// Combien de poteaux n'ont pas la longueur de ceux du niveau : ceux-là se coupent dans des longueurs du commerce.
const tailles=([de,a])=>{if(!angles_())return 0;const n=Math.min(10000,x.c_poteaux(mem.p,pieces,de,a,mem.t,30000)),v=F(mem.t,n*3);let s=0;for(let i=0;i<n;i++)s+=v[i*3+2];return s},
 // Les feuilles de 4 × 8 qu'entament les murs du contour de ces niveaux, pignons compris, d'après les morceaux posés. Elles sont debout : une par 4 pi de
 // mur et par 8 pi de haut, puis une bande. Une fenêtre se découpe dans sa feuille et ne rend rien ; devant une porte, plus haute que 6 pi, rien ne se pose.
 // Les bandes et les bouts se taillent ensemble, les plus hauts d'abord, et deux morceaux de pignon pareils, tête-bêche.
 // Chaque pièce du module fait 58 mots : sa boîte aux mots 32 à 37, puis son genre (41), sa surface (44), son mur (45) et son rang (53). Rend 0 si
 // elle a changé de taille : le compte se fait alors à la surface.
 feuillesMur=K=>{if(mem.tp!==232)return 0;
  const n=mem.tp/4,u=U(mem.p,pieces*n),f=F(mem.p,pieces*n),P=K.map(contourDe),C=new Map(),L=[],biais=new Map(),R=[],trait=.125;
  for(let o=0;o<pieces*n;o+=n){const m=u[o+45];if(u[o+41]!==10||!P.some(([a,b])=>m>=a&&m<b))continue;const c=m+'/'+u[o+53],q={b:[...f.subarray(o+32,o+38)],s:f[o+44]};if(C.has(c))C.get(c).push(q);else C.set(c,[q])}
  for(const l of C.values()){const G=[];for(const q of l.sort((p,q)=>p.b[2]-q.b[2])){const g=G.at(-1);if(g&&q.b[2]-Math.max(...g.map(p=>p.b[5]))<72)g.push(q);else G.push([q])}
   for(const g of G){const b=g.map(q=>q.b).reduce((a,b)=>a.map((v,i)=>i<3?Math.min(v,b[i]):Math.max(v,b[i]))),w=Math.min(48,Math.hypot(b[3]-b[0],b[4]-b[1]));let h=b[5]-b[2];const pente=g.length>1?0:2*(h-g[0].s/w);
    for(;h>96.01;h-=96)L.push([w,96]);if(h<.3)continue;if(pente<1){L.push([w,h]);continue}const p=Math.min(h,pente),c=[w,h,p].map(Math.round).join();if(!biais.has(c))biais.set(c,[]);biais.get(c).push([w,h,p])}}
  for(const l of biais.values())while(l.length){const[w,h,p]=l.pop();if(l.length&&2*h-p<=96){l.pop();L.push([w,2*h-p])}else L.push([w,h])}
  for(const[w,h]of L.sort((a,b)=>b[1]-a[1]||b[0]-a[0])){let r;for(const q of R){r=q.rangs.find(r=>r.w>=w&&r.h>=h);if(!r&&q.h>=h){q.h-=h+trait;q.rangs.push(r={h,w:48.6})}if(r)break}if(!r)R.push({h:96-h-trait,rangs:[r={h,w:48.6}]});r.w-=w+trait}
  return R.length},
 // Ce que les hauteurs propres, et un garage plus bas, ajoutent à l'aire des murs neufs du contour, en pieds carrés, et l'aire d'un mur intérieur. Un mur existant n'a
 // pas de hauteur propre, et ne reçoit rien non plus jusqu'à la dalle du garage.
 enPlus=(N,h)=>N.profils.reduce((s,p,i)=>p&&i<N.n?s+(Hauteurs.aire(p,N.long(i))-N.long(i)*h)/144:s,0)+(N.bas||[]).reduce((s,P,i)=>i<N.n&&!N.existants[N.c.noms[i]]?s+Garage.enPlus(P,0,1e9)/144:s,0),aireDe=(N,z,h)=>(N.profils[z.i]?Hauteurs.aire(N.profils[z.i],z.L):z.L*h)/144+Garage.enPlus(N.bas?.[z.i],0,z.L)/144;
// Un poteau d'une longueur à part tient dans un mur à hauteur propre, à la poutre qui entre dans son mur, ou dans un garage plus bas. `L` : ses murs, niveau et rang.
// Un mur qui va de la maison au garage peut en avoir des deux dernières sortes : celui du garage a le pied plus bas que le plancher.
const sortesAPart=(k,i)=>{const N=bati.niv[k];if(N.profils[i])return[0];if(!N.bas?.[i])return[1];const L=elevation(i,k).filter(q=>q[0]===2&&Math.abs(q[6]-poteauDe(k))>.01);return[1,2].filter(j=>L.some(q=>(q[3]<-.01)===(j===2)))},
 ditAPart=(L,vrai=M=>M.length)=>{const M=[...new Map(L.map(([k,i])=>[256*k+i,[k,i]])).values()].map(m=>({m,s:sortesAPart(...m)}));return liste(['des murs à hauteur propre','sous une poutre','du garage, jusqu’à sa dalle'].filter((_,j)=>vrai(M.filter(o=>o.s.includes(j)).map(o=>o.m))))};
// Ce que demande le toit plat, compté à part des murs et des planchers : ses pièces portent toutes le numéro du toit. `rive`, `rives` : ses solives de rive neuves, en pieds et en
// nombre ; `bois` : la lisse, les poteaux et la sablière de son parapet ; `pont` : l'aire de ses feuilles, sans celles des toits bas ; `feuilles` : les panneaux du parapet.
function platDe(toit){
 const P=toit&&bati.plat;if(!P)return null;const q=metre(TOIT),T=bati.toits.at(-1),n=mem.tp/4,u=U(mem.p,pieces*n),f=F(mem.p,pieces*n),z=bati.infos[6+6*bati.der]+P.pont;let pont=0;
 for(let o=0;o<pieces*n;o+=n)if(u[o+41]===9&&ToitPlat.auPontage(f[o+37],f[o+34],z))pont+=f[o+44]/144;
 return{P,q,pont,rive:q(19)[1]-P.adosse,rives:q(19)[0]-T.sortes.filter(s=>s===2).length,bois:[1,4,7].map(q).reduce((s,v)=>s.map((a,i)=>a+v[i]),[0,0,0]),faces:q(10)[3],feuilles:ToitPlat.feuilles(P.couronnement+P.releve,P.parapet)}}
// Le point le plus haut du bâtiment, tel qu'on le nomme ; et la pente des toits qui en ont une, celle d'un toit bas à part quand elle diffère.
const ditSommet=()=>!bati.plat?bati.dispo.length?'faîte':'haut du toit':sommet()>bati.infos[6+6*bati.der]+bati.plat.cime+.1?'haut du toit':bati.plat.parapet?'dessus du parapet':'dessus du pontage',
 ditPentes=()=>{const G=bati.toits.at(-1),b=bati.toits.find(T=>T.bas&&T.pente!==G.pente);return G.plat?b?`pente ${b.pente}/12`:'':`${Pentes.phrase(G.pans)}${b?`, ${b.pente}/12 au toit bas`:''}`};
// Ce qui porte les murs d'un étage : pour chaque mur, les pieds au-dessus du vide, en porte-à-faux ou sur un mur existant, d'après les murs du niveau
// du dessous et ses murs intérieurs porteurs.
function appuisDe(k){
 const N=bati.niv[k],B=bati.niv[dessous(k)];if(!k||k===SS||!N||!B||N.r.pareil&&B.r.pareil&&!B.existants.some((v,m)=>v&&!N.existants[m]))return[];
 const C=D.antihoraire(N.r),n=C.length,Cb=D.antihoraire(B.r),pres=(p,a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];return{d:Math.abs((p[0]-a[0])*u[1]-(p[1]-a[1])*u[0]),dans:s>-6&&s<l+6,u}};
 return C.flatMap((p,i)=>{const q=C[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],m=D.coteDe(N.r,N.r.direct?i:n-1-i);if(N.existants[m])return[];const pas=L/Math.max(1,Math.round(L/6)),r={m,vide:0,dehors:0,exi:0,u,p,L};
  for(let s=pas/2;s<L;s+=pas){const t=[p[0]+u[0]*s-u[1]*epDe(k)/2,p[1]+u[1]*s+u[0]*epDe(k)/2],par=o=>o.dans&&o.d<6.1&&Math.abs(o.u[0]*u[1]-o.u[1]*u[0])<.02;
   const sous=Cb.flatMap((a,j)=>par(pres(t,a,Cb[(j+1)%Cb.length]))?[!!B.existants[D.coteDe(B.r,B.r.direct?j:Cb.length-1-j)]]:[]);
   if(sous.includes(false)||B.Z.some(z=>z.ok&&(z.porteur||z.poutre)&&par(pres(t,[z.x0,z.y0],[z.x1,z.y1]))))continue;if(sous.length){r.exi+=pas;continue}
   if(D.dansPoly(Cb,t)){r.vide+=pas;r.v0??=s-pas/2;r.v1=s+pas/2}else r.dehors+=pas}
  return r.vide>18||r.dehors>18||r.exi>18?[r]:[]})}
const avisAppuis=K=>K.flatMap(k=>{const A=appuisDe(k),V=A.filter(a=>a.vide>18),H=A.filter(a=>a.dehors>18),X=A.filter(a=>a.exi>18),mur=l=>`${l.length>1?'Les murs':'Le mur'} ${liste(l.map(a=>D.lettre(a.m)))} du ${NIVEAU[k]}`;
 return[...(V.length?[`${mur(V)} ${V.length>1?'n’ont':'n’a'} pas de mur dessous : poutre ou mur porteur à confirmer.`]:[]),...(H.length?[`${mur(H)} ${H.length>1?'dépassent':'dépasse'} le ${NIVEAU[dessous(k)]} : porte-à-faux à faire calculer.`]:[]),...(X.length?[`${mur(X)} ${X.length>1?'porteraient':'porterait'} sur le mur existant du ${NIVEAU[dessous(k)]}, avec le bout du plancher et le toit : appui neuf à prévoir, ou mur existant à faire vérifier par un ingénieur.`]:[])]});
// La partie du bâtiment choisie : tout, un niveau, ou le toit seul.
const partie=()=>{const L=terB(),p=plusieurs()||L.length?etat.partie:'tout';return p==='terrasse'&&L.length?{K:[],toit:false,ter:L,nom:nomTers(L).toLowerCase()}:p==='tout'||!(p==='toit'||ordre().includes(+p))?{K:ordre(),toit:true,tout:true,ter:L,nom:''}:p==='toit'?{K:[],toit:true,ter:[],nom:'toit'}:{K:[+p],toit:false,ter:[],nom:NIVEAU[+p]}};
const parties=()=>[['tout','Tout'],...ordre().map(k=>[String(k),COURT[k]]),['toit','Toit'],...(terB().length?[['terrasse',nomTers(terB())]]:[])];
for(const g of['q-partie','i-partie'])$(g).onclick=e=>{const b=e.target.closest('button');if(!b)return;etat.partie=b.dataset.x;quantites();memoriser()};
// Le module n'a pas su finir un toit bas contre le mur de l'étage.
const SANS_APPUI='avec ces pignons, il ne peut pas s’appuyer partout contre le mur de l’étage. Un versant y descend : changez un pignon, ou faites dessiner ce raccord.';
function quantites(){
 if(!bati)return;const{K,toit,tout,ter,nom}=partie(),hors=K.filter(k=>k!==SS),fl=K.filter(sorteDe),q=metre(...K.flatMap(k=>[contourDe(k),dedansDe(k),plancherDe(k),escalierDe(k)]),...(toit?[TOIT]:[])),ext=metre(...hors.map(contourDe)),int=metre(...K.flatMap(mursDe)),PO=poutresDe(K),planch=metre(...fl.map(plancherDe)),est=estimees();
 for(const g of['q-partie','i-partie']){const h=$(g),l=parties(),c=l.join();h.parentNode.hidden=!plusieurs()&&!terB().length;if(h.dataset.l!==c){h.dataset.l=c;h.innerHTML=l.map(([v,t])=>`<button data-x="${v}">${t}</button>`).join('')}const v=tout?'tout':nom==='toit'?'toit':ter.length?'terrasse':String(K[0]);for(const b of h.children)b.setAttribute('aria-pressed',b.dataset.x===v)}
 // Les poteaux qui arrivent précoupés, par longueur : ceux d'un mur à hauteur propre se coupent au chantier.
 const haut=new Map();for(const k of hors){const n=metre(contourDe(k))(2)[0]-tailles(contourDe(k));if(precoupe(k)&&n)haut.set(precoupe(k),(haut.get(precoupe(k))||0)+n)}
 const ditHaut=!haut.size?'':`<small>${[...haut.values()].reduce((a,b)=>a+b)===ext(2)[0]?`précoupés, ${[...haut.keys()].join(' et ')} po`:'dont '+liste([...haut].map(([h,n],i)=>`${nf(n)}${i?'':n>1?' précoupés':' précoupé'} de ${h} po`))}</small>`;
 const lignes=(q,int)=>[['Lisse basse',1],[int||!ditHaut?'Poteaux':`Poteaux ${ditHaut}`,2],['Poteaux de huisserie',3],['Petits poteaux',4],[K.some(k=>bati.niv[k][int?'portes':'baies'].some(leve))?'Linteaux et têtes d’ouverture':'Linteaux',5],[`Linteaux composites <small class="confirmer">${conf}</small>`,28],['Appuis de fenêtre',6],['Sablière double',7],['Blocages de jonction',16]].filter(([,i])=>q(i)[0]);
 const Pl=platDe(toit),mural=ext(10)[3],debout=mural?feuillesMur(hors):0,feuilles=i=>i===10&&debout||Math.ceil((i===10?mural:i!==9||!Pl?q(i)[3]:penches().length?q(9)[3]-Pl.pont:0)/32),c_=`<small class="confirmer">${conf}</small>`;
 $('q-titre').textContent=tout?`Quantités pour ${nf(bati.total)} pi²`:`Quantités, ${nom}`;
 const pr=proposees(K);$('q-garder').hidden=!pr.length||!!fautes.length;
 $('q-etat').innerHTML=fautes.length?`<b class="confirmer">Dernière forme valide : ${resolu.erreurs.length?'le contour actuel ne ferme pas':'un niveau est à corriger'}.</b>`:est.length?`<b class="confirmer">Quantités provisoires :</b> ${liste(est)} ${est.length>1?'sont encore estimées':'est encore estimée'} d’après le dessin.`:'Toutes les cotes sont saisies ou déduites.';
 if(pr.length)$('q-etat').innerHTML+=`<br><b class="confirmer">Portes et fenêtres proposées, à confirmer</b>${plusieurs()?` : ${liste(pr.map(k=>NIVEAU[k]))}`:''}. Touchez un mur pour les changer, ou gardez-les.`;
 // Un contour qui gagne des côtés laisse moins de place aux murs intérieurs : les derniers ne se bâtissent plus.
 {const T=K.flatMap(k=>{const n=bati.niv[k].Z.filter(z=>z.trop).length,s=n>1?'s':'';return n?[`${n} mur${s} intérieur${s} au ${NIVEAU[k]}`]:[]});if(T.length)$('q-etat').innerHTML+=`<br><b class="confirmer">De trop, ni construits ni comptés :</b> ${liste(T)}. ${PLEIN()}.`}
 if(omis.length)$('q-etat').innerHTML+=`<br><b class="confirmer">Plan trop grand, laissé de côté à l’ouverture :</b> ${liste(omis)}. ${PLEIN()}, ${MAX_BAIES} ouvertures, ${MAX_PIECES} noms de pièces et ${MAX_ESC} escaliers.`;
 for(const k of K)for(const E of bati.niv[k].departs)if(E.defauts.length)$('q-etat').innerHTML+=`<br><b class="confirmer">Escalier${noEsc(E)} du ${NIVEAU[k]} à corriger :</b> ${E.defauts.join(' ')}`;
 let pmp=0;const r=(n,a,b='',c='')=>`<tr><th scope="row">${n}</th><td>${a}</td><td>${b}</td><td>${c}</td></tr>`,T=[0,1,2,3,4,5].map(i=>penches().reduce((s,t)=>s+t.mesures[i],0)),groupe=t=>`<tr class="groupe"><th scope="colgroup" colspan="4">${t}</th></tr>`,pan=(n,i,m='',s=q(i)[3],f=feuilles(i))=>`<tr><th scope="row">${n}<small>${nf(s)} pi²${m}</small></th><td colspan="3">${nf(f)} feuilles</td></tr>`;
 const l3=(n,i,m='',Q=q)=>Q(i)[0]?r(n+m,nf(Q(i)[0]),Q(i)[1]?nf(Q(i)[1]):'',Q(i)[2]?nf(Q(i)[2]):''):'';
 const mur=(q,titre,int)=>{const l=lignes(q,int);if(!l.length)return'';let a=0,b=0;for(const[,i]of l)if(i!==28){a+=q(i)[1];b+=q(i)[2]}pmp+=b;return groupe(titre)+l.map(([n,i])=>r(n,nf(q(i)[0]),nf(q(i)[1]),i===28?'':nf(q(i)[2]))).join('')+`<tr class="somme"><th scope="row">Total</th><td></td><td>${nf(a)}</td><td>${nf(b)}</td></tr>`};
 if(toit&&bati.toits.some(T=>T.doute))$('q-etat').innerHTML+=`<br><b class="confirmer">Toit bas à confirmer :</b> ${SANS_APPUI}`;
 for(const t of avisAppuis(K))$('q-etat').innerHTML+=`<br><b class="confirmer">${t}</b>`;
 const V=bati.niv[SS]?.E,m3=v=>nf(v/35.3147,1)+' m³',haut_=tout&&!fautes.length?`<tr><th scope="row">Hauteur du sol au ${ditSommet()}<small>terrain à ${D.pouces(-terrain())} sous le plancher</small></th><td colspan="3">${D.pieds(Math.round((sommet()-terrain())*16)/16)}</td></tr>`:'';
 $('q-corps').innerHTML=mur(ext,`Murs du contour, en 2 × ${gros()}`)+mur(int,'Murs intérieurs',true)
  +(PO.length?groupe(PO.length>1?'Poutres et colonnes':'Poutre et colonnes')+[...PO.reduce((m,{z})=>{const a=(n,v,l)=>{const q=m.get(n)||[0,0];m.set(n,[q[0]+v,q[1]+l])};a(`Poutre de ${z.dit}`,1,(z.va[1]-z.va[0])/12);if(z.colonnes.length)a(`Colonnes, ${z.fut}`,z.colonnes.length,z.colonnes.reduce((s,c)=>s+c.h/12,0));return m},new Map())].sort((a,b)=>a[0].startsWith('C')-b[0].startsWith('C')).map(([n,[v,l]])=>r(n+c_,nf(v),nf(l))).join(''):'')
  +(fl.length?groupe(fl.length>1?'Planchers':'Plancher')+l3(`${new Set(fl.map(sorteDe)).size>1?`Poutrelles de ${FR_PROF[etat.sol.prof]} po`:nomPoutrelle(fl[0])}<small>aux ${nf(etat.sol.ep,etat.sol.ep%1?1:0)} po${ditDoubles(fl)}</small>`,17,'',planch)+(planch(19)[0]?r('Solive de rive 1 1/8 po',nf(planch(19)[0]-lambourde(fl)[1]),nf(planch(19)[1]-lambourde(fl)[0])):'')+l3(`Lisse d’assise 2 × ${gros()}`,20)+(planch(28)[0]?r('Chevêtres doubles, à la cage d’escalier'+c_,nf(planch(28)[0]),nf(planch(28)[1])):'')+(planch(21)[0]?r('Appui intérieur <small class="confirmer">poutre ou mur porteur, à confirmer</small>',nf(planch(21)[0]),nf(planch(21)[1])):'')+(planch(29)[0]?r('Colonnes d’acier <small class="confirmer">aux 8 pi au plus, à confirmer</small>',nf(planch(29)[0]),nf(planch(29)[0]*colonneOffice()/12)):'')+pan('Sous-plancher 23/32 po',18):'')
  +(q(23)[0]?groupe(K.flatMap(k=>bati.niv[k].departs).length>1?'Escaliers':'Escalier')+l3('Limons 2 × 12',23)+l3('Marches',24)+l3('Contremarches 3/4 po',25)+l3('Cadre du palier',27)+(q(26)[0]?r(`Plancher du palier<small>${nf(q(26)[3])} pi²</small>`,nf(q(26)[0])):''):'')
  +(K.includes(SS)?groupe('Béton du sous-sol')+r(`Murs de ${etat.bat.ep} po<small>${nf(V.beton-V.vides)} pi² d’une face</small>`,m3(V.volume))+r(`Dalle de 4 po<small>${nf(V.dedans)} pi²</small>`,m3(V.dedans/3))+(s=>s?r(`Semelle des murs<small>${nf(V.neuf)} pi de ${ditMur(s)}</small>`,m3(betonSemelle(s))):r(`Semelle des murs <small class="confirmer">${ditFilante()}</small>`,nf(V.neuf)+' pi'))(semelleChoisie())+filantes().map(s=>r(`Semelle des murs porteurs <small class="confirmer">${s.dit}</small>`,nf(s.l)+' pi')).join(''):'')
  +(K.includes(0)&&surPoutrelles()?groupe(partiel()?'Dalle hors du sous-sol':'Dalle du garage')+r(`Dalle de 4 po<small>${nf(dalleHors())} pi²</small>`,m3(dalleHors()/3))+r('Mur de fondation et semelle <small class="confirmer">à l’abri du gel ; hauteur, épaisseur et armature à confirmer</small>',nf(horsSS(bati.emprise.poly).reduce((s,v)=>s+v,0)/12)+' pi')+(entreDalles()>.5?r(`Mur de béton entre les deux dalles <small class="confirmer">${ditEntre()}</small>`,nf(entreDalles())+' pi'):'')+filantes(0).map(s=>r(`Semelle des murs porteurs <small class="confirmer">${s.dit}</small>`,nf(s.l)+' pi')).join(''):'')
  +(Pl?groupe('Toit plat')+haut_+quantitePlat(Pl,r,c_):'')
  +(toit&&penches().length?groupe(Pl?penches().length>1?'Toits bas':'Toit bas':'Toit')+(Pl?'':haut_)+(q(8)[0]?r(`Fermes <small>${ditPentes()}${detailFermes(bati.dispo)}</small>`,nf(q(8)[0])):'')
   +[[`Chevrons ${seul_()?'2 × 10':'2 × 8'}`,12],['Arêtiers 2 × 10',13],['Noues 2 × 10',14],['Faîtière 2 × 10',15],['Traverses de rive 2 × 4',30],['Chevrons de rive 2 × 4',31]].map(([n,i])=>l3(n,i,c_)).join('')
   +[['Faîte',0],['Arêtiers',1],['Noues',2],['Égouts',3],['Rives de pignon',4],['Solins contre un mur',5]].filter(([,i])=>T[i]>.05).map(([n,i])=>r(`Ligne : ${n.toLowerCase()}`,'',nf(T[i],1))).join(''):'')
  // Le grenier : ses murs de bout et son plancher, entre les fermes.
  +(toit&&bati.grenier.fait?mur(metre(BOUTS_G),`Murs de bout du grenier, en 2 × ${gros()}`,true)+(s=>groupe('Plancher du grenier')+r(`Solives de bout 2 × ${Math.round(bati.grenier.entrait+.6)}`,nf(s(19)[0]),nf(s(19)[1]),nf(s(19)[1]*Math.round(bati.grenier.entrait+.6)/6))+r(`Blocages 2 × ${Math.round(bati.grenier.entrait+.6)} entre les fermes`,nf(s(16)[0]),nf(s(16)[1]),nf(s(16)[2]))+`<tr><th scope="row">Sous-plancher 23/32 po<small>${nf(s(18)[3])} pi²</small></th><td colspan="3">${nf(Math.ceil(s(18)[3]/32))} feuilles</td></tr>`)(metre(SOL_G)):'')
  +(toit?quantiteLuc(r,groupe):'')+ter.map(T=>quantiteTer(T,r,groupe)).join('')
  +(q(9)[3]||mural?groupe('Panneaux')+(Pl?pan('Pontage du toit plat, 5/8 po',9,'',Pl.pont,Math.ceil(Pl.pont/32))+(Pl.P.parapet?pan('Parapet, 7/16 po',10,`, ${ToitPlat.ditBandes(Pl.feuilles,Pl.P.parapet)}`,Pl.faces,Pl.feuilles.n):''):'')+(q(9)[3]-(Pl?.pont||0)>.5?pan(Pl?'Toit bas, 5/8 po':'Toit, 5/8 po',9,'',q(9)[3]-(Pl?.pont||0)):'')+(mural?pan('Murs, 7/16 po',10,debout?', feuilles debout, chutes comprises':'',mural):''):'');
 const S_=!K.length&&ter.length?[[ter.reduce((s,T)=>s+pmpTer(T),0),'PMP de bois traité'],[ter.reduce((s,T)=>s+T.appuis,0),ter.every(T=>T.pilier)?'piliers de béton':ter.some(T=>T.pilier)?'appuis':'pieux vissés'],[ter.reduce((s,T)=>s+T.aire/144,0),'pi² de platelage']]:[[pmp,'PMP de bois dans les murs'],[q(8)[0]+(Pl?Pl.q(17)[0]:0),Pl?`${ToitPlat.mesure(etat.plat,'t')===ToitPlat.EN_I?`poutrelles${q(8)[0]?' et fermes':''}`:'fermes'} de toit${q(8)[0]&&Pl.P.entraxe!==24?'':` aux ${ToitPlat.entraxe(etat.plat)}`}`:'fermes de toit aux 24 po'],[feuilles(9)+feuilles(10)+feuilles(18)+(toit&&lucB().length?feuillesLuc('mur').n+Math.max(...Object.values(feuillesLuc('toit'))):0)+(Pl?Math.ceil(Pl.pont/32)+Pl.feuilles.n:0)+(toit&&bati.grenier.fait?Math.ceil(metre(SOL_G)(18)[3]/32):0),fl.length||toit&&bati.grenier.fait?'feuilles de 4 × 8 au toit, aux murs et au plancher':'feuilles de 4 × 8 au toit et aux murs']];
 ['g-pmp','g-fermes','g-feuilles'].forEach((g,i)=>{$(g).textContent=nf(S_[i][0]);$(g).nextElementSibling.textContent=S_[i][1]});
 const G=parPiece(),c5=(n,l,s='')=>`<tr${s}><th scope="row">${n}</th>${SURFACES.map(c=>`<td>${nf(l[c])}</td>`).join('')}</tr>`;$('q-pieces').hidden=!G.length;if(G.length)$('q-pieces-note').textContent=notePieces();
 $('q-par-piece').innerHTML=G.map(g=>(G.length>1?`<tr class="groupe"><th scope="colgroup" colspan="5">${g.titre}</th></tr>`:'')+g.lignes.map(l=>c5(html_(l.nom),l)+`<tr class="suite"><td colspan="5">${mesure_(l.dit)}</td></tr>`).join('')+c5('Total',g.total,' class="somme"')).join('');
 lister();
}
// Les lignes du toit plat : sa charpente, ce qui la borde et ce qu'il lui manque dessous, puis le parapet et la membrane.
function quantitePlat({P,q,rive,rives,bois},r,c_){const h=P.parapet,l=(n,v)=>r(`Ligne : ${n}`,'',nf(v,1));
 return r(`${ToitPlat.nomme(etat.plat,2)}<small>aux ${ToitPlat.entraxe(etat.plat)}, la plus longue de ${ToitPlat.long(P.portee)}</small>`,nf(q(17)[0]),nf(q(17)[1]))+r(`Solives de rive 1 1/8 × ${D.pouces(P.prof)}`,nf(rives),nf(rive))
  +(P.adosse>.05?r('Lambourde contre le bâtiment existant'+c_,'',nf(P.adosse)):'')+(q(21)[0]?r('Appui intérieur <small class="confirmer">poutre ou mur porteur, à confirmer</small>',nf(q(21)[0]),nf(q(21)[1])):'')
  +(h?r(`Parapet de ${D.pouces(h)}<small>lisse, poteaux et sablière en 2 × ${gros()}</small>`,...bois.map(v=>nf(v))):'')
  +`<tr><th scope="row">Membrane, de niveau<small>${h?'entre les parapets, sans les relevés':'jusqu’au bord du toit'}</small></th><td colspan="3">${nf(P.membrane)} pi²</td></tr>`
  +l(h?'couronnement du parapet':'bordure de métal',P.couronnement)+(h?l('relevé de la membrane, au pied du parapet',P.releve):'')+(P.adosse>.05?l('solin contre le mur existant',P.adosse):'')}
// Garder les ouvertures proposées : elles deviennent celles du plan. Ou les retirer toutes, sans toucher à celles qu'on a posées soi-même. Aux quantités,
// celles de la partie qu'on y compte ; dans la fiche d'un mur, celles de toute la maison, qu'elle annonce.
const combien_=K=>K.reduce((s,k)=>s+bati.niv[k].baies.filter(b=>b.p).length,0);
function ficheProposees(M){const K=proposees(),n=combien_(K),h=$('m-proposees');h.hidden=!n||!!M.z||!!M.existant||fautes.length>0;
 h.firstElementChild.textContent=insecable(`${n>1?`La page a proposé ${nf(n)} portes et fenêtres`:'La page a proposé une ouverture'}${plusieurs()?` (${liste(K.map(k=>NIVEAU[k]))})`:''}, à confirmer. « Tout retirer » ne touche pas à celles que vous avez posées ou changées.`)}
for(const g of['q-garder','m-proposees'])$(g).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(choisie||cible)fermerClavier();const K=proposees(g==='q-garder'?partie().K:ordre()),non=b.dataset.x==='0',n=combien_(K);
 for(const k of K)non?poser(k,{baies:(etat.niveaux[k].baies||bati.niv[k].baies).filter(b=>!b.p)}):garder(k);if(!etat.pig&&!bati.plat)etat.pig=pignonsDe(bati.der);calculer();memoriser();
 if(non)annoncer(n>1?`Les ${n} ouvertures proposées sont retirées.`:'L’ouverture proposée est retirée.','Annuler',()=>revenir(passe,futur))};
// `p` : proposées encore ; une seule qu'on change ne dit rien des autres.
const garder=(k,p)=>poser(k,{baies:etat.niveaux[k].baies&&!p?etat.niveaux[k].baies.map(sure):bati.niv[k].baies.map(b=>({m:b.m,a:b.a,l:b.l,bas:b.bas,...(p?{p:1}:{})}))});
// Les ouvertures qui ne tiennent pas où on les a mises ne sont ni bâties ni comptées : chaque document les nomme.
const refusees=(K=partie().K)=>!etat.forme||!bati?[]:K.flatMap(k=>{const N=bati.niv[k];return[...N.baies,...N.portes].filter(b=>b.hors).map(b=>`${nomBaie(b).replace(/^./,c=>c.toLowerCase())}${b.n?'':` de ${D.pieds(b.l)}`}, mur ${b.c!=null?b.c+1:D.lettre(N.c.noms[b.i])}${plusieurs()?' du '+NIVEAU[k]:''}`)}),
 ditRefus=L=>L.length?`${L.length>1?`${L.length} ouvertures ne tiennent pas à leur place et ne sont pas comptées`:'Une ouverture ne tient pas à sa place et n’est pas comptée'} : ${liste(L)}.`:'';
// Ce qui reste provisoire, en clair, pour les documents.
// Un bâtiment trop grand pour la partie 9 du Code le dit partout dans les mêmes mots : sous le plan, sur les fiches et sur la commande.
const tropGrand=(L=points_)=>Conformite.horsChamp(L)?['Au-delà de 600 m² par étage, la partie 9 du Code ne s’applique pas : il faut un architecte et un ingénieur. L’outil compte seulement le bois.']:[];
const alertes=()=>{const grenier=partie().toit&&bati.grenier.fait?['Grenier aménagé : aucun escalier n’y monte sur ce plan. Sa trémie, les charges d’un plancher habité et les membrures sont à régler avec le fabricant des fermes.']:[],est=estimees(),pr=proposees(partie().K),L=conformite(),refus=ditRefus(refusees());return[...(refus?[refus]:[]),...alertesTer(),...alertesLuc(),...grenier,...(t=>t?[t]:[])(transport(partie().K)),...tropGrand(L),...(L.some(p=>p.etat==='faux')?[`Conformité au Code : ${Conformite.bilan(L)}.`]:[]),...(est.length?[`Provisoire : ${liste(est)} ${est.length>1?'sont encore estimés':'est encore estimé'} d’après le dessin.`]:[]),...(pr.length?[`Portes et fenêtres proposées par la page, à confirmer${plusieurs()?` : ${liste(pr.map(k=>NIVEAU[k]))}`:''}.`]:[])]};
// Combien de fermes de chaque sorte, sauf les régulières, qui vont de soi.
const detailFermes=(F,sortes=[12,9,10,11,3,4,1,2,7,8,5,6])=>{const n=Fermes.SORTES.map((_,i)=>F.filter(f=>f.sorte===i).length),l=sortes.filter(i=>n[i]).map(i=>`${n[i]} ${(n[i]>1?Fermes.SORTES[i].plusieurs:Fermes.SORTES[i].nom).toLowerCase().replace(/^fermes? (?!de (?!pignon|noue|grenier))/,'')}`);return l.length?`, dont ${liste(l)}`:''};
// La liste à commander, telle qu'affichée : pièces du plan, ou formules de métré.
let formules=null,regles=false,formats=Unites.lire();
fetch('formules.json').then(r=>r.json()).then(d=>{formules=d;$('q-liste').lastElementChild.hidden=false;if(etat.forme&&bati&&etat.liste==='formules')lister()}).catch(()=>{});
const parFormules=()=>etat.liste==='formules'&&!!formules;
function lister(){
 const f=parFormules(),L=liste_a_commander();for(const b of $('q-liste').children)b.setAttribute('aria-pressed',b.dataset.x===(f?'formules':etat.liste==='article'?'article':'plan'));
 $('q-commande').textContent='À commander'+(f||!partie().nom?'':', '+partie().nom);$('q-pertes').hidden=f;vendre();$('q-formules').hidden=!f;$('q-net').textContent=L.colonnes[0];$('q-total').textContent=L.colonnes[1];
 if(f){$('q-source').textContent=`Formules de métré du ${formules.date}, appliquées aux mesures de ce plan${plusieurs()?', sur tout le bâtiment':''}. Les pertes y sont déjà comprises. Les poteaux et les ancrages s’y comptent au pied de mur, pas à la pièce : il y en a plus que dans « Par partie ». Les produits sont ceux des formules : un sous-plancher de 5/8 po, par exemple.${terB().length?` Elles n’ont pas d’article pour ${terB().length>1?'les terrasses et les balcons : leur bois et leurs appuis viennent':`${terB()[0].k?'un balcon':'une terrasse'} : son bois et ses appuis viennent`} du plan, à la fin de la liste.`:''}${lucB().length?` Elles n’en ont pas non plus pour ${lucB().length>1?'les lucarnes':'une lucarne'} : tout ce qu’il y faut vient du plan, à la fin de la liste, et le toit s’y couvre en entier, même dessous.`:''}`;
  $('q-questions').innerHTML=L.questions.map(q=>`<li><b>${q.code}</b> ${q.texte}</li>`).join('');$('q-ouvertes').hidden=!L.questions.length;$('q-regles').textContent=regles?'Cacher les règles de calcul':'Montrer les règles de calcul';for(const c of['canexel','trappes'])for(const b of $('q-'+c).children)b.setAttribute('aria-pressed',+b.dataset.x===etat.reponses[c])}
 const regler=garages().length;$('q-achat').innerHTML=L.groupes.map(g=>`<tr class="groupe"><th scope="colgroup" colspan="3">${g.titre}</th></tr>`+g.lignes.map(l=>`<tr><th scope="row">${mesure_(l.nom)}${l.note?`<small${l.doute?' class="confirmer"':''}>${mesure_(l.note)}${regler&&/^garage compris/.test(l.note)?' <button class="vers">Régler</button>':''}</small>`:''}</th><td>${l.net}</td><td${l.t==null?' class="confirmer"':''}>${l.total}</td></tr>`).join('')).join('');
 comparer();
}
for(const c of['canexel','trappes'])$('q-'+c).onclick=e=>{const b=e.target.closest('button');if(b){etat.reponses={...etat.reponses,[c]:+b.dataset.x};lister();memoriser()}};
const liste_a_commander=(G=parFormules()?null:etat.liste==='article'?parArticle():commande())=>!G?commandeFormules():{groupes:G,questions:[],colonnes:['Net','À commander'],perte:`Perte comprise : bois ${etat.perte.bois} %, panneaux ${etat.perte.panneaux} %, enveloppe ${etat.perte.enveloppe} %.${etat.liste==='article'?' Appliquée au total de chaque article.'+arrondis(G):''}`};
// De la note sur le garage à son réglage.
$('q-achat').onclick=e=>{if(!e.target.closest('.vers'))return;const r=$('l-garage').getBoundingClientRect(),f=document.querySelector('.fixe'),h=!large.matches&&getComputedStyle(f).position==='sticky'?f.offsetHeight:0;scrollTo({top:scrollY+r.top-(h+innerHeight-r.height)/2,behavior:'smooth'});$('b-garage').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})};
$('q-liste').onclick=e=>{const b=e.target.closest('button');if(b){etat.liste=b.dataset.x;lister();memoriser()}};
$('q-regles').onclick=()=>{regles=!regles;lister()};
// ── Unités de vente ── Ce que contient un paquet chez le fournisseur de l'entrepreneur, gardé sur l'appareil. La commande par article en tire des unités entières ;
// par partie, tout reste en pieds. Le volet ne se remplit qu'ouvert, et garde ses cases tant que les produits sont les mêmes : rien ne bouge sous le doigt.
const vendus=()=>{const A=parArticle();return{P:Unites.produits(A),L:new Map(A.flatMap(g=>g.lignes).filter(l=>l.vendu).map(l=>[l.vente,l]))}},
 arrondis=G=>!G.some(g=>g.lignes.some(l=>l.vendu))?'':partie().nom?' Unités de vente arrondies pour cette partie seulement : commandées à part, deux parties en demandent parfois une de plus.':' Unités de vente arrondies une seule fois par produit.';
function vendre(){
 const f=parFormules(),n=Object.keys(formats).length;$('q-unites').hidden=f;$('u-resume').textContent=n?`${n} format${n>1?'s':''}`:'à remplir, au besoin';if(f||!$('q-unites').open)return;
 const{P,L}=vendus(),c=P.map(p=>p.code).join(),b=$('u-corps');if(b.dataset.c!==c){b.dataset.c=c;b.innerHTML=P.map(p=>Unites.rangee(p,formats[p.code])).join('')}
 for(const r of b.children)r.querySelector('output').textContent=L.get(r.dataset.vente)?.total||'en pieds';
 const d=Unites.ditFormules(P),parA=etat.liste==='article';$('u-formules').textContent=d?mesure_(`Dans les formules de métré : ${d}.`):'';$('u-reprendre').hidden=!Object.keys(Unites.proposer(P,formats)).length;
 $('u-note').textContent=!L.size?'':!parA?'La commande affichée est par partie, en pieds : les unités paraissent dans « Article ».':partie().nom?'Une seule partie est choisie : deux parties commandées à part arrondissent chacune leurs unités.':'';$('u-note').hidden=!$('u-note').textContent;$('u-article').hidden=parA||!L.size}
const garderFormats=(F,refaire)=>{formats=F;const garde=Unites.ecrire(F);if(refaire)delete $('u-corps').dataset.c;lister();if(!garde)annoncer('Cet appareil n’a pas pu garder ces formats : ils servent jusqu’à la fermeture de la page.')};
$('q-unites').ontoggle=vendre;
// Un nombre qui ne se peut pas est refusé, avec ce qui a été tapé, et le format d'avant reste.
$('u-corps').onchange=e=>{const r=e.target.closest('[data-vente]'),c=r.dataset.vente,p=Unites.produit(c),champ=r.querySelector('input'),v=Unites.lireNombre(champ.value),d=formats[c],mot=Number.isNaN(v);
 r.querySelector('.refus').textContent=mot?`« ${champ.value.trim()} » ne se peut pas : il faut un nombre de ${p.mesure==='pi'?'pieds':'pieds carrés'}, comme 33 ou 36,5. ${d?'Le format n’a pas changé.':'Le produit reste en pieds.'}`:'';if(mot){champ.value=d?Unites.nombre(d.c):'';return}
 const F={...formats};if(v==null)delete F[c];else{F[c]={u:r.querySelector('select').value,c:v};champ.value=Unites.nombre(v)}garderFormats(F)};
$('u-reprendre').onclick=()=>{const d=formats,{P}=vendus(),N=Unites.proposer(P,d),n=Object.keys(N).length,reste=Unites.aChoisir(P,d);garderFormats({...d,...N},1);annoncer(`${n} format${n>1?'s repris':' repris'} des formules de métré.${reste.length?` À vous de choisir : ${liste(reste)}.`:''}`,'Annuler',()=>garderFormats(d,1))};
$('u-article').onclick=()=>{etat.liste='article';lister();memoriser();$('q-commande').scrollIntoView({behavior:'smooth',block:'start'})};
// Une ligne de la commande : quantité nette `n`, quantité à commander `t`, unité `u`, perte `p` en pour cent, rayon `r`. Les nombres
// servent au classeur, les textes à l'affichage. Ce que le plan ne donne pas vaut null et s'affiche « à confirmer », jamais zéro.
const ligne=(nom,n,t,u='',o={},d=0)=>({nom,n,t,u,d,p:0,net:n==null?'':nf(n,d)+(u?' '+u:''),total:t==null?'à confirmer':nf(t,d)+(u?' '+u:''),...o});
const RAYONS=['Bois de charpente','Bois traité','Fermes, poutrelles et bois d’ingénierie','Panneaux','Béton et acier','Portes et fenêtres','Enveloppe et finition','Pas comptés par ce plan'];
const avecPerte=(n,p,d=0)=>d?n*(1+p/100):Math.ceil(n*(1+p/100)-1e-6),tremieDe=N=>(N?.trous||[]).reduce((s,t)=>s+(t.x1-t.x0)*(t.y1-t.y0),0)/144;
// Les niveaux dont les ouvertures sont encore celles que la page propose.
const proposees=(K=ordre())=>etat.forme&&bati?K.filter(k=>bati.niv[k].baies.some(b=>b.p&&!b.hors)):[];
// Les pièces de plus de 16 pi d'une partie, d'après le plan lui-même, par longueur du commerce : le pied pair du dessus, jusqu'à 24 pi ; 0 au-delà.
// Les genres de chaque partie sont ceux que le module coupe dans du bois du commerce (`a_couper`, dans `metre`).
// La solive de bout d'un grenier est un 2 × N ordinaire ; la rive d'un plancher se vend au pied.
const COUPES=[[1,3,4,5,6,7,16],[12,13,14,15,30,31],[20],[23,24,27],[2],[44]],seCoupe=(quoi,g,mur)=>COUPES[quoi].includes(g)||!quoi&&g===19&&mur===Grenier.PLANCHER;
function longues(quoi,m,plages){const r=new Map(),T=mem.tp/4,u=U(mem.p,pieces*T),f=F(mem.p,pieces*T);
 // Dans une pièce, en mots de quatre octets : 41 genre, 42 largeur nominale, 43 longueur, 45 mur, 57 poteau d'une autre longueur que ceux du niveau.
 for(let j=0;j<u.length;j+=T){const l=f[j+43],mur=u[j+45];if(u[j+42]!==m||l<=192.001||!seCoupe(quoi,u[j+41],mur)||quoi===4&&!u[j+57]||!plages.some(([de,a])=>mur===TOUT?a===TOUT:mur>=de&&mur<a))continue;
  const p=l>288.01?0:Math.ceil((l-.01)/24)*2,q=r.get(p)||{p,n:0,l:0,court:l};q.n++;q.l=Math.max(q.l,l);q.court=Math.min(q.court,l);r.set(p,q)}
 return[...r.values()].sort((a,b)=>(a.p||99)-(b.p||99))}
// Les panneaux d'un plancher ou du toit, tels que le plan de coupe les débite : un plancher par niveau de `K`, celui du grenier avec le toit, les versants, et le pontage d'un toit plat, qui se débite
// comme un plancher. Gardés avec le calcul.
const surfacesDe=(K,toit)=>{const c=K.join()+'|'+(toit?1:0),L=bati.surfaces||=new Map();if(!L.has(c)){const n=mem.tp/4,P=Panneaux.lire(F(mem.p,pieces*n),U(mem.p,pieces*n),pieces,n),z=toit&&bati.plat?bati.infos[6+6*bati.der]+bati.plat.pont:null,
   T=toit?P.filter(p=>p.g===Panneaux.TOIT):[],plat=p=>z!=null&&ToitPlat.auPontage(p.B[5],p.B[2],z),pont=T.filter(plat),pente=T.filter(p=>!plat(p));
  L.set(c,{planchers:[...K,...(toit?[GR]:[])].map(k=>({k,Q:P.filter(p=>p.g===Panneaux.PLANCHER&&p.m===P_+k)})).filter(o=>o.Q.length).map(o=>({k:o.k,...Panneaux.plancher(o.Q)})),versants:pente.length?nommerVersants(Panneaux.versants(pente)):[],pontage:pont.length?[Panneaux.plancher(pont)]:[]})}return L.get(c)},
 // Les feuilles à commander : `t`, comptées à la surface avec la perte, ou davantage si le plan de coupe n'y tient pas. `g` : PLANCHER, TOIT, ou 0 pour le pontage d'un toit plat ; `gr` : le plancher du grenier, qui a sa ligne.
 auPlan=(K,toit,g,t,gr)=>{if(mem.tp!==232)return t;const S=surfacesDe(K,toit),M=g===Panneaux.TOIT?S.versants.flatMap(V=>V.M):(g?S.planchers.filter(N=>(N.k===GR)===!!gr):S.pontage).flatMap(N=>N.M);return Math.max(t,Panneaux.compter(M,{tourner:g===Panneaux.TOIT,assez:t}))};
// La commande : ce qui s'achète, net puis avec la perte, pour la partie choisie. Sert au tableau, au texte copié et au PDF.
// `hf` marque ce que les formules de métré ne comptent pas. `releve`, s'il est donné, reçoit les planches que le module a comptées, plage par plage, puis
// section par section pour chaque terrasse.
function commande(quoi=partie(),releve){
 const{K,toit,ter=[]}=quoi,hors=K.filter(k=>k!==SS),fl=K.filter(sorteDe),der=bati.der,P=etat.perte,chaud=!!etat.bat.chauffe,G=[],Pl=platDe(toit),T=[0,1,2,3,4,5].map(i=>penches().reduce((s,t)=>s+t.mesures[i],0)),V=bati.niv[SS]?.E,V0=bati.niv[0].E;
 const groupe=(titre,r,lignes)=>{if(lignes.length)G.push({titre,lignes:lignes.map(l=>({r,...l}))})};
 const piece=(nom,n,p,o={})=>ligne(nom,n,avecPerte(n,p),'',{p,...o}),feuilles=(nom,s,g,o={},gr)=>{const t=avecPerte(s,P.panneaux),n=auPlan(K,toit,g,t,gr);return ligne(nom,s,n,'',{p:P.panneaux,...o,...(n>t?{min:n,note:[o.note,'autant qu’au plan de coupe, chutes comprises'].filter(Boolean).join('\u00a0; ')}:{})})},mesure=(nom,v,u,o={},d=0)=>ligne(nom,v,avecPerte(v,P.enveloppe,d),u,{p:P.enveloppe,...o},d),tel=(nom,v,u,o,d)=>ligne(nom,v,v,u,o,d),manque=(nom,note)=>ligne(nom,null,null,'',{note,doute:1});
 // Au-delà de 16 pi, une planche par pièce, de la longueur qu'il faut. Si le plan ne dit pas laquelle, elle reste à confirmer.
 const auDela=(quoi,m,plages,n,o)=>{const L=longues(quoi,m,plages),rive=quoi===1&&m===4;return L.reduce((s,q)=>s+q.n,0)!==n?[piece(`2 × ${m} de plus de 16 pi`,n,P.bois,{...o,note:'longueur à confirmer',doute:1})]:
  L.map(q=>piece(`2 × ${m} ${q.p?`× ${q.p} pi`:'de plus de 24 pi'}`,q.n,P.bois,{...o,note:[o.note,`longueur nette de ${D.pieds(Math.ceil(q.l-.01))}${q.l-q.court>1?' au plus':''}, ${q.p?`sur commande spéciale${rive?', ou en deux bouts joints sur une traverse de rive':''}`:rive?'en bouts joints sur des traverses de rive':`à faire fabriquer${quoi===1?' ou à joindre sur un appui':''}`}`].filter(Boolean).join('\u00a0; '),doute:1}))};
 // Les pièces courtes se regroupent dans les longueurs du commerce, partie par partie.
 const bois=(quoi,plages,o_)=>[4,6,8,10,12].flatMap(m=>{let o=typeof o_==='function'?o_(m):o_;const t=Array(6).fill(0);for(const[de,a]of plages){x.c_achat(mem.p,pieces,m,quoi,de,a,mem.t,6);const v=[...U(mem.t,6)];v.forEach((n,i)=>t[i]+=n);releve?.push({quoi,m,de,a,v})}return[...t.slice(0,5).flatMap((n,k)=>{if(!n)return[];const l=piece(`2 × ${m} × ${8+2*k} pi`,n,P.bois,o);if(typeof o_==='function')o={};return[l]}),...(t[5]?auDela(quoi,m,plages,t[5],o):[])]});
 const somme=(l,f)=>{const m=new Map();for(const o of l){const[c,v]=f(o);m.set(c,(m.get(c)||0)+v)}return m};
 const composite=plages=>{const q=metre(...plages)(28);return q[0]?[tel('Linteau composite 3 1/2 × 9 1/4 po',q[1],'pi',{r:2,hf:1,note:'plus de 8 pi de large, '+conf,doute:1},1)]:[]};
 // Des linteaux de 2 × 10 plus longs que ne le permet le Code : leur section est à confirmer.
 const larges=dedans=>{const n=K.reduce((s,k)=>s+linteauxDe(k,dedans).filter(o=>o.b.l<=96.01).length,0);return m=>m===10&&n?{note:`dont ${n} linteau${n>1?'x':''} à confirmer selon le Code`,doute:1}:{}};
 const aPart=L=>({note:'poteaux '+ditAPart(L,M=>plages(M.map(([k,i])=>256*k+i)).some(tailles))});
 // Les semelles des colonnes, par grandeur, et leur béton.
 const pieds_=k=>{const S=bati.semelles.filter(s=>s.k===k),m=somme(S,s=>[s.c?`${s.c}|${s.ep}`:'',1]),v=S.reduce((t,s)=>t+(s.c?s.c*s.c*s.ep:0),0)/61023.744;return[...[...m].sort().map(([c,n])=>{const[a,b]=c.split('|');return c?tel(`Semelle de colonne, ${a} × ${a} × ${b} po`,n,'',{hf:1,note:'sur un sol ordinaire, à confirmer',doute:1}):tel('Semelle de colonne',n,'',{hf:1,note:'dimensions à faire calculer',doute:1})}),...(v?[mesure('Béton des semelles de colonne',v,'m³',{hf:1},1)]:[])]};
 if(hors.length)groupe('Murs du contour',0,[...[...somme(hors,k=>[nomPoteau(k,gros()),metre(contourDe(k))(2)[0]-tailles(contourDe(k))])].filter(([,v])=>v).map(([c,v])=>piece(c,v,P.bois,notePoteau(hors.find(k=>nomPoteau(k,gros())===c)))),...bois(4,hors.map(contourDe),aPart(hors.flatMap(k=>Array.from({length:bati.niv[k].n},(_,i)=>[k,i])))),...bois(0,hors.map(contourDe),larges(false)),...composite(hors.map(contourDe))]);
 const cl=K.flatMap(k=>bati.niv[k].Z.filter(z=>z.ok&&!z.poutre).map(z=>({k,z}))),PO=poutresDe(K);
 if(cl.length){const m_=z=>z.e===3.5?4:6,par=new Map();for(const{k,z}of cl){const c=nomPoteau(k,m_(z));par.set(c,[...(par.get(c)||[]),256*k+z.i])}const s=new Map([...par].map(([c,I])=>[c,plages(I).reduce((n,p)=>n+metre(p)(2)[0]-tailles(p),0)]));groupe('Murs intérieurs',0,[...[...s].sort().filter(([,v])=>v).map(([c,v])=>piece(c,v,P.bois,notePoteau(cl.find(({k,z})=>nomPoteau(k,m_(z))===c).k))),...bois(4,K.flatMap(mursDe),aPart(cl.map(({k,z})=>[k,z.i]))),...bois(0,K.flatMap(mursDe),larges(true)),...composite(K.flatMap(mursDe))])}
 // Les poutres sur colonnes : chaque pli se coupe au-dessus d'un appui.
 if(PO.length){let attaches=0;const plis=new Map(),col=new Map(),ajouter=(m,c,n)=>m.set(c,(m.get(c)||0)+n);
  for(const{k,z}of PO){const h=Poutres.hauteur(z.pt),[a,b]=z.va;if(z.pt.m)ajouter(plis,`1|${h}`,(b-a)/12*z.pt.n);else for(const[l,n]of Poutres.longueurs(b-a,z.colonnes.map(c=>c.s-a),z.pt.n).pieces)ajouter(plis,`0|${h}|${l}`,n);
   if(k!==SS)attaches+=(a<-.5)+(b>z.L+.5);for(const c of z.colonnes)ajouter(col,`${z.pt.c}|${Math.round(c.h*16)/16}|${z.fut}|${c.n}`,1)}
  groupe(PO.length>1?'Poutres et colonnes':'Poutre et colonnes',2,[...[...plis].sort().map(([c,n])=>{const[m,h,l]=c.split('|');return m==='1'?mesure(`LVL 1 3/4 × ${h} po`,n,'pi',{r:2,p:P.bois,note:'longueurs et clouage à confirmer avec le fabricant'}):+l>192?piece(`${h} de plus de 16 pi`,n,P.bois,{r:0,note:'une colonne de plus, ou du bois d’ingénierie',doute:1}):piece(`${h} × ${l/12} pi`,n,P.bois,{r:0,note:'plis d’une poutre, joints au-dessus des colonnes'})}),
   ...[...col].sort().map(([c,n])=>{const[s,h,f,m]=c.split('|');return s==='2'?piece(`2 × 6 × ${Math.max(96,Math.ceil(h/24-.01)*24)/12} pi`,n*m,P.bois,{r:0,note:`${n>1?`${n} colonnes`:'une colonne'} de ${f}, de ${D.pieds(+h)} ; capacité à confirmer`,doute:1}):tel(`Colonne ${s==='0'?'d’':'de '}${f}, ${hautPouces(+h)}`,n,'',{r:s==='0'?4:0,note:s==='0'?'avec ses plaques ; capacité à confirmer':'à séparer du béton ; capacité à confirmer',doute:1})}),
   ...(attaches?[tel('Attache d’acier galvanisé de 0,91 mm',attaches,'',{r:0,note:'relie la sablière que la poutre coupe (9.23.11.4.) ; longueur à confirmer',doute:1})]:[])].map(l=>({...l,hf:1})))}
 if(fl.length){const q=metre(...fl.map(plancherDe)),par=new Map();for(const k of fl){const J=jumelees(k);for(const p of bati.niv[k].poutrelles){const[,a,b]=p,l=b-a,i=sorteDe(k)===2,c=`${sorteDe(k)}|${i?Math.ceil(l/24-.001)*24:Math.round(l*16)/16}`,o=par.get(c)||{k,n:0,m:0,j:0,w:0,c:+c.split('|')[1]};o.n++;o.j+=J.has(p);o.w+=p[3]!=null;o.m=Math.max(o.m,l);par.set(c,o)}}
  groupe(fl.length>1?'Planchers':'Plancher',2,[...[...par.values()].sort((a,b)=>sorteDe(a.k)-sorteDe(b.k)||b.c-a.c).map(o=>tel(`${nomPoutrelle(o.k)}, ${D.pieds(o.c)}`,o.n,'',{hf:1,note:(sorteDe(o.k)===2?`longueur nette de ${D.pieds(o.m)} au plus`:'longueur hors tout')+(o.j?`, dont ${o.j} jumelée${o.j>1?'s':''} à la cage d’escalier`:'')+ditConduit(o)})),piece(`Solive de rive 1 1/8 × ${FR_PROF[etat.sol.prof]} po`,Math.ceil((q(19)[1]-lambourde(fl)[0])/12-.01),P.bois,{note:'longueurs de 12 pi'}),...bois(2,fl.map(plancherDe),{r:1,note:'lisse d’assise : bois traité, ou membrane dessous'}),...bois(5,fl.map(plancherDe),{r:0,note:'blocs debout sous les charges concentrées'}),...(fl.includes(0)?[mesure('Joint de mousse sous la lisse d’assise',sousPlancher(0).E.neuf,'pi',{r:6})]:[]),
   ...(q(28)[0]?[tel(`Chevêtre double, 3 1/2 × ${FR_PROF[etat.sol.prof]} po`,q(28)[1],'pi',{hf:1,note:'deux plis, avec leurs étriers, à confirmer avec le fabricant',doute:1},1)]:[]),...[fl.reduce((s,k)=>s+cales(k),0)].filter(n=>n).map(n=>tel(`Cale 2 × 4 de ${D.pouces(etat.sol.ep)}, sous les cloisons parallèles aux poutrelles`,n,'',{r:0,hf:1,note:'aux 4 pi au plus, selon le détail du fabricant'})),...(fl.includes(0)&&!etat.bat.ss?pieds_(SS):[]),...[fl.flatMap(k=>bati.niv[k].Z.filter(z=>z.ok&&z.porteur&&!soutenu(z,k))).reduce((s,z)=>s+z.L/12,0)].filter(l=>l>.5).map(l=>tel('Appui sous les murs porteurs',l,'pi',{hf:1,note:'poutre, mur ou poutrelles conçues pour cette charge, à confirmer',doute:1},1)),...(q(21)[0]?[tel('Appui intérieur',q(21)[1],'pi',{hf:1,note:'poutre ou mur porteur, '+conf,doute:1})]:[]),...(q(29)[0]?[tel(`Colonne d’acier, ${hautPouces(colonneOffice())}`,q(29)[0],'',{r:4,hf:1,note:'capacité et semelle à confirmer',doute:1})]:[]),...[lambourde(fl)[0]].filter(l=>l>.5).map(l=>tel('Lambourde contre le bâtiment existant',l,'pi',{hf:1,note:'section, ancrages et étriers à confirmer',doute:1},1)),feuilles('Sous-plancher 23/32 po, 4\u00a0×\u00a08',Math.ceil(q(18)[3]/32),Panneaux.PLANCHER,{r:3,note:etat.sol.ep>20?'rainure et languette, marque 1F24':'rainure et languette'})])}
 const E=K.flatMap(k=>bati.niv[k].departs),Ek=[...new Set(E.map(e=>e.k))];
 if(E.length){const q=metre(...Ek.map(escalierDe)),large=somme(E,e=>[e.large,e.n]);
  // Peu de pièces, toutes de longueurs différentes : la perte se compte sur l'ensemble, et s'ajoute à la plus longue, qui peut remplacer les autres.
  const ensemble=L=>{const n=L.reduce((s,l)=>s+l.n,0),plus=avecPerte(n,P.bois)-n;return L.map((l,i)=>i<L.length-1?tel(l.nom,l.n,'',{note:l.note,doute:l.doute}):{...l,p:0,plus,t:l.n+plus,total:nf(l.n+plus)})};
  groupe(E.length>1?'Escaliers':'Escalier',0,[...ensemble(bois(3,Ek.map(escalierDe),{note:E.some(e=>e.palier)?'limons, marches et cadre du palier':'limons et marches'})),...E.filter(e=>e.giron>10.3).slice(0,1).map(e=>tel(`Marches de ${D.pouces(e.giron+1)} de profondeur`,q(24)[0],'',{note:'plus profondes qu’un 2 × 12, à confirmer',doute:1})),...[...large].map(([l,v])=>piece(`Contremarche 3/4 po, ${hautPouces(Math.max(...E.filter(e=>e.large===l).map(e=>e.r)))} × ${D.pouces(l)}`,v,P.bois,{r:3})),...(q(26)[3]?[piece('Plancher du palier 23/32 po, 4\u00a0×\u00a08',Math.ceil(q(26)[3]/32),0,{r:3})]:[])])}
 // Le béton et ce qui le touche. Une lisse posée sur le béton est déjà comptée avec les murs : on le rappelle, sans la compter deux fois.
 const dalle_=(nom,aire,note,doute)=>mesure(nom,aire,'pi²',{r:6,note,doute,...(/^Pare/.test(nom)?{vente:'parevapeur'}:{})}),sous=(aire,k)=>{const f=froideur(k),a=f?aire-f.dalle:aire;return!chaud?[dalle_('Pare-vapeur sous la dalle',aire,'',0)]:[...(a>.5?[dalle_('Isolant et pare-vapeur sous la dalle',a,'type et épaisseur à confirmer'+(f?.dalle-f?.seche>.5?' ; sans le garage':''),1)]:[]),...(f?.seche>.5?[dalle_('Pare-vapeur sous la dalle',f.seche,'sous les pièces non chauffées',0)]:[])]},lisse=plages=>{const q=metre(...plages)(1);return q[1]>.05?[tel('Lisse posée sur le béton',q[1],'pi',{dit:1,note:'déjà dans les murs ; bois traité ou joint de mousse, à confirmer',doute:1})]:[]};
 // Boulons de la lisse, d'après la longueur de chaque mur de béton (9.23.6.1.).
 const boulons=(k,L)=>{const N=boisDe(bati.niv[k]),n=Normes.boulons(L||N.c.noms.filter(l=>!N.existants[l]).map(l=>N.r.L[N.r.cote.indexOf(l)]),etagesEnTout());return n?[tel('Boulon d’ancrage de 1/2 po',n,'',{note:`aux ${etagesEnTout()>1?'5 pi 6 po':'8 pi'} au plus, et près des bouts ; à confirmer`,doute:1})]:[]};
 if(K.includes(SS))groupe('Béton du sous-sol',4,[mesure(`Béton des murs de ${etat.bat.ep} po`,V.volume/35.3147,'m³',{hf:1},1),mesure('Béton de la dalle de 4 po',V.dedans/3/35.3147,'m³',{hf:1},1),...(s=>s?[mesure(`Béton de la semelle des murs, ${ditMur(s)}`,betonSemelle(s)/35.3147,'m³',{hf:1},1)]:[])(semelleChoisie()),tel('Semelle des murs',V.neuf,'pi',{hf:1,note:ditFilante(),doute:1}),...filantes().map(s=>tel('Semelle des murs porteurs',s.l,'pi',{hf:1,note:s.dit,doute:1})),...pieds_(SS),...[bati.niv[SS].baies.filter(b=>!b.hors&&!b.bas)].filter(l=>l.length).map(l=>tel('Linteau de béton au-dessus des portes',l.reduce((s,b)=>s+b.l/12,0),'pi',{hf:1,note:'armature et cage extérieure à confirmer',doute:1},1)),...[bati.niv[SS].baies.filter(b=>!b.hors&&b.bas>0)].filter(l=>l.length).map(l=>tel('Linteau au-dessus des fenêtres',l.reduce((s,b)=>s+(b.l+8)/12,0),'pi',{hf:1,note:'béton armé, acier ou bois, à confirmer',doute:1},1)),...boulons(SS),...sous(V.dedans,SS),...lisse([dedansDe(SS)])]);
 const porteurs_=K.includes(0)?filantes(0).map(s=>tel('Semelle des murs porteurs',s.l,'pi',{hf:1,note:s.dit,doute:1})):[];
 // À côté d'un plancher sur poutrelles, ce qui est sur dalle : hors du sous-sol ou, sans sous-sol, un garage plus bas.
 const marches_=bati.garage?.maison&&porteMaison()?[manque('Marches du garage à la maison',`${D.pouces(etat.bat.dg)} à monter, ${(n=>n>1?n+' contremarches':'une contremarche')(Garage.contremarches(etat.bat.dg))} au moins ; à confirmer`)]:[],
  muret_=[entreDalles()].filter(l=>K.includes(0)&&l>.5).map(l=>tel('Mur de béton entre les deux dalles',l,'pi',{hf:1,note:ditEntre(),doute:1}));
 if(K.includes(0)&&surPoutrelles()){const aire=dalleHors(),L=horsSS(),l=L.reduce((s,v)=>s+v,0)/12,lb=horsSS(bati.emprise.poly).reduce((s,v)=>s+v,0)/12,N0=bati.niv[0],Zd=N0.Z.filter(z=>z.ok&&!z.poutre&&surDalle(z,0)),C0=N0.contour,
   // Une porte au plancher coupe la lisse ; celles du contour se jugent à leur milieu, un peu en dedans du mur.
   surD=b=>{const i=b.i,j=(i+1)%N0.n,A=[C0[i*2],C0[i*2+1]],w=[C0[j*2]-A[0],C0[j*2+1]-A[1]],g=Math.hypot(...w),s=(b.a+b.l/2)/g;return!D.dansPoly(surPoutrelles(),[A[0]+w[0]*s-w[1]/g*8,A[1]+w[1]*s+w[0]/g*8])},
   m=l+Zd.reduce((s,z)=>s+z.L/12,0)-[...N0.baies.filter(b=>!b.hors&&!b.bas&&surD(b)),...N0.portes.filter(b=>!b.hors&&Zd.some(z=>z.k===b.c))].reduce((s,b)=>s+b.l/12,0);
  groupe(partiel()?'Dalle hors du sous-sol':'Dalle du garage',4,[mesure('Béton de la dalle de 4 po',aire/3/35.3147,'m³',{hf:1,note:`sur ${nf(aire)} pi²${ditGarage()}`,propre:1},1),...(lb>.5?[tel('Mur de fondation et sa semelle, sous la dalle',lb,'pi',{hf:1,note:'à l’abri du gel ; hauteur, épaisseur et armature à confirmer',doute:1})]:[]),...muret_,...porteurs_,...pieds_(0),...boulons(0,L).map(l=>({...l,hf:1})),...sous(aire,0),...(m>.5?[tel('Lisse posée sur le béton',m,'pi',{dit:1,note:'déjà dans les murs ; bois traité ou joint de mousse, à confirmer',doute:1})]:[]),...marches_])}
 if(K.includes(0)&&!sorteDe(0))groupe('Dalle du rez-de-chaussée',4,[mesure('Béton de la dalle de 4 po',bati.emprise.aire/3/35.3147,'m³',{hf:1,note:'sans le bord épaissi'+ditGarage(),propre:1},1),tel('Bord épaissi ou semelle',bati.emprise.neuf,'pi',{hf:1,note:'largeur, épaisseur et armature à confirmer',doute:1}),...muret_,...porteurs_,...pieds_(0),...boulons(0).map(l=>({...l,hf:1})),...sous(bati.emprise.aire,0),...lisse([contourDe(0),dedansDe(0)]),...marches_]);
 if(Pl)groupe('Toit plat',2,commandePlat(Pl,{piece,tel,bois}));
 if(toit&&penches().length){const au=D.pieds,A=Fermes.attaches(bati.dispo),juge=bati.toits.filter(enChevrons).map(jugerSeule).find(q=>q.trop),etrier=(t,n)=>n?[tel(`Étrier à ferme, ${t}`,n,'',{r:2,hf:1,note:'modèle à confirmer avec le fabricant des fermes',doute:1})]:[],
   fermes=bati.modeles.map(f=>{const R=bati.toits[f.toit];return tel(`${Fermes.SORTES[f.sorte].nom} ${f.repere}${R.bas?' du toit bas':''}, ${f.sorte===Fermes.FAITIER?'longueur':'portée'} de ${au(f.portee)}`,f.n,'',{r:2,hf:1,note:[Fermes.ditPentes(f),Fermes.autrePente(f)?Fermes.ditFaite(f):'',f.plafond?Fermes.ditPlafond(f.plafond):'',f.plat>1?`dessus plat de ${au(f.plat)}`:'',f.sorte===Fermes.NOUE?'sans corniche':etat.corniche.egout?`corniche de ${etat.corniche.egout} po`:'sans corniche',f.sorte===Fermes.PIGNON&&etat.corniche.rive>=4?'abaissée de 1 1/2 po':'',f.plis>1?`${f.plis} plis, à confirmer`:'',f.grenier?Fermes.ditGrenier(f.grenier):'',f.plafond||f.grenier?'à confirmer par son fabricant':''].filter(Boolean).join(', '),...(f.plis>1||f.plafond||f.grenier?{doute:1}:{})})});
  groupe(Pl?penches().length>1?'Toits bas':'Toit bas':'Toit',0,[...fermes,...etrier('empannon sur ferme maîtresse',A.empannon),...etrier('empannon faîtier',A.faitier),...etrier('ferme sur ferme maîtresse',A.ferme),...(A.lien>1?[ligne('2 × 4 continu sous les fermes de noue',A.lien/12,avecPerte(A.lien/12,P.bois),'pi',{p:P.bois,r:0,hf:1,note:'ou selon le fabricant des fermes'},1)]:[]),...bois(1,[TOIT],{hf:1,note:conf,doute:1}).map(l=>juge&&l.nom.startsWith(`2 × ${juge.c} `)?{...l,note:l.note.replace(conf,juge.m?`portée trop longue selon le Code : ${juge.plan?'un mur porteur dessous, ou des fermes d’un seul versant':'des fermes chez le fabricant'}`:'neige au-delà des tableaux du Code : à faire calculer')}:l)])}
 // Le grenier aménagé va avec le toit : ses murs de bout, ce qui borde son plancher, son sous-plancher, puis ce qui l'isole et le finit. Un pignon d'un trait est déjà à l'étage.
 const sG=toit&&bati.grenier.fait?Grenier.surfaces(bati.grenier):null;
 if(sG){const R=bati.grenier,e6=(nom,v,o,u='pi²')=>v>.5?[mesure(nom,v,u,{r:6,hf:1,...o})]:[],haut=sG.rampants+sG.plafond,murs_=sG.genoux+sG.bouts;
  groupe('Grenier aménagé',0,[...bois(4,[BOUTS_G],{hf:1,note:'poteaux des murs de bout, coupés sous les rampants'}),...bois(0,[BOUTS_G],{hf:1,note:'lisses, sablières et cadres des murs de bout'}),...bois(0,[SOL_G],{hf:1,note:'solives de bout et blocages du plancher, entre les fermes'}),
   feuilles('Sous-plancher 23/32 po, 4\u00a0×\u00a08',Math.ceil(metre(SOL_G)(18)[3]/32),Panneaux.PLANCHER,{r:3,hf:1,note:'sur des fermes aux 24 po : rainure et languette, marque 1F24'},1),
   ...(!chaud?[]:[...e6('Isolant des genoux',sG.genoux,{note:'entre les poteaux des fermes, de 3 1/2 po aux 24 po ; ce qu’il faut de plus, à confirmer',doute:1}),...e6('Isolant des rampants',sG.rampants,{note:`entre des arbalétriers de ${D.pouces(R.arbaletrier)}, 2 1/2 po d’air au-dessus (9.19.1.3.) ; type et épaisseur à confirmer`,doute:1}),...e6('Isolant du plafond',sG.plafond),...e6(`Isolant des murs, 2 × ${gros()}`,sG.bouts,{vente:`natte${gros()}-${etat.E}`,note:'murs de bout du grenier'}),
    ...e6('Pare-vapeur, murs et plafond',murs_+haut,{vente:'parevapeur'}),...e6('Gypse des murs du grenier',murs_,{vente:'gypse',note:'genoux et murs de bout'}),...e6('Gypse des plafonds',haut,{vente:'gypse',note:'rampants et plafond du grenier'}),...e6('Fourrures 1 × 3 sous le gypse des plafonds',haut*.75,{vente:'fourrure',note:'aux 16 po'},'pi')])])}
 const lp=[[10,'Panneau mural 7/16 po, 4\u00a0×\u00a08',metre(...hors.map(contourDe))(10)[3]],[9,'Panneau de toit 5/8 po, 4\u00a0×\u00a08',toit?metre(TOIT)(9)[3]-(Pl?.pont||0):0]].filter(([,,s])=>s>.5);
 // Le pontage d'un toit plat et les panneaux de son parapet sont à part : ceux des murs et d'un toit en pente ont chacun leur plan de coupe.
 groupe('Panneaux',3,[...lp.map(([i,n,a])=>{const s=Math.ceil(a/32),f=i===10?feuillesMur(hors):0;return f?ligne(n,f,Math.max(f,avecPerte(s,P.panneaux)),'',{p:P.panneaux,surface:s,note:'posés debout, avec une rangée de plus au-delà de 8 pi ; chutes comprises'}):i===9?feuilles(n,s,Panneaux.TOIT):piece(n,s,P.panneaux)}),
  ...(Pl?[feuilles('Pontage du toit plat 5/8 po, 4\u00a0×\u00a08',Math.ceil(Pl.pont/32),0,{hf:1,note:'de niveau, en travers de la charpente'}),...(Pl.feuilles.n?[ligne('Panneau de parapet 7/16 po, 4\u00a0×\u00a08',Pl.feuilles.n,Math.max(Pl.feuilles.n,avecPerte(Math.ceil(Pl.faces/32),P.panneaux)),'',{p:P.panneaux,surface:Math.ceil(Pl.faces/32),hf:1,note:`les deux faces ; ${ToitPlat.ditBandes(Pl.feuilles,Pl.P.parapet)}`})]:[])]:[])]);
 const ou=new Map(),dans_=new Map(),dims=b=>D.pouces(b.l).replace(' po','')+'\u00a0×\u00a0'+D.pouces(b.tete-b.bas).replace(/ /g,'\u00a0');
 for(const k of K){for(const b of bati.niv[k].baies)if(!b.hors){const c=(k===SS&&b.bas>0?'Fenêtre de sous-sol':nomBaie(b))+'|'+dims(b)+(b.p?'|1':'');ou.set(c,(ou.get(c)||0)+1)}
  // Les portes intérieures, par sorte et par grandeur. Une ouverture sans porte ne se commande pas.
  for(const b of bati.niv[k].portes)if(!b.hors&&!sansPorte(b)){const c=nomBaie(b)+'|'+dims(b),o=dans_.get(c)||{b,n:0,droite:0,gauche:0,libre:0};o.n++;o[b.su?mainDe(b):'libre']++;dans_.set(c,o)}}
 if(sG)bati.grenier.fenetres.forEach((f,i)=>{if(f){const c='Fenêtre|'+dims({l:f[0],bas:0,tete:f[1]})+(etat.grenier.f?.[i]?'':'|1');ou.set(c,(ou.get(c)||0)+1)}});
 groupe('Portes et fenêtres',5,[...[...ou].map(([c,n])=>{const[a,b,p]=c.split('|');return tel(a,n,'',{hf:1,note:'ouverture brute '+b+(p?', proposée, à confirmer':''),...(p?{doute:1}:{})})}),
  ...[...dans_].sort(([,p],[,q])=>Object.keys(SORTES).indexOf(p.b.t)-Object.keys(SORTES).indexOf(q.b.t)||p.b.l-q.b.l).map(([c,{b,n,droite,gauche,libre}])=>{const[a,d]=c.split('|'),mains=b.t!=='battante'?'':libre?'sens à confirmer':[droite&&`${droite} à main droite`,gauche&&`${gauche} à main gauche`].filter(Boolean).join(' et ')+', dos aux pentures, d’après le plan';
   return tel(a,n,'',{hf:1,note:['ouverture brute '+d+(b.t==='escamotable'?', à confirmer avec le fabricant du cadre':''),mains,b.n?'':'grandeur de la porte à confirmer'].filter(Boolean).join(' ; '),...(b.t==='escamotable'||libre&&b.t==='battante'||!b.n?{doute:1}:{})})})]);
 // L'enveloppe, niveau par niveau : le dernier porte le toit, chacun des autres la rive du plancher qui le suit.
 const S={rev:0,pare:0,isoM:0,isoR:0,isoP:0,vap:0,gm:0,gp:0,ssI:0,pf:0,pfF:0,pl:0,gar:0,garP:0,aplomb:0},surfToit=penches().reduce((s,T)=>s+T.aire,0),soffite=bati.toits.reduce((s,T)=>s+T.soffite,0),froids={4:0,6:0};let cloisonG=0;
 for(const k of K){const N=bati.niv[k],E=N.E,hm=k===SS?etat.bat.beton-2.5:poteauDe(k)+4.5,vides=N.baies.filter(b=>!b.hors).reduce((s,b)=>s+b.l*(b.tete-b.bas),0)/144,tremie=tremieDe(bati.niv[dessus(k)]);
  if(k===SS){S.ssI+=E.neufInt*(etat.bat.beton-4)/12-vides;S.gm+=E.neufInt*hm/12-vides;S.gp+=E.dedans-tremie}
  // Un toit bas cache une partie de la rive de l'étage ; ses pignons et son plafond s'ajoutent à ceux du niveau qu'il couvre.
  else{const R=bati.toits.filter(T=>T.niveau===k),cache=R.reduce((s,T)=>s+T.pts.reduce((a,p,i)=>{const q=T.pts[(i+1)%T.pts.length];return T.sortes[i]===2&&T.de[i]>=1000?a+Math.hypot(q[0]-p[0],q[1]-p[1])/12:a},0),0),hp=enPlus(N,hm),mur=E.neuf*hm/12+hp,Pe=penche(k),hc=hp-Pe.dehors+Pe.pignons,hi=hc-(k||!N.logis?0:(bati.garage.tour-bati.garage.tourInt)*etat.bat.dg/12),dedans=E.neuf*hm/12+hc,haute=k===der?0:Math.max(0,bati.niv[dessus(k)].E.neuf-cache),basse=k===0&&sorteDe(0)?E.neuf-horsSS().reduce((s,v)=>s+v,0)/12:0,rives=haute*(rive()-1.5)/12+basse*rive()/12,pg=R.reduce((s,T)=>s+T.triangles,0),comble=R.reduce((s,T)=>s+T.plafond,0);
   S.rev+=mur+rives+pg-vides;S.pare+=mur+rives+pg;S.isoM+=dedans-vides;S.isoR+=((k===der?0:bati.niv[dessus(k)].E.neuf)+(k===0&&sorteDe(0)?sousPlancher(0).E.neuf:0))*etat.sol.prof/12;S.vap+=dedans+comble+Pe.cloisons;S.gm+=E.neufInt*hm/12+hi-vides;S.gp+=E.dedans-tremie+Pe.pente+Pe.cloisons;S.isoP+=comble+Pe.cloisons;S.aplomb+=Pe.cloisons;S.pf+=E.dehors;
   // Sous le plancher du grenier, le plafond n'est plus sous le comble ; ses fenêtres percent le revêtement des pignons.
   if(k===der){const g=isolerGrenier();S.isoP-=g.sous;S.vap-=g.sous;S.pl+=g.froid;S.rev-=g.fenetres}}
  for(const z of N.Z)if(z.ok&&!z.poutre){const a=aireDe(N,z,hm);cloisonG+=2*a;if(z.src.iso&&k!==SS)froids[z.e===3.5?4:6]+=a-N.portes.filter(b=>b.c===z.k&&!b.hors).reduce((s,b)=>s+b.l*(b.tete-b.bas),0)/144}for(const b of N.portes)if(!b.hors)cloisonG-=2*b.l*(b.tete-b.bas)/144
  // Une pièce non chauffée : son isolant et son pare-vapeur sortent, ce qui la sépare du logement s'isole, et le gypse d'un garage a ses lignes.
  const f=froideur(k);if(!f)continue;if(k===SS)S.ssI-=f.dedans*(etat.bat.beton-4)/12-f.vides;else{S.isoM-=f.murs-f.vides;S.isoR-=f.rive*etat.sol.prof/12;S.vap-=f.murs+f.comble;S.isoP-=f.comble;S.pfF+=f.dehors}
  for(const m of[4,6])froids[m]+=f.cloisons[m];S.pl+=f.plancher;const g=f.gypse;S.gm-=g.murs;cloisonG-=g.cloisons;S.gp-=g.plafond;S.gar+=g.murs+g.cloisons+g.plafond;S.garP+=g.plafond}
 // Un bâtiment non chauffé ne reçoit ni isolant, ni pare-vapeur, ni gypse.
 const sousPlat=!!bati.plat&&K.includes(der),aux16=.75,garages=K.filter(k=>bati.niv[k].baies.some(b=>b.t==='garage'&&(!b.hors||b.limite))),tiedes=garages.filter(k=>{const g=bati.niv[k].P.pieces.filter(p=>p.garage);return!g.length||g.some(p=>!p.froid)}),dit_=l=>!l.length?'':l.some(k=>tiedes.includes(k))?'garage compris ; à réduire s’il n’est pas chauffé':'sans le garage, qui n’est pas chauffé',compris=dit_(garages),
  L=[['Revêtement extérieur',S.rev,{hf:1}],['Pare-air',S.pare,{vente:'pareair'}],['Fourrures 1 × 3 sous le revêtement',S.rev*aux16,{note:'aux 16 po, selon le revêtement'},'pi'],...(chaud?[[`Isolant des murs, 2 × ${gros()}`,S.isoM,{note:compris,vente:`natte${gros()}-${etat.E}`}],...(gros()===4?[['Isolant continu des murs extérieurs',S.isoM,{hf:1,note:'par-dessus les poteaux, pour un logement ; type et épaisseur à confirmer',doute:1}]]:[]),['Isolant des rives de plancher',S.isoR,{hf:1,note:'au pourtour, entre les poutrelles'}],['Isolant des murs de béton',S.ssI],[sousPlat?'Isolant du toit plat'+(penches().length?' et des plafonds':''):'Isolant du plafond',S.isoP,{hf:1,note:[sousPlat?ToitPlat.NOTE_ISOLANT:'',dit_(garages.filter(k=>bati.toits.some(T=>T.niveau===k)))].filter(Boolean).join(' ; '),...(sousPlat?{doute:1}:{})}],['Isolant du plancher en porte-à-faux',S.pf-S.pfF,{hf:1}],['Isolant du plancher contre une pièce non chauffée',S.pl,{hf:1,note:'entre les poutrelles ; épaisseur à confirmer'}],['Pare-vapeur'+(S.isoP>.5?', murs et plafond':' des murs'),S.vap,{vente:'parevapeur'}],...[4,6].map(m=>[`Isolant des murs intérieurs isolés, 2 × ${m}`,froids[m],{vente:`natte${m}-${etat.E}`,hf:1,note:'entre la maison et le garage, ou une pièce froide'}]),['Pare-vapeur des murs intérieurs isolés',froids[4]+froids[6],{vente:'parevapeur',hf:1,note:'du côté chaud'}],['Gypse des murs du contour',S.gm,{vente:'gypse'}],['Gypse des murs intérieurs',cloisonG,{vente:'gypse',note:'deux côtés'}],[K.length>1?'Gypse des plafonds':'Gypse du plafond',S.gp,{vente:'gypse'}],['Fourrures 1 × 3 sous le gypse des plafonds',S.gp*aux16,{vente:'fourrure',note:'aux 16 po'},'pi'],['Gypse du garage, murs et plafond',S.gar,{vente:'gypse',note:'aucune finition n’y est exigée (9.35.4.1.) ; à garder s’il rend étanche le côté de la maison'}],['Fourrures 1 × 3 sous le gypse du garage',S.garP*aux16,{vente:'fourrure',note:'au plafond, aux 16 po'},'pi']]:[])].filter(l=>l[1]>.5).map(([n,v,o,u])=>mesure(n,v,u||'pi²',o));
 if(chaud&&S.aplomb>.5)L.push(mesure('Cloisons d’aplomb au bout du plafond en pente',S.aplomb,'pi²',{hf:1,dit:1,note:'déjà dans l’isolant, le pare-vapeur et le gypse du plafond ; ossature à confirmer',doute:1}));
 if(S.pf>.5)L.push(mesure('Soffite sous le porte-à-faux',S.pf,'pi²',{vente:'soffite',hf:1}));
 // Sous 4/12, trois épaisseurs de bardeaux (9.26.8.1.) : un paquet n'y couvre plus ce qu'il couvre ailleurs, et la commande reste en pieds. La membrane de l'avant-toit aussi :
 // ses rouleaux se comptent par bandes, sur toute la longueur des égouts. Celle du reste du toit la recouvre de 100 mm (9.26.6.2. 3)).
 // Sous une lucarne, le toit garde son revêtement, sans rien par-dessus : `dessous(f)`, pour les versants dont la pente plaît à `f`.
 const dessous=f=>toit?sommeLuc(T=>f(T.pente*12+.01)?T.couvert:0)/144:0,moins=v=>v>.5?`moins ${nf(v)} pi² sous ${lucB().length>1?'les lucarnes':'la lucarne'}`:'',
  bords=toit?avantToits():[],bande=bords.reduce((s,o)=>s+o.e*o.l/12,0),reste=surfToit-dessous(()=>1)-bande+bords.reduce((s,o)=>s+o.e,0)*100/304.8,
  couche=`${bande>.5?'sur le reste du toit, ':''}si vous en posez une : le Code ne l’oblige pas (9.26.6.1.) ; ${Unites.RESTE}`;
 // Un toit qui n'est sous 4/12 que d'un côté, ou en partie, a deux lignes : les paquets de l'une, l'aire de l'autre.
 const doux_=penches().flatMap(T=>T.pans).reduce((s,p)=>p.pente<4?s+p.aire:s,0),[sousD,sousR]=[dessous(p=>p<4),dessous(p=>p>=4)],doux=doux_-sousD,raide=surfToit-doux_-sousR,FAIBLE='sous 4/12, trois épaisseurs au moins (9.26.8.1.) : le nombre de paquets est à confirmer',
  tres=penches().some(T=>T.pans.some(p=>p.pente>Pentes.RAIDE)),bris=penches().reduce((s,T)=>s+Pentes.bris(T),0),
  bardeaux=d=>raide>.5?d?'Bardeaux, pente de moins de 4/12':'Bardeaux':d?'Bardeaux':'Bardeaux, pente de 4/12 ou plus';
 if(Pl)L.push(...couvrirPlat(Pl,{mesure}));
 if(toit&&penches().length)L.push(...(raide>.5?[mesure('Bardeaux',raide,'pi²',{vente:'bardeau',note:[Pentes.parPente(penches(),p=>p.pente>=4,nf),moins(sousR),tres&&`à plus de ${Pentes.RAIDE}/12, pose à confirmer par le fabricant des bardeaux`].filter(Boolean).join(' ; ')||undefined,...(tres?{doute:1}:{})})]:[]),...(doux>.5?[mesure(bardeaux(1),doux,'pi²',{note:[moins(sousD),FAIBLE].filter(Boolean).join(' ; '),doute:1})]:[]),mesure('Bande de départ',T[3],'pi',{vente:'depart'}),...(bande>.5?[mesure('Membrane de l’avant-toit',bande,'pi²',{note:`sous la bande de départ, sur ${liste([...new Set(bords.map(o=>D.pieds(Math.ceil(o.l*2-.02)/2)))])} de pente au moins (9.26.5.1.)${etat.bat.chauffe?K.some(k=>bati.niv[k].P.pieces.some(p=>p.garage&&p.froid))?' ; pas exigée au-dessus d’un garage non chauffé':'':' ; bâtiment non chauffé : le Code n’en dispense que le garage, l’abri d’auto et le porche'} ; matériau et recouvrements à confirmer (9.26.5.2.)`,doute:1})]:[]),...(reste>.5?[mesure('Membrane sous les bardeaux',reste,'pi²',{vente:'couche',note:couche,doute:1})]:[]),...(T[0]+T[1]>.05?[mesure('Faîtière et arêtiers en bardeaux',T[0]+T[1],'pi',{vente:'faite'})]:[]),...(bris>.05?[mesure('Solin du bris',bris,'pi',{note:'les deux côtés de la mansarde, où la pente change ; largeur et profil à confirmer',doute:1})]:[]),...(T[2]>.05?[mesure('Membrane de noue',T[2],'pi',{vente:'noue'})]:[]),...(T[5]>.05?[mesure('Solin, toit contre un mur',T[5],'pi',{hf:1,note:'solins à gradins et membrane, à confirmer',doute:1})]:[]),mesure('Larmier, égouts et rives',T[3]+T[4],'pi',{vente:'larmier'}),mesure('Fascia, égouts et rives',T[3]+T[4],'pi',{vente:'fascia'}),...(soffite>.5?[mesure('Soffite',soffite,'pi²',{vente:'soffite'})]:[]));
 groupe('Enveloppe et finition',6,L);
 if(toit&&lucB().length)groupe(nomLucs(),0,achatLuc({piece,tel,mesure,manque,releve,couche,bardeaux,FAIBLE}));
 for(const T of ter)groupe(`${T.nom} ${T.no}`,1,achatTer(T,{piece,tel,manque,releve}));
 const dalle=K.includes(SS)||K.includes(0)&&(!sorteDe(0)||partiel()||garageSeul());
 groupe(RAYONS[7],7,[...(K.includes(0)&&sorteDe(0)&&!etat.bat.ss?[manque('Fondation du rez-de-chaussée','murs, pieux ou vide sanitaire')]:[]),...(dalle?[manque(K.includes(0)&&partiel()?'Excavation, remblai compacté, coffrage, armature et drain':'Excavation, coffrage, armature et drain','')]:[]),...(K.some(k=>bati.niv[k].c.noms.some(l=>bati.niv[k].existants[l]))?[manque('Raccord au bâtiment existant','ancrages, passage à percer et finition')]:[]),...(K.includes(SS)&&etat.bat.chauffe?[manque('Ossature ou fourrures devant les murs de béton','pour porter l’isolant et le gypse, déjà comptés')]:[]),...(sG?[manque('Escalier du grenier et sa trémie','entre des fermes conçues pour elle')]:[]),...(sG&&!etat.bat.chauffe?[manque('Isolant, pare-vapeur et gypse du grenier','le bâtiment n’est pas chauffé')]:[]),...(E.length?[manque(`Mains courantes et garde-corps ${E.length>1?'des escaliers':'de l’escalier'}`,'')]:[]),...(gros()===4&&hors.some(k=>metre(contourDe(k))(5)[0])?[manque('Fourrures de 1/2 po entre les deux 2 × 10 des linteaux','pour remplir un mur en 2 × 4')]:[]),...(K.length||toit?[manque('Clous, vis, étriers, attaches de sablière et connecteurs','')]:[]),...(Pl?ToitPlat.RESTE.map(([n,d])=>manque(n,d)):[]),...(toit&&penches().length?[manque(bati.dispo.length?'Contreventement des fermes, ventilation du comble':'Ventilation et isolant du toit, entre les chevrons','')]:[])]);
 return G;
}
// Le toit plat : sa charpente longueur par longueur, ses rives, les appuis à prévoir, puis le bois du parapet, qui se coupe dans des planches comme celui des murs.
// Les formules de métré ne connaissent pas ce toit : toutes ses lignes s'ajoutent du plan.
function commandePlat({P,q,rive},{piece,tel,bois}){
 const i=ToitPlat.mesure(etat.plat,'t')===ToitPlat.EN_I,m=new Map();for(const[,a,b]of P.poutrelles){const l=b-a,c=i?Math.ceil(l/24-.001)*24:Math.round(l*16)/16,o=m.get(c)||{n:0,l:0};o.n++;o.l=Math.max(o.l,l);m.set(c,o)}
 return[...[...m].sort((a,b)=>b[0]-a[0]).map(([c,o])=>tel(`${ToitPlat.nomme(etat.plat)}, ${D.pieds(c)}`,o.n,'',{hf:1,note:`${i?`longueur nette de ${ToitPlat.long(o.l)} au plus`:'longueur hors tout'}, pour le toit ; neige, portée et membrures à confirmer par le fabricant`,doute:1})),
  piece(`Solive de rive 1 1/8 × ${D.pouces(P.prof)}`,Math.ceil(rive/12-.01),etat.perte.bois,{hf:1,note:'longueurs de 12 pi, au pourtour du toit'}),
  ...(P.adosse>.05?[tel('Lambourde contre le bâtiment existant',P.adosse,'pi',{hf:1,note:'section, ancrages et étriers à confirmer',doute:1},1)]:[]),
  ...(q(21)[0]?[tel('Appui intérieur sous le toit plat',q(21)[1],'pi',{hf:1,note:'poutre ou mur porteur, '+conf,doute:1})]:[]),
  ...(P.parapet?bois(0,[TOIT],{r:0,hf:1,note:'parapet : lisse, poteaux et sablière'}):[])]}
// Ce qui couvre le toit plat : la membrane et ses relevés, le couronnement, les solins.
function couvrirPlat({P},{mesure}){const h=P.parapet,o=note=>({hf:1,note,doute:1});
 return[mesure('Membrane du toit plat',P.membrane,'pi²',o(`à commander à part, chez le couvreur ; de niveau${h?', sans les relevés':''} ; matériau et nombre de plis à confirmer, selon la pente (9.26.3.1.)`)),
  ...(h?[mesure('Relevé de la membrane, au pied du parapet',P.releve,'pi',o(`jusqu’à ${D.pouces(h)} de haut ; hauteur et solin à confirmer (9.26.4.1.)`))]:[]),
  mesure(h?'Couronnement du parapet, en métal':'Bordure de métal au bord du toit plat',P.couronnement,'pi',o(h?`sur un parapet de ${D.pouces(epDe(bati.der)+.875)} d’épais ; incliné vers le toit, à confirmer`:'profil et fixation à confirmer')),
  ...(P.adosse>.05?[mesure('Solin du toit plat, contre le mur existant',P.adosse,'pi',o('hauteur et matériau à confirmer (9.26.4.1.)'))]:[])]}
// La protection de l'avant-toit, toit par toit : ses égouts en pieds, et la bande que le Code y demande, en pouces de pente. Sans chauffage, le Code n'en dispense que
// le garage, l'abri d'auto et le porche : dès qu'une pièce n'est pas un garage, comme dans une cabane à sucre, la bande reste.
const avantToits=()=>etat.bat.chauffe||toutesPieces().some(({p})=>!p.garage)?penches().flatMap(T=>T.pans.map(p=>({e:p.egouts,l:Unites.avantToit({pente:p.pente,debord:etat.corniche.egout,mur:epDe(T.niveau)+1})}))).filter(o=>o.l&&o.e>.05):[];
// La même commande, regroupée par article : une seule ligne par article, et la perte appliquée au total. `min` : ce que le plan de coupe demande au moins ;
// `surface`, pour des feuilles déjà comptées au plan : ce que la surface seule en demanderait. Les deux s'additionnent quand deux lignes se réunissent. Les produits dont on connaît le format se comptent en unités de vente.
function parArticle(quoi=partie(),F=formats){
 const R=RAYONS.map(()=>new Map()),ordre_=n=>{const m=/^2 × (\d+)(?: × (\d+) pi)?/.exec(n);return m?+m[1]*1000+(m[2]?100+ +m[2]:/précoupé/.test(n)?0:/plus de/.test(n)?900:50):0};
 for(const g of commande(quoi))for(const l of g.lignes){if(l.dit)continue;const c=l.nom+'|'+l.u+(l.r===5?l.note:''),o=R[l.r].get(c);if(!o)R[l.r].set(c,{...l,ou:[g.titre],notes:l.note?[l.note]:[]});else{if(o.propre){o.notes=[];o.propre=0}if(l.propre)l.note='';o.n+=l.n;if(o.plus||l.plus)o.plus=(o.plus||0)+(l.plus||0);if(o.min||l.min)o.min=(o.min||o.t)+(l.min||l.t);o.t+=l.t;if(l.surface)o.surface=(o.surface||0)+l.surface;o.doute||=l.doute;if(!o.ou.includes(g.titre))o.ou.push(g.titre);if(l.note&&!o.notes.includes(l.note))o.notes.push(l.note)}}
 return R.map((m,r)=>({titre:RAYONS[r],lignes:[...m.values()].sort((a,b)=>ordre_(a.nom)-ordre_(b.nom)).map(l=>ligne(l.nom,l.n,l.n==null?null:l.surface?Math.max(l.n,avecPerte(l.surface,l.p)):Math.max(l.p?avecPerte(l.n,l.p,l.d):l.n,l.n+(l.plus||0),l.min||0),l.u,{p:l.p,r,doute:l.doute,vente:l.vente,note:[...(r<2?[liste(l.ou).toLowerCase().replace(/ t(\d)/g,' T$1')]:[]),...l.notes].join(' ; ')},l.d))})).filter(g=>g.lignes.length).map(g=>({...g,lignes:Unites.reunir(g.lignes,F)}))}
// Ce qu'un plafond en pente change à un niveau, en pieds carrés : ce que sa pente ajoute au plafond, et les cloisons d'aplomb là où il redevient plat ;
// puis, aux murs, le haut des pignons fini sous la partie haute (`pignons`), et ce qui les mène plus haut, dans le comble, sans se finir (`dehors`).
function penche(k){const R=bati.plafond,N=bati.niv[k];if(k!==bati.der||!R.forme)return{pente:0,cloisons:0,pignons:0,dehors:0};const h=hautMur(k),P=polyDe(k),
  // Un mur existant au bout de la partie haute ne reçoit rien.
  deja=N.c.noms.filter((l,i)=>{if(!N.existants[l])return false;const q=P[(i+1)%P.length],u=Plafond.auLong(R,(P[i][0]+q[0])/2,(P[i][1]+q[1])/2);return u<.5&&R.de<.05||u>R.long-.5&&R.a>R.long-.05}).length;
 return{pente:R.aire-R.plan,cloisons:R.bout*R.cloisons,pignons:R.bout*Math.max(0,2-R.cloisons-deja),dehors:N.profils.reduce((s,p,i)=>p&&i<N.n&&N.pignons[i]===1?s+Math.max(0,Hauteurs.aire(p,N.long(i))-N.long(i)*h)/144:s,0)}}
// ── Plan de coupe ── Dans quelle planche se coupe chaque pièce. Il lit les plages que `commande` vient de compter, refait le même partage pièce par
// pièce, et le compare à celui du module. Au moindre écart, pas de plan : rend `{sur: false}`, et la page renvoie à la liste de coupe de chaque mur.
const A_COUPER={12:'Chevron',13:'Arêtier',14:'Noue',15:'Faîtière',20:'Lisse d’assise',23:'Limon',24:'Marche',27:'Cadre du palier',19:'Solive de bout',30:'Traverse de rive',31:'Chevron de rive',44:'Bloc'};
// Le bois que la commande compte autrement qu'à la planche, tel qu'elle le nomme. Le plan de coupe dit qu'il n'y est pas.
const AILLEURS=[[/ précoupé,/,'les poteaux précoupés'],[/, poteaux de /,'les poteaux ordinaires (un par planche)'],[/^Linteau composite/,'les linteaux composites'],[/^Poutrelle /,'les poutrelles'],[/^Solive de rive/,'les solives de rive du plancher'],[/^Chevêtre/,'les chevêtres'],[/^Cale 2/,'les cales sous les cloisons'],[/^Lambourde contre/,'la lambourde contre le bâtiment existant'],[/^Marches de /,'les marches plus profondes qu’un 2 × 12'],[/^Contremarche/,'les contremarches'],[/^2 × 4 continu/,'le 2 × 4 continu sous les fermes de noue'],[/^Fourrures 1/,'les fourrures 1 × 3']];
// Le mur, ou la section, de chaque pièce d'un mur monté en usine, dans l'ordre du module. Le rang du haut et le pignon se posent au chantier.
function sectionsDesPieces(K){const r=new Map();for(const k of K)for(const M of bati.niv[k].tous){const S=sectionsDe(M,k);if(!S)continue;const Q=elevation(M.i,k),H=Sections.dessus(Q),G=Sections.pignon(Q,H);
  r.set(256*k+M.i,Q.map(q=>H.has(q)?M.nom+' haut':G.has(q)?M.nom+' pignon':(S.sections.find(s=>(q[1]+q[2])/2<s.a)||S.sections.at(-1))?.nom||M.nom))}return r}
function planDeCoupe(quoi=partie()){
 const R=[],achats=commande(quoi,R).flatMap(g=>g.lignes);
 const lieux=sectionsDesPieces(quoi.K),rang=new Map(),lucs=new Map(lucB().map(T=>[T.rang,T.no])),laLuc=m=>m>=Lucarnes.PREMIERE&&m<Lucarnes.PREMIERE+Lucarnes.PARTIES*Lucarnes.MAX?lucs.get(Math.floor((m-Lucarnes.PREMIERE)/Lucarnes.PARTIES)):'',T=mem.tp/4,u=U(mem.p,pieces*T),f=F(mem.p,pieces*T),B=[],parts=new Map(),longues=[];
 for(let o=0;o<u.length;o+=T){const g=u[o+41],mur=u[o+45],i=rang.get(mur)||0;if(g!==10)rang.set(mur,i+1);if(!u[o+42])continue;
  B.push({m:u[o+42],g,mur,part:u[o+57],l:f[o+43],nom:g===5&&u[o+42]<10&&mur<Grenier.MURS&&porte_(chose_(mur))?TETE_DITE:A_COUPER[g]||NOMS_TER[g]||NOMS_LUC[g]||NOMS[g],ou:mur<P_?lieux.get(mur)?.[i]||chose_(mur).M?.nom||(mur>>8===GR?'du bout '+Grenier.bouts(bati.grenier)[mur-Grenier.MURS]:''):laLuc(mur),...(laLuc(mur)?{luc:1}:{})})}
 // Les planches d'une plage rejoignent leur groupe, une fois comparées à celles du module.
 const ranger=(P,v,g_)=>{if(Debit.compter(P).join()!==v.join())return false;if(!P.length)return true;
  const{ordre_,m,bois,titre}=g_(),cle=[ordre_,m].join(),g=parts.get(cle)||{ordre_,m,bois,titre,planches:[],pieces:0};
  g.planches.push(...P);g.pieces+=P.reduce((s,p)=>s+(p.format?p.coupes.length:0),0);parts.set(cle,g);
  const grandes=P.filter(p=>!p.format).map(p=>p.pris);if(grandes.length)longues.push({bois,titre,n:grandes.length,l:[...new Set(grandes.map(l=>Math.ceil(l*16-.01)/16))]});return true};
 for(const[j,{quoi:q,m,de,a,v,T:ter,e,w,nom,comp,luc}]of R.entries()){
  // Le bois des lucarnes, juste après celui du toit : toutes leurs pièces ont 2 po.
  if(luc){if(!ranger(Debit.debiter(B.filter(c=>c.luc&&c.m===w)),v,()=>({ordre_:999,m:w,bois:nom,titre:lucs.size>1?'lucarnes':'lucarne '+[...lucs.values()][0]})))return{sur:false};continue}
  // Le bois d'une terrasse, après le toit, dans l'ordre de sa commande : une section est une épaisseur et une largeur, et un 2 × 2 se vend en 8 pi.
  if(ter){const ep=new Map(boisTer(ter).map(o=>[o.g,o.e])),P=Debit.debiter(B.filter(c=>c.mur===Terrasses.PREMIERE+ter.rang&&c.m===w&&ep.get(c.g)===e),w===2?96:undefined);
   if(!ranger(P,v,()=>({ordre_:1e3+j,m:w,bois:nom,titre:`${comp?'':'traité, '}${ter.nom.toLowerCase()} ${ter.no}${comp?', longueurs à confirmer avec le fabricant':''}`})))return{sur:false};continue}
  const L=B.filter(c=>c.m===m&&seCoupe(q,c.g,c.mur)&&(q!==4||c.part)&&(c.mur===TOUT?a===TOUT:c.mur>=de&&c.mur<a));
  if(!ranger(Debit.debiter(L),v,()=>{
   const k=de===TOUT?null:de>=E_?de-E_:de>=P_?de-P_:Math.floor(de/256),gr=k===GR,dedans=k!=null&&!gr&&de<P_&&de%256>=bati.niv[k].n,murs=dedans?'murs intérieurs':'murs du contour',
    // Les poteaux qui n'ont pas la longueur des autres : on les nomme comme la commande.
    propres=q===4&&!gr?'poteaux '+ditAPart(L.map(c=>[k,c.mur%256])):'',
    titre=gr?q===4?'poteaux des murs de bout du grenier':de>=P_?'solives de bout et blocages du grenier':'murs de bout du grenier':q===1?'toit':k==null?'parapet du toit plat':q===3?`escalier${bati.niv[k].departs.length>1?'s':''} du ${NIVEAU[k]} au ${NIVEAU[dessus(k)]}`:[q===0?murs:q===4?propres+(dedans?', '+murs:''):q===2?'lisse d’assise':'blocs debout du plancher',plusieurs()&&NIVEAU[k]].filter(Boolean).join(', ');
   return{ordre_:(k==null?99:gr?98:ordre().indexOf(k))*10+[dedans?4:2,0,0,6,dedans?5:3,1][q],m,bois:`2 × ${m}`,titre}}))return{sur:false}}
 const groupes=[...parts.values()].sort((a,b)=>a.ordre_-b.ordre_||a.m-b.m).map(g=>({...g,rangs:Debit.regrouper(g.planches),planches:g.planches.filter(p=>p.format).length})).filter(g=>g.planches),
  P=[...parts.values()].flatMap(g=>g.planches).filter(p=>p.format),achete=P.reduce((s,p)=>s+p.format,0),net=P.reduce((s,p)=>s+p.coupes.reduce((t,c)=>t+c.l,0),0),PO=poutresDe(quoi.K);
 return{sur:true,partie:quoi.nom,groupes,longues,planches:P.length,pieces:groupes.reduce((s,g)=>s+g.pieces,0),chute:achete?(1-net/achete)*100:0,perte:etat.perte.bois,formules:!!parFormules(),usine:lieux.size>0,murs:groupes.some(g=>g.rangs.some(r=>r.coupes.some(c=>c.pieces.some(p=>p.ou&&!p.luc)))),lucarnes:lucs.size>1&&groupes.some(g=>g.ordre_===999),
  hors:[...(PO.length?['les plis des poutres']:[]),...(PO.some(({z})=>z.pt.c)?['les colonnes de bois']:[]),...AILLEURS.filter(([nom])=>achats.some(l=>nom.test(l.nom))).map(([,t])=>bati.plat?t.replace('rive du plancher','rive'):t)]}}
// Les autres plans de coupe du même document, après celui du bois. `feuilles` : des fonctions `(d, p, outils)`, une par matériau, comme les attend
// `Fiches.decoupe`. `mot` : ce qu'il faut dire d'un plan qui manque, parce qu'il ne suit pas la commande.
const sansPanneaux=X=>X.sur?'':'Le plan des panneaux ne suit pas la commande : il n’y est pas. ',
 apresLeBois=()=>{const X=planDesPanneaux();return{feuilles:X.sur&&(X.murs||X.plancher||X.toit||X.pontage)?[(d,p,outils)=>Panneaux.dessiner({...d,panneaux:X},p,outils)]:[],mot:sansPanneaux(X)}};
// Ce que disent les fiches et le classeur quand le plan de coupe ne suit pas la commande.
const sansPlan=plan=>!plan||plan.sur?'':'Le plan de coupe du bois ne suit pas la commande : il n’y est pas. ';
// Les mesures du plan que demandent les formules, en pieds et en pieds carrés. Elles portent sur tout le bâtiment.
// Les murs du contour par hauteur, quand ils n'ont pas tous celle du niveau : longueur, coins et plus grande hauteur, en pieds.
function mursParHauteur(N,k){if(!N.profils.some((p,i)=>p&&i<N.n)&&!N.bas)return null;const m=new Map();
 N.c.noms.forEach((l,i)=>{if(N.existants[l])return;const p=N.profils[i];Garage.bouts(N.bas?.[i],N.long(i)).forEach((t,j)=>{const h=Math.round(((p?Hauteurs.bornes(p,N.long(i))[1]:hautMur(k))+t.bas)*16)/192,o=m.get(h)||{l:0,coins:0,h};o.l+=(t.b-t.a)/12;o.coins+=!j;m.set(h,o)})});return[...m.values()]}
function mesures(){
 const froid_=new Map(bati.ordre.map(k=>[k,froideur(k)]));
 const l=b=>b.l/12,long=(T,i)=>{const p=T.pts[i],q=T.pts[(i+1)%T.pts.length];return Math.hypot(q[0]-p[0],q[1]-p[1])/12},hors=bati.ordre.filter(k=>k!==SS),toits=penches().flatMap(T=>T.pans);
 return{niveaux:bati.ordre.map(k=>{const N=bati.niv[k],s=k===SS,ok=N.baies.filter(b=>!b.hors),P=N.Z.filter(z=>z.ok&&z.porteur),C=N.Z.filter(z=>z.ok&&!z.porteur&&!z.poutre),E=N.E,haut=z=>s?etat.bat.beton/12:Math.round(((N.profils[z.i]?Hauteurs.bornes(N.profils[z.i],z.L)[1]:hautMur(k))+creux(N,z.i))*16)/192,tremie=N.trous.reduce((a,t)=>a+(t.x1-t.x0)*(t.y1-t.y0),0)/144,vide=(bati.niv[dessus(k)]?.trous||[]).reduce((a,t)=>a+(t.x1-t.x0)*(t.y1-t.y0),0)/144;
  return{sorte:s?'sous-sol':k?'etage':'rdc',nom:NIVEAU[k],perimetre:E.neuf,coins:N.n,hauteur:s?etat.bat.beton/12:hautMur(k)/12+(E.neuf?enPlus(N,hautMur(k))/E.neuf:0),perimetreInt:E.neufInt,fenetres:ok.filter(b=>b.bas>0).map(l),portes:ok.filter(b=>!b.bas).map(l),linteaux:ok.filter(b=>b.l<=96.01).map(l),murs:s?null:mursParHauteur(N,k),boites:s?ok.filter(b=>b.bas>0).map(b=>2*(b.l+b.tete-b.bas)/12):[],
   porteurs:P.map(z=>({l:z.L/12,h:haut(z),e:z.e===3.5?4:6,beton:surDalle(z,k),ouv:N.portes.filter(b=>b.c===z.k&&!b.hors&&b.l<=96.01).map(l)})),cloisons:{l:C.reduce((s,z)=>s+z.L/12,0),points:C.length*2,murs:[...C.reduce((m,z)=>{const h=haut(z),o=m.get(h)||{l:0,points:0,h};o.l+=z.L/12;o.points+=2;return m.set(h,o)},new Map()).values()],escamotables:N.portes.filter(b=>!b.hors&&b.t==='escamotable').length},
   plancher:sorteDe(k)?{aire:sousPlancher(k).E.aire-tremie,perimetre:sousPlancher(k).E.neuf}:null,dalle:k===0&&surPoutrelles()?dalleHors():sorteDe(k)?0:s?E.dedans:bati.emprise.aire,plafond:E.dedans-vide+penche(k).pente+penche(k).cloisons,comble:bati.toits.reduce((t,T)=>T.niveau===k?t+T.plafond:t,penche(k).cloisons)-(k===bati.der?isolerGrenier().sous:0),escalier:N.departs.map(E=>E.h),palier:N.departs.reduce((s,{palier:L})=>s+(L?(L.x1-L.x0)*(L.y1-L.y0)/144:0),0),froid:froid_.get(k)}}),
  toits,pignons:{aire:penches().reduce((s,T)=>s+T.triangles,0),perimetre:bati.toits.reduce((s,T)=>s+(T.sortes.includes(3)?0:T.sortes.reduce((t,g,i)=>g===1?t+long(T,i)+Pentes.rampants(T,long(T,i)):t,0)),0)},depart:bati.niv[0].E.neuf,
  revetement:hors.reduce((s,k)=>{const E=bati.niv[k].E;return s+E.neuf*(hautMur(k)+(k?rive()+.75-1.5:0))/12+enPlus(bati.niv[k],hautMur(k))-E.vides},0)+bati.toits.reduce((s,T)=>s+T.triangles,0)-isolerGrenier().fenetres,reponses:etat.reponses,chauffe:!!etat.bat.chauffe,murs:gros()};
}
function commandeFormules(){
 const b=Formules.bordereau(formules,mesures()),pignon=b.groupes.some(g=>g.code==='3.08.01');
 return{groupes:b.groupes.map(g=>({titre:g.titre,lignes:g.lignes.map(l=>({nom:l.nom,note:[l.ouverte?`${nf(l.q)} ${l.u} si la réponse est oui`:'',l.plus,regles?l.regle:''].filter(Boolean).join(' ; '),t:l.ouverte?null:l.q,u:l.u,net:l.u,total:l.ouverte?'à confirmer':nf(l.q),...(l.doute||l.ouverte?{doute:1}:{})}))}))
  // Ce que les formules ne comptent pas vient du plan : sans cela, la commande l'oublierait sans le dire.
  .concat(commande({K:ordre(),toit:true,tout:true,ter:terB(),nom:''}).map(g=>({titre:'Ajouté du plan : '+g.titre[0].toLowerCase()+g.titre.slice(1),lignes:g.lignes.filter(l=>l.hf).map(l=>({...l,...(pignon&&l.nom.startsWith('Ferme de pignon')?{doute:1}:{}),note:[l.note,pignon&&l.nom.startsWith('Ferme de pignon')?'ou les murs pignon de 3.08.01, charpentés sur place : l’un ou l’autre':'',l.p?`perte de ${l.p} % comprise`:''].filter(Boolean).join(' ; '),...(l.t==null?{net:''}:{u:l.u||'un',net:l.u||'un',total:nf(l.t,l.d)})}))})).filter(g=>g.lignes.length)),questions:b.questions,colonnes:['Unité','Quantité'],perte:`Formules de métré du ${formules.date}, pertes comprises.${plusieurs()?' Tout le bâtiment.':''}`};
}
const dit=t=>{if(etat.o==='maison'&&t)annoncer(t);const s=$('c-etat');s.textContent=insecable(t);clearTimeout(dit.z);if(t)dit.z=setTimeout(()=>s.textContent='',7000)};
const texteCommande=()=>{const L=liste_a_commander(),p=partie();return[`Commande : ${nomPlan()}${p.nom&&!parFormules()?`, ${p.nom}`:''}`,`${resume()}. ${L.perte}`,...alertes(),...(L.questions.length?['',`Questions ouvertes : ${L.questions.map(q=>q.texte).join(' ; ')}.`]:[]),...L.groupes.flatMap(g=>['',g.titre.toUpperCase(),...g.lignes.map(l=>`- ${l.nom}${l.note?` (${l.note})`:''} : ${l.total}${parFormules()&&l.net?' '+l.net:''}`)])].join('\n').replace(/\u202f/g,' ')};
const resume=()=>{const fin=bati.grenier.fait?`, grenier de ${nf(bati.grenier.aires.piece)} pi²`:'',t=nf(resolu.L.reduce((a,b)=>a+b,0)/12,1);return(plusieurs()&&!bati.pareils?`${liste(bati.ordre.map(k=>`${COURT[k]} ${nf(boisDe(bati.niv[k]).aire)}`))}\u00a0pi²`:plusieurs()?`${nf(bati.aire)} pi² par niveau, ${etat.bat.n>1?`${etat.bat.n} étages`:'un étage'}${etat.bat.ss?' et sous-sol':''}, ${t} pi de pourtour`:`${nf(bati.aire)} pi² au sol, ${nf(bati.niv[0].E.neuf,1)} pi de murs`)+fin},nomPlan=()=>Projets.courant?.nom||'Plan sans nom';
$('c-copier').onclick=()=>navigator.clipboard.writeText(texteCommande()).then(()=>dit('La commande est copiée : collez-la dans un message ou un courriel.'),()=>dit('La copie a été refusée par l’appareil.'));
const dit_corniche=()=>{const{egout:e,rive:r}=etat.corniche,g=bati.toits.some(T=>T.sortes.includes(1));if(seul_())return`Corniche de ${e} po à l’égout${r<4?', aucune en haut ni aux rives.':`, de ${r} po en haut et aux rives ; aux rives, des 2 × 4 à plat aux 24 po la portent.`}`;return`Corniche de ${e} po aux égouts`+(g?r<4?', aucune aux pignons.':`, de ${r} po aux pignons, en porte-à-faux : traverses 2 × 4 aux 24 po.`:'.')};
// Le niveau du terrain, et le point le plus haut de la charpente, en pouces du plancher du rez-de-chaussée.
const terrain=()=>sorteDe(0)?-(.71875+etat.sol.prof+1.5+(etat.bat.ss?etat.bat.hors:8)):-9;
function sommet(){const pas=mem.tp/4,R=F(mem.p,pieces*pas),E=U(mem.p,pieces*pas);let z=-1e9;for(let o=0;o<pieces*pas;o+=pas)if(E[o+41]<32&&E[o+41]!==11)z=Math.max(z,R[o+37]);return z}
// ── Coupe du bâtiment ── Un plan vertical, dans une des plus hautes fermes, la plus proche du milieu qui évite les ouvertures, ou dans un chevron. Les pièces y sont tranchées telles
// que le module les a posées, et les hauteurs se lisent sur elles.
// À côté d'un garage plus bas, elle passe dans la maison ; si elle manque le garage, il a la sienne (`au` : 1).
const corde_=(C,p,u)=>C?Coupe.traverser(C,p,u).reduce((s,m,i,L)=>i%2?s+m.s-L[i-1].s:s,0):0,coupes=()=>{const A=coupeDe(),B=A&&!A.garage&&bati.garage?.maison?coupeDe(1):null;return[A,B].filter(Boolean)};
function coupeDe(au){
 const Mg=bati.garage?.maison,vise=(p,u)=>!Mg||(au?corde_(polyDe(0),p,u)-corde_(Mg,p,u):corde_(Mg,p,u))>60;let T=bati.toits.at(-1);
 const pas=mem.tp/4,R=F(mem.p,pieces*pas),E=U(mem.p,pieces*pas);if(!T||!pieces)return null;
 const axe_=f=>{const l=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]);return[(f.b[0]-f.a[0])/l,(f.b[1]-f.a[1])/l]},c=au?Pieces.rectangle(bati.garage.garages[0]).c:[0,1].map(a=>(Math.min(...T.pts.map(p=>p[a]))+Math.max(...T.pts.map(p=>p[a])))/2),L=bati.dispo.filter(f=>au?vise(f.a,axe_(f)):f.toit===T.i);let P,u,quoi='une ferme';
 const loin=(p,u)=>Math.abs((p[0]-c[0])*-u[1]+(p[1]-c[1])*u[0]),droite=u=>u[0]<-1e-6||Math.abs(u[0])<1e-6&&u[1]<0?[-u[0],-u[1]]:u,H=[],sablieres={},hauts={};let bas=1e9,faite=-1e9,dalle=1e9;
 // Une coupe qui tombe dans une porte ou une fenêtre ne montre pas le mur, et un mur pris de long la remplit. Éviter une ouverture du contour vaut
 // vingt pieds d'écart avec le milieu ; une porte intérieure, cinq.
 const gene=(p,u)=>{const f=(x,y)=>(y-p[1])*u[0]-(x-p[0])*u[1];let s=vise(p,u)?0:1e5;for(const k of bati.ordre){const N=bati.niv[k];
   for(const b of[...N.baies,...N.portes])if(!b.hors){const[a,c,x0,y0]=axe(b.i,N),g=b.a-3,d=b.a+b.l+3;if(f(x0+a*g,y0+c*g)>0!==f(x0+a*d,y0+c*d)>0)s+=b.c==null?240:60}
   for(const z of N.Z)if(z.ok&&!z.poutre){const a=f(z.x0,z.y0),c=f(z.x1,z.y1);if(Math.abs(a-c)<1&&Math.abs(a)<z.e/2+.75)s+=240}
   // Un mur du contour aussi : sous une ferme de pignon, la coupe ne montrerait que lui.
   polyDe(k).forEach((q,i,C)=>{const a=f(...q),c=f(...C[(i+1)%C.length]);if(Math.abs(a-c)<1&&Math.abs(a)<epDe(k)+1)s+=240})}return s};
 // Sous un plafond en pente ou un grenier, c'est lui qu'on veut voir, même s'il ne couvre qu'une partie de l'aile.
 const gren_=L.filter(f=>f.sorte===Fermes.GRENIER&&vise(f.a,axe_(f))),Rg=gren_.length?bati.grenier:null,pentes_=Rg?[]:L.filter(f=>Fermes.enPente(f)&&vise(f.a,axe_(f))),haut_=bati.plafond,celles=Rg?gren_:pentes_;
 if(L.length){const C=celles.length?celles:L,h=Math.max(...C.map(f=>f.cime)),f=C.filter(f=>f.cime>h-1).map(f=>{const u=axe_(f);return{P:f.a,u,toit:f.toit,d:loin(f.a,u)+gene(f.a,u)}}).sort((a,b)=>a.d-b.d)[0];P=f.P;u=f.u;T=bati.toits.find(t=>t.i===f.toit)||T;if(celles.length)quoi=Fermes.SORTES[celles[0].sorte].nom.toLowerCase().replace(/^/,'une ')}
 // Sous un toit plat, elle suit une de ses fermes ou de ses poutrelles.
 const plat_=!L.length&&bati.plat;if(plat_){const s=plat_.sens,w=s?[0,1]:[1,0],r=plat_.poutrelles.map(([q,a,b])=>{const p=s?[q,(a+b)/2]:[(a+b)/2,q];return{p,d:loin(p,w)+gene(p,w)}}).sort((a,b)=>a.d-b.d)[0];if(r){P=r.p;u=w;quoi=`une ${ToitPlat.nom(etat.plat).toLowerCase().replace(' à membrures parallèles',' du toit').replace(' en i',' du toit')}`}}
 for(let i=0,d=1e9;i<pieces;i++){const o=i*pas,g=E[o+41],m=E[o+45],z=R[o+37];if(g>=32||g===11)continue;
  if(!L.length&&!plat_&&g===12){const l=Math.hypot(R[o+38],R[o+39]),w=[R[o+38]/l,R[o+39]/l],p=[0,1].map(a=>(R[o+32+a]+R[o+35+a])/2),v=loin(p,w)+gene(p,w);if(v<d){d=v;P=p;u=w;quoi='un chevron'}}
  bas=Math.min(bas,R[o+34]);faite=Math.max(faite,z);if(g===0)dalle=Math.min(dalle,z);if(g===18&&z>1&&m!==Grenier.PLANCHER)hauts[Math.round(z*4)]=z;
  if(g===7&&bati.niv[m>>8]&&m>>8!==SS&&(m&255)<bati.niv[m>>8].n){const q=sablieres[m>>8]||={};q[m]=Math.max(q[m]??-1e9,z)}}
 if(!P||au&&!vise(P,u))return null;u=droite(u);const v=[-u[1],u[0]];// Un tiers de pouce à côté du milieu : les joints des panneaux tombent juste là.
 P=[P[0]+v[0]*.35,P[1]+v[1]*.35];const N0=bati.niv[0],pts=N0.c.noms.map((_,i)=>[N0.contour[i*2],N0.contour[i*2+1]]),sol=terrain();
 const tranche=Coupe.trancher(R,E,pieces,pas,P,u,[2,3,4,17,51,55,56,57],26),garage_=!!bati.garage?.maison&&tranche.coupe.some(q=>q.g===0&&Math.abs(Math.max(...q.pts.map(p=>p[1]))+etat.bat.dg)<.1);
 // Ce que le plan de coupe traverse : la longueur de chaque niveau, et ses murs.
 const passe_=k=>Coupe.traverser(polyDe(k),P,u),corde=k=>corde_(polyDe(k),P,u),seul_=au&&corde_(Mg,P,u)<12,ss_=!!etat.bat.ss&&corde(SS)>12,sur_dalle=!sorteDe(0)||partiel()&&corde(0)-corde(SS)>24;
 for(const k in sablieres){const M=new Set(passe_(+k).map(m=>256*k+m.i));for(const m in sablieres[k])if(!M.has(+m))delete sablieres[k][m];if(!Object.keys(sablieres[k]).length)delete sablieres[k]}
 const ajouter=(z,nom,fort)=>H.push({z,nom,fort}),filante=ss_?semelleMur():null;if(ss_){if(filante)ajouter(bas-filante.ep,'Dessous des semelles');ajouter(bas,filante?'Dessus des semelles':'Dessous du béton');ajouter(dalle,'Dalle du sous-sol',1)}ajouter(sol,'Terrain');if(!seul_)ajouter(0,plusieurs()?`Plancher du ${COURT[0]}`:'Plancher',1);if(garage_)ajouter(-etat.bat.dg,'Dalle du garage',1);
 if(au)faite=Math.max(...tranche.coupe.flatMap(q=>q.pts.map(p=>p[1])));Object.values(hauts).sort((a,b)=>a-b).forEach((z,i)=>{if(!au||corde(i+1)>12)ajouter(z,`Plancher du ${NIVEAU[i+1]}`,1)});
 for(const k of bati.ordre)if(sablieres[k]){const t=Object.values(sablieres[k]),a=Math.min(...t),b=Math.max(...t);ajouter(a,b-a>6?'Sablière, côté bas':'Dessus des sablières');if(b-a>6)ajouter(b,'Sablière, côté haut')}if(pentes_.length)ajouter(haut_.sol+haut_.milieu,'Plafond, au milieu');if(plat_?.parapet)ajouter(bati.infos[6+6*bati.der]+plat_.pont,'Dessus du pontage');const haut__=plat_?ditSommet():L.length?'faîte':'haut du toit';if(Rg){ajouter(Rg.sol+Rg.dessus,'Plancher du grenier',1);ajouter(Rg.sol+Rg.dessus+Rg.haut,'Plafond du grenier')}ajouter(faite,haut__[0].toUpperCase()+haut__.slice(1),1);H.sort((a,b)=>a.z-b.z);
 // Ce qu'on regarde : le mur d'en face, et à quelle distance passe le plan.
 const face=pts.map((p,i)=>{const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return{i,l,n:((q[1]-p[1])*v[0]-(q[0]-p[0])*v[1])/l,d:(p[0]-P[0])*v[0]+(p[1]-P[1])*v[1]}}).filter(f=>f.n>.95&&f.d>0).sort((a,b)=>b.l-a.l)[0],X=Coupe.traverser(pts,P,u).map(m=>({s:m.s,nom:D.lettre(N0.c.noms[m.i])}));
 // À chaque bout que le plan prend d'équerre : la face du béton `b`, celle des poteaux `f`, la hauteur `z` du béton, et `sens`, qui mène de l'une à l'autre.
 const debords=q=>{const d=debord(),B=d&&coule()?Coupe.traverser(bati.emprise.poly,P,u):[];if(!B.length||!X.length)return[];
  return[[B[0],X[0],1],[B.at(-1),X.at(-1),-1]].flatMap(([b,f,sens])=>{const z=Math.max(...q.filter(q=>(q.g===22||q.g===0)&&q.pts.some(p=>Math.abs(p[0]-b.s)<.1)).flatMap(q=>q.pts.map(p=>p[1])));return Math.abs((f.s-b.s)*sens-d)<.02&&Number.isFinite(z)?[{b:b.s,f:f.s,z,sens}]:[]})};
 const fl=bati.ordre.filter(k=>sorteDe(k)&&(k||ss_||!partiel())&&(!au||(k?corde(k):corde_(surPoutrelles(),P,u))>12)),chaud=etat.bat.chauffe&&!(seul_&&bati.garage.garages.every(p=>p.froid)),sols=Coupe.dalles(tranche.coupe);
 // Les semelles que le Code permet de dimensionner, et celles qui restent à confirmer.
 const portees=bati.ordre.filter(k=>k===SS||k===0).flatMap(k=>bati.niv[k].Z.filter(z=>z.ok&&z.porteur&&!z.poutre&&surDalle(z,k)).map(z=>({no:256*k+z.i,e:z.e,...semelleDe(z,k)})).filter(f=>f.l)),colonnes=bati.semelles.filter(s=>s.c),
  semelles=Coupe.semelles(tranche.coupe,{beton:filante&&{...filante,e:etat.bat.ep},pied:bas,filantes:portees,poteaux:colonnes.map(s=>({s:(s.x-P[0])*u[0]+(s.y-P[1])*u[1],d:(s.x-P[0])*v[0]+(s.y-P[1])*v[1],l:s.c,ep:s.ep})).filter(s=>Math.abs(s.d)<s.l/2)}),
  uniques=(L,f)=>liste([...new Set(L.map(f))]),pieds=[filante&&`sous les murs de béton, au moins ${filante.l} po de large et ${filante.ep} po d’épais`,portees.length&&`sous les murs porteurs, ${uniques(portees,f=>`${f.l} × ${f.ep} po`)}`,colonnes.length&&`sous les colonnes, ${uniques(colonnes,s=>`${s.c} × ${s.c} × ${s.ep} po`)}`].filter(q=>q&&!seul_).join(' ; ');
 // Derrière un garage vu seul, on ne garde que ce qui paraît entre ses murs, sous ses sablières : pas la maison qui le dépasse.
 if(seul_&&X.length>1){const z=Math.max(...Object.values(sablieres[0]||{0:faite}));tranche.dela=tranche.dela.filter(q=>q.pts.every(p=>p[0]>X[0].s&&p[0]<X.at(-1).s&&p[1]<z))}
 return{...tranche,garage:garage_,titre:au?'Coupe du garage':'Coupe du bâtiment',coupe:sols.coupe,debords:debords(sols.coupe),recul:D.pouces(debord()),semelles:[...sols.bords,...semelles],haut:haut__,hauteurs:H.filter((h,i)=>!i||h.z-H[i-1].z>.4),sol,murs:X,note:`Elle passe dans ${quoi}${face?`, à ${D.pieds(Math.round((face.d+.35)*16)/16)} du mur ${D.lettre(N0.c.noms[face.i])}, vers lequel on regarde`:''}.`,
  compose:[['Toit',plat_?ToitPlat.composer(etat.plat):`${Rg?'Fermes de grenier aux 24 po':L.length?'Fermes aux 24 po':`Chevrons ${ditChevrons(T)}`}${L.length?', membrures à titre d’exemple':''}, ${Pentes.phrase(T.pans,'de ')}${T.profil?`, ${Pentes.ou(T.profil,murDe)}`:''}${pentes_.length?`, plafond ${Plafond.FORMES[haut_.forme]} à ${Plafond.ditPente(haut_.pente)}`:''}, panneau de 5/8 po et bardeaux. ${dit_corniche()}`],['Murs',`Poteaux 2 × ${gros()} aux ${etat.E} po, sablière double, panneau de 7/16 po, pare-air, fourrures 1 × 3 et revêtement${chaud?' ; isolant, pare-vapeur et gypse du côté chaud':''}.`],
   ...(fl.length?[[fl.length>1?'Planchers':'Plancher',`${[...new Set(fl.map(nomPoutrelle))].join(' et ')}, aux ${D.pouces(etat.sol.ep)}, sous-plancher de 23/32 po.`]]:[]),
   ...(Rg?[['Grenier',`Pièce de ${Grenier.long(Rg.large)} de large, ${Grenier.hauteurs(Rg)}. Entrait de ${D.pouces(Rg.entrait)} et arbalétriers de ${D.pouces(Rg.arbaletrier)}, à titre d’exemple ; sous-plancher de 23/32 po${chaud?' ; isolant, pare-vapeur et gypse aux genoux, aux rampants et au plafond':''}.`]]:[]),
   ...(ss_?[['Sous-sol',`Murs de béton de ${etat.bat.ep} po, ${D.pieds(etat.bat.beton)} de haut, à ${etat.bat.hors} po hors du sol ; dalle de 4 po sur ${chaud?'isolant et pare-vapeur':'pare-vapeur'}.${debord()?` Poteaux et rive en retrait de ${D.pouces(debord())} de la face du béton.`:''}`]]:[]),...(sur_dalle||garage_?[['Dalle',(partiel()||sorteDe(0)?`${partiel()?'Hors du sous-sol':'Au garage'}, dalle de 4 po sur ${chaud?'isolant et pare-vapeur':'pare-vapeur'} ; mur de fondation et semelle à confirmer.`:`Dalle de 4 po sur ${chaud?'isolant et pare-vapeur':'pare-vapeur'}, bord épaissi ou semelle.${debord()?` Poteaux en retrait de ${D.pouces(debord())} du bord de la dalle.`:''}`)+(garage_?` Celle du garage est ${D.pouces(etat.bat.dg)} plus bas que le plancher de la maison.`:'')]]:[]),
   ...(pieds?[['Semelles',`${pieds[0].toUpperCase()+pieds.slice(1)} : les plus petites du Code pour un sol ordinaire, sans nappe d’eau proche (9.15.3.4. et 9.15.3.8.).`]]:[]),
   ['À confirmer',`${!filante?'Semelles, armature':partiel()?'Semelles hors du sous-sol, armature':'Armature'}, drain, profondeur à l’abri du gel${chaud?', résistance thermique de chaque isolant':''} et ventilation du ${plat_?'toit ; drains du toit':'comble'}${Rg?' et des rampants ; charges, membrures et attaches des fermes de grenier ; escalier qui y monte':''}.`]]}}
// Ce que la fiche d'un plancher ajoute : ses appuis nommés, ses portées, l'ouverture pour les conduits et une poutrelle de face.
function fichePlancher(k){
 const Q=etudeDe(k),pas=mem.tp/4,S=sorteDe(k)===1?etat.sol.conduit:0,nos=s=>[...new Set(Q.appuis.filter(a=>a.sorte===s).map(a=>s==='facade'?a.nom:a.no))].sort((a,b)=>a>b?1:-1).map(String),noms=(s,un,des)=>{const L=nos(s);return L.length?[`${L.length>1?des:un} ${liste(L)}`]:[]},
  dits=[...noms('mur','le mur porteur','les murs porteurs'),...noms('poutre','la poutre','les poutres'),...noms('facade','le mur','les murs')];
 return{...Q,prof:etat.sol.prof,large:S,conduit:S&&Q.bandes.length?insecable(Planchers.phrase(S,etat.sol.prof)):'',portent:dits.length?`Entre leurs bouts, les poutrelles portent sur ${liste(dits)} du ${NIVEAU[dessous(k)]}.`:'',type:sorteDe(k)===1?Planchers.deFace(Q,F(mem.p,pieces*pas),U(mem.p,pieces*pas),pieces,pas,P_+k):null}}
// La même fiche, pour la charpente d'un toit plat : ce que son fabricant doit savoir.
function fichePlat(){
 const P=bati.plat,Q=etudePlat(),q=etat.plat,pas=mem.tp/4,i=ToitPlat.mesure(q,'t')===ToitPlat.EN_I,nos=s=>[...new Set(Q.appuis.filter(a=>a.sorte===s).map(a=>a.no))].sort((a,b)=>a-b).map(String),noms=(s,un,des)=>{const L=nos(s);return L.length?[`${L.length>1?des:un} ${liste(L)}`]:[]},dits=[...noms('mur','le mur porteur','les murs porteurs'),...noms('poutre','la poutre','les poutres')],v=Normes.VILLES.get(etat.ville);
 return{...Q,titre:'Charpente du toit plat',sens:P.sens,prof:P.prof,large:0,conduit:'',doubles:new Set,chevetres:[],colonnes:false,dalle:null,nom:i?'Poutrelle':'Ferme',portent:dits.length?`Entre leurs bouts, elles portent sur ${liste(dits)}${plusieurs()?' du '+NIVEAU[bati.der]:''}.`:'',type:i?null:Planchers.deFace(Q,F(mem.p,pieces*pas),U(mem.p,pieces*pas),pieces,pas,TOUT),
  texte:`${ToitPlat.nomme(q,2)}, aux ${ToitPlat.entraxe(q)}. Portée permise retenue : ${ToitPlat.long(P.permise)}, à confirmer avec le fabricant.`,
  notes:[v?`${neigeA(v)}, avant les accumulations contre le parapet : à remettre au fabricant.`:'Neige, et son accumulation contre le parapet : à remettre au fabricant, selon la municipalité.',`${P.parapet?`Parapet de ${D.pouces(P.parapet)} au pourtour, posé sur le pontage.`:'Aucun parapet.'} ${ToitPlat.NOTE_PENTE}`,'À dire aussi au fabricant : poids de l’isolant et de la couverture, appareils posés sur le toit, accès, place des drains et des puits de lumière.']}}
// Où battre la ligne des lisses, quand la charpente est en retrait du béton. Sans fiche de sous-sol pour les donner, les cotes de la dalle suivent, mur par mur.
function ditLisses(k){
 const d=debord();if(k||!d||!coule())return'';const r=bati.emprise.r,nu=bati.niv[0].existants,seule=!sorteDe(0)||partiel();
 return insecable(`Lisses : battre la ligne à ${D.pouces(d)} en dedans de la face du béton${nu.some(Boolean)?', sauf contre le bâtiment existant':', sur tout le tour'}.`+resteAppui()+(seule?` Béton hors tout${partiel()?', sous-sol et dalle':''} : ${r.cote.map((l,j)=>[l,r.L[j]]).filter(([l])=>!nu[l]).sort(([a],[b])=>a-b).map(([l,v])=>`${D.lettre(l)}, ${D.pieds(Math.round(v*16)/16)}`).join(' ; ')}.`:''))}
// ── Panneaux ── Où va chaque feuille de 4 × 8 et quels morceaux en sortent, d'après les panneaux que le module a posés. Les murs se comptent comme dans la
// commande ; au moindre écart avec elle, pas de plan : rend `{sur: false}`.
function planDesPanneaux(quoi=partie()){
 const{K,toit}=quoi,hors=K.filter(k=>k!==SS),n=mem.tp/4,X={sur:mem.tp===232,perte:etat.perte.panneaux,formules:parFormules()};if(!X.sur)return X;
 const P=Panneaux.lire(F(mem.p,pieces*n),U(mem.p,pieces*n),pieces,n),achat=commande(quoi).flatMap(g=>g.lignes),compte=(nom,luc)=>{const L=achat.filter(l=>!l.luc===!luc&&l.nom.startsWith(nom));return L.length?{n:L.reduce((s,l)=>s+l.n,0),t:L.reduce((s,l)=>s+l.t,0)}:null},grand=t=>t[0].toUpperCase()+t.slice(1),
  murs=hors.flatMap(k=>bati.niv[k].tous.filter(M=>M.i!=null&&!M.z).map(M=>({k,M,Q:P.filter(p=>p.g===Panneaux.MUR&&p.m===256*k+M.i)})).filter(o=>o.Q.length)),S=surfacesDe(K,toit),fl=S.planchers;
 if(murs.length){
  const L=murs.map(({k,M,Q})=>{const[ux,uy,x0,y0]=axe(M.i,bati.niv[k]),N=bati.niv[k],m=Panneaux.mur(Q,{u:[ux,uy],o:[x0,y0],sol:bati.infos[6+6*k],L:M.L,bas:N.bas?.[M.i]}),E=elevation(M.i,k);return{k,nom:M.nom,L:M.L,M:m,trous:ouverturesDe(M,N).map(o=>{const a=o.coin??o.a,d=creux(N,M.i,a+o.l/2);return[a,a+o.l,o.bas-d,o.tete-d]}),couches:jointsSansBois(m.filter(q=>!q.dalle),E),auGarage:jointsSansBois(m.filter(q=>q.dalle),E).map(z=>z+etat.bat.dg),joints:(sectionsDe(M,k)?.sections||[]).slice(1).map(s=>s.de)}}),
   R=Panneaux.ranger(L.flatMap(w=>w.M)),T=Panneaux.marquer(L.flatMap(w=>w.M),'P',{miroir:true}),c=compte('Panneau mural');
  if(!c||R.compte!==feuillesMur(hors)||R.compte!==c.n)return{...X,sur:false};
  for(const t of T)t.ou=hors.flatMap(k=>{const l=L.filter(w=>w.k===k&&w.M.some(m=>m.no===t.no)).map(w=>w.nom);return l.length?[(plusieurs()?COURT[k]+' ':'')+l.join(', ')]:[]}).join(' ; ');
  X.murs={mur:1,pareil:R.length===R.compte,nom:'Panneau mural 7/16 po',R,T,commande:c,niveaux:hors.filter(k=>L.some(w=>w.k===k)).map(k=>({nom:plusieurs()?grand(NIVEAU[k]):'',murs:L.filter(w=>w.k===k)}))}}
 if(fl.length){
  const niveaux=fl.map(({k,...plat})=>{const gr=k===GR,N=gr?null:bati.niv[k],pts=gr?Grenier.plancher(bati.grenier):polyDe(k),lettre=gr?lettresAutour(pts):i=>D.lettre(N.c.noms[i]);return{...plat,nom:'Plancher du '+NIVEAU[k],pts,dalle:k===0&&(partiel()||!!bati.garage?.maison),trous:gr?[]:N.trous,
    cotes:pts.map((p,i)=>{const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{p:[(p[0]+q[0])/2,(p[1]+q[1])/2],n:[(q[1]-p[1])/l,(p[0]-q[0])/l],nom:lettre(i)}})}}),M=niveaux.flatMap(N=>N.M),T=Panneaux.marquer(M,'S'),c=compte('Sous-plancher');
  if(!c)return{...X,sur:false};X.plancher={nom:'Sous-plancher 23/32 po',dessus:'du dessus',niveaux,R:Panneaux.aligner(M,{tourner:false}),T,commande:c}}
 // Le pontage d'un toit plat se lit comme un plancher. Là où il y a aussi un toit en pente, ses morceaux portent une autre lettre.
 if(S.pontage.length){const F_=bati.toits.at(-1),lettre=S.versants.length?'R':'T',N={...S.pontage[0],nom:'Toit plat',pts:F_.pts,cotes:F_.pts.map((p,i)=>{const q=F_.pts[(i+1)%F_.pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{p:[(p[0]+q[0])/2,(p[1]+q[1])/2],n:[(q[1]-p[1])/l,(p[0]-q[0])/l],nom:nomCote(F_,i)}})},c=compte('Pontage du toit plat');
  if(!c)return{...X,sur:false};const T=Panneaux.marquer(N.M,lettre),f=platDe(1).feuilles;X.pontage={toit:1,lettre,nom:'Pontage 5/8 po',dessus:'du dessus',niveaux:[N],R:Panneaux.aligner(N.M,{tourner:false}),T,commande:c,parapet:f.n?`Panneaux du parapet, à part : ${f.n} feuille${f.n>1?'s':''} de 7/16 po, ${ToitPlat.ditBandes(f,bati.plat.parapet)}.`:''}}
 if(S.versants.length){const versants=S.versants,M=versants.flatMap(V=>V.M),T=Panneaux.marquer(M,'T'),c=compte('Panneau de toit');if(!c)return{...X,sur:false};X.toit={nom:'Panneau de toit 5/8 po',versants,R:Panneaux.aligner(M),T,commande:c}}
 // Les lucarnes : leurs murs, puis leur toit. Chacun a sa ligne dans la commande.
 if(toit&&lucB().length){const G=[['mur','Panneau mural','7/16 po','M'],['toit','Panneau de toit','5/8 po','V']].map(([q,nom,ep,l])=>{const debout=q==='mur',versants=surfacesLuc()[q],M=versants.flatMap(V=>V.M),T=Panneaux.marquer(M,l,{miroir:debout}),R=Panneaux.aligner(M),c=compte(nom,1);return M.length&&c&&{nom:`${nom} ${ep}`,debout,versants,R,T,commande:c,pareil:debout&&R.length===c.n}});
  if(G.some(g=>!g))return{...X,sur:false};X.lucarnes=G}
 return X}
// Le mur du dernier étage vers lequel regarde chaque côté du plancher du grenier : le plus proche de ceux qui lui sont parallèles, du même côté.
const lettresAutour=pts=>i=>{const N=bati.niv[bati.der],P=polyDe(bati.der),vers=(L,i)=>{const p=L[i],q=L[(i+1)%L.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{p,n:[(q[1]-p[1])/l,(p[0]-q[0])/l],c:[(p[0]+q[0])/2,(p[1]+q[1])/2]}},a=vers(pts,i);
 const L=P.map((_,j)=>({j,...vers(P,j)})).filter(o=>o.n[0]*a.n[0]+o.n[1]*a.n[1]>.98).map(o=>({j:o.j,d:(o.p[0]-a.p[0])*a.n[0]+(o.p[1]-a.p[1])*a.n[1]})).filter(o=>o.d>-3).sort((p,q)=>p.d-q.d);return L.length?D.lettre(N.c.noms[L[0].j]):''};
// Les joints couchés d'un mur qui tombent à côté du bois : rien de couché, lisse, sablière ou linteau, n'y reçoit les clous des deux feuilles. Au coin, la
// sablière du mur voisin prend la place. Plus bas que le plancher, c'est la rive qui les reçoit.
function jointsSansBois(M,Q){const B=Q.filter(q=>q[2]-q[1]>10),bois=(s,z)=>B.some(q=>{const f=(s-q[1])/(q[2]-q[1]);return f>=0&&f<=1&&q[3]+(q[7]-q[3])*f<=z&&q[4]+(q[8]-q[4])*f>=z}),r=new Set();
 for(const m of M)if(m.joint>0){let n=0,rate=0;for(let s=m.a+3;s<m.b-2;s+=6)if(!m.perce.some(([a,b,i,j])=>s>a&&s<b&&m.joint>i-1&&m.joint<j+1)){n++;if(!bois(s,m.joint-.35)||!bois(s,m.joint+.35))rate++}if(rate>n/4)r.add(Math.round(m.joint*16)/16)}
 return[...r]}
// Chaque versant porte le nom du mur sous son égout, les deux plans d'une mansarde aussi ; les autres, un numéro. Ceux d'un toit bas le disent.
function nommerVersants(V){const egout=etat.corniche.egout||0,noms=V.map(({v,u,c,M})=>{const bas=Math.min(...M.map(m=>m.y0)),pied=M.filter(m=>m.y0<bas+24),a=Math.min(...pied.map(m=>m.x0)),b=Math.max(...pied.map(m=>m.x0+m.h)),l=new Map();
   for(const T of bati.toits)T.pts.forEach((p,i)=>{if(T.sortes[i])return;const q=T.pts[(i+1)%T.pts.length],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=((p[0]+q[0])*v[0]+(p[1]+q[1])*v[1])/2,x=((p[0]+q[0])*u[0]+(p[1]+q[1])*u[1])/2;
    if(((q[1]-p[1])*v[0]-(q[0]-p[0])*v[1])/L<-.99&&Math.abs(s-bas*c-egout)<8&&x>a&&x<b&&nomCote(T,i))l.set(nomCote(T,i),T)});
   const k=[...l.keys()].sort();return k.length?{nom:`Versant ${k.length>1?'des murs':'du mur'} ${liste(k)}`,T:[...l.values()][0]}:{nom:''}});
 if(Pentes.estMansarde(bati.pentes))Pentes.nommer(V,noms,bati.toits.at(-1));
 return V.map((o,i)=>{const{nom,T,bris}=noms[i],haut=T&&plusieurs()&&bati.toits.length>1?T.bas?', toit bas':', toit du '+NIVEAU[T.niveau]:'',n=nom+haut;return{...o,bris,rang:T?T.i:99,nom:n||'Versant '+(i+1)}}).sort((a,b)=>b.rang-a.rang||a.nom.localeCompare(b.nom,'fr')).map((o,i,l)=>l.filter(q=>q.nom===o.nom).length>1?{...o,nom:`${o.nom} (${l.slice(0,i+1).filter(q=>q.nom===o.nom).length})`}:o)}
// Données des fiches de chantier, telles que calculées pour l'écran, pour la partie choisie.
function donnees(){
 const A=liste_a_commander(),{K,toit}=partie(),mots={sai:'saisie',ded:'déduite',est:'estimée'},hauts=[...new Set(bati.ordre.filter(k=>k!==SS).map(ditH))];
 return{entreprise:entreprise(),infos:etat.infos,nom:nomPlan(),date:Projets.ditJour(new Date(),{an:true}),resume:resume(),
  sousCommande:plusieurs()&&bati.pareils?`${nf(bati.aire)} pi² par niveau`:resume(),
  reglages:[...(plusieurs()?[resume()+'.']:[]),`Murs du contour de ${liste(hauts.map((h,i)=>i<hauts.length-1&&hauts.every(h=>/^\d+ pi$/.test(h))?h.replace(' pi',''):h))} en 2 × ${gros()}, poteaux aux ${etat.E} po, sablière double.`,...(usine()?[`Murs montés en usine, en sections d’au plus ${D.pieds(etat.bat.long)} de long et ${D.pieds(etat.bat.haut)} de haut.`]:[]),...(etat.bat.ss?[`Sous-sol : murs de béton de ${D.pieds(etat.bat.beton)} sur ${etat.bat.ep} po, dalle de 4 po, ${etat.bat.hors} po hors du sol.`]:[]),...(debord()&&coule()?[`Charpente en retrait de ${D.pouces(debord())} de la face du béton.`]:[]),...(bati.plat?[ToitPlat.resumer(etat.plat),...(penches().length?[`Toit bas de ${ditPentes()}, fermes aux 24 po.`]:[])]:[`Toit de ${ditPentes()}, ${!bati.dispo.length&&bati.toits.some(enChevrons)?`chevrons ${ditChevrons(bati.toits.find(enChevrons))}`:'fermes aux 24 po'}.`]),...(penches().length?[dit_corniche()]:[]),...(toit&&bati.grenier.fait?[Grenier.lier(Grenier.decrire(bati.grenier))]:[])],
  alertes:alertes(),
  terrasses:partie().ter.map(T=>({T,titre:`${T.nom} ${T.no}`,niveau:NIVEAU[T.k],cote:`${D.pieds(T.src.l)} × ${D.pieds(T.src.p)}`,mur:D.lettre(T.src.m),beton:!T.k&&coule()&&avances()[T.src.m]?D.pouces(debord()):'',L:bati.niv[T.k].long(T.i),portes:bati.niv[T.k].baies.filter(b=>b.i===T.i&&!b.hors&&!b.bas).map(b=>({a:b.a,l:b.l})),avis:avisTer(T).map(ditAvis),coupe:boisTer(T).map(o=>({nom:o.nom,n:o.n,l:o.l,long:o.l>=96?D.pieds(o.l):D.pouces(o.l)}))})),
  lucarnes:fichesLuc(),
  niveaux:(K.length||!toit?K:[...new Set(bati.toits.map(T=>T.niveau).reverse())]).map(k=>{const N=bati.niv[k],de=a_(' du '+NIVEAU[k]),E=N.departs,r=N.r,textes=r.L.map((v,i)=>(r.etat[i]==='est'?'≈ ':'')+D.plan(v));return{titre:a_(NIVEAU[k]),nomPlan:K.length?'':'Plan du toit',cotes:r.L.map((v,i)=>{const l=r.cote[i],e=r.etat[i],s=resolu.etat[l]==='sai'&&!fautes.length;return{nom:D.lettre(l),cote:D.pieds(v),etat:mots[!auBeton()?e:k===SS&&s&&Math.abs(v-resolu.L[l]-gain(l))<1/32?'sai':e==='sai'?'ded':e]}}),sous:plusieurs()?nf(N.aire)+' pi²':resume(),ecarts:[...(k?r.cote.filter(l=>ecart(k,deplace(k,l))).map(l=>`Mur ${D.lettre(l)} ${ditRecul(k,l)}, par rapport au ${NIVEAU[appuiDe(k)]}.`):[]),...r.cote.filter(l=>r.nus[l]).map(l=>`Mur ${D.lettre(l)} existant : rien à bâtir.`),...avisAppuis([k])],beton:k===SS,recul:debord()&&k===SS?D.pouces(debord()):'',lisses:ditLisses(k),semelleTexte:k===SS?ditFilante():'',betonTexte:`${D.pieds(etat.bat.beton)} de haut, ${etat.bat.ep} po d’épaisseur`,
   mettre(w,h,o){const ters=K.length?(N.T||[]).filter(T=>T.batie):[],G=D.mettre(r,textes,w,h,{...o,avec:ters.flatMap(T=>[...T.coins,...(T.esc?.coins||[])]),evite:platesTer(ters),mur:k===SS?5.5:epDe(k)}),c=D.antihoraire(r),e=Math.max(epDe(k),G.ep/G.z),T=bati.toits.filter(T=>T.niveau===k),au=c.map((_,i)=>D.epais(r,1)[i]?0:-e);
    // Le nom des pièces, à l'écart des numéros, des lettres, des cotes, des portes et des escaliers. Sur un étage de plus de 40 murs, les numéros rapetissent.
    const pt=([a,b])=>[G.X(a),G.Y(b)],carre=(q,r)=>[q[0]-r,q[1]-r,q[0]+r,q[1]+r],serre=N.Z.filter(z=>z.ok).length>40,numero=placesNumeros(N,(serre?7:9)/G.z,e),libres=[...N.Z.filter(z=>z.ok).map(z=>carre(pt(numero(z)),serre?8:9.5)),...N.portes.filter(b=>!b.hors).flatMap(b=>symbole(b,0,N).map(l=>boiteDe(l.p.map(pt)))),...[...N.trous,...E.flatMap(E=>[...E.corps,...E.trous])].map(b=>boiteR(b,pt)),
     ...G.places.flatMap(m=>{const w=Pdf.largeur(m.texte||'',10.5,true),x=m.col?m.tx-w/2:m.tx;return[carre([m.gx,m.gy],G.R),...(m.texte?[[x,m.ty-9,x+w,m.ty+2]]:[])]})],largeurs=(t,s,c)=>Pdf.largeur(t,s,c==='nom'),noms=o?.vues?[]:placerNoms(nommees(k),G.X,G.Y,10.5,largeurs,libres,poutresEn(N,pt)),
     // Un plan vu par morceaux nomme, dans chacun, les pièces qui y paraissent : `vues`, leurs boîtes.
     parVue=(o?.vues||[]).map(([a,b,c,d])=>placerNoms(nommees(k).filter(p=>{const q=boiteDe(p.faces.flatMap(({s})=>[pt([s[0],s[1]]),pt([s[2],s[3]])]));return q[0]<c&&q[2]>a&&q[1]<d&&q[3]>b}),G.X,G.Y,9,largeurs,[...libres,[-1e5,-1e5,a,1e5],[c,-1e5,1e5,1e5],[-1e5,-1e5,1e5,b],[-1e5,d,1e5,1e5]],poutresEn(N,pt),2));
    // Le numéro d'une terrasse, dans sa plate-forme, où il gêne le moins les lettres et les cotes.
    const boites=G.places.flatMap(m=>{const w=Pdf.largeur(m.texte||'',10.5,true),x=m.col?m.tx-w/2:m.tx;return[carre([m.gx,m.gy],G.R),...(m.texte?[[x,m.ty-9,x+w,m.ty+2]]:[])]}),
     au_=T=>{const w=Pdf.largeur(T.no,10,true)/2+1;let r;for(const[i,[f,g]]of[[.5,.5],[.5,.8],[.5,.25],[.2,.5],[.8,.5],[.2,.8],[.8,.8]].entries()){const s=T.a+(T.b-T.a)*f,d=T.prof*g,q=[T.ox+T.ux*s+T.uy*d,T.oy+T.uy*s-T.ux*d],[x,y]=pt(q),n=boites.reduce((m,b)=>m+Math.max(0,Math.min(x+w,b[2])-Math.max(x-w,b[0]))*Math.max(0,Math.min(y+4,b[3])-Math.max(y-5,b[1])),0)+i*.5;if(!r||n<r.n)r={n,q}}return r.q};
    return{...G,serre,terrasses:ters.map(T=>({coins:T.coins,esc:T.esc?.coins,nom:T.no,au:au_(T)})),lucarnes:toit?(N.Lu||[]).filter(T=>T.batie).map(T=>({pts:T.contour,no:T.no,haut:K.length>0,au:surLeToit(T,T.a+T.l/2,T.r+(K.length?8:T.joue*.4))})):[],noms,parVue,pts:c,dedans:D.decaler(c,D.epais(r,e)),existants:c.flatMap((p,i)=>{if(!au[i])return[];const q=c[(i+1)%c.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*e,(p[0]-q[0])/l*e];return[[p,q,[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]]]}),lignes:T.flatMap(T=>T.lignes),cloisons:N.Z.filter(z=>z.ok).map(z=>({q:z.coins,nom:String(z.k+1),c:numero(z),colonnes:z.poutre?(z.colonnes||[]).map(c=>[z.x0+z.u[0]*c.s,z.y0+z.u[1]*c.s]):null})),ouvertures:[...N.baies,...N.portes].filter(b=>!b.hors).map(b=>({vitre:b.bas>0&&b.c==null,q:trouee(b,e,N),traits:b.c!=null?symbole(b,0,N):[]})),escaliers:[...N.venus.map(E=>({vide:true,...dessinEsc(E)})),...E.map(dessinEsc)]}},
   // Le même plan en bandes, sur une feuille de `w` par `h` points, quand ses numéros sont trop serrés sur une seule largeur : `L` dit où chacune commence et finit, en pouces. Deux voisines ont 4 pi en commun.
   // On prend le moins de feuilles où un numéro, de 13 points, ne couvre pas plus de 34 po du plan ; `par` : combien de bandes sur chacune.
   parBandes(g,w,h){if(!g.serre||g.z>=.3)return null;const V=[...g.pts,...g.terrasses.flatMap(t=>[...t.coins,...(t.esc||[])])],[x0,x1]=[0,1].map(j=>Math[j?'max':'min'](...V.map(p=>p[0]))),[y0,y1]=[0,1].map(j=>Math[j?'max':'min'](...V.map(p=>p[1]))),couche=x1-x0>=y1-y0,[long,large]=couche?[x1-x0,y1-y0]:[y1-y0,x1-x0],rec=24,jeu=couche?30:16;let m=null;
    for(const n of[2,3,4,5,6])for(const s of[3,2,1])if(s<=n){const t=long/n+rec*(n>2?2:1),z=couche?Math.min(w/t,((h-jeu*(s-1))/s-12)/large):Math.min((h-12)/t,(w-jeu*(s-1))/s/large),cout=(z<.38?100*(1-z):0)+Math.ceil(n/s)+n/10;if(!m||cout<m.cout)m={n,s,z,cout}}if(m.z<g.z*1.3)return null;
    const{n,s:par,z}=m,B=Array.from({length:n},(_,i)=>({de:Math.max(0,i*long/n-rec),a:Math.min(long,(i+1)*long/n+rec),coupes:[...(i?[i*long/n]:[]),...(i<n-1?[(i+1)*long/n]:[])]})),L=couche?B:B.reverse(),G=this.mettre(w,h,{fixe:{z,X:v=>(v-x0)*z,Y:v=>(y1-v)*z},vues:L.map(({de,a})=>[de&&de+rec,a<long?a-rec:a].map(v=>v*z)).map(([a,b])=>couche?[a,0,b,large*z]:[0,long*z-b,large*z,long*z-a])});
    return{couche,long,z,jeu,par,h:large*z,L:L.map((b,i)=>({...b,noms:G.parVue[i]})),g:G}},
   sections:usine()&&K.length?planSections(k):null,murs:toit&&!K.length?[]:N.tous.filter(M=>M.i!=null&&!M.existant&&!M.z?.poutre).flatMap(M=>{const p=elevation(M.i,k),z=M.z,m={titre:(z?'Mur intérieur ':'Mur ')+M.nom+de,beton:k===SS&&!z,revetu:k!==SS&&!z,cote:D.pieds(M.L)+(N.profils[M.i]?', '+Hauteurs.dire(N.profils[M.i],v=>D.pieds(Math.round(v*16)/16)):''),L:M.L,profil:!!N.profils[M.i],pieces:p,vue:vueDe(M),reperes:z?`${z.porteur?'Mur porteur':'Cloison'} en 2 × ${z.e===3.5?4:6}. Distance libre : ${z.dist.filter(o=>o.nom).map(o=>`${D.pieds(o.v)} jusqu’à ${o.nom}`).join(', ')}.`:'',bas:ditBas(M,N.bas?.[M.i]).trim(),ouvertures:ouverturesDe(M,N),coupe:coupe(p,M)},S=sectionsDe(M,k);return S?[...S.sections.map(s=>murDeSection(m,M,s,de)),...(S.pignon.length?[murDePignon(m,M,S,de)]:[])]:[Sections.pignon(p).size?{...m,reperes:[m.reperes,'Au-dessus de la sablière, '+ditTetes(Sections.pignon(p))].filter(Boolean).join(' ')}:m]}),
   implantation:K.length?{...implanter(r,epDe(k),N,bati.niv[dessous(k)]?.Z,bati.semelles.filter(s=>s.k===k||k===0&&!etat.bat.ss&&s.k===SS)),terrasses:terB().filter(T=>T.k===k).map(T=>[`${T.nom} ${T.no}`,`mur ${D.lettre(T.src.m)}, ${T.appuis} ${T.pilier?'pilier':'pieu'}${T.appuis>1?(T.pilier?'s':'x'):''} à placer depuis les coins de ce mur : voir sa fiche.`]),arrive:N.venu?NIVEAU[dessous(k)]:'',monte:E.length?NIVEAU[dessus(k)]:''}:null,
   montage:toit?montages(k):[],toitPlat:toit&&bati.plat&&k===bati.der?fichePlat():null,
   plancher:sorteDe(k)&&K.length?{...fichePlancher(k),titre:'Plancher'+de,sens:N.sens,doubles:jumelees(k),chevetres:N.chevetres,colonnes:k===0&&!!etat.bat.ss,dalle:k===0&&surPoutrelles()?{coeur:D.coeurHors(r.pts,surPoutrelles()),bord:D.horsDe(surPoutrelles(),r.pts,6),aire:nf(dalleHors())}:null,texte:`${nomPoutrelle(k)}, aux ${nf(etat.sol.ep,etat.sol.ep%1?1:0)} po. Portée permise retenue : ${etat.sol.portee} pi, à confirmer avec le fabricant.`}:null,
   escaliers:K.length?fichesEsc(E):[]}}),
  charges:partie().tout&&bati.charges.length?pageCharges():null,coupes:partie().tout&&!fautes.length?coupes():[],
  code:codeDe(partie()),
  pieces:parPiece(),notePieces:notePieces(),perte:A.perte,partie:parFormules()?'':partie().nom,parArticle:!parFormules()&&etat.liste==='article',commande:A.groupes,colonnes:A.colonnes,questions:A.questions.map(q=>`${q.code} : ${q.texte}`)}}
// Le mur que suit un côté d'un toit, par sa lettre ; rien quand ce côté longe un mur de l'étage.
const nomCote=(T,i)=>{const l=T.de[i]<1000?bati.niv[T.niveau].c.noms[T.de[i]]:null;return l==null?'':D.lettre(l)};
// Les chevrons posés, vus de dessus : leurs deux bouts et leur longueur.
function chevronsPoses(T){const r=[];for(let i=0;i<pieces;i++){const o=mem.p+i*mem.tp;if(U(o+164,1)[0]!==12)continue;const v=F(o+128,9),l=F(o+172,1)[0],c=[(v[0]+v[3])/2,(v[1]+v[4])/2],d=[v[6]*l/2,v[7]*l/2];if(D.dansPoly(T.pts,c))r.push({a:[c[0]-d[0],c[1]-d[1]],b:[c[0]+d[0],c[1]+d[1]],l,nom:U(o+168,1)[0]})}return r}
// Le plan des chevrons d'un toit d'un seul versant : les murs du bas et du haut, les longueurs, et ce que le Code en dit.
function planChevrons(T){
 const N=bati.niv[T.niveau],C=chevronsPoses(T),pleins=C.filter(c=>c.l>24),L=Math.max(...pleins.map(c=>c.l)),v=Normes.VILLES.get(etat.ville),{libre,S,m,mieux,c,e,trop}=jugerSeule(T),seul=T.sortes.includes(3),po=t=>[t,{}],cote=g=>liste([...new Set(T.sortes.flatMap((s,i)=>s===g?[nomCote(T,i)]:[]))].filter(Boolean).sort()),
  // Le dessus de la lambourde, au-dessus du plancher de ce niveau : ce qu'il faut libre contre le mur existant.
  lambourde=()=>{let z=-Infinity;const[a]=hautsDuToit(T);for(let i=0;i<pieces;i++){const o=mem.p+i*mem.tp;if(U(o+164,1)[0]!==15)continue;const v=F(o+128,6);if(Math.abs(((v[0]+v[3])/2-a.p[0])*a.n[0]+((v[1]+v[4])/2-a.p[1])*a.n[1])<6)z=Math.max(z,v[5])}for(let k=0;k<T.niveau;k++)z-=hautMur(k)+etat.sol.prof+.71875;return D.pieds(Math.round(z*16)/16)},
  h=g=>{const P=T.sortes.flatMap((s,i)=>s===g&&T.de[i]<1000&&N.sousToit[T.de[i]]?[N.saisis[T.de[i]]||N.sousToit[T.de[i]]]:[]).map(p=>Math.round(Math.max(p.g,p.d)*16)/16);return liste([...new Set(P)].sort((a,b)=>a-b).map(v=>D.pieds(v)))};
 return{titre:'Plan des chevrons du toit',sous:`${pleins.length} chevrons, pente ${T.pente}/12`,fermes:[],modeles:[],suites:[],chevrons:C,fleches:flechesDe(T),notes:[
  ['Section, portée et attaches des chevrons à faire confirmer avant de commander.',{g:true,c:'#b42318'}],
  po(!seul?`Un seul versant : il monte du mur ${cote(0)} vers ${hautsDuToit(T).some(a=>T.de[a.i]>=1000)?'le mur de l’étage':`le bâtiment existant, le long du mur ${cote(2)}`}. Dessus de la sablière du bas, pris du plancher : ${h(0)||D.pieds(Math.round(hautMur(T.niveau)*16)/16)}. Dessus de la lambourde, contre ce mur : ${lambourde()}.`:`Un seul versant : il monte du mur ${cote(0)} vers ${/ et /.test(cote(3))?'les murs':'le mur'} ${cote(3)}. Dessus de la sablière, pris du plancher : ${h(0)} en bas, ${h(3)} en haut ; les murs de rive sont en angle entre les deux.`),
  po(`Chevrons 2 × ${c} aux ${e} po, jusqu’à ${D.pieds(Math.ceil(L))} de long. Entaille de 3 1/2 po sur la sablière du bas${seul?', et sur toute la largeur de celle du haut.':' ; en haut, ils butent contre la lambourde. Sa section, ses ancrages et les étriers restent à confirmer.'}`),
  po(`Portée libre de ${D.pieds(Math.round(libre))}, à l’horizontale. ${m?`Le tableau 9.23.4.2.-${S>2?'G':'F'} en permet ${D.pieds(Math.floor(trop?mieux.m:m))} à un 2 × ${trop?mieux.c:c} d’épinette-pin-sapin no 1 ou 2 ${trop?'même aux 16':`aux ${e}`} po${trop?' : il faut un mur porteur entre les deux, monté jusqu’aux chevrons, ou des fermes d’un seul versant':''}.`:'La neige dépasse les tableaux du Code : à faire calculer.'}`),
  po(v?`Neige${v.nom?` à ${v.nom}`:''} : ${nf(S,1)} kPa sur le toit, avant les accumulations.`:'Municipalité à choisir : la portée est jugée pour 3 kPa de neige.')]}}
// Ce que le fabricant des fermes doit savoir du plafond en pente : ses deux pentes, sa hauteur libre, son étendue, et ce que deviennent les pignons.
function notesPlafond(){const R=bati.plafond,N=bati.niv[bati.der],bas=pignonsBas().map(D.lettre),hauts=N.c.noms.filter((_,i)=>N.pignons[i]===1&&N.saisis[i]&&!R.murs.includes(i)).map(D.lettre).sort(),les=(l,un,plus)=>`${l.length>1?plus:un} ${liste(l)}`;
 return[`${Plafond.titre(R)}, ${Plafond.etendue(R)}. Hauteur libre : ${Plafond.hauteurs(R)}, soit ${Plafond.long(R.milieu-R.plat)} de plus que les appuis. Mêmes appuis et même talon que les fermes à plafond plat. Pente permise, hauteur du talon, membrures et poussée sur les murs : à confirmer par le fabricant et son ingénieur.`,
  ...(bas.length?[`${les(bas,'Mur de pignon','Murs de pignon')} : ${bas.length>1?'ils s’arrêtent':'il s’arrête'} à la hauteur du niveau, sous une ferme de pignon à entrait de niveau. Sous la partie haute, ce joint fait une charnière : des poteaux d’un trait jusqu’au toit (« Suivre le toit »), ou un contreventement dessiné par l’ingénieur.`]:[]),
  ...(hauts.length?[`${les(hauts,'Mur de pignon','Murs de pignon')} : poteaux d’un trait jusqu’au toit, sans ferme de pignon.`]:[]),
  ...(R.cloisons?[`${R.cloisons>1?'Deux cloisons':'Une cloison'} d’aplomb de ${Plafond.aire(R)}${R.cloisons>1?' chacune':''}, contre la première ferme à plafond plat, ${R.cloisons>1?'ferment':'ferme'} la partie haute : ossature à confirmer.`]:[])]}
// Le plan de montage de chaque toit qu'un niveau porte.
function montages(k){return[...bati.toits.filter(T=>T.niveau===k&&enChevrons(T)&&unPlan(T)).map(planChevrons),...fermesPosees(k)]}
function fermesPosees(k){return bati.toits.filter(T=>T.niveau===k&&bati.dispo.some(f=>f.toit===T.i)).reverse().map(T=>{
 const F=bati.dispo.filter(f=>f.toit===T.i),Rg=F.some(f=>f.sorte===Fermes.GRENIER)?bati.grenier:null,L=bati.modeles.filter(m=>m.toit===T.i),A=Fermes.attaches(F),fm=F.filter(Fermes.maitresse),po=t=>[t,{}],v=Normes.VILLES.get(etat.ville),r=T.bords.length?fm.filter(f=>f.sorte===Fermes.CROUPE).map(f=>Math.min(...T.pts.map((p,i)=>{const q=T.pts[(i+1)%T.pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=[(q[0]-p[0])/l,(q[1]-p[1])/l],w=[f.b[0]-f.a[0],f.b[1]-f.a[1]],n=Math.hypot(...w);return Math.abs(u[0]*w[1]-u[1]*w[0])/n<.02&&T.sortes[i]===0?Math.abs((f.a[0]-p[0])*u[1]-(f.a[1]-p[1])*u[0])-(f.plis-1)*.75:1e9}))).filter(v=>v<1e8):[];
 // Les lucarnes que ce toit porte, et ce qu'elles pèsent : c'est au fabricant d'en tenir compte.
 const LU=fichesLuc().map(G=>({...G,ici:G.toutes.filter(L=>L.k===k&&T.de.includes(L.i))})).filter(G=>G.ici.length);
 return{lucarnes:LU.flatMap(G=>G.ici).map(L=>({pts:L.contour,no:L.no,au:surLeToit(L,L.a+L.l/2,L.r+L.joue*.4)})),titre:'Plan de montage des fermes'+(T.bas?', toit bas':''),sous:`${F.length} fermes, ${Pentes.phrase(T.pans)}${F.some(Fermes.enPente)?`, plafond ${Plafond.FORMES[bati.plafond.forme]} à ${Plafond.ditPente(bati.plafond.pente)}`:''}${Rg?', grenier aménagé':''}`,grenier:Rg&&Grenier.plancher(Rg),fermes:F,modeles:L,suites:Fermes.suites(F),fleches:flechesDe(T),notes:[
  ['Disposition proposée, à la manière d’un fabricant. Son ingénieur la confirme, avec les plis, les connecteurs, le contreventement et les charges.',{g:true,c:'#b42318'}],
  po(['F : ferme',F.some(f=>f.sorte===Fermes.PIGNON)?'G : pignon':'',fm.length?'FM : ferme maîtresse, en orange':'',F.some(f=>f.sorte===Fermes.EMPANNON)?'M : empannon':'',F.some(f=>f.sorte===Fermes.FAITIER)?'AR : empannon faîtier':'',F.some(f=>f.sorte===Fermes.NOUE)?'N : ferme de noue':'',F.some(Fermes.enPente)||Rg?`en bleu, celles ${[F.some(Fermes.enPente)&&'dont le plafond est en pente',Rg&&'du grenier, et son plancher en tirets'].filter(Boolean).join(' et celles ')}`:''].filter(Boolean).join(' ; ')+'. Entre parenthèses, le nombre de fermes pareilles qui se suivent, aux 24 po au plus.'),
  ...(F.some(Fermes.enPente)?notesPlafond().map(t=>po(Plafond.lier(t))):[]),...(Rg?[...Grenier.notes(Rg),...(lucsDuGrenier().length?[Grenier.LUCARNE.fermes]:[])].map(t=>po(Grenier.lier(t))):[]),...(T.profil?[po(Plafond.lier(Pentes.note(T.profil,murDe)))]:[]),
  ...(r.length?[po(`Ferme maîtresse de croupe : premier pli à ${liste([...new Set(r.map(v=>D.pieds(v)))])} de la face extérieure du mur d’about, à l’axe.`)]:[]),
  ...Fermes.marques(F,T.pts.map((p,i)=>({p,q:T.pts[(i+1)%T.pts.length],nom:nomCote(T,i)}))).filter(o=>o.murs.every(Boolean)).map(o=>po(`Axes des fermes sur ${o.murs.length>1?'les murs':'le mur'} ${liste(o.murs)}, depuis ${o.de?'la face extérieure du mur '+o.de:'le coin'} : ${o.texte}.`)),
  ...(A.empannon+A.ferme+A.faitier?[po(`Étriers : ${liste([A.empannon?`${A.empannon} pour les empannons`:'',A.faitier?`${A.faitier} pour les empannons faîtiers`:'',A.ferme?`${A.ferme} pour les fermes portées par une ferme maîtresse`:''].filter(Boolean))}. Les bouts de chaque ferme maîtresse sont des charges concentrées : poteaux composés dessous, jusqu’à la fondation.`)]:[]),
  ...(T.chevrons>1?[po('Une partie de ce toit reste en chevrons : voir la commande.')]:[]),
  ...(LU.length?[[`En brun, ${LU.flatMap(G=>G.ici).length>1?'les lucarnes bâties':'la lucarne bâtie'} par-dessus ce toit : ${LU.map(G=>`${liste(G.ici.map(L=>L.no))}, environ ${nf(G.poids)} lb${G.ici.length>1?' chacune':''}`).join(' ; ')}, en bois et en panneaux seulement. Ajoutez les bardeaux, le revêtement et les fenêtres, puis la neige qui s’amasse autour : le fabricant doit connaître ces charges avant de calculer les fermes.`,{g:true,c:'#b42318'}]]:[]),
  po(v?`${neigeA(v)}. À remettre au fabricant.`:'Charges de neige : à remettre au fabricant, selon la municipalité.')]}})}
// Une fiche par escalier ; ceux d'un même niveau qui sont pareils, pièce pour pièce, n'en font qu'une.
function fichesEsc(L){const G=new Map();for(const E of L){const c=JSON.stringify([E.h,E.n,E.giron,E.large,...E.volees.map(v=>[v.base,v.n]),E.palier&&[E.palier.x1-E.palier.x0,E.palier.y1-E.palier.y0].map(Math.round).sort(),E.trous.map(t=>[t.x1-t.x0,t.y1-t.y0].map(Math.round).sort())]);G.set(c,[...G.get(c)||[],E])}
 return[...G.values()].map(S=>{const E=S[0];return{titre:S.length>1?`Escaliers ${liste(S.map(E=>String(E.rang+1)))} du ${NIVEAU[E.k]} au ${NIVEAU[dessus(E.k)]}`:'E'+nomEsc(E),note:S.length>1?`${S.length} escaliers pareils : ce qui suit est pour un seul.`:'',E:{...E,plancher:etat.sol.prof+.72},faits:faitsEsc(E),defauts:S.flatMap(E=>S.length>1?E.defauts.map(t=>`Escalier ${E.rang+1} : ${t}`):E.defauts)}})}
// Le même dessin d'escalier que sur le plan, en pouces : rectangles, marches et flèche. `no` : son numéro, s'il n'est pas seul.
function dessinEsc(E){const P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t];return{corps:E.corps,trous:E.trous,n:E.n,no:noEsc(E).trim(),marches:E.volees.flatMap(v=>Array.from({length:v.n},(_,i)=>[P(v,i*E.giron,0),P(v,i*E.giron,E.large)])),fleches:E.volees.map(v=>[P(v,2,E.large/2),P(v,(v.n-1)*E.giron,E.large/2)])}}
// L'implantation d'un niveau : sa forme `r`, l'épaisseur `ep` de ses murs, puis ses murs intérieurs, ses ouvertures et ses escaliers. `Zbas` : les
// murs intérieurs du niveau d'où vient l'escalier qui arrive. `S` : ses semelles de colonne, aussi sûres que la place de leur poutre.
function implanter(r,ep,{Z,baies,portes,venus,departs,trous,existants},Zbas=[],S=[]){
 const c=D.contour(r),pts=c.noms.map((_,i)=>[c.pts[i*2],c.pts[i*2+1]]),fixes=(E,Z)=>E&&Object.fromEntries(['x','y'].map(a=>[a,E.src[a]&&Implantation.fixe(Z,E.dist.find(o=>o.axe===a&&o.s===E.src[a].s)?.nom)?E.src[a].s:0]));
 return{ep,defauts:venus.filter(E=>E.defauts.length).map(E=>E.rang),dessins:[...venus.map(E=>({vide:true,...dessinEsc(E)})),...departs.map(E=>({...dessinEsc(E),trous:[]}))],
  ...Implantation.relever({pts,noms:c.noms.map(D.lettre),estimes:c.noms.map(l=>r.etat[r.cote.indexOf(l)]==='est'),existants:c.noms.map(l=>!!existants[l]),cloisons:Z,baies:baies.map(b=>({...b,sorte:nomBaie(b)})),portes,trous:trous.map(t=>({...t,fixe:fixes(venus[t.de],Zbas)})),escaliers:departs.map(E=>({emprise:E.emprise,corps:E.corps,fixe:fixes(E,Z)})),
   semelles:S.map(s=>{const z=s.C.map(c=>c.origine===Charges.COLONNE&&chose_(c.de)).find(o=>o?.k===s.k)?.z;return{x:s.x,y:s.y,fixe:!z||Implantation.fixe(Z,String(z.k+1)),dit:s.c?`${s.c} × ${s.c} × ${s.ep} po`:''}})})}}
let telecharger=null;
// Dans Claude, la visionneuse enregistre les fichiers. Ouverte seule dans un navigateur, la page s'en charge elle-même.
const seule=(()=>{try{return window.top===window}catch{return false}})();
const TYPE={jpg:'image/jpeg',pdf:'application/pdf',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',json:'application/json',dxf:'application/dxf'},typeDe=nom=>TYPE[nom.split('.').pop()];
function enregistrer(nom,octets){const u=URL.createObjectURL(new Blob([octets],{type:typeDe(nom)})),a=document.createElement('a');a.href=u;a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
const boutonsPdf=()=>{const ok=!!telecharger||seule;$('c-pdf').hidden=$('c-decoupe').hidden=$('f-pdf').hidden=$('c-excel').hidden=$('c-dxf').hidden=$('n-pdf').hidden=!ok;$('c-sans').hidden=ok};boutonsPdf();
const propre=t=>t.replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/ +/g,' ').trim(),doigts_=matchMedia('(pointer:coarse)').matches;
// Un fichier prêt s'enregistre ; sur un téléphone ou une tablette, il peut aussi partir aussitôt par courriel ou par message.
let dernier=null;
const envoyable=()=>{try{if(!dernier||!seule||!doigts_)return null;const f=new File([dernier.octets],dernier.nom,{type:typeDe(dernier.nom)});return navigator.canShare?.({files:[f]})?f:null}catch{return null}};
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,installee=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
async function livrer(nom,octets,quoi){
 if(!telecharger&&!seule)return;dernier={nom,octets};$('f-envoyer').hidden=!envoyable();$('f-envoyer').textContent='Envoyer '+(/\.xlsx$/.test(nom)?'le classeur Excel':/\.dxf$/.test(nom)?'le plan en DXF':/\.jpg$/.test(nom)?'l’image':/^Commande/.test(nom)?'la commande':/^Plan de coupe/.test(nom)?'le plan de coupe':/^Étiquettes/.test(nom)?'les étiquettes':'les fiches');
 // Dans l'application installée d'un iPhone, un téléchargement mène à un aperçu sans retour : la feuille d'envoi sert alors à enregistrer.
 if(ios&&installee()){const f=envoyable();if(f)try{await navigator.share({files:[f]});dit(`${quoi} est prêt.`);return}catch(e){if(e?.name==='AbortError'){dit('Enregistrement annulé.');return}
   // Le toucher qui a tout lancé est trop loin : l'appareil en veut un autre.
   if(e?.name==='NotAllowedError'){annoncer(`${quoi} est prêt.`,'Enregistrer',()=>navigator.share({files:[f]}).catch(()=>{}));return}}}
 if(!telecharger){enregistrer(nom,octets);dit(`${quoi} est dans vos téléchargements.`);return}
 try{await telecharger.save({filename:nom,data:octets.buffer});dit(`${quoi} est prêt.`)}catch(e){dit({declined:'Enregistrement annulé.',rate_limited:'Une demande est déjà ouverte : réessayez dans un instant.',host_unavailable:'Cette application ne peut pas enregistrer de fichier : ouvrez la page dans un navigateur.'}[e?.code]||'Le fichier n’a pas pu être enregistré ici.')}
}
$('f-envoyer').onclick=()=>{const f=envoyable();if(f)navigator.share({files:[f],title:f.name.replace(/\.\w+$/,'')}).catch(e=>{if(e?.name!=='AbortError')dit('L’envoi a été refusé par l’appareil : le fichier reste dans vos téléchargements.')})};
const nomFichier=(quoi,d,ext)=>propre(({commande:'Commande',decoupe:'Plan de coupe',etiquettes:'Étiquettes des sections',conformite:'Conformité'}[quoi]||'Fiches de chantier')+' - '+[d.nom,quoi==='commande'?d.partie:partie().nom].filter(Boolean).join(' - '))+'.'+ext;
let enCours=false;
// Un très grand bâtiment demande un moment : la page le dit, laisse l'écran se peindre, puis s'y met.
const peindre=()=>new Promise(ok=>{const z=setTimeout(ok,300);requestAnimationFrame(()=>setTimeout(()=>{clearTimeout(z);ok()}))});
async function patienter(t){if(pieces>30000){dit(t);await peindre()}}
async function pdf(quoi){if(enCours)return;enCours=true;
 try{const mot_=quoi==='chantier'?'Les fiches se préparent…':'Le fichier se prépare…';await patienter(mot_);let images=null,decoupe=null;const{feuilles:suite,mot:manque}=quoi==='decoupe'?apresLeBois():{feuilles:[],mot:''};if(quoi==='decoupe'||quoi==='chantier')decoupe=planDeCoupe();
  if(quoi==='decoupe'&&!decoupe.sur&&!suite.length)return dit(manque+'Le plan de coupe ne donne pas les mêmes planches que la commande : il ne s’imprime pas. Servez-vous de la liste de coupe de chaque mur.');
  if(quoi==='decoupe'&&decoupe.sur&&!decoupe.planches&&!decoupe.longues.length&&!suite.length)return dit(manque+'Rien à couper dans cette partie.');
  if(quoi==='chantier'&&entreprise().images!=='0'&&equipe.length){dit('Les images 3D se préparent…');images=await photos();await patienter(mot_)}
  // Dans les fiches, ce qui arrive au plan de coupe se dit : absent s'il ne suit pas la commande, à part s'il est trop long.
  const d={...donnees(),images,decoupe,suite},n=quoi==='chantier'?Fiches.feuillesDeCoupe(d):0,mot=sansPlan(decoupe)+manque+(n&&!Fiches.avecCoupe(d)?`Le plan de coupe, de ${n} feuilles, s’imprime à part. `:'');
  const o=Fiches[quoi](d),rendre=()=>livrer(nomFichier(quoi,d,'pdf'),o,mot+'Le fichier PDF');if(quoi!=='chantier'||d.pages<=200)return rendre();
  // Des centaines de pages : on le dit avant de les donner, avec ce qui en fait moins. L'avis reste là jusqu'à la réponse, ou jusqu'à ce que le plan change.
  dit('');annoncer(`Ces fiches font ${nf(d.pages)} pages, une par mur. Pour en imprimer moins : ${partie().tout&&plusieurs()?'un seul niveau, à la ligne « Imprimer », ou ':''}la commande seule.`,'Les enregistrer',rendre);clearTimeout(annoncer.z)}finally{enCours=false}}
$('c-pdf').onclick=()=>pdf('commande');$('c-decoupe').onclick=()=>pdf('decoupe');$('f-pdf').onclick=()=>pdf('chantier');$('b-etiquettes').onclick=()=>pdf('etiquettes');$('n-pdf').onclick=()=>pdf('conformite');
// ── Images ── Une image à part, pour un document : la maison vue du dehors, à la taille voulue. Rend un canevas, ou rien si elle tarde trop.
function photographier({w,h,av,tour}){
 if(!equipe.length||!filtre||!bati)return Promise.resolve(null);
 return new Promise(ok=>{let vue=null,presse=false;
  const rendre=()=>{clearTimeout(z);if(envoi?.photo===prise)envoi=null;sale=true;if(!vue)return ok(null);const c=document.createElement('canvas');c.width=vue.width;c.height=vue.height;c.getContext('2d').putImageData(vue,0,0);ok(c)},
   prise=(im,complete)=>{vue=im;if(complete||presse)rendre()};
  // Un appareil lent se contente de la première image venue après cinq secondes ; sans rien au bout de vingt, le document s'en passe.
  let z=setTimeout(()=>{if(vue)return rendre();presse=true;z=setTimeout(rendre,15000)},5000);
  // En juillet, au milieu de l'après-midi : la même belle lumière pour tous les documents.
  lancer({apercu:false,w,h,av,niveau:0,lampe:0,j:191,heure:14.6,loupe:{k:1,x:0,y:0},pas:[0,0,0],gain:0,cad:0,tour,site:.2,max:4},{photo:prise,ech:4})})}
const jpeg=(c,q=.86)=>new Promise(r=>c.toBlob(async b=>r(b?{octets:new Uint8Array(await b.arrayBuffer()),w:c.width,h:c.height}:null),'image/jpeg',q));
// Les images de la couverture : la maison finie, puis sa charpente de face et de l'arrière.
async function photos(){const r=[];for(const o of[{w:1080,h:560,av:1.25,tour:etat.tour},{w:640,h:380,av:.8,tour:etat.tour},{w:640,h:380,av:.8,tour:etat.tour+Math.PI}]){const c=await photographier(o),im=c&&await jpeg(c);if(!im)return null;r.push(im)}return r}
// Ce que la 3D montre, avec le nom du plan au bas.
$('i-image').onclick=async()=>{const s=$(scene.hasAttribute('data-net')?'fin':'apercu');if(!s.width)return;const b=Math.max(26,Math.round(s.height*.045)),c=document.createElement('canvas'),g=c.getContext('2d');c.width=s.width;c.height=s.height+b;g.drawImage(s,0,0);g.fillStyle='#00204f';g.fillRect(0,s.height,c.width,b);g.fillStyle='#fff';g.textBaseline='middle';
 const ecrire=(t,x,a,f)=>{g.font=`${f} ${Math.round(b*.46)}px Inter,Arial,sans-serif`;g.textAlign=a;g.fillText(t,x,s.height+b/2,c.width*.47)};ecrire([etat.infos.client,nomPlan()].filter(Boolean).join(', '),b*.5,'left','600');ecrire('Gracieuseté de Constructo AI',c.width-b*.5,'right','400');
 const im=await jpeg(c,.92);if(im)livrer(propre(nomPlan()+' - 3D')+'.jpg',im.octets,'L’image')};
// Le classeur : la commande, la liste de coupe de chaque mur et les ouvertures, en nombres prêts à reprendre dans un autre tableur.
function classeur(plan,panneaux){
 const d=donnees(),f=parFormules(),T=(v,s)=>({v,s}),tetes=l=>l.map(v=>T(v,/^(Net|À commander|Quantité|Unités|Longueur, po|Largeur|Hauteur|Appui)/.test(v)?11:2)),E=d.entreprise,rond=(v,n=2)=>Math.round(v*10**n)/10**n;
 const haut=titre=>[[T(titre,1)],...[[E.nom,E.contact,E.rbq&&'RBQ '+E.rbq],[d.infos.client&&'Client : '+d.infos.client,d.infos.adresse,d.infos.no&&'Projet '+d.infos.no]].map(l=>l.filter(Boolean).join(', ')).filter(Boolean).map(t=>[T(t,10)]),[T(`${d.nom}, ${d.date}. ${d.resume}.`,10)],...d.alertes.map(t=>[T(t,7)])];
 const C=[...haut('Liste de coupe'),[]],O=[...haut('Ouvertures brutes'),[]];
 // Une feuille par façon de compter : la commande affichée d'abord, l'autre ensuite.
 const feuille=(titre,groupes,perte)=>{const unites=groupes.some(g=>g.lignes.some(l=>l.vendu)),A=[...haut(titre+(d.partie?', '+d.partie:'')),[T(perte,10)],[]],fige=A.push(tetes(f?['Groupe','Article','Règle','Quantité','Unité']:['Groupe','Article','Précision','Net','À commander','Unité',...(unites?['Unités','Contenu']:[])]));
  for(const g of groupes)for(const l of g.lignes)A.push(f?[g.titre,l.nom,T(l.note,l.t==null?7:6),l.t==null?T('à confirmer',7):T(rond(l.t),Number.isInteger(l.t)?8:9),l.u]:l.t==null?[g.titre,l.nom,T(l.note,7),'',T('à confirmer',7),'']:[g.titre,l.nom,T(l.note,l.doute?7:6),rond(l.n,l.d),T(rond(l.t,l.d),l.d?9:8),l.u||(/^Panneau|^Sous-plancher|^Plancher du palier/.test(l.nom)?'feuilles':'un.'),...(l.vendu?[T(l.vendu.n,8),l.vendu.contenu]:[])]);return{fige,lignes:A,largeurs:f?[26,46,46,12,10]:[24,44,44,12,14,10,...(unites?[10,24]:[])]}};
 const parA=d.parArticle,F1=feuille('Commande',d.commande,d.perte),B=f?[]:parA?commande():parArticle(),autre=f?null:feuille(parA?'Commande par partie':'Commande par article',B,d.perte.replace(/ Appliquée au total.*$/,'')+(parA?'':' Appliquée au total de chaque article.'+arrondis(B)));
 const fiC=C.push(tetes(['Niveau','Mur','Longueur du mur','Pièce','Quantité','Longueur','Longueur, po'])),fiO=O.push(tetes(['Niveau','Mur','Ouverture','Largeur, po','Hauteur, po','Appui, po','Du coin gauche']));
 for(const N of d.niveaux){for(const m of N.murs){const nom=m.titre.replace(/ du (rez|sous|\d).*$/,'');if(!m.beton)for(const c of m.coupe)C.push([N.titre||NIVEAU[0],nom,m.long||m.cote,c.nom,T(c.n,8),c.long,Math.round(c.l*16)/16]);
  for(const o of m.ouvertures)O.push([N.titre||NIVEAU[0],nom,nomBaie(o),o.l,o.tete-o.bas,o.bas,D.pieds(o.coin??o.a)])}
  // Le rang du haut de la sablière ne part pas avec les sections, mais il se coupe aussi.
  for(const h of N.sections?.haute||[])h.l.forEach((l,i)=>C.push([N.titre||NIVEAU[0],(h.interieur?'Mur intérieur ':'Mur ')+h.mur,'au chantier',`Sablière ${h.bois}, rang du haut`,T(1,8),h.dit[i],Math.round(l*16)/16]))}
 for(const t of d.terrasses)for(const c of t.coupe)C.push([t.niveau,t.titre,t.cote,c.nom,T(c.n,8),c.long,Math.round(c.l*16)/16]);
 for(const t of d.lucarnes){for(const c of t.coupe)C.push([t.niveaux,t.titre,t.cote,c.nom,T(c.n*t.toutes.length,8),c.long,Math.round(c.l*16)/16]);
  // Leur fenêtre se place depuis la joue gauche ; son appui se mesure du toit, pas du plancher.
  if(t.T.fl)for(const o of t.toutes)O.push([NIVEAU[o.k],'Lucarne '+o.no,'Fenêtre',o.fl,o.fh,'',D.pieds(Math.round(o.fg*16)/16)])}
 return Xlsx.classeur([{nom:parA?'Par article':'Commande',...F1},...(autre?[{nom:parA?'Par partie':'Par article',...autre}]:[]),...(C.length>fiC?[{nom:'Liste de coupe',largeurs:[18,18,18,30,11,16,14],fige:fiC,lignes:C}]:[]),...(plan?.sur&&(plan.planches||plan.longues.length)?[feuilleDecoupe(plan,haut,T)]:[]),...feuillePanneaux(panneaux,haut,T),...(O.length>fiO?[{nom:'Ouvertures',largeurs:[18,18,24,13,13,12,18],fige:fiO,lignes:O}]:[]),...(d.niveaux.some(N=>N.sections)?[feuilleSections(d,haut,T)]:[]),...(d.pieces.length?[feuillePieces(d,haut,T)]:[])],'Gracieuseté de Constructo AI, constructoai.ca')}
// Le plan de coupe : une ligne par façon de couper une planche, dans l'ordre du PDF. Les coupes et les pièces qu'elles donnent se répondent, d'un « + » à l'autre.
function feuilleDecoupe(C,haut,T){const A=[...haut('Plan de coupe'+(C.partie?', '+C.partie:'')),...(C.planches?Debit.phrases(C,false).map(t=>[T(t,10)]):[]),[]],fige=A.push([['Bois',2],['Partie',2],['Planches',11],['Longueur',2],['Coupes, de gauche à droite',2],['Pièces',2],['Chute, po',11]].map(c=>T(...c)));
 for(const g of C.groupes)for(const r of g.rangs)A.push([g.bois,g.titre,T(r.n,8),`${r.format/12} pi`,Debit.enMots(r,D),Debit.enNoms(r),Math.round(r.reste*16)/16]);
 for(const q of C.longues)A.push([q.bois,q.titre,T(q.n,8),T('à confirmer',7),q.l.map(l=>D.pieds(l)).join(' ; '),T(`Pièce${q.n>1?'s':''} de plus de 16 pi, hors de ce plan`,7)]);
 if(C.planches)A.push([T('Total',3),T('',3),T(C.planches,8)]);if(C.hors.length)A.push([],[T(Debit.absents(C),10)]);
 return{nom:'Plan de coupe',largeurs:[12,34,11,11,44,60,11],fige,lignes:A}}
// La feuille « Par pièce » : une ligne par pièce, un total par niveau, et comment c'est mesuré.
function feuilleSections(d,haut,T){const A=[...haut('Sections de murs'),[T('Poids approximatif, panneaux compris, sans portes ni fenêtres. Le rang du haut de la sablière se pose au chantier.',10)],...d.niveaux.filter(N=>N.sections?.pignon).map(N=>[T((N.titre?N.titre[0].toUpperCase()+N.titre.slice(1)+'. ':'')+N.sections.pignon.replace(/ : (chacun|il) a sa fiche/,''),10)]),[]],fige=A.push([['Niveau',2],['Section',2],['Longueur',2],['Hauteur',2],['Poids, lb',11],['Ouvertures',11],['Remarque',2]].map(c=>T(...c)));
 for(const N of d.niveaux)for(const s of N.sections?.liste||[])A.push([N.titre||NIVEAU[0],s.nom,s.long,s.haut,T(s.lb,8),T(s.n,8),s.trop.length?T('Dépasse le camion en '+liste(s.trop.map(c=>({long:'longueur',haut:'hauteur',panneaux:'hauteur, panneaux compris'})[c])),7):'']);
 return{nom:'Sections',largeurs:[18,12,18,18,12,12,34],fige,lignes:A}}
// La feuille « Panneaux » : chaque morceau et sa taille, puis les feuilles à débiter. Rien quand le plan ne suit pas la commande.
function feuillePanneaux(X,haut,T){
 const nom=partie().nom,G=[['Murs',X.murs,'Du bord gauche','du bas'],['Plancher',X.plancher,'Du bout gauche','du bord du bas'],['Toit plat',X.pontage,'Du bout gauche','du bord du bas'],['Toit',X.toit,'Du bout gauche','du bord du bas'],...(X.lucarnes||[]).map(g=>g.debout?['Lucarnes, murs',g,'Du bord gauche','du bas']:['Lucarnes, toit',g,'Du bout gauche','du bord du bas'])].filter(g=>g[1]);if(!X.sur||!G.length)return[];
 const po=v=>D.pouces(Math.round(v*16)/16),seize=v=>Math.round(v*16)/16,A=[...haut('Panneaux'+(nom?', '+nom:'')),[T('Feuilles de 4 × 8, vues de leur face du dehors. Marques et places : voir le plan de coupe en PDF. Trait de scie de 1/8 po.',10)],[]],tete=l=>A.push(l.map(c=>T(...c))),
  fige=tete([['Partie',2],['Marque',2],['Quantité',11],['Long, po',11],['Large, po',11],['À savoir',2],['Où',2]]);
 for(const[n,g,a,b]of G){const mur=g.mur||g.debout,e=g.R.filter(q=>q.P.length===1&&Panneaux.entiere(q.P[0].m)&&!q.P[0].m.no).length;if(e)A.push([n,'Feuille entière',T(e,8),96,48,'','']);
  for(const t of g.T)A.push([n,t.no,T(t.M.length,8),seize(t.m.long),seize(t.m.large),[...(t.m.biais?['en biais, coté dans le PDF']:[]),...t.m.vides.map(v=>`découpe de ${po(mur?v.dy:v.dx)} × ${po(mur?v.dx:v.dy)}, à ${po(mur?v.y:v.x)} ${a.toLowerCase()} et ${po(mur?v.x:v.y)} ${b}`)].join(' ; '),t.ou||''])}
 A.push([]);tete([['Partie',2],['Feuilles à débiter',2],['Quantité',11],['',2],['Chute, %',11],['Morceaux dans chacune',2],['',2]]);
 for(const[n,g]of G)Panneaux.motifs(g.R).forEach((k,i)=>A.push([n,'Façon '+(i+1),T(k.n,8),'',T(Math.round(Panneaux.bilan([k]).chute*100),8),[...k.P.reduce((m,o)=>m.set(o.m.no,(m.get(o.m.no)||0)+1),new Map())].map(([c,n])=>n>1?`${n} × ${c}`:c).join(', '),'']));
 return[{nom:'Panneaux',largeurs:[12,18,11,11,11,58,26],fige,lignes:A}]}
function feuillePieces(d,haut,T){const A=[...haut('Par pièce'),[T(d.notePieces,10)],[]],fige=A.push([['Niveau',2],['Pièce',2],['Mesures',2],['Plancher, pi²',11],['Plafond, pi²',11],['Murs, pi²',11],['Plinthes, pi',11],...(etat.bat.chauffe?[['Chauffée',2]]:[])].map(c=>T(...c))),n=(l,s)=>SURFACES.map(c=>T(Math.round(l[c]*10)/10,s));
 for(const g of d.pieces){for(const l of g.lignes)A.push([g.titre,l.nom,l.dit,...n(l,5),...(etat.bat.chauffe?[l.froid?'Non':'Oui']:[])]);A.push([T(g.titre,3),T('Total',3),T('',3),...n(g.total,9)])}return{nom:'Par pièce',largeurs:[18,26,44,13,13,13,13,...(etat.bat.chauffe?[11]:[])],fige,lignes:A}}
$('c-excel').onclick=async()=>{await patienter('Le classeur se prépare…');const d=donnees(),plan=planDeCoupe(),X=planDesPanneaux();livrer(nomFichier('commande',d,'xlsx'),classeur(plan,X),sansPlan(plan)+sansPanneaux(X)+'Le classeur Excel')};
// ── Plan en DXF ── Les niveaux côte à côte, du plus bas au plus haut, puis le toit et ses fermes. Une unité vaut un pouce ; un calque par niveau et par sujet.
const ENCRES={MURS:7,PORTEURS:1,CLOISONS:3,OUVERTURES:4,ESCALIER:6,POUTRES:30,POUTRELLES:5,APPUIS:30,COTES:2,EXISTANT:9,TITRES:7,DEBORDS:5,LIGNES:4,CONDUITS:4,MAITRESSES:30,FERMES:3,CHEVRONS:3,PARAPET:7,GRENIER:5,TERRASSE:32,LUCARNES:32,COUPE:3,BETON:9,FOND:8,HAUTEURS:2,PIECES:7};
function planDxf(){
 const E=[],K=ordre(),NOM={[SS]:'SS',0:'RDC',1:'2E',2:'3E'},tout=[...K.flatMap(k=>formes[k].pts),...bati.toits.flatMap(T=>T.bords),...terB().flatMap(T=>[...T.coins,...(T.esc?.coins||[])])],bord=(f,a)=>f(...tout.map(p=>p[a])),x0=bord(Math.min,0),y0=bord(Math.min,1),pas=bord(Math.max,0)-x0+168;let dx=0;
 const ligne=(c,l,o)=>E.push({c,l:l.map(p=>[p[0]-x0+dx,p[1]-y0]),...o}),texte=(c,t,p,h,a='g',r=0)=>E.push({c,t,p:[p[0]-x0+dx,p[1]-y0],h,a,r}),po=v=>D.pouces(v).replace(/ po$/,''),titre=(...l)=>l.forEach((t,i)=>texte('TITRES',t,[x0,y0-(i?60+i*13:52)],i?8:14)),
  // Un mot le long d'une droite de sens `u`, du côté `m` ; il se lit du bas ou de la droite du plan.
  mot=(c,t,p,u,m,h)=>{let r=Math.atan2(u[1],u[0])*180/Math.PI;if(r>90.01)r-=180;else if(r<=-89.99)r+=180;const w=r*Math.PI/180,d=-Math.sin(w)*m[0]+Math.cos(w)*m[1]>0?0:h;texte(c,t,[p[0]+m[0]*d,p[1]+m[1]*d],h,'c',r)},
  // Les deux faces d'un mur, interrompues par ses ouvertures, et les joues de chacune. `F` : pour chaque face, son recul, son début et sa fin.
  paroi=(c,o,u,F,trous)=>{const P=(s,t)=>[o[0]+u[0]*s-u[1]*t,o[1]+u[1]*s+u[0]*t];for(const[t,a,b]of F)for(const[p,q]of Dxf.percer(a,b,trous))ligne(c,[P(p,t),P(q,t)]);for(const s of trous.flat())ligne(c,[P(s,F[0][0]),P(s,F[1][0])]);return P},
  rect=(c,b,o)=>ligne(c,[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]],{ferme:1,...o});
 for(const k of K){const N=bati.niv[k],n=NOM[k]+'-',ep=epDe(k),C=D.antihoraire(N.r),In=D.decaler(C,D.epais(N.r,ep)),m=C.length;
  C.forEach((p,i)=>{const q=C[(i+1)%m],L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],s=v=>(v[0]-p[0])*u[0]+(v[1]-p[1])*u[1],l=N.c.noms[i],B=N.baies.filter(b=>b.i===i&&!b.hors),dehors=[u[1],-u[0]],ici_=(s,t)=>[p[0]+u[0]*s-u[1]*t,p[1]+u[1]*s+u[0]*t];
   // La cote d'un mur passe devant la terrasse qui en couvre le milieu.
   const devant=Math.max(0,...terB().filter(T=>T.k===k&&T.i===i&&T.a<L/2+40&&T.b>L/2-40).flatMap(T=>[...T.coins,...(T.esc?.coins||[])]).map(v=>(v[0]-p[0])*dehors[0]+(v[1]-p[1])*dehors[1]));
   mot(n+'COTES',`${D.lettre(l)} : ${N.r.etat[N.r.cote.indexOf(l)]==='est'?'≈ '.replace('≈','env.'):''}${D.pieds(L)}`,ici_(L/2,-22-devant),u,dehors,8);
   if(N.existants[l]){ligne(n+'EXISTANT',[p,q],{tirets:1});mot(n+'EXISTANT','Mur existant',ici_(L/2,-10),u,dehors,6);return}
   const P=paroi(n+'MURS',p,u,[[0,0,L],[ep,s(In[i]),s(In[(i+1)%m])]],B.map(b=>[b.a,b.a+b.l]));
   for(const b of B){const c=n+'OUVERTURES',t=b.bas>0?[0,ep/2,ep]:[ep/2];for(const v of t)ligne(c,[P(b.a,v),P(b.a+b.l,v)],b.t==='garage'?{tirets:1}:{});mot(c,`${nomBaie(b)} ${po(b.l)} x ${po(b.tete-b.bas)}`,P(b.a+b.l/2,ep+4),u,[-dehors[0],-dehors[1]],5)}});
  for(const z of N.Z){if(!z.ok)continue;const o=z.coins[0],s=v=>(v[0]-o[0])*z.u[0]+(v[1]-o[1])*z.u[1];
   if(z.poutre){ligne(n+'POUTRES',z.coins,{ferme:1,tirets:1});for(const{s}of z.colonnes||[]){const x=z.x0+z.u[0]*s,y=z.y0+z.u[1]*s;rect(n+'POUTRES',{x0:x-2,y0:y-2,x1:x+2,y1:y+2})}continue}
   const B=N.portes.filter(b=>b.c===z.k&&!b.hors),c=n+(z.porteur?'PORTEURS':'CLOISONS');paroi(c,o,z.u,[[0,0,s(z.coins[1])],[z.e,s(z.coins[3]),s(z.coins[2])]],B.map(b=>[b.a,b.a+b.l]));ligne(c,[z.coins[0],z.coins[3]]);ligne(c,[z.coins[1],z.coins[2]]);
   for(const b of B)for(const l of symbole(b,0,N))ligne(n+'OUVERTURES',l.p,l.d?{tirets:1}:{})}
  for(const b of N.trous){rect(n+'ESCALIER',b);ligne(n+'ESCALIER',[[b.x0,b.y0],[b.x1,b.y1]]);ligne(n+'ESCALIER',[[b.x0,b.y1],[b.x1,b.y0]])}
  for(const E of N.departs){const e=dessinEsc(E);for(const b of e.corps)rect(n+'ESCALIER',b);for(const l of[...e.marches,...e.fleches])ligne(n+'ESCALIER',l)}
  const V=(a,p)=>N.sens?[p,a]:[a,p];for(const[p,a,b]of N.poutrelles)ligne(n+'POUTRELLES',[V(a,p),V(b,p)]);for(const c of N.chevetres)rect(n+'POUTRELLES',c);if(sorteDe(k)){
   // Ce qui porte ce plancher, au niveau du dessous ; puis les ouvertures alignées pour les conduits, cotées d'une face extérieure à leur axe.
   const Q=etudeDe(k),vers=N.sens?[-1,0]:[0,1],au=N.sens?[0,1]:[1,0];for(const a of Q.appuis){ligne(n+'APPUIS',a.sorte==='prevoir'?[a.a,a.b]:Planchers.coins(a),{tirets:1,ferme:a.sorte!=='prevoir'});const l=Math.hypot(a.b[0]-a.a[0],a.b[1]-a.a[1]),u=[(a.b[0]-a.a[0])/l,(a.b[1]-a.a[1])/l],m=[-u[1],u[0]];mot(n+'APPUIS',Planchers.nommer(a),[a.a[0]+u[0]*l*.3+m[0]*5,a.a[1]+u[1]*l*.3+m[1]*5],u,m,5)}
   for(const b of Q.bandes)rect(n+'CONDUITS',{x0:b.cadre[0],y0:b.cadre[1],x1:b.cadre[2],y1:b.cadre[3]},{tirets:1});
   if(Q.bandes[0]){const b=Q.bandes[0];mot(n+'CONDUITS',`Conduits, ${etat.sol.conduit} po`,V(b.s,(b.q0+b.q1)/2),vers,au,5)}
   // Une cote passe à côté des mots écrits en travers des poutrelles : les ouvertures du mur d'où elle part, les appuis qu'elle franchit.
   const pris=[],au_=p=>N.sens?[p[1],p[0]]:p,long_=(p,q,s,d)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L];return Math.abs(u[N.sens?1:0])<.1?[[...au_([p[0]+u[0]*s(L),p[1]+u[1]*s(L)]),d]]:[]},
    mots=[...N.baies.filter(b=>C[b.i]&&!b.hors).flatMap(b=>long_(C[b.i],C[(b.i+1)%m],()=>b.a+b.l/2,34)),...Q.appuis.flatMap(a=>long_(a.a,a.b,l=>l*.3,24))];
   for(const c of Q.cotes){const L=c.places,d=L.length>>2,O=[...L.slice(d),...L],seule=q=>pris.every(p=>Math.abs(p-q)>14),lisible=q=>!mots.some(([s,v,d])=>Math.abs(v-q)<d&&s>Math.min(c.de,c.s)-9&&s<Math.max(c.de,c.s)+9),q=O.find(q=>seule(q)&&lisible(q))??O.find(seule)??L[d],t=[c.de,c.s].map(s=>V(s,q));pris.push(q);ligne(n+'CONDUITS',t);for(const[x,y]of t)ligne(n+'CONDUITS',[[x-3,y-3],[x+3,y+3]]);mot(n+'CONDUITS',`axe à ${D.pieds(Math.round(Math.abs(c.s-c.de)*16)/16)}`,V((c.de+c.s)/2,q+1.5),au,N.sens?[1,0]:vers,5)}}
  // Le nom et la superficie des pièces, à l'écart des portes, des escaliers et du nom des fenêtres.
  {const pt=p=>[p[0],-p[1]],pris=[...N.portes.filter(b=>!b.hors).flatMap(b=>symbole(b,0,N).map(l=>boiteDe(l.p.map(pt)))),...[...N.trous,...N.departs.flatMap(E=>[...E.corps,...E.trous])].map(b=>boiteR(b,pt)),
    ...N.baies.filter(b=>!b.hors).map(b=>{const[ux,uy,x,y]=axe(b.i,N),w=Pdf.largeur(`${nomBaie(b)} ${po(b.l)} x ${po(b.tete-b.bas)}`,7)/2,c=b.a+b.l/2;return boiteDe([[c-w,ep],[c+w,ep],[c+w,ep+11],[c-w,ep+11]].map(([s,t])=>pt([x+ux*s-uy*t,y+uy*s+ux*t])))})];
   for(const{x,lignes}of placerNoms(nommees(k),v=>v,v=>-v,10,(t,s)=>Pdf.largeur(t,s),pris,poutresEn(N,pt)))for(const l of lignes)texte(n+'PIECES',l.t,[x,-l.y],l.s*.716,'c')}
  // Les terrasses : contour, charpente, marches et, sur leur propre calque, les appuis sous le numéro de la fiche de chantier.
  for(const T of terB())if(T.k===k){const c=n+'TERRASSE',P=(s,d)=>[T.ox+T.ux*s+T.uy*d,T.oy+T.uy*s-T.ux*d],u=[T.ux,T.uy],o=[T.uy,-T.ux],r=T.pilier?5:1.5;ligne(c,T.coins,{ferme:1});if(T.esc)ligne(c,T.esc.coins,{ferme:1});
   for(const g of['LAMBOURDE','RIVE','SOLIVE','ENTRETOISE','NEZ'])for(const e of T.E[Terrasses[g]]||[])ligne(c,[P(e.s0,e.d0),P(e.s1,e.d1)]);for(const e of T.E[Terrasses.POUTRE]||[])ligne(c,[[e.s0,-1],[e.s1,-1],[e.s1,1],[e.s0,1]].map(([s,f])=>P(s,e.d0+f*.75*e.n)),{ferme:1,tirets:1});
   Terrasses.appuis(T).forEach((e,i)=>{ligne(c+'-APPUIS',Array.from({length:16},(_,j)=>P(e.s0+r*Math.cos(j*Math.PI/8),e.d0+r*Math.sin(j*Math.PI/8))),{ferme:1});mot(c+'-APPUIS',String(i+1),P(e.s0+r+4,e.d0+2),u,o,5)});mot(c,`${T.nom} ${T.no}, ${D.pieds(T.b-T.a)} x ${D.pieds(T.prof)}`,P((T.a+T.b)/2,T.prof/2),u,o,8)}
  const M=NIVEAU[k];titre(M[0].toUpperCase()+M.slice(1),`${nf(N.aire)} pi² hors tout. ${k===SS?`Murs de béton de ${etat.bat.ep} po, ${D.pieds(etat.bat.beton)} de haut.`:`Murs de ${ditH(k)}.`}${!k&&bati.garage?.maison?` Garage : sa dalle est ${D.pouces(etat.bat.dg)} plus bas que le plancher.`:''}`,...(etat.sol.conduit&&N.poutrelles.some(p=>p[3]!=null)?Planchers.phrase(etat.sol.conduit,etat.sol.prof).replace(' (« chase »)','').split(/ (?=À )/):[]),...(k===K[0]?[`${[etat.infos.client,nomPlan()].filter(Boolean).join(', ')}, ${Projets.ditJour(new Date(),{an:true})}`,`Une unité vaut un pouce. Cotes hors tout de la charpente${etat.bat.ss&&debord()?`, et du béton au sous-sol, qui la dépasse de ${D.pouces(debord())}`:''} ; ouvertures brutes, largeur x hauteur, en pouces.`,'Plan proposé, à vérifier sur place. Gracieuseté de Constructo AI']:[]));dx+=pas}
 // Le toit : le bord des débords, les murs qui le portent, ses lignes et chaque ferme sous son repère.
 if(bati.plat){const P=bati.plat,T=bati.toits.at(-1),V=(a,p)=>P.sens?[p,a]:[a,p];if(P.parapet)ligne('TOIT-PARAPET',D.decaler(T.pts,T.sortes.map(s=>s===2?0:epDe(T.niveau)+.4375)),{ferme:1});for(const[p,a,b]of P.poutrelles)ligne('TOIT-POUTRELLES',[V(a,p),V(b,p)]);
  for(const a of etudePlat().appuis){ligne('TOIT-APPUIS',a.sorte==='prevoir'?[a.a,a.b]:Planchers.coins(a),{tirets:1,ferme:a.sorte!=='prevoir'});const l=Math.hypot(a.b[0]-a.a[0],a.b[1]-a.a[1]),u=[(a.b[0]-a.a[0])/l,(a.b[1]-a.a[1])/l],m=[-u[1],u[0]];mot('TOIT-APPUIS',Planchers.nommer(a),[a.a[0]+u[0]*l*.3+m[0]*5,a.a[1]+u[1]*l*.3+m[1]*5],u,m,5)}}
 for(const T of bati.toits){if(!T.plat)ligne('TOIT-DEBORDS',T.bords,{ferme:1});ligne('TOIT-MURS',T.pts,{ferme:1,tirets:1});for(const[a,b,c,d]of T.lignes)ligne('TOIT-LIGNES',[[a,b],[c,d]],{tirets:1})}
 // Les lucarnes : leur contour, où sont leurs noues ou le haut de leur versant, leur face et leurs joues, leur faîte, puis leur numéro.
 for(const T of lucB()){const c='TOIT-LUCARNES',n=[-T.u[1],T.u[0]];ligne(c,T.contour,{ferme:1});ligne(c,[T.jg,T.g,T.d,T.jd]);if(!T.seul)ligne(c,[T.devant,T.bout],{tirets:1});
  mot(c,`Lucarne ${T.no}, ${D.pieds(T.l)}`,surLeToit(T,T.a+T.l/2,T.r+6),T.u,n,5)}
 for(const f of bati.dispo){const c=Fermes.maitresse(f)?'TOIT-MAITRESSES':'TOIT-FERMES',L=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1])||1,u=[(f.b[0]-f.a[0])/L,(f.b[1]-f.a[1])/L];ligne(c,[f.a,f.b]);mot(c,f.repere,[f.a[0]+u[0]*L*.35,f.a[1]+u[1]*L*.35],u,[-u[1],u[0]],4)}
 if(bati.grenier.fait)ligne('TOIT-GRENIER',Grenier.plancher(bati.grenier),{ferme:1,tirets:1});
 const P=[...new Set(penches().flatMap(T=>Pentes.pentes(T.pans)))];titre('Toit',...(bati.plat?[insecable(ToitPlat.resumer(etat.plat)),insecable(ToitPlat.NOTE_PENTE)]:[]),...(P.length?[`Pente ${P.map(Pentes.ditPente).join(' et ')}${bati.plat?' au toit bas':''}. ${insecable(dit_corniche())}`]:[]),...(bati.plafond.forme?[insecable(`${Plafond.titre(bati.plafond)}, ${Plafond.etendue(bati.plafond)} : ${Plafond.hauteurs(bati.plafond)}.`)]:[]),...(bati.grenier.fait?[insecable(`${Grenier.titre(bati.grenier)}, ${Grenier.etendue(bati.grenier)} : ${Grenier.hauteurs(bati.grenier)}.`)]:[]),...(bati.dispo.length?['Disposition des fermes proposée : le fabricant et son ingénieur la confirment.']:[]));
 // La coupe, debout à côté des plans, avec ses hauteurs.
 for(const C of coupes()){dx+=pas;const t=[...C.coupe,...C.semelles].flatMap(q=>q.pts),s0=Math.min(...t.map(q=>q[0])),s1=Math.max(...t.map(q=>q[0])),z0=Math.min(...t.map(q=>q[1])),V=([s,z])=>[s-s0+x0,z-z0+y0];
  for(const q of C.dela)ligne('COUPE-FOND',q.pts.map(V),{ferme:1});for(const q of[...C.semelles.filter(q=>!q.fond),...C.coupe])ligne(q.g===0||q.g===22?'COUPE-BETON':'COUPE',q.pts.map(V),{ferme:1});
  ligne('COUPE-HAUTEURS',[[s0-48,C.sol],[s1+150,C.sol]].map(V));C.hauteurs.forEach((h,i)=>{ligne('COUPE-HAUTEURS',[[s1+12,h.z],[s1+66,h.z]].map(V));texte('COUPE-HAUTEURS',h.nom,V([s1+72,h.z-3]),6);const b=C.hauteurs[i-1];if(b&&h.z-b.z>14)texte('COUPE-HAUTEURS',D.pieds(Math.round((h.z-b.z)*16)/16),V([s1+72,(h.z+b.z)/2-3]),6)});
  for(const{b,f,z,sens}of C.debords){for(const s of[b,f])ligne('COUPE-HAUTEURS',[[s,z+1],[s,z+9]].map(V));texte('COUPE-HAUTEURS',`Recul ${C.recul}`,V([b-sens*34,z+8]),5,'c')}
  titre(C.titre,C.note,`Du sol au ${C.haut} : ${D.pieds(Math.round((C.hauteurs.at(-1).z-C.sol)*16)/16)}.`)}
 return Dxf.ecrire(E,ENCRES)}
$('c-dxf').onclick=()=>livrer(propre('Plan - '+nomPlan())+'.dxf',planDxf(),'Le plan en DXF');

// ── En-tête des documents : l'entreprise reste sur l'appareil, le client et l'adresse suivent le plan ──
const entreprise=()=>{let e=null;try{e=JSON.parse(localStorage.getItem('charpente-entreprise'))}catch{}return Object.fromEntries(['nom','contact','rbq','images'].map(c=>[c,String(e?.[c]??'').slice(0,60)]))};
function entete_(){const e=entreprise(),i=etat.infos;for(const c of['nom','contact','rbq'])$('i-'+c).value=e[c];for(const c of['client','adresse','no'])$('i-'+c).value=i[c];$('i-images').checked=e.images!=='0';$('i-resume').textContent=[e.nom,i.client].filter(Boolean).join(', ')||'à remplir, au besoin'}
for(const c of['nom','contact','rbq'])$('i-'+c).oninput=e=>{try{localStorage.setItem('charpente-entreprise',JSON.stringify({...entreprise(),[c]:e.target.value.trim()}))}catch{}resumeEntete()};
$('i-images').onchange=e=>{try{localStorage.setItem('charpente-entreprise',JSON.stringify({...entreprise(),images:e.target.checked?'1':'0'}))}catch{}};
for(const c of['client','adresse','no'])$('i-'+c).oninput=e=>{etat.infos={...etat.infos,[c]:e.target.value.trim()};resumeEntete();memoriser()};
const resumeEntete=()=>{$('i-resume').textContent=[entreprise().nom,etat.infos.client].filter(Boolean).join(', ')||'à remplir, au besoin'};
for(const g of document.querySelectorAll('[data-perte]'))g.onclick=e=>{const b=e.target.closest('button');if(!b)return;etat.perte={...etat.perte,[g.dataset.perte]:+b.dataset.x};montrer();if(etat.forme)quantites();memoriser()};

// ── Réglages de construction ──
const choix=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;if(choisie||cible)fermerClavier();const avant=OTE.has(id)&&auToit();f(+b.dataset.x);montrer();calculer();memoriser();misDeCote(avant)};
for(const[g,c]of[['s-t','t'],['s-prof','prof'],['s-ep','ep'],['s-conduit','conduit']])choix(g,v=>{etat.sol={...etat.sol,[c]:v};if(c==='t'&&etat.forme)etat.vue=sorteDe(etat.niv)?'poutrelles':'contour'});
choix('s-sens',v=>poser(etat.niv,{sens:v}));choix('E',v=>etat.E=v);$('H').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(+b.dataset.x){if(choisie||cible)fermerClavier();poser(etat.niv,{H:+b.dataset.x});montrer();calculer();memoriser()}else clavier({H:1})};$('b-H').onclick=()=>clavier({H:1});$('b-dg').onclick=()=>clavier({dg:1});
// Un étage neuf arrive avec son escalier, placé là où il ne gêne rien ; il se déplace ensuite du doigt.
function monterEsc(){if(!etat.forme||!x||fautes.length)return;for(const k of ordre())if(dessus(k)!=null&&!etat.niveaux[k].esc&&!etat.niveaux[k].sansEsc){calculer();poser(k,{esc:proposerEsc(k)});
 // Quand les autres étages ont plusieurs cages, elles continuent toutes ; au sous-sol, une seule.
 for(let i=1;k!==SS&&i<Math.max(...ordre().filter(j=>j!==SS).map(j=>escsDe(j).length));i++){calculer();poserEsc(k,i,proposerEsc(k,i))}}}
// La vue reste où elle est : un avis dit ce qui s'est ajouté et y mène.
const voirEsc=k=>()=>{fermerClavier();if(!ordre().includes(k)||dessus(k)==null)return;onglet('plan');etat.niv=k;etat.mur=premier();etat.vue='escalier';montrer();cotes();fiche();escalier_();dessiner();statut();scrollTo({top:0,behavior:'smooth'});memoriser()};
choix('b-n',v=>{const a=etat.bat.n;pignonsUsage();suivreLeToit(a-1,v-1);etat.bat={...etat.bat,n:v};if(etat.niv<3&&etat.niv>=v)etat.niv=v-1;monterEsc();if(etat.forme&&v>a)annoncer(`${v-a>1?'Deux étages ajoutés, avec leurs escaliers':`${NIVEAU[v-1][0].toUpperCase()+NIVEAU[v-1].slice(1)} ajouté, avec son escalier`}. Un étage plus petit, ou qui dépasse ? Affichez-le, puis touchez le mur à déplacer.`,'Voir',voirEsc(v-2))});
choix('b-ss',v=>{const a=etat.bat.ss;etat.bat={...etat.bat,ss:v};if(!v&&etat.niv===SS)etat.niv=0;monterEsc();if(etat.forme&&v&&!a)annoncer('Sous-sol ajouté, avec son escalier et des fenêtres proposées.','Voir',voirEsc(SS))});
// Le toit plat : chaque réponse reste dans le plan ; le reste est ce que la page propose.
for(const[g,c]of[['b-tt','t'],['b-tep','ep'],['b-tsens','sens']])choix(g,v=>etat.plat={...etat.plat,[c]:v});for(const[g,c]of[['b-parapet','h'],['b-tprof','prof']])$(g).onclick=()=>clavier({plat:c});
// Le plafond en pente garde son étendue d'une forme à l'autre, et sa pente si on l'a saisie.
// Une pente choisie pour un plateau peut être trop raide pour les deux autres formes : la page revient alors à la moitié du toit, et le dit.
choix('b-plafond',v=>{const q=etat.plafond&&{...etat.plafond},p=q?.p;if(v&&v!==Plafond.PLATEAU&&p>etat.S-.5){delete q.p;annoncer(`La pente du plafond passe de ${Plafond.ditPente(p)} à ${Plafond.ditPente(Plafond.pente(q,etat.S))} : sous cette forme, elle reste plus faible que celle du toit.`)}etat.plafond=v?{...q,f:v}:null});
// Deux pentes : la seconde part des deux tiers de la première. Une mansarde : 20/12 en bas, et un bris à la mesure de la portée. Chaque forme revient telle
// qu'on l'avait laissée, tant que le plan est ouvert.
choix('b-pentes',v=>{const q=etat.pentes;if(q)laissees[q.f]=q;const a=laissees[v];etat.pentes=!v?null:v===Pentes.MANSARDE?a||Pentes.mansarde(largePignon()):a&&a.p!==etat.S?a:{f:v,p:Pentes.offerte(etat.S)}});
$('b-bris').onclick=()=>clavier({bris:1});
$('b-corniche').onclick=()=>{if(choisie||cible)fermerClavier();const C=corniche_();if(!C?.large)return;etat.corniche={...etat.corniche,egout:C.large};montrer();calculer();memoriser();annoncer(`Corniche aux égouts ramenée à ${C.large} po.`,'Annuler',()=>revenir(passe,futur))};
choix('b-etendue',v=>{const{de,a,...q}=etat.plafond;etat.plafond=v?{...q,...(sansGarage()||{de:0,a:Math.max(Plafond.BORNES.a[0],Math.round(longAile()/48)*24)})}:q});
for(const[g,c]of[['b-pde','de'],['b-pa','a'],['b-cote','cote'],['b-montee','montee']])$(g).onclick=()=>clavier({plafond:c});
// Les pignons sous la partie haute montent d'un trait jusqu'au toit, comme « Suivre le toit » le fait pour un mur.
$('b-charniere').onclick=()=>{if(choisie||cible)fermerClavier();const k=bati.der,L=pignonsBas();if(!L.length)return;const h=Array.from({length:resolu.L.length},(_,i)=>L.includes(i)?{t:1}:etat.niveaux[k].hauts?.[i]??null);poser(k,{hauts:h});montrer();calculer();memoriser();annoncer(`${L.length>1?'Les murs':'Le mur'} ${liste(L.map(D.lettre))} ${L.length>1?'montent':'monte'} d’un trait jusqu’au toit : plus de charnière sous le plafond.`)};
// Un autre toit, ou un plafond en pente, peut mettre de côté ce que le toit portait : son grenier, son plafond en pente, ses deux pentes ou sa mansarde, ses lucarnes.
// Un seul message nomme tout ce qui sort, à la suite de ce qui vient d'être annoncé, et « Annuler » le rend. `auToit()` : ce qui est bâti avant le geste.
// `OTE` : les choix qui le peuvent, en plus des versants du toit et du pignon d'un mur. Un réglage du grenier lui-même a déjà sa note, juste dessous.
const OTE=new Set(['b-n','b-pentes','b-plafond']),auToit=()=>bati&&{grenier:bati.grenier.fait,plafond:bati.plafond.forme,pentes:bati.pentes?.forme,lucs:lucB().map(T=>T.no)};
function misDeCote(avant){
 if(!avant||!bati)return;const f=bati.pentes?.forme,P=bati.lucs.filter(T=>!T.batie&&avant.lucs.includes(T.no)).map(T=>T.no),
  L=[...(avant.grenier&&etat.grenier&&!bati.grenier.fait?['le grenier']:[]),...(avant.plafond&&etat.plafond&&!bati.plafond.forme?['le plafond en pente']:[]),
   ...(avant.pentes&&etat.pentes&&!f?[avant.pentes===Pentes.MANSARDE?'la mansarde':'les deux pentes']:[]),...(P.length?[`${P.length>1?'les lucarnes':'la lucarne'} ${liste(P)}`]:[])];
 if(!L.length)return;const n=L.length>1||/^les/.test(L[0]),
  ou=bati.plat?'Sous un toit plat':f?Pentes.estMansarde(bati.pentes)?'Sous une mansarde':'Sous deux pentes':versants()===1?'Sous un seul versant':avant.grenier&&etat.grenier&&bati.grenier.raison===11?'Au-dessus d’un plafond en pente':'Sous ce toit',
  deja=annoncer.frais&&!$('avis').hidden?$('avis').firstElementChild.textContent+' ':'';
 annoncer(`${deja}${ou}, ${liste(L)} ${n?'sortent':'sort'} du plan et de la commande. ${n?'Leurs':'Ses'} mesures sont gardées.`,'Annuler',()=>revenir(passe,futur))}
// La pièce dans le toit garde ses mesures quand on la retire puis la remet, dans la même visite.
let grenier_=null;
choix('b-grenier',v=>{if(!v)grenier_=etat.grenier||grenier_;etat.grenier=v?etat.grenier||grenier_||{}:null});choix('b-entrait',v=>{const{e,...q}=etat.grenier;etat.grenier=v?{...q,e:v}:q});
choix('b-gpartie',v=>{const{de,a,...q}=etat.grenier;etat.grenier=v?{...q,de:0,a:Math.max(Grenier.BORNES.a[0],Math.round(longAile()/48)*24)}:q});
for(const[g,c]of[['b-glarge','large'],['b-ghaut','haut'],['b-gde','de'],['b-ga','a']])$(g).onclick=()=>clavier({grenier:c});
for(const k of[0,1]){choix('b-gf'+k,v=>{const q=etat.grenier,f=[...q.f||[null,null]];f[k]=v?f[k]||null:0;const{f:_,...r}=q;etat.grenier=f.some(t=>t!=null)?{...r,f}:r});[...$('m-gf'+k).children].forEach((b,i)=>b.onclick=()=>clavier({grenier:'f',bout:k,i}))}
$('b-gpente').onclick=()=>{if(choisie||cible)fermerClavier();const de=etat.S,a=Grenier.voulue(bati.grenier);etat.S=a;montrer();calculer();memoriser();annoncer(`Pente du toit : de ${de}/12 à ${a}/12.`,'Annuler',()=>revenir(passe,futur))};
choix('r-croupe',v=>etat.croupe=v);choix('r-recul',v=>etat.croupe=v);$('ville').append(...[...Normes.VILLES.keys()].filter(n=>n!==Normes.AUTRE).map(n=>new Option(n,n)));$('ville').onchange=e=>{etat.ville=e.target.value;calculer();memoriser();if(etat.ville===Normes.AUTRE&&!etat.neige)$('n-ville').focus()};
for(const[i,c]of[['n-ville','nom'],['n-ss','Ss'],['n-sr','Sr']])$(i).onchange=e=>{etat.neige={nom:'',Ss:null,Sr:null,...etat.neige,[c]:c==='nom'?e.target.value.trim():lireNeige(c,e.target.value)};e.target.blur();calculer();memoriser()};
choix('b-chauffe',v=>etat.bat={...etat.bat,chauffe:v});choix('b-garage',v=>{for(const{k,p}of garages())inscrire(k,p,{froid:v?0:1})});choix('b-murs',v=>etat.bat={...etat.bat,murs:v});choix('b-lin',v=>etat.bat={...etat.bat,lin:v});choix('b-usine',v=>etat.bat={...etat.bat,usine:v});choix('b-beton',v=>etat.bat={...etat.bat,beton:v});choix('b-ep',v=>etat.bat={...etat.bat,ep:v});$('b-debord').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(+b.dataset.x<0)return clavier({debord:1});if(choisie||cible)fermerClavier();etat.bat={...etat.bat,recul:+b.dataset.x};montrer();calculer();memoriser()};$('b-debord-po').onclick=()=>clavier({debord:1});choix('b-face',v=>etat.bat={...etat.bat,cotes:v});choix('b-et',v=>etat.bat={...etat.bat,et:v});

// ── Fiche de l'escalier ──
const faitsEsc=E=>{const l=t=>D.pieds(Math.round(t*16)/16);return[['Hauteur à franchir',l(E.h)],['Contremarches',`${E.n} de ${hautPouces(E.r)}`],['Marches',`${E.volees.reduce((s,v)=>s+v.n-1,0)}, giron de ${D.pouces(E.giron)}`],['Emprise',`${l(E.emprise.x1-E.emprise.x0)} × ${l(E.emprise.y1-E.emprise.y0)}`],[E.trous.length>1?'Trémie, en deux parties':'Trémie',E.trous.map(t=>`${l(t.x1-t.x0)} × ${l(t.y1-t.y0)}`).join(' et ')],...E.volees.map((v,i)=>[E.volees.length>1?`Limons, volée ${i+1}`:'Limons',`${E.limons} de ${l(v.limon)}`]),...(E.palier?[['Palier',`à ${l(E.zPalier)}, ${l(E.palier.x1-E.palier.x0+(E.volees[0].u[0]?.75:0))} × ${l(E.palier.y1-E.palier.y0+(E.volees[0].u[1]?.75:0))}`]]:[])]};
function escalier_(){
 const k=etat.niv,E=escIci(),L=bati?.niv[k]?.departs||[],vu=!!etat.forme&&mode()==='escalier';$('b-escalier').hidden=!vu;if(!vu)return;
 $('x-titre').textContent=`Escalier${E?noEsc(E):''}, du ${NIVEAU[k]} au ${NIVEAU[dessus(k)]}`;$('x-reglages').hidden=!E;$('x-ajouter').hidden=!!E;
 // Plusieurs escaliers : on choisit par son numéro celui qu'on règle. Un point rouge marque celui qui reste à corriger.
 $('l-lequel').hidden=L.length<2;$('x-lequel').innerHTML=L.length<2?'':L.map(o=>`<button data-x="${o.rang}" aria-pressed="${o===E}"${o.defauts.length?' class="faux"':''} aria-label="Escalier ${o.rang+1}${o.defauts.length?', à corriger':''}">${o.rang+1}</button>`).join('');$('x-plus').disabled=L.length>=MAX_ESC;if(!E){$('x-alerte').textContent='';return}
 const e=E.src,presse=(g,v)=>{for(const b of $(g).children)b.setAttribute('aria-pressed',+b.dataset.x===v)};
 $('x-alerte').textContent=E.defauts.join(' ');presse('x-forme',e.forme);presse('x-gauche',e.gauche?1:0);presse('x-sens',e.sens);presse('x-large',e.large);presse('x-giron',e.giron);$('l-gauche').hidden=$('l-avant').hidden=!e.forme;
 $('x-n').textContent=`${E.n} de ${hautPouces(E.r)}`;$('x-n-').disabled=E.n<=E.mini;$('x-n+').disabled=E.n>=E.mini+4;
 $('x-avant').textContent=`après ${E.volees[0].n}`;$('x-avant-').disabled=E.volees[0].n<=2;$('x-avant+').disabled=E.volees[0].n>=E.n-2;
 $('x-faits').innerHTML=faitsEsc(E).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
// Un changement de forme garde l'escalier là où il est : son centre, et les murs auxquels il est collé.
const changerEsc=o=>{const E=escIci();poserEsc(etat.niv,E.rang,{...E.src,p:partDe(E.c),...o,auto:0});calculer();memoriser()},choisirEsc=i=>{if(cible?.esc)fermerClavier();etat.ec=i;escalier_();dessiner();statut()},choixEsc=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&bati?.ici.esc)changerEsc(f(+b.dataset.x))};
choixEsc('x-forme',v=>({forme:v,avant:0}));choixEsc('x-gauche',v=>({gauche:v}));choixEsc('x-sens',v=>({sens:v}));choixEsc('x-large',v=>({large:v}));choixEsc('x-giron',v=>({giron:v}));
for(const s of[-1,1]){const c=s<0?'-':'+';$('x-n'+c).onclick=()=>{const E=escIci();changerEsc({n:E.n+s})};$('x-avant'+c).onclick=()=>{const E=escIci();changerEsc({avant:E.volees[0].n+s})}}
$('x-ajouter').onclick=()=>{poser(etat.niv,{esc:proposerEsc(etat.niv),sansEsc:0});etat.ec=0;calculer();memoriser()};
$('x-lequel').onclick=e=>{const b=e.target.closest('button');if(b)choisirEsc(+b.dataset.x)};
// Un escalier de plus. Ajouté au rez-de-chaussée, il se répète aux étages, au même endroit : la cage continue, et chacun se règle ensuite à part.
$('x-plus').onclick=()=>{const k=etat.niv,n=escsDe(k).length;if(!n||n>=MAX_ESC||fautes.length)return;if(cible?.esc)fermerClavier();const e=proposerEsc(k,n),H=k===0?ordre().filter(j=>j!==0&&j!==SS&&dessus(j)!=null&&escsDe(j).length&&escsDe(j).length<MAX_ESC):[];
 poserEsc(k,n,e);for(const j of H)poserEsc(j,escsDe(j).length,{...e});etat.ec=n;calculer();memoriser();
 if(H.length)annoncer(`Escalier ${n+1} ajouté au ${NIVEAU[k]} et, au même endroit, au ${liste(H.map(j=>NIVEAU[j]))}. Chacun se règle ensuite à part.`)};
// On retire celui qu'on règle. S'il se répète aux autres étages, l'avis offre de retirer toute la cage.
$('x-retirer').onclick=()=>{const k=etat.niv,E=escIci(),L=escsDe(k).filter((_,i)=>i!==E.rang),H=ordre().filter(j=>j!==k&&bati.niv[j].departs.length>1).flatMap(j=>bati.niv[j].departs.filter(o=>Math.hypot(o.c[0]-E.c[0],o.c[1]-E.c[1])<24).slice(0,1)),no=noEsc(E);if(cible?.esc)fermerClavier();
 poserEscs(k,L,{sansEsc:L.length?0:1});etat.ec=Math.max(0,Math.min(E.rang,L.length-1));calculer();memoriser();
 if(no&&H.length)annoncer(`Escalier${no} retiré du ${NIVEAU[k]}. Sa cage continue au ${liste(H.map(o=>NIVEAU[o.k]))}.`,'Retirer partout',()=>{for(const o of H)poserEscs(o.k,escsDe(o.k).filter((_,i)=>i!==o.rang));calculer();memoriser()})};
// Les murs de la cage : un mur intérieur le long de chaque côté fermé de l'escalier, sauf là où un mur se trouve déjà.
$('x-cage').onclick=()=>{
 const E=escIci(),N=bati.ici,[a,b]=E.volees,l=E.large,P=(v,s,t)=>[v.o[0]+v.u[0]*s+v.e[0]*t,v.o[1]+v.u[1]*s+v.e[1]*t],fin=v=>(v.n-1)*E.giron+.75,bas=0,S=[];
 if(!b)S.push([P(a,bas,0),P(a,fin(a),0),-1],[P(a,bas,l),P(a,fin(a),l),1]);
 else{const L=E.palier,tour=a.u[0]*b.u[0]+a.u[1]*b.u[1]<-.5,f=fin(a),pr=f-.75+l,larg=tour?Math.abs((L.x1-L.x0)*a.e[0]+(L.y1-L.y0)*a.e[1]):l;S.push([P(a,bas,0),P(a,pr,0),-1]);S.push([P(a,pr,0),P(a,pr,tour?larg:l+fin(b)),'bout']);if(tour)S.push([P(a,pr,larg),P(a,pr-l-(b.n-1)*E.giron,larg),1]);else S.push([P(a,bas,l),P(a,f-.75,l),1],[P(b,0,0),P(b,fin(b),0),'retour'])}
 const faces=D.facesDe(N.r,N.Z,epDe(etat.niv)),[mx,my]=D.cadreDe(resolu),neufs=[],e=3.5;
 for(const[p,q]of S){const c=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?0:90,m=g?[1,0]:[0,1],dehors=[1,-1].find(s=>!E.corps.some(B=>{const t=[c[0]+m[0]*s*3,c[1]+m[1]*s*3];return t[0]>B.x0&&t[0]<B.x1&&t[1]>B.y0&&t[1]<B.y1}));if(!dehors)continue;
  const pos=[c[0]+m[0]*dehors*.05,c[1]+m[1]*dehors*.05];let libre=1e9;for(const F_ of faces){const w=g?[F_.p[0],F_.q[0]]:[F_.p[1],F_.q[1]],v=g?[F_.p[1],F_.q[1]]:[F_.p[0],F_.q[0]],o=g?pos[1]:pos[0];if(Math.abs(w[0]-w[1])>.01||Math.min(...v)>o||Math.max(...v)<o)continue;const d=(w[0]-(g?pos[0]:pos[1]))*dehors;if(d>-.3)libre=Math.min(libre,d)}
  if(libre<e+2)continue;const o=[m[0]*dehors*e/2,m[1]*dehors*e/2],A=[p[0]+o[0],p[1]+o[1]],B=[q[0]+o[0],q[1]+o[1]],[u,v]=(g?A[1]<B[1]:A[0]<B[0])?[A,B]:[B,A];neufs.push({f:[u[0]/mx,u[1]/my,v[0]/mx,v[1]/my],g,c:[0,0],e,p:0})}
 if(!neufs.length){$('x-alerte').textContent='Chaque côté de l’escalier longe déjà un mur.';return}
 if(!ajouterMurs(etat.niv,neufs))return;calculer();memoriser();
};

// ── Onglets ──
function onglet(o){if(etat.o===o&&!$(o==='plan'?'p-plan':'scene').hidden)return;etat.o=o;const m=o==='maison';$('p-plan').hidden=m;scene.hidden=!m;$('c-plan').hidden=m;$('c-maison').hidden=!m;
 for(const b of $('onglets').children)b.setAttribute('aria-pressed',b.dataset.o===o);if(m){fermerClavier();
  // Un niveau choisi sur le plan pendant ce temps : la visite y reprend.
  if(visite&&bati&&visite.cle===bati.cle&&niveauVisite()!==etat.niv)visite=null;sale=true}else{arreter();for(const p of equipe)p.postMessage({t:'stop'});dessiner()}statut();boutonsRetour();memoriser()}
$('onglets').onclick=e=>{const b=e.target.closest('button');if(b)onglet(b.dataset.o)};
let vues3d=0;$('voir').onclick=()=>{onglet('maison');scrollTo({top:0,behavior:'smooth'});if(!matchMedia('(prefers-reduced-motion:reduce)').matches)jouer()};

// ── Soleil ──
const points=['au nord','au nord-est','à l’est','au sud-est','au sud','au sud-ouest','à l’ouest','au nord-ouest'];
function eclairer(){if(!x)return;x.c_soleil(etat.j,etat.h,mem.t,5);ciel=[...F(mem.t,5)];direSoleil()}
// Le soir, une lampe de chantier éclaire la charpente ; la maison finie a les siennes.
function direSoleil(){const[h,a,l,c]=ciel,finie=etat.av>=125;$('moments').lastElementChild.textContent=finie?'Nuit, lampes allumées':'Nuit, sous la lampe';
 $('soleil').textContent=(h>0?`Soleil à ${nf(h)}° de hauteur, ${points[Math.round(a/45)%8]}. `:`Le soleil est couché : ${finie?'les lampes de la maison s’allument':'la lampe de chantier prend le relais'}. `)+`Lever à ${heureDe(l)}, coucher à ${heureDe(c)}. Le haut du plan est au nord, à la latitude du sud du Québec (45,3°).`}

// ── Atelier : répartition du calcul de l'image entre les cœurs ──
const N=borne((navigator.hardwareConcurrency||4)-1,1,6),ECH=128;
let equipe=[],filtre=null,fondu=0,id=0,attente=0,sale=false,repos=0,echelle=1,envoi=null,visible=false,net=0,compte={};
function demander(apercu){
 const b=scene.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(!bati||b.width<8)return;
 let z=apercu?echelle:dpr;z=Math.min(z,Math.sqrt((apercu?3.4e5:9e5)/(b.width*b.height)));
 const w=Math.max(8,Math.round(b.width*z)),h=Math.max(8,Math.round(b.height*z));
 // À l'intérieur, on se tient au niveau affiché. Dehors, la nuit, la lampe brille à un niveau hors sol. Au sous-sol, elle reste allumée le jour.
 if(etat.cad===1)placer();const dedans=etat.cad===1,niveau=niveauVu();
 const msg={apercu,w,h,av:etat.av/100,niveau,lampe:ciel[0]<3.5||dedans&&niveau===SS?niveau+1:0,ampoule:niveau===GR?monde().niv[GR].lampe:null,j:etat.j,heure:etat.h,loupe:dedans?{k:loupeVisite(),x:0,y:0}:loupes.vue,pas,gain:dedans?gain_:0,cad:etat.cad,tour:etat.tour,site:siteVu(),max:ECH};
 if(apercu)scene.removeAttribute('data-net');lancer(msg)}
// Confie une image aux ouvriers, avec la maison telle qu'elle est calculée. La précédente s'arrête.
function lancer(m,suite){
 const msg={t:'image',id:++id,cle:bati.cle,pieces,contour:bati.contour,pignons:bati.drapeaux,baies:bati.bt,sortes:bati.st,cloisons:bati.ct,escaliers:bati.et,options:bati.o,finition:etat.finition,...m};
 compte={};attente=m.apercu?equipe.length:0;envoi={apercu:m.apercu,id,donnees:m.apercu||!filtre?new ImageData(m.w,m.h):null,...suite};filtre?.postMessage?.({t:'oublier',id});
 for(const p of equipe)p.postMessage(msg)}
function recevoir(ev){
 const m=ev.data;if(m.t==='panne'){panne(m.m);return}
 // Le filtre manque, faute de mémoire par exemple : chaque ouvrier développe alors ses propres lignes.
 if(m.t==='sansfiltre'){filtre?.terminate?.();filtre=null;for(const p of equipe)p.postMessage({t:'relier',port:null});sale=true;console.warn(m.m);return}
 if(m.t==='image'&&envoi?.photo){if(m.id===envoi.id)envoi.photo(new ImageData(new Uint8ClampedArray(m.b),m.w,m.h),m.ech>=envoi.ech);return}
 if(m.t==='image'){if(!envoi||envoi.apercu||m.id!==envoi.id)return;fondre(new ImageData(new Uint8ClampedArray(m.b),m.w,m.h),m.ech===1);net=m.ech;scene.setAttribute('data-net','');dire3D(net/ECH);return}
 if(m.t!=='bande'||!envoi?.donnees||m.id!==envoi.id)return;
 const src=new Uint8ClampedArray(m.b),L=8*m.w*4,O=envoi.donnees.data;
 for(let g=0,s=0;s<src.length;g++){O.set(src.subarray(s,s+L),(g*equipe.length+m.k)*L);s+=L}
 compte[m.k]=m;const tous=Object.values(compte);if(tous.length<equipe.length)return;
 const c=envoi.apercu?$('apercu'):$('fin'),g=c.getContext('2d');
 if(c.width!==m.w||c.height!==m.h){c.width=m.w;c.height=m.h}g.putImageData(envoi.donnees,0,0);
 if(envoi.apercu){const ms=Math.max(...tous.map(b=>b.ms));if(ms>48&&echelle>.55)echelle*=.86;else if(ms<16&&echelle<1)echelle=Math.min(1,echelle*1.1);attente=0;repos=performance.now();dire3D()}
 else{net=Math.min(...tous.map(b=>b.ech));if(net>=3)scene.setAttribute('data-net','');dire3D(net/ECH)}
}
// Un palier remplace le précédent en fondu : l'image se précise sans sauter.
function fondre(im,premier){const c=$('fin'),g=c.getContext('2d'),t0=++fondu;if(premier||c.width!==im.width||c.height!==im.height){c.width=im.width;c.height=im.height;g.putImageData(im,0,0);return}
 const n=document.createElement('canvas');n.width=im.width;n.height=im.height;n.getContext('2d').putImageData(im,0,0);let u=0;const pas=()=>{if(t0!==fondu)return;g.globalAlpha=++u<14?.22:1;g.drawImage(n,0,0);g.globalAlpha=1;if(u<14)requestAnimationFrame(pas)};pas()}
// Sous la 3D : comment s'y déplacer, puis où en est l'image.
const gestes=()=>etat.cad===1?doigts_?'Glissez pour regarder, touchez le plancher pour marcher.':'Glissez pour regarder. Cliquez au sol, ou prenez les flèches, pour marcher.':main_?'Glissez pour vous déplacer.':doigts_?'Un doigt pour tourner, deux pour vous déplacer.':'Glissez pour tourner, clic droit pour vous déplacer, molette pour grossir.';
const dire3D=n=>{if(etat.o==='maison')$('stat').textContent=n>=.04&&n<1?`Image en cours, ${nf(n*100)} %`:gestes()};
let film=null;
function arreter(){if(film){film=null;$('lever').removeAttribute('data-jeu');$('lever').lastElementChild.textContent='Lever la charpente'}}
// Partie de la maison finie, la construction va jusqu'à la fin ; sinon, elle s'arrête à la charpente du toit.
function jouer(){const jusqu=etat.av>100?125:80;film={t0:performance.now(),tour:etat.tour,fixe:etat.cad===2};$('lever').setAttribute('data-jeu','');$('lever').lastElementChild.textContent='Arrêter';if(etat.cad===1){etat.cad=0;cadrer('vue');montrer();film={t0:performance.now(),tour:etat.tour,fixe:false};$('lever').setAttribute('data-jeu','');$('lever').lastElementChild.textContent='Arrêter'}film.tour=etat.tour;film.a=jusqu}
$('lever').onclick=()=>film?arreter():jouer();
function battre(t){
 requestAnimationFrame(battre);const dt=borne((t-temps)/1000,0,.12);temps=t;if(!visible||!equipe.length||etat.o!=='maison'||envoi?.photo)return;if(etat.cad===1&&visite)flaner(dt);
 if(film&&!attente){const u=borne((t-film.t0)/(film.a>100?13000:9000),0,1);etat.av=Math.round(film.a*10*u)/10;if(!film.fixe)etat.tour=film.tour-1.5*(1-u)*(1-u);montrer();statut();sale=true;if(u>=1){arreter();memoriser()}}
 if(sale&&!(envoi?.apercu&&attente)){sale=false;demander(true)}
 else if(!sale&&!film&&envoi?.apercu&&!attente&&t-repos>140)demander(false);
}
let prise=null;
// Un doigt ou le bouton gauche tourne. Le bouton droit, la roulette enfoncée, la touche Maj ou le mode « Se déplacer » déplacent.
let bouge=0;
scene.addEventListener('pointerdown',e=>{if(e.target.closest('button,#v-carte')||pince.vue||!bati)return;arreter();bouge=0;if(e.button===1)e.preventDefault();prise={t:performance.now(),x:e.clientX,y:e.clientY,tour:etat.tour,site:etat.site,regard,pas:pas.slice(),main:main_||e.shiftKey||e.button>0};scene.setPointerCapture(e.pointerId)});
scene.addEventListener('contextmenu',e=>{if(prise||bouge>4)e.preventDefault()});
scene.addEventListener('pointermove',e=>{if(!prise)return;const dx=e.clientX-prise.x,dy=e.clientY-prise.y,souris=e.pointerType==='mouse';bouge=Math.max(bouge,Math.hypot(dx,dy));
 if(prise.main){deplacer(prise.pas,dx,dy,prise);return}
 // En visite, la scène suit le doigt, de côté comme de haut en bas : c'est la tête qui tourne.
 if(etat.cad===1){const r=2/Math.min(scene.clientWidth,900);if(bouge>6)tourner(prise.tour+dx*r,borne(prise.regard-dy*r,-1.35,1.35));return}
 if(souris)etat.site=borne(prise.site+dy/500,.04,1.1);tourner(prise.tour-dx/scene.clientWidth*3.6/loupes.vue.k)});
for(const f of['pointerup','pointercancel'])scene.addEventListener(f,e=>{if(prise){const p=prise;prise=null;if(f==='pointerup'&&etat.cad===1&&!p.main&&bouge<=6&&performance.now()-p.t<450)viserSol(e);memoriser()}});
// Au clavier : les flèches tournent et inclinent ; à l'intérieur, haut et bas avancent et reculent. Avec Maj, elles déplacent. + et - grossissent.
scene.addEventListener('keydown',e=>{if(e.target!==scene||e.ctrlKey||e.metaKey||e.altKey||!bati||etat.cad===1)return;if(e.key==='+'||e.key==='-'||e.key==='='){e.preventDefault();zoomer('vue',e.key==='-'?1/1.25:1.25);return}
 const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();arreter();
 if(e.shiftKey)deplacer(pas.slice(),d[0]*40,d[1]*40);else if(d[0])tourner(etat.tour-d[0]*.12);else{etat.site=borne(etat.site+d[1]*.06,.04,1.1);sale=true}});
$('vues').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset.v;if(film&&v===1)etat.av=100;arreter();if(etat.cad===1&&v!==1&&etat.tourVu!=null)etat.tour=etat.tourVu;cadrer('vue');if(v===1&&etat.cad!==1)etat.tourVu=etat.cad===2?etat.tourExt:etat.tour;if(v!==etat.cad){if(v===2){etat.tourExt=etat.tour;etat.tour=0}else if(etat.cad===2)etat.tour=etat.tourExt??.62}etat.cad=v;montrer();sale=true;memoriser()};
$('etapes').onclick=e=>{const b=e.target.closest('button');if(!b)return;arreter();etat.av=+b.dataset.av;montrer();statut();sale=true;memoriser()};
$('finition').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;const i=+b.parentNode.dataset.fini;etat.finition=etat.finition.map((v,j)=>j===i?+b.dataset.x:v);montrer();sale=true;memoriser()};
$('moments').onclick=e=>{const b=e.target.closest('button');if(!b)return;arreter();const l=ciel[2],c=ciel[3];etat.h=Math.round(borne({matin:l+1.4,midi:(l+c)/2,soir:c-1.3,nuit:c+1.5}[b.dataset.m],4,23)*20)/20;eclairer();montrer();sale=true;memoriser()};

// ── Mémoire : reprise après une mise à jour de la page, et au retour sur cet appareil ──
const instantane=()=>({...etat,o:etat.o}),plan_=()=>Object.fromEntries(PLAN.filter(c=>!['plafond','plat','grenier','pentes'].includes(c)||etat[c]).map(c=>[c,etat[c]]));
// ── Annuler et rétablir ── Chaque geste garde l'état d'avant. Ce qui change pendant un même geste, ou en touches rapides sur le même bouton, ne
// compte que pour une fois. Un clic venu sans doigt ni souris, d'un lecteur d'écran par exemple, est un geste aussi.
let passe=[],futur=[],tenu=null,touche_=0,geste=0,note_=-1,clic_=-1,sous_=null,sur_=null;
for(const t of['pointerdown','keydown','click'])document.addEventListener(t,e=>{if(t==='click'&&clic_!==geste){clic_=geste;return}geste++;if(t==='click')clic_=geste;sous_=e.target.closest?.('button,input')||{}},true);
const boutonsRetour=()=>{const g=$('z-retour');g.hidden=etat.o!=='plan'||!passe.length&&!futur.length;g.firstElementChild.disabled=!passe.length;g.lastElementChild.disabled=!futur.length};
const noter=()=>{const p=JSON.stringify(plan_());if(p===tenu)return;perimer();const t=performance.now(),meme=geste===note_||sous_===sur_&&t-touche_<600;if(tenu!=null&&(!meme||!passe.length)){passe.push(tenu);if(passe.length>80)passe.shift()}if(tenu!=null)futur=[];tenu=p;touche_=t;note_=geste;sur_=sous_;boutonsRetour()};
const oublier=()=>{passe=[];futur=[];laissees={};tenu=JSON.stringify(plan_());Projets.depart(tenu);boutonsRetour()};
function revenir(de,vers){if(!de.length)return;cible=null;fermerClavier();vers.push(tenu);tenu=de.pop();note_=-1;sur_=null;const p=JSON.parse(tenu);for(const c of PLAN)etat[c]=p[c]??null;traits=[];ouvert=null;if(!ordre().includes(etat.niv))etat.niv=0;if(!['tout','toit','terrasse'].includes(etat.partie)&&!ordre().includes(+etat.partie))etat.partie='tout';calculer();entete_();memoriser();boutonsRetour()}
$('z-retour').onclick=e=>{const b=e.target.closest('button');if(b)+b.dataset.r<0?revenir(passe,futur):revenir(futur,passe)};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='range'||!$('projets').hidden)return;const t=e.key.toLowerCase(),r=t==='y'||t==='z'&&e.shiftKey;if(t!=='z'&&t!=='y')return;e.preventDefault();r?revenir(futur,passe):revenir(passe,futur)});
const cliche=()=>{try{localStorage.setItem('charpente-2',JSON.stringify(instantane()))}catch{}};
const memoriser=()=>{noter();window.claude?.hot?.snapshot(instantane);cliche();Projets.sauver(plan_(),bati&&etat.forme?bati.aire:0);suivrePhotos()};
const rappel=()=>{try{return JSON.parse(localStorage.getItem('charpente-2'))}catch{return null}};

// ── Vos plans ──
// Un plan d'avant les étages gardait ses ouvertures, ses murs intérieurs, le sens des poutrelles et la hauteur des murs à la racine.
const moderne=p=>!p?p:{...(p.niveaux?p:{...p,niveaux:[{baies:p.baies??null,cloisons:p.cloisons??null,esc:null,sens:p.sol?.sens??null,H:p.H===9?9:8},...[1,2,3].map(niveauVide)]}),...(p.forme&&(p.bat?.recul==null||p.bat.lin==null)?{bat:{...p.bat,recul:p.bat?.recul??0,lin:p.bat?.lin??0}}:{})};
function charger(p){if(cible||choisie||pose){cible=null;fermerClavier()}ter_=luc_=null;loupes.plan={k:1,x:0,y:0};cadrer('vue');const d=JSON.parse(DEFAUT),q=moderne(p);for(const c of PLAN)etat[c]=q?.[c]??d[c];assainir();etat.niv=etat.mur=etat.ec=0;etat.partie='tout';etat.vue='contour';traits=[];ouvert=null;ancien=null;$('outils').dataset.k='';calques={};photosDe=null;vise_=pente_=plat_=bati=null;perimer();montrer();calculer();eclairer();entete_();oublier();cliche();ouvrirPhotos()}
// Une reprise venue d'une version antérieure peut porter d'autres valeurs. Un plan d'avant le recul de la charpente avait ses poteaux à la face du béton : il les garde là.
function assainir(){
 const dans=(v,l,d)=>l.includes(v)?v:d;etat.E=dans(etat.E,[12,16,24],16);etat.S=borne(Math.round(etat.S)||6,3,12);etat.Sb=Number.isFinite(etat.Sb)?borne(Math.round(etat.Sb),3,12):null;
 const nb=Number.isFinite,F_=etat.forme,nc=F_?.v?.length;
 if(F_&&!(nc>=3&&nc<=80&&F_.l0?.length===nc&&(F_.a||F_.d)?.length===nc&&F_.l0.every(v=>nb(v)&&v>0)&&F_.v.every(v=>v==null||nb(v)&&v>=0)&&(F_.a||F_.d).every(nb)&&(!F_.d||F_.d.length===nc&&F_.d.every(nb)))){etat.forme=etat.pig=null;etat.niveaux=null}
 else if(F_)etat.pig=Array.isArray(etat.pig)&&etat.pig.length===nc?etat.pig.map(v=>v===3?3:v?1:0):null;
 const haut_=v=>v==null||nb(v)&&v>=12&&v<=240,baie_=b=>Number.isInteger(b?.m)&&b.m>=0&&[b.a,b.l,b.bas].every(nb)&&haut_(b.haut)&&haut_(b.h)&&(b.t==null||b.t==='garage'),cloison_=c=>Array.isArray(c?.f)&&c.f.length===4&&c.f.every(nb)&&Array.isArray(c.c)&&nb(c.g)&&[c.d,c.s,c.l].every(v=>v==null||nb(v))&&(c.portes==null||Array.isArray(c.portes)&&c.portes.length<9&&c.portes.every(p=>nb(p?.a)&&nb(p.l)&&haut_(p.haut)&&[p.n,p.z,p.bas].every(v=>v==null||nb(v)&&v>=0)&&[null,0,1,2,3].includes(p.o??null)));
 // Les joints saisis d'un mur : des distances de son bout gauche, en ordre. Une liste vide compte : ce mur reste d'un seul tenant.
 const joints_=v=>Array.isArray(v)?v.filter(s=>nb(s)&&s>0&&s<4800).slice(0,40).sort((a,b)=>a-b):null;
 const sens=v=>v===0||v===1?v:null,e_=e=>{if(!Array.isArray(e?.p)||!e.p.every(Number.isFinite))return null;const a=q=>q&&(q.s===1||q.s===-1)&&Number.isFinite(q.d)?{s:q.s,d:q.d}:null;return{...ESCALIER,p:e.p.slice(0,2),x:a(e.x),y:a(e.y),sens:dans(e.sens,[0,1,2,3],0),forme:dans(e.forme,[0,1,2],0),gauche:e.gauche?1:0,large:borne(+e.large||36,30,60),giron:borne(+e.giron||10.25,10,14),n:borne(Math.round(e.n)||0,0,40),avant:borne(Math.round(e.avant)||0,0,40),auto:e.auto?1:0}};
 // Retraits, murs existants et pignons d'un niveau : une valeur par mur du rez-de-chaussée, ou rien.
 const suite_=q=>{const l=(v,f)=>etat.forme&&Array.isArray(v)&&v.length===nc&&v.some(w=>f(w)!=null)?v.map(w=>f(w)??null):null;return{rec:l(q.rec,w=>nb(w)&&w?borne(w,-1200,2400):Number.isInteger(w?.s)&&w.s>=0&&w.s<nc?{s:w.s}:null),exi:l(q.exi,w=>w===0||w===1?w:null),pig:l(q.pig,w=>w===3?3:w?1:0),hauts:l(q.hauts,w=>Hauteurs.lire(w)),joints:l(q.joints,joints_)}};
 // Les pièces nommées ou non chauffées : un point du plan, un nom court. Sans elles, le plan ne garde rien de plus.
 const noms_=l=>{const r=Array.isArray(l)?l.filter(e=>Array.isArray(e?.p)&&e.p.length>1&&e.p.slice(0,2).every(v=>nb(v)&&Math.abs(v)<10)).slice(0,MAX_PIECES).map(e=>({p:e.p.slice(0,2),nom:nomPropre(e.nom),froid:e.froid?1:0})).filter(e=>e.nom||e.froid):[];return r.length?{pieces:r}:{}};
 // Les terrasses, quand il y en a : seulement ce qu'on a choisi pour chacune.
 const ters_=l=>{const r=Array.isArray(l)?l.map(Terrasses.lire).filter(Boolean).slice(0,Terrasses.MAX):[];return r.length?{terrasses:r}:{}},lucs_=l=>{const r=Array.isArray(l)?l.map(Lucarnes.lire).filter(Boolean).slice(0,Lucarnes.MAX):[];return r.length?{lucarnes:r}:{}};
 // Ce qui dépasse les plus grands plans ne s'ouvre pas : la page dit combien, et où.
 omis=etat.forme?[0,1,2,3].flatMap(k=>{const q=etat.niveaux?.[k]||{};return[[q.cloisons,cloison_,maxMurs(),'mur intérieur','murs intérieurs'],[q.baies,baie_,MAX_BAIES,'ouverture','ouvertures'],[q.pieces,e=>e?.p,MAX_PIECES,'nom de pièce','noms de pièces'],[q.escs,e_,MAX_ESC-1,'escalier','escaliers']]
  .flatMap(([l,bon,max,un,des])=>{const n=Array.isArray(l)?l.filter(bon).length-max:0;return n>0?[`${n} ${n>1?des:un} au ${NIVEAU[k]}`]:[]})}):[];
 // La largeur d'une poutre découle de ses plis : un plan qui ne l'a pas gardée, comme ceux d'un modèle, la reçoit ici.
 etat.niveaux=[0,1,2,3].map(k=>{const q=etat.niveaux?.[k]||{},a=!!etat.forme,S_=a?[q.esc,...(Array.isArray(q.escs)?q.escs:[])].map(e_).filter(Boolean).slice(0,MAX_ESC):[];return{baies:a&&Array.isArray(q.baies)?q.baies.filter(baie_).slice(0,MAX_BAIES):null,cloisons:a&&Array.isArray(q.cloisons)&&q.cloisons.length?q.cloisons.filter(cloison_).slice(0,maxMurs()).map(({haut,j,...c})=>{const h=Hauteurs.lire(haut),J=joints_(j);return{...c,...(c.p===2?{pt:Poutres.lire(c.pt)}:{}),...(h?{haut:h}:{}),...(J?{j:J}:{})}}):null,esc:S_[0]||null,...(S_.length>1?{escs:S_.slice(1)}:{}),sens:sens(q.sens),H:POTEAU[q.H]?+q.H:nb(q.H)&&q.H>=48?borne(q.H,48,288):8,...suite_(q),sansEsc:q.sansEsc?1:0,...(a?noms_(q.pieces):{}),...(a?ters_(q.terrasses):{}),...(a?lucs_(q.lucarnes):{})}});
 const b=etat.bat||{};etat.bat={n:dans(b.n,[1,2,3],1),ss:b.ss?1:0,chauffe:b.chauffe===0?0:1,et:dans(b.et,[1,2],1),beton:dans(b.beton,[90,96,108],96),ep:dans(b.ep,[8,10],8),hors:borne(Math.round(b.hors)||12,6,48),murs:b.murs===3.5?3.5:5.5,usine:b.usine?1:0,...(Garage.lire(b.dg)?{dg:Garage.lire(b.dg)}:{}),...Object.fromEntries(['long','haut'].map(c=>[c,borne(Math.round(b[c]*16)/16||Sections[c.toUpperCase()],...Sections.BORNES[c])])),...Object.fromEntries(['sl','se'].map(c=>[c,b[c]>0?borne(Math.round(b[c]*16)/16||0,...BORNES_SEMELLE[c]):0])),recul:b.recul==null?etat.forme?0:RECUL:borne(Math.round(b.recul*16)/16||0,...BORNES_RECUL),lin:b.lin==null?etat.forme?0:1:b.lin?1:0,...(b.cotes?{cotes:1}:{})};
 if(etat.forme?.plus&&!(Array.isArray(etat.forme.plus)&&etat.forme.plus.length===etat.forme.v.length&&etat.forme.plus.every(v=>nb(v)&&Math.abs(v)<60)))delete etat.forme.plus;
 const q=etat.sol||{};etat.sol={t:dans(q.t,[0,1,2],0),prof:dans(q.prof,[9.5,11.875,14,16],11.875),ep:dans(q.ep,[12,16,19.2,24],16),portee:borne(Math.round(q.portee)||20,10,30),conduit:dans(q.conduit,[0,16,20,24],24)};
 etat.plafond=etat.forme?Plafond.lire(etat.plafond):null;etat.plat=etat.forme?ToitPlat.lire(etat.plat):null;etat.grenier=etat.forme?Grenier.lire(etat.grenier):null;etat.pentes=etat.forme?Pentes.lire(etat.pentes):null;
 const c=etat.corniche||{};etat.corniche={egout:borne(Math.round(c.egout??16),0,36),rive:borne(Math.round(c.rive??16),0,24)};
 etat.infos=Object.fromEntries([['client',60],['adresse',90],['no',30]].map(([c,n])=>[c,String(etat.infos?.[c]??'').slice(0,n)]));
 if(etat.ville!==Normes.AUTRE&&!Normes.VILLES.has(etat.ville))etat.ville='';{const n=etat.neige,b=c=>typeof n[c]==='number'?lireNeige(c,String(n[c])):null;etat.neige=n&&typeof n==='object'?{nom:typeof n.nom==='string'?n.nom.slice(0,40):'',Ss:b('Ss'),Sr:b('Sr')}:null}if(![0,-1,48,72,96].includes(etat.croupe))etat.croupe=0;etat.finition=[6,2,3,2,3,3].map((n,i)=>{const v=etat.finition?.[i];return Number.isInteger(v)&&v>=0&&v<n?v:i===3?1:0});
 const r=etat.reponses||{};etat.reponses={trappes:dans(r.trappes,[0,1,2,3],null),canexel:dans(r.canexel,[0,1],null)};
 const p=etat.perte||{};etat.perte=Object.fromEntries(['bois','panneaux','enveloppe'].map(c=>[c,dans(p[c],[0,5,10,15],10)]));if(!ordre().includes(etat.niv))etat.niv=0;etat.ec=borne(Math.round(etat.ec)||0,0,MAX_ESC-1)}
const titre=()=>{$('p-nom').textContent=Projets.courant?.nom||'Charpente'};
let ouvertMenu=null,phase='';
// Le petit dessin d'un plan : son contour, et du rez-de-chaussée les murs intérieurs, les ouvertures et l'escalier qui s'y trouve. Passé 120 murs, seuls
// les murs porteurs s'y voient : les autres se fondraient en une trame.
function vignette(p){try{const q=moderne(p),r=D.resoudre(q.forme),[mx,my]=D.cadreDe(r),m=Math.max(mx,my,1),k=36/m,X=v=>(v*k).toFixed(1),Y=v=>((my-v)*k).toFixed(1),N=q.niveaux[0]||{},l=(a,b)=>`M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}`,n=r.pts.length,
  sur=(a,u,s)=>[a[0]+u[0]*s,a[1]+u[1]*s],Z=D.poserCloisons(r,N.cloisons||[],q.bat?.murs===3.5?3.5:5.5).map((z,i)=>({...z,c:N.cloisons[i]})).filter((z,i,L)=>z.ok&&(L.length<=120||z.c.p)),
  murs=Z.map(z=>{let s=0,d='';for(const p of[...(z.c.portes||[])].sort((a,b)=>a.a-b.a)){d+=l(sur([z.x0,z.y0],z.u,s),sur([z.x0,z.y0],z.u,p.a));s=p.a+p.l}return d+l(sur([z.x0,z.y0],z.u,s),[z.x1,z.y1])}).join(''),
  baies=(N.baies||[]).filter(b=>b.m<n).map(b=>{const i=b.m,a=r.pts[i],c=r.pts[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1])||1,g=r.direct?1:-1,o=g>0?a:c,u=[(c[0]-a[0])/L*g,(c[1]-a[1])/L*g];return l(sur(o,u,b.a),sur(o,u,b.a+b.l))}).join(''),
  E=N.esc||q.niveaux[3]?.esc,monte=E&&(q.bat?.n>1||q.bat?.ss),marche=(v,a,b)=>{const c=[E.p[0]*mx,E.p[1]*my];return E.sens%2?l([c[0]+a,c[1]+v],[c[0]+b,c[1]+v]):l([c[0]+v,c[1]+a],[c[0]+v,c[1]+b])},
  // En U : deux volées côte à côte, et la place du palier au bout.
  esc=!monte||E.forme===1?'':E.forme?Array.from({length:7},(_,i)=>(E.sens>1?-1:1)*(i*11-50)).map(v=>marche(v,-38,-3)+marche(v,3,38)).join(''):Array.from({length:12},(_,i)=>marche((i-5.5)*11,-18,18)).join('');
 return`<svg viewBox="-2 -2 ${(mx*k+4).toFixed(1)} ${(my*k+4).toFixed(1)}" aria-hidden="true"><path d="${r.pts.map((p,i)=>(i?'L':'M')+X(p[0])+' '+Y(p[1])).join('')}Z"/><path class="m" d="${murs}"/><path class="e" d="${esc}"/><path class="b" d="${baies}"/></svg>`}catch{return'<svg viewBox="0 0 40 40"></svg>'}}
function plans(){
 const L=Projets.liste(),c=Projets.courant?.id,ul=$('pr-liste');ul.replaceChildren(...L.map(p=>{const li=document.createElement('li');li.dataset.id=p.id;if(p.id===c)li.setAttribute('aria-current','true');
  li.innerHTML=`<button class="ouvrir">${p.plan?.forme?vignette(p.plan):''}<span><b></b><small></small></span></button><button class="plus" aria-label="Options" aria-expanded="${ouvertMenu===p.id}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/><circle cx="16" cy="10" r="2"/></svg></button>`;
  li.querySelector('b').textContent=p.nom;li.querySelector('small').textContent=`${nf(p.aire||0)} pi²${p.plan?.bat?.n>1?`, ${p.plan.bat.n} étages`:''}${p.plan?.bat?.ss?', sous-sol':''}, modifié le ${Projets.ditJour(new Date(p.maj),{heure:true})}`;
  if(ouvertMenu===p.id){const m=document.createElement('div');m.className='menu';m.innerHTML=phase==='nom'?'<input type="text" maxlength="60" aria-label="Nom du plan" autocomplete="off"><button data-a="ok">Enregistrer</button>':phase==='efface'?'<span>Supprimer ce plan ?</span><button data-a="oui">Supprimer</button><button data-a="non">Garder</button>':`<button data-a="nom">Renommer</button><button data-a="copie">Dupliquer</button>${seule?'<button data-a="envoi">Envoyer</button>':''}<button data-a="efface">Supprimer</button>`;li.append(m);const i=m.querySelector('input');if(i){i.value=p.nom;i.onkeydown=e=>{if(e.key==='Enter')m.querySelector('button').click()};queueMicrotask(()=>{i.focus();i.select()})}}
  return li}));
 $('pr-note').textContent=(L.length?'':'Aucun plan enregistré : dessinez un contour, il s’enregistre de lui-même. ')+({compte:'Vos plans sont conservés dans votre compte, en privé, et sur cet appareil.',plein:'L’espace de votre compte est plein : les nouveaux plans restent sur cet appareil.'}[Projets.lieu]||'Vos plans sont conservés sur cet appareil.')
  // Safari vide les sites laissés sans visite ; l'application de l'écran d'accueil y échappe, mais elle commence vide.
  +(ios&&seule&&!installee()?' Safari efface toutefois ceux d’un site laissé longtemps sans visite (30 jours, ou 7 jours avant iOS 18). Pour les garder : touchez « Sauvegarder mes plans », ajoutez la page à l’écran d’accueil (Partager, puis « Sur l’écran d’accueil »), et ouvrez-y la sauvegarde.':'');
}
// Envoyer un plan : la feuille d'envoi du téléphone, sinon le lien est copié, sinon il s'affiche pour être copié à la main.
const etatPlans=(t,lien)=>{const e=$('pr-etat');e.textContent=insecable(t);if(lien){const i=document.createElement('input');i.readOnly=true;i.value=lien;i.setAttribute('aria-label','Lien du plan');e.append(i);i.focus();i.select()}};
async function envoyer(id){const p=Projets.liste().find(p=>p.id===id);if(!p?.plan?.forme){etatPlans('Ce plan est encore vide : dessinez d’abord un contour.');return}
 // Le bâtiment part toujours : sans lui, le plan passerait pour un vieux plan, d'avant le recul de la charpente.
 const d=JSON.parse(DEFAUT),u=await Partage.lien({f:FORMAT,nom:p.nom,de:p.src||p.id,maj:p.src&&p.maj===p.sr?p.sq:p.maj,plan:Object.fromEntries(Object.entries(p.plan).filter(([c,v])=>c==='bat'||JSON.stringify(v)!==JSON.stringify(d[c])))});
 if(doigts_&&navigator.share)try{await navigator.share({title:p.nom,text:`Plan de charpente « ${p.nom} »`,url:u});return}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(u);etatPlans('Le lien est copié : collez-le dans un courriel ou un message. Le plan voyage dans le lien lui-même.')}catch{etatPlans('Copiez ce lien pour envoyer le plan :',u)}}
// `attend` : le lien d'un plan plus récent que cette page, rouvert dès qu'elle est à jour. Sans réseau, il s'ouvre quand même, avec un avertissement ;
// sa date recule alors d'un rien, pour que le même lien, rouvert par une page à jour, passe pour une version plus récente.
let attend=null;
async function recevoirPlan(){const r=seule&&Partage.recu();if(!r)return;history.replaceState(null,'',location.pathname+location.search);attend=null;
 // Le clavier ouvert sur le plan d'avant y finit sa saisie : elle ne doit pas tomber dans celui qui arrive.
 try{fermerClavier();if(!$('projets').hidden)fermerPlans();const d=await Partage.deballer(r),jeune=+d?.f>FORMAT;if(jeune){attend=r;annoncer('Ce plan vient d’une version plus récente de la page. Un instant…',null,null,true);horsReseau();if(await horsReseau.neuve?.())return;attend=null}
  const v=moderne(d?.plan),q={...JSON.parse(DEFAUT),...Object.fromEntries(PLAN.filter(c=>v?.[c]!=null).map(c=>[c,v[c]]))};charger(q);if(!etat.forme)throw new Error('vide');
  const R=Projets.recevoir(d.nom,plan_(),bati?.aire||0,d.de,+d.maj-(jeune?1:0)),a=R.ancien,dit=a&&Projets.ditJour(new Date(a.maj),{heure:true});ouvrirPhotos();oublier();onglet('plan');titre();scrollTo({top:0});
  if(jeune)annoncer(`Plan reçu : « ${nomPlan()} ». Il vient d’une version plus récente de la page : ce que celle-ci ne connaît pas n’y est pas. Quand vous aurez du réseau, mettez la page à jour, puis rouvrez le lien.`,null,null,true);
  else if(!a)annoncer(`Plan reçu : « ${nomPlan()} ». Il est gardé dans vos plans, sur cet appareil.`);
  else if(!R.recente)annoncer(`Plan reçu : « ${nomPlan()} ». Vous en avez une version plus récente, ${a.touche?'modifiée':'reçue'} le ${dit} : les deux sont gardées.`);
  // Deux versions du même plan sur un chantier, c'est une de trop : on offre de ne garder que la nouvelle.
  else annoncer(`Plan reçu : « ${nomPlan()} ». Vous en aviez une version plus ancienne, ${a.touche?`modifiée ici le ${dit} : la remplacer retire aussi vos changements`:`reçue le ${dit}`}.`,'Remplacer l’ancienne',()=>{const defaire=Projets.remplacer(a.id,R.id);titre();if(defaire)annoncer(`« ${nomPlan()} » est à jour. L’ancienne version est retirée.`,'Annuler',()=>{defaire();titre();annoncer('Les deux versions sont gardées dans vos plans.')})})}
 catch{const c=Projets.courant;charger(c?.plan||null);annoncer('Ce lien est incomplet ou abîmé : demandez qu’on vous le renvoie.')}}
addEventListener('hashchange',()=>{if(x)recevoirPlan()});
$('pr-sauver').onclick=()=>{const l=Projets.exporter();if(!l.length){etatPlans('Il n’y a pas encore de plan à sauvegarder.');return}const d=new Date(),n=`Plans de charpente - ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,o=Partage.fichier(l),fait=`${l.length>1?`Vos ${l.length} plans sont`:'Votre plan est'} dans le fichier « ${n} ». Gardez-le en lieu sûr.`;
 if(telecharger)telecharger.save({filename:n,data:o.buffer}).then(()=>etatPlans(fait),()=>etatPlans('Le fichier n’a pas pu être enregistré ici.'));else{enregistrer(n,o);etatPlans(fait)}};
$('pr-fichier').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const r=Projets.importer(await Partage.lire(f)),s=n=>n>1?'s':'';plans();etatPlans(r.ajout||r.maj?[r.ajout&&`${r.ajout} plan${s(r.ajout)} ajouté${s(r.ajout)}`,r.maj&&`${r.maj} remplacé${s(r.maj)} par une version plus récente`].filter(Boolean).join(', ')+'.':'Tous les plans de ce fichier étaient déjà ici.');if(r.maj&&Projets.courant)charger(Projets.courant.plan)}catch{etatPlans('Ce fichier n’est pas une sauvegarde de plans.')}};
const fermerPlans=()=>{$('projets').hidden=true;ouvertMenu=null;phase='';etatPlans('');$('projet').focus()};
$('projet').onclick=()=>{fermerClavier();plans();$('projets').hidden=false;$('pr-fermer').focus()};$('pr-fermer').onclick=fermerPlans;$('projets').onclick=e=>{if(e.target===$('projets'))fermerPlans()};
// Les maisons toutes faites, par genre : celle qu'on touche devient un plan de plus, à changer à son goût. Un petit plan ne se dessine que lorsque sa carte approche ; sa place est gardée d'avance, rien ne saute.
const voirModeles=()=>{$('projet').click();$('pr-modeles').open=true;modeles();$('pr-modeles').querySelector('.genres button').focus()};
// Ce qu'on cherche parmi les modèles : le genre, le texte tapé, et quatre choix. Tout reste tel quel quand on revient en choisir un autre.
const cherche={g:'0',texte:'',etages:0,chambres:0,facade:0,fond:0},CHOIX_MODELES=[['etages','Étages',[[1,'1 étage'],[2,'2 étages'],[3,'3 étages']]],['chambres','Chambres',[[1,'1 chambre'],[2,'2 chambres'],[3,'3 chambres'],[4,'4 chambres et plus']]],
 ['facade','Façade',[20,24,28,32,40,50].map(n=>[n,`${n} pi et moins`])],['fond','Fondation',[[1,'Sur sous-sol'],[2,'Sur dalle']]]];
// Ne montre que les modèles qui répondent ; chaque genre dit combien il en a, et la ligne au-dessus des cartes, ce qui manque.
function trier(){const c=$('pr-modeles').lastElementChild,{g,...q}=cherche,n=CHOIX_MODELES.filter(([k])=>q[k]).length,{rangs,proches}=Maisons.trouver(q),la=new Set(rangs),S=[...c.querySelectorAll('section')],
  parGenre=S.map(s=>{let n=0;for(const b of s.querySelectorAll('[data-i]')){const v=la.has(+b.dataset.i);b.hidden=!v;n+=v}s.querySelector('h3 small').textContent=n;s.hidden=!n||g!=='0'&&s.dataset.g!==g;return n}),ici=g==='0'?rangs.length:parGenre[g-1],dit=$('mo-dit');
 for(const b of c.querySelectorAll('.genres button')){b.setAttribute('aria-pressed',b.dataset.g===g);const n=b.dataset.g==='0'?rangs.length:parGenre[b.dataset.g-1];b.lastElementChild.textContent=n;b.classList.toggle('vide',!n)}
 $('mo-filtres').lastElementChild.textContent=n||'';dit.parentElement.hidden=!n&&!q.texte.trim();
 dit.textContent=insecable(!rangs.length?'Aucun modèle ne réunit tout cela.':!ici?`Rien dans ce genre, mais ${rangs.length} ailleurs.`:proches?`Aucun modèle de ${proches} pi : voici les plus proches. Chaque cote se change ensuite.`:`${ici} modèle${ici>1?'s':''}.`);
 $('mo-tout').textContent=!ici&&rangs.length?'Tous les genres':'Tout effacer'}
function modeles(g){const c=$('pr-modeles').lastElementChild,L=Maisons.LISTE,G=Maisons.GENRES;
 if(!c.firstChild){const rang=new Map(L.map((m,i)=>[m.nom,i]));
  c.innerHTML=`<div class="chercher"><input type="search" id="mo-texte" placeholder="28 × 40, jumelé…" aria-label="Chercher un modèle" autocomplete="off" enterkeyhint="search" maxlength="60"><button id="mo-filtres" aria-expanded="false" aria-controls="mo-choix">Filtres<small></small></button></div><div id="mo-choix" hidden>${CHOIX_MODELES.map(([k,tous,l])=>`<select data-k="${k}" aria-label="${tous}">${[[0,tous],...l].map(([v,mot])=>`<option value="${v}">${mot}</option>`).join('')}</select>`).join('')}</div><div class="genres" role="group" aria-label="Genre de bâtiment">${[['Tous',L],...G].map(([n,l,mot=n],k)=>`<button data-g="${k}" aria-pressed="${!k}">${mot}<small>${l.length}</small></button>`).join('')}</div><div class="reponse" hidden><p id="mo-dit" role="status"></p><button id="mo-tout"></button></div>`+G.map(([n,noms],k)=>`<section data-g="${k+1}"><h3>${n}<small>${noms.length}</small></h3><div class="cartes">${noms.map(nom=>{const i=rang.get(nom);return`<button data-i="${i}"><svg aria-hidden="true"></svg><b>${nom}</b><small>${insecable(L[i].dit).replace(/ × /g,'\u00a0×\u00a0').replace(/(\d) (p[io])\b/g,'$1\u00a0$2')}</small></button>`}).join('')}</div></section>`).join('');
  const o=new IntersectionObserver(E=>{for(const{target:b,isIntersecting:v}of E)if(v){o.unobserve(b);b.firstChild.outerHTML=vignette(Maisons.plan(L[b.dataset.i]))}},{root:c.closest('.tiroir'),rootMargin:'300px 0px'});for(const b of c.querySelectorAll('[data-i]'))o.observe(b);
  const T=$('mo-texte');T.oninput=()=>{cherche.texte=T.value;clearTimeout(trier.z);trier.z=setTimeout(trier,120)};
  // « Entrée » range le clavier du téléphone ; « Échap » efface d'abord le texte, et ne ferme le tiroir qu'ensuite.
  T.onkeydown=e=>{if(e.key==='Enter')T.blur();else if(e.key==='Escape'&&T.value){e.stopPropagation();e.preventDefault();T.value='';T.oninput()}};
  $('mo-choix').onchange=e=>{cherche[e.target.dataset.k]=+e.target.value;trier()}}
 if(g!=null){cherche.g=g;trier()}}
$('pr-modeles').ontoggle=()=>{if($('pr-modeles').open)modeles()};
$('pr-modeles').onclick=async e=>{const b=e.target.closest('button');if(b?.dataset.g){modeles(b.dataset.g);return}
 if(b?.id==='mo-filtres'){const o=$('mo-choix').hidden;$('mo-choix').hidden=!o;b.setAttribute('aria-expanded',o);return}
 if(b?.id==='mo-tout'){if(cherche.g!=='0'&&b.textContent==='Tous les genres')cherche.g='0';else{Object.assign(cherche,{texte:'',etages:0,chambres:0,facade:0,fond:0});$('mo-texte').value='';for(const s of $('mo-choix').children)s.value='0'}trier();return}const m=Maisons.LISTE[b?.dataset.i];if(!m||!x)return;if(m.grand){const s=b.lastElementChild,t=s.textContent;b.disabled=true;s.textContent='Ouverture…';await peindre();b.disabled=false;s.textContent=t}
 charger(Maisons.plan(m));Projets.recevoir(m.nom,plan_(),bati?.aire||0);oublier();memoriser();onglet('plan');titre();$('pr-modeles').open=false;fermerPlans();scrollTo({top:0});
 annoncer(`« ${m.nom} » est un point de départ : touchez une cote, un mur ou un réglage pour en faire votre maison.`)};
$('pr-nouveau').onclick=()=>{Projets.nouveau();charger(null);onglet('plan');titre();fermerPlans();scrollTo({top:0})};
$('pr-liste').onclick=e=>{const b=e.target.closest('button'),li=e.target.closest('li');if(!b||!li)return;const id=li.dataset.id,a=b.dataset.a;
 if(b.classList.contains('ouvrir')){charger(Projets.choisir(id));onglet('plan');titre();fermerPlans();scrollTo({top:0});return}
 if(b.classList.contains('plus')){ouvertMenu=ouvertMenu===id?null:id;phase=''}
 else if(a==='envoi'){ouvertMenu=null;etatPlans('');envoyer(id)}else if(a==='nom'||a==='efface')phase=a;else if(a==='ok'){Projets.renommer(id,li.querySelector('input').value);ouvertMenu=null;phase=''}
 else if(a==='copie'){const n=Projets.dupliquer(id);if(n)Calque.reserve.copier(id,n).catch(()=>{});ouvertMenu=null}else if(a==='non'){phase=''}
 else if(a==='oui'){const c=Projets.courant?.id===id;Projets.supprimer(id);ouvertMenu=null;phase='';if(c)charger(null)}
 titre();plans()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('projets').hidden)fermerPlans()});

// ── Sans réseau ── La page se garde sur l'appareil ; une version plus récente se propose, sans jamais recharger toute seule.
// `reste` : l'avis attend une réponse au lieu de s'effacer après quelques secondes.
// Un avis à bouton parle du plan tel qu'il est : il s'en va dès qu'un autre geste le change, ou qu'un autre plan s'ouvre.
const perimer=()=>{if(annoncer.lie&&!annoncer.frais){$('avis').hidden=true;annoncer.lie=false}};
function annoncer(t,bouton,f,reste){const a=$('avis'),[s,b]=a.children;annoncer.lie=!!bouton&&!reste;annoncer.frais=true;setTimeout(()=>annoncer.frais=false,0);s.textContent=insecable(t);b.hidden=!bouton;b.textContent=bouton||'';b.onclick=()=>{a.hidden=true;f?.()};a.hidden=false;clearTimeout(annoncer.z);if(!reste)annoncer.z=setTimeout(()=>a.hidden=true,bouton?14000:9000)}
$('avis').lastElementChild.onclick=()=>{$('avis').hidden=true};
function horsReseau(){if(horsReseau.fait)return;horsReseau.fait=true;
 const n=$('pr-installe');
 const pret=()=>{n.hidden=false;n.textContent='La page est gardée sur cet appareil : elle s’ouvre et calcule même sans réseau.'};
 let demande_=null,choisi=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();demande_=e;$('pr-installer').hidden=false});addEventListener('appinstalled',()=>{$('pr-installer').hidden=true});
 $('pr-installer').onclick=async()=>{if(!demande_)return;demande_.prompt();await demande_.userChoice;demande_=null;$('pr-installer').hidden=true};
 if(!seule||!('serviceWorker'in navigator)||!(location.protocol==='https:'||/[?&]horsligne\b/.test(location.search)))return;
 const S_=navigator.serviceWorker;S_.addEventListener('controllerchange',()=>{if(!choisi)return;if(attend)history.replaceState(null,'','#plan='+attend);location.reload()});
 const garde=S_.register('sw.js');
 // Cherche une version plus récente et la propose ; faux s'il n'y en a pas, ou pas de réseau.
 horsReseau.neuve=async()=>{const r=await garde.catch(()=>null);if(!r||!S_.controller)return false;await r.update().catch(()=>{});const w=r.waiting||r.installing;if(!w)return false;
  if(w.state==='installing')await new Promise(ok=>w.addEventListener('statechange',ok,{once:true}));if(w.state!=='installed')return false;proposer(r);return true};
 const proposer=r=>annoncer(attend?'Ce plan vient d’une version plus récente de la page. Mettez-la à jour pour l’ouvrir en entier.':'Une nouvelle version de la page est prête.','Mettre à jour',()=>{choisi=true;(r.waiting||r.active).postMessage('remplacer')},true);
 garde.then(r=>{const suivre=w=>w?.addEventListener('statechange',()=>{if(w.state==='installed'&&S_.controller)proposer(r);else if(w.state==='activated')pret()});
  if(r.active)pret();if(r.waiting&&S_.controller)proposer(r);suivre(r.installing);r.addEventListener('updatefound',()=>suivre(r.installing));
  let vu=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-vu>36e5){vu=Date.now();r.update().catch(()=>{})}})}).catch(()=>{})}

// ── Démarrage ──
function panne(m){if(scene.dataset.panne)return;scene.dataset.panne=1;for(const p of equipe)p.terminate?.();equipe=[];
 const i=new Image();i.src='affiche.jpg';i.alt='Maison finie devant la forêt d’automne, calculée d’avance';$('fin').after(i);
 $('stat').parentNode.style.whiteSpace='normal';
 // Sans WebAssembly, rien ne se calcule : on montre l’image seule. Sinon, le dessin et les quantités restent disponibles.
 if(!x){onglet('maison');$('onglets').hidden=$('c-maison').hidden=true}
 $('vues').hidden=true;
 $('stat').textContent=x?'L’image 3D ne peut pas être calculée ici : en voici une calculée d’avance. Le dessin et les quantités fonctionnent.':ios?'Le calcul demande iOS 16.4 ou plus : voici une image calculée d’avance. Mettez cet appareil à jour (Réglages, Général), ou ouvrez la page sur un autre.':'Ce navigateur ne peut pas faire le calcul (WebAssembly) : voici une image calculée d’avance. Pour dessiner, mettez-le à jour ou ouvrez la page dans un autre.';console.warn(m)}
async function demarrer(module){
 const code=$('ouvrier').textContent;let url;try{url=URL.createObjectURL(new Blob([code+';ouvrier(self)'],{type:'text/javascript'}))}catch{}
 const essai=await new Promise(r=>{try{const w=new Worker(url),z=setTimeout(()=>r(null),4000);w.onerror=()=>{clearTimeout(z);r(null)};w.onmessage=e=>{clearTimeout(z);r(e.data.t==='pret'?w:null)};w.postMessage({t:'init',module,k:0,n:N})}catch{r(null)}});
 if(essai){const t=[essai];await Promise.all(Array.from({length:N-1},(_,i)=>new Promise(r=>{const w=new Worker(url);w.onmessage=e=>e.data.t==='pret'&&r();w.postMessage({t:'init',module,k:i+1,n:N});t.push(w)})));for(const w of t)w.onmessage=recevoir;equipe=t;
  // Le filtre, relié à chaque ouvrier par un canal.
  const f=new Worker(url);if(await new Promise(r=>{f.onerror=()=>r(false);f.onmessage=e=>r(e.data.t==='pret');f.postMessage({t:'init',module,filtre:true})})){f.onmessage=recevoir;for(const w of t){const c=new MessageChannel();f.postMessage({t:'relier',source:true,port:c.port1},[c.port1]);w.postMessage({t:'relier',port:c.port2},[c.port2])}filtre=f}}
 else{const s=document.createElement('script');s.textContent=code;document.body.append(s);const c=new MessageChannel(),port={postMessage:(d,t)=>c.port1.postMessage(d,t||[])};ouvrier(port);
  const w={postMessage:d=>port.onmessage({data:d})};await new Promise(r=>{c.port2.onmessage=e=>e.data.t==='pret'&&r();w.postMessage({t:'init',module,k:0,n:1,seul:true})});c.port2.onmessage=recevoir;equipe=[w];filtre={}}
}
const oeil=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v===visible)return;visible=v;if(!v&&!envoi?.photo)for(const p of equipe)p.postMessage({t:'stop'});else if(!envoi||envoi.apercu||net<60)sale=true});oeil.observe(scene);
const taille=new ResizeObserver(()=>{sale=true;if(!bientot)dessiner()});taille.observe(scene);taille.observe($('p-plan'));
const tailleE=new ResizeObserver(()=>{if(etat.forme&&x&&bati)fiche()});tailleE.observe($('elev').parentNode);
async function ouvrir(donnees){
 const d=moderne(donnees&&donnees.E?donnees:rappel()),neuf=!d;if(d){for(const c in etat)if(d[c]!=null)etat[c]=d[c];if(d.tourExt!=null)etat.tourExt=d.tourExt;
assainir()}
 // Le compte peut répondre avant que le calcul soit prêt : la version qu'il apporte se relit alors juste avant le premier calcul, sans rien garder de l'autre.
 let tard=false;const reprendre=()=>{if(!Projets.courant?.plan?.forme)return;const q=moderne(Projets.courant.plan),d=JSON.parse(DEFAUT);for(const c of PLAN)etat[c]=q[c]??d[c];assainir()};
 Projets.ouvrir(q=>{if(q==='recharge'){if(x)charger(Projets.courant.plan);else tard=true}titre();if(!$('projets').hidden)plans();
  if(q==='copie')annoncer(`Ce plan vient aussi de changer dans un autre onglet. Ce que vous faites ici se garde à part : « ${nomPlan()} ».`)});reprendre();
 try{
  const module=await WebAssembly.compile(await(await fetch('charpente.wasm')).arrayBuffer());
  x=new WebAssembly.Instance(module,{}).exports;if(x.__wasm_call_ctors)x.__wasm_call_ctors();
  const al=reserver,t=al(64);x.c_tailles(t,5);const T=[...U(t,5)];
  // De quoi tenir quatre niveaux pleins : 300 murs intérieurs, 400 ouvertures et six escaliers chacun, avec leurs portes, leurs hauteurs et leurs joints.
  mem={tp:T[0],ta:T[4],c:al(8192),g:al(4096),c1:al(2048),g1:al(1024),t:al(131072),b:al(262144),k:al(65536),s:al(4096),o:al(524288),q:al(4*ZONE),i:al(4*INFOS),v:al(T[3]),e:al(168000),a:al(T[4]*300),p:al(T[0]*CP)};
  if(neuf){x.c_soleil(etat.j,12,mem.t,5);etat.h=Math.round((F(mem.t,5)[3]-1.55)*20)/20}
  if(tard)reprendre();montrer();calculer();eclairer();entete_();if(tenu==null)oublier();const o=etat.o;etat.o='';onglet(o||'plan');titre();ouvrirPhotos();await recevoirPlan();horsReseau();setTimeout(trierPhotos,4000);
  window.claude?.use?.('downloads').then(d=>{telecharger=d;boutonsPdf()},()=>{});
  requestAnimationFrame(battre);await demarrer(module);sale=true;
 }catch(e){panne(e)}
}
dessiner();window.claude?.hot?.ready?window.claude.hot.ready(ouvrir):ouvrir(window.claude?.hot?.data);
})();
