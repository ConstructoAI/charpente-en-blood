// Le grenier aménagé, d'un bout à l'autre de la page : le choisir, lire pourquoi le toit le refuse, le régler, l'annuler, le rouvrir et l'envoyer ; ses fermes, la
// commande, les plans de coupe, les mesures de la pièce, le Code, les fiches, la coupe, le classeur et le DXF ; les maisons à étages ; 320, 390 et 412 points
// de large, en clair et en sombre ; enfin la visite à pied. Les fichiers restent dans essais/images/ pour qu'on les regarde.
//   node essais/page/grenier.mjs [page] [etages] [voisins] [largeurs] [visite]      (sans mot, tout)
import fs from "node:fs"; import zlib from "node:zlib"; import {ouvrir} from "./commun.mjs";
const voulu=process.argv.slice(2),fait=n=>!voulu.length||voulu.includes(n);let bon=0,mal=0;const dit=(t,v,d="")=>{console.log(v?"juste ":"FAUX  ",t,v||d===""?"":"| "+d);v?bon++:mal++},net=s=>(s||"").replace(/[\u00a0\u202f]/g," ").replace(/\s+/g," ").trim();
// Un avis se referme seul après neuf secondes : sur un poste occupé, il a pu partir entre le toucher et le regard. Son texte, lui, reste.
// Et un toucher y reste parfois sans réponse : au bout de quinze secondes, il se fait dans la page même, comme toujours les touches du clavier de la page.
// Une image qui ne vient pas en trente secondes se dit, et l'essai continue.
const photo=(p,path)=>p.screenshot({path,timeout:30000}).catch(()=>console.log("image non prise :",path));
const outils=p=>{let lu="";const t=async s=>net(await p.textContent(s)),presse=s=>p.locator(`${s} [aria-pressed="true"]`).textContent(),montrer=s=>p.locator(s).evaluate(e=>e.scrollIntoView({block:"center"})),
 toucher=async s=>{await montrer(s);await p.tap(s,{timeout:15000}).catch(()=>p.locator(s).evaluate(e=>e.click()));await p.waitForTimeout(350)},avis=async()=>{const vu=await p.isVisible("#avis"),v=await t("#avis span"),neuf=vu||v!==lu;lu=v;if(vu)await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{});return neuf?v:""},
 plan=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("charpente-2"))),garde=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return o.P[o.courant].plan}),
 lignes=async s=>(await p.locator(s).evaluateAll(l=>l.map(r=>[...r.cells].map(c=>c.textContent).join(" | ")))).map(net),
 glisser=async(id,v)=>{await p.locator("#"+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))},String(v));await p.waitForTimeout(300)},
 // Une distance au clavier de la page, en pieds puis en pouces. Sans pieds, le champ s'ouvre déjà en pouces.
 saisir=async(s,pi,po="")=>{await toucher(s);await p.waitForSelector("#clavier:not([hidden])");for(const d of[...pi,...po&&pi?["pipo"]:[],...po,"suite"])await p.evaluate(d=>(d==="pipo"?document.querySelector("[data-k=pipo]"):d==="suite"?document.querySelector("#k-touches .suite"):[...document.querySelectorAll("#k-touches button")].find(b=>b.textContent===d)).click(),d);await p.waitForTimeout(350)},
 ecrire=async plan=>{await p.evaluate(async d=>{location.hash="plan="+await Partage.emballer(d)},{nom:"Essai",plan});await p.waitForFunction(()=>!location.hash);await p.waitForTimeout(900);await avis()},
 annuler=()=>toucher('#z-retour [data-r="-1"]'),
 fichier=async(s,ext)=>{const n=await p.evaluate(()=>window.__fichiers.length);await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForFunction(([n,e])=>window.__fichiers.length>n&&window.__fichiers.at(-1).filename.endsWith(e),[n,ext],{timeout:90000});return Buffer.from(await p.evaluate(()=>window.__fichiers.at(-1).b),"base64")};
 return{t,presse,montrer,toucher,avis,plan,garde,lignes,glisser,saisir,ecrire,annuler,fichier}};
const motsPdf=o=>net([...o.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m=>Buffer.from(m[1],"hex").toString("latin1")).join("\n")).replace(/\x92/g,"’");
// Le contenu d'un classeur, sans bibliothèque : chaque fichier de l'archive, décomprimé au besoin.
const motsXlsx=o=>{let r="";for(let i=0;(i=o.indexOf("PK\x03\x04",i,"latin1"))>=0;i+=4){const m=o.readUInt16LE(i+8),n=o.readUInt32LE(i+18),a=i+30+o.readUInt16LE(i+26)+o.readUInt16LE(i+28),b=o.subarray(a,a+n);try{r+=(m?zlib.inflateRawSync(b):b).toString("utf8")}catch{}}return net(r.replace(/<[^>]+>/g," "))};

// La pièce, calculée à la main : sous des arbalétriers de 7 1/4 po dont le dessus est celui du 2 × 4 d'une ferme ordinaire, au-dessus d'un entrait `e` et de 23/32 po de
// panneau. `w` : la portée ; `S` : la pente ; `l`, `h` : la largeur et la hauteur ; `long` : d'un mur de bout à l'autre. En pouces, puis en pieds carrés.
function main({w=336,S=10,l=184,h=96,e=9.25,long=417.875}={}){const s=S/12,k=Math.hypot(1,s),pris=e+.71875+(7.25-3.5)*k,a=(w-l)/2,genou=Math.min(h,a*s-pris),b=(h+pris)/s,plat=Math.min(l,w-2*b),course=(l-plat)/2;
 return{genou,plat,piece:l*long/144,genoux:2*genou*long/144,rampants:2*course*k*long/144,plafond:plat*long/144,bout:(l*genou+(l+plat)/2*(h-genou))/144,debout:Math.min(l,w-2*(2100/25.4+2+pris)/s)*long/144}}
const pres=(a,b,d=.75)=>a!=null&&Math.abs(a-b)<d;

// ── Une maison de 36 × 28 pi ──
const A=await ouvrir({port:8480,h:844}),{p,cote}=A,{t,presse,montrer,toucher,avis,plan,garde,lignes,glisser,saisir,ecrire,annuler,fichier}=outils(p);p.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
const achat=()=>lignes("#q-achat tr"),nombres=l=>l.split(" | ").slice(1).map(v=>+v.replace(/[^\d,]/g,"").replace(",",".")),
 // La quantité nette d'une ligne de la commande, dans le groupe du grenier ou ailleurs.
 quantite=async(nom,grenier)=>{const L=await achat(),i=L.findIndex(l=>l.startsWith("Grenier aménagé")),j=i<0?-1:L.findIndex((l,k)=>k>i&&!/ \| /.test(l)),l=L.filter((_,k)=>(i>=0&&k>i&&(j<0||k<j))===!!grenier).find(l=>l.startsWith(nom));return l?nombres(l)[0]:null},
 fermes=async()=>(await achat()).filter(l=>/^Ferme/.test(l)),code=async()=>net((await p.locator("#code-liste li, #code li").allTextContents()).join("\n")),note=()=>t("#n-grenier");
