# HTTP

<a id="http1"></a>

## Chaque route se protège seule

*Middleware, route d'API, action serveur*

**Garantie** · Une route appelée « seulement par notre interface » est appelable par n'importe qui. Chaque route et chaque action serveur valide ses entrées, vérifie la session et le droit sur l'objet. Le middleware peut rediriger tôt, mais il n'est pas le contrôle : il peut être contourné. Voir aussi « Autorisation côté serveur ».

**Preuve** · Appel avec `curl` sans session, avec la session d'un autre, avec un corps malformé, ou en contournant le middleware : refus propre à chaque fois.

**Risque** · Une faille ou une règle de chemin mal écrite fait sauter le middleware, et toutes les pages protégées s'ouvrent d'un coup. C'est arrivé à Next.js en 2025 : un en-tête suffisait à le contourner.

**Exemple** · Le middleware renvoie vers `/login` sans session. La fonction `getInvoice(id)` vérifie quand même la session et le propriétaire avant de lire la base.

**Outils** · Middleware de Next.js, guards NestJS, une couche d'accès aux données marquée `server-only` qui porte les contrôles, Zod pour les entrées, `next-safe-action` ou tRPC pour imposer validation et session.

**Protection de chaque route · Route HTTP protégée** · Valide côté serveur la session, les paramètres et les droits sur la cible. Refuse la demande si le contrôle échoue. Teste sans session puis avec un compte non autorisé. Confirme les deux refus, sans fuite ni modification des données métier.

**Cas pratique** · Simule une panne du service de permissions pendant un archivage. La route signale l’échec et la tâche d’archivage ne démarre jamais.

**Outils du cas pratique** · Supertest · WireMock

<a id="http2"></a>

## Jetons hors du navigateur

*App web avec connexion*

**Garantie** · Le navigateur ne détient qu'un cookie de session illisible par le JavaScript. Les jetons d'accès aux API restent côté serveur, qui relaie les appels en les ajoutant.

**Preuve** · Aucun jeton dans le stockage du navigateur ni dans le code client. Un script injecté ne peut pas lire la session.

**Risque** · Le jeton est rangé dans `localStorage`. Le premier script tiers compromis le lit et l'envoie ailleurs.

**Exemple** · Le navigateur appelle `/api/orders` avec son cookie. Le serveur du front retrouve la session, appelle l'API interne avec le jeton et renvoie le résultat.

**Outils** · Le modèle BFF (backend for frontend). Auth.js, `iron-session`, cookies `HttpOnly`, `Secure` et `SameSite`.

**Jetons de session du navigateur · Session web persistante** · Place l’identifiant de session dans un cookie Secure et HttpOnly avec une politique SameSite adaptée. Évite toute copie dans le stockage web. Recharge la page et vérifie la session. Confirme l’absence de son identifiant dans document.cookie, localStorage et sessionStorage.

**Cas pratique** · Connecte un compte de test puis recharge deux onglets. Les deux affichent le bon profil et aucun script de la page ne peut lire le cookie de session.

**Outils du cas pratique** · Playwright

<a id="http3"></a>

## Frontière serveur, client

*Code ou donnée qui passe du serveur au navigateur*

**Garantie** · Les secrets et le code serveur ne peuvent pas atterrir dans le code envoyé au navigateur. On n'envoie au client que les champs dont l'écran a besoin, pas l'objet entier de la base.

**Preuve** · Le code client est fouillé à la recherche de clés. La réponse d'une page est inspectée : aucun champ interne.

**Risque** · On passe l'objet `user` complet à un composant client. L'e-mail et le hash du mot de passe partent dans le HTML de la page.

**Exemple** · Une fonction `toPublicUser(user)` ne garde que `id`, `name` et `avatar`. Le module de base de données importe `server-only`.

**Outils** · Le paquet `server-only`, le préfixe `NEXT_PUBLIC_` réservé aux variables publiques, un analyseur de bundle.

**Frontière serveur et client · Réponse publique partielle** · Liste explicitement les champs publics. Applique la même sélection au JSON et aux données intégrées au HTML. Place une valeur témoin dans un champ privé. Confirme son absence du HTML brut et des réponses JSON publiques.

**Cas pratique** · Ajoute une note interne à une fiche produit de test. La page publique affiche le titre et la note reste absente des données envoyées au navigateur.

**Outils du cas pratique** · Playwright · Supertest

<a id="http4"></a>

