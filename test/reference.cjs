// A complete field guide is available offline without expanding a single brief.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n')
require('../load.js')
const { plans, records, brief } = globalThis.book
const compact = lang => Object.keys(plans).map(task => brief(task,lang))
const before = [compact(0),compact(1)]
assert.equal(require.cache[require.resolve('../data/reference.js')],undefined,'A brief must not load the reference')
assert.equal(require.cache[require.resolve('../data/risks.cjs')],undefined,'A brief must not build the route index')
assert.ok(before.flat().every(text=>text.length<3200),'Keep the default briefs short')
const sizes = { core:10, data:7, state:8, network:8, privacy:13, http:9, ops:13, ui:7, front:10, web:6, mobile:9 }
const ids = Object.entries(sizes).flatMap(([name,n])=>Array.from({length:n},(_,i)=>name+(i+1)))
for (const lang of ['fr','en']) {
  const ui = read('starter/'+lang+'/rules/ui.md')
  assert.match(ui,lang==='fr' ? /fenêtre de dialogue modale/ : /modal dialog/)
  assert.match(read('starter/'+lang+'/rules/privacy.md'),/expo-secure-store/)
}
require('../data/reference.js')
const ref = globalThis.reference
const { card, markdown } = globalThis.book
assert.deepEqual(Object.keys(ref).sort(),ids.sort())
const missingTools = ['core3','core4','privacy10','ops12','ui3']
for (const [i,lang] of ['fr','en'].entries()) {
  const file = read('starter/'+lang+'/routes.json')
  assert.ok(Buffer.byteLength(file)<64*1024,'Keep detailed prose out of the routing index')
  const index = JSON.parse(file)
  assert.deepEqual(compact(i),before[i])
  const titles = new Set()
  for (const row of records) {
    const id = row[0], detail = card(row,i)
    const section = read('starter/'+lang+'/rules/'+id.replace(/\d+$/,'')+'.md')
      .split('<a id="'+id+'"></a>')[1].split('<a id="')[0].trim()
    assert.equal(section, markdown(detail), id)
    assert.deepEqual(index.rules[id],[detail.title,detail.trigger])
    assert.equal(index.aliases[id] || detail.title,row[1+i])
    assert.ok(!titles.has(detail.title), detail.title)
    titles.add(detail.title)
    if (!ref[id]) continue
    assert.equal(ref[id].length,2,id)
    const fields = ref[id][i]
    assert.equal(fields.length,missingTools.includes(id) ? 6 : 7,id)
    for (const text of fields) {
      assert.ok(text.trim() && section.includes(text),id+' · '+lang)
      assert.equal(text.split('`').length%2,1,id)
    }
    assert.ok(!section.includes('undefined'))
  }
}
console.log('OK · 100 full principles in both languages, 28 additions and compact briefs')
