# External contribution candidate 001 — 15 December 2026

Target: [The Turing Way issue #4495](https://github.com/the-turing-way/the-turing-way/issues/4495). Existing PR #4678 was merged and covered fail-fast terminology, not this proposed definition revision. Source: `book/website/afterword/glossary.md`, blob `e46dcc8f2687df9121d12261136276cb262e745d`, line 566; the testing resources chapter repeats the definition.

## Proposed comment

One remaining definition-review suggestion: the current regression test definition implies that any changed output indicates a defect. Intentional behaviour changes can legitimately change an expected result. Suggested wording: A test that checks whether a software change has unintentionally broken previously working behaviour. It compares observed behaviour with an explicit expected result; expected results may be deliberately revised when requirements change. For example, an approved rounding-policy change from two to three decimal places should update the expected value, while an unintended loss of precision elsewhere should fail.

Source-text review only; no rendered-book build or reproduced software defect claimed. Drafted with ChatGPT assistance. Submission attempted through GitHub connector and rejected with HTTP 403 (resource not accessible by integration). Not posted upstream, accepted, or credited. No collaboration claimed.

## Other opportunities reviewed

Inspect AI #7317 (checkpoint tamper evidence) is assigned; #6753 (human approval cancellation) has an existing proposed fix; #7140 (numeric sign scoring) has a contributor claiming the work. Do not duplicate their work. Inspect AI requires accepted issues before most PRs, and Inspect Evals restricts PRs to pre-approved contributors. Consider independent evaluation registration after actual validation.
