# Agents de code

<a id="agent1"></a>

## Cibler le contexte

*Au début de chaque tâche*

**Garantie** · Pars du chemin touché. Lis le contrat du projet, la règle locale et le test le plus proche. Remonte aux consommateurs si le contrat change.

**Preuve** · Cite la décision qui change ton approche et le test qui pourrait l’invalider.

**Exemple** · Une colonne change de nom. Le test du dépôt passe, mais le lecteur de l’ancienne version échoue. Ajoute ce lecteur au périmètre.

**Outils** · AGENTS.md · git grep

<a id="agent2"></a>

## Définir le résultat attendu

*Avant toute modification*

**Garantie** · Décris le comportement à obtenir, ce qui doit rester stable et le système qui tranche. Choisis un cas qui distingue une vraie correction d’un succès apparent.

**Preuve** · Donne l’entrée, le résultat attendu et l’observation qui ferait rejeter le changement.

**Exemple** · Une file accepte le travail, puis le perd. Un accusé de réception ne suffit pas. Vérifie le fichier livré après redémarrage.

**Outils** · Gherkin · test runner

<a id="agent3"></a>

## Préserver le travail en cours

*Avant d’écrire dans un dépôt partagé*

**Garantie** · Inspecte les changements locaux et ceux déjà préparés pour le commit. Isole ton travail et arrête les écritures si deux modifications se chevauchent.

**Preuve** · Relis la différence finale et vérifie que les modifications préexistantes sont intactes.

**Exemple** · Une correction de traduction était déjà prête. Le commit de migration doit l’exclure sans la retirer de l’index.

**Outils** · git status · git diff

<a id="agent4"></a>

## Délimiter les actions autorisées

*Avant un effet externe*

**Garantie** · Distingue une lecture, une modification locale et une publication. Vérifie la cible et le périmètre autorisés avant tout effet durable.

**Preuve** · Indique l’action réellement exécutée, la cible et ce qui reste en attente.

**Exemple** · Pour une demande de revue, relève les défauts avec leur emplacement. Le dépôt doit rester identique.

**Outils** · git diff · dry run

<a id="agent5"></a>

## Reproduire avant de corriger

*Défaut signalé*

**Garantie** · Réduis le problème à la plus petite séquence qui échoue pour la raison prévue. Conserve les données et l’ordre des événements pendant la correction.

**Preuve** · Relance le même test et montre la différence observée avant et après.

**Exemple** · Un fichier manquant fait échouer le test avant le calcul. Répare d’abord la donnée de test, puis reproduis la mauvaise somme.

**Outils** · pytest · Vitest

<a id="agent6"></a>

## Limiter la portée du correctif

*Changement local*

**Garantie** · Modifie la plus petite unité cohérente. Sépare les nettoyages sans lien, les dépendances et les fichiers produits automatiquement.

**Preuve** · Relie chaque fichier modifié à la demande ou à sa vérification.

**Exemple** · Un formateur a réécrit tout un module. Rétablis uniquement tes changements de forme parasites avant la revue.

**Outils** · git diff --stat · git add -p

<a id="agent7"></a>

## Isoler les travaux parallèles

*Plusieurs agents*

**Garantie** · Donne à chaque agent un résultat attendu et un périmètre d’écriture distinct. Affecte la fusion du contrat partagé à une seule personne ou session.

**Preuve** · Vérifie le comportement combiné après fusion et relève les désaccords entre producteurs et consommateurs.

**Exemple** · Deux branches passent seules, mais utilisent des unités différentes pour une durée. Un test de contrat commun doit constater la même durée.

**Outils** · git worktree · contract tests

<a id="agent8"></a>

## Rendre les contrôles proportionnés

*Pendant l’itération*

**Garantie** · Pendant la correction, exécute le test qui tranche. Élargis aux dépendants quand le risque change. Réserve la validation complète au lot final.

**Preuve** · Consigne commandes, durées et couverture manquante. Vérifie que les tests coûteux ne sont pas relancés par deux étapes.

**Exemple** · Le rapport de couverture redémarre la base. Fais-lui lire les résultats du passage existant et vérifie le nombre de démarrages.

**Outils** · time · CI logs

<a id="agent9"></a>

## Distinguer preuve et simulation

*À chaque bilan*

**Garantie** · Distingue le comportement observé, les composants simulés et ce qui reste inconnu. Fais correspondre chaque affirmation à un résultat vérifiable.

**Preuve** · Pour chaque risque important, fournis une observation sur la version concernée ou indique la vérification manquante.

**Exemple** · Un faux service accepte un courriel. Le test prouve la construction du message. La réception reste à vérifier.

**Outils** · Test reports · git rev-parse

<a id="agent10"></a>

## Garder les décisions à la bonne échelle

*Après un retour*

**Garantie** · Enregistre la règle confirmée avec sa date, sa portée et son exemple. Sépare une déduction à tester d’une décision explicite.

**Preuve** · Rejoue le cas concerné et un cas voisin qui ne doit pas hériter de la règle.

**Exemple** · Un export comptable impose une virgule décimale. Vérifie que les nombres transmis à l’API restent des nombres.

**Outils** · ADR · preferences.md

<a id="agent11"></a>

## Détecter les contrôles inopérants

*Nouvelle automatisation*

**Garantie** · Prépare un exemple fautif et un exemple conforme. Vérifie que la garde refuse le premier pour la bonne raison et accepte le second.

**Preuve** · Montre les deux codes de sortie et le diagnostic du fichier fautif.

**Exemple** · Déplace le fichier fautif dans un sous-dossier. Si le contrôle passe, le motif de recherche ignore une partie du projet.

**Outils** · Fixtures · CI

<a id="agent12"></a>

## Relier la preuve au bon commit

*Avant de livrer*

**Garantie** · Vérifie l’identité du code testé, du paquet construit et du paquet proposé à la livraison. Invalide le résultat si les entrées ont changé.

**Preuve** · Joins la révision, l’identifiant du paquet et les contrôles omis. Confirme que les entrées sont restées stables.

**Exemple** · Une correction arrive pendant la construction. Seule la version réellement construite peut bénéficier du résultat.

**Outils** · git rev-parse · CI artifacts
