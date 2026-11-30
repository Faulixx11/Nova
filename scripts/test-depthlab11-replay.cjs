'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),path=require('node:path');
const {readAtlas,planBatch}=require('./import-batch.cjs'),Engine=require('../engine/core.js');
const root=path.resolve(__dirname,'..'),batch=require('../docs/depthlab11-authored-batch.json');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:128*1024*1024});
const read=p=>git(['show',batch.baseCommit+':'+p]).trim();
const files=git(['ls-tree','--name-only',batch.baseCommit,'atlas/']).trim().split('\n').filter(p=>/^atlas\/data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const catalog=JSON.parse(read('atlas/catalog.js').slice(10,-1)),data=JSON.parse(files.map(p=>JSON.parse(read(p).slice('NOVA_PARTS.push('.length,-2))).join(''));
const plan=planBatch(catalog,data,batch),now=readAtlas();
assert.equal(plan.delta.nodes,6);assert.equal(plan.delta.tasks,30);assert.equal(plan.delta.studySections,30);assert.equal(plan.delta.selfChecks,12);
assert.equal(plan.delta.sourceLinks,6);
assert.equal(Engine.auditMetrics(plan.catalog,plan.data).stats.flashcards-Engine.auditMetrics(catalog,data).stats.flashcards,12);
const current=new Map(now.data.nodes.map(n=>[n.id,n]));
for(const n of batch.nodes){assert.deepEqual(current.get(n.id),n);for(const q of n.items){const answer=q.solution?JSON.stringify(q.solution):q.answers[0];assert.equal(Engine.grade(q,answer),1,q.id);if(q.type==='number')assert.equal(Engine.grade(q,'-999'),0,q.id);}}
assert.equal(plan.warnings.length,0,'Review similar titles: '+JSON.stringify(plan.warnings));
console.log('Depth Lab 11 replay validated',JSON.stringify({...plan.delta,flashcards:12}));
