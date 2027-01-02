// Le plan de coupe : dans quelle planche du commerce se coupe chaque pièce. Le moteur fait déjà ce partage pour compter la commande, mais n'en rend que les
// nombres. On le refait ici pièce par pièce, en nombres de 32 bits comme lui ; la page compare ensuite les deux.
(function(racine){
'use strict';
const r=Math.fround,TRAIT=r(.125),JEU=r(.001),PLEIN=192,FORMATS=[96,120,144,168,192];
// De la plus longue à la plus courte, chaque pièce va dans la première planche de 16 pi où elle tient, trait de scie compris. Chaque planche s'achète
// ensuite dans le plus court format qui suffit ; une pièce de plus de 16 pi reste seule, au format 0. `pieces` : {l, …}, la longueur en pouces ; `max` :
// la plus longue planche qui se vend, 8 pi pour un 2 × 2.
function debiter(pieces,max=PLEIN){
  const P=[],plein=r(max+JEU);
  for(const c of[...pieces].sort((a,b)=>b.l-a.l)){const p=P.find(p=>r(r(p.pris+TRAIT)+c.l)<=plein);if(p){p.pris=r(p.pris+r(TRAIT+c.l));p.coupes.push(c)}else P.push({pris:r(c.l),coupes:[c]})}
  return P.map(p=>({...p,format:p.pris>plein?0:FORMATS.find(f=>p.pris<=r(f+JEU))}))}
// Les six nombres que rend le moteur : les planches de 8, 10, 12, 14 et 16 pi, puis les pièces plus longues.
function compter(planches){const v=[0,0,0,0,0,0];for(const p of planches)v[p.format?FORMATS.indexOf(p.format):5]++;return v}
// Ce qui reste au bout d'une planche, une fois donné le dernier trait de scie.
const resteDe=p=>Math.max(0,p.format-p.pris-TRAIT);
// Les planches coupées de la même façon ne font qu'une rangée : même format, mêmes longueurs au seizième. Chaque coupe garde les pièces qu'elle donne,
// par leur nom et leur mur.
function regrouper(planches){
  const m=new Map();
  for(const p of planches){if(!p.format)continue;const cle=p.format+'|'+p.coupes.map(c=>Math.round(c.l*16)).join();let q=m.get(cle);
    if(!q)m.set(cle,q={n:0,format:p.format,reste:resteDe(p),coupes:p.coupes.map(c=>({l:c.l,pieces:[]}))});
    q.n++;p.coupes.forEach((c,i)=>{const l=q.coupes[i].pieces,o=l.find(o=>o.nom===c.nom&&o.ou===c.ou);if(o)o.n++;else l.push({nom:c.nom,ou:c.ou,n:1,...(c.luc?{luc:1}:{})})})}
  return[...m.values()].sort((a,b)=>b.format-a.format||b.coupes[0].l-a.coupes[0].l||a.coupes.length-b.coupes.length||a.reste-b.reste)}

// ── La feuille ── `C` : {partie, groupes [{bois, titre, planches, pieces, rangs}], planches, pieces, chute, perte, formules, longues, hors, murs, usine}.
const TEINTES=['#f3e2c2','#e3c79c'],PI=12,nombre=v=>v.toLocaleString('fr-CA',{maximumFractionDigits:1}),s_=n=>n>1?'s':'';
// Des murs, et combien de pièces pour chacun. Un mur du contour a une lettre ; un mur intérieur, un numéro, qu'on fait précéder de « mur » : « 1 (2) », ou
// pire « 1 × 2 », se lirait comme une grosseur de bois.
function dansMurs(m,compte){const L=[...m].filter(([t])=>t).sort((a,b)=>a[0].localeCompare(b[0],'fr',{numeric:true}));
  return(/^\d/.test(L[0]?.[0])?L.length>1?'murs ':'mur ':'')+L.map(([t,n])=>compte&&n>1?`${t} (${n})`:t).join(', ')}
// Ce qu'on écrit sous une coupe, du plus complet au plus court : les pièces et leurs murs, les murs seuls, ou rien.
function origines({pieces}){
  const N=new Map(),tous=new Map(),plus=(m,o)=>m.set(o.ou,(m.get(o.ou)||0)+o.n);for(const o of pieces){if(!N.has(o.nom))N.set(o.nom,new Map());plus(N.get(o.nom),o);plus(tous,o)}
  const noms=compte=>[...N].map(([nom,m])=>{const t=dansMurs(m,compte);return nom+(t&&(/^mur/.test(t)?', ':' ')+t)}).join('\u00a0; '),n=[...tous.keys()].filter(Boolean).length,murs=dansMurs(tous,false);
  return[noms(true),noms(false),dansMurs(tous,true),murs,n>1?`${n} ${pieces[0].luc?'lucarnes':'murs'}`:'',murs.replace(/^murs? /,'')]}
// Une rangée en toutes lettres, de gauche à droite : les coupes de même longueur ensemble, puis les pièces qu'elles donnent et leurs murs.
const enPieds=(l,D)=>l>=96?D.pieds(l):D.pouces(l);
function enSuite(q){const L=[];for(const c of q.coupes){const o=L.at(-1);if(o&&Math.round(o.l*16)===Math.round(c.l*16)){o.n++;o.pieces.push(...c.pieces)}else L.push({l:c.l,n:1,pieces:[...c.pieces]})}return L}
const enMots=(q,D)=>enSuite(q).map(o=>(o.n>1?`${o.n} × `:'')+enPieds(o.l,D)).join(' + '),
  enNoms=q=>enSuite(q).map(o=>origines(o)[0]).join(' + ');
// Ce qu'il faut savoir avant de couper : le compte, qui est celui de la commande, puis comment lire les rangées.
const phrases=(C,dessin=true)=>[`${nombre(C.planches)} planche${s_(C.planches)} pour ${nombre(C.pieces)} pièce${s_(C.pieces)}`+(C.formules?', sans aucune perte. Les formules de métré comptent autrement : leurs quantités ne se comparent pas à celles-ci.':C.perte?` : c’est le compte net de la commande. Les planches qu’elle ajoute pour la perte de ${C.perte} % restent en réserve.`:' : c’est le compte de la commande, qui n’ajoute aucune perte.'),
  `Couper de gauche à droite, trait de scie de 1/8 po. ${dessin?'En hachuré, la chute':'La chute'} : ${nombre(C.chute)} % du bois, traits compris.`+(C.murs?` ${dessin?'Sous une pièce, son nom et son mur':'À côté, le nom des pièces et leur mur'}${C.usine?', ou sa section':''} : une lettre au contour, un numéro à l’intérieur, et le nombre de pièces entre parenthèses.`:'')+(C.murs&&C.usine?' « Haut » : le rang du haut de la sablière, à poser au chantier.':'')+(C.lucarnes?' L1, L2 et les suivantes : la lucarne où va la pièce.':'')];
// Le bois que la commande compte autrement : il ne faut pas le chercher ici.
const absents=({hors:L})=>L.length?`Comptés à part dans la commande, et absents de ce plan : ${L.length>1?L.slice(0,-1).join(', ')+' et ':''}${L.at(-1)}.`:'';
function dessiner(d,p,{entete,couper,M,W,L_,GRIS,MARINE,ROUGE,Pdf,D}){
  const C=d.decoupe,titre='Plan de coupe'+(C.partie?', '+C.partie:''),sous=d.sousCommande,long=l=>enPieds(l,D),BAS=742;
  let y=entete(d,p,titre,sous)+2;const suite=()=>{y=entete(d,p,titre+' (suite)',sous)},ecrire=(t,o)=>{for(const l of couper(t,W,o.t,o.g)){if(y>BAS)suite();p.texte(M,y,l,o);y+=o.t*1.35}};
  // La place d'une planche de 16 pi, entre le nombre de planches et la case à cocher.
  const X=M+70,H=14,k=(W-70-24)/PLEIN;
  if(C.planches){const[a,b]=phrases(C);ecrire(a,{t:10});ecrire(b,{t:8.5,c:GRIS})}
  // Ce que ce plan ne dit pas se lit avant de couper : au bout du document, ces lignes prenaient parfois une feuille à elles seules.
  for(const q of C.longues)ecrire(`Hors de ce plan, à confirmer : ${q.titre}, ${q.n} pièce${s_(q.n)} de ${q.bois} de plus de 16 pi (${q.l.map(l=>D.pieds(l)).join(' ; ')}).`,{t:9.5,g:true,c:ROUGE});
  ecrire(absents(C),{t:8.5,c:GRIS});
  for(const[i,g]of C.groupes.entries()){
    const tete=plus=>{const x=M+Pdf.largeur(g.bois+' ',13,true)+3,n=`${nombre(g.planches)} planche${s_(g.planches)}, ${nombre(g.pieces)} pièce${s_(g.pieces)}`,t=[11,10,9].find(t=>Pdf.largeur(g.titre+plus,t)<=L_-44-Pdf.largeur(n,9)-x)||8;y+=i||plus?16:12;p.texte(M,y,g.bois,{t:13,g:true}).texte(x,y,g.titre+plus,{t}).texte(L_-36,y,n,{t:9,c:GRIS,a:'d'}).texte(L_,y,'Coupé',{t:9,c:GRIS,a:'d'});y+=7};
    if(y+62>BAS)suite();tete('');
    for(const q of g.rangs){
      // Chaque coupe à sa place, au même endroit que sur la planche ; sa longueur dedans, son mur dessous.
      let s=0;const B=q.coupes.map(c=>{const a=X+s*k,w=c.l*k;s+=c.l+TRAIT;const dans=[[long(c.l),9],[long(c.l),8],[long(c.l).replace(/ po$/,''),8],[long(c.l).replace(/ po$/,''),6.8]].find(([t,z])=>Pdf.largeur(t,z,true)<=w-3),sous=origines(c).find(t=>t&&Pdf.largeur(t,7)<=w-1.6);return{a,w,c,dans,sous}}),
       // Une coupe trop courte pour porter son nombre ou son nom : la planche se lit alors en toutes lettres, sans qu'une longueur se coupe en bout de ligne.
       muets=B.some(b=>!b.dans),anonymes=B.some(b=>!b.sous),bas=B.some(b=>b.sous),dit=muets||anonymes?couper([muets?`De gauche à droite : ${enMots(q,D).split(' + ').map(t=>t.replace(/ /g,'\u00a0')).join(' + ')}.`:'',anonymes?`${muets?'Pièces':'Pièces, de gauche à droite'} : ${enNoms(q)}.`:''].filter(Boolean).join(' '),L_-X,7.5):[],
       haut=H+(bas?8:0)+(dit.length?1+9*dit.length:0),pas=Math.max(haut,20.5)+6;
      if(y+pas>BAS){suite();tete(' (suite)')}
      p.texte(M,y+9.5,`${q.n} planche${s_(q.n)}`,{t:10,g:true}).texte(M,y+20,`de ${q.format/PI} pi`,{t:9,c:GRIS});
      B.forEach((b,j)=>{p.rect(b.a,y,b.w,H,{f:TEINTES[j%2],c:MARINE,e:.6});if(b.dans)p.texte(b.a+b.w/2,y+H/2+b.dans[1]*.36,b.dans[0],{t:b.dans[1],g:true,a:'c'});if(b.sous)p.texte(b.a+b.w/2,y+H+7.2,b.sous,{t:7,a:'c',c:GRIS})});
      const fin=X+q.format*k,de=Math.min(fin,X+s*k);
      if(fin-de>.4){for(let t=de-H+4;t<fin;t+=4){const a=Math.max(t,de),b=Math.min(t+H,fin);if(b>a)p.trait(a,y+H-(a-t),b,y+H-(b-t),{e:.35,c:'#8fa3b8'})}
        p.rect(de,y,fin-de,H,{c:GRIS,e:.5});const t=D.pouces(Math.floor(q.reste*16)/16),w=Pdf.largeur(t,7.5);if(q.reste>=12&&w<=fin-de-6)p.rect((de+fin)/2-w/2-2,y+3,w+4,H-6,{f:'#ffffff',c:null}).texte((de+fin)/2,y+H/2+2.7,t,{t:7.5,a:'c',c:GRIS})}
      dit.forEach((t,i)=>p.texte(X,y+H+(bas?16:8)+9*i,t,{t:7.5,c:GRIS}));
      p.rect(L_-11,y+2,10.5,10.5,{e:.7});y+=pas}}}

const api={TRAIT,FORMATS,debiter,compter,resteDe,regrouper,origines,enMots,enNoms,phrases,absents,dessiner};
if(typeof module!=='undefined')module.exports=api;else racine.Debit=api;
})(typeof window!=='undefined'?window:globalThis);
