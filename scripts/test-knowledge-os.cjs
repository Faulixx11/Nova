'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const E=require('../engine/core.js');
const K=require('../engine/knowledge.js');
const D=require('../engine/debugger.js');
const G=require('../engine/genesis.js');
const F=require('../engine/forge.js');
const R=require('../engine/reality.js');
const Echo=require('../engine/echo.js');
const journeys=require('../atlas/journeys.js');
const errors=require('../atlas/debugger-content.js');
const echoContent=require('../atlas/echo-content.js');
const forgeContent=require('../atlas/forge-content.js');
const realityContent=require('../atlas/reality-content.js');

const root=path.join(__dirname,'..','atlas');
const sandbox=vm.createContext({});
const files=['catalog.js','init.js',...fs.readdirSync(root).filter(name=>/^data-.*\.js$/.test(name)).sort(),'load.js'];
for(const name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),sandbox,{filename:name});
const {nodes,subjects}=JSON.parse(vm.runInContext('JSON.stringify({nodes:DATA.nodes,subjects:CAT.subjects})',sandbox));
const byId=id=>nodes.find(node=>node.id===id);
const percent=byId('s11-n1');
const market=byId('s71-n1');
const day=86400000;
const now=Date.parse('2026-06-10T12:00:00Z');
const old=E.initial();

assert.equal(E.validBackup(old),true);
assert.equal(K.read(old).version,1);
assert.deepEqual(old,E.initial(),'reading v1 backup did not mutate it');
const scenarioList=realityContent.scenarios;
const activities=[...forgeContent,...scenarioList.map(x=>({...x,kind:'reality'})),...echoContent.activities];
assert.deepEqual(K.validateJourneys(journeys,nodes,activities),[]);
assert.deepEqual(K.validateJourneys([{id:'broken',steps:[{id:'one',kind:'forge',node:'absent',activity:'made-up'}]}],nodes,activities).length,2);

const guide=journeys.find(j=>j.goal==='wirtschaft');
const store=K.fresh();
store.route=K.routeStart({goal:guide.goal,variant:'STANDARD',minutes:15,journey:guide.id});
assert.equal(K.journeySteps(guide,store.route,{queue:[],future:[]})[0].id,'economy-diagnosis');

const baseline=percent.items.find(q=>q.id==='s11-n1-i3');
let profile=E.record(old,percent,baseline,'100',false,now,'diagnosis');
assert.equal(profile.attempts.at(-1).score,0);
const initialPlan=G.compile({nodes,subjects,state:profile,goal:'wirtschaft',variant:'STANDARD',now});
assert.ok(initialPlan.steps.some(s=>s.node===percent.id));

let repair=D.open({...profile.attempts.at(-1),answer:'100'},errors);
assert.ok(repair.hypotheses.length>=2);
const repairAnswers=['50 €','14','150 + 0,20 · 150','72'];
for(let i=0;i<repairAnswers.length;i++){
 const task=D.next(repair,errors);
 const actual=D.respond(repair,task,repairAnswers[i],errors,{at:now+1000+i});
 assert.ok(actual.result,'authored answer is accepted in the economic case at '+i);
 repair=actual.caseState;
 profile=E.recordEvent(profile,percent,{
  id:'repair-'+i,item:task.id,family:task.family,dimension:i===3?'Anwendung':'Verständnis',
  kind:task.kind,score:actual.result.score,at:new Date(now+1000+i).toISOString(),
  context:task.context,independent:i===3,profile:task.profile
 });
}
assert.equal(repair.profile,'percent-changing-base');
assert.equal(repair.status,'awaiting-transfer');
assert.equal(profile.attempts.at(-1).weight,1);
store.active={step:'economy-diagnosis',activity:baseline.id,goal:guide.goal};
let routeStore=K.complete(store,baseline.id);
assert.deepEqual(routeStore.route.completed,['economy-diagnosis']);
assert.equal(K.complete(routeStore,baseline.id),routeStore);

const model=forgeContent.find(item=>item.id==='forge-market-demand');
assert.ok(model);
assert.equal(model.node,market.id);
const world=scenarioList.find(item=>item.id==='city-housing-supply');
assert.ok(world);
assert.equal(world.node,market.id);
const construction=F.assess(model,{
 edges:[['incoming','increases','demand'],['rent','reduces','quantity'],['rent','increases','supply']],
 groups:{},facts:{},order:[]
});
assert.equal(construction.correct,true);
let run=R.makeRun(world,42,'standard','city-run');
const pressure=R.snapshot(world,run).values.pressure;
run=R.choose(world,run,'convert');
assert.ok(R.snapshot(world,run).values.pressure<pressure);
run=R.choose(world,run,'up');
run={...run,finished:true,reflection:'Knappheit hängt von Angebot und Nachfrage ab.'};
const application=R.evidence(world,run);
assert.equal(application.score,1);

profile=E.recordEvent(profile,market,{id:'workshop',item:model.id,family:model.id,dimension:'Anwendung',
 score:construction.score,kind:'forge',context:model.id,at:new Date(now+5000).toISOString(),independent:true});