await p.tap('[data-n="Rectangle"]');await cote("36");await cote("28");if(await p.isVisible("#clavier"))await p.tap("#k-fermer");
dit("aucune pièce dans le toit au départ, et le plan n'en garde rien",await presse("#b-grenier")==="Aucune"&&!await p.isVisible("#d-grenier")&&!("grenier"in await garde()));
// Une feuille de PDF, un classeur ou un dessin qui dirait n'importe quoi.
const sain=(nom,m)=>dit(nom+" : aucun nombre absurde",!/NaN|undefined|Infinity/.test(m),m.match(/.{60}(NaN|undefined|Infinity).{40}/)?.[0]);

if(fait("page")){
// ── Ce que le toit refuse, et la pente qu'il faudrait ──
await toucher('#b-grenier [data-x="1"]');dit("à 6/12, c'est trop bas : "+await note(),/^Grenier aménagé impossible ici, les fermes restent ordinaires\. À 6\/12 sur 28 pi, il resterait 5 pi 3 po de haut au milieu, et il en faut 7 pi 1 po, soit 2,1 m une fois la pièce finie\. À 8\/12, il y tiendrait\.$/.test(await note())&&await p.locator("#n-grenier.faux").count()===1);
dit("les fermes restent ordinaires",(await fermes()).every(l=>!/grenier/.test(l))&&!await p.isVisible("#n-grenier-voir"));dit("la page offre la pente qu'il faut : "+await t("#b-gpente"),await t("#b-gpente")==="Mettre le toit à 8/12");
await toucher("#b-gpente");{const a=await avis();dit("un toucher la met, et le dit : "+a,a==="Pente du toit : de 6/12 à 8/12."&&/^17 fermes de grenier sur toute l’aile/.test(await note())&&!await p.isVisible("#m-gpente"),await note())}
dit("à 8/12, le plafond d'office descend à 7 pi 1 po",/, 7 pi 1 po sous le plafond/.test(await note())&&/2,1 m de haut sur \d+ pi²/.test(await note()),await note());
await annuler();dit("« Annuler » remet 6/12 et le refus",/impossible ici/.test(await note())&&(await garde()).S===6);

// ── À 10/12 ──
await toucher('#b-grenier [data-x="0"]');await glisser("S",10);const avant=await achat(),sans=n=>{const l=avant.find(l=>l.startsWith(n));return l?nombres(l)[0]:null};await toucher('#b-grenier [data-x="1"]');const M=main();
dit("la pièce d'office : "+await note(),/^17 fermes de grenier sur toute l’aile : une pièce de 15 pi 4 po sur 34 pi 9 7\/8 po, 8 pi sous le plafond, plat sur 5 pi 9 15\/16 po ; genoux de 4 pi 1\/2 po\./.test(await note()));
dit(`ses genoux et son plat, à la main : ${M.genou.toFixed(2)} et ${M.plat.toFixed(2)} po`,pres(M.genou,48.5,.05)&&pres(M.plat,69.9375,.05));
dit("où l'on y est debout, une fois finie",new RegExp(`Une fois finie, on y a 2,1 m de haut sur ${Math.round(M.debout)} pi²\\.`).test(await note()),M.debout.toFixed(1)+" | "+await note());
dit("rien de choisi, rien de gardé",JSON.stringify((await garde()).grenier)==="{}"&&/, d’office/.test(await t("#b-glarge"))&&/, d’office/.test(await t("#b-ghaut")));
dit("la page dit ce qu'elle ne règle pas : "+await t("#n-grenier-voir"),/l’escalier qui y monte et sa trémie.*charges d’un plancher habité.*isolant des genoux et des rampants.*si l’on y dort, une fenêtre par où sortir/.test(await t("#n-grenier-voir")));
dit("le résumé le nomme : "+await t("#stat"),/, grenier de 534 pi²\.$/.test(await t("#stat")));
await montrer("#d-grenier");await photo(p,"grenier-reglages.png");

// Les fermes.
await toucher('#outils [data-vue="toit"]');dit("le plan des fermes : "+await t("#stat"),/^19 fermes, dont 17 de grenier et 2 de pignon\./.test(await t("#stat"))&&await p.locator("#plan .fermes .chambre").count()===1);await photo(p,"grenier-plan.png");
{const F=await fermes();dit("la commande : "+F.join(" // "),F.length===2&&/^Ferme de grenier F1, portée de 28 pi ?pente 10\/12, corniche de 16 po, pièce de 15 pi 4 po de large, 8 pi du plancher au plafond, plat sur 5 pi 9 15\/16 po, genoux de 4 pi 1\/2 po ; entrait en 2 × 10 au dessin, à confirmer par son fabricant \| 17/.test(F[0])&&/^Ferme de pignon F2G.* \| 2 /.test(F[1]))}

// La commande : ce que la pièce ajoute, recompté à la main, et ce qu'elle retire au comble et aux pignons. Ses deux fenêtres, de 60 × 54 po, ont 22,5 pi² chacune.
const fen=2*60*54/144;dit("deux fenêtres proposées, de quoi vitrer 5 % du plancher",(await achat()).some(l=>/^Fenêtre ?ouverture brute 60 × 54 po, proposée, à confirmer \| 2 /.test(l))&&fen*.6/M.piece>=.05&&2*54*54/144*.6/M.piece<.05,(await achat()).filter(l=>/^Fen/.test(l)).join(" // "));
for(const[n,v]of[["Isolant des genoux",M.genoux],["Isolant des rampants",M.rampants],["Isolant du plafond",M.plafond],["Isolant des murs, 2 × 6",2*M.bout-fen],["Gypse des murs du grenier",M.genoux+2*M.bout-fen],["Gypse des plafonds",M.rampants+M.plafond],["Pare-vapeur, murs et plafond",M.genoux+2*M.bout-fen+M.rampants+M.plafond],["Fourrures 1 × 3 sous le gypse des plafonds",(M.rampants+M.plafond)*.75]]){const q=await quantite(n,1);dit(`grenier, ${n} : ${q}, ${v.toFixed(1)} à la main`,pres(q,v))}
// Le plancher passe sous les murs de bout, d'un pignon à l'autre : 428,875 × 184 po. Le plafond du rez-de-chaussée n'est plus sous le comble à cet endroit.
const sol=428.875*184/144;dit(`le plafond de l'étage perd ce que le plancher couvre : ${sol.toFixed(1)} pi²`,pres(sans("Isolant du plafond")-await quantite("Isolant du plafond"),sol,1.1)&&pres(sans("Pare-vapeur, murs et plafond")-await quantite("Pare-vapeur, murs et plafond"),sol,1.1),`${sans("Isolant du plafond")} puis ${await quantite("Isolant du plafond")}`);
dit("son gypse, lui, reste : il finit toujours la pièce du dessous",await quantite("Gypse du plafond")===sans("Gypse du plafond"));dit("les fenêtres percent le revêtement des pignons",pres(sans("Revêtement extérieur")-await quantite("Revêtement extérieur"),fen,1.1));
dit("le sous-plancher et le bois du grenier sont à part",await quantite("Sous-plancher 23/32 po",1)>=Math.ceil(sol/32)&&await quantite("2 × 10",1)>0&&await quantite("2 × 6",1)>0);dit("l'escalier manque, et la commande le dit",(await achat()).some(l=>/^Escalier du grenier et sa trémie.*à confirmer$/.test(l)));
dit("les boulons de la lisse passent aux 5 pi 6 po, comme sous un étage de plus",/aux 8 pi au plus/.test(avant.find(l=>/^Boulon/.test(l)))&&/aux 5 pi 6 po au plus/.test((await achat()).find(l=>/^Boulon/.test(l))));
{const Q=await lignes("#q-corps tr"),i=Q.findIndex(l=>/^Murs de bout du grenier, en 2 × 6/.test(l)),j=Q.findIndex(l=>/^Plancher du grenier/.test(l));dit("le tableau a ses murs de bout et son plancher, sans zéro",i>0&&j>i&&/^Solives de bout 2 × 10 \| 2 \| 32 \| 53/.test(Q[j+1])&&/^Blocages 2 × 10 entre les fermes \| \d+ \| \d+ \| [1-9]/.test(Q[j+2])&&/^Sous-plancher 23\/32 po ?54\d pi² \| \d+ feuilles/.test(Q[j+3]),Q.slice(j,j+4).join(" // "))}
{const Q=await lignes("#q-par-piece tr"),l=Q.find(l=>l.startsWith("Pièce du grenier")),v=l&&nombres(l);dit("ses mesures de pièce : "+l,!!v&&[M.piece,M.rampants+M.plafond,M.genoux+2*M.bout-fen,2*(184+417.875)/12].every((w,i)=>pres(v[i],w)));dit("la note dit où vont les genoux et les rampants",/Au grenier, les genoux et les murs de bout comptent avec les murs, les rampants avec le plafond/.test(await t("#q-pieces-note")))}

// Le Code.
{const C=await code(),a=(n,r)=>dit("le Code : "+n,r.test(C),C.match(new RegExp(".{0,40}"+n.slice(0,14)+".{0,200}"))?.[0]||"rien");
 a("Hauteur du grenier",new RegExp(`Hauteur du grenier : .*2,1 m\\) sur ${Math.round(M.debout)} pi² du plancher, une fois les finis posés.*9\\.5\\.3\\.1\\.`));a("Lumière du jour du grenier",/Lumière du jour du grenier : 45 pi² de fenêtres pour 534 pi², soit environ 5,1 % de vitre/);a("Grenier, si l’on y dort",/Grenier, si l’on y dort : fenêtre de 5 pi × 4 pi 6 po, battante.*9\.9\.10\.1\./);
 a("Escalier du grenier",/Escalier du grenier : aucun n’est dessiné.*9\.8\.2\.1\., 9\.8\.2\.2\. et 9\.23\.14\.11\./);a("Plancher du grenier",/Plancher du grenier : 548 pi² portés par les entraits des fermes.*1,9 kPa/);a("Rampants du grenier",/Rampants du grenier : arbalétriers de 7 1\/4 po au dessin, soit 4 3\/4 po d’isolant sous l’air/);a("Genoux du grenier",/Genoux du grenier : 281 pi².*9\.36\.2\.10\. 12\)/);
 a("Poteaux du contour",/Poteaux du contour : 2 × 6 aux 16 po, sous le grenier/);a("Avertisseurs de fumée",/Avertisseurs de fumée : 2 à prévoir/);a("Fermes de grenier",/Fermes de grenier : elles portent un plancher habité en plus du toit, et le mènent aux murs d’égout/);
 dit("rien n'est à corriger",!/Corriger/.test(await t("#code"))||!/renier/.test((await t("#code")).split("Corriger")[0].slice(-200)))}

