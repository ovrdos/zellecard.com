# ZelleCard Observability and SLO Standard

**Status:** Engineering baseline and proposed targets, not production guarantees.

## 1. Reuse-first discovery

Before adding observability products, inspect the AWS account, repository, deployment workflows and existing telemetry. Inventory CloudWatch log groups, metrics, alarms, dashboards, Application Signals, X-Ray traces, ADOT/OTel collectors, agents, exporters and alert destinations. Reuse and extend working configurations. Do not deploy duplicate collectors, agents or monitoring stacks without a documented gap and ADR.

CloudWatch is the preferred initial AWS destination, but do not assume it is configured merely because the application runs on AWS. Confirm enabled features, regions, retention, quotas, cost and permissions first.

## 2. Instrumentation

- Use OpenTelemetry APIs and semantic conventions to avoid vendor lock-in.
- Evaluate ADOT and the existing CloudWatch Agent/OTLP ingestion path for AWS workloads. Validate runtime support and deployment mode.
- Instrument inbound/outbound HTTP, database calls, queues/jobs and provider calls.
- Propagate W3C trace context across service and asynchronous boundaries.
- Emit structured JSON logs with timestamp, severity, service, environment, version, trace ID, span ID and internal correlation ID.
- Add business metrics for order lifecycle and fulfillment, not just infrastructure health.
- Never emit card message text, recipient names, addresses, emails, payment details, tokens, secrets or raw provider payloads.
- Use low-cardinality metric labels. Never label metrics with customer/order/recipient IDs or arbitrary request IDs.
- Define sampling deliberately; preserve error and high-latency traces where supported.

## 3. AWS service mapping

| Need | First evaluate / reuse |
|---|---|
| Metrics, logs, alarms, dashboards | Amazon CloudWatch |
| Application maps, service levels and APM | CloudWatch Application Signals, where supported |
| Distributed tracing | OpenTelemetry with CloudWatch/X-Ray-compatible export |
| Host/container telemetry | Existing CloudWatch Agent, ADOT collector or platform integration |
| AWS API audit | CloudTrail |
| Threat detection | GuardDuty |
| Security posture | Security Hub |
| Edge/API protection | AWS WAF and existing ingress controls |
| Secrets | Secrets Manager or existing approved secret manager |

Do not add Prometheus, Grafana, Loki or Tempo by default. Consider managed or open-source alternatives only when CloudWatch has a demonstrated gap, cost issue or portability requirement.

## 4. Required signals

Capture request rate, latency percentiles, error rate and saturation; database/dependency latency; authentication failures and authorization denials; order creation, quote, checkout, provider submission, production, shipment and delivery transitions; duplicate submissions, idempotency conflicts, stuck orders and reconciliation backlog; provider latency, 429/5xx, timeouts and availability; queue depth/age and dead-letter counts; and telemetry cost drivers.

Every order must be traceable from request through fulfillment using an internal correlation ID. Keep provider identifiers in protected application records, not metric labels.

## 5. Proposed initial SLOs

Planning targets only. Validate topology, traffic, dependencies, budget and measurement windows before adopting as commitments.

| Service / journey | Proposed target |
|---|---:|
| Customer web availability | 99.9% |
| Core API availability | 99.9% |
| Authentication availability | 99.95% |
| Order creation availability | 99.9% |
| Eligible order processing | 99% within 60 seconds |
| Digital delivery | 99% within 2 minutes |
| Provider event processing | 99% within 5 minutes |
| API read latency | p95 below 500 ms |
| API write latency | p95 below 1 second |
| Internal database operation | p95 below 100 ms |

Define numerator, denominator, exclusions, window and owner for each SLI. Separate ZelleCard-controlled availability from third-party provider availability. Provider outages must affect fulfillment reporting but must not be misreported as core web/API outages when those services remain available. Distinguish order accepted, provider submitted, produced, shipped and delivered.

## 6. Dashboards and alerting

Maintain dashboards for service/infrastructure health, application performance/dependencies, order integrity, provider health/reconciliation, security events/privileged activity, and cost/telemetry consumption. Alerts must be actionable, deduplicated, owned and linked to runbooks. Alert on user impact and error-budget burn, not every transient exception. Add synthetic customer-journey checks when those journeys exist.

## 7. Release acceptance

For every service change, verify instrumentation and trace propagation; structured logs and sensitive-field redaction; dashboards and actionable alarms; updated SLOs/runbooks where behavior changes; telemetry volume/cardinality/cost; and failure-path tests for timeouts, retries and provider degradation. No secrets or personal data may appear in telemetry.

Review availability, latency, error-budget consumption, provider reliability, stuck orders, incident actions and telemetry spend at least monthly after production traffic begins.