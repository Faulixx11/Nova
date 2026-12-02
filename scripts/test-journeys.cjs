'use strict';

const assert = require('node:assert/strict');
const Atlas = require('./import-batch.cjs').readAtlas();
const Echo = require('../engine/echo.js');
const Engine = require('../engine/core.js');
const Forge = require('../engine/forge.js');
const Genesis = require('../engine/genesis.js');
const Knowledge = require('../engine/knowledge.js');
const Reality = require('../engine/reality.js');
const journeys = require('../atlas/journeys.js');
const echoContent = require('../atlas/echo-content.js');
const forgeContent = require('../atlas/forge-content.js');
const scenarios = require('../atlas/reality-content.js').scenarios;

const nodes = Atlas.data.nodes;
const byNode = new Map(nodes.map(node => [node.id, node]));
const forged = new Map(forgeContent.map(activity => [activity.id, activity]));
const worlds = new Map(scenarios.map(scenario => [scenario.id, scenario]));
const catalog = [...echoContent.activities, ...forgeContent, ...scenarios.map(scenario => ({ ...scenario, kind: 'reality' }))];
const goals = new Set(Genesis.templates.map(template => template.id));
const now = Date.parse('2026-12-02T10:00:00Z');
const day = 86_400_000;

const readinessAnswers = {
 'economy-diagnosis': '96',
 'summit-commitment': 'nein',
 'ecosystem-efficiency': '10',
 'travel-time': '55',
 'argument-qualifier': 'Einschränkung',
 'linear-price': '7'
};
const modelDrafts = {
 'french-request': { order: ['greeting', 'subject', 'would', 'coffee'] },
 'printing-chain': { order: ['copy', 'set', 'proof', 'run', 'send'] },
 'science-build': { edges: [['result', 'supports', 'bundle'], ['feedback', 'qualifies', 'task']] }
};

function prove(step, state, imported) {
 const node = byNode.get(step.node);
 const at = new Date(now).toISOString();
 if(imported){
  assert.equal(imported.kind,step.kind,step.id);
  if(step.kind==='forge'){
   const task=forged.get(step.activity);
   const assessment=Forge.assess(task,{...Forge.initial(task).draft,...imported.draft});
   assert.equal(assessment.score,1,step.id);
   return Engine.recordEvent(state,node,{id:step.id,item:task.id,family:task.id,dimension:'Anwendung',kind:'forge',score:1,at,independent:true});
  }
  if(step.kind==='reality'){
   const scenario=worlds.get(step.activity);
   let run=Reality.makeRun(scenario,imported.seed,imported.level,step.id);
   assert.ok(run&&Array.isArray(imported.actions),step.id);
   for(const action of imported.actions){
    assert.ok(action&&['choice','answer'].includes(action.kind)&&typeof action.value==='string',step.id);
    run=action.kind==='choice'?Reality.choose(scenario,run,action.value):Reality.answer(scenario,run,action.value);
    assert.ok(run,step.id);
   }
   const event=Reality.evidence(scenario,{...run,finished:true,reflection:imported.reflection});
   assert.equal(event?.score,1,step.id);
   assert.equal(event?.independent,true,step.id);
   return Engine.recordEvent(state,node,{...event,id:step.id,at});
  }
  const item=node.items.find(candidate=>candidate.id===step.item);
  assert.equal(typeof imported.answer,'string',step.id);
  assert.equal(Engine.grade(item,imported.answer),1,step.id);
  return Engine.record(state,node,item,imported.answer,false,now,step.id);
 }
 if (step.kind === 'forge') {
  const task = forged.get(step.activity);
  const assessment = Forge.assess(task, { ...Forge.initial(task).draft, ...modelDrafts[step.id] });
  assert.equal(assessment.score, 1, step.id);
  return Engine.recordEvent(state, node, {
   id: step.id, item: task.id, family: task.id, dimension: 'Anwendung', kind: 'forge',
   score: assessment.score, at, independent: true
  });
 }
 if (step.kind === 'reality') {
  const scenario = worlds.get(step.activity);
  const started = Reality.makeRun(scenario, 31, 'guided', step.id);
  const selected = Reality.choose(scenario, started, 'flagged');
  const answered = Reality.answer(scenario, selected, '17');
  const event = Reality.evidence(scenario, { ...answered, finished: true, reflection: 'Der Nenner umfasst alle Alarme.' });
  assert.equal(event.score, 1, step.id);
  assert.equal(event.independent, true, step.id);
  return Engine.recordEvent(state, node, { ...event, id: step.id, at });
 }
 const item = node.items.find(candidate => candidate.id === step.item);
 assert.equal(Engine.grade(item, readinessAnswers[step.id]), 1, step.id);
 return Engine.record(state, node, item, readinessAnswers[step.id], false, now, step.id);
}

