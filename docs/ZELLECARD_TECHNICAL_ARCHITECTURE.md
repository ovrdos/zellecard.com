# ZelleCard Technical Architecture

**Status:** Proposed engineering baseline  
**Date:** 2026-12-29  
**Product objective:** Build a complete greeting-card and monetary-gifting platform. Hallmark is not a product dependency.

## 1. Product outcome

ZelleCard enables a sender to:
1. Discover an existing card design or create original artwork.
2. Personalize the card with a message, recipient and occasion.
3. Choose digital delivery or physical print-and-mail fulfillment.
4. Optionally include a monetary-gift experience using a payment method or QR code the sender is authorized to use.
5. Track order and delivery status.

Recipients can open a digital card or receive a printed card. Any Zelle-related flow must remain within Zelle and participating-bank permissions. Do not imply Zelle affiliation, payment initiation, payment verification, or a Zelle API integration unless separately authorized and technically documented.

## 2. Existing repository boundary

The current repository is a GitHub Pages static site under `docs/`. Preserve:
- `docs/index.html`
- `docs/CNAME`
- Existing privacy, terms, accessibility and compliance documents
- Existing GitHub Pages deployment behavior

Do not replace the static site or change its publishing source as part of application scaffolding. The application must be developed alongside it.

## 3. Proposed repository layout

Use a TypeScript monorepo unless reconnaissance identifies a compelling existing convention.

```text
/
  apps/
    web/                 # Next.js customer and admin web application
    api/                 # Node.js + Express API
  packages/
    contracts/           # Shared Zod schemas and API types
    provider-adapters/   # Cardly, Gelato, Prodigi adapter implementations
    design-system/       # Shared UI primitives if needed
  infra/
    cloudformation/      # AWS infrastructure templates
  docs/                  # Existing GitHub Pages site and product docs
  .github/workflows/     # CI
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
```

Do not generate every package in one pass. Establish the smallest useful scaffold and validate it before expanding.

## 4. Technology baseline

- Web: Next.js + TypeScript.
- API: Node.js + Express + TypeScript.
- Mobile: React Native + Expo, later milestone after web journeys and API contracts stabilize.
- Validation/contracts: Zod and OpenAPI.
- Database: MongoDB, with migrations/index management and explicit data retention.
- Artwork/object storage: private AWS S3 buckets; signed upload/download URLs.
- Infrastructure: AWS CloudFormation.
- Observability: OpenTelemetry traces, structured logs and metrics.
- Tests: Vitest/Jest as selected by scaffold, Supertest for API, Playwright for web journeys.
- Package manager: inspect repository and environment; prefer pnpm for a new workspace, but do not introduce a package manager before checking installed tooling and CI.

## 5. Core bounded contexts

### Catalog
Owns ZelleCard's product definitions, original designs, occasions, categories, preview assets and provider-SKU mappings. Provider catalogs are inputs, not the source of truth for ZelleCard's customer-facing catalog.

### Design and personalization
Owns original artwork, user-supplied artwork, message layout, recipient personalization, print-ready rendering and preview generation. Track asset ownership and usage rights. Never copy Hallmark or other third-party artwork without explicit commercial rights.

### Orders
Owns the canonical ZelleCard order and item records, customer-visible status, pricing snapshot, fulfillment provider selection and audit trail.

### Provider orchestration
Routes compatible order items to Cardly, Gelato or Prodigi. Supports provider capability discovery, SKU mapping, quote comparison, submission, status normalization and failover before submission. Never silently switch provider after an order is accepted if doing so changes product quality, price, delivery promise or branding.

### Delivery
Owns digital-card access, email delivery events, recipient access controls, expiry/revocation and notification preferences.

### Gift/payment presentation
Owns safe presentation of sender-authorized gift instructions or QR assets. This context is separate from card checkout and fulfillment. Do not store bank credentials, PINs, OTPs or payment secrets. Do not claim a payment is completed without an authorized verification mechanism.

