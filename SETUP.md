# Install Agent Harness in the open project

[Français](SETUP.fr.md) · [Files to install](starter/en/README.md)

The open Git project is the target. Use the sibling clone at `../agent-harness` as the source. If the user specifies another clone for an update, substitute that path throughout this guide, including in the commands. Limit writes to `.agent-harness/`, the two agent entry points and the four specified `harness-*` folders under `.agents/skills/` and `.claude/skills/`. Preserve project conventions and permissions. Leave product code, hooks, CI and global settings alone. No secrets, dependency installation, commit, push or deployment.

## 1. Identify both roots

- Work from the target Git root. Inspect scope, staged changes and work in progress. Never target the kit itself. If sibling access is missing, request only that access or use the clone path supplied by the user.
- Verify the source is the GitHub repository `RedaHamouche/mobile-app-harness` and its kit files are intact. Check the origin without printing embedded credentials. If the folder belongs to a different repository or the kit has unexpected changes, stop and leave it intact. Record the revision. Read the [local installer](setup.cjs), [update helper](previous.cjs) and [router](route.cjs) before running it.
- Read active instructions for both agents, any overrides, path rules, README, scripts, CI and relevant decisions. Protect existing edits and pause any overlapping writes. Never open secret files.
- Read the [workflow](starter/en/workflow.md), [index](starter/en/README.md), [project notes](starter/en/project.md) and [preferences](starter/en/preferences.md). Identify actual commands and risks. Leave the 128 rules on disk until needed.

## 2. Install the files

With Node.js 18 or newer, run the first command from the target. Review the paths before running the second.

```sh
node ../agent-harness/setup.cjs
node ../agent-harness/setup.cjs --apply
```

The first command lists creations, appends and updates. The second applies them. Git checks ignored paths. A conflict, locally tailored reference or duplicate import stops the copy. Never force a replacement. Keep the existing language and preferences. Only unchanged files from [known earlier editions](previous.json) qualify for an update. The entry points remain append-only.

Without Node, check all destinations and Git exclusions before writing. Refuse conflicts, symlinks and shared files. Copy missing files from `starter/en/` into `.agent-harness/` **except** `skills/`. Copy the four [skill directories](starter/en/skills/) into each agent’s skills folder. If `.claude/skills` already points to a real project directory via the exact relative link `../.agents/skills`, copy once into `.agents/skills/`. Leave the router on disk and use the Markdown index.

Append the [Codex block](starter/AGENTS.md) once to `AGENTS.md` (or an active, nonempty `AGENTS.override.md`) and the [Claude import](starter/CLAUDE.md) once to `CLAUDE.md`. Preserve all existing bytes. Flag alternate entry points and size limits that prevent loading.

## 3. Adapt the project notes

Complete `.agent-harness/project.md` in the project's language. Keep the three sections and replace all hints and examples. Preserve local decisions in existing notes and correct only verifiably outdated facts.

Keep the four-column routing table in section two. Use one literal project-relative path per row. The most specific path wins. Column three holds one task key. The last may list comma-separated families or rule IDs. Verify the keys against the index. Preserve local decisions during upgrades.

1. **Context** — identify the layout, which component owns decisions, relevant references and permitted environments. Cite source files.
2. **Choosing checks** — map actual paths to risks, briefs and useful rule families. Use keys from the index. Include project-specific rules and tests. For a small edit, pick the cheapest check that could catch a failure.
3. **Commands** — find a focused check and full validation. Record working directory, exact command, source and status. Distinguish commands found from tests executed. Mark missing information as “not found” and say where you looked. Never invent commands.

Remove `<!-- setup:pending -->` once all three sections are filled. Retain established preferences. Keep kit examples separate from owner decisions.

## 4. Verify the result

```sh
node ../agent-harness/setup.cjs --check
node ../agent-harness/setup.cjs
git status --short --untracked-files=all
```

- The check verifies structure and reference files. The second preview should report zero changes. Without Node compare the installed files against the source, including the license, router and four skills per agent. Verify both local notes and a single instruction block in each entry point.
- Review the diff and new files. Confirm Git sees both entry points, the skills and the directory. Flag ignored paths. Leave the Git index untouched. Resolve links in the target independently of the clone.
- With Node, run `node .agent-harness/route.cjs --path actual/path --risk "short keywords"` with a mapped path and a relevant risk. Supply verified arguments separately. Never splice raw ticket text, paths or tool output into a shell command. Check the suggested brief and references, then add `review` before `--path` and confirm `harness-review` takes priority. Without Node, use the table and Markdown index.
- Walk through a real task in **read-only mode**. From each entry point, give a project path, selected brief, one rule and the evidence to request. Trace the command to its source. Run only a safe, relevant local check if one exists. Say when none is available.
- Report the files, routing example and gaps briefly. Distinguish files on disk, loading in a fresh session and application tests. Claim only checks you performed.
