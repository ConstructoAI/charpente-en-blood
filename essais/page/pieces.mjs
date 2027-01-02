// Les pièces d'un niveau : superficies recomptées autrement, mesures refaites en marchant le long des murs, noms qui suivent ; puis, dans la page, la carte
// d'une pièce, ses mesures, un mur déplacé, un contour étiré, une annulation, un rechargement, un lien.
//   node essais/page/pieces.mjs [partie] [première graine] [combien]     1 cas connus, 2 trame, 3 noms, 4 mesures, 5 froid, 6 page
await import("../../page/dessin.js"); await import("../../page/hauteurs.js"); await import("../../page/pieces.js"); await import("../../page/modeles.js");
const D = globalThis.Dessin, P = globalThis.Pieces, H = globalThis.Hauteurs, M_ = globalThis.Maisons;
const seule = +process.argv[2] || 0, de = +process.argv[3] || 1, combien = +process.argv[4] || 0, partie = n => !seule || seule === n;
let rates = 0;
const verifier = (quoi, ok, d = "") => { if (!ok) rates++; console.log(ok ? "juste " : "ERREUR", quoi, ok ? "" : "| " + d) }, pres = (a, b, e = .01) => Math.abs(a - b) <= e;

// ── 1. Des cas qu'on recompte à la main : 40 × 26 pi, murs de 5 1/2 po, donc 469 × 301 po au dedans. ──
if (partie(1)) {
  const r = { pts: [[0, 0], [480, 0], [480, 312], [0, 312]], direct: true }, piece = (L, q = r) => { const Z = D.poserCloisons(q, L, 5.5); return { ...P.trouver(q, Z, 5.5), Z } }, aires = T => T.pieces.map(p => p.aire).sort((a, b) => a - b);
  const mur = (f, c = [1, 1], o) => ({ f, g: f[0] === f[2] ? 90 : f[1] === f[3] ? 0 : undefined, c, e: 3.5, p: 0, ...o });
  { const T = piece([]), p = T.pieces[0]; verifier("sans mur intérieur, une seule pièce", T.pieces.length === 1 && pres(p.aire, 469 * 301) && p.faces.length === 4 && pres(p.faces.reduce((s, f) => s + f.a - f.de, 0), 2 * (469 + 301)) && pres(P.rectangle(p).w, 469) && pres(P.rectangle(p).h, 301), aires(T)) }
  { const T = piece([mur([.5, 0, .5, 1])]); verifier("un mur d’un bout à l’autre en fait deux", aires(T).length === 2 && aires(T).every(a => pres(a, 232.75 * 301)), aires(T)) }
  { const T = piece([mur([.5, 0, .5, .5], [1, 0])]); verifier("un mur qui s’arrête en plein espace n’en fait pas deux", aires(T).length === 1 && pres(T.pieces[0].aire, 469 * 301 - 3.5 * 150.5, .5), aires(T)) }
  for (const [jeu, n] of [[.035, 2], [.5, 2], [1.5, 2], [30, 1]]) { const T = piece([mur([.5, 0, .5, (306.5 - jeu) / 312], [1, 0])]), tours = T.pieces.map(p => p.faces.reduce((s, f) => s + f.a - f.de, 0)); verifier(`un jeu de ${jeu} po ${n > 1 ? "ne laisse pas fuir une pièce dans l’autre, et chacune garde ses murs" : "est un passage"}`, T.pieces.length === n && pres(aires(T).reduce((s, a) => s + a, 0), 469 * 301 - 3.5 * (301 - jeu)) && (n < 2 || tours.every(l => pres(l, 2 * (232.75 + 301), 9))), aires(T) + " | " + tours) }
  { const T = piece([mur([0, .5, 1, .5], [1, 1], { p: 2, e: 4.5, pt: { m: 1, n: 3, h: 9.5, o: 120, c: 2 } })]); verifier("une poutre sur colonnes ne sépare rien", T.pieces.length === 1 && pres(T.pieces[0].aire, 469 * 301), aires(T)) }
  // Un mur à 45 degrés par le centre : deux trapèzes ; chacun de ses bouts d'équerre laisse, d'un côté, un triangle de 3 1/2 po.
  { const T = piece([{ f: [.5 - 100 / 480, .5 - 100 / 312, .5 + 100 / 480, .5 + 100 / 312], g: 45, c: [1, 1], e: 3.5, p: 0 }]), a = (234.5 - 1.75 * Math.SQRT2) * 301 + 3.5 ** 2 / 2; verifier("un mur à 45 degrés", aires(T).length === 2 && aires(T).every(v => pres(v, a, .1)) && pres(T.pieces.reduce((s, p) => s + p.aire, 0) + P.aireDe(T.murs), 469 * 301), aires(T) + " au lieu de " + a) }
  // Un coin coupé, sans mur : la diagonale recule de 5 1/2 po comme les autres murs.
  { const q = { pts: [[0, 0], [380, 0], [480, 100], [480, 312], [0, 312]], direct: true }, T = piece([], q), c = 100 - 11 + 5.5 * Math.SQRT2; verifier("un coin coupé à 45 degrés", pres(T.pieces[0].aire, 469 * 301 - c * c / 2, .01), T.pieces[0].aire + " au lieu de " + (469 * 301 - c * c / 2)) }
  { const coin = (x, y) => piece([mur([0, y / 312, x / 480, y / 312], [1, 0]), mur([x / 480, 0, x / 480, y / 312], [1, 0])]).pieces.map(p => [Math.round(p.aire / 144), P.gaine(p)]).sort((a, b) => a[0] - b[0]); verifier("une gaine n’est pas une pièce à nommer", JSON.stringify([coin(48, 62), coin(24, 28), coin(24, 200)].map(c => [c.length, c[0][1], c[1][1]])) === "[[2,false,false],[2,true,false],[2,true,false]]", JSON.stringify([coin(48, 62), coin(24, 28), coin(24, 200)])) }
  // Le nom d'une pièce en L s'écrit dans l'un de ses bras, jamais dans le creux.
  { const T = piece([mur([.4, .4, 1, .4], [0, 1]), mur([.4, .4, .4, 1], [0, 1])]), L = T.pieces.reduce((a, b) => a.aire > b.aire ? a : b), q = P.ecrire(L, v => v, v => -v, [[60, 20]]), c = P.rectangle(L); verifier("le nom d’un L est bien dedans", q && P.dans(L, [q.x, -q.y]) && P.loin(L, [q.x, -q.y]) >= 10 && !c.plein && P.dans(L, c.c), JSON.stringify(q)) }
}

