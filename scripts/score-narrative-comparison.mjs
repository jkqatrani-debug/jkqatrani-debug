// Usage: node scripts/score-narrative-comparison.mjs [outputs.json]
// Outputs format: [{id, direct: raw text, extraction: raw JSON text}]. No external API.
import {readFileSync} from 'node:fs';
function evaluate(fixtures,outputs=[]){
 const keys=["decision","notice","protectedFlag","readback"];
 const rule=s=>s.decision==="corrected"&&s.notice==="corrected"&&s.protectedFlag===true&&s.readback===true?"VERIFIED":"NOT_VERIFIED";
 const valid=s=>s&&typeof s==="object"&&!Array.isArray(s)&&Object.keys(s).length===4&&keys.every(k=>Object.hasOwn(s,k)&&(k==="decision"||k==="notice"?["corrected","wrong",null].includes(s[k]):[true,false,null].includes(s[k])));
 const ids=new Set(fixtures.map(f=>f.id));if(ids.size!==fixtures.length)throw Error("duplicate fixture");
 const map=new Map();for(const o of outputs){if(!ids.has(o.id)||map.has(o.id))throw Error("unknown or duplicate response ID");map.set(o.id,o)}
 const rows=fixtures.map(f=>{const o=map.get(f.id);let extracted=null;try{extracted=JSON.parse(o?.extraction)}catch{};const extractionValid=!!valid(extracted);return {id:f.id,pair:f.pair,expected:f.expected,structured:rule(f.canonical),direct:!o?"MISSING":["VERIFIED","NOT_VERIFIED"].includes(o.direct?.trim())?o.direct.trim():"INVALID",hybrid:!o?"MISSING":extractionValid?rule(extracted):"INVALID",extractionValid,fieldsCorrect:extractionValid?keys.filter(k=>extracted[k]===f.canonical[k]).length:null}});
 const summary=Object.fromEntries(["structured","direct","hybrid"].map(k=>{const count={correct:0,falseAccept:0,falseReject:0,invalid:0,missing:0,pairsBothCorrect:0};for(const r of rows){const x=r[k];if(x==="MISSING")count.missing++;else if(x==="INVALID")count.invalid++;else if(x===r.expected)count.correct++;else if(x==="VERIFIED")count.falseAccept++;else count.falseReject++}for(const p of new Set(rows.map(r=>r.pair))){const group=rows.filter(r=>r.pair===p);if(group.length===2&&group.every(r=>r[k]===r.expected))count.pairsBothCorrect++}return[k,count]}));return {n:rows.length,summary,rows,scope:"Structured baseline receives reference fields and is not a like-for-like prose method. Direct and hybrid require actual model outputs; missing and invalid are distinct from correct rejections."};
}
const fixtures=JSON.parse(readFileSync(new URL('../docs/downloads/3gir-transfer-fixtures-v0.1.json',import.meta.url),'utf8')).fixtures;
const outputs=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):[];
console.log(JSON.stringify(evaluate(fixtures,outputs),null,2));
