# ZelleCard Security Standard

**Status:** Required engineering baseline, not a certification or compliance attestation.
**Target posture:** Risk-based controls aligned to OWASP ASVS Level 2, OWASP API Security Top 10, NIST CSF 2.0 and applicable AWS security guidance.

## 1. Inspect and reuse before adding

Inspect the repository, GitHub organization settings, AWS account, identity provider, CI workflows, WAF, IAM, KMS, Secrets Manager, CloudTrail, GuardDuty, Security Hub, backup controls and existing scanners. Record what is enabled, scope, owner and evidence. Extend existing controls; do not duplicate agents, scanners or products without a documented gap.

## 2. Identity and access

- Require MFA for administrators, cloud consoles, source control and production access.
- Use least-privilege IAM roles and short-lived workload credentials; avoid long-lived access keys.
- Separate development, test and production environments/accounts where practical.
- Enforce server-side authorization and resource ownership checks on every sensitive operation.
- Use secure HttpOnly SameSite cookies and appropriate CSRF protections for browser sessions.
- Apply rate limits and abuse controls to login, recovery, recipient-link access, uploads and public APIs.
- Audit privileged actions and changes to roles, secrets, payment settings and provider configuration.

## 3. Application and API security

- Validate all input at trust boundaries with shared schemas.
- Apply output encoding, safe templating, CSP and secure HTTP headers.
- Prevent broken object-level authorization, mass assignment, injection, SSRF, path traversal and unsafe deserialization.
- Restrict CORS to known origins; CORS is not authorization.
- Apply request size, timeout, concurrency and rate limits.
- Protect private card links with high-entropy tokens, limited scope, expiry/revocation and abuse controls.
- Verify provider callback authenticity, replay protections and idempotency before processing.
- Never expose provider credentials, internal errors or stack traces to clients.

## 4. Data, files and cryptography

- Classify data and collect only what is needed.
- Encrypt data in transit and at rest using approved managed mechanisms.
- Keep object storage private; use short-lived signed URLs and narrow permissions.
- Validate uploaded file type by content, size, dimensions and structure; scan files before use.
- Defend URL-based artwork import against SSRF, private-network redirects and DNS rebinding.
- Define retention, deletion, backup and access-review processes for customer and recipient data.
- Redact personal data, message contents, addresses, email, payment information and secrets from logs, traces and error reports.
- Never store bank credentials, PINs, OTPs or raw payment-card data. Use a separately approved hosted payment/tokenization design if payments are later authorized.

## 5. Secrets and provider credentials

Use the existing approved secret manager; AWS Secrets Manager is the default candidate for AWS workloads. Separate sandbox and production credentials, restrict access by workload and rotate according to risk and provider capability. Never commit credentials or place them in browser/mobile bundles, logs, test snapshots or build artifacts. Keep .env.example files placeholder-only. Treat provider test credentials as secrets too.

## 6. AWS and infrastructure controls

Verify and reuse existing IAM roles/policies, KMS keys, CloudTrail coverage, GuardDuty/Security Hub, WAF, private networking, S3 Block Public Access, bucket policies, encryption, backups and CloudWatch security alarms. Use infrastructure as code for repeatability. Review public exposure, IAM permissions, encryption, logging and deletion protection in every infrastructure change.

## 7. Software supply chain and CI

Inspect GitHub plan/features and existing workflows first. Enable or reuse applicable Dependabot alerts/updates, secret scanning and push protection, CodeQL or equivalent SAST, dependency/license review, container/filesystem scanning, IaC scanning, SBOM generation and protected deployment environments. Pin GitHub Actions by full commit SHA where practical and maintain controlled update automation.

Open-source candidates to evaluate, not blindly install:
- Trivy: container, filesystem and IaC scanning.
- Gitleaks: secret detection.
- Semgrep Community Edition: static analysis.
- OWASP ZAP: dynamic application security testing.
- Checkov: infrastructure-as-code scanning.

Compare overlap with GitHub-native controls, maintenance, license, false-positive handling, CI runtime and evidence before adoption.

## 8. Security verification and incident response

Threat-model authentication, recipient access, artwork upload/import, order submission, provider callbacks, admin operations and gift/payment presentation. Add negative authorization, abuse, upload, SSRF, webhook replay, idempotency and secret-redaction tests. Run dependency and static analysis in CI. Conduct independent security testing before commercial launch and after material architecture changes.

Maintain named ownership and runbooks for credential exposure, account takeover, personal-data exposure, malicious upload, provider compromise and order manipulation. Include containment, credential revocation, evidence preservation, customer/legal assessment and recovery. Run a tabletop exercise before launch and after material changes.

## 9. Release gates

No release may be described as secure or compliant merely because scans pass. Require no unresolved critical/high exploitable findings without explicit risk acceptance; exposed credentials revoked/rotated; authorization and privacy tests passing; telemetry redaction verified; infrastructure changes reviewed for exposure and least privilege; backup/restore and incident procedures evidenced; and separate legal, payment, privacy and provider permissions where applicable.