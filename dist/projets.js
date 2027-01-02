// Les plans enregistrés : une copie sur l'appareil et, quand la page y a accès, une copie privée dans le compte.
// La plus récente l'emporte. Un plan supprimé ailleurs disparaît ici aussi. Plusieurs onglets partagent la copie de l'appareil : chacun la relit avant
// d'y écrire, et le plan ouvert se relit quand un autre onglet l'a changé.
(function(w){
'use strict';
const CLE='charpente-projets';let P={},S={},courant=null,lu=null,brut=null,rate=false,col=null,lieu='appareil',avertir=()=>{},minuterie={},encours={};
// `brut` : le texte gardé, tel que cet onglet l'a lu ou écrit la dernière fois. `rate` : l'appareil a refusé notre dernière écriture, faute de place.
const garder=()=>{const t=JSON.stringify({courant,P,S});try{localStorage.setItem(CLE,t);brut=t;rate=false}catch{rate=true}};
// Ce qu'un autre onglet a gardé fait foi, suppressions comprises. Rien à faire quand le texte n'a pas bougé. Si notre dernière écriture a été refusée, nos
// plans plus récents restent en mémoire. Rend ce qui vient d'être lu.
function relire(){let d;try{const t=localStorage.getItem(CLE);if(t===null||t===brut)return null;d=JSON.parse(t);brut=t}catch{return null}
  const ici=P,nom=P[courant]?.nom;P=d?.P||{};S=d?.S||{};if(rate)for(const k in ici)if(!S[k]&&(!P[k]||ici[k].maj>P[k].maj))P[k]=ici[k];if(lu&&nom)lu.nom=nom;return d||{}}
// Le plan ouvert : `t`, son texte tel que la page l'a lu ou enregistré la dernière fois ; `b`, le texte gardé à ce moment-là.
const noter=(id,t)=>{lu=id&&P[id]?{id,t,b:JSON.stringify(P[id].plan),nom:P[id].nom}:null};
// Changé ailleurs, dans un autre onglet ou un autre appareil : la page doit le relire.
const change=()=>!!P[courant]&&lu?.id===courant&&JSON.stringify(P[courant].plan)!==lu.b;
const voir=()=>{const d=relire(),c=change();if(d||c)avertir(c?'recharge':'liste')};
const neuf=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// Une date en toutes lettres : le premier du mois s'écrit « 1er ». `an` : avec l'année ; `heure` : avec l'heure.
const ditJour=(d=new Date(),{an=false,heure=false}={})=>new Intl.DateTimeFormat('fr-CA',{day:'numeric',month:'long',...(an?{year:'numeric'}:{})}).format(d).replace(/^1(?=\s)/,'1er')+(heure?` à ${d.getHours()} h ${String(d.getMinutes()).padStart(2,'0')}`:''),jour=()=>ditJour();
// L'origine d'un plan reçu par lien, `src`, est le numéro qu'il a chez la personne qui l'a envoyé : une version plus récente se reconnaît à lui.
// `sq` : la date de cette version chez elle ; `sr` : celle de son arrivée ici. Tant que `maj` vaut `sr`, personne n'y a touché.
const sain=s=>typeof s==='string'&&/^[\w-]{1,60}$/.test(s)?s:null;
// Un nom libre : « Plan du 31 décembre », puis « … (2) ».
function libre(n){const pris=new Set(Object.values(P).map(p=>p.nom));let k=n,i=2;while(pris.has(k))k=`${n} (${i++})`;return k}

async function pousser(id){
  if(!col||encours[id])return;relire();const p=P[id];if(!p||p.sync===p.maj)return;encours[id]=true;const maj=p.maj;
  try{const{sync,...d}=p;await col.doc(id).set(JSON.parse(JSON.stringify(d)));relire();if(P[id])P[id].sync=maj;garder()}
  catch(e){if(e?.code==='invalid_argument'||e?.code==='revoked'||e?.code==='not_granted'){col=null;lieu='appareil';avertir('liste')}else if(e?.code==='quota_exceeded')lieu='plein'}
  encours[id]=false;if(col&&P[id]&&P[id].maj!==maj)plus_tard(id);
}
function plus_tard(id){clearTimeout(minuterie[id]);minuterie[id]=setTimeout(()=>pousser(id),1400)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)voir();else for(const id in minuterie){clearTimeout(minuterie[id]);pousser(id)}});
// Un onglet caché attend qu'on y revienne : rien ne se calcule pour personne.
w.addEventListener('storage',e=>{if((e.key===CLE||e.key===null)&&!document.hidden)voir()});w.addEventListener('pageshow',e=>{if(e.persisted)voir()});

