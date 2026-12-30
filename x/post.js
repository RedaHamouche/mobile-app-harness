// X IDs are decimal strings, including values too large for a JS number.
{
  const linkPattern = /^(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/(?:[a-z0-9_]{1,15}|i\/web)\/status\/([1-9]\d{0,19})(?:\/(?:photo|video)\/[1-9]\d*)?\/?(?:[?#]\S*)?$/i
  function idFromLink(text) {
    return text.trim().match(linkPattern)?.[1] || null
  }
  function matchPost(link, expected) {
    const id = idFromLink(link)
    if (!id) return 'invalid'
    if (expected === null) return 'pending'
    if (typeof expected !== 'string' || !/^[1-9]\d{0,19}$/.test(expected)) return 'unavailable'
    return id === expected ? 'ok' : 'different'
  }
  if (typeof module === 'object') module.exports = { idFromLink, matchPost }
  else globalThis.post = { idFromLink, matchPost }
}