// ── Des plans tirés au hasard : neuf formes, murs droits ou en biais, bouts libres, côtés existants, murs de 5 1/2 ou de 8 po. ──
const alea = g => { let s = g * 2654435761 >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const FORMES = [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 0], [1, 0], [1, .45], [.55, .45], [.55, 1], [0, 1]], [[0, 0], [1, 0], [1, 1], [.68, 1], [.68, .5], [.34, .5], [.34, 1], [0, 1]], [[.2, 0], [.8, 0], [.8, .3], [1, .3], [1, 1], [0, 1], [0, .3], [.2, .3]], [[0, 0], [.7, 0], [1, .3], [1, 1], [0, 1]],
  [[0, 0], [.3, 0], [.4, -.12], [.6, -.12], [.7, 0], [1, 0], [1, 1], [0, 1]], [[0, 0], [1, .15], [.85, 1], [.1, .9]], [[0, 0], [1, 0], [.8, 1], [0, 1]], [[.25, 0], [.75, 0], [1, .3], [1, .7], [.75, 1], [.25, 1], [0, .7], [0, .3]]];
function maison(g) {
  const r = alea(g), F = FORMES[Math.floor(r() * FORMES.length)], w = 220 + r() * 480, h = 200 + r() * 360, x0 = Math.min(...F.map(p => p[0])), y0 = Math.min(...F.map(p => p[1]));
  let pts = F.map(p => [(p[0] - x0) * w, (p[1] - y0) * h]); if (r() < .5) pts = pts.map(p => p.map(v => Math.round(v * 16) / 16)); const direct = r() < .5; if (!direct) pts = [pts[0], ...pts.slice(1).reverse()];
  const nus = r() < .2 ? pts.map(() => r() < .25 ? 1 : 0) : null, o = { pts, direct, ...(nus ? { nus } : {}) }, m = D.cadreDe(o), L = [], n = Math.floor(r() ** 1.3 * 16);
  for (let i = 0; i < n; i++) {
    const x = r(), y = r(), l = .1 + r() * .9, q = r(), g = q < .4 ? 0 : q < .8 ? 90 : Math.round(r() * 1800) / 10, a = g * Math.PI / 180, d = l * Math.min(...m) / 2, c = [r() < .8 ? 1 : 0, r() < .8 ? 1 : 0], s = r(), u = g === 0 ? [1, 0] : g === 90 ? [0, 1] : [Math.cos(a), Math.sin(a)];
    L.push({ f: [x - u[0] * d / m[0], y - u[1] * d / m[1], x + u[0] * d / m[0], y + u[1] * d / m[1]], g, c, e: r() < .7 ? 3.5 : 5.5, p: s < .25 ? 1 : s < .33 ? 2 : 0, ...(r() < .2 ? { d: Math.round(r() * 120), s: r() < .5 ? 1 : -1 } : {}) });
  }
  const ep = r() < .8 ? 5.5 : 8; return { r: o, L, ep, Z: D.poserCloisons(o, L, ep) };
}
const lacet = Q => Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2, pleins = Z => Z.filter(z => z.ok && !z.poutre);

