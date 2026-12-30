{
  const {records, families, plans, brief, cases, card: fullCard, markdown} = globalThis.book
  const chapters = globalThis.chapters
  const pages = Object.keys(chapters)
  const $ = id => document.getElementById(id)
  const choice = (fr, en) => lang ? en : fr
  const pair = a => a[lang]
  const params = new URL(location.href)
  const field = name => params.searchParams.get(name) || ''
  let lang = field('lang') === 'fr' ? 0 : 1
  let family = Object.hasOwn(families,field('family')) ? field('family') : ''
  let task = Object.hasOwn(plans,field('task')) ? field('task') : 'agent'
  let selected = new Set(plans[task].ids)
  let page
  const open = new Set()
  const group = r => r[0].replace(/\d+$/, '')
  const strings = [...document.querySelectorAll('[data-fr]')].map(node=>[node,node.textContent])
  const docs = location.protocol === 'file:' ? '' : 'https://github.com/RedaHamouche/mobile-app-harness/blob/main/'
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  // Installation and short briefs never fetch or index the full reference.
  let keywords, loading
  const byId = new Map(records.map(r=>[r[0],r]))
  function node(tag,text,cls) {
    const n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }
  function link(title,href,cls) {
    const el = node('a',title,cls)
    el.href = href
    return el
  }
  function syncLink() {
    const u = new URL(location.href)
    for (const [key,v] of Object.entries({lang:lang?'':'fr',task:task==='agent'?'':task,family,q:$('q').value.trim()})) {
      if (v) u.searchParams.set(key,v)
      else u.searchParams.delete(key)
    }
    if (u.href !== location.href) {
      try { history.replaceState(null,'',u.href) } catch { /* Local files may disallow URL edits. */ }
    }
  }
  function menu(show) {
    $('rail').classList.toggle('open',show)
    $('menu').setAttribute('aria-expanded',String(show))
    $('content').inert = show
    if (show) $('sections').querySelector('a').focus()
  }
  $('menu').onclick = () => menu(!$('rail').classList.contains('open'))
  $('rail').onclick = e => { if(e.target.closest('a')) menu(false) }
  document.querySelector('header').addEventListener('click',e=>{if(e.target.closest('a')) menu(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && $('rail').classList.contains('open')) {menu(false);$('menu').focus()}
  })
  matchMedia('(max-width:820px)').addEventListener('change',()=>menu(false))

  function paragraph(text, label) {
    const p = node('p')
    if (label) p.append(node('strong',label+' · '))
    // Inline examples can contain HTML-like text. Never interpret it as markup.
    text.split('`').forEach((part,i)=>{
      if (i%2) p.append(node('code',part))
      else p.append(lang ? part : part.replace(/« /g,'«\u00a0').replace(/ ([:;!?»])/g,'\u00a0$1'))
    })
    return p
  }
  function describe([title,text],cls) {
    const el = node('div',null,cls)
    el.append(node('span',title,'caption'),paragraph(text))
    return el
  }
  function rule(r) {
    const id = r[0], detail = fullCard(r,lang)
    const {sections,focus} = detail
    const card = node('article')
    const head = node('div',null,'rule-head')
    const title = node('h3')
    const button = node('button')
    const label = node('span',null,'rule-title')
    label.append(node('span',detail.title),node('span',detail.trigger,'trigger'))
    button.append(label)
    const icon = node('span',null,'info')
    icon.setAttribute('aria-hidden','true')
    button.append(icon)
    title.append(button)
    head.append(title)
    const body = node('div',null,'pair')
    body.append(describe(sections[0]),describe(sections[1],'proof'))
    const extra = node('div',null,'example')
    extra.id = 'case-'+id
    button.setAttribute('aria-controls',extra.id)
    function explain() {
      for (const [name,text] of sections.slice(2)) extra.append(paragraph(text,name))
      if (focus.length) {
        const test = node('details')
        test.append(node('summary',focus[0][0]),paragraph(focus[0][1]))
        for (const [name,text] of focus.slice(1)) test.append(paragraph(text,name))
        extra.append(test)
      }
      extra.append(foot)
    }
    const foot = node('div',null,'foot')
    const copy = node('button',choice('Copier la règle','Copy rule'),'textlink')
    copy.onclick = async ()=>{
      const text = markdown(detail)
      try {
        await navigator.clipboard.writeText(text)
        copy.textContent = choice('Copiée','Copied')
      } catch {
        let box = extra.querySelector('textarea')
        if(!box) {box=node('textarea');box.readOnly=true;box.setAttribute('aria-label',detail.title);extra.append(box)}
        box.value=text
        box.focus()
        box.select()
      }
    }
    foot.append(node('span',id),copy)
    function state() {
      const expanded = open.has(id)
      if (expanded && !extra.firstChild) explain()
      button.setAttribute('aria-expanded',String(expanded))
      extra.hidden = !expanded
      icon.textContent = expanded ? '−' : 'i'
    }
    button.onclick = ()=>{
      if(open.has(id)) open.delete(id)
      else open.add(id)
      state()
      expandLabel()
    }
    state()
    card.append(head,body,extra)
    return card
  }
  let visible = []
  const expanded = () => visible.length && visible.every(r=>open.has(r[0]))
  function expandLabel() {
    $('expand').textContent = expanded() ? choice('Tout replier','Collapse all') : choice('Tout ouvrir','Expand all')
    $('expand').disabled = visible.length === 0
  }
  function filter() {
    if (!keywords) return
    const query = fold($('q').value.trim())
    const words = query.split(/\s+/)
    const matches = byId.has(query) ? [byId.get(query)] : records.filter(r=>words.every(t=>keywords.get(r).includes(t)))
    visible = matches.filter(r=>!family || family === group(r))
    for (const el of $('filters').children) {
      const key = el.dataset.key
      el.lastChild.textContent = key ? matches.filter(r=>group(r)===key).length : matches.length
      el.setAttribute('aria-pressed',String(family===key))
    }
    $('matches').textContent = visible.length + (visible.length===1 ? choice(' principe',' principle') : choice(' principes',' principles'))
    const results = document.createDocumentFragment()
    for (const [key,label] of Object.entries(families)) {
      const section = visible.filter(r=>group(r)===key)
      if (!section.length) continue
      const h = node('div',null,'family')
      h.append(node('h2',pair(label)),node('small',section.length))
      const panel = node('div',null,'panel')
      panel.append(...section.map(rule))
      results.append(h,panel)
    }
    if (!visible.length) {
      const clear = node('button',choice('Effacer les filtres','Clear filters'),'button')
      clear.onclick=()=>{family='';$('q').value='';filter();$('filters').scrollLeft=0;$('q').focus()}
      results.append(node('p',choice('Aucun résultat avec ces filtres.','No rules match these filters.'),'note'),clear)
    }
    $('results').replaceChildren(results)
    expandLabel()
    syncLink()
  }
  $('q').value = field('q')
  $('q').oninput = filter
  $('expand').onclick = ()=>{
    const collapse = expanded()
    for (const r of visible) collapse ? open.delete(r[0]) : open.add(r[0])
    filter()
  }
  function fadeFilters() {
    const el = $('filters')
    el.classList.toggle('more',el.scrollWidth-el.scrollLeft>el.clientWidth+1)
  }
  $('filters').onscroll = fadeFilters
  new ResizeObserver(fadeFilters).observe($('filters'))
  function library() {
    if (!globalThis.reference) {
      $('expand').disabled = true
      $('results').replaceChildren(node('p',choice('Chargement des fiches…','Loading rules…'),'note'))
      if (loading) return
      loading = true
      const script = node('script')
      script.src = 'data/reference.js'
      script.onload = ()=>{ if (page==='principles') library() }
      script.onerror = ()=>{
        loading = false
        const retry = node('button',choice('Réessayer','Retry'),'button')
        retry.onclick = library
        $('results').replaceChildren(node('p',choice('Fiches indisponibles.','Rules unavailable.'),'note'),retry)
      }
      document.head.append(script)
      return
    }
    if (!keywords) keywords = new Map(records.map(row=>{
      const id = row[0]
      const fields = globalThis.reference[id]?.flat() || []
      return [row,fold([...row,...families[group(row)],...cases[id],...fields].join(' '))]
    }))
    $('q').placeholder = choice('Rechercher un principe','Search principles or tools')
    $('q').setAttribute('aria-label',$('q').placeholder)
    $('filters').setAttribute('aria-label',choice('Familles','Families'))
    $('filters').replaceChildren(...Object.entries({'':['Tout','All'], ...families}).map(([key,labels])=>{
      const chip = node('button',pair(labels),'chip')
      chip.dataset.key = key
      chip.append(node('span'))
      chip.onclick = ()=>{
        family = key
        filter()
        chip.scrollIntoView({block:'nearest',inline:'nearest'})
      }
      return chip
    }))
    filter()
    const active = $('filters').querySelector('[aria-pressed=true]')
    if (active) $('filters').scrollLeft = active.offsetLeft - $('filters').offsetLeft
    fadeFilters()
  }
  function preview(show) {
    $('manual').hidden = !show
    $('preview').setAttribute('aria-expanded',String(show))
    $('preview').textContent = show ? choice('Masquer','Hide') : choice('Aperçu','Preview')
  }
  function updateBrief() {
    const ids = plans[task].ids.filter(id=>selected.has(id))
    $('message').textContent=''
    $('checks').textContent = choice('Contrôles','Checks')+' · '+ids.length+' / '+plans[task].ids.length
    $('manual').value = ids.length ? brief(task,lang,ids) : ''
    $('copy').disabled = $('preview').disabled = !ids.length
    if (!ids.length) preview(false)
    const cli = node('code','node brief.js '+task+(lang ? '' : ' --fr'))
    $('cli').replaceChildren(choice('Sélection initiale en ligne de commande · ','Default checks in the terminal · '),cli)
  }
  function taskList() {
    $('task').replaceChildren(...Object.entries(plans).map(([k,v])=>new Option(pair(v.title),k)))
    $('task').value = task
    $('goal').textContent = pair(plans[task].goal)
    $('shortlist').replaceChildren(...plans[task].ids.map(id=>{
      const r = byId.get(id), el = node('label',null,'pick'), box = node('input')
      box.type='checkbox'
      box.checked=selected.has(id)
      box.onchange=()=>{
        if(box.checked) selected.add(id)
        else selected.delete(id)
        updateBrief()
      }
      const text = node('span')
      text.append(node('strong',r[1+lang]+' ('+r[3+lang]+')'),node('span',r[7+lang]))
      el.append(box,text)
      return el
    }))
    $('manual').setAttribute('aria-label',choice('Consignes à copier','Brief to copy'))
    updateBrief()
    preview(false)
  }
  $('reset').onclick = $('task').onchange = ()=>{
    task = $('task').value
    selected = new Set(plans[task].ids)
    taskList()
    syncLink()
  }
  $('preview').onclick = ()=>preview($('manual').hidden)
  $('copy').onclick = async ()=>{
    try {
      await navigator.clipboard.writeText($('manual').value)
      $('message').textContent=choice('Brief copié.','Brief copied.')
    } catch {
      preview(true)
      $('manual').focus()
      $('manual').select()
      $('message').textContent=choice('Copie le texte sélectionné.','Copy the selected text.')
    }
  }
  let resetCopy
  function installOption(id,row,text) {
    const prompt = id==='prompt'
    const area = node('div',null,'install-option')
    const content = node('code',text)
    content.id = id
    const button = node('button',prompt ? choice('Copier le prompt','Copy prompt') : choice('Copier git clone','Copy git clone'),prompt?'primary':'button')
    button.id = 'copy-'+id
    const initial = button.textContent
    const toggle = node('button',null,'disclose')
    toggle.setAttribute('aria-controls',id)
    function reveal(open) {
      content.hidden = !open
      toggle.setAttribute('aria-expanded',String(open))
      toggle.textContent = open ? choice('Masquer','Hide') : prompt ? choice('Voir le prompt','View prompt') : choice('Voir la commande','View command')
    }
    reveal(false)
    toggle.onclick = ()=>reveal(content.hidden)
    const status = node('p',null,'copy-status')
    status.setAttribute('role','status')
    function clearPrevious() {
      resetCopy?.()
      resetCopy = ()=>{
        button.classList.remove('done')
        button.textContent = initial
        status.textContent = ''
      }
    }
    button.onclick = async ()=>{
      try {
        await navigator.clipboard.writeText(text)
        if (!area.isConnected) return
        clearPrevious()
        button.classList.add('done')
        button.textContent = prompt ? choice('Prompt copié ✓','Prompt copied ✓') : choice('git clone copié ✓','git clone copied ✓')
        status.classList.add('sr')
        status.textContent = prompt ? choice('Prompt copié. Colle-le dans Claude Code ou Codex.','Prompt copied. Paste it into Claude Code or Codex.') : choice('Commande copiée. Lance-la à la racine de ton projet.','Command copied. Run it from your project root.')
        $('creator').classList.add('copied')
      } catch {
        if (!area.isConnected) return
        clearPrevious()
        status.classList.remove('sr')
        button.classList.remove('done')
        button.textContent = initial
        reveal(true)
        const selection = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents(content)
        selection.removeAllRanges()
        selection.addRange(range)
        status.textContent = choice('Copie le texte sélectionné.','Copy the selected text.')
      }
    }
    const tools = node('div',null,'copy-actions')
    tools.append(button,toggle)
    area.append(node('h2',pair(row)),node('p',row[2+lang],'muted'),tools,status,content)
    return area
  }

  function installation() {
    resetCopy = null
    const [title,intro,prompt,manual] = chapters.start
    const github = 'https://github.com/RedaHamouche/mobile-app-harness'
    const repo = link(choice('Dépôt GitHub ↗','GitHub repo ↗'),github)
    const readme = link(choice('Lire le README ↗','Read the README ↗'),docs+choice('README.fr.md','README.md'))
    repo.id='repo'
    readme.id='readme'
    const links = node('div',null,'install-links')
    links.append(repo,readme)
    const box = node('div',null,'setup panel')
    const git = installOption('clone',manual,globalThis.install.clone)
    git.append(links)
    box.append(installOption('prompt',prompt,pair(globalThis.install.prompts)),git)
    const creator = node('div',null,'creator')
    creator.id = 'creator'
    const byline = node('div')
    byline.append(node('h2','Reda Hamouche'),node('p',choice('Suis les prochains ajouts au kit et les bugs qui les ont inspirés.','Follow along for new rules and the bugs that inspired them.'),'muted'))
    const follow = link(choice('Suivre @reda_spliz','Follow @reda_spliz'),'https://x.com/reda_spliz','button')
    follow.id='follow'
    follow.target='_blank'
    follow.rel='noopener noreferrer'
    creator.append(byline,follow)
    const resources = node('div',null,'resource')
    resources.append(link(choice('Les 128 principes','All 128 principles'),'#principles'),
      link(choice('Préparer un brief','Build a brief'),'#brief'),
      link(choice('Procédure d’installation ↗','Setup instructions ↗'),docs+choice('SETUP.fr.md','SETUP.md')))
    $('reader').replaceChildren(node('h1',pair(title)),node('p',pair(intro),'intro'),box,creator,resources)
  }
  function chapter() {
    if (page==='start') return installation()
    const [name,intro,...rows] = chapters[page]
    const box = node('div',null,'panel')
    rows.forEach((r,index)=>{
      const row = node('div',null,'entry')
      const title = node('div')
      title.append(node('span',String(index+1).padStart(2,'0'),'caption'),node('h2',r[lang]))
      row.append(title,node('p',r[2+lang]))
      box.append(row)
    })
    $('reader').replaceChildren(node('h1',pair(name)),node('p',pair(intro),'intro'),box)
    if (page==='proof') {
      const links=node('div',null,'resource')
      links.append(link('python3 example/replay.py ↗',docs+'example/replay.py'))
      $('reader').append(links)
    }
    const next = pages[pages.indexOf(page)+1]
    $('reader').append(link((next ? pair(chapters[next][0]) : choice('Préparer un brief','Build a brief'))+' →','#'+(next||'brief'),'next'))
  }
  function render() {
    const hash = location.hash.slice(1)
    page = pages.includes(hash) || hash==='brief' ? hash : (field('q')||field('family')?'principles':'start')
    document.documentElement.lang=choice('fr','en')
    strings.forEach(([n,en])=>n.textContent=choice(n.dataset.fr,en))
    Array.from($('langs').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(lang===i)))
    $('install').href = page==='start' ? '#principles' : '#start'
    if (page==='start') $('install').querySelector('span').textContent=choice('Principes','Principles')
    $('guide').href=docs+choice('guide.fr.md','guide.md')
    $('sources').href=docs+'sources.md'
    $('sections').replaceChildren(...pages.map((key,i)=>{
      const n=link(pair(chapters[key][0]),'#'+key,'navlink')
      n.prepend(node('span',String(i+1).padStart(2,'0')))
      if(key===page) n.setAttribute('aria-current','page')
      return n
    }))
    $('principles').hidden = page!=='principles'
    $('brief').hidden = page!=='brief'
    $('reader').hidden = !$('principles').hidden || !$('brief').hidden
    if (page==='brief') taskList()
    else if(page==='principles') library()
    else chapter()
    document.title='Agent Harness — '+document.querySelector('main section:not([hidden]) h1').textContent
  }
  Array.from($('langs').children).forEach((b,i)=>{
    b.onclick = ()=>{lang=i;syncLink();render()}
  })
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#content') return
    menu(false)
    render()
    window.scrollTo(0,0)
    $('content').focus({preventScroll:true})
  })
  render()
}
