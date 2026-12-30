# Traiter des accès concurrents

Sur le moteur du projet en environnement de test, fais se chevaucher deux écritures dans un ordre connu. Relis le résultat après les deux réponses.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Invariants et autorité (Invariant partagé) — Nomme la règle qui doit toujours rester vraie. Fais-la respecter par le système responsable au moment de valider l’écriture. Force deux demandes incompatibles à se chevaucher. Vérifie les réponses et relis l’état final depuis une connexion indépendante.

- Services réels en intégration (Dépendance externe) — Relie l’adaptateur au service réel dans un environnement de test isolé. Indique les composants encore simulés. Vérifie le résultat observable depuis un client indépendant. Pour une promesse de persistance, relis les données après redémarrage.

- Écriture atomique (Écritures liées) — Regroupe les écritures indissociables dans une transaction. Attends sa validation avant d’annoncer le succès. Provoque un échec entre deux écritures. Vérifie depuis une autre connexion que l’état initial est intact.

- Contrôle au moment d’écrire (Écritures incompatibles) — Intègre la condition métier à l’écriture atomique. Vérifie le nombre de lignes modifiées avant de confirmer. Retiens la première transaction avant validation et démarre une écriture incompatible. Vérifie qu’une seule aboutit et que l’invariant tient.

- Écriture sous condition de version (Modification versionnée) — Compare la version lue à la version courante et incrémente-la dans la même écriture conditionnelle. Envoie deux modifications depuis la même version. Vérifie qu’un conflit protège la première modification et que la version avance une seule fois.

- Précondition HTTP (Modification HTTP conditionnelle) — Envoie le validateur fort dans If-Match. Vérifie-le au moment de l’écriture. Soumets une modification avec un ancien validateur après une écriture concurrente. Vérifie la réponse 412, les données préservées et la récupération du brouillon.

- Idempotence (Écriture rejouable par clé) — Conserve une clé par intention avant l’envoi. Après contrôle des droits, lie la clé au compte, au contenu et au résultat dans la transaction métier. Rejoue après redémarrage et vérifie le même résultat pour un seul effet. Vérifie le refus de la même clé avec un contenu différent.

- Réponse perdue (Écriture sans confirmation) — Après expiration du délai, garde l’état en attente. Selon le contrat, consulte le statut ou rejoue avec la même clé. Sans garantie de rejeu, ne renvoie rien automatiquement. Écarte la réponse après validation. Vérifie qu’aucun effet ne se répète et que tout résultat incertain reste signalé.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [core4](../rules/core.md#core4) · [core9](../rules/core.md#core9) · [state2](../rules/state.md#state2) · [state3](../rules/state.md#state3) · [state4](../rules/state.md#state4) · [api3](../rules/api.md#api3) · [state5](../rules/state.md#state5) · [network3](../rules/network.md#network3)
