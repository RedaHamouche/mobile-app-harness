---
name: harness-ui
description: Créer ou refondre une interface, modifier une page web ou un geste. Pour un libellé seul, utiliser le brief copy.
---

# Examiner le rendu

Depuis la racine, consulte `.agent-harness/workflow.md` si nécessaire. Choisis un seul brief dans `.agent-harness/briefs/` selon le changement dominant. Pour les interactions, vérifie la fiche `ui5` si elle s’applique. Pour un avis seul, examine les éléments fournis sans modifier le projet.

- `screen.md` pour la hiérarchie. Compare le premier geste attendu, la référence et le résultat à largeur, données et état identiques.
- `gesture.md` pour une interaction. Observe une interruption à mi-parcours, une répétition rapide et la même action avec mouvement réduit.
- `web.md` pour une route web. Compare le premier rendu, l’état interactif et le retour par lien direct.
- `copy.md` suffit pour un libellé seul. Vérifie sa traduction la plus longue dans le composant.

Montre ce que tu as observé. Identifie la taille testée et l’écart restant. Une simulation ne prouve ni la prise en main sur téléphone ni un essai utilisateur.
