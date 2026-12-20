---
name: voca-release
description: Verify and, when explicitly authorized, publish a static Voca release to ratibordas/voca-study on GitHub Pages.
---

1. Read AGENTS.md and docs/agent-notes.md. Check requested scope and Git permissions. Verify the repository and the authenticated GitHub login ratibordas for this operation. Leave other sessions untouched.
2. Run npm run check. Open Microsoft Edge and run npm run edge. Run npm run webkit, then use the Safari checklist in docs/agent-notes.md. Test /voca-study/ offline on a fresh browser context. Inspect keyboard focus, overlays, dark and light themes at phone, tablet and desktop widths. Confirm the spec and notes match the build.
3. If publishing is authorized, compare the expected base with the live branch head. Inspect the exact file list and hook file modes. Exclude local artifacts and personal data. Use a non-forcing update. Watch the Pages workflow, check its revision and open the published site in a clean Edge context.
4. Record test results, revision and any known limitations. Keep secrets out of the report.
