// La conformité au Code : ce que le plan respecte, ce qui le contredit, et ce qu'un dessin ne peut pas dire. Des fonctions pures, qui reçoivent un dossier de
// mesures bâti par la page et rendent des points ; à la fin, leurs pages de PDF. Tout est en pouces, les aires en pouces carrés.
// Sources : CNB 2020, division B, partie 9, puis le Règlement du Québec (Gazette officielle du 2 avril 2025), qui l'emporte quand les deux diffèrent. Les fiches
// techniques de GCR sont citées par leur numéro ; la règle est dite dans nos mots, leur texte ne se reproduit pas.
(function(racine){
'use strict';
const noeud=typeof module!=='undefined',D=noeud?require('./dessin.js'):racine.Dessin,Normes=noeud?require('./normes.js'):racine.Normes;
const THEMES=['Champ d’application','Pièces et fenêtres','Portes et sorties','Escaliers et garde-corps','Garage','Avertisseurs','Logements','Murs','Planchers et poutres','Toit','Fondation','Énergie','Terrain'],
 [CHAMP,PIECES,PORTES,ESCALIERS,GARAGE,ALARMES,LOGEMENTS,MURS,PLANCHERS,TOIT,FONDATION,ENERGIE,TERRAIN]=THEMES;
const nf=(v,d=0)=>new Intl.NumberFormat('fr-CA',{maximumFractionDigits:d,minimumFractionDigits:d}).format(v),mm=v=>v/25.4,M2=1550.0031,pi2=v=>`${nf(v/144,v<1440?1:0)} pi²`;
// Une limite du Code, du millimètre au seizième, arrondie du côté sévère : vers le haut pour un minimum, vers le bas pour un maximum. Un minimum à moins d'un
// dixième de pouce sous une mesure ronde prend cette mesure : 4 po pour 100 mm, 30 po pour 760 mm, et 89 mm sont les 3 1/2 po d'un 2 × 4.
const haut16=v=>{const d=Math.ceil(mm(v)*2-.01)/2;return d-mm(v)<.1?d:Math.ceil(mm(v)*16-.02)/16},bas16=v=>Math.floor(mm(v)*16+.02)/16,mini=v=>`${D.pouces(haut16(v))} (${nf(v)} mm)`,maxi=v=>`${D.pouces(bas16(v))} (${nf(v)} mm)`,
 minip=v=>`${D.pieds(haut16(v))} (${nf(v/1000,v%100?2:1)} m)`,maxip=v=>`${D.pieds(bas16(v))} (${nf(v/1000,v%100?2:1)} m)`;
const liste=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' et '+l.at(-1),s_=n=>n>1?'s':'',arr=v=>Math.round(v*16)/16;

// Degrés-jours sous 18 °C (tableau C-2 du CNB), en dizaines, dans l'ordre de `Normes.VILLES`.
const DJ='462 580 616 513 602 528 444 442 450 473 442 540 490 445 475 450 454 444 625 440 470 450 495 550 460 452 488 455 461 508 450 615 610 438 915 472 855 799 540 516 550 518 464 450 442 505 499 449 490 473 620 528 551 537 532 525 509 420 447 430 443 427 420 447 490 540 448 510 606 920 508 510 520 510 507 470 530 538 575 455 605 605 570 570 565 565 450 585 552 450 445 445 482 440 452 539 446 440 855 618 620 505 488 470 470 455 485 460 545 502 450 512 482 490 618 480 450 445 490 555 482 465 470'.split(' ').map(v=>v*10),
 VILLES=[...Normes.VILLES.keys()],degres=ville=>DJ[VILLES.indexOf(ville)]??null;
// Résistances thermiques totales demandées (tableaux 9.36.2.6.-A et 9.36.2.8.-A du Québec), en RSI, puis en R : moins de 6000 degrés-jours, 6000 et plus.
const froid=dj=>(dj??0)>=6000,R=v=>{const r=Math.round(v*5.678*2)/2;return`RSI ${nf(v,2)} (R-${nf(r,r%1?1:0)})`},EXIGE=dj=>froid(dj)?{murs:5.11,plafond:9,plancher:5.2,beton:2.99,dalle:.88}:{murs:4.31,plafond:7.22,plancher:5.2,beton:2.99,dalle:.88};

// Ce que la partie regardée de la maison doit recevoir, avec ou sans l'ouvrage nommé.
const isolants=(d,dalle)=>{const e=EXIGE(d.dj);return[...(d.niveaux.some(n=>!n.ss)?[`murs ${R(e.murs)}`]:[]),...(d.toit?[`plafond ${R(e.plafond)}`]:[]),...(d.beton?[`murs de fondation ${R(e.beton)}`]:[]),...(dalle&&(d.beton||d.dalle)?[`dalle ${R(e.dalle)}`]:[])]};

// Ce que les finis prennent sur la hauteur d'une pièce : gypse et fourrures au plafond, 1 1/4 po, et 3/4 po de plancher.
const FINIS=2;
// Ce que le cadre et le châssis prennent à une fenêtre, sur sa largeur et sur sa hauteur brutes : une valeur prudente, qui varie avec le modèle.
const CHASSIS=6;
// La part de vitre d'une ouverture brute, au plus bas.
const VITRE=.6;
const SORTIE={aire:.35*M2,cote:mm(380)};
// Ce qu'une fenêtre dégage une fois ouverte : `max`, l'ouverture brute ; `battante` et `coulissante`, une estimation.
function degagement({l,h}){const v=(a,b)=>({aire:Math.max(0,a)*Math.max(0,b),ok:a>=SORTIE.cote&&b>=SORTIE.cote&&a*b>=SORTIE.aire});return{max:v(l,h),battante:v(l-CHASSIS,h-CHASSIS),coulissante:v(l/2-CHASSIS/2,h-CHASSIS)}}
const ouverture=b=>`${D.pieds(arr(b.l))} × ${D.pieds(arr(b.h))}`,exterieure=b=>b.sorte==='porte'||b.sorte==='patio';
// Une porte intérieure arrive au pouce, et le Code compte en millimètres : 24 po valent ses 610 mm.
const large=(n,v)=>n>=mm(v)-.05;

// Ce qu'un nom de pièce dit de son usage : `principale`, celles à qui le Code permet 2,1 m sous plafond ; `sejour`, celles où il veut du jour ; `amenagee`, celles
// où l'on vit, par opposition à un rangement ou à une salle mécanique ; `loger`, celles qui font un logement : une salle de toilettes n'y suffit pas.
function usage(nom=''){const n=nom.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/’/g,"'"),t=r=>r.test(n),bain=t(/salles? de bain|salle d'eau|toilette|salle de douche/),sejour=t(/salon|sejour|familiale|vivoir/),corridor=t(/^(corridor|couloir)/),cuisine=/cuisin/.test(n.replace(/arriere[- ]cuisine|cuisine (d'ete|exterieure)/g,'')),
  chambre=t(/^chambre(?!\s+(froide|m[e]canique|electrique|forte))/),principale=chambre||bain||sejour||t(/cuisin|salle a manger|buanderie/);return{bain,sejour,corridor,cuisine,principale,loger:chambre||sejour||cuisine||t(/salle a manger|dortoir|studio|loft/),amenagee:principale||t(/bureau|jeux?\b|cinema|loisir|gym|entrainement|atelier|entree|vestibule/)}}

// La grandeur d'une semelle : « 20 × 8 po ».
const semelleDe=s=>`${D.pouces(s.l).replace(/ po$/,'')} × ${D.pouces(s.ep)}`;
// Deux étages, ou une zone sismique : le Code veut aussi un boulon près de chaque bout (9.23.6.1. 3) et 4)).
const serre=d=>d.etages>1||d.sa>.7;
// Un garage, une remise ou un atelier d'un étage, détaché, de 55 m² ou moins.
// Une rangée : toutes les cuisines au même niveau et, partout où un escalier monte, un pour chacune au moins.
const rangee=d=>{const C=d.cuisines||[],E=d.niveaux.map(n=>n.escs?.length||(n.esc?1:0)).filter(Boolean);return C.length>1&&new Set(C).size===1&&E.length>0&&Math.min(...E)>=C.length};
const secondaire=d=>!d.logement&&!d.commerce&&!d.existant&&d.etages===1&&!d.beton&&d.aire<=55*M2+1;

