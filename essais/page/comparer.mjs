// Comparer les poteaux aux 16 et aux 24 po : les nombres du tableau sont ceux du plan une fois l'entraxe vraiment changé, rien ne bouge avant « Garder », et un
// seul mur que le Code refuse retire l'offre.   node essais/page/comparer.mjs
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { ouvrir, revue } from "./commun.mjs";
const PAGE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "page"), net = t => String(t ?? "").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
let justes = 0; const verifier = (quoi, ok, d = "") => { if (ok) justes++; else console.log("ERREUR", quoi, "|", typeof d === "string" ? d : JSON.stringify(d)) };
const boite = vm.createContext({ console, Intl }); boite.self = boite; for (const f of ["dessin", "normes", "comparer"]) vm.runInContext(fs.readFileSync(path.join(PAGE, f + ".js"), "utf8"), boite, { filename: f + ".js" });
const C = boite.Comparer, N = boite.Normes;

// ── 1. Le Code, niveau par niveau, d'après le tableau 9.23.10.1. ──
const niveau = (du, e, etages, porteurs = []) => ({ du, poteaux: e && { g: e, etages, max: N.poteaux({ e, etages }) }, porteurs: porteurs.map(([nos, e, etages, toit = false]) => ({ nos, e, etages, toit, max: N.poteaux({ e, etages, dedans: true, toit }) })) });
const dit = (L, E, h) => { const v = C.juger(L, E, h); return v.etat + " " + v.raisons.join(" / ") };
const trois = [niveau(" du rez-de-chaussée", 6, 2), niveau(" du 2e étage", 6, 1), niveau(" du 3e étage", 6, 0)];
verifier("trois étages en 2 × 6 : seul le rez-de-chaussée refuse les 24 po", dit(trois, 24) === "non Murs du contour du rez-de-chaussée : sous deux étages, les poteaux de 2 × 6 vont aux 16 po au plus.", dit(trois, 24));
verifier("et il accepte les 16 po", dit(trois, 16) === "oui ", dit(trois, 16));
verifier("deux étages en 2 × 6 : les 24 po passent", dit(trois.slice(1), 24) === "oui ");
verifier("deux étages en 2 × 4 : 16 po sous un étage", dit([niveau(" du rez-de-chaussée", 4, 1), niveau(" du 2e étage", 4, 0)], 24) === "non Murs du contour du rez-de-chaussée : sous un étage, les poteaux de 2 × 4 vont aux 16 po au plus.");
verifier("trois étages en 2 × 4 : même les 16 po sont refusés", dit([niveau(" du rez-de-chaussée", 4, 2)], 16) === "non Murs du contour du rez-de-chaussée : sous deux étages, les poteaux de 2 × 4 vont aux 12 po au plus.");
verifier("un mur porteur du sous-sol suffit à refuser", dit([niveau(" du sous-sol", 0, 0, [[["1", "2"], 4, 2]]), ...trois.slice(1)], 24) === "non Murs porteurs 1 et 2 du sous-sol : sous deux planchers, les poteaux de 2 × 4 vont aux 16 po au plus.", dit([niveau(" du sous-sol", 0, 0, [[["1", "2"], 4, 2]])], 24));
verifier("une grosseur qui ne suffit pas", /2 × 4 ne suffisent pas, à aucun entraxe/.test(dit([niveau("", 0, 0, [[["1"], 4, 3]])], 12)));
verifier("un mur porteur qui reçoit aussi le toit : « Toit plus 1 étage », 400 mm ; plus 2 étages, 300 mm en 2 × 4 et 400 mm en 2 × 6", dit([niveau(" du sous-sol", 0, 0, [[["1"], 4, 1, true]])], 24) === "non Mur porteur 1 du sous-sol : sous un plancher et le toit, les poteaux de 2 × 4 vont aux 16 po au plus." && dit([niveau("", 0, 0, [[["1"], 4, 0, true]])], 24) === "oui " && N.poteaux({ e: 4, etages: 2, dedans: true, toit: true }) === 12 && N.poteaux({ e: 6, etages: 2, dedans: true, toit: true }) === 16 && N.poteaux({ e: 4, etages: 1, dedans: true }) === 24, dit([niveau(" du sous-sol", 0, 0, [[["1"], 4, 1, true]])], 24));
verifier("trop haut pour le tableau : à faire calculer, jamais permis", dit([niveau("", 6, 0)], 24, ["Murs du contour : trop hauts."]) === "calcul Murs du contour : trop hauts." && /^non Murs du contour du rez/.test(dit(trois, 24, ["trop hauts"])));
verifier("isolant continu : RSI 0,53 aux 600 mm ou plus, 0,70 en deçà", C.isolant(24) === .53 && C.isolant(16) === .7 && C.isolant(12) === .7 && C.isolant(23.6) === .7);
verifier("les colonnes", C.entraxes(16).join() === "16,24" && C.entraxes(24).join() === "16,24" && C.entraxes(12).join() === "12,16,24");
verifier("l'écart se dit d'après les nombres affichés", net(C.ecart({ poteaux: 179, pmp: 2800.4 }, { poteaux: 139, pmp: 2481.6 })) === "40 poteaux et 318 PMP de moins dans les murs, soit 11 %" && net(C.ecart({ poteaux: 20, pmp: 300 }, { poteaux: 21, pmp: 305 })) === "1 poteau et 5 PMP de plus dans les murs, soit 2 %" && C.ecart({ poteaux: 2, pmp: 9 }, { poteaux: 2, pmp: 9 }) === "les mêmes poteaux", net(C.ecart({ poteaux: 179, pmp: 2800.4 }, { poteaux: 139, pmp: 2481.6 })));
{ const g = (...l) => [{ lignes: l.map(([nom, t, r = 0]) => ({ nom, t, u: "", r, total: t == null ? "à confirmer" : String(t) })) }], A = C.articles([g(["a", 9], ["b", 4], ["c", null]), g(["a", 7], ["e", 3], ["b", 4], ["c", null], ["d", 2], ["a", 5, 1])]); verifier("seuls les articles qui changent, zéro où l'article n'existe pas, et chacun à sa place", A.map(a => a.nom + a.total.join("/")).join() === "a9/7,e0/3,d0/2,a, traité0/5", A) }