// ── Les réglages ──
await saisir("#b-glarge","12");{const m=main({l:144});dit("une pièce de 12 pi : "+await note(),/une pièce de 12 pi sur/.test(await note())&&(await garde()).grenier.large===144&&pres(await quantite("Isolant des genoux",1),m.genoux),m.genoux.toFixed(1))}
await saisir("#b-ghaut","7","6");{const m=main({l:144,h:90});dit("un plafond de 7 pi 6 po : "+await note(),/, 7 pi 6 po sous le plafond/.test(await note())&&pres(await quantite("Isolant du plafond",1),m.plafond)&&pres(await quantite("Isolant des rampants",1),m.rampants),`${m.plafond.toFixed(1)} et ${m.rampants.toFixed(1)}`)}
await toucher('#b-entrait [data-x="11.25"]');{const m=main({l:144,h:90,e:11.25});dit("un entrait en 2 × 12 : les genoux baissent",pres(await quantite("Isolant des genoux",1),m.genoux)&&(await fermes()).some(l=>/entrait en 2 × 12 au dessin/.test(l))&&await quantite("2 × 12",1)>0,m.genoux.toFixed(1)+" | "+await quantite("Isolant des genoux",1))}
await saisir("#b-glarge","30");dit("30 pi ne tiennent pas : "+await note(),/impossible ici.*Ce toit laisse au plus \d+ pi.* de large, avec des genoux de 1 pi\.$/.test(await note())&&(await garde()).grenier.large===360);
await saisir("#b-glarge","50");dit("50 pi passent la borne : rien n'a changé",/^Rien n’a changé : cette mesure va de 4 pi à 40 pi\./.test(await avis())&&(await garde()).grenier.large===360);
await saisir("#b-glarge","0");dit("0 rend la largeur d'office",!("large"in(await garde()).grenier)&&/^17 fermes/.test(await note())&&/, d’office/.test(await t("#b-glarge")));
await saisir("#b-ghaut","12");dit("12 pi de haut : "+await note(),/impossible ici.*Ce toit laisse au plus \d+ pi.* sous le plafond\./.test(await note()));await saisir("#b-ghaut","0");await toucher('#b-entrait [data-x="0"]');dit("tout d'office, la pièce du départ",JSON.stringify((await garde()).grenier)==="{}"&&/15 pi 4 po sur 34 pi 9 7\/8 po, 8 pi/.test(await note()),JSON.stringify((await garde()).grenier));
// Les fenêtres.
await toucher('#b-gf0 [data-x="0"]');dit("aucune à l'ouest : celle de l'est grandit pour éclairer la pièce",JSON.stringify((await garde()).grenier.f)==="[0,null]"&&!await p.isVisible("#m-gf0")&&(await achat()).some(l=>/^Fenêtre ?ouverture brute 72 × 60 po, proposée/.test(l)),(await achat()).filter(l=>/^Fen/.test(l)).join());
await toucher('#b-gf0 [data-x="1"]');dit("et revient","f"in(await garde()).grenier===false&&await p.isVisible("#m-gf0"));await saisir("#m-gf0 button:nth-child(1)","","36");dit("une largeur choisie n'est plus proposée",JSON.stringify((await garde()).grenier.f?.[0])==="[36,54,36]"&&(await achat()).some(l=>/^Fenêtre ?ouverture brute 36 × 54 po \| 1 /.test(l)),(await achat()).filter(l=>/^Fen/.test(l)).join(" // "));
await saisir("#m-gf0 button:nth-child(2)","","84");dit("trop haute, elle n'est pas dessinée, et la page le dit",/La fenêtre de l’ouest, de 36 × 84 po, ne laisse pas la place de son linteau : elle n’est pas dessinée\./.test(await note()),await note());await annuler();await annuler();dit("« Annuler » deux fois rend la fenêtre proposée",!("f"in(await garde()).grenier),JSON.stringify((await garde()).grenier));
// L'étendue, et le plafond en pente à côté.
await toucher('#b-gpartie [data-x="1"]');dit("une partie, du bout ouest à la moitié : "+await note(),/^\d+ fermes de grenier jusqu’à \d+ pi .* du bout ouest/.test(await note())&&(await garde()).grenier.a===216&&(await fermes()).some(l=>/^Ferme F\d, /.test(l)),JSON.stringify((await garde()).grenier)+" | "+(await fermes()).join(" // "));
await toucher('#b-plafond [data-x="1"]');dit("un plafond en pente sur toute l'aile veut les mêmes fermes : "+await note(),/impossible ici.*Le plafond en pente demande les mêmes fermes : donnez à chacun sa partie de l’aile\./.test(await note())||/impossible ici/.test(await t("#n-plafond")),await note()+" | "+await t("#n-plafond"));
await toucher('#b-etendue [data-x="1"]');await saisir("#b-pa","36");await saisir("#b-pde","22");dit("chacun sa partie : les deux y sont",/^\d+ fermes de grenier jusqu’à/.test(await note())&&/^\d+ fermes? de 2/.test(await t("#n-plafond"))&&(await fermes()).some(l=>/grenier/.test(l))&&(await fermes()).some(l=>/ciseaux/.test(l)),await note()+" | "+await t("#n-plafond"));
await toucher('#b-plafond [data-x="0"]');await toucher('#b-gpartie [data-x="0"]');
// Les autres formes de toit.
await toucher('#b-toit [data-x="4"]');await avis();dit("sous des croupes : "+await note(),/impossible ici.*a une croupe\. Mettez ses deux bouts en pignon\./.test(await note()));await toucher('#b-toit [data-x="1"]');await avis();dit("sous un seul versant : "+await note(),/impossible ici.*Il faut un toit à deux versants/.test(await note()));await toucher('#b-toit [data-x="2"]');await avis();if((await garde()).S!==10)await glisser("S",10);dit("deux versants : il revient",/^17 fermes de grenier/.test(await note()),await note());
// Retiré puis remis, il garde ses mesures ; et la commande d'avant revient sans lui.
await saisir("#b-glarge","14");await toucher('#b-grenier [data-x="0"]');dit("sans lui, la commande est celle d'avant",(await achat()).join("\n")===avant.join("\n")&&!("grenier"in await garde()));await toucher('#b-grenier [data-x="1"]');dit("remis, il a ses 14 pi",(await garde()).grenier.large===168);

