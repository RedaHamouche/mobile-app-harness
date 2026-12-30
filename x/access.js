{
  const $ = id => document.getElementById(id)
  const form = document.querySelector('form')
  const input = $('tweet')
  const notice = $('notice')
  const submit = form.querySelector('[type=submit]')
  const texts = [...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent,el.dataset.en])
  const messages = {
    invalid: ['Colle le lien complet du tweet, sur x.com ou twitter.com.', 'Paste the full post link from x.com or twitter.com.'],
    different: ['Ce lien mène à un autre tweet. Copie celui où @reda_spliz partage ce kit.', 'That’s a different post. Copy the link to the post where @reda_spliz shared this kit.'],
    manual: ['Colle le lien directement dans le champ.', 'Paste the link directly into the field.'],
    pending: ['L’accès au kit ouvrira bientôt. Garde cette page ouverte, le lien sera revérifié.', 'The kit will be available soon. Leave this page open to try again automatically.'],
    unavailable: ['Vérification indisponible. Réessaie dans un instant.', 'Unable to check the link. Try again in a moment.'],
    checking: ['Vérification…','Checking…']
  }
  let lang = new URLSearchParams(location.search).get('lang')==='en' ? 'en':'fr'
  let timer, active
  function show(state='') {
    notice.dataset.state = state
    notice.textContent = state ? messages[state][lang==='fr'?0:1] : ''
    input.setAttribute('aria-invalid',String(['invalid','different'].includes(state)))
  }
  function translate() {
    document.documentElement.lang = lang
    for (const [el,fr,en] of texts) el.textContent = lang==='fr'?fr:en
    for (const button of $('langs').children) button.setAttribute('aria-pressed',String(button.lang===lang))
    show(notice.dataset.state)
  }
  for (const button of $('langs').children) button.onclick = ()=>{
    lang=button.lang
    history.replaceState(null,'','?lang='+lang)
    translate()
  }
  function cancel() {
    clearTimeout(timer)
    active?.abort()
    active = null
    submit.disabled = false
    show()
  }
  input.oninput = cancel
  async function check() {
    cancel()
    if (!post.idFromLink(input.value)) {
      show('invalid')
      input.focus()
      return
    }
    const request = new AbortController()
    active = request
    submit.disabled = true
    const limit = setTimeout(()=>request.abort(),8000)
    const busy = setTimeout(()=>show('checking'),350)
    let result
    try {
      // The only request is the public configuration. The input never leaves this page.
      const response = await fetch('post.json',{signal:request.signal,cache:'no-store',credentials:'omit'})
      if (!response.ok) throw Error()
      result = post.matchPost(input.value,(await response.json()).id)
    } catch {
      result = 'unavailable'
    } finally {
      clearTimeout(limit)
      clearTimeout(busy)
    }
    if (active!==request) return
    active = null
    submit.disabled = false
    if (result==='ok') {
      input.value = ''
      location.replace('../?lang='+lang+'#start')
      return
    }
    show(result)
    if (result==='pending') timer = setTimeout(()=>{if (!document.hidden) check()},20000)
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && notice.dataset.state==='pending') check()
  })
  form.onsubmit = event=>{event.preventDefault();check()}
  if (navigator.clipboard?.readText) {
    $('paste').hidden = false
    $('paste').onclick = async ()=>{
      try {
        const text = await navigator.clipboard.readText()
        if (!post.idFromLink(text)) throw Error()
        input.value = text.trim()
        check()
      } catch {
        cancel()
        show('manual')
        input.focus()
      }
    }
  }
  translate()
}
