# Mouvement

<a id="motion1"></a>

## Confirmer sur place

*Changement d’état local*

**Garantie** · Confirme l’action au point de contact. Indique séparément l’état de synchronisation.

**Preuve** · Coupe le réseau pendant l’envoi. Vérifie que le changement local reste visible et que la synchronisation reste en attente.

**Exemple** · Ajoute une étoile au troisième document en mode avion. L’étoile s’allume sur cette ligne et le statut de synchronisation reste en attente.

**Outils** · Maestro · Xcode

<a id="motion2"></a>

## Garder le même objet

*Ouverture d’un détail*

**Garantie** · Relie la transition à l’élément choisi et conserve la position de défilement.

**Preuve** · Inverse le mouvement à mi-parcours. Vérifie le retour à la même position sans saut ni double affichage.

**Exemple** · Ouvre la douzième photo et commence à la refermer pendant son agrandissement. Elle doit rejoindre sa vignette sans faire remonter la galerie.

**Outils** · Maestro · QuickTime Player

<a id="motion3"></a>

## Relier deux icônes

*Commande à double fonction*

**Garantie** · Garde la cible fixe et actualise le libellé accessible avec l’icône. Essaie un fondu bref.

**Preuve** · Appuie deux fois rapidement. Vérifie que l’icône et l’annonce correspondent à la prochaine action disponible.

**Exemple** · Coupe puis réactive le micro pendant le fondu de l’icône. Le bouton reste au même endroit et le lecteur d’écran propose de couper le micro.

**Outils** · VoiceOver · TalkBack

<a id="motion4"></a>

## Signaler une limite

*Limite atteinte*

**Garantie** · Respecte le comportement de bord de la plateforme. Évite le rebond sur une valeur précise.

**Preuve** · Pousse au-delà de la limite puis relâche. Vérifie que la valeur retenue reste à la borne.

**Exemple** · Monte le minuteur de 55 à 60 minutes et pousse au-delà de la limite. Au relâchement, la valeur enregistrée reste à 60 minutes.

**Outils** · Maestro · XCTest

<a id="motion5"></a>

## Montrer l’origine

*Détail dépliable*

**Garantie** · Déplie le contenu depuis sa commande. Préserve la position des repères voisins.

**Preuve** · Referme à mi-parcours. Vérifie le retour du focus à la commande et la position initiale des repères.

**Exemple** · Ouvre le détail des frais, puis referme-le avant la fin du dépliage. Le focus revient sur « Frais » et le total retrouve sa position initiale.

**Outils** · Playwright · Chrome DevTools

<a id="motion6"></a>

## Orienter le regard

*Fond visuellement chargé*

**Garantie** · Atténue brièvement le fond pendant la modification. Garde la valeur et les actions de validation et d’annulation lisibles.

**Preuve** · Teste sur des fonds clairs et sombres avec le mouvement réduit. Vérifie la lisibilité et l’accès aux deux actions.

**Exemple** · Modifie un titre sur une photo très claire, puis très sombre. Avec les animations réduites, le curseur et le bouton Annuler restent visibles sur les deux fonds.

**Outils** · Playwright · Storybook

<a id="motion7"></a>

## Respecter la répétition

*Actions en série*

**Garantie** · Laisse chaque geste interrompre l’animation précédente. Attends une demande explicite avant de trier.

**Preuve** · Enchaîne trois actions puis inverse la deuxième. Filme les positions et contrôle le résultat final de chaque action.

**Exemple** · Dans une grille, sélectionne trois fichiers puis retire le deuxième avant la fin de l’animation. Seuls le premier et le troisième restent sélectionnés.

**Outils** · Maestro · Playwright
