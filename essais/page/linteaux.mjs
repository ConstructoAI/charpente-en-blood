// Les linteaux, en haut ou à l'ouverture : le réglage et ce qu'il dit, la liste de coupe d'un mur, la commande, une ouverture qu'on baisse sans toucher au linteau,
// les fiches, un plan d'avant et un plan reçu par lien.   node essais/page/linteaux.mjs
import {ouvrir} from "./commun.mjs";
const verifier=(quoi,ok,d="")=>console.log(ok?"juste ":"ERREUR",quoi,ok?"":"| "+(typeof d==="string"?d:JSON.stringify(d))?.slice(0,900)),plat=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim(),egal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Un plan rangé d'avance, avant que la page s'ouvre : `essai` est le texte à mettre à la place du dernier plan.
const {p,fin}=await ouvrir({port:8870,w:1280,h:900,dpr:1,avant:`{const q=sessionStorage.getItem("essai");if(q){localStorage.clear();localStorage.setItem("charpente-entreprise",'{"images":"0"}');localStorage.setItem("charpente-2",q);sessionStorage.removeItem("essai")}}`});
const pause=ms=>p.waitForTimeout(ms),texte=async s=>plat(await p.textContent(s)),presse=()=>texte("#b-lin [aria-pressed=true]"),regler=async(g,x)=>{await p.click(`#${g} [data-x="${x}"]`);await pause(450)};
const fermer=async()=>{if(await p.isVisible("#avis .fermer"))await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{})};
const modele=async nom=>{await p.evaluate(async nom=>{const m=Maisons.LISTE.find(m=>m.nom===nom);location.hash="plan="+await Partage.emballer({nom:m.nom,plan:Maisons.plan(m)})},nom);await p.waitForFunction(()=>!location.hash,null,{timeout:60000});await pause(900);await fermer()};
const mur=async l=>{await p.locator("#lettres button",{hasText:new RegExp("^"+l+"$")}).click();await pause(250)},coupe=async()=>(await p.$$eval("#coupe tr",L=>L.map(r=>[...r.children].map(c=>c.textContent)))).map(r=>r.map(plat)),de=(L,r)=>L.filter(l=>r.test(l[0]));
const commande=async()=>(await p.$$eval("#q-achat tr:not(.groupe)",L=>L.map(r=>[...r.children].map(c=>c.textContent)))).map(r=>r.map(plat).join(" | "));
const fiches=async()=>{await p.evaluate(()=>{window.__fichiers.length=0});await p.click("#f-pdf");for(let k=0;k<120&&!await p.evaluate(()=>window.__fichiers.length);k++)await pause(150);const s=Buffer.from(await p.evaluate(()=>window.__fichiers[0].b),"base64").toString("latin1");
 return[...s.matchAll(/stream\n([\s\S]*?)endstream/g)].map(([,f])=>[...f.matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>plat(Buffer.from(m[1],"hex").toString("latin1").replace(/\x92/g,"’"))).join(" ")).join("\n")};

// 1. Un plan neuf : en haut. Dans un mur de 8 pi, le linteau d'une ouverture ordinaire touche à la fois la sablière et l'ouverture : rien ne change d'une façon à l'autre.
await modele("Bungalow");verifier("un plan neuf a ses linteaux en haut",await presse()==="En haut",await presse());
verifier("à 8 pi, la page dit que le linteau touche aussi l'ouverture",/^Collés sous la sablière des murs porteurs.*Ici, les murs ne laissent pas de place entre les deux/.test(await texte("#n-lin")),await texte("#n-lin"));
await mur("A");let A=await coupe(),C=await commande();await regler("b-lin",0);verifier("à 8 pi, les deux choix donnent le même mur et la même commande",egal(A,await coupe())&&egal(C,await commande()),[A,await coupe()]);
verifier("à l'ouverture, la page parle des petits poteaux",/^Posés à l’ouverture, avec de petits poteaux au-dessus, jusqu’à la sablière\.$/.test(await texte("#n-lin")),await texte("#n-lin"));

// 2. À 9 pi, il reste un pied sous le linteau. Ses huisseries s'arrêtent sous lui : à 83 3/8 po quand il est à l'ouverture, à 95 3/8 po quand il est en haut.
await regler("H",9);const bas=await coupe(),cBas=await commande();await regler("b-lin",1);const haut=await coupe(),cHaut=await commande(),n=L=>L.reduce((s,l)=>s+ +l[1],0);
verifier("à l'ouverture, des huisseries de 83 3/8 po et aucune tête d'ouverture",de(bas,/huisserie/).every(l=>l[2]==="83 3/8 po")&&de(bas,/huisserie/).length>0&&!de(bas,/^Tête/).length,bas);
verifier("en haut, des huisseries de 95 3/8 po",de(haut,/huisserie/).every(l=>l[2]==="95 3/8 po")&&n(de(haut,/huisserie/))===n(de(bas,/huisserie/)),haut);
verifier("une pièce à plat ferme chaque ouverture, à sa largeur",n(de(haut,/^Tête d’ouverture 2 × 6$/))===n(de(haut,/^Linteau 2 × 10$/))/2&&n(de(haut,/^Tête/))>0,haut);
verifier("les linteaux gardent leur nombre et leur longueur",egal(de(haut,/^Linteau/),de(bas,/^Linteau/))&&de(haut,/^Linteau/).length>0,[de(bas,/^Linteau/),de(haut,/^Linteau/)]);
verifier("la page ne dit plus que les deux se touchent",!/Ici, les murs/.test(await texte("#n-lin"))&&/sans toucher au linteau/.test(await texte("#n-lin")),await texte("#n-lin"));
verifier("la commande prend un peu plus de 2 × 6, et pas un 2 × 10 de plus",cBas.length===cHaut.length&&cBas.every((l,i)=>l===cHaut[i]||/^2 × 6/.test(l))&&!egal(cBas,cHaut),cBas.filter((l,i)=>l!==cHaut[i]).concat(cHaut.filter((l,i)=>l!==cBas[i])));
verifier("les quantités nomment les têtes d'ouverture",/Linteaux et têtes d’ouverture/.test(await texte("#q-corps")),"");

