# Données

<a id="data1"></a>

## Lectures bornées

*Toute liste ou export*

**Garantie** · Le serveur impose une taille maximale de page. La pagination suit un curseur sur un tri stable et unique. Aucune réponse paginée ne grossit avec les données ; un export est produit en flux ou en tâche de fond, sans tout charger en mémoire.

**Preuve** · Limite absente ou géante refusée. Une insertion pendant le parcours ne crée ni doublon ni trou.

**Risque** · Tout marche avec 50 lignes en développement. À 50 000, la route sature la mémoire et l'écran se fige.

**Exemple** · `GET /orders?limit=50&after=cursor`. Le curseur encode la date et l'identifiant du dernier élément reçu, pas un numéro de page.

**Outils** · Pagination par curseur (dite keyset). En GraphQL, le modèle Connections de Relay.

**Pagination bornée · Liste paginée** · Plafonne la taille de page. Encode dans le curseur la dernière clé de tri et un identifiant unique pour départager les égalités. Crée des ex æquo à la limite d’une page et insère un élément en tête entre deux lectures. Vérifie que chaque identifiant initial apparaît une seule fois.

**Cas pratique** · Crée 23 tickets au même instant et demande des pages de 10. Un curseur fondé sur la date seule perdrait 13 tickets, tu dois lire 10, 10 puis 3 identifiants distincts.

**Outils du cas pratique** · PostgreSQL · Supertest

<a id="data2"></a>

## Coût des requêtes

*Requête dans une boucle, nouveau filtre ou tri*

**Garantie** · Le nombre de requêtes ne dépend pas du nombre de lignes (pas de « N+1 »). Chaque filtre utilisé en production a son index.

**Preuve** · Compteur de requêtes dans un test d'intégration. Plan d'exécution regardé sur un volume réaliste.

**Risque** · Une liste de 100 éléments déclenche 101 requêtes. La page met dix secondes dès que la table grossit.

**Exemple** · Charger les auteurs de 100 articles : une requête avec jointure ou un `IN (...)`, pas une requête par article.

**Outils** · `EXPLAIN ANALYZE` et `pg_stat_statements` sur Postgres. Le journal de requêtes de l'ORM. DataLoader pour regrouper les lectures.

**Coût des requêtes · Données liées** · Charge les relations en lot. Examine le plan de la requête sur un volume représentatif. Augmente le nombre de relations distinctes dans une même page. Vérifie que le nombre de requêtes SQL reste borné indépendamment du nombre de lignes.

**Cas pratique** · Affiche les totaux de 40 factures. Repère dans la trace toute lecture des lignes répétée 40 fois et vérifie qu’une seule requête groupée suffit.

**Outils du cas pratique** · OpenTelemetry · PostgreSQL

<a id="data3"></a>

## Cache et fraîcheur

*Tout cache côté serveur*

**Garantie** · La clé inclut tout ce qui fait varier la réponse : utilisateur, droits, portée. L'écriture invalide l'entrée, l'expiration n'est qu'un filet. Le cache vide ou en panne ne casse rien.

**Preuve** · Écriture puis lecture immédiate. L'utilisateur B ne lit jamais l'entrée de A.

**Risque** · Un utilisateur voit le tableau de bord d'un autre, ou ne voit pas ce qu'il vient d'enregistrer.

**Exemple** · Clé `dashboard:{userId}`, supprimée à chaque écriture qui change ce tableau de bord, et durée de vie de cinq minutes en secours.

**Outils** · Redis côté serveur. TanStack Query côté client, avec ses clés et son invalidation.

**Fraîcheur du cache · Écriture avec cache** · Actualise les caches concernés après écriture. Écarte les réponses plus anciennes que la modification confirmée. Retiens une lecture jusqu’après confirmation de l’écriture. Vérifie que sa réponse tardive ne rétablit l’ancienne valeur dans aucune vue.

**Cas pratique** · Mets un article en favori depuis sa fiche, puis reviens aux résultats déjà chargés. L’étoile et le compteur doivent changer ensemble sans actualisation manuelle.

**Outils du cas pratique** · TanStack Query · Playwright

<a id="data4"></a>

## Expand, contract

*Changement de schéma ou d'API*

**Garantie** · On ajoute le nouveau, on migre, puis on retire l'ancien, en plusieurs livraisons. Anciens et nouveaux clients coexistent entre-temps, apps mobiles non mises à jour comprises. Un état inconnu n'est jamais traité comme un succès.

**Preuve** · Ancien client sur nouveau serveur, instances de versions mixtes, données partiellement migrées. Le serveur peut revenir en arrière, une app installée non.

**Risque** · On renomme une colonne en une fois : l'ancienne version encore en service plante pendant le déploiement, et les apps déjà installées cassent.

**Exemple** · Renommer `name` en `displayName` : ajouter la colonne, écrire dans les deux, recopier l'existant, lire la nouvelle, puis supprimer l'ancienne quand plus aucun client ne la lit.

