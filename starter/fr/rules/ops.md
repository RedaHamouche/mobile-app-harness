# Livraison et exploitation

<a id="ops1"></a>

## Revue indépendante du diff

*Toute fusion vers la branche principale*

**Garantie** · Chaque changement est relu par quelqu'un qui ne l'a pas écrit, humain ou agent neuf, sécurité comprise. La branche principale est protégée : pas de fusion sans contrôles verts et sans relecture.

**Preuve** · Une poussée directe sur la branche principale est refusée. La relecture laisse une trace dans la pull request.

**Risque** · L'agent qui a écrit le code le relit et le trouve correct : il ne voit pas ce qu'il n'a pas imaginé.

**Exemple** · Un second agent reçoit le diff sans la conversation qui l'a produit, et signale une route qui ne vérifie pas le propriétaire de l'objet.

**Outils** · Branches protégées de GitHub ou GitLab, fichier CODEOWNERS, revue de code par un agent lancé à part, Semgrep en CI.

**Relecture indépendante · Changement transversal ou sensible** · Relis le diff à partir du scénario et des contraintes. Formule ton diagnostic avant de le comparer à celui de l’auteur. Relie chaque défaut au fichier, à la ligne et à un cas reproductible. Indique les parcours non vérifiés.

**Cas pratique** · Donne au relecteur le diff qui renomme un champ et un ancien client de test. Il repère la lecture cassée et joint la commande qui la reproduit.

**Outils du cas pratique** · Git · Pact

<a id="ops2"></a>

## Promotion par étages

*Toute mise en production*

**Garantie** · La production n'avance que par un geste délibéré, avec la version exacte qui a été essayée en environnement d'essai. On sait à tout instant quelle version tourne.

**Preuve** · La version en production se lit en une commande et correspond à celle qui a été essayée.

**Risque** · On teste une version, on en déploie une autre construite entre-temps. Le bug vient du commit glissé entre les deux.

**Exemple** · La branche principale se déploie en essai. La production reçoit ensuite la même image ou le même artefact, désigné par son empreinte, sans nouvelle construction.

**Outils** · GitHub Actions, environnements séparés chez l'hébergeur (Railway, Vercel), TestFlight et piste interne de Google Play.

**De la préproduction à la production · Promotion en production** · Teste en préproduction le paquet destiné à la production. Sépare les configurations et respecte les autorisations de diffusion. Compare les identifiants immuables du paquet testé et du candidat. Bloque la promotion en cas d’écart.

**Cas pratique** · Dans une répétition locale, remplace le paquet testé par une reconstruction du même commit dont le contenu diffère. Le contrôle de promotion refuse le second paquet.

**Outils du cas pratique** · Docker · Git

<a id="ops3"></a>

## Environnement reproductible

*Poste de développement, CI, nouvel arrivant*

**Garantie** · Toute la pile locale (base, cache, file, services tiers simulés) démarre en une commande, dans les mêmes versions qu'en production. Versions du langage et des outils fixées dans le dépôt.

**Preuve** · Un poste neuf fait tourner l'app et ses tests en suivant le README, sans aide.

**Risque** · « Ça marche chez moi. » Une version de Node différente, un Redis local plus ancien, et un bug impossible à reproduire.

**Exemple** · `docker compose up` lance Postgres, Redis et l'API. Le fichier `.nvmrc` fixe Node 22, et le champ `packageManager`, appliqué par Corepack, fixe la version de Yarn.

**Outils** · Docker Compose, Dev Containers, `.nvmrc` ou `.tool-versions` (asdf, mise), Corepack (à activer avec `corepack enable`, et à installer à part à partir de Node 25).

**Environnement reproductible · Préparation de l’environnement** · Fixe les versions des outils et des SDK. Documente une commande de préparation depuis une copie propre. Installe les dépendances verrouillées dans un environnement vierge. Exécute les tests sans réglage manuel supplémentaire.

**Cas pratique** · Repars d’une copie propre sans outil de compilation global. La commande documentée doit construire le projet avec les versions du dépôt.

**Outils du cas pratique** · Docker · pnpm

<a id="ops4"></a>

## Image de production

*Tout service déployé en conteneur*

**Garantie** · L'image est construite une seule fois par commit, puis la même image passe de l'essai à la production : seule la configuration change. Image minimale, construite en plusieurs étapes, qui tourne sans droits administrateur, sans secret à l'intérieur, avec une sonde de santé.

