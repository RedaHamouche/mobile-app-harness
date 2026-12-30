# Créer un écran

Identifie ce qu’on doit voir en premier et l’action attendue. Une fois la direction validée, examine le résultat sur petit écran.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Valider la maquette avant de coder (Création ou refonte) — Présente la tâche principale en maquette avec un contenu réaliste et un cas difficile. Fais confirmer la direction avant de coder. Référence la version approuvée. Vérifie que le libellé le plus long tient dans l’espace prévu.

- Partir du design system (Nouveau contrôle d’interface) — Cherche une variante adaptée dans les composants partagés avant de créer un contrôle sur mesure. Dans les thèmes disponibles, vérifie que le contrôle suit les styles partagés et reste lisible.

- Loi de Jakob (Action familière) — Reprends le geste et les repères déjà utilisés pour cette action sur la plateforme. Vérifie le geste sur un exemple natif. En test utilisateur, observe la première tentative sans donner d’indice.

- Loi de Hick-Hyman (Choix avant une action) — Rends le choix courant directement accessible. Dévoile les options rares sur demande. Parcours le cas courant puis cherche une option rare. Relève les étapes superflues et les choix introuvables.

- Distinguer les états (Contenu chargé à distance) — Distingue chargement, contenu, absence de résultat et erreur. Prévois une reprise. Ralentis la requête, provoque un échec puis réessaie. Réserve l’état vide à une réponse réussie sans résultat.

- Heuristiques de Nielsen (Refonte ou résultat incertain) — Montre l’état, emploie les mots de la personne et prévois une sortie. Pour une refonte, examine les dix heuristiques. Simule une erreur. Vérifie que l’écran indique ce qui a été conservé et comment reprendre sans perdre le reste.

- Comparer à état égal (Nouvelle capture de référence) — Fige données, heure, police et dimensions. Examine chaque écart avant de remplacer la référence. Décale un seul élément dans un essai témoin. Vérifie que la comparaison isole ce déplacement.

- Demander un regard indépendant (Refonte ou geste inédit) — Confie la tâche et le prototype à une personne qui découvre l’écran. Garde le parcours attendu pour toi. Note le premier geste et les hésitations. Après correction, répète l’essai avec une autre personne.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [front8](../rules/front.md#front8) · [ui1](../rules/ui.md#ui1) · [ux1](../rules/ux.md#ux1) · [ux3](../rules/ux.md#ux3) · [ui2](../rules/ui.md#ui2) · [ux5](../rules/ux.md#ux5) · [front4](../rules/front.md#front4) · [front10](../rules/front.md#front10)
