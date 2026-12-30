# Reprendre hors ligne

Coupe la connexion juste après l’envoi. Relance l’app, reconnecte-la et vérifie le résultat sur le bon compte.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Confirmer au bon moment (Envoi en arrière-plan) — Distingue la sauvegarde locale, l’envoi en attente et la confirmation distante. Interromps le réseau avant la réponse. Vérifie que la copie locale reste visible et que le succès attend la confirmation.

- Reprendre un envoi hors ligne (Écriture sur réseau instable) — Conserve l’opération localement avant l’envoi. Réutilise le même identifiant à chaque tentative pour dédupliquer côté serveur. Simule la perte de la réponse après l’écriture, relance l’app puis reconnecte-la. Vérifie un seul effet durable et le retrait de l’opération en attente.

- Prévoir les interruptions (Passage en arrière-plan) — Sauvegarde les modifications au fil de la saisie. Actualise les données distantes au retour sans écraser la saisie locale. Arrête le processus en arrière-plan et modifie une autre donnée à distance. Après relance, vérifie les deux changements.

- Isolation des sessions (Changement de compte) — Rattache requêtes, cache et envois différés à la session. Écarte les réponses des sessions terminées. Change de compte avant une réponse et une reprise hors ligne. Vérifie que le nouveau compte ne voit ni ne rejoue les données du précédent.

- Modifications optimistes (Mises à jour optimistes) — Conserve l’état confirmé et suis chaque modification séparément. Après un refus, retire la seule modification rejetée puis recalcule la vue. Confirme la seconde modification avant de refuser la première. Vérifie que la seconde reste visible après actualisation.

- Nouvelles tentatives espacées (Panne passagère) — Réessaie uniquement les opérations rejouables après une erreur passagère. Augmente les délais avec une part aléatoire et plafonne les tentatives. Simule une panne prolongée avec une horloge contrôlée. Vérifie l’étalement des appels et leur arrêt au plafond prévu.

- Idempotence (Écriture rejouable par clé) — Conserve une clé par intention avant l’envoi. Après contrôle des droits, lie la clé au compte, au contenu et au résultat dans la transaction métier. Rejoue après redémarrage et vérifie le même résultat pour un seul effet. Vérifie le refus de la même clé avec un contenu différent.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [ui3](../rules/ui.md#ui3) · [mobile1](../rules/mobile.md#mobile1) · [mobile2](../rules/mobile.md#mobile2) · [state7](../rules/state.md#state7) · [state8](../rules/state.md#state8) · [network4](../rules/network.md#network4) · [state5](../rules/state.md#state5)
