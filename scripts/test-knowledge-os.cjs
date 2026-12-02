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

 // An omitted edge alone is not a misconception; explicit contradictions are diagnostic signals.
 const forgeWrong=F.assess(model,{edges:[['rent','increases','demand']],groups:{},facts:{},order:[]});
 const forgeAttempt={eventId:'forge-wrong',assisted:false};
 const forgeSignal=K.activitySignal('forge',model,forgeAttempt,forgeWrong);
 assert.equal(forgeSignal.id,'forge-wrong-diagnosis');
 assert.equal(forgeSignal.origin.kind,'forge');
 assert.equal(D.open(forgeSignal,errors).hypotheses[0].confidence,'open');
 assert.equal(K.activitySignal('forge',model,forgeAttempt,construction),null);
 const omission=F.assess(model,{edges:[['incoming','increases','demand']],groups:{},facts:{},order:[]});
 assert.equal(K.activitySignal('forge',model,forgeAttempt,omission),null);
 const wrongRun=R.choose(world,R.makeRun(world,42,'standard','wrong-run'),'advertise');
 const wrongDecision=R.snapshot(world,wrongRun).results[0];
 const realitySignal=K.activitySignal('reality',world,wrongRun,wrongDecision,0);
 assert.equal(realitySignal.id,'reality-wrong-run-decision-0');
 assert.deepEqual(K.activitySignal('reality',world,JSON.parse(JSON.stringify(wrongRun)),wrongDecision,0),realitySignal);
 assert.equal(D.open(realitySignal,errors).hypotheses[0].profile,'demand-shift-confusion');
 assert.equal(D.open(realitySignal,errors).hypotheses[0].confidence,'open');
 const neutralRun=R.choose(world,R.makeRun(world,42,'standard','neutral'),'study');
 assert.equal(K.activitySignal('reality',world,neutralRun,R.snapshot(world,neutralRun).results[0],0),null);
 assert.equal(K.activitySignal('reality',world,wrongRun,wrongDecision,1),null);
 assert.equal(K.activitySignal('reality',world,run,R.snapshot(world,run).results[0],0),null);
 assert.equal(E.validBackup({...profile,knowledgeOS:{...K.fresh(),cases:{[realitySignal.id]:{...D.open(realitySignal,errors),origin:realitySignal.origin}}}}),true);
 console.log('FORGE/REALITY diagnostic signals: contradictions, neutral decisions, omission, persistence, no additional evidence passed.');

require('./test-knowledge-import.cjs');