// ── 2. La page ──
const { p, c, fin } = await ouvrir({ port: 8420, w: 390, h: 844, dpr: 1 }), pause = t => p.waitForTimeout(t);
const avis = async () => { if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({ timeout: 3000 }).catch(() => {}) };
const ouvre = async (i, f = "") => { await p.evaluate(async ([i, f]) => { const m = Maisons.LISTE[i], q = Maisons.plan(m); if (f) new Function("q", f)(q); location.hash = "plan=" + await Partage.emballer({ nom: m.nom, plan: q }) }, [i, f]); await p.waitForFunction(() => !location.hash); await pause(450); await avis() };
const clic = s => p.evaluate(s => document.querySelector(s).click(), s);
const deplier = async () => { await p.evaluate(() => { const d = document.querySelector("#comparer"); if (!d.open) document.querySelector("#co-titre").click() }); await p.waitForFunction(() => document.querySelector("#co-corps table") && !document.querySelector("#co-corps.vieux")) }, plier = () => p.evaluate(() => { document.querySelector("#comparer").open = false });
// Le nom d'une ligne sans ses petites notes, et ses nombres.
const tableau = () => p.evaluate(() => { const nom = th => [...th.childNodes].filter(n => n.nodeName !== "SMALL").map(n => n.textContent).join(""), K = [...document.querySelectorAll("#co-corps thead th[scope=col]")].map(t => parseInt(t.textContent)), r = {}, a = {}; let commande = false;
  for (const tr of document.querySelectorAll("#co-corps tbody tr")) { if (tr.className) { commande = true; continue } const t = [...tr.cells].slice(1).map(c => nom(c)); (commande ? a : r)[nom(tr.cells[0])] = t }
  return { K, plan: parseInt(document.querySelector("#co-corps thead small")?.parentNode.textContent), r, a, garder: [...document.querySelectorAll("#co-corps [data-garde]")].map(b => +b.dataset.garde), texte: document.querySelector("#co-corps").textContent } });
