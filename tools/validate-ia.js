// Vérifie le module « Artificial intelligence » : node tools/validate-ia.js [fichier.js ...]
// Sans argument : tout le dossier js/ia, avec les quotas par thème. Avec des fichiers : seulement ceux-là.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js', 'ia');
const ctx = { console }; ctx.globalThis = ctx; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'questions', '_base.js'), 'utf8'), ctx);
const args = process.argv.slice(2).map((f) => path.basename(f));
const all = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'ecrans.js').sort();
const files = args.length ? args : all;
let errs = 0, warns = 0;
const err = (id, m) => { errs++; console.log(`✗ ${id} : ${m}`); };
const warn = (id, m) => { warns++; console.log(`! ${id} : ${m}`); };
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { err(f, 'fichier illisible : ' + e.message); }
}
const FORMATS = ['qcm', 'vf', 'relier', 'ordre', 'founder', 'pitch', 'debat', 'odg'];
const ANGLES = ['quoi', 'pourquoi', 'comment', 'cout', 'limites', 'risques', 'liens', 'impact'];
const GRILLES = ['bitter', 'scaling', 'verif', 'jagged', 'couts', 'goodhart', 'demain'];
const THEMES = { grilles: 'gr', fabrication: 'fa', raisonnement: 'ra', agents: 'ag', marche: 'ma', frontiere: 'fr', boss: 'bo' };
const str = (s, min, max) => typeof s === 'string' && s.trim() === s && s.length >= min && s.length <= max;
const len = (s) => (typeof s === 'string' ? s.length : 'absent');
const bad = /[\u0000-\u001f]| {2,}/; // caractère de contrôle ou double espace