// ── Le plan rouvert, puis envoyé ──
await p.reload();await p.waitForSelector("#plan .mur");await p.waitForTimeout(900);dit("rouvert, il est pareil",await presse("#b-grenier")==="Grenier"&&/une pièce de 14 pi sur/.test(await note()),await note());
const lien=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return Partage.lien({nom:"Maison au grenier",plan:o.P[o.courant].plan})});
{const c=await A.b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"fr-CA",timezoneId:"America/Toronto"});c.setDefaultTimeout(120000);c.setDefaultNavigationTimeout(120000);const q=await c.newPage(),o=outils(q);q.on("pageerror",e=>dit("aucune erreur : "+e.message,false));await q.goto(lien);await q.waitForSelector("#plan .mur");await q.waitForTimeout(900);dit("reçu par un lien, il est pareil",await o.presse("#b-grenier")==="Grenier"&&await o.t("#n-grenier")===await note(),await o.t("#n-grenier"));
 // Un lien abîmé n'entre pas tel quel.
 const mauvais=await q.evaluate(()=>Promise.all([7,{large:1e9,haut:"x",e:5,f:[[1,2,3],"<b>"]},{large:150.03,de:50,a:20,f:[0,[36,48,36]]}].map(grenier=>Partage.lien({nom:"x",plan:{S:10,forme:{d:[0,1,2,3],l0:[432,336,432,336],v:[432,336,null,null]},grenier}}))));const lus=[];
 for(const u of mauvais){await q.goto(u);await q.reload();await q.waitForTimeout(900);lus.push(JSON.stringify((await o.plan()).grenier??null))}dit("un lien abîmé est assaini : "+lus.join(" ; "),lus.join()==='null,{},{"large":150,"f":[0,[36,48,36]]}');
 // Un plan ouvert après un autre n'hérite de rien quand la page se rouvre ; un nouveau plan reste vide, sans copie de celui d'avant.
 const projets=()=>q.evaluate(()=>{const o=JSON.parse(localStorage.getItem("charpente-projets"));return{n:Object.keys(o.P).length,courant:o.P[o.courant]?.nom??null,grenier:o.P[o.courant]?.plan.grenier??null}});
 await q.goto(lien);await q.reload();await q.waitForSelector("#plan .mur");await q.waitForTimeout(900);const avec=await projets();
 await q.goto(await q.evaluate(()=>Partage.lien({nom:"Sans grenier",plan:{S:10,forme:{d:[0,1,2,3],l0:[432,336,432,336],v:[432,336,null,null]},pig:[0,1,0,1]}})));await q.waitForTimeout(900);await q.reload();await q.waitForSelector("#plan .mur");await q.waitForTimeout(900);const sans=await projets();
 dit("ouvert après un plan à grenier puis rouvert, un plan sans grenier n'en prend pas : "+JSON.stringify([avec,sans]),avec.courant==="Maison au grenier"&&avec.grenier?.large===168&&sans.courant==="Sans grenier"&&sans.grenier===null&&sans.n===avec.n+1&&await o.presse("#b-grenier")!=="Grenier");
 await q.evaluate(()=>document.getElementById("pr-nouveau").click());await q.waitForTimeout(400);await q.reload();await q.waitForTimeout(1500);const neuf=await projets();
 dit("un nouveau plan, la page rouverte, est encore vide, et rien n'est copié : "+JSON.stringify(neuf),neuf.n===sans.n&&neuf.courant===null&&await q.locator("#plan .mur").count()===0);await c.close()}
