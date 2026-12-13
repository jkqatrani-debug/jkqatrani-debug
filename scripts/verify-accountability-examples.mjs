// 3GIR accountability examples v0.1: supplementary structural smoke test, revision 2.
// AI-assisted, 13 December 2026. Run: node scripts/verify-accountability-examples.mjs
// Not full schema validation, scientific validation, security testing, or independent human review.
// Synthetic fixture conventions only; not a change to the QRPP protocol or original decision rules.
// Rejections must match the intended error, rather than pass on unrelated failures.
import { readFileSync } from 'node:fs';
function check(record){
 const errors=[],ids=new Set(),nonblank=v=>typeof v==="string"&&v.trim().length>0;
 const states=["supported","contradicted","mixed","insufficient","not applicable"];
 const keys=["evidence_id","source_reference","locator","document_date","actor","observation_window","applicable_group","direction","observation"];
 if(record?.spec_version!=="0.1")errors.push("record: wrong fixture version");
 if(record?.material_type!=="synthetic")errors.push("record: not labelled synthetic");
 for(const key of ["case_id","arrangement","function","observation_window","affected_group"])if(!nonblank(record?.[key]))errors.push("record: missing "+key);
 for(let i=1;i<=8;i++){
  const k="A0"+i,f=record?.fields?.[k];
  if(!f||typeof f!=="object"||Array.isArray(f)){errors.push(k+": absent");continue;}
  if(!states.includes(f.state))errors.push(k+": invalid state");
  if(!Array.isArray(f.evidence)){errors.push(k+": no evidence array");continue;}
  const dirs=f.evidence.map(e=>e?.direction);
  if(["supported","mixed"].includes(f.state)&&!dirs.includes("support"))errors.push(k+": no support");
  if(["contradicted","mixed"].includes(f.state)&&!dirs.includes("contradict"))errors.push(k+": no contradiction");
  if(["supported","contradicted"].includes(f.state)&&dirs.includes("support")&&dirs.includes("contradict"))errors.push(k+": conflicting directions require mixed state review");
  if(f.state==="not applicable"&&!nonblank(f.rationale))errors.push(k+": missing rationale");
  for(const e of f.evidence){
   for(const key of keys)if(!nonblank(e?.[key]))errors.push(k+": missing "+key);
   if(nonblank(e?.direction)&&!["support","contradict"].includes(e.direction))errors.push(k+": unknown fixture direction");
   if(nonblank(e?.evidence_id)){const id=e.evidence_id.trim();if(ids.has(id))errors.push(k+": duplicate evidence ID");ids.add(id);}
  }
 }
 return errors;
}
function run(fixture){
 const reasons={I01:"A05: no contradiction",I02:"A08: absent",I03:"A05: no support"};
 const results=[...fixture.valid.map(x=>({id:x.case_id,expected:"accept",errors:check(x)})),...fixture.invalid.map(({record:x})=>({id:x.case_id,expected:"reject",reason:reasons[x.case_id],errors:check(x)}))];
 const base=fixture.valid.find(x=>x.case_id==="S01"),conflict=fixture.valid.find(x=>x.case_id==="S05");
 const mutations=[
 ["missing locator",base,x=>delete x.fields.A04.evidence[0].locator,"A04: missing locator"],
 ["empty actor",base,x=>x.fields.A04.evidence[0].actor="","A04: missing actor"],
 ["invalid state",base,x=>x.fields.A04.state="verified","A04: invalid state"],
 ["unsupported contradiction",base,x=>x.fields.A04.state="contradicted","A04: no contradiction"],
 ["missing NA reason",base,x=>{x.fields.A01.state="not applicable";x.fields.A01.rationale="";},"A01: missing rationale"],
 ["duplicate identifier",base,x=>x.fields.A04.evidence.push({...x.fields.A04.evidence[0]}),"A04: duplicate evidence ID"],
 ["missing case scope",base,x=>x.arrangement=" ","record: missing arrangement"],
 ["unlabelled synthetic",base,x=>x.material_type="empirical","record: not labelled synthetic"],
 ["wrong version",base,x=>x.spec_version="9.9","record: wrong fixture version"],
 ["invalid direction",base,x=>x.fields.A04.evidence[0].direction="maybe","A04: unknown fixture direction"],
 ["contrary evidence hidden by supported label",conflict,x=>x.fields.A05.state="supported","A05: conflicting directions require mixed state review"],
 ["contrary evidence hidden by contradicted label",conflict,x=>x.fields.A05.state="contradicted","A05: conflicting directions require mixed state review"],
 ["whitespace duplicate identifier",base,x=>x.fields.A04.evidence.push({...x.fields.A04.evidence[0],evidence_id:" "+x.fields.A04.evidence[0].evidence_id+" "}),"A04: duplicate evidence ID"],
 ["null evidence array",base,x=>x.fields.A04.evidence=null,"A04: no evidence array"],
 ["justified non-applicability",base,x=>{x.fields.A08.state="not applicable";x.fields.A08.rationale="No temporal claim in this fictional record.";},null],
 ["explicit insufficiency without evidence",base,x=>{x.fields.A04.state="insufficient";x.fields.A04.evidence=[];},null]
 ];
 for(const [id,source,mut,reason] of mutations){const x=JSON.parse(JSON.stringify(source));mut(x);results.push({id,expected:reason?"reject":"accept",reason,errors:check(x)});}
 return results.map(x=>({...x,pass:x.expected==="accept"?x.errors.length===0:typeof x.reason==="string"&&x.errors.includes(x.reason)}));
}
const fixture=JSON.parse(readFileSync(new URL('../docs/downloads/3gir-accountability-examples-v0.1.json', import.meta.url),'utf8'));
const results=run(fixture);
console.log(JSON.stringify({passed:results.filter(x=>x.pass).length,total:results.length,results},null,2));
if(results.length!==24||results.some(x=>!x.pass))process.exitCode=1;
