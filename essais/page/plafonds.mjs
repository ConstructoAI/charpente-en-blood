// Les plus grands plans. Un étage reçoit tous les murs que le module numérote, 256 par niveau, contour compris : ils se bâtissent, et se comptent à cet étage
// seulement. Un mur de trop est refusé, et la page le dit ; un plan qui en a trop s'ouvre avec ce qui tient, et la page dit ce qu'elle a laissé.
import {ouvrir,FAUX} from "./commun.mjs";
let faux=0,justes=0;const verifier=(quoi,ok,d="")=>{if(ok)justes++;else{faux++;console.log("ERREUR",quoi,"|",typeof d==="string"?d:JSON.stringify(d))}},net=t=>(t||"").replace(/[\u202f\u00a0]/g," ").replace(/\s+/g," ").trim();
const LX=864,LY=480,COTES=4,PLEIN=256-COTES,niv=o=>({baies:null,cloisons:null,esc:null,sens:null,H:8,...o}),
 // Des murs de 3 pi, seuls, en rangs : sept rangs de trente-six, à 22 po l'un de l'autre.
 murs=n=>Array.from({length:n},(_,i)=>{const x=40+i%36*22,y=30+Math.floor(i/36)*60;return{f:[x/LX,y/LY,x/LX,(y+36)/LY],g:90,c:[0,0],e:3.5,p:0}}),
 plan=(l,plus)=>({forme:{d:[0,1,2,3],l0:[LX,LY,LX,LY],v:[LX,LY,LX,LY]},bat:{n:3,ss:1,et:1,beton:96,ep:8,hors:12,chauffe:1,murs:5.5,usine:0},sol:{t:1,prof:11.875,ep:16,portee:20,conduit:24},niveaux:[0,1,2,3].map(k=>niv({cloisons:l[k]?murs(l[k]):null,...plus})),ville:'Montréal'}),
 adresse=q=>"/#plan=j"+Buffer.from(JSON.stringify({nom:"Plafonds",de:"essai",maj:5,plan:q})).toString("base64url");
const base=await ouvrir({port:9300,w:1280,h:900,dpr:1}),lieu="http://localhost:"+(9300+ +(process.env.DECALE||0));await base.p.close();
const ouvre=async q=>{const c=await base.b.newContext({viewport:{width:1280,height:900},timezoneId:"America/Toronto",locale:"fr-CA"});await c.addInitScript(FAUX);
 // La page garde ses pièces pour elle : une ligne ajoutée au passage dit ce qu'elle compte, niveau par niveau.
 await c.route("**/page.js",async r=>{const q=await r.fetch(),t=await q.text(),i=t.lastIndexOf("})();");await r.fulfill({response:q,body:t.slice(0,i)+`;globalThis.__plafonds=()=>({pieces,niveaux:bati.ordre.map(k=>({k,murs:bati.niv[k].Z.filter(z=>z.ok).length,trop:bati.niv[k].Z.filter(z=>z.trop).length,dedans:comptes__([256*k+bati.niv[k].n,256*k+256]),contour:comptes__([256*k,256*k+bati.niv[k].n])}))});const comptes__=P=>{const m=metre(P);return Array.from({length:45},(_,g)=>m(g).map(v=>Math.round(v*100)/100).join("/")).join(" ")};globalThis.__calcul=()=>{const t=performance.now();calculer();return performance.now()-t};\n`+t.slice(i)})});
 const p=await c.newPage();p.on("pageerror",e=>verifier("aucune erreur de la page",false,(e.stack||String(e)).slice(0,400)));p.on("crash",()=>{console.log("ERREUR le navigateur a manqué de mémoire");process.exit(1)});
 await p.goto(lieu+adresse(q));await p.waitForTimeout(1500);if(await p.isVisible("#avis .fermer"))await p.click("#avis .fermer",{timeout:3000}).catch(()=>{});return{p,fin:()=>c.close(),lu:()=>p.evaluate(()=>__plafonds())}};
