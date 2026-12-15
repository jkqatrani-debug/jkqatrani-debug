// Structural checks only; not evidence of scientific or human performance.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const load=p=>JSON.parse(read(p));
const a=load('docs/downloads/3gir-open-lab-source-audit-v0.2.json');
const d=load('docs/downloads/3gir-open-lab-results-v0.2.json');
const c=load('docs/api/index.json');
const html=read('docs/open-research-lab.html');
const home=read('docs/index.html');
let n=0;
function check(name,fn){fn();n++;console.log('PASS '+name)}
check('candidate count',()=>assert.equal(d.summary.total,a.records.length));
check('unique candidate identifiers',()=>assert.equal(new Set(a.records.map(r=>r.id)).size,a.records.length));
check('unique primary source URLs',()=>assert.equal(new Set(a.records.map(r=>r.source)).size,a.records.length));
check('declared role',()=>assert.equal(d.summary.declaredHumanRole,a.records.filter(r=>r.human_role==='declared').length));
check('declared review route',()=>assert.equal(d.summary.declaredReviewRoute,a.records.filter(r=>r.review_route==='declared').length));
check('verified remedies',()=>assert.equal(d.summary.independentlyVerifiedRemedies,a.records.filter(r=>r.observed_remedy==='verified').length));
check('lifecycle counts',()=>{for(const [state,count] of Object.entries(d.summary.lifecycle))assert.equal(count,a.records.filter(r=>r.lifecycle===state).length);assert.equal(Object.values(d.summary.lifecycle).reduce((x,y)=>x+y,0),a.records.length)});
check('catalogue counts',()=>assert.equal(c.datasets.find(r=>r.id==='3gir-open-lab').records,a.records.length));
check('candidate provenance',()=>{for(const r of a.records){assert.equal(r.status,'candidate_uncoded');assert.ok(r.source.startsWith('https://')&&r.locator&&r.note&&r.next)}});
check('dashboard data linkage',()=>{for(const [id,value] of Object.entries({'candidate-count':d.summary.total,'declared-role':d.summary.declaredHumanRole,'declared-route':d.summary.declaredReviewRoute,'verified-remedies':d.summary.independentlyVerifiedRemedies}))assert.ok(html.includes('id="'+id+'">'+value));assert.ok(html.includes('3gir-open-lab-results-v0.2.json'))});
check('portfolio navigation',()=>assert.ok(home.includes('href="open-research-lab.html"')));
check('external figures kept separate',()=>{assert.equal(d.external_reports[0].source,'https://www.gao.gov/products/gao-25-107653');assert.deepEqual(d.external_reports[0].counts,[{year:2023,all_ai:571,generative_ai:32},{year:2024,all_ai:1110,generative_ai:282}])});
console.log(n+' structural checks passed; no empirical validation claimed.');
