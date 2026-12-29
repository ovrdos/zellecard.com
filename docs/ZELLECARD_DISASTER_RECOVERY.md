# ZelleCard Backup and Disaster Recovery Standard

**Status:** Proposed recovery objectives. Validate against actual AWS topology, data stores, cost and business impact before production adoption.

## 1. Reuse-first discovery

Before provisioning backup or recovery products, inventory AWS accounts/regions, database topology, S3 buckets, versioning, replication, KMS keys, backup plans, snapshots, retention, CloudFormation stacks, DNS, deployment artifacts and restore procedures. Reuse and test existing capabilities. Do not assume a resource is backed up merely because AWS manages it.

## 2. Proposed recovery objectives

Initial planning targets, subject to owner approval and cost analysis:
- Recovery Time Objective (RTO): 2 hours for critical customer-facing service.
- Recovery Point Objective (RPO): 15 minutes for critical order and account data.
- Critical incident acknowledgement: 5 minutes during staffed/on-call coverage.

Define separate objectives for the static site, application/API, database, artwork assets, order records and provider integration. Do not publish these targets as commitments until demonstrated by restore tests.

## 3. Data protection

- Identify system-of-record data for customers, recipients, catalog, artwork metadata, orders, payment references (if later approved), provider mappings and audit events.
- Define backup frequency, retention, encryption, region, access roles and deletion lifecycle for each data class.
- Enable database-native backup/snapshot features appropriate to the selected MongoDB hosting model.
- Use S3 versioning and, where risk justifies it, replication or immutable retention for critical artwork and records.
- Protect backup administration from ordinary application roles; use separate permissions and audit trails.
- Back up infrastructure definitions and required configuration without copying secrets into source control.
- Document provider reconciliation data needed to recover orders after a local outage.

## 4. Recovery procedures

Maintain tested runbooks for:
1. Restore database to a known point and validate consistency.
2. Restore artwork and verify object metadata/permissions.
3. Rebuild infrastructure from reviewed CloudFormation templates.
4. Restore DNS/traffic routing and validate TLS/security controls.
5. Reconcile local order state against Cardly, Gelato or Prodigi after recovery.
6. Replay only safe, idempotent events; never blindly resubmit an ambiguous provider order.
7. Verify login, catalog, quote, order lookup, recipient delivery and support workflows.

## 5. Testing cadence

- Test representative database and object restores before production launch.
- After launch, perform at least quarterly restore tests and document measured RTO/RPO.
- Perform a broader disaster-recovery exercise at least twice yearly, adjusted to business risk.
- Test recovery of credentials through the approved secret manager, not backup files or source control.
- Record scope, date, operator, measured recovery time, data-loss window, defects and remediation owner.

## 6. Recovery acceptance

A recovery plan is not complete until backups are configured and protected; restore procedures are executable by an authorized operator; restored data passes integrity checks; provider order reconciliation is demonstrated; access controls and encryption remain intact; measured RTO/RPO are recorded against approved targets; and gaps have owners and due dates.