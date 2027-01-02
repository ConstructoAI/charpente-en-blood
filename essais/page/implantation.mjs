// Les pages d'implantation des fiches de chantier : cotes depuis la face extérieure, trémies, ouvertures, diagonales. Puis les longs murs en bandes et
// la note sur les feuilles de 4 × 8. Chaque page est relue texte par texte : rien ne se chevauche, rien ne sort de la feuille.
import {ouvrir} from "./commun.mjs"; import fs from "node:fs";
// Chaque plan est posé dans un appareil vierge, puis la page se recharge.
const {p,fin}=await ouvrir({port:8198,avant:`{const q=sessionStorage.getItem("essai");if(q){localStorage.clear();localStorage.setItem("charpente-2",q);sessionStorage.removeItem("essai")}}`});
let rates=0;const verifier=(quoi,ok)=>{if(!ok)rates++;console.log(ok?"juste ":"ERREUR",quoi)};
const rect=(l,h)=>({d:[0,1,2,3],l0:[l,h,l,h],v:[l,h,l,h]}),mur=(f,g,o={})=>({f,g,c:[1,1],e:3.5,p:0,...o}),niveaux=(...l)=>[0,1,2,3].map(k=>({baies:null,cloisons:null,esc:null,sens:null,H:8,...(l[k]||{})}));
const plan=(forme,niv,bat={})=>({forme,niveaux:niv,bat:{n:1,ss:0,et:1,beton:96,ep:8,hors:12,chauffe:1,...bat},sol:{t:1,prof:11.875,ep:16,portee:20},E:16,S:6});
const pi=v=>p.evaluate(v=>Dessin.pieds(v),v);

// Les fiches d'un plan : pour chaque page, son titre et ses textes avec la boîte qu'ils occupent.
async function fiches(nom,plan){
 await p.evaluate(q=>sessionStorage.setItem("essai",q),JSON.stringify(plan));await p.reload();await p.waitForTimeout(700);
 const r=await p.evaluate(async()=>{
  const P=Pdf.prototype,{texte,page,rect}=P,docs=new Map(),note=(pdf,o)=>docs.get(pdf)?.at(-1).push(o);
  // La page essaie parfois une feuille ou un plan de coupe dans un document à part, pour en connaître la longueur : les fiches sont le plus long.
  P.page=function(...a){docs.set(this,[...docs.get(this)||[],[]]);return page.apply(this,a)};
  P.texte=function(x,y,t,o={}){const s=o.t||10,w=Pdf.largeur(t,s,o.g),q=o.a==="c"?w/2:o.a==="d"?w:0;note(this,{t:String(t).replace(/\u00a0/g," "),s,g:!!o.g,B:o.v?[x-s*.72,y-w+q,x+s*.05,y+q]:[x-q,y-s*.72,x-q+w,y+s*.05]});return texte.call(this,x,y,t,o)};
  P.rect=function(x,y,w,h,o={}){if((o.f==="#f97316"||o.f==="#0078d4")&&w>10&&w<16&&Math.abs(w-h)<.1)note(this,{carre:true,t:"■",B:[x,y,x+w,y+h]});return rect.call(this,x,y,w,h,o)};
  document.querySelector("#f-pdf").click();for(let i=0;i<120&&!window.__fichiers.length;i++)await new Promise(r=>setTimeout(r,50));Object.assign(P,{texte,page,rect});const T=[...docs.values()].sort((a,b)=>b.length-a.length)[0]||[];return{T,b:window.__fichiers[0]?.b}});
 if(!r.b){verifier(nom+" : fiches produites",false);return[]}fs.writeFileSync(`implantation-${nom}.pdf`,Buffer.from(r.b,"base64"));
 const pages=r.T.map(l=>({titre:l.find(q=>q.s>=20)?.t||"",l,a:t=>l.some(q=>t instanceof RegExp?t.test(q.t):q.t===t),tout:l.map(q=>q.t).join(" ")})),mal=[];
 for(const{titre,l}of pages.filter(q=>/^(Implantation|Mur)/.test(q.titre))){for(const q of l)if(q.B[0]<24||q.B[2]>588||q.B[1]<20||q.B[3]>776)mal.push(`${titre} : « ${q.t} » sort de la feuille`);
  l.forEach((a,i)=>l.slice(i+1).forEach(b=>{const w=Math.min(a.B[2],b.B[2])-Math.max(a.B[0],b.B[0]),h=Math.min(a.B[3],b.B[3])-Math.max(a.B[1],b.B[1]);if(w<.6||h<.6)return;const[c,o]=a.carre?[a.B,b.B]:[b.B,a.B];if((a.carre||b.carre)&&o[0]>=c[0]-.5&&o[2]<=c[2]+.5&&o[1]>=c[1]-.5&&o[3]<=c[3]+.5)return;mal.push(`${titre} : « ${a.t} » sur « ${b.t} »`)}))}
 verifier(`${nom} : rien ne se chevauche, rien ne sort (${pages.length} pages)`,!mal.length);for(const t of mal.slice(0,6))console.log("   ",t);return pages}
