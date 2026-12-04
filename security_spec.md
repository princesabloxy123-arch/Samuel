# Security Specification — Samuel Mascarenha Advocacia & Commodities

## 1. Data Invariants
1. **Owner-Only PII Isolation**: A `users/{userId}` document containing email, phone, and CPF/CNPJ can only be read or modified by its owner (`request.auth.uid == userId`) or a verified admin.
2. **No Self-Privilege Escalation**: During `users/{userId}` creation, `role` must strictly be `'client'`. Users cannot elevate `role` to `'admin'` or write to `admins/{userId}`.
3. **Private Commodities Desk**: `commodity_offers` and `client_reports` can NEVER be listed or read by unauthenticated visitors or other clients (`resource.data.ownerId == request.auth.uid` / `resource.data.clientUid == request.auth.uid` or `isAdmin()`).
4. **Terminal State Locking**: Once a `commodity_offers` document reaches `'Concluída'` or `'Recusada'`, or `legal_processes` reaches `'Concluído'`, or `case_inquiries` reaches `'Encerrado'`, non-admin clients cannot mutate it.
5. **Path Variable & Payload Size Hardening**: Every document ID must satisfy `^[a-zA-Z0-9_\-]+$` (`size <= 128`) and every string field has explicit `.size()` bounds.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` on create/update, and `createdAt` + `ownerId`/`createdBy`/`uid` are immutable after creation.

## 2. The "Dirty Dozen" Payloads
1. **P1 (Shadow Role Escalation on Profile Create)**: Authenticated client sends `{ uid: auth.uid, role: 'admin', ... }` to `/users/{auth.uid}` -> **MUST FAIL (`PERMISSION_DENIED`)**.
2. **P2 (Shadow Field / Ghost Property)**: Authenticated user creates `/commodity_offers/{id}` with extra field `isApprovedByAdmin: true` -> **MUST FAIL (`PERMISSION_DENIED`)**.
3. **P3 (Cross-User PII Read)**: User A calls `get(/users/{userB})` -> **MUST FAIL (`PERMISSION_DENIED`)**.
4. **P4 (Unauthenticated Commodities List)**: Anonymous visitor calls `list(/commodity_offers)` -> **MUST FAIL (`PERMISSION_DENIED`)**.
5. **P5 (Cross-Client Commodity Offer Theft)**: User A queries `/commodity_offers` with `ownerId == userB` or reads `/commodity_offers/{offerOfB}` -> **MUST FAIL (`PERMISSION_DENIED`)**.
6. **P6 (Cross-Client Report Read)**: User A reads `/client_reports/{reportOfB}` -> **MUST FAIL (`PERMISSION_DENIED`)**.
7. **P7 (Identity Spoofing on Inquiry Create)**: User A creates `/case_inquiries/{id}` with `ownerId: userB` -> **MUST FAIL (`PERMISSION_DENIED`)**.
8. **P8 (Client Self-Approving Commodity Counter-Offer)**: User A updates `/commodity_offers/{id}` attempting to modify `status` to `'Aprovada'` or `counterOfferBrl` -> **MUST FAIL (`PERMISSION_DENIED`)**.
9. **P9 (Terminal State Mutation)**: User A updates `/case_inquiries/{id}` after status is `'Encerrado'` -> **MUST FAIL (`PERMISSION_DENIED`)**.
10. **P10 (ID Poisoning / 1.5KB Document ID)**: User attempts write to `/case_inquiries/${'a'.repeat(300)}` or `/case_inquiries/invalid$id` -> **MUST FAIL (`PERMISSION_DENIED`)**.
11. **P11 (Client-Forged Timestamp)**: User A creates `/appointments/{id}` with `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()` -> **MUST FAIL (`PERMISSION_DENIED`)**.
12. **P12 (Unverified Email Spoofing Admin)**: User with `email: 'princesabloxy123@gmail.com'` and `email_verified: false` attempts to write `/office_settings/public` -> **MUST FAIL (`PERMISSION_DENIED`)**.