## Origines, CORS et CSRF

*API appelée depuis un navigateur*

**Garantie** · La liste des origines autorisées est explicite, et l'origine reçue n'est jamais renvoyée sans vérification. Une requête qui modifie des données est protégée contre le CSRF : cookie `SameSite`, plus un jeton anti-CSRF ou la vérification de l'en-tête `Origin`, car `SameSite` seul laisse passer certains cas.

**Preuve** · Requête depuis une origine non listée : refusée par le serveur. Formulaire posté depuis un autre site : refusé.

**Risque** · Pour faire taire une erreur CORS, le serveur renvoie l'origine reçue telle quelle. N'importe quel site peut alors appeler l'API avec la session de vos utilisateurs.

**Exemple** · `Access-Control-Allow-Origin` ne renvoie l'origine que si elle figure dans la liste : `https://app.exemple.com`, `https://admin.exemple.com`.

**Outils** · Le paquet `cors`, l'option `enableCors` de NestJS, la vérification de l'en-tête `Origin` sur les mutations.

**Origines et protection CSRF · Écriture authentifiée par cookie** · Limite CORS aux origines autorisées. Valide aussi l’origine et exige un jeton CSRF pour chaque écriture par cookie. Teste une origine interdite puis un jeton manquant. Vérifie que seule la demande légitime modifie les données.

**Cas pratique** · Simule un formulaire ouvert avant le renouvellement du jeton CSRF. L’ancien jeton révoqué laisse le profil intact et le formulaire actualisé enregistre une seule modification.

**Outils du cas pratique** · Playwright · Supertest

<a id="http5"></a>

## En-têtes de sécurité

*Toute réponse HTML*

**Garantie** · Chaque page part avec HTTPS imposé, une politique de contenu, l'interdiction d'être affichée dans le cadre d'un autre site, et le type de fichier non deviné. Ces en-têtes sont posés à un seul endroit.

**Preuve** · En-têtes inspectés sur une page réelle, résultat d'un outil d'analyse relevé.

**Risque** · Votre page de paiement est affichée dans un cadre invisible sur un autre site, qui fait cliquer l'utilisateur à son insu.

**Exemple** · `Strict-Transport-Security`, `Content-Security-Policy` avec `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.

**Outils** · `helmet`, la section `headers` de la configuration Next.js, securityheaders.com et Mozilla Observatory pour vérifier.

**En-têtes de sécurité · Page web privée** · Interdis l’intégration des pages privées avec la directive CSP frame-ancestors 'none'. Applique nosniff aussi aux erreurs. Confirme que le navigateur bloque la page dans un cadre externe. Vérifie les en-têtes sur une réponse 404.

**Cas pratique** · Fais renvoyer une erreur 404 au modèle de page privée. Le navigateur refuse toujours son intégration dans un cadre et la réponse conserve nosniff.

**Outils du cas pratique** · Playwright · Supertest

<a id="http6"></a>

## URL fournies par l'utilisateur

*Redirection, aperçu de lien, import par URL*

**Garantie** · Une adresse venue de l'extérieur n'est jamais suivie telle quelle. Une redirection ne vise que des chemins internes. Un appel serveur vers une URL fournie passe par une liste d'hôtes autorisés et refuse les adresses internes.

**Preuve** · Redirection vers un site externe : refusée. URL pointant vers le réseau interne : refusée.

**Risque** · Le paramètre `?next=` renvoie vers un faux site de connexion. Ou l'aperçu de lien va lire le service de métadonnées de l'hébergeur et en rapporte les clés.

**Exemple** · `next` n'est accepté que s'il commence par `/`, sans `//` ni `/\` ensuite, et `new URL(next, origine)` doit garder la même origine. L'aperçu de lien résout l'hôte et refuse les plages d'adresses privées.

**Outils** · Analyse par `new URL()` et liste d'hôtes autorisés. Un filtre contre les appels vers le réseau interne, comme `ssrf-req-filter`.

**URL fournies par les utilisateurs · URL fournie au serveur** · Autorise uniquement les destinations HTTPS prévues. Contrôle l’adresse réellement jointe à chaque connexion, y compris après redirection. Simule une redirection vers une destination hors périmètre. Confirme que la destination de test ne reçoit aucun appel.

**Cas pratique** · Dans le simulateur, la source d’avatars redirige vers un hôte absent de la liste autorisée. L’import s’arrête et cet hôte reçoit zéro requête.

