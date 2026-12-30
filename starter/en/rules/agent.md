# Coding agents

<a id="agent1"></a>

## Scope the context

*At the start of every task*

**Guarantee** · Start from the changed path. Read the project contract, local instructions and nearest test. Trace consumers when a contract changes.

**Proof** · Name the decision that shapes your approach and the test that could prove it wrong.

**Example** · A column rename passes repository tests but breaks an older reader. Include that reader in the scope.

**Tools** · AGENTS.md · git grep

<a id="agent2"></a>

## Define done before editing

*Before editing*

**Guarantee** · Specify the intended effect, what must stay unchanged and which system decides. Pick a case that separates a real fix from an apparent success.

**Proof** · Record the input, expected outcome and observation that would reject the change.

**Example** · A queue accepts a job and loses it. Check for the delivered file after a restart, even if the enqueue call succeeded.

**Tools** · Gherkin · test runner

<a id="agent3"></a>

## Protect work in progress

*Before writing in a shared repository*

**Guarantee** · Inspect staged and unstaged changes. Isolate your work and pause conflicting writes if another edit overlaps yours.

**Proof** · Inspect the final diff and verify that pre-existing edits are intact.

**Example** · A translation was staged before your migration. Keep it staged and out of the migration commit.

**Tools** · git status · git diff

<a id="agent4"></a>

## Bound the agent’s authority

*Before an external action*

**Guarantee** · Distinguish reading, local editing and publishing. Check the authorized target and scope before a lasting action.

**Proof** · Report the action actually taken, its target and any pending steps.

**Example** · For a review request, return findings with locations. The working tree must remain unchanged.

**Tools** · git diff · dry run

<a id="agent5"></a>

## Reproduce before fixing

*Reported defect*

**Guarantee** · Reduce the failure to the smallest sequence that fails for the expected reason. Keep the inputs and event order fixed through the repair.

**Proof** · Run the same check and report the observed difference before and after.

**Example** · A missing fixture fails before the calculation. Repair the setup, then reproduce the wrong total.

**Tools** · pytest · Vitest

<a id="agent6"></a>

## Keep the patch focused

*Local change*

**Guarantee** · Change the smallest coherent unit. Separate unrelated cleanup, dependency updates and generated files.

**Proof** · Account for every changed file through the task or its verification.

**Example** · A formatter rewrites an entire module. Remove only your incidental formatting changes before review.

**Tools** · git diff --stat · git add -p

<a id="agent7"></a>

## Isolate parallel work

*Multiple agents*

**Guarantee** · Assign each agent one outcome and a distinct write scope. Give one owner responsibility for merging the shared contract.

**Proof** · Test the combined behavior after integration and identify mismatches between producers and consumers.

**Example** · Two branches pass separately but disagree on time units. A shared contract test must observe the same duration.

**Tools** · git worktree · contract tests

<a id="agent8"></a>

## Scale checks to risk

*During iteration*

**Guarantee** · Run the decisive check during an edit. Widen coverage when dependents are at risk. Reserve full validation for the final batch.

**Proof** · List commands, timings and gaps. Check that two stages do not launch the same expensive suite.

**Example** · Coverage starts a second database. Read the existing test results and count database starts.

**Tools** · time · CI logs

<a id="agent9"></a>

## Separate evidence from simulation

*Every handoff*

**Guarantee** · Separate observed behavior, simulated dependencies and remaining unknowns. Attach a checkable result to each claim.

**Proof** · For each material risk, show an observation on the relevant revision or name the missing check.

**Example** · A fake mailer accepts the message. This proves message construction. Delivery remains unverified.

**Tools** · Test reports · git rev-parse

<a id="agent10"></a>

## Scope durable feedback

*After feedback*

**Guarantee** · Record confirmed rules with date, scope and example. Keep proposed inferences distinct from explicit decisions.

**Proof** · Exercise the intended case and a neighboring case that should remain unaffected.

**Example** · An accounting export needs a decimal comma. Verify that API values stay numeric.

**Tools** · ADR · preferences.md

<a id="agent11"></a>

## Test the guard itself

*New automation*

**Guarantee** · Prepare a failing fixture and a valid one. Verify the guard rejects the first for the right reason and accepts the second.

**Proof** · Show both exit codes and the diagnostic for the offending file.

**Example** · Move the bad fixture into a nested folder. A green check now reveals a path pattern that misses part of the project.

**Tools** · Fixtures · CI

<a id="agent12"></a>

## Tie evidence to a revision

*Before shipping*

**Guarantee** · Check the identity of the tested revision, built artifact and release candidate. Invalidate the result if the inputs changed.

**Proof** · Attach the revision, artifact identifier and skipped checks. Confirm that the inputs stayed stable.

**Example** · A fix lands mid-build. Only the revision actually built may inherit the result.

**Tools** · git rev-parse · CI artifacts
