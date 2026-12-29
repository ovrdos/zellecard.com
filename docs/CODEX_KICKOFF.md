# Codex Kickoff - ZelleCard

Use this document as the initial Codex task in the repository.

## Mission

Build ZelleCard into a complete greeting-card and monetary-gifting platform. The current repository is a static GitHub Pages landing site. Preserve it and develop the application alongside it.

Read these documents first:
- `docs/ZELLECARD_TECHNICAL_ARCHITECTURE.md`
- `docs/ZELLECARD_PROVIDER_ADAPTER_SPEC.md`
- `docs/COMPLIANCE.md`
- `docs/ZELLECARD_REUSE_CATALOG.md`

## Operating rules

1. Start with repository reconnaissance. Inspect the full tree, GitHub Pages workflow, branch settings if accessible, current assets, legal/compliance docs, and deployment configuration.
2. Do not change `main` directly. Work on a feature branch and submit a pull request.
3. Do not overwrite or move the current `docs/` static site or its `CNAME`.
4. Do not invent provider endpoints, request fields, SKU IDs, pricing, shipping guarantees or commercial permissions. Use official documentation and record unknowns as blockers.
5. Do not request or commit production credentials. Use local environment variables and example-only `.env.example`.
6. Do not place provider API keys in browser or mobile code.
7. Do not place live vendor orders, incur charges, or trigger physical shipments. Use Cardly test keys, Gelato test facilities where available, and Prodigi sandbox keys only.
8. Do not enable payment processing or claim Zelle API integration. Keep payment checkout and monetary gift presentation separate.
9. Do not use Hallmark as a hard dependency. Its store locator is not a fulfillment API.
10. Do not claim compliance, trademark clearance, provider approval, or white-label rights without evidence.
11. Prefer small, reviewable commits and a pull request with test evidence.
12. Preserve the existing product intent. Do not reduce ZelleCard to a store locator or generic print-on-demand storefront.

## Phase 0 - Reconnaissance report

Before editing:
- Summarize current repository tree and site deployment behavior.
- Identify any existing app or build tooling.
- Confirm no app package exists before adding one.
- Identify potential conflicts with GitHub Pages.
- Recommend the smallest safe monorepo layout.
- Report findings in the PR description or a new `docs/RECONNAISSANCE.md`.

## Phase 1 - Foundation only

Implement only:
- Workspace and package scripts.
- TypeScript configuration.
- Lint, format, test and typecheck commands.
- Minimal Next.js app under `apps/web`.
- Minimal Express API under `apps/api`, including `/health` and `/ready`.
- Shared Zod contract package.
- Environment variable schema and safe startup validation.
- CI workflow for install, lint, typecheck, tests and build.
- Basic structured logging and OpenTelemetry wiring only where it can be tested cleanly.
- `.env.example` with names and placeholder values only.

Do not implement full authentication, checkout, image generation, production S3, provider live order placement or mobile app in Phase 1.

## Phase 1 acceptance criteria

- Existing GitHub Pages site remains unchanged and deployable.
- New app and API run locally using documented commands.
- API health endpoint returns a safe minimal response.
- Readiness endpoint reports dependency status without exposing secrets.
- Typecheck, lint, tests and builds pass.
- CI runs on pull requests.
- No credentials, customer data or secrets are committed.
- README explains local setup and architecture.
- PR contains screenshots or output evidence, tests run, changed files, risks and rollback instructions.

## Phase 2 - Domain and provider adapters

After Phase 1 review, implement:
- Catalog and internal SKU mapping.
- Artwork asset metadata and validation.
- Quote and order schemas.
- Canonical order state machine.
- Provider adapter interface.
- Cardly test adapter first.
- Gelato quote/product adapter second.
- Prodigi v5 sandbox adapter third.
- Provider contract tests and event reconciliation.

Use `docs/ZELLECARD_PROVIDER_ADAPTER_SPEC.md` as the contract.

## Required Codex final report

At the end of each task, report:
1. What changed.
2. Files added/changed.
3. Commands executed and their results.
4. Test/build evidence.
5. Provider docs consulted and unresolved questions.
6. Security/privacy implications.
7. Any manual action required from the owner.
8. PR link and exact next task.

Stop after Phase 1 and wait for review before Phase 2.


## Mandatory pre-implementation investigation

Before choosing tools or writing replacement components:
1. Inspect the full repository, existing AWS services/resources, GitHub settings, CI, dependencies, current observability/security controls and deployed behavior.
2. Identify what is already implemented and working. Reuse or extend it; do not rebuild or duplicate it.
3. Research established open-source GitHub projects, official vendor samples, SDKs and production reference implementations.
4. Search skills.sh for relevant skills. Read the skill source and inspect its commands, permissions and safety before using it.
5. Check relevant artifact distributions (npm, PyPI, Maven Central, NuGet, Docker Hub, ECR, GitHub Packages and equivalents). Evaluate maintenance, release evidence, license, security, compatibility, tests and provenance.
6. Produce a short reuse/selection report with links, version/license, evidence, risks, integration fit and reason for build-vs-buy decisions.
7. Never treat stars, package downloads, skill listings or sample code as proof of production readiness.

Read these mandatory operational standards before implementation:
- `docs/ZELLECARD_OBSERVABILITY_SLO.md`
- `docs/ZELLECARD_SECURITY_STANDARD.md`
- `docs/ZELLECARD_DISASTER_RECOVERY.md`

## Expanded Phase 0 deliverables

In addition to the existing reconnaissance report, include:
- Current-state inventory of observability, security, backup/recovery and CI controls.
- Existing AWS resources/services and GitHub security features, with enabled/disabled/unknown status. Do not infer enablement from service availability.
- Open-source, skills.sh and artifact-distribution evaluation for Phase 1 choices.
- A reuse-first recommendation and explicit gaps. No duplicate infrastructure or paid service additions without approval.

## Expanded Phase 1 acceptance criteria

- Structured logs and correlation IDs exist for the API; sensitive fields are redacted and tested.
- OpenTelemetry foundation is added only if compatible with the discovered runtime and can be tested locally; document exporters/configuration without requiring production secrets.
- Health/readiness endpoints do not leak secrets or sensitive dependency details.
- CI uses existing GitHub-native security features where available and adds only justified missing checks.
- Dependency versions are pinned through the chosen lockfile; license/security review is recorded.
- The PR explains what existing controls were reused, what was added, what remains unconfigured, and any AWS cost/permission implications.
- Do not provision AWS resources or enable account-level services as part of this phase without explicit approval.


## Critical existing implementation discovery

An existing open draft PR #1, `feat/greeting-studio-mvp-foundation`, already contains the Next.js application under `app/`, a catalog/editor and preview, local HTML export, Prisma/PostgreSQL schema, Zod validation and share-token helpers. It is not merged and its own README explicitly says persistent APIs, authentication, secure upload/storage, email, checkout, sharing and fulfillment are not implemented.

**Do not scaffold another Next.js app.** Phase 0 must inspect PR #1 and determine the safest single-branch integration strategy. Treat `app/` in PR #1 as the preferred starting point unless evidence supports a documented alternative. Do not migrate to MongoDB, create `apps/web`, or add Express merely to match an earlier proposal. Decide persistence and API boundaries through an ADR based on the actual implementation. Do not merge PR #1 or change branch strategy without owner approval.