# Greeting Studio app scaffold

This Next.js application is kept in `app/` so it does not interfere with the existing GitHub Pages site in `docs/` or its `docs/CNAME` custom-domain configuration.

## Run locally
- Node.js 20.9+
- PostgreSQL
- `cd app && npm install`
- Copy `.env.example` to `.env` and set `DATABASE_URL`
- `npx prisma generate && npx prisma migrate dev --name init`
- `npm run dev`

## Current boundary
The catalog/editor and local HTML export are a prototype only. No persistent card API, authentication, secure upload, AI generation, PDF, email, checkout, print fulfillment, or production share links are enabled. The Prisma model and token helpers are foundation code, not a completed service. Add ownership, rate limiting, expiry/revocation, private storage, file scanning, tests and observability before exposing APIs.

## Legal and security gates
The ZelleCard name/domain requires written Early Warning Services authorization and qualified trademark counsel clearance before commercial use. Do not imply Zelle affiliation or use unsupported APIs/deep links. No custody, transfer, initiation, or payment verification. WCAG 2.2 AA is a target, not a certification. Review `../docs/COMPLIANCE.md` and the legal notices before launch.
