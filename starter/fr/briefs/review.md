# Relire une modification

Classe les défauts reproductibles par impact, avec fichier et ligne. Signale les vérifications manquantes.

Reste en lecture seule. Évalue les preuves disponibles pour les cas pertinents. Propose les tests manquants sans modifier les fichiers ni les données.

- Cibler le contexte (Au début de chaque tâche) — Pars du chemin touché. Lis le contrat du projet, la règle locale et le test le plus proche. Remonte aux consommateurs si le contrat change. Cite la décision qui change ton approche et le test qui pourrait l’invalider.

- Délimiter les actions autorisées (Avant un effet externe) — Distingue une lecture, une modification locale et une publication. Vérifie la cible et le périmètre autorisés avant tout effet durable. Indique l’action réellement exécutée, la cible et ce qui reste en attente.

- Relecture indépendante (Changement transversal ou sensible) — Relis le diff à partir du scénario et des contraintes. Formule ton diagnostic avant de le comparer à celui de l’auteur. Relie chaque défaut au fichier, à la ligne et à un cas reproductible. Indique les parcours non vérifiés.

- Distinguer preuve et simulation (À chaque bilan) — Distingue le comportement observé, les composants simulés et ce qui reste inconnu. Fais correspondre chaque affirmation à un résultat vérifiable. Pour chaque risque important, fournis une observation sur la version concernée ou indique la vérification manquante.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [agent1](../rules/agent.md#agent1) · [agent4](../rules/agent.md#agent4) · [ops1](../rules/ops.md#ops1) · [agent9](../rules/agent.md#agent9)
