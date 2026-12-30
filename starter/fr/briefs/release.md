# Livrer une version

Identifie la version testée, le parcours critique, le signal de panne et le retour possible. Toute publication nécessite une autorisation.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Relecture indépendante (Changement transversal ou sensible) — Relis le diff à partir du scénario et des contraintes. Formule ton diagnostic avant de le comparer à celui de l’auteur. Relie chaque défaut au fichier, à la ligne et à un cas reproductible. Indique les parcours non vérifiés.

- Relier la preuve au bon commit (Avant de livrer) — Vérifie l’identité du code testé, du paquet construit et du paquet proposé à la livraison. Invalide le résultat si les entrées ont changé. Joins la révision, l’identifiant du paquet et les contrôles omis. Confirme que les entrées sont restées stables.

- De la préproduction à la production (Promotion en production) — Teste en préproduction le paquet destiné à la production. Sépare les configurations et respecte les autorisations de diffusion. Compare les identifiants immuables du paquet testé et du candidat. Bloque la promotion en cas d’écart.

- Répétition du retour arrière (Évolution du schéma) — Garde le schéma compatible avec les deux versions. Répète le retour arrière avant de retirer les anciens champs. Sur une copie isolée, écris avec la nouvelle version puis rétablis l’ancienne. Vérifie la lecture et une nouvelle écriture.

- Vérification après déploiement (Après un déploiement) — Vérifie la version servie et un parcours critique avec un compte de test dédié. Évite les effets externes. Confirme le résultat attendu depuis l’adresse publiée. Retrouve la révision prévue dans la trace du parcours.

- Observabilité (Traitement en plusieurs étapes) — Propage un identifiant de corrélation opaque. Relie erreurs, durées et tentatives sans journaliser les données traitées. Provoque un échec contrôlé en environnement isolé. Retrouve l’étape fautive et le nombre de tentatives à partir de l’identifiant.

- Garder les anciennes versions compatibles (Anciennes versions installées) — Conserve les champs nécessaires aux versions prises en charge. Guide les versions expirées vers la mise à jour. Termine le parcours sur la plus ancienne version prise en charge. Vérifie que la version expirée propose une mise à jour sans boucle.

- Prévoir un incident après publication (Diffusion d’une version native) — Prépare une diffusion progressive et une désactivation à distance pour les versions déjà installées. Désactive la nouveauté sur une version candidate de test. Vérifie que le parcours habituel fonctionne sans réinstallation.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [ops1](../rules/ops.md#ops1) · [agent12](../rules/agent.md#agent12) · [ops2](../rules/ops.md#ops2) · [ops7](../rules/ops.md#ops7) · [ops8](../rules/ops.md#ops8) · [ops9](../rules/ops.md#ops9) · [mobile3](../rules/mobile.md#mobile3) · [mobile5](../rules/mobile.md#mobile5)
