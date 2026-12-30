# Vérifier les droits

Utilise deux comptes de test. Un refus doit laisser les données métier intactes. Vérifie séparément les traces d’audit prévues.

Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.

- Protection de chaque route (Route HTTP protégée) — Valide côté serveur la session, les paramètres et les droits sur la cible. Refuse la demande si le contrôle échoue. Teste sans session puis avec un compte non autorisé. Confirme les deux refus, sans fuite ni modification des données métier.

- Autorisation côté serveur (Accès par identifiant) — Vérifie côté serveur le droit du compte à effectuer cette action sur la ressource visée. Teste deux comptes aux droits différents. Confirme que seul le compte autorisé obtient l’effet demandé.

- Moindre privilège (Droits de service) — Limite chaque identité de service aux opérations et aux ressources nécessaires. Exécute une opération prévue puis une opération hors périmètre en isolation. Vérifie que seule la première réussit.

- Révoquer une session (Déconnexion avec renouvellement) — Révoque côté serveur les droits de renouvellement de la session visée. Respecte la portée annoncée de la déconnexion. Après déconnexion, vérifie que le renouvellement échoue pour chaque session révoquée et fonctionne pour les autres.

- Piste d’audit (Action administrative sensible) — Journalise l’acteur, la cible, l’action, l’heure et le résultat. Restreins la lecture et la modification du journal. Retrouve une action acceptée et une tentative refusée. Vérifie l’absence de jetons et de contenu privé dans les traces.

- Isolation des sessions (Changement de compte) — Rattache requêtes, cache et envois différés à la session. Écarte les réponses des sessions terminées. Change de compte avant une réponse et une reprise hors ligne. Vérifie que le nouveau compte ne voit ni ne rejoue les données du précédent.

Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.

Exemples et outils · [http1](../rules/http.md#http1) · [privacy1](../rules/privacy.md#privacy1) · [privacy2](../rules/privacy.md#privacy2) · [privacy5](../rules/privacy.md#privacy5) · [privacy12](../rules/privacy.md#privacy12) · [state7](../rules/state.md#state7)
