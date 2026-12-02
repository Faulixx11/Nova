'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engine = require('../engine/reality.js');
const {scenarios,worlds} = require('../atlas/reality-content.js');

const atlas = path.join(__dirname,'..','atlas');
const parts = fs.readdirSync(atlas).filter(name=>/^data-\d+\.js$/.test(name)).sort();
const nodes = JSON.parse(parts.map(part=>JSON.parse(fs.readFileSync(path.join(atlas,part),'utf8').trim().slice('NOVA_PARTS.push('.length,-2))).join('')).nodes;
const byId = id => scenarios.find(scenario=>scenario.id===id);
const start = (scenario,seed=1,level='standard') => engine.makeRun(scenario,seed,level,'test-run');
const complete = run => ({...run,finished:true,reflection:'Eine Hypothese bleibt trotz der Unterschiede im Modell überprüfbar.'});

assert.deepEqual(engine.validateCatalog(scenarios,nodes),[]);
assert.equal(Object.keys(worlds).length,8);
assert.ok(scenarios.length>=24);
assert.equal(new Set(scenarios.map(scenario=>scenario.goal)).size,scenarios.length);
for(const world of Object.keys(worlds))assert.ok(scenarios.filter(scenario=>scenario.world===world).length>=3);
assert.match(engine.validateCatalog([scenarios[0],scenarios[0]],nodes).join(),/doppelte Szenario-ID/);

const housing=byId('city-housing-supply');
const initial=start(housing,1);
assert.deepEqual(engine.snapshot(housing,initial).values,{demand:90,supply:70,budget:12,pressure:20});
assert.equal(engine.evidence(housing,initial),null);
assert.equal(engine.choose(housing,initial,'missing-option'),null);
assert.equal(engine.makeRun(housing,-1,'guided','x'),null);
assert.equal(engine.makeRun(housing,1,'harder','x'),null);
const seededOutcomes=new Map();
for(let seed=0;seed<100;seed++){
 const open=engine.choose(housing,start(housing,seed),'convert');
 const replay=engine.checkedRun(housing,JSON.parse(JSON.stringify(open)));
 const viewed=engine.snapshot(housing,replay);
 assert.deepEqual(viewed,engine.snapshot(housing,open));
 assert.equal(viewed.id,'added');
 assert.equal(viewed.values.supply,88);
 assert.equal(viewed.values.budget,5);
 assert.equal(viewed.values.pressure,viewed.results[0].event?8:2);
 seededOutcomes.set(Boolean(viewed.results[0].event),true);
}
assert.equal(seededOutcomes.size,2);

const wrong=engine.choose(housing,initial,'advertise');
assert.equal(engine.snapshot(housing,wrong).values.pressure,32);
assert.equal(engine.snapshot(housing,wrong).id,'scarce');
assert.equal(engine.choose(housing,wrong,'renovate'),null);
const challenged=engine.choose(housing,start(housing,1,'challenge'),'advertise');
assert.equal(engine.choose(housing,challenged,'add'),null);
const smaller=engine.choose(housing,challenged,'renovate');
assert.equal(engine.snapshot(housing,smaller).values.supply,74);
assert.equal(engine.snapshot(housing,smaller).values.budget,3);
assert.equal(engine.checkedRun(housing,{...smaller,finished:true}),null);
const correct=engine.choose(housing,engine.choose(housing,initial,'convert'),'up');
const completed=complete(correct);
assert.equal(engine.evidence(housing,completed).score,1);
assert.equal(engine.evidence(housing,completed).independent,false);
const compared=engine.alternatives(housing,completed,0);
assert.deepEqual(compared.map(result=>result.values.pressure),[32,20]);
assert.equal(engine.evidence(housing,completed).score,1);
assert.equal(engine.evidence(housing,complete(engine.choose(housing,wrong,'add'))).score,0.5);
assert.equal(engine.checkedRun(housing,{...correct,revision:0}),null);
assert.equal(engine.checkedRun(housing,{...correct,history:[{option:'up',hints:0,method:'choice'}]}),null);

