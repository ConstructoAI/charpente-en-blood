// Un garage attaché dont la dalle est plus basse que le plancher de la maison : le réglage, la charpente et les surfaces recomptées à la main, ce que la page en dit,
// l'annulation, le lien, les fiches, et 320, 390 et 412 points de large.
//   node essais/page/garage.mjs
import { ouvrir } from "./commun.mjs";
await import("../../page/modeles.js"); const Maisons = globalThis.Maisons;
const verifier = (quoi, ok, d = "") => console.log(ok ? "juste " : "ERREUR", quoi, ok ? "" : "| " + d), { p, c, fin } = await ouvrir({ port: 8412, w: 1280, h: 900 }), pause = ms => p.waitForTimeout(ms);
const net = t => (t || "").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim(), n = t => parseFloat(net(t).replace(/ /g, "").replace(",", ".")), pres = (a, b, e = .51) => Math.abs(a - b) <= e;
const ecrire = async q => { await p.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Essai", plan: q }); await p.waitForFunction(() => !location.hash); await pause(700); if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({ timeout: 3000 }).catch(() => {}) };
const achat = () => p.$$eval("#q-achat tr", L => { let g = ""; return L.flatMap(r => r.classList.contains("groupe") ? (g = r.textContent, []) : [{ g, nom: r.querySelector("th").firstChild?.textContent || "", note: r.querySelector("small")?.textContent || "", c: [...r.children].slice(1).map(c => c.textContent) }]) }).then(L => L.map(l => ({ g: net(l.g), nom: net(l.nom), note: net(l.note), v: n(l.c[0]) })));
const code = () => p.$$eval("#code-liste li", L => L.map(l => [l.className === "faux", l.textContent])).then(L => L.map(([f, t]) => (f ? "ROUGE " : "") + net(t)));
const pris = async id => { await p.evaluate(() => { window.__fichiers.length = 0 }); await p.click(id); await p.waitForFunction(() => window.__fichiers.length, null, { timeout: 90000 }); return Buffer.from(await p.evaluate(() => window.__fichiers[0].b), "base64") };
const textes = b => [...b.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m => net(Buffer.from(m[1], "hex").toString("latin1")));
const plan = () => p.evaluate(() => JSON.parse(localStorage.getItem("charpente-2"))), t = async s => net(await p.textContent(s));
// On ouvre le clavier du réglage et l'on écrit des pouces.
const baisser = async v => { await p.click("#b-dg"); await pause(150); for (const d of v) await p.locator("#k-touches button", { hasText: new RegExp("^" + d + "$") }).click(); await p.click("#k-touches .suite"); await pause(450) };
const mur = (x0, y0, x1, y1, portes = [], o = {}) => ({ x0, y0, x1, y1, portes, ...o });

// ── 1. Maison de 32 × 26 pi, garage de 14 × 24 pi à sa droite, sur dalle ; le mur mitoyen a une porte de 34 po. ──
const maison = (bat = {}) => Maisons.plan({ cadre: [46, 26], d: [0, 1, 2, 1, 2, 3], cotes: [46, 24, 14, 2, 32, 26], v: [46, 24, 14, 2, 0, 0], bat: { n: 1, ss: 0, ...bat }, pig: [0, 1, 0, 0, 0, 1], niveaux: { 0: {
  baies: [{ m: 0, a: 48, l: 60, bas: 36 }, { m: 0, a: 180, l: 38.5, bas: 0 }, { m: 0, a: 414, l: 111, bas: 0, t: "garage" }, { m: 1, a: 100, l: 36, bas: 48 }, { m: 4, a: 60, l: 60, bas: 36 }, { m: 4, a: 240, l: 48, bas: 36 }, { m: 5, a: 100, l: 48, bas: 36 }],
  murs: [mur(32 - 2.75 / 12, 0, 32 - 2.75 / 12, 24, [["battante", 34, 8, 0]], { p: 1, e: 5.5 })] } } });
await ecrire(maison());
verifier("le réglage paraît avec un garage attaché, au même niveau", await p.isVisible("#m-dg") && /au même niveau/.test(await t("#b-dg")) && /18 à 24 po/.test(await t("#n-dg")), await t("#m-dg"));
const A = await achat(), planA = JSON.stringify(await plan()), v = (L, nom, g) => L.find(l => l.nom === nom && (!g || g.test(l.g)))?.v;
await baisser("20"); const B = await achat(), q = await plan();
verifier("20 po saisis, 20 po gardés avec le plan", q.bat.dg === 20 && /20 po/.test(await t("#b-dg")), JSON.stringify(q.bat));
const long = L => L.filter(l => /^Poteaux|^2 × 6/.test(l.nom) && /contour/.test(l.g)).map(l => `${l.nom} : ${l.v} (${l.note})`);
verifier("les poteaux du garage ont leur ligne, en 10 pi", B.some(l => l.nom === "2 × 6 × 10 pi" && /^poteaux du garage, jusqu’à sa dalle$/.test(l.note)) && !A.some(l => /garage, jusqu/.test(l.note)), long(B).join(" ; "));
// Le béton dépasse la charpente de 1 1/8 po au dehors, pas le long de la maison : sa dalle fait 169 1/8 sur 290 1/4 po, 341 pi².
// Le garage a 14 + 24 + 14 pi de murs, plus hauts de 20 po ; ses ouvertures ne changent pas d'aire.
const plus = 52 * 20 / 12;
verifier("isolant des murs : les 20 po de plus du garage", pres(v(B, "Isolant des murs, 2 × 6") - v(A, "Isolant des murs, 2 × 6"), plus, 1.01), v(A, "Isolant des murs, 2 × 6") + " puis " + v(B, "Isolant des murs, 2 × 6"));
verifier("la dalle garde son aire en tout, et sa note dit celle du garage", v(A, "Béton de la dalle de 4 po") === v(B, "Béton de la dalle de 4 po") && /341 pi² au garage, à 20 po sous le plancher/.test(B.find(l => l.nom === "Béton de la dalle de 4 po")?.note), B.find(l => /Béton de la dalle/.test(l.nom))?.note);
verifier("rien du toit ne change", JSON.stringify(A.filter(l => /oit|ermes/.test(l.g))) === JSON.stringify(B.filter(l => /oit|ermes/.test(l.g))));
{ const C = await code(); verifier("le Code : les marches à prévoir, et le bois de ses 52 pi de murs posé sur sa dalle", [/Du garage à la maison, il y a 20 po à monter : 3 contremarches/, /Bois posé sur la dalle du garage : 52 pi/].every(r => C.some(l => r.test(l))), C.filter(l => /arage/.test(l)).join("\n"));
  verifier("une dalle sous le terrain se dit en rouge", C.some(l => /^ROUGE.*Garage : sa dalle serait à 11 po sous le terrain/.test(l)), C.filter(l => /terrain/.test(l)).join("\n")) }
// Annuler, refaire, rouvrir.
{ const T = textes(await pris("#f-pdf")).join(" "); verifier("la fiche du Code : les poteaux, et au chantier la fondation sous la grande porte et le joint entre les dalles", [/Poteaux des murs du garage/, /Fondation du garage continue sous la grande porte, sa dalle à 20 po/, /Joint de construction entre la dalle de la maison et celle du garage/].every(r => r.test(T)), (T.match(/.{60}arage.{60}/g) || []).join(" | ")) }
await p.keyboard.press("Control+z"); await pause(350); verifier("annuler ramène la dalle au même niveau", /au même niveau/.test(await t("#b-dg")) && JSON.stringify(await achat()) === JSON.stringify(A)); await p.keyboard.press("Control+y"); await pause(350);
verifier("refaire la redescend", JSON.stringify(await achat()) === JSON.stringify(B)); await p.reload(); await pause(1200); verifier("le plan se rouvre pareil", JSON.stringify(await achat()) === JSON.stringify(B));
await baisser("0"); verifier("à zéro, le plan n’en garde rien, et tout redevient comme avant", !("dg" in (await plan()).bat) && JSON.stringify(await achat()) === JSON.stringify(A), JSON.stringify((await plan()).bat));
await baisser("60"); verifier("plus de 48 po : refusé, et dit", !("dg" in (await plan()).bat) && /48 po/.test(await t("#avis")), await t("#avis"));

// ── 2. Un modèle sur sous-sol, son garage à côté : « Deux étages et garage », 14 × 24 pi, 4 pi en avant de la façade. ──
await ecrire(Maisons.plan(Maisons.LISTE[2])); const A2 = await achat(); await baisser("20"); const B2 = await achat(), hors = /hors du sous-sol/i;
// Ses murs à bâtir font 4 + 14 + 24 + 14 = 56 pi ; au dedans, 42 1/2 + 157 + 277 + 162 1/2 po = 53 1/4 pi.
verifier("revêtement : 56 pi de murs plus hauts de 20 po", pres(v(B2, "Revêtement extérieur") - v(A2, "Revêtement extérieur"), 56 * 20 / 12, 1.01), v(A2, "Revêtement extérieur") + " puis " + v(B2, "Revêtement extérieur"));
verifier("gypse : 53 1/4 pi de faces plus hautes de 20 po", pres(v(B2, "Gypse des murs du contour") - v(A2, "Gypse des murs du contour"), 639 / 12 * 20 / 12, 1.01), v(A2, "Gypse des murs du contour") + " puis " + v(B2, "Gypse des murs du contour"));
// Le béton du sous-sol dépasse aussi le long du garage, sur 20 pi 2 1/4 po : sa dalle y perd 1 1/8 po, et il en reste 339 pi².
verifier("la dalle hors du sous-sol dit sa hauteur", /339 pi² ; à 20 po sous le plancher/.test(B2.find(l => l.nom === "Béton de la dalle de 4 po" && hors.test(l.g))?.note), JSON.stringify(B2.filter(l => hors.test(l.g))));
verifier("planchers, toits et étage ne changent pas", JSON.stringify(A2.filter(l => /lancher|oit/.test(l.g))) === JSON.stringify(B2.filter(l => /lancher|oit/.test(l.g))));
{ const C = await code(); verifier("le remblai contre le mur du sous-sol se compte jusqu’à la dalle du garage", C.some(l => /le long de la dalle du garage : le remblai y monte sur 7 pi 2 1\/8 po/.test(l)), C.filter(l => /remblai/.test(l)).join("\n"));
  verifier("à 6 1/8 po du terrain, le revêtement de bois est à surveiller", C.some(l => /sa dalle est à 6 1\/8 po au-dessus du terrain/.test(l)) && !C.some(l => /^ROUGE.*arage/.test(l)), C.filter(l => /terrain/.test(l)).join("\n")) }
// Une ouverture du garage se mesure de sa dalle : la fiche du mur le dit, et la porte de garage a toute la hauteur d'usage.
await p.locator("#lettres button", { hasText: /^D$/ }).first().click(); await pause(250); verifier("le mur du côté dit de combien il descend, et d’où se mesure l’appui", /ce mur descend de 20 po, jusqu’à la dalle/.test(await t("#m-note")) && /appui, de la dalle/.test(await t("#baies")), await t("#m-note"));
verifier("la porte de garage a 85 1/2 po", B2.some(l => l.nom === "Porte de garage" && /111 × 85 1\/2 po/.test(l.note)), JSON.stringify(B2.filter(l => /Porte de garage/.test(l.nom))));
// Les fichiers.
{ const T = textes(await pris("#f-pdf")), dit = r => T.some(l => r.test(l)), tout = T.join(" "); verifier("les fiches : la pièce, le mur, les hauteurs de la dalle, la commande", dit(/^dalle à -20 po$/) && /Au garage : ce mur descend de 20 po, jusqu’à la dalle/.test(tout.replace(/\x92/g, "’")) && /Hauteurs, de la dalle du garage/.test(tout) && /à 20 po sous le plancher/.test(tout), T.filter(l => /dalle/.test(l)).slice(0, 12).join(" | "));
  const X = (await pris("#c-dxf")).toString("latin1"); verifier("le DXF le dit aussi", /Garage : sa dalle est 20 po plus bas que le plancher/.test(X) && /dalle \xe0 -20 po/.test(X), (X.match(/.*dalle.*/g) || []).join(" | "));
  const E = (await pris("#c-excel")).toString("utf8").replace(/[\u00a0\u202f]/g, " "); verifier("le classeur a les poteaux du garage à part", /du garage, jusqu’à sa dalle/.test(E)) }
// Le plan de coupe : les murs du garage ont 117 1/8 po de panneau ; une feuille de 8 pi part de la dalle, et la bande va en haut.
{ const T = textes(await pris("#c-decoupe")).join(" "); verifier("le plan de coupe suit la commande, et les feuilles du garage partent de sa dalle", /Murs B, C, D et E : le joint couché entre les feuilles et leur bande tombe à 8 pi de la dalle du garage/.test(T) && /C.est le compte de la commande/.test(T) && !/ne suit pas/.test(await t("#c-etat")), (await t("#c-etat")) + " | " + (T.match(/.{60}joint couché.{90}/g) || []).join(" | ")) }

// ── 3. Ce qui empêche la dalle de descendre, ou ce qu'il faut savoir. ──
{ const q = Maisons.plan(Maisons.LISTE[2]); q.niveaux[3].rec = null; q.bat.dg = 20; await ecrire(q); verifier("un sous-sol sous le garage : rien ne descend, et la page le dit", /Le sous-sol passe sous ce garage/.test(await t("#n-dg")) && (await code()).some(l => /20 po plus bas demandés, mais le sous-sol passe dessous/.test(l)), await t("#n-dg")) }
{ const q = maison(); q.bat.dg = 1e9; await ecrire(q); const a = await t("#b-dg"); q.bat.dg = "x"; await ecrire(q); verifier("un plan reçu se remet dans les bornes", /48 po/.test(a) && /au même niveau/.test(await t("#b-dg")), a + " et " + await t("#b-dg")) }
{ const q = maison(); q.bat.dg = 8; await ecrire(q); await p.evaluate(() => scrollTo(0, 0)); await p.click('#outils [data-vue="contour"]').catch(() => {});
  // Une fenêtre poussée à cheval sur la limite n'est pas comptée, et on dit pourquoi. La façade fait 46 pi, et la limite est à 32.
  const w = maison(); w.bat.dg = 8; w.niveaux[0].baies[0] = { m: 0, a: 360, l: 48, bas: 36 }; await ecrire(w); await p.locator("#lettres button", { hasText: /^A$/ }).first().click(); await pause(250); verifier("une fenêtre à cheval sur la limite se dit", /cheval sur la limite du garage/.test(await t("#s-murs")), (await t("#m-note")) + " | " + (await t("#baies"))) }

// ── 4. Sans sous-sol, sur poutrelles : la dalle et la fondation du garage ont leur groupe, et le plancher s'arrête à la maison. ──
{ const q = maison(); q.sol = { t: 1, prof: 11.875, ep: 16, portee: 20 }; await ecrire(q); const A = await achat(); await baisser("10"); const B = await achat(), g = /^Dalle du garage/; verifier("la dalle du garage a son groupe", v(B, "Béton de la dalle de 4 po", g) > 0 && !A.some(l => g.test(l.g)) && pres(v(B, "Mur de fondation et sa semelle, sous la dalle", g), 52), JSON.stringify(B.filter(l => g.test(l.g))));
  const pieds2 = L => L.filter(l => /ous-plancher/.test(l.nom)).map(l => l.v).join(); verifier("le plancher ne couvre plus le garage", +pieds2(B).split(",")[0] < +pieds2(A).split(",")[0], pieds2(A) + " puis " + pieds2(B)) }

// Un garage sans chauffage n'a aucun isolant sous sa dalle, que la charpente soit en retrait du béton ou non, la dalle plus basse ou non ; chauffé, il en a partout.
{ const isole = L => L.filter(l => l.nom === "Isolant et pare-vapeur sous la dalle" && !/^Béton du sous-sol/.test(l.g)).reduce((s, l) => s + l.v, 0), coulee = L => n(/sur ([\d ,]+) pi²/.exec(L.find(l => l.nom === "Béton de la dalle de 4 po" && /garage|hors du sous-sol/.test(l.g))?.note || "")?.[1]), dits = [], regler = async x => { await p.click(`#b-garage [data-x="${x}"]`); await pause(300); return achat() };
  for (const nom of ["Bungalow et garage", "Chambre au-dessus du garage", ""]) for (const recul of [0, 1.125, 3]) for (const dg of nom ? [0, 20] : [20]) {
    const q = nom ? Maisons.plan(Maisons.LISTE.find(m => m.nom === nom)) : maison(); if (!nom) q.sol = { t: 1, prof: 11.875, ep: 16, portee: 20 }; q.bat.recul = recul; if (dg) q.bat.dg = dg; await ecrire(q);
    const chaud = await regler(1), froid = await regler(0), d = coulee(chaud); if (!(d > 300) || !pres(isole(chaud), d, 1.01) || isole(froid)) dits.push(`${nom || "sur poutrelles"}, retrait ${recul}, ${dg} po plus bas : dalle ${d}, chauffé ${isole(chaud)}, sans chauffage ${isole(froid)}`) }
  verifier("aucun isolant sous la dalle d’un garage sans chauffage, recul ou pas, plus basse ou pas", !dits.length, dits.join(" ; "));
  // L'inverse : la maison sans chauffage, sur ses poutrelles, n'ôte rien sous la dalle du garage.
  const q = maison(); q.sol = { t: 1, prof: 11.875, ep: 16, portee: 20 }; q.bat.dg = 20; q.niveaux[0].pieces = [{ p: [.3, .5], nom: "Atelier", froid: 1 }]; await ecrire(q); const L = await achat(); verifier("une pièce froide sur poutrelles n’ôte rien sous la dalle du garage", pres(isole(L), coulee(L), 1.01) && L.some(l => /^Isolant des murs intérieurs isolés/.test(l.nom)), isole(L) + " pour " + coulee(L)) }

// ── 5. Rien ne déborde, au téléphone comme ailleurs, en clair et en sombre. ──
// Sur un poste occupé, un navigateur met des minutes à se fermer : on ne l'attend pas plus de huit secondes, et la fin de l'essai l'emporte.
// Son port reste pris d'ici là : chaque thème a le sien.
const fermer = f => Promise.race([f(), new Promise(r => setTimeout(r, 8000))]); await fermer(fin);
for (const theme of ["light", "dark"]) { const { p, fin } = await ouvrir({ port: theme === "dark" ? 8415 : 8414, w: 390, h: 844, theme });
  await p.evaluate(async () => { const q = Maisons.plan(Maisons.LISTE[2]); q.bat.dg = 20; location.hash = "plan=" + await Partage.emballer({ nom: "Essai", plan: q }) }); await p.waitForFunction(() => !location.hash); await p.waitForTimeout(900);
  for (const w of [320, 390, 412]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(250); const r = await p.evaluate(() => { const e = document.documentElement, L = [...document.querySelectorAll("#m-dg, #m-dg *, #n-dg, #m-note, #code-liste li")].filter(x => x.offsetWidth && getComputedStyle(x).display !== "inline" && x.scrollWidth > x.clientWidth + 1).map(x => x.id || x.textContent.slice(0, 40)); return [e.scrollWidth <= e.clientWidth, L] }); verifier(`rien ne déborde à ${w}, ${theme === "dark" ? "sombre" : "clair"}`, r[0] && !r[1].length, r[1].join(" ; ")) }
  await p.setViewportSize({ width: 390, height: 844 }); await p.locator("#m-dg").scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await p.screenshot({ path: `garage-${theme}.png` }); await fermer(fin) }
process.exit(0);

