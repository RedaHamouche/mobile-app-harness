// Run the same CLI an agent sees, from a target project outside the kit.
const assert = require('node:assert/strict')
const { spawnSync, execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const kit = path.resolve(__dirname,'..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'agent harness '))
const read = file => fs.readFileSync(file, 'utf8')
const write = (file,text) => fs.writeFileSync(file,text)
function run(cwd, args, expected=0, source=kit) {
  const r=spawnSync(process.execPath,[path.join(source,'setup.cjs'),...args.split(' ').filter(Boolean)],{cwd,encoding:'utf8'})
  assert.equal(r.status,expected,args+'\n'+r.stdout+r.stderr)
  return r.stdout+r.stderr
}
function project(name) {
  const dir=path.join(tmp,name)
  execFileSync('git',['init','-q',dir])
  return dir
}
function snapshot(dir) {
  return Object.fromEntries(fs.readdirSync(dir).filter(x=>x!=='.git').sort().map(name=>{
    const file=path.join(dir,name)
    return [name,fs.statSync(file).isDirectory()?snapshot(file):read(file)]
  }))
}
try {
  // A read-only destination must fail before other files are created.
  if (process.platform!=='win32' && process.getuid()!==0) {
    for (const name of ['CLAUDE.md','.claude']) {
      const dir=project('readonly '+name)
      if (name==='CLAUDE.md') write(dir+'/'+name,'Existing instructions')
      else fs.mkdirSync(dir+'/'+name)
      fs.chmodSync(dir+'/'+name,name==='CLAUDE.md'?0o444:0o555)
      const before=snapshot(dir)
      try {
        assert.match(run(dir,'--apply',1),/writable|EACCES/)
        assert.deepEqual(snapshot(dir),before)
      } finally { fs.chmodSync(dir+'/'+name,0o755) }
    }
  }
  for(const lang of ['en','fr']) {
    const dir=project('new '+lang), args=lang==='fr'?'--fr ':''
    const harness=path.join(dir,'.agent-harness')
    // Preview must work without creating even one file.
    assert.match(run(dir,args),/AGENTS.md/)
    assert.deepEqual(snapshot(dir),{})
    run(dir,args+'--apply')
    assert.deepEqual(Object.keys(snapshot(dir)),['.agent-harness','.agents','.claude','AGENTS.md','CLAUDE.md'])
    for (const file of ['route.cjs','routes.json','LICENSE']) {
      assert.equal(read(harness+'/'+file),read(kit+'/starter/'+lang+'/'+file))
    }
    const skills=snapshot(kit+'/starter/'+lang+'/skills')
    assert.deepEqual(Object.keys(skills),['harness-api','harness-debug','harness-review','harness-ui'])
    for (const agent of ['.agents','.claude']) {
      for (const [name,source] of Object.entries(skills)) {
        assert.equal(read(dir+'/'+agent+'/skills/'+name+'/SKILL.md'),source['SKILL.md'])
      }
    }
    assert.ok(!fs.existsSync(harness+'/skills'))
    assert.match(read(dir+'/AGENTS.md'),/\.agent-harness\/workflow.md/)
    assert.match(read(dir+'/CLAUDE.md'),/@\.agent-harness\/workflow.md/)
    const files=snapshot(harness)
    assert.equal(Object.keys(files.rules).length,15)
    assert.equal(Object.keys(files.briefs).length,14)
    assert.equal(Object.values(files.rules).join('\n').match(/^## /gm).length,128)
    assert.match(files.briefs['write.md'],lang==='fr'?/Idempotence/:/Idempotency/)
    assert.doesNotMatch(files.briefs['copy.md'],/Idempoten/)
    assert.match(run(dir,args+'--check',1),/project.md/)
    write(harness+'/project.md',files['project.md'].replace('<!-- setup:pending -->',''))
    assert.match(run(dir,args+'--check',1),/project.md/)
    const pending=files['project.md'].replace('<!-- setup:pending -->','').replace(/^## .+$/gm,'$&\n\nTODO')
    write(harness+'/project.md',pending)
    assert.match(run(dir,args+'--check',1),/project.md/)
    write(harness+'/project.md','# TODO')
    assert.match(run(dir,args+'--check',1),/project.md/)
    for (const hint of ['TODO', '- [ ] TODO', 'À compléter', '<!-- description -->']) {
      write(harness+'/project.md', '# Local\n## Context\nDocs only.\n## Paths\nREADME.md → copy\n## Commands\n'+hint+'\n')
      assert.match(run(dir,args+'--check',1),/project.md/)
    }
    const notes='# Local\n## Context\nDocs only.\n## Paths\nREADME.md → copy\n## Commands\nNo test script found in root.\n'
    write(harness+'/project.md',notes)
    run(dir,args+'--check')
    const table='| Path | Risk | Brief | Families |\n|---|---|---|---|\n| docs/ | labels | `copy` | ui |'
    const mapped=notes.replace('README.md → copy',table)
    write(harness+'/project.md',mapped.replace('`copy`','`coppy`'))
    assert.match(run(dir,args+'--check',1),/project.md.*brief/)
    write(harness+'/project.md',mapped.replace(' ui |',' network11, misc1 |'))
    assert.match(run(dir,args+'--check',1),/project.md.*rule/)
    write(harness+'/project.md',mapped+'| docs/API.md | . | auth | CI | found |\n')
    const route=execFileSync(process.execPath,['.agent-harness/route.cjs','--path','docs/API.md'],{cwd:dir,encoding:'utf8'})
    assert.match(route,/briefs\/copy\.md/)
    write(harness+'/preferences.md', '# Keep our decisions\n')
    const saved=snapshot(dir)
    run(dir,args+'--check')
    run(dir,args+'--apply')
    assert.deepEqual(snapshot(dir),saved)
    // A second import outside the managed block must never be silently accepted.
    const claude=read(dir+'/CLAUDE.md')
    write(dir+'/CLAUDE.md',claude+'\n@.agent-harness/workflow.md\n')
    assert.match(run(dir,args+'--check',1),/CLAUDE.md/)
    assert.match(run(dir,args+'--apply',1),/CLAUDE.md/)
    write(dir+'/CLAUDE.md',claude)
    write(dir+'/.gitignore','.agent-harness/\n')
    assert.match(run(dir,args+'--check',1),/ignored.*\.agent-harness/i)
    write(dir+'/.gitignore','')
    // An edited local rule must survive a re-install, missing files must be reported.
    write(harness+'/rules/api.md','Custom API contract')
    assert.match(run(dir,args+'--apply',1),/api.md/)
    assert.equal(read(harness+'/rules/api.md'),'Custom API contract')
    write(harness+'/rules/api.md',files.rules['api.md'])
    fs.unlinkSync(harness+'/briefs/bug.md')
    assert.match(run(dir,args+'--check',1),/bug.md/)
  }

  const dir=project('existing')
  write(dir+'/AGENTS.md','# Project\r\nKeep my rules')
  write(dir+'/CLAUDE.md','Own policy\n')
  write(dir+'/project.md','Personal notes\n')
  execFileSync('git',['add','AGENTS.md'],{cwd:dir})
  const staged=()=>execFileSync('git',['diff','--cached'],{cwd:dir,encoding:'utf8'})
  const before=staged()
  run(dir,'--apply')
  assert.equal(staged(),before)
  assert.ok(read(dir+'/AGENTS.md').startsWith('# Project\r\nKeep my rules\r\n'))
  assert.ok(read(dir+'/CLAUDE.md').startsWith('Own policy\n'))
  assert.equal(read(dir+'/project.md'),'Personal notes\n')
  const saved=snapshot(dir)
  run(dir,'--apply')
  assert.deepEqual(snapshot(dir),saved)
  assert.match(run(dir,'--apply --fr',1),/workflow.md|README.md/)
  assert.deepEqual(snapshot(dir),saved)
  assert.match(run(kit,'--apply',1),/kit/)
  assert.match(run(tmp,'--apply',1),/Git/)
  run(dir,'--apply --check',1)
  run(dir,'--aply',1)
  const nested = project('nested')
  execFileSync('git',['init','-q',nested+'/.claude'])
  assert.match(run(nested,'--apply',1),/nested/i)
  assert.ok(!fs.existsSync(nested+'/.agents'))
  assert.ok(!fs.existsSync(nested+'/.claude/skills'))
  const unsafe=['CLAUDE.md','.agent-harness','.agent-harness/rules','.agents','.claude','.claude/skills','.agents/skills','.claude/skills/harness-ui']
  for (const [i,name] of unsafe.entries()) {
    const target=project('link '+i)
    const danger=path.join(target,name)
    fs.mkdirSync(path.dirname(danger),{recursive:true})
    fs.symlinkSync(dir,danger,'dir')
    run(target,'--apply',1)
    assert.ok(!fs.existsSync(target+'/AGENTS.md'))
    assert.deepEqual(snapshot(dir),saved)
  }
  for (const [i,ignored] of ['.agent-harness/', '.claude/skills/', '.agents/skills/harness-api/SKILL.md', 'CLAUDE.md'].entries()) {
    const target=project('ignored '+i)
    write(target+'/.gitignore',ignored+'\n')
    const before=snapshot(target)
    assert.match(run(target,'--apply',1),/ignored/i)
    assert.deepEqual(snapshot(target),before)
  }
  const shared=project('shared skills')
  fs.mkdirSync(shared+'/.agents/skills',{recursive:true})
  fs.mkdirSync(shared+'/.claude')
  fs.symlinkSync('../.agents/skills',shared+'/.claude/skills','dir')
  run(shared,'--apply')
  assert.ok(fs.lstatSync(shared+'/.claude/skills').isSymbolicLink())
  assert.ok(fs.existsSync(shared+'/.claude/skills/harness-review/SKILL.md'))
  assert.match(run(shared,''),/0 files/)
  const collision=project('local skill')
  fs.mkdirSync(collision+'/.claude/skills/harness-ui',{recursive:true})
  write(collision+'/.claude/skills/harness-ui/SKILL.md','Our own skill')
  const local=snapshot(collision)
  assert.match(run(collision,'--apply',1),/harness-ui/)
  assert.deepEqual(snapshot(collision),local)

  // Upgrade two shipped editions offline, including both installations of each skill.
  const source=path.join(tmp,'upgrade fixture')
  fs.mkdirSync(source)
  fs.cpSync(kit+'/starter',source+'/starter',{recursive:true})
  for(const file of ['setup.cjs','previous.cjs','route.cjs']) fs.copyFileSync(kit+'/'+file,source+'/'+file)
  const digest=text=>require('node:crypto').createHash('sha256').update(text).digest('hex')
  const previous=require('../previous.json')
  for(const lang of ['en','fr']) {
    const args=lang==='fr'?'--fr ':''
    const dir=project('upgrade '+lang)
    run(dir,args+'--apply')
    const harness=dir+'/.agent-harness'
    write(harness+'/preferences.md','Our choices')
    write(harness+'/project.md','Our local notes')
    const router=harness+'/route.cjs'
    const crlf=text=>text.replace(/\r?\n/g,'\r\n')
    write(router,crlf(read(router)))
    const expected=snapshot(dir)
    const references=['README.md','workflow.md','route.cjs','routes.json','rules/privacy.md',
      'briefs/agent.md','skills/harness-api/SKILL.md']
    const history={}
    for(const [i,name] of references.entries()) {
      assert.ok(Array.isArray(previous[lang][name]) && previous[lang][name].length,name)
      const versions=[1,2].map(v=>lang+' '+name+' edition '+v+'\n')
      history[name]=versions.map(digest)
      const roots=name.startsWith('skills/') ? [dir+'/.claude',dir+'/.agents'] : [harness]
      const old=versions[i%2]
      for(const root of roots) write(root+'/'+name,name==='route.cjs'?crlf(old):old)
    }
    write(source+'/previous.json',JSON.stringify({[lang]:history}))
    const original=snapshot(dir)
    assert.match(run(dir,args,0,source),/update .*workflow\.md/)
    assert.deepEqual(snapshot(dir),original)
    const shipped=read(router)
    write(router,shipped+'// project-specific change')
    const edited=snapshot(dir)
    assert.match(run(dir,args+'--apply',1,source),/route\.cjs/)
    assert.deepEqual(snapshot(dir),edited)
    write(router,shipped)
    run(dir,args+'--apply',0,source)
    assert.deepEqual(snapshot(dir),expected)
    assert.match(run(dir,args,0,source),/0 files/)
  }
  const override=project('override')
  write(override+'/AGENTS.override.md','Custom scope')
  run(override,'--apply')
  assert.match(read(override+'/AGENTS.override.md'),/^Custom scope[\s\S]*\.agent-harness\/workflow.md/)
  assert.ok(!fs.existsSync(override+'/AGENTS.md'))
  const conflict=project('conflict')
  fs.mkdirSync(conflict+'/.agent-harness')
  write(conflict+'/.agent-harness/preferences.md','Our existing notes')
  run(conflict,'--apply',1)
  assert.deepEqual(snapshot(conflict),{'.agent-harness':{'preferences.md':'Our existing notes'}})
  console.log('OK · setup · preview, FR/EN, existing work, repeat runs, conflicts, symlinks, verification')
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}
