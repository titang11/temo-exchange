# TEMO Exchange refurbishment and release gates

This programme is committed directly to the main branch. It is a staged refurbishment of the existing application, not a replacement build.

## Non-negotiable preservation boundary

- Keep the current Supabase project URL and publishable client key.
- Do not recreate, rename, truncate or migrate existing production tables as part of the UI refurbishment.
- Do not reset, delete or recreate member or staff accounts.
- Preserve existing system roles, capability restrictions, KYC records and their current statuses.
- Preserve the existing backend Row Level Security (RLS) policies and server-side authorization.
- Keep cash, barter and mixed trading, including the existing offer, fulfilment and payment-record workflows.
- Do not introduce a service-role key into the public GitHub Pages application.
- Payment records remain records only; TEMO does not become an escrow or payment-processing service through this work.

## Stage 1 — UI/UX corrections and Android optimisation

Implemented in assets/temo-refurbishment.css:
- Larger, consistent touch targets and form controls.
- Improved small-screen marketplace filter layout and horizontally browsable category chips.
- Better narrow-screen listing-card behaviour.
- Android safe-area spacing for the floating navigation and bottom controls.
- More usable map controls and map legend wrapping.
- Focus-visible states and reduced-motion support.
- Small interaction and page-transition refinements.

The existing navigation, page structure, branding and application workflows remain in place.

## Stage 2 — Marketplace and GeoMarket improvements

Implemented in assets/temo-refurbishment.js:
- Revalidates map coordinates before drawing public pins.
- Escapes listing/service text in map popups.
- Fits the map to available approved public locations without zooming too far.
- Handles stale map requests so a slower previous filter cannot overwrite a newer result.
- Invalidates map dimensions after resize and app visibility changes.
- Keeps the static OpenStreetMap preview usable if Leaflet fails to load.
- Preserves the existing published-listing and approved-service query filters.

No listing visibility, location-sharing preference, database query permissions or RLS policy is widened by the client-side map changes.

## Stage 3 — Authenticated functionality and security testing

A static preservation gate and a repeatable GitHub Actions check are included:
- scripts/check-temo-preservation.mjs
- .github/workflows/temo-quality-gates.yml

These checks verify that the public client still points to the existing Supabase project, expected role guards remain in the application, listing review and public map filters remain present, and cash/barter trading remains represented.

**Important:** static checks cannot prove that production RLS policies or authenticated workflows are secure. Before wider launch, complete the following with separate existing test accounts for each role. Do not create, delete or modify production accounts merely to run these checks.

### Authenticated test matrix

| Test | Member | Seller | Reviewer / agent | Team leader | Administrator |
|---|---:|---:|---:|---:|---:|
| Sign in / sign out and session restore | Required | Required | Required | Required | Required |
| Read only own private profile and KYC data | Required | Required | Required | Required | Required |
| Submit listing; verify pending status | — | Required | — | — | — |
| Publish/reject listing only with authorised review permission | — | — | Required scope only | Required scope | Required |
| Read offers only as authorised participants | Required | Required | — | — | Required only where existing policy permits |
| Complete cash, barter and mixed offers | Required | Required | — | — | Required only where existing policy permits |
| Confirm/dispute payment records as the other party | Required | Required | — | — | Required only where existing policy permits |
| Review KYC only within assigned role and scope | — | — | Assigned cases | Lead scope | Existing admin scope |
| Access staff messaging only when authorised | — | — | If authorised | If authorised | If authorised |
| Attempt direct unauthorized table/RPC access | Must be denied | Must be denied | Out-of-scope denied | Out-of-scope denied | Existing policy only |

### Release blockers

1. Test each role using the existing authorised accounts and verify the result in Supabase logs.
2. Attempt direct unauthorized reads/writes and RPC calls; hidden UI controls are not sufficient evidence of security.
3. Confirm KYC statuses are unchanged by the refurbishment.
4. Test cash-only, barter-only and mixed offers end to end, including both-party completion and payment confirmation/dispute.
5. Confirm public map pins include only published listings and approved, available services whose owners opted into map visibility.
6. Test Android widths including 360px, 390px and 430px, plus a tablet/desktop viewport.
7. Enable Supabase leaked-password protection and review outstanding security-advisor findings before wider launch.
8. Confirm privacy, consumer, tax and agricultural trading obligations for the launch jurisdictions.

## Quality target

The 9/10 target is a release objective, not a score this commit can honestly certify. The application should not be labelled ready for wider public launch until the authenticated test matrix, RLS checks, Android walkthrough and operational readiness checks have been completed and recorded.
