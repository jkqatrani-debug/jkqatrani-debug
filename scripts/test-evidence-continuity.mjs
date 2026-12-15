// Node.js, no network/dependencies. Run: node scripts/test-evidence-continuity.mjs
function experiment(){
 const policy={actionTime:0,checkpoints:[10,60],maxAge:5,expectedCase:"case-A",expectedRevision:7,independentLineages:2};
 const good={decision:"corrected",notice:"corrected",protectedFlag:true};
 const bad={decision:"wrong",notice:"wrong",protectedFlag:true};
 const check=s=>s.decision==="corrected"&&s.notice==="corrected"&&s.protectedFlag===true;
 const evidence=(time,state,lineage,extra={})=>({caseId:"case-A",revision:7,observedAt:time,receivedAt:time,lineage,state:{...state},...extra});
 const scenarios=[
 ["E01","stable correction with independent current observations",true,"normal"],
 ["E02","two apparent sources share underlying lineage",true,"shared"],
 ["E03","stale favourable observations conceal failed correction",false,"stale"],
 ["E04","future-dated observations",true,"future"],
 ["E05","rollback detected at follow-up",false,"rollback"],
 ["E06","follow-up unavailable",true,"missing"],
 ["E07","conflicting sources during follow-up",false,"conflict"],
 ["E08","wrong case identifier",true,"wrong-case"],
 ["E09","prior revision reused",true,"old-revision"],
 ["E10","both sources falsely report current good state",false,"common-mode"],
 ["E11","temporary regression between checkpoints, later restored",false,"between"],
 ["E12","fresh independent records show no correction",false,"failed"],
 ["E13","timestamp malformed",true,"bad-time"],
 ["E14","dependent notice fails at follow-up",false,"notice"]
 ];
 const rows=scenarios.map(([id,description,expected,fault])=>{
   const states=[good,good,good].map(x=>({...x}));
   if(["stale","common-mode","failed"].includes(fault))states.forEach(s=>Object.assign(s,bad));
   if(fault==="rollback"||fault==="conflict")states[2]={...bad};
   if(fault==="between")states[1]={...bad};
   if(fault==="notice")states[2].notice="wrong";
   if(states.every(check)!==expected)throw Error("ground mismatch "+id);
   const rounds=policy.checkpoints.map((t,i)=>{
     const s=states[i===0?0:2];
     let records=[evidence(t,s,"observer-A"),evidence(t,s,"observer-B")];
     if(fault==="shared")records[1].lineage="observer-A";
     if(fault==="stale")records=records.map(r=>({...r,state:{...good},observedAt:-10}));
     if(fault==="future")records=records.map(r=>({...r,observedAt:t+1}));
     if(fault==="missing"&&i===1)records=[];
     if(fault==="conflict"&&i===1)records[1].state={...good};
     if(fault==="wrong-case")records[1].caseId="case-B";
     if(fault==="old-revision")records[1].revision=6;
     if(fault==="common-mode")records=records.map(r=>({...r,state:{...good}}));
     if(fault==="bad-time")records[1].observedAt=null;
     return {t,records};
   });
   const baseline=rounds[0].records[0]?check(rounds[0].records[0].state)?"verified":"not_verified":"unknown";
   const classify=({t,records})=>{
     const eligible=records.filter(r=>r.caseId===policy.expectedCase&&r.revision===policy.expectedRevision&&typeof r.observedAt==="number"&&Number.isFinite(r.observedAt)&&typeof r.receivedAt==="number"&&Number.isFinite(r.receivedAt)&&r.observedAt>=policy.actionTime&&r.observedAt<=r.receivedAt&&r.receivedAt<=t&&t-r.observedAt<=policy.maxAge&&typeof r.lineage==="string"&&r.lineage.length>0);
     const sources=new Set(eligible.map(r=>r.lineage));
     if(sources.size<policy.independentLineages)return "unknown";
     const statuses=new Set(eligible.map(r=>check(r.state)));
     if(statuses.size!==1)return "unknown";
     return statuses.has(true)?"verified":"not_verified";
   };
   const observations=rounds.map(classify);
   const enhanced=observations.includes("not_verified")?"not_verified":observations.every(x=>x==="verified")?"verified":"unknown";
   return {id,description,expected,simulatedTruth:states,rounds,observations,baseline,enhanced};
 });
 const summary=Object.fromEntries(["baseline","enhanced"].map(k=>{const n={correct:0,falsePositive:0,falseNegative:0,unknown:0};for(const r of rows){const v=r[k];if(v==="unknown")n.unknown++;else if((v==="verified")===r.expected)n.correct++;else if(v==="verified")n.falsePositive++;else n.falseNegative++;}return [k,n]}));
 return {version:"0.1",date:"2026-12-15",scope:"Hand-authored synthetic fault exercise, not human or model performance. Ground truth is simulated at t=10,30,60; not continuous observation. Source lineage labels are assumed accurate, not authenticated. Timing units and thresholds are illustrative, not validated. Negative results retained.",policy,rows,summary};
}
const result=experiment();
console.log(JSON.stringify(result,null,2));