await saisir("#b-glarge","0");

// ── Les documents ──
{const pdf=await fichier("#f-pdf",".pdf");fs.writeFileSync("grenier.pdf",pdf);const m=motsPdf(pdf);sain("les fiches",m);
 dit("le plan de montage : ce que le fabricant doit savoir",/Grenier aménagé de 15 pi 4 po sur 34 pi 9 7\/8 po, sur toute l’aile : 8 pi sous le plafond.*surcharge, membrures, hauteur du talon, appuis et attaches au fabricant et à son ingénieur\. Le dessin suppose un entrait de 9 1\/4 po et des arbalétriers de 7 1\/4 po\./.test(m),m.match(/Grenier aménagé de.{0,300}/)?.[0]);
 dit("les fermes de pignon laissent la place des fenêtres",/Fermes de pignon : laissez-y à l’ouest la place d’une fenêtre de 60 × 54 po, l’appui à 36 po du plancher du grenier ; laissez-y à l’est/.test(m));dit("l'accès est dit",/Accès : aucun escalier n’est dessiné\. Sa trémie coupe des entraits/.test(m));
 dit("la ferme à fabriquer dit sa pièce",/Ferme de grenier × 17.*Pièce de 15 pi 4 po de large, 8 pi du plancher au plafond/.test(m),m.match(/Ferme de grenier.{0,200}/)?.[0]);
 dit("la coupe passe dans une ferme de grenier et la cote",/Elle passe dans une ferme de grenier/.test(m)&&/Dessus des sablières 8 pi 1 1\/8 po Plancher du grenier Plafond du grenier 8 pi Faîte 3 pi 3 3\/8 po/.test(m),m.match(/Dessus des sablières.{0,120}/)?.[0]);
 dit("la coupe ne prend pas le plancher du grenier pour un étage",!/Plancher du 2e étage/.test(m));dit("le Code, dans la fiche de conformité",/Rampants du grenier/.test(m)&&/Escalier du grenier/.test(m));dit("la liste du chantier en parle",/Fermes de grenier : la surcharge du plancher et la trémie de l’escalier sont écrites aux dessins scellés\./.test(m));
 dit("jamais d'approbation",!/approuv/i.test(m.replace(/ni GCR ni la RBQ[^.]*/g,"")))}
{const pdf=await fichier("#c-decoupe",".pdf");fs.writeFileSync("grenier-coupe.pdf",pdf);const m=motsPdf(pdf);sain("le plan de coupe",m);dit("le plan de coupe du bois suit la commande",/c’est le compte net de la commande/.test(m));
 dit("ses murs de bout et son plancher ont leurs planches",/2 × 6 murs de bout du grenier/.test(m)&&/2 × 6 poteaux des murs de bout du grenier/.test(m)&&/2 × 10 solives de bout et blocages du grenier/.test(m)&&/du bout est, du bout ouest/.test(m));dit("ses panneaux ont leur plan, sous les lettres des murs",/Plancher du grenier (S\d+ )+A B C D/.test(m),m.match(/Plancher du grenier.{0,80}/)?.[0]);dit("le compte des panneaux est celui de la commande",!/ne suit pas|ne donne pas/.test(m))}
{const x=motsXlsx(await fichier("#c-excel",".xlsx"));sain("le classeur",x);dit("le classeur a la ferme, le groupe et la pièce",/Ferme de grenier F1, portée de 28 pi/.test(x)&&/Grenier aménagé/.test(x)&&/Pièce du grenier/.test(x))}
{const d=net((await fichier("#c-dxf",".dxf")).toString("latin1"));sain("le DXF",d);dit("le DXF a le plancher du grenier sur son calque",/TOIT-GRENIER/.test(d)&&/Grenier am.{1,6}nag.{1,6} de 15 pi 4 po/.test(d),d.match(/Grenier.{0,80}/)?.[0])}
await p.evaluate(()=>document.querySelector("#q-liste").lastElementChild.click());await p.waitForTimeout(500);dit("les formules ajoutent le grenier du plan",(await achat()).some(l=>/^Ajouté du plan : grenier aménagé/.test(l))&&(await achat()).some(l=>/^Ferme de grenier F1/.test(l)),(await achat()).filter(l=>/^Ajouté/.test(l)).join(" // "));await p.evaluate(()=>document.querySelector("#q-liste").firstElementChild.click());await p.waitForTimeout(300);

// ── Le toit seul, puis l'étage seul, et un bâtiment non chauffé ──
{const q=await garde();await ecrire({...q,bat:{...q.bat,chauffe:0}});dit("sans chauffage, ni isolant ni gypse au grenier, mais son bois et son sous-plancher",await quantite("Isolant des rampants",1)===null&&await quantite("Gypse des plafonds",1)===null&&await quantite("Sous-plancher 23/32 po",1)>0);dit("et la commande dit qu'elle ne les compte pas",/Isolant, pare-vapeur et gypse du grenier\s*le bâtiment n’est pas chauffé/.test(net(await p.textContent("#q-achat"))));dit("le Code ne parle ni de rampants ni de genoux",!/Rampants du grenier|Genoux du grenier/.test(await code()))}
}