**Preuve** · L'empreinte de l'image en production est celle qui a été essayée. Un scan de l'image ne trouve aucune faille critique, et aucun secret n'apparaît dans ses couches.

**Risque** · On reconstruit l'image pour la production : une dépendance a bougé entre-temps et ce qui tourne n'est plus ce qui a été testé. Ou une clé copiée pendant la construction reste lisible dans une couche de l'image.

**Exemple** · Une étape construit le code, la suivante ne copie que le résultat dans une image légère, lance le service avec l'utilisateur `node` et expose `/health`.

**Outils** · Dockerfile multi-étapes, images de base distroless ou alpine fixées par empreinte, Trivy ou Docker Scout pour le scan, hadolint pour relire le Dockerfile.

**Image de production · Livraison en conteneur** · Sépare compilation et exécution. Garde les seuls fichiers nécessaires et lance le service sans droits administrateur. Démarre l’image finale. Contrôle l’identité du processus, la réponse de santé et l’absence des outils de compilation.

**Cas pratique** · Lance l’image finale sans monter le dépôt. La route de santé répond et le service retrouve ses modèles sans dépendre du dossier source.

**Outils du cas pratique** · Docker · curl

<a id="ops5"></a>

## Infrastructure décrite en code

*Nouveau service, variable, domaine, base*

**Garantie** · Services, environnements, domaines, bases et tâches planifiées sont décrits dans des fichiers versionnés et relus comme du code. Rien d'important n'existe seulement dans une console web.

**Preuve** · L'environnement d'essai peut être recréé depuis le dépôt. Une différence entre la description et la réalité est détectée.

**Risque** · Le réglage qui faisait marcher la production a été fait à la main il y a un an. Personne ne sait lequel, et le nouvel environnement ne fonctionne pas.

**Exemple** · `fly.toml` ou `railway.json` décrit le service, sa commande de démarrage et sa sonde de santé. Les noms des variables sont listés dans `.env.example`, les valeurs restent dans le coffre.

**Outils** · Terraform ou OpenTofu, Pulumi, les fichiers de configuration de l'hébergeur (`fly.toml`, `railway.json`, `vercel.json`).

**Infrastructure versionnée · Modification de l’infrastructure** · Décris le changement dans le dépôt sans secrets. Relis le plan avant toute application. Applique le plan dans un environnement de test autorisé. Confirme qu’un second calcul ne propose aucune modification.

**Cas pratique** · Modifie le délai d’une file de test en dehors du dépôt. Le plan détecte cet écart précis, puis redevient vide après réconciliation.

**Outils du cas pratique** · Terraform · LocalStack

<a id="ops6"></a>

## Environnement de prévisualisation

*Pull request qui change un comportement visible*

**Garantie** · Chaque pull request peut être déployée dans un environnement jetable, avec ses propres données de démo, pour être essayée avant fusion. Il disparaît à la fermeture.

**Preuve** · Le lien de prévisualisation figure dans la pull request. Il n'a accès à aucune donnée ni aucun secret de production.

**Risque** · La relecture se fait sur le code seul. Le défaut d'interface n'est vu qu'après la fusion, une fois en staging.

**Exemple** · Une pull request ouvre `pr-142.app.exemple.com` avec une base remplie par le script de seed, supprimée à la fusion.

**Outils** · Déploiements de prévisualisation de Vercel ou Netlify, environnements de pull request de Railway ou Render, branches de base de données (Neon, Supabase).

**Environnement éphémère · Branches testées en parallèle** · Isole les ressources et les données fictives de chaque branche. Automatise leur suppression en fin de test. Ferme un environnement de test. Vérifie la disparition de ses ressources et l’intégrité des données de l’autre branche.

**Cas pratique** · Crée deux bases temporaires avec le même identifiant de commande et des montants différents. Supprime la première et vérifie que la seconde conserve son montant.

**Outils du cas pratique** · Docker Compose · PostgreSQL

<a id="ops7"></a>

## Retour arrière essayé

*Tout déploiement*

**Garantie** · Le geste et le délai de retour arrière sont connus pour chaque surface. Une app publiée sur un store ne se rappelle pas (voir « Sortie irréversible »), et une migration de base reste appliquée après un retour du code.

