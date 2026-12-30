# Refactoriser le domaine

Fige le comportement observable avant de déplacer la règle métier. Compare les résultats après le changement.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- DDD et Clean Architecture (Règle métier) — Isole la décision dans le domaine. Définis les ports nécessaires et place les dépendances externes dans les adaptateurs. Teste la règle sans base ni réseau, puis vérifie chaque adaptateur modifié avec le service réel en environnement isolé.

- SOLID, KISS et YAGNI (Nouvelle abstraction) — Sépare les responsabilités qui évoluent indépendamment. Limite les abstractions aux besoins observés. Relie chaque abstraction à un usage actuel et teste la décision sans déclencher d’effet externe.

- Le bon niveau de test (Choix des tests) — Choisis le niveau le plus simple qui expose le défaut. Couvre les règles à l’unité, les échanges en intégration et les parcours critiques de bout en bout. Pour chaque risque, indique quelle assertion échouerait, à quel niveau et pourquoi. Signale les dépendances simulées.

- Limiter la portée du correctif (Changement local) — Modifie la plus petite unité cohérente. Sépare les nettoyages sans lien, les dépendances et les fichiers produits automatiquement. Relie chaque fichier modifié à la demande ou à sa vérification.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [core1](../rules/core.md#core1) · [core3](../rules/core.md#core3) · [core8](../rules/core.md#core8) · [agent6](../rules/agent.md#agent6)
