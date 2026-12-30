// From the target Git root. Only Git for ignore checks. No network or edits by default.
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { TextDecoder } = require('node:util')
const isPrevious = require('./previous.cjs')
const { projectRoutes } = require('./route.cjs')
const root = fs.realpathSync('.')
const kit = fs.realpathSync(__dirname)
const files = '.agent-harness'
const stat = file => fs.lstatSync(file,{throwIfNoEntry:false})
const normal = text => text.replace(/\r\n/g,'\n')
const start = '<!-- agent-harness:start -->'
const end = '<!-- agent-harness:end -->'

function regular(file) {
  const info = stat(file)
  if (!info) return null
  if (!info.isFile() || info.nlink !== 1) throw Error('Expected a single regular file · '+file)
  const text = new TextDecoder('utf8',{fatal:true,ignoreBOM:true}).decode(fs.readFileSync(file))
  if (text.includes('\0')) throw Error('Expected UTF-8 text · '+file)
  return text
}

function projectIssue(current,template,source) {
  const pending='<!-- setup:pending -->'
  const sections=normal(current).split(/^## /m).slice(1)
  if (current.includes(pending) || sections.length < 3) return 'finish setup'
  const hints=normal(template).split(/^## /m).slice(1)
  const incomplete=sections.slice(0,3).some((section,i)=>{
    // Template hints and table headings alone do not describe the project.
    const original=hints[i].split('\n').map(line=>line.trim())
    const body=section.split('\n').slice(1).filter(line=>!original.includes(line.trim())).join('\n')
    const facts=body.replace(/<!--[\s\S]*?-->/g,'').replace(/\b(?:todo|tbd|fixme)\b|à compléter|à remplir/gi,'')
    return !/[\p{L}\p{N}]/u.test(facts)
  })
  if (incomplete) return 'finish setup'

  projectRoutes(current,JSON.parse(regular(path.join(source,'routes.json'))))
}

// Refuse a known permissions failure before creating even one directory.
function checkWritable(changes) {
  const checked = new Set()
  for (const {name,previous} of changes) {
    let target = name
    if (previous===null) {
      target = path.dirname(name)
      while (!stat(target)) target = path.dirname(target)
    }
    if (checked.has(target)) continue
    fs.accessSync(target,fs.constants.W_OK | (previous===null ? fs.constants.X_OK : 0))
    checked.add(target)
  }
}

// A single read-only Git call covers local, nested and global ignore patterns.
// Tracked paths are intentionally exempt even if they now match a pattern.
function verifyGit(paths) {
  const result = spawnSync('git',['check-ignore','-z','--stdin'],{
    encoding:'utf8', input:paths.join('\0')+'\0'
  })
  if (result.status === 1) return
  if (result.status !== 0) throw Error('Unable to check ignored paths in the target Git project.')
  throw Error('Ignored by Git · '+result.stdout.split('\0').filter(Boolean).join(', '))
}

function main(args) {
  const apply = args.includes('--apply'), check = args.includes('--check')
  if ((apply && check) || args.some(a=>!['--apply','--check','--fr'].includes(a))) {
    throw Error('Usage · node ../agent-harness/setup.cjs [--fr] [--apply | --check]')
  }
  const lang = args.includes('--fr') ? 'fr' : 'en'
  if (root === kit || root.startsWith(kit+path.sep) || (stat('setup.cjs') && stat('starter/en/workflow.md'))) {
    throw Error('Run in the target project, outside the kit.')
  }
  if (!stat('.git')) throw Error('Run at the Git project root.')
  const source = path.join(kit,'starter',lang)
  const changes = []
  const conflicts = []
  const plan = (name,previous,text,action=previous===null?'create':'append') => changes.push({name,previous,text,action})
  const directories = []
  function directory(dir) {
    const entry = stat(dir)
    if (entry && !entry.isDirectory()) throw Error('Expected a real directory · '+dir)
    if (entry && stat(path.join(dir,'.git'))) throw Error('Nested repository · '+dir)
    directories.push(dir)
  }
  directory(files)
  if (stat(files) && fs.readdirSync(files).length && !stat(files+'/workflow.md')) {
    throw Error('Existing directory with unknown contents · '+files)
  }

  // Validate every parent before inspecting children, then plan all writes.
  const names = ['workflow.md','README.md','project.md','preferences.md','route.cjs','routes.json','LICENSE']
  for (const folder of ['rules','briefs']) {
    directory(files+'/'+folder)
    const list = fs.readdirSync(path.join(source,folder)).filter(f=>/^[a-z]+\.md$/.test(f))
    if (list.length !== (folder==='rules'?15:14)) throw Error('Incomplete kit · '+folder)
    for (const file of list) names.push(folder+'/'+file)
  }
  const outputs = new Map(names.map(name=>[files+'/'+name,name]))
  const destinations = []
  for (const agent of ['.agents','.claude']) {
    directory(agent)
    const skills = agent+'/skills'
    // Some projects already share this exact project-relative skills folder.
    if (agent==='.claude' && stat(skills)?.isSymbolicLink() && fs.readlinkSync(skills)==='../.agents/skills') {
      destinations.push(skills)
      continue
    }
    directory(skills)
    for (const key of ['harness-debug','harness-review','harness-ui','harness-api']) {
      directory(skills+'/'+key)
      outputs.set(skills+'/'+key+'/SKILL.md','skills/'+key+'/SKILL.md')
    }
  }
  for (const [file,name] of outputs) {
    destinations.push(file)
    const expected = regular(path.join(source,name))
    if (!expected?.trim()) throw Error('Missing kit file · '+name)
    const current = regular(file)
    if (current === null) {
      plan(file,null,expected)
    } else if (name === 'project.md' || name === 'preferences.md') {
      if (!check) continue
      const issue = name==='project.md' ? projectIssue(current,expected,source) : !current.trim() && 'finish setup'
      if (issue) conflicts.push(file+' ('+issue+')')
    } else if (normal(current) !== normal(expected)) {
      if (isPrevious(name,current,lang)) {
        const newline = current.includes('\r\n') ? '\r\n' : '\n'
        plan(file,current,normal(expected).replace(/\n/g,newline),'update')
      } else {
        conflicts.push(file+' (local changes or another edition)')
      }
    }
  }

  const codex = regular('AGENTS.override.md')?.trim() ? 'AGENTS.override.md' : 'AGENTS.md'
  for (const name of [codex,'CLAUDE.md']) {
    const template = name===codex ? (lang==='fr'?'AGENTS.fr.md':'AGENTS.md') : name
    const block = regular(path.join(kit,'starter',template))
    if (!block?.startsWith(start) || !block.trimEnd().endsWith(end)) throw Error('Incomplete kit · '+template)
    const previous = regular(name)
    const text = normal(previous || '')
    if (text.includes(start) || text.includes(end) || text.includes(files+'/workflow.md')) {
      const exact = normal(block).trimEnd()
      const extraImport = name==='CLAUDE.md' && /(?:^|\s)@(?:\.\/)?\.agent-harness\/workflow\.md\b/.test(text.replace(exact,''))
      if (!text.includes(exact) || text.split(start).length!==2 || text.split(end).length!==2 || extraImport) {
        conflicts.push(name+' (review existing integration)')
      }
      continue
    }
    const newline = previous?.includes('\r\n') ? '\r\n' : '\n'
    const gap = !text || text.endsWith('\n\n') ? '' : text.endsWith('\n') ? '\n' : '\n\n'
    plan(name,previous,(gap+normal(block)).replace(/\n/g,newline))
  }
  if (conflicts.length) throw Error('Review before continuing · '+conflicts.join(', '))
  verifyGit([...destinations,codex,'CLAUDE.md'])
  if (!check) checkWritable(changes)
  for (const {name,action} of changes) console.log(action,name)
  if (check) {
    if (changes.length) throw Error('Incomplete setup · see planned changes above.')
    console.log('OK · '+lang+' · 128 rules · 14 briefs · 4 skills · both entry points · project notes present')
    return
  }
  if (apply) {
    for (const dir of directories) if (!stat(dir)) fs.mkdirSync(dir)
    for (const {name,previous,text,action} of changes) {
      if (regular(name) !== previous) throw Error('Concurrent edit · '+name)
      if (previous===null) fs.writeFileSync(name,text,{flag:'wx'})
      else {
        const mode = action==='append' ? fs.constants.O_APPEND : fs.constants.O_TRUNC
        fs.writeFileSync(name,text,{flag:fs.constants.O_WRONLY | mode | fs.constants.O_NOFOLLOW})
      }
    }
    console.log('Applied · '+changes.length+' files. Review project.md and run --check.')
  } else {
    console.log('Preview · '+changes.length+' files. No changes written.')
  }
}
try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
