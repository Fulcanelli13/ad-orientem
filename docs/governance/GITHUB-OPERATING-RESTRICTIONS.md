# Permanent GitHub Operating Restrictions

> Binding operating constraints across all repositories (including **Ad Orientem** and private commercial repositories such as **MAUBI**).

## Financial restrictions

- Additional GitHub expenditure must remain strictly **$0**.
- Do not increase spending limits.
- Do not purchase GitHub Copilot.
- Do not upgrade GitHub subscriptions.
- Do not purchase Actions minutes, larger runners, or additional storage.
- Do not use paid Codespaces resources.
- Preserve existing student benefits (GitHub Education / student allowances).
- Never make private commercial repositories public to obtain free computing resources.

## Development and testing

- Perform development, builds, regression tests, browser tests, Electron tests, and Android builds locally or within an already included external cloud environment.
- Prefer deterministic scripts over repeated AI analysis.
- Use isolated branches and worktrees (`_worktrees/ad-orientem/<task>`).
- Accumulate related changes locally before pushing.
- Avoid excessive commits, pushes, rebases, and pull request updates.
- Inspect automatic workflow triggers before pushing or opening pull requests.
- Do not repeatedly rerun failed GitHub Actions workflows.
- Distinguish genuine test failures from billing, quota, API, authentication, and runner-provisioning failures.

## CI governance

- Audit workflow duplication and unnecessary trigger fan-out.
- Consolidate redundant workflows without dropping unique test coverage.
- Introduce appropriate concurrency controls and path filters.
- Preserve required release and security gates (`required-main-gate.yml`, `github-pages.yml`).
- Move completed one-off research workflows to manual execution (`workflow_dispatch`) or archive them where justified.
- Do not bypass required checks or misrepresent local tests as GitHub CI results.
- Do not disable all repository workflows indiscriminately.

## GitHub operations

- GitHub remains the canonical source of truth.
- GitHub CLI (`gh`) is authenticated and available.
- Use local Git operations whenever possible.
- Respect API rate limits and secondary rate limits (prefer bulk queries over per-item loops).
- If GitHub temporarily blocks PR creation or other remote operations, continue productive local development and retain changes locally.
- Avoid repeated unsuccessful API requests.
- Do not force-push, delete valuable branches, or overwrite existing work.
- Verify branch ownership and outstanding PR dependencies before implementing changes.

## Project-specific rules

- **MAUBI** and other proprietary commercial repositories must remain **private**.
- **Ad Orientem** uses **GitHub Pages** as its official web publication environment. Do not introduce Vercel deployment or another mandatory hosting dependency.
- Native **Android and iOS** preparation must not unnecessarily consume GitHub Actions resources.
- Do not push policy updates until their exact workflow trigger impact has been assessed locally.
