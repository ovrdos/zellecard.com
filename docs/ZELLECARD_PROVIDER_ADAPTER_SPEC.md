# ZelleCard Provider Adapter Specification

**Status:** Proposed contract for Codex implementation  
**Initial providers:** Cardly v2, Gelato REST API, Prodigi v5

## Objective

Normalize greeting-card fulfillment across providers without leaking provider-specific request/response models into ZelleCard domain logic.

## Domain types

### Normalized product
- `provider`: `cardly | gelato | prodigi`
- `providerSku`: exact provider product/variant identifier
- `zelleCardProductId`: internal catalog ID
- `format`: folded card, flat card, postcard, etc.
- `dimensions`: explicit width, height, unit and orientation
- `fold`: none, half-fold, other provider-defined values
- `printAreas`: ordered print surfaces with page/side mapping
- `paper`: provider specification, not inferred marketing copy
- `envelope`: included/optional/not available/unknown
- `supportedDestinations`: confirmed country codes
- `artworkRequirements`: MIME type, max size, resolution, bleed, safe area and page count
- `capabilityEvidence`: docs URL, account confirmation date and commercial confirmation status

### Quote
- Internal quote ID
- Provider and provider SKU
- Quantity
- Destination country and postal code
- Currency
- Item cost
- Print-option cost
- Shipping cost
- Tax/duties when available
- Total
- Shipping method
- Estimated production and delivery window, when returned
- Provider quote reference
- Created/expiry timestamps where provided
- Raw response stored with sensitive data redacted

### Order
- Internal ZelleCard order ID
- Customer ID
- Recipient data reference
- Product/variant snapshot
- Artwork asset IDs and immutable artwork version
- Message content reference
- Provider and provider order ID
- Quote snapshot
- Idempotency key
- Canonical state and provider raw state
- Event history
- Created/submitted/updated timestamps

## Adapter interface

Implement a TypeScript interface. Keep exact signatures aligned with shared Zod schemas:

```ts
interface FulfillmentProvider {
  readonly provider: "cardly" | "gelato" | "prodigi";

  getCapabilities(): Promise<ProviderCapabilities>;
  getProduct(providerSku: string): Promise<NormalizedProduct>;
  validateArtwork(input: ArtworkValidationInput): Promise<ArtworkValidationResult>;
  createPreview?(input: PreviewInput): Promise<PreviewResult>;
  quoteOrder(input: QuoteInput): Promise<NormalizedQuote>;
  submitOrder(input: SubmitOrderInput): Promise<NormalizedProviderOrder>;
  getOrder(providerOrderId: string): Promise<NormalizedProviderOrder>;
  cancelOrder?(providerOrderId: string): Promise<CancelResult>;
  normalizeEvent?(rawEvent: unknown): Promise<NormalizedProviderEvent>;
}
```

Optional methods must be represented in capability metadata. Do not call absent methods. Return typed errors for unsupported actions.

## Provider-specific implementation notes

### Cardly v2
- Base URL: `https://api.card.ly/v2`
- Header: `API-Key`
- Test key prefix: `test_`; live: `live_`.
- Test requests are non-mutating and do not create chargeable orders.
- Follow Cardly's documented content type, including `text/json` where required.
- Use artwork resources, preview endpoint and order endpoints documented by Cardly.
- Implement webhook registration/handling only after reviewing event schema and signature validation instructions.
- Respect 429 and retry guidance.
- Do not assume all mail methods include tracking.

### Gelato
- Base URL: `https://order.gelatoapis.com`
- Header: `X-API-KEY`
- Product UID must be stored as a provider-specific SKU mapping.
- Folded greeting card print files may require multi-page PDF or one raster file per print area; product-specific docs control.
- Obtain shipping/product quote before final checkout.
- Configure webhooks through the provider portal and validate events per current security docs.
- Use provider order/customer/item reference IDs mapped to internal IDs.

### Prodigi v5
- Base URL: `https://api.prodigi.com/v5`
- Header: `X-API-Key`
- Sandbox and live use distinct keys with `sandbox_` and `live_` prefixes.
- Use v5 quote, catalogue, artwork, mockup, draft order, submit, history and shipment endpoints.
- Send `Idempotency-Key` on order creation.
- Do not implement v5 webhook subscription assumptions. Current docs state per-order callbacks remain in v4 format and v5 webhook subscriptions are not available.
- Respect 1,000 requests/hour/key and response rate-limit headers.

## Reliability requirements

- Persist an internal idempotency record before making an external order submission.
- Never automatically retry an ambiguous live order submission unless provider idempotency guarantees duplicate protection or order lookup proves no order was created.
- Use bounded exponential backoff with jitter for retryable 429/5xx/network failures.
- Do not retry non-retryable validation or authorization failures.
- Use correlation IDs across API, queue, provider and webhook logs.
- Verify provider callback/webhook authenticity.
- Make event processing idempotent and tolerate duplicate/out-of-order notifications.
- For providers without webhook support, implement scheduled polling with rate-limit-aware backoff.
- Maintain dead-letter handling and an operator-visible reconciliation queue.

## Contract tests

Each adapter must pass:
1. Authentication failure is surfaced without leaking credentials.
2. Product lookup maps required fields correctly.
3. Unsupported card formats are rejected.
4. Artwork validation catches wrong page count, aspect ratio, size and MIME type.
5. Quote totals preserve currency and line-item breakdown.
6. Sandbox submission never produces a live order.
7. Duplicate submit with same idempotency key does not create a second internal order.
8. Ambiguous network failure is reconciled before retry.
9. Provider status maps to canonical state.
10. Duplicate and out-of-order callbacks do not regress order state.
11. Provider outage does not corrupt the canonical order.
12. Secrets and personal data are redacted from logs.

## Commercial qualification fields

Do not mark a provider production-ready until the business owner has written confirmation of:
- resale/white-label permission for the exact use case
- ownership and permitted use of customer-supplied artwork
- provider content licensing and marketplace restrictions
- branding on card, envelope, packaging and shipping label
- destination coverage and service-level expectations
- refund, reprint, cancellation and lost-mail rules
- API access, rate limits, pricing and support escalation
