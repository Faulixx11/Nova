const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../engine/debugger');
const profiles = require('../atlas/debugger-content');
const atlas = path.join(__dirname,'../atlas');
const nodes = JSON.parse(fs.readdirSync(atlas).filter(name=>/^data-\d+\.js$/.test(name)).sort().map(name=>
 JSON.parse(fs.readFileSync(path.join(atlas,name),'utf8').trim().slice('NOVA_PARTS.push('.length,-2))
).join('')).nodes;
const base = Date.parse('2026-01-01T10:00:00Z');
const day = 86400000;
const stamp = offset=>new Date(base+offset).toISOString();
const trigger = {id:'wrong-percentage',node:'s11-n1',item:'s11-n1-i3',family:'percentage-changes',score:0,answer:'100',at:stamp(0)};
const byId = new Map(D.tasks(profiles).map(task=>[task.id,task]));

assert.deepEqual(D.validate(profiles,nodes),[]);
assert.equal(Object.keys(D.taxonomy).length,18);
assert(new Set(profiles.map(profile=>nodes.find(node=>node.id===profile.node).subject)).size>=12);
assert.equal(byId.size,profiles.length*4);
assert.equal(new Set(D.tasks(profiles).map(task=>task.prompt)).size,byId.size);

const invalid = {...profiles[0],node:'missing',triggers:[{item:'missing',answers:['a']}],transfer:profiles[0].repair};
assert(D.validate([invalid,invalid],nodes).length>=5);
assert(D.validate([{...profiles[0],triggers:[{item:'s11-n1-i3',answers:['96'],type:'number'}]}],nodes)
 .some(message=>message.includes('unzulässiger Auslöser')));
const indexed = D.analyze(trigger,profiles);
assert.deepEqual(indexed.hypotheses.map(h=>[h.profile,h.confidence]),
 [['percent-changing-base','plausible'],['percent-arithmetic','open']]);
assert.equal(D.analyze({...trigger,hint:true},profiles).hypotheses[0].confidence,'open');
assert.equal(D.analyze({...trigger,answer:'83'},profiles).hypotheses.length,2);
assert.equal(D.analyze({...trigger,score:null},profiles).status,'unassessed');
assert.equal(D.analyze({...trigger,quality:'invalid'},profiles).status,'unassessed');
assert.equal(D.analyze({...trigger,quality:'ambiguous'},profiles).status,'unassessed');
assert.equal(D.analyze({...trigger,reliability:'low'},profiles).status,'unassessed');
assert.equal(D.analyze({...trigger,score:1},profiles).status,'no-error');
const unrelated = D.open({...trigger,node:'uncovered',item:'unspecified'},profiles);
assert.equal(unrelated.status,'insufficient');
assert.equal(D.next(unrelated,profiles),null);
assert.equal(D.next(D.open(trigger,profiles,{minutes:0}),profiles),null);

function answer(entry,value,now=base,other={}) {
 const task = D.next(entry,profiles);
 assert(task);
 const {caseState,result} = D.respond(entry,task,value,profiles,{at:now,...other});
 assert(result?.score!==null);
 return [caseState,result.score,task.id];
}
let entry = D.open(trigger,profiles,{minutes:2});
const invalidReply = D.respond(entry,D.next(entry,profiles),'60 €',profiles,{at:base});
assert.equal(invalidReply.result.score,null);
assert.equal(invalidReply.caseState,entry);
const early = D.respond(entry,byId.get('percent-changing-base-repair'),'72',profiles,{at:base});
assert.equal(early.caseState,entry);
let step = answer(entry,'50 €');
assert.equal(step[1],0);
assert.equal(step[2],'percent-changing-base-diagnostic');
entry = step[0];
assert.equal(entry.hypotheses[0].confidence,'supported');
assert.equal(entry.profile,null);
step = answer(structuredClone(entry),'14,0',base+60000);
assert.equal(step[1],1);
assert.equal(step[2],'percent-arithmetic-diagnostic');
entry = step[0];
assert.equal(entry.profile,'percent-changing-base');
assert.equal(entry.hypotheses[1].confidence,'weakened');
assert.equal(entry.phase,'contrast');
assert(D.next(entry,profiles).explanation.includes('unmittelbar davor'));
entry = answer(entry,'150 + 0,20 · 150',base+120000)[0];
assert.equal(D.next(entry,profiles).kind,'repair');
const failedRepair = answer(entry,'88',base+180000)[0];
assert.equal(failedRepair.status,'needs-review');
const assistedRepair = answer(entry,'72',base+180000,{hint:true})[0];
assert.equal(assistedRepair.status,'needs-review');
entry = answer(entry,'72',base+180000)[0];
assert.equal(entry.status,'awaiting-transfer');
const dueAt=base+180000+day;
assert.equal(entry.due,new Date(dueAt).toISOString());
assert.equal(D.reviewTask(entry,profiles,dueAt-1),null);
const transfer = D.reviewTask(entry,profiles,dueAt);
assert.equal(transfer.kind,'transfer');
assert.equal(D.evaluate(transfer,'108').score,1);
assert.equal(D.evaluate(transfer,'120').score,0);
const verification = {id:'later',item:'echo-percent-energy',context:'Energieplanung',node:'s11-n1',
 family:'energy',kind:'echo',score:1,hint:false,weight:1,at:new Date(dueAt).toISOString()};
for(const change of [{hint:true},{item:'other-transfer'},{family:'percent-changing-base-repair'},
 {context:'ride'},{weight:.35},{kind:'atlas'},{score:0},{at:stamp(day)},{node:'s71-n1'}]) {
 assert.equal(D.verify(entry,{...verification,...change},profiles),entry);
}
const resolved = D.verify(entry,verification,profiles);
assert.equal(resolved.status,'resolved');
assert.equal(resolved.resolvedBy,'later');
assert.equal(D.verify(resolved,verification,profiles),resolved);
assert.equal(D.reviewTask(resolved,profiles,dueAt),null);

