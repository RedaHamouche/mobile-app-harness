# Interface

<a id="ui1"></a>

## Design system d'abord

*Toute modification visuelle*

**Garantie** · Réutiliser composants, interactions et valeurs nommées (couleur, espacement, typographie) avant de créer. Le lint de « Valeurs en dur interdites » empêche de les contourner. Un style générique importé d'ailleurs ne prime pas.

**Preuve** · Rendu réel comparé à un écran de référence qui utilise déjà le composant.

**Risque** · Douze nuances de gris et sept tailles de bouton. Chaque écran a l'air de venir d'une app différente.

**Exemple** · `color.textMuted` au lieu de `#6b7280`. Le composant `Button` existant au lieu d'un bouton refait dans l'écran.

**Outils** · Storybook pour voir les composants isolés et chercher avant de créer.

**Partir du design system · Nouveau contrôle d’interface** · Cherche une variante adaptée dans les composants partagés avant de créer un contrôle sur mesure. Dans les thèmes disponibles, vérifie que le contrôle suit les styles partagés et reste lisible.

**Cas pratique** · Passe le bouton principal du thème aux coins carrés. « Exporter » doit suivre le changement, y compris dans la fenêtre de confirmation.

**Outils du cas pratique** · Storybook · Playwright

<a id="ui2"></a>

## États complets

*Tout écran ou composant*

**Garantie** · Chaque écran a ses états vide, chargement, erreur et désactivé, et tient en clair et sombre, avec un texte long ou agrandi, clavier ouvert. Les largeurs d'écran sont couvertes par « Responsive vérifié ».

**Preuve** · Chacun de ces cas a été affiché et regardé.

**Risque** · L'écran est parfait avec trois éléments. Avec zéro il est blanc, avec un nom long il déborde.

**Exemple** · Liste de commandes : squelette pendant le chargement, « Aucune commande, créez la première », « Chargement impossible, réessayer ».

**Outils** · Une story Storybook par état, comparée d'une version à l'autre (voir « Captures comparées »).

**Distinguer les états · Contenu chargé à distance** · Distingue chargement, contenu, absence de résultat et erreur. Prévois une reprise. Ralentis la requête, provoque un échec puis réessaie. Réserve l’état vide à une réponse réussie sans résultat.

**Cas pratique** · Fais échouer la lecture des sauvegardes. L’écran propose de réessayer sans inviter à créer une première sauvegarde.

**Outils du cas pratique** · MSW · Playwright

<a id="ui3"></a>

## Retour honnête

*Tout retour à l'utilisateur*

**Garantie** · Distinguer brouillon, en cours, confirmé, refusé et à vérifier. Une erreur dit ce qui est bloqué et quoi faire. Ne promettre l'annulation que tant qu'elle existe.

**Preuve** · Réponse perdue, conflit, confirmation tardive : le texte et l'action proposée restent cohérents.

**Risque** · L'app affiche « Paiement réussi » dès le clic, puis le serveur refuse.

**Exemple** · « Envoi en cours » jusqu'à la réponse du serveur. « Enregistrement impossible : connexion perdue. Vos modifications sont gardées, réessayez. »

**Confirmer au bon moment · Envoi en arrière-plan** · Distingue la sauvegarde locale, l’envoi en attente et la confirmation distante. Interromps le réseau avant la réponse. Vérifie que la copie locale reste visible et que le succès attend la confirmation.

**Cas pratique** · Bloque la réponse du serveur après le transfert d’un rapport. La barre atteint 100 %, mais le rapport attend encore sa confirmation.

**Outils du cas pratique** · Playwright · MSW

<a id="ui4"></a>

## Formulaires

*Toute saisie*

**Garantie** · Le serveur valide et fait foi, le client n'apporte que du confort. La saisie est conservée après une erreur, l'erreur est rattachée à son champ, le double envoi est neutralisé.

**Preuve** · Appel direct à l'API sans passer par le formulaire, double clic, erreur serveur, parcours entier au clavier.

**Risque** · Une erreur serveur vide tout le formulaire. L'utilisateur retape tout, ou abandonne.

**Exemple** · Bouton désactivé pendant l'envoi, message « Adresse invalide » sous le champ concerné, valeurs toujours en place après l'erreur.

**Outils** · React Hook Form avec un schéma Zod, le même schéma servant au client et au serveur.

