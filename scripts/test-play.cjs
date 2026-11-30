'use strict';
const assert=require('node:assert/strict');const {planPlay,playPoints,labModel}=require('../app/play.js');
const sample=[{"id":"n1","subject":1,"version":1,"items":[{"id":"q1","family":"f1","type":"free","dimension":"Anwendung"},{"id":"t1","family":"t1","type":"open","dimension":"Transfer"}]},{"id":"n16","subject":16,"version":1,"items":[{"id":"q16","family":"f16","type":"free","dimension":"Anwendung"},{"id":"t16","family":"t16","type":"open","dimension":"Transfer"}]},{"id":"n17","subject":17,"version":1,"items":[{"id":"q17","family":"f17","type":"free","dimension":"Anwendung"},{"id":"t17","family":"t17","type":"open","dimension":"Transfer"}]},{"id":"n36","subject":36,"version":1,"items":[{"id":"q36","family":"f36","type":"free","dimension":"Anwendung"},{"id":"t36","family":"t36","type":"open","dimension":"Transfer"}]},{"id":"n95","subject":95,"version":1,"items":[{"id":"q95","family":"f95","type":"free","dimension":"Anwendung"},{"id":"t95","family":"t95","type":"open","dimension":"Transfer"}]},{"id":"n96","subject":96,"version":1,"items":[{"id":"q96","family":"f96","type":"free","dimension":"Anwendung"},{"id":"t96","family":"t96","type":"open","dimension":"Transfer"}]}],empty={"goals":[1],"paused":[],"seen":{},"attempts":[]},st={"goals":[1],"paused":[],"seen":{},"attempts":[{"node":"n1","item":"q1","score":1,"hint":false,"version":1,"at":"2026-01-01T00:00:00Z"},{"node":"n1","item":"q1","score":1,"hint":false,"version":1,"at":"2026-01-01T00:00:00Z"}]},now=1767398400000,rnd=()=>.3;
assert.equal(planPlay('quest',sample,empty,1,8,now,rnd).tasks.length,2);assert.equal(new Set(planPlay('expedition',sample,empty,1,5,now,rnd).tasks.map(t=>t.node)).size,5);assert.equal(planPlay('mastery',sample,empty,1,8,now,rnd).tasks.length,0);assert.equal(planPlay('mastery',sample,st,1,8,now,rnd).tasks.length,1);assert.equal(planPlay('mastery',sample,st,1,8,Date.parse('2026-01-01T12:00:00Z'),rnd).tasks.length,0);assert.equal(playPoints(sample,st).xp,10);assert.equal(playPoints(sample,{...empty,attempts:[{...st.attempts[0],hint:true}]}).xp,0);assert.equal(labModel('probability',.5).points[1][1],.5);assert.notEqual(planPlay('mystery',sample,empty,1,8,now,()=>0).node,'n1');console.log('NOVA PLAY fixtures passed');

const {LEARNING_ADVENTURES}=require('../app/play.js');
assert.equal(new Set(LEARNING_ADVENTURES.map(a=>a.id)).size,LEARNING_ADVENTURES.length);
for(const a of LEARNING_ADVENTURES){assert.ok(a.goal&&a.stages.length>=4);assert.match(a.stages.at(-1)[0],/Abschluss/);for(const s of a.stages){assert.equal(s[3].length,s[5].length);assert.ok(Number.isInteger(s[4])&&s[4]>=0&&s[4]<s[3].length);assert.ok(s[5].every(x=>typeof x==='string'&&x.length>15));}}
console.log('Curated adventure structure fixtures passed');

const {activeSelection,ACTIVE_PREDICTIONS,evaluatePrediction}=require('../app/active.js');
let order={type:'order',options:['C','A','B']},a=[];
for(const i of [1,2,0])a=activeSelection(order,JSON.stringify(a),'add',i);
assert.deepEqual(a,[1,2,0]);assert.deepEqual(activeSelection(order,JSON.stringify(a),'add',1),a);
assert.deepEqual(activeSelection(order,JSON.stringify(a),'undo'),[1,2]);
assert.deepEqual(activeSelection(order,JSON.stringify(a),'reset'),[]);
let match={type:'match',left:['a','b'],options:['1','2']};
let m=activeSelection(match,'','pair',[1,0]);assert.deepEqual(m,[null,0]);
m=activeSelection(match,JSON.stringify(m),'pair',[0,1]);assert.deepEqual(m,[1,0]);
assert.deepEqual(activeSelection(match,JSON.stringify(m),'pair',[0,0]),[0,0]);
assert.deepEqual(activeSelection(match,JSON.stringify(m),'reset'),[null,null]);
assert.equal(Object.keys(ACTIVE_PREDICTIONS).length,14);
for(const c of Object.values(ACTIVE_PREDICTIONS)){assert.equal(evaluatePrediction(c,String(c.answer)),true);assert.equal(evaluatePrediction(c,String(c.answer+1)),false);assert.equal(evaluatePrediction(c,''),null);}
assert.equal(evaluatePrediction(ACTIVE_PREDICTIONS.alphaBlend,'0,5'),true);
console.log('Active sequence, matching and prediction fixtures passed');

const {checkedAdventureRun}=require('../app/play.js'),E=require('../engine/core.js');
const demo=LEARNING_ADVENTURES.find(a=>a.id==='paris'),run={version:1,answers:[0,1],picked:0};
assert.equal(LEARNING_ADVENTURES.length,58);
for(const id of ["electricity-audit","translation-editor","design-studio-accessible","water-lab","budget-cooperative","historian-desk","data-quality-lab","ecosystem-garden"]){const a=LEARNING_ADVENTURES.find(x=>x.id===id);assert.ok(a);assert.equal(a.stages.length,4);const complete={version:1,answers:a.stages.map(s=>s[4]),picked:null};assert.deepEqual(checkedAdventureRun(complete,a),complete);}
assert.equal(LEARNING_ADVENTURES.reduce((n,a)=>n+a.stages.length,0),232);
assert.equal(new Set(LEARNING_ADVENTURES.flatMap(a=>a.stages.map(s=>s[2].normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de')))).size,232);
assert.deepEqual(checkedAdventureRun(run,demo),run);
assert.equal(checkedAdventureRun({...run,version:2},demo),null);
assert.equal(checkedAdventureRun({...run,answers:[9]},demo),null);
assert.equal(checkedAdventureRun({...run,picked:9},demo),null);
assert.equal(checkedAdventureRun({...run,answers:[0,1,0,0],picked:0},demo),null);
assert.equal(E.validBackup(E.initial()),true);
assert.equal(E.validBackup({...E.initial(),adventureRuns:{paris:run}}),true);
assert.equal(E.validBackup({...E.initial(),adventureRuns:{paris:{...run,picked:-1}}}),false);
assert.equal(E.validBackup({...E.initial(),adventureRuns:[]}),false);
console.log('Adventure resume and backup fixtures passed');
