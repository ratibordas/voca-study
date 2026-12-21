---
name: voca-release
description: Follow Voca Git flow, versioning and release flow for every feature, fix, release, rollback or local-only experiment in ratibordas/voca-study.
---

## Scope before editing

1. Read AGENTS.md, docs/agent-notes.md, openspec/specs/voca/spec.md, the current README release table and package version. Apply the user's current instructions and Git permissions. This workflow records preferences and does not grant new Git permissions.
2. For authorized repository work verify the exact destination ratibordas/voca-study, authenticated login ratibordas and author identity. Do not switch the global login or use work credentials. Inspect the clean base, main SHA and existing changes. Preserve unrelated changes.
3. Group related work into one coherent release. Start a dedicated branch from verified main before changing the product, e.g. voca/short-topic. Never write features straight to main. Keep local-only experiments outside the published project, repository history, bundles, dependencies, manifests and documentation destined for deployment. Never publish them as a side effect.
4. Reserve the next SemVer version. Use a minor increment for compatible feature batches (1.0.0 → 1.1.0 → 1.2.0), patch for compatible fixes, major for unavoidable breaking changes with an explicit migration plan. A product version and JSON schema version change independently. Keep package.json, package-lock.json and displayed version in sync.

## Prepare and verify

- Update OpenSpec and agent notes as the code changes. Keep README release history newest first. Write docs/releases/X.Y.Z.md in Russian for each release with date, user-facing changes, how to try them, compatibility and migration, limitations, verification, previous release and rollback guidance. Link from README. Do not claim tests, publication or device coverage without evidence.
- Preserve storage keys, stable lesson and word ids, and earlier backup imports. Prefer optional extra fields, test v1 and v2 fixtures and JSON round trips. Keep a pre-upgrade export recoverable. Explain any information that an older client will ignore. Check service-worker updates and offline access under /voca-study/.
- Run npm run check, validate OpenSpec strictly and run the relevant local hooks or equivalent checks. Open Microsoft Edge first, run npm run edge and npm run webkit, and follow the real Safari checklist in docs/agent-notes.md. Cover phone, tablet and desktop, both themes, RU/EN, keyboard and reduced motion. Distinguish emulation from physical devices. Review the exact diff, file modes, licenses and absence of user data and secrets.

## Integrate, publish, verify

1. When authorized, publish the tested changes to their branch. Verify remote branch tip, account and main again. Never force-update. If main moved, reconcile safely and rerun checks. Preserve an explicit merge boundary per batch, so one release can be reverted independently. Verify the merged tree is the tested tree. Start the next release from the new main.
2. Observe GitHub Actions through deployment and verify the SHA, version, offline reload and critical flow on the public Pages URL in a clean context. Keep the release notes tied to that revision. If authorized to publish a GitHub Release, use vX.Y.Z at the verified merge SHA and reuse the reviewed release notes. Never move an existing tag.
3. Record the branch, merge SHA, Actions URL, checks and limitations. For rollback preserve user data and use a new corrective branch reverting the merge or a compatible fix, with a fresh version, checks and release notes. No hard resets, history rewrites, deleting other work or silent loss of newer backups.

## Cross-release backups and experimental branches

Starting with 1.1, export appVersion alongside the independent numeric JSON version. Test missing version, older, same, newer, invalid and unsupported backups. Exercise preview, cancellation, converted-file download without changes and confirmed replacement of both profiles. Use a real previous-release fixture. Preserve compatible extra fields during a downgrade. Never silently overwrite data from a newer client.

If the user explicitly requests a pushed experimental release without rollout, use an isolated branch off the verified release and a prerelease number such as 1.3.0-experimental.1. Review workflow triggers before pushing. Keep it out of main and the stable Pages build. No merge, deployment, production tag, automatic model download or user data. Document simulated versus measured results and opt-in instructions on that branch. A strictly local experiment remains outside the published repository.

For UI changes run the mobile layout regression on Edge and WebKit. Inspect 320, 360, 390, 430 and 768 px at 130%, both interface languages, tap and hover states, checkboxes and file controls. Cover the new section in e2e tests. Preserve the fixed home layout unless explicitly changed by the user.

For every Pages rollout starting with 1.2.3, exercise e2e/startup.spec.ts and check both /voca-study/ and /voca-study/start.html?v=X.Y.Z on the published site. Confirm that the active worker serves the matching HTML and hashed assets offline. Test a stale HTML response and a failed resource update against a previous version. Preserve the recovery URL, direct raw JSON download and existing localStorage key. Do not ask users to clear site data.