// La partie 9 s'arrête à trois étages et à 600 m² d'aire de bâtiment (division A, 1.3.3.3.) : au-delà, elle ne sert que de repère, et rien n'est « respecté ».
const AIRE=600*M2,tropGrand=d=>d.batiment>AIRE+1||d.etages>3,auMetre=v=>`${D.pieds(Math.round(v))} (${nf(v*.0254,1)} m)`;
// D'un point à un escalier, en longeant les murs ; et d'un escalier à l'autre, de centre à centre. Un escalier est un rectangle {x0, y0, x1, y1}.
const marche=([x,y],b)=>Math.max(b.x0-x,x-b.x1,0)+Math.max(b.y0-y,y-b.y1,0),entre=(a,b)=>Math.hypot(a.x0+a.x1-b.x0-b.x1,a.y0+a.y1-b.y0-b.y1)/2;
// Le tour d'un niveau, pied par pied : le point le plus loin des escaliers s'y trouve.
const tour=P=>P.flatMap((a,i)=>{const b=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/12));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])});
// Un corridor {x0, y0, x1, y1} : sa longueur, et ce qu'il y a au plus entre l'un de ses bouts et l'escalier le plus proche.
function bouts(c,E){const[a,b]=c.x1-c.x0>=c.y1-c.y0?['x0','x1']:['y0','y1'];return{long:c[b]-c[a],bout:E.length?Math.max(...[c[a],c[b]].map(v=>Math.min(...E.map(e=>Math.max(e[a]-v,v-e[b],0))))):null}}
// Chaque règle reçoit le dossier `d` et `pt(theme, id, etat, quoi, plan, exige, article, fiche, corrige)`. `etat` : `ok`, `faux` ou `voir`.
const REGLES=[
 // ── Champ d'application ──
 function champ(d,pt){if(tropGrand(d))pt(CHAMP,'partie-9','voir','Partie 9 du Code',`elle ne s’applique pas à ce bâtiment, de ${nf(d.batiment/M2)} m² (${pi2(d.batiment)}) d’aire et de ${d.etages} étage${s_(d.etages)}${d.grenier?', grenier compris':''}`,
  '600 m² et 3 étages au plus ; au-delà, ce sont les parties 3, 4, 5 et 6, à moins qu’un mur coupe-feu divise le bâtiment. Ce qui suit se compare à la partie 9, comme repère seulement : faites juger ce plan par un architecte et un ingénieur','division A, 1.3.3.2. à 1.3.3.4.')},
 // ── Pièces et fenêtres ──
 function plafonds(d,pt){if(!d.logement)return;const H=new Map(),limites=`${minip(2100)} au moins dans les pièces de séjour, les chambres et les salles de bain, ${minip(2300)} dans les autres pièces aménagées`;
  for(const n of d.niveaux){const loge=n.pieces.filter(p=>!p.garage);if(!loge.length||n.grenier)continue;
   const h=n.haut-FINIS;if(!n.ss)H.set(arr(h),[...(H.get(arr(h))||[]),n]);
   else{const libre=n.sousPoutre??n.haut,beton=[96,108].find(v=>v>d.beton.haut&&libre+v-d.beton.haut>=mm(2000));
    pt(PIECES,'plafond-sous-sol',libre>=mm(2000)?'ok':'faux','Sous-sol, hauteur libre',`${D.pieds(arr(libre))} ${n.sousPoutre==null?'sous les poutrelles':'sous la poutre'}`,`${minip(2000)} au moins, même sous les poutres et là où l’on circule`,'9.5.3.1.','',libre<mm(2000)&&beton?{cle:'beton',v:beton,dit:`murs de béton de ${beton/12} pi`}:null);
    const A=loge.filter(p=>p.amenagee);if(A.length)pt(PIECES,'plafond-amenage',h>=mm(2300)?'ok':h<mm(2100)?'faux':A.every(p=>p.principale)?'ok':'voir',`Pièces aménagées du sous-sol (${liste(A.map(p=>p.nom))})`,`${D.pieds(arr(h))} sous plafond une fois les finis posés`,limites,'9.5.3.1.')}
   if(n.bas.length)pt(PIECES,'murs-bas-'+n.k,'voir',`Mur${s_(n.bas.length)} bas ${liste(n.bas.map(b=>b.nom))}${n.du}`,`${D.pieds(arr(Math.min(...n.bas.map(b=>b.h))))} au plus bas`,`${minip(2100)} sous plafond sur une partie de la pièce, qui dépend de son usage`,'9.5.3.1.')}
  for(const[h,L]of H)pt(PIECES,'plafond-'+L[0].k,h>=mm(2300)?'ok':h>=mm(2100)?'voir':'faux',`Hauteur sous plafond ${liste(L.map(n=>n.du.trim()))}`.trim(),`${D.pieds(h)} une fois les finis posés`,limites,'9.5.3.1.')},
 // Le Québec dispense une chambre de sa fenêtre de sortie quand l'étage a sa propre porte vers l'extérieur : trop petite, elle reste alors à confirmer.
 function chambres(d,pt){for(const n of d.niveaux){const bonnes=new Map(),sortie=n.pieces.some(p=>!p.garage&&p.baies.some(exterieure));
  for(const p of n.pieces){if(!p.chambre||!p.baies.length)continue;const quoi=`${p.nom}${n.du}`,exige=`une ouverture dégagée de ${nf(.35*10.7639,1)} pi² (0,35 m²) au moins, dont aucun côté sous ${mini(380)}`,art='9.9.10.1. (Québec)';
   const porte=p.baies.find(exterieure);if(porte){pt(PIECES,'chambre-'+n.k+'-'+p.nom,'ok',quoi+', sortie',`une ${porte.sorte==='patio'?'porte-patio':'porte'} vers l’extérieur`,'une porte ou une fenêtre par où sortir','9.9.10.1. 1)');continue}
   const F=p.baies.filter(b=>b.sorte==='fenetre').map(b=>({b,...degagement(b)})).sort((a,b)=>b.battante.ok-a.battante.ok||b.coulissante.ok-a.coulissante.ok||b.battante.aire-a.battante.aire||b.max.aire-a.max.aire);if(!F.length)continue;
   const{b,max,battante,coulissante}=F[0],permis=sortie?' ; cet étage a sa propre porte vers l’extérieur, ce qui l’en dispense':'';
   if(battante.ok){const plan=`${ouverture(b)}, ${coulissante.ok?'battante ou coulissante':`battante (environ ${pi2(battante.aire)} dégagés ; coulissante, elle n’y suffirait pas)`}`;bonnes.set(plan,[...(bonnes.get(plan)||[]),{nom:p.nom,exige,art}])}
   else if(F.some(o=>o.max.ok))pt(PIECES,'chambre-'+n.k+'-'+p.nom,sortie?'ok':'voir',quoi+', fenêtre de sortie',`${ouverture(b)}, tout juste selon le modèle`,exige+permis,art);
   else pt(PIECES,'chambre-'+n.k+'-'+p.nom,sortie?'voir':'faux',quoi+', fenêtre de sortie',`${ouverture(b)}, soit ${pi2(max.aire)} même tout ouverte`,exige+permis,art);
   if(n.ss&&n.cote+b.bas<-.5)pt(PIECES,'margelle-'+p.nom,'voir',quoi+', margelle',`l’appui de la fenêtre est à ${D.pieds(arr(-n.cote-b.bas))} sous le sol`,`une margelle qui laisse ${mini(760)} libres devant la fenêtre`,'9.9.10.1. 3)')}
  for(const[plan,L]of bonnes)pt(PIECES,'chambre-'+n.k+'-'+L[0].nom,'ok',`${liste(L.map(o=>o.nom))}${n.du}, fenêtre${s_(L.length)} de sortie`,plan,L[0].exige+', selon la partie qui s’ouvre',L[0].art)}},
 function vitrage(d,pt){if(!d.logement)return;
  for(const n of d.niveaux){const loge=n.pieces.filter(p=>!p.garage&&!p.froid),verre=L=>L.reduce((s,p)=>s+p.baies.filter(b=>b.sorte==='fenetre'||b.sorte==='patio').reduce((t,b)=>t+b.l*b.h,0),0),aire=L=>L.reduce((s,p)=>s+p.aire,0),
    juger=(id,quoi,L,doux,plus='')=>{const v=verre(L),a=aire(L),m=v/a;pt(PIECES,id,m*VITRE>=.05?'ok':m>=.05||doux?'voir':'faux',quoi,`${pi2(v)} de fenêtres pour ${pi2(a)}, soit environ ${nf(m*VITRE*100,1)} % de vitre, cadres ôtés`,`5 % au moins, ${pi2(a*.05)}${plus}`,'9.7.2.3. (Québec)')};
   if(!loge.length)continue;
   if(!n.ss){juger('vitrage-'+n.k,`Lumière du jour${n.du}`,loge,n.existant||n.grenier,n.grenier?' ; celle d’un lanterneau, ou d’une lucarne ouverte sur la pièce, compte aussi':'');const S=loge.filter(p=>p.sejour&&!p.baies.some(b=>b.sorte!=='garage'));if(S.length)pt(PIECES,'jour-'+n.k,'voir',`${liste(S.map(p=>p.nom))}${n.du}`,'aucune fenêtre dessinée','du jour dans chaque pièce de séjour, au besoin par une grande ouverture vers une pièce éclairée','9.7.2.3. 1) et 4) (Québec)');continue}
   // Un logement d'un étage avec sous-sol : le sous-sol en est dispensé, sauf ses chambres. Plus haut, l'exception ne joue plus.
   const A=loge.filter(p=>p.amenagee),C=A.filter(p=>p.chambre&&p.baies.length);
   if(d.etages===1)for(const p of C)juger('vitrage-'+p.nom,`Lumière du jour, ${p.nom}${n.du}`,[p]);else if(A.length)juger('vitrage-sous-sol','Lumière du jour, pièces aménagées du sous-sol',A,true)}},
 function appuis(d,pt){if(!d.logement)return;
  for(const n of d.niveaux){const F=n.pieces.filter(p=>!p.garage).flatMap(p=>p.baies.filter(b=>b.sorte==='fenetre').map(b=>({...b,chambre:p.chambre}))).filter(b=>n.cote+b.bas>mm(1800)||b.bas<mm(900)&&n.cote+b.bas>mm(1800));if(!F.length)continue;
   const B=F.filter(b=>b.bas<mm(900)-.01),art='9.8.8.1. 4) et 5) (Québec)',f='FT-9.8.8.1. -01',bas=Math.min(...F.map(b=>b.bas));
   if(!B.length)pt(PIECES,'appuis-'+n.k,'ok',`Fenêtres${n.du} à plus de ${maxip(1800)} du sol`,`appui à ${D.pouces(arr(bas))} du plancher, ou plus haut`,`à ${mini(900)} ou plus, ni garde-corps ni limiteur d’ouverture`,art,f);
   else{const c=B.filter(b=>b.chambre).length;pt(PIECES,'appuis-'+n.k,'voir',`${B.length} fenêtre${s_(B.length)} basse${s_(B.length)}${n.du}`,`appui à ${D.pouces(arr(bas))} du plancher, à plus de ${maxip(1800)} du sol`,`sous ${mini(900)}, un garde-corps, ou une ouverture limitée à ${maxi(100)}${c?' ; dans une chambre, le limiteur se libère sans clé ni outil':''}`,art,f)}}},
 // ── Grenier aménagé ── Une pièce dans le toit : on n'y est debout que sur une partie du plancher, et ce que le plan n'y dessine pas se dit.
 function grenier(d,pt){const g=d.grenier;if(!g)return;const m2=v=>`${pi2(v*M2)} (${nf(v,v%1?1:0)} m²)`,e=EXIGE(d.dj),art='9.23.14.11.';
  if(d.logement){const a=g.debout/M2,F=g.fenetres.map(b=>({b,...degagement(b)})).sort((a,b)=>b.battante.ok-a.battante.ok||b.battante.aire-a.battante.aire)[0];
   pt(PIECES,'grenier-haut',a>=10?'ok':a>=2.2?'voir':'faux','Hauteur du grenier',a>.05?`${minip(2100)} sur ${pi2(g.debout)} du plancher, une fois les finis posés`:`${D.pieds(arr(g.haut-FINIS))} au plus, une fois les finis posés`,`${minip(2100)} depuis l’entrée de la pièce, sur ${m2(10)} dans un séjour, ${m2(4.9)} dans la chambre principale, ${m2(3.5)} dans une autre, ${m2(2.2)} dans une salle de bain ; ${minip(2300)} sur ${m2(2.2)} dans une autre pièce aménagée`,'9.5.3.1.');
   pt(PIECES,'grenier-sortie',F?.battante.ok?'ok':'voir','Grenier, si l’on y dort',F?`fenêtre de ${ouverture(F.b)}${F.battante.ok?', battante':', trop petite ou tout juste'}`:'aucune fenêtre dessinée',`une fenêtre ou une porte par où sortir, qui dégage ${nf(.35*10.7639,1)} pi² (0,35 m²) au moins, aucun côté sous ${mini(380)}`,'9.9.10.1. (Québec)')}
  pt(ESCALIERS,'grenier-escalier','voir','Escalier du grenier','aucun n’est dessiné',`${mini(d.logement?860:900)} de large et ${minip(d.logement?1950:2050)} d’échappée au moins ; sa trémie passe entre des fermes conçues pour elle : le fabricant la dessine avant de les bâtir`,'9.8.2.1., 9.8.2.2. et '+art);
  pt(PLANCHERS,'grenier-plancher','voir','Plancher du grenier',`${pi2(g.plancher)} portés par les entraits des fermes, de ${D.pouces(g.entrait)} au dessin`,`${d.logement?'1,9 kPa (40 lb/pi²) de surcharge, 1,4 kPa dans une chambre':'la surcharge que demande son usage'}, aux dessins scellés du fabricant`,art+' et tableau 4.1.5.3.','FT-9.23.14. -01');
  pt(PLANCHERS,'grenier-panneaux','voir','Sous-plancher du grenier','23/32 po (18,3 mm) sur des fermes aux 24 po','18,5 mm de contreplaqué, 19 mm de copeaux, ou la marque 1F24','tableaux 9.23.15.5.-A et -B');
  if(!d.chauffe)return;
  pt(TOIT,'grenier-rampants','voir','Rampants du grenier',`arbalétriers de ${D.pouces(g.arbaletrier)} au dessin, soit ${D.pouces(Math.max(0,arr(g.arbaletrier-haut16(63))))} d’isolant sous l’air`,`${d.logement?`${R(e.plafond)} en tout, `:''}${mini(63)} libres au-dessus de l’isolant et un passage d’air de l’égout au faîte : des arbalétriers plus hauts, ou un isolant de plus dessous`,`9.19.1.2.${d.logement?', 9.19.1.3. et tableau 9.36.2.6.-A (Québec)':' et 9.19.1.3.'}`);
  if(d.logement)pt(ENERGIE,'grenier-genoux','voir','Genoux du grenier',`${pi2(g.genoux)}, entre des poteaux de 3 1/2 po`,`${R(e.murs)} en tout, comme un mur extérieur, et l’étanchéité à l’air continue sous eux, entre les fermes`,'9.36.2.10. 12) et tableau 9.36.2.6.-A (Québec)')},
 // ── Portes et sorties ──
 function entree(d,pt){if(!d.logement)return;const P=d.niveaux.flatMap(n=>n.pieces.filter(p=>!p.garage).flatMap(p=>p.baies.filter(exterieure))),art='9.5.5.1.',E=P.filter(b=>b.sorte==='porte').sort((a,b)=>b.l-a.l)[0];
  if(!P.length){if(d.tout)pt(PORTES,'entree',d.existant?'voir':'faux','Porte d’entrée','aucune porte du logement ne donne dehors',d.existant?'une sortie vers l’extérieur, peut-être dans la partie existante':'une porte vers l’extérieur, de 32 po (810 mm) au moins','9.5.5.1. et 9.9.9.1.');return}
  if(!E){pt(PORTES,'entree','voir','Porte d’entrée','une porte-patio seulement','une porte de 32 po (810 mm) de large et de 6 pi 6 po (1 980 mm) de haut au moins',art);return}
  const l=E.l-2.5,h=E.h-2.5;pt(PORTES,'entree',large(l,810)&&large(h,1980)?'ok':'faux','Porte d’entrée',`${D.pouces(arr(l))} dans une ouverture de ${D.pouces(arr(E.l))}`,'32 po (810 mm) de large et 6 pi 6 po (1 980 mm) de haut au moins',art)},
 // Le plan dit où sont les portes, pas ce qu'elles ont de vitré.
 function verre(d,pt){if(!d.logement)return;const P=d.niveaux.flatMap(n=>n.pieces.filter(p=>!p.garage).flatMap(p=>p.baies.filter(exterieure))),p=P.filter(b=>b.sorte==='patio').length,e=P.length-p;if(!P.length)return;
  pt(PORTES,'verre','voir',`Verre de${P.length>1?'s portes extérieures':' la porte extérieure'}`,liste([...(e?[`${e} porte${s_(e)}`]:[]),...(p?[`${p} porte${s_(p)}-patio`]:[])]),`trempé, feuilleté ou armé dans une porte coulissante, dans un panneau de côté de plus de ${maxi(500)}, et dans une porte d’entrée vitrée sur plus de ${pi2(.5*M2)} (0,5 m²) dont le verre descend sous ${mini(900)} ; à l’entrée principale, un judas ou une vitre claire`,'9.6.1.4. et 9.7.2.1.')},
 // Un étage à plus d'un étage d'une sortie : il lui faut une grande fenêtre, ou un balcon. L'étage qui a sa propre cuisine est un logement, avec sa porte ; celui d'un
 // logement du haut peut avoir la sienne sur un escalier commun.
 function etages(d,pt){if(!d.logement||!d.tout)return;const C=new Set(d.cuisines),rang=n=>n.rang??(n.ss?-1:n.k),B=d.niveaux.filter(n=>n.pieces.some(p=>!p.garage&&p.baies.some(exterieure))),S=B.filter(n=>n.cote<=mm(1500)+.01);
  if(!S.length){if(B.length)pt(PORTES,'issue-haute','voir','Sortie la plus basse',`plancher à ${D.pieds(arr(Math.min(...B.map(n=>n.cote))))} du sol`,`à ${maxip(1500)} au plus, ou une porte qui donne sur un passage extérieur`,'9.9.9.1. 1)');return}
  for(const n of d.niveaux){if(!n.pieces.some(p=>!p.garage)||C.size>1&&C.has(n.k)||Math.min(...S.map(m=>Math.abs(rang(m)-rang(n))))<2)continue;const L=n.pieces.filter(p=>!p.garage).flatMap(p=>p.baies),F=L.filter(b=>b.sorte==='fenetre'&&b.bas<=mm(1000)&&n.cote+b.bas<=mm(7000)),
    va=(l,h)=>l>=mm(550)&&h>=mm(1000),exige=`une fenêtre qui dégage ${mini(550)} sur ${mini(1000)}, l’appui à ${maxip(1000)} au plus du plancher et à ${maxip(7000)} au plus du sol ; ou un accès direct à un balcon`,quoi=`Sortie${n.du}`,loin='à deux étages de la porte la plus proche';
   if(L.some(exterieure))pt(PORTES,'sortie-'+n.k,'ok',quoi,loin+', mais avec sa porte vers un balcon','un accès direct à un balcon, ou une grande fenêtre','9.9.9.1. 3)');
   else pt(PORTES,'sortie-'+n.k,F.some(b=>va(b.l-CHASSIS,b.h-CHASSIS))?'ok':F.some(b=>va(b.l,b.h))||C.size>1?'voir':'faux',quoi,F.length?`${loin} ; fenêtre de ${ouverture(F.sort((a,b)=>b.h-a.h)[0])}`:`${loin}, sans fenêtre assez basse`,exige,'9.9.9.1. 2)')}},
 // `sur` : la pièce d'où l'on entre. `large` y donne un corridor nommé, gypse posé ; 0, une chambre ou une salle de bain ; rien, une pièce qui peut servir de corridor.
 function interieures(d,pt){if(!d.logement)return;const P=d.niveaux.flatMap(n=>n.portes),C=P.filter(p=>p.chambre),B=P.filter(p=>p.bain),min=L=>Math.min(...L.map(p=>p.n));
  if(C.length){const m=min(C),F=C.filter(p=>!large(p.n,760)&&p.sur?.large>=mm(860));pt(PORTES,'porte-chambre',large(m,760)?'ok':large(m,610)&&!F.length?'voir':'faux','Portes des chambres',`${nf(m)} po${C.length>1?', la plus étroite':''}${F.length?`, et un corridor de ${D.pouces(arr(F[0].sur.large))}`:''}`,large(m,760)?'30 po (760 mm) au moins':'30 po (760 mm) au moins ; 24 po (610 mm) sur un corridor de 28 po (710 mm)','9.5.5.1.')}
  if(B.length){const m=min(B),g=Math.max(...B.map(p=>p.n)),G=new Map();
   // Chaque corridor qui dessert des salles de bain veut sa porte de 760 mm : la plus large de chacun est `n`.
   for(const{n,sur}of B)if(sur?.large!==0){const c=sur?.cle??'',o=G.get(c)||{...sur,n:0};o.n=Math.max(o.n,n);G.set(c,o)}
   const E=[...G.values()].filter(o=>!large(o.n,760)),F=E.filter(o=>o.large>=mm(860));
   if(!large(m,610))pt(PORTES,'porte-bain','faux','Portes des salles de bain',`${nf(m)} po`,'24 po (610 mm) au moins','9.5.5.1.');
   else if(F.length)pt(PORTES,'porte-bain','faux','Portes des salles de bain',liste(F.map(o=>`${nf(o.n)} po au plus sur « ${o.nom} »${o.du}, large de ${D.pouces(arr(o.large))}`)),'sur un corridor de 34 po (860 mm) ou plus, une porte de 30 po (760 mm) au moins','9.5.5.3.');
   else pt(PORTES,'porte-bain',E.some(o=>o.large==null)?'voir':'ok','Portes des salles de bain',large(g,760)&&!E.length?`une de ${nf(g)} po`:`${nf(E.length?Math.max(...E.map(o=>o.n)):g)} po, la plus large${E.some(o=>o.large==null)?' qui donne peut-être sur un corridor':', sans corridor de 34 po devant'}`,'24 po (610 mm) au moins ; sur un corridor de 34 po (860 mm) ou plus, une de 30 po (760 mm)','9.5.5.1. et 9.5.5.3.')}
  for(const n of d.niveaux)for(const p of n.pieces)if(p.corridor&&p.etroit){const l=p.etroit-1;pt(PORTES,'corridor-'+n.k+'-'+p.nom,l>=mm(860)?'ok':l>=mm(710)?'voir':'faux',`${p.nom}${n.du}`,`${D.pouces(arr(l))} une fois le gypse posé`,`${mini(860)} au moins${l>=mm(860)?'':' ; 28 po (710 mm) si son bout ne donne que sur des chambres et des salles de bain, avec une seconde sortie tout près'}`,'9.5.4.1.')}},
 // ── Escaliers et garde-corps ──
 // À partir de trois cuisines, un escalier sert à plus d'un logement, sauf dans une rangée où chacun a le sien : le Code le veut alors plus large, plus doux et plus haut.
 function escaliers(d,pt){const commun=(d.cuisines||[]).length>2&&!rangee(d),pour=commun?'commun à plusieurs logements : ':'',E=d.niveaux.flatMap(n=>n.escs.map(e=>({...e,k:n.k}))),f='FT-9.8.2. -01',pareils=new Map();
  // Ceux d'un même niveau qui sont pareils ne font qu'un point.
  for(const n of d.niveaux)n.escs.forEach((e,i)=>{const c=n.k+JSON.stringify(e),o=pareils.get(c)||{...e,k:n.k,i,nos:[],ou:` du ${n.nom} au ${e.vers}`,seul:n.escs.length<2};o.nos.push(String(i+1));pareils.set(c,o)});
  for(const e of pareils.values()){e.nom=(e.seul?'Escalier':e.nos.length>1?`Escaliers ${liste(e.nos)}`:`Escalier ${e.nos[0]}`)+e.ou;const p=(id,etat,quoi,plan,exige,art,...r)=>pt(ESCALIERS,id+'-'+e.k+(e.i?'-'+e.i:''),etat,`${e.nom}, ${quoi}`,plan,exige,art,f,...r);
   // Entre la largeur permise et celle qui laisse la place du gypse des deux côtés, la page a déjà son constat.
   if(e.large>=35.5)p('largeur',commun&&e.large-1<mm(900)?'voir':'ok','largeur',D.pouces(e.large),`${pour}${mini(commun?900:860)} au moins une fois le gypse posé`,'9.8.2.1.');
   const va=e.r>=mm(125)&&e.r<=mm(200)+.001&&e.giron>=mm(255)-.001&&e.giron<=mm(355),doux=e.r>=mm(125)&&e.r<=mm(180)+.001&&e.giron>=mm(280)-.001;
   p('marches',(commun?doux:va)?'ok':commun&&va?'voir':'faux','marches',`${nf(e.n)} contremarches de ${D.pouces(arr(e.r))}, giron de ${D.pouces(e.giron)}`,commun?`${pour}contremarches de ${mini(125)} à ${maxi(180)}, giron de ${mini(280)} au moins${doux?'':` ; ${maxi(200)} et ${mini(255)} s’il ne sert qu’à un logement`}`:`contremarches de ${mini(125)} à ${maxi(200)}, giron de ${mini(255)} à ${maxi(355)}`,'9.8.4.1. et 9.8.4.2.');
   p('echappee',commun?'voir':'ok','échappée',`trémie taillée pour 1 950 mm au-dessus du nez des marches`,`${pour}${minip(commun?2050:1950)} au moins`,'9.8.2.2.');
   const v=Math.max(...e.volees)*e.r;p('volee',v<=Normes.VOLEE+.01?'ok':'faux','volée',`${D.pieds(arr(v))} d’un palier à l’autre`,`${maxip(3700)} au plus sans palier`,'9.8.3.3.')
   if(e.palier)p('palier',Math.min(...e.palier)>=e.large-.01?'ok':'faux','palier',`${D.pieds(arr(e.palier[0]))} × ${D.pieds(arr(e.palier[1]))}`,`aussi large et aussi long que l’escalier, ${D.pouces(e.large)}`,'9.8.6.3.')}
  const n=E.filter(e=>e.n>2).length;if(!n)return;
  pt(ESCALIERS,'main-courante','voir',n>1?`Main courante des ${n} escaliers`:'Main courante de l’escalier',n>1?'plus de deux contremarches chacun':`${nf(E[0].n)} contremarches`,`une au moins, continue, de ${mini(865)} à ${maxi(1070)} au-dessus du nez des marches, et à ${mini(50)} du mur`,'9.8.7.1., 9.8.7.4. et 9.8.7.5.','FT-9.8.7. -01');
  const T=[...new Set(E.map(e=>e.vers))].map(v=>[v,E.filter(e=>e.vers===v).length]),trous=T.some(([,n])=>n>1)?`${E.length} trémies${T.length>1?`, ${liste(T.map(([v,n])=>`${n} au ${v}`))}`:` au ${T[0][0]}`}`:`${E.length>1?'une trémie':'la trémie'} ${liste(T.map(([v])=>`au ${v}`))}`;
  pt(ESCALIERS,'garde-corps','voir','Garde-corps',trous,`autour de chaque trémie et du côté ouvert des marches, ${mini(commun?1070:900)} de haut au moins${commun?', hors des logements':''}, sans jour de plus de ${maxi(100)}`,'9.8.8.1., 9.8.8.3. et 9.8.8.5.')},
 // Une porte haute au-dessus du sol : la galerie dessinée devant règle la question. Pour un étage sans balcon, la page a déjà son constat.
 function portesHautes(d,pt){if(!d.logement)return;for(const n of d.niveaux){const P=n.pieces.filter(p=>!p.garage).flatMap(p=>p.baies.filter(exterieure)),s=P.filter(b=>!b.galerie).length;if(P.length&&n.cote>mm(600)+.01&&!(s&&n.k))
   pt(ESCALIERS,'portes-hautes-'+n.k,s?'voir':'ok',`Palier des portes extérieures${n.du}`,`plancher à ${D.pieds(arr(n.cote))} du sol, ${s?`${s} porte${s_(s)} sans galerie dessinée`:`${n.k?'un balcon':'une galerie'} devant ${P.length>1?'chacune':'la porte'}`}`,`au-dessus de ${maxi(600)}, un palier bordé d’un garde-corps, ou une ouverture limitée à ${maxi(100)}`,'9.8.8.1. 1) et 3)')}},
 // Les terrasses et les balcons : la page a déjà ses constats ; ici, le garde-corps respecté.
 function terrasses(d,pt){for(const t of d.terrasses||[]){const h=t.haut,min=h<=mm(600)+.01?0:h<=mm(1800)+.01?900:1070;
   if(!min)pt(ESCALIERS,'garde-'+t.nom,'ok',`Garde-corps, ${t.nom}`,`platelage à ${D.pouces(arr(h))} du sol`,`aucun exigé jusqu’à ${maxi(600)}`,'9.8.8.1. 1)');
   else if(t.garde>=mm(min)-.2)pt(ESCALIERS,'garde-'+t.nom,'ok',`Garde-corps, ${t.nom}`,`${nf(t.garde)} po de haut, platelage à ${D.pieds(arr(h))} du sol`,min===900?`36 po (900 mm) au moins pour un seul logement, jusqu’à ${maxip(1800)} du sol`:'42 po (1 070 mm) au moins','9.8.8.1. et 9.8.8.3.');}},
 // Un commerce, un bureau ou un atelier : la page dit que ses règles sont ailleurs, plutôt que de le juger comme une maison.
 function commerce(d,pt){if(!d.commerce)return;const P=d.niveaux.flatMap(n=>n.pieces.flatMap(p=>p.baies.filter(exterieure))).length;
  pt(PORTES,'commerce','voir','Usage autre qu’un logement',`aucune pièce nommée pour loger ; ${P?`${P} porte${s_(P)}`:'aucune porte'} vers l’extérieur`,'le nombre de personnes selon l’usage ; deux issues par étage, ou une seule pour 60 personnes au plus dans un petit local ; un parcours sans obstacles','9.5.2.1., 9.9.1.3., 9.9.7.4. et 9.9.8.2.')},
 // ── Garage ──
 function garage(d,pt){const g=d.garage;if(!g)return;
  if(g.attenant){const S=g.portes.filter(p=>p.chambre),N=g.portes.filter(p=>p.nom&&!p.chambre);
   if(!S.length&&N.length&&N.length===g.portes.length)pt(GARAGE,'garage-porte','ok',`Porte${s_(N.length)} du garage vers la maison`,`vers ${liste([...new Set(N.map(p=>`« ${p.nom} »`))])}`,'jamais sur une pièce où l’on dort','9.10.13.15. 2)');
   else if(!S.length&&g.portes.length)pt(GARAGE,'garage-porte','voir','Porte du garage vers la maison','vers une pièce sans nom','jamais sur une pièce où l’on dort : nommez cette pièce pour le vérifier','9.10.13.15. 2)');
   pt(GARAGE,'garage-sol','voir','Sol du garage',pi2(g.aire)+' de dalle','un puisard ou une fosse de retenue au point bas, qui sert d’avaloir','9.35.2.2. et 3.7.2.6. 3) (Québec)')}
  const q=g.bas?.poteaux;if(q&&q.h<=q.hMax+.01)pt(GARAGE,'garage-poteaux','ok','Poteaux des murs du garage',`2 × ${q.g}, de ${D.pieds(arr(q.h))}, jusqu’à la dalle`,`${D.pieds(Math.floor(q.hMax))} de haut au plus sans appui`,'tableau 9.23.10.1.');
  if(g.haut)pt(GARAGE,'garage-haut',g.haut-1>=mm(2000)?'ok':'faux','Hauteur libre du garage',D.pieds(arr(g.haut-1)),`${minip(2000)} au moins`,'9.5.3.3.')},
 // ── Avertisseurs ──
 function avertisseurs(d,pt){const N=d.niveaux.filter(n=>n.ss||n.pieces.some(p=>!p.garage));if(!d.logement||!N.length)return;const c=N.reduce((s,n)=>s+n.pieces.filter(p=>p.chambre).length,0),n=c+N.length;
  pt(ALARMES,'fumee','voir','Avertisseurs de fumée',`${n} à prévoir, soit ${c?`${c} dans ${c>1?'les chambres':'la chambre'} et `:''}${N.length>1?'un par étage'+(N.some(n=>n.ss)?', sous-sol compris':''):'un pour l’étage'}`,`un dans chaque chambre et un par étage, entre les chambres et le reste ; câblés, avec pile de secours${n>1?', et reliés entre eux':''}`,'9.10.19.3. à 9.10.19.5.');
  if(d.garage?.attenant)pt(ALARMES,'monoxyde','voir','Avertisseurs de monoxyde de carbone','un garage touche au logement',`un dans chaque chambre, ou à ${maxip(5000)} au plus de sa porte`,'9.32.3.9.')},
 // ── Murs ──
 function poteaux(d,pt){for(const n of d.niveaux){const sous=e=>['','un étage','deux étages','trois étages'][Math.min(3,e)],c=n.poteaux,A='tableau 9.23.10.1.';
   if(c&&d.E<=c.max&&c.h<=c.hMax+.01)pt(MURS,'poteaux-'+n.k,'ok',`Poteaux du contour${n.du}`,`2 × ${c.g} aux ${d.E} po${c.etages?', sous '+(c.sous||sous(c.etages)):''}, de ${D.pieds(arr(c.h))}`,`${c.max} po au plus, et ${D.pieds(Math.floor(c.hMax))} de haut sans appui`,A);
   for(const o of n.porteurs)if(o.max&&d.E<=o.max&&o.h<=o.hMax+.01)pt(MURS,'porteurs-'+n.k+'-'+o.nos[0],'ok',`Mur${s_(o.nos.length)} porteur${s_(o.nos.length)} ${liste(o.nos)}${n.du}`,`2 × ${o.e} aux ${d.E} po${o.etages||o.toit?', sous '+[o.etages&&(o.etages>1?sous(o.etages).replace('étages','planchers'):'un plancher'),o.toit&&'le toit'].filter(Boolean).join(' et '):''}`,`${o.max} po au plus`,A)}},
 function linteaux(d,pt){for(const n of d.niveaux){const l=n.linteaux;if(l?.n&&l.n===l.bons)pt(MURS,'linteaux-'+n.k,'ok',`Linteaux${n.du}, deux 2 × 10`,`${l.n>1?`${l.n} ouvertures ; la plus serrée, ${D.pieds(arr(l.pire.l))} au ${l.pire.mur}`:`${D.pieds(arr(l.pire.l))} au ${l.pire.mur}`}`,`${D.pieds(Math.floor(l.pire.max))} au plus ici${d.ville?', neige comprise':', sous 3 kPa de neige'}`,'tableau 9.23.12.3.-C')}},
 function panneauxMurs(d,pt){if(!d.niveaux.some(n=>!n.ss))return;const m=d.E>16?7.9:6.35;pt(MURS,'panneaux-murs','ok','Panneaux des murs',`7/16 po (11,1 mm) sur des poteaux aux ${d.E} po`,`${nf(m,m===7.9?1:2)} mm au moins`,'tableau 9.23.17.2.-A')},
 // Sous 0,70, le revêtement de panneaux tient lieu de contreventement ; au-delà, la page a déjà son constat. Le vent horaire du Québec reste partout sous 0,80 kPa.
 function contreventement(d,pt){if(!d.niveaux.some(n=>!n.ss))return;
  if(d.ville&&!d.autre&&d.sa<=.7)pt(MURS,'contreventement','ok','Contreventement',`Sa(0,2) de ${nf(d.sa,2)} à ${d.ville}, murs revêtus de panneaux`,'jusqu’à 0,70, ce revêtement suffit','9.23.13.1.');
  else if(!d.ville||d.autre)pt(MURS,'contreventement','voir','Contreventement',d.autre?'municipalité absente du tableau du Code, zone sismique à demander':'sans municipalité','le revêtement de panneaux suffit jusqu’à un Sa(0,2) de 0,70 ; au-delà, des panneaux contreventés','9.23.13.1. et 9.23.13.2.');
  for(const f of d.facades)if(f.exige&&f.part<f.exige-.001)pt(MURS,'facade-'+f.k+f.mur,'voir',`Façade ${f.mur}${f.du}`,`${nf(f.part*100)} % de sa longueur en bouts de mur de ${mini(750)} ou plus`,`${nf(f.exige*100)} % au moins en panneaux contreventés dans cette zone sismique`,'tableau 9.23.13.5.')},
 function ancrage(d,pt){if(d.boulons)pt(MURS,'ancrage',d.etages>2&&d.sa>.9?'voir':'ok','Boulons d’ancrage de la lisse',`${nf(d.boulons)} boulons de 1/2 po, aux ${D.pieds(Math.floor(Normes.ancrage(d.etages)))} au plus`,d.etages>2&&d.sa>.9?`un espacement plus serré sous trois étages quand Sa(0,2) vaut ${nf(d.sa,2)}`:`${maxip(d.etages>1?1700:2400)} au plus d’axe en axe${serre(d)?`, à moins de ${maxip(500)} des bouts`:''}`,'9.23.6.1.');
  const f='FT-9.23.2.3. -01',B=d.lisses.filter(l=>l.l>12),bas=B.filter(l=>l.h<mm(150)-.01),hauts=B.filter(l=>l.h>=mm(150)-.01);
  if(hauts.length)pt(MURS,'lisse-haute','ok',`Bois posé sur ${liste(hauts.map(l=>l.nom))}`,`à ${D.pouces(arr(Math.min(...hauts.map(l=>l.h))))} au-dessus du sol`,`à ${mini(150)} ou plus, aucune membrane exigée dessous`,'9.23.2.3. 2)',f);
  if(bas.length)pt(MURS,'membrane','voir',`Bois posé sur ${liste(bas.map(l=>l.nom))}`,`${nf(bas.reduce((s,l)=>s+l.l,0)/12)} pi de lisse`,'du bois traité, ou une bande de polyéthylène ou de feutre de type S dessous','9.23.2.3.',f)},
 // ── Planchers et poutres ──
 function planchers(d,pt){const P=d.niveaux.filter(n=>n.plancher);if(!P.length)return;const s=d.sol,m=Math.max(...P.map(n=>n.plancher.portee)),n_=P.length;
  pt(PLANCHERS,'poutrelles','voir',`Poutrelles de ${s.prof} po aux ${nf(s.ep,s.ep%1?1:0)} po`,`${D.pieds(Math.round(m))} de portée au plus, pour ${s.portee} pi retenus`,'le choix du fabricant : flèche de 1/360 de la portée sous la surcharge ; GCR la conseille aussi sous la charge totale avec une chape de béton','9.4.3.1.','FT-9.4.3.1. -01');
  pt(PLANCHERS,'sous-plancher',s.ep<=mm(500)+.01?'ok':'voir','Sous-plancher',`23/32 po (18,3 mm) sur des poutrelles aux ${nf(s.ep,s.ep%1?1:0)} po`,s.ep<=mm(500)+.01?'15,9 mm au moins':'18,5 mm de contreplaqué, 19 mm de copeaux, ou la marque 1F24','tableaux 9.23.15.5.-A et -B');
  const a=P.filter(n=>n.plancher.appui!=null).map(n=>n.plancher.appui);if(a.length&&Math.min(...a)>=Normes.appuiSolive-.01)pt(PLANCHERS,'appui','ok','Appui des poutrelles',`${D.pouces(arr(Math.min(...a)))} sur les murs`,`${mini(38)} au moins`,'9.23.9.1.');
  const c=Math.max(0,...P.map(n=>n.plancher.chevetre));if(c&&c<=Normes.po(2))pt(PLANCHERS,'chevetres','ok','Chevêtres de la cage d’escalier',`${D.pieds(arr(c))}, doubles, portés par des poutrelles jumelées`,`doubles au-delà de ${maxip(1200)}, à calculer au-delà de ${maxip(2000)}`,'9.23.9.5. et 9.23.9.6.');
  // Le Québec protège le dessous des planchers légers : des membrures plus petites qu'un 2 × 8 cèdent vite au feu.
  if(d.logement)pt(PLANCHERS,'dessous','voir','Dessous des planchers',`poutrelles ${s.ajouree?'ajourées':'en I'}, ${n_>1?`${n_} planchers`:'un plancher'}`,'du gypse de 1/2 po dessous, même au sous-sol ; un vide sanitaire en est dispensé','9.10.8.1. 2) (Québec)')},
 function appuisPorteurs(d,pt){for(const n of d.niveaux){const P=n.portesPar;if(n.plancher&&P.length&&P.every(z=>z.soutenu))pt(PLANCHERS,'soutenus-'+n.k,'ok',`Mur${s_(P.length)} porteur${s_(P.length)} ${liste(P.map(z=>z.no))}${n.du}`,`un mur porteur, une poutre ou le béton ${P.length>1?'les porte':'le porte'} dessous`,`un appui à ${maxi(600)} au plus, ou des poutrelles conçues pour cette charge`,'9.23.9.8.')}},
 function poutres(d,pt){for(const o of d.poutres)if(o.max&&o.libre<=o.max+.01)pt(PLANCHERS,'poutre-'+o.nom,'ok',o.nom,`${o.dit}, ${D.pieds(arr(o.libre))} entre ses appuis`,`${D.pieds(Math.floor(o.max))} au plus`,o.article);
  for(const o of d.office)if(o.max&&o.libre<=o.max+.01)pt(PLANCHERS,'office-'+o.k,'ok',`Poutre d’appui ${o.ou}`,`trois 2 × 10, ${D.pieds(arr(o.libre))} entre ses colonnes`,`${D.pieds(Math.floor(o.max))} au plus`,o.article)},
 // ── Toit ──
 function toit(d,pt){const t=d.toit;if(!t)return;
  for(const p of t.pentes)if(p>=4)pt(TOIT,'pente-'+p,'ok',t.pentes.length>1?`Pente de ${nf(p,p%1?1:0)}/12`:'Pente du toit',`${nf(p,p%1?1:0)}/12`,'4/12 au moins pour des bardeaux d’asphalte posés de la façon courante','tableau 9.26.3.1.','FT-9.26.7. -01');
  // Plusieurs toits aux mêmes chevrons : le plus grand parle pour tous.
  for(const c of t.chevrons.filter((c,i,l)=>!l.some((q,j)=>q.c===c.c&&(q.libre>c.libre||q.libre===c.libre&&j<i))))if(c.m&&c.libre<=c.m+.01)pt(TOIT,'chevrons'+(t.chevrons.some(q=>q.c!==c.c)?'-'+c.c:''),'ok',`Chevrons 2 × ${c.c||10} aux ${c.e||24} po`,`${D.pieds(arr(c.libre))} de portée`,`${D.pieds(Math.floor(c.m))} au plus avec ${d.ville?`la neige de ${d.ville}`:'3 kPa de neige'}`,`tableau 9.23.4.2.-${c.S>2?'G':'F'}`);
  if(t.fermes)pt(TOIT,'fermes','voir','Fermes de toit',`${nf(t.fermes)} fermes aux 24 po au plus`,'des dessins scellés du fabricant, avec le contreventement permanent ; aucune ne s’appuie sur un mur qui n’est pas porteur','9.23.14.11.','FT-9.23.14. -01');
  const q=t.plat;
  if(q){
   pt(TOIT,'plat-charpente','voir',q.nom,`${nf(q.n)} aux ${nf(q.ep,q.ep%1?1:0)} po, la plus longue de ${D.pieds(arr(q.portee))}, pour ${D.pieds(q.permise)} retenus`,'des dessins scellés du fabricant, faits pour la neige, l’isolant et les appareils posés sur le toit',q.fermes?'9.23.14.11.':'9.4.3.1.',q.fermes?'FT-9.23.14. -01':'');
   pt(TOIT,'plat-pente','voir','Pente du toit plat','une charpente de niveau ; ni isolant en pente, ni cales au compte','1 : 50 au moins (2 %) vers les drains, selon la membrane choisie, et jamais vers un mur','9.26.3.1.');
   pt(TOIT,'plat-drains','voir','Drains du toit plat','aucun au plan','des avaloirs aux points bas, conformes à la partie du Code sur la plomberie ; trop-pleins à confirmer avec le plombier','9.26.3.1. et 9.26.18.1.');
   pt(TOIT,'plat-membrane','voir','Membrane et solins du toit plat',`${pi2(q.membrane*144)} de niveau${q.parapet?`, ${nf(q.releve)} pi de relevé et ${nf(q.bord)} pi de couronnement`:`, ${nf(q.bord)} pi de bordure`}`,`un solin là où le toit rencontre ${q.parapet?'le parapet ou ':''}un mur plus haut ; une membrane choisie pour sa pente`,'9.26.3.1. et 9.26.4.1.');
   if(q.parapet)pt(TOIT,'plat-neige','voir','Neige contre le parapet',`parapet de ${D.pouces(q.parapet)}`,'derrière un parapet élevé, la neige s’accumule : la charge simplifiée du Code ne vaut plus, et l’ingénieur du fabricant la calcule','9.4.2.2. (note A-9.4.2.1. et 9.4.2.2.)');
   if(d.chauffe&&q.plafond)pt(TOIT,'plat-aeration','voir','Aération du toit plat',`${pi2(q.plafond)} de plafond isolé`,`isolant sous le pontage : ${pi2(q.plafond/150)} d’ouvertures libres (1/150), dont le quart au moins en haut et le quart en bas, et ${mini(63)} libres au-dessus ; isolant sur le pontage : rien à aérer`,'9.19.1.1., 9.19.1.2. et 9.19.1.3.')}
  {const e=Math.max(q?q.ep:0,t.pentes.length?t.fermes||!t.chevrons.length?24:Math.max(...t.chevrons.map(c=>c.e||24)):0);pt(TOIT,'panneaux-toit','ok',q?t.pentes.length?'Panneaux des toits':'Pontage du toit plat':'Panneaux du toit',`5/8 po (15,9 mm) sur des appuis aux ${nf(e,e%1?1:0)} po`,`12,7 mm au moins, même sans appui aux rives${q?' ; l’épaisseur d’un plancher là où l’on marche':''}`,q?'9.23.16.7. 1) et tableau 9.23.16.7.-A':'tableau 9.23.16.7.-A')}
  if(d.chauffe&&t.plafond){const r=t.chevrons.length&&!t.fermes?150:300;pt(TOIT,'aeration','voir','Aération du comble',`${pi2(t.plafond)} de plafond isolé`,`${pi2(t.plafond/r)} d’ouvertures libres (1/${r}), dont le quart au moins en haut et le quart en bas${t.fermes?` ; une trappe de ${nf(.32*10.7639,1)} pi² (0,32 m²), ${mini(500)} de côté au moins`:''}`,t.fermes?'9.19.1.2., 9.19.1.3. et 9.19.2.1.':'9.19.1.2. et 9.19.1.3.')}
  // Sous un plafond en pente, l'isolant monte avec l'entrait : c'est au droit du mur d'égout que la place manque.
  if(d.chauffe&&t.incline)pt(TOIT,'plafond-en-pente','voir',`Entretoit au-dessus du plafond ${t.incline.forme}`,`${D.pouces(arr(t.incline.vide))} entre le plafond et le panneau du toit, au droit du mur d’égout`,`l’isolant sur toute la pente, ${mini(63)} libres au-dessus, et l’air qui passe de l’égout au faîte ; un talon surélevé se demande au fabricant des fermes`,'9.19.1.1., 9.19.1.2. et 9.19.1.3.')},
 // Les lucarnes bâties par-dessus le toit : la page a déjà ses constats ; ici, ce qui est respecté, jugé sur la plus chargée.
 function lucarnes(d,pt){const L=d.lucarnes||[],nom=l=>`Lucarne${s_(l.length)} ${liste(l.map(o=>o.nom))}`,pire=(l,f)=>l.reduce((m,o)=>f(o)>f(m)?o:m),
   // Quand elles ne sont pas pareilles, la plus chargée est nommée.
   dit=(l,o,t)=>(l.some(q=>t(q)!==t(o))?`${o.nom}, la plus chargée : `:'')+t(o),neige=d.ville?`la neige de ${d.ville}`:'3 kPa de neige',
   P=L.filter(l=>l.pente>3.99),C=L.filter(l=>l.permis&&l.portee<=l.permis+.01),F=L.filter(l=>l.fenetre&&l.fenetre<=l.max+.01),A=P.filter(l=>l.clous);
  if(P.length)pt(TOIT,'lucarnes-pente','ok',`${nom(P)}, pente`,liste([...new Set(P.map(l=>`${nf(l.pente,l.pente%1>.01?1:0)}/12`))]),'4/12 au moins pour des bardeaux d’asphalte posés de la façon courante','tableau 9.26.3.1.','FT-9.26.7. -01');
  if(C.length){const l=pire(C,l=>l.portee/l.permis);pt(TOIT,'lucarnes-chevrons','ok',`${nom(C)}, chevrons`,dit(C,l,l=>`2 × ${l.ch} aux ${l.e} po, ${D.pieds(arr(l.portee))} de portée`),`${D.pieds(Math.floor(l.permis))} au plus avec ${neige}`,`tableau 9.23.4.2.-${l.S>2?'G':'F'}`)}
  if(F.length){const l=pire(F,l=>l.fenetre/l.max);pt(TOIT,'lucarnes-linteaux','ok',`${nom(F)}, linteau de la fenêtre`,dit(F,l,l=>`deux 2 × ${l.li} au-dessus de ${D.pouces(arr(l.fenetre))}`),`${D.pieds(Math.floor(l.max))} au plus avec ${neige}`,'tableau 9.23.12.3.-C')}
  if(A.length)pt(TOIT,'lucarnes-faite','ok',`${nom(A)}, faîte`,`un entrait par paire de chevrons, ${Math.max(...A.map(l=>l.clous))} clous de 3 po à chaque bout`,'sans appui au faîte, une pente de 4/12 au moins et des chevrons retenus au pied par des entraits cloués','9.23.14.8. 4) et 5)')},
 // ── Fondation ──
 function fondation(d,pt){const b=d.beton;
  if(b){if(b.retenue<=b.max15+.01)pt(FONDATION,'beton','ok',`Murs de béton de ${b.ep} po`,`${D.pieds(arr(b.retenue))} de terre retenue`,`${D.pieds(Math.floor(b.max15))} au plus sans armature, avec du béton de 15 MPa`,'tableau 9.15.4.2.-A');
   pt(FONDATION,'hors-sol',b.hors>=mm(150)?'ok':'faux','Béton hors du sol',D.pouces(b.hors),`${mini(150)} au moins`,'9.15.4.6.');
   if(d.chauffe){const p=b.haut+b.semelle-b.hors;pt(FONDATION,'gel',p>=mm(1200)?'ok':'voir','Dessous des semelles',`à ${D.pieds(arr(p))} sous le sol`,`${minip(1200)} sous un sous-sol chauffé, même dans l’argile`,'9.12.2.2.')}}
  if(d.dalle)pt(FONDATION,'dalle','ok','Dalle de béton','4 po (102 mm)',`${mini(75)} au moins`,'9.16.4.3.');
  // Ce que ni le dessin ni la page ne peuvent voir : le sol.
  if(b?.choisie&&d.filante){const s=b.choisie,e=Math.max(d.filante.ep,Math.ceil((s.l-b.ep)/2-.01)),l=Math.max(s.l,d.filante.l),v=Math.max(s.ep,e);pt(FONDATION,'semelle',s.petite?'faux':'ok','Semelle des murs',`${D.pouces(s.l)} de large et ${D.pouces(s.ep)} d’épais`,`${d.filante.l} × ${e} po au moins sur un sol ordinaire, sans saillie plus grande que l’épaisseur`,'9.15.3.4. et 9.15.3.8.','FT-9.15.3. -01',s.petite?{cle:'semelle',l,v,dit:`semelle de ${semelleDe({l,ep:v})}`}:null)}
  if(d.fondations){const s=d.filante;pt(FONDATION,'sol','voir','Sol sous les semelles',s?`semelles des murs de ${s.l} × ${s.ep} po au moins`:b?'largeur des semelles à faire calculer':'largeur et épaisseur des semelles à confirmer','un sol non remanié qui porte 75 kPa au moins ; deux fois plus large si la nappe d’eau est proche','9.15.1.1., 9.15.3.2. et 9.15.3.4.','FT-9.15.3. -01');
   if(secondaire(d))pt(FONDATION,'gel-dalle','ok','Profondeur des fondations',`bâtiment secondaire d’un étage, ${pi2(d.aire)}`,`aucune, jusqu’à 55 m² (${pi2(55*M2)})`,'9.12.2.2. 6)');
   else if(!b||d.partiel||!d.chauffe)pt(FONDATION,'gel-dalle','voir',b&&d.chauffe?'Fondation à côté du sous-sol':'Profondeur des fondations',b&&d.chauffe?'sous la dalle, hors de l’espace chauffé':'le plan n’en donne aucune','sous la limite du gel de la municipalité, 1,2 m au moins dans l’argile','9.12.2.2.');
   if(b||d.logement||d.commerce)pt(FONDATION,'drain','voir','Drain au pied des fondations',b?`${nf(b.tour)} pi de murs`:'une dalle sur le sol',`un tuyau de ${mini(100)} sous ${mini(150)} de pierre, sauf preuve écrite qu’il est inutile`,'9.14.2.1. et 9.14.3.3.','FT-9.14. -01');
   if(d.logement)pt(FONDATION,'radon','voir','Protection contre le radon',b?'un sous-sol contre le sol':'une dalle contre le sol',`une membrane scellée sur ${mini(100)} de pierre, et une colonne de ${mini(100)} qui monte au toit`,'9.13.4.2. à 9.13.4.4. (Québec)','FT-9.13.4. -02')}},
 // ── Logements ── Une cuisine par logement. Dans un bâtiment d'au plus trois logements et deux étages, le Québec accepte du gypse étanche à la fumée.
 function logements(d,pt){const C=d.cuisines||[],n=C.length;if(n<2)return;const petit=n<4&&d.etages<3,accessoire=' dans une maison avec un logement accessoire';
  pt(LOGEMENTS,'separation','voir','Séparation entre les logements',`${n} cuisines au plan, donc ${n} logements`,petit?'du gypse de 1/2 po des deux côtés des murs et sous les planchers, en une barrière continue, étanche à la fumée':'une séparation coupe-feu continue de 45 minutes au moins ; 1 heure autour d’un logement de deux étages ou plus, sous-sol compris',petit?'9.10.9.2. et 9.10.9.16. 4) (Québec)':'9.10.9.2. et 9.10.9.16.');
  pt(LOGEMENTS,'bruit','voir','Bruit entre les logements','murs et planchers communs',`un indice ITS de 50 au moins ; 43${accessoire}`,'9.11.1.1.');
  if(new Set(C).size>1)pt(LOGEMENTS,'seconde-sortie','voir','Seconde sortie des logements','des logements l’un au-dessus de l’autre',`un second moyen d’évacuation, indépendant du premier, pour le logement dont la porte donne sur un escalier commun ; pas${accessoire}`,'9.9.9.3. 1)')},
 // ── Issues ── Un étage de plus de deux logements : une cuisine, un logement ; un escalier qui y mène, une issue, si sa cage est encloisonnée.
 function issues(d,pt){if(rangee(d))return;const C=d.cuisines||[],combien=n=>C.filter(k=>k===n.k).length,N=d.niveaux.filter(n=>n.issues&&combien(n)>2);if(!N.length)return;
  for(const n of N){const e=n.issues.length;pt(LOGEMENTS,'issues-'+n.k,e>1?'ok':n.dehors||d.existant?'voir':'faux',`Issues du ${n.nom}`,`${combien(n)} logements, ${e?`${e} escalier${s_(e)}`:'aucun escalier'}${n.dehors?` et un escalier dehors`:''}`,`deux issues au moins${e>1?'':' ; un escalier dehors peut être la seconde'}`,'9.9.8.2. 1)')}
  const au=n=>N.length>1?` au ${n.nom}`:'',E=N.filter(n=>n.issues.length>1).map(n=>({n,v:Math.max(...n.issues.flatMap((a,i)=>n.issues.slice(i+1).map(b=>entre(a,b))))})).sort((a,b)=>a.v-b.v)[0];
  if(E)pt(LOGEMENTS,'issues-ecart','voir','Éloignement des issues',`${auMetre(E.v)} entre les deux escaliers les plus éloignés${au(E.n)}, de centre à centre`,'deux issues indépendantes, loin l’une de l’autre sur le parcours, chacune dans sa cage coupe-feu','9.9.4.2. et 9.9.8.4. 1)');
  const c=N.flatMap(n=>(n.corridors||[]).map(c=>({n,...bouts(c,n.issues)}))).sort((a,b)=>b.long-a.long)[0];
  pt(LOGEMENTS,'impasse','voir','Corridor commun',c?`${auMetre(c.long)} de long${au(c.n)}${c.bout==null?'':c.bout<12?', un escalier à chaque bout':`, un bout à ${auMetre(c.bout)} de l’escalier le plus proche`}`:'aucune pièce nommée « Corridor »',`de la porte de chaque logement, deux issues en sens opposés ; un bout sans issue a ${maxip(6000)} au plus`,'9.9.7.2. 2) et 9.9.7.3. 1)');
  const p=N.filter(n=>n.issues.length&&n.coins?.length).map(n=>({n,v:Math.max(...tour(n.coins).map(q=>Math.min(...n.issues.map(b=>marche(q,b)))))})).sort((a,b)=>b.v-a.v)[0];
  if(p)pt(LOGEMENTS,'parcours','voir','Distance à parcourir',`${auMetre(p.v)} au moins, en longeant les murs, du point le plus loin${au(p.n)} à l’escalier le plus proche`,`${maxip(30000)} au plus jusqu’à l’issue la plus proche, ${maxip(45000)} si des gicleurs protègent l’étage ; depuis la porte du logement, quand une séparation coupe-feu de 45 minutes l’isole`,'9.9.8.1. et 9.9.8.2. 1)')},
 // ── Énergie ──
 function energie(d,pt){const L=isolants(d,true);if(!d.chauffe||!d.logement||!L.length)return;const ou=d.dj?`à ${d.ville}, ${nf(d.dj)} degrés-jours`:d.autre?'degrés-jours à demander, jugé pour moins de 6 000':'sans municipalité, zone de moins de 6 000 degrés-jours',f='FT-9.36. -01';
  pt(ENERGIE,'isolation','voir','Isolation',ou,`au moins, en tout : ${L.join(', ')}${d.gros===6&&d.niveaux.some(n=>!n.ss)?` ; sur des poteaux aux ${d.E} po, un isolant continu de ${R(d.E<mm(600)?.7:.53)} au moins en plus des nattes`:''}`,d.beton||d.dalle?'9.36.2.5. 16), tableaux 9.36.2.6.-A et 9.36.2.8.-A (Québec)':'9.36.2.5. 16) et tableau 9.36.2.6.-A (Québec)',f);
  // La limite vaut pour le bâtiment entier : un niveau seul peut la dépasser.
  if(d.murs&&d.tout){const q=d.perce/d.murs;pt(ENERGIE,'percees',q<=.3?'ok':d.existant?'voir':'faux','Portes et fenêtres',`${nf(q*100)} % de l’aire des murs${d.existant?', partie neuve seulement':''}`,`30 % au plus${q>.3&&d.existant?' pour le bâtiment entier, sauf pour un agrandissement de 10 m² ou moins':''}, sans compter les portes de garage`,`9.36.2.7. 9)${q>.3&&d.existant?' et 11)':''} (Québec)`,f)}},
 // ── Terrain ──
 function voisin(d,pt){const F=[...new Set(d.facades.filter(f=>f.percee).map(f=>f.mur))].sort();if(!F.length)return;pt(TERRAIN,'voisin','voir','Distance aux limites du terrain',`${F.length>1?'façades percées':'façade percée'} ${liste(F)}`,`à moins de ${minip(1200)} d’une limite, aucune fenêtre et un mur qui résiste 45 minutes au feu ; plus loin, la surface permise croît avec la distance ; pour un mur mitoyen, une séparation coupe-feu d’une heure, de la semelle au toit`,'9.10.11.2., 9.10.15.4. et 9.10.15.5.','FT-9.10.14./9.10.15. -01')}
];