const implantations=P=>P.filter(q=>/^Implantation/.test(q.titre)&&!/suite/.test(q.titre)),dit=(q,t)=>q.tout.includes(t);

// Un garage : deux portes, une petite porte, une fenêtre, aux places saisies. Ni mur intérieur ni escalier.
let P=await fiches("garage",plan(rect(480,336),niveaux({baies:[{m:0,a:24,l:111,bas:0,t:"garage"},{m:0,a:153.5,l:111,bas:0,t:"garage"},{m:1,a:30,l:38.5,bas:0},{m:2,a:120,l:48,bas:36}]})));let I=implantations(P);
verifier("une seule implantation, juste après le plan",I.length===1&&P.indexOf(I[0])===1);verifier("les deux diagonales",dit(I[0],"les deux diagonales")&&dit(I[0],await pi(Math.hypot(480,336))));
verifier("bords et centre de chaque ouverture",["2'-0\"","6'-7 1/2\"","11'-3\"","12'-9 1/2\"","17'-5\"","22'-0 1/2\"","2'-6\"","4'-1 1/4\"","5'-8 1/2\"","10'-0\"","12'-0\"","14'-0\""].every(t=>I[0].a(t)));verifier("ni table de murs ni trémie",!dit(I[0],"Murs intérieurs")&&!dit(I[0],"Trémie"));

