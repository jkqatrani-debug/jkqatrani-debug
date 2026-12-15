// Deterministic fixture and registry checks only; no external API or empirical claims.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
function verified(s){return s.decision==="corrected"&&s.notice==="corrected"&&s.protectedFlag===true&&s.readback===true;}
const d=JSON.parse(readFileSync(new URL("../docs/downloads/3gir-open-lab-v0.1.json",import.meta.url),"utf8"));
assert.equal(new Set(d.cases.map(c=>c.id)).size,d.cases.length);
for(const c of d.cases){assert.equal(c.status,"candidate_uncoded");assert.ok(c.source.startsWith("https://")&&c.locator&&c.limitation);}
for(const f of d.synthetic.fixtures){assert.equal(verified(f.state),f.expected,f.id);console.log("PASS "+f.id);}
console.log("Registry: "+d.cases.length+" screening leads; "+d.synthetic.fixtures.length+" synthetic fixture checks passed.");