**Preuve** · Retour arrière joué une fois en essai, avec l'ancien code sur le nouveau schéma.

**Risque** · Le déploiement casse la production et l'on découvre à ce moment-là que revenir en arrière demande une manipulation que personne n'a jamais faite.

**Exemple** · Serveur : redéployer la version précédente en deux minutes. Mobile : couper la fonction par un interrupteur à distance en attendant le correctif.

**Outils** · Redéploiement de la version précédente chez l'hébergeur (Railway, Vercel). Feature flags pour couper sans redéployer.

**Répétition du retour arrière · Évolution du schéma** · Garde le schéma compatible avec les deux versions. Répète le retour arrière avant de retirer les anciens champs. Sur une copie isolée, écris avec la nouvelle version puis rétablis l’ancienne. Vérifie la lecture et une nouvelle écriture.

**Cas pratique** · Ajoute un champ facultatif avec la version B puis repasse à A. L’ancienne version peut encore enregistrer une commande sans ce champ.

**Outils du cas pratique** · Testcontainers · PostgreSQL

<a id="ops8"></a>

## Contrôle après déploiement

*Chaque déploiement*

**Garantie** · Un parcours critique est vérifié sur l'environnement réel. Une route de santé verte prouve au mieux que le processus et ses dépendances répondent, pas qu'un parcours fonctionne.

**Preuve** · Test rapide exécuté contre la version déployée, résultat conservé.

**Risque** · Le serveur démarre, le tableau de bord est vert, et plus personne ne peut se connecter à cause d'une variable manquante.

**Exemple** · Après chaque mise en production, un script se connecte avec un compte de test, crée un élément et le relit.

**Outils** · Un script `curl` ou un test Playwright lancé contre l'URL déployée. Checkly pour le rejouer en continu.

**Vérification après déploiement · Après un déploiement** · Vérifie la version servie et un parcours critique avec un compte de test dédié. Évite les effets externes. Confirme le résultat attendu depuis l’adresse publiée. Retrouve la révision prévue dans la trace du parcours.

**Cas pratique** · Fais pointer le proxy de test vers l’ancienne version pendant la bascule. Le contrôle relève la mauvaise révision même si la route de santé répond 200.

**Outils du cas pratique** · Docker Compose · curl

<a id="ops9"></a>

## Observabilité

*Tout ce qui tourne en production*

**Garantie** · Mesurer erreurs, lenteur, saturation et retard du travail en attente. Des alertes sur lesquelles on peut agir, sans contenu privé. Une tâche planifiée prouve qu'elle a fait son travail, pas seulement qu'elle a été lancée.

**Preuve** · Une panne provoquée exprès est détectée. Un arrêt silencieux aussi, grâce à un signal émis après chaque travail réussi et dont l'absence alerte.

**Risque** · La tâche de nuit s'arrête de tourner. Personne ne le remarque avant trois semaines, car rien n'alerte sur une absence.

**Exemple** · La tâche de facturation envoie un « j'ai fini » à un service de surveillance. Sans signal pendant 25 heures, une alerte part.

**Outils** · Sentry pour les erreurs, PostHog pour l'usage, OpenTelemetry avec Grafana pour les mesures. Sentry Cron Monitors ou healthchecks.io pour les tâches planifiées.

**Observabilité · Traitement en plusieurs étapes** · Propage un identifiant de corrélation opaque. Relie erreurs, durées et tentatives sans journaliser les données traitées. Provoque un échec contrôlé en environnement isolé. Retrouve l’étape fautive et le nombre de tentatives à partir de l’identifiant.

**Cas pratique** · Fais échouer deux fois la création d’une miniature avant de la laisser réussir. Une seule trace relie la demande initiale aux trois tentatives.

**Outils du cas pratique** · OpenTelemetry · Jaeger

<a id="ops10"></a>

## Capacité et objectifs de service

*Parcours critique, lancement, pic de trafic attendu*

**Garantie** · Chaque parcours critique a un objectif chiffré (taux de réussite, latence) mesuré en production. Un test de charge établit la capacité avant un pic prévisible. Les alertes partent quand l'objectif est menacé, pas à chaque erreur isolée.

**Preuve** · Test de charge joué au double du pic attendu, goulot identifié. Le tableau de bord montre l'objectif et la marge restante.

**Risque** · Un passage dans les médias amène dix fois le trafic habituel. La base sature en cinq minutes, et l'équipe découvre la limite en direct.

