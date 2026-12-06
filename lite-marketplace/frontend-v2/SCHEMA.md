# Firestore schema and security notes

Project: `domains-41de5`  
Database ID: `default` (named database; use `getFirestore(app, "default")`).

## Collections
- `users/{uid}`: user profile. Wallet balance, role, points, tier, bonus slots, referral counters and registration counters are server-managed.
- `users/{uid}/walletTransactions/{txId}`: immutable server-written ledger entries.
- `domains/{fqdn}`: one document per fully qualified domain; created only by `registerDomain`.
- `apiKeys/{keyId}`: user-owned API key metadata; only the owner can revoke.
- `programApplications/{id}`, `moderatorApplications/{id}`: private applicant records; approval is admin-only.
- `invitations/{id}`: private referral records; immutable from the client.

## Security
Firestore rules are in `firestore.rules`. There is intentionally no broad authenticated-user rule: Firestore rules are additive, so a broad allow would bypass collection-specific restrictions.

Deploy only after reviewing the rules against all live collections:
`firebase deploy --only firestore:rules`

Cloud Functions are in `functions/index.js`. Deploy with:
`firebase deploy --only functions`

The `registerDomain` callable uses the user's profile document as a transactional counter lock, so concurrent registrations for one account serialize. Existing auto-ID domain documents must be reconciled/migrated before enabling this counter for accounts that already own domains.

Wallet withdrawals/purchases are server-side and atomic. Deposits are deliberately rejected by the callable: implement and deploy a payment-provider webhook that verifies the provider signature, amount, currency, transaction status and idempotency before crediting a wallet. Do not expose a client-callable deposit operation.

## DNS API deployment blocker
The current DNS proxy exists only as a Vite development-server plugin in `vite.config.ts`. The browser token helper alone does not secure a production API. Do not deploy DNS write access until a production server endpoint verifies Firebase ID tokens, checks domain ownership against Firestore, validates every record name is inside the owned zone, and uses a server-side Cloudflare secret. The Cloudflare credential must never be committed.
