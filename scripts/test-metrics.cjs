'use strict';
const assert=require('node:assert/strict');
const {auditMetrics}=require('./metrics.cjs');
const r=auditMetrics({"subjects":[{"id":1,"title":"A","topics":[{}]},{"id":2,"title":"B","topics":[{}]}]},{"nodes":[{"subject":1,"explanation":"eins zwei","example":"eins zwei","status":"draft","items":[{"id":"q1","prompt":"Test?","type":"free"}],"studySections":[{"text":"drei","check":["Frage","Antwort"]}]},{"subject":2,"explanation":"eins zwei","source":"https://example.com","status":"factually_reviewed","items":[{"id":"q2","prompt":"Test?","type":"free"}],"studySections":[]}]});
assert.equal(r.stats.uniqueWords,3);assert.equal(r.stats.duplicateBlocks,2);assert.equal(r.stats.tasks,2);assert.equal(r.stats.selfChecks,1);assert.equal(r.stats.reviewedNodes,1);assert.equal(r.quality.repeatedPromptGroups,1);assert.equal(r.subjects.reduce((a,s)=>a+s.uniqueWords,0),3);assert.equal(r.allNumericalTargetsReached,false);
assert.equal(r.quality.countedTasks,1);
assert.equal(r.quality.exactDuplicateTaskCount,1);
assert.equal(r.gaps.tasks,14399);
assert.deepEqual(r.targets,{"subjects":200,"nodes":4500,"tasks":14400,"mainTopics":3800,"uniqueWords":500000,"studySections":9954,"selfChecks":2574,"visualNodes":40});
assert.equal(r.gaps.selfChecks,2573);
assert.equal(r.gaps.studySections,9953);
assert.equal(r.gaps.visualNodes,40);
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
assert.equal(rr.quality.countedTasks,5);assert.equal(rr.quality.exactDuplicateTaskGroups,3);assert.equal(rr.quality.countedTopics,2);assert.equal(rr.gaps.mainTopics,3798);
console.log('Metrics fixture passed');
