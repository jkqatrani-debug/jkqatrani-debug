# 3GIR accountability research lab — starter guide v0.1
13 December 2026 · Osama S. Qatrani research programme · Proposed teaching and replication exercise

## Purpose and limits
Use the candidate reporting specification to distinguish a declared route to correction from evidence of exercised corrective authority. This is a classroom and software exercise, not an accredited course, an empirical benchmark, an independent review, or a change to any registered protocol. Read applicable reuse terms before redistribution; no new licence is granted here.

## Resources
- [Specification](3gir-accountability-spec-v0.1.md)
- [Record schema](../api/3gir-accountability-v0.1.schema.json)
- [Synthetic fixtures](3gir-accountability-examples-v0.1.json)
- [QORD training cases and separate international candidates](../qord.html)
- [Independent review workshop](../independent-review.html)
- [Source repository](https://github.com/jkqatrani-debug/jkqatrani-debug)

## Reproducible software exercise
Requirements: Git and Node.js 22 or newer. No package installation or account is required to run the local validator after obtaining the public files. Use a temporary directory; do not modify the frozen fixtures.

```sh
git clone https://github.com/jkqatrani-debug/jkqatrani-debug.git
cd jkqatrani-debug
git rev-parse HEAD
node scripts/test-accountability-validator.mjs
node -e "const fs=require('node:fs'); const f=JSON.parse(fs.readFileSync('docs/downloads/3gir-accountability-examples-v0.1.json','utf8')); fs.writeFileSync('local-example.json',JSON.stringify(f.valid[0],null,2),{flag:'wx'})"
node scripts/validate-accountability-record.mjs local-example.json
```

Record the revision, Node version and test output. The suite expects 24 successful synthetic regression checks at the guide's initial release. The CLI accepts a single JSON record, not the fixture collection. Exit code 0 means structural acceptance, 1 means structural rejection and 2 means a usage or parsing error. Structural acceptance does not establish evidence authenticity, source quality, compliance or validity.

## Teaching exercise (suggested 60 minutes)
1. Read the specification and identify the unit, actor, observation period and affected group (10 minutes).
2. Before inspecting the answer examples, discuss a fictional public appeal procedure with no observed appeals: what can and cannot be inferred (15 minutes).
3. Independently record rationales for A04 (declared route) and A05 (exercised authority), then compare rationales and inspect the examples (15 minutes).
4. Run the validator on a synthetic record and introduce a missing evidence locator or contradictory evidence label; record the rejection (10 minutes).
5. Discuss a rival explanation and a source that would distinguish it. Separate documentary limitations from evidence of absence (10 minutes).

## Assessment and replication boundaries
Evaluate scope, source locator completeness, appropriate evidence-state choice, preservation of contrary evidence and explicit limitations. Do not use these classroom examples as held-out validation cases. For a new research study, predefine eligibility, freeze permitted source packets, recruit independent raters, declare prior exposure, obtain appropriate ethics approval and report disagreement and negative findings. Do not transfer teaching results to a scientific claim.

## Contribution checklist
Report the revision, field ID, synthetic or documentary material type, reproducible steps, observed result, expected result and limitations through the [issue tracker](https://github.com/jkqatrani-debug/jkqatrani-debug/issues). Do not upload personal, confidential or restricted records. Use synthetic or redacted examples. Participation is voluntary; publication or institutional affiliation is not promised.
