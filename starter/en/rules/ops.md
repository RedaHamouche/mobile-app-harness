# Delivery & operations

<a id="ops1"></a>

## Independent diff review

*Any merge into the main branch*

**Guarantee** · Every change is reviewed by someone who did not write it, a human or a fresh agent, security included. The main branch is protected: no merge without green checks and a review.

**Proof** · A direct push to the main branch is refused. The review leaves a trace in the pull request.

**What can go wrong** · The agent that wrote the code reviews it and finds it correct: it cannot see what it did not imagine.

**Example** · A second agent gets the diff without the conversation that produced it, and flags a route that does not check the object's owner.

**Tools** · GitHub or GitLab protected branches, a CODEOWNERS file, code review by a separately launched agent, Semgrep in CI.

**Independent review · Cross-cutting or sensitive change** · Review the diff against the scenario and constraints. Form your own assessment before comparing it with the author’s. Tie each finding to a file, line and reproducible case. Name any paths left unchecked.

**Test case** · Give the reviewer a field rename diff and an older test client. They catch the broken read and include the command that reproduces it.

**Test tools** · Git · Pact

<a id="ops2"></a>

## Staged promotion

*Any production release*

**Guarantee** · Production only moves forward through a deliberate action, with the exact version that was tried in staging. You know at any moment which version is running.

**Proof** · The production version can be read with one command and matches the one that was tried.

**What can go wrong** · One version gets tested, another one built in the meantime gets deployed. The bug comes from the commit that slipped in between.

**Example** · The main branch deploys to staging. Production then receives the same image or artifact, referenced by its digest, without a new build.

**Tools** · GitHub Actions, separate environments at the hosting provider (Railway, Vercel), TestFlight and the Google Play internal track.

**Promotion from staging · Production release candidate** · Test the production candidate in staging. Separate environment settings and respect release permissions. Compare the immutable IDs of the tested artifact and the release candidate. Block promotion on any mismatch.

**Test case** · In a local rehearsal, swap the tested package for a rebuild of the same commit with different contents. The promotion check rejects the second package.

**Test tools** · Docker · Git

<a id="ops3"></a>

## Reproducible environment

*Developer machine, CI, new team member*

**Guarantee** · The whole local stack (database, cache, queue, mocked third-party services) starts with one command, in the same versions as production. Language and tool versions are pinned in the repository.

**Proof** · A fresh machine runs the app and its tests by following the README, without help.

**What can go wrong** · "Works on my machine." A different Node version, an older local Redis, and a bug nobody can reproduce.

**Example** · `docker compose up` starts Postgres, Redis and the API. The `.nvmrc` file pins Node 22, and the `packageManager` field, enforced by Corepack, pins the Yarn version.

**Tools** · Docker Compose, Dev Containers, `.nvmrc` or `.tool-versions` (asdf, mise), Corepack (turned on with `corepack enable`, and installed separately from Node 25 on).

**Reproducible environment · Environment setup** · Pin tool and SDK versions. Document one setup command for a clean checkout. Install locked dependencies in a fresh environment. Run the tests without extra manual setup.

**Test case** · Start from a clean copy without a global build tool. The documented command must build the project with the versions pinned in the repository.

**Test tools** · Docker · pnpm

<a id="ops4"></a>

## Production image

*Any service deployed as a container*

**Guarantee** · The image is built once per commit, then the same image moves from staging to production: only the configuration changes. A minimal multi-stage image that runs without admin rights, with no secret inside, and a health check.

**Proof** · The digest of the image in production is the one that was tested. An image scan finds no critical flaw, and no secret shows up in its layers.

**What can go wrong** · The image is rebuilt for production: a dependency moved in the meantime and what runs is no longer what was tested. Or a key copied during the build stays readable in an image layer.

**Example** · One stage builds the code, the next copies only the output into a small image, runs the service as the `node` user and exposes `/health`.

**Tools** · Multi-stage Dockerfile, distroless or alpine base images pinned by digest, Trivy or Docker Scout for scanning, hadolint to lint the Dockerfile.

**Production image · Containerized service delivery** · Separate build and runtime stages. Keep only required files and run the service without administrative privileges. Start the final image. Check the process identity, health response and absence of build tools.

**Test case** · Run the final image without mounting the repository. The health endpoint responds and the service finds its templates without the source directory.

**Test tools** · Docker · curl

<a id="ops5"></a>

## Infrastructure as code

