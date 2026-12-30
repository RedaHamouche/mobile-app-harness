# Mobile

<a id="mobile1"></a>

## Hors ligne et réseau instable

*Toute action qui a besoin du réseau*

**Garantie** · Décider par action : interdite hors ligne, mise en attente, ou locale. L'app dit ce qui n'est pas encore synchronisé. Une action en attente est rejouée sans doublon (voir Idempotence).

**Preuve** · Mode avion, réseau très lent, coupure en plein envoi, retour du réseau.

**Risque** · L'utilisateur remplit un formulaire dans le métro. L'app affiche une roue sans fin, puis perd la saisie.

**Exemple** · La saisie est gardée sur l'appareil avec la mention « en attente d'envoi », et part au retour du réseau avec sa clé d'idempotence.

**Outils** · `@react-native-community/netinfo` pour l'état du réseau. Mutations hors ligne et cache persistant de TanStack Query. WatermelonDB pour une base locale synchronisée.

**Reprendre un envoi hors ligne · Écriture sur réseau instable** · Conserve l’opération localement avant l’envoi. Réutilise le même identifiant à chaque tentative pour dédupliquer côté serveur. Simule la perte de la réponse après l’écriture, relance l’app puis reconnecte-la. Vérifie un seul effet durable et le retrait de l’opération en attente.

**Cas pratique** · Envoie un commentaire et perds l’accusé de réception. Après un redémarrage hors ligne, la reprise utilise le même identifiant et un seul commentaire apparaît.

**Outils du cas pratique** · Maestro · Proxyman

<a id="mobile2"></a>

## Cycle de vie de l'app

*Arrière-plan, retour au premier plan, app tuée par le système*

**Garantie** · L'app peut être suspendue ou tuée à tout moment. Au retour au premier plan, elle relit ce qui a pu changer. Un brouillon en cours survit à la fermeture.

**Preuve** · Mise en arrière-plan en plein envoi, retour après une heure, app tuée puis rouverte.

**Risque** · L'utilisateur répond à un appel au milieu d'un formulaire. À son retour, l'app a redémarré et tout est perdu.

**Exemple** · Le brouillon est enregistré à chaque modification. Au retour au premier plan, les données affichées sont relues si elles ont plus de quelques minutes.

**Outils** · `AppState` de React Native. Relecture au focus de TanStack Query, avec `focusManager` branché sur `AppState`.

**Prévoir les interruptions · Passage en arrière-plan** · Sauvegarde les modifications au fil de la saisie. Actualise les données distantes au retour sans écraser la saisie locale. Arrête le processus en arrière-plan et modifie une autre donnée à distance. Après relance, vérifie les deux changements.

**Cas pratique** · Commence une légende, ouvre l’appareil photo puis force la fermeture de l’app. À la reprise, la légende reste liée au bon brouillon.

**Outils du cas pratique** · Maestro · adb

<a id="mobile3"></a>

## Anciennes versions installées

*Tout changement d'API*

**Garantie** · Des versions de l'app vieilles de plusieurs mois restent en service. Le serveur les supporte, ou leur répond clairement de se mettre à jour, grâce à une version minimale pilotée à distance.

**Preuve** · La plus ancienne version supportée essayée contre le serveur actuel. L'écran de mise à jour obligatoire s'affiche quand il faut.

**Risque** · On retire un champ de l'API. Les utilisateurs qui n'ont pas mis à jour voient un écran blanc, sans explication.

**Exemple** · L'app envoie sa version à chaque requête. En dessous de la version minimale, le serveur répond « mise à jour requise » et l'app affiche le lien vers le store.

**Outils** · Un en-tête de version envoyé par l'app. Firebase Remote Config ou un simple point d'API pour la version minimale.

**Garder les anciennes versions compatibles · Anciennes versions installées** · Conserve les champs nécessaires aux versions prises en charge. Guide les versions expirées vers la mise à jour. Termine le parcours sur la plus ancienne version prise en charge. Vérifie que la version expirée propose une mise à jour sans boucle.

**Cas pratique** · Ajoute un état « Suspendu » à un abonnement de test. Sur l’ancienne version prise en charge, l’écran reste utilisable sans présenter l’abonnement comme actif.

**Outils du cas pratique** · Pact · Maestro

