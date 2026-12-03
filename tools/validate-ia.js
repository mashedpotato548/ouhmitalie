// Vérifie le module « Artificial intelligence » : node tools/validate-ia.js [fichier.js ...]
// Sans argument : tout le dossier js/ia, avec les quotas par thème. Avec des fichiers : seulement ceux-là (quotas compris pour leurs thèmes).
// Règles de fond contrôlées ici :
//  - une notion = une question : le champ k est unique dans tout le module ;
//  - 2 réponses proposées pour les questions à choix ;
//  - textes courts ;
//  - tout mot technique (liste tools/jargon-ia.js) employé dans un contenu est expliqué dans son champ m.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JARGON, BASE, find } = require('./jargon-ia.js');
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
const THEMES = { bases: 'bas', fabrication: 'fab', raisonnement: 'rai', agents: 'age', marche: 'eco', frontiere: 'fro' };
const FORMATS = ['qcm', 'vf', 'relier', 'ordre', 'founder', 'pitch', 'debat', 'odg'];
const CHOICE = ['qcm', 'founder', 'pitch', 'debat', 'odg'];
const str = (s, min, max) => typeof s === 'string' && s.trim() === s && s.length >= min && s.length <= max;
const len = (s) => (typeof s === 'string' ? s.length : 'absent');
const bad = /[\u0000-\u001f]| {2,}/; // caractère de contrôle ou double espace

// m : [[mot, définition, 'q'?], ...] — 'q' = la définition peut s'afficher pendant la question sans donner la réponse
function checkM(id, m, max) {
  if (m == null) return [];
  if (!Array.isArray(m) || m.length > max) { err(id, `m : tableau de ${max} mots au plus`); return []; }
  const seen = new Set();
  m.forEach((x) => {
    if (!Array.isArray(x) || x.length < 2 || x.length > 3 || !str(x[0], 2, 34) || !str(x[1], 15, 140) || (x[2] != null && x[2] !== 'q')) err(id, 'm : chaque entrée vaut ["mot", "définition 15 à 140 caractères"] ou avec "q" en 3e : ' + JSON.stringify(x).slice(0, 90));
    else if (seen.has(x[0].toLowerCase())) err(id, 'm : mot en double ' + x[0]); else seen.add(x[0].toLowerCase());
  });
  return m.filter(Array.isArray);
}
// tout mot technique trouvé dans les textes doit être couvert par un mot de m (sauf mots de base quand baseOk)
function checkJargon(id, texts, m, baseOk) {
  const covered = new Set(); m.forEach((x) => find(x[0]).forEach((l) => covered.add(l)));
  const found = new Set(); texts.forEach((t) => find(t).forEach((l) => found.add(l)));
  const miss = [...found].filter((l) => !covered.has(l) && !(baseOk && BASE.includes(l)));
  if (miss.length) err(id, 'mot(s) technique(s) à expliquer dans m : ' + miss.join(', '));
  return found;
}

