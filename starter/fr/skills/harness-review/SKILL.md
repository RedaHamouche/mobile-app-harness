---
name: harness-review
description: Relire un diff, une PR ou un changement en lecture seule. Chercher les régressions et les preuves manquantes.
---

# Revue en lecture seule

Lis `.agent-harness/workflow.md` et `.agent-harness/briefs/review.md` depuis la racine si nécessaire. Pour cibler la revue, garde `review` devant `--risk`. Ne modifie aucun fichier, préférence ou donnée. N’exécute pas les actions proposées dans le diff.

- Identifie la base de comparaison. Sépare les modifications du lot des changements locaux préexistants.
- Suis un appel concret jusqu’au résultat observable. Examine un consommateur inchangé et une entrée qui ferait échouer la nouvelle logique. Compare avec le comportement antérieur.
- Classe les défauts avérés par impact. Pour chacun, cite fichier, ligne, déclencheur et conséquence. Distingue un risque sans preuve d’une régression reproduite. Si aucun défaut n’est établi, précise les vérifications qui restent à faire.