// ── Au chantier ──
// Ce qui se vérifie sur place, étape par étape, avec les quantités de ce plan. Une ligne : ce qu'il faut voir, son article, et la fiche GCR qui en traite.
function chantier(d){const E=[],etape=(titre,L)=>{L=L.filter(Boolean);if(L.length)E.push({titre,lignes:L})},li=(dit,article,fiche='')=>({dit,article,fiche}),b=d.beton,c=d.comptes,x=isolants(d),hors=d.niveaux.filter(n=>!n.ss),Maj=s=>s[0].toUpperCase()+s.slice(1),P=d.niveaux.filter(n=>n.plancher),
  C=d.niveaux.reduce((s,n)=>s+n.pieces.filter(p=>p.chambre&&p.baies.some(o=>o.sorte==='fenetre')).length,0),vie=d.niveaux.filter(n=>n.ss||n.pieces.some(p=>!p.garage)),ch=d.niveaux.reduce((s,n)=>s+n.pieces.filter(p=>p.chambre).length,0),esc=d.niveaux.flatMap(n=>n.escs||(n.esc?[n.esc]:[])),bas=d.lisses.filter(l=>l.l>12&&l.h<mm(150)-.01);
 etape('Fondation',d.fondations?[
  li('Fond de l’excavation : sol non remanié, sans eau, à l’abri du gel, qui porte 75 kPa au moins.','9.12.1., 9.12.2.1. et 9.15.1.1.','FT-9.15.3. -01'),
  b&&li(`Semelles des murs, ${nf(b.tour)} pi : ${!d.filante?'selon le calcul':b.choisie&&!b.choisie.petite?semelleDe(b.choisie):`${d.filante.l} × ${d.filante.ep} po au moins`}, sans saillie plus grande que leur épaisseur.`,'9.15.3.4. et 9.15.3.8.','FT-9.15.3. -01'),
  ...c.semelles.map(s=>li(s.c?`${s.n} semelle${s_(s.n)} de colonne de ${s.c} × ${s.c} × ${s.ep} po, ${s.n>1?'chaque':'la'} colonne au centre.`:`${s.n} semelle${s_(s.n)} de colonne : grandeur selon le calcul.`,'9.15.3.4. et 9.17.2.1.','FT-9.15.3. -01')),
  b&&li(`Murs de béton de ${b.ep} po, sur ${D.pieds(b.haut)} de haut : au moins ${D.pouces(Math.min(b.hors,6))} hors du sol fini, et face extérieure protégée contre l’humidité sous le sol.`,'9.13.2.1. et 9.15.4.6.'),
  b&&li('Remblai sans débris ni grosses pierres, une fois les murs appuyés en haut par le plancher.','9.12.3. et 9.15.4.3.'),
  b&&li(`Drain de 4 po sur ${nf(b.tour)} pi, au pied des murs, sous 6 po de pierre, vu avant le remblai.`,'9.14.2.1. et 9.14.3.3.','FT-9.14. -01'),
  !b&&!secondaire(d)&&li('Fondations sous la limite du gel de la municipalité.','9.12.2.2.'),
  d.garage&&d.dalle&&!secondaire(d)&&li(`Fondation du garage continue sous la grande porte${d.garage.bas?`, sa dalle à ${D.pouces(arr(d.garage.bas.d))} sous le plancher de la maison`:''}.`,'9.35.3.1.'),
  d.garage?.bas?.joint&&li('Joint de construction entre la dalle de la maison et celle du garage.','9.35.3.2. 2)'),
  d.garage?.bas?.froid&&li('Garage non chauffé : sa fondation descend au-dessous du niveau du gel.','9.35.3.2. 3)'),
  d.garage?.attenant&&li('Puisard ou fosse de retenue dans le plancher du garage.','9.35.2.2. et 3.7.2.6. 3) (Québec)'),
  d.logement&&li(`Radon : 4 po de pierre sous la dalle, membrane scellée partout, colonne de 4 po jusqu’au toit, étiquetée aux ${maxip(1800)}.`,'9.13.4.2. à 9.13.4.4. (Québec)','FT-9.13.4. -02'),
  d.boulons&&li(`${nf(d.boulons)} boulons d’ancrage de 1/2 po, aux ${D.pieds(Math.floor(Normes.ancrage(d.etages)))} au plus : 4 po dans le béton${serre(d)?`, à moins de ${maxip(500)} des bouts`:''}, rondelle et écrou.`,'9.23.6.1.')]:[]);
 etape('Plancher',P.length?[
  b&&li('Lisse d’assise de niveau, et joint étanche à l’air entre le béton et elle.','9.23.7.2.'),
  bas.length&&li(`Bande de polyéthylène ou de feutre sous le bois posé sur ${liste(bas.map(l=>l.nom))}, ${nf(bas.reduce((s,l)=>s+l.l,0)/12)} pi, ou bois traité.`,'9.23.2.3.','FT-9.23.2.3. -01'),
  c.colonnes&&li(`${c.colonnes} colonne${s_(c.colonnes)} d’acier : plaques de 4 × 4 × 1/4 po en haut et en bas, tête fixée à la poutre.`,'9.17.2.2. et 9.17.3.2.','FT-9.17. -01'),
  ...P.map(n=>li(`${Maj(n.nom)} : ${nf(n.plancher.n)} poutrelles de ${d.sol.prof} po aux ${nf(d.sol.ep,d.sol.ep%1?1:0)} po${n.plancher.doubles?`, dont ${n.plancher.doubles} jumelées`:''}, 1 1/2 po d’appui au moins, selon le plan de pose du fabricant.`,'9.23.9.1.','FT-9.4.3.1. -01')),
  P.some(n=>n.plancher.chevetre)&&li('Chevêtres doubles et étriers à chaque cage d’escalier, avant le sous-plancher.','9.23.9.5. et 9.23.9.6.'),
  c.cales&&li(`${nf(c.cales)} cales de 2 × 4 sous les cloisons parallèles aux poutrelles.`,'9.23.9.8. 2)'),
  li('Sous-plancher de 23/32 po en travers des poutrelles, joints décalés.','9.23.15.4. et 9.23.15.5.')]:bas.length?[li(`Bande de polyéthylène ou de feutre sous le bois posé sur ${liste(bas.map(l=>l.nom))}, ${nf(bas.reduce((s,l)=>s+l.l,0)/12)} pi, ou bois traité.`,'9.23.2.3.','FT-9.23.2.3. -01')]:[]);
 etape('Murs',[...hors.filter(n=>n.poteaux).map(n=>li(`${d.niveaux.length>1?Maj(n.nom):'Contour'} : ${nf(n.poteaux.n)} poteaux de 2 × ${n.poteaux.g} ${d.niveaux.length>1?'au contour, ':''}aux ${d.E} po.`,'tableau 9.23.10.1.')),
  hors.some(n=>n.linteaux.n)&&li(`${nf(hors.reduce((s,n)=>s+n.linteaux.n,0))} linteaux de mur porteur, sur des poteaux jumelés ; triplés au-delà de ${maxip(3000)}.`,'9.23.10.6. et 9.23.12.3.'),
  d.poutres.length&&li(`${d.poutres.length>1?`${d.poutres.length} poutres`:'Une poutre'} : ${mini(89)} d’appui au moins à chaque bout.`,'9.23.8.1.'),
  hors.length&&li(`Panneaux de 7/16 po cloués aux 6 po sur les rives et aux 12 po ailleurs${d.sa>.7?' ; clouage plus serré des panneaux contreventés en zone sismique':''}.`,d.sa>.7?'tableaux 9.23.3.5.-A et -B':'tableau 9.23.3.5.-A'),
  d.facades.some(f=>f.exige)&&li(`Panneaux contreventés en zone sismique : ${liste([...new Set(d.facades.filter(f=>f.exige).map(f=>`${nf(f.exige*100)} %`))].sort())} au moins de la longueur des façades, en bouts de ${mini(750)} ou plus.`,'tableau 9.23.13.5.'),
  d.logement&&hors.some(n=>n.pieces.some(p=>!p.garage&&p.baies.some(exterieure)))&&li(`Portes extérieures : ${hors.some(n=>n.pieces.some(p=>p.baies.some(o=>o.sorte==='patio')))?'verre trempé, feuilleté ou armé dans la porte-patio ; ':''}un judas ou une vitre claire à l’entrée principale.`,'9.6.1.4. et 9.7.2.1.'),
  C&&li(`${C} fenêtre${s_(C)} de chambre : ouverte${s_(C)}, ${C>1?'chacune dégage':'elle dégage'} 0,35 m² (3,8 pi²) et 15 po au moins dans les deux sens.`,'9.9.10.1.'),
  d.logement&&hors.some(n=>n.pieces.some(p=>!p.garage&&p.baies.some(o=>o.sorte==='fenetre'&&o.bas<mm(900)-.01&&n.cote+o.bas>mm(1800))))&&li('Fenêtres basses en hauteur : garde-corps, ou ouverture limitée à 4 po.','9.8.8.1. 4) (Québec)','FT-9.8.8.1. -01')]);
 if(d.toit){const t=d.toit,U=d.lucarnes||[],q=t.plat,r=t.chevrons.length&&!t.fermes?150:300,p=Math.min(...t.pentes);etape('Toit',[
  q&&li(`${nf(q.n)} ${q.nom.replace(/^./,c=>c.toLowerCase())}, posées selon les dessins scellés du fabricant, aucune coupée.`,q.fermes?'9.23.14.11.':'9.4.3.1.',q.fermes?'FT-9.23.14. -01':''),
  t.fermes&&li(`${nf(t.fermes)} fermes posées selon les dessins scellés du fabricant : contreventement permanent et attaches en place, aucune coupée.`,'9.23.14.11.','FT-9.23.14. -01'),
  d.grenier&&li('Fermes de grenier : la surcharge du plancher et la trémie de l’escalier sont écrites aux dessins scellés.','9.23.14.11.','FT-9.23.14. -01'),
  t.chevrons.length&&li(`Chevrons ${liste([...new Set(t.chevrons.map(c=>`2 × ${c.c||10} aux ${c.e||24} po`))])}, entaillés à plat sur leurs appuis, ${mini(38)} au moins.`,'9.23.14.3. et 9.23.14.5.'),
  li('Panneaux de 5/8 po, cloués aux 6 po sur les rives et aux 12 po ailleurs.','tableaux 9.23.3.5.-A et 9.23.16.7.-A'),
  U.length&&t.fermes&&li(`Sous ${U.length>1?'chaque':'la'} lucarne : panneau du toit entier, aucune ferme coupée ni entaillée, sa charge prise en compte par le fabricant des fermes.`,'9.23.14.11.'),
  U.length&&li(`Lucarne${s_(U.length)} : solin d’une pièce au pied de la face, en gradins le long des joues, 3 po au moins sous le papier du mur et du côté des bardeaux.`,'9.26.4.5.'),
  U.some(l=>!l.seul)&&li(`Noues de ${U.length>1?'chaque':'la'} lucarne : une tôle de 24 po de large au moins, ou deux épaisseurs de membrane en rouleau.`,'9.26.4.3.'),
  q&&li('Toit plat : 2 % de pente au moins vers chaque drain, vérifiée avant la membrane.','9.26.3.1.'),
  q&&li(`Drains posés aux points bas et vérifiés à l’eau${q.parapet?', trop-pleins ouverts dans le parapet':''}.`,'9.26.18.1.'),
  q&&li(`${q.parapet?`Membrane relevée au pied du parapet sur ${nf(q.releve)} pi, et couronnement incliné vers le toit`:'Membrane arrêtée sous la bordure de métal'} ; un solin contre tout mur plus haut.`,'9.26.4.1.'),
  q&&d.chauffe&&q.plafond&&li(`Toit plat isolé sous son pontage : ${pi2(q.plafond/150)} d’ouvertures libres, et 2 1/2 po libres sur l’isolant.`,'9.19.1.2. et 9.19.1.3.'),
  (d.chauffe?p<8&&t.avant!==0:t.avant>0)&&li('Avant-toit : membrane sur 35 1/2 po de pente au moins, et jusqu’à 12 po passé la face intérieure du mur.','9.26.5.1.','FT-9.26.7. -01'),
  d.chauffe&&t.plafond&&li(`Aération : ${pi2(t.plafond/r)} d’ouvertures libres, un quart au moins en haut et un quart en bas, et 2 1/2 po libres sur l’isolant.`,'9.19.1.2. et 9.19.1.3.'),
  d.chauffe&&t.incline&&li(`Plafond ${t.incline.forme} à ${t.incline.pente} : isolant posé sur toute la pente, déflecteurs à chaque égout, passage d’air continu jusqu’au faîte.`,'9.19.1.1. et 9.19.1.3.'),
  d.chauffe&&d.grenier&&li('Grenier : déflecteurs et 2 1/2 po d’air dans chaque rampant, de l’égout au faîte ; blocages étanches à l’air entre les fermes, sous les genoux.','9.19.1.2. et 9.36.2.10. 12)'),
  d.chauffe&&t.fermes&&li('Trappe du comble : 0,32 m² (3,4 pi²), 19 11/16 po de côté au moins, isolée à RSI 1,3.','9.19.2.1. et 9.36.2.7. 8) (Québec)')])}
 etape('Terrasses et balcons',(d.terrasses||[]).flatMap(t=>[li(`${Maj(t.nom)} : appuis ${t.seule?'selon la charge et le sol':'sous la limite du gel'}, charge et profondeur confirmées par l’installateur.`,'9.12.2.2.'),t.garde&&li(`${Maj(t.nom)} : garde-corps de ${nf(t.garde)} po, sans jour de plus de 3 15/16 po.`,'9.8.8.3. et 9.8.8.5.')]));
 etape('Avant l’isolation et le gypse',d.logement?[
  d.chauffe&&x.length&&li(`Isolant prévu, en tout : ${x.join(', ')}${d.ville?`, à ${d.ville}`:''}.`,'9.36.2.6. et 9.36.2.8. (Québec)','FT-9.36. -01'),
  vie.length&&li(`${ch+vie.length>1?`${ch+vie.length} avertisseurs de fumée câblés et reliés entre eux`:'Un avertisseur de fumée câblé'}${ch?` : un par chambre (${ch}), un par étage (${vie.length})`:''}.`,'9.10.19.3. à 9.10.19.5.'),
  d.cuisines?.length>1&&li('Entre les logements : gypse continu, sans trou ni joint ouvert ; isolant et profilés souples selon l’ensemble choisi pour le bruit.','9.10.9.2., 9.10.9.16. et 9.11.1.1.'),
  d.garage?.attenant&&li('Avertisseur de monoxyde de carbone près des chambres.','9.32.3.9.'),
  d.garage?.attenant&&li('Entre le garage et le logement : joints scellés, porte étanche avec ferme-porte.','9.10.9.18. et 9.10.13.15.'),
  esc.length&&li(`${esc.length>1?`${esc.length} escaliers`:'Escalier'} : 33 7/8 po libres une fois le gypse posé, fond de clouage pour la main courante.`,'9.8.2.1. et 9.8.7.7.','FT-9.8.7. -01'),
  esc.length&&li(`Garde-corps de 35 1/2 po à ${esc.length>1?'chaque':'la'} trémie, sans jour de plus de 3 15/16 po.`,'9.8.8.3. et 9.8.8.5.'),
  P.length&&li('Gypse de 1/2 po sous les planchers, même au sous-sol.','9.10.8.1. 2) (Québec)')]:[]);
 return E}

