'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const D=require('../engine/district.js');
const E=require('../engine/core.js');
const K=require('../engine/knowledge.js');

const root=path.join(__dirname,'..','atlas'), sandbox=vm.createContext({});
const files=['catalog.js','init.js',...fs.readdirSync(root).filter(name=>/^data-.*\.js$/.test(name)).sort(),'load.js'];
for(const name of files)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),sandbox,{filename:name});
const nodes=vm.runInContext('DATA.nodes',sandbox);
assert.equal(D.validate(nodes).length,0);
const versions=new Map(nodes.map(node=>[node.id,node.version]));
let actions={}, now=1;
const state=()=>D.replay(proofs,actions,versions);
const apply=(type,target,extra={})=>{
 const next=D.transact(proofs,actions,{id:'command-'+now,order:now++,type,target,...extra},versions);
 assert.ok(next,JSON.stringify({type,target,extra,state:state()}));actions=next;
};
const proofs=[];
for(const mission of D.missions){
 const node=nodes.find(n=>n.id===mission.node), item=node.items.find(i=>i.id===mission.item);
 const profile=E.record(E.initial(),node,item,item.answers[0],false,Date.UTC(2026,0,1),'proof-'+item.id,'district');
 assert.equal(profile.attempts[0].score,1);
 proofs.push(profile.attempts[0]);
}
const first=proofs[0], only=[first];
assert.deepEqual(D.replay(only).materials,[1,0]);
assert.deepEqual(D.replay([...only,{...first,id:'repeat'}]).materials,[1,0]);
assert.deepEqual(D.replay([{...first,hint:true}]).materials,[0,0]);
assert.deepEqual(D.replay([{...first,version:0}],{},versions).materials,[0,0]);
assert.equal(state().collected.size,4,'future chapter rewards remain locked');
assert.equal(D.transact(proofs,{}, {id:'too-early',order:0,type:'build',target:'beacon',level:0},versions),null);
assert.equal(D.transact([],{}, {id:'no-wood',order:0,type:'build',target:'mill',level:0},versions),null);
assert.equal(D.transact(proofs,{}, {id:'skip',order:0,type:'story',target:'signal'},versions),null);
for(const chapter of D.chapters){
 for(const [id,target] of chapter.needs){
  while(state().level[id]<target)apply('build',id,{level:state().level[id]});
 }
 apply('story',chapter.id);
}
assert.equal(state().chapter,5);
assert.equal(state().level.beacon,1);
apply('swap','archive',{with:'mill'});
assert.deepEqual(state().positions.slice(0,2),['mill','archive']);
assert.equal(D.transact(proofs,actions,Object.values(actions)[0],versions),null);
const backup={...E.initial(),attempts:proofs,knowledgeOS:{...K.fresh(),districtActions:actions}};
assert.equal(E.validBackup(JSON.parse(JSON.stringify(backup))),true);
assert.equal(D.replay(backup.attempts,backup.knowledgeOS.districtActions,versions).chapter,5);
assert.equal(E.validBackup({...backup,knowledgeOS:{...backup.knowledgeOS,districtActions:{bad:{type:'build',id:'bad',order:1,target:'fake',level:0}}}}),false);
const old={...E.initial(),savedRevision:5}, left={...old,savedRevision:6,knowledgeOS:{...K.fresh(),districtActions:{one:{id:'one',type:'swap',target:'archive',with:'mill',order:6}}}};
const right={...old,savedRevision:7,knowledgeOS:{...K.fresh(),districtActions:{two:{id:'two',type:'swap',target:'houses',with:'beacon',order:7}}}};
assert.equal(Object.keys(K.mergeProfile(old,left,right).knowledgeOS.districtActions).length,2);
console.log('Himmelsarchiv: all five chapters, ATLAS rewards, versioning, spending, swaps, backup, two-tab journal and idempotency passed.');
