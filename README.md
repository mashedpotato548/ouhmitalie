<p align="center"><img src="assets/logo.svg" alt="Ouhmitalie" width="420"></p>

# Ouhmitalie

Le quiz de la famille pour Rome, Venise et Florence — façon « Qui veut gagner des millions… de lires ? ».
Chacun joue sur son téléphone, en direct : même question, même chrono, scores visibles par tous.

- **324 questions** en français, 9 thèmes, 3 niveaux, chacune avec son « Le savais-tu ? »
- **Petits bonhommes** avec les têtes d'Ali, Simo et Mona (et de tout joueur ajouté, photo ou emoji)
- **Passeport** : les lires gagnées font monter en grade (Touriste → Pizzaiolo → Gondolier → … → Empereur), chaque grade débloque un costume, et chaque thème a son tampon 🥉🥈🥇
- **Aucun serveur, aucun compte, aucun build** : ce sont de simples fichiers statiques

## Mettre le jeu en ligne (gratuit, 2 minutes)

Le jeu est un site statique : il suffit de publier le dossier tel quel. Deux possibilités.

**A. GitHub Pages** (demande un dépôt *public* avec un compte GitHub gratuit)

1. `Settings` → `General` → tout en bas `Change repository visibility` → `Public`
2. `Settings` → `Pages` → *Source* : `Deploy from a branch` → choisir la branche qui contient le jeu, dossier `/ (root)` → `Save`
3. Une minute plus tard, le jeu est sur `https://<ton-pseudo>.github.io/ouhmitalie/`

> Attention : avec un dépôt public, tout son contenu devient visible. Le jeu n'a besoin que des têtes recadrées de `assets/heads/` :
> ne dépose pas de photos entières dans le dépôt.

**B. Garder le dépôt privé** — Netlify, Cloudflare Pages ou Vercel (offres gratuites)

1. Créer un compte gratuit, `Add new site` / `Import project` → connecter GitHub → choisir ce dépôt
2. *Build command* : laisser vide · *Publish directory* : `/` (la racine)
3. `Deploy` : le service donne une adresse du type `https://ouhmitalie.netlify.app`

Ensuite, envoie l'adresse à tout le monde. Sur le téléphone : menu du navigateur → **« Ajouter à l'écran d'accueil »** pour avoir l'icône comme une appli.

## Jouer

1. Chacun ouvre le lien et touche sa tête (ou **＋ Ajouter** pour un nouveau joueur : prénom + photo ou emoji).
2. Tout le monde se retrouve dans le **salon**. N'importe qui lance la partie : elle démarre sur tous les téléphones.
   - **⚡ Partie rapide** : 10 questions, tous les thèmes, de plus en plus difficiles
   - **🎛️ Sur mesure** : thèmes, niveau (facile / moyen / difficile / progressif / mélangé), 5 à 20 questions, 12 à 30 s
   - **🔁 Mes erreurs** : rejoue les questions que tu as ratées
3. À chaque question : 4 réponses, un chrono commun. Puis la bonne réponse, qui a répondu quoi, et l'explication.
   La question suivante arrive quand tout le monde a touché « Question suivante » (ou après 45 s).

**Points (en lires)** : 100 / 200 / 300 selon le niveau, + jusqu'à 50 % de bonus de rapidité, + bonus de série (25 lires par bonne réponse d'affilée, 100 max).
**Questions doubles** : à chaque partie, le jeu tire au sort environ une question sur cinq qui compte ×2 pour tout le monde (annoncée par ⭐).

Bon à savoir :
- Pas de réseau ? Le jeu marche en **solo hors ligne** une fois la page chargée.
- Un téléphone qui se verrouille ou quitte la page ne bloque pas les autres ; on reprend la partie en rouvrant la page.
- Par défaut tout le monde est dans le salon `OUHMI`. « Changer de salon » permet de choisir un autre code (à partager).
- **Les points sont gardés d'un jour à l'autre**, sans compte : le passeport (lires, rang, tampons, erreurs à revoir) est enregistré dans le navigateur de chaque téléphone. Il faut donc rejouer depuis le même téléphone et le même navigateur ; la navigation privée ne garde rien, et effacer les données du navigateur efface le passeport. « Remettre mes stats à zéro », en bas du passeport, efface celui du joueur sur cet appareil.
- **Pas de redite** : le jeu retient les questions déjà posées à chaque joueur et sert d'abord celles qu'aucun joueur présent n'a encore eues (environ 32 parties de 10 questions avant la première redite). Cette mémoire est gardée même après une remise à zéro des stats ; seul le mode « Mes erreurs » repose volontairement des questions.
- Le numéro de version est affiché en bas de l'accueil ; toucher la pastille « ● En direct » montre l'état de la connexion.

