'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const forge = require('../engine/forge.js');
const tasks = require('../atlas/forge-content.js');
const {scenarios} = require('../atlas/reality-content.js');

const atlasDir = path.resolve(__dirname,'../atlas');
const chunks = fs.readdirSync(atlasDir).filter(name => /^data-\d+\.js$/.test(name))
 .sort((a,b) => Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))
 .map(name => fs.readFileSync(path.join(atlasDir,name),'utf8'));
const nodes = vm.runInNewContext('const NOVA_PARTS=[];\n'+chunks.join('\n')+'\nJSON.parse(NOVA_PARTS.join("")).nodes;');
const nodeIds = new Set(nodes.map(node => node.id));
const scenarioIds = new Set(scenarios.map(scenario => scenario.id));
const fixture = id => tasks.find(task => task.id===id);
const draft = (task,values) => ({...forge.initial(task).draft,...values});

assert.deepEqual(forge.validate(tasks,nodeIds,scenarioIds),[]);
assert.ok(tasks.length>=80);
for (const type of Object.keys(forge.types)) {
 assert.ok(tasks.filter(task => task.type===type).length>=10);
}
assert.equal(new Set(tasks.map(task => task.prompt)).size,tasks.length);
assert.equal(new Set(tasks.map(task => task.context)).size,tasks.length);
for (const task of tasks) {
 assert.equal(forge.assess(task,forge.initial(task).draft),null,task.id);
 for (const solution of task.solutions) {
  assert.equal(forge.assess(task,draft(task,solution)).score,1,task.id);
 }
}

const market = fixture('forge-market-demand');
const marketEdges = [
 ['incoming','increases','demand'],
 ['rent','reduces','quantity'],
 ['rent','increases','supply']
];
const partial = forge.assess(market,draft(market,{edges:[marketEdges[0]]}));
assert.equal(partial.correct,false);
assert.equal(partial.ratio,1/3);
assert.equal(partial.score,0);
const blocked = forge.assess(market,draft(market,{edges:[...marketEdges,['rent','increases','demand']]}));
assert.equal(blocked.score,0);
assert.deepEqual(blocked.forbidden,[['rent','increases','demand']]);
assert.equal(blocked.ratio,.75);
assert.equal(forge.assess(market,draft(market,{edges:marketEdges.slice().reverse()})).score,1);
assert.equal(forge.assess(market,draft(market,{edges:[['incoming','invalid','demand']]})),null);
assert.equal(forge.assess(market,draft(market,{edges:[marketEdges[0],marketEdges[0]]})),null);

const cafe = fixture('forge-cafe-politeness');
const first = ['greeting','subject','would','coffee'];
const last = ['subject','would','coffee','greeting'];
assert.equal(forge.assess(cafe,draft(cafe,{order:first})).score,1);
assert.equal(forge.assess(cafe,draft(cafe,{order:last})).score,1);
assert.equal(forge.assess(cafe,draft(cafe,{order:['greeting','would','subject','coffee']})).score,0);
assert.equal(forge.assess(cafe,draft(cafe,{order:['subject','would']})).score,null);

const spring = fixture('forge-spring-mass');
const groups = {stiff:'hold',period:'measure',mass:'change'};
assert.equal(forge.assess(spring,draft(spring,{groups})).score,null);
assert.equal(forge.assess(spring,draft(spring,{groups,facts:{rule:'quad'}})).ratio,.75);
assert.equal(forge.assess(spring,draft(spring,{groups,facts:{rule:'double'}})).score,1);
assert.equal(scenarios.find(scenario => scenario.id===spring.reality).node,spring.node);
assert.equal(scenarios.find(scenario => scenario.id===market.reality).node,market.node);

let run = forge.initial(market);
run = forge.edit(market,run,'add',marketEdges[0]);
run = forge.edit(market,run,'add',marketEdges[1]);
assert.strictEqual(forge.edit(market,run,'add',marketEdges[1]),run);
assert.strictEqual(forge.edit(market,run,'add',['rent','reduces','rent']),run);
run = forge.edit(market,run,'undo');
assert.deepEqual(run.draft.edges,[marketEdges[0]]);
run = forge.edit(market,run,'redo');
assert.deepEqual(run.draft.edges,marketEdges.slice(0,2));
run = forge.edit(market,run,'undo');
run = forge.edit(market,run,'add',marketEdges[2]);
assert.deepEqual(run.future,[]);
run = forge.edit(market,run,'hint');
assert.equal(run.hint,true);
assert.equal(run.assisted,true);
const reloaded = forge.restore(market,JSON.parse(JSON.stringify(run)));
assert.deepEqual(reloaded,run);
assert.deepEqual(forge.restore({...market,version:2},run),forge.initial({...market,version:2}));
assert.deepEqual(forge.restore(market,{...run,draft:{edges:'invalid'}}),forge.initial(market));
const checked = {...run,checked:true,eventId:'forge-event-test'};
assert.strictEqual(forge.edit(market,checked,'remove',0),checked);
const continued = forge.edit(market,checked,'continue');
assert.equal(continued.checked,false);
assert.equal(continued.eventId,null);
assert.equal(continued.assisted,true);
assert.deepEqual(continued.draft,checked.draft);

assert.ok(forge.validate([{...market,node:'absent',reality:'missing'}],nodeIds,scenarioIds).length>=2);
const contradictory = {...market,forbidden:[marketEdges[0]]};
assert.ok(forge.validate([contradictory],nodeIds,scenarioIds).some(error => /widersprüchlich/.test(error)));

console.log(`FORGE: ${tasks.length} authored activities and 8 workshop types, ATLAS and REALITY links, alternative solutions, partial scores, uncertainty, invalid models, persistence, history and assistance passed.`);
