// The same briefs feed the clipboard, CLI and offline Markdown.
const assert = require('node:assert/strict')
require('../load.js')
const { plans, records, brief } = globalThis.book

for (const language of [0, 1]) {
  for (const [task, plan] of Object.entries(plans)) {
    const lines = brief(task, language).split('\n').filter(line => line.startsWith('• '))
    assert.equal(lines.length, plan.ids.length)
    for (const [index, id] of plan.ids.entries()) {
      const rule = records.find(row => row[0] === id)
      const condition = rule[3 + language]
      assert.ok(lines[index].includes('(' + condition + ')'), task + ' lost the trigger for ' + id)
      // A user who keeps just one check must get the same scoped instruction.
      assert.ok(brief(task, language, [id]).includes(lines[index]), task + ' changed ' + id)
    }
  }
  const screen = brief('screen', language)
  assert.match(screen, /Nielsen/)
  assert.match(screen, /design system/)
  assert.doesNotMatch(screen, /sans glisser|without dragging/i)
  assert.doesNotMatch(brief('release', language), /physical device|appareil physique/i)
  assert.doesNotMatch(brief('migration', language), /préproduction|staging/i)
  assert.match(brief('auth', language), /données métier|business data/i)
  assert.match(brief('write', language), /p95/)
  assert.match(brief('concurrency', language), /If-Match/)
}
console.log('OK · scoped checks for all 14 briefs and individual selections in FR/EN')
