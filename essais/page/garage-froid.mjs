// Un garage attaché, chauffé puis non : isolant, pare-vapeur et gypse recomptés à la main ; les mêmes chiffres dans la page, l'Excel, le PDF et les formules ;
// et un plan d'avant, qui garde exactement ses quantités.
//   node essais/page/garage-froid.mjs
import { ouvrir } from "./commun.mjs";
await import("../../page/modeles.js"); const Maisons = globalThis.Maisons;
const verifier = (quoi, ok, d = "") => console.log(ok ? "juste " : "ERREUR", quoi, ok ? "" : "| " + d), { p, fin } = await ouvrir({ port: 8404, w: 1280, h: 900 }), pause = ms => p.waitForTimeout(ms);
const net = t => (t || "").replace(/[\u00a0\u202f]/g, " ").trim(), n = t => parseFloat(net(t).replace(/ /g, "").replace(",", ".")), pres = (a, b, e = .51) => Math.abs(a - b) <= e;
// Un avis se referme seul après quelques secondes : il a pu partir entre le regard et le toucher.
const ecrire = async q => { await p.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Essai", plan: q }); await p.waitForFunction(() => !location.hash); await pause(700); if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({ timeout: 3000 }).catch(() => {}) };
const liste = async x => { await p.click(`#q-liste [data-x="${x}"]`); await pause(150); return p.$$eval("#q-achat tr", L => { let g = ""; return L.flatMap(r => r.classList.contains("groupe") ? (g = r.textContent, []) : [{ g, nom: r.querySelector("th").firstChild?.textContent || "", note: r.querySelector("small")?.textContent || "", c: [...r.children].slice(1).map(c => c.textContent) }]) }).then(L => L.map(l => ({ g: net(l.g), nom: net(l.nom), note: net(l.note), c: l.c.map(net) }))) };
const pris = async id => { await p.evaluate(() => { window.__fichiers.length = 0 }); await p.click(id); await p.waitForFunction(() => window.__fichiers.length, null, { timeout: 60000 }); return Buffer.from(await p.evaluate(() => window.__fichiers[0].b), "base64") };
// Le classeur n'est pas compressé : ses feuilles se lisent telles quelles.
const classeur = b => { const t = b.toString("utf8"), clair = s => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'), S = [...t.matchAll(/<si>.*?<\/si>/gs)].map(m => net(clair(m[0]))), noms = [...t.matchAll(/<sheet [^>]*name="([^"]*)"/g)].map(m => m[1]), F = [...t.matchAll(/<sheetData>(.*?)<\/sheetData>/gs)].map(m => [...m[1].matchAll(/<row [^>]*>(.*?)<\/row>/gs)].map(r => [...r[1].matchAll(/<c ([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)].map(([, a, v]) => { const q = /<v>(.*?)<\/v>/.exec(v || ""); return q ? /t="s"/.test(a) ? S[+q[1]] : +q[1] : "" }))); return Object.fromEntries(noms.map((q, i) => [q, F[i]])) };
const textes = b => [...b.toString("latin1").matchAll(/<([0-9a-f]+)> Tj/g)].map(m => net(Buffer.from(m[1], "hex").toString("latin1")));
await p.waitForFunction(() => !document.querySelector('#q-liste [data-x="formules"]')?.hidden);

// ── 1. Maison de 32 × 26 pi, garage de 14 × 20 pi à sa droite, sur dalle. Un seul mur les sépare, de 5 1/2 po, avec une porte de 34 po. ──
const mur = (x0, y0, x1, y1, portes = [], o = {}) => ({ x0, y0, x1, y1, portes, ...o }), H = 97.125, fen = (l, bas = 36) => l * (84.875 - bas) / 144, porte = l => l * 84.875 / 144;
const maison = { cadre: [46, 26], d: [0, 1, 2, 1, 2, 3], cotes: [46, 20, 14, 6, 32, 26], v: [46, 20, 14, 6, 0, 0], bat: { n: 1, ss: 0 }, pig: [0, 1, 0, 0, 0, 1], niveaux: { 0: {
  baies: [{ m: 0, a: 48, l: 60, bas: 36 }, { m: 0, a: 180, l: 38.5, bas: 0 }, { m: 0, a: 414, l: 111, bas: 0, t: "garage" }, { m: 1, a: 100, l: 36, bas: 48 }, { m: 4, a: 60, l: 60, bas: 36 }, { m: 4, a: 240, l: 48, bas: 36 }, { m: 5, a: 100, l: 48, bas: 36 }],
  murs: [mur(32 - 2.75 / 12, 0, 32 - 2.75 / 12, 20, [["battante", 34, 8, 0]], { p: 1, e: 5.5 })] } } };
// La dalle dépasse la charpente de 1 1/8 po : sur 144 pi de pourtour et cinq coins sortants, moins le coin rentrant compté deux fois. Le garage emporte la bande de
// ses trois côtés, 14, 20 et 14 pi ; la maison garde la sienne sur 32, 26, 32 et 6 pi, et ses trois coins.
const de = 1.125 / 12, dalle = 46 * 26 - 14 * 6 + 144 * de + 4 * de * de, dalleM = 32 * 26 + 96 * de + 3 * de * de;
// La page partage cette bande selon la surface des pièces, et non selon leur pourtour : à un pied carré et demi près, c'est la même dalle.
const marge = nom => /sous la dalle$/.test(nom) ? 1.5 : .51;
// Au dedans : 541 × 229 po devant, 373 × 72 po derrière ; le garage, 162,5 × 229. Dehors, le garage a 14 + 20 + 14 pi de mur.
const trous = fen(60) * 2 + fen(48) * 2 + fen(36, 48) + porte(38.5) + porte(111), troisG = fen(36, 48) + porte(111), murs = 144 * H / 12, mursG = 48 * H / 12, plafond = (541 * 229 + 373 * 72) / 144, plafondG = 162.5 * 229 / 144, sep = (229 * H - 36.5 * 82.5) / 144, tour = 2 * (541 + 301) * H / 144, tourG = (162.5 + 229 + 168) * H / 144;
const CHAUD = { "Isolant et pare-vapeur sous la dalle": dalle, "Isolant des murs, 2 × 6": murs - trous, "Isolant du plafond": plafond, "Pare-vapeur, murs et plafond": murs + plafond, "Gypse des murs du contour": tour - trous, "Gypse des murs intérieurs": 2 * sep, "Gypse du plafond": plafond, "Fourrures 1 × 3 sous le gypse des plafonds": plafond * .75 };
const FROID = { "Isolant et pare-vapeur sous la dalle": dalleM, "Isolant des murs, 2 × 6": murs - mursG - trous + troisG, "Isolant du plafond": plafond - plafondG, "Pare-vapeur, murs et plafond": murs - mursG + plafond - plafondG, "Isolant des murs intérieurs isolés, 2 × 6": sep, "Pare-vapeur des murs intérieurs isolés": sep,
  "Gypse des murs du contour": tour - tourG - trous + troisG, "Gypse des murs intérieurs": sep, "Gypse du plafond": plafond - plafondG, "Fourrures 1 × 3 sous le gypse des plafonds": (plafond - plafondG) * .75, "Gypse du garage, murs et plafond": tourG - troisG + sep + plafondG, "Fourrures 1 × 3 sous le gypse du garage": plafondG * .75 };
const ENV = /^(Isolant|Pare-vapeur|Gypse|Fourrures 1 × 3 sous le gypse)/, accord = (quoi, L, V) => { const E = L.filter(l => ENV.test(l.nom)), faux = Object.entries(V).filter(([k, v]) => { const l = E.find(l => l.nom === k); return !l || !pres(l.v, v, marge(k)) }).map(([k, v]) => `${k} : ${E.find(l => l.nom === k)?.v} au lieu de ${v.toFixed(1)}`); verifier(quoi, !faux.length && E.length === Object.keys(V).length, faux.join(" ; ") + " | " + E.map(l => l.nom).join(", ")) };
const page = async x => (await liste(x)).map(l => ({ ...l, v: n(l.c[0]) }));
await ecrire(Maisons.plan(maison)); verifier("la rangée « Garage chauffé » paraît, à Oui", await p.isVisible("#l-garage") && await p.getAttribute('#b-garage [data-x="1"]', "aria-pressed") === "true");
accord("garage chauffé : chaque ligne de l’enveloppe, recomptée à la main", await page("plan"), CHAUD); const formulesC = await liste("formules"), totalC = await liste("plan");
// La note des quantités mène au réglage.
{ const b = p.locator("#q-achat .vers").first(); verifier("« garage compris » mène au réglage", await b.isVisible() && /garage compris/.test((await liste("plan")).find(l => /^Isolant des murs/.test(l.nom)).note)); // La rangée se voit, et rien ne la couvre : au téléphone, le dessin reste fixé en haut de l'écran.
  const vue = () => p.waitForFunction(() => { const r = document.querySelector("#b-garage").getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight && !!document.elementFromPoint(r.left + r.width / 4, r.top + r.height / 2)?.closest("#b-garage") }, null, { timeout: 4000 }).then(() => true, () => false);
  await b.click(); verifier("la rangée est à l’écran", await vue());
  for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) { await p.setViewportSize({ width: w, height: h }); await pause(250); await b.scrollIntoViewIfNeeded(); await b.click(); verifier(`et à ${w} × ${h}`, await vue()) } await p.setViewportSize({ width: 1280, height: 900 }); await pause(250) }
await p.click('#b-garage [data-x="0"]'); await pause(300);
accord("garage non chauffé, par partie", await page("plan"), FROID); accord("par article", await page("article"), FROID);
{ const X = classeur(await pris("#c-excel")), L = f => X[f].filter(r => typeof r[1] === "string").map(r => ({ nom: r[1], v: r.find(c => typeof c === "number") })); accord("Excel, commande", L(Object.keys(X)[0]), FROID); accord("Excel, par article", L("Par article"), FROID); verifier("Excel dit que le garage n’est pas chauffé", X["Par pièce"].some(r => r.includes("Garage") && r.at(-1) === "Non"), JSON.stringify(X["Par pièce"])) }
{ const t = textes(await pris("#f-pdf")), faux = Object.entries(FROID).filter(([k, v]) => { const i = t.findLastIndex(s => s === k); return i < 0 || !t.slice(i + 1, i + 6).some(s => /^[\d ]+ pi²?$/.test(s) && pres(n(s), v, marge(k))) }).map(([k]) => k + " : " + t.slice(t.lastIndexOf(k), t.lastIndexOf(k) + 6).join(" / ")); verifier("fiches PDF, commande", !faux.length, faux.join(" ; ")); verifier("le plan et la page « Par pièce » des fiches nomment le garage", t.filter(s => s === "Garage").length >= 2 && t.includes("sans chauffage"), t.filter(s => /arage/.test(s)).join(" | ").slice(0, 300)) }
// Par formules : les mêmes exclusions. La laine et le pare-vapeur des murs se comptent sans ôter les ouvertures, et chaque recette a sa propre perte.
{ const F = await liste("formules"), v = (L, re, g) => L.filter(l => re.test(l.nom) && (!g || g.test(l.g))).reduce((s, l) => s + n(l.c.at(-1)), 0), C = formulesC, dit = L => L.filter(l => /olant|apeur|ypse/.test(l.nom)).map(l => l.g + " : " + l.nom + " " + l.c.at(-1)).join(" | ");
  verifier("formules, laine des murs", v(C, /^Laine isolante/) === Math.ceil(murs - .01) && v(F, /^Laine isolante/) === Math.ceil(murs - mursG - .01), dit(F));
  verifier("formules, pare-vapeur des murs", v(C, /^Pare-vapeur.*\(mur\)/) === Math.ceil(144 * 1.1 - .01) && v(F, /^Pare-vapeur.*\(mur\)/) === Math.ceil(96 * 1.1 - .01), dit(F));
  verifier("formules, sous la dalle", v(C, /^Isolant Isolofoam/) === Math.ceil(dalle * 1.1 / 32 - .01) && v(F, /^Isolant Isolofoam/) === Math.ceil(dalleM * 1.1 / 32 - .01), dit(F));
  verifier("formules, isolant du plafond et du mur du garage", pres(v(F, /^Isolant du plafond/), FROID["Isolant du plafond"] * 1.1, 1.01) && pres(v(F, /^Isolant des murs intérieurs isolés/), sep * 1.1, 1.01), dit(F));
  verifier("formules, le gypse du garage a ses lignes, et le reste diminue", F.some(l => /^Gypse/.test(l.nom) && /Gypse du garage, murs/.test(l.g)) && F.some(l => /^Gypse/.test(l.nom) && /Gypse du garage, plafond/.test(l.g)) && v(F, /^Gypse/, /^(?!.*garage)/) < v(C, /^Gypse/) && v(F, /^Gypse/) >= v(C, /^Gypse/) && v(F, /^Gypse/) <= v(C, /^Gypse/) + 4, dit(F)) }
await liste("plan");

// ── 2. Le même réglage, par la carte de la pièce ; il se défait ; il disparaît avec le chauffage du bâtiment. ──
const presse = s => p.getAttribute(s, "aria-pressed"), toucher = async (x, y) => { const b = await p.locator("#plan .sol").boundingBox(); await p.mouse.click(b.x + x / 46 * b.width, b.y + (1 - y / 26) * b.height); await pause(250) };
await p.click('#outils [data-vue="cloisons"]'); await pause(200); await toucher(38, 5); verifier("la carte du garage dit « non chauffée »", await p.isVisible("#carte") && net(await p.textContent("#o-titre")) === "Garage" && await presse('#o-chauffee [data-x="0"]') === "true", await p.textContent("#o-titre"));
await p.click('#o-chauffee [data-x="1"]'); await pause(250); verifier("chauffée par la carte : la rangée suit, et les quantités aussi", await presse('#b-garage [data-x="1"]') === "true" && JSON.stringify(await liste("plan")) === JSON.stringify(totalC));
await p.click("#o-fini"); await p.keyboard.press("Control+z"); await pause(300); verifier("annuler rend le garage non chauffé", await presse('#b-garage [data-x="0"]') === "true"); accord("et ses quantités", await page("plan"), FROID);
await p.click('#b-chauffe [data-x="0"]'); await pause(300); { const L = await liste("plan"); verifier("bâtiment non chauffé : ni rangée, ni isolant, ni ligne du garage", !await p.isVisible("#l-garage") && !L.some(l => /Isolant|Pare-vapeur, murs|Gypse/.test(l.nom)), L.map(l => l.nom).join()) }
await p.click('#b-chauffe [data-x="1"]'); await pause(300); accord("rallumé, tout revient", await page("plan"), FROID);

// ── 3. « Selon le Code » : ce qui sépare le garage du logement, et sa porte qui ne donne pas sur une chambre. ──
const code = () => p.$$eval("#code-liste li", L => L.map(l => [l.className === "faux", l.textContent])).then(L => L.map(([f, t]) => (f ? "ROUGE " : "") + net(t)));
{ const C = await code(); verifier("étanche au garage, et RSI 4,31 pour le mur", C.some(t => /9\.10\.9\.18\./.test(t) && /9\.10\.13\.15\./.test(t)) && C.some(t => /4,31/.test(t) && /9\.36\.2\.6\./.test(t)) && !C.some(t => /^ROUGE.*arage/.test(t)), C.join("\n")) }
await toucher(16, 9); await p.click('#o-noms [data-n="Chambre"]'); await pause(250); await p.click("#o-fini"); { const C = await code(); verifier("la porte du garage dans une chambre est en rouge", C.some(t => /^ROUGE.*arage.*hambre.*9\.10\.13\.15\./.test(t)), C.filter(t => /arage/.test(t)).join("\n")) }
await p.click('#b-garage [data-x="1"]'); await pause(300); { const C = await code(); verifier("garage chauffé : RSI 3,5 et 5,2", C.some(t => /3,5\b/.test(t) && /9\.36\.2\.6\. 6\)/.test(t)) && !C.some(t => /arage/.test(t) && /4,31/.test(t)), C.filter(t => /arage/.test(t)).join("\n")) }

