# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified Firestore path is explicitly denied (`allow read, write: if false;`).
2. **PII Isolation**: Patient phone numbers, emails, notes, and doctor profiles (`users`, `appointments`, `claims`) are NEVER readable by unauthenticated callers or unrelated users. Only the record's verified `ownerId` or a verified clinic `isAdmin()` may read or list records.
3. **Public Front-Desk Intake Narrowing**: Unauthenticated Front Desk visitors may ONLY `create` a strictly validated `appointments/{appointmentId}` document with `ownerId == 'public-intake'`, `status == 'waiting'`, `source == 'front-desk'`, `recallStatus == 'none'`, `recallDraft == ''`, bounded field lengths, and `createdAt == request.time && updatedAt == request.time`. They cannot `get`, `list`, `update`, or `delete` any document.
4. **No Self-Assigned Roles**: On `users/{userId}` create, `role` MUST be `'doctor'`, `uid == request.auth.uid`, and `role` is immutable on non-admin updates.
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain unchanged on update; `updatedAt` must equal `request.time` on create and update; `ownerId` is immutable after create.
6. **Terminal State Locking**: Once an appointment reaches `completed` or `canceled`, or a claim reaches `paid` or `rejected`, non-admin doctors cannot mutate it further (admin override permits administrative corrections).
7. **Path ID & Payload Bounds**: Every single-document target operation enforces `isValidId(...)` (`<= 128`, `^[a-zA-Z0-9_\-]+$`), and every string field enforces explicit `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated PII Read**: `GET /appointments/apt-001` with `auth = null` -> DENIED.
2. **Cross-Doctor PII Read**: `GET /appointments/apt-other` where `existing.ownerId == 'docB'` as `'docA'` (non-admin) -> DENIED.
3. **Unscoped List Scraping**: `LIST /appointments` as non-admin without matching `ownerId == request.auth.uid` -> DENIED.
4. **Self-Assigned Admin Escalation**: `CREATE /users/docA` with `{ uid: 'docA', role: 'admin', ... }` -> DENIED.
5. **Role Mutation on Profile Update**: `UPDATE /users/docA` adding `role: 'admin'` -> DENIED.
6. **Shadow / Ghost Field Injection**: `CREATE /appointments/apt-1` including extra field `{ isVerified: true }` -> DENIED (`hasOnly` rejection).
7. **Identity Spoofing on Create**: `CREATE /claims/clm-1` as `docA` with `{ ownerId: 'docB', ... }` -> DENIED.
8. **Backdated Timestamp Forgery**: `CREATE /supplies/sup-1` with client `createdAt` != `request.time` -> DENIED.
9. **Terminal State Mutation**: `UPDATE /appointments/apt-done` (where existing `status == 'completed'`) by non-admin owner -> DENIED.
10. **Value Poisoning on Allowed Update Key**: `UPDATE /appointments/apt-1` setting `status: 'hacked'` or `notes: <2000-char string>` -> DENIED (`isValidAppointment` runs first).
11. **Path ID Poisoning**: `CREATE /supplies/../../evil$id` or 200-character ID -> DENIED (`isValidId`).
12. **Public Booking Privilege Abuse**: Unauthenticated `CREATE /appointments/apt-pub` setting `ownerId: 'docA'` or `status: 'completed'` -> DENIED.
