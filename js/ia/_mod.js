/* Ouhmitalie — module « Artificial intelligence ».
   Même moteur que le jeu Italie : ce fichier ne fait que déclarer le contenu (thèmes, niveaux, réglages).
   La progression, les réglages et le salon du module sont rangés à part (préfixe `ls`), sans toucher à ceux du jeu Italie. */
(function (root) {
  var OUH = (root.OUH = root.OUH || {});
  OUH.IA = OUH.IA || {};
  OUH.MOD = {
    id: 'ia',
    ls: 'ouh.ia.',
    title: 'Ouhmitalie · Artificial intelligence',
    short: 'AI',
    tagline: 'Module <b>Artificial intelligence</b> : parler IA d\'égal à égal',
    back: ['./', '🇮🇹 Jeu Italie'],
    themes: [
      { id: 'grilles', name: 'Les 7 grilles de lecture', emoji: '🧵', col: '#FFD35C' },
      { id: 'fabrication', name: 'Fabrication d\'un modèle', emoji: '🏭', col: '#F2B45C' },
      { id: 'raisonnement', name: 'Raisonnement, RL & evals', emoji: '🧠', col: '#B9A2FF' },
      { id: 'agents', name: 'Agents & produits', emoji: '🤖', col: '#5FD0DD' },
      { id: 'marche', name: 'Économie & paysage', emoji: '💰', col: '#7FD98B' },
      { id: 'frontiere', name: 'Frontière : AGI & sécurité', emoji: '🔭', col: '#FF9CC2' },
      { id: 'boss', name: 'Boss final', emoji: '👑', col: '#FF8B80', boss: true } // hors parties rapides et sur mesure
    ],
    diff: ['', 'Débutant', 'Initié', 'Insider'],
    dur: 45,                                   // secondes par question : il y a plus à lire que dans le jeu Italie
    durs: [[30, '30 s ⚡'], [45, '45 s'], [90, '90 s 🧘']],
    reveal: 600000,                            // on laisse le temps de lire l'explication : pas de passage automatique avant 10 min
    sr: [10, 1440, 4320, 10080],               // répétition espacée : une question ratée revient après 10 min, puis 1, 3 et 7 jours après chaque réussite
    grilles: {
      bitter: 'The Bitter Lesson', scaling: 'Scaling', verif: 'On progresse vite là où l\'on peut vérifier', jagged: 'Jagged frontier',
      couts: 'Effondrement des coûts', goodhart: 'Goodhart', demain: 'Construire pour le modèle de dans 6 à 12 mois'
    },
    confetti: ['🤖', '🎉', '⭐', '🧠', '⚡', '🚀', '📈']
  };
})(typeof window !== 'undefined' ? window : globalThis);