### Identity and administration
Owns authentication, authorization, roles, account settings, support operations and audit logs. Do not build an admin bypass.

## 6. Provider integration baseline

### Cardly
- API version: v2.
- Base URL: https://api.card.ly/v2
- Authentication: `API-Key` header.
- Test and live keys are separate; test keys use `test_`, live keys use `live_`.
- Test mode validates calls without mutating live data or placing chargeable orders.
- Documentation describes artwork, templates, media, contacts, previews, order placement/retrieval and webhooks.
- Use the API's expected JSON content type as documented. Do not assume standard `application/json` if Cardly requires `text/json`.
- Handle HTTP 429 with bounded exponential backoff and jitter.
- Preview before live submission.
- Use idempotent order submission where supported and keep a local idempotency record regardless.

Official docs: https://api.card.ly/v2/docs

### Gelato
- REST API base: https://order.gelatoapis.com
- Authentication: `X-API-KEY` header.
- Product UID determines product configuration.
- Greeting cards may require a multi-page PDF or per-print-area raster files depending on SKU.
- Quote before checkout/submission. Persist the selected quote, currency, shipping method and expiry/validity information if provided.
- Webhooks are available for order events. Verify authenticity using the provider's documented mechanism before processing.
- Confirm the correct current API version and endpoints from official docs during implementation; do not copy old v2 quote examples into v3 order flows.

Official docs: https://dashboard.gelato.com/docs/

### Prodigi
- Use API v5 for new integrations.
- Base URL: https://api.prodigi.com/v5
- Authentication: `X-API-Key` header.
- Sandbox and live keys are separate and use `sandbox_` and `live_` prefixes respectively. Both use the same base URL.
- v5 supports quotes, product/variant lookup, artwork upload/import, artwork checks, mockups, draft-order amendments, order history, shipment/tracking and idempotency keys.
- Current v5 documentation says webhook subscriptions are not available; per-order callbacks remain supported in the legacy v4 callback format. Implement a provider-specific callback/polling strategy and do not assume a v5 webhook subscription API.
- Respect the published v5 rate limit (currently documented as 1,000 requests/hour/key) and rate-limit headers.

Official docs: https://www.prodigi.com/print-api/docs/

## 7. Provider adapter contract

Create a shared interface with capability-aware methods. Example conceptual contract:

- `getCapabilities()`
- `listProducts(query)` or `getProduct(providerSku)`
- `validateArtwork(input)`
- `createPreview(input)`
- `quoteOrder(input)`
- `submitOrder(input, idempotencyKey)`
- `getOrder(providerOrderId)`
- `cancelOrder(providerOrderId)`
- `normalizeEvent(rawEvent)`

Methods unsupported by a provider must return a typed `UnsupportedCapabilityError`, not fake success or a no-op. Keep provider-specific payloads inside adapters. Use shared Zod schemas at the boundary.

Provider capability flags must include:
- greeting card formats and fold types
- print areas/pages
- supported artwork MIME types and limits
- envelopes and inserts
- recipient and sender address requirements
- destinations and shipping methods
- quote availability
- preview/mockup support
- cancellation/amendment window
- tracking availability
- event delivery mechanism
- white-label/branding options (only when confirmed in the commercial agreement)

## 8. Canonical order lifecycle

Use a documented state machine. Suggested initial states:
- DRAFT
- QUOTED
- CHECKOUT_PENDING
- PAID
- SUBMISSION_PENDING
- SUBMITTED
- IN_PRODUCTION
- SHIPPED
- DELIVERED
- ACTION_REQUIRED
- FAILED
- CANCEL_REQUESTED
- CANCELLED
- REFUND_PENDING
- REFUNDED

Do not assume all providers expose all states. Store raw provider status separately and map it to a canonical state. Record every transition with timestamp, source, correlation ID and actor. Reject invalid transitions.

## 9. Pricing and routing

Never route on base print price alone. Compare a quote for the same product specification, quantity, destination and currency.

