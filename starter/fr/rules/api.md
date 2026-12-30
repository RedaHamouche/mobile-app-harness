# Contrats API

<a id="api1"></a>

## Budget de latence

*Risque de latence API*

**Garantie** · Définis le trajet, le volume et le délai cible. Décompose le temps entre réseau, file et base.

**Preuve** · Compare médiane, p95, taux d’erreur et débit avant et après à charge et données identiques. Indique la taille de l’échantillon.

**Exemple** · Sur 100 recherches de test, ralentis 10 réponses au-delà du budget. La médiane peut rester stable, mais le p95 doit révéler le dépassement.

**Outils** · k6 · OpenTelemetry

<a id="api2"></a>

## Erreurs exploitables

*Erreur côté API*

**Garantie** · Documente un type d’erreur stable, indépendant du message traduit. Garde les détails internes hors de la réponse.

**Preuve** · Change la langue et vérifie la même action de reprise. Teste une erreur inconnue et vérifie le comportement de repli.

**Exemple** · Renvoie la même erreur de quota avec un libellé traduit, puis sans texte. Le client doit proposer de libérer de la place dans les deux cas.

**Outils** · MSW · Playwright

<a id="api3"></a>

## Précondition HTTP

*Modification HTTP conditionnelle*

**Garantie** · Envoie le validateur fort dans If-Match. Vérifie-le au moment de l’écriture.

**Preuve** · Soumets une modification avec un ancien validateur après une écriture concurrente. Vérifie la réponse 412, les données préservées et la récupération du brouillon.

**Exemple** · Lis un tarif, modifie-le ailleurs puis tente de le supprimer avec son ancien ETag. Attends une réponse 412 et vérifie que le tarif corrigé existe encore.

**Outils** · curl · Supertest

<a id="api4"></a>

## Contrat du plus ancien client

*Évolution du contrat*

**Garantie** · Conserve une requête et le décodeur du plus ancien client pris en charge. Introduis les nouvelles formes avant de retirer les anciennes.

**Preuve** · Rejoue la requête historique et décode la réponse actuelle avec l’ancien client. Vérifie aussi un statut inconnu et un champ facultatif absent.

**Exemple** · Ajoute un état « en pause » aux abonnements. L’ancien client doit encore ouvrir la liste et éviter de présenter cet état inconnu comme un abonnement actif.

**Outils** · Pact · Vitest
