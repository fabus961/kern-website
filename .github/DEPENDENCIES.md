# Dependency updates

[Dependabot](dependabot.yml) checks npm manifests daily. It checks GitHub Actions and the PDF export requirements each Monday. The schedule covers version updates. GitHub's advisory alerts and security updates have separate repository settings. Run `npm outdated` and `npm audit` in `tools/` to investigate without changing a lockfile.

The [merge workflow](workflows/dependencies.yml) reads the [policy](dependabot-merge.mjs) from the default branch after the PR checks succeed. It requires a same-repository Dependabot PR against the current main commit, a matching tested head, a clean merge and exactly one existing manifest and its lockfile. The write job never executes code from the PR. It uses GitHub's short-lived repository token and checks the head SHA when merging.

- Automatic updates cover stable patches, plus minor releases of development tools from version 1.0 onwards. The research service limits runtime dependencies to patches.
- Review major changes, prereleases, new packages, new install hooks, non-registry sources, workflow and image edits, Python requirements and lockfile-only changes manually. A failed, stale, blocked or unrecognized PR stays open. Rebase and rerun checks after changes to main. Branch protections still apply.
- Review results in GitHub Actions. Run `node --test .github/dependabot-policy.test.mjs` when changing the policy. Keep the three Kern repositories aligned. If a change causes a regression, revert the merge with its lockfile and repeat the same checks before deployment.