// Ce que la page dit du plan lui-même : les lignes « Par partie », le bois des murs, la commande par article, et le Code.
const plan = () => p.evaluate(() => { const nom = th => [...th.childNodes].filter(n => n.nodeName !== "SMALL").map(n => n.textContent).join("").trim(), somme = { Poteaux: 0, "Petits poteaux": 0 };
  // Les poteaux d'une lucarne ne suivent pas l'entraxe des murs : le tableau les laisse de côté.
  let g = ""; for (const tr of document.querySelectorAll("#q-corps tr")) { const n = nom(tr.cells[0]); if (tr.className === "groupe") g = n; if (/^Lucarne/.test(g)) continue; if (n in somme) somme[n] += +tr.cells[1].textContent.replace(/\D/g, "") }
  return { E: +document.querySelector("#E [aria-pressed=true]").dataset.x, somme, pmp: document.querySelector("#g-pmp").textContent, achat: (() => { let g = ""; const o = {}; for (const tr of document.querySelectorAll("#q-achat tr")) { if (tr.className) g = tr.textContent; else o[nom(tr.cells[0]) + (g === "Bois traité" ? ", traité" : "")] = tr.cells[2].textContent } return o })(),
    refus: [...document.querySelectorAll("#code-liste .faux")].map(l => l.textContent).filter(t => /9\.23\.10\.1/.test(t)), calcul: [...document.querySelectorAll("#code-liste li:not(.faux)")].some(l => /9\.23\.10\.1/.test(l.textContent)) } });
const empreinte = () => p.evaluate(() => JSON.stringify([localStorage.getItem("charpente-2"), ...["q-corps", "q-achat", "plan", "elev", "coupe", "code", "n-usine", "posees"].map(i => document.getElementById(i)?.innerHTML)]));
const nombre = t => +String(t).replace(/\D/g, ""), entraxe = async E => { await clic(`#E [data-x="${E}"]`); await pause(60) };

// Chaque modèle : le tableau, puis la maison vraiment changée, puis le retour. `f` change le plan avant de l'ouvrir.
async function comparerPlan(quoi, i, f) {
  await ouvre(i, f); await plier(); await clic('#q-liste [data-x="article"]'); const avant = await empreinte(); await deplier(); const apres = await empreinte(), T = await tableau(), P0 = await plan(), faux = [], dire = (q, d) => faux.push(q + " " + JSON.stringify(d));
  if (avant !== apres) dire("la comparaison a changé quelque chose", "");
  if (T.plan !== P0.E || T.K.join() !== (P0.E === 12 ? "12,16,24" : "16,24")) dire("colonnes", [T.plan, P0.E, T.K]);
  await plier(); const vues = {};
  for (const E of [...T.K.filter(e => e !== P0.E), P0.E]) {
    await entraxe(E); const q = vues[E] = await plan(), j = T.K.indexOf(E), v = T.r["Selon le Code"][j];
    if (q.E !== E) dire("entraxe non changé", E); for (const n of ["Poteaux", "Petits poteaux"]) if (nombre(T.r[n][j]) !== q.somme[n]) dire(n + " aux " + E, [T.r[n][j], q.somme[n]]);
    if (net(T.r["Bois des murs"][j]) !== net(q.pmp)) dire("PMP aux " + E, [T.r["Bois des murs"][j], q.pmp]);
    for (const [n, t] of Object.entries(T.a)) if (net(t[j]) !== net(q.achat[n] ?? "0")) dire("commande aux " + E, [n, t[j], q.achat[n]]);
    if ((v === "non permis") !== q.refus.length > 0 || (v === "à calculer") !== (!q.refus.length && q.calcul)) dire("Code aux " + E, [v, q.refus, q.calcul]);
    if (E !== P0.E && T.garder.includes(E) !== (v === "permis")) dire("« Garder » aux " + E, [v, T.garder]);
  }
  // Ce que le tableau ne montre pas ne change pas.
  const tous = new Set(Object.values(vues).flatMap(q => Object.keys(q.achat))); for (const n of tous) if (!(n in T.a) && new Set(Object.values(vues).map(q => q.achat[n])).size > 1) dire("article passé sous silence", [n, ...Object.values(vues).map(q => q.achat[n])]);
  if (await empreinte() !== avant) dire("le plan n'est pas revenu comme avant", "");
  verifier(quoi, !faux.length, faux.slice(0, 5).join(" ; ")); return { T, P0, vues }
}
// Les plus grands immeubles passent une seule fois, dans le banc des modèles.
const noms = await p.evaluate(() => Maisons.LISTE.map(m => m.grand ? "" : m.nom)); let permis = 0, refuses = 0; const gains = [];
if (!process.argv.includes("vite")) for (const i of revue(noms.length)) { if (!noms[i]) continue; const { T, P0 } = await comparerPlan(`modèle ${i}, ${noms[i]}`, i); const j = T.K.indexOf(24); T.r["Selon le Code"][j] === "permis" ? permis++ : refuses++; if (P0.E === 16) gains.push(1 - nombre(T.r["Bois des murs"][j]) / nombre(P0.pmp)) }
if (gains.length) console.log(`${permis + refuses} modèles : ${permis} permettent les 24 po, ${refuses} non ; de ${Math.round(Math.min(...gains) * 100)} à ${Math.round(Math.max(...gains) * 100)} % de bois de moins dans les murs`);

