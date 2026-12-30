# Réseau et reprise

<a id="network1"></a>

## Signal puis relecture (pull over push)

*Notification push, webhook, WebSocket*

**Garantie** · Un signal dit « quelque chose a changé », il ne transporte pas la vérité. On relit ensuite l'état auprès du système qui fait foi, et une relecture de rattrapage récupère les signaux perdus. Un webhook est authentifié par sa signature avant tout traitement.

**Preuve** · Signal absent, reçu deux fois, reçu en retard, reconnexion après coupure : l'état finit juste, avec un nombre de requêtes borné.

**Risque** · Le webhook « paiement réussi » se perd. La commande reste « en attente » pour toujours.

**Exemple** · À la réception du webhook, relire le paiement chez le fournisseur. À l'ouverture de l'app et à la reconnexion, relire les commandes en attente.

**Outils** · Vérification de signature des webhooks (Stripe, Svix). Relecture au focus et à la reconnexion de TanStack Query.

**Relecture après notification · Notification distante** · Déclenche une relecture avec la session active à réception et au retour au premier plan. Retarde une notification puis simule sa perte. Vérifie que la reprise retrouve l’état courant dans les deux cas.

**Cas pratique** · Ouvre une annonce de départ après réception d’un avis d’annulation. L’application doit relire le trajet et afficher l’annulation malgré l’ordre des notifications.

**Outils du cas pratique** · Maestro · WireMock

<a id="network2"></a>

## Outbox, inbox

*Écrire en base et prévenir un autre système*

**Garantie** · C'est le modèle dit « transactional outbox » : le message à envoyer est écrit dans une table (outbox) dans la même transaction que la modification. Un processus séparé l'envoie ensuite. Il peut arriver deux fois et dans le désordre : le destinataire note ce qu'il a déjà traité (inbox). Un message qui échoue sans fin est mis à l'écart et signalé.

**Preuve** · Crash avant et après l'enregistrement, puis après l'envoi : rien de perdu, aucun doublon métier.

**Risque** · La commande est enregistrée, le serveur plante avant de prévenir l'entrepôt, et rien n'est jamais expédié.

**Exemple** · Une transaction insère la commande et une ligne « commande créée » dans `outbox`. Un worker lit cette table, envoie, puis marque la ligne comme livrée.

**Outils** · Une table `outbox` et un worker. BullMQ pour la file. Debezium pour lire la table sans code maison. Une file des messages en échec (dead letter queue).

**Envoi et réception durables · Événement asynchrone** · Enregistre l’événement à envoyer dans la transaction métier. À réception, déduplique son identifiant dans la transaction qui applique son effet. Coupe le relais après livraison et avant accusé de réception. Vérifie que la nouvelle livraison laisse un seul effet durable.

**Cas pratique** · Arrête le processus juste après l’enregistrement d’une facture. Au redémarrage, le relais doit retrouver l’événement et la comptabilité ne doit recevoir qu’une écriture effective.

**Outils du cas pratique** · PostgreSQL · RabbitMQ

<a id="network3"></a>

## Timeout, issue inconnue

*Tout appel distant*

**Garantie** · Chaque appel a une durée maximale. Un délai dépassé ne dit pas que rien ne s'est passé en face : on garde l'identifiant de l'opération et on relit son état avant toute nouvelle tentative.

**Preuve** · Effet appliqué mais réponse perdue : l'opération est marquée « à vérifier », puis reprise sans doublon.

**Risque** · Le fournisseur de paiement ne répond pas en dix secondes. On affiche « échec », l'utilisateur recommence, et les deux paiements passent.

**Exemple** · Trois issues possibles : réussi, refusé, inconnu. Pour « inconnu », on interroge le fournisseur avec l'identifiant de l'opération avant de proposer de réessayer.

**Outils** · `AbortSignal.timeout()` avec `fetch`, option `timeout` d'axios.

**Réponse perdue · Écriture sans confirmation** · Après expiration du délai, garde l’état en attente. Selon le contrat, consulte le statut ou rejoue avec la même clé. Sans garantie de rejeu, ne renvoie rien automatiquement. Écarte la réponse après validation. Vérifie qu’aucun effet ne se répète et que tout résultat incertain reste signalé.

**Cas pratique** · Retarde la réponse de réservation au-delà du délai du client. La réservation reste à vérifier jusqu’à la confirmation du serveur et un seul siège est occupé.

**Outils du cas pratique** · Toxiproxy · Testcontainers

<a id="network4"></a>

## Retry, backoff, jitter

*Erreur passagère*

**Garantie** · Distinguer l'erreur passagère, définitive, de conflit et d'issue inconnue. Ne réessayer que si c'est sans danger, avec un délai qui s'allonge (backoff) et une part de hasard (jitter) pour ne pas réessayer tous en même temps. Une seule couche du code décide du nombre de tentatives.

**Preuve** · Panne longue, rafale, annulation : nombre d'appels borné.

**Risque** · Trois couches font chacune trois tentatives : jusqu'à 27 appels pour un clic. Le service qui peinait est achevé par ses propres clients.

**Exemple** · Attendre 1 s, puis 2 s, puis 4 s, chaque délai modifié d'un peu de hasard, et abandonner après trois nouvelles tentatives ou dix secondes au total.

**Outils** · `p-retry`, `axios-retry`, l'option `retry` de TanStack Query. L'en-tête `Retry-After` du fournisseur.

**Nouvelles tentatives espacées · Panne passagère** · Réessaie uniquement les opérations rejouables après une erreur passagère. Augmente les délais avec une part aléatoire et plafonne les tentatives. Simule une panne prolongée avec une horloge contrôlée. Vérifie l’étalement des appels et leur arrêt au plafond prévu.