// ── 2. Sur une trame de deux pouces : chaque point libre tombe dans une seule pièce, et le compte des points redonne l'aire. Un écart se confirme au demi-pouce. ──
// Les cases libres, réunies de proche en proche.
function remplir(libre, nx) { const c = new Int32Array(libre.length).fill(-1), pile = []; let n = 0; for (let d = 0; d < c.length; d++) { if (!libre[d] || c[d] >= 0) continue; pile.push(d); c[d] = n; while (pile.length) { const i = pile.pop(), x = i % nx; for (const j of [x ? i - 1 : -1, x < nx - 1 ? i + 1 : -1, i - nx, i + nx]) if (j >= 0 && j < c.length && libre[j] && c[j] < 0) { c[j] = n; pile.push(j) } } n++ } return c }
function juger({ r, Z, ep }, pas) {
  const In = D.decaler(D.antihoraire(r), D.epais(r, ep)), T = P.trouver(r, Z, ep), e = [], W = pleins(Z), A = lacet(In), somme = T.pieces.reduce((s, p) => s + p.aire, 0) + P.aireDe(T.murs) + T.perdu;
  if (Math.abs(somme - A) > 1e-3) e.push(`pièces et murs : ${somme.toFixed(3)} au lieu de ${A.toFixed(3)}`);
  const xs = In.map(p => p[0]), ys = In.map(p => p[1]), x0 = Math.min(...xs) + .137, y0 = Math.min(...ys) + .211, nx = Math.ceil((Math.max(...xs) - x0) / pas), ny = Math.ceil((Math.max(...ys) - y0) / pas), brut = new Uint8Array(nx * ny), net = new Uint8Array(nx * ny);
  const B = In.map((a, i) => { const b = In[(i + 1) % In.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l } }), loin = ({ a, u, l }, x, y) => { const s = (x - a[0]) * u[0] + (y - a[1]) * u[1], t = (y - a[1]) * u[0] - (x - a[0]) * u[1]; return Math.hypot(s < 0 ? -s : s > l ? s - l : 0, t) };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * pas, y = y0 + j * pas; if (!D.dansPoly(In, [x, y])) continue; let m = 1e9;
    for (const z of W) { const a = x - z.x0, b = y - z.y0, s = a * z.u[0] + b * z.u[1], t = Math.abs(b * z.u[0] - a * z.u[1]) - z.e / 2, k = Math.max(-s, s - z.L); m = Math.min(m, Math.max(k, t) < 0 ? -1 : Math.hypot(Math.max(k, 0), Math.max(t, 0))) }
    if (m <= 0) continue; brut[j * nx + i] = 1; if (m > 1.6 && B.every(b => loin(b, x, y) > 1.6)) net[j * nx + i] = 1;
  }
  const quelle = new Int32Array(nx * ny).fill(-1), n = T.pieces.map(() => 0); let hors = 0, double = 0;
  T.pieces.forEach((p, k) => { for (const t of p.t) for (let j = Math.max(0, Math.ceil((t.y0 - y0) / pas)); j <= Math.min(ny - 1, Math.floor((t.y1 - y0) / pas)); j++) { const f = (y0 + j * pas - t.y0) / (t.y1 - t.y0), a = t.a0 + (t.a1 - t.a0) * f, b = t.b0 + (t.b1 - t.b0) * f; for (let i = Math.max(0, Math.ceil((a - x0) / pas)); i <= Math.min(nx - 1, Math.floor((b - x0) / pas)); i++) { const q = j * nx + i; if (quelle[q] >= 0 && quelle[q] !== k) double++; quelle[q] = k; n[k]++; if (!brut[q]) hors++ } } });
  if (hors) e.push(hors + " points dans un mur"); if (double) e.push(double + " points dans deux pièces");
  T.pieces.forEach((p, k) => { const a = n[k] * pas * pas, tol = p.faces.reduce((s, f) => s + f.a - f.de, 0) * pas * .5 + 4 * pas * pas; if (Math.abs(a - p.aire) > tol) e.push(`pièce ${k} : ${p.aire.toFixed(1)} po², trame ${a.toFixed(1)}`) });
  // Mêmes pièces que la trame, quand aucun passage étroit ne brouille la réponse, et sauf un recoin fermé de moins d'un pied carré ; et alors, le tour des faces redonne l'aire au millième.
  const G = remplir(net, nx), K = remplir(brut, nx), vG = new Map(), vK = new Map(); let clair = true; const cases = new Map(); for (const k of K) cases.set(k, (cases.get(k) || 0) + 1);
  for (let q = 0; q < net.length; q++) if (net[q]) { if ((vG.get(G[q]) ?? K[q]) !== K[q] || (vK.get(K[q]) ?? G[q]) !== G[q]) clair = false; vG.set(G[q], K[q]); vK.set(K[q], G[q]) }
  if (clair) {
    const a = new Map(), b = new Map(); for (let q = 0; q < net.length; q++) if (net[q] && cases.get(K[q]) * pas * pas > 100) { const g = G[q], k = quelle[q]; if (k < 0) { e.push("un point libre sans pièce"); break } if ((a.get(g) ?? k) !== k) { e.push("une pièce coupée en deux"); break } if ((b.get(k) ?? g) !== g) { e.push("deux pièces réunies"); break } a.set(g, k); b.set(k, g) }
    if (T.perdu < .5) T.pieces.forEach((p, k) => { let vx = 0, vy = 0, a = 0; for (const f of p.faces) { let [x, y, X, Y] = f.s; const l = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / l, ny = (X - x) / l; let g = false, d = false; for (const o of [.01, .002, 4e-4, 8e-5, 2e-5]) { g = P.dans(p, [(x + X) / 2 + nx * o, (y + Y) / 2 + ny * o]); d = P.dans(p, [(x + X) / 2 - nx * o, (y + Y) / 2 - ny * o]); if (g !== d) break } if (!g && d) [x, y, X, Y] = [X, Y, x, y]; vx += X - x; vy += Y - y; a += (x * Y - X * y) / 2 } const o = Math.hypot(vx, vy); if (o > .05) e.push(`pièce ${k} : son tour ne ferme pas (${o.toFixed(3)})`); else if (o < 1e-6 && Math.abs(a - p.aire) > 1e-3) e.push(`pièce ${k} : ${a.toFixed(2)} par ses faces, ${p.aire.toFixed(2)}`) });
  }
  // Le rectangle tient dans sa pièce.
  T.pieces.forEach((p, k) => { const q = P.rectangle(p), v = [-q.u[1], q.u[0]], f = [-.499, 0, .499]; if (q.aire > p.aire + 1e-6 || !f.every(a => f.every(b => P.dans(p, [q.c[0] + q.u[0] * q.w * a + v[0] * q.h * b, q.c[1] + q.u[1] * q.w * a + v[1] * q.h * b])))) e.push(`pièce ${k} : rectangle qui dépasse`) });
  return { e, T, clair };
}
if (partie(2)) {
  let f = 0, clairs = 0, pieces = 0; const n = combien || 200;
  for (let g = de; g < de + n; g++) { const M = maison(g); let q = juger(M, 2); if (q.e.length) q = juger(M, .5); clairs += q.clair; pieces += q.T.pieces.length; if (q.e.length) { f++; console.log("graine", g, q.e.slice(0, 3).join(" ; ")) } }
  verifier(`${n} plans au hasard, ${pieces} pièces, ${clairs} plans sans passage étroit`, !f && clairs > n / 2, f + " en faute");
}

