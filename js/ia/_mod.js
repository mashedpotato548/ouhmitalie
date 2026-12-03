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
      { id: 'bases', name: 'Les bases', emoji: '🧭', col: '#FFD35C' },
      { id: 'fabrication', name: 'Fabriquer un modèle', emoji: '🏭', col: '#F2B45C' },
      { id: 'raisonnement', name: 'Raisonnement & évaluation', emoji: '🧠', col: '#B9A2FF' },
      { id: 'agents', name: 'Agents & produits', emoji: '🤖', col: '#5FD0DD' },
      { id: 'marche', name: 'Économie & acteurs', emoji: '💰', col: '#7FD98B' },
      { id: 'frontiere', name: 'Frontière, sécurité & société', emoji: '🔭', col: '#FF9CC2' }
    ], // une notion = une question : pas de banque à part pour le boss final, il pioche dans tous les thèmes
    diff: ['', 'Débutant', 'Initié', 'Insider'],
    dur: 0,                                    // pas de chrono : on prend le temps de lire et de réfléchir (le jeu Italie garde le sien)
    durs: [],
    reveal: 600000,                            // on laisse le temps de lire l'explication : pas de passage automatique avant 10 min
    sr: [10, 1440, 4320, 10080],               // répétition espacée : une question ratée revient après 10 min, puis 1, 3 et 7 jours après chaque réussite
    confetti: ['🤖', '🎉', '⭐', '🧠', '⚡', '🚀', '📈']
  };
})(typeof window !== 'undefined' ? window : globalThis);
