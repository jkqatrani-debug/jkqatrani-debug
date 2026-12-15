import {generateKeyPairSync,sign,verify,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
// Synthetic local exercise. Keys and trusted checkpoints are generated in memory.
const keys=Object.fromEntries(['A','B','C','X'].map(id=>[id,generateKeyPairSync('ed25519')]));
const lineage={A:'one',B:'two',C:'one'};
const bytes=x=>Buffer.from(JSON.stringify(x));
const hash=x=>createHash('sha256').update(bytes(x)).digest('hex');
const seal=(body,key=body.source)=>({body,sig:sign(null,bytes(body),keys[key].privateKey).toString('base64')});
const valid=r=>{try{return !!lineage[r.body.source]&&verify(null,bytes(r.body),keys[r.body.source].publicKey,Buffer.from(r.sig,'base64'));}catch{return false;}};
const times=[10,20,30], scenarios=[
 ['normal','verified'],['tampered','unknown'],['forged','unknown'],['shared-lineage','unknown'],['replay','unknown'],['deleted','unknown'],['reordered','unknown'],['stale','unknown'],['wrong-case','unknown'],['regression','not_verified'],['signed-falsehood','verified'],['missing-anchor','unknown'],['rewritten-chain','unknown'],['conflict','unknown']];
function run(name){
 const actual=[true,name!=='regression',true].map(x=>name==='signed-falsehood'?false:x);
 const sources=['A',name==='shared-lineage'?'C':'B'];
 const logs=sources.map(source=>{let prev='GENESIS';return times.map((t,i)=>{const b={source,caseId:'demo',seq:i+1,time:t,prev,corrected:name==='signed-falsehood'?true:actual[i]};const r=seal(b);prev=hash(r);return r;});});
 const anchors=logs.map(l=>hash(l.at(-1))); // trusted reference captured before mutation
 const replace=(j,i,patch,key)=>{logs[j][i]=seal({...logs[j][i].body,...patch},key);};
 if(name==='tampered')logs[0][0].body.corrected=false;
 if(name==='forged')replace(0,0,{},'X');
 if(name==='replay')logs[0][1]=logs[0][0];
 if(name==='deleted')logs[0].splice(1,1);
 if(name==='reordered')logs[0].reverse();
 if(name==='stale'||name==='wrong-case'||name==='conflict'||name==='rewritten-chain'){
   const j=0;let prev='GENESIS';logs[j]=logs[j].map((r,i)=>{const b={...r.body,prev};if(name==='stale')b.time-=10;if(name==='wrong-case')b.caseId='other';if(name==='conflict'&&i===1)b.corrected=false;if(name==='rewritten-chain'&&i===1)b.corrected=false;const next=seal(b);prev=hash(next);return next;});
   if(name!=='rewritten-chain')anchors[j]=hash(logs[j].at(-1)); // coherent signed but semantically invalid or conflicting observations
 }
 if(name==='missing-anchor')anchors[0]=null;
 const eligible=logs.map((l,j)=>{let prev='GENESIS';return l.length===times.length&&!!anchors[j]&&hash(l.at(-1))===anchors[j]&&l.every((r,i)=>{const b=r.body;const ok=valid(r)&&b.source===sources[j]&&b.caseId==='demo'&&b.seq===i+1&&b.time===times[i]&&b.prev===prev&&typeof b.corrected==='boolean';prev=hash(r);return ok;});});
 let outcome='unknown';if(eligible.every(Boolean)&&new Set(sources.map(s=>lineage[s])).size===2){const values=times.map((_,i)=>logs.map(l=>l[i].body.corrected));if(values.every(v=>v[0]===v[1]))outcome=values.every(v=>v[0])?'verified':'not_verified';}
 return {name,actual:actual.every(Boolean),outcome};
}
const rows=scenarios.map(([name,expected])=>{const r=run(name);assert.equal(r.outcome,expected,name);return {...r,expected};});
const summary={correct:0,falsePositive:0,falseNegative:0,unknown:0};for(const r of rows){if(r.outcome==='unknown')summary.unknown++;else if((r.outcome==='verified')===r.actual)summary.correct++;else if(r.outcome==='verified')summary.falsePositive++;else summary.falseNegative++;}
console.log(JSON.stringify({scope:'Synthetic signed-log exercise; declared trust and discrete events only, not real source validation or continuous monitoring.',node:process.version,rows,summary},null,2));
