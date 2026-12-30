const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const { idFromLink, matchPost } = require('../x/post.js')
const id = '2000000000000000112'
const original = 'https://x.com/example/status/'+id
for (const link of [
  original, original+'?s=20&t=private', original+'#fragment',
  original+'/photo/1', original+'/video/1?s=12',
  '  https://mobile.twitter.com/Example/status/'+id+'/  ',
  'https://www.x.com/i/web/status/'+id,
  'twitter.com/example/status/'+id, 'https://x.com/i/status/'+id
]) {
  assert.equal(idFromLink(link),id,link)
  assert.equal(matchPost(link,id),'ok')
}
for (const link of [
  '', 'https://x.com/example', 'https://t.co/other', 'https://x.com.evil.test/example/status/'+id,
  'https://x.com@other.test/example/status/'+id, 'https://example@x.com/example/status/'+id,
  'https://x.com:8000/example/status/'+id, 'https://other.test/?url='+original,
  'https://x.com/example/status/a',original+'x',original+'/other',original+' extra',
  'https://x.com/../example/status/'+id, 'javascript:'+original, 'file://x.com/example/status/'+id
]) {
  assert.equal(idFromLink(link),null,link)
  assert.equal(matchPost(link,id),'invalid')
}
assert.equal(matchPost(original,'2000000000000000113'),'different')
assert.equal(matchPost(original,null),'pending')
assert.equal(matchPost(original,Number(id)),'unavailable')
assert.equal(matchPost(original,''),'unavailable')
const configured = JSON.parse(readFileSync(path.resolve(__dirname,'../x/post.json'),'utf8'))
assert.ok(configured.id === null || (typeof configured.id === 'string' && /^[1-9]\d{0,19}$/.test(configured.id)))
assert.notEqual(configured.id,id)
console.log('OK · original post, shared links, adjacent IDs, invalid links and pending launch')
