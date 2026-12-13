// 3GIR accountability evidence v0.1 — portable structural validator.
// No dependencies. No scientific, source authenticity, legal or certification claims.
// Mirrors the published schema constraints plus nonblank strings, unique evidence IDs,
// and mixed-state review when evidence directions conflict. Not a general JSON Schema engine.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function validateRecord(r) {
 const errors=[];
 const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 const shape=(v,keys,p)=>{if(!obj(v)){errors.push(p+": expected object");return false;}for(const k of keys)if(!Object.hasOwn(v,k))errors.push(p+"."+k+": missing");for(const k of Object.keys(v))if(!keys.includes(k))errors.push(p+"."+k+": unexpected");return true;};
 const str=(v,p)=>{if(typeof v!=="string"||v.trim().length===0||[...v].length>4000)errors.push(p+": expected nonblank string up to 4000 characters");};
 const id=(v,p)=>{if(typeof v!=="string"||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(v))errors.push(p+": invalid identifier");};
 const enumCheck=(v,choices,p)=>{if(!choices.includes(v))errors.push(p+": invalid value");};
 const fieldKeys=Array.from({length:8},(_,i)=>"A0"+(i+1));
 const root=["spec_version","case_id","material_type","arrangement","function","observation_window","affected_group","fields"];
 if(!shape(r,root,"record"))return errors;
 if(r.spec_version!=="0.1")errors.push("record.spec_version: expected 0.1");
 id(r.case_id,"record.case_id");enumCheck(r.material_type,["synthetic","documentary"],"record.material_type");
 for(const k of ["arrangement","function","observation_window","affected_group"])str(r[k],"record."+k);
 if(!shape(r.fields,fieldKeys,"fields"))return errors;
 const ids=new Set();
 for(const k of fieldKeys){
  const f=r.fields[k];if(!shape(f,["state","claim","rationale","evidence","rival_explanation"],k))continue;
  enumCheck(f.state,["supported","contradicted","mixed","insufficient","not_applicable"],k+".state");
  for(const t of ["claim","rationale","rival_explanation"])str(f[t],k+"."+t);
  if(!Array.isArray(f.evidence)||f.evidence.length>100){errors.push(k+".evidence: expected array up to 100 items");continue;}
  const dirs=new Set();
  for(const [i,e] of f.evidence.entries()){
   const p=k+".evidence["+i+"]";const keys=["evidence_id","source_reference","locator","document_date","actor","observation_window","applicable_group","direction","observation"];
   if(!shape(e,keys,p))continue;id(e.evidence_id,p+".evidence_id");
   if(ids.has(e.evidence_id))errors.push(p+": duplicate evidence identifier");ids.add(e.evidence_id);
   for(const t of keys.filter(t=>!["evidence_id","direction"].includes(t)))str(e[t],p+"."+t);
   enumCheck(e.direction,["support","contradict","context"],p+".direction");dirs.add(e.direction);
  }
  if(["supported","mixed"].includes(f.state)&&!dirs.has("support"))errors.push(k+": missing supporting evidence");
  if(["contradicted","mixed"].includes(f.state)&&!dirs.has("contradict"))errors.push(k+": missing contradictory evidence");
  if(["supported","contradicted"].includes(f.state)&&dirs.has("support")&&dirs.has("contradict"))errors.push(k+": opposing evidence requires mixed-state review");
 }
 return errors;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw Error('Usage: node scripts/validate-accountability-record.mjs record.json');
    const record = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    const errors = validateRecord(record);
    console.log(JSON.stringify({valid: errors.length === 0, errors, scope: 'Structural checks only'}, null, 2));
    if (errors.length) process.exitCode = 1;
  } catch (e) { console.error(e.message); process.exitCode = 2; }
}
