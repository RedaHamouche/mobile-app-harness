globalThis.chapters = {
  start: [
    ["Installation","Installation"],
    ["4 skills, 14 briefs et 128 règles pour Claude Code et Codex. Ton agent choisit les contrôles utiles à chaque tâche.","4 skills, 14 briefs and 128 rules for Claude Code and Codex. Your agent picks the checks that fit each task."],
    ["Avec ton agent","With your agent","Colle le prompt dans le chat de ton projet. L’agent adapte le kit à tes tests.","Paste the prompt in your project chat. Your agent adapts the kit to your tests."],
    ["Avec Git","With Git","Lance la commande à la racine de ton projet, puis suis le README.","Run the command from your project root, then follow the README."]
  ],
  layers: [
    ["Les couches","Layers"],
    ["« Software is solved. » Deux agents peuvent livrer une route de réservation avec des tests au vert. Demande-leur ce qui empêche deux clients de réserver la dernière place.","“Software is solved.” Two agents can ship a booking endpoint with passing tests. Ask each one what stops two clients from booking the last seat."],
    ["Contrat du projet","Project contract","Donne à l’agent les chemins autorisés, les décisions actives et les commandes de test. Garde les exercices sur une base isolée.","Give the agent its scope, active decisions and test commands. Keep experiments on an isolated database."],
    ["Domaine","Domain","Un siège ne peut avoir qu’une réservation active par trajet. Exprime cette règle indépendamment du serveur HTTP.","One seat can have at most one active booking per trip. Express that rule independently of the HTTP server."],
    ["Application","Application","Vérifie les droits, tente la réservation et retourne le reçu. Prévois le cas où le client ne reçoit aucune réponse.","Check access, attempt the booking and return a receipt. Account for the case where the client receives no response."],
    ["Infrastructure","Infrastructure","Rends la décision atomique. Une contrainte en base protège le siège même si deux requêtes arrivent ensemble.","Make the decision atomic. A database constraint protects the seat even when two requests arrive together."],
    ["Exploitation","Operations","Relie chaque version à son paquet. Surveille les conflits et répète la restauration avant une mise en ligne autorisée.","Trace each version to its package. Monitor conflicts and rehearse recovery before an authorized rollout."]
  ],
  loop: [
    ["La boucle","The loop"],
    ["De la demande à la preuve. Pour chaque étape, conserve ce qui permet à une autre personne de reproduire le résultat.","From issue to evidence. Keep enough information at each step for another person to reproduce the result."],
    ["Inspecter","Inspect","Lis les changements locaux et les règles des chemins concernés. Une revue se fait en lecture seule.","Read local changes and the rules for affected paths. Keep a review read-only."],
    ["Cadrer","Specify","Deux clients réclament le siège 12. Un seul reçoit un reçu de réservation. L’autre obtient le conflit prévu au contrat.","Two clients request seat 12. Exactly one receives a booking receipt. The other gets the documented conflict."],
    ["Reproduire","Reproduce","Suspends la première écriture avant sa validation. Lance la seconde sur une autre connexion, puis libère la première. Observe l’échec attendu.","Pause the first write before commit. Start the other on a separate connection, then release the first. Observe the expected failure."],
    ["Corriger","Implement","Garde la règle dans le domaine. L’adaptateur réalise une écriture atomique et le contrôleur traduit son résultat.","Keep the rule in the domain. The adapter performs an atomic write and the controller translates its outcome."],
    ["Vérifier","Verify","Relis le résultat depuis une nouvelle connexion. Rejoue le cas en annulant la première transaction. La seconde doit alors réussir.","Read the result from a fresh connection. Repeat with the first transaction rolled back. The second should now succeed."],
    ["Livrer","Deliver","Relis le diff. Vérifie les consommateurs affectés, exécute la validation du lot et indique la révision et les risques non testés.","Review the diff. Check affected consumers, run batch validation and report the revision and untested risks."]
  ],
  principles: [
    ["Principes","Principles"]
  ],
  proof: [
    ["Les preuves","Proof"],
    ["Deux réponses HTTP réussies peuvent masquer une double écriture. Observe le résultat durable dans le système qui décide.","Two successful HTTP responses can hide a duplicate write. Observe the lasting result in the system responsible for it."],
    ["Concurrence","Concurrent requests","Deux connexions demandent la dernière place au même instant. Relis les lignes validées. Une seule réservation doit exister.","Two connections request the last seat at the same time. Read the committed rows. Exactly one booking should exist."],
    ["Réponse perdue","Lost reply","Ignore la réponse après validation. Si le contrat le permet, rejoue avec la même clé. Retrouve le même reçu et un seul événement.","Drop the reply after commit. If the contract permits, retry with the same key. Expect the same receipt and just one event."],
    ["Intention modifiée","Changed intent","Réutilise la clé pour un autre siège. Attends un refus et aucune modification des deux réservations.","Reuse the key for another seat. Expect rejection and no changes to either reservation."],
    ["Droits retirés","Revoked access","Retire l’accès avant la nouvelle tentative. Même un ancien reçu doit rester inaccessible.","Revoke access before the retry. Even a prior receipt should remain inaccessible."],
    ["Exercice local","Local exercise","Les cinq tests SQLite simulent des appels successifs. Les appels HTTP et la concurrence sur le moteur cible restent à tester séparément.","Five SQLite tests model sequential calls. HTTP and concurrency on your target database require separate tests."]
  ],
  mechanisms: [
    ["Les mécanismes","Mechanisms"],
    ["Une erreur récurrente mérite un contrôle reproductible. Place-le au moment où son coût est justifié.","When a failure recurs, make the check repeatable. Run it where its cost makes sense."],
    ["À la lecture","On read","Route les chemins modifiés vers les quelques contrats utiles. Si la règle est partagée, retrouve ses consommateurs.","Map changed paths to the few contracts they need. If a rule is shared, trace its consumers."],
    ["À l’écriture","On edit","Lance le lint ciblé et le test qui reproduit le défaut. Donne le fichier, la ligne et la raison de l’échec.","Run targeted lint and the failing regression test. Show the file, line and cause of failure."],
    ["Avant fusion","Before merge","Relie chaque identifiant de rejeu à un scénario et au titre d’un test d’intégration réussi. Réutilise le rapport de cette exécution. Relis les assertions.","Match each replay ID to a scenario and a passing integration test title. Reuse this run’s report. Read the assertions."],
    ["Avant livraison","Before release","Construis une fois le paquet de production dans un dossier isolé. Contrôle ses points d’entrée et relie la révision au paquet livré.","Build the production package once in an isolated folder. Check its entry points and tie the shipped artifact to the tested revision."],
    ["Pour la garde","For the guard","Soumets un identifiant inconnu, un test ignoré et un cas conforme. Seul le troisième doit passer.","Submit an unknown ID, a skipped test and a valid case. Only the third should pass."]
  ],
  toolbox: [
    ["Les outils","Toolbox"],
    ["Choisis un outil selon la question à trancher. Conserve ses limites dans le compte rendu.","Choose a tool for the question at hand. Keep its limits in the final report."],
    ["Git","Git","Isole le correctif, relis les fichiers préparés, note la révision et vérifie les modifications concurrentes.","Isolate the patch, review staged files, record the revision and check for concurrent edits."],
    ["Testcontainers","Testcontainers","Teste deux connexions sur le moteur cible. Conserve l’ordre des transactions et les lignes finales.","Exercise two connections on the target engine. Record transaction order and final rows."],
    ["Tests de contrat","Contract tests","Fais lire la nouvelle réponse par l’ancien client. Vérifie la valeur décodée.","Feed the new response to the old client. Check the decoded value."],
    ["Playwright · Maestro","Playwright · Maestro","Rejoue le parcours critique. Conserve les captures et précise ce qui exige encore un appareil physique.","Replay the critical path. Capture the result and name what still needs a physical device."],
    ["OpenTelemetry","OpenTelemetry","À charge égale, compare le nombre de requêtes, la latence au 95ᵉ centile et les échecs.","At equal load, compare request count, p95 latency and failures."]
  ],
  glossary: [
    ["Glossaire","Glossary"],
    ["Les termes à connaître pour relire le travail d’un agent.","Working terms for reviewing an agent’s work."],
    ["Harnais","Harness","Les consignes, outils et contrôles qui guident l’agent et permettent de vérifier le résultat.","The instructions, tools and checks that guide the agent and let you verify the result."],
    ["Invariant","Invariant","Une règle qui reste vraie après chaque opération validée.","A rule that must hold after every committed operation."],
    ["Idempotence","Idempotency","Répéter la même opération préserve son effet attendu.","Repeating an operation preserves its intended effect."],
    ["Entrelacement","Interleaving","L’ordre des étapes de plusieurs opérations concurrentes.","The order of steps across concurrent operations."],
    ["Garde","Guard","Un contrôle automatique qui refuse une violation précise.","An automated check that rejects a specific violation."],
    ["Artefact","Artifact","Le paquet construit depuis une révision et retenu pour la livraison.","The package built from a revision and selected for delivery."]
  ]
}
