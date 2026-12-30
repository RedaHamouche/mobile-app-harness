# État et concurrence

<a id="state1"></a>

## Machine d'état

*Parcours à plusieurs étapes*

**Garantie** · Lister les états, les événements, les transitions permises, leurs conditions et leurs effets. Pas de combinaison de booléens. Un état final ne se rouvre pas : sa correction est une nouvelle opération.

**Preuve** · Événements répétés, dans le désordre, après l'état final. Interruption puis reprise à chaque étape.

**Risque** · Avec `isPaid`, `isShipped` et `isCancelled`, une commande finit à la fois annulée et expédiée.

**Exemple** · Un seul champ `status` : brouillon, payée, expédiée, annulée. « Expédier » n'est accepté que depuis « payée ». Rembourser une commande expédiée crée un remboursement, sans la faire revenir en arrière.

**Outils** · XState, ou plus simplement un type union TypeScript et une table des transitions permises.

**Transitions autorisées · Transition d’état** · Définis les transitions autorisées côté serveur. Vérifie l’état courant et les échéances au moment de l’écriture. Teste une transition interdite et une échéance dépassée avant le traitement d’expiration. Vérifie le refus sans effet durable.

**Cas pratique** · Annule un colis puis livre tardivement le message « prêt à expédier ». Le colis reste annulé et aucune étiquette de transport n’est créée.

**Outils du cas pratique** · Vitest · Testcontainers

<a id="state2"></a>

## Atomicité

*Écritures qui vont ensemble*

**Garantie** · Dire lesquelles réussissent ou échouent ensemble, et les mettre dans une transaction. L'isolation par défaut (READ COMMITTED sur Postgres) ne protège pas une règle sur plusieurs lignes qu'aucune contrainte n'exprime. Une transaction ne peut pas englober un service externe.

**Preuve** · Échec entre deux écritures : aucun état intermédiaire interdit. Testé sur la vraie base.

**Risque** · Le compte est débité, le serveur plante, la commande n'est jamais créée.

**Exemple** · Débiter le solde et créer la commande dans la même transaction. L'e-mail de confirmation part après, séparément.

**Outils** · Transactions SQL, contraintes (`UNIQUE`, `CHECK`, clés étrangères), niveaux d'isolation de Postgres.

**Écriture atomique · Écritures liées** · Regroupe les écritures indissociables dans une transaction. Attends sa validation avant d’annoncer le succès. Provoque un échec entre deux écritures. Vérifie depuis une autre connexion que l’état initial est intact.

**Cas pratique** · Fais échouer la création du dernier article d’une commande. Une relecture doit retrouver le panier complet et aucune commande partielle.

**Outils du cas pratique** · PostgreSQL · Testcontainers

<a id="state3"></a>

## TOCTOU

*Vérifier puis agir*

**Garantie** · TOCTOU signifie « time of check to time of use » : entre la vérification et l'action, quelqu'un d'autre a pu changer l'état. Condition et effet doivent tenir dans une seule opération indivisible : écriture conditionnelle, contrainte de base, ou verrou.

**Preuve** · Deux acteurs passent la vérification en même temps, un seul effet réussit.

**Risque** · Deux personnes prennent la dernière place : les deux lectures voient « 1 restante », les deux réservations passent.

**Exemple** · `UPDATE seats SET remaining = remaining - 1 WHERE id = ? AND remaining > 0`, puis regarder si une ligne a été modifiée. La vérification et l'écriture ne font qu'un.

**Outils** · `UPDATE ... WHERE` conditionnel, `SELECT ... FOR UPDATE`, contrainte d'unicité.

**Contrôle au moment d’écrire · Écritures incompatibles** · Intègre la condition métier à l’écriture atomique. Vérifie le nombre de lignes modifiées avant de confirmer. Retiens la première transaction avant validation et démarre une écriture incompatible. Vérifie qu’une seule aboutit et que l’invariant tient.

**Cas pratique** · Suspends une publication après la vérification des droits, puis retire le rôle d’éditeur. À la reprise, l’article doit rester en brouillon.

**Outils du cas pratique** · PostgreSQL · Supertest

<a id="state4"></a>

## Verrou optimiste (CAS)

*Deux personnes éditent la même chose*

**Garantie** · CAS signifie « compare and swap » : l'écriture ne passe que si la version en base est toujours celle que l'on a lue. Sinon on relit, puis on fusionne ou on demande à l'utilisateur.

**Preuve** · Deux éditions parties de la même version : aucun écrasement silencieux, le brouillon du perdant est récupérable.

**Risque** · Deux personnes modifient la même fiche. Le dernier qui enregistre efface le travail de l'autre sans que personne le sache.

**Exemple** · Chaque fiche porte un numéro `version`. `UPDATE ... WHERE id = ? AND version = 7` : zéro ligne modifiée signifie qu'un autre est passé avant.

**Outils** · Une colonne de version et un `UPDATE ... WHERE version = ?` écrit explicitement : `@VersionColumn` de TypeORM incrémente la version mais ne protège pas seul l'écriture. En HTTP, les en-têtes `ETag` et `If-Match`.

**Écriture sous condition de version · Modification versionnée** · Compare la version lue à la version courante et incrémente-la dans la même écriture conditionnelle. Envoie deux modifications depuis la même version. Vérifie qu’un conflit protège la première modification et que la version avance une seule fois.

**Cas pratique** · Ouvre un document dans deux onglets. Renomme-le dans le premier puis sauvegarde l’ancienne copie dans le second. Le nouveau titre survit et le second onglet signale le conflit.

**Outils du cas pratique** · Playwright · Supertest

<a id="state5"></a>

## Idempotence

*Tout ce qui peut être rejoué*

