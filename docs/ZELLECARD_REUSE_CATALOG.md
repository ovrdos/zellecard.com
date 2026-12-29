# ZelleCard Reuse and Production-Readiness Catalog

**Status:** Initial research shortlist, not approval to install or deploy.
**Reviewed:** 2026-12-29
**Scope:** Phase 0/1 foundation, observability, security and CI.

## Evaluation rule

These are credible starting points based on public project documentation and repository metadata. They are not automatically production-ready for ZelleCard. Before adoption, pin a release, inspect its security policy and recent release history, review transitive dependencies and license obligations, run it against this repository, and document the exact version and test evidence. Re-check current support before each release.

## 1. Open-source repositories

| Project | Purpose | Initial assessment | ZelleCard disposition |
|---|---|---|---|
| [OpenTelemetry JS](https://github.com/open-telemetry/opentelemetry-js) | Core JavaScript telemetry APIs/SDK | CNCF OpenTelemetry project; Apache-2.0; active public repository and release/SBOM practices | Preferred instrumentation foundation after runtime/package compatibility check |
| [OpenTelemetry JS Contrib](https://github.com/open-telemetry/opentelemetry-js-contrib) | Node.js framework/library instrumentation | Official community contrib project; Apache-2.0 packages; compatibility varies by instrumentation | Select only instrumentations required by the actual stack |
| [AWS ADOT JS Instrumentation](https://github.com/aws-observability/aws-otel-js-instrumentation) | AWS-configured Node.js auto-instrumentation and Application Signals integration | AWS-maintained distribution; confirm supported Node versions and current Application Signals setup | Evaluate alongside CloudWatch's current OTLP ingestion options; avoid duplicate agents |
| [Trivy](https://github.com/aquasecurity/trivy) | Vulnerability, secret, SBOM, container, filesystem and IaC scanning | Apache-2.0; broad scan coverage and active repository | Strong candidate if GitHub-native scanning does not cover required artifacts |
| [Checkov](https://github.com/bridgecrewio/checkov) | CloudFormation and other IaC misconfiguration scanning | Apache-2.0; broad IaC coverage | Candidate when CloudFormation is added; avoid duplicating equivalent Trivy checks without a reason |
| [OWASP ZAP](https://github.com/zaproxy/zaproxy) | Dynamic web application security testing | Apache-2.0 core; widely used open-source scanner | Add in a controlled test environment when web/API journeys exist; authenticated scans need careful setup |
| [Semgrep](https://github.com/semgrep/semgrep) | Static analysis and custom code rules | Open-source core; repository states LGPL-2.1; Community Edition has analysis limitations compared with paid platform | Optional targeted SAST; compare against CodeQL and understand coverage limitations |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Detect secrets in repositories/files | Project states feature-complete and future releases security-patches-only | Existing deployments may remain useful, but prefer GitHub secret scanning/push protection or compare actively maintained alternatives before making it a strategic dependency |

Repository evidence and current metadata should be refreshed at implementation time. Star counts are intentionally not used as a production-readiness score.

## 2. AWS and skills.sh

### AWS observability skill

[aws/agent-toolkit-for-aws](https://github.com/aws/agent-toolkit-for-aws) publishes an `aws-observability` skill listed on [skills.sh](https://www.skills.sh/aws/agent-toolkit-for-aws/aws-observability). It covers AWS observability concepts including CloudWatch, CloudWatch Application Signals, ADOT, X-Ray and CloudWatch Omni distinctions.

Disposition:
- Evaluate the skill source and its referenced documentation before use.
- Treat it as agent guidance, not executable production software or proof that an AWS feature is enabled.
- Validate all commands, permissions, account/region assumptions, quotas and current AWS docs.
- Do not run deployment or mutation instructions without explicit authorization.

A skill is not a substitute for testing the actual infrastructure and application.

## 3. Artifact distributions and registries

| Distribution | Candidate artifacts | Adoption rule |
|---|---|---|
| npm | `@opentelemetry/api`, `@opentelemetry/sdk-node`, `@opentelemetry/auto-instrumentations-node` | Choose versions from the runtime compatibility matrix; pin in lockfile; test instrumentation and exporters. SDK packages are actively evolving and may have experimental package status. |
| Docker Hub / Amazon ECR | Official ADOT Collector and approved scanner images | Use verified publisher images, immutable digests for production, image scanning and provenance checks. Do not use canary/latest tags in production. |
| GitHub Actions | CodeQL, Dependabot and vetted security scan actions | First inspect repository plan and already-enabled GitHub features. Pin third-party actions to full commit SHAs where practical. |
| PyPI | Checkov CLI | Pin version in a controlled tool environment; scan CloudFormation and review findings/suppressions. |
| GitHub Releases | Trivy, ZAP and other scanner binaries | Verify release signatures/checksums where published; pin versions and avoid canary builds. |
| GitHub Packages / ECR | Internal ZelleCard packages and container artifacts | Use only when the project needs private distribution; enforce access, retention, immutable tags/digests and vulnerability scanning. |

Do not add all tools to CI. Prefer a small complementary set based on detected gaps. A reasonable first evaluation order is GitHub-native Dependabot/CodeQL/secret scanning (if available), then Trivy for artifact/IaC coverage, then ZAP for dynamic testing when an app exists. Checkov is an alternative or supplement for CloudFormation-specific policy coverage.

## 4. Initial Phase 1 recommendation

1. Inspect existing repository and AWS/GitHub configuration first.
2. Reuse existing CloudWatch, X-Ray, ADOT or CloudWatch Agent configuration if present.
3. If no telemetry exists, use OpenTelemetry APIs with the AWS-supported route selected after confirming current runtime and account setup.
4. Use existing GitHub security features first; add only missing controls.
5. Do not install a skill or scanner until its value, permissions, maintenance and overlap have been reviewed.
6. Record exact versions, license, source, security findings, test commands and acceptance evidence in the PR.

## 5. Evidence sources

- [OpenTelemetry JS repository](https://github.com/open-telemetry/opentelemetry-js)
- [OpenTelemetry JS Contrib repository](https://github.com/open-telemetry/opentelemetry-js-contrib)
- [AWS ADOT JS instrumentation](https://github.com/aws-observability/aws-otel-js-instrumentation)
- [AWS ADOT documentation](https://aws-otel.github.io/docs/introduction/)
- [Trivy repository](https://github.com/aquasecurity/trivy)
- [Checkov repository](https://github.com/bridgecrewio/checkov)
- [OWASP ZAP repository](https://github.com/zaproxy/zaproxy)
- [Semgrep repository](https://github.com/semgrep/semgrep)
- [Gitleaks repository](https://github.com/gitleaks/gitleaks)
- [AWS observability skill on skills.sh](https://www.skills.sh/aws/agent-toolkit-for-aws/aws-observability)
- [OpenTelemetry auto-instrumentations on npm](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node)
- [OpenTelemetry Node SDK on npm](https://www.npmjs.com/package/@opentelemetry/sdk-node)
