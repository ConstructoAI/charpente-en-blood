// Le bordereau par formules de métré : les mesures du plan entrent dans les formules.
// Langage des formules : CEIL, FLOOR, ROUND, MIN, MAX, SUM, ABS, IF, et comparaisons qui valent 1 ou 0.
(function(racine){
'use strict';
const ARITE={IF:[3,3],ABS:[1,1],CEIL:[1,1],FLOOR:[1,1],ROUND:[1,2],MIN:[1,99],MAX:[1,99],SUM:[1,99]},rond=x=>Math.floor(x+.5);
const FAIRE={IF:a=>a[0]&&!Number.isNaN(a[0])?a[1]:a[2],ABS:a=>Math.abs(a[0]),CEIL:a=>Math.ceil(a[0]-1e-9),FLOOR:a=>Math.floor(a[0]),ROUND:a=>a.length>1?rond(a[0]*10**a[1])/10**a[1]:rond(a[0]),MIN:a=>Math.min(...a),MAX:a=>Math.max(...a),SUM:a=>a.reduce((s,v)=>s+v,0)};
const OP={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>b===0?NaN:a/b,'>':(a,b)=>+(a>b),'<':(a,b)=>+(a<b),'>=':(a,b)=>+(a>=b),'<=':(a,b)=>+(a<=b),'=':(a,b)=>+(a===b),'==':(a,b)=>+(a===b),'<>':(a,b)=>+(a!==b),'!=':(a,b)=>+(a!==b)};
const memoire=new Map();
// Transforme une formule en fonction de ses variables.
function lire(src){
  if(memoire.has(src))return memoire.get(src);
  const J=src.match(/\d*\.?\d+|[A-Za-z_]\w*|>=|<=|==|!=|<>|[-+*/(),<>=]|\S/g)||[];let i=0;
  const niveau=(ops,suivant)=>()=>{let g=suivant();while(ops.includes(J[i])){const o=OP[J[i++]],a=g,b=suivant();g=v=>o(a(v),b(v))}return g};
  const attendre=c=>{if(J[i++]!==c)throw new Error('« '+c+' » attendu : '+src)};
  const primaire=()=>{const t=J[i++];if(t===undefined)throw new Error('formule incomplète : '+src);
    if(/^[\d.]/.test(t)){const n=+t;return()=>n}
    if(t==='('){const g=expression();attendre(')');return g}
    if(/^[A-Za-z_]/.test(t)){
      if(J[i]!=='(')return v=>v[t]===undefined?NaN:+v[t];
      const f=t.toUpperCase(),a=[];i++;if(J[i]!==')'){a.push(expression());while(J[i]===','){i++;a.push(expression())}}attendre(')');
      if(!ARITE[f]||a.length<ARITE[f][0]||a.length>ARITE[f][1])throw new Error('fonction '+t+' : '+src);return v=>FAIRE[f](a.map(g=>g(v)))}
    throw new Error('« '+t+' » inattendu : '+src)};
  const unaire=()=>{if(J[i]==='-'){i++;const g=unaire();return v=>-g(v)}if(J[i]==='+'){i++;return unaire()}return primaire()};
  const expression=niveau(['>=','<=','==','!=','<>','>','<','='],niveau(['+','-'],niveau(['*','/'],unaire)));
  const g=expression();if(i<J.length)throw new Error('« '+J[i]+' » en trop : '+src);memoire.set(src,g);return g;
}
const evaluer=(formule,valeurs)=>lire(formule)(valeurs);

// Facteur de pente des formules, pour une surface mesurée en élévation.
const PENTE={3:4.123,4:3.162,5:2.6,6:2.236,7:1.985,8:1.803,9:1.667,10:1.562,11:1.48,12:1.414};
const RIEN={long:0,murs:0,comble:0,dalle:0,seche:0,gypse:{long:0,faces:0,plafond:0}};
const somme=(t,f)=>t.reduce((s,v)=>s+f(v),0),petites=t=>somme(t,l=>l<=5?l:0),grandes=t=>somme(t,l=>l>5?l:0);

// Les formules des murs extérieurs, de leur lisse, de leurs pignons et de leur isolant sont écrites pour des 2 × 6. Avec des murs en 2 × 4, leur compte reste :
// le bois change de grosseur, le reste garde son nom, et chaque article est à confirmer.
const EN_2X6=new Set(['3.05.01','3.06.01','3.06.02','3.08.01','3.14.06','3.14.07']),
  en2x4=l=>{const bois=l.nom.startsWith('2 × 6 ');return bois||/^Laine|2 × 6/.test(l.nom)?{...l,nom:bois?l.nom.replace('2 × 6','2 × 4'):l.nom,plus:'formule écrite pour des murs en 2 × 6, à confirmer',doute:1}:l};

// `m` : mesures en pieds et pieds carrés, par niveau (sous-sol, rez-de-chaussée, étages), puis le toit.
// Rend les groupes du bordereau dans l'ordre des calques, et les questions que les formules laissent ouvertes.
function bordereau(D,m){
  const groupes=[],questions=[];
  const calque=(code,suite,...jeux)=>{
    const[nom,id]=D.calques[code],r=D.recettes[id],L=r.l.map(([p,u,f,regle])=>({nom:p,u,regle,q:0}));
    // Une quantité fixe par section, « toujours 3 lames », ne se répète pas quand la section a plusieurs toits ou plusieurs hauteurs de mur.
    for(const v of jeux)r.l.forEach((l,k)=>{const q=evaluer(l[2],{...r.d,...v});if(q>0&&Number.isFinite(q))L[k].q=/\) \* \(\d+\)$/.test(l[2])?Math.max(L[k].q,q):L[k].q+q});
    // Une question encore ouverte ne compte pas pour un oui : ce qui en dépend reste à confirmer, avec ce qu'un oui demanderait.
    const ouvertes=Object.keys(r.d).filter(k=>r.d[k]===-1&&jeux.length&&!jeux.some(v=>v[k]!=null));
    for(const k of ouvertes)r.l.forEach((l,i)=>{const[non,oui]=[0,1].map(x=>evaluer(l[2],{...r.d,...jeux[0],[k]:x}));if(non!==oui){L[i].q=Math.max(non,oui);L[i].ouverte=true}});
    const pleines=L.filter(l=>l.q>0),q=l=>/^À (RÉPONDRE|VALIDER)/.test(l.nom);
    for(const l of pleines.filter(q))questions.push({code,texte:l.nom.replace(/^À (RÉPONDRE|VALIDER) : /,''),regle:l.regle});
    const lignes=pleines.filter(l=>!q(l)).map(m.murs===4&&EN_2X6.has(code)?en2x4:l=>l);if(lignes.length)groupes.push({code,titre:`${code} ${suite||nom}`,lignes});
  };
  // Un bâtiment non chauffé ne reçoit ni isolant, ni pare-vapeur de mur, ni gypse.
  const froid=m.chauffe===false;
  const tete=t=>({largeur_ouverture_2plis:petites(t),largeur_ouverture_3plis:grandes(t)});
  for(const n of m.niveaux){
    const b=n.sorte==='sous-sol',e=n.sorte==='etage',ou=e?', '+n.nom:'';
    // Les pièces non chauffées : ce qui sort de l'isolation, et le gypse du garage, compté à part. Tout à zéro quand il n'y en a pas.
    const F=n.froid||RIEN,g_=F.gypse,isole=n.perimetre-F.long,comble=n.comble-F.comble;
    if(b){
      calque('3.01.02','',{perimetre_fondation:n.semelle||n.perimetre,perimetre_fondation_nb_points:n.coins});
      const B={perimetre_fondation_mur:n.perimetre,perimetre_fondation_mur_nb_points:n.coins,hauteur_mur_fondation:n.hauteur};
      for(const p of n.boites||[]){const c=[16,20,24,28,32].find(c=>p<=c+1e-9);if(c)B['longueur_boite_fenetre_nb_v'+c]=(B['longueur_boite_fenetre_nb_v'+c]||0)+1;else questions.push({code:'3.02.01',texte:'une fenêtre de cave dépasse 32 pi de pourtour',regle:'À chiffrer à la main.'})}
      calque('3.02.01','Fondation, mur',B)}
    if(n.dalle){calque('3.01.01','Pierre sous la dalle',{surface_dalle:n.dalle});if(!n.froid||n.dalle-F.dalle>.5)calque('3.17.02',froid?'Pare-vapeur sous la dalle':b?'':'Dalle du rez-de-chaussée, isolant et pare-vapeur',{surface_dalle:n.dalle-F.dalle,...(froid?{type_isolant_dalle:0}:{})});if(F.seche>.5)calque('3.17.02','Pare-vapeur sous la dalle des pièces non chauffées',{surface_dalle:F.seche,type_isolant_dalle:0})}
    if(n.porteurs.length)calque('3.03.01',`Mur porteur, ${n.nom}`,...n.porteurs.map(p=>({longueur_mur_unitaire:p.l,hauteur_mur_porteur:p.h||n.hauteur,type_bois:p.e,sur_beton:p.beton?1:0,...tete(p.ouv)})));
    if(n.plancher)e?calque('3.05.02','Plancher'+ou,{surface_sous_plancher_etage:n.plancher.aire,surface_sous_plancher_etage_perimetre:n.plancher.perimetre}):calque('3.05.01','',{surface_plancher_rdc:n.plancher.aire,surface_plancher_rdc_perimetre:n.plancher.perimetre});
    if(!b){
      // Des murs de hauteurs différentes se comptent chacun à la sienne ; un mur en angle se commande à sa plus haute.
      calque(e?'3.06.02':'3.06.01',e?'Mur extérieur'+ou:'',...(n.murs||[{l:n.perimetre,coins:n.coins,h:n.hauteur}]).map((w,i)=>({perimetre_murs_ext_rdc:w.l,perimetre_murs_ext_rdc_nb_points:w.coins,hauteur_mur:w.h,...(i?{}:{nb_fenetres_rdc:n.fenetres.length,nb_portes_rdc:n.portes.length,...tete(n.linteaux||[...n.fenetres,...n.portes])})})));
      if(!froid&&(!n.froid||isole>.05))calque(e?'3.14.07':'3.14.06',e?'Isolation des murs'+ou:'',{perimetre_murs_ext_rdc:isole,perimetre_murs_ext_etage:isole,hauteur_mur:F.long?(n.perimetre*n.hauteur-F.murs)/isole:n.hauteur})}
    // Sous un toit, le plafond s'isole ; sous un plancher, il reste de poutrelles. Un niveau peut avoir les deux.
    const sous=n.plafond-g_.plafond-comble;if(!froid){if(comble>.5)calque('3.14.02',e&&sous>.5||n.sorte==='rdc'&&sous>.5?'Isolation du plafond, '+n.nom:'',{surface_plafond_rdc:comble,pente:0});if(sous>.5)calque('3.14.03','Plafond de poutrelles, '+n.nom,{surface_plafond_sous_sol:sous,pente:0});if(g_.plafond>.5)calque('3.14.03','Plafond du garage, fourrures',{surface_plafond_sous_sol:g_.plafond,pente:0})}
    // Chaque cloison se compte à sa hauteur ; les portes escamotables, une seule fois.
    if(n.cloisons.l>0){const jeux=(s,h)=>(n.cloisons.murs||[{...n.cloisons,h:n.hauteur}]).map((w,i)=>({['longueur_'+s]:w.l,[`longueur_${s}_nb_points`]:w.points,['hauteur_'+h]:w.h,nb_pocketdoor:i?0:n.cloisons.escamotables||0}));
      if(b)calque('3.20.01','',...jeux('div_interieur','div_interieur'));
      else if(e)calque('3.19.02','Divisions intérieures'+ou,...jeux('div_int_etage','div_int_etage'));
      else calque('3.19.01','',...jeux('div_int_rdc','div_int_rdc'))}
    // Un calque par escalier : chacun a ses limons et ses marches.
    const E=[n.escalier].flat().filter(Boolean);if(E.length)calque(b?'3.21.01':'3.21.03',b?'':e?`Escalier${E.length>1?'s':''}`+ou:'',...E.map(h=>({hauteur_escalier_po:h})));
    if(n.palier)calque('3.21.02','Palier, '+n.nom,{surface_palier:n.palier});
    if(froid)continue;
    // Gypse : les cloisons et les murs porteurs, des deux côtés.
    const d=n.cloisons.l+somme(n.porteurs,p=>p.l),k=b?['3.25.01','3.25.02']:e?['3.25.05','3.25.06']:['3.25.03','3.25.04'],g=b?'ss':e?'etage':'rdc';
    const gypse=(ou_,p,d,plafond)=>{if(!n.froid||p+d>.05)calque(k[0],ou_&&`Gypse${ou_}, murs`,{['perimetre_murs_'+g]:p,hauteur_mur:n.hauteur,longueur_div_interieur:d,longueur_div_int_rdc:d,longueur_div_int_etage:d});
      if(!n.froid||plafond>.05)calque(k[1],ou_&&`Gypse${ou_}, plafond`,{[b?'surface_gyproc_plafond_ss':'surface_plafond_'+g]:plafond,pente:0})};
    gypse(e?ou:'',n.perimetreInt-g_.long,d-g_.faces/2,n.plafond-g_.plafond);if(g_.long+g_.faces+g_.plafond>.5)gypse(' du garage',g_.long,g_.faces/2,g_.plafond);
  }
  if(m.pignons.aire>0)calque('3.08.01','',{surface_murs_pignon:m.pignons.aire,perimetre_pignon:m.pignons.perimetre});
  // Chaque toit a sa pente. Le barème s'arrête à 12/12 : le bas d'une mansarde y entre à 12/12, avec ce qu'il faut de plan pour redonner son aire réelle.
  const total=f=>somme(m.toits,f),facia=T=>T.egouts+T.rives,P=T=>Math.min(12,T.pente),S=T=>T.aire/PENTE[P(T)],raides=[...new Set(m.toits.map(T=>T.pente).filter(p=>p>12))].map(p=>p+'/12').join(' et '),suite=c=>raides&&`${D.calques[c][0]}, ${raides} compté à son aire réelle`;
  calque('3.09.01',suite('3.09.01'),...m.toits.map(T=>({surface_toiture:S(T),pente:P(T),longueur_facia:facia(T)})));
  calque('3.13.01',suite('3.13.01'),...m.toits.map(T=>({surface_toiture:S(T),pente:P(T),longueur_facia:facia(T),longueur_faite:T.faite+T.aretiers,longueur_noue:T.noues,longueur_bas_toiture:T.egouts})));
  calque('3.22.01','',{nb_ouvertures_total:somme(m.niveaux,n=>n.fenetres.length+n.portes.length)});
  calque('3.28.00','',{longueur_depart:m.depart,longueur_facia:total(facia),perimetre_soffite:total(T=>T.egouts),surface_fourrure:m.revetement});
  const R=m.reponses||{};calque('3.00.01','',{surface_toit_vraie:total(T=>T.aire),toit_tole:0,galerie_sur_equerre:0,...(R.canexel!=null?{canexel:R.canexel}:{}),...(R.trappes!=null?{nb_trappes:R.trappes}:{})});
  groupes.sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
  // À la lecture : la pierre donnée en mètres cubes et en tonnes ne fait qu'une ligne, des clous comptés un à un se nomment ainsi,
  // et le temps de pose se range à part des matériaux.
  const temps=[];for(const g of groupes){for(const l of g.lignes){const n=l.nom.replace(/ \(tonnes\)$/,''),o=n!==l.nom&&g.lignes.find(q=>q.nom===n);if(o){o.plus=`soit ${Math.round(l.q)} t`;l.q=0}else if(l.u==='un'&&l.q>=1000&&/^clou/i.test(l.nom))l.u='clous';else if(l.u==='h'){temps.push({...l,nom:`${l.nom.replace(/^Temps (de )?/,'').replace(/^./,c=>c.toUpperCase())}, ${g.titre}`});l.q=0}}g.lignes=g.lignes.filter(l=>l.q>0)}
  for(let i=groupes.length-1;i>=0;i--)if(!groupes[i].lignes.length)groupes.splice(i,1);
  if(temps.length)groupes.push({code:'',titre:'Temps, à part des matériaux',lignes:temps});
  return{groupes,questions};
}
const api={evaluer,bordereau};
if(typeof module!=='undefined')module.exports=api;else racine.Formules=api;
})(typeof window!=='undefined'?window:globalThis);
