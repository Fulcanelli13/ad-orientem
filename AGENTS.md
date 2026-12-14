# Repository Engineering Instructions (Ad Orientem)

All contributors and coding agents working in this repository must follow:

1. **[Permanent GitHub Operating Restrictions](docs/governance/GITHUB-OPERATING-RESTRICTIONS.md)** — Binding $0 additional GitHub spend rule, local-first testing and builds, workflow trigger assessment before pushing, CI governance, rate-limit discipline, and GitHub Pages-only publication policy.
2. **[Repository Control Centre](docs/REPOSITORY-START-HERE.md)** — Canonical issue owners, `main` as source of truth, `R17_NATIVE` Mass reader authority, and safe branch/PR hygiene.
3. **[PR Pipeline Policy](docs/PR-PIPELINE-POLICY.md)** — One workstream / one active integration branch, unique-delta verification before superseding PRs, and separation of implementation from independent certification.

## Quick Local Preflight Before Any Push

1. Run local tests (`npm test` / domain suites) in your isolated worktree under `_worktrees/ad-orientem/`.
2. Assess exact CI trigger impact of changed files:
   ```powershell
   node tools/governance/consolidate-workflows.mjs --simulate-diff (git diff --name-only origin/main)
   ```
3. Accumulate related edits into a single clean push rather than pushing incremental fixups that multiply GitHub Actions runs.
