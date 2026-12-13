// 3GIR accountability examples v0.1: supplementary structural smoke test.
// AI-assisted, 13 December 2026. Run: node scripts/verify-accountability-examples.mjs
// Not full schema validation, scientific validation, security testing, or independent human review.
// Does not change the QRPP protocol or the original decision rules. Uses synthetic fixtures only.
import { readFileSync } from 'node:fs';
function check(record){
 const errors=[]; const ids=new Set();
 const states=["supported","contradicted","mixed","insufficient","not applicable"];
 const keys=["evidence_id","source_reference","locator","document_date","actor","observation_window","applicable_group","direction","observation"];
 for(let i=1;i<=8;i++){
  const k="A0"+i, f=record?.fields?.[k];
  if(!f){errors.push(k+": absent");continue;}
  if(!states.includes(f.state))errors.push(k+": invalid state");
  if(!Array.isArray(f.evidence)){errors.push(k+": no evidence array");continue;}
  const dirs=f.evidence.map(e=>e?.direction);
  if(["supported","mixed"].includes(f.state)&&!dirs.includes("support"))errors.push(k+": no support");
  if(["contradicted","mixed"].includes(f.state)&&!dirs.includes("contradict"))errors.push(k+": no contradiction");
  if(f.state==="not applicable"&&!(typeof f.rationale==="string"&&f.rationale.trim()))errors.push(k+": missing rationale");
  for(const e of f.evidence){
   for(const key of keys)if(typeof e?.[key]!=="string"||!e[key].trim())errors.push(k+": missing "+key);
   if(e?.evidence_id){if(ids.has(e.evidence_id))errors.push(k+": duplicate evidence ID");ids.add(e.evidence_id);}
  }
 }
 return errors;
}
function run(fixture){
 const results=[...fixture.valid.map(x=>({id:x.case_id,expected:"accept",errors:check(x)})),...fixture.invalid.map(({record:x})=>({id:x.case_id,expected:"reject",errors:check(x)}))];
 const base=fixture.valid.find(x=>x.case_id==="S01");
 const mutations=[["missing locator",x=>delete x.fields.A04.evidence[0].locator],["empty actor",x=>x.fields.A04.evidence[0].actor=""],["invalid state",x=>x.fields.A04.state="verified"],["unsupported contradiction",x=>x.fields.A04.state="contradicted"],["missing NA reason",x=>{x.fields.A01.state="not applicable";x.fields.A01.rationale="";}],["duplicate identifier",x=>x.fields.A04.evidence.push({...x.fields.A04.evidence[0]})]];
 for(const [id,mut] of mutations){const x=JSON.parse(JSON.stringify(base));mut(x);results.push({id,expected:"reject",errors:check(x)});}
 return results.map(x=>({...x,pass:(x.errors.length===0)===(x.expected==="accept")}));
}
const fixture=JSON.parse(readFileSync(new URL('../docs/downloads/3gir-accountability-examples-v0.1.json', import.meta.url),'utf8'));
const results=run(fixture);
console.log(JSON.stringify({passed:results.filter(x=>x.pass).length,total:results.length,results},null,2));
if(results.length!==14||results.some(x=>!x.pass))process.exitCode=1;