**Exemple** · Objectif : 99,5 % des connexions réussies en moins de 800 ms sur 30 jours. Un test à 200 utilisateurs simultanés montre que le pool de connexions sature à 150.

**Outils** · k6, Artillery ou Locust pour la charge. Grafana ou Datadog pour suivre les objectifs de service (SLO).

**Objectif de service et capacité · Pic de trafic attendu** · Définis un objectif de service, sa fenêtre et son seuil pour le parcours. Augmente la charge par paliers en isolation. Mesure débit, latence et échecs par palier. Indique la charge maximale testée qui respecte la cible.

**Cas pratique** · Fixe une cible locale de 95 % des recherches sous 300 ms. Si le dernier palier tombe à 91 %, le rapport le signale même avec zéro erreur HTTP.

**Outils du cas pratique** · k6 · Prometheus

<a id="ops11"></a>

## Dégradation avec reprise

*Interrupteur d'urgence, maintenance*

**Garantie** · Pouvoir couper l'entrée de nouvelles opérations sans abandonner celles qui sont déjà en cours.

**Preuve** · Entrée coupée puis redémarrage : les opérations en cours se terminent, sans doublon.

**Risque** · On coupe les paiements en urgence. Ceux qui étaient à moitié traités restent bloqués, argent débité et commande absente.

**Exemple** · L'interrupteur refuse les nouveaux paiements, mais le traitement de ceux déjà commencés continue jusqu'au bout.

**Outils** · Feature flags : PostHog, LaunchDarkly, Firebase Remote Config.

**Mode dégradé et reprise · Panne partielle** · Définis les fonctions qui restent disponibles et le critère de retour à la normale. Signale explicitement les données périmées. En isolation, coupe une dépendance puis rétablis-la. Vérifie le service minimal, la fraîcheur des données et la disparition de l’alerte.

**Cas pratique** · Coupe le service de suivi des colis. L’historique reste accessible avec l’heure de la dernière mise à jour. Au retour du service, le statut courant remplace la copie et l’alerte disparaît.

**Outils du cas pratique** · Toxiproxy · Playwright

<a id="ops12"></a>

## Incident et post-mortem

*Régression en production*

**Garantie** · Une procédure écrite et la liste des interrupteurs existent avant l'incident. Après, la cause devient un test ou un garde.

**Preuve** · Le compte rendu cite le test qui aurait échoué.

**Risque** · Le même bug revient six mois plus tard, parce que la correction n'a laissé aucune trace vérifiable.

**Exemple** · Après une double facturation : un test de rejeu sur la route de paiement, et une ligne dans la procédure d'incident.

**Retour sur incident · Après un incident** · Reconstitue l’impact et la chronologie à partir des traces. Attribue à chaque correction un responsable et une échéance. Rejoue la panne en isolation. Vérifie que le nouveau contrôle la détecte et que la procédure rétablit le service.

**Cas pratique** · Arrête le processus qui dépile les exports dans une simulation. L’alerte détecte le retard et la procédure de reprise vide la file sans produire de doublon.

**Outils du cas pratique** · Docker Compose · Prometheus

<a id="ops13"></a>

## Traçabilité par fonctionnalité

*Comportement décidé*

**Garantie** · Une fiche par fonctionnalité, ses scénarios, et un registre daté des décisions. On retrouve une décision avant de la rediscuter.

**Preuve** · Chaque scénario pointe le test qui l'exécute.

**Risque** · Personne ne sait plus pourquoi une règle existe. On la retire, et on réintroduit le problème qu'elle réglait.

**Exemple** · `docs/features/042-export/` contient le besoin, les scénarios et « décidé le 3 mars : export limité à un an ».

**Outils** · Fichiers `.feature` à côté de la fiche. Comptes rendus de décision d'architecture (ADR) en Markdown dans le dépôt.

**Traçabilité d’une fonctionnalité · Évolution d’une règle produit** · Relie le scénario à la décision, au test et à la version livrée. Garde le même identifiant quand le texte change. Pars de l’identifiant du scénario. Retrouve le test exécuté et la première version qui applique la règle.

**Cas pratique** · Renomme le scénario de remboursement sans changer son identifiant. Le rapport de livraison retrouve encore le test réussi et la première version qui applique la règle.

**Outils du cas pratique** · Git · Cucumber