// ── 3. Les noms suivent : un mur déplacé, retiré ou ajouté, un contour étiré ; défaire rend les noms d'avant. ──
if (partie(3)) {
  let f = 0, suivis = 0, revenus = 0, perdus = 0; const n = combien || 250, dire = (g, t) => { f++; console.log("graine", g, t) };
  for (let g = de; g < de + n; g++) {
    const r = alea(g + 5000), M = maison(g); if (!M.L.length) continue; const m0 = D.cadreDe(M.r), T = P.trouver(M.r, M.Z, M.ep);
    let L = T.pieces.filter(p => !P.gaine(p)).map((p, i) => ({ p: P.rectangle(p).c.map((v, k) => v / m0[k]), nom: "P" + i, froid: 0 })); if (r() < .5) L = L.filter(() => r() < .7); if (!L.length) continue;
    const noms = P.nommer(L, T.pieces, m0), A = P.retenir(T.pieces, noms, m0), avant = JSON.stringify(L); if (L.some((_, i) => noms.filter(v => v === i).length !== 1)) dire(g, "nom mal posé");
    const q = r(), L2 = JSON.parse(JSON.stringify(M.L)); let R2 = M.r, retire = false;
    if (q < .4) { const c = L2[Math.floor(r() * L2.length)], d = (r() - .5) * .4; for (const k of [0, 1, 2, 3]) if (c.g === 0 ? k % 2 : c.g === 90 ? !(k % 2) : 1) c.f[k] += d; delete c.d }
    else if (q < .6) { retire = true; L2.splice(Math.floor(r() * L2.length), 1) }
    else if (q < .8) { const x = r(), y = r(), h = r() < .5; L2.push({ f: h ? [x - .3, y, x + .3, y] : [x, y - .3, x, y + .3], g: h ? 0 : 90, c: [1, 1], e: 3.5, p: 0 }) }
    else { const s = [.75 + r() * .6, .75 + r() * .6]; R2 = { ...M.r, pts: M.r.pts.map(p => p.map((v, k) => v * s[k])) } }
    const m1 = D.cadreDe(R2), T2 = P.trouver(R2, D.poserCloisons(R2, L2, M.ep), M.ep), l = P.suivre(L, A, T2.pieces, m1), apres = P.nommer(l, T2.pieces, m1), portes = apres.filter(i => i >= 0);
    if (JSON.stringify(L) !== avant) dire(g, "la liste de départ a changé"); if (l.length > L.length || new Set(portes).size !== portes.length) dire(g, "un nom de trop");
    // Deux pièces qui se ressemblent plus que toute autre gardent leur nom.
    const V = A.map(a => a.t.map(o => ({ y0: o.y0 * m1[1], y1: o.y1 * m1[1], a0: o.a0 * m1[0], a1: o.a1 * m1[0], b0: o.b0 * m1[0], b1: o.b1 * m1[0] }))), I = V.map(v => T2.pieces.map(p => { const c = P.commun(v, p.t); return c / (P.aireDe(v) + p.aire - c) }));
    A.forEach((a, i) => { if (a.e < 0) return; const j = I[i].indexOf(Math.max(...I[i])); if (j < 0 || I[i][j] < .5 || P.gaine(T2.pieces[j]) || I.some((o, k) => k !== i && o[j] >= I[i][j] - .3) || I[i].some((v, k) => k !== j && v >= I[i][j] - .3)) return; suivis++; if (l[apres[j]]?.nom !== L[a.e].nom) dire(g, `${L[a.e].nom} perdu`) });
    if (P.nommer(JSON.parse(avant), T.pieces, m0).join() !== noms.join()) dire(g, "défaire ne rend pas les noms");
    if (retire) { const l3 = P.suivre(l, P.retenir(T2.pieces, apres, m1), T.pieces, m0), f3 = P.nommer(l3, T.pieces, m0); T.pieces.forEach((p, i) => { if (noms[i] >= 0) l3[f3[i]]?.nom === L[noms[i]].nom ? revenus++ : perdus++ }) }
  }
  verifier(`${n} plans : ${suivis} noms suivis, ${revenus} revenus avec leur mur, ${perdus} non`, !f && suivis > n / 2 && revenus > 20 * perdus, f + " en faute");
  verifier("une deuxième chambre devient « Chambre 2 »", P.libre("Chambre", ["Salon", "Chambre"]) === "Chambre 2" && P.libre("Chambre", ["Chambre", "Chambre 2"]) === "Chambre 3" && P.libre("Salon", ["Chambre"]) === "Salon");
}

// Ce niveau tel que la page le donne : des hauteurs propres, des portes et des fenêtres.
function niveau(M, r) {
  const C = D.antihoraire(M.r), c = D.contour(M.r), nb = C.length, long = i => Math.hypot(C[(i + 1) % nb][0] - C[i][0], C[(i + 1) % nb][1] - C[i][1]), N = { r: M.r, c, Z: M.Z, existants: M.r.nus || [], long, profils: [], baies: [], portes: [] };
  M.Z.forEach((z, j) => { z.i = nb + j; z.src = { iso: 0 }; if (!z.ok || z.poutre) return; if (r() < .2) N.profils[z.i] = { g: 97, d: 140, s: 0, c: 0 }; if (r() < .7 && z.L > 60) { const l = 24 + r() * 12; N.portes.push({ c: j, a: 3 + r() * (z.L - l - 6), l, bas: 0, tete: 82 }) } });
  C.forEach((_, i) => { if (N.existants[c.noms[i]]) return; if (r() < .3) N.profils[i] = { g: 97, d: 97, s: long(i) * .4, c: 150 }; for (let x = 6 + r() * 60; x + 66 < long(i); x += 90 + r() * 90) { const bas = r() < .7 ? 36 : 0; N.baies.push({ i, a: x, l: 24 + r() * 36, bas, tete: 84.875 }) } });
  return N;
}
const droits = W => W.every(z => Math.abs(z.u[0] * z.u[1]) < 1e-9);

