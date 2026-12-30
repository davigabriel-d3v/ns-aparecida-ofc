# Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. Public catalog (`products`) and site configuration (`settings/lia`, `settings/bio`) may be read by visitors, but can ONLY be created, updated, or deleted by verified admins (`isAdmin()`).
2. All PII-containing lead collections (`quotes`, `messages`, `newsletter`) allow public `create` ONLY with strict schema validation, bounded string/array sizes, initial workflow status (`pending` or `unread`), and server timestamps (`request.time`), and strictly forbid `get`, `list`, `update`, and `delete` for non-admins.
3. All document IDs in parameterized paths must match `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
4. All `createdAt` fields are immutable on update, and `updatedAt` must equal `request.time` on every write.
5. Admin verification requires `request.auth != null && request.auth.token.email_verified == true`, checking either the bootstrapped admin email (`davigabriel.d3v@gmail.com`) or existence in `/admins/$(request.auth.uid)`.

## 2. The "Dirty Dozen" Attack Payloads

1. **Unauthenticated Product Create**: Anonymous user writes to `/products/p1` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Shadow Field**: Authenticated non-admin adds `{ ..., isAdmin: true }` to `/products/p1` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: "davigabriel.d3v@gmail.com"` and `email_verified: false` attempts write to `/settings/lia` -> `PERMISSION_DENIED`.
4. **PII Quote Scraping**: Unauthenticated or non-admin user calls `get` or `list` on `/quotes` -> `PERMISSION_DENIED`.
5. **Quote Status Shortcutting**: Public user creates `/quotes/q1` with `status: "completed"` instead of `"pending"` -> `PERMISSION_DENIED`.
6. **Quote Timestamp Forgery**: Public user creates `/quotes/q1` with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Quote Ghost Field Injection**: Public user creates `/quotes/q1` with extra field `internalNotes: "approved"` -> `PERMISSION_DENIED`.
8. **Message PII Read by Non-Admin**: Signed-in customer calls `get` or `list` on `/messages` -> `PERMISSION_DENIED`.
9. **Newsletter Invalid Email / Type Poisoning**: Public user creates `/newsletter/n1` with `email: "not-an-email"` or `email` > 160 chars -> `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Attacker creates `/products/<200-char-invalid-id!@#>` -> `PERMISSION_DENIED`.
11. **Admin Self-Escalation**: Non-admin signed-in user attempts to create `/admins/<own-uid>` -> `PERMISSION_DENIED`.
12. **Product Immutability Violation**: Admin update modifies `createdAt` or sends an unexpected field -> `PERMISSION_DENIED`.
