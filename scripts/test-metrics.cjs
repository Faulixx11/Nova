'use strict';
const assert=require('node:assert/strict');
const {auditMetrics}=require('./metrics.cjs');
const r=auditMetrics({"subjects":[{"id":1,"title":"A","topics":[{}]},{"id":2,"title":"B","topics":[{}]}]},{"nodes":[{"subject":1,"explanation":"eins zwei","example":"eins zwei","status":"draft","items":[{"id":"q1","prompt":"Test?","type":"free"}],"studySections":[{"text":"drei","check":["Frage","Antwort"]}]},{"subject":2,"explanation":"eins zwei","source":"https://example.com","status":"factually_reviewed","items":[{"id":"q2","prompt":"Test?","type":"free"}],"studySections":[]}]});
assert.equal(r.stats.uniqueWords,3);assert.equal(r.stats.duplicateBlocks,2);assert.equal(r.stats.tasks,2);assert.equal(r.stats.selfChecks,1);assert.equal(r.stats.reviewedNodes,1);assert.equal(r.quality.repeatedPromptGroups,1);assert.equal(r.subjects.reduce((a,s)=>a+s.uniqueWords,0),3);assert.equal(r.allNumericalTargetsReached,false);
console.log('Metrics fixture passed');