// Les constats de la page gardent leur texte et leur sens : on leur donne seulement un sujet, d'après leur article, et la fiche GCR qui en traite.
const SUJETS=[[/9\.8\.2|escalier/i,ESCALIERS,'FT-9.8.2. -01'],[/9\.10\.9\.18|9\.10\.13\.15/,GARAGE],[/9\.7\.2\.3|9\.9\.10/,PIECES],[/9\.36/,ENERGIE,'FT-9.36. -01'],[/(^|[^.\d])9\.8\./,ESCALIERS],[/9\.10\.1[45]/,TERRAIN],[/(^|[^.\d])9\.1[2-6]\./,FONDATION],[/(^|[^.\d])9\.(19|26)\.|9\.23\.4\.2\.-[FG]/,TOIT],[/9\.23\.(9|4)\./,PLANCHERS],[/9\.23\.(10|12|13)/,MURS]];
function sujetDe({t,a}){if(/^Lucarne/.test(t))return{theme:TOIT,fiche:''};for(const[r,theme,fiche]of SUJETS)if(r.test(a))return{theme,fiche:fiche||''};
 return{theme:/escalier/i.test(t)?ESCALIERS:/^(Un toit|Toit plat)/.test(t)?TOIT:/^(Poutre|Mur porteur|Bloc|Ferme|Colonne|Bout)/.test(t)?PLANCHERS:/^(Mur|Ouverture|Linteau)/.test(t)?MURS:PLANCHERS,fiche:''}}
