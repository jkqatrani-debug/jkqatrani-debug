// Exhaustive direction/state structural regression, 14 December 2026.
// AI-assisted; fictional records only. Does not amend the research protocol.
// Run: node scripts/test-evidence-direction-matrix.mjs
import { validateRecord as v01 } from './validate-accountability-record.mjs';
import { validateRecord as v02 } from './validate-accountability-record-v0.2.mjs';

const fields=Array.from({length:8},(_,i)=>'A0'+(i+1));
const directions=['support','contradict','context'];
// Bit mask: support=1, contradict=2, context=4.
// Explicit expected acceptance table from the published structural contract.
const allowed={
 supported:[1,5], contradicted:[2,6], mixed:[3,7],
 insufficient:[0,1,2,3,4,5,6,7],
 not_applicable:[0,1,2,3,4,5,6,7]
};
const results={};
for(const [version,validate] of [['0.1',v01],['0.2',v02]]){
 let total=0,accepted=0,rejected=0,passed=0;
 const failures=[];
 for(const field of fields)for(const [state,masks] of Object.entries(allowed))for(let mask=0;mask<8;mask++){
  const record={spec_version:version,case_id:'SyntheticMatrix',material_type:'synthetic',
   arrangement:'Fictional arrangement',function:'Fictional function',observation_window:'Fictional window',
   affected_group:'Fictional group',fields:Object.fromEntries(fields.map(k=>[k,{
    state:'insufficient',claim:'Fictional claim',rationale:'Fictional rationale',evidence:[],
    rival_explanation:'Fictional alternative'}]))};
  record.fields[field].state=state;
  record.fields[field].evidence=directions.flatMap((direction,i)=>(mask&(1<<i))?[{
   evidence_id:'E'+i,source_reference:'Fictional source',locator:'Fictional locator',
   document_date:'Fictional date',actor:'Fictional actor',observation_window:'Fictional window',
   applicable_group:'Fictional group',direction,observation:'Fictional observation'}]:[]);
  const before=JSON.stringify(record);
  const errors=validate(record),expected=masks.includes(mask),actual=errors.length===0;
  total++;if(actual)accepted++;else rejected++;
  if(actual===expected && before===JSON.stringify(record) && (expected||errors.some(e=>e.startsWith(field+':'))))passed++;
  else failures.push({field,state,mask,expected,actual,errors,mutated:before!==JSON.stringify(record)});
 }
 results[version]={total,passed,accepted,rejected,failures};
}
console.log(JSON.stringify({scope:'Synthetic structural regression only; not scientific validation or independent review',results},null,2));
if(Object.values(results).some(r=>r.total!==320||r.passed!==320||r.accepted!==176||r.rejected!==144))throw Error('Direction matrix regression failed');
