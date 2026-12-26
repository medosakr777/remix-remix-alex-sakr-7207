# Security Specification — Alex sakr User Registration

## 1. Data Invariants
- Every document in `/users/{userId}` MUST belong strictly to the authenticated user whose `request.auth.uid == userId` and `request.resource.data.uid == request.auth.uid`.
- All writes require a verified email token (`request.auth.token.email_verified == true`).
- Email and display name are private PII: `get` is restricted strictly to the owner (`request.auth.uid == userId`). `list` is explicitly denied to prevent scraping. Owner-only `delete` requires a verified account for account deletion compliance.
- Optional `photoURL` (if present) MUST be a string `<= 512` chars starting with `https://`.
- No shadow/ghost fields (such as `role`, `isAdmin`, or `plan`) are allowed on `create` or `update`.
- `uid` and `createdAt` are immutable after creation.
- `createdAt` and `updatedAt` MUST equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads (All MUST fail with PERMISSION_DENIED)
1. **Unauthenticated read**: `GET /users/alice` with `auth: null`.
2. **Cross-user PII read**: `GET /users/alice` with `auth.uid: "bob"`.
3. **Collection list scraping**: `LIST /users` with `auth.uid: "alice"`.
4. **Unverified email write**: `CREATE /users/alice` with `email_verified: false`.
5. **UID spoofing on create**: `CREATE /users/alice` with `auth.uid: "bob"` or `data.uid: "bob"`.
6. **Ghost/shadow field on create**: `CREATE /users/alice` containing `isAdmin: true` or `role: "admin"`.
7. **Missing required field**: `CREATE /users/alice` omitting `displayName` or `email`.
8. **Oversized or unsafe URL poisoning**: `CREATE /users/alice` with `displayName` length 200 (> 60), `photoURL` length 1000 (> 512), or `photoURL: "javascript:alert(1)"`.
9. **ID poisoning**: `GET /users/bad$id/..` failing `^[a-zA-Z0-9_-]+$`.
10. **Client-forged timestamp**: `CREATE /users/alice` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Mutating immutable field**: `UPDATE /users/alice` modifying `uid` or `createdAt` or `email`.
12. **Shadow update / invalid type**: `UPDATE /users/alice` adding `premium: true` or setting `displayName: 12345`.
