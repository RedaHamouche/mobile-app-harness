require('./load.js')
const {plans, brief} = globalThis.book
const [task, flag, ...extra] = process.argv.slice(2)
if (!Object.hasOwn(plans, task) || (flag && flag !== '--fr') || extra.length) {
  console.error('Usage: node brief.js <' + Object.keys(plans).join('|') + '> [--fr]')
  process.exitCode = 2
} else {
  console.log(brief(task, flag === '--fr' ? 0 : 1))
}
