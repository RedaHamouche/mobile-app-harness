# Agent Harness

**« Software is solved. »** Demande à deux agents de créer une API pour réserver la dernière place d’un train. Chacun peut livrer une API fonctionnelle, des tests au vert et une explication convaincante. Demande-leur ensuite ce qui arrive quand deux requêtes se croisent et qu’une réponse se perd.

Le harnais réunit les décisions du projet, les contrôles à choisir et les preuves attendues. Suivons une modification de la première lecture à la livraison.

[Guide interactif](https://redahamouche.github.io/mobile-app-harness/?lang=fr) · [English](guide.md) · [Sources](sources.md)

## 1. [Installation](https://redahamouche.github.io/mobile-app-harness/?lang=fr#start)

Ouvre ton projet dans Claude Code ou Codex et copie le [prompt d’installation](README.fr.md). L’agent suit la [procédure](SETUP.fr.md) et associe les tâches aux chemins et aux commandes réels du dépôt. Les [14 briefs et 128 règles](starter/fr/README.md) restent disponibles dans `.agent-harness/`. Les quatre skills s’installent dans les dossiers de chaque agent. L’agent peut combiner la tâche, le chemin et le risque en un seul appel hors ligne.

Dans une nouvelle session, demande une revue en lecture seule d’un chemin existant. Vérifie la consigne chargée, le test choisi et la preuve attendue. Pour un test de contraste, demande ensuite un changement de libellé qui mentionne une API. L’agent doit choisir le brief de rédaction et laisser le contrat intact. Lors d’une modification autorisée, note les choix durables et leur portée dans les [préférences](starter/fr/preferences.md).

## 2. [Les couches](https://redahamouche.github.io/mobile-app-harness/?lang=fr#layers)

Garde les consignes communes courtes. Place chaque règle là où l’agent en aura besoin.

| Couche | Ce que l’agent cherche | Exemple |
|---|---|---|
| Projet | Périmètre, autorisations et commande de validation | Travailler dans un environnement de test isolé |
| Domaine | Vocabulaire et règles | Une seule réservation active par siège et par trajet |
| Application | Étapes et traitement des échecs | Vérifier les droits, réserver, renvoyer un reçu |
| Infrastructure | Garanties des services réels | Une contrainte en base refuse les doublons |
| Livraison | Contrôles et reprise | Vérifier la version déployée et suivre les conflits |

Lis le test voisin et la décision qui l’explique. Si un contrat change, retrouve ses utilisateurs. Pour travailler en parallèle, attribue des fichiers distincts à chaque agent et confie le contrat commun à un seul.

## 3. [La boucle](https://redahamouche.github.io/mobile-app-harness/?lang=fr#loop)

1. **Inspecter.** Repère les modifications locales et celles déjà préparées pour le commit. Préserve les travaux en cours. Une revue reste en lecture seule.
2. **Cadrer.** Le siège 12 est libre. Deux voyageurs le demandent. Un seul obtient la réservation. L’autre reçoit le conflit prévu au contrat.
3. **Reproduire.** Dans une base jetable, suspends la première transaction après l’insertion et avant sa validation. Depuis une seconde connexion, tente de réserver. Observe cette tentative, puis libère la première transaction. Conserve l’échec initial.
4. **Corriger.** Garde la règle métier dans le domaine. L’adaptateur de stockage expose une opération atomique qui peut signaler un conflit. Le contrôleur traduit ce résultat en réponse HTTP.
5. **Vérifier.** Rejoue le même ordre et relis la base depuis une nouvelle connexion. Recommence en annulant la première transaction. Le second voyageur doit alors pouvoir réserver.
6. **Relire.** Justifie chaque fichier modifié. Teste les clients concernés et valide le projet sur la révision finale. Note ce qui manque.

## 4. [Les principes](https://redahamouche.github.io/mobile-app-harness/?lang=fr#principles)

Choisis l’un des 14 [briefs](https://redahamouche.github.io/mobile-app-harness/?lang=fr#brief) pour obtenir 3 à 8 contrôles. Le routeur peut proposer chacune des [128 règles](starter/fr/README.md) selon le chemin ou le risque.

Supposons que le service doive prévenir un autre système après avoir enregistré la réservation. Lance `node .agent-harness/route.cjs write --risk "événement asynchrone"` dans le projet installé. Ouvre [`network2`](starter/fr/rules/network.md#network2) et examine le cas où le processus s’arrête juste après la validation en base, avant l’envoi de la notification.

| Déclencheur | Sélection | Question |
|---|---|---|
| Déplacement d’une règle métier | `architecture` | Le domaine peut-il trancher sans serveur web ? |
| Écritures simultanées | `concurrency` | Quelle donnée fait foi en base ? |
| Nouvelle réponse API | `write` | Le plus ancien client pris en charge peut-il encore la lire ? |
| Remplacement d’une colonne | `migration` | Les deux versions peuvent-elles écrire pendant la transition ? |

Avant une refactorisation, fige le comportement actuel. Pour un défaut, applique le développement piloté par les tests (TDD). Observe le test échouer pour la raison signalée, corrige le défaut, puis simplifie le code.

## 5. [Les preuves](https://redahamouche.github.io/mobile-app-harness/?lang=fr#proof)

Une réservation peut réussir malgré un délai dépassé côté client. Vérifie cette incertitude séparément de la concurrence.

- **Réponse perdue.** Sur une API qui garantit le rejeu par clé, valide la réservation, écarte la réponse et renvoie la même clé d’opération. Attends le même reçu, une réservation et un seul événement de confirmation.
- **Intention différente.** Réutilise la clé pour un autre siège. Vérifie le refus et l’absence de changement sur les deux sièges.
- **Accès révoqué.** Retire les droits avant le rejeu. Vérifie que le service ne divulgue aucun reçu.
- **Exercice local.** Lance `python3 example/replay.py`. Les cinq [tests SQLite](example/replay.py) simulent des appels successifs en mémoire. Teste séparément HTTP et les transactions concurrentes sur le moteur cible.

Pour chaque résultat, indique la révision, la commande, l’observation, les dépendances simulées et les limites.

## 6. [Les mécanismes](https://redahamouche.github.io/mobile-app-harness/?lang=fr#mechanisms)

Automatise les erreurs récurrentes. Associe par exemple chaque route d’écriture à un scénario. Compare les identifiants aux tests d’intégration réussis pendant cette validation. Essaie un identifiant absent, un test ignoré et un cas conforme. Seul le dernier doit passer. Relis les assertions pour confirmer qu’elles comptent les effets réels.

Pendant les modifications, lance le test ciblé. En fin de lot, réutilise le rapport de la suite pour vérifier les références et construis le paquet une seule fois par version candidate. Compare le délai avant le premier échec utile, le temps total et les reprises sur des tâches similaires.

## 7. [Les outils](https://redahamouche.github.io/mobile-app-harness/?lang=fr#toolbox)

| Besoin | Exemple | Preuve à garder |
|---|---|---|
| Isoler le correctif | Git | Différence finale et révision |
| Ordonner les écritures | Testcontainers et client SQL | Ordre des transactions et lignes finales |
| Vérifier la compatibilité | Tests de contrat | Nouvelle réponse lue par l’ancien client |
| Expliquer une lenteur | OpenTelemetry | Taille de l’échantillon, latence p95 et erreurs à charge égale |

Avant un déploiement autorisé, répète la reprise sur une copie isolée et fixe le seuil de retour arrière. Une fois en ligne, vérifie l’identifiant du paquet, essaie une réservation et compare les erreurs au niveau habituel.

## 8. [Glossaire](https://redahamouche.github.io/mobile-app-harness/?lang=fr#glossary)

- **Invariant** — Règle vraie après chaque transaction validée.
- **Idempotence** — Répéter la même opération préserve l’effet attendu.
- **Entrelacement** — Ordre des étapes de plusieurs opérations concurrentes.
- **Garde** — Contrôle automatique qui refuse une violation précise.
- **Artefact** — Paquet construit depuis une révision et retenu pour la livraison.