**Garantie** · Rejouer la même demande ne produit pas un second effet. Le client génère une clé unique par intention et la garde avant l'envoi pour survivre à un redémarrage. Le serveur l'enregistre avec une contrainte d'unicité dans la même transaction que l'effet. Même clé avec un contenu différent : refus.

**Preuve** · Double envoi simultané, réponse perdue, crash après l'effet, nouvelle tentative le lendemain : un seul effet.

**Risque** · Le réseau coupe après le clic sur « Payer ». L'app réessaie et le client est débité deux fois.

**Exemple** · L'app crée un identifiant `idempotencyKey` à l'ouverture de l'écran de paiement et l'envoie à chaque tentative. Le serveur renvoie le résultat déjà enregistré pour cette clé.

**Outils** · En-tête `Idempotency-Key`, sur le modèle de l'API Stripe, et une contrainte d'unicité en base.

**Idempotence · Écriture rejouable par clé** · Conserve une clé par intention avant l’envoi. Après contrôle des droits, lie la clé au compte, au contenu et au résultat dans la transaction métier. Rejoue après redémarrage et vérifie le même résultat pour un seul effet. Vérifie le refus de la même clé avec un contenu différent.

**Cas pratique** · Envoie deux fois la même demande de création de ticket, puis crée volontairement un autre ticket au titre identique. Tu dois compter deux tickets au total.

**Outils du cas pratique** · Supertest · PostgreSQL

<a id="state6"></a>

## Bail et fencing

*Tâches planifiées, plusieurs serveurs*

**Garantie** · Un bail est un verrou à durée limitée, pour qu'une seule instance fasse le travail. Comme il peut expirer en plein travail, chaque prise de bail reçoit un numéro croissant, et la ressource refuse les écritures portant un numéro ancien (fencing). Un verrou Redis `SET NX EX` seul ne donne pas cette garantie.

**Preuve** · A se fige, son bail expire, B reprend, A se réveille : A ne peut ni écraser ni valider le travail de B.

**Risque** · Deux serveurs lancent la même tâche de nuit et envoient chacun la facture au client.

**Exemple** · Le serveur A obtient le bail numéro 12 et se fige. B obtient le 13 et écrit. Quand A reprend et écrit avec 12, la base refuse car 12 est inférieur à 13.

**Outils** · Un compteur de génération stocké avec la ressource, que chaque écriture vérifie. Les verrous consultatifs de Postgres (`pg_advisory_lock`) et Redlock sur Redis donnent l'exclusion, pas ce jeton. BullMQ pour les tâches répétées.

**Bail et ordre des écritures · Relais entre détenteurs** · Attribue un numéro croissant à chaque prise de bail. Fais rejeter les numéros périmés par le stockage à chaque écriture. Suspends le premier détenteur jusqu’à l’écriture de son successeur. Vérifie que toute écriture tardive du premier est refusée.

**Cas pratique** · Bloque un ancien calcul de classement avant sa publication. Après la relève, laisse le nouveau calcul publier puis libère l’ancien. Le classement récent doit rester visible.

**Outils du cas pratique** · PostgreSQL · Testcontainers

<a id="state7"></a>

## Isolation de session

*Travail asynchrone côté client*

**Garantie** · Toute requête en cours est attachée au compte qui l'a lancée. Sa réponse est ignorée si le compte a changé entre-temps : ni l'état en mémoire, ni le cache, ni le stockage de l'appareil, ni la navigation ne sont touchés.

**Preuve** · A lance une requête, se déconnecte, B se connecte, la requête de A se termine : rien de A n'apparaît chez B.

**Risque** · Sur un téléphone partagé, les données du compte précédent s'affichent une seconde dans le compte suivant.

**Exemple** · Un compteur de session augmente à chaque connexion ou déconnexion. À l'arrivée d'une réponse, on compare son numéro au compteur courant avant d'écrire quoi que ce soit.

**Outils** · `AbortController` pour annuler les requêtes en cours. `queryClient.clear()` de TanStack Query à la déconnexion.

**Isolation des sessions · Changement de compte** · Rattache requêtes, cache et envois différés à la session. Écarte les réponses des sessions terminées. Change de compte avant une réponse et une reprise hors ligne. Vérifie que le nouveau compte ne voit ni ne rejoue les données du précédent.

**Cas pratique** · Prépare un commentaire hors ligne avec le compte A. Passe au compte B puis rétablis le réseau. Aucun commentaire de A ne doit partir sous le nom de B.

**Outils du cas pratique** · Maestro · WireMock

<a id="state8"></a>

## Convergence des mutations

*Interface optimiste*

**Garantie** · Séparer ce que le serveur a confirmé de ce qui est encore en attente. Un échec n'annule que sa propre modification, pas l'écran entier.

**Preuve** · Succès et échecs croisés, événement reçu pendant une écriture, reconnexion.

**Risque** · L'utilisateur coche deux cases vite. La première requête échoue, l'app restaure l'état d'avant, et la seconde case, pourtant enregistrée, se décoche.

**Exemple** · Garder la liste confirmée et, à part, la liste des actions en attente. L'écran affiche la première plus la seconde. Un échec retire une seule action en attente.

**Outils** · Mutations optimistes de TanStack Query (`onMutate`, `onError`, `onSettled`).

**Modifications optimistes · Mises à jour optimistes** · Conserve l’état confirmé et suis chaque modification séparément. Après un refus, retire la seule modification rejetée puis recalcule la vue. Confirme la seconde modification avant de refuser la première. Vérifie que la seconde reste visible après actualisation.

**Cas pratique** · Ajoute un article au panier et change le mode de livraison avant la réponse. Un refus pour rupture de stock retire l’article et conserve la livraison choisie.

**Outils du cas pratique** · Playwright · MSW
