# 3GIR Scientific Discussion Hub
15 December 2026 | Public collaboration agenda, AI-assisted preparation

This is a proposed agenda for [GitHub Discussions](https://github.com/jkqatrani-debug/jkqatrani-debug/discussions), not a claim that discussion threads, reviewers or partnerships already exist. The existing [independent review invitation #1](https://github.com/jkqatrani-debug/jkqatrani-debug/issues/1) remains the single recruitment entry point. Contributions are voluntary, unpaid and need not support or cite 3GIR. Use English or Arabic; other languages are welcome with a short English summary where feasible.

## Discussion starters (ready for separate threads)

### D01 — Can a human override actually change an outcome?
Proposed category: Q&A. Compare formal override permissions, an attempted override and a verified binding change in the final decision. Design paired synthetic cases in which interface access is identical but authority or the downstream effect differs. What observation would falsify the claimed distinction? Start with [accountability examples](docs/downloads/3gir-accountability-examples-v0.1.json) and [existing review protocol](docs/downloads/independent-review-protocol-v0.1.md). Do not assert that a simulated outcome occurred in a real institution.

### D02 — Independent reproduction: where do automated checks fail?
Proposed category: General. Run `node scripts/test-signed-evidence.mjs` and `node scripts/test-evidence-content-witness.mjs` locally; capture the exact commit, Node version and full output. Can a compromised witness, coordinated source error or unobserved interval still yield a false positive? Submit one minimal new counterexample, expected versus observed output, and any limitations. Existing tests are public and synthetic, not blinded evidence.

### D03 — Compare AI-only, rule-based and hybrid verification
Proposed category: Ideas. Propose independently authored held-out cases with a common evidence packet, identical access constraints, frozen scoring and separate abstention reporting. Track false positives, false negatives, unknowns and denominators; do not treat unknown as incorrect without a prespecified rule. See [comparative reassessment protocol](docs/downloads/3gir-model-reassessment-protocol-v0.1.md). No paid API is required or authorised; do not post answer keys before the evaluation.

### D04 — Originality, rival theories and critical review
Proposed category: General. Identify a precise overlap with meaningful human control, contestability or existing human-oversight research, using a DOI or stable source locator. Explain what is already established, what is genuinely distinct if anything, and a test that could disconfirm incremental value. Start with the [existing literature checkpoint](docs/downloads/3gir-evidence-review-2026-12-15.md). Criticism and negative findings are explicitly welcome.

### D05 — International collaboration and cross-context transfer
Proposed category: Ideas. Suggest a public, lawfully reusable policy or synthetic scenario from a jurisdiction not yet examined. State source, version, institutional context, language, evidence cutoff, rights and what cannot be compared. Do not rank countries or infer legal compliance from a technical test. For independent studies follow [lab handoff gates](docs/downloads/independent-lab-handoff-v0.1.md) and check the applicable registered protocol first.

## Comment template
- Discussion ID and research question:
- Exact commit / source locator:
- Environment and evidence access:
- Observation, counterexample or competing explanation:
- Expected versus observed result (if applicable):
- Limitations, prior exposure and relevant conflicts:
- Suggested next reproducible action:

Keep first-pass human study ratings and answer keys private until agreed consent, ethics and collection procedures are in place. Never post participant data, private manuscripts, credentials or restricted correspondence. Report security vulnerabilities via [SECURITY.md](SECURITY.md). Follow [community conduct](CODE_OF_CONDUCT.md) and [contribution rules](CONTRIBUTING.md).

## Triage and evidence status
1. Check existing threads and issues; keep a single thread per question. Convert a reproducible defect into an issue only when no duplicate exists.
2. Classify as question, counterexample, reproducibility report, or proposed collaboration. Record the public permalink and date.
3. Preserve negative and inconclusive observations. Label author/AI-assisted checks separately from independent human results. Request consent before identifying participants.
4. A proposed collaboration becomes confirmed only after explicit agreement on scope. An independent review becomes completed only after actual evidence is received and checked.
5. Record unresolved questions and competing explanations; never substitute AI-generated ratings for independent human ratings.

Initial status: five proposed discussion starters; no thread publication or external participation is asserted by this file. Existing recruitment issue #1 is already public. Native discussion links should be added only after creation and verification.
