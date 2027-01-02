// Ce qu'une soumission demande à la commande : rien de compté deux fois, rien d'oublié sans le dire, et des listes qui s'accordent.
//   node essais/page/soumission.mjs
import { ouvrir } from "./commun.mjs";
const verifier = (quoi, ok, d = "") => console.log(ok ? "juste " : "ERREUR", quoi, ok ? "" : "| " + d), { p, fin } = await ouvrir({ port: 8392, w: 1280, h: 900 }), pause = ms => p.waitForTimeout(ms);
const feuilles = () => p.evaluate(() => atob(window.__fichiers.at(-1).b).match(/<[0-9a-f]+> Tj/gi).map(h => h.slice(1, -4).match(/../g).map(c => String.fromCharCode(parseInt(c, 16))).join("")).join(" "));
const lignes = () => p.$$eval("#q-achat tr", l => { let g = ""; return l.flatMap(r => r.classList.contains("groupe") ? (g = r.textContent, []) : [{ g, nom: (r.querySelector("th").firstChild?.textContent || "").replace(/[\u00a0\u202f]/g, " "), note: (r.querySelector("small")?.textContent || "").replace(/[\u00a0\u202f]/g, " "), net: r.children[1].textContent.replace(/[\u00a0\u202f]/g, " "), total: r.children[2].textContent.replace(/[\u00a0\u202f]/g, " ") }]) });
const tableau = async nom => (await p.$$eval("#q-corps tr", (l, n) => l.filter(r => r.querySelector("th")?.textContent.startsWith(n)).map(r => [...r.querySelectorAll("td")].map(t => t.textContent.replace(/[\s\u00a0\u202f]/g, ""))), nom))[0];
const n = t => parseFloat(String(t).replace(/\s/g, "").replace(",", ".")), de = (L, re) => L.find(l => re.test(l.nom)), liste = async x => { await p.click(`#q-liste [data-x="${x}"]`); await p.waitForTimeout(150); return lignes() };
const modele = async i => { if (!await p.isVisible("#pr-modeles button")) { await p.evaluate(() => scrollTo(0, 0)); if (await p.locator('[data-a="modeles"]').count()) await p.click('[data-a="modeles"]'); else { await p.click("#projet"); await pause(150); await p.click("#pr-modeles summary") } await pause(200) } await p.click(`#pr-modeles [data-i="${i}"]`); await pause(900); if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{}) };
const ecrire = plan => p.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Essai", plan }).then(() => p.waitForFunction(() => !location.hash)).then(() => p.waitForTimeout(700));
const plan = () => p.evaluate(() => { const v = JSON.parse(localStorage.getItem("charpente-2")); return v.etat || v });
await p.waitForFunction(() => !document.querySelector('#q-liste [data-x="formules"]')?.hidden);

// 1. « Deux étages et garage ».
const noms = await p.evaluate(() => Maisons.LISTE.map(m => m.nom));
const duo = noms.findIndex(t => /garage/i.test(t) && /étage/i.test(t)), agr = noms.findIndex(t => /agrandissement/i.test(t));
await modele(duo);
let A = await liste("plan"), B = await liste("article"), C = await liste("formules");
const isoler = de(A, /^Isolant des rives de plancher/), murs = de(A, /^Isolant des murs, 2 × 6/);
verifier("les rives de plancher s’isolent", isoler && Math.abs(n(isoler.net) - 2 * 116 * 11.875 / 12) < 4, isoler && isoler.net);
verifier("le garage compris est dit", /garage compris/.test(murs.note) && /garage compris/.test(de(A, /^Isolant du plafond/).note), murs.note);
for (const re of [/^Revêtement extérieur/, /^Isolant du plafond/, /^Isolant des rives/, /^Boulon d.ancrage/]) verifier("par formules, rien ne manque : " + re.source.slice(1), !!C.find(l => re.test(l.nom) && /^Ajouté du plan/.test(l.g)), C.filter(l => /^Ajouté/.test(l.g)).map(l => l.nom).join(" | ").slice(0, 400));
verifier("par formules, un pignon ne se paie qu’une fois", C.filter(l => /^Ferme de pignon/.test(l.nom)).every(l => /l’un ou l’autre/.test(l.note)) && C.some(l => /^Ferme de pignon/.test(l.nom)), C.filter(l => /pignon/.test(l.nom)).map(l => l.nom + " : " + l.note).join(" | "));
const dalles = A.filter(l => /^Béton de la dalle/.test(l.nom)), dalle = de(B, /^Béton de la dalle/);
verifier("par article, les deux dalles ensemble, sans la note d’une seule", dalles.length === 2 && !/pi²/.test(dalle.note) && Math.abs(n(dalle.net) - dalles.reduce((s, l) => s + n(l.net), 0)) < .11, dalle.net + " | " + dalle.note);
{ const vus = new Map(); for (const l of B) if (/^2 × /.test(l.nom)) vus.set(l.nom, (vus.get(l.nom) || []).concat(l.g)); const doubles = [...vus].filter(([, g]) => g.length > 1 && !g.includes("Bois traité")); verifier("par article, une seule ligne par grandeur de bois", !doubles.length, JSON.stringify(doubles)) }
{ const q = L => L.filter(l => /^2 × 12 /.test(l.nom)).reduce((s, l) => s + n(l.total), 0); verifier("autant de 2 × 12 par partie que par article", q(A) === q(B), q(A) + " et " + q(B)) }
{ const c = await tableau("Colonnes d’acier"); verifier("les colonnes d’acier ont une longueur", c && Math.abs(n(c[1]) - n(c[0]) * 84.25 / 12) < .6, JSON.stringify(c)) }
{ const l = A.find(l => /^Lisse posée sur le béton/.test(l.nom) && /Dalle hors/.test(l.g)); verifier("la lisse du garage s’arrête aux portes", l && n(l.net) > 41 && n(l.net) < 46, l && l.net) }
await liste("plan"); await p.click("#f-pdf"); await p.waitForFunction(() => window.__fichiers?.length, null, { timeout: 60000 }); await pause(300);
{ const t = await feuilles(); verifier("aucun axe de ferme sur un pignon", /Axes des fermes sur/.test(t) && !/Axes des fermes sur le mur \S+, depuis[^:]*: 0 po, \d+ pi\./.test(t.replace(/[\u00a0\u202f\s]+/g, " ")), (t.match(/Axes des fermes[^.]*\./g) || []).join(" ")) }

