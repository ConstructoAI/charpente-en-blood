// Des maisons tirées au hasard, chargées l'une après l'autre : ni erreur, ni nombre absurde, à l'écran, dans les fiches PDF, le plan de coupe, le DXF
// et l'Excel.
//   node essais/page/hasard.mjs [première graine] [combien]     une graine redonne toujours la même maison
import { ouvrir } from "./commun.mjs";
const de = +(process.argv[2] ?? 1), combien = +(process.argv[3] ?? 12);
const { p, fin } = await ouvrir({ port: 8396, w: 1280, h: 900 });
const erreurs = [];
p.on("pageerror", e => erreurs.push(String(e.stack || e).split("\n").slice(0, 3).join(" ¦ ")));

function tirage(graine) {
  let s = (graine * 2654435761) >>> 0 || 1;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 };
  return { r, n: (a, b) => a + Math.floor(r() * (b - a + 1)), un: L => L[Math.floor(r() * L.length)], oui: q => r() < q };
}
const pi = v => v * 12;
function forme(t) {
  const q = t.n(0, 6), L = pi(t.n(20, 56)), W = pi(t.n(18, 36)), e = () => t.oui(.3) ? t.un([3, 6, 7.5, 4.25]) : 0;
  const dir = (d, l) => ({ d, l0: l, v: l.slice() });
  if (q < 2) { const a = L + e(), b = W + e(); return dir([0, 1, 2, 3], [a, b, a, b]) }
  if (q === 2) { const c = pi(t.n(8, 16)), h = pi(t.n(8, 16)); return dir([0, 1, 2, 1, 2, 3], [L, W, c, h, L - c, W + h]) }
  if (q === 3) { const g = pi(t.n(12, 24)), a = pi(t.n(2, 8)), h = pi(t.n(14, 24)); const f = W + a - h; return f > 24 ? dir([0, 3, 0, 1, 2, 1, 2, 3], [L, a, g, h, g, f, L, W]) : dir([0, 1, 2, 3], [L, W, L, W]) }
  if (q === 4) { const a = pi(t.n(8, 14)), c = pi(t.n(8, 14)), b = pi(t.n(8, 16)), h = pi(t.n(6, 12)); return dir([0, 1, 2, 3, 2, 1, 2, 3], [a + b + c, W + h, c, h, b, h, a, W + h]) }
  if (q === 5) { const s1 = pi(t.n(14, 24)), l = pi(t.n(6, 14)), d = pi(t.n(6, 14)), h = pi(t.n(8, 14)); return dir([0, 1, 0, 1, 2, 3, 0, 3], [s1, h, d, W, l + s1 + d, W, l, h]) }
  // Un coin coupé à 45 degrés.
  const k = pi(t.n(4, 8)); return { a: [0, 45, 90, 180, 270], l0: [L - k, k * Math.SQRT2, W - k, L, W], v: [L - k, null, W - k, L, W] };
}
function plan(graine) {
  const t = tirage(graine), f = forme(t), n = f.l0.length, N = t.un([1, 1, 2, 2, 3]), ss = t.oui(.55) ? 1 : 0;
  const murs = k => {
    if (t.oui(.25)) return null;
    return Array.from({ length: t.n(1, 6) }, () => {
      const v = t.oui(.5), a = t.r() * .8 + .1, b = t.oui(.5) ? 0 : t.r() * .5, c = t.oui(.5) ? 1 : b + .2 + t.r() * (.8 - b), p = t.un([0, 0, 0, 1, 1, 2]), e = p === 1 || t.oui(.2) ? 5.5 : 3.5;
      const z = { f: v ? [a, b, a, c] : [b, a, c, a], g: v ? 90 : 0, c: [b === 0 ? 1 : 0, c === 1 ? 1 : 0], e, p, portes: [] };
      if (p === 2) { z.e = 4.5; z.pt = { m: t.n(0, 1), n: t.n(2, 4), h: t.un([9.5, 11.875, 14]), o: t.un([96, 120, 132]), c: t.n(0, 2) } }
      else if (t.oui(.5)) z.portes = [{ t: t.un(["battante", "double", "coulissante", "libre"]), n: 30, l: 32.5, a: t.n(6, 60), o: t.n(0, 3) }];
      if (t.oui(.12)) z.haut = { t: 1 };
      if (t.oui(.15)) z.iso = 1;
      return z;
    });
  };
  const baies = () => t.oui(.45) ? null : Array.from({ length: t.n(1, 8) }, () => { const m = t.n(0, n - 1), g = t.oui(.12); return { m, a: t.n(6, Math.max(8, Math.floor(f.l0[m] - 60))), l: g ? t.un([111, 195]) : t.un([24, 36, 48, 60, 72, 110]), bas: g ? 0 : t.un([0, 24, 36, 44]), ...(g ? { t: "garage" } : {}), ...(t.oui(.3) ? { p: 1 } : {}), ...(t.oui(.1) ? { haut: t.un([80, 90, 96]) } : {}) } });
  const rec = k => t.oui(k === 3 ? .35 : .4) ? Array.from({ length: n }, () => t.oui(.3) ? (t.oui(.4) ? { s: t.n(0, n - 1) } : t.un([12, 24, 48, 96, 144])) : null) : null;
  const un = t.oui(.14), haut = t.n(0, n - 1);
  const pig = un && f.d ? f.d.map(d => d === f.d[haut] ? 3 : d % 2 === f.d[haut] % 2 ? 0 : 1) : Array.from({ length: n }, () => t.oui(.35) ? 1 : 0);
  const q = {
    forme: f, pig,
    niveaux: [0, 1, 2, 3].map(k => ({ baies: baies(), cloisons: murs(k), esc: (k < N - 1 || k === 3 && ss) && t.oui(.6) ? { p: [.3 + t.r() * .4, .3 + t.r() * .4], x: null, y: null, sens: t.n(0, 3), forme: t.n(0, 2), gauche: t.n(0, 1), large: 36, giron: 10.25, n: 0, avant: 0, jour: 0, auto: 0 } : null, sens: t.un([null, 0, 1]), H: t.un([8, 8, 9, 10]), rec: k ? rec(k) : null, exi: t.oui(.15) ? Array.from({ length: n }, () => t.oui(.25) ? 1 : null) : null, pig: null, hauts: null, sansEsc: 0 })),
    bat: { n: N, ss, et: t.n(1, 2), beton: t.un([90, 96, 108]), ep: t.un([8, 10]), hors: t.un([8, 12, 24]), chauffe: t.oui(.85) ? 1 : 0 },
    sol: { t: t.n(0, 2), prof: t.un([9.5, 11.875, 14, 16]), ep: t.un([12, 16, 19.2, 24]), portee: t.un([14, 16, 18, 20, 24]), conduit: [24, 16, 20, 0][graine % 4] },
    E: t.un([12, 16, 24]), S: t.n(3, 12), Sb: t.oui(.2) ? t.n(3, 12) : null, perte: { bois: 10, panneaux: 10, enveloppe: 10 }, corniche: { egout: t.un([0, 12, 16, 24]), rive: t.un([0, 8, 16, 24]) },
    infos: { client: "", adresse: "", no: "" }, reponses: { trappes: null, canexel: null }, ville: t.un(["", "Saint-Jérôme", "Québec", "Montréal", "Alma"]), croupe: t.un([0, 0, -1, 48, 72]), finition: [0, 0, 0, 1, 0, 0]
  };
  // Une maison sur quatre a ses murs extérieurs en 2 × 4. Ce tirage vient en dernier : le reste de la maison ne change pas pour une même graine.
  if (t.oui(.25)) q.bat.murs = 3.5;
  // Des pièces nommées ou sans chauffage, tirées en dernier : les maisons des graines d’avant restent les mêmes.
  for (const N of q.niveaux) if (t.oui(.45)) N.pieces = Array.from({ length: t.n(1, 5) }, () => ({ p: [t.r(), t.r()], nom: t.un(["", "Chambre", "Chambre 2", "Cuisine", "Salle de bain", "Garage", "Atelier", "Salon & <b>bar</b>", "Rangement des outils d’hiver"]), froid: t.oui(.35) ? 1 : 0 }));
  // Une maison sur quatre a ses murs montés en usine, avec ou sans joints saisis ; tirés en dernier, eux aussi.
  if (t.oui(.25)) { Object.assign(q.bat, { usine: 1, long: t.un([240, 240, 192, 144]), haut: t.un([192, 108]) }); for (const N of q.niveaux) { if (t.oui(.4)) N.joints = Array.from({ length: n }, () => t.oui(.4) ? Array.from({ length: t.n(0, 4) }, () => t.n(6, 500)) : null); for (const c of N.cloisons || []) if (t.oui(.2)) c.j = [t.n(10, 200)] } }
  // Des terrasses et des balcons, tirés après tout le reste : sur n'importe quel mur, parfois hors de lui, dans un coin, ou l'un dans l'autre.
  for (const N of q.niveaux) if (t.oui(.3)) N.terrasses = Array.from({ length: t.n(1, 2) }, () => {
    const m = t.n(0, n - 1), T = { m, a: t.n(-4, Math.max(8, Math.floor(f.l0[m] / 12) - 8)) * 12, l: pi(t.n(4, 28)), p: pi(t.n(3, 18)) + t.un([0, 0, 3, 7.5]) }, choix = (c, q, L) => { if (t.oui(q)) T[c] = t.un(L) };
    choix("bas", .25, [0, 1.5, 7, 14, 30]); choix("esc", .4, [0, 1, 2, 3]); choix("le", .15, [30, 36, 60]); choix("pe", .2, [0, 24, 96]); choix("g", .25, [0, 36, 42]); choix("s", .25, [5.5, 7.25, 9.25, 11.25]); choix("e", .2, [12, 16, 24]); choix("o", .15, [60, 72, 120]); choix("ap", .35, [0, 1]); choix("au", .3, [0, 1]);
    return T;
  });
  // La charpente en retrait du béton, deux maisons sur trois, avec des cotes parfois lues à la face du béton ; tirée en dernier, elle aussi.
  if (t.oui(.67)) Object.assign(q.bat, { recul: t.un([1.125, 1.125, 1.125, .5, 2, 4]), cotes: t.oui(.35) ? 1 : 0 });
  // Une maison sur quatre a un garage attaché, sa dalle plus basse : un mur d'un bord à l'autre, et la pièce nommée. Tiré après tout ce qui précède.
  if (t.oui(.25)) {
    const N = q.niveaux[0], x = t.un([.3, .36, .64, .7]), y = t.oui(.25);
    N.cloisons = [...(N.cloisons || []), { f: y ? [0, x, 1, x] : [x, 0, x, 1], g: y ? 0 : 90, c: [1, 1], e: 5.5, p: t.n(0, 1), portes: t.oui(.7) ? [{ t: "battante", n: 34, l: 36.5, a: t.n(6, 60), o: t.n(0, 3) }] : [] }];
    const m = x < .5 ? x / 2 : (1 + x) / 2; N.pieces = [...(N.pieces || []), { p: y ? [.5, m] : [m, .5], nom: "Garage", froid: t.n(0, 1) }]; q.bat.dg = t.un([18, 20, 24, 7.5, 36]);
  }
  // Un plafond en pente, deux maisons sur cinq, que le toit le permette ou non ; tiré en dernier. Un rectangle y gagne souvent ses deux pignons :
  // sans eux, presque aucune maison n'en prendrait.
  if (t.oui(.4)) {
    const a = pi(t.n(0, 20)); q.plafond = { f: t.n(1, 3), ...(t.oui(.4) ? { p: t.n(1, 20) / 2 } : {}), ...(t.oui(.5) ? { de: a, a: a + pi(t.n(2, 30)) } : {}), ...(t.oui(.3) ? { cote: t.n(12, 96) } : {}), ...(t.oui(.3) ? { montee: t.n(3, 30) } : {}) };
    if (n === 4 && t.oui(.85)) { const d = t.n(0, 1); q.pig = [d, 1 - d, d, 1 - d] }
  }
  // Deux pentes ou une mansarde, deux maisons sur cinq, que le toit le permette ou non ; tirées en dernier, et un rectangle y gagne aussi ses pignons.
  if (t.oui(.4)) {
    q.pentes = t.oui(.5) ? { f: 1, p: t.n(3, 12) } : { f: 2, p: t.n(8, 24), b: t.n(24, 120) };
    if (n === 4 && !un && t.oui(.85)) { const d = t.n(0, 1); q.pig = [d, 1 - d, d, 1 - d] }
  }
  return q;
}
const SALE = /NaN|undefined|Infinity|\[object|\bnull\b/;
const attendre = async (id, motif) => {
  await p.evaluate(() => { window.__fichiers.length = 0 });
  if (!await p.isVisible(id)) return null;
  await p.click(id);
  for (let i = 0; i < 120; i++) { const f = await p.evaluate(() => window.__fichiers[0] || null); if (f) return { nom: f.filename, t: Buffer.from(f.b, "base64") }; await p.waitForTimeout(100) }
  return { nom: motif, t: null };
};
const textes = b => [...b.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m => Buffer.from(m[1], "hex").toString("latin1")).join("\n");
let faux = 0;
const bilan = { fautes: 0, pages: 0, decoupe: 0, coupes: 0, points: 0, terrasses: 0, garages: 0, plafonds: 0, plats: 0, penches: 0, droits: 0 };
for (let g = de; g < de + combien; g++) {
  const q = plan(g), dits = [];
  erreurs.length = 0;
  try {
    await p.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Hasard " + g, plan: q });
    await p.waitForFunction(() => !location.hash, null, { timeout: 15000 });
    await p.waitForTimeout(350);
    const nom = await p.textContent("#p-nom");
    if (!nom.includes("Hasard " + g)) dits.push("ERREUR plan refusé : " + (await p.textContent("#avis")).slice(0, 120));
    for (const o of ["plan", "formules", "article"]) { if (await p.isVisible(`#q-liste [data-x="${o}"]`)) { await p.click(`#q-liste [data-x="${o}"]`); await p.waitForTimeout(60); const t = await p.evaluate(() => document.body.innerText); if (SALE.test(t)) { const i = t.search(SALE); dits.push(`à l’écran (${o}) : ` + t.slice(Math.max(0, i - 90), i + 30).replace(/\s+/g, " ")) } } }
const faute = await p.evaluate(() => document.querySelector('#s-quantites').hidden && document.querySelector('#stat').textContent.trim());
    if (faute) { bilan.fautes++; if (process.env.FAUTES) console.log(`graine ${g} : ${faute}`); if (!/réduisez|ne ferme|croisent|touchent/.test(faute)) dits.push("ni quantités ni raison : " + faute); throw 0 }
    // Un plafond en pente est là, avec ses fermes, ou refusé avec sa raison.
    if (q.plafond) { const o = await p.evaluate(() => ({ t: document.querySelector("#n-plafond").textContent, faux: document.querySelector("#n-plafond").classList.contains("faux"), q: document.querySelector("#q-corps").textContent })), vu = /(Fermes?|dont \d+) (en ciseaux|cathédrales?|à plateau)/.test(o.q), haut = s => { const m = s.match(/(\u2212)?(\d+)\spi/); return m ? (m[1] ? -1 : 1) * m[2] : NaN }, [m_, b_] = o.t.split("; aux murs").map(s => haut(s.replace(/^.*au milieu/, ""))); bilan[o.faux ? "plats" : "plafonds"]++; if (o.faux ? vu || !/impossible ici, il reste plat\. ./.test(o.t) : !vu || !/^\d+ fermes? /.test(o.t) || !(b_ >= 6 && b_ <= 12 && m_ >= b_ && m_ <= 40)) dits.push("plafond : " + o.t.slice(0, 160)) }
    // Deux pentes ou une mansarde : bâties, et leurs fermes le disent ; refusées avec leur raison ; ou toutes pareilles, et c'est le toit ordinaire.
    if (q.pentes) { const o = await p.evaluate(() => { const e = document.querySelector("#n-pentes"); return { t: e.textContent, cache: e.hidden, faux: e.classList.contains("faux"), q: document.querySelector("#q-corps").textContent } }), vu = /pentes\s\d+\/12\set\s\d+\/12/.test(o.q), pareil = /c’est\sle\stoit\sordinaire/.test(o.t); bilan[o.faux || pareil ? "droits" : "penches"]++; if (o.cache || (o.faux ? vu || !/impossibles?\sici\s: (le\stoit\sgarde|ce\stoit\sest\splat)/.test(o.t) : pareil ? vu : !vu || !/^(Le\sfaîte\stombe|Chaque\sversant\sse\sbrise)\s/.test(o.t))) dits.push("pentes : " + o.t.slice(0, 200)) }
    // Chaque point de conformité dit son article, ou que les tableaux du Code s'arrêtent avant lui.
    const P = await p.$$eval("#code li", L => L.map(l => [l.querySelector("small")?.textContent || "", l.textContent])); bilan.points += P.length; for (const [a, t] of P) if (!/\d\.\d|tableau/.test(a)) dits.push("point sans article : " + t.slice(0, 120)); if (!P.length) dits.push("aucun point de conformité");
    if (q.bat.dg && await p.evaluate(() => /descendent jusqu/.test(document.querySelector("#n-dg")?.textContent))) bilan.garages++;
    const pdf = await attendre("#f-pdf", "pdf");
    if (!pdf?.t) dits.push("pas de PDF"); else {
      const brut = pdf.t.toString("latin1"), t = textes(pdf.t); bilan.pages += brut.split("/Type /Page /Parent").length - 1; if (t.includes(Buffer.from("Coupe du b\u00e2timent", "latin1").toString("latin1"))) bilan.coupes++; bilan.terrasses += (t.match(/^(Terrasse|Balcon) T\d$/gm) || []).length;
      if (SALE.test(t)) { const i = t.search(SALE); dits.push("PDF : " + t.slice(Math.max(0, i - 90), i + 30).replace(/\s+/g, " ")) }
      if (/NaN|undefined|Infinity/.test(brut)) { const i = brut.search(/NaN|undefined|Infinity/); dits.push("PDF, tracé : " + brut.slice(Math.max(0, i - 60), i + 20).replace(/\s+/g, " ")) }
    }
    // Le plan de coupe suit la commande sur toutes ces maisons : le bois, puis les panneaux.
    await p.evaluate(() => { document.querySelector("#c-etat").textContent = "" });
    const plan_ = await attendre("#c-decoupe", "plan de coupe"), mot = await p.textContent("#c-etat");
    if (!plan_?.t) dits.push("pas de plan de coupe : " + mot); else {
      const brut = plan_.t.toString("latin1"), t = textes(plan_.t); bilan.decoupe += brut.split("/Type /Page /Parent").length - 1;
      if (/ne suit pas/.test(mot)) dits.push("plan de coupe : " + mot);
      if (SALE.test(t)) { const i = t.search(SALE); dits.push("plan de coupe : " + t.slice(Math.max(0, i - 90), i + 30).replace(/\s+/g, " ")) }
      if (/NaN|undefined|Infinity/.test(brut)) { const i = brut.search(/NaN|undefined|Infinity/); dits.push("plan de coupe, tracé : " + brut.slice(Math.max(0, i - 60), i + 20).replace(/\s+/g, " ")) }
    }
    const dxf = await attendre("#c-dxf", "dxf");
    if (dxf && !dxf.t) dits.push("pas de DXF"); else if (dxf && SALE.test(dxf.t.toString("latin1"))) { const t = dxf.t.toString("latin1"), i = t.search(SALE); dits.push("DXF : " + t.slice(Math.max(0, i - 90), i + 20).replace(/\s+/g, " ")) }
    const xl = await attendre("#c-excel", "xlsx");
    if (xl && !xl.t) dits.push("pas d’Excel");
  } catch (e) { if (e) dits.push("arrêt : " + String(e).split("\n")[0]) }
  for (const e of new Set(erreurs)) dits.push("erreur : " + e);
  if (dits.length) { faux++; console.log(`ERREUR graine ${g} : ` + dits.join("\n    ")) }
}
console.log(`${combien} maisons, ${faux} à voir, ${bilan.fautes} qui ne ferment pas et le disent ; ${bilan.points} points de conformité, ${bilan.pages} pages de fiches et ${bilan.decoupe} de plans de coupe, ${bilan.coupes} coupes, ${bilan.terrasses} terrasses et balcons, ${bilan.garages} garages plus bas ; ${bilan.plafonds} plafonds en pente, ${bilan.plats} refusés ; ${bilan.penches} toits à deux pentes ou à mansarde, ${bilan.droits} restés ordinaires`);
await fin();
process.exit(faux ? 1 : 0);