// ── Les étages ── La pièce est la même à un, deux et trois étages ; au-dessus de deux, une fenêtre sert de sortie, et la page descend son appui pour qu'il reste à 7 m du sol.
await import("../../page/modeles.js");if(fait("etages")){const dits=[];for(const[n,ss]of[[1,0],[2,1],[3,1]]){const q=globalThis.Maisons.plan(globalThis.Maisons.LISTE.find(m=>m.nom==="Deux étages"));q.pig=[0,1,0,1];q.S=10;q.bat.n=n;q.bat.ss=ss;q.grenier={};await ecrire(q);dits.push(await note());const C=await code();
  if(n===1)dit("un étage : ni sortie ni appui bas",!/Sortie du grenier/.test(C)&&/Fenêtres du grenier à plus de/.test(C));
  if(n===2){dit("deux étages : la fenêtre du grenier sert de sortie",/Sortie du grenier : à deux étages de la porte la plus proche ; fenêtre de 3 pi 6 po × 5 pi/.test(C)&&!/Sortie du grenier : [^;]*sans fenêtre/.test(C),C.match(/Sortie du grenier.{0,160}/)?.[0]);dit("son appui descend à 30 po, et la page le dit",/2 fenêtres basses du grenier : appui à 30 po du plancher/.test(C));
   dit("les murs du rez-de-chaussée portent un étage et le grenier",/Poteaux du contour du rez-de-chaussée : 2 × 6 aux 16 po, sous un étage et le grenier/.test(C)&&/Poteaux du contour du 2e étage : 2 × 6 aux 16 po, sous le grenier/.test(C));
   await p.evaluate(()=>{const b=[...document.querySelectorAll("#q-partie button")].find(b=>b.textContent==="Toit");b.click()});await p.waitForTimeout(400);dit("la partie « Toit » compte le grenier",(await achat()).some(l=>/^Grenier aménagé/.test(l))&&(await lignes("#q-par-piece tr")).some(l=>/^Pièce du grenier/.test(l)));await p.evaluate(()=>document.querySelector('#q-partie [data-x="1"]').click());await p.waitForTimeout(400);dit("le 2e étage seul ne le compte pas",!(await achat()).some(l=>/renier/.test(l)));await p.evaluate(()=>document.querySelector('#q-partie [data-x="tout"]').click());await p.waitForTimeout(400)}
  if(n===3)dit("trois étages et un grenier : la partie 9 ne s'applique plus",/Partie 9 du Code : elle ne s’applique pas à ce bâtiment, .* de 4 étages, grenier compris/.test(C),C.slice(0,300));
  const m=motsPdf(await fichier("#f-pdf",".pdf"));sain(`${n} étage${n>1?"s":""}, les fiches`,m);dit(`${n} étage${n>1?"s":""} : la coupe empile tout dans l'ordre`,new RegExp(["Plancher du "+["","","2e étage","3e étage"][n]].slice(n<2?1:0).concat(["Dessus des sablières 8 pi 1 1/8 po Plancher du grenier Plafond du grenier 8 pi Faîte"]).join(" ")).test(m),m.match(/Coupe du bâtiment.{0,400}/)?.[0]);
  const d=motsPdf(await fichier("#c-decoupe",".pdf"));dit(`${n} étage${n>1?"s":""} : le plan de coupe suit la commande`,/c’est le compte net de la commande/.test(d)&&/Plancher du grenier/.test(d)&&!/ne donne pas|ne suit pas/.test(d))}
 dit("la pièce est la même à un, deux et trois étages",dits[0].startsWith("15 fermes de grenier sur toute l’aile")&&new Set(dits).size===1,dits.join(" // "))}

