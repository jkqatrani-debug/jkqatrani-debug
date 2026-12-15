// Run: node scripts/test-evidence-content-witness.mjs
// No external dependencies. Synthetic data only.
function run(){
 const times=[10,20,30,40,50,60];
 const cases=[
 ["W01","stable correction","normal"],
 ["W02","coordinated false reports contradicted by separate witness","collusion"],
 ["W03","coordinated false reports and compromised witness","all-compromised"],
 ["W04","temporary rollback between sparse checkpoints","rollback"],
 ["W05","missing intermediate observation","gap"],
 ["W06","witness shares upstream source despite different name","shared"],
 ["W07","witness conflict despite actual successful correction","conflict"],
 ["W08","witness data stale","stale"],
 ["W09","witness refers to wrong case","wrong-case"],
 ["W10","persistent failed correction confirmed by witness","failure"],
 ["W11","rollback between even the denser observation points","subinterval"],
 ["W12","unknown witness provenance","unknown-lineage"]
 ];
 const classify=(values)=>values.includes("not_verified")?"not_verified":values.every(v=>v==="verified")?"verified":"unknown";
 const rows=cases.map(([id,description,fault])=>{
  const actual=times.map(t=>!(["collusion","all-compromised","failure"].includes(fault)||(fault==="rollback"&&t===30)));
  const actualAcrossWindow=actual.every(Boolean)&&fault!=="subinterval";
  const reports=times.map((t,i)=>{
   const primary=["collusion","all-compromised"].includes(fault)?true:actual[i];
   const witness={time:t,caseId:"demo",revision:7,lineage:"external",value:fault==="all-compromised"?true:actual[i]};
   if(fault==="gap"&&t===30)return {t,primary,secondary:primary,witness:null};
   if(fault==="shared")witness.lineage="upstream-A";
   if(fault==="unknown-lineage")witness.lineage=null;
   if(fault==="conflict"&&t===30)witness.value=false;
   if(fault==="stale")witness.time=t-15;
   if(fault==="wrong-case")witness.caseId="other";
   return {t,primary,secondary:primary,witness};
  });
  const sparse=classify([reports[0],reports.at(-1)].map(r=>r.primary&&r.secondary?"verified":"not_verified"));
  const dense=classify(reports.map(r=>r.primary&&r.secondary?"verified":"not_verified"));
  const witnessRule=classify(reports.map(r=>{
   const w=r.witness;if(!w||w.lineage!=="external"||w.caseId!=="demo"||w.revision!==7||w.time!==r.t||typeof w.value!=="boolean")return "unknown";
   if(r.primary!==r.secondary||r.primary!==w.value)return "unknown";
   return w.value?"verified":"not_verified";
  }));
  return {id,description,fault,actualAcrossWindow,actualAtSamples:actual,reports,sparse,dense,witnessRule};
 });
 const summary=Object.fromEntries(["sparse","dense","witnessRule"].map(k=>{const n={correct:0,falsePositive:0,falseNegative:0,unknown:0};for(const r of rows){const v=r[k];if(v==="unknown")n.unknown++;else if((v==="verified")===r.actualAcrossWindow)n.correct++;else if(v==="verified")n.falsePositive++;else n.falseNegative++;}return [k,n]}));
 return {version:"0.1",date:"2026-12-15",scope:"Synthetic finite-window fault exercise. Separate witness truth, lineage, timestamps and state transitions are stipulated; no authenticated external observer, real AI, human study, continuous observation or population error rates. Conflict yields unknown, not proof of failure.",times,rows,summary};
}
console.log(JSON.stringify(run(),null,2));
