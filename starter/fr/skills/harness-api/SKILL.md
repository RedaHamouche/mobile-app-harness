---
name: harness-api
description: Modifier un contrat API, une autorisation ou des écritures concurrentes. Exclure un simple changement de texte côté client.
---

# Vérifier le contrat

Lis `.agent-harness/workflow.md` depuis la racine si nécessaire. Dans `.agent-harness/briefs/`, choisis le risque principal. Pour une revue seule, reste en lecture seule et propose le test sans l’exécuter.

- `write.md` pour une mutation. Compare la réponse et les effets persistants après une réponse perdue. Pour un endpoint de lecture, vérifie le contrat, les droits, le coût et les risques de lecture indiqués par le routeur.
- `auth.md` pour les droits. Compare deux comptes sur la même cible et vérifie séparément les données métier et les traces.
- `concurrency.md` pour une course. Fixe l’ordre de deux écritures et relis le résultat depuis une connexion indépendante.

Isole tout essai qui écrit. Si le moteur cible manque, distingue les garanties testées localement de celles qui demandent une intégration. Rapporte le résultat observable et le test qui le démontre.
