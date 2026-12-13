// 3GIR supplementary independent review utility v0.1, AI-assisted 2026-12-13.
// Run with Node.js: --self-test, --template, or <reviewer1.json> <reviewer2.json>.
// Input: one separate pseudonymous reviewer's JSON array per file. Null = missing.
// Matrix rows = first reviewer, columns = second reviewer. No data is uploaded.
// The self-test uses invented ratings only. It does not evaluate actual reviewers.
import { readFileSync } from 'node:fs';
function agreement(left,right){
 const labels=["supported","contradicted","mixed","insufficient","not applicable"];
 const cases=Array.from({length:5},(_,i)=>`S0${i+1}`),fields=Array.from({length:8},(_,i)=>`A0${i+1}`);
 const keys=cases.flatMap(c=>fields.map(f=>`${c}/${f}`));
 function parse(rows){
  if(!Array.isArray(rows))throw Error("Expected a JSON array of ratings");
  const m=new Map();
  for(const r of rows){
   const k=`${r?.case_id}/${r?.field_id}`;
   if(!keys.includes(k))throw Error("Unknown case/field: "+k);
   if(m.has(k))throw Error("Duplicate rating: "+k);
   if(r.state!==null&&r.state!==""&&!labels.includes(r.state))throw Error("Invalid state: "+k);
   m.set(k,r.state||null);
  }
  return m;
 }
 const a=parse(left),b=parse(right),matrix=labels.map(()=>labels.map(()=>0)),byField=Object.fromEntries(fields.map(f=>[f,{paired:0,agree:0,disagree:0,missing_pairs:0}]));
 let paired=0,agree=0,missing_left=0,missing_right=0;const disagreements=[];
 for(const k of keys){
  const x=a.get(k),y=b.get(k),[c,f]=k.split("/");
  if(!x)missing_left++;if(!y)missing_right++;
  if(!x||!y){byField[f].missing_pairs++;continue;}
  paired++;byField[f].paired++;matrix[labels.indexOf(x)][labels.indexOf(y)]++;
  if(x===y){agree++;byField[f].agree++;}
  else{byField[f].disagree++;disagreements.push({case_id:c,field_id:f,left:x,right:y});}
 }
 const observed=paired?agree/paired:null;
 const expected=paired?matrix.reduce((sum,row,i)=>sum+row.reduce((s,n)=>s+n,0)*matrix.reduce((s,r)=>s+r[i],0),0)/(paired*paired):null;
 return {notice:"Exploratory agreement only; no scientific validation or real reviewer data implied.",planned_pairs:40,paired,agree,missing_pairs:40-paired,missing_left,missing_right,exact_agreement:observed,kappa:expected===null||expected===1?null:(observed-expected)/(1-expected),labels,matrix,byField,disagreements};
}
function blankTemplate(){
 return Array.from({length:5},(_,i)=>Array.from({length:8},(_,j)=>({case_id:`S0${i+1}`,field_id:`A0${j+1}`,state:null,evidence_ids:[],rationale:"",ambiguity:"",prior_exposure:null}))).flat();
}
function selfTest(){
 const a=blankTemplate(),b=blankTemplate();
 const tests=[];
 function check(name,ok){if(!ok)throw Error("Failed: "+name);tests.push(name);}
 let r=agreement(a,b);check("empty ratings produce null agreement",r.paired===0&&r.kappa===null&&r.missing_pairs===40);
 a[0].state=b[0].state="supported";r=agreement(a,b);check("single identical category has undefined kappa",r.exact_agreement===1&&r.kappa===null&&r.missing_left===39);
 a[1].state=b[1].state="contradicted";r=agreement(a,b);check("perfect two-category agreement",r.kappa===1);
 b[0].state="contradicted";b[1].state="supported";r=agreement(a,b);check("complete reversal",r.kappa===-1&&r.disagreements.length===2);
 b[1].state=null;r=agreement(a,b);check("unpaired item not counted as disagreement",r.paired===1&&r.missing_pairs===39&&r.missing_left===38&&r.missing_right===39);
 for(const [name,rows] of [["duplicate",[a[0],a[0]]],["invalid label",[{...a[0],state:"unknown"}]],["unknown field",[{...a[0],field_id:"A99"}]]]){let rejected=false;try{agreement(rows,b)}catch(e){rejected=true}check(name,rejected);}
 return {synthetic_self_tests:tests.length,passed:tests};
}
const args=process.argv.slice(2);
try {
 let result;
 if(args.length===1&&args[0]==="--self-test")result=selfTest();
 else if(args.length===1&&args[0]==="--template")result=blankTemplate();
 else if(args.length===2)result=agreement(...args.map(p=>JSON.parse(readFileSync(p,"utf8"))));
 else throw Error("Usage: node scripts/reviewer-agreement.mjs --self-test | --template | first.json second.json");
 console.log(JSON.stringify(result,null,2));
} catch(e){console.error(e.message);process.exitCode=1;}