// ── Ses voisins ── Une lucarne se bâtit par-dessus le toit sans s'ouvrir sur lui. Deux pentes, une mansarde, un toit plat ou un plafond en pente le font sortir du
// plan, avec les lucarnes et le plafond en pente qu'ils ne permettent pas non plus : un seul message les nomme tous, « Annuler » les rend, et leurs mesures sont gardées.
if(fait("voisins")){
 const plan={...globalThis.Maisons.plan({cadre:[36,28],v:[36,28,0,0],pig:[0,1,0,1],bat:{n:1,ss:0},niveaux:{}}),S:10,grenier:{large:168}},bati_=/^17 fermes de grenier/,
  rendre=async()=>{await p.evaluate(()=>document.querySelectorAll("#avis button")[0].click());await p.waitForTimeout(400)},
  bout=async(l,x)=>{await p.evaluate(([l,x])=>{[...document.querySelectorAll("#lettres button")].find(b=>b.textContent.trim()===l).click();document.querySelector(`#pignon [data-x="${x}"]`).click()},[l,x]);await p.waitForTimeout(400)},comble=/comble n’est pas habité/;
 await ecrire(plan);dit("le grenier de départ",bati_.test(await note())&&!/lucarne/i.test(await note()),await note());
 await toucher('#ajouts [data-t="lucarne"]');let a=await avis();dit("la lucarne posée dit qu'elle ne s'ouvre pas sur lui : "+a,a==="Lucarne posée par-dessus le toit : elle ne s’ouvre pas sur le grenier et ne l’éclaire pas. Glissez-la, ou touchez ses mesures.");
 dit("sa fiche aussi",/^Elle se bâtit par-dessus le toit, qui reste entier sous elle : elle ne s’ouvre pas sur le grenier, ne l’éclaire pas et n’y sert pas de sortie\. Ne coupez aucune ferme pour l’ouvrir/.test(await t("#l-note")),await t("#l-note"));
 dit("et les réglages du grenier",bati_.test(await note())&&/ Lucarne L1 : posée par-dessus le toit, elle ne s’ouvre pas sur le grenier, ne l’éclaire pas et n’y sert pas de sortie\.$/.test(await note()),await note());
 await toucher("#l-pareille");await avis();dit("deux lucarnes, au pluriel",/ Lucarnes L1 et L2 : posées par-dessus le toit, elles ne s’ouvrent pas sur le grenier, ne l’éclairent pas et n’y servent pas de sortie\.$/.test(await note()),await note());
 const F=motsPdf(await fichier("#f-pdf",".pdf"));dit("les fiches ne disent plus que le comble est vide",!comble.test(F)&&/elle ne s’ouvre pas sur le grenier, ne l’éclaire pas et n’y sert pas de sortie/.test(F),F.match(/.{80}comble n.est pas habit.{20}/)?.[0]??"phrase absente");
 dit("le fabricant des fermes le sait",/Les lucarnes sont posées par-dessus le toit : aucune ne s’ouvre sur le grenier, et aucune ferme ne se coupe pour elles\./.test(F));
 // Un message, et un seul : ce qui vient d'être annoncé, puis tout ce qui sort.
 const DEUX="le grenier et les lucarnes L1 et L2",sort=(ou,quoi)=>`${ou}, ${quoi} ${/^les| et |, /.test(quoi)?"sortent":"sort"} du plan et de la commande. ${/^les| et |, /.test(quoi)?"Leurs":"Ses"} mesures sont gardées.`,
  // Ce que la page garde de bâti : les lucarnes dont le contour se dessine, et le grenier de la commande.
  baties=()=>p.evaluate(()=>document.querySelectorAll("#plan .lucarne:not(.refusee)").length),revenu=async()=>bati_.test(await note())&&/Lucarnes L1 et L2 :/.test(await note())&&await baties()===2&&(await garde()).grenier.large===168;
 dit("au départ, le grenier et deux lucarnes",await revenu(),`${await baties()} lucarnes, ${await note()}`);
 for(const[nom,s,x,ou,quoi,lu]of[["deux pentes","#b-pentes",1,"Sous deux pentes","le grenier",/impossible ici.*l’un de ceux-ci est plus raide que l’autre\. Pour l’avoir, choisissez « Égales » sous « Pentes des versants »\.$/],["une mansarde","#b-pentes",2,"Sous une mansarde",DEUX,/impossible ici.*L’outil ne loge pas encore de pièce sous une mansarde\. Pour l’avoir, choisissez « Égales »/],["un seul versant","#b-toit",1,"Sous un seul versant",DEUX,/Il faut un toit à deux versants/],["un plafond en ciseaux","#b-plafond",1,"Au-dessus d’un plafond en pente","le grenier",/impossible ici\. Le plafond en pente demande les mêmes fermes/]]){
  await toucher(`${s} [data-x="${x}"]`);a=await t("#avis span");dit(`${nom} : ${a}`,await p.isVisible("#avis")&&(a===sort(ou,quoi)||nom==="un seul versant"&&/^Pente ramenée de 10\/12 à 3\/12 : .*\. Sous un seul/.test(a)&&a.endsWith(sort(ou,quoi))),sort(ou,quoi));
  dit("  la raison, et quoi faire",lu.test(await note())&&!(await fermes()).some(l=>/grenier/.test(l)),await note());dit("  ce qui est nommé n'est plus bâti",await baties()===(quoi===DEUX?0:2),await baties());await rendre();dit("  « Annuler » rend tout",await revenu(),`${await baties()} lucarnes, ${await note()}`)}
 // Des croupes : le grenier, et la lucarne qu'une croupe couperait, s'il y en a une. Le message dit ce que le plan montre.
 for(const[nom,faire]of[["des croupes",()=>toucher('#b-toit [data-x="4"]')],["le mur B mis en croupe depuis sa fiche",()=>bout("B",0)]]){await faire();a=await t("#avis span");const n=await baties();dit(`${nom} : ${a}`,a===sort("Sous ce toit",["le grenier","le grenier et la lucarne "+(a.match(/L\d/)?.[0]??"?"),DEUX][2-n])&&/a une croupe/.test(await note()),`${n} lucarnes restent`);
  await rendre();dit("  « Annuler » rend tout",await revenu(),`${await baties()} lucarnes, ${await note()}`)}
 await toucher('#b-toit [data-x="0"]');a=await t("#avis span");dit("un toit plat : "+a,a===sort("Sous un toit plat",DEUX)&&await baties()===0);await rendre();dit("  « Annuler » rend tout",await revenu()&&await p.isVisible("#l-grenier"),await note());
 await toucher('#b-toit [data-x="0"]');await avis();dit("  sa rangée se cache, sa demande reste",!await p.isVisible("#l-grenier")&&!await p.isVisible("#d-grenier")&&(await garde()).grenier?.large===168&&!(await fermes()).some(l=>/grenier/.test(l)));
 dit("  la note qui reste sous « Versants du toit » les nomme aussi",/^Sous un toit plat, les 2 lucarnes et la pièce dans le toit ne se bâtissent pas/.test(await t("#n-toit")),await t("#n-toit"));
 await toucher('#b-toit [data-x="2"]');await avis();dit("  un toit en pente ramène tout, à 14 pi",await revenu()&&/une pièce de 14 pi sur/.test(await note()),await note());
 // Le grenier d'un bout, un plafond en ciseaux de l'autre, et une lucarne ; puis deux pentes et une lucarne, sans grenier ; puis une lucarne seule.
 const L=q=>{const r=JSON.parse(JSON.stringify({...plan,...q}));r.niveaux[0].lucarnes=[{m:0,a:186,l:60,p:1,r:24,h:54}];return r},nu={grenier:undefined};
 for(const[nom,q,s,ou,quoi]of[["grenier, plafond en pente et lucarne sous un toit plat",{grenier:{large:168,de:0,a:180},plafond:{f:1,p:5,de:216,a:432}},'#b-toit [data-x="0"]',"Sous un toit plat","le grenier, le plafond en pente et la lucarne L1"],["deux pentes et lucarne sous un toit plat",{...nu,pentes:{f:1,p:6}},'#b-toit [data-x="0"]',"Sous un toit plat","les deux pentes et la lucarne L1"],["une lucarne seule sous une mansarde",nu,'#b-pentes [data-x="2"]',"Sous une mansarde","la lucarne L1"]]){
  await ecrire(L(q));const avant=await baties();await toucher(s);a=await t("#avis span");dit(`${nom} : ${a}`,avant===1&&a===sort(ou,quoi),`${avant} lucarne au départ ; voulu : ${sort(ou,quoi)}`);await rendre();dit("  « Annuler » la rend",await baties()===1)}
 await ecrire(L(nu));await toucher('#b-pentes [data-x="1"]');dit("rien ne sort : aucune annonce",!await p.isVisible("#avis")&&await baties()===1,await t("#avis span"));
 await ecrire({...globalThis.Maisons.plan({cadre:[140,28],v:[140,28,0,0],pig:[0,1,0,1],bat:{n:1,ss:0},niveaux:{}}),S:10,grenier:{large:168}});dit("un long grenier : les milliers de son aire se séparent",/ 2,1 m de haut sur 1 \d{3} pi²\./.test(await note()),await note())}

