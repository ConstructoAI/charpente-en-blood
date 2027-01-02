// Des gestes qui se croisent : un décroché au garage d'une maison dont l'étage s'arrête avant, un avis qui parle d'un plan qu'on a quitté, une carte dont
// l'ouverture vient de partir, un étage demandé pendant que le contour ne ferme pas. Rien ne doit agir sur la mauvaise chose ni sur le mauvais plan.
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+d),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const {p,fin}=await ouvrir({port:8394,w:1280,h:900});const pause=ms=>p.waitForTimeout(ms);
const plan=()=>p.evaluate(()=>{const e=JSON.parse(localStorage["charpente-2"]||"null");return e?.etat||e}),statut=async()=>plat(await p.textContent("#stat")),avis=async()=>await p.isVisible("#avis")?plat(await p.textContent("#avis")):"";
const fermer=async()=>{if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{})};
const modele=async i=>{if(!await p.isVisible("#pr-modeles button")){await p.evaluate(()=>scrollTo(0,0));if(await p.locator('[data-a="modeles"]').count())await p.click('[data-a="modeles"]');else{await p.click("#projet");await pause(150);await p.click("#pr-modeles summary")}await pause(200)}await p.click(`#pr-modeles [data-i="${i}"]`);await pause(900)};
const ecrire=async q=>{await p.evaluate(async d=>{location.hash="plan="+await Partage.emballer(d)},{nom:"Essai",plan:q});await p.waitForFunction(()=>!location.hash);await pause(600);await fermer()};
const lignes=()=>p.$$eval("#q-achat tr",T=>{let g="";return T.flatMap(r=>r.classList.contains("groupe")?(g=r.textContent,[]):[{g,nom:r.querySelector("th").firstChild?.textContent||"",total:r.children[2].textContent}])}).then(L=>L.map(l=>({g:plat(l.g),nom:plat(l.nom),total:plat(l.total)})));
const taper=async t=>{for(const c of String(t))await p.keyboard.press(c);await p.keyboard.press("Enter");await pause(200)};

// 1. Les formes des murs du garage : le sous-sol et l'étage, qui s'arrêtent avant lui, gardent leur rectangle.
await modele(2);await fermer();const base=await plan();
for(const m of[1,2,3,4])for(const f of["retrait","saillie","creux","avancee"]){await ecrire(base);await p.click(`#lettres button[data-i="${m}"]`);await pause(120);const b=p.locator(`#formes [data-f="${f}"]`);if(!await b.isVisible())continue;await b.click();await pause(200);if(await p.isVisible("#k-fermer"))await p.click("#k-fermer");await pause(200);const t=await statut();verifier(`mur ${"ABCDE"[m]}, ${f} : sous-sol et étage intacts`,/Sous-sol 832/.test(t)&&/2e 832/.test(t),t)}
// Le retrait d'un étage qu'on a enlevé suit quand même ses murs : il revient juste quand l'étage revient.
{const q=JSON.parse(JSON.stringify(base));q.bat.n=1;q.niveaux[1].rec=[0,0,0,0,0,0,24,0];await ecrire(q);await p.click('#lettres button[data-i="0"]');await pause(120);await p.click('#formes [data-f="creux"]');await pause(200);if(await p.isVisible("#k-fermer"))await p.click("#k-fermer");await pause(200);const r=(await plan()).niveaux[1].rec;verifier("le retrait d’un étage enlevé suit son mur",r?.length===12&&r[10]===24&&r.filter(Boolean).length===1,JSON.stringify(r))}
// Un sous-sol qui sortirait de la maison se dit.
await ecrire({...base,forme:{d:[0,3,0,1,2,1,2,3],l0:[384,60,204,324,204,108,384,372],v:[384,60,204,324,204,108,null,null]},pig:null,bat:{...base.bat,n:1,ss:1},niveaux:[0,1,2,3].map(k=>({baies:null,cloisons:null,esc:null,sens:null,H:8,rec:k===3?[null,348,156,null,null,null,null,null]:null,exi:null,pig:null,hauts:null,sansEsc:1}))});
{const t=await statut();verifier("un sous-sol hors de la maison est signalé",/font sortir des murs de la maison/.test(t),t)}