// 3. C'est le but : baisser une fenêtre ne touche ni au linteau ni à ses poteaux. Posé à l'ouverture, il la suit.
const baisser=async()=>{await p.locator("#baies [data-h]").first().click();await pause(250);for(const t of["3","6"])await p.locator("#k-touches button",{hasText:new RegExp(`^${t}$`)}).click();await p.click("#k-touches .suite");await pause(500);if(await p.isVisible("#clavier"))await p.keyboard.press("Escape");await pause(200)};
const fixe=L=>[de(L,/huisserie/),de(L,/^Linteau/)],dessous=async()=>p.$$eval("#baies [data-s]",L=>L.map(b=>b.textContent)).then(l=>l.map(plat));
const avantA=await dessous();await baisser();const apres=await coupe();verifier("une fenêtre moins haute : mêmes linteaux, mêmes huisseries",egal(fixe(apres),fixe(haut)),[fixe(haut),fixe(apres)]);
verifier("et la fenêtre a bien changé",!egal(apres,haut)||!egal(await dessous(),avantA),avantA);

// 4. Les fiches disent les deux hauteurs ; à l'ouverture, une seule.
let F=await fiches();verifier("la fiche du mur donne la tête des ouvertures et le dessous des linteaux",/tête des ouvertures à 84 7\/8 po ; dessous des linteaux, collés sous la sablière, à 96 7\/8 po ;/.test(F),(F.match(/Hauteurs, du plancher brut[^.]{0,200}/)||["rien"])[0]);
verifier("et la liste de coupe de la fiche nomme la pièce à plat",/Tête d’ouverture 2 × 6/.test(F),"");verifier("rien d'illisible dans les fiches",!/NaN|undefined|\[object/.test(F),"");
await regler("b-lin",0);F=await fiches();verifier("à l'ouverture, la fiche donne le dessous des linteaux seulement",/dessous des linteaux à 84 7\/8 po ;/.test(F)&&!/collés sous la sablière/.test(F)&&!/Tête d’ouverture/.test(F),(F.match(/Hauteurs, du plancher brut[^.]{0,200}/)||["rien"])[0]);

// 5. Un plan d'avant ne dit rien de ses linteaux : ils restent à l'ouverture, et sa commande ne change pas. Un plan neuf et son lien gardent le choix.
const vieux=JSON.parse(await p.evaluate(()=>localStorage.getItem("charpente-2")));verifier("le choix s'enregistre avec le plan",vieux.bat.lin===0,vieux.bat);const attendu=await commande();delete vieux.bat.lin;
await p.evaluate(q=>sessionStorage.setItem("essai",q),JSON.stringify(vieux));await p.reload();await pause(1200);verifier("un plan d'avant garde ses linteaux à l'ouverture",await presse()==="À l’ouverture",await presse());verifier("et la même commande",egal(await commande(),attendu),"");
await p.evaluate(()=>{const q=JSON.parse(localStorage.getItem("charpente-2"));q.bat.lin=1;sessionStorage.setItem("essai",JSON.stringify(q))});await p.reload();await pause(1200);verifier("un plan aux linteaux en haut se rouvre tel quel",await presse()==="En haut"&&!egal(await commande(),attendu),await presse());
await p.evaluate(()=>sessionStorage.setItem("essai","null"));await p.reload();await pause(1000);verifier("sans plan, le choix d'office est en haut",await presse()==="En haut",await presse());

// 6. Un mur porteur intérieur fait comme ceux du contour ; une simple cloison garde ses pièces à plat à l'ouverture, que l'on nomme toujours linteau.
await modele("Deux étages");await regler("H",9);{const noms=await p.$$eval("#lettres button",L=>L.map(b=>b.textContent.trim())),vus={porteur:0,simple:0};for(const l of noms.filter(t=>/^\d+$/.test(t))){await mur(l);const t=await texte("#m-titre"),L=await coupe();if(!de(L,/huisserie/).length)continue;const porte=de(L,/^Linteau 2 × 10/).length>0;if(porte){vus.porteur++;if(!de(L,/^Tête d’ouverture/).length)vus.faux=t}else if(de(L,/^Linteau/).length){vus.simple++;if(de(L,/^Tête/).length)vus.faux=t}}
 verifier("murs intérieurs : la tête d'ouverture dans les porteurs seulement",vus.porteur>0&&vus.simple>0&&!vus.faux,vus)}
await fin();process.exit(0);