Canonical landed-cost model:
`items + print options + shipping + tax + duties (when quoted) + platform fees + expected reprint/refund allowance`

Persist:
- provider and SKU
- quote request and response (redacted)
- currency and FX timestamp if conversion is shown
- delivery estimate and shipping method
- price snapshot at customer checkout
- reason for provider selection

Initial preference: Cardly for the greeting-card-specific workflow; Gelato for global/local production and white-label options; Prodigi as a qualified alternative. This is a routing hypothesis to validate with live quotes and written reseller/branding permissions, not a guaranteed cheapest/fastest ranking.

## 10. Security and privacy requirements

- Secrets only in AWS Secrets Manager or approved secret store; never commit keys or expose them to browser/mobile bundles.
- Separate sandbox and production credentials and environments.
- Least privilege, MFA for privileged accounts, request validation, rate limiting and audit logging.
- Encrypt private assets and personal data in transit and at rest.
- Use short-lived signed URLs and private buckets.
- Minimize recipient personal data and define retention/deletion.
- Validate file type, size, dimensions and PDF safety; scan uploads; protect against malicious files and SSRF when importing artwork by URL.
- Redact addresses, email, message content and provider secrets from logs.
- Verify webhook/callback signatures or use documented authentication; enforce replay protection and idempotent event processing.
- Threat-model private card links, recipient access and QR/payment presentation.

## 11. Payment boundary

Card checkout for ZelleCard products and a monetary gift to the recipient are separate flows.

Do not select or implement a payment processor without a separate approved decision. Do not treat Zelle as an open payment API. The initial gift feature may only support sender-supplied, sender-authorized QR or payment instructions, subject to provider terms, brand permissions and legal review. Never generate a QR code that implies Zelle authorization or payment verification where none exists.

## 12. Delivery milestones

### M0 - Repository and architecture
- Inspect repository, current deployment, code, dependencies, secrets handling and CI.
- Preserve static site and custom domain.
- Confirm monorepo approach and write ADR.

### M1 - Application foundation
- Workspace, TypeScript, lint, formatting, tests and CI.
- Minimal Next.js web app and Express health endpoint.
- Shared contracts package.
- Environment configuration and secret validation.
- No production secrets or live provider orders.

### M2 - Domain foundation
- Catalog, artwork metadata, customer, recipient and order schemas.
- Order state machine and audit log.
- S3 upload design and safe asset handling.

### M3 - Provider qualification and adapters
- Cardly test adapter and preview/order validation.
- Gelato quote/product capability adapter.
- Prodigi v5 sandbox quote/artwork/order adapter.
- Contract tests and provider capability matrix.
- No live orders until explicit release approval.

### M4 - Customer MVP
- Browse original ZelleCard designs.
- Personalize message and preview.
- Choose digital or physical delivery.
- Quote shipping and show transparent total.
- Checkout remains disabled until payment-provider decision and approval.

### M5 - Fulfillment and delivery
- Submit orders after approved payment/authorization.
- Process callbacks/webhooks/polling.
- Normalize status and notify customer.
- Cancellation, support, refunds and reprints.

### M6 - Mobile and scale
- React Native/Expo client using the same API.
- Load/security/accessibility testing.
- Production infrastructure, backups, monitoring and incident response.

## 13. Definition of done

A milestone is not complete because code was generated. Require:
- Tests pass in CI.
- Lint/typecheck pass.
- No secrets in source or logs.
- API contracts and provider mappings documented.
- Error and retry paths tested.
- Accessibility checks appropriate to the UI.
- Security and privacy controls reviewed.
- No live vendor charge or shipment without explicit approval.
- PR contains summary, test evidence, known limitations and rollback notes.


## 14. Reuse, open-source and production-readiness investigation

Before implementing a capability, inspect the repository, AWS account, current services, workflows, packages, existing code and configurations. Prefer reuse and extension over replacement or greenfield work. Verify what is actually deployed; architecture documents are not evidence that a control is enabled.

