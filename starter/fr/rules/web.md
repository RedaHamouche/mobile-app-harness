# Web

<a id="web1"></a>

## Mode de rendu choisi par page

*Toute nouvelle page ou route*

**Garantie** · Le rendu se décide page par page selon quatre critères : besoin de référencement, part de contenu personnalisé, vitesse perçue visée, coût serveur. Statique quand le contenu est le même pour tous. Rendu serveur quand il doit être indexé et frais. Rendu dans le navigateur pour un écran privé derrière une connexion. Le choix et sa raison sont écrits.

**Preuve** · Pour chaque type de page, le mode retenu et sa raison sont notés. Une page à référencer est lisible JavaScript coupé.

**Risque** · Tout est rendu côté serveur par principe : le tableau de bord privé coûte du calcul serveur à chaque clic sans rien y gagner. Ou tout est rendu dans le navigateur : la page d'accueil est mal lue par les moteurs et lente au premier affichage.

**Exemple** · Blog et pages marketing : statiques, régénérées à la publication. Fiche produit : rendu serveur avec cache. Tableau de bord après connexion : rendu dans le navigateur, avec un squelette affiché tout de suite.

**Outils** · Next.js, qui mélange statique, régénération, rendu serveur et composants client. Astro pour un site de contenu. Vite pour une app purement cliente. Le rendu en flux (streaming) pour afficher tôt la partie déjà prête.

**Choisir le rendu par route · Nouvelle route web** · Choisis le rendu selon le public et la fraîcheur requise. Prégénère le contenu public stable et rends les vues personnelles à la demande. Lis le contenu prégénéré sans JavaScript. Compare deux sessions de test pour vérifier l’isolation des vues personnelles.

**Cas pratique** · Charge la documentation sans JavaScript puis publie un incident de test. Une nouvelle visite de la page d’état doit montrer l’incident sans reconstruire la documentation.

**Outils du cas pratique** · curl · Playwright

<a id="web2"></a>

## Hydratation sans écart

*Page pré-rendue, serveur ou statique*

**Garantie** · Quand une page est pré-rendue, le premier rendu dans le navigateur est identique au HTML reçu : il ne dépend ni de l'heure, ni de la langue du navigateur, ni du stockage local. Du JavaScript seulement là où il y a interaction.

**Preuve** · Aucun avertissement d'hydratation. Aucun saut visible au chargement.

**Risque** · La page s'affiche, saute, puis se réaffiche autrement : le navigateur a recalculé un contenu différent de celui du serveur.

**Exemple** · La date relative « il y a 3 min » est calculée après le montage, pas pendant le rendu serveur.

**Outils** · Les avertissements d'hydratation de React en développement. `useEffect` ou `useSyncExternalStore` pour tout ce qui dépend du navigateur.

**Hydrater sans décalage · Hydratation du HTML** · Partage les données du premier rendu entre serveur et navigateur. Diffère les adaptations locales jusqu’après l’hydratation. Simule des réglages locaux différents. Vérifie que le navigateur conserve les nœuds sans avertissement puis adapte le contenu.

**Cas pratique** · Rends la navigation ouverte sur le serveur et simule un écran étroit. Au démarrage, le navigateur conserve le bouton du menu sans recréer le nœud ni perdre le focus.

**Outils du cas pratique** · Playwright · React DevTools

<a id="web3"></a>

## Vitesse perçue (Core Web Vitals)

*Page publique, image, police, script tiers*

**Garantie** · Dimensions réservées pour les images et les encarts, image principale chargée en priorité, police de repli aux mêmes dimensions que la police finale, poids de JavaScript plafonné.

**Preuve** · En laboratoire, sur un téléphone de milieu de gamme et un réseau lent : affichage du contenu principal (LCP) et stabilité de la page (CLS). Sur le terrain, auprès des vrais visiteurs : réactivité au toucher (INP).

**Risque** · L'utilisateur va toucher un bouton, une image finit de charger, tout descend, et il touche une publicité.

**Exemple** · `width` et `height` sur chaque image, police de repli ajustée avec `size-adjust` (`next/font` le fait seul), script d'analyse chargé après le contenu.

**Outils** · Lighthouse et PageSpeed Insights pour mesurer, la bibliothèque `web-vitals` pour le terrain. `next/image` et `next/font`.

