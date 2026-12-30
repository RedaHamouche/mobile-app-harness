// A rule has one default brief and multiple short FR/EN cues. Overlapping
// phrases are intentional (e.g. a cookie can call for two checks).
module.exports = {
  agent: {
    agent1: 'context|contexte|agents md|claude md',
    agent2: 'acceptance criteria|definition of done|criteres de reussite|criteres d acceptation|resultat attendu',
    agent3: 'staged|unstaged|dirty tree|local changes|changements locaux|travail en cours|work in progress|git status',
    agent4: 'publishing approval|external action|external side effect|autorisation de publier|action externe',
    agent7: 'parallel agents|multiple agents|worktree|plusieurs agents|agents en parallele',
    agent8: 'targeted checks|targeted tests|test scope|tests cibles|controles cibles',
    agent9: 'simulated|simulation|simules|mocked|simulees|resultats simules',
    agent10: 'preferences|user feedback|retour utilisateur|retours utilisateur',
    agent11: 'test the guard|guard test|guardrail|tester un garde|tester le garde|garde fou',
    privacy13: 'prompt injection|injection de consignes|injection de prompt|untrusted instructions|instructions externes'
  },
  bug: {
    agent5: 'reproduce|reproduction|reproduire|repro|bug',
    agent6: 'small patch|minimal patch|correctif minimal|portee du correctif',
    core2: 'tdd|gherkin|failing test|scenario de regression|test rouge',
    core10: 'flaky|flakiness|intermittent|intermittents|instable'
  },
  architecture: {
    core1: 'ddd|domain|domaine|clean architecture|business rules|regles metier',
    core3: 'solid|yagni|kiss|abstraction|abstractions',
    core6: 'money|monetary|pricing|payment|paiement|monnaie|montant|montants|monetaire|devise|currency|cents|centimes|rounding|arrondi',
    core7: 'timezone|timezones|time zone|time zones|fuseau|fuseaux|dst|daylight saving|heure d ete|recurrence|scheduled job|tache planifiee',
    core8: 'test strategy|test level|test pyramid|niveau de test|strategie de test',
    core9: 'real database|real services|integration test|integration tests|testcontainers|base reelle|services reels|test d integration|tests d integration|integration testing|test containers'
  },
  migration: {
    data4: 'schema|expand contract|expand and contract',
    data5: 'online migration|non blocking|sans blocage|sans interruption|concurrently|migration en ligne',
    data6: 'backup|backups|restore|restauration|restaurer|sauvegarde|sauvegardes',
    data7: 'fixtures|fixture|seed|seeds|seeding|jeu d essai|jeux d essai|donnees de test'
  },
  concurrency: {
    core4: 'invariant|invariants|source of truth|source de verite',
    state1: 'state machine|state transitions|machine d etat|machine a etats|workflow transitions|transition d etat|transition interdite',
    state2: 'atomic|atomicity|transaction|transactions|atomicite|atomique',
    state3: 'toctou|race condition|race conditions|concurrency|concurrence|course concurrente',
    state4: 'compare and swap|optimistic locking|optimistic lock|verrou optimiste|verrouillage optimiste|compare swap|verrou cas',
    state5: 'idempotency|idempotent|idempotence|deduplication|double envoi|duplicate submission|double submit',
    state6: 'lease|leases|fencing|bail|baux|verrou distribue'
  },
  offline: {
    state8: 'optimistic update|optimistic updates|interface optimiste|optimistic ui|optimistic mutation|mutation convergence|convergence des mutations|mise a jour optimiste|modification optimiste',
    network1: 'notifications|notification|push notification|push notifications|push|websocket|web socket|websockets|web sockets|pull over push|webhook|webhooks',
    network2: 'outbox|inbox|webhook|webhooks|events|event|evenement|evenements',
    network3: 'timeout|timeouts|unknown outcome|issue inconnue|lost response|lost reply|reponse perdue|delai depasse',
    network4: 'retry|retries|backoff|jitter|nouvelle tentative|nouvelles tentatives|reessai',
    network5: 'circuit breaker|coupe circuit|disjoncteur',
    network6: 'bulkhead|bulkheads|resource isolation|isoler les ressources|isolation des ressources|shared resources|cloisons',
    network7: 'queue saturation|saturation de file|saturation de la file|backpressure|back pressure|queue overflow|file saturee|surcharge|overload|regulation de la charge',
    network8: 'compensation|compensating|saga|sagas|echec partiel distribue',
    mobile1: 'offline|hors ligne|reseau instable',
    mobile2: 'lifecycle|app state|background|backgrounding|foreground|arriere plan|cycle de vie',
    ui3: 'premature success|pending confirmation|confirmation prematuree|confirmation serveur'
  },
  auth: {
    state7: 'account switch|switch account|switch accounts|changement de compte|changer de compte|session isolation',
    privacy1: 'api permission|api permissions|droits api|object access|droits d acces|ownership check|authorization|authorisation|autorisation|autorisations|access control|verifier les droits|controle d acces|fail closed|rbac|idor',
    privacy2: 'least privilege|moindre privilege|droits de service|service account',
    privacy3: 'defense in depth|defense en profondeur|defence in depth',
    privacy4: 'secret|secrets|credentials|vault|api key|cle api',
    privacy5: 'login|authentication|authentification|oauth|sign in|token replay|token reuse|rejeu du jeton|jeton rejoue|reutilisation du jeton|session token|access token|logout|refresh token|refresh tokens|token rotation|revoke|revocation|deconnexion|renouvellement|rotation des jetons|rotation du jeton|rotation de jeton|rotation de token|rotation du token|refresh token reuse|token refresh|refresh session|session refresh|jwt|session expiration|expiration de session|revoquer|sessions and tokens|sessions et jetons|jeton de renouvellement',
    privacy6: 'quota|quotas|rate limit|rate limiter|rate limiting|otp|throttle|throttling|limite par compte|limite par acteur',
    privacy9: 'telemetry|telemetrie|donnees minimales|logs sensibles|pii|data minimization|minimisation|minimiser la collecte',
    privacy10: 'gdpr export|export rgpd|right to erasure|droit a l effacement|delete my account|erasure|data export|personal data export|export personal data|export donnees personnelles|export des donnees|exporter les donnees|portabilite|account deletion|delete account|data deletion|suppression de compte|supprimer un compte|suppression des donnees|effacement|data rights|personal data|donnees personnelles|droit a l oubli',
    privacy11: 'store disclosures|store declarations|privacy policy|declarations des stores|declarations du store|politique de confidentialite|consent|consentement|analytics|tracking|traceurs',
    privacy12: 'audit log|audit logs|audit trail|journal d audit|piste d audit',
    http1: 'route guard|protected route|protected routes|route protegee|routes protegees|middleware|api route|server action|api routes',
    http2: 'cookie|cookies|session cookie|http only|httponly|same site|browser session|session navigateur',
    http4: 'cookie|cookies|session cookie|cors|csrf|xsrf|cross origin|origine interdite|origines|anti forgery',
    mobile7: 'keychain|keystore|key store|secure store|secure storage|stockage securise'
  },
  write: {
    core5: 'optional field|omitted field|champ facultatif|champ optionnel|contrat explicite|validation schema|external input|entree externe|contrats explicites|explicit contracts|zod',
    data1: 'oversized export|streaming export|export massif|page size|taille de page|paging|pagination|cursor|cursor pagination|curseur',
    data2: 'n 1|query cost|slow query|query plan|explain|cout des requetes|requete lente',
    data3: 'cache|caching|invalidation|stale cache|fraicheur du cache',
    api1: 'latency|latence|api performance|performance api|perf api|response time|temps de reponse|p95|p99',
    api2: 'api error|api errors|erreur api|erreurs api|erreur exploitable|actionable errors|problem details|rfc 9457',
    api3: 'etag|e tag|if match|precondition|preconditions',
    api4: 'older client|oldest client|api version|backwards compatibility|backward compatibility|ancien client|compatibilite du contrat|retrocompatibilite',
    http3: 'server only|server client boundary|server client|client boundary|frontiere serveur|donnees exposees|donnees privees',
    http6: 'ssrf|redirect|redirects|redirection|import by url|import par url|user supplied urls|user supplied url|user provided url|url fournie|url fournies|url utilisateur|link preview|apercu de lien',
    http7: 'request id|request tracing|trace de requete|correlation id|trace id|identifiant de requete|suivi des requetes',
    http8: 'upload|uploads|multipart|request body|corps de requete|body limit|body size|payload size|taille maximale du corps|taille du corps|televersement',
    http9: 'http client|client http|axios|fetch wrapper'
  },
  review: {
    ops1: 'independent review|review diff|diff review|code review|revue de code|relecture independante|revue independante'
  },
  release: {
    agent12: 'commit teste|tested revision|tested commit|build provenance|revision testee',
    privacy8: 'dependency|dependencies|lockfile|package lock|yarn lock|dependance|dependances',
    ops2: 'staging|preproduction|promotion|pre production|production release|mise en production',
    ops3: 'reproducible|reproductible|reproducibility|reproductibilite|devcontainer',
    ops4: 'docker|dockerfile|container image|production image|image de production|conteneur',
    ops5: 'terraform|iac|infrastructure|kubernetes|pulumi',
    ops6: 'preview deployment|preview environment|ephemeral environment|environnement ephemere|environnement de previsualisation',
    ops7: 'rollback|roll back|retour arriere|retour en arriere',
    ops8: 'smoke test|smoke tests|post deploy|post deployment|apres deploiement|post deploy check',
    ops9: 'observability|observabilite|tracing|telemetry tracing|traces distribuees|opentelemetry|open telemetry',
    ops10: 'slo|sli|capacity|load test|load testing|pic de trafic|capacite|test de charge',
    ops11: 'degraded mode|graceful degradation|failover|mode degrade|panne partielle|kill switch|maintenance',
    ops12: 'postmortem|post mortem|incident review|retour sur incident',
    ops13: 'traceability|tracabilite|requirement coverage',
    mobile3: 'old app|older app|old version|old clients|ancienne version|anciennes versions',
    mobile5: 'app store|play store|store release|store submission|sur le store|publication native'
  },
  web: {
    privacy7: 'xss|user content|user html|sanitize|sanitization|contenu non fiable|contenu utilisateur',
    http5: 'csp|hsts|security headers|en tetes de securite|content security policy',
    web1: 'ssr|ssg|isr|csr|rendering mode|mode de rendu|server side rendering|rendu serveur|rendu par route',
    web2: 'hydration|hydrate|hydrater|hydratation',
    web3: 'web vitals|lcp|inp|cls|layout shift|vitesse percue',
    web4: 'http cache|http caching|cache control|cache http|cdn',
    web5: 'seo|metadata|metadonnees|open graph|opengraph|sitemap|robots txt|link preview|apercu du lien|apercu de lien',
    web6: 'query params|query parameters|search params|url state|shareable url|etat dans l url|url partageable|url comme etat|url as state'
  },
  copy: {
    ui6: 'i18n|l10n|localization|internationalization|internationalisation|traduction|pluriels|pluralization|plurals'
  },
  screen: {
    mobile4: 'sqlite migration|local storage migration|local migration|migration locale|migration du stockage',
    mobile8: 'permissions ios|permissions android|ios permissions|android permissions|permission systeme|localisation gps|geolocation permission|camera|microphone|location permission|location permissions|device permissions|mobile permissions|permission camera|acces au capteur|capteur',
    mobile9: 'deep link|deep links|deeplink|deeplinks|linking|universal links|lien profond|liens profonds|universal link|app links',
    ui1: 'design system|systeme de design|systeme de conception',
    ui2: 'dark mode|light mode|mode sombre|mode clair|disabled state|texte agrandi|dynamic type|empty state|loading state|error state|etat vide|etat de chargement|etat d erreur|skeleton',
    ui4: 'form|forms|formulaire|formulaires|field validation',
    ui5: 'modal|modale|trap focus|restore focus|return focus|focus restoration|rendre le focus|ordre du focus|target size|taille des cibles|talkback|talk back|reduced motion|mouvement reduit|a11y|accessibility|accessibilite|screen reader|voiceover|voice over|focus order|ordre de focus|focus trap|modal focus|focus modal|modal dialog|focus de la modale|dialogue modal|keyboard|clavier|lecteur d ecran|aria|contraste|contrast',
    ui7: 'cold start|demarrage a froid|profiling|profilage|performance mobile|mobile performance|list performance|saisie lente|jank|dropped frames|subscriptions|cleanup effects|timer cleanup|typing|typeahead|type ahead|saisie|autocomplete|debounce|runtime performance|performance d execution|memory leak|memory leaks|fuite memoire|fuite de memoire|timer leak|cleanup timer|runtime perf|fluidite',
    front1: 'design token|design tokens|theme|palette|jetons de design',
    front2: 'design token|design tokens|theme|palette|hardcoded|hard coded|valeurs en dur|styles en dur|stylelint',
    front3: 'inspect the output|visual inspection|inspecter le rendu|regarde le rendu|verification visuelle|rendu reel',
    front4: 'screenshot|screenshots|visual regression|captures|capture d ecran|regression visuelle',
    front5: 'storybook|component catalog|catalogue de composants|catalogue de composants ui',
    front6: 'breakpoint|breakpoints|responsive|largeurs intermediaires|largeur intermediaire',
    front7: 'performance budget|bundle size|bundle budget|performance budgets|budget de performance|poids du bundle',
    front8: 'mockup|mockups|maquette|maquettes|figma',
    front9: 'reference screen|reference screens|ecran de reference|ecrans de reference',
    front10: 'visual review|design critique|critique visuelle|fresh eyes critique|regard independant',
    ux1: 'jakob|native conventions|conventions natives|familiar gestures',
    ux3: 'hick|hyman|too many choices|choice overload|trop de choix',
    ux5: 'nielsen|heuristics|heuristiques'
  },
  gesture: {
    mobile6: 'test sur appareil|test sur iphone|on device testing|device test|physical device|real device|appareil reel|appareil physique',
    ux2: 'fitts|touch target|touch targets|tap target|tap targets|cible tactile|cibles tactiles',
    ux4: 'latence du geste|gesture latency|feedback latency|doherty|instant feedback|immediate feedback|retour immediat|latence percue',
    motion1: 'inline confirmation|local feedback|confirmation locale|confirmation sur place',
    motion2: 'shared element|shared transition|transition partagee|element partage',
    motion3: 'icon morph|icon transition|transition entre icones|animation d icone',
    motion4: 'overscroll|over scroll|boundary feedback|limite atteinte',
    motion5: 'expandable detail|expansion origin|origine du panneau|detail depliable',
    motion6: 'draw attention|guide attention|guider le regard|orienter le regard',
    motion7: 'rapid taps|repeated input|repeated taps|appuis repetes|actions en serie'
  },
}
