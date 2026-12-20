---
name: voca-storage
description: Change or audit Voca profile storage, JSON import, backup reminders, dictionary edits or progress migration.
---

1. Trace src/model.ts, update in src/main.tsx and Backup in src/Dictionary.tsx. List shared fields separately from Book fields. Retain the existing storage key and recoverable raw data.
2. Create a synthetic legacy state with two languages, training results and custom settings. Test migration, duplicate ids, missing set references, invalid values, and export then reimport. Test a stale tab before modifying a stored state.
3. Ensure the UI acknowledges writes only after a successful save. Protect import with explicit confirmation. Keep both profiles in the JSON. Never overwrite unreadable storage on startup.
4. Verify in a fresh Edge context using npm run edge and repeat in WebKit using npm run webkit. Update the schema, compatibility notes and corresponding OpenSpec scenarios together.