let ambiguous = D.open({...trigger,answer:'83',id:'no-rule'},profiles);
ambiguous = answer(ambiguous,'40 €')[0];
ambiguous = answer(ambiguous,'14')[0];
assert.equal(ambiguous.status,'insufficient');
assert.equal(ambiguous.profile,null);
assert.equal(D.next(ambiguous,profiles),null);
let conflicting = D.open(trigger,profiles);
conflicting = answer(conflicting,'50 €')[0];
conflicting = answer(conflicting,'20')[0];
assert.equal(conflicting.status,'insufficient');
assert.equal(conflicting.profile,null);
let arithmetic = D.open({...trigger,id:'arithmetic',answer:'88'},profiles);
arithmetic = answer(arithmetic,'20')[0];
arithmetic = answer(arithmetic,'40 €')[0];
assert.equal(arithmetic.profile,'percent-arithmetic');
assert.equal(D.next(arithmetic,profiles).id,'percent-arithmetic-contrast');
const limited = answer(D.open(trigger,profiles,{minutes:1}),'40 €')[0];
assert.equal(limited.history.length,1);
assert.equal(limited.status,'insufficient');

const latest = {...entry,id:'seen-more-recently',createdAt:stamp(day*2)};
const library = D.library([resolved,latest,ambiguous,arithmetic],profiles);
assert.equal(library[0].count,2);
assert.equal(library[0].id,latest.id);
assert.equal(library[0].label,'Später überprüfen');
assert(library.some(row=>row.label==='Ursache offen'));
console.log('DEBUGGER checks passed: ATLAS references, ambiguity, arithmetic vs. changing bases, repair, delayed transfer and library.');

 // New authored profiles use actual ATLAS trigger options and an independently answered repair and transfer.
 const newProfiles=profiles.filter(p=>['sine-ratio-inversion','sample-selection-bias','photon-frequency-energy','pure-function-hidden-state','continuous-limit-value','language-mediation-purpose'].includes(p.id));
 assert.equal(newProfiles.length,6);
 for(const p of newProfiles){
  const t=p.triggers[0];
  const signal={id:'fixture-'+p.id,node:p.node,item:t.item,family:t.item,score:0,answer:t.answers[0],at:stamp(0)};
  assert.ok(D.analyze(signal,profiles).hypotheses.some(h=>h.profile===p.id));
  const diagnostic=D.tasks(profiles).find(task=>task.id===p.id+'-diagnostic');
  assert.equal(D.evaluate(diagnostic,diagnostic.signals[0]).score,0);
  assert.equal(D.evaluate(diagnostic,diagnostic.answers[0]).score,1);
 }
 const sine=profiles.find(p=>p.id==='sine-ratio-inversion');
 assert.equal(D.evaluate(D.tasks([sine]).find(t=>t.kind==='repair'),'14').score,1);
 assert.equal(D.evaluate(D.tasks([sine]).find(t=>t.kind==='transfer'),'9').score,1);
 assert.equal(D.evaluate(D.tasks([sine]).find(t=>t.kind==='transfer'),'36').score,0);

 // Run the complete local diagnostic workflow for the additional independently authored batch.
 const addedIds=new Set(["english-past-perfect-reference","spanish-relative-person-place","italian-relative-after-preposition","euclid-remainder-quotient","circle-center-sign","riemann-endpoint-width","projection-component-direction","iqr-quartile-difference","covariance-scale-factor","proof-cases-zero-boundary","torque-lever-product","bond-energy-balance-sign","recombination-frequency-denominator","magnitude-log-scale","porosity-permeability-connectivity","relative-humidity-ratio","albedo-absorbed-reflected","working-memory-externalization","cambium-xylem-direction","allometry-volume-cubic","topological-prerequisite-order","property-test-sort-invariants","progressive-enhancement-content-first","focus-return-trigger","baseline-imbalanced-accuracy"]);
 const added=profiles.filter(p=>addedIds.has(p.id));
 assert.equal(added.length,25);
 for(const p of added){
  const trigger=p.triggers[0];
  const event={id:'cycle-'+p.id,node:p.node,item:trigger.item,family:trigger.item,score:0,answer:trigger.answers[0],at:stamp(0)};
  let entry=D.open(event,profiles,{minutes:1});
  assert.equal(entry.hypotheses[0]?.profile,p.id);
  let task=D.next(entry,profiles);
  let result=D.respond(entry,task,task.signals[0],profiles,{at:base});
  assert.equal(result.result.score,0,p.id);
  assert.equal(result.caseState.profile,p.id);
  entry=result.caseState;
  for(const kind of ['contrast','repair']){
   task=D.next(entry,profiles);
   assert.equal(task.kind,kind,p.id);
   result=D.respond(entry,task,task.answers[0],profiles,{at:base+60000});
   assert.equal(result.result.score,1,p.id);
   entry=result.caseState;
  }
  assert.equal(entry.status,'awaiting-transfer',p.id);
  const review=D.reviewTask(entry,profiles,base+day+60000);
  assert.equal(D.evaluate(review,review.answers[0]).score,1,p.id);
  const final=D.verify(entry,{id:p.id+'-later',node:p.node,item:review.id,family:review.family,context:review.context,kind:'echo',score:1,weight:1,hint:false,at:stamp(day+60000)},profiles);
  assert.equal(final.status,'resolved',p.id);
 }
 assert.ok(profiles.length>=100,'initial DEBUGGER target');
 console.log('Additional '+added.length+' diagnostic profiles: trigger, contrast, repair and delayed verification passed.');