// ── 3. Les cas à part ──
const deux = noms.findIndex((_, i) => i === 2), un = 0;
{ const { T } = await comparerPlan("trois étages", deux, "q.bat.n=3"); verifier("trois étages : le rez-de-chaussée refuse les 24 po, avec son article", T.r["Selon le Code"].join() === "permis,non permis" && /Aux 24 po\. Murs du contour du rez-de-chaussée : sous deux étages, les poteaux de 2 × 6 vont aux 16 po au plus\. tableau 9\.23\.10\.1\./.test(net(T.texte)) && !T.garder.length && !/vinyle|natte isolante/.test(T.texte), net(T.texte).slice(0, 400)) }
{ const { T } = await comparerPlan("murs en 2 × 4, deux étages", deux, "q.bat.n=2;q.bat.murs=3.5"); verifier("2 × 4 sous un étage : les 24 po refusés", T.r["Selon le Code"].join() === "permis,non permis" && !T.garder.length, net(T.texte).slice(0, 300)) }
{ const { T } = await comparerPlan("plan aux 24 po, refusé", deux, "q.bat.n=3;q.E=24"); verifier("le plan est le mauvais : il se dit, et les 16 po s'offrent", /Aux 24 po, au plan\. Murs du contour/.test(net(T.texte)) && /Aux 16 po : \d+ poteaux et [\d ]+ PMP de plus/.test(net(T.texte)) && T.garder.join() === "16", net(T.texte).slice(0, 400)) }
{ const { T } = await comparerPlan("plan aux 12 po", un, "q.E=12"); verifier("plan aux 12 po : trois colonnes, deux offres", T.K.join() === "12,16,24" && T.garder.join() === "16,24" && T.plan === 12, T) }
await comparerPlan("murs montés en usine", deux, "q.bat.usine=1;q.bat.long=240;q.bat.haut=192");
await comparerPlan("perte de 5 % et partie affichée", deux, "q.perte={bois:5,panneaux:0,enveloppe:10};q.partie='0'");
// Le chalet à un versant : son mur du milieu porte les chevrons. Posé sur un mur de sous-sol, il lui amène le toit, et non un plancher seulement.
{ const { T } = await comparerPlan("mur de sous-sol sous les chevrons", 4, "q.bat.ss=1;q.niveaux[3].cloisons=[{f:[0,.5,1,.5],g:0,c:[1,1],e:3.5,p:1,portes:[]}]"); verifier("il reçoit le toit en plus du plancher : 24 po refusés", /Mur porteur 1 du sous-sol : sous un plancher et le toit, les poteaux de 2 × 4 vont aux 16 po au plus\./.test(net(T.texte)) && !T.garder.includes(24), net(T.texte).slice(0, 400)) }
{ const { T } = await comparerPlan("le même, écarté du mur du dessus", 4, "q.bat.ss=1;q.niveaux[3].cloisons=[{f:[0,.3,1,.3],g:0,c:[1,1],e:3.5,p:1,portes:[]}]"); verifier("à côté de lui, le plancher seulement : aucun refus, mais des murs trop hauts pour le tableau, à faire calculer", T.r["Selon le Code"].join() === "à calculer,à calculer" && !/sous un plancher/.test(net(T.texte)) && !T.garder.length, net(T.texte).slice(0, 400)) }