**Outils du cas pratique** · WireMock · Vitest

<a id="http7"></a>

## Erreurs et traces de requête

*Toute erreur renvoyée au client*

**Garantie** · Le client reçoit un message sobre et un identifiant de requête. Le détail (pile d'appels, requête SQL) reste dans les journaux du serveur, retrouvable par cet identifiant, qui suit la requête d'un service à l'autre.

**Preuve** · Erreur provoquée exprès : rien d'interne dans la réponse, et l'identifiant mène à la trace complète.

**Risque** · La page d'erreur affiche la pile d'appels et le nom des tables. Ou l'inverse : un utilisateur signale un bug et personne ne retrouve sa requête.

**Exemple** · Réponse : « Une erreur est survenue (réf. 8f3a2c) ». Le support cherche `8f3a2c` et voit la requête, l'utilisateur et la cause.

**Outils** · En-tête `X-Request-Id`, filtres d'exception de NestJS, Sentry, OpenTelemetry pour suivre la requête entre services.

**Erreurs et suivi des requêtes · Erreur entre services** · Renvoie un code stable et un identifiant de requête. Propage cet identifiant dans les journaux sans données privées. Provoque une erreur contrôlée en aval. Relie les traces par identifiant et vérifie que la réponse masque les détails internes.

**Cas pratique** · Fais échouer la génération d’un PDF dans le service local. L’identifiant affiché retrouve l’échec côté serveur et le chemin temporaire reste absent de la réponse.

**Outils du cas pratique** · Supertest · OpenTelemetry

<a id="http8"></a>

## Requêtes bornées

*Corps de requête, envoi de fichier*

**Garantie** · Taille maximale du corps, durée maximale, type et taille de fichier vérifiés côté serveur. Un fichier envoyé par un utilisateur n'est pas servi depuis le domaine de l'application.

**Preuve** · Corps géant, fichier du mauvais type, envoi très lent : refusés tôt, sans saturer le serveur.

**Risque** · Un envoi de 2 Go remplit la mémoire. Ou un fichier HTML déposé comme « avatar » s'exécute sur votre domaine.

**Exemple** · Limite de 1 Mo sur le JSON et de 5 Mo sur les images, type vérifié sur le contenu et non sur l'extension, fichiers servis depuis un domaine séparé.

**Outils** · Option `limit` de `body-parser`, `multer` et ses limites, URL d'envoi signées vers un stockage objet.

**Requêtes bornées · Corps de requête variable** · Compte les octets pendant la lecture et fixe une durée maximale. Interromps la requête dès qu’une limite est dépassée. Dépasse la taille autorisée sans annoncer la longueur du corps. Vérifie la réponse 413 et l’absence de données partielles.

**Cas pratique** · Fixe la limite de test à 1 024 octets. Un fichier de cette taille passe, celui de 1 025 octets reçoit un refus 413 et ne laisse aucun fragment.

**Outils du cas pratique** · Node.js · Supertest

<a id="http9"></a>

## Client HTTP unique

*App web ou mobile qui appelle une API*

**Garantie** · Tous les appels passent par un seul client, qui ajoute le jeton, la version de l'app et l'identifiant de requête. Quand le jeton expire, un seul renouvellement est lancé et les autres requêtes l'attendent.

**Preuve** · Dix requêtes simultanées avec un jeton expiré : un seul renouvellement, dix succès. Renouvellement refusé : déconnexion propre.

**Risque** · Dix requêtes reçoivent un 401 et lancent dix renouvellements. Le serveur croit à un vol de jeton et coupe la session.

**Exemple** · Un intercepteur garde la promesse du renouvellement en cours. Chaque requête en échec 401 attend cette promesse, puis se rejoue une seule fois.

**Outils** · Intercepteurs d'axios, hooks de `ky`, middleware d'`openapi-fetch`, ou un client généré depuis la description OpenAPI.

**Client HTTP partagé · Appels HTTP simultanés** · Centralise l’authentification, les délais et la traduction des erreurs. Partage un seul renouvellement de session entre appels simultanés. Fais expirer la session pendant trois lectures. Compte un seul renouvellement et vérifie le succès des trois lectures.

**Cas pratique** · Ouvre le profil et la boîte de réception à l’expiration de la session. Si le renouvellement échoue, les deux vues quittent le chargement et un seul écran de connexion apparaît.

**Outils du cas pratique** · MSW · Vitest