// ── Les largeurs de téléphone ── Réglé en entier : une partie de l'aile et ses deux fenêtres, puis refusé.
if(fait("largeurs")){const q=globalThis.Maisons.plan({cadre:[36,28],v:[36,28,0,0],pig:[0,1,0,1],bat:{n:1,ss:0},niveaux:{}});for(const w of[320,360,390,412])for(const theme of["light","dark"]){await p.setViewportSize({width:w,height:844});await p.emulateMedia({colorScheme:theme});
  for(const[nom,g,S]of[["réglé",{large:150,haut:90,de:24,a:300},10],["refusé",{},6]]){await ecrire({...q,S,grenier:g});
   const e=await p.evaluate(()=>{const o=[];for(const b of document.querySelectorAll("#l-grenier button,#d-grenier button,#d-grenier .note,#d-grenier small,#d-grenier .ligne>span")){if(!b.offsetWidth)continue;const g=document.createRange();g.selectNodeContents(b);const r=g.getBoundingClientRect(),k=b.getBoundingClientRect();if(b.scrollWidth>b.clientWidth+1||r.left<k.left-.5||r.right>k.right+.5)o.push(b.textContent)}
    const d=e=>Math.round(e.getBoundingClientRect().right),D=[...document.querySelectorAll("#b-toit,#b-grenier,#b-gpartie,#b-gf0,#b-gf1")].filter(e=>e.offsetWidth).map(d);return{o,large:document.documentElement.scrollWidth-innerWidth,D}});
   dit(`${w} points, ${theme==="dark"?"sombre":"clair"}, ${nom} : rien ne déborde`,!e.o.length&&e.large<=0&&new Set(e.D).size===1,JSON.stringify(e));
   await p.locator("#l-grenier").evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-80));await p.waitForTimeout(250);await photo(p,`grenier-${w}-${theme}-${nom==="réglé"?"regle":"refus"}.png`)}}}

// Sur un poste occupé, un navigateur met des minutes à se fermer : on ne l'attend pas plus de huit secondes.
const fermer=N=>Promise.race([N.fin(),new Promise(r=>setTimeout(r,8000))]);await fermer(A);

// ── La visite à pied ── Faute d'escalier, un bouton mène au grenier. On y marche là où la tête passe, sur son plancher ; s'il disparaît, on se retrouve en bas.
if(fait("visite")){const espion=()=>{let V;Object.defineProperty(window,"Visite",{configurable:true,get:()=>V,set:v=>{V={...v,suivre:(...a)=>window.__v=v.suivre(...a)}}});const f=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...r){if(m?.t==="image")window.__n=(window.__n||0)+1;return f.call(this,m,...r)}},
  N=await ouvrir({port:8481,h:844,avant:espion}),q=N.p,o=outils(q),ou=()=>q.evaluate(()=>({...window.__v,esc:!!window.__v.esc})),lieux=async()=>(await q.locator("#n-vue button").allTextContents()).join();q.on("pageerror",e=>dit("aucune erreur : "+e.message,false));
 await o.ecrire({...globalThis.Maisons.plan({cadre:[36,28],v:[36,28,0,0],pig:[0,1,0,1],bat:{n:1,ss:0},niveaux:{}}),S:10,grenier:{}});await o.toucher('[data-o="maison"]');await q.waitForFunction(()=>window.__n,null,{timeout:120000});await o.toucher('#vues [data-v="1"]');await q.waitForTimeout(600);
 dit("la visite offre le grenier : "+await lieux(),await lieux()==="Dehors,Dedans,Grenier"&&await o.presse("#n-vue")==="Dedans");await o.toucher('#n-vue [data-n="4"]');await q.waitForTimeout(600);let v=await ou();
 dit("un bouton y mène, sur son plancher",v.k===4&&Math.abs(v.z-107.09375)<.01&&await o.presse("#n-vue")==="Grenier",JSON.stringify(v));
 // Les yeux à 65 po, et 7 po de plus sous le rampant fini : de 115,2 à 220,8 po du mur d'égout, d'un côté comme de l'autre.
 for(const c of["KeyD","KeyA","KeyW","KeyS"]){await q.keyboard.down(c);await q.waitForTimeout(2600);await q.keyboard.up(c);await q.waitForTimeout(250);v=await ou();dit(`on y marche sans en sortir, ${c}`,v.k===4&&v.y>115&&v.y<221&&v.x>7.06+8.9&&v.x<424.94-8.9,JSON.stringify(v))}
 await q.evaluate(()=>document.querySelector('#etapes [data-av="125"]').click());await q.waitForTimeout(6000);await photo(q,"grenier-visite.png");
 await o.toucher('#b-grenier [data-x="0"]');await q.waitForFunction(()=>window.__v.k===0,null,{timeout:30000}).catch(()=>{});dit("sans lui, on se retrouve au rez-de-chaussée",(await ou()).k===0&&await lieux()==="Dehors,Dedans",await lieux()+" "+JSON.stringify(await ou()));
 // Trois étages, un sous-sol et le grenier : six boutons, et la carte, tiennent dans le cadre.
 {const m=globalThis.Maisons.plan(globalThis.Maisons.LISTE.find(m=>m.nom==="Deux étages"));m.pig=[0,1,0,1];m.S=10;m.bat.n=3;m.bat.ss=1;m.grenier={};await o.ecrire(m);await o.toucher('[data-o="maison"]');await q.waitForFunction(()=>window.__n,null,{timeout:120000});await o.toucher('#vues [data-v="1"]');for(const w of[320,360,390,412]){await q.setViewportSize({width:w,height:844});await q.waitForTimeout(700);
  const B=await q.evaluate(()=>Object.fromEntries(["#scene","#n-vue","#z-vue","#v-carte","#manche","#vues"].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[s,[r.left,r.top,r.right,r.bottom].map(Math.round)]}))),L=Object.entries(B).slice(1),S=B["#scene"],choc=L.flatMap(([n,a],i)=>L.slice(i+1).filter(([,b])=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]).map(([m])=>n+" sur "+m));
  dit(`${w} points, six endroits où se rendre : ${await lieux()}`,(await lieux()).split(",").length===6&&!choc.length&&S[2]-S[0]>.9*w&&L.every(([,b])=>b[2]-b[0]>30&&b[3]-b[1]>30&&b[0]>=S[0]&&b[2]<=S[2]&&b[1]>=S[1]&&b[3]<=S[3]),choc.join(" ; ")+" "+JSON.stringify(B));if(w===320)await photo(q,"grenier-visite-320.png")}}
 await fermer(N)}
console.log(`${bon} justes, ${mal} faux`);process.exit(mal?1:0);