/* ---------- questions ---------- */
const Q = ctx.OUH.Q, ids = new Set(), seenQ = new Set(), per = {};
for (const q of Q) {
  const id = q.id || '?', t = q.t, P = (per[t] = per[t] || { n: 0, d: [0, 0, 0, 0], f: {}, g: {}, gl: {}, k: {}, longest: 0, choice: 0, vrai: 0, vf: 0 });
  if (!THEMES[t]) { err(id, 'thème inconnu : ' + t); continue; }
  if (!new RegExp('^' + THEMES[t] + '\\d{3}$').test(id)) err(id, `id attendu : ${THEMES[t]} + 3 chiffres`);
  if (ids.has(id)) err(id, 'id en double'); ids.add(id);
  if (![1, 2, 3].includes(q.d)) err(id, 'd doit valoir 1, 2 ou 3');
  if (!FORMATS.includes(q.f)) { err(id, 'f inconnu : ' + q.f); continue; }
  if (!str(q.k, 2, 30) || !/^[a-z0-9-]+$/.test(q.k)) err(id, 'k (concept) : minuscules, chiffres et tirets');
  if (!ANGLES.includes(q.g)) err(id, 'g (angle) inconnu : ' + q.g);
  if (q.gl != null && !GRILLES.includes(q.gl)) err(id, 'gl (grille) inconnue : ' + q.gl);
  if (t === 'grilles' && !GRILLES.includes(q.k)) err(id, 'dans grilles.js, k doit être l\'identifiant de la grille');
  if (t === 'boss') {
    if (q.d !== 3) err(id, 'boss : d doit valoir 3');
    if (!Array.isArray(q.th) || q.th.length < 2 || !q.th.every((x) => THEMES[x] && x !== 'boss')) err(id, 'boss : th doit lister au moins 2 thèmes reliés');
  }
  const qmax = q.f === 'pitch' ? 340 : 240;
  if (!str(q.q, 15, qmax)) err(id, `q : 15 à ${qmax} caractères (${len(q.q)})`);
  if (seenQ.has(q.q)) err(id, 'question en double'); seenQ.add(q.q);
  const needV = ['qcm', 'founder', 'debat', 'odg'].includes(q.f) && t !== 'boss';
  if (q.v != null || needV) { if (!str(q.v, 15, qmax)) err(id, `v (reformulation) : 15 à ${qmax} caractères (${len(q.v)})`); else if (q.v === q.q) err(id, 'v identique à q'); }
  const emax = q.f === 'debat' || t === 'boss' ? 500 : 440;
  if (!str(q.e, 60, emax)) err(id, `e : 60 à ${emax} caractères (${len(q.e)})`);
  if (!str(q.r, 30, 180)) err(id, `r (« comment le dire en réunion ») : 30 à 180 caractères (${len(q.r)})`);
  else if (/^[«"“]/.test(q.r)) err(id, 'r : pas de guillemets autour, le jeu les ajoute');
  if (q.f === 'relier') {
    if (q.a != null) err(id, 'relier : pas de champ a, utiliser p');
    if (!Array.isArray(q.p) || q.p.length < 3 || q.p.length > 4) err(id, 'relier : p doit contenir 3 ou 4 paires');
    else {
      q.p.forEach((pr) => { if (!Array.isArray(pr) || pr.length !== 2 || !str(pr[0], 2, 34) || !str(pr[1], 2, 64)) err(id, 'relier : paire [gauche ≤ 34, droite ≤ 64] invalide : ' + JSON.stringify(pr)); });
      if (new Set(q.p.map((x) => x[0])).size !== q.p.length || new Set(q.p.map((x) => x[1])).size !== q.p.length) err(id, 'relier : éléments en double');
    }
  } else if (!Array.isArray(q.a)) err(id, 'a manquant');
  else {
    const amax = q.f === 'ordre' ? 72 : q.f === 'odg' ? 44 : 100;
    if (q.f === 'vf') { if (!(q.a.length === 2 && ['Vrai', 'Faux'].includes(q.a[0]) && ['Vrai', 'Faux'].includes(q.a[1]) && q.a[0] !== q.a[1])) err(id, 'vf : a vaut ["Vrai","Faux"] ou ["Faux","Vrai"] (la bonne en premier)'); else { P.vf++; if (q.a[0] === 'Vrai') P.vrai++; } }
    else if (q.f === 'ordre') { if (q.a.length < 3 || q.a.length > 5) err(id, 'ordre : 3 à 5 éléments, dans le bon ordre'); }
    else if (q.a.length !== 4) err(id, 'il faut 4 réponses');
    q.a.forEach((s) => { if (!str(s, 1, amax)) err(id, `réponse : 1 à ${amax} caractères (${len(s)}) : ${s}`); });
    if (new Set(q.a.map((s) => String(s).toLowerCase())).size !== q.a.length) err(id, 'réponses en double');
    if (q.a.length === 4 && q.f !== 'odg') { P.choice++; const L = q.a.map((s) => s.length); if (L[0] === Math.max(...L) && L[0] > Math.min(...L) + 12) P.longest++; }
  }
  for (const s of [q.q, q.v, q.e, q.r].concat(q.a || [], (q.p || []).flat())) if (typeof s === 'string' && bad.test(s)) err(id, 'typographie (double espace ou caractère de contrôle) : ' + s.slice(0, 60));
  P.n++; P.d[q.d]++; P.f[q.f] = (P.f[q.f] || 0) + 1; P.g[q.g] = (P.g[q.g] || 0) + 1; if (q.gl) P.gl[q.gl] = (P.gl[q.gl] || 0) + 1; P.k[q.k] = (P.k[q.k] || 0) + 1;
}
const QUOTA = {
  theme: { n: 80, d: 22, f: { vf: 10, founder: 10, pitch: 6, debat: 5, odg: 4, ordre: 5, relier: 5, qcm: 20 }, g: 7, gl: 15 },
  grilles: { n: 56, d: 14, f: { vf: 6, founder: 6, pitch: 4, debat: 3, odg: 2, ordre: 2, relier: 2, qcm: 14 }, g: 5, gl: 0 },
  boss: { n: 30, d: 0, f: {}, g: 0, gl: 0 }
};
console.log('\nThème           total  D  I  Ins | ' + FORMATS.join(' ') + ' | grilles citées | concepts');
for (const t of Object.keys(per)) {
  const P = per[t], R = QUOTA[t] || QUOTA.theme;
  console.log(t.padEnd(14), String(P.n).padStart(5), P.d.slice(1).join(' '), '|', FORMATS.map((f) => P.f[f] || 0).join(' '), '|', Object.values(P.gl).reduce((a, b) => a + b, 0), '|', Object.keys(P.k).length);
  if (P.n < R.n) err(t, `il faut au moins ${R.n} questions (${P.n})`);
  if (R.d) [1, 2, 3].forEach((d) => { if (P.d[d] < R.d) err(t, `niveau ${d} : au moins ${R.d} questions (${P.d[d]})`); });
  for (const f in R.f) if ((P.f[f] || 0) < R.f[f]) err(t, `format ${f} : au moins ${R.f[f]} (${P.f[f] || 0})`);
  if (R.g) ANGLES.forEach((g) => { if ((P.g[g] || 0) < R.g) err(t, `angle ${g} : au moins ${R.g} questions (${P.g[g] || 0})`); });
  if (R.gl) { const n = Object.values(P.gl).reduce((a, b) => a + b, 0); if (n < R.gl) err(t, `au moins ${R.gl} questions avec gl (${n})`); if (Object.keys(P.gl).length < 4) err(t, 'au moins 4 grilles différentes citées via gl'); }
  if (t === 'grilles') GRILLES.forEach((k) => { if ((P.k[k] || 0) < 8) err(t, `grille ${k} : au moins 8 questions (${P.k[k] || 0})`); });
  if (P.choice && P.longest / P.choice > 0.4) err(t, `la bonne réponse est nettement la plus longue dans ${P.longest}/${P.choice} questions à 4 choix : équilibrer la longueur des fausses réponses (max 40 %)`);
  if (P.vf >= 6 && (P.vrai / P.vf < 0.3 || P.vrai / P.vf > 0.7)) err(t, `vrai/faux déséquilibré : ${P.vrai} « Vrai » sur ${P.vf} (viser 30 à 70 %)`);
}

/* ---------- contenus bonus ---------- */
const IA = ctx.OUH.IA || {};
const list = (name, min, fn) => {
  const L = IA[name]; if (L == null) return;
  if (!Array.isArray(L)) return err(name, 'doit être un tableau');
  const seen = new Set();
  L.forEach((x, i) => { const id = `${name}[${i}]${x && (x.t || x.id) ? ' ' + String(x.t || x.id).slice(0, 30) : ''}`; const key = String(x.id || x.t || i).toLowerCase(); if (seen.has(key)) err(id, 'en double'); seen.add(key); fn(x, id); });
  if (L.length < min) err(name, `au moins ${min} entrées (${L.length})`);
  console.log(name.padEnd(14), String(L.length).padStart(5));
};
const TH = Object.keys(THEMES).filter((t) => t !== 'boss');
list('gloss', 150, (x, id) => {
  if (!str(x.t, 2, 44)) err(id, `t (terme) : 2 à 44 caractères (${len(x.t)})`);
  if (!TH.includes(x.th)) err(id, 'th : thème inconnu ' + x.th);
  if (!str(x.d, 40, 260)) err(id, `d (définition) : 40 à 260 caractères (${len(x.d)})`);
  if (!str(x.x, 20, 200)) err(id, `x (analogie ou exemple) : 20 à 200 caractères (${len(x.x)})`);
});
list('idees', 30, (x, id) => {
  if (!str(x.t, 15, 150)) err(id, `t (idée reçue) : 15 à 150 caractères (${len(x.t)})`);
  if (!str(x.d, 80, 380)) err(id, `d (nuance) : 80 à 380 caractères (${len(x.d)})`);
  if (!str(x.r, 30, 180)) err(id, `r (en réunion) : 30 à 180 caractères (${len(x.r)})`);
});
list('odg', 10, (x, id) => {
  if (!str(x.t, 8, 80)) err(id, `t : 8 à 80 caractères (${len(x.t)})`);
  if (!str(x.d, 20, 200)) err(id, `d (ordre de grandeur daté) : 20 à 200 caractères (${len(x.d)})`);
  if (!/à vérifier/.test(x.d || '')) err(id, 'd doit contenir la mention « à vérifier »');
  if (!str(x.x, 30, 300)) err(id, `x (pourquoi ça compte) : 30 à 300 caractères (${len(x.x)})`);
});
list('chrono', 15, (x, id) => {
  if (!/^(19|20)\d\d$/.test(String(x.y))) err(id, 'y : année sur 4 chiffres');
  if (!str(x.t, 4, 70)) err(id, `t : 4 à 70 caractères (${len(x.t)})`);
  if (!str(x.d, 60, 340)) err(id, `d (pourquoi ça a compté) : 60 à 340 caractères (${len(x.d)})`);
});
list('liens', 10, (x, id) => {
  if (!/^l\d\d$/.test(x.id || '')) err(id, 'id : l + 2 chiffres');
  if (!str(x.t, 8, 80)) err(id, `t : 8 à 80 caractères (${len(x.t)})`);
  if (!str(x.q, 30, 140) || !/\?$/.test(x.q || '')) err(id, `q (la question que la chaîne éclaire) : 30 à 140 caractères, finit par « ? » (${len(x.q)})`);
  if (!str(x.i, 120, 340)) err(id, `i (l'histoire en clair) : 120 à 340 caractères (${len(x.i)})`);
  if (!str(x.ana, 80, 320)) err(id, `ana (image du quotidien) : 80 à 320 caractères (${len(x.ana)})`);
  if (!str(x.fin, 60, 300)) err(id, `fin (ce que ça change pour toi) : 60 à 300 caractères (${len(x.fin)})`);
  if (!str(x.r, 30, 180)) err(id, `r (en réunion) : 30 à 180 caractères (${len(x.r)})`);
  if (!Array.isArray(x.s) || x.s.length < 4 || x.s.length > 7) return err(id, 's : 4 à 7 maillons');
  x.s.forEach((m, j) => {
    const last = j === x.s.length - 1;
    if (!str(m.c, 2, 44)) err(id, `maillon ${j} : c (concept) 2 à 44 caractères`);
    if (!str(m.d, 60, 260)) err(id, `maillon ${j} : d (définition en clair) 60 à 260 caractères (${len(m.d)})`);
    if (!str(m.x, 30, 220)) err(id, `maillon ${j} : x (exemple) 30 à 220 caractères (${len(m.x)})`);
    if (last ? m.w != null : !str(m.w, 80, 380)) err(id, `maillon ${j} : w (pourquoi il mène au suivant) 80 à 380 caractères, absent sur le dernier (${len(m.w)})`);
  });
});
const who = {};
list('sims', 10, (x, id) => {
  if (!/^s\d\d$/.test(x.id || '')) err(id, 'id : s + 2 chiffres');
  if (!['founder', 'investisseur', 'client'].includes(x.who)) err(id, 'who : founder, investisseur ou client'); who[x.who] = (who[x.who] || 0) + 1;
  if (!str(x.t, 8, 70)) err(id, `t (titre) : 8 à 70 caractères (${len(x.t)})`);
  if (!str(x.ctx, 60, 320)) err(id, `ctx : 60 à 320 caractères (${len(x.ctx)})`);
  if (!Array.isArray(x.steps) || x.steps.length < 5 || x.steps.length > 6) return err(id, 'steps : 5 ou 6 répliques');
  x.steps.forEach((s, j) => {
    if (!str(s.say, 30, 320)) err(id, `étape ${j + 1} : say 30 à 320 caractères (${len(s.say)})`);
    if (!Array.isArray(s.o) || s.o.length !== 3) return err(id, `étape ${j + 1} : exactement 3 options`);
    const sc = s.o.map((o) => o.s).sort().join('');
    if (sc !== '012') err(id, `étape ${j + 1} : les scores s doivent être 2, 1 et 0 (une réponse de chaque)`);
    s.o.forEach((o) => { if (!str(o.t, 20, 200)) err(id, `étape ${j + 1} : option t 20 à 200 caractères (${len(o.t)})`); if (!str(o.fb, 40, 280)) err(id, `étape ${j + 1} : fb 40 à 280 caractères (${len(o.fb)})`); });
    const L = s.o.map((o) => (o.t || '').length), best = s.o.find((o) => o.s === 2);
    if (best && best.t.length === Math.max(...L) && best.t.length > Math.min(...L) + 40) warn(id, `étape ${j + 1} : la meilleure réponse est nettement la plus longue`);
  });
});
if (IA.sims && (who.founder || 0) < 3) err('sims', 'au moins 3 réunions avec un founder'); if (IA.sims && (who.investisseur || 0) < 3) err('sims', 'au moins 3 avec un investisseur'); if (IA.sims && (who.client || 0) < 3) err('sims', 'au moins 3 avec un client');
list('pitchs', 10, (x, id) => {
  if (!/^p\d\d$/.test(x.id || '')) err(id, 'id : p + 2 chiffres');
  if (!str(x.n, 2, 30)) err(id, 'n (nom de la startup fictive) : 2 à 30 caractères');
  if (!str(x.tag, 8, 90)) err(id, `tag (ce qu'elle fait) : 8 à 90 caractères (${len(x.tag)})`);
  if (!Array.isArray(x.lines) || x.lines.length < 7 || x.lines.length > 9) return err(id, 'lines : 7 à 9 phrases');
  if (x.lines.filter((l) => l.bad).length !== 3) err(id, 'exactement 3 phrases avec bad:1');
  x.lines.forEach((l, j) => {
    if (!str(l.t, 30, 230)) err(id, `phrase ${j + 1} : t 30 à 230 caractères (${len(l.t)})`);
    if (l.bad) { if (!str(l.why, 60, 320)) err(id, `phrase ${j + 1} : why 60 à 320 caractères (${len(l.why)})`); if (!str(l.ask, 25, 190)) err(id, `phrase ${j + 1} : ask (la question à poser) 25 à 190 caractères (${len(l.ask)})`); }
    else if (l.why != null && !str(l.why, 30, 240)) err(id, `phrase ${j + 1} : why (pourquoi cette phrase est correcte) 30 à 240 caractères`);
  });
});
console.log(`\n${Q.length} questions, ${errs} erreur(s), ${warns} avertissement(s)`);
process.exit(errs ? 1 : 0);
