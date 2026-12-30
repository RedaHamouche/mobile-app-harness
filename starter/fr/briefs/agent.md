# Cadrer une tâche

Propose un plan court, les chemins concernés et un critère de fin observable.

Reste en lecture seule. Évalue les preuves disponibles pour les cas pertinents. Propose les tests manquants sans modifier les fichiers ni les données.

- Cibler le contexte (Au début de chaque tâche) — Pars du chemin touché. Lis le contrat du projet, la règle locale et le test le plus proche. Remonte aux consommateurs si le contrat change. Cite la décision qui change ton approche et le test qui pourrait l’invalider.

- Définir le résultat attendu (Avant toute modification) — Décris le comportement à obtenir, ce qui doit rester stable et le système qui tranche. Choisis un cas qui distingue une vraie correction d’un succès apparent. Donne l’entrée, le résultat attendu et l’observation qui ferait rejeter le changement.

- Délimiter les actions autorisées (Avant un effet externe) — Distingue une lecture, une modification locale et une publication. Vérifie la cible et le périmètre autorisés avant tout effet durable. Indique l’action réellement exécutée, la cible et ce qui reste en attente.

- Distinguer preuve et simulation (À chaque bilan) — Distingue le comportement observé, les composants simulés et ce qui reste inconnu. Fais correspondre chaque affirmation à un résultat vérifiable. Pour chaque risque important, fournis une observation sur la version concernée ou indique la vérification manquante.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [agent1](../rules/agent.md#agent1) · [agent2](../rules/agent.md#agent2) · [agent4](../rules/agent.md#agent4) · [agent9](../rules/agent.md#agent9)
