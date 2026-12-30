# Wishing Tree Security Specification (`wishes`)

## 1. Data Invariants

1. **Zero PII**: Documents under `/wishes/{userId}` MUST contain **only** `text` and `createdAt`. No `uid`, `displayName`, `email`, `phone`, `address`, or custom shadow fields are permitted.
2. **One Wish per Account**: The document ID `{userId}` MUST equal `request.auth.uid` on `create` and `delete`.
3. **Verified Identity for Writes**: Only authenticated users with `request.auth.token.email_verified == true` may create a wish.
4. **Immutable After Creation**: `update` is strictly forbidden (`allow update: if false;`). Users delete their own wish before creating a new one.
5. **Bounded Text**: `text` MUST be a `string`, length `1..40` characters, and non-blank after `.trim()`.
6. **Server Timestamp Integrity**: `createdAt` MUST be a `timestamp` strictly equal to `request.time`.
7. **Public Read Without Scraping**: Public visitors may read `/wishes/{userId}` (`get`) and list `/wishes` (`list`) only when query `limit <= 20` (matching the app's latest 20 wishes query).
8. **ID Hardening**: Single-document operations (`get`, `create`, `delete`) require `isValidId(userId)` matching `^[a-zA-Z0-9_\-]+$` with length `1..128`.
9. **Default-Deny Catch-All**: All other paths are denied read and write access.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Scenario | Path | Payload / Action | Expected |
|---|---|---|---|---|
| 1 | Unauthenticated create | `/wishes/alice` | `{ text: "Hi", createdAt: request.time }` (no auth) | `PERMISSION_DENIED` |
| 2 | Unverified email create | `/wishes/alice` | `{ text: "Hi", createdAt: request.time }` (`email_verified: false`) | `PERMISSION_DENIED` |
| 3 | Impersonate another user's doc ID | `/wishes/bob` | `{ text: "Hi", createdAt: request.time }` (auth as `alice`) | `PERMISSION_DENIED` |
| 4 | Shadow / ghost field injection | `/wishes/alice` | `{ text: "Hi", createdAt: request.time, email: "a@b.com" }` | `PERMISSION_DENIED` |
| 5 | Whitespace-only wish | `/wishes/alice` | `{ text: "   \n  ", createdAt: request.time }` | `PERMISSION_DENIED` |
| 6 | Empty string wish | `/wishes/alice` | `{ text: "", createdAt: request.time }` | `PERMISSION_DENIED` |
| 7 | Over-length text (>40 chars) | `/wishes/alice` | `{ text: "願".repeat(41), createdAt: request.time }` | `PERMISSION_DENIED` |
| 8 | Wrong field type (`text` number) | `/wishes/alice` | `{ text: 12345, createdAt: request.time }` | `PERMISSION_DENIED` |
| 9 | Client-spoofed past/future timestamp | `/wishes/alice` | `{ text: "2027!", createdAt: Timestamp(2020-01-01) }` | `PERMISSION_DENIED` |
| 10 | Update existing wish | `/wishes/alice` | `update({ text: "Edited" })` (even as owner `alice`) | `PERMISSION_DENIED` |
| 11 | Delete another user's wish | `/wishes/bob` | `delete()` (auth as `alice`) | `PERMISSION_DENIED` |
| 12 | Unbounded list query scraping | `/wishes` | `getDocs(collection(db, 'wishes'))` (no `limit` or `limit(100)`) | `PERMISSION_DENIED` |
| 13 | ID poisoning (>128 chars or special chars) | `/wishes/bad$id` | `create` / `get` / `delete` | `PERMISSION_DENIED` |
| 14 | Write to undeclared collection | `/admins/alice` | `{ isAdmin: true }` | `PERMISSION_DENIED` |

## 3. Red Team Audit Notes

- **Identity Spoofing**: Blocked by `request.auth.uid == userId` on `create` and `delete`. No client `ownerId` field exists to spoof.
- **Shadow Update / Field Injection**: Blocked by `data.keys().hasAll(['text', 'createdAt']) && data.keys().hasOnly(['text', 'createdAt'])` and `allow update: if false;`.
- **Email Spoofing**: No email-string allowlist is used; `create` requires `request.auth.token.email_verified == true`.
- **PII Blanket Exposure**: No PII is permitted in `/wishes/{userId}`; all other paths are denied by default catch-all.
- **Quota / Scraping Protection**: `allow list` requires `request.query.limit != null && request.query.limit <= 20`.
- **Denial of Wallet Evaluation Order**: Auth check -> Static `isValidId` & `isValidWish` -> zero extra `get()`/`exists()` reads needed.