// Le réglage qui règle un constat à lui seul, s'il y en a un. Ceux d'une lucarne se corrigent dans sa fiche, où la page dit ce qui la ferait tenir.
function correction(d,c){if(/^Lucarne/.test(c.t))return null;const A=[...d.niveaux.flatMap(n=>[...(n.poteaux?[n.poteaux.max]:[]),...n.porteurs.map(o=>o.max)])].filter(Boolean),b=d.beton;
 if(/9\.23\.10\.1/.test(c.a)&&c.g===2){const v=Math.min(...A);return d.E>v&&!/ne suffisent pas/.test(c.t)?{cle:'E',v,dit:`poteaux aux ${v} po`}:null}
 if(/9\.15\.4\.2/.test(c.a)&&c.g===2&&b&&b.ep<10&&b.retenue<=b.max10+.01)return{cle:'ep',v:10,dit:'murs de 10 po'};
 // Deux escaliers ont souvent la même largeur : le constat dit alors lequel.
 if(/9\.8\.2\.1/.test(c.a)){const E=d.niveaux.flatMap(n=>n.escs.map((e,i)=>({...e,k:n.k,i,nom:n.nom,no:n.escs.length>1?' '+(i+1):''}))).filter(e=>e.large<35.5&&c.t.startsWith(`Escalier${e.no} de ${D.pouces(e.large)}`)),e=E.find(e=>c.t.includes(`, du ${e.nom} au ${e.vers} :`))||E[0];return e?{cle:'large',k:e.k,i:e.i,v:36,dit:`escalier${e.no} de 36 po`}:null}
 if(/9\.26\.3\.1/.test(c.a)){const p=d.toit?.pentes.find(p=>p<4&&c.t.includes(`${nf(p,p%1?1:0)}/12`));return p==null?null:{cle:'pente',de:p,v:4,dit:'pente de 4/12'}}
 return null}