// Un L sur sous-sol, avec étage : des murs saisis, d'autres laissés au dessin, un escalier droit qui monte du sous-sol, un autre en U collé au mur B.
const L={d:[0,1,2,1,2,3],l0:[528,216,240,96,288,312],v:[528,216,240,96,288,312]};
P=await fiches("L",plan(L,niveaux({cloisons:[mur([0,.5,1,.5],0,{p:1,e:5.5,d:150,s:-1,portes:[{a:60,l:32.5}]}),mur([.25,.5,.25,1],90,{d:120,s:1}),mur([.4,.6,.4,1],90)],esc:{p:[.85,.2],sens:1,forme:2,gauche:1,large:36,giron:10.25,x:{s:1,d:0},y:{s:-1,d:0}}},{cloisons:[mur([.3,0,.3,1],90,{d:100,s:1})]},null,{cloisons:[mur([0,.5,.8,.5],0,{c:[1,0],d:140,s:-1,l:400})],esc:{p:[.2,.25],sens:0,forme:0,gauche:1,large:36,giron:10.25,x:{s:-1,d:24},y:{s:-1,d:30}}}),{n:2,ss:1}));I=implantations(P);
verifier("une implantation par niveau, chacune après son plan",I.length===3&&I.every(q=>/^Plan/.test(P[P.indexOf(q)-1].titre))&&["sous-sol","rez-de-chaussée","2e étage"].every((t,i)=>I[i].titre.endsWith(t)));
const[SS,RC,E2]=I;verifier("diagonales des deux ailes du L",dit(RC,await pi(Math.hypot(528,216)))&&dit(RC,await pi(Math.hypot(288,312))));
// Une distance libre saisie, plus l'épaisseur du mur extérieur : 150 + 5 1/2 de A, 120 + 5 1/2 de F ; dans le béton, 140 + 8 et 30 + 8 de A.
verifier("murs saisis, cotés de la face d’où l’on a mesuré",["12'-11 1/2\"","12'-11 1/2\" de A","4'-7\" de C","10'-5 1/2\"","10'-5 1/2\" de F","10'-0\" jusqu’à F"].every(t=>RC.a(t)));verifier("sous-sol : de la face du béton",SS.a("12'-4\" de A")&&dit(SS,"la face extérieure du béton"));
verifier("le mur laissé au dessin est marqué, toutes ses distances aussi",["≈ 6'-3 1/16\"","≈ 6'-3 1/16\" de D","≈ 17'-5 7/16\" de F","≈ 6'-8 7/16\" jusqu’à 2","≈ 5'-9 9/16\" jusqu’à D"].every(t=>RC.a(t))&&dit(RC,"mesure prise du dessin"));verifier("rien d’autre n’est marqué",RC.l.filter(q=>/^≈ \d/.test(q.t)).length===5&&!dit(SS,"≈")&&!dit(E2,"≈"));verifier("le bout libre est coté",SS.a(/Bout droit libre, à /));verifier("la porte intérieure",RC.a(/du bout gauche : 5'-0" à 7'-8 1\/2", centre 6'-4 1\/4"/));
verifier("trémie : deux dimensions et deux distances",RC.a("Trémie de l’escalier du sous-sol :")&&RC.a(/^\S+( \S+)? × 3'-0", à .* de F et à 3'-2" de A\./));
verifier("escalier en U collé aux murs B et A",RC.a("Escalier vers le 2e étage :")&&RC.a(/à 0'-5 1\/2" de B et à 0'-5 1\/2" de A/));verifier("sa trémie est au 2e étage",E2.a("Trémie de l’escalier du rez-de-chaussée :")&&!dit(E2,"Escalier vers"));

// Une poutre sur colonnes au sous-sol, le long de l'escalier : chaque semelle a ses deux distances, et la poutre ne gêne pas la première marche.
P=await fiches("semelles",plan(rect(480,336),niveaux(null,null,null,{cloisons:[mur([0,.5,1,.5],0,{p:2,e:4.5,d:157.75,s:-1})],esc:{p:[.3,.4],sens:0,forme:0,gauche:1,large:36,giron:10.25,x:{s:-1,d:96},y:{s:-1,d:121.75}}}),{ss:1}));I=implantations(P);
{const q=I[0].l.find(q=>/^\d+ semelles de \d+ × \d+ × \d+ po :$/.test(q.t)),d=I[0].l.find(q=>/^centrées à 14'-0" de A et à .*" de D\.$/.test(q.t)),n=parseInt(q?.t),c=(d?.t.match(/\d+'-[^"]*"/g)||[]).slice(1),achat=(await p.locator("#q-achat tr").allTextContents()).find(t=>/^Semelle de colonne/.test(t))||"";
 verifier("semelles de colonne : à 14 pi de A, et une distance pour chacune",I[0].a("Semelles de colonne")&&n>=3&&c.length===n&&new Set(c).size===n&&achat.replace(/\u00a0/g," ").endsWith(`${n}${n}`));if(!d)console.log("   ",q?.t,I[0].tout.slice(-500));verifier("aucune au rez-de-chaussée",!dit(I[1],"emelle"));
 verifier("la poutre longe l’escalier sans le gêner",!/34 po libres/.test(await p.textContent("#q-etat")))}

// Une baie en biais : ses ouvertures vont au tableau, et l'équerre se prend sur les vrais coins.
P=await fiches("baie",plan({a:[0,90,180,225,180,135,180,270],d:[0,1,2,3,2,2,2,3],l0:[588,336,192,59.4,120,59.4,192,336],v:[588,336,null,59.4,120,59.4,192,null]},niveaux({cloisons:[mur([0,.45,1,.45],0,{p:1,e:5.5}),mur([.6,0,.75,.45],63)]})));const RCb=implantations(P)[0];
verifier("ouvertures en biais au tableau",dit(RCb,"Ouvertures, du coin gauche vu de l’extérieur")&&["D","F"].every(n=>RCb.l.filter(q=>q.t===n).length===2));verifier("diagonales entre les vrais coins",dit(RCb,await pi(Math.hypot(588,336))));verifier("mur en biais : ses deux bouts",RCb.a(/^En biais\. Ses bouts, .*≈ .* de H, à gauche, et ≈ /));
// La baie au bas d'un plan chargé de murs, dont un bout de 16 po : l'échelle baisse d'un cran, et chaque lettre, chaque numéro garde sa place.
const forme=await p.evaluate(pts=>{const f=Dessin.forme(pts);f.v=Dessin.resoudre(f).L.map(l=>Math.round(l*16)/16);return f},[[0,268.8],[153.6,268.8],[187.2,302.4],[283.2,302.4],[316.8,268.8],[470.4,268.8],[470.4,0],[0,0]]);
const charge=[mur([.05,.35,.55,.35],0),mur([.3,.45,.95,.45],0,{d:16,s:1}),mur([.1,.38,.1,.42],90),mur([.2,.5,.2,1],90,{p:1}),mur([.33,.5,.33,1],90),mur([.47,0,.47,.3],90,{portes:[{a:20,l:32.5}]}),mur([.6,.5,.6,1],90,{d:60,s:1}),mur([.75,.5,.75,1],90,{e:5.5}),mur([.8,0,.8,.4],90),mur([.2,.75,.3,.75],0)];
P=await fiches("chargee",plan(forme,niveaux({cloisons:charge},{cloisons:charge.slice(2)},null,{cloisons:charge}),{n:2,ss:1}));for(const q of implantations(P)){const seuls=q.l.filter(o=>o.g&&o.s>7.9).map(o=>o.t);verifier(q.titre+" : chaque lettre et chaque numéro sur le plan",[..."ABCDEFGH"].every(t=>seuls.includes(t))&&q.l.filter(o=>o.s===8&&/^\d+$/.test(o.t)).length>=7)}
// Un losange n'a pas de rectangle : on le dit.
P=await fiches("losange",plan({a:[0,60,180,240],d:[0,1,2,3],l0:[360,240,360,240],v:[360,240,360,240]},niveaux({cloisons:[mur([.5,0,.5,1],90)]})));verifier("mur droit sans face parallèle",implantations(P)[0].a(/^Sans mur extérieur parallèle/));verifier("aucune diagonale inventée",dit(implantations(P)[0],"aucun rectangle ne relie de vrais coins")&&!dit(implantations(P)[0],"diagonales, du coin"));
// Une longueur encore estimée se voit partout où elle compte : pas du côté saisi, mais du côté opposé. Un bout libre accroché à un mur dessiné l'est aussi.
P=await fiches("estime",plan({...L,v:[528,null,240,null,null,312]},niveaux({cloisons:[mur([0,.25,1,.25],0,{d:100,s:-1}),mur([.3,.3,.3,1],90),mur([.3,.6,.5,.6],0,{c:[1,0],d:60,s:-1,l:72})]})));const ES=implantations(P)[0];
verifier("diagonale estimée, marquée",ES.a(/^Équerre : .* fait ≈ /));verifier("côté saisi sûr, côté opposé à confirmer",["8'-9 1/2\" de A","≈ 8'-11\" de C","8'-4\" jusqu’à A","43'-1\""].every(t=>ES.a(t)));verifier("bout libre d’un mur accroché à un mur dessiné",ES.a(/^Bout droit libre, à ≈ /)&&ES.a("6'-0\""));

// Un mur de 60 pi en deux bandes ; un mur de 36 pi d'un seul tenant.
P=await fiches("long",plan(rect(720,432),niveaux()));const A=P.find(q=>q.titre==="Mur A"),B=P.find(q=>q.titre==="Mur B"),bandes=A.l.filter(q=>/^Bande \d de 2/.test(q.t));
verifier("deux bandes et deux repères de raccord",bandes.length===2&&A.l.filter(q=>q.t==="Raccord").length===2);verifier("36 pi d’un seul tenant",!B.a(/^Bande/)&&B.a("36 pi"));
const marques=A.l.filter(q=>q.s===6.8).map(q=>q.t),doubles=marques.filter((t,i)=>marques.indexOf(t)!==i);console.log("poteau commun aux deux bandes :",doubles.join(", "));verifier("un seul poteau en commun",doubles.length===1);
const suite=P[P.indexOf(A)+1];verifier("la liste de coupe suit",A.a("Liste de coupe")||suite.titre==="Mur A (suite)"&&suite.a("Liste de coupe"));
const notes=P.filter(q=>dit(q,"des feuilles de 4 × 8 ne couvrent pas ce mur de 97 1/8 po"));verifier("la note des feuilles de 4 × 8, une seule fois",notes.length===1&&notes[0]===A);
verifier("le nom au bas de chaque page",P.at(-1).l.filter(q=>/^Gracieuseté de Constructo AI/.test(q.t)).length===P.length);
await fin();process.exitCode=rates?1:0;
