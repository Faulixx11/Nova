'use strict';
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),path=require('node:path');
const {readAtlas,planBatch}=require('./import-batch.cjs');
const root=path.resolve(__dirname,'..'),manifest=require('../docs/10x-batch08.json');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024});
const read=p=>git(['show',manifest.baseCommit+':'+p]).trim();
const files=git(['ls-tree','--name-only',manifest.baseCommit,'atlas/']).trim().split('\n').filter(p=>/^atlas\/data-\d+\.js$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const catalog=JSON.parse(read('atlas/catalog.js').slice(10,-1)),data=JSON.parse(files.map(p=>JSON.parse(read(p).slice('NOVA_PARTS.push('.length,-2))).join(''));
const now=readAtlas(),nodes=manifest.nodeIds.map(id=>now.data.nodes.find(n=>n.id===id));assert.ok(nodes.every(Boolean));
const plan=planBatch(catalog,data,{schemaVersion:1,id:manifest.batch,nodes});
assert.equal(plan.delta.nodes,manifest.nodeIds.length);
assert.equal(plan.delta.tasks,manifest.tasks);
assert.equal(plan.delta.selfChecks,manifest.selfChecks);
assert.ok(plan.warnings.length===0,'Review similar titles: '+JSON.stringify(plan.warnings));
for(const n of nodes){const s=now.catalog.subjects.find(s=>s.id===n.subject);assert.ok(s.courses.some(c=>c.level===n.level&&c.nodeIds.includes(n.id)));assert.ok(s.topics.some(t=>t.id===n.topic&&t.children.some(x=>x.id===n.id)))}
console.log('Real authored batch replay validated',JSON.stringify(plan.delta));