<a id="mobile4"></a>

## Migration du stockage local

*Format des données gardées sur l'appareil modifié*

**Garantie** · Les données locales portent un numéro de version de format. Une donnée d'un ancien format est convertie, et une donnée illisible est remise à zéro proprement, sans plantage au démarrage.

**Preuve** · Installer une ancienne version, la remplir, puis mettre à jour sans désinstaller.

**Risque** · Après la mise à jour, l'app relit un ancien format, plante au lancement, et la seule issue pour l'utilisateur est de désinstaller.

**Exemple** · Le stockage contient `schemaVersion: 3`. Au lancement, l'app applique les conversions 3 vers 4 puis 4 vers 5 avant de lire quoi que ce soit.

**Outils** · Options `version` et `migrate` du middleware `persist` de Zustand. Migrations numérotées pour SQLite.

**Migrer les données sur place · Évolution du stockage local** · Versionne le schéma et rends la migration reprenable. Sépare le cache reconstructible des données locales uniques. Mets à jour sur place, interromps la migration puis relance. Vérifie que chaque donnée locale unique est conservée une seule fois.

**Cas pratique** · Mets à jour une app qui conserve deux notes hors ligne de même titre. Les deux textes doivent survivre à la migration avec leurs identifiants distincts.

**Outils du cas pratique** · SQLite · Maestro

<a id="mobile5"></a>

## Sortie irréversible

*Toute soumission sur un store*

**Garantie** · Une version publiée ne se rappelle pas. Donc diffusion progressive, rapports de plantage lisibles, et interrupteur à distance dont la valeur par défaut est sûre si la configuration est injoignable. Les mises à jour à distance du JavaScript (OTA), si elles sont en place, donnent une voie de correction plus rapide, sans toucher au code natif. Des tests JavaScript verts ne prouvent pas que l'app native se construit et démarre.

**Preuve** · Un plantage volontaire de la version finale remonte lisible. Un interrupteur coupé est vérifié sur appareil.

**Risque** · Un bug part chez tous les utilisateurs d'un coup, et le correctif doit attendre une nouvelle validation par le store.

**Exemple** · Sur Google Play, diffusion à 5 % puis 20 % puis 100 % en surveillant le taux de plantage. Sur l'App Store, le déploiement progressif suit un calendrier fixe de 7 jours, peut être mis en pause, et ne concerne que les mises à jour automatiques. La nouvelle fonction est derrière un interrupteur qu'on peut couper sans nouvelle version.

**Outils** · Diffusion progressive de l'App Store et de Google Play. Sentry ou Crashlytics avec les fichiers de symboles envoyés. Feature flags. EAS Update pour les mises à jour à distance.

**Prévoir un incident après publication · Diffusion d’une version native** · Prépare une diffusion progressive et une désactivation à distance pour les versions déjà installées. Désactive la nouveauté sur une version candidate de test. Vérifie que le parcours habituel fonctionne sans réinstallation.

**Cas pratique** · Simule un plantage du nouveau scanner en préproduction. Désactive son accès à distance et vérifie que la saisie manuelle fonctionne sur la même installation.

**Outils du cas pratique** · Firebase Remote Config · Maestro

<a id="mobile6"></a>

## Recette sur appareil

*Fonction native, permission, clavier, achat, notification*

**Garantie** · Le simulateur et le navigateur ne valident pas le système d'exploitation. On essaie sur un vrai appareil, avec la version candidate.

**Preuve** · Parcours joué sur appareil réel, écarts notés. Si ce n'est pas fait, c'est dit.

**Risque** · Tout marche sur simulateur. Sur un vrai téléphone, le clavier recouvre le bouton de validation.

**Exemple** · Avant chaque sortie : installation neuve, connexion, parcours principal, mise en arrière-plan, réception d'une notification.

**Outils** · TestFlight, piste de test interne de Google Play, Maestro pour rejouer un parcours.

**Essayer sur un appareil réel · Geste, clavier ou capteur mobile** · Teste la version candidate sur un appareil physique parmi les moins puissants pris en charge. Termine le parcours d’une main avec les commandes natives concernées. Note le modèle, la version du système et les limites de l’essai.

**Cas pratique** · Sur le téléphone témoin, tourne l’appareil en plein scan. Le viseur se recadre et un seul résultat apparaît pour le code de test.