**Cas pratique** · Fais répondre un service de test par deux erreurs 503 puis une erreur 400. Vérifie les délais entre les trois appels et l’absence de quatrième tentative.

**Outils du cas pratique** · WireMock · Vitest

<a id="network5"></a>

## Circuit breaker

*Dépendance en panne*

**Garantie** · Après un certain nombre d'échecs, on arrête d'appeler le service pendant un temps (circuit ouvert), puis on laisse passer quelques essais pour voir s'il est revenu. La solution de repli ne confirme jamais un résultat critique.

**Preuve** · Les trois états (fermé, ouvert, en essai), une rechute, une reprise sans avalanche d'appels.

**Risque** · Un service tiers met trente secondes à échouer. Toutes les requêtes l'attendent et l'application entière ralentit.

**Exemple** · Après cinq échecs de suite sur le service de taux de change, répondre tout de suite « indisponible » pendant trente secondes, puis tester un appel.

**Outils** · `opossum` ou `cockatiel` en Node.

**Coupe-circuit · Dépendance défaillante** · Suspends les appels au seuil d’échecs prévu. Après la pause, autorise une sonde avant de rétablir le trafic. Vérifie l’absence d’appels pendant la pause. Force une sonde en échec puis une réussie et vérifie la prolongation puis la levée de la suspension.

**Cas pratique** · Rends le service de recommandations indisponible. Une fois le circuit ouvert, les fiches produit doivent s’afficher sans attendre le délai du fournisseur.

**Outils du cas pratique** · WireMock · OpenTelemetry

<a id="network6"></a>

## Cloisons (bulkheads)

*Ressource partagée*

**Garantie** · Donner à chaque usage son propre quota de connexions, de file ou de travailleurs, pour qu'un usage saturé ne prive pas les autres. Cela n'impose pas de découper en microservices.

**Preuve** · Une dépendance saturée : les autres parcours restent servis.

**Risque** · L'export de rapports occupe toutes les connexions à la base. Plus personne ne peut se connecter.

**Exemple** · Dix connexions réservées aux exports, quarante au reste. Un export en trop attend son tour sans toucher aux autres.

**Outils** · Pools de connexions séparés, `p-limit`, files BullMQ distinctes par usage.

**Isolation des ressources · Ressources partagées** · Limite séparément la concurrence des tâches de fond et des actions interactives. Réserve de la capacité aux actions prioritaires. Sature les tâches de fond en environnement isolé. Vérifie que les appels prioritaires respectent leur délai.

**Cas pratique** · Retiens les tâches de création de miniatures en cours. Une demande de réinitialisation de mot de passe doit encore rejoindre sa file et être traitée dans le délai convenu.

**Outils du cas pratique** · BullMQ · OpenTelemetry

<a id="network7"></a>

## Backpressure

*Surcharge*

**Garantie** · Quand le travail arrive plus vite qu'on ne le traite, la file a une taille et un âge maximum. On décide à l'avance quoi faire du surplus : refuser, retarder, fusionner ou jeter ce qui est périmé. Une obligation durable n'est jamais jetée.

**Preuve** · Rafale au-delà de la capacité : mémoire bornée, personne n'attend indéfiniment.

**Risque** · La file grossit sans limite, la mémoire explose, et tout est perdu d'un coup au redémarrage.

**Exemple** · Au-delà de 1000 tâches en attente, l'API répond 503 avec `Retry-After: 30` (ou 429 si c'est le quota de ce client qui est dépassé). Cinq notifications « nouveau message » en attente sont fusionnées en une.

**Outils** · Options `concurrency` et `limiter` de BullMQ, `p-queue`, réponses HTTP 503 ou 429 avec `Retry-After`.

**Régulation de la charge · File saturée** · Borne la file et ralentis les producteurs à saturation. Indique aux clients quand réessayer. Dépasse la capacité en environnement de test. Mesure la taille maximale et vérifie le signal de reprise de chaque refus.

**Cas pratique** · Suspends le consommateur d’une file de 20 places et propose 25 tâches. Les 20 premières entrent, les 5 suivantes reçoivent un refus temporaire vérifiable.

**Outils du cas pratique** · BullMQ · Vitest

<a id="network8"></a>

## Compensation

*Opération sur plusieurs systèmes*

**Garantie** · On ne peut pas annuler d'un bloc une opération qui touche plusieurs systèmes. On enregistre l'avancement étape par étape, et « annuler » est une nouvelle opération (un remboursement), qui peut elle aussi échouer et a son propre recours.

**Preuve** · Échec à chaque étape, redémarrage au milieu, compensation refusée.

**Risque** · Le paiement est encaissé, la réservation d'hôtel échoue, et personne ne rembourse.

**Exemple** · Étapes : payer, réserver, confirmer. Si « réserver » échoue, lancer « rembourser » et suivre son état jusqu'au bout.

**Outils** · Le modèle saga. Temporal pour orchestrer des étapes durables sans l'écrire soi-même.

**Compensation · Échec partiel distribué** · Conserve l’identifiant de chaque effet à compenser. En cas de refus définitif, programme une compensation rejouable ciblée. Interromps le traitement après compensation puis relance-le. Vérifie que seul l’effet visé a été annulé, une seule fois.

**Cas pratique** · Réserve deux chambres séparément puis annule deux fois la première réservation après un échec de paiement. Une seule chambre redevient disponible et la seconde reste réservée.

**Outils du cas pratique** · WireMock · PostgreSQL
