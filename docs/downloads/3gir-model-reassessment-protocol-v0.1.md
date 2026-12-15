# 3GIR comparative AI and human reassessment protocol v0.1
15 December 2026 — proposed exploratory protocol, not a preregistration or completed evaluation.

## Evidence packet
Use only public sources: [research portfolio](https://jkqatrani-debug.github.io/jkqatrani-debug/), [evidence reassessment packet](3gir-evidence-review-2026-12-15.md), [lab](../open-research-lab.html), [first debate register](3gir-comparative-review-v0.1.json), [citation registry](../citation-registry.html). Do not submit unpublished manuscripts, personal data or private correspondence.

## Common prompt for Claude, Gemini, DeepSeek and independent human reviewers
Independently assess the evidence and distinguish retrieval failure, missing evidence, factual contradiction and verified support. For each claim provide an exact source locator, evidence type, strongest rival explanation and limitations. Assess originality relative to prior work, methodological adequacy, computational reproducibility, empirical support and documented policy uptake. Do not treat synthetic tests, citation, public posting or cryptographic signatures as proof of human agency, scientific validity or policy endorsement. Critique the cost of abstention, common-mode false reports and unobserved intervals. Report negative findings. If a source is inaccessible say so explicitly. Do not invent a score or citation.

## Technical task
Use the public synthetic exercises at pinned revisions:
- [Signed evidence](https://github.com/jkqatrani-debug/jkqatrani-debug/blob/0f83b5328a29b5a8030ef48ac542f85c05e91682/scripts/test-signed-evidence.mjs): 14 cases, 2 correct determinations, 1 false positive, 11 unknown. Reexecuted on Node v22.16.0 on 15 December; local file Git blob ID matched the archived file and output matched the archived JSON. This was an internal recheck, not independent replication.
- [Witness and observation gaps](https://github.com/jkqatrani-debug/jkqatrani-debug/blob/48798a4eaaff51d4e7bd8d21daa14845974af538/scripts/test-evidence-content-witness.mjs): 12 hand-authored scenarios. Two sparse samples: 8 correct, 4 false positives; six samples: 9 correct, 3 false positives; six samples plus stipulated witness: 3 correct, 2 false positives, 7 unknown. JS calculation executed during script creation, exact Node file reexecution pending. Compromised witness and unobserved subinterval remain counterexamples. This is not continuous monitoring or evidence of actual independent sources.
- Reproduce each script locally with Node; record revision, runtime, errors and full outputs. No paid API required.
- Public test cases expose expected logic; they are not a blinded or held-out evaluation set. Before confirmatory model testing, freeze separately authored held-out examples, decide scoring and ethics/consent as applicable, and record deviations.

## Results recording
For each independent first-pass assessment record model/reviewer code, exact model version or disclosed human expertise, date, source access, criterion, evidence locator, judgment, rationale, uncertainty and prior exposure. Preserve raw answers and distinguish browsing from peer-derived evidence. Compare like-for-like evidence access; no invented ratings, no pooled score over incomparable tasks. The first AI debate is historical; second debate and human reviews have not been completed.

## Comparator questions
Compare against meaningful human control, contestable AI by design and applicable oversight provisions via the existing evidence packet. A successful technical check does not establish originality or legal conformity. Require equivalent tasks, baselines and outcomes before claiming comparative effectiveness.
