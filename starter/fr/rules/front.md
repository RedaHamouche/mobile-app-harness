# Qualité visuelle

<a id="front1"></a>

## Source unique des tokens

*Couleur, espacement, typographie, rayon, mouvement*

**Garantie** · Les valeurs de design vivent dans un seul fichier. Le code mobile, le code web et la maquette sont générés à partir de lui. Personne ne modifie une valeur générée à la main.

**Preuve** · Changer une valeur dans la source la change partout après génération. Un garde échoue si un fichier généré diffère de la source.

**Risque** · Le bleu du site et celui de l'app évoluent chacun de leur côté. Six mois plus tard, la marque a trois bleus.

**Exemple** · `tokens.json` contient `color.accent`. Une commande produit `tokens.ts` pour l'app et `_tokens.scss` pour le site.

**Outils** · Style Dictionary. Tokens Studio pour le lien avec Figma. Le format du Design Tokens Community Group du W3C.

**Une source pour les tokens · Thème multiplateforme** · Nomme les tokens par rôle. Génère les formats de chaque plateforme depuis une source unique. Change un token puis régénère les sorties. Vérifie ses usages sur chaque plateforme sans modifier les écrans.

**Cas pratique** · Augmente le rayon des champs dans la source commune. Après génération, les champs web et natifs changent ensemble et les boutons restent identiques.

**Outils du cas pratique** · Style Dictionary · Git

<a id="front2"></a>

## Valeurs en dur interdites

*Tout fichier de style*

**Garantie** · Une couleur, un espacement ou une taille écrits hors tokens font échouer le lint. Les exceptions sont nommées avec leur raison, et leur nombre ne peut que baisser.

**Preuve** · Un fichier fautif déposé exprès est refusé, un fichier conforme passe.

**Risque** · « Respecter le design system » reste un vœu. Chaque écran ajoute son gris et son 13 px, et plus rien n'est aligné.

**Exemple** · `color: '#6b7280'` est refusé, `color: tokens.textMuted` passe.

**Outils** · `stylelint-declaration-strict-value` pour le SCSS. `react-native/no-color-literals` et `no-inline-styles` du paquet `eslint-plugin-react-native`.

**Repérer les styles en dur · Nouvelle valeur de style** · Réserve les valeurs brutes aux tokens du thème. Fais contrôler les composants par le linter. Teste une couleur brute puis son token dans le même composant. Vérifie le refus de la première et l’acceptation du second.

**Cas pratique** · Dans un composant de test, fixe une couleur à #123456. Le contrôle doit refuser cette ligne et accepter le token du thème.

**Outils du cas pratique** · Stylelint · ESLint

<a id="front3"></a>

## L'agent voit son rendu

*Toute modification d'interface par un agent*

**Garantie** · L'agent ouvre l'écran qu'il vient de modifier, le capture et le regarde avant de dire que c'est fini. Une vérification de types ou des tests verts ne remplacent pas ce regard.

**Preuve** · La capture est jointe au compte rendu. S'il n'a pas pu regarder, il le dit.

**Risque** · L'agent livre un écran qui compile, avec un texte coupé et un bouton hors du cadre, sans le savoir.

**Exemple** · Après avoir modifié la page de tarifs, l'agent la charge dans un navigateur piloté, la capture en 390 px et en 1280 px, et corrige le débordement qu'il y voit.

**Outils** · Playwright MCP ou Chrome DevTools MCP pour le web. Simulateur iOS et Maestro pour le mobile. Un hook après écriture d'un fichier d'interface, qui rappelle la capture.

**L’agent regarde le résultat · Changement visible** · Ouvre l’écran modifié et regarde le résultat. Filme le geste si une image fixe masque le problème. Joins la capture ou la vidéo. Indique l’état observé, le détail vérifié et les limites de l’essai.

**Cas pratique** · Ouvre la fenêtre d’export avec 50 fichiers sélectionnés. La capture doit montrer le compteur entier et le bouton de confirmation accessible.

**Outils du cas pratique** · Playwright · Maestro

<a id="front4"></a>

## Captures comparées

*Composant partagé ou écran clé modifié*

**Garantie** · Chaque composant et chaque écran clé est photographié dans ses variantes : clair, sombre, petit écran, texte long, langue la plus longue. Toute différence avec la version précédente doit être approuvée.