**Suivre les Core Web Vitals · Lenteur ou instabilité** · Réserve l’espace des médias. Mesure LCP, INP et CLS par type de page et d’appareil. Retarde le média principal et vérifie la stabilité des commandes. Rapporte séparément le 75e percentile de chaque métrique de terrain disponible.

**Cas pratique** · Retarde la police du titre et filme le chargement. Si le bouton d’inscription saute d’une ligne, le rapport de décalage doit identifier le bloc touché.

**Outils du cas pratique** · Chrome DevTools · web-vitals

<a id="web4"></a>

## Cache HTTP

*Toute réponse qui peut être mise en cache*

**Garantie** · Chaque réponse dit si elle est publique ou privée, pour combien de temps, et comment elle est invalidée. Jamais de réponse personnalisée dans un cache partagé. Les fichiers au nom haché sont immuables.

**Preuve** · Deux comptes sur la même URL, en-têtes inspectés, ancien onglet resté ouvert après un déploiement.

**Risque** · Le réseau de diffusion garde la page « Mon compte » du premier visiteur et la sert à tous les suivants.

**Exemple** · `Cache-Control: private, no-store` sur les pages de compte. `public, max-age=31536000, immutable` sur `app.3f9a.js`.

**Outils** · En-têtes `Cache-Control` et `ETag`. Le réseau de diffusion de Cloudflare ou de Vercel.

**Adapter le cache HTTP au contenu · Cache HTTP** · Applique no-store aux réponses confidentielles. Réserve le cache long aux ressources dont le nom contient une empreinte. Teste deux sessions via le même cache. Vérifie l’isolation des réponses privées et la réutilisation des ressources inchangées.

**Cas pratique** · Publie une nouvelle icône avec un nom de fichier différent. Au rechargement, le navigateur récupère la nouvelle icône et réutilise la police inchangée.

**Outils du cas pratique** · Chrome DevTools · curl

<a id="web5"></a>

## SEO et métadonnées

*Route publique*

**Garantie** · Titre, description, adresse canonique, versions par langue, plan du site, aperçu de partage, et de vrais codes HTTP : une page introuvable répond 404.

**Preuve** · HTML brut relu sans exécuter le JavaScript.

**Risque** · La page d'erreur répond 200. Le moteur de recherche indexe des centaines de pages « introuvable ».

**Exemple** · Chaque article a son titre, sa description, son image de partage et ses liens vers les autres langues.

**Outils** · API Metadata de Next.js, `sitemap.xml`, balises Open Graph, Google Search Console pour vérifier.

**SEO et aperçus de liens · Indexation ou partage** · Ajoute le titre, l’URL canonique et l’image de partage au HTML public. Protège les pages privées et marque-les noindex. Lis les métadonnées dans le HTML brut. Ouvre le lien privé sans session et vérifie qu’aucun contenu protégé ne paraît.

**Cas pratique** · Partage une documentation publique avec un paramètre de campagne. Dans le HTML initial, le lien canonique exclut ce paramètre et l’image d’aperçu est accessible sans compte.

**Outils du cas pratique** · curl · Playwright

<a id="web6"></a>

## URL comme état

*Filtre, onglet, pagination*

**Garantie** · L'adresse suffit à retrouver la vue au rechargement, au retour arrière et au partage. Focus et défilement sont gérés au changement de page.

**Preuve** · Ces trois gestes rejoués.

**Risque** · L'utilisateur filtre une liste, ouvre un élément, revient en arrière, et tous ses filtres ont disparu.

**Exemple** · `/orders?status=paid&page=2` plutôt qu'un état gardé seulement en mémoire.

**Outils** · `useSearchParams`, ou la bibliothèque `nuqs` pour typer les paramètres d'URL.

**Mettre l’état partageable dans l’URL · État de navigation partageable** · Encode les choix partageables dans l’URL. Ajoute une entrée d’historique à chaque validation explicite. Ouvre le lien dans un nouvel onglet, modifie un choix puis reviens en arrière. Vérifie la restauration de la sélection initiale.

**Cas pratique** · Ouvre les tickets fermés à la page 3 dans un nouvel onglet. Après avoir changé de statut, le bouton Retour doit rétablir les tickets fermés et la page 3.

**Outils du cas pratique** · Playwright
