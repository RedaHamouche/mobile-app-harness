# Corriger un défaut

Reproduis le défaut, corrige sa cause et vérifie le cas voisin le plus fragile.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Cibler le contexte (Au début de chaque tâche) — Pars du chemin touché. Lis le contrat du projet, la règle locale et le test le plus proche. Remonte aux consommateurs si le contrat change. Cite la décision qui change ton approche et le test qui pourrait l’invalider.

- Reproduire avant de corriger (Défaut signalé) — Réduis le problème à la plus petite séquence qui échoue pour la raison prévue. Conserve les données et l’ordre des événements pendant la correction. Relance le même test et montre la différence observée avant et après.

- TDD par scénario (Changement de comportement) — Décris les conditions initiales, l’action et le résultat attendu. Écris un test qui échoue pour la raison prévue avant de corriger. Montre l’échec initial et la réussite du même test après correction. Simplifie le code et vérifie que le test passe toujours.

- Limiter la portée du correctif (Changement local) — Modifie la plus petite unité cohérente. Sépare les nettoyages sans lien, les dépendances et les fichiers produits automatiquement. Relie chaque fichier modifié à la demande ou à sa vérification.

- Rendre les contrôles proportionnés (Pendant l’itération) — Pendant la correction, exécute le test qui tranche. Élargis aux dépendants quand le risque change. Réserve la validation complète au lot final. Consigne commandes, durées et couverture manquante. Vérifie que les tests coûteux ne sont pas relancés par deux étapes.

- Distinguer preuve et simulation (À chaque bilan) — Distingue le comportement observé, les composants simulés et ce qui reste inconnu. Fais correspondre chaque affirmation à un résultat vérifiable. Pour chaque risque important, fournis une observation sur la version concernée ou indique la vérification manquante.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [agent1](../rules/agent.md#agent1) · [agent5](../rules/agent.md#agent5) · [core2](../rules/core.md#core2) · [agent6](../rules/agent.md#agent6) · [agent8](../rules/agent.md#agent8) · [agent9](../rules/agent.md#agent9)
