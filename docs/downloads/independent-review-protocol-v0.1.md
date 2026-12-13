# Independent review protocol — 3GIR accountability examples v0.1

**Status:** proposed review procedure, 13 December 2026. AI-assisted draft; not independently reviewed, not a preregistration, not a scientific validation or a standard. No reviewers have been recruited under this protocol. This supplementary procedure does not amend QRPP, HASP or any existing decision rule.

## Materials and reproducible baseline

Use the fixed repository revision [60c449b](https://github.com/jkqatrani-debug/jkqatrani-debug/tree/60c449bb1d4f77fdb2baf46e5f92a9f33326c0e8). The synthetic example file is `docs/downloads/3gir-accountability-examples-v0.1.json`. Run `node scripts/verify-accountability-examples.mjs` from the root. The automated smoke test expects 24 cases, including mutations. Its structural checks must not be interpreted as scientific evidence. Record the exact revision, Node version, execution date and output. Report failures, not just successes.

## Independent review design

1. Recruit at least two reviewers independent of the author and each other; disclose relevant conflicts and whether AI assistance was used. Participation must be voluntary, with no endorsement implied. Provide the applicable field definitions and existing rules at the fixed revision.
2. An administrator creates a blinded packet from the five fictional valid cases S01–S05, retaining the case scope and evidence observations but withholding author-assigned field states, answer keys and descriptive hints that disclose answers. Preserve an unchanged source copy and document redactions. Reviewers must not consult the answer-bearing JSON or each other during first-pass coding. The public examples cannot guarantee blinding; record prior exposure. Where blinding is compromised, use newly authored, independently held-out cases and report that separately.
3. Each reviewer independently codes each of A01–A08 using only the existing five labels: supported, contradicted, mixed, insufficient, not applicable. Record evidence IDs, rationale and ambiguity. Missing information is not proof of contradiction or non-applicability. Do not infer a substantive conclusion from structural acceptance.
4. Compare all 40 planned case-field pairs across the two reviewers. Report exact agreement as agreeing paired ratings / available paired ratings, the number of missing ratings, a five-by-five confusion matrix, and disagreements by field. Optionally report unweighted Cohen's kappa if estimable; identify prevalence effects and the very small, non-independent sample. Report any additional reviewers separately or with a stated multi-rater method. Do not count missing ratings as agreement.
5. Compare independently coded states with the original example states as a diagnostic, not as ground truth. Preserve first-pass results before discussion. Record adjudicated changes separately and retain dissent.
6. Specifically examine whether reviewers distinguish a published appeal procedure (S01), implemented binding correction (S02), conflicting exercised-authority records (S05), supplier dependence (S03), and interface changes without changed decision rights (S04). These comparisons are exploratory. No aggregate score, conformity rating or country ranking is produced.
7. Run the existing structural negative fixtures I01–I03 and the mutation suite separately. Document false acceptance or rejection with exact messages. Do not use automated error detection as evidence of human coding reliability.
8. Publish a de-identified review report with revision, recruitment method, conflicts, blinding limitations, exact denominators, missingness, disagreements, amendments and unresolved issues, subject to reviewer consent and applicable terms. Do not collect personal or real case data under this synthetic exercise.

## Recording template

One row per reviewer × case × field:

```csv
reviewer_code,case_id,field_id,state,evidence_ids,rationale,ambiguity,prior_exposure
```

Reviewer codes must be pseudonymous; do not publish identifying information without permission. Use a separate file for adjudication: case_id, field_id, initial_states, final_state, rationale, unresolved_dissent.

## Interpretation and next gate

The exercise tests feasibility and interpretive consistency on a tiny synthetic set; it cannot establish external validity, predictive performance, causal effects, applicability to real institutions, legal compliance or generalizability. No acceptance threshold is selected post hoc. Before a confirmatory study, preregister the sampling strategy, independently authored held-out cases, metrics, thresholds and analysis, and obtain appropriate ethics approval where required. Any future comparison with HUDERIA or other external frameworks must be a separately sourced crosswalk and must not imply equivalence or endorsement.

**Current evidence status:** automated structural test available; independent reviewer recruitment and coding pending; external validation pending. No claim of a completed human study is made.