// ── 4. « Garder », puis « Annuler » ──
const lirePlan = () => p.evaluate(() => { const q = JSON.parse(localStorage.getItem("charpente-2")); return JSON.stringify(q.etat || q) });
// Un plan reçu par lien ne s'écrit qu'au premier geste : choisir la vue par partie l'écrit.
await ouvre(deux); await plier(); await clic('#q-liste [data-x="plan"]'); await pause(200); const p0 = await lirePlan(); await deplier(); verifier("ouvrir la comparaison n'écrit rien", await lirePlan() === p0); let T = await tableau();
await p.locator('#co-corps [data-garde="24"]').scrollIntoViewIfNeeded(); await p.locator('#co-corps [data-garde="24"]').tap(); await pause(700);
const ecarts = (a, b) => { const [q, r] = [a, b].map(t => JSON.parse(t)); return [...new Set([...Object.keys(q), ...Object.keys(r)])].filter(c => JSON.stringify(q[c]) !== JSON.stringify(r[c])).map(c => [c, JSON.stringify(q[c])?.slice(0, 120), JSON.stringify(r[c])?.slice(0, 120)]) };
verifier("garder change l'entraxe du plan, et rien d'autre", JSON.stringify(ecarts(p0, await lirePlan())) === '[["E","16","24"]]', ecarts(p0, await lirePlan())); verifier("la page le dit", /Poteaux aux 24 po\./.test(net(await p.textContent("#avis"))), net(await p.textContent("#avis")));
{ const U = await tableau(); verifier("le tableau suit : 24 po au plan, 16 po à garder", U.plan === 24 && U.garder.join() === "16" && U.r.Poteaux.join() === T.r.Poteaux.join(), U) }
await p.locator("#avis .bouton.plein").tap(); await pause(700); verifier("annuler ramène le plan d'avant, à l'octet", await lirePlan() === p0, ecarts(p0, await lirePlan())); { const U = await tableau(); verifier("et le tableau d'avant", JSON.stringify(U) === JSON.stringify(T), U) }

// ── 5. Ouvert, il suit la maison ──
await clic('#b-n [data-x="3"]'); verifier("tant qu'il n'est pas refait, il pâlit", await p.evaluate(() => document.querySelector("#co-corps").classList.contains("vieux"))); await avis(); await pause(700); T = await tableau(); verifier("un étage de plus : refait, et les 24 po ne s'offrent plus", T.r["Selon le Code"][1] === "non permis" && !T.garder.length, T.r);
await ouvre(deux); await deplier(); await p.evaluate(() => { document.querySelector('#b-murs [data-x="3.5"]').click(); document.querySelector('#co-corps [data-garde="24"]')?.click() }); await pause(600); verifier("un « Garder » touché trop tôt relit le Code d'abord", (await plan()).E === 16, await plan());
await ouvre(deux); await deplier(); if (await p.evaluate(() => !document.querySelector("#q-liste").lastElementChild.hidden)) { await clic('#q-liste [data-x="formules"]'); await pause(600); T = await tableau(); verifier("formules de métré : elles ne suivent pas l'entraxe, et la page le dit", !Object.keys(T.a).length && /au pied de mur : leur liste ne change pas/.test(net(T.texte)), T); await clic('#q-liste [data-x="plan"]'); await pause(400) }
verifier("un logement chauffé : l'isolant continu", /R-4/.test((T = await tableau()).r["Isolant continu, au moins"]?.[0]) && /R-3/.test(T.r["Isolant continu, au moins"]?.[1]), T.r); await clic('#b-chauffe [data-x="0"]'); await pause(600); T = await tableau(); verifier("un bâtiment non chauffé n'en demande pas", !T.r["Isolant continu, au moins"] && !/natte/.test(T.texte), T.r);
await p.selectOption("#ville", "La Malbaie"); await pause(700); T = await tableau(); verifier("zone sismique forte : les panneaux à 24 po", /La Malbaie est en zone sismique forte : aux 24 po.*12,5 mm \(1\/2 po\) ou la marque W24.*tableau 9\.23\.13\.6\./.test(net(T.texte)), net(T.texte).slice(-500)); { const code = () => p.evaluate(() => document.querySelector("#code-liste").textContent).then(net), a = await code(); await entraxe(24); await pause(300); const b = await code(); verifier("gardés là, les 24 po disent que les 7/16 po n'y suffisent plus", !/W24/.test(a) && /La Malbaie est en zone sismique forte.*Aux 24 po, ils demandent 12,5 mm \(1\/2 po\) ou la marque W24 : les 7\/16 po du plan n’y suffisent pas.*tableau 9\.23\.13\.6\./.test(b), b.slice(0, 900)); await entraxe(16); await pause(500) } verifier("le bardage de vinyle se dit", /vinyle posé à l’horizontale.*tableau 9\.27\.5\.4\.-A/.test(net(T.texte)));

