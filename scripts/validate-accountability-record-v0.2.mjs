// v0.2 candidate: preserves v0.1 structural rules; explicit version boundary.
import { validateRecord as validateV01 } from './validate-accountability-record.mjs';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function validateRecord(record) {
 if (record === null || typeof record !== 'object' || Array.isArray(record)) return ['record: expected object'];
 if (record.spec_version !== '0.2') return ['record.spec_version: expected 0.2'];
 return validateV01({...record,spec_version:'0.1'});
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 try {
  if (process.argv.length !== 3) throw Error('Usage: node scripts/validate-accountability-record-v0.2.mjs record.json');
  const errors=validateRecord(JSON.parse(readFileSync(process.argv[2],'utf8')));
  console.log(JSON.stringify({valid:errors.length===0,errors,scope:'Candidate structural checks only'},null,2));
  if(errors.length)process.exitCode=1;
 } catch(e){console.error(e.message);process.exitCode=2;}
}