const worldEvent={...application,id:'world',at:new Date(now+6000).toISOString()};
profile=E.recordEvent(profile,market,worldEvent);
assert.equal(E.recordEvent(profile,market,worldEvent),profile,'duplicate event cannot produce evidence twice');
profile=E.recordEvent(profile,market,{...worldEvent,id:'partial',score:.5,independent:false});
assert.equal(E.validBackup(JSON.parse(JSON.stringify(profile))),true,'backup accepts partial credit');

const echoAt=time=>Echo.plan({engine:E,nodes,state:profile,content:echoContent,now:time,
 goalNodes:[percent.id],onlyActivities:['echo-percent-energy']});
const soon=echoAt(now+10000);
assert.ok(!soon.queue.some(s=>s.id==='echo-percent-energy'),'transfer is not immediate');
assert.ok(soon.future.some(s=>s.id==='echo-percent-energy'),'repair plans cross-context recall');
const scheduled=echoAt(now+day+10000).queue.find(s=>s.id==='echo-percent-energy');
assert.ok(scheduled&&scheduled.independent);
const activity=echoContent.activities.find(a=>a.id===scheduled.id);
const value=Echo.grade(E,activity,activity.answer);
assert.equal(value,1);
profile=E.recordEvent(profile,percent,{id:'transfer',item:activity.id,family:activity.family,dimension:'Transfer',
 score:value,kind:'echo',context:activity.context,at:new Date(now+day+10000).toISOString(),independent:true});
assert.equal(profile.attempts.at(-1).delayed,true);
assert.equal(D.verify(repair,profile.attempts.at(-1),errors).status,'resolved');
assert.equal(E.evidence(profile,percent).Transfer.independent,1);
const freshPlan=G.compile({nodes,subjects,state:profile,goal:'wirtschaft',variant:'STANDARD',now:now+day+10000});
assert.notDeepEqual(freshPlan.steps.map(s=>s.id),initialPlan.steps.map(s=>s.id),'new evidence changes the economic plan');

routeStore.active={step:'economy-model',activity:model.id,goal:guide.goal,descriptor:guide.steps.find(s=>s.id==='economy-model')};
const snapshot=JSON.parse(JSON.stringify({...profile,knowledgeOS:routeStore}));
assert.equal(E.validBackup(snapshot),true);
assert.equal(K.read(snapshot).active.activity,model.id);
assert.equal(K.complete(K.read(snapshot),model.id).active,null);
console.log('NOVA 2 integrated evidence, delayed timetable, fault verification, dynamic path and profile round-trip passed.');

const comparison=K.learningEvaluation(profile.attempts);
assert.deepEqual(comparison,[{category:'repair',checks:1,independent:1,successful:1,withHelp:0}]);
const echoed=profile.attempts.at(-1);
assert.deepEqual(K.learningEvaluation([...profile.attempts,{...echoed,id:'duplicate-practice'}]),comparison);
assert.deepEqual(K.learningEvaluation([{...echoed,id:'too-early',at:new Date(now+10000).toISOString()},...profile.attempts.slice(0,-1)]),[]);