// ── 4. Un étage chauffé au-dessus d'un garage froid : 24 × 24 pi, le garage dans la moitié gauche, sur 141 1/4 po au dehors. ──
{ const q = Maisons.plan({ cadre: [24, 24], v: [24, 24, 0, 0], bat: { n: 2, ss: 0 }, pig: [0, 1, 0, 1], niveaux: { 0: { baies: [{ m: 0, a: 20, l: 105, bas: 0, t: "garage" }, { m: 0, a: 200, l: 38.5, bas: 0 }], murs: [mur(12, 0, 12, 24, [["battante", 34, 3, 0]], { p: 1, e: 5.5 })] }, 1: { baies: [{ m: 0, a: 60, l: 48, bas: 36 }] } } }); q.niveaux[0].sansEsc = 1; await ecrire(q);
  const A = await page("plan"), v = (L, nom) => L.find(l => l.nom === nom)?.v; await p.click('#b-garage [data-x="0"]'); await pause(300); const B = await page("plan"), C = await code(), bord = 141.25, dedans = 135.75 * 277 / 144;
  verifier("le plancher au-dessus du garage s’isole", pres(v(B, "Isolant du plancher contre une pièce non chauffée"), bord * 288 / 144) && !v(A, "Isolant du plancher contre une pièce non chauffée"), v(B, "Isolant du plancher contre une pièce non chauffée") + " au lieu de " + bord * 2);
  verifier("sa rive sort du compte", pres(v(A, "Isolant des rives de plancher") - v(B, "Isolant des rives de plancher"), (288 + 2 * bord) / 12 * (v(A, "Isolant des rives de plancher") / 96), 1.3), v(A, "Isolant des rives de plancher") + " et " + v(B, "Isolant des rives de plancher"));
  verifier("le plafond sous le toit ne change pas, le gypse du garage a le sien", v(A, "Isolant du plafond") === v(B, "Isolant du plafond") && pres(v(A, "Gypse des plafonds") - v(B, "Gypse des plafonds"), dedans, 1.01), v(A, "Gypse des plafonds") + " et " + v(B, "Gypse des plafonds"));
  verifier("le Code demande RSI 5,20 pour ce plancher", C.some(t => /5,20/.test(t) && /arage/.test(t)), C.filter(t => /arage/.test(t)).join("\n")) }

