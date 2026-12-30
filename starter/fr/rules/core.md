# Fondations

<a id="core1"></a>

## DDD, Clean Architecture

*Toujours*

**Garantie** · Les règles métier vivent dans un dossier « domaine » en code pur. Base, réseau et SDK sont derrière des interfaces (ports), implémentées ailleurs (adaptateurs). Écrans et contrôleurs ne font qu'enchaîner les appels.

**Preuve** · La décision se teste sans framework ni réseau. Le câblage réel est vérifié quand les simulations ne prouvent pas le contrat.

**Risque** · La même règle est recopiée dans trois écrans et un contrôleur, puis diverge. Changer de fournisseur oblige à tout réécrire.

**Exemple** · « Qui peut modifier une commande » est une fonction pure `canEdit(order, user)`. L'écran l'appelle, l'API aussi. Le port `IOrderRepository` dit ce dont le métier a besoin, l'adaptateur Postgres le fournit.

**Outils** · Architecture hexagonale (ports et adaptateurs). `dependency-cruiser` ou `eslint-plugin-boundaries` pour interdire au domaine d'importer le framework.

**DDD et Clean Architecture · Règle métier** · Isole la décision dans le domaine. Définis les ports nécessaires et place les dépendances externes dans les adaptateurs. Teste la règle sans base ni réseau, puis vérifie chaque adaptateur modifié avec le service réel en environnement isolé.

**Cas pratique** · Soumets un coupon expiré depuis la caisse puis depuis un import. Les deux chemins refusent la remise, même si l’import contourne l’écran.

**Outils du cas pratique** · Vitest · ESLint

<a id="core2"></a>

## TDD par scénario

*Comportement nouveau ou corrigé*

**Garantie** · D'abord le scénario en phrases (étant donné, quand, alors), puis un test qui échoue, puis le minimum de code pour qu'il passe, puis le nettoyage. Un nettoyage sans changement de comportement garde les tests existants.

**Preuve** · Le test a été vu en échec avant, pour la bonne raison. Aucun test artificiel sur un texte ou une virgule.

**Risque** · Le test est écrit après coup et valide ce que le code fait, pas ce qu'il devait faire.

**Exemple** · « Étant donné un panier vide, quand je valide, alors la commande est refusée. » Le test échoue (rouge), on ajoute le contrôle, il passe (vert).

**Outils** · Jest ou Vitest pour les tests. Cucumber ou `jest-cucumber` si l'on veut exécuter les fichiers Gherkin directement.

**TDD par scénario · Changement de comportement** · Décris les conditions initiales, l’action et le résultat attendu. Écris un test qui échoue pour la raison prévue avant de corriger. Montre l’échec initial et la réussite du même test après correction. Simplifie le code et vérifie que le test passe toujours.

**Cas pratique** · Reproduis la disparition du dernier caractère d’un titre à la sauvegarde. Le test doit lire « Fil » avant le correctif et « Film » après.

**Outils du cas pratique** · Jest · Playwright

<a id="core3"></a>

## SOLID, KISS, YAGNI

*Toujours*

**Garantie** · Une responsabilité par unité, la solution la plus simple, rien de construit pour un besoin hypothétique. Une règle métier n'a qu'une source.

**Preuve** · Chaque abstraction et chaque dépendance a un usage concret chez un consommateur réel.

**Risque** · Des couches d'abstraction que personne n'utilise, et un code que plus personne n'ose toucher.

**Exemple** · Le port de paiement existe dès le départ, avec une seule implémentation. Pas de couche « multi-fournisseurs » ni d'options génériques tant qu'il n'y a qu'un fournisseur : on généralise le jour où le deuxième arrive.

**SOLID, KISS et YAGNI · Nouvelle abstraction** · Sépare les responsabilités qui évoluent indépendamment. Limite les abstractions aux besoins observés. Relie chaque abstraction à un usage actuel et teste la décision sans déclencher d’effet externe.

**Cas pratique** · Désactive le serveur de messagerie et génère un reçu. Un couplage inutile casse le rendu alors que le PDF devrait rester téléchargeable.

**Outils du cas pratique** · Vitest · PDF.js

<a id="core4"></a>

## Invariants et autorité

*Toujours*

**Garantie** · Nommer le fait qui doit rester vrai et le système qui a le dernier mot dessus : la base, le fournisseur, l'OS. Cache, événement et écran ne sont que des copies.

**Preuve** · Donnée manquante, périmée ou contradictoire : une copie ne déclenche jamais seule un effet critique.

**Risque** · L'app débloque une fonction payante parce que le cache local dit « abonné », alors que l'abonnement a expiré.