async function brancher(){
  if(!w.claude?.use)return;let db,user;try{[db,user]=await Promise.all([w.claude.use('db'),w.claude.use('user')])}catch{return}
  const id=db&&user?await user.id():null;if(!id)return;col=db.collection('data/users/'+id);
  col.onSnapshot(s=>{
    if(s.metadata.fromCache)return;relire();lieu='compte';const vus=new Set();
    for(const q of s.docs){const d=q.data();if(!d?.plan)continue;if(S[q.id]){col.doc(q.id).delete().then(()=>{relire();delete S[q.id];garder()},()=>{});continue}
      vus.add(q.id);const l=P[q.id];if(!l||d.maj>l.maj){P[q.id]={...JSON.parse(JSON.stringify(d)),sync:d.maj}}else if(l.maj>d.maj)plus_tard(q.id);else l.sync=d.maj}
    for(const k in P)if(!vus.has(k)){if(P[k].sync&&P[k].sync===P[k].maj&&k!==courant)delete P[k];else{P[k].sync=0;plus_tard(k)}}
    garder();avertir(change()?'recharge':'liste');
  },()=>{col=null;lieu='appareil';avertir('liste')});
}

const api={
  ouvrir(cb){avertir=cb;const d=relire();courant=d&&P[d.courant]?d.courant:null;noter(courant,null);brancher()},
  get courant(){return courant&&P[courant]?{id:courant,...P[courant]}:null},
  get lieu(){return lieu},ditJour,
  liste:()=>{relire();return Object.entries(P).map(([id,p])=>({id,...p})).sort((a,b)=>b.maj-a.maj)},
  // Le plan ouvert, tel que la page vient de le lire : d'une version de la page à l'autre, un même plan peut se ranger autrement, avec un champ de plus.
  // Tant qu'on n'y change rien, ce n'est pas une modification : il garde sa date, et une version plus récente venue d'ailleurs l'emporte.
  depart(t){noter(courant,t)},
  // Enregistre le plan ouvert ; en crée un au premier contour. Supprimé dans un autre onglet, il ne revient que si on le change encore ici, sous son nom.
  // Changé là-bas et ici sans qu'on ait pu le relire, il se garde en deux plans : rien ne s'efface en silence.
  sauver(plan,aire){relire();const t=JSON.stringify(plan);if(courant&&lu?.id===courant&&lu.t===t)return;
    if(!P[courant]){if(!plan.forme)return;const nom=courant&&lu?.id===courant?lu.nom:'Plan du '+jour();courant=neuf();P[courant]={nom:libre(nom),maj:0,plan:null,aire:0}}
    let p=P[courant],deux=false;if(p.maj){const b=JSON.stringify(p.plan);if(b===t){noter(courant,t);return}
      if(lu?.id===courant&&b!==lu.b){const{src,sq,sr,...q}=p;deux=true;courant=neuf();p=P[courant]={...q,nom:libre(p.nom),sync:0}}}
    p.plan=JSON.parse(t);p.aire=aire;p.maj=Date.now();noter(courant,t);garder();if(col)plus_tard(courant);avertir(deux?'copie':'nom')},
  choisir(id){relire();if(!P[id])return null;courant=id;garder();return P[id].plan},
  nouveau(){relire();courant=lu=null;garder()},
  renommer(id,nom){relire();nom=nom.trim().slice(0,60);if(!nom||!P[id])return;P[id].nom=nom;P[id].maj=Date.now();garder();if(col)plus_tard(id)},
  dupliquer(id){relire();const p=P[id];if(!p)return null;const n=neuf(),{src,sq,sr,...q}=JSON.parse(JSON.stringify(p));P[n]={...q,nom:libre(p.nom+', copie'),maj:Date.now(),sync:0};garder();if(col)plus_tard(n);return n},
  // Un plan venu d'un lien : s'il est déjà ici, on rouvre celui qu'on a. Sinon il s'ajoute, sans rien remplacer. Rend son numéro et, si l'on avait
  // déjà une version du même plan, celle-là, si l'on y a touché ici, et si celle qui arrive est plus récente. Le même lien rouvert se reconnaît aussi
  // à sa date : le texte gardé ici peut venir d'une page d'avant, qui le rangeait autrement.
  recevoir(nom,plan,aire,de,quand){const t=JSON.stringify(plan);de=sain(de);relire();const a=de&&api.liste().find(p=>p.id===de||p.src===de),touche=!!a&&(a.id===de||a.maj!==a.sr),
      d=Object.keys(P).find(k=>JSON.stringify(P[k].plan)===t)||(a&&quand>0&&quand===(touche?a.maj:a.sq)?a.id:null);if(d){courant=d;noter(d,t);garder();return{id:d}}
    const id=neuf(),maj=Date.now();
    P[id]={nom:libre(String(nom||'Plan reçu').trim().slice(0,60)||'Plan reçu'),maj,plan:JSON.parse(t),aire,sync:0,...(de?{src:de,sq:quand>0?quand:maj,sr:maj}:{})};
    courant=id;noter(id,t);garder();if(col)plus_tard(id);return{id,ancien:a?{id:a.id,maj:a.maj,touche}:null,recente:!a||!(quand<(touche?a.maj:a.sq))}},
  // La version qui arrive prend la place et le nom de l'ancienne. Rend de quoi revenir en arrière.
  remplacer(vieux,id){relire();const v=P[vieux],n=P[id];if(!v||!n||vieux===id)return null;const nom=n.nom,ouvert=courant;clearTimeout(minuterie[vieux]);delete P[vieux];n.nom=v.nom;n.maj=n.sr=Date.now();S[vieux]=1;garder();
    if(col){plus_tard(id);col.doc(vieux).delete().then(()=>{relire();if(!P[vieux]){delete S[vieux];garder()}},()=>{})}
    return()=>{relire();delete S[vieux];P[vieux]={...v,sync:0};if(P[id]){P[id].nom=nom;P[id].maj=P[id].sr=Date.now()}courant=P[ouvert]?ouvert:vieux;garder();if(col){plus_tard(vieux);plus_tard(id)}}},
  exporter:()=>(relire(),Object.entries(P)).map(([id,{nom,maj,aire,plan,src,sq,sr}])=>({id,nom,maj,aire,plan,...(src?{src,sq,sr}:{})})),
  // Une sauvegarde : ce qui manque s'ajoute ; un plan déjà ici n'est remplacé que par une version plus récente.
  importer(l){relire();let ajout=0,maj=0;for(const q of l){const id=typeof q?.id==='string'&&/^[\w-]{1,60}$/.test(q.id)?q.id:neuf(),m=Number.isFinite(q?.maj)?q.maj:Date.now();if(!q?.plan?.forme||typeof q.plan!=='object')continue;const t=JSON.stringify(q.plan);if(P[id]?P[id].maj>=m:Object.values(P).some(p=>JSON.stringify(p.plan)===t))continue;P[id]?maj++:ajout++;delete S[id];
      P[id]={nom:P[id]?String(q.nom||'Plan').slice(0,60):libre(String(q.nom||'Plan').slice(0,60)),maj:m,aire:Number.isFinite(q.aire)?q.aire:0,plan:JSON.parse(JSON.stringify(q.plan)),sync:0,...(sain(q.src)?{src:q.src,sq:+q.sq||m,sr:+q.sr||0}:{})};if(col)plus_tard(id)}garder();return{ajout,maj}},
  supprimer(id){relire();if(!P[id])return;clearTimeout(minuterie[id]);delete P[id];if(courant===id)courant=lu=null;S[id]=1;garder();if(col)col.doc(id).delete().then(()=>{relire();delete S[id];garder()},()=>{})}
};
w.Projets=api;
})(window);