// 2. Un avis à bouton ne survit ni à un autre geste ni à un autre plan.
await modele(0);await p.click('#outils [data-vue="cloisons"]');await pause(150);await p.click("#lettres .interieur >> nth=2");await pause(120);await p.click("#cl-retirer");await pause(250);verifier("le retrait offre d’annuler",/Annuler/.test(await avis()),await avis());
await p.click('#H [data-x="9"]');await pause(300);verifier("un autre geste, et l’offre s’en va",await avis()==="",await avis());
await p.click('#outils [data-vue="contour"]');await pause(120);await p.click('#lettres button[data-i="0"]');await pause(120);
{const j=await p.$eval("#baies [data-l]",b=>b.dataset.l);await p.click(`#baies [data-l="${j}"]`);await taper(7);verifier("7 po tapés : la page demande",/Mettre 7 pi/.test(await avis()),await avis());await modele(3);const t=await avis();verifier("un autre plan s’ouvre, la question s’en va",!/Mettre 7 pi/.test(t),t);await fermer()}

// 3. La carte d'une ouverture se ferme quand la fiche en retire une autre.
await modele(0);await fermer();
{const q=await plan(),i=q.niveaux[0].baies.findLastIndex(b=>b.m===0);await p.locator(`#plan .prise.baie[data-baie="${i}"]`).click({force:true});await pause(300);verifier("la carte s’ouvre",await p.isVisible("#carte"));await p.locator("#baies [data-x]").first().click();await pause(300);verifier("une autre ouverture part : la carte se ferme",!await p.isVisible("#carte"));
 const r=await plan();verifier("et une seule est partie",r.niveaux[0].baies.length===q.niveaux[0].baies.length-1,r.niveaux[0].baies.length)}

// 4. Un étage demandé pendant que le contour ne ferme pas : le choix est gardé, la page reste debout.
await ecrire({...base,forme:{d:[0,1,2,3],l0:[288,240,288,240],v:[288,240,336,240]},pig:null,bat:{...base.bat,n:1,ss:0},niveaux:[0,1,2,3].map(()=>({baies:null,cloisons:null,esc:null,sens:null,H:8,rec:null,exi:null,pig:null,hauts:null,sansEsc:0}))});
verifier("l’écart est dit",/ne ferme pas/.test(await statut()),await statut());await p.click('#b-n [data-x="2"]');await pause(300);await p.click('#b-ss [data-x="1"]');await pause(300);{const q=await plan();verifier("deux étages et sous-sol gardés",q.bat.n===2&&q.bat.ss===1&&/ne ferme pas/.test(await statut()),JSON.stringify(q.bat)+await statut())}

// 5. La pente ramenée pour un seul versant ne suit pas au plan suivant.
await modele(0);await fermer();await ecrire({...await plan(),S:9});await p.click('#b-toit [data-x="1"]');await pause(300);await modele(4);await fermer();await p.click('#b-toit [data-x="2"]');await pause(300);{const q=await plan();verifier("le chalet garde sa pente de 3/12",q.S===3,q.S)}

// 6. Par formules, une cloison se compte à sa hauteur, même sous un mur de pignon qui suit le toit.
await modele(4);await fermer();await p.click('#q-liste [data-x="formules"]');await pause(200);{const L=(await lignes()).filter(l=>/^3\.19\.01/.test(l.g)),q=plat(await p.textContent("#q-questions"));verifier("cloisons du chalet : poteaux de 8 pi, aucune question",L.some(l=>/93 1\/4/.test(l.nom))&&!L.some(l=>/× 10 pi \(poteau\)/.test(l.nom))&&!/barème/.test(q),JSON.stringify(L)+q)}await p.click('#q-liste [data-x="plan"]');

// 7. Une porte de garage basse dans un mur de 9 pi : il suffit de la régler.
await modele(3);await fermer();{const q=await plan(),i=q.niveaux[0].baies.findIndex(b=>b.t==="garage");q.niveaux[0].baies[i].haut=84;await ecrire(q);await p.locator(`#plan .prise.baie[data-baie="${i}"]`).click({force:true});await pause(300);const t=plat(await p.textContent("#o-note"));verifier("aucun muret quand le mur a la place",/Le mur a la place/.test(t)&&!/muret/.test(t),t)}
await fin();