**Exemple** · Invariant : « un stock ne passe jamais sous zéro ». Autorité : la base. L'écran affiche une copie, et la commande revérifie en base au moment d'écrire.

**Invariants et autorité · Invariant partagé** · Nomme la règle qui doit toujours rester vraie. Fais-la respecter par le système responsable au moment de valider l’écriture. Force deux demandes incompatibles à se chevaucher. Vérifie les réponses et relis l’état final depuis une connexion indépendante.

**Cas pratique** · Laisse le panier ouvert pendant une hausse de tarif. La commande attend la confirmation du nouveau prix et aucun débit ne part au tarif affiché hier.

**Outils du cas pratique** · Playwright · PostgreSQL

<a id="core5"></a>

## Contrats explicites

*Toute entrée externe*

**Garantie** · Tout ce qui vient de l'extérieur (formulaire, réponse d'API, webhook, fichier, stockage local) est validé à l'entrée et typé. Une panne ne se déguise pas en zéro, liste vide ou succès. L'heure et le hasard sont fournis en paramètre pour pouvoir être fixés en test.

**Preuve** · Valeurs limites, expiration, erreurs. Le contrat d'une interface est vérifié avec sa vraie implémentation.

**Risque** · L'API tombe, le code attrape l'erreur et renvoie `[]`, et l'écran affiche « Aucune commande » au lieu de « Chargement impossible ».

**Exemple** · La réponse passe par un schéma de validation. On obtient soit des données valides, soit une erreur typée `NetworkError` que l'écran traite à part. La fonction reçoit `now` en paramètre au lieu d'appeler `Date.now()`.

**Outils** · Zod ou Valibot pour valider et typer une entrée en TypeScript. JSON Schema avec Ajv quand le schéma doit être partagé entre langages. OpenAPI pour décrire une API. Pact pour tester que client et serveur respectent le même contrat. `class-validator` côté NestJS.

**Contrats explicites · Champ facultatif** · Distingue champ absent, valeur nulle et chaîne vide dans le contrat. Valide chaque variante à l’entrée. Envoie les trois variantes depuis le même état initial. Relis les données après chacune et vérifie qu’un refus ne modifie rien.

**Cas pratique** · Modifie uniquement la couleur d’un projet dont la description est déjà remplie. Si le décodeur confond omission et suppression, la description disparaît au lieu de rester intacte.

**Outils du cas pratique** · OpenAPI · Supertest

<a id="core6"></a>

## Montants exacts

*Dès qu'il y a de l'argent*

**Garantie** · Entiers en plus petite unité (centimes) dans le métier. Chaînes dans le JSON, car beaucoup de lecteurs JSON, dont JavaScript, convertissent les nombres en flottants et perdent la précision au-delà de 253. L'affichage n'est jamais la source d'un calcul.

**Preuve** · La somme des parts égale strictement le total. Un garde bloque les allers-retours par nombre à virgule.

**Risque** · `0.1 + 0.2` vaut `0.30000000000000004`. Un centime disparaît ou apparaît dans une répartition.

**Exemple** · 10 € à trois : 334, 333 et 333 centimes. Le reste va à une part désignée par une règle fixe, et le total refait exactement 1000.

**Outils** · `BigInt` natif, `dinero.js` ou `decimal.js`. En base : colonne entière ou `NUMERIC`, jamais `FLOAT`.

**Montants exacts · Calcul monétaire** · Conserve la devise et le montant exact en unités mineures. Définis les règles d’arrondi et d’attribution du reste. Teste une répartition avec reste. Vérifie le total exact et l’attribution du reste selon la règle définie.

**Cas pratique** · Ajoute trois articles à 0,10 € et déduis un bon de 0,30 €. Le solde doit être exactement nul et aucun paiement ne doit démarrer.

**Outils du cas pratique** · Vitest · decimal.js

<a id="core7"></a>

## Temps et fuseaux

*Date stockée, échéance, tâche planifiée*

**Garantie** · Les instants sont stockés en UTC, le fuseau s'applique à l'affichage. L'horloge de l'appareil ne décide jamais d'une échéance ni d'un ordre.

**Preuve** · Minuit, changement d'heure, appareil décalé de plusieurs heures.

**Risque** · Une offre « jusqu'au 31 » expire à des heures différentes selon le pays, ou un utilisateur recule l'horloge de son téléphone pour la prolonger.

**Exemple** · Le serveur compare `expiresAt` (UTC) à sa propre horloge. L'app affiche la date dans le fuseau de l'utilisateur.

**Outils** · `timestamptz` sur Postgres. Luxon, `date-fns-tz` ou l'API Temporal. Horloges simulées de Jest ou Vitest pour fixer l'heure en test.

