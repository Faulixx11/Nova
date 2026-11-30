'use strict';
// Replay multiple authored packages against one current atlas. No content generation.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{isDeepStrictEqual}=require('node:util');
const Engine=require('../engine/core.js');
const {readAtlas,planBatch,writeBatch}=require('./import-batch.cjs');
const root=path.resolve(__dirname,'..');
function ensure(condition,message){if(!condition)throw Error(message);}
function planReplay(originalCatalog,originalData,batches){
 ensure(Array.isArray(batches)&&batches.length>0,'At least one batch is required');
 const errors=Engine.validate(originalCatalog,originalData);
 ensure(!errors.length,'Existing atlas invalid: '+errors.slice(0,5).join('; '));
 let catalog=originalCatalog,data=originalData;
 const existing=new Map(data.nodes.map(n=>[n.id,n])),seenBatch=new Set(),requested=new Set(),accepted=[],skipped=[],warnings=[],packages=[];
 const before=Engine.auditMetrics(catalog,data);
 for(const batch of batches){
  ensure(batch?.schemaVersion===1&&typeof batch.id==='string'&&/^[a-z0-9][a-z0-9-]{2,63}$/.test(batch.id)&&Array.isArray(batch.nodes)&&batch.nodes.length>0,'Invalid batch schema');
  ensure(!seenBatch.has(batch.id),'Repeated batch ID: '+batch.id);seenBatch.add(batch.id);
  const pending=[],already=[];
  for(const node of batch.nodes){
   ensure(node&&typeof node.id==='string'&&node.id.startsWith('s'+node.subject+'-'+batch.id+'-'),'Invalid batch node namespace');
   ensure(!requested.has(node.id),'Repeated requested node ID: '+node.id);requested.add(node.id);
   if(existing.has(node.id)){
    ensure(isDeepStrictEqual(existing.get(node.id),node),'Existing node differs; editorial reconciliation required: '+node.id);
    const subject=catalog.subjects.find(s=>s.id===node.subject);
    ensure(subject?.courses?.some(c=>c.level===node.level&&c.nodeIds.includes(node.id)),'Existing node not reachable in expected course: '+node.id);
    already.push(node.id);skipped.push(node.id);
   }else pending.push(node);
  }
  if(pending.length){
   const p=planBatch(catalog,data,{...batch,nodes:pending});
   catalog=p.catalog;data=p.data;
   for(const node of p.accepted){accepted.push(node);existing.set(node.id,node);}
   warnings.push(...p.warnings.map(w=>({...w,batch:batch.id})));
  }
  packages.push({id:batch.id,added:pending.length,alreadyIntegrated:already.length});
 }
 // Refuse to silently change any existing node, even when multiple packages are present.
 ensure(data.nodes.length===originalData.nodes.length+accepted.length,'Unexpected node count after replay');
 ensure(isDeepStrictEqual(data.nodes.slice(0,originalData.nodes.length),originalData.nodes),'Replay modified existing node content');
 const after=Engine.auditMetrics(catalog,data);
 const delta=Object.fromEntries(['nodes','uniqueWords','studySections','selfChecks','flashcards','visualNodes','sourceLinks'].map(k=>[k,after.stats[k]-before.stats[k]]));
 delta.tasks=after.quality.countedTasks-before.quality.countedTasks;
 delta.mainTopics=after.quality.countedTopics-before.quality.countedTopics;
 ensure(delta.tasks===accepted.reduce((a,n)=>a+n.items.length,0),'Cross-package task identity collision');
 return {catalog,data,accepted,skipped,packages,warnings,delta,remaining:after.gaps};
}
function git(args){return execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();}
function cleanAtlas(){
 ensure(!git(['status','--porcelain','--','atlas','index.html','app/runtime.js']),'Atlas/build working tree must be clean; commit or stash existing changes first');
}
function main(args){
 const allowed=new Set(['--apply','--accept-similarity-review']);
 ensure(args.every(x=>!x.startsWith('--')||allowed.has(x)),'Unknown option');
 const filenames=args.filter(x=>!x.startsWith('--'));
 ensure(filenames.length,'Usage: node scripts/replay-batches.cjs <batch.json> [more.json ...] [--apply] [--accept-similarity-review]');
 const apply=args.includes('--apply'),head=git(['rev-parse','HEAD']);
 if(apply)cleanAtlas();
 const atlas=readAtlas(),batches=filenames.map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
 const p=planReplay(atlas.catalog,atlas.data,batches);
 const result={base:head,packages:p.packages,added:p.accepted.length,alreadyIntegrated:p.skipped.length,warnings:p.warnings,delta:p.delta,remaining:p.remaining,applied:false};
 console.log(JSON.stringify(result,null,2));
 if(!apply||!p.accepted.length)return;
 ensure(!p.warnings.length||args.includes('--accept-similarity-review'),'Review similarity candidates before applying; do not override without editorial comparison');
 ensure(git(['rev-parse','HEAD'])===head,'HEAD changed during replay; restart on a fresh current branch');
 cleanAtlas();
 const current=readAtlas();
 ensure(isDeepStrictEqual(current.catalog,atlas.catalog)&&isDeepStrictEqual(current.chunks,atlas.chunks),'Atlas changed during replay; restart');
 const chunk=writeBatch(atlas,p);
 execFileSync(process.env.PYTHON||'python3',['scripts/build.py'],{cwd:root,stdio:'inherit'});
 execFileSync(process.execPath,['scripts/audit.cjs'],{cwd:root,stdio:'inherit'});
 console.log(JSON.stringify({applied:true,chunk,added:p.accepted.length,alreadyIntegrated:p.skipped.length}));
}
if(require.main===module){
 try{main(process.argv.slice(2));}catch(e){console.error('Replay failed: '+e.message);process.exitCode=1;}
}
module.exports={planReplay};