const GRAVITE={faux:0,voir:1,ok:2},rangDe=p=>p.theme===CHAMP?-1:GRAVITE[p.etat]*100+(p.etat==='faux'&&!p.quoi?0:1+THEMES.indexOf(p.theme));
// Tous les points d'une maison : si la partie 9 s'applique, ce qui contredit le Code d'abord, puis ce qui reste à confirmer et ce qui est respecté, par sujet.
function relever(D_){const d={...D_,niveaux:D_.niveaux.map(n=>({...n,escs:n.escs||(n.esc?[n.esc]:[]),pieces:n.pieces.map(p=>({...usage(p.nom),...p}))}))},r=(d.constats||[]).map((c,i)=>({id:'constat-'+i,...sujetDe(c),etat:c.g===2?'faux':'voir',quoi:'',plan:'',exige:'',dit:c.t,article:c.a,corrige:correction(d,c)}));
 const pt=(theme,id,etat,quoi,plan,exige,article,fiche='',corrige=null)=>r.push({id,theme,etat,quoi,plan,exige,dit:`${quoi} : ${plan} ; ${exige}.`,article,fiche,corrige});
 for(const f of REGLES)f(d,pt);if(tropGrand(d))for(const p of r)if(p.etat==='ok')p.etat='voir';return r.map((p,i)=>({p,i})).sort((a,b)=>rangDe(a.p)-rangDe(b.p)||a.i-b.i).map(o=>o.p)}