// 2. Un agrandissement : la lambourde tient lieu de rive, et un mur neuf ne monte pas sur l'existant sans le dire.
await modele(agr); A = await liste("plan");
const rive = de(A, /^Solive de rive/), lamb = de(A, /^Lambourde contre/);
verifier("rive sans le mur existant", n(rive.net) === Math.ceil((60 - n(lamb.net)) / 12 - .01) && n((await tableau("Solive de rive"))[1]) === 60 - n(lamb.net), rive.net + " | " + lamb.net + " | " + JSON.stringify(await tableau("Solive de rive")));
verifier("aucun avis tant que tout s’appuie", !/mur existant du/.test(await p.textContent("#q-etat")), await p.textContent("#q-etat"));
{ const q = await plan(), e = q.niveaux[0].exi || [], i = e.findIndex(v => v === 1); q.bat.n = 2; q.niveaux[1] = { ...q.niveaux[1], exi: e.map((v, j) => j === i ? 0 : v) }; await ecrire(q);
  const t = (await p.textContent("#q-etat")).replace(/[\u00a0\u202f]/g, " "); verifier("un étage sur le mur existant est signalé", i >= 0 && /porterait sur le mur existant du rez-de-chaussée/.test(t), i + " " + t.slice(-400)) }

// 3. Le L de 44 pi du point 7 : aucune fenêtre proposée au bout de la poutre, donc aucune colonne dans ces fenêtres.
const ele = suite => p.evaluate(s => Object.assign(Maisons.plan({ cadre: [44, 40], d: [0, 1, 2, 1, 2, 3], cotes: [44, 28, 28, 12, 16, 40], v: [44, 28, 28, 12, 0, 0], bat: { n: 1, ss: 1 }, pig: [0, 0, 0, 0, 0, 0], niveaux: {} }), s), suite || {});
{ await ecrire(await ele()); const c = await tableau("Colonnes d’acier"); verifier("le L : cinq colonnes sous la poutre, aucune devant une fenêtre", c && n(c[0]) === 5, JSON.stringify(c)) }

// 4. Un plan qui ne ferme pas s'ouvre par-dessus un autre, et dit ce qui cloche.
{ const q = await ele(); Object.assign(q, { forme: { d: [0, 1, 2, 3], l0: [192, 168, 192, 168], v: [192, 168, null, null] }, pig: null }); q.bat.n = 2; q.bat.ss = 0; q.niveaux[1].rec = [null, 144, null, 144]; await ecrire(q);
  const avis = await p.textContent("#avis"), dit = (await p.evaluate(() => document.body.innerText)).replace(/[\u00a0\u202f]/g, " "); verifier("un plan en faute s’ouvre et le dit", /Plan reçu/.test(avis) && /réduisez/.test(dit), avis.slice(0, 200) + dit.slice(0, 500).replace(/\s+/g, " ")) }
await fin();
