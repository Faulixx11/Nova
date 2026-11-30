'use strict';
const assert=require('node:assert/strict'),A=require('../app/assessments.js'),entries=require('../app/assessment-data.js'),E=require('../engine/core.js'),{readAtlas}=require('./import-batch.cjs');
const {catalog}=readAtlas();
const errors=A.validate(entries,catalog);assert.deepEqual(errors,[]);
const counts=A.counts(entries,catalog);assert.ok(counts.caseStudies>=38);assert.ok(counts.standaloneKnowledgeTests>=38);
assert.ok(new Set(entries.map(a=>a.subject)).size>=58);
const depth14=entries.filter(a=>a.id.includes('-depth14-'));assert.equal(depth14.length,40);assert.equal(new Set(depth14.map(a=>a.subject)).size,20);assert.equal(depth14.reduce((n,a)=>n+a.questions.length,0),100);
assert.ok(counts.assessmentQuestions>=290);
for(const a of entries){
 const all=a.questions.map(q=>q.answers[0]),r=A.result(a,all);
 assert.equal(r.score,a.questions.length);assert.equal(r.skipped,0);
 const skipped=A.result(a,a.questions.map(()=>null));assert.equal(skipped.score,0);assert.equal(skipped.skipped,a.questions.length);
 const s=E.initial(),next=A.record(s,a,all,Date.UTC(2026,0,1));
 assert.equal(next.assessmentResults[a.id].score,a.questions.length);assert.equal(next.assessmentResults[a.id].attempts,1);
 assert.ok(E.validBackup(next));assert.deepEqual(next.attempts,s.attempts);assert.deepEqual(next.reviews,s.reviews);
 assert.equal(A.record(next,a,all).assessmentResults[a.id].attempts,2);
}
assert.equal(A.grade({type:'number',answers:['1.75']},'1,75'),1);assert.equal(A.grade({type:'number',answers:['1.75']},'1,750x'),null);
assert.equal(A.grade({type:'number',answers:['1.75']},'0'),0);
assert.throws(()=>A.counts([entries[0],entries[0]],catalog));
assert.throws(()=>A.counts([{...entries[0],questions:entries[0].questions.slice(0,1)}],catalog));
assert.ok(!E.validBackup({...E.initial(),assessmentResults:{'case-invalid':{version:1,total:2,score:3,skipped:0,attempts:1,at:new Date().toISOString()}}}));
console.log('Standalone assessment validation, scoring and profile compatibility',JSON.stringify(counts));
