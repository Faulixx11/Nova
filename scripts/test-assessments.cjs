'use strict';
const assert=require('node:assert/strict'),A=require('../app/assessments.js'),entries=require('../app/assessment-data.js'),E=require('../engine/core.js'),{readAtlas}=require('./import-batch.cjs');
const {catalog}=readAtlas();
const errors=A.validate(entries,catalog);assert.deepEqual(errors,[]);
const counts=A.counts(entries,catalog);assert.ok(counts.caseStudies>=38);assert.ok(counts.standaloneKnowledgeTests>=38);
assert.equal(new Set(entries.map(a=>a.subject)).size,107);
assert.equal(counts.assessmentQuestions,590);
assert.equal(counts.caseStudies,118);assert.equal(counts.standaloneKnowledgeTests,118);
for(const a of entries){
 const all=a.questions.map(q=>q.answers[0]),r=A.result(a,all);
 assert.equal(r.score,a.questions.length);assert.equal(r.skipped,0);
 const skipped=A.result(a,a.questions.map(()=>null));assert.equal(skipped.score,0);assert.equal(skipped.skipped,a.questions.length);
 const s=E.initial(),next=A.record(s,a,all,Date.UTC(2026,0,1));
 assert.equal(next.assessmentResults[a.id].score,a.questions.length);assert.equal(next.assessmentResults[a.id].attempts,1);
 assert.ok(E.validBackup(next));assert.deepEqual(next.attempts,s.attempts);assert.deepEqual(next.reviews,s.reviews);
 assert.equal(A.record(next,a,all).assessmentResults[a.id].attempts,2);
}
for(const id of [105,108,109,110,111,117,119,120,121,122,124,125,128,129,130,131,138,141,163,165]){assert.equal(entries.filter(a=>a.subject===id&&a.kind==='case').length,1);assert.equal(entries.filter(a=>a.subject===id&&a.kind==='knowledge').length,1);}
assert.equal(A.grade({type:'number',answers:['1.75']},'1,75'),1);assert.equal(A.grade({type:'number',answers:['1.75']},'1,750x'),null);
assert.equal(A.grade({type:'number',answers:['1.75']},'0'),0);
assert.throws(()=>A.counts([entries[0],entries[0]],catalog));
assert.throws(()=>A.counts([{...entries[0],questions:entries[0].questions.slice(0,1)}],catalog));
assert.ok(!E.validBackup({...E.initial(),assessmentResults:{'case-invalid':{version:1,total:2,score:3,skipped:0,attempts:1,at:new Date().toISOString()}}}));
console.log('Standalone assessment validation, scoring and profile compatibility',JSON.stringify(counts));

const finals=A.buildFinals(catalog,readAtlas().data);
assert.ok(finals.length>0);
assert.equal(finals.length,new Set(finals.map(x=>x.subject)).size);
const data=readAtlas().data,nodesById=new Map(data.nodes.map(n=>[n.id,n]));
for(const final of finals){
 const s=catalog.subjects.find(s=>s.id===final.subject),c=s.courses.find(c=>c.level===final.level);
 assert.deepEqual(final.coveredNodes,c.nodeIds);assert.ok(final.questions.length>=6);
 assert.ok(final.questions.some(q=>['Anwendung','Transfer'].includes(q.dimension)));
 assert.ok(final.coveredNodes.every(id=>final.questions.some(q=>q.sourceNode===id)));
 assert.ok(final.questions.every(q=>nodesById.get(q.sourceNode).items.some(item=>item.id===q.sourceItem&&item.prompt===q.prompt)));
 const next=A.record(E.initial(),final,final.questions.map(q=>q.answers[0]));assert.ok(E.validBackup(next));assert.equal(next.assessmentResults[final.id].score,final.questions.length);
}
assert.deepEqual(finals,A.buildFinals(catalog,data));
assert.deepEqual(A.buildFinals({subjects:[]},{nodes:[]}),[]);
assert.equal(A.counts(entries,catalog,data).finalExams,finals.length);
console.log('Complete course-level practice examination blueprints:',finals.length);
