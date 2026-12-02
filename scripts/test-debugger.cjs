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

/* Follow-up catalog: each newly authored profile supports a complete diagnostic path. */
const followUpIds = [
 "sine-opposite-pair",
 "chromatid-duplication-count",
 "mitosis-cell-count-confusion",
 "percent-rate-is-not-amount",
 "mean-middle-value-confusion",
 "javascript-assignment-updates",
 "polynomial-degree-count",
 "system-elimination-missing-division",
 "triangle-angle-sum-not-third",
 "cuboid-volume-addition",
 "sine-ratio-inversion",
 "arithmetic-sequence-multiplying",
 "geometric-series-ratio-not-sum",
 "integral-height-without-width",
 "vector-sign-loss",
 "determinant-diagonal-sum",
 "quadrat-presence-versus-abundance",
 "survey-denominator-missing-members",
 "raster-cell-center-edge",
 "linear-forcing-ignore-coefficient",
 "climate-weather-single-day",
 "climate-proxy-not-thermometer",
 "ocean-expansion-sea-level",
 "weather-heat-wave-duration",
 "cell-signaling-external-receptor",
 "virus-host-dependence",
 "bacteria-no-nucleus",
 "pollination-not-fertilization",
 "homology-function-confusion",
 "loop-iterations-not-elements-sum",
 "pure-function-randomness",
 "fairness-aggregate-accuracy",
 "missing-is-not-zero",
 "encoding-is-not-encryption",
 "index-write-cost",
 "acceptance-criterion-measurability",
 "series-resistance-parallel-rule",
 "and-or-gate-confusion",
 "federal-states-not-agencies",
 "mediation-not-adjudication",
 "ownership-possession-confusion",
 "social-norm-not-statute",
 "depopulation-density-denominator",
 "migration-internal-international",
 "gdp-development-dimensions",
 "map-projection-tradeoffs",
 "heuristic-not-optimum-guarantee",
 "outcome-not-decision-quality",
 "encoding-retrieval-distinction",
 "transfer-not-identical-repetition"
];
for(const id of followUpIds){
 const profile=profiles.find(p=>p.id===id);
 assert.ok(profile,id);
 const pattern=profile.triggers[0];
 let entry=D.open({id:'fixture-'+id,node:profile.node,item:pattern.item,answer:pattern.answers[0],score:0,at:stamp(0)},profiles,{minutes:10});
 for(const [kind,response,score] of [
  ['diagnostic',profile.diagnostic.signals[0],0],
  ['contrast',profile.contrast.answers[0],1],
  ['repair',profile.repair.answers[0],1]
 ]){
  const task=D.next(entry,profiles);
  assert.equal(task?.profile,id,id);
  assert.equal(task.kind,kind,id);
  const result=D.respond(entry,task,response,profiles,{at:base});
  assert.equal(result.result?.score,score,id);
  entry=result.caseState;
 }
 assert.equal(entry.status,'awaiting-transfer',id);
 assert.equal(D.reviewTask(entry,profiles,base+day-1),null,id);
 const transfer=D.reviewTask(entry,profiles,base+day);
 assert.equal(D.evaluate(transfer,profile.transfer.answers[0]).score,1,id);
 const event={id:'transfer-'+id,kind:'echo',score:1,independent:true,node:profile.node,item:transfer.id,family:transfer.family,context:transfer.context,at:stamp(day)};
 assert.equal(D.verify(entry,{...event,hint:true},profiles),entry,id);
 assert.equal(D.verify(entry,event,profiles).status,'resolved',id);
}
console.log('50 additional DEBUGGER profiles: full repair, delayed transfer and hinted-evidence rejection verified.');
