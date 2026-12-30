# Reading list · Sources

The examples and task selections are editorial choices. Adapt thresholds to the people, devices and networks you support. / Les exemples et les sélections sont des choix éditoriaux. Adapte les seuils aux usages et aux appareils concernés.

## Working with agents · Agents de code

- [Codex · AGENTS.md](https://developers.openai.com/codex/guides/agents-md/)
- [Claude Code · Project instructions and imports](https://code.claude.com/docs/en/memory)

- [Codex · Skills](https://developers.openai.com/codex/skills/) · [Claude Code · Skills](https://code.claude.com/docs/en/skills) · [Agent Skills specification](https://agentskills.io/specification)

### How other projects approach the same problems · Comparaison

| Project · Projet | Practice · Pratique | Here · Dans ce kit |
|---|---|---|
| [Superpowers](https://github.com/obra/superpowers/blob/main/docs/testing.md) | Separate code tests and agent trials · Distinguer tests techniques et essais d’agents | [Router tests](test/route.cjs) + [fresh session](README.md) · [Essai en session neuve](README.fr.md) |
| [Anthropic Skills](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) | Realistic requests and counterexamples · Demandes proches et contre-exemples | Copy about an API versus an API change · Libellé sur une API ou contrat à modifier |
| [GitHub Spec Kit](https://github.github.io/spec-kit/upgrade.html) | Protect local changes during upgrades · Préserver les adaptations locales | [Check previous files](previous.cjs) · Vérifier les anciennes copies |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) | Group related rules and link to detail · Grouper les règles et renvoyer au détail | [Task briefs](starter/en/README.md) · [Briefs par tâche](starter/fr/README.md) |
| [Vercel Skills CLI](https://github.com/vercel-labs/skills) | Install across agent tools · Installer pour plusieurs agents | [Project-only setup](SETUP.md) · [Installation dans le projet](SETUP.fr.md) |

## Design and interaction · Ergonomie et mouvement

- [Nielsen Norman Group · Ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Laws of UX · [Jakob](https://lawsofux.com/jakobs-law/) · [Fitts](https://lawsofux.com/fittss-law/) · [Hick](https://lawsofux.com/hicks-law/) · [Doherty](https://lawsofux.com/doherty-threshold/)
- [Arty Ecom · interaction examples](https://www.tiktok.com/@arty_ecom/video/7718135003506298151) inspired the seven motion experiments and the Fitts, Hick and Doherty checks. / Les sept essais de mouvement et les trois repères Fitts, Hick et Doherty s’inspirent de cette vidéo.
- [Apple · Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) · [W3C · WCAG quick reference for the web](https://www.w3.org/WAI/WCAG22/quickref/)

## APIs and operations · API et exploitation

- [IETF · HTTP semantics, idempotency and preconditions](https://www.rfc-editor.org/rfc/rfc9110.html) · [Problem details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
- [OWASP · API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [Google SRE · Service level objectives](https://sre.google/sre-book/service-level-objectives/)

A successful retry in the local example relies on application logic and a transaction. HTTP alone cannot promise a single business effect. / Dans l’exemple, le rejeu repose sur une règle métier et une transaction. HTTP seul ne garantit pas un effet unique.
