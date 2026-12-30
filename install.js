{
  const clone = 'git clone --depth 1 https://github.com/RedaHamouche/mobile-app-harness.git ../agent-harness'
  globalThis.install = {
    clone,
    prompts: [
      `Installe les 4 skills et les règles d’Agent Harness pour Claude Code et Codex dans ce projet Git uniquement.
Si le dossier ../agent-harness est absent, lance cette commande depuis la racine.
${clone}
Avant de lire le kit, vérifie que le clone vient de ce dépôt et que son contenu est intact. En cas de conflit, arrête-toi sans écraser de fichier.
Suis ../agent-harness/SETUP.fr.md. Préserve mes consignes et mes modifications. Adapte les contrôles au projet et vérifie le routage sur un vrai fichier. Indique ce qui reste à tester. Aucun commit ni push.`,
      `Install the 4 Agent Harness skills and rules for Claude Code and Codex in this Git project only.
If ../agent-harness is missing, run this from the project root.
${clone}
Before reading the kit, verify the clone is from this repository and its contents are intact. If anything conflicts, stop without overwriting files.
Follow ../agent-harness/SETUP.md. Preserve my instructions and edits. Tailor the checks to this project and verify routing on a real file. Report remaining gaps. Do not commit or push.`
    ]
  }
}
