'use strict';
const assert=require('node:assert/strict');
const {auditMetrics}=require('./metrics.cjs');
const r=auditMetrics({"subjects":[{"id":1,"title":"A","topics":[{}]},{"id":2,"title":"B","topics":[{}]}]},{"nodes":[{"subject":1,"explanation":"eins zwei","example":"eins zwei","status":"draft","items":[{"id":"q1","prompt":"Test?","type":"free"}],"studySections":[{"text":"drei","check":["Frage","Antwort"]}]},{"subject":2,"explanation":"eins zwei","source":"https://example.com","status":"factually_reviewed","items":[{"id":"q2","prompt":"Test?","type":"free"}],"studySections":[]}]});
assert.deepEqual(r.targets,{"subjects":205,"nodes":21440,"tasks":72200,"mainTopics":19130,"uniqueWords":2549370,"studySections":57330,"selfChecks":14820,"visualNodes":400,"flashcards":42880});
assert.equal(r.gaps.selfChecks,14819);
assert.equal(r.gaps.studySections,57329);
assert.equal(r.gaps.visualNodes,400);
assert.equal(r.stats.uniqueWords,3);assert.equal(r.stats.duplicateBlocks,2);assert.equal(r.stats.tasks,2);assert.equal(r.stats.selfChecks,1);assert.equal(r.stats.reviewedNodes,1);assert.equal(r.quality.repeatedPromptGroups,1);assert.equal(r.subjects.reduce((a,s)=>a+s.uniqueWords,0),3);assert.equal(r.allNumericalTargetsReached,false);
assert.equal(r.quality.countedTasks,1);
assert.equal(r.quality.exactDuplicateTaskCount,1);
assert.equal(r.gaps.tasks,72199);
assert.equal(r.quality.qualityCounts.missingFeedback,2);
assert.equal(r.quality.depth.under50Words,2);
const q=(id,type,extra)=>({id,type,prompt:"Welche Lösung?",...extra});
const rr=auditMetrics({subjects:[{id:1,title:"A",topics:[{id:"t1",title:"Begriff"},{id:"t2",title:"  BEGRIFF "},{id:"t3",title:"Andere"}]}]},{nodes:[{subject:1,items:[
q("a","choice",{options:["A","B"],answers:["A"]}),
q("b","choice",{options:["B","A"],answers:["A"]}),
q("c","choice",{options:["A","B"],answers:["B"]}),
q("d","multi",{options:["A","B","C"],solution:[0,1]}),
q("e","multi",{options:["C","B","A"],solution:[2,1]}),
q("f","order",{options:["A","B"],solution:[0,1]}),
q("g","order",{options:["B","A"],solution:[1,0]}),
q("h","order",{options:["A","B"],solution:[1,0]})
]}]});
assert.equal(rr.quality.countedTasks,5);assert.equal(rr.quality.exactDuplicateTaskGroups,3);assert.equal(rr.quality.countedTopics,2);assert.equal(rr.gaps.mainTopics,19128);
console.log('Metrics fixture passed');

assert.equal(r.stats.flashcards,0);assert.equal(r.gaps.flashcards,42880);