**Outils du cas pratique** · Xcode · Android Studio

<a id="mobile7"></a>

## Stockage sécurisé

*Jeton, clé, donnée sensible sur l'appareil*

**Garantie** · Les secrets vont dans le coffre du système (Keychain sur iOS, Keystore sur Android), pas dans le stockage ordinaire. Décider ce qui survit à une réinstallation ou à un changement de compte.

**Preuve** · Réinstallation, changement de compte, restauration depuis une sauvegarde du téléphone.

**Risque** · Sur iOS, le coffre survit à la désinstallation : en réinstallant, on se retrouve connecté à un ancien compte, par exemple celui d'une autre personne qui partageait l'appareil.

**Exemple** · Au premier lancement après installation, l'app efface les jetons restés dans le coffre avant d'afficher quoi que ce soit.

**Outils** · `expo-secure-store` ou `react-native-keychain`.

**Isoler les secrets de session · Session mobile persistante** · Place les jetons dans le stockage sécurisé du système. Écarte-les des journaux et efface-les à la déconnexion. Vérifie l’absence d’un jeton factice dans les journaux et préférences. Déconnecte-toi puis relance l’app pour confirmer la fermeture de session.

**Cas pratique** · Utilise une session de test portant une valeur unique, puis provoque une erreur réseau. Cette valeur doit rester absente du rapport de diagnostic exporté.

**Outils du cas pratique** · Console · Logcat

<a id="mobile8"></a>

## Permissions au bon moment

*Notifications, caméra, contacts, position*

**Garantie** · Demander la permission quand l'utilisateur en voit l'intérêt, pas au lancement. Respecter un refus et proposer un autre chemin.

**Preuve** · Permission refusée, accordée puis retirée dans les réglages, jamais demandée.

**Risque** · L'app demande les notifications dès l'ouverture. L'utilisateur refuse, et le système ne laisse plus reposer la question : dès le premier refus sur iOS, après deux refus sur Android 11 et plus (Android 13 et plus pour les notifications).

**Exemple** · La demande de notifications arrive après la première commande : « Être prévenu quand elle est expédiée ? »

**Outils** · `expo-notifications`, `react-native-permissions`.

**Demander l’accès au bon moment · Accès à un capteur** · Demande l’accès au moment de l’usage. Prévois un autre moyen de terminer en cas de refus ou de retrait. Teste le refus initial puis le retrait après autorisation. Termine le parcours par l’autre voie dans les deux cas.

**Cas pratique** · Refuse la localisation à l’ouverture de la carte. La recherche par ville reste accessible et aucun nouveau dialogue ne bloque la saisie.

**Outils du cas pratique** · Maestro · XCUITest

<a id="mobile9"></a>

## Liens profonds

*Lien qui ouvre un écran de l'app*

**Garantie** · Un lien fonctionne que l'app soit ouverte ou fermée, l'utilisateur connecté ou non. Sans l'app, il ouvre une page web de repli ; retrouver l'écran visé après l'installation demande un lien différé, que les liens universels ne fournissent pas. Son contenu est traité comme une entrée externe, donc validé.

**Preuve** · Les quatre cas essayés : app ouverte, fermée, absente, utilisateur déconnecté.

**Risque** · Le lien partagé ouvre l'écran d'accueil au lieu de la page visée, ou plante si l'utilisateur n'est pas connecté.

**Exemple** · Le lien est mis de côté pendant la connexion, puis ouvert une fois l'utilisateur identifié et son droit d'accès vérifié.

**Outils** · Universal Links sur iOS, App Links sur Android, configuration de liens d'Expo Router. Un service de liens différés (Branch, Adjust, AppsFlyer) pour le cas « pas encore installée ».

**Ouvrir les liens profonds au bon endroit · Lien entrant** · Valide la destination et conserve-la pendant la connexion. Prévois une page web si l’app est absente. Teste l’app ouverte, fermée puis absente. Vérifie une seule ouverture de la destination après connexion et le repli web sans app.

**Cas pratique** · Ouvre l’invitation à un projet supprimé pendant que l’app est fermée. Après connexion, un message explique l’indisponibilité et permet de retourner aux projets.

**Outils du cas pratique** · xcrun simctl · adb
