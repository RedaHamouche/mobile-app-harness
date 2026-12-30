# Modifier une page web

Vérifie la première réponse, le rendu interactif puis le retour via un lien direct.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Choisir le rendu par route (Nouvelle route web) — Choisis le rendu selon le public et la fraîcheur requise. Prégénère le contenu public stable et rends les vues personnelles à la demande. Lis le contenu prégénéré sans JavaScript. Compare deux sessions de test pour vérifier l’isolation des vues personnelles.

- Hydrater sans décalage (Hydratation du HTML) — Partage les données du premier rendu entre serveur et navigateur. Diffère les adaptations locales jusqu’après l’hydratation. Simule des réglages locaux différents. Vérifie que le navigateur conserve les nœuds sans avertissement puis adapte le contenu.

- Adapter le cache HTTP au contenu (Cache HTTP) — Applique no-store aux réponses confidentielles. Réserve le cache long aux ressources dont le nom contient une empreinte. Teste deux sessions via le même cache. Vérifie l’isolation des réponses privées et la réutilisation des ressources inchangées.

- Mettre l’état partageable dans l’URL (État de navigation partageable) — Encode les choix partageables dans l’URL. Ajoute une entrée d’historique à chaque validation explicite. Ouvre le lien dans un nouvel onglet, modifie un choix puis reviens en arrière. Vérifie la restauration de la sélection initiale.

- Comparer à état égal (Nouvelle capture de référence) — Fige données, heure, police et dimensions. Examine chaque écart avant de remplacer la référence. Décale un seul élément dans un essai témoin. Vérifie que la comparaison isole ce déplacement.

- Tester les largeurs intermédiaires (Mise en page adaptative) — Fais varier la largeur en continu avec du texte agrandi et des libellés longs. Teste de part et d’autre de chaque seuil. Vérifie que les actions restent lisibles et accessibles sans défilement horizontal.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [web1](../rules/web.md#web1) · [web2](../rules/web.md#web2) · [web4](../rules/web.md#web4) · [web6](../rules/web.md#web6) · [front4](../rules/front.md#front4) · [front6](../rules/front.md#front6)
