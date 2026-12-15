# Reproduce the 3GIR Open Research Lab v0.2

[Launch the fixed revision in Binder](https://mybinder.org/v2/gh/jkqatrani-debug/jkqatrani-debug/1384117e161fc3e8d6ad74727115ec977d2af578?urlpath=lab)

This public, exploratory environment requires no paid API key. Binder is a shared service with resource limits; launch/build availability is not guaranteed. Environment configuration exists at the linked revision; a successful hosted build has not been verified. Dependencies are major-version constrained, not fully locked.

In JupyterLab open a terminal at the repository root and run:

```sh
git rev-parse HEAD
node --version
node scripts/test-open-lab.mjs
node scripts/test-open-lab-v02.mjs
```

Expected: eight deterministic synthetic fixture checks and twelve structural checks. These were verified in GitHub Actions on 15 December 2026 ([run 49610469430](https://github.com/jkqatrani-debug/jkqatrani-debug/actions/runs/49610469430)). They are not human or model performance measures. For a local alternative, use Node.js 22 or later with the same public revision. No npm installation is required.

The seven source-audit candidates are not independently validated outcomes. Do not enter personal, confidential or restricted data into a shared environment. Voluntary methodological feedback: https://github.com/jkqatrani-debug/jkqatrani-debug/issues/1 . Record revision, versions, observed output and failures; no favourable result is expected.