// Un mur tracé de la souris, d'un mur du contour à l'autre, dans la bande libre de droite.
const tracer=async p=>{await p.click('#n-plan [data-n="1"]');await p.click('#outils [data-vue="cloisons"]');await p.waitForTimeout(200);const b=await p.locator("#plan .mur").first().boundingBox(),z=(b.width-40)/LX,x=b.x+20+836*z,y=b.y+28,h=b.height-56;
 await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(x,y+h*i/10);await p.mouse.up();await p.waitForTimeout(700)};
// ── Un étage plein : ses murs se bâtissent tous, et rien ne change aux autres niveaux. ──
const vide=await ouvre(plan({})),V=await vide.lu();await vide.fin();
{const{p,fin,lu}=await ouvre(plan({1:PLEIN})),A=await lu(),de=(R,k)=>R.niveaux.find(n=>n.k===k);
 verifier("tous ses murs sont bâtis",de(A,1).murs===PLEIN&&!de(A,1).trop,de(A,1).murs);verifier("ils sont comptés à leur étage",de(A,1).dedans!==de(V,1).dedans&&de(A,1).contour===de(V,1).contour);
 for(const k of[0,2,3])verifier(`rien ne change aux murs du niveau ${k}`,de(A,k).dedans===de(V,k).dedans&&de(A,k).contour===de(V,k).contour);
 verifier("la page n'a rien laissé de côté",!/laissé de côté/.test(await p.textContent("#q-etat")));
 // ── Un de plus, tracé du doigt : refusé, et dit. ──
 await tracer(p);const t=net(await p.textContent("#avis"));verifier("un mur de trop est refusé en clair",/Ce mur n’est pas ajouté au 2e étage\. Un niveau compte au plus 256 murs, contour compris, soit 252 murs intérieurs dans ce plan\./.test(t)&&await p.isVisible("#avis"),t);verifier("et rien n'a changé",JSON.stringify(await lu())===JSON.stringify(A));await fin()}
// ── Un plan qui en a trop : ce qui tient s'ouvre, le reste est dit. ──
{const{p,fin,lu}=await ouvre(plan({1:PLEIN+3})),A=await lu(),t=net(await p.textContent("#q-etat"));verifier("seuls ceux qui tiennent s'ouvrent",A.niveaux.find(n=>n.k===1).murs===PLEIN,A.niveaux.map(n=>n.murs));
 verifier("la commande dit ceux qui restent dehors",/3 murs intérieurs au 2e étage\. Un niveau compte au plus 256 murs/.test(t),t);await fin()}
// ── Un de moins que le plafond : il se trace encore. ──
{const{p,fin,lu}=await ouvre(plan({1:PLEIN-1}));await tracer(p);
 const A=await lu();verifier("le dernier mur permis s'ajoute",A.niveaux.find(n=>n.k===1).murs===PLEIN,[A.niveaux.map(n=>n.murs),net(await p.textContent("#avis"))]);await fin()}
// ── Quatre niveaux pleins à la fois : le module a la place, et la page reste vive. ──
{const{p,fin,lu}=await ouvre(plan({0:PLEIN,1:PLEIN,2:PLEIN,3:PLEIN})),A=await lu();verifier("quatre niveaux pleins se bâtissent",A.niveaux.every(n=>n.murs===PLEIN)&&new Set(A.niveaux.map(n=>n.dedans)).size<=2,A.niveaux.map(n=>n.murs));
 const ms=await p.evaluate(()=>__calcul());console.log("quatre niveaux pleins :",A.pieces,"pièces, un calcul complet en",Math.round(ms),"ms");verifier("la page répond",ms<8000,ms);await fin()}
console.log(faux?"ERREUR":"réussi"," plafonds :",justes,"justes,",faux,"fausses");await Promise.race([base.b.close(),new Promise(r=>setTimeout(r,4000))]);process.exit(faux?1:0);