// « 31 points respectés, 1 à corriger, 6 à confirmer ». `horsChamp` : le point qui dit que la partie 9 ne s'applique pas, s'il y est.
const horsChamp=P=>P.find(p=>p.theme===CHAMP);
function bilan(P){const n=e=>P.filter(p=>p.etat===e&&p.theme!==CHAMP).length,ok=n('ok'),f=n('faux'),v=n('voir');return[horsChamp(P)?'la partie 9 ne s’applique pas':`${ok} point${s_(ok)} respecté${s_(ok)}`,...(f?[`${f} à corriger`]:[]),...(v?[`${v} à confirmer`]:[])].join(', ')}
// Les points respectés, groupés par sujet.
const groupes=P=>THEMES.map(titre=>({titre,points:P.filter(p=>p.theme===titre)})).filter(g=>g.points.length);

const LIMITES=['Ce relevé compare le plan aux règles du Code que le dessin permet de vérifier : CNB 2020 modifié pour le Québec.','Il ne remplace ni le concepteur ou l’ingénieur, ni la municipalité, ni les inspections.'];

// ── Les pages de PDF ── `d.code` : les points, leur bilan et la liste du chantier ; `o`, les outils de fiches.js. Un tableau par sujet, puis une liste à cocher.
function dessiner(d,p,o){const{entete,couper,M,W,L_,GRIS,MARINE,ORANGE,ROUGE,BLEU}=o,C=d.code,FILET='#b4cbe2',Maj=s=>s&&s[0].toUpperCase()+s.slice(1),RENDU={faux:['À corriger',ROUGE,ROUGE],voir:['À confirmer','#a8480a',ORANGE],ok:['Respecté',BLEU,BLEU]},
  X=[9,121,247,401,459].map(x=>x+M),w=[104,118,146,50,81];const de=C.partie?', '+C.partie:'';let nom='Conformité au Code'+de,y=entete(d,p,nom,C.bilan);
 const note=(t,s=9.5)=>{for(const l of couper(t,W,s)){if(y>742)y=entete(d,p,nom+' (suite)','');p.texte(M,y,l,{t:s,c:GRIS});y+=s*1.3}},
  tete=t=>{y+=17;p.texte(M,y,t,{t:13,g:true});y+=12;['Point','Plan','Exigence','Résultat','Article et fiche'].forEach((c,i)=>p.texte(X[i],y,c,{t:8,c:GRIS}));y+=4};
 note(LIMITES.join(' ')+' Les fiches techniques de GCR sont citées par leur numéro ; ni GCR ni la RBQ n’ont vérifié ce relevé ou ce plan.');y+=3;note(C.neige);
 for(const g of groupes(C.liste)){g.points.forEach((q,i)=>{const[dit,c,bord]=RENDU[q.etat],gras=q.etat==='faux',n=q.quoi?[couper(Maj(q.quoi),w[0],8.5,true),couper(Maj(q.plan),w[1],8.5),couper(Maj(q.exige),w[2],8.5)]:[couper(q.dit,X[3]-X[0]-8,8.5,gras)],
   a=[...couper(Maj(q.article),w[4],7.5),...(q.fiche?couper('GCR '+q.fiche,w[4],7.5):[])],h=Math.max(...n.map(l=>l.length*10),a.length*9)+6;
   if(!i){if(y+h+40>742)y=entete(d,p,nom+' (suite)','');tete(g.titre)}else if(y+h>744){p.trait(M,y,L_,y,{e:.4,c:FILET});y=entete(d,p,nom+' (suite)','');tete(g.titre+' (suite)')}
   p.trait(M,y,L_,y,{e:.4,c:FILET}).rect(M,y+2.5,2.6,h-5,{f:bord,c:null});
   n.forEach((L,k)=>L.forEach((l,j)=>p.texte(X[k],y+11+j*10,l,{t:8.5,g:!k&&(!!q.quoi||gras),c:gras&&!k?ROUGE:'#000000'})));p.texte(X[3],y+11,dit,{t:8.5,g:q.etat!=='ok',c});a.forEach((l,j)=>p.texte(X[4],y+10.5+j*9,l,{t:7.5,c:GRIS}));y+=h});
  p.trait(M,y,L_,y,{e:.4,c:FILET})}
 if(!C.etapes.length)return;
 nom='À vérifier au chantier'+de;y=entete(d,p,nom,d.sousCommande)+2;note('Quantités tirées du plan. Cochez ce que vous avez vu en place ; les inspections de la municipalité et du plan de garantie gardent leur propre liste.');
 for(const e of C.etapes)e.lignes.forEach((l,i)=>{const T=couper(l.dit,374,9.5),a=[...couper(Maj(l.article),134,7.5),...(l.fiche?['Fiche GCR '+l.fiche]:[])],h=Math.max(T.length*12,a.length*9.2)+6.5,
   ouvre=s=>{y+=18;p.texte(M,y,e.titre+s,{t:13,g:true}).texte(L_,y,'Vu par ______________________   le ____________',{t:8.5,c:GRIS,a:'d'});y+=6};
  if(!i){if(y+h+52>742)y=entete(d,p,nom+' (suite)','');ouvre('')}else if(y+h>744){y=entete(d,p,nom+' (suite)','');ouvre(' (suite)')}
  p.trait(M,y,L_,y,{e:.4,c:FILET}).rect(M+1,y+4.5,8.5,8.5,{c:MARINE,e:.9});T.forEach((t,j)=>p.texte(M+18,y+12.2+j*12,t,{t:9.5}));a.forEach((t,j)=>p.texte(M+406,y+11.5+j*9.2,t,{t:7.5,c:GRIS}));y+=h})}

const api={THEMES,LIMITES,relever,chantier,dessiner,bilan,horsChamp,groupes,degres,EXIGE,degagement,usage};
if(noeud)module.exports=api;else racine.Conformite=api;
})(typeof window!=='undefined'?window:globalThis);
