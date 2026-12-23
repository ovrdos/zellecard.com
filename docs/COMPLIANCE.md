# Greeting Studio: Compliance and Launch Readiness

**Document status:** Working control register  
**Version:** 0.1  
**Prepared:** December 23, 2026  
**Scope:** Current static landing page and planned greeting-card product  
**Important:** This register is an engineering and operational checklist, not legal advice, a certification, or evidence of completed legal compliance.

## 1. Current implementation boundary

The current website is a static informational landing page. It has no account creation, card editor, photo upload, card delivery, checkout, payment processing, analytics tags, advertising pixels, or newsletter form. It does not generate payment QR codes or connect to a payment provider.

The public brand and domain name remain subject to trademark and legal clearance. Do not launch a commercial service under a name that has not been cleared by qualified trademark counsel and the relevant rights holder where required.

## 2. Accessibility requirements

**Target:** WCAG 2.2 Level AA. Do not claim conformance until a documented audit supports the claim.

### Current-page engineering controls
- Semantic HTML, page language, page title, main landmark, and labelled navigation.
- Skip link to main content.
- Keyboard-operable links and visible `:focus-visible` styling.
- Descriptive accessible names and text alternatives for meaningful visual content.
- Decorative symbols hidden from assistive technology.
- Responsive layout and viewport support.
- Reduced-motion preference support.
- Contrast-conscious color palette and text hierarchy.

### Required validation before release
- Automated scan with at least one current accessibility checker.
- Manual keyboard-only test, including focus order and skip-link behavior.
- Screen-reader review with representative desktop and mobile combinations.
- Contrast measurements for normal text, large text, controls, and focus indicators.
- 200% and 400% zoom/reflow checks, including narrow viewport and orientation.
- Verify headings, landmarks, link purpose, accessible names, and non-text content.
- Test any future forms, validation errors, dialogs, card editor, image upload, preview, and delivery flows.
- Record issues, severity, owner, remediation, retest date, and evidence.

**Acceptance:** No known critical or serious barriers in core user journeys; documented WCAG 2.2 AA review; exceptions and remediation plan approved by the product owner.

## 3. Privacy and data protection requirements

### Current-page facts
- No first-party account, checkout, upload, newsletter, or contact form is implemented.
- No analytics or advertising script is intentionally loaded by the page.
- The email link opens the visitor's email application; the visitor chooses whether to send information.
- Hosting providers may process technical request logs. Confirm actual provider, log fields, access, retention, and region.

### Before collecting any user or recipient data
- Create and approve a data inventory and data-flow diagram.
- Identify controller/business entity, purposes, lawful basis where applicable, data categories, recipients, processors, and retention periods.
- Minimize collection; establish deletion, correction, access, and request-handling workflows.
- Review applicable U.S. state privacy laws and other relevant jurisdictional requirements with counsel.
- Publish a complete privacy notice that matches actual behavior and vendor configuration.
- Execute required processor/service-provider agreements and review subprocessors.
- Define security incident response, breach assessment, notification decision process, and contact owner.
- Define age/child-privacy safeguards and rules for sender-uploaded photos and recipient information.
- Review email delivery, storage, link access, expiration, revocation, and abuse-reporting controls.
- If cookies or analytics are added, inventory them and implement any required notice, consent, opt-out, and Global Privacy Control handling.

## 4. Security requirements

- Enforce HTTPS and configure secure headers, including an appropriately tested Content Security Policy, HSTS, Referrer-Policy, and frame protections.
- Keep dependencies and hosting configuration patched; maintain an inventory and vulnerability response process.
- Apply least privilege and MFA to source control, hosting, domain, and production accounts.
- Do not expose secrets in source code or client-side assets.
- For future private card links, use cryptographically secure unguessable tokens, rate limits, access controls, expiry/revocation options, and safe handling of previews.
- Validate and safely process uploaded files; restrict file type and size; scan uploads; prevent stored and reflected XSS.
- Encrypt sensitive data in transit and at rest where stored; define key management and backup controls.
- Log security events without unnecessarily logging message contents or sensitive personal data.
- Complete threat modelling, dependency scanning, and penetration testing proportionate to the product risk before launch.

## 5. Payment and financial-services boundary

The current site does not process or initiate payments. Any future gift/payment feature requires separate product, legal, security, and provider review before implementation.

- Do not collect bank usernames, passwords, PINs, OTPs, or payment credentials.
- Do not represent the service as a bank, payment provider, or authorized integration without written authorization.
- Do not generate or alter provider payment QR codes or imply that a payment has been verified unless an authorized, documented integration supports that claim.
- Review payment-provider terms, trademark permissions, consumer-protection requirements, fraud/scam risks, and applicable financial regulations with counsel.
- Prefer user-supplied instructions or a provider-authorized flow only after legal and provider approval.
- Never store or transmit funds unless the business has completed the applicable licensing and compliance analysis.

## 6. Consumer, content, and operational controls

- Publish accurate feature availability, pricing, refund, cancellation, delivery, and support terms before accepting orders.
- Define acceptable-use, prohibited-content, copyright, takedown, impersonation, and abuse-reporting processes.
- Obtain appropriate rights and consent for uploaded photos and card content.
- Provide a clear support contact and documented response ownership.
- Keep product claims accurate and avoid misleading urgency, affiliation, or security statements.

## 7. Required documentation set

| Artifact | Status | Required owner/action |
|---|---|---|
| Privacy notice | Draft created | Privacy/legal owner to validate actual vendors and data flows |
| Accessibility statement | Draft created | Engineering to audit against WCAG 2.2 AA and publish contact |
| Website terms | Draft created | Counsel to complete entity, jurisdiction, and consumer terms |
| Data inventory and flow map | Not created | Engineering/product/privacy |
| Retention and deletion schedule | Not created | Privacy/engineering |
| Vendor and processor register | Not created | Operations/security |
| Incident response and breach plan | Not created | Security/legal |
| Accessibility audit report | Not completed | Accessibility tester |
| Threat model and security test report | Not completed | Engineering/security |
| Trademark and payment-provider clearance | Blocking | Legal/business owner |
| Product-specific terms and refund policy | Not created | Product/legal before commerce |

## 8. Launch gates

A commercial launch is blocked until all applicable gates are evidenced and approved:

1. **Brand/legal:** name, domain, marks, content, and third-party references cleared.
2. **Privacy:** data inventory, vendor review, privacy notice, retention/deletion, rights handling, and incident process approved.
3. **Accessibility:** WCAG 2.2 AA audit completed, critical issues remediated, and statement updated to reflect actual findings.
4. **Security:** threat model, secure configuration, access controls, testing, and incident readiness approved.
5. **Payments:** no payment feature until provider authorization and legal/regulatory review are complete.
6. **Operations/consumer:** support, complaint, refund, delivery, abuse, and content procedures ready for the features actually offered.

## 9. Evidence log

Add dated evidence links for:
- Automated and manual accessibility test results.
- Browser and assistive-technology test matrix.
- Contrast measurements and remediation tickets.
- Hosting and DNS security configuration.
- Dependency and vulnerability scans.
- Data-flow diagrams, vendor contracts, and retention settings.
- Legal approvals and provider permissions.
- Incident-response tabletop or operational test.

**Release rule:** A checklist item is not complete because it is documented. Mark it complete only when the control is implemented, tested, and supported by evidence.
