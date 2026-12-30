// Each record has a permanent key followed by four FR/EN pairs.
{
  const families = {
    agent: ['Agents de code','Coding agents'], core: ['Fondations','Foundations'],
    data: ['Données','Data'], state: ['État et concurrence','State & concurrency'],
    network: ['Réseau et reprise','Network & recovery'], privacy: ['Sécurité et vie privée','Security & privacy'],
    api: ['Contrats API','API design'], http: ['HTTP','HTTP'], ops: ['Livraison et exploitation','Delivery & operations'],
    web: ['Web','Web'], mobile: ['Mobile','Mobile'], ui: ['Interface','Interface'],
    front: ['Qualité visuelle','Visual quality'], ux: ['Ergonomie','Usability'], motion: ['Mouvement','Motion']
  }
  const plans = {
    agent: {
      title: ['Cadrer une tâche', 'Plan an agent task'],
      ids: ['agent1', 'agent2', 'agent4', 'agent9'],
      goal: ['Propose un plan court, les chemins concernés et un critère de fin observable.', 'Propose a short plan, affected paths and an observable completion criterion.']
    },
    bug: {
      title: ['Corriger un défaut', 'Fix a bug'],
      ids: ['agent1', 'agent5', 'core2', 'agent6', 'agent8', 'agent9'],
      goal: ['Reproduis le défaut, corrige sa cause et vérifie le cas voisin le plus fragile.', 'Reproduce the defect, fix its cause and test the nearest fragile case.']
    },
    architecture: {
      title: ['Refactoriser le domaine', 'Refactor the domain'],
      ids: ['core1', 'core3', 'core8', 'agent6'],
      goal: ['Fige le comportement observable avant de déplacer la règle métier. Compare les résultats après le changement.', 'Capture observable behavior before moving the business rule. Compare the results afterward.']
    },
    migration: {
      title: ['Migrer des données', 'Migrate a database'],
      ids: ['data4', 'data5', 'data6', 'data7', 'ops7'],
      goal: ['Travaille sur une copie jetable et isolée. Vérifie la coexistence des versions et la restauration. Aucune migration sur un environnement partagé.', 'Use an isolated, disposable copy. Verify version coexistence and recovery. Do not migrate shared environments.']
    },
    concurrency: {
      title: ['Traiter des accès concurrents', 'Handle concurrent writes'],
      ids: ['core4', 'core9', 'state2', 'state3', 'state4', 'api3', 'state5', 'network3'],
      goal: ['Sur le moteur du projet en environnement de test, fais se chevaucher deux écritures dans un ordre connu. Relis le résultat après les deux réponses.', 'Use the project’s database engine in isolation. Force two writes to overlap in a known order. Inspect the stored result after both replies.']
    },
    auth: {
      title: ['Vérifier les droits', 'Check authorization'],
      ids: ['http1', 'privacy1', 'privacy2', 'privacy5', 'privacy12', 'state7'],
      goal: ['Utilise deux comptes de test. Un refus doit laisser les données métier intactes. Vérifie séparément les traces d’audit prévues.', 'Use two test accounts. A denial must leave business data unchanged. Check any required audit records separately.']
    },
    review: {
      title: ['Relire une modification', 'Review a patch'],
      ids: ['agent1', 'agent4', 'ops1', 'agent9'],
      goal: ['Classe les défauts reproductibles par impact, avec fichier et ligne. Signale les vérifications manquantes.', 'Rank reproducible findings by impact. Include file and line, then identify missing checks.']
    },
    web: {
      title: ['Modifier une page web', 'Change a web route'],
      ids: ['web1', 'web2', 'web4', 'web6', 'front4', 'front6'],
      goal: ['Vérifie la première réponse, le rendu interactif puis le retour via un lien direct.', 'Check the first response, the interactive page and a direct return via a shared link.']
    },
    copy: {
      title: ['Retoucher un libellé', 'Edit a label'],
      ids: ['ui6', 'front3', 'front6'],
      goal: ['Vérifie le libellé dans son contexte avec la traduction la plus longue. Garde la même action.', 'Check the label in context with the longest translation. Keep the action unchanged.']
    },
    screen: {
      title: ['Créer un écran', 'Design a screen'],
      ids: ['front8', 'ui1', 'ux1', 'ux3', 'ui2', 'ux5', 'front4', 'front10'],
      goal: ['Identifie ce qu’on doit voir en premier et l’action attendue. Une fois la direction validée, examine le résultat sur petit écran.', 'Name the focal point and intended action. Once the direction is agreed, inspect the result on a small screen.']
    },
    gesture: {
      title: ['Ajuster un geste', 'Tune a gesture'],
      ids: ['ux2', 'ux4', 'motion1', 'motion7', 'ui5', 'mobile6'],
      goal: ['Filme le geste, inverse-le puis répète-le. Contrôle ce qui bouge, ce qui reste en place et le résultat avec les animations réduites.', 'Record the gesture, reverse it, then repeat it. Check moving and fixed elements, then try reduced motion.']
    },
    write: {
      title: ['Modifier une API', 'Change an API'],
      ids: ['http1', 'core5', 'state2', 'state5', 'network3', 'api1', 'api2', 'api4'],
      goal: ['Vérifie le contrat et les droits. Pour une écriture rejouable, simule une réponse perdue et compte les effets en base après reprise.', 'Check the contract and access rights. For a retryable write, drop the reply and count stored effects after recovery.']
    },
    offline: {
      title: ['Reprendre hors ligne', 'Recover offline'],
      ids: ['ui3', 'mobile1', 'mobile2', 'state7', 'state8', 'network4', 'state5'],
      goal: ['Coupe la connexion juste après l’envoi. Relance l’app, reconnecte-la et vérifie le résultat sur le bon compte.', 'Go offline right after submitting. Restart the app, reconnect and verify the outcome on the right account.']
    },
    release: {
      title: ['Livrer une version', 'Ship a release'],
      ids: ['ops1', 'agent12', 'ops2', 'ops7', 'ops8', 'ops9', 'mobile3', 'mobile5'],
      goal: ['Identifie la version testée, le parcours critique, le signal de panne et le retour possible. Toute publication nécessite une autorisation.', 'Identify the tested build, critical path, failure signal and recovery. Publication requires authorization.']
    }
  }
  const records = globalThis.rules
  const byId = new Map(records.map(row => [row[0], row]))
  function brief(key, language, selected = plans[key].ids) {
    const plan = plans[key]
    const intro = [
      'Applique chaque contrôle uniquement dans le cas indiqué entre parenthèses. Respecte les permissions du dépôt. Isole les essais qui écrivent des données.',
      'Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.'
    ]
    const readOnly = [
      'Reste en lecture seule. Évalue les preuves disponibles pour les cas pertinents. Propose les tests manquants sans modifier les fichiers ni les données.',
      'Stay read-only. Assess existing evidence for the relevant cases. Propose missing tests without editing files or data.'
    ]
    const close = [
      'Indique ce que tu as vu ou testé, ce qui reste simulé et ce qui manque.',
      'Report what you observed or tested, what was simulated, and what remains unverified.'
    ]
    const mode = key === 'review' || key === 'agent' ? readOnly : intro
    return [plan.title[language], plan.goal[language], mode[language],
      ...selected.map(id => {
        const row = byId.get(id)
        return '• ' + row[1 + language] + ' (' + row[3 + language] + ') — ' + row[5 + language] + ' ' + row[7 + language]
      }), close[language]].join('\n\n')
  }
  // The reference and the task-specific check share an ID. Briefs use only
  // the short record. The site and installed rule use this same full card.
  function card(row, language) {
    const id = row[0]
    const t = (fr,en) => language ? en : fr
    const source = globalThis.reference[id]?.[language]
    const sample = globalThis.ruleCases[id]
    const compact = [row[1+language],row[3+language],row[5+language],row[7+language]]
    const [title,trigger,action,proof,risk,example,tools] = source || compact
    const sections = [
      [t('Garantie','Guarantee'),action],
      [t('Preuve','Proof'),proof]
    ]
    if (risk) sections.push([t('Risque','What can go wrong'),risk])
    const applied = sample[language].replace(/<b>.*?<\/b>/g,'`$&`')
    sections.push([t('Exemple','Example'),example || applied])
    if (tools || !source) sections.push([t('Outils','Tools'),tools || sample[2]])
    // Keep the narrower worked case available without changing the rule's scope.
    const focus = source ? [
      [compact[0]+' · '+compact[1],compact[2]+' '+compact[3]],
      [t('Cas pratique','Test case'),applied],
      [t('Outils du cas pratique','Test tools'),sample[2]]
    ] : []
    return {title,trigger,sections,focus}
  }
  function markdown({title,trigger,sections,focus}) {
    const block = ([name,text]) => '**'+name+'** · '+text
    return ['## '+title,'*'+trigger+'*',...sections.map(block),...focus.map(block)].join('\n\n')
  }
  globalThis.book = { families, records, plans, brief, cases: globalThis.ruleCases, card, markdown }
}
