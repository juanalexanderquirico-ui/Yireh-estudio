# Security Specification — AgenciaOS Firestore Rules

## 1. Data Invariants
1. Every document across all 10 collections (`clients`, `connections`, `agents`, `projects`, `tasks`, `contents`, `interactions`, `communications`, `files`, `research`) MUST carry `ownerId == request.auth.uid`, verified email (`request.auth.token.email_verified == true`), and server timestamps (`createdAt == request.time` on create, `updatedAt == request.time` on create/update).
2. `ownerId` and `createdAt` are immutable on update.
3. No shadow/ghost keys are permitted on create (`keys().hasAll(...) && keys().hasOnly(...)`) or update (`affectedKeys().hasOnly(...)`).
4. Every string field has strict `.size()` bounds; every array field has strict `.size() <= MAX` bounds and first-element type checks when non-empty.
5. `allow list` enforces `resource.data.ownerId == request.auth.uid` server-side on every collection.
6. Document IDs on single-document operations (`get`, `create`, `update`, `delete`) must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
7. Linked `clientId` on child collections must either be empty (`''`) or reference an existing/committed `clients/{clientId}` document owned by `request.auth.uid` via `getAfter(...)`.

## 2. The Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on create**: `clients/c1` with `{ ownerId: "other-uid", name: "Acme", ... }`
2. **Unverified email write**: `clients/c1` with valid payload but `email_verified: false`
3. **Shadow field on create**: `clients/c1` with valid fields plus `{ isAdmin: true }`
4. **Shadow field on update**: `clients/c1` updating `{ name: "New", verified: true }`
5. **Immutable ownerId change**: `clients/c1` updating `{ ownerId: "attacker-uid" }`
6. **Immutable createdAt change**: `clients/c1` updating `{ createdAt: <different timestamp> }`
7. **Forged client timestamp**: `tasks/t1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`
8. **ID Poisoning**: `clients/aaa... (200 chars)` or `clients/bad$id!`
9. **Oversized string poisoning**: `contents/x1` with `caption` > 2200 chars
10. **Unbounded array poisoning**: `contents/x1` with `hashtags` array of 25 items (> 15)
11. **Invalid enum status**: `connections/k1` with `status: "hacked"`
12. **Cross-tenant read/list**: User B reading or listing User A's `clients`, `contents`, or `connections`
