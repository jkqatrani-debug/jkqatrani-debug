# 3GIR accountability evidence — v0.2 compatibility candidate
14 December 2026 · Proposed technical revision · AI-assisted preparation

## Scope
This is a separate candidate, not an amendment of the registered research protocol or a validated or accredited standard. The archived v0.1 specification, schemas, examples and validator remain unchanged. No new reuse licence is asserted.

## Changes and rationale
The v0.1 runtime validator already rejects whitespace-only text, duplicate evidence identifiers across fields and a supported/contradicted state that hides opposing evidence. The v0.1 JSON Schema does not express all of these runtime rules. The v0.2 schema adds nonblank string patterns and opposing-direction constraints; cross-field identifier uniqueness still requires the runtime validator. JSON Schema acceptance alone does not establish runtime acceptance. Different regex engines may interpret whitespace differently.

The candidate keeps A01–A08, all evidence states and original decision rules unchanged. It introduces no scores, thresholds, new evidence or empirical claims. An original v0.1 record must not be overwritten. For testing, create a copy with spec_version set to "0.2"; validate and retain the original and conversion log separately. This is not a migration mandate.

## Reproduce
From the repository root with Node.js 22 or newer:
```sh
node scripts/test-accountability-validator.mjs
node scripts/test-accountability-validator-v0.2.mjs
node scripts/validate-accountability-record-v0.2.mjs candidate-record.json
```
[Candidate schema](../api/3gir-accountability-v0.2.schema.json) · [Frozen specification](3gir-accountability-spec-v0.1.md) · [Existing lab handoff](independent-lab-handoff-v0.1.md).

The test suite uses existing fictional examples and mutations, not independent human data. It checks selected schema declarations but does not run a general JSON Schema engine. Before promotion, independently evaluate schema/runtime equivalence, documentation and backwards compatibility, and obtain methodological review. Report negative results and defects via the existing issue tracker. No change to the original protocol is implied.