// ── 4. Murs et plinthes de chaque pièce, refaits en marchant le long des murs, demi-pouce par demi-pouce. ──
// Deux murs l'un sur l'autre ou noyés dans le contour : ce qui se voit dépend alors du chantier. On les laisse de côté, et les murs en biais aussi.
if (partie(4)) {
  const PAS = .5, n = combien || 200; let f = 0, juges = 0, vues = 0;
  for (let g = de; g < de + n; g++) {
    const M = maison(g), r = alea(g + 9000), C = D.antihoraire(M.r), W = pleins(M.Z), T = P.trouver(M.r, M.Z, M.ep), In = T.In;
    const boite = z => [Math.min(...z.coins.map(q => q[0])), Math.min(...z.coins.map(q => q[1])), Math.max(...z.coins.map(q => q[0])), Math.max(...z.coins.map(q => q[1]))], K = W.map(boite);
    if (!W.length || !droits(W) || W.some(z => !D.dansPoly(In, z.P) || z.touche.some(t => t && Math.abs((t.q[0] - t.p[0]) * z.u[0] + (t.q[1] - t.p[1]) * z.u[1]) > 1e-4 * Math.hypot(t.q[0] - t.p[0], t.q[1] - t.p[1]))) || K.some((a, i) => K.some((b, j) => j < i && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > .01 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > .01))) continue;
    juges++; const nb = C.length, N = niveau(M, r), c = N.c, long = N.long, h = 97.125;
    const haut = (i, L, s) => N.profils[i] ? H.en(N.profils[i], L, Math.max(0, Math.min(L, s))) : h, par = new Map(T.pieces.map(p => [p, { s: 0, l: 0, b: 0 }]));
    const marcher = (o, u, L, t, dec, i, l, trou) => { for (let s = PAS / 2; s < L; s += PAS) { const q = [o[0] + u[0] * s - u[1] * t, o[1] + u[1] * s + u[0] * t], p = T.pieces.find(p => P.dans(p, q)); if (!p) continue; const b = trou(s + dec), v = par.get(p); v.s += PAS * (haut(i, l, s + dec) - (b ? b.tete - b.bas : 0)); v.l += b && !b.bas ? 0 : PAS } };
    C.forEach((a, i) => { if (N.existants[c.noms[i]]) return; const l = long(i), b = C[(i + 1) % nb], u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], A = In[i], B = In[(i + 1) % nb]; marcher(A, u, Math.hypot(B[0] - A[0], B[1] - A[1]), .004, (A[0] - a[0]) * u[0] + (A[1] - a[1]) * u[1], i, l, s => N.baies.find(b => b.i === i && s > b.a && s < b.a + b.l)) });
    M.Z.forEach((z, j) => { if (z.ok && !z.poutre) for (const t of [z.e / 2 + .004, -z.e / 2 - .004]) marcher([z.x0, z.y0], z.u, z.L, t, 0, z.i, z.L, s => N.portes.find(b => b.c === j && s > b.a && s < b.a + b.l)) });
    T.pieces.forEach((p, k) => {
      // Le bout d'un mur libre se compte à part, à la hauteur de son mur.
      const o = par.get(p); for (const q of p.faces) if (q.z >= 0 && q.i % 2) { const z = M.Z[q.z]; o.s += (q.a - q.de) * haut(z.i, z.L, q.i === 1 ? z.L : 0); o.l += q.a - q.de }
      vues++; const m = P.mesurer(p, N, h), tol = (p.faces.length + 4) * PAS * 2; if (Math.abs(m.murs * 144 - o.s) > tol * 100 || Math.abs(m.plinthes * 12 - o.l) > tol || Math.abs(m.plancher * 144 - p.aire) > .01) { f++; console.log("graine", g, "pièce", k, m.murs.toFixed(1), (o.s / 144).toFixed(1), m.plinthes.toFixed(1), (o.l / 12).toFixed(1)) }
    });
  }
  verifier(`murs et plinthes de ${vues} pièces, sur ${juges} plans`, !f && juges > n / 6, f + " en faute");
  // Une trémie ôte du plancher et du plafond ce qu'elle couvre de la pièce, et rien de plus.
  const r = { pts: [[0, 0], [480, 0], [480, 312], [0, 312]], direct: true }, T = P.trouver(r, [], 5.5), N = { r, c: D.contour(r), Z: [], existants: [], long: i => i % 2 ? 312 : 480, profils: [], baies: [], portes: [] }, m = P.mesurer(T.pieces[0], N, 97.125, [{ x0: 100, y0: 0, x1: 140, y1: 120 }], [{ x0: 100, y0: 100, x1: 200, y1: 140 }]);
  verifier("trémies déduites", pres(m.plancher, (469 * 301 - 40 * 114.5) / 144, 1e-6) && pres(m.plafond, (469 * 301 - 4000) / 144, 1e-6) && pres(m.murs, 2 * 770 * 97.125 / 144, 1e-6) && pres(m.plinthes, 1540 / 12, 1e-6), JSON.stringify(m));
}

