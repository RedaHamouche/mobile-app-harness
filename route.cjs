// Route using the local index and project notes. Never open a user-supplied path.
const fs = require('node:fs')
const path = require('node:path')
const family = id => id.replace(/\d+$/, '')
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const clean = file => file.replace(/\\/g,'/').replace(/^\.\//,'').replace(/\/+$/,'')
const usage = 'node .agent-harness/route.cjs [task] [--path src/file] [--risk "terms"]  |  --find <id / family / words>  |  --show <id>'

// Parse only the routing table in section two. Legacy prose notes can still be read by the agent.
function projectRoutes(project,{tasks,rules}) {
  const section = project.split(/^## /m)[2] || ''
  const rows = []
  let families
  let table = false
  for (const line of section.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) { table=false; continue }
    const cells = line.trim().replace(/^\||\|$/g,'').split('|').map(s=>s.trim().replace(/^`|`$/g,''))
    const [prefix,risk,task,refs] = cells
    if (!table) { table=/^(brief|task)$/i.test(task); continue }
    if (/^:?-+:?$/.test(task)) continue
    if (cells.length!==4 || !clean(prefix) || !validPath(prefix)) throw Error('project.md · expected four columns and a relative path')
    if (!Object.hasOwn(tasks,task)) throw Error('project.md · unknown brief')
    const ids = refs.replace(/`/g,'').split(/[,\s]+/).filter(id=>id && !/^[-–—]$/.test(id))
    if (ids.some(id=>!Object.hasOwn(rules,id))) families ||= new Set(Object.keys(rules).map(family))
    if (ids.some(id=>!Object.hasOwn(rules,id) && !families.has(id))) throw Error('project.md · unknown rule or family')
    rows.push({prefix:clean(prefix),risk,task,ids})
  }
  return rows.sort((a,b)=>b.prefix.length-a.prefix.length)
}

function validPath(value) {
  return !/^(\/|[a-z]:)|(^|\/)\.\.(\/|$)|[\r\n*?]/i.test(value.replace(/\\/g,'/'))
}

const defaults = [
  [/\b(migrations?|migrer)\b/, 'migration'],
  [/\b(i18n|locales?|translations?|copy)\b/, 'copy'],
  [/\b(auth|authorization|permissions?|sessions?|login)\b/, 'auth'],
  [/\b(gesture|gestures|slider|drag)\b/, 'gesture'],
  [/\b(offline|outbox|sync)\b/, 'offline'],
  [/\b(api|controllers?|endpoints?|webhooks?)\b/, 'write'],
  [/\b(web|pages?|html|css)\b/, 'web'],
  [/\b(screens?|components?|tsx|swiftui)\b/, 'screen'],
  [/\b(domain|domaine)\b/, 'architecture']
]

function normalize(text) {
  const split = text.replace(/\biOS\b/g,'ios').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2')
  return fold(split).replace(/[^a-z0-9]+/g,' ').trim()
}

// A longer phrase wins over each of its words (e.g. HTTP cache vs cache).
function matches(text,{terms,width}) {
  if (!text) return []
  const lookup = phrase => Object.hasOwn(terms,phrase) && terms[phrase]
  const words = text.split(' ')
  const result = []
  for (let i=0; i<words.length; i++) {
    let phrase = words[i], hit = lookup(phrase), end = i
    for (let j=i+1; j<Math.min(words.length,i+width); j++) {
      phrase += ' '+words[j]
      const candidate = lookup(phrase)
      if (candidate) {
        hit = candidate
        end = j
      }
    }
    if (hit) {
      result.push(...hit.split(' '))
      i = end
    }
  }
  return result
}

// Honor an exact localized title, including punctuation. Other input is a
// short set of cues, not free-form instructions.
function risks(text,index) {
  const {rules,aliases} = index
  if (!text) return []
  const query = fold(text)
  if (Object.hasOwn(rules,query)) return [query]
  const exact = title => title?.length===text.length && fold(title)===query
  for (const id in rules) {
    if (exact(rules[id][0]) || exact(aliases[id])) return [id]
  }
  return matches(normalize(text),index)
}

function summary(task,tasks) {
  const skill = tasks[task].skill
  return 'briefs/'+task+'.md'+(skill?' · '+skill:'')
}

// Only an explicit --show may read one local Markdown family. Neither the
// supplied source path nor a free-text query is used as a filesystem path.
function show(id,rules) {
  if (!/^[a-z]+[1-9]\d*$/.test(id) || !Object.hasOwn(rules,id)) throw Error(usage)
  const dir = path.join(__dirname,'rules')
  const file = path.join(dir,family(id)+'.md')
  if (!fs.lstatSync(dir).isDirectory() || !fs.lstatSync(file).isFile()) throw Error('Invalid rule file')
  const text = fs.readFileSync(file,'utf8')
  const anchor = '<a id="'+id+'"></a>'
  const offset = text.indexOf(anchor)
  if (offset<0) throw Error('Missing rule · '+id)
  const end = text.indexOf('\n<a id="',offset+anchor.length)
  return text.slice(offset+anchor.length,end<0 ? undefined : end).trim()
}

function parse(args,tasks) {
  let task, file, risk
  let i = 0
  if (args.length && Object.hasOwn(tasks,args[0])) task=args[i++]
  for (;i<args.length;i+=2) {
    const flag = args[i], value = args[i+1]
    if (!value?.trim() || value.startsWith('--')) throw Error(usage)
    if (flag==='--path' && !file && validPath(value)) {
      file=clean(value)
      if (!file) throw Error(usage)
    } else if (flag==='--risk' && !risk && /[a-z0-9]/.test(fold(value))) risk=value.trim()
    else throw Error(usage)
  }
  return {task,file,risk}
}

function route(args,index,project) {
  const {tasks,rules,lang,aliases} = index
  const label = id => 'rules/'+family(id)+'.md#'+id+' · '+rules[id].join(' · ')
  if (args[0]==='--show' && args.length===2) return show(args[1],rules)
  if (args[0]==='--find') {
    const q = fold(args.slice(1).join(' ').trim())
    if (!q) throw Error(usage)
    const ids = Object.keys(rules)
    if (Object.hasOwn(rules,q)) return label(q)
    const group = ids.filter(id=>family(id)===q)
    const words = q.split(/\s+/)
    const result = group.length ? group : ids.filter(id=>{
      const text = fold(rules[id].join(' ')+' '+(aliases?.[id] || ''))
      return words.every(word=>text.includes(word))
    })
    if (!result.length) {
      const key = normalize(q)
      if (Object.hasOwn(index.terms,key)) result.push(...index.terms[key].split(' '))
    }
    return result.map(label).join('\n') || (lang==='fr'?'Aucune règle trouvée.':'No rule found.')
  }
  const {task:explicit,file,risk} = parse(args,tasks)
  const isolated = ['agent','review','copy'].includes(explicit)
  const row = !isolated && file && projectRoutes(project,index).find(({prefix})=>
    prefix==='.' || file===prefix || file.startsWith(prefix+'/'))
  const scope = explicit || row?.task
  if (scope==='copy') return summary(scope,tasks)
  if (!risk && (isolated || !file)) return summary(scope || 'agent',tasks)
  const byRisk = risks(risk,index)
  const words = !isolated && file && normalize(file)
  const byPath = matches(words,index)
  const deviceAccess = words && /\b(mobile|ios|android)\b/.test(words) &&
    /\b(camera|microphone|location|permissions?)\b/.test(words)
  if (deviceAccess) byPath.unshift('mobile8')
  const pathTask = deviceAccess ? 'screen' : words && defaults.find(([regex])=>regex.test(words))?.[1]
  const riskTask = risk && /\bwebhooks?\b/i.test(risk) ? 'write' : index.tasksById[byRisk[0]]
  const task = scope || riskTask || pathTask || index.tasksById[byPath[0]] || 'agent'
  const lines = [summary(task,tasks)]
  const seen = new Set()
  // Project-specific references stay intact. An explicit intent overrides a
  // conflicting row. Reviews and plans can focus on a named risk in isolation.
  const limited = task==='copy' || task==='review' || task==='agent'
  if (!limited && row?.task===task) {
    for (const id of row.ids) if (!seen.has(id)) {
      seen.add(id)
      lines.push(Object.hasOwn(rules,id) ? label(id) : '--find '+id)
    }
  }
  // The named risk comes first, then the selected project's risk and filename.
  const local = !limited && row?.task===task ? risks(row.risk,index) : []
  const hits = limited && scope ? byRisk : [...byRisk,...local,...byPath]
  let count = 0
  for (const id of hits) {
    if (seen.has(id) || (task==='copy' && !tasks.copy.ids.includes(id))) continue
    seen.add(id)
    lines.push(label(id))
    if (++count===3) break
  }
  return lines.join('\n')
}

module.exports = { route, projectRoutes }
if (require.main===module) {
  try {
    const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
    const args = process.argv.slice(2)
    console.log(route(args,JSON.parse(read('routes.json')),args.includes('--path') ? read('project.md') : ''))
  } catch (error) {
    console.error(error.message)
    process.exitCode=1
  }
}