**Outils** · Les migrations de l'ORM (Prisma, TypeORM) ou Flyway, livrées en plusieurs étapes. Un numéro de version d'API quand la rupture est inévitable.

**Évolution du schéma · Versions simultanées** · Ajoute le nouveau schéma, migre les données puis bascule les lectures. Maintiens l’ancien contrat tant que des versions prises en charge en dépendent. Alterne les écritures des deux versions sur les mêmes données. Relis chaque modification depuis les deux versions.

**Cas pratique** · Pendant le passage de minutes à secondes, fais écrire 2 minutes par l’ancien client. Le nouveau doit afficher 120 secondes, même après relance de la migration.

**Outils du cas pratique** · PostgreSQL · Testcontainers

<a id="data5"></a>

## Migration sans blocage

*Changement de schéma sur une table peuplée*

**Garantie** · Verrous courts avec délai maximal. Index créé sans bloquer les écritures. Recopie des données par lots, relançable, en dehors de la transaction de schéma.

**Preuve** · Migration jouée sur une copie à volume réel, avec des écritures en parallèle.

**Risque** · La migration verrouille une grosse table trois minutes. Toutes les requêtes s'empilent et le service tombe.

**Exemple** · Sur Postgres, `CREATE INDEX CONCURRENTLY`, et une recopie par paquets de 1000 lignes qui peut reprendre où elle s'est arrêtée.

**Outils** · `CREATE INDEX CONCURRENTLY` et `lock_timeout` sur Postgres. Squawk pour relire automatiquement une migration et signaler les verrous dangereux.

**Migration sans interruption · Migration sous charge** · Borne l’attente des verrous. Migre par petits lots et enregistre un point de reprise à chaque validation. Interromps la copie sous charge en environnement isolé. Vérifie le délai des écritures et l’absence de doublons ou d’omissions après reprise.

**Cas pratique** · Garde un verrou sur une ligne du premier lot. La migration doit céder dans le délai prévu et reprendre cette ligne une fois le verrou libéré.

**Outils du cas pratique** · PostgreSQL · pgbench

<a id="data6"></a>

## Sauvegarde restaurée

*Toute donnée durable*

**Garantie** · Perte maximale acceptable et durée de retour chiffrées. Une copie existe hors de l'hébergeur principal. Une sauvegarde jamais restaurée n'en est pas une.

**Preuve** · Restauration datée dans un environnement vide, comptages comparés à l'original.

**Risque** · Le jour de l'incident, on découvre que la sauvegarde est vide, chiffrée avec une clé perdue, ou vieille de trois mois.

**Exemple** · Une fois par trimestre, restaurer la dernière sauvegarde dans une base neuve et vérifier le nombre d'utilisateurs et de commandes.

**Outils** · `pg_dump`, restauration à un instant donné (PITR) de l'hébergeur, copie dans un stockage objet (S3, R2) chez un autre fournisseur.

**Restauration vérifiée · Sauvegarde à vérifier** · Restaure une sauvegarde dans un environnement isolé. Mesure le temps de reprise et l’écart avec la dernière écriture attendue. Relis des données récentes et leurs dépendances depuis le système restauré. Compare leur intégrité et les mesures de reprise aux objectifs.

**Cas pratique** · Restaure un catalogue de test puis ajoute un article. Si la séquence a pris du retard, la création échoue sur un identifiant existant. Attends une nouvelle clé unique.

**Outils du cas pratique** · pg_restore · psql

<a id="data7"></a>

## Données de test et de démo

*Environnement local, d'essai ou de démonstration*

**Garantie** · Les données hors production viennent d'un script de remplissage versionné, rejouable et réaliste (volumes, cas limites, langues). Jamais une copie brute de la production avec de vraies données personnelles.

**Preuve** · Une base vide se remplit en une commande. Aucune vraie adresse e-mail ni aucun vrai nom dans un environnement d'essai.

**Risque** · On copie la production en staging « pour tester ». Un e-mail de test part vers de vrais clients, et une fuite du staging devient une fuite de données personnelles.

**Exemple** · `yarn db:seed` crée 3 comptes, 50 commandes dont une remboursée, un nom de 80 caractères et un compte en japonais.

**Outils** · Scripts de seed de l'ORM (Prisma, TypeORM), Faker pour générer des données, un outil d'anonymisation si une copie de production est vraiment nécessaire.

**Jeux d’essai reproductibles · Tests avec état** · Génère des données fictives isolées par test. Fixe l’horloge et prépare les valeurs de part et d’autre de la limite. Lance deux suites en parallèle. Vérifie que chacune retrouve ses propres données et les mêmes résultats aux limites.

**Cas pratique** · Prépare un abonnement à une seconde de son expiration. Deux exécutions à des dates réelles différentes doivent accepter le premier accès et refuser celui demandé deux secondes simulées plus tard.

**Outils du cas pratique** · Vitest · Faker
