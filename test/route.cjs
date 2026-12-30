const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { route } = require('../route.cjs')
// Pairs describe independent user risks, not labels read back from the router.
// Every ID must be suggested directly, including rules absent from all briefs.
const examples = {
  agent1: ['limiter le contexte', 'scope the context'],
  agent2: ['critères de réussite', 'acceptance criteria'],
  agent3: ['conserver les changements locaux', 'protect staged changes'],
  agent4: ['autorisation de publier', 'publishing approval'],
  agent5: ['reproduire la panne', 'reproduce a bug'],
  agent6: ['correctif minimal', 'keep a small patch'],
  agent7: ['plusieurs agents en parallèle', 'parallel agents'],
  agent8: ['tests ciblés pendant la correction', 'targeted checks'],
  agent9: ['résultats simulés', 'simulated services'],
  agent10: ['préférences du projet', 'team preferences'],
  agent11: ['tester un garde', 'test the guard'],
  agent12: ['commit testé', 'tested revision'],

  core1: ['séparer le domaine', 'domain model'],
  core2: ['scénario de régression', 'failing test first'],
  core3: ['simplifier une abstraction', 'unneeded abstraction'],
  core4: ['invariant partagé', 'shared invariant'],
  core5: ['champ facultatif', 'omitted field'],
  core6: ['répartir le montant', 'currency rounding'],
  core7: ['heure d’été', 'daylight saving'],
  core8: ['choisir le niveau de test', 'test strategy'],
  core9: ['base réelle', 'real database'],
  core10: ['échec intermittent', 'flaky CI'],

  data1: ['ajouter un curseur', 'cursor pagination'],
  data2: ['coût des requêtes', 'avoid N+1 queries'],
  data3: ['invalider le cache', 'stale cache'],
  data4: ['faire évoluer le schéma', 'expand and contract'],
  data5: ['index sans blocage', 'online migration'],
  data6: ['restaurer une sauvegarde', 'restore backup'],
  data7: ['jeu de données de test', 'seed database'],

  state1: ['transition interdite', 'state machine'],
  state2: ['transaction atomique', 'atomic update'],
  state3: ['course concurrente', 'race condition'],
  state4: ['verrou optimiste', 'compare and swap'],
  state5: ['éviter un double envoi', 'duplicate submission'],
  state6: ['expiration du bail', 'expired lease'],
  state7: ['changement de compte', 'account switch'],
  state8: ['mise à jour optimiste', 'optimistic UI'],

  network1: ['notification distante', 'push notification'],
  network2: ['événement asynchrone', 'transactional outbox'],
  network3: ['réponse perdue', 'lost reply'],
  network4: ['nouvelles tentatives', 'retry with jitter'],
  network5: ['coupe-circuit', 'circuit breaker'],
  network6: ['isoler les ressources', 'bulkhead pattern'],
  network7: ['file saturée', 'backpressure'],
  network8: ['annuler une saga', 'compensating action'],

  privacy1: ['vérifier les droits', 'resource authorization'],
  privacy2: ['moindre privilège', 'least privilege'],
  privacy3: ['défense en profondeur', 'defense in depth'],
  privacy4: ['fuite de secrets', 'secret management'],
  privacy5: ['rotation des jetons', 'refresh token reuse'],
  privacy6: ['limite par compte', 'rate limiting'],
  privacy7: ['contenu non fiable', 'user HTML'],
  privacy8: ['ajout de dépendance', 'dependency update'],
  privacy9: ['minimiser la collecte', 'minimize telemetry'],
  privacy10: ['suppression de compte', 'account erasure'],
  privacy11: ['retrait du consentement', 'cookie consent'],
  privacy12: ['journal d’audit', 'audit log'],
  privacy13: ['injection de consignes', 'prompt injection'],

  api1: ['latence API', 'API response time'],
  api2: ['erreur API exploitable', 'actionable errors'],
  api3: ['précondition HTTP', 'If-Match header'],
  api4: ['compatibilité du contrat', 'older client'],

  http1: ['route protégée', 'route guard'],
  http2: ['cookie de session', 'session cookie'],
  http3: ['données exposées au client', 'server-only data'],
  http4: ['origine interdite', 'cross origin'],
  http5: ['en-têtes de sécurité', 'security headers'],
  http6: ['URL fournie', 'user supplied URL'],
  http7: ['identifiant de requête', 'request ID'],
  http8: ['taille maximale du corps', 'multipart upload'],
  http9: ['client HTTP partagé', 'shared HTTP client'],

  ops1: ['relecture indépendante', 'independent review'],
  ops2: ['passage en préproduction', 'promote from staging'],
  ops3: ['environnement reproductible', 'reproducible builds'],
  ops4: ['image de production', 'build container image'],
  ops5: ['infrastructure versionnée', 'infrastructure as code'],
  ops6: ['environnement éphémère', 'preview deployment'],
  ops7: ['retour arrière', 'rehearse rollback'],
  ops8: ['après déploiement', 'smoke test'],
  ops9: ['traces distribuées', 'distributed tracing'],
  ops10: ['pic de trafic', 'load testing'],
  ops11: ['mode dégradé', 'graceful degradation'],
  ops12: ['retour sur incident', 'incident postmortem'],
  ops13: ['traçabilité des exigences', 'feature traceability'],

  web1: ['rendu serveur', 'server-side rendering'],
  web2: ['écart d’hydratation', 'hydration mismatch'],
  web3: ['vitesse perçue', 'layout shift'],
  web4: ['cache HTTP', 'cache control'],
  web5: ['aperçu du lien', 'link preview'],
  web6: ['état dans l’URL', 'query parameters'],

  mobile1: ['envoi hors ligne', 'offline queue'],
  mobile2: ['arrière-plan', 'app backgrounding'],
  mobile3: ['ancienne version installée', 'old app version'],
  mobile4: ['migration locale', 'local storage migration'],
  mobile5: ['publication sur le store', 'app store release'],
  mobile6: ['appareil réel', 'physical device'],
  mobile7: ['stockage sécurisé', 'secure storage'],
  mobile8: ['permission caméra', 'camera permission'],
  mobile9: ['liens profonds', 'deep links'],

  ui1: ['système de design', 'design system'],
  ui2: ['état vide', 'loading state'],
  ui3: ['confirmation prématurée', 'premature success'],
  ui4: ['erreur de formulaire', 'form validation'],
  ui5: ['navigation au clavier', 'keyboard focus'],
  ui6: ['pluriels français', 'localization'],
  ui7: ['saisie lente', 'slow typing'],

  front1: ['palette de couleurs', 'design tokens'],
  front2: ['valeurs en dur', 'hard-coded styles'],
  front3: ['inspecter le rendu', 'inspect the output'],
  front4: ['comparer les captures', 'screenshot comparison'],
  front5: ['catalogue de composants', 'component catalog'],
  front6: ['largeurs intermédiaires', 'check breakpoints'],
  front7: ['poids du bundle', 'bundle size'],
  front8: ['valider la maquette', 'approve a mockup'],
  front9: ['écran de référence', 'reference screen'],
  front10: ['critique visuelle', 'visual review'],

  ux1: ['conventions natives', 'familiar gestures'],
  ux2: ['cible tactile', 'touch targets'],
  ux3: ['trop de choix', 'too many choices'],
  ux4: ['retour immédiat', 'instant feedback'],
  ux5: ['heuristiques de Nielsen', 'usability heuristics'],

  motion1: ['confirmation locale', 'inline confirmation'],
  motion2: ['transition partagée', 'shared element'],
  motion3: ['transition entre icônes', 'icon morph'],
  motion4: ['limite atteinte', 'overscroll'],
  motion5: ['origine du panneau', 'expandable detail'],
  motion6: ['guider le regard', 'draw attention'],
  motion7: ['appuis répétés', 'rapid taps']
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(),'routing '))
try {
  for (const lang of ['fr','en']) {
    const dir = path.join(temp,lang)
    fs.cpSync(path.join(__dirname,'../starter',lang), dir, {recursive:true})
    const index = JSON.parse(fs.readFileSync(path.join(dir,'routes.json'),'utf8'))
    const project = '## Context\nExample\n## Checks\n| Path | Risk | Brief | Rules |\n|---|---|---|---|\n| src/ | auth | write | api |\n| src/forms/ | label | copy | ui |\n| custom/ | alerts | offline | network1, ux5 |\n## Commands\n| src/forms/API.tsx | . | auth | CI | found |\n'
    fs.writeFileSync(path.join(dir,'project.md'),project)
    const ask = (...args) => route(args,index,project)
    const cli = (...args) => {
      const r = spawnSync(process.execPath,[path.join(dir,'route.cjs'),...args],{encoding:'utf8', cwd:temp})
      assert.equal(r.status,0,r.stderr)
      return r.stdout
    }
    for (const name of Object.keys(index.tasks)) assert.match(ask(name),new RegExp('briefs/'+name+'\\.md'))
    for (const [id, [name]] of Object.entries(index.rules)) {
      assert.ok(ask('--find',id).includes(name),id)
      assert.ok(ask('--risk',name).includes('#'+id+' '),name)
      assert.ok(ask('--find',name).includes('#'+id+' '),id)
    }
    assert.match(cli('--path','src/forms/API.tsx'),/briefs\/copy\.md/)
    assert.match(ask('--path','src/toast.tsx'),/briefs\/write\.md/)
    assert.match(ask('--path','src2/toast.ts'),/briefs\/agent\.md/)
    assert.match(ask('--path','custom/send.js'),/network1/)
    assert.match(ask('--path','db/migrations/42.sql'),/briefs\/migration/)
    assert.doesNotMatch(ask('--path','auth/tokens.ts'),/front1|front2/)
    assert.match(ask('--path','ui/theme/tokens.ts'),/front1/)
    assert.match(ask('--path','apps/mobile/usePushNotifications.ts'),/network1/)
    assert.match(ask('--path','lib/webhooks/receipt.ts'),/network2/)
    assert.match(ask('--path','apps/api/auth/controller.ts'),/briefs\/auth/)
    assert.match(ask('--path','apps/api/items.controller.ts'),/harness-api/)
    assert.match(ask('--path','apps/api/pagination.ts'),/data1/)
    assert.match(ask('--path','apps/web/cookies.ts'),/http2/)
    assert.match(ask('--path','src/elsewhere.tsx'),/briefs\/write/)
    assert.match(ask('--path','mobile/screens/List.tsx'),/harness-ui/)
    assert.match(ask('bug','--path','src/app.ts'),/harness-debug/)
    assert.match(ask('review','--path','apps/api/auth.ts'),/harness-review/)
    assert.doesNotMatch(ask('review','--path','apps/api/auth.ts'),/briefs\/auth|harness-api/)
    assert.doesNotMatch(ask('copy','--path','src/api/errors.ts'),/harness-api|http1|state5/)
    assert.match(cli('--find','Nielsen'),/ux5/)
    assert.match(cli('--find','http'),/http9/)
    assert.throws(()=>ask('constructor'))
    assert.throws(()=>ask('misspelled'))
    assert.throws(()=>ask('--path'))
    assert.throws(()=>ask('--find',''))
    assert.throws(()=>ask('--path','../accounts.ts'))
    assert.deepEqual(Object.keys(examples).sort(),Object.keys(index.rules).sort())
    for (const [id,terms] of Object.entries(examples)) {
      for (const risk of terms) {
        const routeForRisk = ask('--risk',risk)
        assert.ok(routeForRisk.includes('#'+id+' '),risk+' → '+routeForRisk)
        assert.ok(routeForRisk.split('\n').length<=4)
      }
    }
    for (const [risk,id] of [
      ['rotation du jeton','privacy5'], ['modal focus','ui5'], ['export données personnelles','privacy10'],
      ['bundle budget','front7'], ['memory leak','ui7'], ['accessibilité','ui5'],
      ['cold start on a low-end device','ui7'], ['focus dans une modale','ui5'],
      ['authentication','privacy5'], ['store disclosures','privacy11'],
      ['démarrage à froid','ui7'], ['rejeu du jeton','privacy5'], ['GDPR export','privacy10'],
      ['API permissions','privacy1'], ['permissions iOS','mobile8'], ['oversized export','data1'],
      ['retry queue saturation','network7'], ['latence du geste','ux4'], ['app links','mobile9']
    ]) assert.ok(ask('--risk',risk).includes('#'+id+' '),risk)
    for (const [id,alias] of Object.entries(index.aliases || {})) {
      assert.ok(ask('--risk',alias).includes('#'+id+' '),alias)
      assert.ok(ask('--find',alias).includes('#'+id+' '),alias)
    }
    const localAuth = project.replace('alerts | offline | network1, ux5','OAuth | auth | privacy5')
    assert.match(route(['--path','custom/vendor.ts'],index,localAuth),/privacy5/)
    const recorded = project.replace('alerts | offline','mémoire · fuite de mémoire | offline')
    assert.match(route(['--path','custom/view.ts'],index,recorded),/ui7/)
    assert.doesNotMatch(route(['auth','--path','custom/view.ts'],index,recorded),/ui7/)
    assert.match(ask('--risk','token refresh'),/privacy5/)
    assert.match(ask('--find','modal focus'),/ui5/)
    assert.match(ask('--find','rotation du jeton'),/privacy5/)
    assert.match(ask('--risk','privacy5'),/privacy5/)
    assert.equal(ask('--risk','constructor'),ask('agent'))
    assert.match(ask('--path','src/api/performance.ts'),/api1/)
    assert.match(ask('--path','api/rateLimiter.ts'),/privacy6/)
    assert.match(ask('--path','mobile/permissions/camera.ts'),/^briefs\/screen\.md/)
    assert.match(ask('--path','web/analytics/consent.ts'),/privacy11/)
    assert.match(ask('--path','api/webhook.ts'),/network1/)
    assert.match(ask('--risk','optimistic lock'),/state4/)
    assert.doesNotMatch(ask('--risk','optimistic lock'),/state8/)
    assert.match(ask('--path','apps/api/webhook.ts','--risk','webhook'),/^briefs\/write\.md · harness-api/)
    assert.match(ask('--path','ios/Permissions.swift'),/mobile8/)
    assert.match(ask('--path','apps/mobile/src/permissions.ts'),/mobile8/)
    assert.doesNotMatch(ask('--path','apps/api/permissions.ts'),/mobile8/)
    assert.match(ask('--path','web/cookies.ts'),/http4/)
    assert.match(ask('--path','ui/theme.ts'),/front2/)
    const bounded = ask('write','--path','api/cookies/upload/cursor.ts','--risk','SSRF CSP CORS latency')
    assert.equal(bounded.split('\n').length,4)
    assert.match(bounded,/http6/)
    assert.doesNotMatch(bounded,/data1|http8/)
    assert.equal(bounded,ask('write','--risk','SSRF CSP CORS latency','--path','api/cookies/upload/cursor.ts'))
    assert.match(ask('--path','src/items.ts','--risk','credentials'),/^briefs\/write\.md · harness-api\n--find api/)
    assert.match(ask('--path','auth/refreshToken.ts'),/privacy5/)
    assert.match(ask('--path','mobile\\SecureStore.ts'),/mobile7/)
    assert.match(ask('--path','db/QueryCost.ts'),/data2/)
    assert.match(ask('--path','web/useFocusTrap.tsx'),/ui5/)
    assert.match(ask('--path','api/userSuppliedURL.ts'),/http6/)
    assert.match(ask('--path','ui/.storybook/preview.ts'),/front5/)
    assert.match(ask('--path','mobile/linking.ts'),/mobile9/)
    assert.match(ask('--path','web/métadonnées.ts'),/web5/)
    assert.match(ask('--path','worker/retryBackoff.ts'),/network4/)
    assert.match(ask('--path','config/terraform/main.tf'),/ops5/)
    assert.match(ask('--path','src/forms/form.tsx','--risk','quota'),/^briefs\/copy.md$/)
    assert.equal(ask('copy','--path','api/cache.ts','--risk','payment'),ask('copy'))
    assert.equal(ask('agent','--path','api/session.ts'),ask('agent'))
    assert.equal(ask('review','--path','web/login.ts'),ask('review'))
    assert.match(ask('review','--risk','focus trap'),/^briefs\/review.md · harness-review\nrules\/ui.md#ui5 /)
    assert.doesNotMatch(ask('--risk','HTTP cache'),/data3/)
    assert.doesNotMatch(ask('--path','web/geolocation.ts'),/ui6/)
    assert.doesNotMatch(ask('--path','mobile/screenshot.ts'),/screen\.md.*harness-api|network1/)
    assert.doesNotMatch(ask('--path','lib/customer.ts'),/motion|state|http|api\d/)
    const unique = ask('--path','custom/useNotifications.ts','--risk','push notifications')
    assert.equal(unique.match(/#network1 /g).length,1)
    for (const invalid of [
      ['--risk'], ['--risk','  '], ['--risk','--path'], ['--risk','x','--risk','y'],
      ['--path','a','--path','b'], ['--risk','x','garbage'], ['--show','../project'],
      ['--show','core'], ['--show','constructor'], ['--show','core1','--path','other']
    ]) assert.throws(()=>ask(...invalid))
    const card = cli('--show','privacy5')
    assert.ok(card.includes(index.rules.privacy5[0]))
    assert.ok(!card.includes(index.rules.privacy4[0]) && !card.includes(index.rules.privacy6[0]))
    // Routing by risk uses only the index. A missing rules directory cannot slow or break it.
    fs.renameSync(path.join(dir,'rules'),path.join(dir,'absent'))
    assert.match(cli('--risk','latence','--path','apps/api/latency.ts'),/api1/)
    for (const skill of ['harness-debug','harness-review','harness-api','harness-ui']) {
      const file = fs.readFileSync(path.join(dir,'skills',skill,'SKILL.md'),'utf8')
      assert.ok(file.startsWith('---\nname: '+skill+'\ndescription: '))
      assert.ok(file.includes('\n---\n') && file.length < 2200)
      assert.ok(Object.values(index.tasks).some(t=>t.skill===skill))
    }
  }
  console.log('OK · offline routing, all rule IDs, project paths, intent overrides, skill metadata')
} finally {
  fs.rmSync(temp,{recursive:true,force:true})
}