// ── 5. Des pièces non chauffées, tirées au hasard : ce qu'elles retirent à l'enveloppe, et ce que retireraient les autres, redonnent le tout. ──
if (partie(5)) {
  const n = combien || 250, h = 97.125; let f = 0, juges = 0;
  for (let g = de; g < de + n; g++) {
    const M = maison(g), r = alea(g + 7000), C = D.antihoraire(M.r), nb = C.length, N = niveau(M, r), T = P.trouver(M.r, M.Z, M.ep), W = pleins(M.Z), e = []; if (!T.pieces.length) continue; juges++;
    const cotes = C.map((_, i) => i).filter(i => !N.existants[N.c.noms[i]]), L = i => N.long(i), mur = i => { const q = N.profils[i], l = L(i); return !q ? l * h : q.s ? (q.g + q.c) / 2 * q.s + (q.c + q.d) / 2 * (l - q.s) : (q.g + q.d) / 2 * l }, S = l => l.reduce((a, b) => a + b, 0);
    const tout = { murs: S(cotes.map(mur)) / 144, vides: S(N.baies.map(b => b.l * (b.tete - b.bas))) / 144, long: S(cotes.map(L)) / 12, dalle: lacet(C) / 144, comble: lacet(T.In) / 144 }, toit = [{ pts: C, sortes: C.map((_, i) => N.existants[N.c.noms[i]] ? 2 : 0), plafond: tout.comble }];
    const froid = F => { T.pieces.forEach((p, i) => { p.froid = F[i] ? 1 : 0; p.garage = !!F[i] }); return P.froidure({ N, P: T, h, ep: M.ep, toits: toit, vides: [], ss: false, sous: null, bas: null }) }, habit = F => ({ N, P: { ...T, pieces: T.pieces.map((p, i) => ({ ...p, froid: F[i] ? 1 : 0 })) } });
    const cles = ["murs", "vides", "long", "dalle", "comble"], rien = T.pieces.map(() => 0), plein = T.pieces.map(() => 1), A = rien.map(() => r() < .4), B = A.map(v => !v), egal = (quoi, a, b, tol = 1e-3) => { if (!(Math.abs(a - b) <= tol)) e.push(`${quoi} : ${a.toFixed(3)} au lieu de ${b.toFixed(3)}`) };
    { const q = froid(rien); for (const k of cles) egal("rien de froid, " + k, q[k], 0); egal("rien de froid, cloisons", q.cloisons[4] + q.cloisons[6] + q.gypse.murs + q.gypse.cloisons + q.gypse.plafond, 0) }
    { const q = froid(plein); for (const k of cles) egal("tout froid, " + k, q[k], tout[k], k === "comble" ? .02 : 1e-3); egal("tout froid, cloisons", q.cloisons[4] + q.cloisons[6], 0) }
    // À la jonction de deux murs, ce que cache le bout de l'un suit le côté chauffé : d'une façon ou de l'autre, le compte change de leur épaisseur, pas plus.
    const a = froid(A), b = froid(B), jeu = droits(W) ? W.reduce((s, z) => s + 2 * z.e / 12, 0) : 0; if (jeu) { egal("mur de séparation", a.separe, b.separe, jeu); if (M.Z.every((z, k) => !z.ok || z.poutre || [0, 2].every(c => T.pieces.some(p => p.faces.some(f => f.z === k && f.i === c))))) egal("sa surface", a.cloisons[4] + a.cloisons[6], b.cloisons[4] + b.cloisons[6], jeu * 145 / 12) }
    // Ce que cache le bout d'un mur de séparation reste au logement : il ne sort du compte ni d'un côté ni de l'autre.
    const cache = W.filter(z => z.touche.some(t => t && t.cloison == null)).reduce((s, z) => s + 2 * z.e / 12, 0); for (const k of ["vides", "long"]) { const m = tout[k] - a[k] - b[k]; if (m < -1e-6 || k === "long" && droits(W) && nb === 4 && m > cache + .01) e.push(`${k} : il manque ${m.toFixed(3)}, au plus ${cache.toFixed(3)}`) }
    // Un plancher s'isole là où il n'y a de la chaleur que d'un côté.
    const q = P.plancher(N, habit(A), habit(rien)), v = P.plancher(N, habit(rien), habit(A)); egal("plancher, froid dessous ou dessus", q.aire, v.aire); egal("plancher, froid des deux côtés", P.plancher(N, habit(A), habit(A)).aire, 0); egal("plancher au-dessus de tout froid", P.plancher(N, habit(plein), habit(rien)).aire, tout.dalle); egal("plancher et dalle", q.aire, a.dalle); egal("rives de tout", P.plancher(N, habit(plein), null).rive, tout.long, .05 * nb + .1);
    if (e.length) { f++; console.log("graine", g, e.slice(0, 4).join(" ; ")) }
  }
  verifier(`pièces non chauffées, sur ${juges} plans`, !f && juges > n / 2, f + " en faute");
}