const fs=require('node:fs');
const checksFile=require('node:path').join(__dirname,'../atlas/knowledge-import-checks.json');
const importedChecks=fs.existsSync(checksFile)?JSON.parse(fs.readFileSync(checksFile,'utf8')).journeys:{};
assert.ok(journeys.length>=10);
assert.equal(journeys.length,10+Object.keys(importedChecks).length);
assert.deepEqual(Knowledge.validateJourneys(journeys, nodes, catalog), []);
const typeCounts = new Set();
for (const journey of journeys) {
 assert.ok(goals.has(journey.goal), journey.id);
 const [first] = journey.steps;
 const final = journey.steps.at(-1);
 assert.equal(first.kind, 'diagnostic', journey.id);
 assert.equal(final.kind, 'echo', journey.id);
 assert.ok(journey.steps.some(step => step.kind === 'forge'));
 assert.ok(journey.steps.some(step => step.kind === 'reality'));
 if (journey.id !== 'wirtschaft-im-alltag') assert.ok(journey.steps.some(step => step.intro), journey.id);
 for (const id of journey.prerequisites) assert.ok(byNode.has(id), id);
 const readiness = journey.steps.find(step => step.id === final.readinessStep);
 assert.equal(readiness.node, final.node, journey.id);
 assert.ok(!typeCounts.has(final.activity), journey.id);
 typeCounts.add(final.activity);

 const route = Knowledge.routeStart({ goal: journey.goal, variant: 'STANDARD', minutes: 20, journey: journey.id });
 let state = Engine.initial();
 let profile = Knowledge.read(state);
 assert.deepEqual(Knowledge.journeySteps(journey, route, { queue: [], future: [] }).map(step => step.id), journey.steps.map(step => step.id));
 for (const step of journey.steps.slice(0, -1)) {
  const activity = step.activity ?? step.item;
  profile = Knowledge.complete({ ...profile, route: profile.route ?? route, active: { activity, goal: journey.goal, step: step.id } }, activity);
 }
 state = prove(readiness, state, importedChecks[journey.id]);
 assert.equal(state.attempts.at(-1).weight, 1, journey.id);
 state = JSON.parse(JSON.stringify({ ...state, knowledgeOS: profile }));
 assert.ok(Engine.validBackup(state), journey.id);
 profile = Knowledge.read(state);

 const echoPlan = at => Echo.plan({ engine: Engine, state, nodes, content: echoContent,
  now: at, minutes: 5, onlyActivities: [final.activity] });
 const next = Knowledge.journeySteps(journey, profile.route, echoPlan(now));
 assert.equal(next.length, 1, journey.id);
 assert.equal(next[0].id, final.id);
 assert.equal(next[0].available, false);
 assert.equal(Date.parse(next[0].due), now + 7 * day, journey.id);
 assert.equal(Knowledge.journeySteps(journey, profile.route, echoPlan(now + 7 * day))[0].available, true, journey.id);
}

console.log(`${journeys.length} Lernreisen mit gültiger Zuordnung, eigenständiger Evidenz, Neustart und fälliger Anwendung geprüft.`);
