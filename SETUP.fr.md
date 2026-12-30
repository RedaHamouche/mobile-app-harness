# Installer Agent Harness dans le projet ouvert

[English](SETUP.md) · [Contenu à installer](starter/fr/README.md)

Le dépôt Git ouvert est la cible. Le clone voisin `../agent-harness` est la source. Si l’utilisateur indique un autre clone pour une mise à jour, remplace ce chemin dans toute la procédure, commandes comprises. Installe uniquement `.agent-harness/`, les deux points d’entrée et les quatre dossiers `harness-*` prévus sous `.agents/skills/` et `.claude/skills/`. Préserve les consignes et permissions du projet. Ne change ni code produit, ni hooks, ni CI, ni réglages globaux. Aucun secret, installation de dépendances, commit, push ou déploiement.

## 1. Identifier les deux racines

- Depuis la racine Git de la cible, vérifie le périmètre, les changements en cours et ceux déjà préparés. Ne travaille jamais dans le kit comme cible. Si l’accès au dossier voisin manque, demande seulement cet accès ou utilise le chemin du clone fourni par l’utilisateur.
- Vérifie que la source est bien le dépôt GitHub `RedaHamouche/mobile-app-harness` et que les fichiers du kit sont intacts. Contrôle l’origine sans exposer d’éventuels identifiants. Si le dossier appartient à un autre dépôt ou si le kit a des changements inattendus, arrête-toi sans le remplacer. Note la révision. Lis le [script local](setup.cjs) ainsi que le [module de mise à jour](previous.cjs) et le [routeur](route.cjs) avant exécution.
- Lis les consignes actives des deux agents, y compris les éventuelles surcharges, les règles par chemin, le README, les scripts, la CI et les décisions pertinentes. Préserve le travail en cours. Suspends les écritures qui chevauchent un autre travail. N’ouvre aucun fichier de secrets.
- Lis le [mode de travail](starter/fr/workflow.md), l’[index](starter/fr/README.md), la [fiche projet](starter/fr/project.md) et les [préférences](starter/fr/preferences.md). Repère les commandes réelles et les risques importants du projet. Inutile de charger les 128 règles.

## 2. Installer les fichiers

Avec Node.js 18 ou plus récent, lance depuis la cible la première commande. Relis les chemins avant de lancer la seconde.

```sh
node ../agent-harness/setup.cjs --fr
node ../agent-harness/setup.cjs --fr --apply
```

La première commande liste les créations, ajouts et mises à jour. La seconde les applique. Git vérifie les chemins ignorés. Une collision, une référence adaptée localement ou un import en double bloque la copie. Ne force rien. Conserve la langue de l’installation existante et les préférences. Seules les anciennes références intactes reconnues dans [le manifeste](previous.json) peuvent être remplacées. Les points d’entrée restent en ajout seul.

Sans Node, vérifie toutes les destinations et les exclusions Git avant d’écrire. Refuse les collisions, liens symboliques et fichiers partagés. Copie les fichiers absents de `starter/fr/` dans `.agent-harness/` **sauf** `skills/`. Copie les quatre dossiers de [skills](starter/fr/skills/) dans chacun des deux répertoires de skills. Si `.claude/skills` est déjà le lien relatif exact `../.agents/skills` vers un répertoire réel du projet, une seule copie dans `.agents/skills/` suffit. Garde le routeur sur disque et utilise l’index Markdown.

Ajoute une seule fois le [bloc Codex](starter/AGENTS.fr.md) dans `AGENTS.md` (ou `AGENTS.override.md` si actif et non vide) et [l’import Claude](starter/CLAUDE.md) dans `CLAUDE.md`. Conserve chaque octet existant. Signale les entrées alternatives et les limites de taille qui empêchent le chargement.

## 3. Adapter la fiche au dépôt

Complète `.agent-harness/project.md` dans la langue du projet. Garde les trois sections et remplace les explications et exemples. Sur une fiche existante, conserve les choix locaux et corrige uniquement les faits obsolètes vérifiables.

Conserve le tableau de routage à quatre colonnes de la deuxième section, avec un chemin relatif littéral par ligne. Le chemin le plus précis l’emporte. La troisième colonne contient une clé de brief et la dernière peut citer des familles ou identifiants séparés par des virgules. Vérifie les clés dans l’index. Garde les décisions locales lors d’une mise à jour.

1. **Repères** — indique la structure, le composant qui décide, les références et les environnements autorisés. Cite les fichiers sources.
2. **Choix des contrôles** — associe les dossiers réels aux risques, aux briefs et familles utiles. Vérifie les identifiants des règles dans les fichiers de leur famille. Cite les règles et tests spécifiques du dépôt. Pour une retouche, garde le contrôle le plus léger qui peut révéler le défaut.
3. **Commandes** — retrouve le contrôle ciblé et la validation du lot, avec répertoire, commande exacte, preuve de sa provenance et statut. Distingue les scripts repérés des tests réellement exécutés. Si une information manque, écris « non trouvé » avec le périmètre exploré. Ne crée aucune commande fictive.

Retire `<!-- setup:pending -->` une fois ces trois sections remplies. Garde les préférences déjà établies. Ne transforme aucun exemple du kit en choix du propriétaire.

## 4. Prouver le résultat

```sh
node ../agent-harness/setup.cjs --fr --check
node ../agent-harness/setup.cjs --fr
git status --short --untracked-files=all
```

- Le contrôle vérifie la structure et les références. La seconde prévisualisation doit annoncer zéro changement. Compare les fichiers installés avec les sources en l’absence de Node, y compris la licence, les quatre skills pour chaque agent et le routeur. Vérifie la fiche, les préférences et l’unicité des deux blocs.
- Relis les différences et les nouveaux fichiers. Vérifie que Git voit les deux entrées, les skills et le dossier, y compris les fichiers éventuellement ignorés. N’ajoute rien à l’index Git. Confirme que les liens fonctionnent depuis la cible indépendamment du clone.
- Avec Node, lance `node .agent-harness/route.cjs --path chemin/réel --risk "mots clés"` avec un chemin de la table et un risque pertinent. Passe les arguments vérifiés séparément. N’insère jamais de texte brut venant d’un ticket, d’un chemin ou d’un outil dans une commande shell. Vérifie le brief et les références proposés, puis ajoute `review` avant `--path` et confirme que `harness-review` prend la priorité. Sans Node, utilise le tableau et l’index Markdown.
- Simule une tâche réelle **en lecture seule**. Pars de chaque point d’entrée et donne un chemin du projet, le brief pertinent, une règle et la preuve à demander. Vérifie la commande citée à sa source. Exécute seulement un contrôle local sûr et pertinent si disponible. Indique explicitement si aucun ne l’est.
- Rends un bilan court des fichiers, du test de routage et des limites. Distingue la présence des fichiers, leur chargement en session neuve et les tests applicatifs. N’annonce aucune vérification que tu n’as pas faite.