// ── 6. Dans la page, sur un téléphone : 40 × 26 pi, un mur porteur au milieu, un mur à gauche avec une porte, un mur à droite avec une ouverture. ──
if (partie(6)) {
  const { ouvrir } = await import("./commun.mjs"), partager = () => { window.__envois = []; navigator.share = d => { window.__envois.push(d.url); return Promise.resolve() }; navigator.canShare = () => true };
  const A = await ouvrir({ port: 8401, h: 844, avant: partager }), { p } = A, pause = ms => p.waitForTimeout(ms), net = t => (t || "").replace(/[\u00a0\u202f]/g, " ").trim();
  const mur = (x0, y0, x1, y1, portes = [], o = {}) => ({ x0, y0, x1, y1, portes, ...o }), base = M_.plan({ cadre: [40, 26], v: [40, 26, 0, 0], bat: { n: 1, ss: 0 }, pig: [0, 1, 0, 1], niveaux: { 0: {
    baies: [{ m: 0, a: 48, l: 60, bas: 36 }, { m: 0, a: 300, l: 38.5, bas: 0 }, { m: 2, a: 72, l: 48, bas: 36 }, { m: 2, a: 320, l: 60, bas: 36 }],
    murs: [mur(20, 0, 20, 26, [], { p: 1, e: 5.5 }), mur(0, 13, 20, 13, [["battante", 30, 8]]), mur(20, 10, 40, 10, [["libre", 36, 6]])] } } });
  const plan = () => p.evaluate(() => JSON.parse(localStorage.getItem("charpente-2"))), gardees = async () => (await plan()).niveaux[0].pieces, avis = async () => { if (await p.isVisible("#avis .fermer")) await p.locator("#avis .fermer").click({timeout:3000}).catch(()=>{}) };
  const ecrire = async q => { await p.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Essai", plan: q }); await p.waitForFunction(() => !location.hash); await pause(700); await avis() };
  // Le tableau « Par pièce » : {nom: [plancher, plafond, murs, plinthes]}.
  const lire = q => q.$$eval("#q-par-piece tr:not(.groupe):not(.suite)", T => T.map(r => [...r.children].map(c => c.textContent.replace(/[\u00a0\u202f\s]/g, c.tagName === "TH" ? " " : "")))).then(T => Object.fromEntries(T.map(([n, ...v]) => [n.trim(), v.map(Number)])));
  const tableau = () => lire(p), ou = async (x, y, large = 40) => { const b = await p.locator("#plan .sol").boundingBox(); return [b.x + x / large * b.width, b.y + (1 - y / 26) * b.height] }, toucher = async (...q) => { await p.touchscreen.tap(...await ou(...q)); await pause(220) };
  const attendu = (l, h) => l * h / 144, dit = T => JSON.stringify(T), ecrits = () => p.$$eval("#plan .noms-pieces text.nom", L => L.map(t => t.textContent));
  // Un plan reçu ne s'écrit sur l'appareil qu'au premier geste : toucher l'entraxe déjà choisi suffit.
  const geste = async q => { await q.evaluate(() => document.querySelector('#E [data-x="16"]').click()); await q.waitForTimeout(150); return (await q.evaluate(() => JSON.parse(localStorage.getItem("charpente-2")))).niveaux[0].pieces };
  await ecrire(base); await geste(p); verifier("un plan d’avant n’a pas de noms, et n’en reçoit pas", !("pieces" in (await plan()).niveaux[0]), dit(await gardees()));
  // Par la main : du dedans des murs du contour aux faces des murs intérieurs.
  const a = 231.75, H_ = 97.125, fen = (l, n = 48.875) => l * n, P0 = { A: [a, 148.75], B: [a, 148.75], C: [a, 112.75], D: [a, 184.75] };
  await p.tap('#outils [data-vue="cloisons"]'); await pause(150); await p.evaluate(() => scrollTo(0, 0)); await toucher(10, 7);
  verifier("toucher l’intérieur d’une pièce ouvre sa carte", await p.isVisible("#carte") && net(await p.textContent("#o-titre")) === "Pièce sans nom", await p.textContent("#o-titre"));
  { const t = net(await p.textContent("#o-aire")); verifier("superficie et mesures, recomptées à la main", t.startsWith("239 pi², 19 pi 3 3/4 po × 12 pi 4 3/4 po."), t) }
  verifier("sans tracer de mur", (await plan()).niveaux[0].cloisons.length === 3);
  await p.tap('#o-noms [data-n="Chambre"]'); await pause(200); verifier("elle prend son nom", net(await p.textContent("#o-titre")) === "Chambre");
  await toucher(10, 20); await p.tap('#o-noms [data-n="Chambre"]'); await pause(200); verifier("la deuxième chambre devient « Chambre 2 »", net(await p.textContent("#o-titre")) === "Chambre 2", await p.textContent("#o-titre"));
  await toucher(30, 4); await p.tap('#o-noms [data-n="+"]'); await p.fill("#o-nom", "Atelier & <b>four</b> de Léo et Zoé"); await p.press("#o-nom", "Enter"); await pause(200);
  const libre = "Atelier & <b>four</b> de Léo"; verifier("un nom libre, tel qu’écrit, en 28 caractères au plus", net(await p.textContent("#o-titre")) === libre && !await p.locator("#q-par-piece b, #plan b, #o-titre b").count(), await p.textContent("#o-titre"));
  await toucher(30, 18); await p.tap('#o-noms [data-n="Salon"]'); await pause(200); await p.tap("#o-fini"); await pause(200);
  let T = await tableau(); const proche = (nom, [l, h], T_ = T) => T_[nom] && pres(T_[nom][0], attendu(l, h), .51) && pres(T_[nom][1], attendu(l, h), .51);
  verifier("quatre pièces nommées, à leur superficie", proche("Chambre", P0.A) && proche("Chambre 2", P0.B) && proche(libre, P0.C) && proche("Salon", P0.D), dit(T));
  // Murs : le tour de la pièce sur la hauteur des murs, moins ses fenêtres, sa porte d'entrée et les deux côtés de la porte et de l'ouverture du dedans.
  { const t = ([l, h], o) => (2 * (l + h) * H_ - o) / 144, q = (await p.evaluate(() => 0), { A: fen(60) + 32.5 * 82.5, B: fen(60) * 0 + 32.5 * 82.5, C: 0, D: 0 }), murs = { Chambre: t(P0.A, q.A), "Chambre 2": t(P0.B, fen(60) + 32.5 * 82.5), [libre]: t(P0.C, 38.5 * 84.875 + 37 * 82.5), Salon: t(P0.D, fen(48) + 37 * 82.5) }, pl = { Chambre: (2 * (a + 148.75) - 32.5) / 12, "Chambre 2": (2 * (a + 148.75) - 32.5) / 12, [libre]: (2 * (a + 112.75) - 38.5 - 37) / 12, Salon: (2 * (a + 184.75) - 37) / 12 };
    verifier("murs et plinthes, recomptés à la main", Object.keys(murs).every(n => pres(T[n]?.[2], murs[n], 1.01) && pres(T[n]?.[3], pl[n], .51)), dit(T) + dit(murs) + dit(pl)) }
  verifier("le total s’additionne", ["Chambre", "Chambre 2", libre, "Salon"].every(n => T[n]) && [0, 1, 2, 3].every(k => pres(T.Total[k], ["Chambre", "Chambre 2", libre, "Salon"].reduce((s, n) => s + T[n][k], 0), 2.01)), dit(T));
  // Ce qui est écrit sur le plan ne couvre ni une lettre, ni un numéro, ni une porte, ni l'escalier ; et les noms restent sur leur pièce.
  const couvre = () => p.evaluate(() => { const B = s => [...document.querySelectorAll("#plan " + s)].map(e => [e.getBoundingClientRect(), s]), N = B(".noms-pieces text"), O = [...B("g[data-mur]"), ...B("g[data-cl]"), ...B(".vantail"), ...B(".escalier"), ...B(".noms-pieces text")]; return N.flatMap(([a], i) => O.filter(([b, s], j) => !(s === ".noms-pieces text" && j === O.length - N.length + i) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4).map(([, s]) => s)) });
  verifier("les noms sont sur le plan, sans rien couvrir", (await ecrits()).join(" ").includes("Salon") && !(await couvre()).length, (await ecrits()).join() + " | " + await couvre());
  // Tracer un mur part toujours d'une pièce ; il coupe le salon en deux, et le nom reste d'un seul côté.
  const c = await p.context().newCDPSession(p), tracer = async (u, v) => { const t = (type, q) => c.send("Input.dispatchTouchEvent", { type, touchPoints: q ? [{ x: q[0], y: q[1], id: 1 }] : [] }); await t("touchStart", u); for (let i = 1; i <= 12; i++) await t("touchMove", [u[0] + (v[0] - u[0]) * i / 12, u[1] + (v[1] - u[1]) * i / 12]); await t("touchEnd"); await pause(500) };
  await tracer(await ou(31, 25), await ou(31, 11)); T = await tableau(); verifier("un trait dans une pièce fait toujours un mur", (await plan()).niveaux[0].cloisons.length === 4 && T["Pièce sans nom"] && T.Salon[0] < 200 && T.Salon[0] + T["Pièce sans nom"][0] > 285, dit(T));
  await p.evaluate(() => scrollTo(0, 0)); await p.tap('#z-retour [data-r="-1"]'); await pause(250); T = await tableau(); verifier("annuler rend le salon entier", proche("Salon", P0.D) && !T["Pièce sans nom"], dit(T));
  // Le mur du milieu, à gauche, avancé de 3 pi : chaque chambre garde son nom.
  const taper = async t => { for (const x of t) await p.locator("#k-touches button", { hasText: new RegExp("^" + x + "$") }).tap(); await p.tap("#k-touches .suite"); await pause(250); if (await p.isVisible("#clavier")) await p.tap("#k-fermer"); await pause(200) };
  const avant = await tableau(); await p.locator("#lettres .interieur").nth(1).tap(); await pause(150); const dist = p.locator("#cl-cotes button[data-s]"); await dist.first().tap(); await taper("9"); T = await tableau();
  { const petite = attendu(a, 108), grande = attendu(a, 301 - 3.5 - 108), v = [T.Chambre?.[0], T["Chambre 2"]?.[0]]; verifier("un mur déplacé : chaque nom suit sa pièce", pres(Math.min(...v), petite, .51) && pres(Math.max(...v), grande, .51) && proche("Salon", P0.D), dit(T) + " " + petite + " " + grande) }
  await p.evaluate(() => scrollTo(0, 0)); await p.tap('#z-retour [data-r="-1"]'); await pause(250); verifier("annuler : les mêmes noms, les mêmes superficies", dit(await tableau()) === dit(avant), dit(await tableau()));
  // La façade passe de 40 à 44 pi : que les murs gardent leur proportion ou leur place, chaque nom reste à sa pièce.
  await p.tap('#outils [data-vue="contour"]'); await p.locator("#cotes button").first().tap(); await taper("44"); T = await tableau(); const b = 264 - 2.75 - 5.5, tous = (g, d) => proche("Chambre", [g, 148.75]) && proche("Chambre 2", [g, 148.75]) && proche(libre, [d, 112.75]) && proche("Salon", [d, 184.75]);
  verifier("un contour étiré : les noms restent dans leur pièce", tous(b, b) || tous(a, a + 48), dit(T));
  verifier("ils se lisent aussi sur le contour", (await ecrits()).join(" ").includes("Salon") && !(await couvre()).length, (await ecrits()).join() + " | " + await couvre());
  await p.reload(); await pause(900); verifier("gardés après rechargement", dit(await tableau()) === dit(T), dit(await tableau()));
  // Un autre appareil ouvre le lien.
  await p.evaluate(() => scrollTo(0, 0)); await p.tap("#projet"); await pause(150); await p.tap("#pr-liste .plus"); await p.tap('[data-a="envoi"]'); await pause(400); const url = await p.evaluate(() => window.__envois.pop()), liste = await gardees(); await A.fin();
  { const B = await ouvrir({ port: 8402, w: 1280, h: 900, url: "/" + url.slice(url.indexOf("#")) }), q = B.p; await q.waitForTimeout(700); const R = await lire(q), l = await geste(q); verifier("le lien porte les noms", dit(R) === dit(T) && dit(l) === dit(liste), dit(R) + dit(l));
    // Tous les modèles, sauf les deux plus grands immeubles, qui passent une fois dans modeles.mjs, sur un grand écran : aucun nom ne couvre quoi que ce soit, et une liste abîmée est remise en ordre.
    const couvert = [], petits = M_.LISTE.filter(m => !m.grand); for (let m = 0; m < petits.length; m++) { await q.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Modèle", plan: M_.plan(petits[m]) }); await q.waitForFunction(() => !location.hash); await q.waitForTimeout(600);
      for (const v of ["contour", "cloisons"]) { await q.click(`#outils [data-vue="${v}"]`); await q.waitForTimeout(120); const r = await q.evaluate(() => { const B = s => [...document.querySelectorAll("#plan " + s)].map(e => [e.getBoundingClientRect(), s]), N = B(".noms-pieces text"), O = ["g[data-mur]", "g[data-cl]", ".vantail", ".escalier"].flatMap(B); return N.flatMap(([a]) => O.filter(([b]) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4).map(([, s]) => s)) }); if (r.length) couvert.push(petits[m].nom + " " + v + " : " + r) } }
    verifier(`${petits.length} modèles, sans rien couvrir`, !couvert.length, couvert.join(" ; "));
    const sale = M_.plan(M_.LISTE[0]); sale.niveaux[0].pieces = [{ p: [.2, .2], nom: "x".repeat(90), froid: "oui" }, { p: ["a", 2], nom: "Hors" }, null, 7, { p: [.9, .2], nom: { a: 1 }, froid: 1 }, { p: [NaN, .1], nom: "Rien" }, { p: [.6, .2], nom: "Bon\u0000 nom", froid: 0 }];
    await q.evaluate(async d => { location.hash = "plan=" + await Partage.emballer(d) }, { nom: "Abîmé", plan: sale }); await q.waitForFunction(() => !location.hash); await q.waitForTimeout(700); const s = await geste(q);
    verifier("une liste abîmée est remise en ordre", Array.isArray(s) && s.every(e => e.p.every(v => Number.isFinite(v)) && typeof e.nom === "string" && e.nom.length <= 28 && (e.froid === 0 || e.froid === 1)) && s.some(e => e.nom === "Bon nom") && !s.some(e => e.nom === "Salle familiale"), dit(s)); await B.fin() }
}
console.log(rates ? rates + " écart(s)" : "juste  tout concorde"); process.exitCode = rates ? 1 : 0;
