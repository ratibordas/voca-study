---
name: voca-storage
description: Change or audit Voca profile storage, JSON import, backup reminders, dictionary edits or progress migration.
---

1. Trace src/model.ts, update in src/main.tsx and Backup in src/Dictionary.tsx. List shared fields separately from Book fields. Retain the existing storage key and recoverable raw data.
2. Create a synthetic legacy state with two languages, training results and custom settings. Test migration, duplicate ids, missing set references, invalid values, and export then reimport. Test a stale tab before modifying a stored state.
3. Ensure the UI acknowledges writes only after a successful save. Protect import with explicit confirmation. Keep both profiles in the JSON. Never overwrite unreadable storage on startup.
4. Verify in a fresh Edge context using npm run edge and repeat in WebKit using npm run webkit. Update the schema, compatibility notes and corresponding OpenSpec scenarios together.

From release 1.1 onward, use src/backup.ts for both file imports and stored snapshots. Exercise the upgrade and downgrade matrix in voca-release and e2e/backup.spec.ts. Unknown schema versions are refused. Test previous-release snapshots in both directions before each release. Avoid rewriting raw newer storage without an explicit restoration.
