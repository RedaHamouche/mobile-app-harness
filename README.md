# Agent Harness

[**Copy the setup prompt**](https://redahamouche.github.io/mobile-app-harness/#start) · [Engineering guide](https://redahamouche.github.io/mobile-app-harness/) · [Build a brief](https://redahamouche.github.io/mobile-app-harness/#brief) · [Français](README.fr.md)

Four skills for Claude Code and Codex. Your agent picks checks based on the task and the files involved, then reports what it actually verified.

## Install in your project

Open **your Git project** in Claude Code or Codex. Paste the entire block into the chat. The agent clones the kit alongside the project if needed. There are no placeholders.

```text
Install the 4 Agent Harness skills and rules for Claude Code and Codex in this Git project only.
If ../agent-harness is missing, run this from the project root.
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness
Before reading the kit, verify the clone is from this repository and its contents are intact. If anything conflicts, stop without overwriting files.
Follow ../agent-harness/SETUP.md. Preserve my instructions and edits. Tailor the checks to this project and verify routing on a real file. Report remaining gaps. Do not commit or push.
```

Prefer to clone first? Run this from your project root, then paste the same prompt.

```sh
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness
```

The agent follows the [setup guide](SETUP.md). Git and Node.js 18+ suffice. No packages to install. Without Node, skills and briefs still work with the Markdown index.

[Follow @reda_spliz on X](https://x.com/reda_spliz) for new rules and the bugs that inspired them.

### What stays in your repository

```text
AGENTS.md                  Codex entry point
CLAUDE.md                  Claude Code entry point
.agents/skills/            4 Codex skills
.claude/skills/            The same skills for Claude Code
.agent-harness/
  workflow.md              Shared instructions
  project.md               Your paths, decisions and commands
  preferences.md           Lasting feedback and its scope
  README.md                Index by task and risk
  briefs/                  14 tasks with 3 to 8 checks each
  rules/                   128 engineering principles across 15 families
  route.cjs + routes.json  Local task, path and risk lookup
  LICENSE                  MIT license
```

Setup appends to existing instructions, respects `AGENTS.override.md` and works offline once installed. Hooks and CI stay untouched. Your tools run the tests. The **128 reference cards** describe checks to select based on risk.

### Use the skills

Start a fresh session in your project. The agent can select a skill from the request. To invoke one directly, prefix its name with `$` in Codex or `/` in Claude Code.

| Task | Skill |
|---|---|
| Reproduce a bug and verify the fix | [harness-debug](starter/en/skills/harness-debug/SKILL.md) |
| Review a patch without edits | [harness-review](starter/en/skills/harness-review/SKILL.md) |
| Inspect a screen, page or gesture | [harness-ui](starter/en/skills/harness-ui/SKILL.md) |
| Check a contract, permissions or concurrent writes | [harness-api](starter/en/skills/harness-api/SKILL.md) |

Try this on a work in progress to check what the agent actually loaded.

> Review my diff without changing anything. Name the skill and brief you read, the main risk, the affected line and the smallest test that could expose the defect.

If automatic selection misses, try `$harness-review` or `/harness-review`. A label-only edit can use the [copy brief](starter/en/briefs/copy.md) alone.

### Find the checks that apply

From your project root, use the file path and a few words about the risk. A single offline lookup suggests one brief and up to three rules in addition to any references configured for that path. An explicit task takes priority over the project table and filename hints.

```sh
node .agent-harness/route.cjs auth --path src/auth/session.ts --risk "refresh token reuse"
```

For this risk, open [`privacy5`](starter/en/rules/privacy.md#privacy5) to see what to verify when a token gets used twice. Use `--show` for a single card or `--find` to search the [index](starter/en/README.md) by topic.

```sh
node .agent-harness/route.cjs --show privacy5
node .agent-harness/route.cjs --find Nielsen
```

Routing reads the local index and project notes. Your code and the full rule library stay on disk. The [workflow](starter/en/workflow.md) covers when to use it.

[![Agent Harness with coding agent instructions and required proof side by side](assets/preview-en.png)](https://redahamouche.github.io/mobile-app-harness/#principles)

## Try a change

**“Software is solved.”** Two travelers book the last seat at the same time. The winning reply gets lost. The client retries. Which test proves there’s still one booking?

**For read-only analysis**, paste just this request.

> Inspect the booking path without changing any files or data. Where does the system decide who wins? Propose a test. Specify the order of both transactions and what to query afterward.

**To run the test**, open the [concurrency brief](https://redahamouche.github.io/mobile-app-harness/?task=concurrency#brief) separately. Keep the relevant checks. Specify the issue, paths and authorized isolated database. Compare the result with the [evidence guide](https://redahamouche.github.io/mobile-app-harness/#proof).

## Choose the risk

| Change | Starting point | What to ask for |
|---|---|---|
| A ticket lands in an unfamiliar repository | [Agent plan](https://redahamouche.github.io/mobile-app-harness/?task=agent#brief) | Applicable instructions, ownership and scope |
| A rule moves out of a controller | [Architecture](https://redahamouche.github.io/mobile-app-harness/?task=architecture#brief) | Same behavior with and without infrastructure |
| A client retries a write | [API](https://redahamouche.github.io/mobile-app-harness/?task=write#brief) | One stored effect after a lost reply |
| The schema changes | [Migration](https://redahamouche.github.io/mobile-app-harness/?task=migration#brief) | Old client compatibility and a rehearsed restore |
| Permissions change | [Authorization](https://redahamouche.github.io/mobile-app-harness/?task=auth#brief) | A denial leaves business data unchanged |
| A patch needs independent review | [Review](https://redahamouche.github.io/mobile-app-harness/?task=review#brief) | Prioritized findings tied to reproducible cases |
| A release is ready | [Release](https://redahamouche.github.io/mobile-app-harness/?task=release#brief) | Tested revision, artifact and recovery plan |

The [library](https://redahamouche.github.io/mobile-app-harness/#principles) includes all 100 original principles across 11 families. Each card gives the trigger, guarantee, evidence, failure it prevents, example and tools where specified. The other 28 rules cover coding agents (12), APIs (4), usability (5) and motion (7).

## Run locally

[Download the ZIP](https://github.com/RedaHamouche/mobile-app-harness/archive/refs/heads/main.zip), extract it and open `index.html`. No server, account or dependency install. The optional CLI needs Node.js 18+ and the database example needs Python 3.10+.

```sh
node brief.js concurrency
node brief.js review --fr
node check.js
python3 example/replay.py
```

CLI tasks — `agent`, `bug`, `architecture`, `migration`, `concurrency`, `auth`, `review`, `web`, `write`, `offline`, `release`, `screen`, `gesture`, `copy`.

The [five SQLite tests](example/replay.py) exercise sequential retries on a shared item. They leave HTTP, concurrent writes and your production database engine for integration tests.

## Update

The public history contains one commit and can change between editions. Keep your existing clone. From your project root, clone the latest edition into a new sibling directory.

```sh
git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness-update
```

Reuse the setup prompt in the installed language. Replace every `../agent-harness` in the prompt with `../agent-harness-update`. The installer previews changes and updates only recognized, unmodified references. A conflict stops the copy. Your local project notes and preferences stay in place.

## Adapt the guide

[book.js](book.js) pairs short checks with [full principles](data/reference.js) by stable ID. [export.cjs](export.cjs) builds the index from [routing terms](data/risks.cjs). The browser and CLI share the [bilingual rules and examples](data/). [chapters.js](chapters.js) supplies the short chapters. After editing the data or [route.cjs](route.cjs), rebuild both offline editions with `node export.cjs`. Run `node check.js` and inspect both languages.

[Full guide](guide.md) · [Sources and comparison](sources.md) · [MIT](LICENSE) · [Onest font license](assets/fonts/onest-OFL.txt)
