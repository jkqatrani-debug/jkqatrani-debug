import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateRecord} from './validate-accountability-record-v0.2.mjs';
import {validateRecord as old} from './validate-accountability-record.mjs';
const f=JSON.parse(readFileSync(new URL('../docs/downloads/3gir-accountability-examples-v0.1.json',import.meta.url),'utf8'));
const schema=JSON.parse(readFileSync(new URL('../docs/api/3gir-accountability-v0.2.schema.json',import.meta.url),'utf8'));
const convert=r=>({...structuredClone(r),spec_version:'0.2'});
let n=0;
function check(name,ok){assert.ok(ok,name);n++;console.log('PASS '+name)}
for(const r of f.valid){check(r.case_id+' candidate conversion',validateRecord(convert(r)).length===0);check(r.case_id+' frozen version unchanged',old(r).length===0)}
for(const {record:r} of f.invalid)check(r.case_id+' candidate rejection',validateRecord(convert(r)).length>0);
const a=convert(f.valid[0]);
check('version separation',validateRecord(f.valid[0]).length>0&&old(a).length>0);
const blank=structuredClone(a);blank.fields.A04.rationale='   ';check('blank rationale rejected',validateRecord(blank).some(e=>e.includes('nonblank')));
const duplicate=structuredClone(a);duplicate.fields.A04.evidence.push({...duplicate.fields.A04.evidence[0]});check('duplicate evidence rejected',validateRecord(duplicate).some(e=>e.includes('duplicate evidence')));
const mixed=convert(f.valid.find(r=>r.case_id==='S05'));mixed.fields.A05.state='supported';check('opposing evidence cannot be hidden',validateRecord(mixed).some(e=>e.includes('mixed-state')));
check('schema version',schema.properties.spec_version.const==='0.2');
check('schema nonblank pattern',schema.$defs.field.properties.rationale.pattern==='\\S');
check('schema opposing direction constraints',schema.$defs.field.allOf.length===5);
check('no input mutation',a.spec_version==='0.2'&&f.valid[0].spec_version==='0.1');
console.log(JSON.stringify({synthetic_checks:n,passed:n,scope:'Candidate structural regression; not independent empirical validation'}));