**Temps et fuseaux · Récurrence locale** · Conserve l’heure civile et le fuseau choisi. Calcule les occurrences selon le calendrier et définis le traitement des heures absentes ou répétées. Simule les deux changements d’heure. Vérifie les heures locales et le nombre d’occurrences selon la règle choisie.

**Cas pratique** · Insère une séance à 23 h 30 à Montréal le 31 janvier. Un regroupement par date UTC la mettrait en février, le bilan local doit la compter en janvier.

**Outils du cas pratique** · Temporal · Vitest

<a id="core8"></a>

## Niveau de test adapté

*Écrire un test*

**Garantie** · Une décision métier se teste en unitaire. Une frontière (base, SDK, transport) se teste branchée pour de vrai. Peu de parcours complets, sur les chemins critiques.

**Preuve** · Le rapport dit ce qui était simulé et ce qui était réel.

**Risque** · Mille tests verts sur des simulations, et la première vraie requête SQL échoue en production.

**Exemple** · Le calcul d'une remise : test unitaire. « La commande est bien enregistrée » : test avec une vraie base. « Je m'inscris et j'achète » : un seul parcours de bout en bout.

**Outils** · Jest ou Vitest en unitaire. Testcontainers pour une vraie base en test. Playwright pour un parcours web, Maestro ou Detox pour un parcours mobile.

**Le bon niveau de test · Choix des tests** · Choisis le niveau le plus simple qui expose le défaut. Couvre les règles à l’unité, les échanges en intégration et les parcours critiques de bout en bout. Pour chaque risque, indique quelle assertion échouerait, à quel niveau et pourquoi. Signale les dépendances simulées.

**Cas pratique** · Remplace temporairement « au moins 18 ans » par « plus de 18 ans ». Le test du domaine doit échouer le jour des 18 ans sans lancer le navigateur.

**Outils du cas pratique** · Vitest · Playwright

<a id="core9"></a>

## Tests contre de vrais services

*Test qui touche une base, une file ou un cache*

**Garantie** · La base, la file ou le cache utilisés en test sont les mêmes logiciels, dans les mêmes versions qu'en production, lancés dans des conteneurs neufs à chaque exécution. Les migrations sont appliquées comme en production. Chaque test part de données connues.

**Preuve** · La suite tourne de la même façon sur un poste neuf et en CI, sans rien installer à la main. Deux exécutions de suite donnent le même résultat.

**Risque** · Les tests passent sur SQLite en mémoire, la production tourne sur Postgres. Une contrainte, un type JSON ou un verrou se comporte autrement, et le bug n'apparaît qu'en production.

**Exemple** · Au lancement de la suite, un conteneur Postgres 16 démarre, reçoit les migrations, puis chaque test s'exécute dans une transaction annulée à la fin.

**Outils** · Testcontainers, Docker Compose avec un profil de test, les services de conteneurs des CI (GitHub Actions, GitLab).

**Services réels en intégration · Dépendance externe** · Relie l’adaptateur au service réel dans un environnement de test isolé. Indique les composants encore simulés. Vérifie le résultat observable depuis un client indépendant. Pour une promesse de persistance, relis les données après redémarrage.

**Cas pratique** · Écris deux réservations portant la même référence dans une vraie base de test. Un dépôt simulé pourrait accepter les deux, la base doit refuser la seconde.

**Outils du cas pratique** · Testcontainers · PostgreSQL

<a id="core10"></a>

## Test instable

*Résultat qui varie d'un lancement à l'autre*

**Garantie** · C'est un défaut à diagnostiquer, pas un test à relancer. S'il faut l'écarter, la mise à l'écart est nommée, datée et a un responsable.

**Preuve** · Cause identifiée, ou mise à l'écart visible dans le rapport.

**Risque** · On prend l'habitude de relancer jusqu'au vert, et le jour où le test signale un vrai problème d'ordre, personne ne le croit.

**Exemple** · Un test échoue une fois sur dix : il dépend de l'ordre de deux requêtes. On force cet ordre dans le test au lieu d'ajouter une pause.

**Outils** · Relancer le test cent fois en boucle pour le reproduire. `--detectOpenHandles` de Jest pour les ressources non fermées.

**Test intermittent · Échec intermittent** · Conserve la première trace et isole les données de chaque essai. Remplace les attentes arbitraires par des signaux explicites. Force l’ordre qui déclenche le défaut puis l’ordre inverse. Vérifie les deux résultats après correction.

**Cas pratique** · Exécute le test de remise après celui qui active une promotion, puis inverse l’ordre. Le total hors promotion doit rester identique dans les deux exécutions.

**Outils du cas pratique** · Vitest · GitHub Actions
