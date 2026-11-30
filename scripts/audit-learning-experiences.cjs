'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const spec=require('../docs/10x-experience-targets.json');
const coreBaseline=require('../docs/10x-baseline.json');
const Engine=require('../engine/core.js');
const AssessmentEngine=require('../app/assessments.js'),assessments=require('../app/assessment-data.js');
const {NOVA_STATIC_DIAGRAMS,staticDiagramMetrics}=require('../app/static-visuals.js');
const {readAtlas}=require('./import-batch.cjs');
const SimulationAudit=require('./audit-simulations.cjs');
const root=path.resolve(__dirname,'..');
const norm=x=>typeof x==='string'?x.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de'):'';
function countAdventures(adventures){
 const ids=new Set(),decisions=new Set();
 if(!Array.isArray(adventures))throw Error('Missing Learning Adventure catalogue');
 for(const a of adventures){
  if(!norm(a.id)||ids.has(a.id)||!norm(a.title)||!norm(a.goal)||!Array.isArray(a.stages)||a.stages.length===0)throw Error('Invalid adventure '+a.id);
  ids.add(a.id);
  for(const s of a.stages){
   if(!Array.isArray(s)||!norm(s[2])||!Array.isArray(s[3])||s[3].length<2||!Number.isInteger(s[4])||s[4]<0||s[4]>=s[3].length)throw Error('Invalid stage '+a.id);
   decisions.add(norm(s[2]));
  }
 }
 return {adventures:ids.size,adventureDecisions:decisions.size};
}
function report(adventures,catalog={subjects:[]},data={nodes:[]},diagrams=NOVA_STATIC_DIAGRAMS,entries=assessments){
 const vocab=Engine.vocabularyMetrics(catalog,data);if(vocab.invalid)throw Error('Invalid vocabulary entries: '+vocab.invalid);
 const counts={simulations:SimulationAudit.measure(catalog,data).count,...countAdventures(adventures),...AssessmentEngine.counts(entries,catalog,data),vocabulary:vocab.count,staticVisualizations:staticDiagramMetrics(catalog,data,diagrams)};
 return Object.fromEntries(Object.entries(spec.rows).map(([key,row])=>{
  const current=row.implemented?counts[key]:null;
  if(row.implemented&&!Number.isInteger(current))throw Error('Missing measurement '+key);
  return [key,{baseline:row.baseline,target:row.target,current,gap:current===null?null:Math.max(0,row.target-current),status:current===null?'unmeasured':current>=row.target?'numeric_target_met':'in_progress',measurement:row.measurement}];
 }));
}
function selfTest(){
 SimulationAudit.selfTest();
 const stage=['Abschnitt','Kontext','Frage',['A','B'],0,'Feedback'];
 const a={id:'a',title:'Titel',goal:'Ziel',stages:[stage]};
 assert.deepEqual(countAdventures([a]),{adventures:1,adventureDecisions:1});
 assert.deepEqual(countAdventures([a,{...a,id:'b'}]),{adventures:2,adventureDecisions:1});
 assert.throws(()=>countAdventures([a,a]),/Invalid adventure/);
 assert.throws(()=>countAdventures([{...a,stages:[['Titel','Kontext','Frage',['A'],3]]}]),/Invalid stage/);
 const r=report([a],{subjects:[]},{nodes:[]},[],[]);assert.equal(r.adventures.gap,49);assert.equal(r.vocabulary.current,0);assert.equal(r.vocabulary.status,'in_progress');
 const d={id:'fixture',node:'n',title:'Title',purpose:'Purpose',alt:'Alt',caption:'Caption',svg:'<path d="M0 0H10"/>'};const c={subjects:[{courses:[{nodeIds:['n']}]}]},n={nodes:[{id:'n',status:'draft'}]};assert.equal(staticDiagramMetrics(c,n,[d]),1);assert.throws(()=>staticDiagramMetrics(c,n,[{...d,svg:'<script>bad</script>'}]),/Invalid static diagram/);assert.throws(()=>staticDiagramMetrics(c,{nodes:[]},[d]),/Invalid static diagram/);
}
if(require.main===module){
 try{
  selfTest();
  assert.equal(spec.baselineCommit,coreBaseline.baselineCommit);
  const old=execFileSync('git',['show',spec.baselineCommit+':app/play.js'],{cwd:root,encoding:'utf8'});
  if(/\bLEARNING_ADVENTURES\b/.test(old))throw Error('Historical adventure baseline needs explicit reconciliation');
  const current=require('../app/play.js').LEARNING_ADVENTURES;
  const {catalog,data}=readAtlas();
  console.log(JSON.stringify({schemaVersion:1,baselineCommit:spec.baselineCommit,rows:report(current,catalog,data),simulationModels:SimulationAudit.measure(catalog,data),vocabularyByLanguage:Engine.vocabularyMetrics(catalog,data).byLanguage,limitations:spec.policy+' Unmeasured formats need a dedicated content schema, reachable UI and tests before they can be counted. Counted decisions are distinct normalized prompts, not proof of semantic uniqueness or learning efficacy.'},null,2));
 }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={countAdventures,report,selfTest};