*New service, variable, domain, database*

**Guarantee** · Services, environments, domains, databases and scheduled jobs are described in versioned files and reviewed like code. Nothing important exists only in a web console.

**Proof** · The staging environment can be recreated from the repository. A gap between the description and reality is detected.

**What can go wrong** · The setting that made production work was done by hand a year ago. Nobody knows which one, and the new environment does not work.

**Example** · `fly.toml` or `railway.json` describes the service, its start command and its health check. Variable names are listed in `.env.example`, values stay in the secret store.

**Tools** · Terraform or OpenTofu, Pulumi, the host's config files (`fly.toml`, `railway.json`, `vercel.json`).

**Versioned infrastructure · Infrastructure change** · Declare the change in the repository without secrets. Review the plan before applying it. Apply the plan in an authorized test environment. Confirm that the next plan proposes no changes.

**Test case** · Change a test queue timeout outside the repository. The plan identifies that exact drift and returns to zero changes after reconciliation.

**Test tools** · Terraform · LocalStack

<a id="ops6"></a>

## Preview environment

*Pull request that changes visible behavior*

**Guarantee** · Each pull request can be deployed to a throwaway environment, with its own demo data, to be tried before merge. It disappears when closed.

**Proof** · The preview link is in the pull request. It has no access to any production data or secret.

**What can go wrong** · Review happens on the code alone. The interface flaw is only seen after merge, once in staging.

**Example** · A pull request opens `pr-142.app.example.com` with a database filled by the seed script, deleted on merge.

**Tools** · Vercel or Netlify preview deployments, Railway or Render pull request environments, database branching (Neon, Supabase).

**Ephemeral environment · Parallel branch testing** · Isolate each branch’s resources and synthetic data. Automate cleanup after testing. Close one test environment. Verify that its resources disappear and the other branch retains its data.

**Test case** · Create two temporary databases with the same order ID and different totals. Remove the first and verify the second retains its total.

**Test tools** · Docker Compose · PostgreSQL

<a id="ops7"></a>

## Rehearsed rollback

*Any deployment*

**Guarantee** · The rollback action and its delay are known for each surface. An app published on a store cannot be recalled (see "Irreversible release"), and a database migration stays applied after the code is rolled back.

**Proof** · Rollback run once in staging, with the old code on the new schema.

**What can go wrong** · The deployment breaks production, and that is when you find out that rolling back requires a procedure nobody has ever done.

**Example** · Server: redeploy the previous version in two minutes. Mobile: turn the feature off with a remote switch while waiting for the fix.

**Tools** · Redeploying the previous version at the hosting provider (Railway, Vercel). Feature flags to switch off without redeploying.

**Rollback rehearsal · Schema change** · Keep the schema compatible with both versions. Rehearse rollback before removing old fields. On an isolated copy, write with the new version and roll back the application. Verify the read and a subsequent write.

**Test case** · Add an optional field in version B and roll back to A. The older version can still save an order without that field.

**Test tools** · Testcontainers · PostgreSQL

<a id="ops8"></a>

## Post-deploy check

*Every deployment*

**Guarantee** · A critical flow is verified on the real environment. A green health route proves at best that the process and its dependencies respond, not that a flow works.

**Proof** · Smoke test run against the deployed version, result kept.

**What can go wrong** · The server starts, the dashboard is green, and nobody can log in anymore because of a missing variable.

**Example** · After every production release, a script logs in with a test account, creates an item and reads it back.

**Tools** · A `curl` script or a Playwright test run against the deployed URL. Checkly to replay it continuously.

**Post-deployment smoke test · After deployment** · Check the served version and a critical path with a dedicated test account. Avoid external side effects. Confirm the expected result at the deployed address. Locate the intended revision in the trace for that path.

**Test case** · Point the test proxy at the old version during cutover. The check catches the wrong revision even though the health endpoint returns 200.

**Test tools** · Docker Compose · curl

<a id="ops9"></a>

## Observability

*Anything running in production*

**Guarantee** · Measure errors, latency, saturation and the lag of pending work. Alerts you can act on, with no private content. A scheduled job proves it did its work, not just that it was started.

**Proof** · An outage caused on purpose is detected. So is a silent stop, thanks to a signal emitted after each successful run, whose absence raises an alert.

**What can go wrong** · The nightly job stops running. Nobody notices for three weeks, because nothing alerts on an absence.

