# Security Specification (`wishes`, `craftingLeaderboard`, `playerBackpacks`)

## 1. Data Invariants

### `/wishes/{userId}` (Public Read, Owner Create/Delete, Immutable)
- Strict fields ONLY: `text` (1–40 chars, non-blank), `createdAt` (`request.time`).
- Zero PII; doc ID = `request.auth.uid`; `update` forbidden; `list` requires `limit <= 20`.

### `/craftingLeaderboard/{userId}` (Public Read Top 20, Owner Create/Improve/Delete)
- Strict fields ONLY: `nickname` (1–16 chars, non-blank), `bestTimeMs` (number, `3000..3600000`), `completedAt` (`request.time`).
- Zero email/phone/address/UID field; doc ID = `request.auth.uid`.
- `list` requires `request.query.limit != null && request.query.limit <= 20`.
- `update` allows ONLY `['nickname', 'bestTimeMs', 'completedAt']` AND enforces `incoming().bestTimeMs <= existing().bestTimeMs` (users can improve their PB or update nickname, never overwrite with a slower time).
- `delete` allowed strictly by owner.

### `/playerBackpacks/{userId}` (Strictly Private Owner-Only)
- Strict fields ONLY: `xp` (int `0..10000000`), `kills` (int `0..1000000`), `ores` (map with exact keys `['coal','iron','gold','diamond','emerald']`, each int `0..1000000`), `updatedAt` (`request.time`).
- `get`, `create`, `update`, `delete` allowed strictly by `request.auth.uid == userId` (`create`/`update` require `email_verified == true`).
- `list` strictly forbidden (`allow list: if false;`).

## 2. Adversarial Test Matrix (Dirty Dozen + New Collections)

| # | Attack Scenario | Collection | Expected |
|---|---|---|---|
| 1 | Unauthenticated wish create | `wishes` | `PERMISSION_DENIED` |
| 2 | Unverified email write | `wishes` / `craftingLeaderboard` / `playerBackpacks` | `PERMISSION_DENIED` |
| 3 | Impersonate another user's doc ID | all 3 | `PERMISSION_DENIED` |
| 4 | Shadow / PII field injection (`email`) | all 3 | `PERMISSION_DENIED` |
| 5 | Whitespace / empty `text` or `nickname` | `wishes` / `craftingLeaderboard` | `PERMISSION_DENIED` |
| 6 | Over-length `text` (>40) or `nickname` (>16) | `wishes` / `craftingLeaderboard` | `PERMISSION_DENIED` |
| 7 | Client-spoofed timestamp | all 3 | `PERMISSION_DENIED` |
| 8 | Impossible speedrun time (`bestTimeMs: 100`) | `craftingLeaderboard` | `PERMISSION_DENIED` |
| 9 | Update leaderboard with slower time | `craftingLeaderboard` | `PERMISSION_DENIED` |
| 10 | Unbounded `list` query (>20 or missing limit) | `wishes` / `craftingLeaderboard` | `PERMISSION_DENIED` |
| 11 | Read another user's backpack | `playerBackpacks` | `PERMISSION_DENIED` |
| 12 | List `playerBackpacks` collection | `playerBackpacks` | `PERMISSION_DENIED` |
| 13 | Negative XP/kills or extra ore key (`netherite`) | `playerBackpacks` | `PERMISSION_DENIED` |
| 14 | Update immutable wish | `wishes` | `PERMISSION_DENIED` |
| 15 | Delete another user's record | all 3 | `PERMISSION_DENIED` |
| 16 | Undeclared collection write | `admins` | `PERMISSION_DENIED` |
