'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const Engine=require('../engine/core.js'),{readAtlas,planBatch}=require('./import-batch.cjs'),{planReplay}=require('./replay-batches.cjs'),batch=require('../docs/10x13-language-foundations-batch.json');
const root=path.resolve(__dirname,'..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:128*1024*1024});
const read=p=>git(['show',batch.baseCommit+':'+p]).trim();
const files=git(['ls-tree','--name-only',batch.baseCommit,'atlas/']).trim().split('\n').filter(p=>/^atlas\/data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const catalog=JSON.parse(read('atlas/catalog.js').slice(10,-1)),data=JSON.parse(files.map(p=>JSON.parse(read(p).slice('NOVA_PARTS.push('.length,-2))).join(''));
const plan=planBatch(catalog,data,batch),now=readAtlas();
assert.equal(plan.delta.nodes,8);assert.equal(plan.delta.tasks,32);assert.equal(plan.delta.studySections,32);assert.equal(plan.delta.selfChecks,8);
const before=Engine.auditMetrics(catalog,data),after=Engine.auditMetrics(plan.catalog,plan.data);
assert.equal(after.stats.flashcards-before.stats.flashcards,48);
assert.equal(Engine.vocabularyMetrics(plan.catalog,plan.data).count-Engine.vocabularyMetrics(catalog,data).count,32);
assert.equal(Engine.vocabularyMetrics(plan.catalog,plan.data).invalid,0);
assert.equal(planReplay(now.catalog,now.data,[batch]).accepted.length,0);
for(const n of batch.nodes){for(const q of n.items.filter(q=>q.type==='order'))assert.equal(Engine.grade(q,JSON.stringify(q.solution)),1);}
console.log('Language foundations: 8 nodes, 32 tasks, 48 cards (32 vocabulary); exact integrated replay verified.');