**Example** · The billing job sends an "I'm done" to a monitoring service. With no signal for 25 hours, an alert goes out.

**Tools** · Sentry for errors, PostHog for usage, OpenTelemetry with Grafana for metrics. Sentry Cron Monitors or healthchecks.io for scheduled jobs.

**Observability · Multi-stage processing** · Propagate an opaque correlation ID. Connect errors, timings and attempts without logging payloads. Trigger a controlled failure in isolation. Use the ID to locate the failing step and count attempts.

**Test case** · Fail thumbnail generation twice before allowing it to succeed. One trace connects the original request to all three attempts.

**Test tools** · OpenTelemetry · Jaeger

<a id="ops10"></a>

## Capacity and service objectives

*Critical flow, launch, expected traffic peak*

**Guarantee** · Every critical flow has a numeric objective (success rate, latency) measured in production. A load test establishes capacity before a predictable peak. Alerts fire when the objective is at risk, not on every isolated error.

**Proof** · Load test run at twice the expected peak, bottleneck identified. The dashboard shows the objective and the remaining margin.

**What can go wrong** · A media mention brings ten times the usual traffic. The database saturates in five minutes, and the team discovers the limit live.

**Example** · Objective: 99.5% of sign-ins succeed in under 800 ms over 30 days. A test with 200 concurrent users shows the connection pool saturates at 150.

**Tools** · k6, Artillery or Locust for load. Grafana or Datadog to track service level objectives (SLOs).

**Service level objective and capacity · Expected traffic spike** · Define a service objective, time window and threshold for the path. Increase load in stages in isolation. Measure throughput, latency and failures at each stage. Report the highest tested load that meets the target.

**Test case** · Set a local target of 95% of searches under 300 ms. If the last stage drops to 91%, the report flags it even with zero HTTP errors.

**Test tools** · k6 · Prometheus

<a id="ops11"></a>

## Graceful degradation with recovery

*Kill switch, maintenance*

**Guarantee** · Be able to stop new operations from coming in without abandoning the ones already in progress.

**Proof** · Intake stopped then restart: in-progress operations complete, with no duplicate.

**What can go wrong** · Payments are cut off in an emergency. The half-processed ones stay stuck, money debited and no order.

**Example** · The switch rejects new payments, but the processing of those already started continues to the end.

**Tools** · Feature flags: PostHog, LaunchDarkly, Firebase Remote Config.

**Degraded service and recovery · Partial outage** · Define which features stay available and when to restore normal service. Clearly flag stale data. In isolation, take one dependency offline and restore it. Verify the fallback, fresh data after recovery and a cleared warning.

**Test case** · Take shipment tracking offline. The history still shows its last update time. On recovery, the latest status replaces the cached copy and the warning disappears.

**Test tools** · Toxiproxy · Playwright

<a id="ops12"></a>

## Incident and post-mortem

*Regression in production*

**Guarantee** · A written procedure and the list of kill switches exist before the incident. Afterwards, the cause becomes a test or a guard.

**Proof** · The report cites the test that would have failed.

**What can go wrong** · The same bug comes back six months later, because the fix left no verifiable trace.

**Example** · After a double charge: a replay test on the payment route, and a line in the incident procedure.

**Incident postmortem · After an incident** · Reconstruct impact and timeline from traces. Assign each fix an owner and a due date. Reproduce the failure in isolation. Verify that the new check detects it and the recovery procedure restores service.

**Test case** · Stop the export worker in a simulation. The alert detects the backlog and the recovery procedure drains the queue without duplicate exports.

**Test tools** · Docker Compose · Prometheus

<a id="ops13"></a>

## Traceability per feature

*Decided behavior*

**Guarantee** · One spec per feature, its scenarios, and a dated decision log. You look up a decision before debating it again.

**Proof** · Each scenario points to the test that runs it.

**What can go wrong** · Nobody remembers why a rule exists. It gets removed, and the problem it solved comes back.

**Example** · `docs/features/042-export/` contains the need, the scenarios and "decided on March 3: export limited to one year".

**Tools** · `.feature` files next to the spec. Architecture decision records (ADR) in Markdown in the repository.

**Feature traceability · Product rule change** · Link the scenario to its decision, test and release. Keep the ID stable when wording changes. Start with the scenario ID. Locate the test run and the first release that enforces the rule.

**Test case** · Rename the refund scenario without changing its ID. The release report still links to the passing test and the first version enforcing the rule.

**Test tools** · Git · Cucumber
