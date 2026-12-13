# Security Specification — Aplicativo da Igreja

## 1. Data Invariants
1. Only verified administrators (`ricardosantosmid4@gmail.com` or UIDs registered in `/admins/{uid}`) may create, update, or delete `/church_config`, `/events`, `/devotionals`, and `/campuses`.
2. Only the Master Admin (`ricardosantosmid4@gmail.com` with `email_verified == true`) may create, update, or delete `/admins/{adminUid}`.
3. Members can only create their own `/members/{uid}` profile with `credentialStatus == 'pending'` and `memberRole == 'Membro'`. They cannot self-escalate their role or approve their own digital credential.
4. Member PII (`email`, `phone`, `birthDate`, `address`) is readable only by the profile owner or an admin (`get`, `list`).
5. Prayer requests can only be created by verified signed-in users with `userId == request.auth.uid`, `status == 'pending'`, and `pastoralNote == ''`. Private prayer requests (`isPrivate == true`) are only readable by the owner or an admin.
6. All timestamps (`createdAt`, `updatedAt`) are strictly validated against `request.time`, and `createdAt` / `userId` / `uid` are immutable after creation.
7. All document IDs are strictly validated via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/church_config/main` attempting to hijack `radioStreamUrl` -> `PERMISSION_DENIED`.
2. Authenticated non-admin user updating `/church_config/main` `pixKey` -> `PERMISSION_DENIED`.
3. Spoofed admin email with `email_verified == false` writing to `/events/e1` -> `PERMISSION_DENIED`.
4. Member creating `/members/{uid}` with `credentialStatus: "active"` or `memberRole: "Pastor"` -> `PERMISSION_DENIED`.
5. Member updating `/members/{uid}` to change `credentialStatus` from `"pending"` to `"active"` -> `PERMISSION_DENIED`.
6. Non-owner authenticated user attempting `get` on `/members/{otherUid}` to scrape PII -> `PERMISSION_DENIED`.
7. Non-admin authenticated user attempting `list` on `/members` without `where('uid', '==', auth.uid)` -> `PERMISSION_DENIED`.
8. Authenticated user creating `/prayer_requests/p1` with `userId` set to another user's UID -> `PERMISSION_DENIED`.
9. Authenticated user injecting a ghost field `isAdmin: true` on `/members/{uid}` ("Shadow Update") -> `PERMISSION_DENIED`.
10. Authenticated user attempting to read a private prayer request (`isPrivate: true`) belonging to another user -> `PERMISSION_DENIED`.
11. Authenticated user setting client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
12. Authenticated user submitting a 1MB string in `title` or an invalid document ID `../../admin` -> `PERMISSION_DENIED`.
