# Migrer des données

Travaille sur une copie jetable et isolée. Vérifie la coexistence des versions et la restauration. Aucune migration sur un environnement partagé.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Évolution du schéma (Versions simultanées) — Ajoute le nouveau schéma, migre les données puis bascule les lectures. Maintiens l’ancien contrat tant que des versions prises en charge en dépendent. Alterne les écritures des deux versions sur les mêmes données. Relis chaque modification depuis les deux versions.

- Migration sans interruption (Migration sous charge) — Borne l’attente des verrous. Migre par petits lots et enregistre un point de reprise à chaque validation. Interromps la copie sous charge en environnement isolé. Vérifie le délai des écritures et l’absence de doublons ou d’omissions après reprise.

- Restauration vérifiée (Sauvegarde à vérifier) — Restaure une sauvegarde dans un environnement isolé. Mesure le temps de reprise et l’écart avec la dernière écriture attendue. Relis des données récentes et leurs dépendances depuis le système restauré. Compare leur intégrité et les mesures de reprise aux objectifs.

- Jeux d’essai reproductibles (Tests avec état) — Génère des données fictives isolées par test. Fixe l’horloge et prépare les valeurs de part et d’autre de la limite. Lance deux suites en parallèle. Vérifie que chacune retrouve ses propres données et les mêmes résultats aux limites.

- Répétition du retour arrière (Évolution du schéma) — Garde le schéma compatible avec les deux versions. Répète le retour arrière avant de retirer les anciens champs. Sur une copie isolée, écris avec la nouvelle version puis rétablis l’ancienne. Vérifie la lecture et une nouvelle écriture.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [data4](../rules/data.md#data4) · [data5](../rules/data.md#data5) · [data6](../rules/data.md#data6) · [data7](../rules/data.md#data7) · [ops7](../rules/ops.md#ops7)