**Preuve** · Un décalage de quelques pixels introduit exprès est signalé.

**Risque** · On change la marge d'un composant partagé pour un écran. Douze autres écrans bougent et personne ne le voit avant la sortie.

**Exemple** · La modification du composant `Card` fait apparaître 14 captures changées. On en approuve 13, la quatorzième révèle un titre qui passe à la ligne.

**Outils** · Chromatic sur Storybook, `toHaveScreenshot` de Playwright, Loki. Captures Maestro pour le mobile.

**Comparer à état égal · Nouvelle capture de référence** · Fige données, heure, police et dimensions. Examine chaque écart avant de remplacer la référence. Décale un seul élément dans un essai témoin. Vérifie que la comparaison isole ce déplacement.

**Cas pratique** · Compare le même calendrier avec le 29 février sélectionné. Une bordure supprimée doit ressortir seule, sans changement du jour courant.

**Outils du cas pratique** · Playwright Clock · Pixelmatch

<a id="front5"></a>

## Catalogue complet

*Nouveau composant du design system*

**Garantie** · Tout composant partagé a une page de démonstration qui montre ses variantes et ses états. Le catalogue est l'endroit où l'on cherche avant de créer.

**Preuve** · Un garde échoue si un composant exporté n'a pas de démonstration. Les composants jamais utilisés sont listés.

**Risque** · On recrée un bouton parce qu'on ignorait qu'il existait. Le design system grossit de doublons.

**Exemple** · `Button.stories.tsx` montre les variantes primaire, secondaire, désactivé, en chargement et avec un libellé long.

**Outils** · Storybook et sa documentation automatique. `knip` pour trouver les composants et exports morts.

**Tenir le catalogue à jour · Composant ou état ajouté** · Expose chaque variante dans le catalogue, y compris les combinaisons d’états rares. Compare les exports aux démonstrations. Retire un exemple en test et vérifie que le contrôle nomme l’élément absent.

**Cas pratique** · Ajoute un état « Expiré » au badge d’invitation et omets sa fiche. Le contrôle signale la variante absente même si « Accepté » existe.

**Outils du cas pratique** · Storybook · Vitest

<a id="front6"></a>

## Responsive vérifié

*Toute page ou écran*

**Garantie** · La mise en page est fluide entre des largeurs de référence fixées une fois pour le projet. Les composants s'adaptent à la place qu'on leur donne, pas à la taille de l'écran. Rien ne déborde ni ne se chevauche.

**Preuve** · Chaque page clé est capturée aux largeurs de référence. Aucun défilement horizontal de la page.

**Risque** · La page est parfaite sur l'écran du développeur et cassée à 360 px, la largeur de beaucoup de téléphones.

**Exemple** · Trois largeurs jouées à chaque lot : 360, 768 et 1280 px. La taille des titres suit `clamp(1.6rem, 1.2rem + 1.5vw, 2.4rem)`, qui grandit aussi avec le zoom.

**Outils** · Projets Playwright par largeur, module viewport de Storybook, requêtes de conteneur CSS, `clamp()`.

**Tester les largeurs intermédiaires · Mise en page adaptative** · Fais varier la largeur en continu avec du texte agrandi et des libellés longs. Teste de part et d’autre de chaque seuil. Vérifie que les actions restent lisibles et accessibles sans défilement horizontal.

**Cas pratique** · Passe de 768 à 767 px avec le texte agrandi. « Télécharger les pièces jointes » doit rester entier quand la barre latérale se replie.

**Outils du cas pratique** · Playwright · Chrome DevTools

<a id="front7"></a>

## Budgets de performance

*Page publique, écran lourd, nouvelle dépendance*

**Garantie** · Poids du code, temps d'affichage et fluidité ont un plafond chiffré. Le dépasser fait échouer le contrôle au lieu d'être découvert par les utilisateurs.

**Preuve** · Une dépendance lourde ajoutée exprès fait échouer le contrôle.

**Risque** · Chaque ajout ne pèse « que » 20 Ko. Un an plus tard, la page met six secondes à s'afficher et personne ne sait depuis quand.

**Exemple** · Budget : 170 Ko de JavaScript sur la page d'accueil, et contenu principal affiché en moins de 2,5 s sur un téléphone moyen.

