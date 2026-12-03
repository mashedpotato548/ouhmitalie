/* Ouhmitalie — écrans propres au module « Artificial intelligence » :
   parcours, fiches (glossaire, idées reçues, ordres de grandeur), chronologie, carte des liens, réunions, pitchs.
   Tout se joue en solo et s'enregistre dans le passeport du joueur ; les parties de questions passent par le moteur commun. */
(function () {
  'use strict';
  var OUH = window.OUH, MOD = OUH.MOD, IA = OUH.IA || {}, esc = OUH.esc;
  var GLOSS = IA.gloss || [], IDEES = IA.idees || [], ODG = IA.odg || [], CHRONO = IA.chrono || [], LIENS = IA.liens || [], SIMS = IA.sims || [], PITCHS = IA.pitchs || [];
  var PASS = 0.7; // part de bonnes réponses qui valide une étape du parcours
  var WHO = { founder: ['🚀', 'Founder'], investisseur: ['💼', 'Investisseur'], client: ['🏢', 'Client grand compte'] };
  var DECKS = {
    gloss: { name: 'Glossaire', emoji: '📖', list: GLOSS, unit: 'termes', front: 'Ça veut dire quoi ?' },
    idees: { name: 'Idées reçues', emoji: '🙅', list: IDEES, unit: 'idées reçues', front: 'On l\'entend partout. Qu\'est-ce qui cloche ?' },
    odg: { name: 'Ordres de grandeur', emoji: '📏', list: ODG, unit: 'repères', front: 'Quel ordre de grandeur ?' }
  };

  function top(to, title, extra) { return ['xtop', 'top', '<button class="icon" data-act="go" data-s="' + to + '" aria-label="Retour">←</button><h1 class="ptitle">' + title + '</h1><span class="grow"></span>' + (extra || '')]; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function when(ts, now) { // « dans 8 min », « dans 3 h », « dans 2 j »
    var m = Math.max(1, Math.round((ts - now) / 60000));
    if (m < 60) return 'dans ' + m + ' min';
    if (m < 1440) return 'dans ' + Math.round(m / 60) + ' h';
    return 'dans ' + Math.round(m / 1440) + ' j';
  }

  /* ---------- parcours ---------- */
  function stages(X) { // toutes les étapes, avec leur état pour ce joueur
    var path = X.stats().path || {}, out = [], themeOpen = true;
    X.PLAYT.forEach(function (t) {
      var levelOpen = themeOpen, first = false;
      [1, 2, 3].forEach(function (d) {
        var n = OUH.Q.filter(function (q) { return q.t === t.id && q.d === d; }).length, size = Math.min(10, n), need = Math.ceil(size * PASS), best = path[t.id + ':' + d] || 0;
        var done = n >= 3 && best >= need;
        out.push({ t: t, d: d, key: t.id + ':' + d, n: n, size: size, need: need, best: best, open: levelOpen && n >= 3, done: done });
        levelOpen = done; if (d === 1) first = done;
      });
      themeOpen = first; // le niveau Débutant d'un thème ouvre le thème suivant
    });
    return out;
  }
  function nextStage(S) { for (var i = 0; i < S.length; i++) if (S[i].open && !S[i].done) return S[i]; return null; }
  function viewParcours(X) {
    var S = stages(X), doneN = S.filter(function (s) { return s.done; }).length, secs = [top('lobby', 'Parcours')];
    secs.push(['pintro', 'panel', '<p class="hint">Chaque étape : 10 questions d\'un thème à un niveau. ' + Math.ceil(10 * PASS) + ' bonnes réponses la valident. Valider un niveau ouvre le suivant ; valider le niveau ' + X.DIFF[1] + ' ouvre le thème d\'après.</p><div class="bar"><i style="width:' + Math.round(100 * doneN / Math.max(1, S.length)) + '%"></i></div><p class="hint">' + doneN + ' étape' + (doneN > 1 ? 's' : '') + ' validée' + (doneN > 1 ? 's' : '') + ' sur ' + S.length + '</p>']);
    X.PLAYT.forEach(function (t, ti) {
      var h = '<h2>' + t.emoji + ' ' + t.name + '</h2><div class="stgs">';
      S.filter(function (s) { return s.t === t; }).forEach(function (s) {
        var state = s.done ? 'done' : s.open ? 'open' : 'locked';
        h += '<button class="stg ' + state + '" data-act="stage" data-k="' + s.key + '"><b>' + X.DIFF[s.d] + '</b><small>' +
          (s.done ? '✓ validé · ' + s.best + '/' + s.size : s.open ? (s.best ? 'meilleur score ' + s.best + '/' + s.size : '▶ à jouer') : '🔒') + '</small></button>';
      });
      secs.push(['pt' + ti, 'panel', h + '</div>']);
    });
    return secs;
  }
  function endInfo(X, g) { // fin d'une étape du parcours : validée ou pas ?
    var me = X.me();
    if (!g.cfg.sg || !me || me.gid !== g.gid) return '';
    var s = null; stages(X).forEach(function (x) { if (x.key === g.cfg.sg) s = x; });
    if (!s) return '';
    return '<div class="panel stageres ' + (s.done ? 'ok' : 'ko') + '"><b>' + (s.done ? '✓ Étape validée' : 'Étape à rejouer') + '</b><small>' + s.t.emoji + ' ' + s.t.name + ' · ' + X.DIFF[s.d] + ' — meilleur score ' + s.best + '/' + s.size + (s.done ? '' : ' (il en faut ' + s.need + ')') + '</small></div>' +
      '<button class="btn" data-act="go" data-s="parcours"><span>🧭 Retour au parcours</span></button>';
  }

  /* ---------- salon ---------- */
  function lobby(X) {
    var S = stages(X), nx = nextStage(S), doneN = S.filter(function (s) { return s.done; }).length;
    var st = X.stats(), due = X.due().length, now = X.now(), soon = 0;
    Object.keys(st.sr || {}).forEach(function (id) { if (!OUH.byId[id]) return; var t = st.sr[id][1]; if (t > now && (!soon || t < soon)) soon = t; });
    var tile = function (act, attrs, title, small, off) { return '<button class="btn" data-act="' + act + '"' + (attrs || '') + (off ? ' disabled' : '') + '><span>' + title + '</span><small>' + small + '</small></button>'; };
    return '<button class="btn big primary" data-act="go" data-s="parcours"><span>🧭 Parcours</span><small>' + (nx ? 'à suivre : ' + nx.t.name + ' · ' + X.DIFF[nx.d] : 'parcours terminé 🎓') + ' · ' + doneN + '/' + S.length + '</small></button>' +
      '<div class="row">' + tile('quick', '', '⚡ Partie rapide', '10 questions · tous les thèmes') +
      tile('revise', '', '🔁 Révisions', due ? due + ' à revoir, reformulée' + (due > 1 ? 's' : '') : soon ? 'prochaine ' + when(soon, now) : 'rien à réviser', !due) + '</div>' +
      '<div class="row">' + tile('go', ' data-s="reunions"', '🤝 Réunion', SIMS.length + ' simulations') + tile('go', ' data-s="pitchs"', '🚩 Démonte le pitch', PITCHS.length + ' pitchs piégés') + '</div>' +
      '<div class="row">' + tile('go', ' data-s="fiches"', '🗂️ Fiches', GLOSS.length + ' termes et repères') + tile('go', ' data-s="carte"', '🗺️ Carte des liens', LIENS.length + ' enchaînements expliqués') + '</div>' +
      '<div class="row">' + tile('boss', '', '👑 Boss final', 'tous les thèmes · niveau ' + X.DIFF[3]) + tile('custom', '', '🎛️ Sur mesure', 'thèmes, niveau, nombre') + '</div>';
  }

  /* ---------- fiches ---------- */
  function fcKey(d, x) { return d + ':' + x.t; }
  function deckItems(fc) { var L = DECKS[fc.d].list; return fc.th ? L.filter(function (x) { return x.th === fc.th; }) : L; }
  function openDeck(X, d, th, list) {
    var known = X.stats().fc || {}, items = deckItems({ d: d, th: th }), idx = items.map(function (x, i) { return i; });
    var todo = X.shuffle(idx.filter(function (i) { return !known[fcKey(d, items[i])]; })), ok = X.shuffle(idx.filter(function (i) { return known[fcKey(d, items[i])]; }));
    X.ui.fc = { d: d, th: th || null, ord: todo.concat(ok), i: 0, flip: false, list: !!list };
  }
  function viewFiches(X) {
    var known = X.stats().fc || {};
    var decks = Object.keys(DECKS).filter(function (d) { return DECKS[d].list.length; }).map(function (d) {
      var D = DECKS[d], k = D.list.filter(function (x) { return known[fcKey(d, x)]; }).length;
      return '<button class="btn deckbtn" data-act="deck" data-d="' + d + '"><span>' + D.emoji + ' ' + D.name + '</span><small>' + D.list.length + ' ' + D.unit + ' · ' + k + ' acquis</small><div class="bar"><i style="width:' + Math.round(100 * k / D.list.length) + '%"></i></div></button>';
    }).join('');
    return [top('lobby', 'Fiches'),
      ['fdecks', 'actions', decks + (CHRONO.length ? '<button class="btn deckbtn" data-act="go" data-s="chrono"><span>🗓️ Chronologie</span><small>' + CHRONO.length + ' moments clés, et pourquoi ils ont compté</small></button>' : '')],
      ['fhint', 'panel', '<p class="hint">Une fiche : tu lis le recto, tu réponds dans ta tête, tu retournes. « Je sais » la range, « À revoir » la fait revenir en fin de paquet. Les chiffres sont des ordres de grandeur datés : à vérifier, ça bouge vite.</p>']];
  }
  function cardBack(d, x, X) { // la carte est un bouton : les mots y sont affichés dépliés
    var w = X.words(x.m, false);
    if (d === 'idees') return '<p>' + esc(x.d) + '</p><p class="say">💬 « ' + esc(x.r) + ' »</p>' + w;
    return '<p>' + esc(x.d) + '</p>' + (x.x ? '<p class="fx">' + (d === 'odg' ? '👉 ' : '💡 ') + esc(x.x) + '</p>' : '') + w;
  }
  function viewDeck(X) {
    var fc = X.ui.fc; if (!fc || !DECKS[fc.d]) return viewFiches(X);
    var D = DECKS[fc.d], items = deckItems(fc), known = X.stats().fc || {}, k = items.filter(function (x) { return known[fcKey(fc.d, x)]; }).length;
    var secs = [top('fiches', D.emoji + ' ' + D.name, '<button class="btn small" data-act="fclist"><span>' + (fc.list ? '🃏 Cartes' : '☰ Liste') + '</span></button>')];
    if (fc.d === 'gloss') {
      secs.push(['fth', 'chips', '<button class="chip pickable' + (!fc.th ? ' on' : '') + '" data-act="fcth" data-t="">Tous</button>' + X.PLAYT.map(function (t) {
        return '<button class="chip pickable' + (fc.th === t.id ? ' on' : '') + '" style="--c:' + t.col + '" data-act="fcth" data-t="' + t.id + '">' + t.emoji + ' ' + t.name + '</button>';
      }).join('')]);
    }
    if (fc.list) {
      secs.push(['flist' + (fc.th || ''), 'panel', '<p class="hint">' + items.length + ' ' + D.unit + ' · touche une ligne pour l\'ouvrir.</p>' + items.map(function (x) {
        return '<details class="gl"><summary>' + (known[fcKey(fc.d, x)] ? '✓ ' : '') + esc(x.t) + '</summary>' + cardBack(fc.d, x, X) + '</details>';
      }).join('')]);
      return secs;
    }
    if (fc.i >= fc.ord.length) {
      secs.push(['fdone', 'panel fdone', '<h2>Paquet terminé 🎉</h2><p>' + k + ' ' + D.unit + ' acquis sur ' + items.length + '.</p>']);
      secs.push(['fact', 'actions', '<button class="btn big primary" data-act="deck" data-d="' + fc.d + '" data-t="' + (fc.th || '') + '"><span>🔁 Refaire un tour</span><small>les fiches à revoir d\'abord</small></button><button class="btn" data-act="go" data-s="fiches"><span>Autres fiches</span></button>']);
      return secs;
    }
    var x = items[fc.ord[fc.i]], th = X.THEME[x.th];
    secs.push(['fprog', 'fprog', '<div class="bar"><i style="width:' + Math.round(100 * fc.i / fc.ord.length) + '%"></i></div><p class="hint">' + (fc.i + 1) + '/' + fc.ord.length + ' · ' + k + ' acquis</p>']);
    secs.push(['fcard' + fc.i, 'fwrap', '<button class="fcard' + (fc.flip ? ' flip' : '') + '" data-act="flip">' +
      '<small>' + (th ? th.emoji + ' ' + th.name : D.emoji + ' ' + D.name) + '</small><b>' + (fc.d === 'idees' ? '« ' + esc(x.t) + ' »' : esc(x.t)) + '</b>' +
      (fc.flip ? cardBack(fc.d, x, X) : '<i>' + D.front + '<br>Touche pour retourner</i>') + '</button>']);
    secs.push(['fbtn', 'actions', fc.flip
      ? '<div class="row"><button class="btn" data-act="fcnext" data-k="0"><span>🔁 À revoir</span></button><button class="btn primary" data-act="fcnext" data-k="1"><span>✓ Je sais</span></button></div>'
      : '<button class="btn primary" data-act="flip"><span>Retourner la fiche</span></button>']);
    return secs;
  }
  function viewChrono(X) {
    return [top('fiches', '🗓️ Chronologie'),
      ['chr', 'panel', '<p class="hint">Les moments qui ont fait basculer le secteur. Dates à l\'année près ; à vérifier, ça bouge vite.</p><ol class="tl">' + CHRONO.map(function (c) {
        return '<li><span class="tl-y">' + esc(String(c.y)) + '</span><div><b>' + esc(c.t) + '</b><p>' + esc(c.d) + '</p>' + X.words(c.m, 'all') + '</div></li>';
      }).join('') + '</ol>']];
  }
  /* ---------- carte des liens ---------- */
  function nb(t) { return esc(t).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } // pas de « ? » ni de guillemet seul en début de ligne
  function viewCarte(X) {
    var read = X.stats().lk || {}, n = LIENS.filter(function (c) { return read[c.id]; }).length;
    return [top('lobby', '🗺️ Carte des liens'),
      ['cintro', 'panel', '<p class="hint">Dix histoires qui relient les notions entre elles. Chacune part d\'une question simple, explique chaque mot en clair, puis dit pourquoi une étape entraîne la suivante. Aucun prérequis.</p><div class="bar"><i style="width:' + Math.round(100 * n / Math.max(1, LIENS.length)) + '%"></i></div><p class="hint">' + n + ' comprise' + (n > 1 ? 's' : '') + ' sur ' + LIENS.length + '</p>'],
      ['clist', 'actions', LIENS.map(function (c, i) {
        return '<button class="btn simbtn" data-act="lien" data-id="' + c.id + '"><span>' + (read[c.id] ? '✓ ' : (i + 1) + '. ') + nb(c.q) + '</span><small>' + nb(c.s[0].c) + ' → … → ' + nb(c.s[c.s.length - 1].c) + ' · ' + c.s.length + ' étapes</small></button>';
      }).join('')]];
  }
  function viewLien(X) {
    var lk = X.ui.lk, c = lk && byId(LIENS, lk.id); if (!c) return viewCarte(X);
    var at = LIENS.indexOf(c), n = c.s.length, read = (X.stats().lk || {})[c.id];
    var secs = [top('carte', 'Chaîne ' + (at + 1) + '/' + LIENS.length)];
    secs.push(['lh' + c.id, 'panel lkhead', '<small class="lkk">La question</small><h2>' + nb(c.q) + '</h2>' +
      '<small class="lkk">L\'histoire en clair</small><p class="lki">' + nb(c.i) + '</p>' +
      '<div class="fact say"><b>🖼️ L\'image à garder en tête</b><p>' + nb(c.ana) + '</p></div>']);
    secs.push(['lp' + c.id, 'panel lkpath', '<small class="lkk">Le chemin en ' + n + ' étapes</small><ol>' + c.s.map(function (m) { return '<li>' + nb(m.c) + '</li>'; }).join('') + '</ol><p class="hint">Chaque étape est expliquée ci-dessous, avec la raison qui mène à la suivante.</p>']);
    secs.push(['ls' + c.id, 'lksteps', c.s.map(function (m, j) {
      return '<div class="lknode"><span class="lkn">' + (j + 1) + '</span><h3>' + nb(m.c) + '</h3><p><b>En clair :</b> ' + nb(m.d) + '</p><p class="fx">👉 <b>Exemple :</b> ' + nb(m.x) + '</p></div>' +
        (j < n - 1 ? '<div class="lkwhy"><small>↓ Pourquoi cela mène à « ' + nb(c.s[j + 1].c) + ' »</small><p>' + nb(m.w) + '</p></div>' : '');
    }).join('')]);
    secs.push(['lf' + c.id, 'panel lkfin', '<small class="lkk">🎯 Ce que ça change pour toi</small><p class="lki">' + nb(c.fin) + '</p><div class="fact say"><b>💬 Comment le dire en réunion</b><p>« ' + nb(c.r) + ' »</p></div>']);
    secs.push(['la' + c.id, 'actions', '<button class="btn big primary" data-act="lienok"><span>' + (read ? 'Chaîne suivante ➜' : '✓ J\'ai compris') + '</span><small>' + (read ? 'déjà comprise' : 'et je passe à la suivante') + '</small></button><button class="btn" data-act="go" data-s="carte"><span>Toutes les chaînes</span></button>']);
    return secs;
  }

  /* ---------- simulation de réunion ---------- */
  function verdict(p) { return p >= 85 ? 'Tu passes pour un insider.' : p >= 60 ? 'Crédible, avec quelques flottements.' : p >= 35 ? 'On a senti que tu récitais.' : 'Tu t\'es fait balader : relis les explications et retente.'; }
  function viewReunions(X) {
    var best = X.stats().sim || {};
    return [top('lobby', '🤝 Simulations de réunion'),
      ['rintro', 'panel', '<p class="hint">Un dialogue, deux répliques possibles à chaque fois : l\'une te rend crédible, l\'autre sonne « expert » sans l\'être.</p>'],
      ['rlist', 'actions', SIMS.map(function (s) {
        var w = WHO[s.who] || ['🗣️', ''];
        return '<button class="btn simbtn" data-act="sim" data-id="' + s.id + '"><span>' + w[0] + ' ' + esc(s.t) + '</span><small>' + w[1] + ' · ' + s.steps.length + ' répliques' + (best[s.id] != null ? ' · crédibilité ' + best[s.id] + ' %' : '') + '</small></button>';
      }).join('')]];
  }
  function viewReunion(X) {
    var sm = X.ui.sim, s = sm && byId(SIMS, sm.id); if (!s) return viewReunions(X);
    var w = WHO[s.who] || ['🗣️', 'Interlocuteur'], n = s.steps.length, secs = [top('reunions', w[0] + ' ' + esc(s.t))];
    var pct = function (score, steps) { return steps ? Math.round(100 * score / (2 * steps)) : 100; };
    if (sm.i >= n) {
      var p = pct(sm.score, n);
      secs.push(['rend', 'panel simend', '<p class="cred-n">' + p + ' %</p><p class="cred-l">de crédibilité</p><p class="cred-v">' + verdict(p) + '</p>' + (sm.gain ? '<p class="hint">+' + X.lire(sm.gain) + ' dans ton passeport</p>' : '')]);
      secs.push(['rrecap', 'panel', '<h2>Ce qu\'il fallait dire</h2><ol class="recap">' + s.steps.map(function (stp, j) {
        var b = stp.o.filter(function (o) { return o.s === 2; })[0], mine = stp.o[sm.log[j]];
        return '<li class="' + (mine && mine.s === 2 ? 'ok' : mine && mine.s === 1 ? 'mid' : 'ko') + '"><p class="rq">' + esc(stp.say) + '</p><p class="ra">' + esc(b.t) + '</p><p class="re">' + esc(b.fb) + '</p></li>';
      }).join('') + '</ol>']);
      secs.push(['ract', 'actions', '<button class="btn big primary" data-act="sim" data-id="' + s.id + '"><span>🔁 Rejouer cette réunion</span></button><button class="btn" data-act="go" data-s="reunions"><span>Autres réunions</span></button>']);
      return secs;
    }
    var stp = s.steps[sm.i], picked = sm.pick != null;
    secs.push(['rg', 'simhead', '<div class="gauge"><span>Crédibilité</span><div class="bar"><i style="width:' + pct(sm.score, sm.i + (picked ? 1 : 0)) + '%"></i></div><b>' + (sm.i + 1) + '/' + n + '</b></div>' + (sm.i === 0 ? '<p class="ctx">' + esc(s.ctx) + '</p>' + X.words(s.m, 'all') : '')]);
    secs.push(['rs' + sm.i, 'bubble', '<small>' + w[0] + ' ' + w[1] + '</small><p>« ' + esc(stp.say) + ' »</p>']);
    secs.push(['ro' + sm.i, 'answers long sim', sm.ord.map(function (oi, i) {
      var o = stp.o[oi], cls = 'ans a' + i;
      if (picked) cls += o.s === 2 ? ' good' : oi === sm.pick ? (o.s === 1 ? ' mid' : ' bad') : ' dim';
      if (picked && oi === sm.pick) cls += ' sel';
      return '<button class="' + cls + '" data-act="simpick" data-o="' + oi + '"' + (picked ? ' disabled' : '') + '><span class="letter">' + 'AB'[i] + '</span><span class="txt">' + esc(o.t) + '</span></button>';
    }).join('')]);
    var mine = picked ? stp.o[sm.pick] : null, best = stp.o.filter(function (o) { return o.s === 2; })[0];
    // les deux blocs existent dès le départ (vides) : l'écran ne saute pas quand on choisit
    secs.push(['rf' + sm.i, 'under', !picked ? '' : '<div class="result ' + (mine.s === 2 ? 'good' : 'bad') + '"><b>' + (mine.s === 2 ? '✓ Crédible' : mine.s === 1 ? '≈ Correct, mais il y avait mieux' : '✗ Ça te décrédibilise') + '</b></div>' +
        '<div class="fact"><b>Ta réplique</b><p>' + esc(mine.fb) + '</p></div>' + (mine.s === 2 ? '' : '<div class="fact say"><b>💬 La bonne réplique</b><p>« ' + esc(best.t) + ' »</p><p>' + esc(best.fb) + '</p></div>') + X.words(stp.m, false)]);
    secs.push(['rn' + sm.i, 'next', !picked ? '' : '<button class="btn big primary" data-act="simnext"><span>' + (sm.i + 1 >= n ? 'Voir ma crédibilité 🏁' : 'Suite ➜') + '</span></button>']);
    return secs;
  }

  /* ---------- démonte le pitch ---------- */
  function viewPitchs(X) {
    var best = X.stats().pit || {};
    return [top('lobby', '🚩 Démonte le pitch'),
      ['pintro2', 'panel', '<p class="hint">Chaque pitch (startups inventées) contient 3 phrases fausses ou douteuses. Trouve-les, puis lis la question qu\'il aurait fallu poser.</p>'],
      ['plist', 'actions', PITCHS.map(function (p) {
        return '<button class="btn simbtn" data-act="pitch" data-id="' + p.id + '"><span>🚩 ' + esc(p.n) + '</span><small>' + esc(p.tag) + (best[p.id] != null ? ' · ' + best[p.id] + '/3 trouvées' : '') + '</small></button>';
      }).join('')]];
  }
  function viewPitch(X) {
    var pt = X.ui.pit, p = pt && byId(PITCHS, pt.id); if (!p) return viewPitchs(X);
    var secs = [top('pitchs', '🚩 ' + esc(p.n))], found = 0;
    secs.push(['ph', 'panel', '<p class="ctx"><b>' + esc(p.n) + '</b>, ' + esc(p.tag) + '.</p>' + X.words(p.m, 'all') + '<p class="hint">' + (pt.done ? 'Les 3 phrases à démonter, et la question à poser à chaque fois.' : 'Touche les 3 phrases fausses ou douteuses.') + '</p>']);
    secs.push(['pl', 'plines', p.lines.map(function (l, i) {
      var sel = pt.sel.indexOf(i) >= 0, cls = 'pline' + (sel ? ' sel' : ''), extra = '';
      if (pt.done) {
        if (l.bad && sel) { cls += ' found'; found++; } else if (l.bad) cls += ' missed'; else if (sel) cls += ' wrong'; else cls += ' fine';
        if (l.bad) extra = '<span class="pwhy"><b>' + (sel ? '✓ Bien vu' : '✗ Tu l\'as laissée passer') + '</b> ' + esc(l.why) + '</span><span class="pask">❓ ' + esc(l.ask) + '</span>';
        else if (sel) extra = '<span class="pwhy"><b>Fausse alerte</b> ' + esc(l.why || 'Cette phrase tient la route.') + '</span>';
      }
      return '<button class="' + cls + '" data-act="pitline" data-i="' + i + '"' + (pt.done ? ' disabled' : '') + '><span class="ptxt">« ' + esc(l.t) + ' »</span>' + extra + '</button>';
    }).join('')]);
    if (pt.done) {
      secs.push(['pres', 'panel simend', '<p class="cred-n">' + found + '/3</p><p class="cred-v">' + (found === 3 ? 'Pitch démonté. Rien ne t\'échappe.' : found === 2 ? 'Presque : une affirmation est passée.' : found === 1 ? 'Deux affirmations douteuses sont passées.' : 'Le founder repart avec ton chèque.') + '</p>' + (pt.gain ? '<p class="hint">+' + X.lire(pt.gain) + ' dans ton passeport</p>' : '')]);
      secs.push(['pact', 'actions', '<button class="btn big primary" data-act="go" data-s="pitchs"><span>Un autre pitch</span></button><button class="btn" data-act="pitch" data-id="' + p.id + '"><span>🔁 Rejouer celui-ci</span></button>']);
    } else {
      secs.push(['pok', 'next', '<button class="btn big primary" data-act="pitok"' + (pt.sel.length === 3 ? '' : ' disabled') + '><span>' + (pt.sel.length === 3 ? 'Démonter le pitch 🔨' : pt.sel.length + '/3 phrases choisies') + '</span></button>']);
    }
    return secs;
  }

  /* ---------- actions ---------- */
  var acts = {
    stage: function (el, X) {
      var s = null; stages(X).forEach(function (x) { if (x.key === el.dataset.k) s = x; });
      if (!s) return;
      if (!s.open) { X.toast(s.n < 3 ? 'Cette étape n\'a pas encore de questions.' : 'Valide d\'abord l\'étape précédente.'); return; }
      X.launch({ mode: 'parcours', themes: [s.t.id], diff: s.d, n: 10, dur: X.DUR, sg: s.key });
    },
    boss: function (el, X) { X.launch({ mode: 'boss', themes: X.PLAYT.map(function (t) { return t.id; }), diff: 3, n: 12, dur: X.DUR }); }, // l'examen final : les questions Insider de tous les thèmes
    deck: function (el, X) { openDeck(X, el.dataset.d, el.dataset.t || null, false); X.SFX.tap(); X.go('deck'); },
    fcth: function (el, X) { var fc = X.ui.fc; openDeck(X, fc.d, el.dataset.t || null, fc.list); X.SFX.tap(); X.go('deck'); },
    fclist: function (el, X) { X.ui.fc.list = !X.ui.fc.list; X.SFX.tap(); X.go('deck'); },
    flip: function (el, X) { X.ui.fc.flip = !X.ui.fc.flip; X.SFX.tap(); X.tick(); },
    fcnext: function (el, X) {
      var fc = X.ui.fc, items = deckItems(fc), x = items[fc.ord[fc.i]], st = X.stats(), key = fcKey(fc.d, x);
      st.fc = st.fc || {};
      if (el.dataset.k === '1') { if (!st.fc[key]) { st.fc[key] = 1; X.gain(st, 5); } else X.save(st); fc.i++; }
      else { delete st.fc[key]; X.save(st); fc.ord.push(fc.ord.splice(fc.i, 1)[0]); if (fc.ord.length === 1) fc.i = 0; } // à revoir : elle repart en fin de paquet
      fc.flip = false; X.SFX.tap(); X.tick();
    },
    sim: function (el, X) {
      var s = byId(SIMS, el.dataset.id); if (!s) return;
      X.ui.sim = { id: s.id, i: 0, score: 0, pick: null, ord: X.shuffle(s.steps[0].o.map(function (o, i) { return i; })), log: [], gain: 0 };
      X.SFX.go(); X.go('reunion');
    },
    simpick: function (el, X) {
      var sm = X.ui.sim, s = byId(SIMS, sm.id), o = s.steps[sm.i].o[+el.dataset.o];
      if (sm.pick != null) return;
      sm.pick = +el.dataset.o; sm.score += o.s; sm.log[sm.i] = sm.pick;
      if (o.s === 2) { X.SFX.ok(); X.buzz(40); } else if (o.s === 0) { X.SFX.bad(); X.buzz([60, 60, 120]); } else X.SFX.tap();
      X.tick();
    },
    simnext: function (el, X) {
      var sm = X.ui.sim, s = byId(SIMS, sm.id);
      sm.i++; sm.pick = null; sm.ord = sm.i < s.steps.length ? X.shuffle(s.steps[sm.i].o.map(function (o, i) { return i; })) : [];
      if (sm.i >= s.steps.length) { // fin : on garde le meilleur score, et seule la progression rapporte des lires
        var st = X.stats(), p = Math.round(100 * sm.score / (2 * s.steps.length)), old = (st.sim || {})[s.id] || 0;
        st.sim = st.sim || {};
        if (p > old) { st.sim[s.id] = p; sm.gain = (p - old) * 3; X.gain(st, sm.gain); } else if (st.sim[s.id] == null) { st.sim[s.id] = p; X.save(st); }
        if (p >= 85) X.confetti();
        X.SFX.win();
      } else X.SFX.tap();
      X.go('reunion');
    },
    lien: function (el, X) {
      if (!byId(LIENS, el.dataset.id)) return;
      X.ui.lk = { id: el.dataset.id }; X.SFX.tap(); X.go('lien');
    },
    lienok: function (el, X) { // « J'ai compris » : la chaîne est cochée (quelques lires la première fois), puis on ouvre la prochaine pas encore comprise
      var c = byId(LIENS, X.ui.lk.id), st = X.stats(), at = LIENS.indexOf(c), nx = null, i;
      st.lk = st.lk || {};
      if (!st.lk[c.id]) { st.lk[c.id] = 1; X.gain(st, 30); X.SFX.ok(); } else X.SFX.tap();
      for (i = 1; i <= LIENS.length && !nx; i++) { var o = LIENS[(at + i) % LIENS.length]; if (!st.lk[o.id]) nx = o; }
      if (!nx) { if (LIENS.every(function (o) { return st.lk[o.id]; }) && !X.ui.lkAll) { X.ui.lkAll = 1; X.confetti(); X.toast('Les ' + LIENS.length + ' chaînes sont comprises 🎓'); } X.go('carte'); return; }
      X.ui.lk = { id: nx.id }; X.go('lien');
    },
    pitch: function (el, X) {
      if (!byId(PITCHS, el.dataset.id)) return;
      X.ui.pit = { id: el.dataset.id, sel: [], done: false, gain: 0 };
      X.SFX.go(); X.go('pitch');
    },
    pitline: function (el, X) {
      var pt = X.ui.pit, i = +el.dataset.i, at = pt.sel.indexOf(i);
      if (pt.done) return;
      if (at >= 0) pt.sel.splice(at, 1); else if (pt.sel.length < 3) pt.sel.push(i); else { X.toast('3 phrases maximum : retire-en une pour en choisir une autre.'); return; }
      X.SFX.tap(); X.tick();
    },
    pitok: function (el, X) {
      var pt = X.ui.pit, p = byId(PITCHS, pt.id), found = pt.sel.filter(function (i) { return p.lines[i].bad; }).length;
      var st = X.stats(), old = (st.pit || {})[p.id] || 0;
      st.pit = st.pit || {};
      if (found > old) { st.pit[p.id] = found; pt.gain = (found - old) * 100; X.gain(st, pt.gain); } else if (st.pit[p.id] == null) { st.pit[p.id] = found; X.save(st); }
      pt.done = true;
      if (found === 3) { X.SFX.win(); X.confetti(); } else if (found) X.SFX.ok(); else X.SFX.bad();
      X.go('pitch');
    }
  };

  OUH.ext = {
    lobby: lobby, endInfo: endInfo, acts: acts,
    screens: { parcours: viewParcours, fiches: viewFiches, deck: viewDeck, chrono: viewChrono, carte: viewCarte, lien: viewLien, reunions: viewReunions, reunion: viewReunion, pitchs: viewPitchs, pitch: viewPitch }
  };
})();
