// Run with Node.js 18+ in the kit directory. No install or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n')
const run = (...args) => execFileSync(process.execPath, [path.join(__dirname, 'brief.js'), ...args], {encoding:'utf8', stdio:['ignore','pipe','pipe']})
const retouch = run('copy', '--fr')
assert.match(retouch, /libellé/i)
assert.doesNotMatch(retouch, /Idempotence/)
assert.match(run('write'), /Idempotency/)
assert.match(run('gesture'), /Fitts/)
assert.match(run('screen', '--fr'), /Jakob/)
assert.match(run('release'), /staging/i)
assert.throws(() => run('unknown'))
require('./load.js')
const { records, families, plans, cases, brief } = globalThis.book
assert.equal(records.length, 128)
assert.equal(Object.keys(families).length, 15)
assert.deepEqual(Object.keys(cases).sort(),records.map(r=>r[0]).sort())
for (const example of Object.values(cases)) {
  assert.equal(example.length,3)
  assert.ok(example.every(x=>typeof x === 'string' && x.trim()))
}
assert.match(run('migration'), /migration/i)
assert.match(run('review','--fr'), /lecture seule/i)
assert.match(run('agent'), /context/i)
for (const task of ['review','agent']) {
  assert.doesNotMatch(run(task), /introduce a focused defect|run the decisive check|give an independent reviewer/i)
}
assert.equal(new Set(records.filter(row=>row[0].startsWith('agent')).map(row=>row[0])).size,12)
assert.deepEqual(new Set(Object.values(plans).flatMap(p=>p.ids.map(i=>i.replace(/\d+$/,'')))),new Set(Object.keys(families)))
for (const i of [0, 1, 2, 5, 6, 7, 8]) assert.equal(new Set(records.map(r => r[i])).size, records.length)
for (const row of records) {
  assert.equal(row.length, 9)
  assert.ok(row.every(v => typeof v === 'string' && v.trim()))
  assert.ok(families[row[0].replace(/\d+$/, '')], row[0])
  assert.ok(/^[a-z]+[1-9]\d*$/.test(row[0]))
}
for (const [name, plan] of Object.entries(plans)) {
  assert.equal(new Set(plan.ids).size, plan.ids.length)
  assert.ok(plan.ids.length >= 3 && plan.ids.length <= 8)
  for (const id of plan.ids) assert.ok(records.some(r => r[0] === id), id)
  for (const lang of [0, 1]) {
    const text = run(name, ...(lang ? [] : ['--fr']))
    assert.equal(text.trim(),brief(name,lang))
    for (const id of plan.ids) {
      const r = records.find(r => r[0] === id)
      assert.ok(text.includes(r[1+lang]) && text.includes(r[7+lang]))
    }
  }
}
for (const m of read('index.html').matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!m[1].includes(':')) read(m[1])
}
const docs = ['README.md','README.fr.md','guide.md','guide.fr.md','sources.md',
  'SETUP.md','SETUP.fr.md','starter/AGENTS.md','starter/AGENTS.fr.md','starter/CLAUDE.md','starter/preferences.md']
require('./install.js')
require('./test/reference.cjs')
const edition = require('./export.cjs')
for (const [i,lang] of ['fr','en'].entries()) {
  const readme = read(i?'README.md':'README.fr.md')
  const { clone, prompts } = globalThis.install
  assert.ok(readme.includes('\n'+prompts[i]+'\n') && readme.includes('\n'+clone+'\n'))
  assert.ok(prompts[i].includes(i?'../agent-harness/SETUP.md':'../agent-harness/SETUP.fr.md'))
  const dir = 'starter/'+lang+'/'
  for (const name of fs.readdirSync(path.join(__dirname,dir,'skills'))) {
    const skill = dir+'skills/'+name+'/SKILL.md'
    assert.ok(readme.includes('('+skill+')'))
    docs.push(skill)
  }
  assert.match(read(dir+'rules/privacy.md'), /`<b>[^<]+<\/b>`/)
  for (const [name,text] of Object.entries(edition(lang))) {
    assert.equal(read(dir+name),text,'Run node export.cjs to refresh '+dir+name)
    if (name.endsWith('.md')) docs.push(dir+name)
  }
  docs.push(dir+'workflow.md',dir+'preferences.md',dir+'project.md')
}
for (const file of docs) {
  for (const [,target] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if (target.startsWith('https://')) continue
    const [name, anchor] = target.split('#')
    const filePath = path.resolve(__dirname,path.dirname(file),name)
    assert.ok(filePath.startsWith(__dirname + path.sep) && fs.existsSync(filePath), target)
    if (anchor) assert.ok(fs.readFileSync(filePath,'utf8').includes('id="' + anchor + '"'), target)
  }
}
for (const name of ['onest']) {
  assert.match(read('assets/fonts/' + name + '-OFL.txt'), /SIL OPEN FONT LICENSE/i)
  assert.ok(read('style.css').includes('assets/fonts/' + name + '.woff2'))
}
for (const file of ['README.md','README.fr.md']) {
  assert.ok(read(file).includes('https://redahamouche.github.io/mobile-app-harness/'))
}
require('./chapters.js')
assert.equal(Object.keys(globalThis.chapters).length,8)
for (const [key,chapter] of Object.entries(globalThis.chapters)) {
  for(const name of ['guide.md','guide.fr.md']) assert.ok(read(name).includes('#'+key+')'))
  if (key !== 'principles') assert.ok(chapter.length >= 4)
  for(const [i,fields] of chapter.entries()) {
    assert.equal(fields.length,i<2?2:4)
    assert.ok(fields.every(v=>v.trim()))
  }
}
assert.equal(Object.keys(plans).length,14)
for(const [key,plan] of Object.entries(plans)) {
  const one = brief(key,1,[plan.ids[0]])
  assert.equal(one.split('• ').length,2)
}
assert.match(read('starter/CLAUDE.md'), /^@\.agent-harness\/workflow\.md$/m)
require('./test/briefs.cjs')
require('./test/route.cjs')
require('./test/setup.cjs')
require('./test/post.cjs')
assert.equal(Object.keys(globalThis.chapters)[0],'start')
for (const [,name] of read('x/index.html').matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!name.includes(':')) read('x/'+name)
}
assert.ok(read('x/index.html').includes('https://redahamouche.github.io/mobile-app-harness/x/card.png'))
assert.ok(read('x/card.png').length > 0)
console.log('OK · 128 principles · 15 families · ' + Object.keys(plans).length + ' briefs in both languages')