**Outils** · Lighthouse CI et ses assertions (taille des ressources, métriques), `size-limit`, Reassure pour les régressions de rendu en React Native.

**Fixer un budget de performance · Ajout de dépendance** · Fixe un plafond de JavaScript initial par route web et de démarrage à froid sur un appareil mobile témoin. Simule un dépassement. Vérifie que le rapport cite la mesure, la limite et la route ou l’appareil concerné.

**Cas pratique** · Importe l’éditeur PDF dès l’accueil dans une branche de test. Si le poids initial dépasse la limite, le rapport doit identifier le fichier ajouté.

**Outils du cas pratique** · Size Limit · Rollup Visualizer

<a id="front8"></a>

## Maquette avant code

*Conception nouvelle ou refonte*

**Garantie** · Un écran nouveau passe par une maquette approuvée avant d'être codé. Une correction ciblée se juge directement dans son écran. La maquette utilise les composants et tokens existants.

**Preuve** · L'écran livré est comparé à la maquette approuvée, écarts listés.

**Risque** · On découvre en fin de développement que la disposition ne convient pas, et tout est à refaire.

**Exemple** · Deux variantes d'une pastille sont maquettées sur des captures de l'écran actuel. Une est choisie, puis codée.

**Outils** · Figma et son serveur MCP pour que l'agent lise la maquette. Une maquette HTML statique suffit souvent.

**Valider la maquette avant de coder · Création ou refonte** · Présente la tâche principale en maquette avec un contenu réaliste et un cas difficile. Fais confirmer la direction avant de coder. Référence la version approuvée. Vérifie que le libellé le plus long tient dans l’espace prévu.

**Cas pratique** · Présente la maquette d’import avec 98 succès et 2 échecs. Avant de coder, fais confirmer que l’on peut relancer uniquement les deux échecs.

**Outils du cas pratique** · Figma · Penpot

<a id="front9"></a>

## Écrans de référence

*Juger la qualité d'un rendu*

**Garantie** · Quelques écrans approuvés par le responsable du produit servent de barre de qualité. Un nouvel écran se compare à ces images, pas seulement à des critères écrits.

**Preuve** · La revue cite l'écran de référence utilisé et les écarts constatés.

**Risque** · « Joli » et « soigné » veulent dire autre chose pour chaque relecteur, humain ou agent. La qualité dépend de qui relit.

**Exemple** · Un dossier `references/` garde six captures : liste, détail, formulaire, état vide, feuille modale, réglages.

**Outils** · Un dossier d'images versionné avec leur provenance. Mobbin, les guides d'interface d'Apple et Material Design pour les repères externes.

**Choisir des écrans de référence · Variante de parcours** · Choisis un écran approuvé et précise les repères à conserver, dont la hiérarchie des actions. Compare les écrans côte à côte. Vérifie le poids visuel de l’action principale et explique les écarts.

**Cas pratique** · Compare l’annulation d’une invitation à la suppression de référence. Le bouton destructif garde sa position et le même niveau d’avertissement.

**Outils du cas pratique** · Figma · Storybook

<a id="front10"></a>

## Critique par un regard neuf

*Écran nouveau ou refondu*

**Garantie** · Le rendu est critiqué par quelqu'un qui ne l'a pas construit, humain ou agent, avec la même grille à chaque fois : hiérarchie, rythme des espacements, alignements, densité, cibles tactiles, états.

**Preuve** · La critique nomme les écarts, la référence et la correction. Pas de note globale.

**Risque** · Celui qui a construit l'écran ne voit plus ses défauts : il sait déjà où regarder et ce que chaque élément veut dire.

**Exemple** · Un second agent reçoit les captures et la grille, sans le code. Il signale deux styles de titres et une marge de 12 px là où tout le reste est à 16.

**Outils** · Un profil d'agent dédié à la critique. Les heuristiques d'ergonomie de Nielsen comme base de grille.

**Demander un regard indépendant · Refonte ou geste inédit** · Confie la tâche et le prototype à une personne qui découvre l’écran. Garde le parcours attendu pour toi. Note le premier geste et les hésitations. Après correction, répète l’essai avec une autre personne.

**Cas pratique** · Demande à une personne de retrouver un projet archivé. Si elle cherche dans la corbeille, revois le libellé et observe le trajet d’une autre personne.

**Outils du cas pratique** · Figma · Lookback
