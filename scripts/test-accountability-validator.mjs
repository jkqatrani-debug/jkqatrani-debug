// Regression tests for the reusable v0.1 record validator.
// Synthetic examples only; no independent or empirical validation.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { validateRecord } from './validate-accountability-record.mjs';
const f=JSON.parse(readFileSync(new URL('../docs/downloads/3gir-accountability-examples-v0.1.json',import.meta.url),'utf8'));
let n=0;
function check(name,record,expected,error){
 const errors=validateRecord(record);
 assert.equal(errors.length===0,expected,name+': '+errors.join('; '));
 if(error)assert.ok(errors.some(x=>x.includes(error)),name+': wrong rejection');
 n++;console.log('PASS '+name);
}
for(const r of f.valid)check(r.case_id,r,true);
const reasons={I01:'missing contradictory evidence',I02:'missing',I03:'missing supporting evidence'};
for(const {record:r} of f.invalid){assert.ok(reasons[r.case_id]);check(r.case_id,r,false,reasons[r.case_id]);}
const base=f.valid[0], mixed=f.valid.find(x=>x.case_id==='S05');
function mutate(name,fn,expected,error,source=base){const r=structuredClone(source);fn(r);check(name,r,expected,error);}
mutate('canonical not applicable',r=>r.fields.A01.state='not_applicable',true);
mutate('legacy spelling rejected',r=>r.fields.A01.state='not applicable',false,'invalid value');
mutate('context evidence allowed',r=>{r.fields.A04.evidence[0].direction='context';r.fields.A04.state='insufficient';},true);
mutate('documentary shape accepted',r=>r.material_type='documentary',true);
mutate('unknown property',r=>r.extra=true,false,'unexpected');
mutate('blank rationale',r=>r.fields.A04.rationale=' ',false,'nonblank');
mutate('duplicate identifier',r=>r.fields.A04.evidence.push({...r.fields.A04.evidence[0]}),false,'duplicate evidence');
mutate('missing fields',r=>delete r.fields,false,'expected object');
mutate('wrong version',r=>r.spec_version='9.9',false,'expected 0.1');
mutate('invalid identifier',r=>r.case_id='bad id',false,'invalid identifier');
mutate('missing locator',r=>delete r.fields.A04.evidence[0].locator,false,'locator: missing');
mutate('wrong evidence shape',r=>r.fields.A04.evidence=null,false,'expected array');
mutate('opposing evidence cannot be hidden',r=>r.fields.A05.state='supported',false,'mixed-state',mixed);
mutate('overlong text',r=>r.arrangement='x'.repeat(4001),false,'4000');
mutate('too many evidence items',r=>r.fields.A04.evidence=Array.from({length:101},(_,i)=>({...r.fields.A04.evidence[0],evidence_id:'E'+i})),false,'up to 100');
check('null record',null,false,'expected object');
assert.equal(n,24);
console.log(JSON.stringify({synthetic_tests:n,passed:n,scope:'structural only'}));