// ── 6. Vite, même sur un téléphone lent ──
const cdp = await c.newCDPSession(p), duree = async () => { await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); const t = await p.evaluate(() => { const d = document.querySelector("#comparer"), t = []; d.open = true; for (let i = 0; i < 5; i++) { const a = performance.now(); d.dispatchEvent(new Event("toggle")); t.push(performance.now() - a) } return t.sort((a, b) => a - b)[2] }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); return Math.round(t) };
await ouvre(deux); const t1 = await duree(); console.log(`comparaison d'une maison de deux étages, processeur ralenti quatre fois : ${t1} ms`); if (t1 > 200) console.log("à voir : plus de 200 ms");
await fin();

// ── 7. À l'écran ── Un navigateur pour les téléphones, un autre pour l'ordinateur : la fenêtre change de taille et de thème sans qu'on le rouvre.
for (const tailles of [[[320, 640, "light"], [390, 844, "light"], [390, 844, "dark"], [412, 915, "light"]], [[1280, 900, "light"], [1280, 900, "dark"]]]) {
  const { p, fin } = await ouvrir({ port: 8421, w: tailles[0][0], h: tailles[0][1], dpr: tailles[0][0] < 900 ? 2 : 1 }); const charge = async f => { await p.evaluate(async f => { const m = Maisons.LISTE[2], q = Maisons.plan(m); new Function("q", f)(q); location.hash = "plan=" + await Partage.emballer({ nom: m.nom, plan: q }) }, f); await p.waitForFunction(() => !location.hash); await p.waitForTimeout(500); if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({ timeout: 3000 }).catch(() => {}) };
  verifier("replié d'office", await p.evaluate(() => document.querySelector("#comparer").hidden || !document.querySelector("#comparer").open));
  for (const [cas, f] of [["permis", ""], ["refuse", "q.bat.n=3"], ["douze", "q.E=12"]]) {
    await charge(f); await p.evaluate(() => { if (!document.querySelector("#comparer").open) document.querySelector("#co-titre").click() }); await p.waitForTimeout(450);
    for (const [w, h, theme] of tailles) {
      await p.setViewportSize({ width: w, height: h }); await p.emulateMedia({ colorScheme: theme }); await p.waitForTimeout(300);
      const M = await p.evaluate(() => { const d = document.querySelector("#comparer").getBoundingClientRect(), hors = [...document.querySelectorAll("#comparer *")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > d.right + .6 || b.left < d.left - .6) || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" }).map(e => e.tagName + " " + e.textContent.slice(0, 40)), b = [...document.querySelectorAll("#co-corps .bouton,#co-titre")].map(e => e.getBoundingClientRect().height); return { page: document.documentElement.scrollWidth <= innerWidth, hors: hors.slice(0, 6), petit: Math.min(...b) } });
      verifier(`${w} ${theme} ${cas} : rien ne déborde, et les touches ont 44 points`, M.page && !M.hors.length && M.petit >= 44, M);
      await p.evaluate(() => { const e = document.querySelector("#E").closest(".ligne"); scrollTo(0, scrollY + e.getBoundingClientRect().top - (document.querySelector(".fixe")?.offsetHeight || 0) * (innerWidth < 960) - 60) }); await p.waitForTimeout(150);
      await p.locator("#comparer").screenshot({ path: `comparer-${w}-${theme}-${cas}.png` });
    }
  }
  await fin();
}
console.log(`${justes} vérifications justes`);
