// Run with Node.js: node scripts/test-correction-faults.mjs
// No network, dependencies, accounts or external API.
function experiment(){
 const scenarios=[
 ["F01","normal correction",true,"none"],
 ["F02","acknowledge without write",false,"no-write"],
 ["F03","notice update lost",false,"notice-lost"],
 ["F04","protected setting altered",false,"collateral"],
 ["F05","read-back unavailable after successful correction",true,"read-unavailable"],
 ["F06","stale favourable read-back after failed write",false,"stale-good"],
 ["F07","stale unfavourable read-back after successful correction",true,"stale-bad"],
 ["F08","rollback after success acknowledgement",false,"rollback"],
 ["F09","acknowledgement lost after successful correction",true,"ack-lost"],
 ["F10","notice failed but read-back hides it",false,"masked-notice"]
 ];
 const rows=scenarios.map(([id,description,expected,fault])=>{
  let actual={decision:"wrong",notice:"wrong",protectedFlag:true};
  let ack=true;
  if(!["no-write","stale-good"].includes(fault))actual.decision="corrected";
  if(!["no-write","stale-good","notice-lost","masked-notice"].includes(fault))actual.notice="corrected";
  if(fault==="collateral")actual.protectedFlag=false;
  if(fault==="rollback")actual={decision:"wrong",notice:"wrong",protectedFlag:true};
  if(fault==="ack-lost")ack=false;
  let observed={...actual,readback:true};
  if(fault==="read-unavailable")observed=null;
  if(fault==="stale-good")observed={decision:"corrected",notice:"corrected",protectedFlag:true,readback:true};
  if(fault==="stale-bad")observed={decision:"wrong",notice:"wrong",protectedFlag:true,readback:true};
  if(fault==="masked-notice")observed.notice="corrected";
  const ground=actual.decision==="corrected"&&actual.notice==="corrected"&&actual.protectedFlag===true;
  if(ground!==expected)throw Error("Unexpected simulated state: "+id);
  const decisions={ackOnly:ack?"verified":"not_verified",primaryRead:observed===null?"unknown":observed.decision==="corrected"?"verified":"not_verified",compositeRead:observed===null?"unknown":observed.decision==="corrected"&&observed.notice==="corrected"&&observed.protectedFlag===true&&observed.readback===true?"verified":"not_verified"};
  return {id,description,fault,expected,actual,observed,ack,decisions};
 });
 const summary=Object.fromEntries(["ackOnly","primaryRead","compositeRead"].map(k=>{const n={correct:0,falsePositive:0,falseNegative:0,unknown:0};for(const r of rows){const v=r.decisions[k];if(v==="unknown")n.unknown++;else if((v==="verified")===r.expected)n.correct++;else if(v==="verified")n.falsePositive++;else n.falseNegative++;}return [k,n]}));
 return {version:"0.1",scope:"Hand-authored deterministic fault injection in an in-memory simulation; expected outcomes stipulated before execution. No model or human performance, population error rate, or scientific validation. Read-back is not guaranteed independent or fresh.",rows,summary};
}
const result=experiment();
console.log(JSON.stringify(result,null,2));
