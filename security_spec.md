# Security Specification — Bible Kids Video Creator

## Data Invariants
1. Every story document under `/users/{userId}/stories/{storyId}` belongs strictly to `userId` (`ownerId == request.auth.uid`).
2. Document IDs (`userId`, `storyId`) must match `^[a-zA-Z0-9_\\-]+$` and stay within 128 characters.
3. Unauthenticated users cannot read or write Firestore documents; email verification is required for writes.
4. `ownerId` and `createdAt` are immutable after creation; updates only allow controlled state/status fields.
5. `uploaded` is a terminal upload status that cannot be downgraded after completion.

## Dirty Dozen Test Vectors
1. Unauthenticated read on `/users/u1/stories/s1` -> DENIED.
2. Unverified email write on `/users/u1/stories/s1` -> DENIED.
3. Cross-user read `/users/u2/stories/s1` as `u1` -> DENIED.
4. Cross-user create with spoofed `ownerId: "u2"` -> DENIED.
5. Oversized `title` (> 200 chars) -> DENIED.
6. Invalid `storyId` (`../etc/passwd`) -> DENIED.
7. Shadow field injection (`isAdmin: true`) -> DENIED.
8. Invalid `format` (`"podcast"`) -> DENIED.
9. Changing `ownerId` on update -> DENIED.
10. Changing `createdAt` on update -> DENIED.
11. Modifying a document once `status == "uploaded"` -> DENIED.
12. Unscoped `list` query without `ownerId == request.auth.uid` -> DENIED.
