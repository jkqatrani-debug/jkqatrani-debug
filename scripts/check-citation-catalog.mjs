// Structural consistency checker for public citation metadata. Not scientific/source validation.
// Run from repository root: node scripts/check-citation-catalog.mjs
import {readFileSync} from "node:fs";
function audit(catalog,current,snapshot) {
  const failures=[];
  const check=(ok,msg)=>{if(!ok)failures.push(msg)};
  const entry=catalog.datasets.find(d=>d.id==="selected-citations");
  const rows=snapshot.records;
  const normalize=s=>s.trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,"").replace(/\/$/,"");
  check(JSON.stringify(current)===JSON.stringify(snapshot),"Current registry differs from versioned snapshot.");
  check(entry?.records===rows.length,"Catalogue record count mismatch.");
  check(new Set(rows.map(r=>r.id)).size===rows.length,"Duplicate record ID.");
  check(rows.every(r=>typeof r.citing_id==="string"&&r.citing_id.trim()),"Missing citing ID.");
  check(new Set(rows.map(r=>normalize(r.citing_id||""))).size===rows.length,"Duplicate citing ID.");
  check(rows.every(r=>["reference_verified","in_text_verified"].includes(r.evidence_status)),"Unexpected evidence status; review before changing the allowed set.");
  check(rows.every(r=>[r.evidence_locator,r.source,r.checked].every(v=>typeof v==="string"&&v.trim())),"Incomplete evidence metadata.");
  check(rows.every(r=>/^https?:\/\//.test(r.source||"")),"Invalid source URL.");
  return {records:rows.length,failures};
}
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const catalog=read("docs/api/index.json");
const entry=catalog.datasets.find(d=>d.id==="selected-citations");
const current=read("docs/"+entry.formats.find(f=>f.role==="current").path);
const snapshot=read("docs/"+entry.formats.find(f=>f.role==="versioned snapshot"&&f.media_type==="application/json").path);
const result=audit(catalog,current,snapshot);
console.log(JSON.stringify(result,null,2));
if(result.failures.length) process.exitCode=1;
