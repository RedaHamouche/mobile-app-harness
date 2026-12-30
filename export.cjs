// Materialize the offline Markdown edition. Only maintainers need to run this.
require('./load.js')
require('./data/reference.js')
const path = require('node:path')
const fs = require('node:fs')
const { families, records, plans, brief, card, markdown } = globalThis.book
const family = id => id.replace(/\d+$/, '')

// Resolve the vocabulary once at export time, never during a user's task.
function routingIndex() {
  const terms = Object.create(null), tasksById = {}
  let width = 1
  for (const [task,group] of Object.entries(require('./data/risks.cjs'))) {
    if (!Object.hasOwn(plans,task)) throw Error('Unknown brief '+task)
    for (const [id,cues] of Object.entries(group)) {
      if (tasksById[id]) throw Error('Duplicate routing rule '+id)
      tasksById[id] = task
      for (const phrase of cues.split('|')) {
        if (!/^[a-z0-9]+( [a-z0-9]+)*$/.test(phrase)) throw Error('Invalid cue '+phrase)
        terms[phrase] = terms[phrase] ? terms[phrase]+' '+id : id
        width = Math.max(width,phrase.split(' ').length)
      }
    }
  }
  if (records.length !== Object.keys(tasksById).length || records.some(([id])=>!tasksById[id])) {
    throw Error('Missing routing vocabulary')
  }
  return {terms,tasksById,width}
}

function edition(lang) {
  const t = (fr,en) => lang === 'fr' ? fr : en
  const i = t(0,1)
  const skills = {bug:'harness-debug',review:'harness-review',screen:'harness-ui',
    gesture:'harness-ui',web:'harness-ui',write:'harness-api',auth:'harness-api',concurrency:'harness-api'}
  const index = {lang, tasks:{}, rules:{}, aliases:{}, ...routingIndex()}
  const files = {}
  const tasks = ['# Agent Harness', '',
    t('Lis le [mode de travail](workflow.md) et la [fiche du projet](project.md). Choisis le brief qui correspond au risque. Ajoute une règle si une défaillance plausible reste sans contrôle.',
      'Read the [workflow](workflow.md) and [project notes](project.md). Pick the brief that matches the risk. Add a rule when a plausible failure could still escape the checks.'),
    '', '## '+t('Tâches','Tasks'), '']
  for (const [key,plan] of Object.entries(plans)) {
    index.tasks[key] = {ids:plan.ids, skill:skills[key]}
    const name = 'briefs/'+key+'.md'
    tasks.push('- ['+plan.title[i]+']('+name+') · `'+key+'`')
    const links = plan.ids.map(id => '['+id+'](../rules/'+family(id)+'.md#'+id+')')
    files[name] = '# '+brief(key,i).replace(/^• /gm,'- ')+'\n\n'+t('Exemples et outils','Examples and tools')+' · '+links.join(' · ')+'\n'
  }
  tasks.push('', '## '+t('Familles de règles','Rule families'), '')
  for (const [key,title] of Object.entries(families)) {
    const name = 'rules/'+key+'.md'
    const rules = records.filter(row => family(row[0]) === key)
    tasks.push('- ['+title[i]+']('+name+') · `'+key+'` · '+rules.length)
    const entries = rules.map(row => {
      const id = row[0]
      const detail = card(row,i)
      index.rules[id] = [detail.title,detail.trigger]
      // Short titles in existing briefs remain searchable after a full-title change.
      if (row[1+i] !== detail.title) index.aliases[id] = row[1+i]
      return '<a id="'+id+'"></a>\n\n'+markdown(detail)
    })
    files[name] = '# '+title[i]+'\n\n'+entries.join('\n\n')+'\n'
  }
  files['README.md'] = tasks.join('\n')+'\n'
  files['route.cjs'] = fs.readFileSync(path.join(__dirname,'route.cjs'),'utf8').replace(/\r\n/g,'\n')
  files['routes.json'] = JSON.stringify(index,null,2)+'\n'
  files['LICENSE'] = fs.readFileSync(path.join(__dirname,'LICENSE'),'utf8').replace(/\r\n/g,'\n')
  return files
}

module.exports = edition
if (require.main === module) {
  for (const lang of ['fr','en']) {
    for (const [name, text] of Object.entries(edition(lang))) {
      const file = path.join(__dirname,'starter',lang,name)
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.writeFileSync(file,text)
    }
  }
}
