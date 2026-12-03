/* Artificial intelligence — pitchs à démonter (startups fictives, 3 phrases fausses ou trompeuses par pitch) */
OUH.IA = OUH.IA || {};
OUH.IA.pitchs = [
  { id: "p01", n: "Clauzette", tag: "un agent qui rédige les contrats commerciaux des PME",
    lines: [
      { t: "Les PME signent chaque année des contrats commerciaux sans juriste, faute de budget : c'est notre marché.", why: "Un segment précis, mal servi par les cabinets d'avocats : un bon point de départ." },
      { t: "Nous avons développé notre propre modèle juridique, Clauzette-1 : c'est notre principal actif technologique.", bad: 1, why: "Derrière « Clauzette-1 », il y a le modèle d'un grand lab appelé par API, avec des consignes. Le dire « propre », c'est cacher une dépendance : le fournisseur fixe le prix et peut lancer la même fonction.", ask: "Avez-vous entraîné ce modèle vous-mêmes, ou appelez-vous celui d'un lab ? Que se passe-t-il s'il double ses prix ?" },
      { t: "Pour chaque contrat, le modèle va chercher ses clauses dans une bibliothèque validée par nos avocats partenaires.", why: "Aller chercher des clauses validées au moment de rédiger : la bonne façon d'apporter un contenu fiable." },
      { t: "Résultat : zéro hallucination, et nous le garantissons par contrat.", bad: 1, why: "Un modèle produit du plausible, pas du vérifié. Une bibliothèque de clauses réduit les inventions sans les supprimer : il peut mal recopier ou combler un vide. Zéro est une promesse intenable.", ask: "Quel taux d'erreur mesurez-vous, sur combien de contrats relus, et qui paie quand une erreur passe ?" },
      { t: "Chaque clause est juste à 97 % : nos contrats de 30 clauses sont donc fiables à 97 %.", bad: 1, why: "Les erreurs s'additionnent : 97 % par clause sur 30 clauses, c'est environ 40 % de contrats sans aucun défaut. Le chiffre utile est la fiabilité du contrat entier.", ask: "Sur 100 contrats complets relus par un avocat, combien n'ont aucun défaut ?" },
      { t: "Chaque clause renvoie à sa source dans la bibliothèque : le dirigeant peut la vérifier d'un clic.", why: "Des sources vérifiables : le meilleur filet contre les inventions du modèle." },
      { t: "Au-delà de 50 000 euros d'enjeu, un avocat partenaire relit le contrat, en supplément.", why: "Un humain valide là où l'erreur coûte le plus cher : la bonne place pour la relecture." }
    ] },

  { id: "p02", n: "Pierrolune", tag: "estimations et annonces pour les agences immobilières",
    m: [["date de coupure", "Moment où s'arrêtent les données d'entraînement d'un modèle : il ignore tout ce qui s'est passé après."]],
    lines: [
      { t: "Une agence passe des heures à rédiger des annonces et à préparer des estimations : nous automatisons le premier jet.", why: "Une tâche répétitive où un brouillon à relire fait gagner du temps." },
      { t: "Notre modèle connaît les prix du marché d'aujourd'hui, rue par rue, sans aucune mise à jour.", bad: 1, why: "Un modèle ignore tout ce qui suit la fin de ses données d'entraînement (sa date de coupure), souvent vieille de plusieurs mois. Pour des prix du jour, il faut le brancher sur une base de ventes récentes.", ask: "D'où viennent les prix récents : d'une base de ventes interrogée en direct, ou de la mémoire du modèle ?" },
      { t: "Pour chaque estimation, l'outil interroge la base publique des ventes récentes et affiche les biens comparables retenus.", why: "Des données vérifiables et des comparables visibles : le conseiller de l'agence peut discuter le résultat." },
      { t: "Douze agents spécialisés collaborent sur chaque estimation : c'est ce qui la rend plus juste.", bad: 1, why: "Le nombre d'agents n'est pas une qualité : chacun ajoute du coût, du délai et des risques de mauvaise transmission. Plusieurs agents servent à mener des recherches en parallèle, pas à garantir la justesse.", ask: "Sur les mêmes ventes réelles, quelle erreur moyenne avec douze agents, et avec un seul ?" },
      { t: "Quand le modèle se dit sûr à 90 %, son estimation tombe juste neuf fois sur dix.", bad: 1, why: "Les modèles sont souvent trop sûrs d'eux : la confiance qu'ils affichent ne correspond pas forcément à leur taux de réussite. Ça se mesure, en comparant les estimations aux prix de vente réels.", ask: "Avez-vous comparé ces « 90 % » aux prix de vente réels, et sur combien de biens ?" },
      { t: "L'annonce générée est relue par un conseiller de l'agence, qui reste responsable de ce qui est publié.", why: "Un humain valide avant publication : indispensable, une annonce engage l'agence." },
      { t: "Nous facturons 49 euros par mois et par agence, sans engagement.", why: "Un prix simple, adapté à de petites structures." }
    ] },

  { id: "p03", n: "Crayonade", tag: "aide les professeurs à corriger et accompagne les élèves",
    m: [["modèle juge", "Modèle chargé de noter les réponses d'un autre modèle, à la place d'un humain."], ["complaisance", "Tendance d'un modèle à flatter et à donner raison à l'utilisateur (en anglais : sycophancy)."]],
    lines: [
      { t: "Un professeur de lycée corrige des centaines de copies par trimestre : nous préparons une première correction qu'il valide.", why: "Le professeur garde la note finale : l'outil fait gagner du temps sans décider à sa place." },
      { t: "Notre détecteur repère à 99 % les devoirs écrits par une IA : c'en est fini de la triche.", bad: 1, why: "Les détecteurs de texte IA se trompent souvent et accusent à tort, notamment les élèves qui écrivent dans une langue apprise. OpenAI a retiré son propre détecteur en 2023, faute de fiabilité.", ask: "Combien d'accusations à tort sur de vraies copies d'élèves, et que se passe-t-il pour l'élève accusé ?" },
      { t: "Pour vérifier nos corrections, un second modèle les note : 9,2 sur 10 en moyenne.", bad: 1, why: "Un modèle juge est rapide mais biaisé : il préfère les réponses longues et celles qui lui ressemblent. Sans comparaison avec de vrais professeurs, ce 9,2 ne prouve rien.", ask: "Quel écart entre vos corrections et celles de professeurs, sur des copies notées à l'aveugle ?" },
      { t: "Chaque remarque cite le passage de la copie et le critère du barème concerné.", why: "Une correction rattachée au barème se vérifie vite et se conteste facilement." },
      { t: "Notre tuteur encourage toujours l'élève et valide ses raisonnements : les élèves l'adorent.", bad: 1, why: "Les modèles ont tendance à donner raison à l'utilisateur, par complaisance. Un tuteur qui valide un raisonnement faux fait plaisir et n'apprend rien : il doit savoir dire « regarde cette étape ».", ask: "Que fait votre tuteur quand un élève affirme une réponse fausse avec assurance ? L'avez-vous testé ?" },
      { t: "Les copies sont anonymisées avant traitement et ne servent pas à entraîner de modèle.", why: "Des données d'élèves mineurs exigent ce niveau de précaution." },
      { t: "Licence par établissement, avec une demi-journée de formation pour les équipes.", why: "Accompagner les enseignants compte autant que l'outil lui-même." }
    ] },

  { id: "p04", n: "Crédiloupe", tag: "analyse les dossiers de crédit des PME pour les banques régionales",
    m: [["ARR", "Revenu récurrent annuel : ce qu'une startup facture chaque année grâce à des abonnements signés."]],
    lines: [
      { t: "Un analyste crédit passe des heures à extraire les chiffres des bilans : notre outil les structure en quelques minutes.", why: "Extraire et structurer des documents : l'un des usages qui rapportent déjà en entreprise." },
      { t: "À chaque refus, le modèle détaille son raisonnement : c'est la vraie raison de sa décision, prête pour le régulateur.", bad: 1, why: "Le raisonnement affiché par un modèle est une explication plausible, pas une trace garantie de ce qui a causé sa réponse. Pour justifier un refus de crédit, il faut des critères vérifiables, pas un récit.", ask: "Comment prouvez-vous que les raisons affichées sont celles qui ont réellement pesé ?" },
      { t: "Notre modèle obtient 95 % sur un benchmark public d'analyse financière : vos dossiers seront traités avec la même fiabilité.", bad: 1, why: "Un benchmark public utilise des cas propres, parfois déjà vus par les modèles. Vos dossiers sont scannés, incomplets, propres à votre clientèle : le score réel est presque toujours plus bas.", ask: "Quel score obtenez-vous sur 200 de nos anciens dossiers, dont on connaît l'issue ?" },
      { t: "L'analyste voit chaque chiffre extrait à côté de la page du bilan d'où il vient.", why: "Vérification rapide : l'humain contrôle d'un coup d'œil les chiffres qui comptent." },
      { t: "La décision d'accorder le crédit reste celle de l'analyste ; l'outil prépare le dossier.", why: "Garder la décision à un humain : la bonne posture quand une erreur coûte cher et doit se justifier." },
      { t: "Nos huit pilotes signés représentent déjà 4 millions d'euros d'ARR.", bad: 1, why: "Un pilote est un essai limité, souvent à prix réduit et sans engagement : ce n'est pas un revenu récurrent. Beaucoup de pilotes ne deviennent jamais des contrats.", ask: "Combien de ces pilotes sont devenus des contrats annuels signés, et à quel prix ?" },
      { t: "Les données restent hébergées en France, chez un hébergeur choisi avec chaque banque.", why: "Un prérequis concret pour vendre à une banque." }
    ] },

  { id: "p05", n: "Standarine", tag: "un agent vocal qui répond au téléphone des cabinets médicaux",
    m: [["latence", "Temps d'attente entre la fin d'une demande et le début de la réponse."]],
    lines: [
      { t: "Aux heures de pointe, les cabinets médicaux ratent une partie de leurs appels : notre agent décroche à chaque fois.", why: "Un problème réel et mesurable : les appels manqués." },
      { t: "Il prend, déplace ou annule les rendez-vous directement dans l'agenda du cabinet.", why: "L'agent agit dans un vrai logiciel : c'est ce qui le distingue d'un répondeur." },
      { t: "Notre agent met environ trois secondes à répondre à chaque phrase : c'est imperceptible pour l'appelant.", bad: 1, why: "Au téléphone, trois secondes de silence après chaque phrase rendent l'échange pénible ; on vise moins d'une seconde. La latence décide de l'expérience vocale.", ask: "Quel délai médian entre la fin de la phrase de l'appelant et le début de la réponse ?" },
      { t: "Il apprend de chaque appel : plus il décroche, plus il devient intelligent, tout seul.", bad: 1, why: "Les paramètres d'un modèle ne changent pas pendant l'usage. On peut garder des notes ou réentraîner plus tard, mais c'est un travail délibéré, très encadré avec des données de santé.", ask: "Concrètement, qu'est-ce qui change dans votre système après un appel ?" },
      { t: "Toute question médicale est renvoyée au secrétariat ou, en cas d'urgence, vers le 15.", why: "L'agent sait où s'arrête son rôle : il ne donne aucun avis médical." },
      { t: "Nous utilisons le modèle d'un grand lab américain : la sécurité des données de santé, c'est donc son affaire.", bad: 1, why: "La responsabilité reste à la startup et au cabinet. En France, les données de santé doivent être stockées chez un hébergeur certifié, avec des contrats adaptés : le nom du fournisseur ne suffit pas.", ask: "Quel hébergeur certifié pour les données de santé utilisez-vous, et que conserve le fournisseur du modèle ?" },
      { t: "Abonnement de 79 euros par mois et par médecin.", why: "Un prix lisible pour un cabinet." }
    ] },

  { id: "p06", n: "Fichoprod", tag: "écrit fiches produits et articles de blog pour les sites marchands",
    m: [["slop", "Contenu généré en masse par IA, de faible qualité, qui envahit le web et les réseaux."]],
    lines: [
      { t: "Un site marchand a des milliers de fiches produits mal rédigées : nous les réécrivons à partir des caractéristiques techniques.", why: "Réécrire à partir de données fiables : le contenu de départ est vérifiable." },
      { t: "Nous publions 10 000 articles par jour pour nos clients : le trafic venu de Google suit mécaniquement.", bad: 1, why: "Google pénalise les contenus produits en masse pour gonfler le classement, quelle que soit la façon de les écrire. Le web se remplit de ce « slop » : la quantité n'achète plus de visibilité.", ask: "Quel trafic ces articles reçoivent-ils six mois après leur publication ?" },
      { t: "Notre avantage, ce sont nos données : nous avons collecté toutes les fiches produits publiques du web.", bad: 1, why: "Des données publiques, n'importe qui peut les collecter, et les modèles les ont déjà lues. Un avantage durable vient de données que les autres n'ont pas : ventes, retours clients, corrections.", ask: "Quelles données avez-vous que vos concurrents ne peuvent pas collecter demain ?" },
      { t: "Chaque fiche est vérifiée automatiquement contre la base produit du client : poids, dimensions, prix.", why: "Un contrôle automatique sur les faits : les chiffres inventés sont bloqués avant publication." },
      { t: "Le commerce en ligne mondial pèse des milliers de milliards : en capter 0,1 % ferait de nous une entreprise d'un milliard.", bad: 1, why: "Calcul à l'envers : une part de marché ne se décrète pas. Un marché sérieux se compte par le bas : combien de clients précis, à quel prix, et combien déjà signés.", ask: "Combien de sites pourraient vous payer, à quel prix, et combien en avez-vous convaincu ?" },
      { t: "Nous comparons la part de visiteurs qui achètent sur les fiches réécrites et sur les anciennes, sur la moitié du catalogue.", why: "Un test comparatif sur l'indicateur qui compte pour le client : les ventes." }
    ] },

  { id: "p07", n: "Vibrolune", tag: "prédit les pannes des machines d'usine grâce à des capteurs",
    m: [["surapprentissage", "Le modèle apprend ses exemples par cœur au lieu d'en tirer des règles : il échoue sur des cas nouveaux."], ["données synthétiques", "Données fabriquées par un programme ou un modèle, au lieu d'être collectées dans le monde réel."]],
    lines: [
      { t: "Un arrêt imprévu d'une ligne de production coûte très cher : nous prévenons les pannes avant qu'elles arrivent.", why: "Un problème coûteux et chiffrable en euros : un bon terrain." },
      { t: "Nos capteurs mesurent en continu les vibrations et l'échauffement de chaque machine.", why: "Des données propres au client, collectées sur ses machines : difficiles à copier." },
      { t: "Sur nos données d'entraînement, le modèle détecte 99 % des pannes.", bad: 1, why: "Tester sur des exemples déjà vus, c'est passer l'examen avec le corrigé. Un modèle peut apprendre par cœur (surapprentissage) : seul un test sur des données mises de côté dit s'il prévoit vraiment.", ask: "Quel score sur des machines et des mois que le modèle n'a jamais vus ?" },
      { t: "Les vraies pannes sont rares, alors nous en générons des millions par simulation : plus besoin de données réelles.", bad: 1, why: "Les données synthétiques aident à compléter, mais une simulation ne contient que ce que ses auteurs savaient déjà. Sans vraies pannes pour vérifier, le modèle apprend le simulateur, pas l'usine.", ask: "Combien de vraies pannes avez-vous pour tester le modèle, et avec quel résultat ?" },
      { t: "Notre petit modèle tourne sur la tablette du technicien, sans connexion, et égale les meilleurs modèles en ligne.", bad: 1, why: "Un modèle qui tient sur une tablette est bien plus petit : rapide, privé, utilisable hors ligne, mais nettement moins capable sur les questions complexes. C'est un compromis, pas un équivalent.", ask: "Sur quelles questions le modèle de la tablette fait-il moins bien, et que se passe-t-il alors ?" },
      { t: "Chaque alerte indique la machine, la pièce suspecte et les mesures qui l'ont déclenchée.", why: "Une alerte qui s'explique : le technicien peut juger avant d'arrêter la ligne." },
      { t: "Nous facturons par machine suivie, avec un engagement d'un an.", why: "Un revenu régulier, lié au périmètre réellement couvert." }
    ] },

  { id: "p08", n: "Vigitrame", tag: "un agent qui surveille et corrige la sécurité informatique des entreprises",
    m: [["MCP", "Standard qui permet de brancher des outils et des données à n'importe quel modèle, comme une prise universelle."]],
    lines: [
      { t: "Les équipes de sécurité reçoivent des milliers d'alertes par jour : notre agent les trie et les explique.", why: "Trier des alertes répétitives : un bon usage, l'humain se concentre sur les vraies menaces." },
      { t: "Les modèles récents trouvent de vraies failles dans du code : en 2026, plusieurs labs ont d'abord réservé leurs meilleurs modèles aux défenseurs.", why: "Exact : Anthropic, OpenAI et Google ont ouvert leurs modèles les plus forts en cybersécurité d'abord à des partenaires de défense." },
      { t: "Notre agent se branche à vos outils via MCP : chaque connexion est donc sécurisée par défaut.", bad: 1, why: "MCP est une prise standard pour brancher des outils à un modèle, pas une protection. Un outil branché peut lire ou agir avec trop de droits : la sécurité dépend des permissions données.", ask: "Quels droits exacts l'agent a-t-il sur chaque outil branché, et qui les valide ?" },
      { t: "Lors de notre dernier test chez un client, l'agent a trouvé 3 000 failles.", bad: 1, why: "Un nombre ne dit rien sans tri : combien sont réelles, graves, exploitables ? Les fausses alertes épuisent les équipes et noient les vraies failles.", ask: "Combien de ces 3 000 failles ont été confirmées par un humain, et combien étaient graves ?" },
      { t: "Dès qu'il trouve une faille, l'agent la corrige directement sur vos serveurs réels, sans attendre personne : plus vite que les attaquants.", bad: 1, why: "Une correction automatique peut casser un service critique. Pour une action difficile à annuler, on teste d'abord dans un environnement isolé, puis un humain valide.", ask: "Qu'est-ce qui empêche une correction automatique de mettre un service critique en panne ?" },
      { t: "Chaque action de l'agent est enregistrée et consultable : qui, quoi, quand, pourquoi.", why: "Une trace complète : indispensable pour contrôler un agent de sécurité." }
    ] },

  { id: "p09", n: "Appliclic", tag: "crée des applications internes à partir d'une simple description",
    m: [["METR", "Organisme indépendant qui mesure ce que les IA savent faire, notamment sur des tâches longues."]],
    lines: [
      { t: "Des millions de salariés ont besoin de petits outils internes, sans développeur disponible : ils les créent avec nous.", why: "Un vrai besoin : beaucoup de petits outils ne justifient pas un projet informatique." },
      { t: "Nos utilisateurs estiment gagner 50 % de temps grâce à nous.", bad: 1, why: "Une estimation n'est pas une mesure. En 2025, une étude de METR a trouvé des développeurs expérimentés environ 19 % plus lents avec l'IA, alors qu'ils se croyaient plus rapides.", ask: "Avez-vous mesuré le temps réel, avec et sans votre outil, sur les mêmes tâches ?" },
      { t: "92 % de réussite : sur dix versions générées pour chaque demande, au moins une fonctionne.", bad: 1, why: "Réussir en dix essais n'est pas réussir du premier coup, et l'utilisateur ne voit pas dix versions. L'écart entre les deux dit si le système maîtrise la tâche ou s'il a de la chance.", ask: "Quel est votre taux de réussite au premier essai, celui que vit l'utilisateur ?" },
      { t: "Chaque application tourne dans un espace isolé et, par défaut, ne peut que lire les données de l'entreprise.", why: "Des droits minimaux par défaut : une erreur de l'application ne peut pas tout casser." },
      { t: "Le prix du token est divisé par dix chaque année : notre coût par application le sera aussi.", bad: 1, why: "Le prix par token baisse vite, mais les modèles qui « réfléchissent » avant de répondre consomment bien plus de tokens par tâche. Le coût par tâche baisse donc moins vite.", ask: "Combien coûte une application générée aujourd'hui, et il y a un an, réflexion comprise ?" },
      { t: "Les applications sensibles passent par une revue du service informatique avant d'être partagées.", why: "Un garde-fou : du code que personne n'a relu peut contenir des failles." },
      { t: "Nous facturons par créateur actif et par mois.", why: "Simple, et lié à l'usage réel." }
    ] },

  { id: "p10", n: "Brisane", tag: "un grand modèle de langage européen pour les entreprises",
    m: [["open source", "Tout est publié et réutilisable : pour un modèle, cela inclut données, code et méthode d'entraînement."], ["DeepSeek", "Lab d'IA chinois connu pour ses modèles ouverts, performants et bon marché."]],
    lines: [
      { t: "Les entreprises européennes veulent des modèles qu'elles font tourner chez elles, sans dépendre d'un fournisseur américain.", why: "Un besoin réel d'indépendance et de contrôle des données." },
      { t: "Entraîné pour 2 millions d'euros, notre modèle égale les meilleurs modèles actuels.", bad: 1, why: "Un modèle de pointe coûte de l'ordre de centaines de millions à des milliards de dollars. Les petits chiffres cités, comme les 5,6 millions de dollars de DeepSeek V3, ne couvrent que le dernier entraînement.", ask: "Que couvrent ces 2 millions, et sur quels tests indépendants égalez-vous les meilleurs ?" },
      { t: "Notre modèle est open source : nous publions ses paramètres, et gardons secrètes les données d'entraînement.", bad: 1, why: "Publier les paramètres, c'est « open weights ». L'open source suppose aussi de pouvoir refaire le modèle : données, code, recette. Le mot est souvent employé à tort.", ask: "Que publiez-vous exactement, et sous quelle licence : usage commercial libre ou restreint ?" },
      { t: "Nous avons particulièrement travaillé les langues européennes peu répandues, mal servies par les grands modèles.", why: "Les modèles restent meilleurs en anglais : viser les langues rares d'Europe est un angle crédible." },
      { t: "Avec 3 000 milliards de paramètres, c'est mathématiquement le modèle le plus intelligent du marché.", bad: 1, why: "La taille ne suffit pas : données, entraînement et réglages comptent autant. Des modèles plus petits mais mieux entraînés battent souvent de plus gros, et les labs fermés ne publient même plus leur taille.", ask: "Sur quels tests indépendants battez-vous des modèles plus petits, et à quel coût par requête ?" },
      { t: "Nous proposons aussi des versions plus petites, faites pour tourner sur un seul serveur.", why: "Une gamme du gros au petit : utile aux entreprises qui hébergent elles-mêmes." },
      { t: "Nos clients peuvent l'installer sur leurs propres serveurs : rien ne sort de chez eux.", why: "C'est l'intérêt principal d'un modèle téléchargeable : le contrôle total des données." }
    ] }
];