For each workstream, evaluate:
- Established GitHub repositories, official samples, SDKs, frameworks and reference implementations.
- skills.sh agent skills that can safely accelerate implementation, review, testing, security and operations.
- Artifact distributions and registries such as npm, PyPI, Maven Central, NuGet, Docker Hub, Amazon ECR and GitHub Packages.
- License and redistribution rights, maintenance/release activity, security advisories, dependency health, adoption, tests, compatibility, SBOM/provenance, documentation and integration cost.

Do not equate popularity, a skill listing, a passing sample build or a package registry listing with production readiness. Pin and verify selected versions, review transitive dependencies and license obligations, and run project-specific tests. Record decisions and rejected alternatives in an ADR or dependency evaluation.

Initial candidates to evaluate, not automatic mandates:
- OpenTelemetry JS and OpenTelemetry JS Contrib for instrumentation.
- AWS Distro for OpenTelemetry and AWS CloudWatch Agent/OTLP integrations for AWS telemetry.
- GitHub-native Dependabot and CodeQL where enabled.
- Trivy, Gitleaks, Semgrep, OWASP ZAP and Checkov where they fill gaps not already covered.
- Existing AWS service capabilities before adding self-hosted Prometheus/Grafana/Loki/Tempo.

Skills.sh candidates must be inspected at their source repository and skill instructions before installation. Treat skills as untrusted executable guidance: review commands, permissions, network access and file operations; do not run destructive actions or expose secrets.

## 15. Observability, security and recovery gates

Read and implement the controls in:
- `docs/ZELLECARD_OBSERVABILITY_SLO.md`
- `docs/ZELLECARD_SECURITY_STANDARD.md`
- `docs/ZELLECARD_DISASTER_RECOVERY.md`

These are required engineering standards. At Phase 1, add safe structured logging, correlation IDs and an OpenTelemetry foundation where it can be validated without requiring production AWS credentials. Do not provision or duplicate AWS monitoring/security resources until reconnaissance identifies the current state and the owner approves any required account changes. Add CI security checks based on existing GitHub capabilities and documented gaps. Recovery infrastructure and production SLO commitments are later release gates, not assumptions.

## 16. Architecture reconciliation: existing Greeting Studio draft

**Important current-state finding (2026-12-29):** Draft PR #1, `feat/greeting-studio-mvp-foundation`, already contains a Next.js/React/TypeScript application under `app/`. It includes a client-side greeting-card catalog/editor, live preview, local HTML export, Prisma/PostgreSQL schema, Zod validation, Prisma client helper and cryptographic share-token/hash helpers. PR #1 is open and draft, not merged into `main`.

This is existing candidate implementation and must be evaluated before any new application scaffold is created. It is not yet a production application: the PR explicitly lacks persistent card APIs, authentication, secure uploads/storage, PDF generation, email delivery, public share-link workflow, checkout, payment processing and physical fulfillment. Its README says the editor/export are prototype-only.

### Required decision before Phase 1 implementation

- Review PR #1 and its full branch, dependencies, build, tests, schema/migration, accessibility and security. Do not assume its code has passed validation.
- Preserve the existing `app/` layout as the preferred starting point unless a documented technical review identifies a material reason not to.
- Do not create `apps/web` as a duplicate Next.js frontend.
- Do not switch the existing Prisma/PostgreSQL model to MongoDB or introduce an Express API solely because an earlier proposed architecture mentioned them. Compare persistence/API options against the existing code and document the decision in an ADR.
- Determine whether to continue on PR #1's branch, merge/rebase it after owner review, or port its accepted code into a single integration branch. Avoid parallel divergent implementations.
- Keep the static GitHub Pages site under `docs/` and `docs/CNAME` unchanged.
- Treat existing share-token helpers and database schema as starting points requiring review, not as a secure share-link system or production data service.

The Phase 0 report and issue #3 govern this reconciliation. No duplicate scaffold should be generated until the owner has reviewed the branch strategy.