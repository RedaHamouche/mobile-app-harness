# Agent Harness

[**Copier le prompt d’installation**](https://redahamouche.github.io/mobile-app-harness/?lang=fr#start) · [Guide interactif](https://redahamouche.github.io/mobile-app-harness/?lang=fr) · [Préparer un brief](https://redahamouche.github.io/mobile-app-harness/?lang=fr#brief) · [English](README.md)

Quatre skills pour Claude Code et Codex. Ton agent choisit les contrôles selon ta demande et les fichiers concernés, puis indique ce qu’il a réellement vérifié.

## Installer dans ton projet

Ouvre **ton projet Git** dans Claude Code ou Codex. Colle le bloc entier dans la conversation. L’agent clone le kit à côté du projet si nécessaire. Il n’y a aucun champ à remplir.

```text
Installe les 4 skills et les règles d’Agent Harness pour Claude Code et Codex dans ce projet Git uniquement.
Si le dossier ../agent-harness est absent, lance cette commande depuis la racine.
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness
Avant de lire le kit, vérifie que le clone vient de ce dépôt et que son contenu est intact. En cas de conflit, arrête-toi sans écraser de fichier.
Suis ../agent-harness/SETUP.fr.md. Préserve mes consignes et mes modifications. Adapte les contrôles au projet et vérifie le routage sur un vrai fichier. Indique ce qui reste à tester. Aucun commit ni push.
```

Tu peux aussi cloner toi-même depuis la racine de ton projet, puis coller le même prompt.

```sh
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness
```

L’agent suit la [procédure](SETUP.fr.md). Git et Node.js 18+ suffisent, sans paquet à installer. Sans Node, les skills et les briefs restent utilisables avec l’index Markdown.

[Suivre @reda_spliz sur X](https://x.com/reda_spliz) pour les prochaines règles et les bugs qui les ont inspirées.

### Ce qui reste dans ton dépôt

```text
AGENTS.md                  Entrée de Codex
CLAUDE.md                  Entrée de Claude Code
.agents/skills/            4 skills pour Codex
.claude/skills/            Les mêmes pour Claude Code
.agent-harness/
  workflow.md              Consignes communes
  project.md               Chemins, décisions et commandes de ton projet
  preferences.md           Retours durables avec leur périmètre
  README.md                Index par tâche et par risque
  briefs/                  14 tâches avec 3 à 8 contrôles chacune
  rules/                   128 principes répartis en 15 familles
  route.cjs + routes.json  Sélection locale par tâche, chemin ou risque
  LICENSE                  Licence MIT
```

Le kit complète tes consignes, respecte `AGENTS.override.md` et fonctionne hors ligne après installation. Il laisse tes hooks et ta CI intacts. Tes outils exécutent les tests. Les **128 fiches** décrivent des contrôles à choisir selon le risque.

### Utiliser les skills

Dans ton projet, ouvre une nouvelle session. L’agent peut choisir un skill selon la demande. Pour le viser directement, utilise son nom avec `$` dans Codex ou `/` dans Claude Code.

| Demande | Skill |
|---|---|
| Reproduire un bug et vérifier le correctif | [harness-debug](starter/fr/skills/harness-debug/SKILL.md) |
| Relire un changement sans écrire | [harness-review](starter/fr/skills/harness-review/SKILL.md) |
| Examiner un écran, une page ou un geste | [harness-ui](starter/fr/skills/harness-ui/SKILL.md) |
| Vérifier un contrat, des droits ou des écritures concurrentes | [harness-api](starter/fr/skills/harness-api/SKILL.md) |

Pour vérifier la sélection, essaie cette demande sur un changement en cours.

> Relis mon diff sans rien modifier. Indique le skill et le brief lus, le risque principal, la ligne concernée et le plus petit test qui pourrait révéler le défaut.

Si la sélection automatique manque, essaie `$harness-review` ou `/harness-review`. Pour un simple libellé, le [brief de rédaction](starter/fr/briefs/copy.md) suffit.

### Choisir les contrôles utiles

Depuis la racine de ton projet, indique le chemin et résume le risque en quelques mots. En un passage hors ligne, le routeur propose un brief et jusqu’à trois règles, en plus des références configurées pour ce chemin. Une tâche explicite prime sur la fiche projet et les indices du nom de fichier.

```sh
node .agent-harness/route.cjs auth --path src/auth/session.ts --risk "rotation des jetons"
```

La fiche [`privacy5`](starter/fr/rules/privacy.md#privacy5) précise quoi vérifier si le même jeton sert deux fois. Utilise `--show` pour ouvrir une seule fiche ou `--find` pour chercher un sujet dans l’[index](starter/fr/README.md).

```sh
node .agent-harness/route.cjs --show privacy5
node .agent-harness/route.cjs --find Nielsen
```

Le routage consulte l’index local et la fiche projet, sans ouvrir ton code ni charger les 128 règles. Le [mode de travail](starter/fr/workflow.md) explique quand le lancer.

[![Agent Harness avec les consignes de l’agent et les preuves attendues](assets/preview-fr.png)](https://redahamouche.github.io/mobile-app-harness/?lang=fr#principles)

## Essayer sur un cas concret

**« Software is solved. »** Deux voyageurs réservent la dernière place au même instant. La réponse gagnante se perd. Le client réessaie. Quel test prouve qu’il reste une seule réservation ?

**Pour une analyse en lecture seule**, colle uniquement cette demande.

> Examine le parcours de réservation sans modifier les fichiers ni les données. Où le système décide-t-il qui gagne ? Propose un test. Précise l’ordre des transactions et ce qu’il faudrait relire en base.

**Pour exécuter le test**, ouvre séparément le [brief de concurrence](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=concurrency#brief). Conserve les contrôles pertinents. Précise le ticket, les fichiers et la base de test isolée autorisée. Compare le résultat au [guide des preuves](https://redahamouche.github.io/mobile-app-harness/?lang=fr#proof).

## Choisir selon le risque

| Changement | Point de départ | Preuve demandée |
|---|---|---|
| Première tâche dans un dépôt | [Cadrage](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=agent#brief) | Consignes applicables, responsabilités et périmètre |
| Sortie d’une règle du contrôleur | [Architecture](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=architecture#brief) | Même comportement avec et sans infrastructure |
| Réponse perdue | [API](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=write#brief) | Un seul effet après une nouvelle tentative |
| Modification du schéma | [Migration](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=migration#brief) | Ancien client compatible et restauration répétée |
| Modification des droits | [Autorisations](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=auth#brief) | Les données métier restent intactes après un refus |
| Relecture indépendante | [Revue](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=review#brief) | Défauts reproductibles classés par impact |
| Livraison | [Version](https://redahamouche.github.io/mobile-app-harness/?lang=fr&task=release#brief) | Révision testée, paquet et plan de reprise |

La [bibliothèque](https://redahamouche.github.io/mobile-app-harness/?lang=fr#principles) reprend les 100 principes d’origine répartis en 11 familles. Chaque fiche précise le déclencheur, la garantie, la preuve, le risque évité, un exemple et les outils lorsqu’ils sont indiqués. Les 28 règles complémentaires couvrent les agents (12), les API (4), l’ergonomie (5) et le mouvement (7).

## Utilisation hors ligne

[Télécharge le ZIP](https://github.com/RedaHamouche/mobile-app-harness/archive/refs/heads/main.zip), extrais-le et ouvre `index.html` dans ton navigateur. Aucun serveur, compte ou paquet à installer. Les commandes facultatives utilisent Node.js 18+ et l’exercice de base de données utilise Python 3.10+.

```sh
node brief.js concurrency --fr
node brief.js review --fr
node check.js
python3 example/replay.py
```

Tâches disponibles en ligne de commande — `agent`, `bug`, `architecture`, `migration`, `concurrency`, `auth`, `review`, `web`, `write`, `offline`, `release`, `screen`, `gesture`, `copy`.

Les [cinq tests SQLite](example/replay.py) couvrent des appels successifs sur un objet partagé. Teste séparément HTTP, les écritures concurrentes et le moteur de base de données cible.

## Mettre à jour

L’unique commit du dépôt public peut changer à chaque édition. Conserve ton ancien clone. Depuis la racine de ton projet, clone la nouvelle édition dans un dossier voisin encore inutilisé.

```sh
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness-update
```

Réutilise le prompt d’installation dans la langue du kit installé. Remplace chaque occurrence de `../agent-harness` dans le prompt par `../agent-harness-update`. L’installateur affiche les changements prévus et ne met à jour que les références reconnues et intactes. Un conflit bloque la copie. Ta fiche projet et tes préférences sont conservées.

## Adapter le guide

[book.js](book.js) associe les contrôles courts aux [fiches complètes](data/reference.js) par identifiant stable. [export.cjs](export.cjs) prépare l’index à partir des [termes de routage](data/risks.cjs). La page et le terminal partagent les [règles et exemples bilingues](data/). [chapters.js](chapters.js) contient les chapitres courts. Après une modification des données ou de [route.cjs](route.cjs), régénère les deux éditions avec `node export.cjs`. Lance `node check.js` et vérifie les deux langues.

[Guide complet](guide.fr.md) · [Sources et comparaison](sources.md) · [MIT](LICENSE) · [Licence de la police Onest](assets/fonts/onest-OFL.txt)
