# Modifier une API

Vérifie le contrat et les droits. Pour une écriture rejouable, simule une réponse perdue et compte les effets en base après reprise.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Protection de chaque route (Route HTTP protégée) — Valide côté serveur la session, les paramètres et les droits sur la cible. Refuse la demande si le contrôle échoue. Teste sans session puis avec un compte non autorisé. Confirme les deux refus, sans fuite ni modification des données métier.

- Contrats explicites (Champ facultatif) — Distingue champ absent, valeur nulle et chaîne vide dans le contrat. Valide chaque variante à l’entrée. Envoie les trois variantes depuis le même état initial. Relis les données après chacune et vérifie qu’un refus ne modifie rien.

- Écriture atomique (Écritures liées) — Regroupe les écritures indissociables dans une transaction. Attends sa validation avant d’annoncer le succès. Provoque un échec entre deux écritures. Vérifie depuis une autre connexion que l’état initial est intact.

- Idempotence (Écriture rejouable par clé) — Conserve une clé par intention avant l’envoi. Après contrôle des droits, lie la clé au compte, au contenu et au résultat dans la transaction métier. Rejoue après redémarrage et vérifie le même résultat pour un seul effet. Vérifie le refus de la même clé avec un contenu différent.

- Réponse perdue (Écriture sans confirmation) — Après expiration du délai, garde l’état en attente. Selon le contrat, consulte le statut ou rejoue avec la même clé. Sans garantie de rejeu, ne renvoie rien automatiquement. Écarte la réponse après validation. Vérifie qu’aucun effet ne se répète et que tout résultat incertain reste signalé.

- Budget de latence (Risque de latence API) — Définis le trajet, le volume et le délai cible. Décompose le temps entre réseau, file et base. Compare médiane, p95, taux d’erreur et débit avant et après à charge et données identiques. Indique la taille de l’échantillon.

- Erreurs exploitables (Erreur côté API) — Documente un type d’erreur stable, indépendant du message traduit. Garde les détails internes hors de la réponse. Change la langue et vérifie la même action de reprise. Teste une erreur inconnue et vérifie le comportement de repli.

- Contrat du plus ancien client (Évolution du contrat) — Conserve une requête et le décodeur du plus ancien client pris en charge. Introduis les nouvelles formes avant de retirer les anciennes. Rejoue la requête historique et décode la réponse actuelle avec l’ancien client. Vérifie aussi un statut inconnu et un champ facultatif absent.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [http1](../rules/http.md#http1) · [core5](../rules/core.md#core5) · [state2](../rules/state.md#state2) · [state5](../rules/state.md#state5) · [network3](../rules/network.md#network3) · [api1](../rules/api.md#api1) · [api2](../rules/api.md#api2) · [api4](../rules/api.md#api4)