## Module « Artificial intelligence »

Un second jeu sur le même moteur, à l'adresse `…/ouhmitalie/ia.html` (lien « 🤖 Module IA » en bas de l'accueil). Objectif : parler d'IA d'égal à égal avec des founders, des investisseurs et des clients, sans background technique. Sa progression, ses réglages et son salon sont rangés à part : rien ne se mélange avec le jeu Italie.

- **Contenu** : 6 thèmes (les bases, fabriquer un modèle, raisonnement et évaluation, agents et produits, économie et acteurs, frontière/sécurité/société), 3 niveaux (Débutant, Initié, Insider), environ 300 questions. **Une notion = une question** : aucune notion n'est traitée deux fois, chaque question apprend quelque chose de nouveau (le programme est vérifié par le champ `k`, unique).
- **Pour un débutant complet** : 2 réponses proposées, textes courts, et chaque mot technique est expliqué (« 📖 Les mots » après la réponse ; « 📖 Un mot inconnu ? » pendant la question quand l'aide ne donne pas la réponse). La liste des mots à toujours expliquer est dans `tools/jargon-ia.js` et le contrôle est automatique.
- **Formats** : QCM, vrai/faux piège, à relier, à remettre dans l'ordre, « la bonne question à poser », « repère l'erreur dans ce pitch », « deux experts ne sont pas d'accord », ordre de grandeur. Après chaque réponse : les mots, l'explication et la phrase « Comment le dire en réunion ».
- **Modes** : Parcours (18 étapes, 7 bonnes réponses sur 10 pour valider), Partie rapide, Révisions, Simulations de réunion (score de crédibilité), Démonte le pitch (3 phrases douteuses à trouver), Fiches (glossaire, idées reçues, ordres de grandeur, chronologie), Carte des liens (10 chaînes de cause à effet : chaque notion est définie en clair avec un exemple, et chaque lien entre deux notions est expliqué), Boss final (12 questions Insider tirées de tous les thèmes).
- **Pas de chrono** : on prend le temps de lire et de réfléchir ; les points ne dépendent pas de la vitesse. À plusieurs, la réponse s'affiche quand tout le monde a répondu (un bouton permet de ne pas attendre un joueur qui traîne, au bout de 20 s). Le jeu Italie garde son chrono.
- **Répétition espacée** : une question ratée revient 10 minutes plus tard, reformulée, puis 1, 3 et 7 jours après chaque réussite. Les révisions mélangent les thèmes.
- **Fiabilité** : les chiffres et l'état du marché sont des ordres de grandeur datés. À vérifier, ça bouge vite.

Les contenus sont dans `js/ia/` (le format de chaque fichier est contrôlé par `node tools/validate-ia.js`) ; les écrans propres au module sont dans `js/ia/ecrans.js`.

## Ajouter ou corriger des questions

Les questions sont dans `js/questions/<thème>.js`, une ligne par question :

```js
{ id:"va37", d:2, q:"La question ?", a:["La BONNE réponse","Fausse","Fausse","Fausse"], e:"L'explication affichée après la réponse." },
```

- `id` unique, `d` = 1 (facile), 2 (moyen) ou 3 (difficile)
- la **première** réponse est toujours la bonne (le jeu mélange l'ordre à l'affichage)
- vérifier ensuite avec `node tools/validate.js`

## Comment ça marche

- `index.html`, `css/`, `js/` : le jeu, en JavaScript simple, sans dépendance à installer.
- **Temps réel sans serveur** (`js/net.js`) : chaque téléphone publie son état (réponses, « prêt », costume) sur des brokers MQTT publics et gratuits (EMQX, HiveMQ, Eclipse, Mosquitto), quatre en parallèle pour la fiabilité : un seul joignable suffit. Toucher la pastille « ● En direct » indique à combien de serveurs le téléphone est relié. Les messages sont chiffrés (AES-GCM) avec une clé dérivée du code du salon.
- Les scores sont recalculés à l'identique sur chaque téléphone à partir des réponses de chacun.
- `vendor/paho-mqtt-min.js` : client MQTT Eclipse Paho (licence EPL/EDL). Polices Titan One et Nunito (licence OFL).