**Corriger sans tout ressaisir · Validation de formulaire** · Bloque les doubles envois. Préserve les saisies après un refus et rattache chaque erreur au champ concerné. Soumets deux fois rapidement et simule un refus du serveur. Compte une seule requête et vérifie les champs conservés.

**Cas pratique** · Réserve un créneau qui vient d’être pris. Le formulaire propose un autre horaire et conserve la salle et la durée.

**Outils du cas pratique** · Testing Library · MSW

<a id="ui5"></a>

## Accessibilité

*Toute interaction*

**Garantie** · Balises ou rôles corrects, libellés, ordre du focus, contraste, taille des cibles, texte agrandi, mouvement réduit. Le focus est retenu dans une fenêtre de dialogue modale puis rendu à sa fermeture. Tout geste caché a une alternative visible.

**Preuve** · Parcours complet au clavier et au lecteur d'écran sur la plateforme réelle, navigateur ou appareil. Un audit automatique ne trouve qu'une partie des défauts.

**Risque** · Un bouton fait d'une icône sans libellé : le lecteur d'écran annonce « bouton », et l'utilisateur ne sait pas ce qu'il fait.

**Exemple** · Icône poubelle avec le libellé « Supprimer la commande ». Le glissement pour supprimer est doublé d'une entrée de menu.

**Outils** · `axe-core` et `eslint-plugin-jsx-a11y` pour le détectable. VoiceOver et TalkBack pour le reste.

**Rendre le geste accessible · Réglage par glissement** · Expose le nom, la valeur et les actions au lecteur d’écran. Propose une commande au clavier. Change la valeur sans glisser. Vérifie l’annonce de la nouvelle valeur et le maintien du focus.

**Cas pratique** · Sur le lecteur vidéo, avance de dix secondes au clavier. Le curseur garde le focus et le lecteur d’écran annonce la nouvelle position.

**Outils du cas pratique** · VoiceOver · NVDA

<a id="ui6"></a>

## Internationalisation

*Toute chaîne visible*

**Garantie** · Aucun texte en dur dans le code. Pluriels, dates, nombres et devises sont formatés selon la langue. Toutes les langues de la surface sont tenues à jour ensemble.

**Preuve** · Affichage dans la langue la plus longue. Un garde échoue sur une clé de traduction manquante.

**Risque** · « 1 messages » en français, un bouton coupé en allemand, une date américaine lue à l'envers par un Européen.

**Exemple** · `t('messages', {count})` avec ses formes plurielles, et `Intl.NumberFormat` pour les montants.

**Outils** · i18next, FormatJS, `next-intl`. L'API `Intl` du langage pour dates, nombres et pluriels.

**Traduire la phrase entière · Texte avec variables** · Traduis la phrase entière avec ses variables. Laisse la langue active déterminer les pluriels et les formats. Teste les langues prises en charge avec des valeurs limites. Contrôle notamment les formes pour zéro, un et plusieurs.

**Cas pratique** · Passe de la version française à la version américaine du devis. « 1 250,50 € » devient « €1,250.50 » et la devise reste l’euro.

**Outils du cas pratique** · Intl.NumberFormat · Vitest

<a id="ui7"></a>

## Performance d'exécution

*Liste, geste, animation, abonnement*

**Garantie** · Borner les requêtes, les abonnements et le travail fait pendant un geste. Nettoyer effets et minuteries quand l'écran disparaît. Optimiser un coût mesuré, pas par précaution.

**Preuve** · Version finale (pas celle de développement) sur un appareil d'entrée de gamme, démarrage à froid, liste de mille éléments, geste interrompu, écran quitté en plein chargement : durée et mémoire mesurées.

**Risque** · Le défilement saccade sur un téléphone de milieu de gamme, et l'app chauffe parce qu'un abonnement n'est jamais fermé.

**Exemple** · Liste virtualisée qui n'affiche que les lignes visibles. La fonction de nettoyage de `useEffect` ferme l'abonnement.

**Outils** · FlashList pour les longues listes en React Native. Le Profiler de React DevTools pour mesurer avant de toucher.

**Garder la saisie fluide · Recherche pendant la saisie** · Affiche la frappe immédiatement. Diffère le filtrage coûteux et ignore les réponses dépassées. Inverse l’ordre des réponses pendant une saisie rapide. Vérifie que le texte reste fluide et que la dernière recherche gagne.

**Cas pratique** · Tape « port », puis « portail ». Rends la réponse de « port » en dernier et vérifie que les résultats concernent toujours « portail ».

**Outils du cas pratique** · Playwright · MSW
