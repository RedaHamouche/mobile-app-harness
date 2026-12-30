// Only replace reference files that are still identical to a shipped edition.
// The manifest records LF-normalized UTF-8 files, never user notes or preferences.
const { createHash } = require('node:crypto')
const previous = require('./previous.json')

module.exports = function isPrevious(name, text, lang) {
  const known = previous[lang]?.[name]
  if (!Array.isArray(known)) return false
  const digest = createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex')
  return known.includes(digest)
}