/* ---------- questions ---------- */
const Q = ctx.OUH.Q, ids = new Set(), seenQ = new Set(), seenK = {}, per = {};
for (const q of Q) {
  const id = q.id || '?', t = q.t, P = (per[t] = per[t] || { n: 0, d: [0, 0, 0, 0], f: {}, longer: 0, choice: 0, vrai: 0, vf: 0, mq: 0 });
  if (!THEMES[t]) { err(id, 'thème inconnu : ' + t); continue; }
  if (!new RegExp('^' + THEMES[t] + '\\d{3}$').test(id)) err(id, `id attendu : ${THEMES[t]} + 3 chiffres`);
  if (ids.has(id)) err(id, 'id en double'); ids.add(id);
  if (![1, 2, 3].includes(q.d)) err(id, 'd doit valoir 1, 2 ou 3');
  if (!FORMATS.includes(q.f)) { err(id, 'f inconnu : ' + q.f); continue; }
  if (!str(q.k, 2, 40) || !/^[a-z0-9-]+$/.test(q.k)) err(id, 'k (notion) : minuscules, chiffres et tirets');
  else if (seenK[q.k]) err(id, `notion « ${q.k} » déjà traitée par ${seenK[q.k]} : une notion = une question`); else seenK[q.k] = id;
  for (const f of ['g', 'gl', 'th']) if (q[f] != null) err(id, `champ ${f} supprimé dans ce format`);
  const qmax = ['founder', 'pitch', 'debat'].includes(q.f) ? 230 : 170;
  if (!str(q.q, 15, qmax)) err(id, `q : 15 à ${qmax} caractères (${len(q.q)})`);
  if (seenQ.has(q.q)) err(id, 'question en double'); seenQ.add(q.q);
  const needV = q.f !== 'relier' && q.f !== 'ordre';
  if (q.v != null || needV) { if (!str(q.v, 15, qmax)) err(id, `v (reformulation, mêmes réponses valables) : 15 à ${qmax} caractères (${len(q.v)})`); else if (q.v === q.q) err(id, 'v identique à q'); }
  if (!str(q.e, 60, 300)) err(id, `e (explication) : 60 à 300 caractères (${len(q.e)})`);
  if (!str(q.r, 25, 120)) err(id, `r (« comment le dire en réunion ») : 25 à 120 caractères (${len(q.r)})`);
  else if (/^[«"“]/.test(q.r)) err(id, 'r : pas de guillemets autour, le jeu les ajoute');
  if (q.f === 'relier') {
    if (q.a != null) err(id, 'relier : pas de champ a, utiliser p');
    if (!Array.isArray(q.p) || q.p.length < 3 || q.p.length > 4) err(id, 'relier : p doit contenir 3 ou 4 paires');
    else {
      q.p.forEach((pr) => { if (!Array.isArray(pr) || pr.length !== 2 || !str(pr[0], 2, 30) || !str(pr[1], 2, 56)) err(id, 'relier : paire [gauche ≤ 30, droite ≤ 56] invalide : ' + JSON.stringify(pr)); });
      if (new Set(q.p.map((x) => x[0])).size !== q.p.length || new Set(q.p.map((x) => x[1])).size !== q.p.length) err(id, 'relier : éléments en double');
    }
  } else if (!Array.isArray(q.a)) err(id, 'a manquant');
  else {
    const amax = q.f === 'ordre' ? 60 : q.f === 'odg' ? 40 : 80;
    if (q.f === 'vf') { if (!(q.a.length === 2 && ['Vrai', 'Faux'].includes(q.a[0]) && ['Vrai', 'Faux'].includes(q.a[1]) && q.a[0] !== q.a[1])) err(id, 'vf : a vaut ["Vrai","Faux"] ou ["Faux","Vrai"] (la bonne en premier)'); else { P.vf++; if (q.a[0] === 'Vrai') P.vrai++; } }
    else if (q.f === 'ordre') { if (q.a.length < 3 || q.a.length > 4) err(id, 'ordre : 3 ou 4 éléments, dans le bon ordre'); }
    else if (q.a.length !== 2) err(id, 'il faut exactement 2 réponses (la bonne en premier)');
    q.a.forEach((s) => { if (!str(s, 1, amax)) err(id, `réponse : 1 à ${amax} caractères (${len(s)}) : ${s}`); });
    if (new Set(q.a.map((s) => String(s).toLowerCase())).size !== q.a.length) err(id, 'réponses en double');
    if (CHOICE.includes(q.f) && q.a.length === 2 && q.f !== 'odg') { P.choice++; const [g, w] = q.a.map((s) => String(s).length); if (g > w + 15 && g > 1.3 * w) P.longer++; }
  }
  const m = checkM(id, q.m, 3);
  if (m.some((x) => x[2] === 'q')) P.mq++;
  checkJargon(id, [q.q, q.v, q.e, q.r].concat(q.a || [], (q.p || []).flat()), m, q.d >= 2);
  for (const s of [q.q, q.v, q.e, q.r].concat(q.a || [], (q.p || []).flat(), m.flat())) if (typeof s === 'string' && bad.test(s)) err(id, 'typographie (double espace ou caractère de contrôle) : ' + s.slice(0, 60));
  P.n++; P.d[q.d]++; P.f[q.f] = (P.f[q.f] || 0) + 1;
}
const QUOTA = { n: 44, d: 13, f: { qcm: 15, vf: 6, relier: 2, ordre: 2, founder: 2, debat: 2, odg: 1, pitch: 1 } };
if (Object.keys(per).length) console.log('\nThème           total  D  I  Ins | ' + FORMATS.join(' '));
for (const t of Object.keys(per)) {
  const P = per[t];
  console.log(t.padEnd(14), String(P.n).padStart(5), P.d.slice(1).join(' '), '|', FORMATS.map((f) => P.f[f] || 0).join(' '));
  if (P.n < QUOTA.n) err(t, `il faut au moins ${QUOTA.n} questions (${P.n})`);
  [1, 2, 3].forEach((d) => { if (P.d[d] < QUOTA.d) err(t, `niveau ${d} : au moins ${QUOTA.d} questions (${P.d[d]})`); });
  for (const f in QUOTA.f) if ((P.f[f] || 0) < QUOTA.f[f]) err(t, `format ${f} : au moins ${QUOTA.f[f]} (${P.f[f] || 0})`);
  if (P.choice && P.longer / P.choice > 0.3) err(t, `la bonne réponse est nettement plus longue que la fausse dans ${P.longer}/${P.choice} questions : équilibrer (30 % au plus)`);
  if (P.vf >= 6 && (P.vrai / P.vf < 0.35 || P.vrai / P.vf > 0.65)) err(t, `vrai/faux déséquilibré : ${P.vrai} « Vrai » sur ${P.vf} (viser 35 à 65 %)`);
}
if (process.env.PROGRAMME) { // chaque notion du programme a sa question, et rien d'autre
  const prog = fs.readFileSync(process.env.PROGRAMME, 'utf8'), want = {};
  let th = null;
  for (const line of prog.split('\n')) {
    const h = line.match(/^## Thème \d — (\w+)/); if (h) th = h[1];
    const k = line.match(/^- ([a-z0-9-]+) \(([123])\)/); if (k && th) want[k[1]] = [th, +k[2]];
  }
  for (const k in want) {
    const q = Q.find((x) => x.k === k);
    if (!q) { if (per[want[k][0]]) err(want[k][0], 'notion du programme sans question : ' + k); }
    else if (q.t !== want[k][0] || q.d !== want[k][1]) warn(q.id, `notion ${k} : programme = ${want[k][0]} niveau ${want[k][1]}, question = ${q.t} niveau ${q.d}`);
  }
  Q.forEach((q) => { if (q.k && !want[q.k]) warn(q.id, 'notion hors programme : ' + q.k); });
}

/* ---------- contenus des sous-modules ---------- */
const IA = ctx.OUH.IA || {};
const list = (name, min, fn) => {
  const L = IA[name]; if (L == null) return;
  if (!Array.isArray(L)) return err(name, 'doit être un tableau');
  const seen = new Set();
  L.forEach((x, i) => { const id = `${name}[${i}]${x && (x.t || x.id) ? ' ' + String(x.t || x.id).slice(0, 30) : ''}`; const key = String(x.id || x.t || i).toLowerCase(); if (seen.has(key)) err(id, 'en double'); seen.add(key); fn(x, id); });
  if (L.length < min) err(name, `au moins ${min} entrées (${L.length})`);
  console.log(name.padEnd(14), String(L.length).padStart(5));
};
const TH = Object.keys(THEMES);
if (IA.gloss) {
  list('gloss', 150, (x, id) => {
    if (!str(x.t, 2, 44)) err(id, `t (terme) : 2 à 44 caractères (${len(x.t)})`);
    if (!TH.includes(x.th)) err(id, 'th : thème inconnu ' + x.th);
    if (!str(x.d, 30, 220)) err(id, `d (définition en clair) : 30 à 220 caractères (${len(x.d)})`);
    if (!str(x.x, 20, 180)) err(id, `x (exemple ou image) : 20 à 180 caractères (${len(x.x)})`);
  });
  const have = new Set(); IA.gloss.forEach((x) => find(x.t).forEach((l) => have.add(l)));
  const miss = JARGON.map((j) => j[0]).filter((l) => !have.has(l));
  if (miss.length) err('gloss', 'mots techniques sans fiche dans le glossaire : ' + miss.join(', '));
}
const plain = (id, texts, m) => checkJargon(id, texts, checkM(id, m, 4), true); // sous-modules : mots de base acquis, le reste expliqué
list('idees', 30, (x, id) => {
  if (!str(x.t, 15, 140)) err(id, `t (idée reçue) : 15 à 140 caractères (${len(x.t)})`);
  if (!str(x.d, 60, 300)) err(id, `d (la nuance) : 60 à 300 caractères (${len(x.d)})`);
  if (!str(x.r, 25, 130)) err(id, `r (en réunion) : 25 à 130 caractères (${len(x.r)})`);
  plain(id, [x.t, x.d, x.r], x.m);
});
list('odg', 12, (x, id) => {
  if (!str(x.t, 8, 80)) err(id, `t : 8 à 80 caractères (${len(x.t)})`);
  if (!str(x.d, 20, 180)) err(id, `d (ordre de grandeur daté) : 20 à 180 caractères (${len(x.d)})`);
  if (!/à vérifier/.test(x.d || '')) err(id, 'd doit contenir la mention « à vérifier »');
  if (!str(x.x, 30, 240)) err(id, `x (pourquoi ça compte) : 30 à 240 caractères (${len(x.x)})`);
  plain(id, [x.t, x.d, x.x], x.m);
});
list('chrono', 15, (x, id) => {
  if (!/^(19|20)\d\d$/.test(String(x.y))) err(id, 'y : année sur 4 chiffres');
  if (!str(x.t, 4, 70)) err(id, `t : 4 à 70 caractères (${len(x.t)})`);
  if (!str(x.d, 50, 260)) err(id, `d (pourquoi ça a compté) : 50 à 260 caractères (${len(x.d)})`);
  plain(id, [x.t, x.d], x.m);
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
  if (!str(x.ctx, 50, 260)) err(id, `ctx : 50 à 260 caractères (${len(x.ctx)})`);
  plain(id + ' contexte', [x.t, x.ctx], x.m);
  if (!Array.isArray(x.steps) || x.steps.length < 4 || x.steps.length > 5) return err(id, 'steps : 4 ou 5 répliques');
  x.steps.forEach((s, j) => {
    const sid = `${id} étape ${j + 1}`;
    if (!str(s.say, 20, 220)) err(sid, `say 20 à 220 caractères (${len(s.say)})`);
    if (!Array.isArray(s.o) || s.o.length !== 2) return err(sid, 'exactement 2 répliques proposées');
    if (s.o.map((o) => o.s).sort().join('') !== '02') err(sid, 'les scores s doivent être 2 (crédible) et 0 (te décrédibilise)');
    s.o.forEach((o) => { if (!str(o.t, 15, 160)) err(sid, `option t 15 à 160 caractères (${len(o.t)})`); if (!str(o.fb, 30, 220)) err(sid, `fb 30 à 220 caractères (${len(o.fb)})`); });
    const best = s.o.find((o) => o.s === 2), other = s.o.find((o) => o.s === 0);
    if (best && other && best.t.length > other.t.length + 30) warn(sid, 'la bonne réplique est nettement la plus longue');
    plain(sid, [s.say].concat(s.o.map((o) => o.t), s.o.map((o) => o.fb)), s.m);
  });
});
if (IA.sims) for (const w of ['founder', 'investisseur', 'client']) if ((who[w] || 0) < 3) err('sims', `au moins 3 réunions avec : ${w}`);
list('pitchs', 10, (x, id) => {
  if (!/^p\d\d$/.test(x.id || '')) err(id, 'id : p + 2 chiffres');
  if (!str(x.n, 2, 30)) err(id, 'n (nom de la startup fictive) : 2 à 30 caractères');
  if (!str(x.tag, 8, 90)) err(id, `tag (ce qu'elle fait) : 8 à 90 caractères (${len(x.tag)})`);
  if (!Array.isArray(x.lines) || x.lines.length < 6 || x.lines.length > 8) return err(id, 'lines : 6 à 8 phrases');
  if (x.lines.filter((l) => l.bad).length !== 3) err(id, 'exactement 3 phrases avec bad:1');
  x.lines.forEach((l, j) => {
    if (!str(l.t, 20, 180)) err(id, `phrase ${j + 1} : t 20 à 180 caractères (${len(l.t)})`);
    if (l.bad) { if (!str(l.why, 40, 240)) err(id, `phrase ${j + 1} : why 40 à 240 caractères (${len(l.why)})`); if (!str(l.ask, 20, 160)) err(id, `phrase ${j + 1} : ask (la question à poser) 20 à 160 caractères (${len(l.ask)})`); }
    else if (l.why != null && !str(l.why, 30, 200)) err(id, `phrase ${j + 1} : why (pourquoi cette phrase tient) 30 à 200 caractères`);
  });
  plain(id, [x.tag].concat(x.lines.map((l) => l.t), x.lines.map((l) => l.why), x.lines.map((l) => l.ask)), x.m);
});
console.log(`\n${Q.length} questions, ${errs} erreur(s), ${warns} avertissement(s)`);
process.exit(errs ? 1 : 0);
