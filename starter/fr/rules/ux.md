# Ergonomie

<a id="ux1"></a>

## Loi de Jakob

*Action familière*

**Garantie** · Reprends le geste et les repères déjà utilisés pour cette action sur la plateforme.

**Preuve** · Vérifie le geste sur un exemple natif. En test utilisateur, observe la première tentative sans donner d’indice.

**Exemple** · Demande de mettre un document en favori sans donner d’indice. Observe si l’étoile est essayée en premier et si un second appui retire le favori.

**Outils** · Figma · Lookback

<a id="ux2"></a>

## Loi de Fitts

*Cibles tactiles voisines*

**Garantie** · Rapproche l’action fréquente du pouce. Agrandis sa cible sans recouvrir les actions voisines.

**Preuve** · Touche les bords des cibles d’une main sur téléphone. Relève toute activation de la mauvaise commande.

**Exemple** · Touche le bord de la flèche de téléchargement près de la corbeille. Le fichier doit se télécharger sans ouvrir la confirmation de suppression.

**Outils** · Maestro · Accessibility Inspector

<a id="ux3"></a>

## Loi de Hick-Hyman

*Choix avant une action*

**Garantie** · Rends le choix courant directement accessible. Dévoile les options rares sur demande.

**Preuve** · Parcours le cas courant puis cherche une option rare. Relève les étapes superflues et les choix introuvables.

**Exemple** · Demande d’exporter en PDF, puis de changer le format du papier. L’export courant reste direct et la taille du papier se trouve dans les options.

**Outils** · Figma · Lookback

<a id="ux4"></a>

## Seuil de Doherty

*Appui répété pendant l’attente*

**Garantie** · Réagis dès le contact et prends 400 ms comme repère de retour perceptible pour une action ponctuelle. Suis le doigt en continu pendant un geste.

**Preuve** · Ralentis le réseau. Chronomètre séparément le premier retour visible et la confirmation du serveur.

**Exemple** · Retarde de deux secondes la création d’un projet. L’état « Création en cours » doit apparaître dès le premier appui et empêcher un second envoi.

**Outils** · Chrome DevTools · Playwright

<a id="ux5"></a>

## Heuristiques de Nielsen

*Refonte ou résultat incertain*

**Garantie** · Montre l’état, emploie les mots de la personne et prévois une sortie. Pour une refonte, examine les dix heuristiques.

**Preuve** · Simule une erreur. Vérifie que l’écran indique ce qui a été conservé et comment reprendre sans perdre le reste.

**Exemple** · Interromps un import après 8 fichiers sur 10. La personne doit pouvoir identifier les huit réussites et relancer uniquement les deux échecs.

**Outils** · Playwright · Lookback