// ── 5. Les plans d'avant : ce que la page donnait pour trois modèles, avant que les pièces aient un nom, et la charpente un retrait sur le béton. ──
const AVANT = {
  0: { "Isolant et pare-vapeur sous la dalle": "1 031", "Isolant des murs, 2 × 6": "906", "Isolant des rives de plancher": "135", "Isolant des murs de béton": "952", "Isolant du plafond": "1 059", "Pare-vapeur, murs et plafond": "2 159", "Gypse des murs du contour": "1 845", "Gypse des murs intérieurs": "1 605", "Gypse des plafonds": "2 058", "Fourrures 1 × 3 sous le gypse des plafonds": "1 544" },
  2: { "Isolant et pare-vapeur sous la dalle": "756 + 336", "Isolant des murs, 2 × 6": "1 790", "Isolant des rives de plancher": "230", "Isolant des murs de béton": "818", "Isolant du plafond": "1 091", "Pare-vapeur, murs et plafond": "3 260", "Isolant des murs intérieurs isolés, 2 × 6": "134", "Pare-vapeur des murs intérieurs isolés": "134", "Gypse des murs du contour": "2 563", "Gypse des murs intérieurs": "2 627", "Gypse des plafonds": "2 574", "Fourrures 1 × 3 sous le gypse des plafonds": "1 930" },
  4: { "Isolant et pare-vapeur sous la dalle": "672", "Isolant des murs, 2 × 6": "961", "Isolant du plafond": "644", "Pare-vapeur, murs et plafond": "1 798", "Gypse des murs du contour": "931", "Gypse des murs intérieurs": "851", "Gypse du plafond": "625", "Fourrures 1 × 3 sous le gypse des plafonds": "469" } };
const enveloppe = L => { const o = {}; for (const l of L) if (ENV.test(l.nom)) o[l.nom] = (o[l.nom] ? o[l.nom] + " + " : "") + l.c[0].replace(/ pi²?$/, ""); return JSON.stringify(o) };
for (const m of [0, 2, 4]) {
  const q = Maisons.plan(Maisons.LISTE[m]); delete q.bat.recul; await ecrire(q); const A = await liste("plan"); verifier(`${Maisons.LISTE[m].nom} : les quantités d’avant`, enveloppe(A) === JSON.stringify(AVANT[m]), enveloppe(A));
  // Des noms seuls n'y changent rien.
  for (const N of q.niveaux) delete N.pieces; await ecrire(q); verifier("et les mêmes sans les noms", JSON.stringify(await liste("plan")) === JSON.stringify(A));
}
await fin();