const physics=byId('science-spring-period');
const physicsStart=start(physics);
const predict=engine.choose(physics,physicsStart,'mass');
assert.deepEqual(engine.snapshot(physics,predict).values,{mass:4,spring:4,trials:2,period:2*Math.PI});
assert.equal(engine.choose(physics,predict,'predict'),null);
assert.equal(engine.answer(physics,predict,'6.28s'),null);
assert.equal(engine.evidence(physics,complete(engine.answer(physics,predict,'6,28'))).independent,true);
assert.deepEqual(engine.alternatives(physics,complete(engine.answer(physics,predict,'6,28')),1),[]);
assert.equal(engine.evidence(physics,complete(engine.answer(physics,{...predict,hints:1},'6.28'))).independent,false);
assert.equal(engine.evidence(physics,complete(engine.answer(physics,predict,'3.14'))).score,0.5);

const french=byId('language-cafe');
const second=engine.answer(french,start(french),'Je voudrais de l’eau plate, s’il vous plaît !');
assert.equal(engine.snapshot(french,second).id,'check');
assert.equal(engine.answer(french,second,'Juste de la bière'),null);
assert.equal(engine.evidence(french,complete(engine.answer(french,second,'Un verre, s’il vous plaît'))).score,1);

const discount=byId('life-discount-transfer');
const discounted=engine.choose(discount,start(discount),'yes');
assert.equal(engine.snapshot(discount,discounted).values.final,54);
const secondDiscount=engine.answer(discount,discounted,'54');
assert.equal(engine.snapshot(discount,secondDiscount).values.price,54);
assert.equal(engine.evidence(discount,complete(secondDiscount)).score,1);

const copy=structuredClone(housing);
copy.stages.briefing.options[0].next='missing';
assert.match(engine.problems(copy).join(),/Ungültiger Übergang/);
copy.stages.briefing.options[0].next='briefing';
assert.match(engine.problems(copy).join(),/Zyklus/);
copy.stages.briefing.options[0].next='scarce';
assert.match(engine.problems(copy).join(),/Nicht erreichbare Station/);
const contradiction=structuredClone(housing);
contradiction.stages.scarce.options[0].when.push({metric:'budget',op:'lte',value:1});
assert.match(engine.problems(contradiction).join(),/Erreichbarer Zustand ohne Lösung/);
const invalidNode=structuredClone(housing);
invalidNode.node='nonexistent';
assert.match(engine.validateCatalog([invalidNode],nodes).join(),/Unbekannter Lernknoten/);

for(const scenario of scenarios){
 for(const level of engine.levels){
  let run=start(scenario,37,level), steps=0;
  let view=engine.snapshot(scenario,run);
  while(!view.stage.terminal){
   assert.ok(steps++<5,scenario.id);
   const options=engine.options(scenario,view);
   assert.ok(options.some(option=>option.correct),scenario.id);
   const text=view.stage.text;
   if(text?.metric)run=engine.answer(scenario,run,String(view.values[text.metric].toFixed(4)));
   else if(text)run=engine.answer(scenario,run,text.accept[0]);
   else run=engine.choose(scenario,run,options.find(option=>option.correct).id);
   assert.ok(run,scenario.id);
   assert.deepEqual(engine.checkedRun(scenario,JSON.parse(JSON.stringify(run))),run);
   view=engine.snapshot(scenario,run);
  }
  assert.ok(steps>=2,scenario.id);
  assert.equal(engine.evidence(scenario,complete(run)).score,1,scenario.id);
 }
}

console.log(`NOVA REALITY: ${scenarios.length} scenarios, 8 worlds, ${scenarios.length*engine.levels.length} complete paths, references, branching, RNG, text, grading, resume, and reflection checks passed.`);