const importer=require('./import-knowledge-os.cjs');
const authoredPackage={version:1,goals:[{id:'import-test-only',title:'Import-Test',targets:['s11-n1'],aliases:['Import-Test']} ]};
assert.throws(()=>importer.validateShape({version:1,goals:[{id:'broken'}]}),/aliases/);
assert.throws(()=>importer.validateShape({version:2,goals:[]}),/Version/);
const staged=importer.plan(authoredPackage,name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
assert.equal(staged.size,1);
const stagedModule={exports:{}};
vm.runInNewContext(staged.get('atlas/genesis-content.js'),{module:stagedModule});
assert.equal(stagedModule.exports.length,G.templates.length+1);
assert.deepEqual(JSON.parse(JSON.stringify(stagedModule.exports.at(-1))),authoredPackage.goals[0]);
// All seven authoring paths must preserve the prior catalog and the exact JSON value.
const stagedAll=importer.plan({version:1,
 goals:[{...authoredPackage.goals[0],id:'fixture-goal'}],
 errors:[{...errors[0],id:'fixture-error'}],
 forge:[{...forgeContent[0],id:'fixture-forge'}],
 reality:[{...scenarioList[0],id:'fixture-reality'}],
 links:[{...echoContent.links[0],id:'fixture-link'}],
 transfers:[{...echoContent.activities[0],id:'fixture-transfer'}],
 journeys:[{...journeys[0],id:'fixture-journey'}]
},name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8'));
assert.equal(stagedAll.size,6);
for(const [file,source] of stagedAll){
 const stagedModule={exports:{}};
 vm.runInNewContext(source,{module:stagedModule});
 const value=stagedModule.exports;
 const original=require(path.join(__dirname,'..',file));
 if(Array.isArray(value)){
  assert.equal(value.length,original.length+1,file);
  assert.deepEqual(JSON.parse(JSON.stringify(value.slice(0,-1))),JSON.parse(JSON.stringify(original)),file);
  assert.ok(value.at(-1).id.startsWith('fixture-'));
 }else{
  for(const key of (Array.isArray(value.scenarios)?['scenarios']:['links','activities'])){
   assert.equal(value[key].length,original[key].length+1,file);
   assert.deepEqual(JSON.parse(JSON.stringify(value[key].slice(0,-1))),JSON.parse(JSON.stringify(original[key])),file);
   assert.ok(value[key].at(-1).id.startsWith('fixture-'));
  }
 }
}
const os=require('node:os');
const previewDir=fs.mkdtempSync(path.join(os.tmpdir(),'nova2-import-preview-'));
try{
 const packet=path.join(previewDir,'packet.json');
 fs.writeFileSync(packet,JSON.stringify(authoredPackage));
 const original=fs.readFileSync(path.join(__dirname,'../atlas/genesis-content.js'),'utf8');
 const result=importer.apply(packet);
 assert.equal(result.mode,'preview');
 assert.equal(result.counts.goalTemplates,G.templates.length+1);
 assert.equal(fs.readFileSync(path.join(__dirname,'../atlas/genesis-content.js'),'utf8'),original);
 fs.writeFileSync(packet,JSON.stringify({version:1,goals:[G.templates[0]]}));
 assert.throws(()=>importer.apply(packet,{write:true}),/failed/);
 assert.equal(fs.readFileSync(path.join(__dirname,'../atlas/genesis-content.js'),'utf8'),original);
}finally{fs.rmSync(previewDir,{recursive:true,force:true});}
console.log('Knowledge OS authoring: staged module, real preview, duplicate rejection and untouched source passed.');

assert.deepEqual(D.validateActivitySignals(activities,errors),[]);
const badDraft={edges:[['incoming','increases','demand'],['rent','increases','demand'],['rent','increases','supply']],groups:{},facts:{},order:[]};
const badAssessment=F.assess(model,badDraft);
assert.equal(badAssessment.score,0);
const badRun={draft:badDraft,eventId:'forge-mapped-case',assisted:false};
const mapped=D.forgeCase(model,badRun,badAssessment,errors,{at:now,minutes:5});
assert.equal(mapped.hypotheses[0].profile,'demand-shift-confusion');
assert.equal(mapped.hypotheses[0].confidence,'open');
assert.deepEqual(mapped.source,{kind:'forge',activity:model.id});
assert.equal(D.forgeCase(model,{...badRun,assisted:true},badAssessment,errors),null);
assert.equal(D.forgeCase(model,badRun,construction,errors),null);
assert.equal(D.forgeCase(model,badRun,{...badAssessment,complete:false},errors),null);
assert.equal(D.forgeCase(model,{...badRun,draft:{...badDraft,edges:[]}},badAssessment,errors),null);
const timer=forgeContent.find(t=>t.id==='forge-event-loop');
const timerDraft={edges:[],order:['start','timer','end','promise'],facts:{},groups:{}};
const timerCase=D.forgeCase(timer,{draft:timerDraft,eventId:'timer-case'},F.assess(timer,timerDraft),errors,{at:now});
assert.equal(timerCase.hypotheses[0].profile,'javascript-zero-timer');
const logic=forgeContent.find(t=>t.id==='forge-valid-unsound');
const logicDraft={edges:[['premises','implies','result'],['stone','disproves','result']],order:[],facts:{},groups:{}};
const logicCase=D.forgeCase(logic,{draft:logicDraft,eventId:'logic-case'},F.assess(logic,logicDraft),errors,{at:now});
assert.equal(logicCase.hypotheses[0].profile,'nova2-soundness');
let wrongWorld=R.choose(world,R.makeRun(world,42,'standard','wrong-world'),'convert');
wrongWorld=R.choose(world,wrongWorld,'down');
const scenarioCase=D.realityCase(world,wrongWorld,R.snapshot(world,wrongWorld),errors,{at:now});
assert.equal(scenarioCase.hypotheses[0].profile,'demand-shift-confusion');
assert.deepEqual(scenarioCase.source,{kind:'reality',activity:world.id});
assert.equal(D.realityCase(world,run,R.snapshot(world,run),errors),null);
const helpedWorld={...wrongWorld,history:wrongWorld.history.map((x,i)=>i===1?{...x,hints:1}:x)};
assert.equal(D.realityCase(world,helpedWorld,R.snapshot(world,helpedWorld),errors),null);
assert.equal(D.realityCase(world,wrongWorld,R.snapshot(world,wrongWorld),errors,{at:now}).id,scenarioCase.id);
const badSignal={...model,diagnosticSignals:[{profile:'demand-shift-confusion',edge:construction.correct?model.solutions[0].edges[0]:[],reason:'invalid'}]};
assert(D.validateActivitySignals([badSignal],errors).length>0,'correct edges cannot be diagnosis triggers');
console.log('FORGE/REALITY diagnosis bridges: exact signals, uncertainty, persistence identifiers, and safe negatives passed.');
